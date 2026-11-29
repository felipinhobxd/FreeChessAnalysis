# Android release signing

Production APKs must use one persistent private keystore. The keystore and its passwords are intentionally kept out of Git.

## GitHub Actions secrets

Create these repository secrets in **Settings → Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Base64-encoded contents of the PKCS#12 keystore |
| `ANDROID_KEYSTORE_PASSWORD` | Store password |
| `ANDROID_KEY_ALIAS` | `move-by-move` |
| `ANDROID_KEY_PASSWORD` | Private-key password |

The production Android workflow fails closed if any secret is missing. Pull-request builds create a throwaway PKCS#12 key in the runner and exercise the same Gradle release-signing path without exposing the production key. Only a push to `main` can publish a release, and that path requires all four secrets.

PowerShell can produce the Base64 value from the saved keystore:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes(".\move-by-move-release.p12"))
```

## Certificate identity

SHA-256 fingerprint:

`42:8E:BA:4C:E0:F1:B8:60:CC:E5:59:B0:40:92:6C:A3:61:9B:5F:B9:27:2D:F4:27:DE:96:F6:B1:B6:C4:99:EC`

Keep at least two offline backups of the keystore and its passwords. Anyone who obtains both can sign application updates as Move by Move. Do not upload them to this repository or attach them to a public issue.

## Migration from Android v1.1.1

The existing v1.1.1 APK was signed with a temporary GitHub-runner debug key, not this persistent key. Android will not accept an update signed by a different certificate. Users currently on v1.1.1 must uninstall that build once, install v1.1.2, and then future versions can update in place with the persistent key. Uninstalling removes app-local data, so export or back up anything important first.
