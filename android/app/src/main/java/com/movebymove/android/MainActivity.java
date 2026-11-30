package com.movebymove.android;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.DownloadListener;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.Executors;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import org.json.JSONObject;
import android.widget.FrameLayout;
import android.widget.ProgressBar;
import android.widget.Toast;

public final class MainActivity extends Activity {
    private static final String APP_URL = "https://freechessanalysis.vercel.app/analysis";
    private static final String APP_HOST = "freechessanalysis.vercel.app";
    private static final int BACKGROUND = Color.rgb(35, 38, 32);
    private static final int ACCENT = Color.rgb(184, 216, 139);
    private static final int FILE_CHOOSER_REQUEST_CODE = 1017;
    private static final int CREATE_DOCUMENT_REQUEST_CODE = 1018;

    // Output lines from the native engine are grouped and delivered with a
    // single evaluateJavascript crossing per batch. The JavaScript receiver
    // (engine.js attachWorker) splits batched payloads on line breaks, so the
    // UCI protocol itself is unchanged.
    private static final int NATIVE_OUTPUT_BATCH_MAX_LINES = 48;
    private static final int NATIVE_OUTPUT_BATCH_MAX_CHARS = 65_536;
    private static final long NATIVE_OUTPUT_BATCH_WINDOW_MS = 8L;

    private WebView webView;
    private ProgressBar progressBar;
    private boolean threadingWarningShown;
    private ValueCallback<Uri[]> fileChooserCallback;
    private String pendingExportContent;
    private volatile boolean trustedAppPage;
    private final Object nativeEngineLock = new Object();
    private Process nativeEngineProcess;
    private String nativeEngineMode;
    private BufferedWriter nativeEngineInput;
    private long nativeEngineSession;
    private final ScheduledExecutorService nativeOutputScheduler = Executors.newSingleThreadScheduledExecutor(task -> {
        Thread thread = new Thread(task, "MoveByMove-Stockfish-Batcher");
        thread.setDaemon(true);
        return thread;
    });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setStatusBarColor(BACKGROUND);
        getWindow().setNavigationBarColor(BACKGROUND);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(BACKGROUND);
        if (Build.VERSION.SDK_INT >= 35) {
            root.setOnApplyWindowInsetsListener((view, windowInsets) -> {
                android.graphics.Insets systemBars = windowInsets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                );
                android.graphics.Insets ime = windowInsets.getInsets(WindowInsets.Type.ime());
                view.setPadding(
                        systemBars.left,
                        systemBars.top,
                        systemBars.right,
                        Math.max(systemBars.bottom, ime.bottom)
                );
                return WindowInsets.CONSUMED;
            });
        }

        webView = new WebView(this);
        webView.setBackgroundColor(BACKGROUND);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setScrollBarStyle(View.SCROLLBARS_INSIDE_OVERLAY);
        webView.setFocusable(true);
        webView.setFocusableInTouchMode(true);
        webView.addJavascriptInterface(new NativeFileBridge(), "MoveByMoveAndroid");

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setDefaultTextEncodingName("UTF-8");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            settings.setSafeBrowsingEnabled(true);
        }

        CookieManager cookies = CookieManager.getInstance();
        cookies.setAcceptCookie(true);
        cookies.setAcceptThirdPartyCookies(webView, false);

        progressBar = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progressBar.setMax(100);
        progressBar.setIndeterminate(false);
        progressBar.setProgressTintList(ColorStateList.valueOf(ACCENT));
        progressBar.setProgressBackgroundTintList(ColorStateList.valueOf(Color.rgb(55, 60, 51)));

        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        FrameLayout.LayoutParams progressParams = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                dp(3),
                Gravity.TOP
        );
        root.addView(progressBar, progressParams);
        setContentView(root);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleNavigation(request.getUrl());
            }

            @SuppressWarnings("deprecation")
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleNavigation(Uri.parse(url));
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                stopNativeStockfishProcess();
                trustedAppPage = isAppUrl(Uri.parse(url));
                progressBar.setVisibility(View.VISIBLE);
                progressBar.setProgress(0);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                progressBar.setProgress(100);
                progressBar.setVisibility(View.GONE);
                checkLocalMultithreadingSupport();
                installPgnExportBridge();
            }

            @Override
            public void onReceivedError(
                    WebView view,
                    WebResourceRequest request,
                    WebResourceError error
            ) {
                super.onReceivedError(view, request, error);
                if (request.isForMainFrame()) {
                    progressBar.setVisibility(View.GONE);
                    Toast.makeText(
                            MainActivity.this,
                            "Não foi possível carregar o Move by Move. Verifique sua conexão.",
                            Toast.LENGTH_LONG
                    ).show();
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(
                    WebView view,
                    ValueCallback<Uri[]> callback,
                    FileChooserParams fileChooserParams
            ) {
                if (fileChooserCallback != null) {
                    fileChooserCallback.onReceiveValue(null);
                }
                fileChooserCallback = callback;
                try {
                    startActivityForResult(fileChooserParams.createIntent(), FILE_CHOOSER_REQUEST_CODE);
                    return true;
                } catch (ActivityNotFoundException ignored) {
                    fileChooserCallback = null;
                    callback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "Não foi possível abrir o seletor de arquivos.", Toast.LENGTH_SHORT).show();
                    return false;
                }
            }

            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                progressBar.setProgress(newProgress);
                if (newProgress >= 100) {
                    progressBar.setVisibility(View.GONE);
                } else {
                    progressBar.setVisibility(View.VISIBLE);
                }
            }
        });

        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {
            Uri uri = Uri.parse(url);
            if (isWebUrl(uri)) {
                openExternal(uri);
            }
        });

        if (savedInstanceState != null && webView.restoreState(savedInstanceState) != null) {
            return;
        }
        webView.loadUrl(APP_URL);
    }

    private boolean handleNavigation(Uri uri) {
        if (isAppUrl(uri)) {
            return false;
        }

        if (isWebUrl(uri) || "mailto".equalsIgnoreCase(uri.getScheme())) {
            openExternal(uri);
        }
        return true;
    }

    private boolean isAppUrl(Uri uri) {
        return uri != null
                && "https".equalsIgnoreCase(uri.getScheme())
                && APP_HOST.equalsIgnoreCase(uri.getHost());
    }

    private boolean isWebUrl(Uri uri) {
        if (uri == null || uri.getScheme() == null) {
            return false;
        }
        String scheme = uri.getScheme().toLowerCase();
        return "https".equals(scheme) || "http".equals(scheme);
    }

    private void openExternal(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException ignored) {
            Toast.makeText(this, "Nenhum aplicativo consegue abrir este link.", Toast.LENGTH_SHORT).show();
        }
    }

    private void installPgnExportBridge() {
        if (webView == null) {
            return;
        }
        String script = "(function(){"
                + "if(window.__moveByMoveNativePgnExport) return;"
                + "window.__moveByMoveNativePgnExport = true;"
                + "const create = URL.createObjectURL.bind(URL);"
                + "URL.createObjectURL = function(value){"
                + "const address = create(value);"
                + "if(value instanceof Blob && value.type === 'application/x-chess-pgn'){"
                + "value.text().then(text => window.MoveByMoveAndroid.savePgn('partida.pgn', text));"
                + "}"
                + "return address;"
                + "};"
                + "})();";
        webView.evaluateJavascript(script, null);
    }

    private void requestPgnExport(String fileName, String content) {
        if (pendingExportContent != null || content == null || content.length() > 5_000_000) {
            Toast.makeText(this, "O PGN está vazio, muito grande ou já está sendo salvo.", Toast.LENGTH_LONG).show();
            return;
        }

        pendingExportContent = content;
        String safeName = fileName == null ? "partida.pgn" : fileName.replaceAll("[^A-Za-z0-9._-]", "_");
        if (safeName.isEmpty() || !safeName.toLowerCase(Locale.ROOT).endsWith(".pgn")) {
            safeName = "partida.pgn";
        }

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("text/plain");
        intent.putExtra(Intent.EXTRA_TITLE, safeName);
        try {
            startActivityForResult(intent, CREATE_DOCUMENT_REQUEST_CODE);
        } catch (ActivityNotFoundException ignored) {
            pendingExportContent = null;
            Toast.makeText(this, "Não foi possível abrir o seletor para salvar o PGN.", Toast.LENGTH_LONG).show();
        }
    }

    private final class NativeFileBridge {
        @JavascriptInterface
        public void savePgn(String fileName, String content) {
            if (!isTrustedAppPage() || content == null) {
                return;
            }
            runOnUiThread(() -> requestPgnExport(fileName, content));
        }

        @JavascriptInterface
        public boolean supportsNativeStockfish() {
            return isTrustedAppPage() && hasNativeArm64Engine();
        }

        @JavascriptInterface
        public boolean supportsNativeLiteStockfish() {
            return isTrustedAppPage() && hasNativeArm64LiteEngine();
        }

        @JavascriptInterface
        public int getNativeStockfishLiteProcessorCount() {
            if (!isTrustedAppPage() || !hasNativeArm64LiteEngine()) {
                return 0;
            }
            return Math.max(1, Runtime.getRuntime().availableProcessors());
        }

        @JavascriptInterface
        public boolean startNativeLiteStockfish() {
            return isTrustedAppPage() && startNativeStockfishProcess(true);
        }

        @JavascriptInterface
        public int getNativeStockfishProcessorCount() {
            if (!isTrustedAppPage() || !hasNativeArm64Engine()) {
                return 0;
            }
            return Math.max(1, Runtime.getRuntime().availableProcessors());
        }

        @JavascriptInterface
        public boolean startNativeStockfish() {
            return isTrustedAppPage() && startNativeStockfishProcess();
        }

        @JavascriptInterface
        public boolean sendNativeStockfishCommand(String command) {
            if (!isTrustedAppPage() || command == null || command.length() > 4096 ||
                    command.indexOf('\n') >= 0 || command.indexOf('\r') >= 0) {
                return false;
            }
            try {
                MainActivity.this.sendNativeStockfishCommand(command);
                return true;
            } catch (IllegalStateException error) {
                return false;
            }
        }

        @JavascriptInterface
        public void stopNativeStockfish() {
            if (isTrustedAppPage()) {
                stopNativeStockfishProcess();
            }
        }
    }

    private boolean isTrustedAppPage() {
        return trustedAppPage;
    }

    private File nativeStockfishExecutable() {
        return new File(getApplicationInfo().nativeLibraryDir, "libstockfish.so");
    }

    private File nativeStockfishLiteExecutable() {
        return new File(getApplicationInfo().nativeLibraryDir, "libstockfish-lite.so");
    }

    private boolean hasArm64NativeSupport() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            return false;
        }
        for (String abi : Build.SUPPORTED_ABIS) {
            if ("arm64-v8a".equals(abi)) return true;
        }
        return false;
    }

    private boolean hasNativeArm64Engine() {
        File executable = nativeStockfishExecutable();
        return hasArm64NativeSupport() && executable.isFile() && executable.canExecute();
    }

    private boolean hasNativeArm64LiteEngine() {
        File executable = nativeStockfishLiteExecutable();
        if (!hasArm64NativeSupport() || !executable.isFile() || !executable.canExecute()) {
            return false;
        }
        try (InputStream network = getAssets().open("nn-61e7af4bb97d.nnue")) {
            return network.read() >= 0;
        } catch (IOException ignored) {
            return false;
        }
    }

    private File prepareNativeStockfishLiteDirectory() throws IOException {
        File directory = new File(getFilesDir(), "stockfish-lite");
        if (!directory.isDirectory() && !directory.mkdirs()) {
            throw new IOException("Não foi possível criar a pasta privada do Stockfish Lite.");
        }

        File network = new File(directory, "nn-61e7af4bb97d.nnue");
        if (!network.isFile() || network.length() == 0) {
            File temporary = new File(directory, network.getName() + ".tmp");
            try (InputStream input = getAssets().open("nn-61e7af4bb97d.nnue");
                 FileOutputStream output = new FileOutputStream(temporary, false)) {
                byte[] buffer = new byte[64 * 1024];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    output.write(buffer, 0, count);
                }
                output.getFD().sync();
            }
            if (network.exists() && !network.delete()) {
                temporary.delete();
                throw new IOException("Não foi possível substituir a rede NNUE do Stockfish Lite.");
            }
            if (!temporary.renameTo(network)) {
                temporary.delete();
                throw new IOException("Não foi possível preparar a rede NNUE do Stockfish Lite.");
            }
        }
        return directory;
    }

    private static boolean isProcessAlive(Process process) {
        if (process == null) {
            return false;
        }
        try {
            process.exitValue();
            return false;
        } catch (IllegalThreadStateException running) {
            return true;
        }
    }

    private boolean startNativeStockfishProcess() {
        return startNativeStockfishProcess(false);
    }

    private boolean startNativeStockfishProcess(boolean lite) {
        if (lite ? !hasNativeArm64LiteEngine() : !hasNativeArm64Engine()) {
            return false;
        }

        synchronized (nativeEngineLock) {
            if (isProcessAlive(nativeEngineProcess)) {
                return (lite && "lite".equals(nativeEngineMode)) ||
                        (!lite && "full".equals(nativeEngineMode));
            }

            try {
                File executable = lite ? nativeStockfishLiteExecutable() : nativeStockfishExecutable();
                ProcessBuilder builder = new ProcessBuilder(executable.getAbsolutePath())
                        .redirectErrorStream(true);
                if (lite) {
                    builder.directory(prepareNativeStockfishLiteDirectory());
                }
                Process process = builder.start();
                long session = ++nativeEngineSession;
                nativeEngineProcess = process;
                nativeEngineMode = lite ? "lite" : "full";
                nativeEngineInput = new BufferedWriter(
                        new OutputStreamWriter(process.getOutputStream(), StandardCharsets.UTF_8)
                );

                Thread reader = new Thread(
                        () -> readNativeStockfishOutput(session, process),
                        "MoveByMove-Stockfish-Output"
                );
                reader.setDaemon(true);
                reader.start();
                return true;
            } catch (IOException | SecurityException error) {
                nativeEngineProcess = null;
                nativeEngineMode = null;
                nativeEngineInput = null;
                return false;
            }
        }
    }

    private final class NativeOutputBatcher {
        private final long session;
        private final Object lock = new Object();
        private final StringBuilder buffer = new StringBuilder(2048);
        private int batchLines;
        private ScheduledFuture<?> pendingFlush;

        NativeOutputBatcher(long session) {
            this.session = session;
        }

        void append(String line) {
            if (line == null || line.isEmpty()) return;
            String previousBatch = null;
            String completedBatch = null;
            boolean terminal = isNativeFlushLine(line);
            synchronized (lock) {
                if (batchLines > 0 && (terminal
                        || batchLines >= NATIVE_OUTPUT_BATCH_MAX_LINES
                        || buffer.length() + line.length() + 1 > NATIVE_OUTPUT_BATCH_MAX_CHARS)) {
                    previousBatch = drainLocked();
                }

                buffer.append(line).append('\n');
                batchLines++;
                if (terminal || buffer.length() >= NATIVE_OUTPUT_BATCH_MAX_CHARS) {
                    completedBatch = drainLocked();
                } else {
                    scheduleFlushLocked();
                }

                // Queue each batch while holding the same lock used by timer
                // flushes. This preserves stdout order if a timer fires while
                // the reader thread is appending the next line.
                if (previousBatch != null) dispatchNativeStockfishOutput(session, previousBatch);
                if (completedBatch != null) dispatchNativeStockfishOutput(session, completedBatch);
            }
        }

        private void scheduleFlushLocked() {
            if (pendingFlush != null) return;
            try {
                // This is a real deadline: the batch is delivered even if Stockfish
                // stops writing temporarily and no subsequent line arrives.
                pendingFlush = nativeOutputScheduler.schedule(
                        this::flush,
                        NATIVE_OUTPUT_BATCH_WINDOW_MS,
                        TimeUnit.MILLISECONDS
                );
            } catch (RejectedExecutionException ignored) {
                // Activity teardown is already in progress; the reader's finally block flushes.
            }
        }

        private String drainLocked() {
            if (batchLines == 0) return null;
            String value = buffer.substring(0, buffer.length() - 1);
            buffer.setLength(0);
            batchLines = 0;
            if (pendingFlush != null) {
                pendingFlush.cancel(false);
                pendingFlush = null;
            }
            return value;
        }

        private void flush() {
            synchronized (lock) {
                String pending = drainLocked();
                if (pending != null) {
                    // Dispatch under the same lock as append() to keep batches ordered.
                    dispatchNativeStockfishOutput(session, pending);
                }
            }
        }
    }

    private void readNativeStockfishOutput(long session, Process process) {
        NativeOutputBatcher batcher = new NativeOutputBatcher(session);
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(process.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                batcher.append(line);
            }
        } catch (IOException ignored) {
            // Process shutdown closes the stream; unexpected exits are reported below.
        } finally {
            batcher.flush();
            boolean unexpected;
            synchronized (nativeEngineLock) {
                unexpected = session == nativeEngineSession && nativeEngineProcess == process;
                if (unexpected) {
                    nativeEngineProcess = null;
                    nativeEngineMode = null;
                    nativeEngineInput = null;
                }
            }
            if (unexpected) {
                dispatchNativeStockfishError(session, "O processo nativo do Stockfish foi encerrado.");
            }
        }
    }

    /** Synchronization and terminal lines flush immediately so the page never waits for a batch window. */
    private static boolean isNativeFlushLine(String line) {
        return "uciok".equals(line) || "readyok".equals(line) || line.startsWith("bestmove");
    }

    private void dispatchNativeStockfishOutput(long session, String lines) {
        WebView target = webView;
        if (target == null) {
            return;
        }
        target.post(() -> {
            if (target != webView || session != nativeEngineSession) {
                return;
            }
            String script = "window.__moveByMoveNativeStockfishReceive?.("
                    + JSONObject.quote(lines) + ")";
            target.evaluateJavascript(script, null);
        });
    }

    private void dispatchNativeStockfishError(long session, String message) {
        WebView target = webView;
        if (target == null) {
            return;
        }
        target.post(() -> {
            if (target != webView || session != nativeEngineSession) {
                return;
            }
            String script = "window.__moveByMoveNativeStockfishError?.("
                    + JSONObject.quote(message) + ")";
            target.evaluateJavascript(script, null);
        });
    }

    private void sendNativeStockfishCommand(String command) {
        synchronized (nativeEngineLock) {
            if (!isProcessAlive(nativeEngineProcess) || nativeEngineInput == null) {
                throw new IllegalStateException("O Stockfish nativo não está em execução.");
            }
            try {
                nativeEngineInput.write(command);
                nativeEngineInput.newLine();
                nativeEngineInput.flush();
            } catch (IOException error) {
                throw new IllegalStateException("Falha ao enviar comando ao Stockfish nativo.", error);
            }
        }
    }

    private void stopNativeStockfishProcess() {
        final Process process;
        synchronized (nativeEngineLock) {
            process = nativeEngineProcess;
            BufferedWriter input = nativeEngineInput;
            nativeEngineSession++;
            nativeEngineProcess = null;
            nativeEngineMode = null;
            nativeEngineInput = null;
            if (input != null) {
                try {
                    input.write("quit");
                    input.newLine();
                    input.flush();
                } catch (IOException ignored) {
                    // Continue with process termination.
                }
                try {
                    input.close();
                } catch (IOException ignored) {
                    // The process is being stopped.
                }
            }
        }

        if (process != null) {
            Thread cleanup = new Thread(() -> {
                try {
                    if (!process.waitFor(3, TimeUnit.SECONDS)) {
                        process.destroy();
                    }
                    if (!process.waitFor(500, TimeUnit.MILLISECONDS)) {
                        process.destroyForcibly();
                    }
                } catch (InterruptedException interrupted) {
                    Thread.currentThread().interrupt();
                    process.destroyForcibly();
                }
            }, "MoveByMove-Stockfish-Stop");
            cleanup.setDaemon(true);
            cleanup.start();
        }
    }

    private void checkLocalMultithreadingSupport() {
        if (threadingWarningShown || webView == null) {
            return;
        }
        webView.evaluateJavascript(
                "!!window.MoveByMoveAndroid?.supportsNativeStockfish?.() || !!window.MoveByMoveAndroid?.supportsNativeLiteStockfish?.() || (!!window.crossOriginIsolated && typeof window.SharedArrayBuffer !== 'undefined')",
                result -> {
                    if (!threadingWarningShown && "false".equals(result)) {
                        threadingWarningShown = true;
                        Toast.makeText(
                                MainActivity.this,
                                "O motor continua rodando no celular. Este WebView não habilitou múltiplas threads; atualize o Android System WebView para tentar ativá-las.",
                                Toast.LENGTH_LONG
                        ).show();
                    }
                }
        );
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        if (webView != null) {
            webView.saveState(outState);
        }
        super.onSaveInstanceState(outState);
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
    }

    @Override
    protected void onPause() {
        try {
            sendNativeStockfishCommand("stop");
        } catch (IllegalStateException ignored) {
            // The native process may not have been started yet.
        }
        if (webView != null) {
            webView.onPause();
        }
        super.onPause();
    }

    @SuppressWarnings("deprecation")
    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == CREATE_DOCUMENT_REQUEST_CODE) {
            String content = pendingExportContent;
            pendingExportContent = null;
            if (resultCode == RESULT_OK && data != null && data.getData() != null && content != null) {
                try (OutputStream output = getContentResolver().openOutputStream(data.getData(), "w")) {
                    if (output == null) {
                        throw new IOException("Could not open selected document.");
                    }
                    output.write(content.getBytes(StandardCharsets.UTF_8));
                    Toast.makeText(this, "PGN salvo com sucesso.", Toast.LENGTH_SHORT).show();
                } catch (IOException ignored) {
                    Toast.makeText(this, "Não foi possível salvar o arquivo PGN.", Toast.LENGTH_LONG).show();
                }
            }
            return;
        }
        if (requestCode == FILE_CHOOSER_REQUEST_CODE) {
            if (fileChooserCallback != null) {
                Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
                fileChooserCallback.onReceiveValue(results);
                fileChooserCallback = null;
            }
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        trustedAppPage = false;
        pendingExportContent = null;
        stopNativeStockfishProcess();
        nativeOutputScheduler.shutdownNow();
        if (fileChooserCallback != null) {
            fileChooserCallback.onReceiveValue(null);
            fileChooserCallback = null;
        }
        if (webView != null) {
            webView.stopLoading();
            webView.setWebChromeClient(null);
            webView.setWebViewClient(null);
            webView.removeAllViews();
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
