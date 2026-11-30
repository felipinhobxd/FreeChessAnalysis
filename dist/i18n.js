const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'pt-BR', name: 'Português (Brasil)' },
  { code: 'es', name: 'Español' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' },
  { code: 'nl', name: 'Nederlands' },
  { code: 'ru', name: 'Русский' },
  { code: 'zh-CN', name: '中文（简体）' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'ar', name: 'العربية' },
  { code: 'hi', name: 'हिन्दी' },
];

const CODES = LANGUAGES.map(language => language.code);
const MESSAGES = {
  "Princípios": ["Principles","Princípios","Principios","Principes","Grundsätze","Principi","Principes","Принципы","原则","原則","원칙","İlkeler","المبادئ","सिद्धांत"],
  "Amostra curta": ["Small sample","Amostra curta","Muestra pequeña","Petit échantillon","Kleine Stichprobe","Campione ridotto","Kleine steekproef","Малая выборка","样本较少","少数例","작은 표본","Küçük örneklem","عينة صغيرة","छोटा नमूना"],
  "Consistente": ["Consistent","Consistente","Constante","Régulier","Konstant","Costante","Consistent","Стабильно","稳定","安定","일관됨","Tutarlı","متسق","सुसंगत"],
  "A rever": ["Needs review","A rever","Por revisar","À revoir","Überprüfen","Da rivedere","Te bekijken","К разбору","待复盘","要検討","검토 필요","İncelenmeli","يحتاج مراجعة","समीक्षा करें"],
  "Misto": ["Mixed","Misto","Mixto","Variable","Gemischt","Misto","Gemengd","Смешанно","表现不一","まちまち","혼합","Karışık","متفاوت","मिश्रित"],
  "Voltar à partida": ["Return to game","Voltar à partida","Volver a la partida","Revenir à la partie","Zur Partie","Torna alla partita","Terug naar partij","Вернуться к партии","返回对局","対局に戻る","대국으로 돌아가기","Oyuna dön","العودة للمباراة","खेल पर लौटें"],
  "Segurança do rei": ["King safety","Segurança do rei","Seguridad del rey","Sécurité du roi","Königssicherheit","Sicurezza del re","Koningsveiligheid","Безопасность короля","王的安全","キングの安全","왕의 안전","Şah güvenliği","أمان الملك","राजा की सुरक्षा"],
  "Desenvolvimento": ["Development","Desenvolvimento","Desarrollo","Développement","Entwicklung","Sviluppo","Ontwikkeling","Развитие","出子","展開","전개","Gelişim","التطوير","विकास"],
  "Centro": ["Center","Centro","Centro","Centre","Zentrum","Centro","Centrum","Центр","中心","中央","중앙","Merkez","الوسط","केंद्र"],
  "Coluna aberta": ["Open file","Coluna aberta","Columna abierta","Colonne ouverte","Offene Linie","Colonna aperta","Open lijn","Открытая линия","开放线","オープンファイル","열린 파일","Açık hat","عمود مفتوح","खुली फ़ाइल"],
  "Atividade das peças": ["Piece activity","Atividade das peças","Actividad de las piezas","Activité des pièces","Figurenaktivität","Attività dei pezzi","Stukactiviteit","Активность фигур","子力活动","駒の活動性","기물 활동","Taş etkinliği","نشاط القطع","मोहरे की सक्रियता"],
  "Atividade do rei": ["King activity","Atividade do rei","Actividad del rey","Activité du roi","Königsaktivität","Attività del re","Koningsactiviteit","Активность короля","王的活动","キングの活動","왕의 활동","Şah etkinliği","نشاط الملك","राजा की सक्रियता"],
  "Estrutura de peões": ["Pawn structure","Estrutura de peões","Estructura de peones","Structure de pions","Bauernstruktur","Struttura pedonale","Pionnenstructuur","Пешечная структура","兵形","ポーン構造","폰 구조","Piyon yapısı","بنية البيادق","प्यादों की संरचना"],
  "Peão passado": ["Passed pawn","Peão passado","Peón pasado","Pion passé","Freibauer","Pedone passato","Vrijpion","Проходная пешка","通路兵","パスポーン","패스드 폰","Geçer piyon","بيدق سالك","पारित प्यादा"],
  "Madeira": ["Wood","Madeira","Madera","Bois","Holz","Legno","Hout","Дерево","木质","木製","나무","Ahşap","خشب","लकड़ी"],
  "Som das peças": ["Piece sounds","Som das peças","Sonidos de piezas","Sons des pièces","Figurenklänge","Suoni dei pezzi","Stukgeluiden","Звуки фигур","棋子音效","駒音","기물 소리","Taş sesleri","أصوات القطع","मोहरे की ध्वनियाँ"],
  "Legenda": ["Legend","Legenda","Leyenda","Légende","Legende","Legenda","Legenda","Условные обозначения","图例","凡例","범례","Gösterge","مفتاح الرسم","संकेत"],
  "Sem posição relevante": ["No relevant position","Sem posição relevante"],
  "Imprecisões ou erros": ["Inaccuracies or errors","Imprecisões ou erros"],
  "Revisão incompleta": ["Review incomplete","Revisão incompleta"],
  "Fora da amostra": ["Outside the sample","Fora da amostra"],
  "Ritmo sem calibração": ["Uncalibrated time control","Ritmo sem calibração"],
  "Método e validação": ["Method and validation","Método e validação"],
  "Faixa de referência Lichess. Uma partida tem alta incerteza.": ["Lichess reference range. A single game carries substantial uncertainty.","Faixa de referência Lichess. Uma partida tem alta incerteza."],
  "Nenhum momento destacado na análise disponível.": ["No key moment in the available analysis.","Nenhum momento destacado na análise disponível."],

  'Análise': ['Analysis','Análise','Análisis','Analyse','Analyse','Analisi','Analyse','Анализ','分析','解析','분석','Analiz','تحليل','विश्लेषण'],
  'Puzzles': ['Puzzles','Puzzles','Problemas','Problèmes','Aufgaben','Problemi','Puzzels','Задачи','谜题','パズル','퍼즐','Bulmacalar','الألغاز','पहेलियाँ'],
  'Arquivo': ['Library','Arquivo','Biblioteca','Bibliothèque','Bibliothek','Archivio','Bibliotheek','Библиотека','资料库','ライブラリ','보관함','Arşiv','المكتبة','लाइब्रेरी'],
  'Ajustes': ['Settings','Ajustes','Ajustes','Paramètres','Einstellungen','Impostazioni','Instellingen','Настройки','设置','設定','설정','Ayarlar','الإعدادات','सेटिंग्स'],
  'Créditos': ['Credits','Créditos','Créditos','Crédits','Mitwirkende','Crediti','Credits','Авторы','致谢','クレジット','크레딧','Katkıda bulunanlar','الاعتمادات','श्रेय'],
  'Análise de partida': ['Game analysis','Análise de partida','Análisis de partida','Analyse de partie','Partieanalyse','Analisi della partita','Partijanalyse','Анализ партии','棋局分析','棋譜解析','대국 분석','Oyun analizi','تحليل المباراة','खेल विश्लेषण'],
  'Motor local': ['Local engine','Motor local','Motor local','Moteur local','Lokale Engine','Motore locale','Lokale engine','Локальный движок','本地引擎','ローカルエンジン','로컬 엔진','Yerel motor','محرك محلي','स्थानीय इंजन'],
  'Tabuleiro': ['Chessboard','Tabuleiro','Tablero','Échiquier','Schachbrett','Scacchiera','Schaakbord','Шахматная доска','棋盘','チェス盤','체스판','Satranç tahtası','رقعة الشطرنج','शतरंज बोर्ड'],
  'Som do tabuleiro': ['Board sounds','Sons do tabuleiro','Sonidos del tablero','Sons de l’échiquier','Brettsounds','Suoni della scacchiera','Bordgeluiden','Звуки доски','棋盘音效','盤面サウンド','보드 사운드','Tahta sesleri','أصوات الرقعة','बोर्ड ध्वनियाँ'],
  'Tela cheia': ['Fullscreen','Tela cheia','Pantalla completa','Plein écran','Vollbild','Schermo intero','Volledig scherm','Полный экран','全屏','全画面','전체 화면','Tam ekran','ملء الشاشة','पूर्ण स्क्रीन'],
  'Xeque-mate': ['Checkmate','Xeque-mate','Jaque mate','Échec et mat','Schachmatt','Scacco matto','Schaakmat','Мат','将死','チェックメイト','체크메이트','Şah mat','كش مات','शह और मात'],
  'Navegação pelos lances': ['Move navigation','Navegação pelos lances','Navegación de jugadas','Navigation des coups','Zugnavigation','Navigazione mosse','Zetnavigatie','Навигация по ходам','棋步导航','手のナビゲーション','수 이동','Hamle gezintisi','التنقل بين النقلات','चाल नेविगेशन'],
  'Primeiro lance (Home)': ['First move (Home)','Primeiro lance (Home)','Primera jugada (Home)','Premier coup (Home)','Erster Zug (Home)','Prima mossa (Home)','Eerste zet (Home)','Первый ход (Home)','第一步 (Home)','最初の手 (Home)','첫 수 (Home)','İlk hamle (Home)','النقلة الأولى (Home)','पहली चाल (Home)'],
  'Voltar (←)': ['Back (←)','Voltar (←)','Atrás (←)','Précédent (←)','Zurück (←)','Indietro (←)','Terug (←)','Назад (←)','后退 (←)','戻る (←)','뒤로 (←)','Geri (←)','رجوع (←)','पीछे (←)'],
  'Reprodução automática (Espaço)': ['Autoplay (Space)','Reprodução automática (Espaço)','Reproducción automática (Espacio)','Lecture automatique (Espace)','Automatische Wiedergabe (Leertaste)','Riproduzione automatica (Spazio)','Automatisch afspelen (Spatie)','Автовоспроизведение (Пробел)','自动播放（空格）','自動再生（Space）','자동 재생 (Space)','Otomatik oynat (Boşluk)','تشغيل تلقائي (مسافة)','ऑटोप्ले (Space)'],
  'Avançar (→)': ['Forward (→)','Avançar (→)','Adelante (→)','Suivant (→)','Weiter (→)','Avanti (→)','Vooruit (→)','Вперёд (→)','前进 (→)','進む (→)','앞으로 (→)','İleri (→)','تقدم (→)','आगे (→)'],
  'Último lance (End)': ['Last move (End)','Último lance (End)','Última jugada (End)','Dernier coup (End)','Letzter Zug (End)','Ultima mossa (End)','Laatste zet (End)','Последний ход (End)','最后一步 (End)','最後の手 (End)','마지막 수 (End)','Son hamle (End)','النقلة الأخيرة (End)','अंतिम चाल (End)'],
  'Girar tabuleiro (F)': ['Flip board (F)','Girar tabuleiro (F)','Girar tablero (F)','Retourner l’échiquier (F)','Brett drehen (F)','Ruota scacchiera (F)','Bord draaien (F)','Перевернуть доску (F)','翻转棋盘 (F)','盤面を反転 (F)','보드 뒤집기 (F)','Tahtayı çevir (F)','قلب الرقعة (F)','बोर्ड पलटें (F)'],
  'Central de análise': ['Analysis workspace','Central de análise','Centro de análisis','Espace d’analyse','Analysebereich','Area di analisi','Analysecentrum','Рабочая область анализа','分析工作区','解析ワークスペース','분석 작업 공간','Analiz alanı','مساحة التحليل','विश्लेषण कार्यक्षेत्र'],
  'Compartilhar ou exportar': ['Share or export','Compartilhar ou exportar','Compartir o exportar','Partager ou exporter','Teilen oder exportieren','Condividi o esporta','Delen of exporteren','Поделиться или экспортировать','分享或导出','共有またはエクスポート','공유 또는 내보내기','Paylaş veya dışa aktar','مشاركة أو تصدير','साझा करें या निर्यात करें'],
  'Painéis': ['Panels','Painéis','Paneles','Panneaux','Bereiche','Pannelli','Panelen','Панели','面板','パネル','패널','Paneller','اللوحات','पैनल'],
  'Importar': ['Import','Importar','Importar','Importer','Importieren','Importa','Importeren','Импорт','导入','インポート','가져오기','İçe aktar','استيراد','आयात'],
  'Revisão': ['Review','Revisão','Revisión','Revue','Überprüfung','Revisione','Review','Обзор','复盘','レビュー','복기','İnceleme','مراجعة','समीक्षा'],
  'Variantes': ['Lines','Variantes','Variantes','Variantes','Varianten','Varianti','Varianten','Варианты','变化图','変化','수순','Varyantlar','التحليلات','विकल्प'],
  'Importar partida': ['Import a game','Importar partida','Importar partida','Importer une partie','Partie importieren','Importa partita','Partij importeren','Импортировать партию','导入棋局','棋譜をインポート','대국 가져오기','Oyun içe aktar','استيراد مباراة','खेल आयात करें'],
  'Cole uma partida, carregue um arquivo ou busque um jogador.': ['Paste a game, upload a file, or look up a player.','Cole uma partida, carregue um arquivo ou busque um jogador.','Pega una partida, sube un archivo o busca un jugador.','Collez une partie, importez un fichier ou recherchez un joueur.','Füge eine Partie ein, lade eine Datei hoch oder suche einen Spieler.','Incolla una partita, carica un file o cerca un giocatore.','Plak een partij, upload een bestand of zoek een speler.','Вставьте партию, загрузите файл или найдите игрока.','粘贴棋局、上传文件或搜索棋手。','棋譜を貼り付けるか、ファイルをアップロードするか、プレイヤーを検索してください。','대국을 붙여넣거나 파일을 업로드하거나 플레이어를 검색하세요.','Bir oyun yapıştırın, dosya yükleyin veya oyuncu arayın.','الصق مباراة أو حمّل ملفًا أو ابحث عن لاعب.','खेल पेस्ट करें, फ़ाइल अपलोड करें या खिलाड़ी खोजें।'],
  'Fonte da partida': ['Game source','Fonte da partida','Origen de la partida','Source de la partie','Partiequelle','Origine della partita','Partijbron','Источник партии','棋局来源','棋譜のソース','대국 출처','Oyun kaynağı','مصدر المباراة','खेल स्रोत'],
  'PGN da partida': ['Game PGN','PGN da partida','PGN de la partida','PGN de la partie','Partie-PGN','PGN della partita','Partij-PGN','PGN партии','棋局 PGN','棋譜 PGN','대국 PGN','Oyun PGN','PGN المباراة','खेल PGN'],
  'Abrir arquivo PGN': ['Open PGN file','Abrir arquivo PGN','Abrir archivo PGN','Ouvrir un fichier PGN','PGN-Datei öffnen','Apri file PGN','PGN-bestand openen','Открыть файл PGN','打开 PGN 文件','PGN ファイルを開く','PGN 파일 열기','PGN dosyası aç','فتح ملف PGN','PGN फ़ाइल खोलें'],
  'Analisar partida': ['Analyze game','Analisar partida','Analizar partida','Analyser la partie','Partie analysieren','Analizza partita','Partij analyseren','Анализировать партию','分析棋局','棋譜を分析','대국 분석','Oyunu analiz et','تحليل المباراة','खेल का विश्लेषण करें'],
  'Explorar': ['Explore','Explorar','Explorar','Explorer','Entdecken','Esplora','Ontdekken','Исследовать','探索','探索','둘러보기','Keşfet','استكشف','एक्सप्लोर करें'],
  'Partida de exemplo': ['Sample game','Partida de exemplo','Partida de ejemplo','Partie exemple','Beispielpartie','Partita di esempio','Voorbeeldpartij','Пример партии','示例棋局','サンプル棋譜','예제 대국','Örnek oyun','مباراة تجريبية','उदाहरण खेल'],
  'Mate do Pastor': ['Scholar’s Mate','Mate do Pastor','Mate del pastor','Mat du berger','Schäfermatt','Matto del barbiere','Herdersmat','Детский мат','学者杀','初心者殺し','초보자 메이트','Aptal matı','مات الراعي','चरवाहे का मात'],
  'Analisar o tabuleiro atual': ['Analyze current position','Analisar o tabuleiro atual','Analizar la posición actual','Analyser la position actuelle','Aktuelle Stellung analysieren','Analizza la posizione corrente','Huidige stelling analyseren','Анализировать текущую позицию','分析当前局面','現在の局面を分析','현재 포지션 분석','Mevcut konumu analiz et','تحليل الوضع الحالي','वर्तमान स्थिति का विश्लेषण करें'],
  'Revisão da partida': ['Game review','Revisão da partida','Revisión de la partida','Revue de la partie','Partieüberprüfung','Revisione della partita','Partijreview','Обзор партии','棋局复盘','棋譜レビュー','대국 복기','Oyun incelemesi','مراجعة المباراة','खेल समीक्षा'],
  'Revisar': ['Review','Revisar','Revisar','Revoir','Überprüfen','Rivedi','Reviewen','Обзор','复盘','レビュー','복기','İncele','مراجعة','समीक्षा'],
  'Equilíbrio da partida': ['Game balance','Equilíbrio da partida','Equilibrio de la partida','Équilibre de la partie','Partiebilanz','Equilibrio della partita','Partijbalans','Баланс партии','棋局走势','形勢バランス','대국 균형','Oyun dengesi','توازن المباراة','खेल संतुलन'],
  'Gráfico da avaliação ao longo da partida. Os marcadores coloridos identificam lances classificados e podem ser selecionados para navegar até eles.': ['Evaluation chart across the game. Colored markers identify classified moves and can be selected to navigate to them.','Gráfico da avaliação ao longo da partida. Os marcadores coloridos identificam lances classificados e podem ser selecionados para navegar até eles.','Gráfico de evaluación de la partida. Los marcadores de colores identifican jugadas clasificadas y se pueden seleccionar para navegar hasta ellas.','Graphique d’évaluation de la partie. Les marqueurs colorés identifient les coups classés et permettent d’y accéder.','Bewertungsdiagramm der Partie. Farbige Markierungen kennzeichnen bewertete Züge und ermöglichen die Navigation zu ihnen.','Grafico della valutazione della partita. Gli indicatori colorati identificano le mosse classificate e consentono di raggiungerle.','Evaluatiegrafiek van de partij. Gekleurde markeringen geven geclassificeerde zetten aan en zijn selecteerbaar.','График оценки партии. Цветные маркеры обозначают классифицированные ходы и позволяют перейти к ним.','整局评估图。彩色标记表示已分类的着法，点击即可跳转。','対局全体の評価グラフ。色付きマーカーは分類された手を示し、選択すると移動できます。','대국 전체의 평가 그래프입니다. 색상 표시는 분류된 수를 나타내며 선택하여 이동할 수 있습니다.','Oyun boyunca değerlendirme grafiği. Renkli işaretler sınıflandırılmış hamleleri gösterir ve seçilerek o hamleye gidilebilir.','مخطط تقييم المباراة. تشير العلامات الملونة إلى النقلات المصنفة ويمكن تحديدها للانتقال إليها.','पूरे खेल का मूल्यांकन चार्ट। रंगीन मार्कर वर्गीकृत चालें दिखाते हैं और चुनकर उन तक पहुँचा जा सकता है।'],
  'Legenda das classificações': ['Move classification legend','Legenda das classificações','Leyenda de clasificaciones','Légende des classifications','Legende der Zugbewertungen','Legenda delle classificazioni','Legenda met zetclassificaties','Легенда классификаций','着法分类图例','手の分類凡例','수 분류 범례','Hamle sınıflandırma açıklaması','مفتاح تصنيفات النقلات','चाल वर्गीकरण संकेत'],
  'Brilhante': ['Brilliant','Brilhante','Brillante','Brillant','Glänzend','Brillante','Briljant','Блестящий','妙手','妙手','묘수','Parlak','رائع','शानदार'],
  "Desempenho estimado com curvas de aproximadamente 16 mil partidas do Chess.com. É uma estimativa por partida, não o rating real do jogador.": ["The performance estimate uses accuracy curves from approximately 16,000 Chess.com games. It is a single-game estimate, not the player's actual rating.","Desempenho estimado com curvas de aproximadamente 16 mil partidas do Chess.com. É uma estimativa por partida, não o rating real do jogador.","El rendimiento estimado usa curvas de aproximadamente 16.000 partidas de Chess.com. Es una estimación por partida, no el rating real del jugador.","La performance estimée utilise des courbes issues d’environ 16 000 parties Chess.com. C’est une estimation sur une partie, pas le classement réel du joueur.","Die Leistungsschätzung nutzt Genauigkeitskurven aus etwa 16.000 Chess.com-Partien. Sie ist eine Schätzung für eine einzelne Partie, nicht die tatsächliche Wertung.","La prestazione stimata usa curve basate su circa 16.000 partite Chess.com. È una stima per una partita, non il rating reale del giocatore.","De geschatte prestatie gebruikt nauwkeurigheidscurves uit ongeveer 16.000 Chess.com-partijen. Het is een schatting voor één partij, niet de echte rating van de speler.","Оценка результата основана на кривых точности примерно 16 000 партий Chess.com. Это оценка одной партии, а не реальный рейтинг игрока.","表现估算基于约 16,000 场 Chess.com 对局的准确率曲线。它是单局估算值，并非玩家的真实等级分。","推定パフォーマンスは約16,000局のChess.comの精度曲線に基づきます。1局の推定値であり、実際のレーティングではありません。","추정 실력은 약 16,000개의 Chess.com 게임 정확도 곡선을 사용합니다. 한 경기의 추정치이며 실제 레이팅은 아닙니다.","Tahmini performans, yaklaşık 16.000 Chess.com oyunundan elde edilen doğruluk eğrilerini kullanır. Tek oyunluk bir tahmindir, oyuncunun gerçek ratingi değildir.","تستخدم تقديرات الأداء منحنيات الدقة المستمدة من نحو 16,000 مباراة على Chess.com. إنها تقدير لمباراة واحدة وليست التصنيف الفعلي للاعب.","प्रदर्शन का अनुमान लगभग 16,000 Chess.com खेलों के सटीकता वक्रों पर आधारित है। यह एक खेल का अनुमान है, खिलाड़ी की वास्तविक रेटिंग नहीं।"],
  "Intervalo aproximado: ": ["Estimated range: ","Intervalo aproximado: ","Intervalo aproximado: ","Intervalle approximatif : ","Ungefährer Bereich: ","Intervallo approssimativo: ","Geschat bereik: ","Примерный диапазон: ","估计范围：","推定範囲：","예상 범위: ","Tahmini aralık: ","النطاق التقريبي: ","अनुमानित सीमा: "],
  "Erro mediano de referência em uma partida: ±": ["Median single-game reference error: ±","Erro mediano de referência em uma partida: ±","Error mediano de referencia por partida: ±","Erreur médiane de référence sur une partie : ±","Medianer Referenzfehler pro Partie: ±","Errore mediano di riferimento per partita: ±","Mediane referentiefout per partij: ±","Медианная ошибка за одну партию: ±","单局参考中位误差：±","1局あたりの参考中央値誤差：±","단일 게임 기준 중앙 오차: ±","Tek oyun referans medyan hatası: ±","متوسط الخطأ المرجعي في مباراة واحدة: ±","एकल खेल संदर्भ माध्यिका त्रुटि: ±"],
  " pontos de rating.": [" rating points."," pontos de rating."," puntos de rating."," points de classement."," Wertungspunkte."," punti rating."," ratingpunten."," пунктов рейтинга.","等级分。","レーティングポイント。","레이팅 포인트."," rating puanı."," نقطة تصنيف."," रेटिंग अंक।"],
  "Desempenho estimado com curvas de aproximadamente 16 mil observações de jogadores em partidas do Chess.com. É uma estimativa por partida, não o rating real do jogador.": ["The estimate uses performance curves from approximately 16,000 player-game observations on Chess.com. It is a single-game estimate, not the player's actual rating.","Desempenho estimado com curvas de aproximadamente 16 mil observações de jogadores em partidas do Chess.com. É uma estimativa por partida, não o rating real do jogador.","El rendimiento estimado usa curvas de unas 16.000 observaciones de jugadores en partidas de Chess.com. Es una estimación por partida, no el rating real del jugador.","La performance estimée utilise des courbes issues d’environ 16 000 observations de joueurs dans des parties Chess.com. C’est une estimation sur une partie, pas le classement réel du joueur.","Die Leistungsschätzung nutzt Genauigkeitskurven aus etwa 16.000 Spieler-Partie-Beobachtungen auf Chess.com. Sie ist eine Schätzung für eine einzelne Partie, nicht die tatsächliche Wertung.","La prestazione stimata usa curve basate su circa 16.000 osservazioni di giocatori in partite Chess.com. È una stima per una partita, non il rating reale del giocatore.","De geschatte prestatie gebruikt nauwkeurigheidscurves uit ongeveer 16.000 speler-partijwaarnemingen op Chess.com. Het is een schatting voor één partij, niet de echte rating van de speler.","Оценка результата основана на кривых точности примерно 16 000 наблюдений за игроками в партиях Chess.com. Это оценка одной партии, а не реальный рейтинг игрока.","表现估算基于约 16,000 条 Chess.com 对局中的玩家数据。它是单局估算值，并非玩家的真实等级分。","推定パフォーマンスはChess.comの約16,000件のプレイヤー対局データに基づきます。1局の推定値であり、実際のレーティングではありません。","추정 실력은 약 16,000개의 Chess.com 플레이어 게임 관측치로 만든 정확도 곡선을 사용합니다. 한 경기의 추정치이며 실제 레이팅은 아닙니다.","Tahmini performans, Chess.com oyunlarındaki yaklaşık 16.000 oyuncu-gösteriminden elde edilen doğruluk eğrilerini kullanır. Tek oyunluk bir tahmindir, gerçek rating değildir.","تستخدم تقديرات الأداء منحنيات الدقة المستمدة من نحو 16,000 مشاهدة للاعبين في مباريات Chess.com. إنها تقدير لمباراة واحدة وليست التصنيف الفعلي للاعب.","प्रदर्शन का अनुमान लगभग 16,000 Chess.com खिलाड़ी-खेल अवलोकनों से बने सटीकता वक्रों पर आधारित है। यह एक खेल का अनुमान है, वास्तविक रेटिंग नहीं।"],
  "Erro absoluto mediano de referência em uma partida: ": ["Median absolute reference error for one game: ","Erro absoluto mediano de referência em uma partida: ","Error absoluto mediano de referencia por partida: ","Erreur absolue médiane de référence sur une partie : ","Medianer absoluter Referenzfehler pro Partie: ","Errore assoluto mediano di riferimento per partita: ","Mediane absolute referentiefout per partij: ","Медианная абсолютная ошибка за одну партию: ","单局参考绝对中位误差：","1局あたりの参考絶対中央値誤差：","단일 게임 기준 중앙 절대 오차: ","Tek oyun referans medyan mutlak hatası: ","الخطأ المطلق الوسيط المرجعي لمباراة واحدة: ","एकल खेल संदर्भ माध्यिका निरपेक्ष त्रुटि: "],
  'Ótimo': ['Great','Ótimo','Genial','Excellent','Großartig','Ottimo','Geweldig','Отлично','好棋','好手','훌륭한 수','Harika','رائع','शानदार'],
  'Oportunidade perdida': ['Missed opportunity','Oportunidade perdida','Oportunidad perdida','Occasion manquée','Verpasste Chance','Occasione mancata','Gemiste kans','Упущенный шанс','错失良机','逃したチャンス','놓친 기회','Kaçırılan fırsat','فرصة ضائعة','छूटा हुआ अवसर'],
  'Imprecisão': ['Inaccuracy','Imprecisão','Imprecisión','Imprécision','Ungenauigkeit','Imprecisione','Onnauwkeurigheid','Неточность','欠佳','疑問手','부정확','Hatalı','عدم دقة','अशुद्धि'],
  'Erro': ['Mistake','Erro','Error','Erreur','Fehler','Errore','Fout','Ошибка','失误','悪手','실수','Hata','خطأ','गलती'],
  'Erro grave': ['Blunder','Erro grave','Error grave','Gaffe','Patzer','Gravissimo errore','Blunder','Грубая ошибка','严重失误','大悪手','큰 실수','Büyük hata','خطأ فادح','बड़ी गलती'],
  'Teoria': ['Theory','Teoria','Teoría','Théorie','Theorie','Teoria','Theorie','Теория','理论','定跡','이론','Teori','نظرية','सिद्धांत'],
  'Início': ['Start','Início','Inicio','Début','Start','Inizio','Begin','Начало','开始','開始','시작','Başlangıç','البداية','शुरुआत'],
  'Fim': ['End','Fim','Fin','Fin','Ende','Fine','Einde','Конец','结束','終了','끝','Bitiş','النهاية','अंत'],
  'Momentos importantes': ['Key moments','Momentos importantes','Momentos clave','Moments clés','Wichtige Momente','Momenti chiave','Belangrijke momenten','Ключевые моменты','关键时刻','重要な局面','주요 순간','Önemli anlar','لحظات مهمة','महत्वपूर्ण क्षण'],
  ' lances': [' moves',' lances',' jugadas',' coups',' Züge',' mosse',' zetten',' ходов',' 步',' 手',' 수',' hamle',' نقلات',' चालें'],
  ' lance': [' move',' lance',' jugada',' coup',' Zug',' mossa',' zet',' ход',' 步',' 手',' 수',' hamle',' نقلة',' चाल'],
  'Precisão por jogador': ['Accuracy by player','Precisão por jogador','Precisión por jugador','Précision par joueur','Genauigkeit pro Spieler','Precisione per giocatore','Nauwkeurigheid per speler','Точность игроков','双方准确率','プレイヤー別精度','플레이어별 정확도','Oyuncuya göre doğruluk','الدقة لكل لاعب','खिलाड़ी के अनुसार सटीकता'],
  'Brancas': ['White','Brancas','Blancas','Blancs','Weiß','Bianco','Wit','Белые','白方','白','백','Beyaz','الأبيض','सफेद'],
  'Pretas': ['Black','Pretas','Negras','Noirs','Schwarz','Nero','Zwart','Чёрные','黑方','黒','흑','Siyah','الأسود','काला'],
  'Rating estimado por jogador': ['Estimated rating by player','Rating estimado por jogador','Rating estimado por jugador','Classement estimé par joueur','Geschätzte Wertung pro Spieler','Rating stimato per giocatore','Geschatte rating per speler','Оценка рейтинга игроков','玩家估算等级分','プレイヤー推定レーティング','플레이어 추정 레이팅','Oyuncuya göre tahmini rating','التصنيف التقديري لكل لاعب','खिलाड़ी का अनुमानित रेटिंग'],
  'Os ratings estimados aparecem após a análise de pelo menos cinco lances de cada jogador.': ['Estimated ratings appear after at least five moves per player have been analyzed.','Os ratings estimados aparecem após a análise de pelo menos cinco lances de cada jogador.','Los ratings estimados aparecen tras analizar al menos cinco jugadas de cada jugador.','Les classements estimés apparaissent après l’analyse d’au moins cinq coups par joueur.','Geschätzte Wertungen erscheinen nach der Analyse von mindestens fünf Zügen pro Spieler.','I rating stimati vengono mostrati dopo aver analizzato almeno cinque mosse per giocatore.','Geschatte ratings verschijnen nadat minstens vijf zetten per speler zijn geanalyseerd.','Оценка рейтинга появляется после анализа не менее пяти ходов каждого игрока.','分析双方至少五步后才会显示估算等级分。','各プレイヤーの手を5手以上分析すると推定レーティングが表示されます。','플레이어당 최소 5수 분석 후 추정 레이팅이 표시됩니다.','Her oyuncu için en az beş hamle analiz edildikten sonra tahmini rating gösterilir.','تظهر التصنيفات التقديرية بعد تحليل خمس نقلات على الأقل لكل لاعب.','प्रत्येक खिलाड़ी की कम से कम पाँच चालों का विश्लेषण होने के बाद अनुमानित रेटिंग दिखाई जाती है।'],
  'Estimativa aproximada baseada nas decisões analisadas pelo Stockfish. Não representa o rating real ou oficial de nenhum jogador.': ['An approximation based on decisions evaluated by Stockfish. It is not any player’s actual or official rating.','Estimativa aproximada baseada nas decisões analisadas pelo Stockfish. Não representa o rating real ou oficial de nenhum jogador.','Estimación aproximada basada en las decisiones evaluadas por Stockfish. No representa el rating real u oficial de ningún jugador.','Estimation approximative basée sur les décisions évaluées par Stockfish. Elle ne représente pas le classement réel ou officiel d’un joueur.','Näherungswert auf Basis der von Stockfish bewerteten Entscheidungen. Er entspricht keiner tatsächlichen oder offiziellen Spielerwertung.','Stima approssimativa basata sulle decisioni valutate da Stockfish. Non rappresenta il rating reale o ufficiale di alcun giocatore.','Benadering op basis van door Stockfish beoordeelde beslissingen. Dit is geen echte of officiële rating van een speler.','Приблизительная оценка на основе решений, проанализированных Stockfish. Она не является реальным или официальным рейтингом игрока.','该估算基于 Stockfish 对棋手决策的评估，不代表任何玩家的真实或官方等级分。','Stockfish が評価した指し手に基づく概算です。実際または公式のレーティングではありません。','Stockfish가 평가한 선택을 바탕으로 한 추정치이며 실제 또는 공식 레이팅이 아닙니다.','Stockfish tarafından değerlendirilen kararlara dayalı yaklaşık bir değerdir. Gerçek veya resmî oyuncu ratingi değildir.','تقدير تقريبي يعتمد على القرارات التي حللها Stockfish، ولا يمثل التصنيف الحقيقي أو الرسمي لأي لاعب.','Stockfish द्वारा विश्लेषित निर्णयों पर आधारित अनुमान है। यह किसी खिलाड़ी की वास्तविक या आधिकारिक रेटिंग नहीं है।'],
  'Classificação': ['Classification','Classificação','Clasificación','Classification','Bewertung','Classificazione','Classificatie','Классификация','分类','分類','분류','Sınıflandırma','التصنيف','वर्गीकरण'],
  'Precisão estimada e classificações calculadas a partir da avaliação do motor.': ['Estimated accuracy and classifications are calculated from engine evaluations.','Precisão estimada e classificações calculadas a partir da avaliação do motor.','La precisión y las clasificaciones estimadas se calculan a partir de las evaluaciones del motor.','La précision estimée et les classifications sont calculées à partir des évaluations du moteur.','Geschätzte Genauigkeit und Bewertungen werden aus den Engine-Analysen berechnet.','Precisione stimata e classificazioni sono calcolate dalle valutazioni del motore.','Geschatte nauwkeurigheid en classificaties worden berekend op basis van engine-evaluaties.','Точность и классификации рассчитываются на основе оценок движка.','估算准确率和分类根据引擎评估计算。','推定精度と分類はエンジンの評価に基づいて計算されます。','추정 정확도와 분류는 엔진 평가를 기반으로 계산됩니다.','Tahmini doğruluk ve sınıflandırmalar motor değerlendirmelerinden hesaplanır.','يتم حساب الدقة والتصنيفات التقديرية بناءً على تقييمات المحرك.','अनुमानित सटीकता और वर्गीकरण इंजन के मूल्यांकन से गणना किए जाते हैं।'],
  'Análise da posição': ['Position analysis','Análise da posição','Análisis de posición','Analyse de la position','Stellungsanalyse','Analisi della posizione','Positieanalyse','Анализ позиции','局面分析','局面分析','포지션 분석','Konum analizi','تحليل الوضع','स्थिति विश्लेषण'],
  'Motor aguardando análise': ['Engine ready','Motor aguardando análise','Motor en espera','Moteur en attente','Engine wartet auf Analyse','Motore in attesa','Engine wacht op analyse','Движок ожидает анализа','引擎等待分析','エンジン待機中','엔진 대기 중','Motor analiz bekliyor','المحرك بانتظار التحليل','इंजन विश्लेषण की प्रतीक्षा में'],
  'Puzzles da partida': ['Game puzzles','Puzzles da partida','Problemas de la partida','Problèmes de la partie','Partieaufgaben','Problemi della partita','Partijpuzzels','Задачи из партии','棋局谜题','棋譜パズル','대국 퍼즐','Oyun bulmacaları','ألغاز المباراة','खेल पहेलियाँ'],
  'Histórico de lances': ['Move history','Histórico de lances','Historial de jugadas','Historique des coups','Zugverlauf','Cronologia mosse','Zetgeschiedenis','История ходов','着法记录','棋譜','수 기록','Hamle geçmişi','سجل النقلات','चाल इतिहास'],
  'Configurações': ['Settings','Configurações','Configuración','Paramètres','Einstellungen','Impostazioni','Instellingen','Настройки','设置','設定','설정','Ayarlar','الإعدادات','सेटिंग्स'],
  'Fechar': ['Close','Fechar','Cerrar','Fermer','Schließen','Chiudi','Sluiten','Закрыть','关闭','閉じる','닫기','Kapat','إغلاق','बंद करें'],
  'Choose your analysis engine': ['Choose your analysis engine','Escolha o motor de análise','Elige tu motor de análisis','Choisissez votre moteur d’analyse','Wähle deine Analyse-Engine','Scegli il motore di analisi','Kies je analysemotor','Выберите движок анализа','选择分析引擎','解析エンジンを選択','분석 엔진 선택','Analiz motorunuzu seçin','اختر محرك التحليل','अपना विश्लेषण इंजन चुनें'],
  'Stockfish runs locally in your browser. You can change this later in Settings.': ['Stockfish runs locally in your browser. You can change this later in Settings.','O Stockfish funciona localmente no navegador. Você pode mudar essa opção depois em Ajustes.','Stockfish funciona localmente en tu navegador. Puedes cambiar esta opción más tarde en Ajustes.','Stockfish fonctionne localement dans votre navigateur. Vous pourrez modifier ce choix dans les paramètres.','Stockfish läuft lokal in deinem Browser. Du kannst diese Auswahl später in den Einstellungen ändern.','Stockfish funziona localmente nel browser. Puoi modificare questa scelta in seguito nelle impostazioni.','Stockfish draait lokaal in je browser. Je kunt dit later wijzigen bij Instellingen.','Stockfish работает локально в браузере. Позже этот выбор можно изменить в настройках.','Stockfish 在浏览器本地运行。你以后可以在设置中更改此选项。','Stockfish はブラウザー上でローカルに動作します。この選択は後から設定で変更できます。','Stockfish는 브라우저에서 로컬로 실행됩니다. 나중에 설정에서 변경할 수 있습니다.','Stockfish tarayıcınızda yerel olarak çalışır. Bu seçimi daha sonra Ayarlar bölümünden değiştirebilirsiniz.','يعمل Stockfish محليًا في متصفحك. يمكنك تغيير هذا الخيار لاحقًا من الإعدادات.','Stockfish आपके ब्राउज़र में स्थानीय रूप से चलता है। आप इसे बाद में सेटिंग में बदल सकते हैं।'],
  'Maximum strength · about 95 MB to download': ['Maximum strength · about 95 MB to download','Força máxima · download de aproximadamente 95 MB','Máxima fuerza · descarga de unos 95 MB','Force maximale · environ 95 Mo à télécharger','Maximale Spielstärke · etwa 95 MB Download','Massima forza · circa 95 MB da scaricare','Maximale speelsterkte · ongeveer 95 MB download','Максимальная сила · загрузка около 95 МБ','最高棋力 · 约需下载 95 MB','最高の棋力 · 約95 MBのダウンロード','최대 엔진 강도 · 약 95MB 다운로드','En yüksek güç · yaklaşık 95 MB indirme','أقصى قوة · تنزيل نحو 95 ميجابايت','अधिकतम ताकत · लगभग 95 MB डाउनलोड'],
  'Recommended balance · about 1.7 MB to download': ['Recommended balance · about 1.7 MB to download','Equilíbrio recomendado · download de aproximadamente 1,7 MB','Equilibrio recomendado · descarga de unos 1,7 MB','Équilibre recommandé · environ 1,7 Mo à télécharger','Empfohlene Balance · etwa 1,7 MB Download','Equilibrio consigliato · circa 1,7 MB da scaricare','Aanbevolen balans · ongeveer 1,7 MB download','Рекомендуемый баланс · загрузка около 1,7 МБ','推荐平衡模式 · 约需下载 1.7 MB','おすすめのバランス · 約1.7 MBのダウンロード','권장 균형 모드 · 약 1.7MB 다운로드','Önerilen denge · yaklaşık 1,7 MB indirme','توازن موصى به · تنزيل نحو 1.7 ميجابايت','अनुशंसित संतुलन · लगभग 1.7 MB डाउनलोड'],
  'Lower resource use · 8 MB hash and reduced analysis depth': ['Lower resource use · 8 MB hash and reduced analysis depth','Menor consumo · hash de 8 MB e menor profundidade de análise','Menor consumo · hash de 8 MB y menor profundidad de análisis','Moins de ressources · hash de 8 Mo et profondeur d’analyse réduite','Geringerer Ressourcenverbrauch · 8-MB-Hash und geringere Analysetiefe','Minore uso di risorse · hash da 8 MB e profondità di analisi ridotta','Lager verbruik · 8 MB hash en lagere analysediepte','Меньше ресурсов · хеш 8 МБ и меньшая глубина анализа','低资源模式 · 8 MB 哈希表并降低分析深度','低負荷モード · 8 MBのハッシュと解析深度の制限','저사양 모드 · 8MB 해시 및 분석 깊이 제한','Daha az kaynak kullanımı · 8 MB hash ve azaltılmış analiz derinliği','استهلاك أقل للموارد · ذاكرة تجزئة 8 ميجابايت وعمق تحليل أقل','कम संसाधन उपयोग · 8 MB हैश और कम विश्लेषण गहराई'],
  'Lite · baixo consumo': ['Lite · low resource','Lite · baixo consumo','Lite · bajo consumo','Lite · faible consommation','Lite · geringer Verbrauch','Lite · basso consumo','Lite · laag verbruik','Lite · низкое потребление','Lite · 低资源','Lite · 低負荷','Lite · 저사양','Lite · düşük kaynak kullanımı','Lite · استهلاك منخفض','Lite · कम संसाधन'],
  'O Lite é compacto e recomendado. O Completo usa a rede maior e exige mais recursos. O modo econômico mantém o Lite e limita hash e profundidade para reduzir o uso da CPU.': ['Lite is compact and recommended. Full uses the larger network and requires more resources. Economy keeps Lite but limits hash and search depth to reduce CPU use.','O Lite é compacto e recomendado. O Completo usa a rede maior e exige mais recursos. O modo econômico mantém o Lite e limita hash e profundidade para reduzir o uso da CPU.','Lite es compacto y recomendado. Completo usa una red neuronal mayor y requiere más recursos. El modo económico mantiene Lite, pero limita el hash y la profundidad para reducir el uso de CPU.','Lite est compact et recommandé. Full utilise un réseau plus grand et demande davantage de ressources. Le mode économique conserve Lite, mais limite le hash et la profondeur pour réduire l’usage du processeur.','Lite ist kompakt und empfohlen. Full nutzt ein größeres Netzwerk und benötigt mehr Ressourcen. Der Sparmodus behält Lite bei, begrenzt aber Hash und Suchtiefe, um die CPU zu entlasten.','Lite è compatto e consigliato. Full usa una rete più grande e richiede più risorse. La modalità economica mantiene Lite, ma limita hash e profondità per ridurre l’uso della CPU.','Lite is compact en aanbevolen. Full gebruikt een groter netwerk en vereist meer middelen. De zuinige modus behoudt Lite, maar beperkt hash en zoekdiepte om het CPU-verbruik te verlagen.','Lite компактен и рекомендуется. Full использует более крупную сеть и требует больше ресурсов. Экономичный режим сохраняет Lite, но ограничивает хеш и глубину поиска, снижая нагрузку на процессор.','Lite 体积小，适合大多数用户。Full 使用更大的网络，需要更多资源。节能模式仍使用 Lite，但会限制哈希表和搜索深度以降低 CPU 占用。','Lite は軽量でおすすめです。Full はより大きなネットワークを使い、より多くのリソースを必要とします。省電力モードは Lite のまま、ハッシュと探索深度を制限して CPU 使用量を抑えます。','Lite는 가볍고 권장되는 옵션입니다. Full은 더 큰 네트워크를 사용해 더 많은 리소스가 필요합니다. 절전 모드는 Lite를 유지하면서 해시와 탐색 깊이를 제한해 CPU 사용량을 줄입니다.','Lite kompakt ve önerilir. Full daha büyük bir ağ kullanır ve daha fazla kaynak gerektirir. Ekonomi modu Lite motorunu korur, ancak CPU kullanımını azaltmak için hash ve arama derinliğini sınırlar.','Lite صغير الحجم وموصى به. يستخدم Full شبكة أكبر ويتطلب موارد أكثر. يحتفظ الوضع الاقتصادي بمحرك Lite، لكنه يحد من الذاكرة المؤقتة وعمق البحث لتقليل استخدام المعالج.','Lite छोटा और अनुशंसित है। Full बड़ा नेटवर्क उपयोग करता है और अधिक संसाधन मांगता है। Economy मोड Lite को बनाए रखता है, लेकिन CPU उपयोग घटाने के लिए हैश और खोज गहराई सीमित करता है।'],
  'Carregando Lite econômico': ['Loading Lite economy mode','Carregando Lite econômico','Cargando Lite económico','Chargement du mode Lite économique','Lite-Sparmodus wird geladen','Caricamento della modalità Lite economica','Lite-zuinige modus laden','Загрузка экономичного режима Lite','正在加载 Lite 节能模式','Lite 省電モードを読み込み中','Lite 절전 모드 로드 중','Lite tasarruf modu yükleniyor','جارٍ تحميل وضع Lite الاقتصادي','Lite Economy मोड लोड हो रहा है'],
  'Modo econômico': ['Economy mode','Modo econômico','Modo económico','Mode économique','Sparmodus','Modalità economica','Zuinige modus','Экономичный режим','经济模式','省電モード','절전 모드','Ekonomi modu','الوضع الاقتصادي','इकोनॉमी मोड'],
  'Share privacy-minimised analysis data': ['Share privacy-minimised analysis data','Compartilhar estatísticas sem dados pessoais','Compartir estadísticas sin datos personales','Partager des statistiques sans données personnelles','Statistiken ohne persönliche Daten teilen','Condividi statistiche senza dati personali','Statistieken zonder persoonsgegevens delen','Делиться статистикой без личных данных','分享不含个人信息的统计数据','個人情報を含まない統計を共有','개인정보 없는 통계 공유','Kişisel veri içermeyen istatistikleri paylaş','مشاركة إحصاءات لا تتضمن بيانات شخصية','व्यक्तिगत डेटा रहित आँकड़े साझा करें'],
  'Contribute compact statistics to improve opening and rating models. No PGN, player names or usernames are uploaded.': ['Contribute compact statistics to improve opening and rating models. No PGN, player names or usernames are uploaded.','Contribua com estatísticas compactas para melhorar os modelos de abertura e rating. Nenhum PGN, nome ou username é enviado.','Contribuye con estadísticas compactas para mejorar los modelos de aperturas y rating. No se envían PGN, nombres ni usuarios.','Contribuez avec des statistiques compactes pour améliorer les modèles d’ouvertures et de classement. Aucun PGN, nom ou identifiant n’est envoyé.','Trage kompakte Statistiken zur Verbesserung von Eröffnungs- und Ratingmodellen bei. Keine PGN-Dateien, Spielernamen oder Benutzernamen werden hochgeladen.','Contribuisci con statistiche compatte per migliorare i modelli di apertura e rating. Non vengono caricati PGN, nomi o username.','Draag compacte statistieken bij om openings- en ratingmodellen te verbeteren. Er worden geen PGN-bestanden, namen of gebruikersnamen geüpload.','Помогите улучшить модели дебютов и рейтинга с помощью краткой статистики. PGN, имена и имена пользователей не отправляются.','贡献简要统计以改进开局和等级分模型。不会上传 PGN、棋手姓名或用户名。','序盤とレーティングモデルの改善に簡易統計を提供します。PGN、プレイヤー名、ユーザー名は送信されません。','오프닝 및 레이팅 모델 개선을 위해 요약 통계를 제공합니다. PGN, 선수 이름, 사용자 이름은 업로드되지 않습니다.','Açılış ve rating modellerini geliştirmek için özet istatistiklere katkıda bulunun. PGN, ad veya kullanıcı adı yüklenmez.','ساهم بإحصاءات مختصرة لتحسين نماذج الافتتاح والتصنيف. لا يتم رفع ملفات PGN أو الأسماء.','ओपनिंग और रेटिंग मॉडल सुधारने के लिए आँकड़े साझा करें। PGN, नाम या उपयोगकर्ता नाम अपलोड नहीं किए जाते।'],
  'Compartilhar estatísticas sem dados pessoais': ['Share privacy-minimised analysis data','Compartilhar estatísticas sem dados pessoais','Compartir estadísticas sin datos personales','Partager des statistiques sans données personnelles','Statistiken ohne persönliche Daten teilen','Condividi statistiche senza dati personali','Statistieken zonder persoonsgegevens delen','Делиться статистикой без личных данных','分享不含个人信息的统计数据','個人情報を含まない統計を共有','개인정보 없는 통계 공유','Kişisel veri içermeyen istatistikleri paylaş','مشاركة إحصاءات لا تتضمن بيانات شخصية','व्यक्तिगत डेटा रहित आँकड़े साझा करें'],
  'Opcional. Envia apenas estatísticas compactas das partidas revisadas. Não envia PGN, nomes, usernames ou links. Você pode desativar quando quiser.': ['Optional. Sends only compact statistics from reviewed games. No PGN, names, usernames or links are sent. You can turn it off any time.','Opcional. Envia apenas estatísticas compactas das partidas revisadas. Não envia PGN, nomes, usernames ou links. Você pode desativar quando quiser.','Opcional. Solo envía estadísticas compactas de las partidas revisadas. No envía PGN, nombres, usuarios ni enlaces. Puedes desactivarlo cuando quieras.','Facultatif. Envoie uniquement des statistiques compactes des parties analysées. Aucun PGN, nom, identifiant ou lien. Désactivable à tout moment.','Optional. Sendet nur kompakte Statistiken analysierter Partien. Keine PGN-Dateien, Namen, Benutzernamen oder Links. Jederzeit deaktivierbar.','Opzionale. Invia solo statistiche compatte delle partite analizzate. Non invia PGN, nomi, username o link. Disattivabile in ogni momento.','Optioneel. Verstuurt alleen compacte statistieken van beoordeelde partijen. Geen PGN, namen, gebruikersnamen of links. Altijd uitschakelbaar.','Необязательно. Отправляет только краткую статистику партий. PGN, имена и ссылки не отправляются. Можно отключить в любой момент.','可选。仅发送已复盘棋局的简要统计。不会发送 PGN、姓名、用户名或链接。可随时关闭。','任意設定です。レビューした対局の簡易統計のみ送信します。PGN、名前、ユーザー名、リンクは送信されません。いつでもオフにできます。','선택 사항입니다. 복기한 게임의 요약 통계만 전송합니다. PGN, 이름, 사용자 이름, 링크는 전송되지 않습니다. 언제든 끌 수 있습니다.','İsteğe bağlıdır. Yalnızca incelenen oyunların özet istatistiklerini gönderir. PGN, ad veya bağlantı gönderilmez. İstediğiniz zaman kapatabilirsiniz.','اختياري. يرسل إحصاءات مختصرة للمباريات التي تمت مراجعتها فقط. لا يرسل PGN أو الأسماء أو الروابط. يمكنك إيقافه متى شئت.','वैकल्पिक। केवल विश्लेषित खेलों के संक्षिप्त आँकड़े भेजता है। PGN, नाम या लिंक नहीं भेजे जाते। इसे कभी भी बंद किया जा सकता है।'],
  'Modo do Stockfish': ['Stockfish mode','Modo do Stockfish','Modo de Stockfish','Mode Stockfish','Stockfish-Modus','Modalità Stockfish','Stockfish-modus','Режим Stockfish','Stockfish 模式','Stockfish モード','Stockfish 모드','Stockfish modu','وضع Stockfish','Stockfish मोड'],
  'Lite (recomendado)': ['Lite (recommended)','Lite (recomendado)','Lite (recomendado)','Lite (recommandé)','Lite (empfohlen)','Lite (consigliato)','Lite (aanbevolen)','Lite (рекомендуется)','Lite（推荐）','Lite（推奨）','Lite (권장)','Lite (önerilen)','Lite (موصى به)','Lite (अनुशंसित)'],
  'Completo · mais forte (~95 MB)': ['Full · stronger (~95 MB)','Completo · mais forte (~95 MB)','Completo · más potente (~95 MB)','Complet · plus puissant (~95 Mo)','Vollversion · stärker (~95 MB)','Completo · più potente (~95 MB)','Volledig · krachtiger (~95 MB)','Полный · мощнее (~95 МБ)','完整 · 更强（约 95 MB）','フル · より強力（約95 MB）','전체 · 더 강력함 (약 95MB)','Tam · daha güçlü (~95 MB)','كامل · أقوى (~95 ميجابايت)','पूर्ण · अधिक शक्तिशाली (~95 MB)'],
  'O Lite é carregado por padrão. O Completo continua disponível para análises mais exigentes e baixa cerca de 95 MB.': ['Lite loads by default. Full remains available for demanding analysis and downloads about 95 MB.','O Lite é carregado por padrão. O Completo continua disponível para análises mais exigentes e baixa cerca de 95 MB.','Lite se carga de forma predeterminada. Completo sigue disponible para análisis exigentes y descarga unos 95 MB.','Lite est chargé par défaut. La version complète reste disponible pour les analyses exigeantes et télécharge environ 95 Mo.','Lite wird standardmäßig geladen. Full bleibt für anspruchsvollere Analysen verfügbar und lädt etwa 95 MB herunter.','Lite viene caricato per impostazione predefinita. Completo resta disponibile per analisi più impegnative e scarica circa 95 MB.','Lite wordt standaard geladen. Full blijft beschikbaar voor zwaardere analyses en downloadt ongeveer 95 MB.','По умолчанию загружается Lite. Полная версия доступна для сложного анализа и загружает около 95 МБ.','默认加载 Lite。完整版本可用于更深入的分析，下载量约为 95 MB。','デフォルトでは Lite が読み込まれます。より高度な分析にはフル版を利用でき、約95 MBをダウンロードします。','기본적으로 Lite가 로드됩니다. 더 까다로운 분석에는 Full을 사용할 수 있으며 약 95MB를 다운로드합니다.','Varsayılan olarak Lite yüklenir. Daha zorlu analizler için Full seçeneği kullanılabilir ve yaklaşık 95 MB indirir.','يتم تحميل Lite افتراضيًا. يظل الإصدار الكامل متاحًا للتحليلات المتقدمة ويتطلب تنزيل نحو 95 ميجابايت.','डिफ़ॉल्ट रूप से Lite लोड होता है। अधिक कठिन विश्लेषण के लिए Full उपलब्ध है और लगभग 95 MB डाउनलोड करता है।'],
  'Profundidade da revisão': ['Review depth','Profundidade da revisão','Profundidad de revisión','Profondeur de révision','Analysetiefe','Profondità revisione','Reviewdiepte','Глубина анализа','复盘深度','レビュー深度','복기 깊이','İnceleme derinliği','عمق المراجعة','समीक्षा गहराई'],
  'Profundidade das variantes': ['Variation depth','Profundidade das variantes','Profundidad de variantes','Profondeur des variantes','Varianten-Tiefe','Profondità varianti','Variantdiepte','Глубина вариантов','变化深度','変化の深さ','수순 깊이','Varyant derinliği','عمق التحليلات','विकल्प गहराई'],
  'Linhas simultâneas': ['Parallel lines','Linhas simultâneas','Líneas simultáneas','Lignes simultanées','Gleichzeitige Varianten','Linee simultanee','Gelijktijdige lijnen','Одновременные линии','同时变化图','同時ライン','동시 라인','Eşzamanlı çizgiler','الخطوط المتزامنة','एक साथ लाइनें'],
  'Conjunto de peças': ['Piece set','Conjunto de peças','Conjunto de piezas','Jeu de pièces','Figurensatz','Set di pezzi','Stukkenset','Набор фигур','棋子样式','駒セット','기물 세트','Taş seti','مجموعة القطع','मोहरों का सेट'],
  'Clássicas · Cburnett': ['Classic · Cburnett','Clássicas · Cburnett','Clásicas · Cburnett','Classique · Cburnett','Klassisch · Cburnett','Classico · Cburnett','Klassiek · Cburnett','Классика · Cburnett','经典 · Cburnett','クラシック · Cburnett','클래식 · Cburnett','Klasik · Cburnett','كلاسيكي · Cburnett','क्लासिक · Cburnett'],
  'Ateliê': ['Atelier','Ateliê','Atelier','Atelier','Atelier','Atelier','Atelier','Ателье','工坊','アトリエ','아틀리에','Atölye','أتيليه','एटेलियर'],
  'Sons do tabuleiro': ['Board sounds','Sons do tabuleiro','Sonidos del tablero','Sons de l’échiquier','Brettsounds','Suoni della scacchiera','Bordgeluiden','Звуки доски','棋盘音效','盤面サウンド','보드 사운드','Tahta sesleri','أصوات الرقعة','बोर्ड ध्वनियाँ'],
  'Volume dos sons': ['Sound volume','Volume dos sons','Volumen de sonido','Volume sonore','Lautstärke','Volume audio','Geluidsvolume','Громкость звука','音量','音量','볼륨','Ses seviyesi','مستوى الصوت','ध्वनि वॉल्यूम'],
  'Velocidade das animações': ['Animation speed','Velocidade das animações','Velocidad de animación','Vitesse des animations','Animationsgeschwindigkeit','Velocità animazioni','Animatiesnelheid','Скорость анимации','动画速度','アニメーション速度','애니메이션 속도','Animasyon hızı','سرعة الحركة','एनीमेशन गति'],
  'Natural': ['Natural','Natural','Natural','Naturelle','Natürlich','Naturale','Natuurlijk','Естественная','自然','自然','자연스러움','Doğal','طبيعي','प्राकृतिक'],
  'Lenta': ['Slow','Lenta','Lenta','Lente','Langsam','Lenta','Langzaam','Медленно','慢','遅い','느림','Yavaş','بطيء','धीमा'],
  'Normal': ['Normal','Normal','Normal','Normale','Normal','Normale','Normaal','Обычная','正常','標準','보통','Normal','عادي','सामान्य'],
  'Rápida': ['Fast','Rápida','Rápida','Rapide','Schnell','Veloce','Snel','Быстро','快','速い','빠름','Hızlı','سريع','तेज़'],
  'Animação de xeque-mate': ['Checkmate animation','Animação de xeque-mate','Animación de jaque mate','Animation d’échec et mat','Schachmatt-Animation','Animazione scacco matto','Schaakmat-animatie','Анимация мата','将死动画','チェックメイト演出','체크메이트 애니메이션','Şah mat animasyonu','رسوم كش مات','शह-मात एनीमेशन'],
  'Mostrar melhor lance': ['Show best move','Mostrar melhor lance','Mostrar mejor jugada','Afficher le meilleur coup','Besten Zug anzeigen','Mostra la mossa migliore','Beste zet tonen','Показать лучший ход','显示最佳着法','最善手を表示','최선 수 표시','En iyi hamleyi göster','إظهار أفضل نقلة','सर्वश्रेष्ठ चाल दिखाएँ'],
  'Mostrar coordenadas': ['Show coordinates','Mostrar coordenadas','Mostrar coordenadas','Afficher les coordonnées','Koordinaten anzeigen','Mostra coordinate','Coördinaten tonen','Показать координаты','显示坐标','座標を表示','좌표 표시','Koordinatları göster','إظهار الإحداثيات','निर्देशांक दिखाएँ'],
  'Arquivo local': ['Local library','Arquivo local','Biblioteca local','Bibliothèque locale','Lokale Bibliothek','Archivio locale','Lokale bibliotheek','Локальная библиотека','本地资料库','ローカルライブラリ','로컬 보관함','Yerel arşiv','المكتبة المحلية','स्थानीय लाइब्रेरी'],
  'Copiar link da partida': ['Copy game link','Copiar link da partida','Copiar enlace de la partida','Copier le lien de la partie','Partielink kopieren','Copia link partita','Partijlink kopiëren','Скопировать ссылку на партию','复制棋局链接','棋譜リンクをコピー','대국 링크 복사','Oyun bağlantısını kopyala','نسخ رابط المباراة','खेल लिंक कॉपी करें'],
  'Copiar FEN atual': ['Copy current FEN','Copiar FEN atual','Copiar FEN actual','Copier le FEN actuel','Aktuelle FEN kopieren','Copia FEN corrente','Huidige FEN kopiëren','Скопировать текущий FEN','复制当前 FEN','現在のFENをコピー','현재 FEN 복사','Mevcut FEN’i kopyala','نسخ FEN الحالي','वर्तमान FEN कॉपी करें'],
  'Copiar PGN': ['Copy PGN','Copiar PGN','Copiar PGN','Copier PGN','PGN kopieren','Copia PGN','PGN kopiëren','Скопировать PGN','复制 PGN','PGNをコピー','PGN 복사','PGN’yi kopyala','نسخ PGN','PGN कॉपी करें'],
  'Baixar PGN': ['Download PGN','Baixar PGN','Descargar PGN','Télécharger PGN','PGN herunterladen','Scarica PGN','PGN downloaden','Скачать PGN','下载 PGN','PGNをダウンロード','PGN 다운로드','PGN indir','تنزيل PGN','PGN डाउनलोड करें'],
  'Salvar no arquivo local': ['Save to local library','Salvar no arquivo local','Guardar en la biblioteca local','Enregistrer dans la bibliothèque locale','In lokaler Bibliothek speichern','Salva nell’archivio locale','Opslaan in lokale bibliotheek','Сохранить в локальную библиотеку','保存到本地资料库','ローカルライブラリに保存','로컬 보관함에 저장','Yerel arşive kaydet','حفظ في المكتبة المحلية','स्थानीय लाइब्रेरी में सहेजें'],
  'Promover peão': ['Promote pawn','Promover peão','Coronar peón','Promotion du pion','Bauernumwandlung','Promozione del pedone','Pion promoveren','Превращение пешки','兵升变','ポーンの昇格','폰 승격','Piyonu terfi ettir','ترقية البيدق','प्यादे को बढ़ावा दें'],
  'Trocar idioma': ['Change language','Trocar idioma','Cambiar idioma','Changer de langue','Sprache ändern','Cambia lingua','Taal wijzigen','Сменить язык','更改语言','言語を変更','언어 변경','Dili değiştir','تغيير اللغة','भाषा बदलें'],
  'Escolha seu idioma': ['Choose your language','Escolha seu idioma','Elige tu idioma','Choisissez votre langue','Sprache auswählen','Scegli la lingua','Kies je taal','Выберите язык','选择语言','言語を選択','언어 선택','Dilinizi seçin','اختر لغتك','अपनी भाषा चुनें'],
  'Boas-vindas ao Move by Move': ['Welcome to Move by Move','Boas-vindas ao Move by Move','Te damos la bienvenida a Move by Move','Bienvenue sur Move by Move','Willkommen bei Move by Move','Benvenuto su Move by Move','Welkom bij Move by Move','Добро пожаловать в Move by Move','欢迎使用 Move by Move','Move by Move へようこそ','Move by Move에 오신 것을 환영합니다','Move by Move’a hoş geldiniz','مرحبًا بك في Move by Move','Move by Move में आपका स्वागत है'],
  'Escolha o idioma da interface antes de começar. Você poderá alterá-lo a qualquer momento.': ['Choose your interface language before getting started. You can change it at any time.','Escolha o idioma da interface antes de começar. Você poderá alterá-lo a qualquer momento.','Elige el idioma de la interfaz antes de comenzar. Podrás cambiarlo en cualquier momento.','Choisissez la langue de l’interface avant de commencer. Vous pourrez la modifier à tout moment.','Wähle vor dem Start die Sprache der Oberfläche. Du kannst sie jederzeit ändern.','Scegli la lingua dell’interfaccia prima di iniziare. Potrai cambiarla in qualsiasi momento.','Kies de interfacetaal voordat je begint. Je kunt deze op elk moment wijzigen.','Выберите язык интерфейса перед началом. Его можно изменить в любой момент.','开始前请选择界面语言。之后随时可以更改。','開始する前に表示言語を選択してください。いつでも変更できます。','시작하기 전에 인터페이스 언어를 선택하세요. 언제든지 변경할 수 있습니다.','Başlamadan önce arayüz dilini seçin. Dili istediğiniz zaman değiştirebilirsiniz.','اختر لغة الواجهة قبل البدء. يمكنك تغييرها في أي وقت.','शुरू करने से पहले इंटरफ़ेस भाषा चुनें। आप इसे कभी भी बदल सकते हैं।'],
  'Continue to analysis': ['Continue to analysis','Continuar para análise','Continuar al análisis','Continuer vers l’analyse','Weiter zur Analyse','Continua all’analisi','Doorgaan naar analyse','Перейти к анализу','进入分析','解析へ進む','분석으로 이동','Analize devam et','متابعة إلى التحليل','विश्लेषण पर जाएँ'],
  'You can change your language from the top navigation at any time.': ['You can change your language from the top navigation at any time.','Você pode mudar o idioma pela navegação superior a qualquer momento.','Puedes cambiar el idioma desde la navegación superior en cualquier momento.','Vous pouvez changer de langue depuis la navigation supérieure à tout moment.','Du kannst die Sprache jederzeit über die obere Navigation ändern.','Puoi cambiare lingua in qualsiasi momento dalla navigazione superiore.','Je kunt de taal op elk moment wijzigen via de bovenste navigatie.','Язык можно изменить в верхней панели навигации в любое время.','你可以随时通过顶部导航更改语言。','上部ナビゲーションからいつでも言語を変更できます。','상단 메뉴에서 언제든지 언어를 변경할 수 있습니다.','Dili istediğiniz zaman üst gezinme menüsünden değiştirebilirsiniz.','يمكنك تغيير اللغة من شريط التنقل العلوي في أي وقت.','आप ऊपर के नेविगेशन से कभी भी भाषा बदल सकते हैं।'],
  'Não foi possível carregar as regras do xadrez. Verifique a conexão e recarregue.': ['Could not load the chess rules. Check your connection and reload.','Não foi possível carregar as regras do xadrez. Verifique a conexão e recarregue.','No se pudieron cargar las reglas del ajedrez. Comprueba tu conexión y recarga.','Impossible de charger les règles des échecs. Vérifiez votre connexion et rechargez.','Die Schachregeln konnten nicht geladen werden. Prüfe die Verbindung und lade neu.','Impossibile caricare le regole degli scacchi. Controlla la connessione e ricarica.','De schaakregels konden niet worden geladen. Controleer je verbinding en laad opnieuw.','Не удалось загрузить правила шахмат. Проверьте подключение и перезагрузите страницу.','无法加载国际象棋规则。请检查网络连接并刷新。','チェスのルールを読み込めませんでした。接続を確認して再読み込みしてください。','체스 규칙을 불러오지 못했습니다. 연결을 확인하고 새로고침하세요.','Satranç kuralları yüklenemedi. Bağlantınızı kontrol edip yeniden yükleyin.','تعذر تحميل قواعد الشطرنج. تحقق من الاتصال وأعد التحميل.','शतरंज के नियम लोड नहीं हो सके। कनेक्शन जाँचें और रीफ़्रेश करें।'],
  'O PGN precisa conter lances ou uma posição inicial.': ['The PGN must contain moves or a starting position.','O PGN precisa conter lances ou uma posição inicial.','El PGN debe contener jugadas o una posición inicial.','Le PGN doit contenir des coups ou une position de départ.','Das PGN muss Züge oder eine Ausgangsstellung enthalten.','Il PGN deve contenere mosse o una posizione iniziale.','De PGN moet zetten of een beginstelling bevatten.','PGN должен содержать ходы или начальную позицию.','PGN 必须包含着法或起始局面。','PGNには手順または開始局面が必要です。','PGN에는 수순 또는 시작 포지션이 있어야 합니다.','PGN hamleler veya başlangıç konumu içermelidir.','يجب أن يحتوي PGN على نقلات أو وضعية بداية.','PGN में चालें या प्रारंभिक स्थिति होनी चाहिए।'],
  'Posição importada': ['Imported position','Posição importada','Posición importada','Position importée','Importierte Stellung','Posizione importata','Geïmporteerde positie','Импортированная позиция','已导入局面','インポートした局面','가져온 포지션','İçe aktarılan konum','وضعية مستوردة','आयात की गई स्थिति'],
  'Posição inicial': ['Starting position','Posição inicial','Posición inicial','Position de départ','Ausgangsstellung','Posizione iniziale','Beginstelling','Начальная позиция','初始局面','初期局面','시작 포지션','Başlangıç konumu','الوضعية الأولية','प्रारंभिक स्थिति'],
  'Carregue ou jogue uma partida.': ['Load or play a game.','Carregue ou jogue uma partida.','Carga o juega una partida.','Chargez ou jouez une partie.','Lade oder spiele eine Partie.','Carica o gioca una partita.','Laad of speel een partij.','Загрузите партию или сыграйте её.','载入或进行一盘棋。','棋譜を読み込むか対局してください。','대국을 불러오거나 플레이하세요.','Bir oyun yükleyin veya oynayın.','حمّل مباراة أو العب مباراة.','एक खेल लोड करें या खेलें।'],
  'Jogue no tabuleiro ou importe uma partida.': ['Play on the board or import a game.','Jogue no tabuleiro ou importe uma partida.','Juega en el tablero o importa una partida.','Jouez sur l’échiquier ou importez une partie.','Spiele auf dem Brett oder importiere eine Partie.','Gioca sulla scacchiera o importa una partita.','Speel op het bord of importeer een partij.','Сделайте ход на доске или импортируйте партию.','在棋盘上走棋或导入棋局。','盤面で指すか棋譜をインポートしてください。','보드에서 두거나 대국을 가져오세요.','Tahtada oynayın veya bir oyun içe aktarın.','العب على الرقعة أو استورد مباراة.','बोर्ड पर खेलें या कोई खेल आयात करें।'],
  'Empate': ['Draw','Empate','Tablas','Nulle','Remis','Patta','Remise','Ничья','和棋','引き分け','무승부','Beraberlik','تعادل','ड्रॉ'],
  'Sem avaliação': ['No evaluation','Sem avaliação','Sin evaluación','Aucune évaluation','Keine Bewertung','Nessuna valutazione','Geen evaluatie','Нет оценки','暂无评估','評価なし','평가 없음','Değerlendirme yok','لا يوجد تقييم','कोई मूल्यांकन नहीं'],
  'Os momentos importantes aparecerão aqui depois que a revisão da partida for concluída.': ['Key moments will appear here after the game review is complete.','Os momentos importantes aparecerão aqui depois que a revisão da partida for concluída.','Los momentos clave aparecerán aquí cuando termine la revisión de la partida.','Les moments clés apparaîtront ici une fois l’analyse de la partie terminée.','Wichtige Momente erscheinen hier, sobald die Partieanalyse abgeschlossen ist.','I momenti chiave appariranno qui al termine della revisione della partita.','Belangrijke momenten verschijnen hier zodra de partijreview is voltooid.','Ключевые моменты появятся здесь после завершения анализа партии.','棋局复盘完成后，关键时刻会显示在这里。','棋譜のレビューが完了すると、重要な局面がここに表示されます。','대국 복기가 완료되면 주요 순간이 여기에 표시됩니다.','Oyun incelemesi tamamlandığında önemli anlar burada görünür.','ستظهر اللحظات المهمة هنا بعد اكتمال مراجعة المباراة.','खेल समीक्षा पूरी होने के बाद मुख्य क्षण यहाँ दिखाई देंगे।'],
  ' lances analisados; são necessários pelo menos 5.': [' moves analyzed; at least 5 are required.',' lances analisados; são necessários pelo menos 5.',' jugadas analizadas; se necesitan al menos 5.',' coups analysés ; 5 au minimum sont nécessaires.',' Züge analysiert; mindestens 5 sind erforderlich.',' mosse analizzate; ne servono almeno 5.',' zetten geanalyseerd; minstens 5 vereist.',' ходов проанализировано; требуется не менее 5.',' 步已分析；至少需要 5 步。',' 手を分析済み。最低5手必要です。',' 수 분석됨; 최소 5수가 필요합니다.',' hamle analiz edildi; en az 5 gerekli.',' نقلة تم تحليلها؛ يلزم 5 على الأقل.',' चालों का विश्लेषण; कम से कम 5 आवश्यक हैं।'],
  'Análise da variante editada': ['Edited variation analysis','Análise da variante editada','Análisis de la variante editada','Analyse de la variante modifiée','Analyse der bearbeiteten Variante','Analisi della variante modificata','Analyse van de bewerkte variant','Анализ изменённого варианта','编辑变例分析','編集した変化の解析','수정한 수순 분석','Düzenlenen varyant analizi','تحليل التفرع المعدّل','संपादित विकल्प विश्लेषण'],
  'Aguardando a avaliação do Stockfish para esta nova posição…': ['Waiting for Stockfish to evaluate this new position…','Aguardando a avaliação do Stockfish para esta nova posição…','Esperando la evaluación de Stockfish para esta nueva posición…','En attente de l’évaluation de cette nouvelle position par Stockfish…','Warte auf die Stockfish-Bewertung dieser neuen Stellung…','In attesa della valutazione di Stockfish per questa nuova posizione…','Wachten op de Stockfish-evaluatie van deze nieuwe positie…','Ожидание оценки Stockfish для новой позиции…','正在等待 Stockfish 评估这个新局面…','この新しい局面の Stockfish 評価を待っています…','새 포지션에 대한 Stockfish 평가를 기다리는 중…','Stockfish’in bu yeni konumu değerlendirmesi bekleniyor…','بانتظار تقييم Stockfish لهذه الوضعية الجديدة…','इस नई स्थिति के लिए Stockfish मूल्यांकन की प्रतीक्षा है…'],
  'Posição equilibrada · ': ['Balanced position · ','Posição equilibrada · ','Posición equilibrada · ','Position équilibrée · ','Ausgeglichene Stellung · ','Posizione equilibrata · ','Gelijke stelling · ','Равная позиция · ','均势局面 · ','互角の局面 · ','균형 잡힌 포지션 · ','Dengeli konum · ','وضعية متوازنة · ','संतुलित स्थिति · '],
  'Melhor linha': ['Best line','Melhor linha','Mejor línea','Meilleure ligne','Beste Variante','Migliore linea','Beste lijn','Лучшая линия','最佳变化','最善手順','최선 수순','En iyi çizgi','أفضل خط','सर्वश्रेष्ठ लाइन'],
  'O motor ainda não encontrou uma continuação completa.': ['The engine has not found a complete continuation yet.','O motor ainda não encontrou uma continuação completa.','El motor aún no ha encontrado una continuación completa.','Le moteur n’a pas encore trouvé de continuation complète.','Die Engine hat noch keine vollständige Fortsetzung gefunden.','Il motore non ha ancora trovato una continuazione completa.','De engine heeft nog geen volledige voortzetting gevonden.','Движок пока не нашёл полного продолжения.','引擎尚未找到完整续着。','エンジンはまだ完全な継続手順を見つけていません。','엔진이 아직 완전한 후속 수순을 찾지 못했습니다.','Motor henüz tam bir devam yolu bulamadı.','لم يعثر المحرك بعد على متابعة كاملة.','इंजन को अभी तक पूरा continuation नहीं मिला।'],
  'Último lance do adversário: ': ['Opponent’s previous move: ','Último lance do adversário: ','Última jugada del rival: ','Dernier coup adverse : ','Letzter Zug des Gegners: ','Ultima mossa dell’avversario: ','Vorige zet van de tegenstander: ','Предыдущий ход соперника: ','对手上一步：','相手の直前の手：','상대의 직전 수: ','Rakibin önceki hamlesi: ','نقلة الخصم السابقة: ','प्रतिद्वंद्वी की पिछली चाल: '],
  'Posição inicial da partida.': ['Game starting position.','Posição inicial da partida.','Posición inicial de la partida.','Position initiale de la partie.','Ausgangsstellung der Partie.','Posizione iniziale della partita.','Beginstelling van de partij.','Начальная позиция партии.','棋局起始局面。','対局の開始局面。','대국 시작 포지션.','Oyunun başlangıç konumu.','الوضعية الابتدائية للمباراة.','खेल की शुरुआती स्थिति।'],
  'Voltar ao início': ['Go to start','Voltar ao início','Ir al inicio','Revenir au début','Zum Anfang','Vai all’inizio','Naar begin','В начало','回到开头','最初に戻る','처음으로','Başa dön','العودة إلى البداية','शुरुआत पर जाएँ'],
  'Voltar um lance': ['Go back one move','Voltar um lance','Retroceder una jugada','Reculer d’un coup','Einen Zug zurück','Indietro di una mossa','Eén zet terug','На ход назад','后退一步','1手戻る','한 수 뒤로','Bir hamle geri','الرجوع نقلة واحدة','एक चाल पीछे जाएँ'],
  'Avançar um lance': ['Advance one move','Avançar um lance','Avanzar una jugada','Avancer d’un coup','Einen Zug vor','Avanti di una mossa','Eén zet vooruit','На ход вперёд','前进一步','1手進む','한 수 앞으로','Bir hamle ileri','التقدم نقلة واحدة','एक चाल आगे जाएँ'],
  'Posição ': ['Position ','Posição ','Posición ','Position ','Stellung ','Posizione ','Positie ','Позиция ','局面 ','局面 ','포지션 ','Konum ','الوضعية ','स्थिति '],
  'Revise a partida livremente. Avance até a posição final para resolver o puzzle.': ['Review the game freely. Move to the final position to solve the puzzle.','Revise a partida livremente. Avance até a posição final para resolver o puzzle.','Revisa la partida libremente. Avanza hasta la posición final para resolver el problema.','Revoyez librement la partie. Avancez jusqu’à la position finale pour résoudre le problème.','Analysiere die Partie frei. Gehe zur Endstellung, um die Aufgabe zu lösen.','Rivedi liberamente la partita. Avanza fino alla posizione finale per risolvere il problema.','Bekijk de partij vrij. Ga naar de eindpositie om de puzzel op te lossen.','Свободно просматривайте партию. Перейдите к последней позиции, чтобы решить задачу.','可以自由复盘棋局。前进到最后一个局面来解题。','自由に棋譜を確認できます。最後の局面まで進んでパズルを解いてください。','대국을 자유롭게 검토하세요. 마지막 포지션까지 이동해 퍼즐을 푸세요.','Oyunu özgürce inceleyin. Bulmacayı çözmek için son konuma ilerleyin.','راجع المباراة بحرية. تقدّم إلى الوضعية الأخيرة لحل اللغز.','खेल को स्वतंत्र रूप से देखें। पहेली हल करने के लिए अंतिम स्थिति तक जाएँ।'],
  'Você ficou sem vidas': ['Out of lives','Você ficou sem vidas','Te quedaste sin vidas','Vous n’avez plus de vies','Keine Leben mehr','Hai esaurito le vite','Geen levens meer','Жизни закончились','生命值耗尽','ライフがなくなりました','기회가 모두 소진되었습니다','Canınız kalmadı','نفدت المحاولات','आपके जीवन समाप्त हो गए'],
  'Melhor continuação': ['Best continuation','Melhor continuação','Mejor continuación','Meilleure continuation','Beste Fortsetzung','Migliore continuazione','Beste voortzetting','Лучшее продолжение','最佳续着','最善の継続手順','최선의 후속 수순','En iyi devam','أفضل متابعة','सर्वश्रेष्ठ अगली चाल'],
  'Próximo puzzle': ['Next puzzle','Próximo puzzle','Siguiente problema','Problème suivant','Nächste Aufgabe','Problema successivo','Volgende puzzel','Следующая задача','下一道谜题','次のパズル','다음 퍼즐','Sonraki bulmaca','اللغز التالي','अगली पहेली'],
  'Carregue uma partida e faça a revisão para gerar puzzles a partir dos erros.': ['Load a game and review it to generate puzzles from mistakes.','Carregue uma partida e faça a revisão para gerar puzzles a partir dos erros.','Carga una partida y revísala para generar problemas a partir de los errores.','Chargez une partie et analysez-la pour générer des problèmes à partir des erreurs.','Lade eine Partie und analysiere sie, um Aufgaben aus Fehlern zu erstellen.','Carica e rivedi una partita per generare problemi dagli errori.','Laad en analyseer een partij om puzzels uit fouten te maken.','Загрузите и проанализируйте партию, чтобы создать задачи из ошибок.','导入并复盘棋局，根据失误生成谜题。','棋譜を読み込んでレビューすると、ミスからパズルを作成できます。','대국을 불러와 복기하면 실수에서 퍼즐을 만들 수 있습니다.','Hatalardan bulmaca oluşturmak için bir oyun yükleyip inceleyin.','حمّل مباراة وراجعها لإنشاء ألغاز من الأخطاء.','गलतियों से पहेलियाँ बनाने के लिए खेल लोड करें और समीक्षा करें।'],
  'Escolha uma posição. Você tem três vidas por puzzle.': ['Choose a position. You have three lives per puzzle.','Escolha uma posição. Você tem três vidas por puzzle.','Elige una posición. Tienes tres vidas por problema.','Choisissez une position. Vous avez trois vies par problème.','Wähle eine Stellung. Du hast drei Leben pro Aufgabe.','Scegli una posizione. Hai tre vite per problema.','Kies een positie. Je hebt drie levens per puzzel.','Выберите позицию. У вас три попытки на задачу.','选择一个局面。每道谜题有三次机会。','局面を選択してください。各パズルでライフは3つです。','포지션을 선택하세요. 퍼즐마다 기회가 세 번 주어집니다.','Bir konum seçin. Her bulmaca için üç canınız var.','اختر وضعية. لديك ثلاث محاولات لكل لغز.','एक स्थिति चुनें। हर पहेली के लिए तीन जीवन हैं।'],
  'As melhores continuações aparecem aqui.': ['Best continuations appear here.','As melhores continuações aparecem aqui.','Las mejores continuaciones aparecen aquí.','Les meilleures continuations apparaîtront ici.','Die besten Fortsetzungen erscheinen hier.','Le migliori continuazioni appariranno qui.','De beste voortzettingen verschijnen hier.','Лучшие продолжения появятся здесь.','最佳续着会显示在这里。','最善の継続手順がここに表示されます。','최선의 후속 수순이 여기에 표시됩니다.','En iyi devam yolları burada görünür.','ستظهر أفضل المتابعات هنا.','सर्वश्रेष्ठ अगली चालें यहाँ दिखाई देंगी।'],
  'Análise pausada.': ['Analysis paused.','Análise pausada.','Análisis pausado.','Analyse en pause.','Analyse pausiert.','Analisi in pausa.','Analyse gepauzeerd.','Анализ приостановлен.','分析已暂停。','解析を一時停止しました。','분석이 일시 중지되었습니다.','Analiz duraklatıldı.','تم إيقاف التحليل مؤقتًا.','विश्लेषण रुका हुआ है।'],
  'Fim das três vidas. A solução está no tabuleiro.': ['No lives left. The solution is on the board.','Fim das três vidas. A solução está no tabuleiro.','Se acabaron las vidas. La solución está en el tablero.','Plus de vies. La solution est sur l’échiquier.','Keine Leben mehr. Die Lösung steht auf dem Brett.','Vite esaurite. La soluzione è sulla scacchiera.','Geen levens meer. De oplossing staat op het bord.','Попытки закончились. Решение показано на доске.','三次机会已用完。答案已显示在棋盘上。','ライフがなくなりました。解答は盤面に表示されています。','기회가 모두 소진되었습니다. 해답이 보드에 있습니다.','Canınız bitti. Çözüm tahtada.','انتهت المحاولات. الحل ظاهر على الرقعة.','तीनों जीवन समाप्त। समाधान बोर्ड पर है।'],
  'Você está revendo o histórico. Avance até a última posição para jogar.': ['You are reviewing the move history. Advance to the final position to play.','Você está revendo o histórico. Avance até a última posição para jogar.','Estás revisando el historial. Avanza hasta la última posición para jugar.','Vous consultez l’historique. Avancez jusqu’à la dernière position pour jouer.','Du siehst den Verlauf an. Gehe zur letzten Stellung, um zu spielen.','Stai rivedendo la cronologia. Avanza fino all’ultima posizione per giocare.','Je bekijkt de zetgeschiedenis. Ga naar de laatste positie om te spelen.','Вы просматриваете историю. Перейдите к последней позиции, чтобы сделать ход.','正在查看棋步历史。前进到最后一个局面即可开始走棋。','棋譜の履歴を確認中です。最後の局面まで進むと指せます。','기보 기록을 보고 있습니다. 마지막 포지션으로 이동하면 플레이할 수 있습니다.','Hamle geçmişini inceliyorsunuz. Oynamak için son konuma ilerleyin.','أنت تستعرض سجل النقلات. تقدّم إلى الوضعية الأخيرة للعب.','आप चाल इतिहास देख रहे हैं। खेलने के लिए अंतिम स्थिति तक जाएँ।'],
  'Jogue a melhor opção no tabuleiro.': ['Play the best move on the board.','Jogue a melhor opção no tabuleiro.','Juega la mejor opción en el tablero.','Jouez le meilleur coup sur l’échiquier.','Spiele den besten Zug auf dem Brett.','Gioca la mossa migliore sulla scacchiera.','Speel de beste zet op het bord.','Сделайте лучший ход на доске.','在棋盘上走出最佳着法。','盤面で最善手を指してください。','보드에서 최선의 수를 두세요.','Tahtada en iyi hamleyi yapın.','العب أفضل نقلة على الرقعة.','बोर्ड पर सर्वश्रेष्ठ चाल चलें।'],
  'Carregando completo (~95 MB)': ['Loading Full (~95 MB)','Carregando completo (~95 MB)','Cargando Full (~95 MB)','Chargement complet (~95 Mo)','Full wird geladen (~95 MB)','Caricamento Full (~95 MB)','Full laden (~95 MB)','Загрузка Full (~95 МБ)','正在加载完整版本（约 95 MB）','Full を読み込み中（約95 MB）','Full 로드 중 (약 95MB)','Full yükleniyor (~95 MB)','جارٍ تحميل الإصدار الكامل (~95 ميجابايت)','Full लोड हो रहा है (~95 MB)'],
  'Carregando Lite': ['Loading Lite','Carregando Lite','Cargando Lite','Chargement de Lite','Lite wird geladen','Caricamento Lite','Lite laden','Загрузка Lite','正在加载 Lite','Lite を読み込み中','Lite 로드 중','Lite yükleniyor','جارٍ تحميل Lite','Lite लोड हो रहा है'],
  'Motor interrompido. Tente iniciar outra análise.': ['Engine stopped. Try starting another analysis.','Motor interrompido. Tente iniciar outra análise.','El motor se detuvo. Intenta iniciar otro análisis.','Le moteur s’est arrêté. Essayez de lancer une autre analyse.','Engine gestoppt. Starte eine neue Analyse.','Motore interrotto. Prova ad avviare un’altra analisi.','Engine gestopt. Probeer een nieuwe analyse te starten.','Движок остановлен. Попробуйте начать новый анализ.','引擎已停止。请尝试重新开始分析。','エンジンが停止しました。別の解析を開始してください。','엔진이 중지되었습니다. 새 분석을 시작해 보세요.','Motor durdu. Yeni bir analiz başlatmayı deneyin.','توقف المحرك. حاول بدء تحليل آخر.','इंजन रुक गया। दूसरा विश्लेषण शुरू करें।'],
  'Indisponível': ['Unavailable','Indisponível','No disponible','Indisponible','Nicht verfügbar','Non disponibile','Niet beschikbaar','Недоступно','不可用','利用不可','사용할 수 없음','Kullanılamıyor','غير متاح','उपलब्ध नहीं'],
  'Posição final': ['Final position','Posição final','Posición final','Position finale','Endstellung','Posizione finale','Eindpositie','Финальная позиция','最终局面','最終局面','최종 포지션','Son konum','الوضعية النهائية','अंतिम स्थिति'],
  'O relatório está usando o motor': ['The report is using the engine','O relatório está usando o motor','El informe está usando el motor','Le rapport utilise le moteur','Der Bericht verwendet die Engine','Il report sta usando il motore','Het rapport gebruikt de engine','Отчёт использует движок','报告正在使用引擎','レポートがエンジンを使用しています','보고서에서 엔진을 사용 중입니다','Rapor motoru kullanıyor','يستخدم التقرير المحرك','रिपोर्ट इंजन का उपयोग कर रही है'],
  'Revisão interrompida.': ['Review stopped.','Revisão interrompida.','Revisión interrumpida.','Analyse interrompue.','Überprüfung unterbrochen.','Revisione interrotta.','Review onderbroken.','Анализ прерван.','复盘已中断。','レビューを中断しました。','복기가 중단되었습니다.','İnceleme durduruldu.','تم إيقاف المراجعة.','समीक्षा रोक दी गई।'],
  'O motor não retornou uma avaliação.': ['The engine did not return an evaluation.','O motor não retornou uma avaliação.','El motor no devolvió una evaluación.','Le moteur n’a renvoyé aucune évaluation.','Die Engine hat keine Bewertung zurückgegeben.','Il motore non ha restituito una valutazione.','De engine heeft geen evaluatie teruggegeven.','Движок не вернул оценку.','引擎未返回评估结果。','エンジンが評価を返しませんでした。','엔진이 평가를 반환하지 않았습니다.','Motor bir değerlendirme döndürmedi.','لم يُرجع المحرك تقييمًا.','इंजन ने कोई मूल्यांकन नहीं लौटाया।'],
  'Revisar de novo': ['Review again','Revisar de novo','Revisar de nuevo','Revoir','Erneut überprüfen','Rivedi di nuovo','Opnieuw reviewen','Повторить анализ','重新复盘','もう一度レビュー','다시 복기','Yeniden incele','مراجعة مرة أخرى','फिर से समीक्षा करें'],
  'Nome de usuário': ['Username','Nome de usuário','Nombre de usuario','Nom d’utilisateur','Benutzername','Nome utente','Gebruikersnaam','Имя пользователя','用户名','ユーザー名','사용자 이름','Kullanıcı adı','اسم المستخدم','उपयोगकर्ता नाम'],
  'FEN da posição': ['Position FEN','FEN da posição','FEN de la posición','FEN de la position','Positions-FEN','FEN della posizione','Positie-FEN','FEN позиции','局面 FEN','局面 FEN','포지션 FEN','Konum FEN','FEN الوضعية','स्थिति FEN'],
  'Analisar posição': ['Analyze position','Analisar posição','Analizar posición','Analyser la position','Stellung analysieren','Analizza posizione','Positie analyseren','Анализировать позицию','分析局面','局面を分析','포지션 분석','Konumu analiz et','تحليل الوضعية','स्थिति का विश्लेषण करें'],
  'Buscar partidas': ['Find games','Buscar partidas','Buscar partidas','Rechercher des parties','Partien suchen','Cerca partite','Partijen zoeken','Найти партии','查找棋局','棋譜を検索','대국 찾기','Oyun bul','البحث عن مباريات','खेल खोजें'],
  'Informe um nome de usuário válido.': ['Enter a valid username.','Informe um nome de usuário válido.','Introduce un nombre de usuario válido.','Saisissez un nom d’utilisateur valide.','Gib einen gültigen Benutzernamen ein.','Inserisci un nome utente valido.','Voer een geldige gebruikersnaam in.','Введите корректное имя пользователя.','请输入有效的用户名。','有効なユーザー名を入力してください。','올바른 사용자 이름을 입력하세요.','Geçerli bir kullanıcı adı girin.','أدخل اسم مستخدم صالحًا.','मान्य उपयोगकर्ता नाम दर्ज करें।'],
  'Usuário não encontrado.': ['User not found.','Usuário não encontrado.','Usuario no encontrado.','Utilisateur introuvable.','Benutzer nicht gefunden.','Utente non trovato.','Gebruiker niet gevonden.','Пользователь не найден.','未找到用户。','ユーザーが見つかりません。','사용자를 찾을 수 없습니다.','Kullanıcı bulunamadı.','لم يتم العثور على المستخدم.','उपयोगकर्ता नहीं मिला।'],
  'O serviço limitou as consultas. Tente daqui a pouco.': ['The service rate-limited requests. Try again shortly.','O serviço limitou as consultas. Tente daqui a pouco.','El servicio limitó las consultas. Inténtalo en un momento.','Le service a limité les requêtes. Réessayez dans un instant.','Der Dienst hat Anfragen begrenzt. Versuche es gleich erneut.','Il servizio ha limitato le richieste. Riprova tra poco.','De service heeft verzoeken beperkt. Probeer het straks opnieuw.','Сервис ограничил запросы. Попробуйте немного позже.','服务限制了请求。请稍后重试。','サービスのリクエスト制限に達しました。少し待って再試行してください。','서비스 요청이 제한되었습니다. 잠시 후 다시 시도하세요.','Hizmet istekleri sınırladı. Kısa süre sonra tekrar deneyin.','فرضت الخدمة حدًا على الطلبات. حاول مرة أخرى بعد قليل.','सेवा ने अनुरोध सीमित कर दिए हैं। थोड़ी देर बाद फिर प्रयास करें।'],
  'O serviço está indisponível no momento.': ['The service is currently unavailable.','O serviço está indisponível no momento.','El servicio no está disponible ahora.','Le service est actuellement indisponible.','Der Dienst ist derzeit nicht verfügbar.','Il servizio non è al momento disponibile.','De service is momenteel niet beschikbaar.','Сервис временно недоступен.','服务目前不可用。','現在サービスを利用できません。','현재 서비스를 사용할 수 없습니다.','Hizmet şu anda kullanılamıyor.','الخدمة غير متاحة حاليًا.','सेवा अभी उपलब्ध नहीं है।'],
  'Esta partida não pôde ser importada.': ['This game could not be imported.','Esta partida não pôde ser importada.','No se pudo importar esta partida.','Cette partie n’a pas pu être importée.','Diese Partie konnte nicht importiert werden.','Impossibile importare questa partita.','Deze partij kon niet worden geïmporteerd.','Не удалось импортировать эту партию.','无法导入此棋局。','この棋譜をインポートできませんでした。','이 대국을 가져올 수 없습니다.','Bu oyun içe aktarılamadı.','تعذّر استيراد هذه المباراة.','यह खेल आयात नहीं किया जा सका।'],
  'Nenhuma partida de xadrez padrão encontrada.': ['No standard chess games found.','Nenhuma partida de xadrez padrão encontrada.','No se encontraron partidas de ajedrez estándar.','Aucune partie d’échecs standard trouvée.','Keine Standard-Schachpartien gefunden.','Nessuna partita di scacchi standard trovata.','Geen standaard schaakpartijen gevonden.','Стандартные шахматные партии не найдены.','未找到标准国际象棋棋局。','標準的なチェスの対局が見つかりません。','표준 체스 대국을 찾을 수 없습니다.','Standart satranç oyunu bulunamadı.','لم يتم العثور على مباريات شطرنج قياسية.','कोई मानक शतरंज खेल नहीं मिला।'],
  'PGN inválido. Confira a notação e tente de novo.': ['Invalid PGN. Check the notation and try again.','PGN inválido. Confira a notação e tente de novo.','PGN no válido. Comprueba la notación e inténtalo de nuevo.','PGN invalide. Vérifiez la notation et réessayez.','Ungültiges PGN. Prüfe die Notation und versuche es erneut.','PGN non valido. Controlla la notazione e riprova.','Ongeldige PGN. Controleer de notatie en probeer opnieuw.','Некорректный PGN. Проверьте запись и попробуйте снова.','PGN 无效。请检查记谱并重试。','PGNが無効です。棋譜表記を確認して再試行してください。','잘못된 PGN입니다. 기보를 확인하고 다시 시도하세요.','Geçersiz PGN. Notasyonu kontrol edip tekrar deneyin.','PGN غير صالح. تحقق من الترميز وحاول مرة أخرى.','अमान्य PGN। नोटेशन जाँचें और पुनः प्रयास करें।'],
  'FEN inválido. Confira os campos da posição.': ['Invalid FEN. Check the position fields.','FEN inválido. Confira os campos da posição.','FEN no válido. Comprueba los campos de la posición.','FEN invalide. Vérifiez les champs de la position.','Ungültiges FEN. Prüfe die Stellungsfelder.','FEN non valido. Controlla i campi della posizione.','Ongeldige FEN. Controleer de positievelden.','Некорректный FEN. Проверьте поля позиции.','FEN 无效。请检查局面字段。','FENが無効です。局面の各フィールドを確認してください。','잘못된 FEN입니다. 포지션 필드를 확인하세요.','Geçersiz FEN. Konum alanlarını kontrol edin.','FEN غير صالح. تحقق من حقول الوضعية.','अमान्य FEN। स्थिति फ़ील्ड जाँचें।'],
  'A consulta falhou. Você também pode importar um PGN.': ['The request failed. You can also import a PGN.','A consulta falhou. Você também pode importar um PGN.','La consulta falló. También puedes importar un PGN.','La requête a échoué. Vous pouvez également importer un PGN.','Die Anfrage ist fehlgeschlagen. Du kannst auch ein PGN importieren.','La richiesta non è riuscita. Puoi anche importare un PGN.','Het verzoek is mislukt. Je kunt ook een PGN importeren.','Запрос не выполнен. Вы также можете импортировать PGN.','请求失败。你也可以导入 PGN。','リクエストに失敗しました。PGNをインポートすることもできます。','요청에 실패했습니다. PGN을 가져올 수도 있습니다.','İstek başarısız oldu. Ayrıca PGN içe aktarabilirsiniz.','فشل الطلب. يمكنك أيضًا استيراد ملف PGN.','अनुरोध विफल हुआ। आप PGN आयात भी कर सकते हैं।'],
  'Buscar partidas': ['Find games','Buscar partidas','Buscar partidas','Rechercher des parties','Partien suchen','Cerca partite','Partijen zoeken','Найти партии','查找棋局','棋譜を検索','대국 찾기','Oyun bul','البحث عن مباريات','खेल खोजें'],
  'Language': ['Language','Idioma','Idioma','Langue','Sprache','Lingua','Taal','Язык','语言','言語','언어','Dil','اللغة','भाषा'],
  'Choose your language': ['Choose your language','Escolha seu idioma','Elige tu idioma','Choisissez votre langue','Sprache auswählen','Scegli la lingua','Kies je taal','Выберите язык','选择语言','言語を選択','언어 선택','Dilinizi seçin','اختر لغتك','अपनी भाषा चुनें'],
  'Welcome to Move by Move': ['Welcome to Move by Move','Boas-vindas ao Move by Move','Te damos la bienvenida a Move by Move','Bienvenue sur Move by Move','Willkommen bei Move by Move','Benvenuto su Move by Move','Welkom bij Move by Move','Добро пожаловать в Move by Move','欢迎使用 Move by Move','Move by Move へようこそ','Move by Move에 오신 것을 환영합니다','Move by Move’a hoş geldiniz','مرحبًا بك في Move by Move','Move by Move में आपका स्वागत है'],
  'Choose your interface language before getting started. You can change it at any time.': ['Choose your interface language before getting started. You can change it at any time.','Escolha o idioma da interface antes de começar. Você poderá alterá-lo a qualquer momento.','Elige el idioma de la interfaz antes de comenzar. Podrás cambiarlo en cualquier momento.','Choisissez la langue de l’interface avant de commencer. Vous pourrez la modifier à tout moment.','Wähle vor dem Start die Sprache der Oberfläche. Du kannst sie jederzeit ändern.','Scegli la lingua dell’interfaccia prima di iniziare. Potrai cambiarla in qualsiasi momento.','Kies de interfacetaal voordat je begint. Je kunt deze op elk moment wijzigen.','Выберите язык интерфейса перед началом. Его можно изменить в любой момент.','开始前请选择界面语言。之后随时可以更改。','開始する前に表示言語を選択してください。いつでも変更できます。','시작하기 전에 인터페이스 언어를 선택하세요. 언제든지 변경할 수 있습니다.','Başlamadan önce arayüz dilini seçin. Dili istediğiniz zaman değiştirebilirsiniz.','اختر لغة الواجهة قبل البدء. يمكنك تغييرها في أي وقت.','शुरू करने से पहले इंटरफ़ेस भाषा चुनें। आप इसे कभी भी बदल सकते हैं।'],
  'Continue to analysis': ['Continue to analysis','Continuar para análise','Continuar al análisis','Continuer vers l’analyse','Weiter zur Analyse','Continua all’analisi','Doorgaan naar analyse','Перейти к анализу','进入分析','解析へ進む','분석으로 이동','Analize devam et','متابعة إلى التحليل','विश्लेषण पर जाएँ'],
  'You can change your language from the top navigation at any time.': ['You can change your language from the top navigation at any time.','Você pode mudar o idioma pela navegação superior a qualquer momento.','Puedes cambiar el idioma desde la navegación superior en cualquier momento.','Vous pouvez changer de langue depuis la navigation supérieure à tout moment.','Du kannst die Sprache jederzeit über die obere Navigation ändern.','Puoi cambiare lingua in qualsiasi momento dalla navigazione superiore.','Je kunt de taal op elk moment wijzigen via de bovenste navigatie.','Язык можно изменить в верхней панели навигации в любое время.','你可以随时通过顶部导航更改语言。','上部ナビゲーションからいつでも言語を変更できます。','상단 메뉴에서 언제든지 언어를 변경할 수 있습니다.','Dili istediğiniz zaman üst gezinme menüsünden değiştirebilirsiniz.','يمكنك تغيير اللغة من شريط التنقل العلوي في أي وقت.','आप ऊपर के नेविगेशन से कभी भी भाषा बदल सकते हैं।']
};


Object.assign(MESSAGES, {
  'Move by Move — Chess Analysis': ['Move by Move — Chess Analysis','Move by Move — Análise de xadrez','Move by Move — Análisis de ajedrez','Move by Move — Analyse échiquéenne','Move by Move — Schachanalyse','Move by Move — Analisi scacchistica','Move by Move — Schaakanalyse','Move by Move — Анализ шахмат','Move by Move — 国际象棋分析','Move by Move — チェス分析','Move by Move — 체스 분석','Move by Move — Satranç analizi','Move by Move — تحليل الشطرنج','Move by Move — शतरंज विश्लेषण'],
  'Vantagem das brancas': ['White advantage','Vantagem das brancas','Ventaja de las blancas','Avantage des Blancs','Vorteil Weiß','Vantaggio del Bianco','Voordeel wit','Преимущество белых','白方优势','白の優勢','백의 우세','Beyazın avantajı','أفضلية الأبيض','सफेद की बढ़त'],
  'Casas do tabuleiro': ['Board squares','Casas do tabuleiro','Casillas del tablero','Cases de l’échiquier','Brettfelder','Case della scacchiera','Bordvelden','Поля доски','棋盘格','盤面のマス','보드 칸','Tahta kareleri','مربعات الرقعة','बोर्ड के खाने'],
  'Botão direito: arraste para desenhar uma seta ou clique para marcar uma casa. Vermelho é o padrão. Shift: azul · Ctrl: verde · Alt: amarelo. Clique esquerdo limpa marcações.': ['Right-click and drag to draw an arrow, or click to mark a square. Red is the default. Shift: blue · Ctrl: green · Alt: yellow. Left-click clears annotations.','Botão direito: arraste para desenhar uma seta ou clique para marcar uma casa. Vermelho é o padrão. Shift: azul · Ctrl: verde · Alt: amarelo. Clique esquerdo limpa marcações.','Clic derecho y arrastra para dibujar una flecha, o haz clic para marcar una casilla. El rojo es el color predeterminado. Shift: azul · Ctrl: verde · Alt: amarillo. Clic izquierdo borra las marcas.','Clic droit-glisser pour dessiner une flèche, ou cliquer pour marquer une case. Le rouge est la couleur par défaut. Maj : bleu · Ctrl : vert · Alt : jaune. Clic gauche pour effacer.','Rechtsklick und ziehen, um einen Pfeil zu zeichnen, oder klicken, um ein Feld zu markieren. Rot ist Standard. Umschalt: Blau · Strg: Grün · Alt: Gelb. Linksklick löscht Markierungen.','Clic destro e trascina per disegnare una freccia, oppure clicca per segnare una casella. Il rosso è predefinito. Maiusc: blu · Ctrl: verde · Alt: giallo. Clic sinistro cancella le annotazioni.','Klik met rechts en sleep om een pijl te tekenen, of klik om een veld te markeren. Rood is standaard. Shift: blauw · Ctrl: groen · Alt: geel. Klik links om markeringen te wissen.','Щёлкните правой кнопкой и перетащите, чтобы нарисовать стрелку, или щёлкните по полю, чтобы отметить его. По умолчанию используется красный. Shift: синий · Ctrl: зелёный · Alt: жёлтый. Левая кнопка удаляет отметки.','右键拖动可绘制箭头，右键单击可标记格子。默认颜色为红色。Shift：蓝色 · Ctrl：绿色 · Alt：黄色。左键单击可清除标记。','右クリックしてドラッグすると矢印を描画、クリックするとマスをマークします。既定色は赤です。Shift：青 · Ctrl：緑 · Alt：黄。左クリックでマークを消去します。','마우스 오른쪽 버튼을 드래그해 화살표를 그리거나 클릭해 칸을 표시하세요. 기본 색상은 빨간색입니다. Shift: 파랑 · Ctrl: 초록 · Alt: 노랑. 왼쪽 클릭으로 표시를 지웁니다.','Ok çizmek için sağ tıklayıp sürükleyin veya bir kareyi işaretlemek için tıklayın. Varsayılan renk kırmızıdır. Shift: mavi · Ctrl: yeşil · Alt: sarı. Sol tıklama işaretleri temizler.','انقر بزر الفأرة الأيمن واسحب لرسم سهم، أو انقر لتحديد مربع. اللون الأحمر هو الافتراضي. Shift: أزرق · Ctrl: أخضر · Alt: أصفر. انقر بزر الفأرة الأيسر لمسح العلامات.','तीर बनाने के लिए दायाँ-क्लिक करके खींचें या खाने को चिह्नित करने के लिए क्लिक करें। डिफ़ॉल्ट रंग लाल है। Shift: नीला · Ctrl: हरा · Alt: पीला। बायाँ-क्लिक चिह्न हटाता है।'],
  'Melhor lance': ['Best move','Melhor lance','Mejor jugada','Meilleur coup','Bester Zug','Mossa migliore','Beste zet','Лучший ход','最佳着法','最善手','최선의 수','En iyi hamle','أفضل نقلة','सर्वश्रेष्ठ चाल'],
  'Excelente': ['Excellent','Excelente','Excelente','Excellent','Ausgezeichnet','Eccellente','Uitstekend','Отлично','优秀','優秀','훌륭함','Mükemmel','ممتاز','उत्कृष्ट'],
  'Bom lance': ['Good move','Bom lance','Buena jugada','Bon coup','Guter Zug','Buona mossa','Goede zet','Хороший ход','好棋','好手','좋은 수','İyi hamle','نقلة جيدة','अच्छी चाल'],
  'Peão': ['Pawn','Peão','Peón','Pion','Bauer','Pedone','Pion','Пешка','兵','ポーン','폰','Piyon','بيدق','प्यादा'],
  'Cavalo': ['Knight','Cavalo','Caballo','Cavalier','Springer','Cavallo','Paard','Конь','马','ナイト','나이트','At','حصان','घोड़ा'],
  'Bispo': ['Bishop','Bispo','Alfil','Fou','Läufer','Alfiere','Loper','Слон','象','ビショップ','비숍','Fil','فيل','ऊँट'],
  'Torre': ['Rook','Torre','Torre','Tour','Turm','Torre','Toren','Ладья','车','ルーク','룩','Kale','قلعة','हाथी'],
  'Dama': ['Queen','Dama','Dama','Dame','Dame','Donna','Dame','Ферзь','后','クイーン','퀸','Vezir','وزير','वज़ीर'],
  'Rei': ['King','Rei','Rey','Roi','König','Re','Koning','Король','王','キング','킹','Şah','ملك','राजा'],
  'Primeiro lance': ['First move','Primeiro lance','Primera jugada','Premier coup','Erster Zug','Prima mossa','Eerste zet','Первый ход','第一步','最初の手','첫 수','İlk hamle','النقلة الأولى','पहली चाल'],
  'Último lance': ['Last move','Último lance','Última jugada','Dernier coup','Letzter Zug','Ultima mossa','Laatste zet','Последний ход','最后一步','最後の手','마지막 수','Son hamle','النقلة الأخيرة','आखिरी चाल'],
  'Voltar ao início': ['Go to start','Voltar ao início','Ir al inicio','Revenir au début','Zum Anfang','Vai all’inizio','Naar begin','В начало','回到开头','最初に戻る','처음으로','Başa dön','العودة إلى البداية','शुरुआत पर जाएँ'],
  'Faixa indicativa: ': ['Indicative range: ','Faixa indicativa: ','Rango orientativo: ','Fourchette indicative : ','Orientierungsbereich: ','Intervallo indicativo: ','Indicatieve bandbreedte: ','Ориентировочный диапазон: ','参考范围：','目安の範囲：','참고 범위: ','Yaklaşık aralık: ','النطاق الإرشادي: ','अनुमानित सीमा: '],
  'Treinar no puzzle': ['Train with a puzzle','Treinar no puzzle','Practicar con un problema','S’entraîner avec un problème','Mit einer Aufgabe trainieren','Allenati con un problema','Train met een puzzel','Решить задачу','通过谜题训练','パズルで練習','퍼즐로 훈련','Bulmaca çöz','التدرب على لغز','पहेली से अभ्यास करें'],
  'Treinar em ': ['Train in ','Treinar em ','Practicar en ','S’entraîner sur ','Trainieren mit ','Allenati con ','Train met ','Тренировка: ','训练 ','練習：','훈련: ','Şunlarda antrenman: ','التدرب على ','इनमें अभ्यास करें: '],
  ' puzzles': [' puzzles',' puzzles',' problemas',' problèmes',' Aufgaben',' problemi',' puzzels',' задач',' 道谜题',' 問のパズル',' 퍼즐',' bulmaca',' ألغاز',' पहेलियाँ'],
  'Antes ': ['Before ','Antes ','Antes ','Avant ','Vorher ','Prima ','Voor ','До ','之前 ','前 ','이전 ','Önce ','قبل ','पहले '],
  'Depois ': ['After ','Depois ','Después ','Après ','Nachher ','Dopo ','Na ','После ','之后 ','後 ','이후 ','Sonra ','بعد ','बाद '],
  'Ver ': ['View ','Ver ','Ver ','Voir ','Ansehen: ','Visualizza ','Bekijk ','Показать ','查看 ','表示：','보기: ','Görüntüle ','عرض ','देखें: '],
  ' no tabuleiro': [' on board',' no tabuleiro',' en el tablero',' sur l’échiquier',' auf dem Brett',' sulla scacchiera',' op het bord',' на доске',' 在棋盘上',' 盤面で',' 보드에서',' tahtada',' على الرقعة',' बोर्ड पर'],
  'Tentar como puzzle': ['Try as a puzzle','Tentar como puzzle','Probar como problema','Essayer comme problème','Als Aufgabe versuchen','Prova come problema','Probeer als puzzel','Решить как задачу','作为谜题尝试','パズルとして挑戦','퍼즐로 도전','Bulmaca olarak dene','جرّب كلغز','पहेली के रूप में आज़माएँ'],
  'Encontre alternativas melhores para os seus lances.': ['Find better alternatives for your moves.','Encontre alternativas melhores para os seus lances.','Encuentra mejores alternativas para tus jugadas.','Trouvez de meilleures alternatives à vos coups.','Finde bessere Alternativen für deine Züge.','Trova alternative migliori per le tue mosse.','Vind betere alternatieven voor je zetten.','Найдите лучшие альтернативы своим ходам.','为你的着法寻找更好的选择。','自分の手に対するより良い代案を見つけましょう。','자신의 수에 대한 더 나은 대안을 찾아보세요.','Hamleleriniz için daha iyi alternatifler bulun.','اعثر على بدائل أفضل لنقلاتك.','अपनी चालों के बेहतर विकल्प खोजें।'],
  'Puzzle resolvido': ['Puzzle solved','Puzzle resolvido','Problema resuelto','Problème résolu','Aufgabe gelöst','Problema risolto','Puzzel opgelost','Задача решена','谜题已解决','パズル解決','퍼즐 해결','Bulmaca çözüldü','تم حل اللغز','पहेली हल हो गई'],
  'O melhor lance era ': ['The best move was ','O melhor lance era ','La mejor jugada era ','Le meilleur coup était ','Der beste Zug war ','La mossa migliore era ','De beste zet was ','Лучшим ходом был ','最佳着法是 ','最善手は','최선의 수는 ','En iyi hamle ','أفضل نقلة كانت ','सर्वश्रेष्ठ चाल थी '],
  'O motor não retornou uma avaliação.': ['The engine did not return an evaluation.','O motor não retornou uma avaliação.','El motor no devolvió una evaluación.','Le moteur n’a renvoyé aucune évaluation.','Die Engine hat keine Bewertung zurückgegeben.','Il motore non ha restituito una valutazione.','De engine heeft geen evaluatie teruggegeven.','Движок не вернул оценку.','引擎未返回评估结果。','エンジンが評価を返しませんでした。','엔진이 평가를 반환하지 않았습니다.','Motor bir değerlendirme döndürmedi.','لم يُرجع المحرك تقييمًا.','इंजन ने कोई मूल्यांकन नहीं लौटाया।'],
  'Iniciando Stockfish 19…': ['Starting Stockfish 19…','Iniciando Stockfish 19…','Iniciando Stockfish 19…','Démarrage de Stockfish 19…','Stockfish 19 wird gestartet…','Avvio di Stockfish 19…','Stockfish 19 starten…','Запуск Stockfish 19…','正在启动 Stockfish 19…','Stockfish 19 を起動中…','Stockfish 19 시작 중…','Stockfish 19 başlatılıyor…','جارٍ تشغيل Stockfish 19…','Stockfish 19 शुरू हो रहा है…'],
  'Parar': ['Stop','Parar','Detener','Arrêter','Stoppen','Ferma','Stoppen','Остановить','停止','停止','중지','Durdur','إيقاف','रोकें'],
  'Pausar': ['Pause','Pausar','Pausar','Pause','Pause','Pausa','Pauzeren','Пауза','暂停','一時停止','일시정지','Duraklat','إيقاف مؤقت','रोकें'],
  'Retomar': ['Resume','Retomar','Reanudar','Reprendre','Fortsetzen','Riprendi','Hervatten','Продолжить','继续','再開','재개','Sürdür','استئناف','फिर शुरू करें'],
  'Buscar partidas': ['Find games','Buscar partidas','Buscar partidas','Rechercher des parties','Partien suchen','Cerca partite','Partijen zoeken','Найти партии','查找棋局','棋譜を検索','대국 찾기','Oyun bul','البحث عن مباريات','खेल खोजें'],
  'Posição de exemplo': ['Sample position','Posição de exemplo','Posición de ejemplo','Position exemple','Beispielstellung','Posizione di esempio','Voorbeeldstelling','Пример позиции','示例局面','サンプル局面','예제 포지션','Örnek konum','وضعية تجريبية','उदाहरण स्थिति'],
  'Posição de meio-jogo': ['Middlegame position','Posição de meio-jogo','Posición de medio juego','Position de milieu de jeu','Mittelspielstellung','Posizione di mediogioco','Middenspelstelling','Позиция миттельшпиля','中局局面','中盤の局面','미들게임 포지션','Oyun ortası konumu','وضعية وسط اللعب','मध्य खेल स्थिति'],
  'Buscar': ['Find','Buscar','Buscar','Rechercher','Suchen','Cerca','Zoeken','Найти','查找','検索','찾기','Bul','بحث','खोजें'],
  'Buscando…': ['Searching…','Buscando…','Buscando…','Recherche…','Suche…','Ricerca…','Zoeken…','Поиск…','正在搜索…','検索中…','검색 중…','Aranıyor…','جارٍ البحث…','खोज रहे हैं…'],
  'Copiado.': ['Copied.','Copiado.','Copiado.','Copié.','Kopiert.','Copiato.','Gekopieerd.','Скопировано.','已复制。','コピーしました。','복사되었습니다.','Kopyalandı.','تم النسخ.','कॉपी किया गया।'],
  'O navegador bloqueou o acesso à área de transferência.': ['The browser blocked clipboard access.','O navegador bloqueou o acesso à área de transferência.','El navegador bloqueó el acceso al portapapeles.','Le navigateur a bloqué l’accès au presse-papiers.','Der Browser hat den Zugriff auf die Zwischenablage blockiert.','Il browser ha bloccato l’accesso agli appunti.','De browser heeft klembordtoegang geblokkeerd.','Браузер заблокировал доступ к буферу обмена.','浏览器阻止了剪贴板访问。','ブラウザーがクリップボードへのアクセスをブロックしました。','브라우저에서 클립보드 접근을 차단했습니다.','Tarayıcı pano erişimini engelledi.','حظر المتصفح الوصول إلى الحافظة.','ब्राउज़र ने क्लिपबोर्ड एक्सेस रोक दिया।'],
  'Use um arquivo PGN menor que 1 MB.': ['Use a PGN file smaller than 1 MB.','Use um arquivo PGN menor que 1 MB.','Usa un archivo PGN de menos de 1 MB.','Utilisez un fichier PGN de moins de 1 Mo.','Verwende eine PGN-Datei unter 1 MB.','Usa un file PGN più piccolo di 1 MB.','Gebruik een PGN-bestand kleiner dan 1 MB.','Используйте файл PGN размером менее 1 МБ.','请使用小于 1 MB 的 PGN 文件。','1 MB 未満の PGN ファイルを使用してください。','1MB보다 작은 PGN 파일을 사용하세요.','1 MB’tan küçük bir PGN dosyası kullanın.','استخدم ملف PGN أصغر من 1 ميجابايت.','1 MB से छोटी PGN फ़ाइल का उपयोग करें।'],
  'Esta partida é longa para um link. Exporte o PGN.': ['This game is too long for a link. Export the PGN instead.','Esta partida é longa para um link. Exporte o PGN.','Esta partida es demasiado larga para un enlace. Exporta el PGN.','Cette partie est trop longue pour un lien. Exportez plutôt le PGN.','Diese Partie ist zu lang für einen Link. Exportiere stattdessen das PGN.','Questa partita è troppo lunga per un link. Esporta il PGN.','Deze partij is te lang voor een link. Exporteer de PGN.','Партия слишком длинная для ссылки. Экспортируйте PGN.','棋局过长，无法生成链接。请改为导出 PGN。','この棋譜はリンクには長すぎます。PGNをエクスポートしてください。','대국이 링크에 비해 너무 깁니다. PGN을 내보내세요.','Bu oyun bağlantı için çok uzun. Bunun yerine PGN’yi dışa aktarın.','هذه المباراة طويلة جدًا لإنشاء رابط. صدّر PGN بدلًا من ذلك.','यह खेल लिंक के लिए बहुत लंबा है। इसके बजाय PGN निर्यात करें।'],
  'Partida salva no arquivo local.': ['Game saved to the local library.','Partida salva no arquivo local.','Partida guardada en la biblioteca local.','Partie enregistrée dans la bibliothèque locale.','Partie in der lokalen Bibliothek gespeichert.','Partita salvata nell’archivio locale.','Partij opgeslagen in de lokale bibliotheek.','Партия сохранена в локальную библиотеку.','棋局已保存到本地资料库。','棋譜をローカルライブラリに保存しました。','대국이 로컬 보관함에 저장되었습니다.','Oyun yerel arşive kaydedildi.','تم حفظ المباراة في المكتبة المحلية.','खेल स्थानीय लाइब्रेरी में सहेजा गया।'],
  'Não foi possível salvar a partida neste navegador.': ['Could not save the game in this browser.','Não foi possível salvar a partida neste navegador.','No se pudo guardar la partida en este navegador.','Impossible d’enregistrer la partie dans ce navigateur.','Die Partie konnte in diesem Browser nicht gespeichert werden.','Impossibile salvare la partita in questo browser.','De partij kon niet in deze browser worden opgeslagen.','Не удалось сохранить партию в этом браузере.','无法在此浏览器中保存棋局。','このブラウザーに棋譜を保存できませんでした。','이 브라우저에 대국을 저장할 수 없습니다.','Oyun bu tarayıcıya kaydedilemedi.','تعذر حفظ المباراة في هذا المتصفح.','इस ब्राउज़र में खेल सहेजा नहीं जा सका।'],
  'Não foi possível abrir essa partida.': ['Could not open this game.','Não foi possível abrir essa partida.','No se pudo abrir esta partida.','Impossible d’ouvrir cette partie.','Diese Partie konnte nicht geöffnet werden.','Impossibile aprire questa partita.','Deze partij kon niet worden geopend.','Не удалось открыть эту партию.','无法打开此棋局。','この棋譜を開けませんでした。','이 대국을 열 수 없습니다.','Bu oyun açılamadı.','تعذر فتح هذه المباراة.','यह खेल नहीं खुल सका।'],
  'O link contém uma partida ou posição inválida.': ['The link contains an invalid game or position.','O link contém uma partida ou posição inválida.','El enlace contiene una partida o posición no válida.','Le lien contient une partie ou une position invalide.','Der Link enthält eine ungültige Partie oder Stellung.','Il link contiene una partita o una posizione non valida.','De link bevat een ongeldige partij of positie.','Ссылка содержит некорректную партию или позицию.','链接包含无效棋局或局面。','リンクに無効な棋譜または局面が含まれています。','링크에 잘못된 대국 또는 포지션이 포함되어 있습니다.','Bağlantı geçersiz bir oyun veya konum içeriyor.','يحتوي الرابط على مباراة أو وضعية غير صالحة.','लिंक में अमान्य खेल या स्थिति है।'],
  'O Stockfish escolheu ': ['Stockfish chose ','O Stockfish escolheu ','Stockfish eligió ','Stockfish a choisi ','Stockfish wählte ','Stockfish ha scelto ','Stockfish koos ','Stockfish выбрал ','Stockfish 选择了','Stockfish は次を選択しました：','Stockfish가 선택한 수: ','Stockfish şunu seçti: ','اختار Stockfish ','Stockfish ने चुना '],
  ' como a melhor opção desta posição.': [' as the best option in this position.',' como a melhor opção desta posição.',' como la mejor opción en esta posición.',' comme meilleure option dans cette position.',' als beste Option in dieser Stellung.',' come migliore opzione in questa posizione.',' als beste optie in deze stelling.',' как лучший вариант в этой позиции.',' 作为此局面的最佳选择。',' をこの局面での最善手として選びました。',' 이 포지션의 최선의 선택으로 평가했습니다.',' bu konumdaki en iyi seçenek olarak.',' كأفضل خيار في هذه الوضعية.',' को इस स्थिति में सर्वश्रेष्ठ विकल्प माना।'],
  'Depois de ': ['After ','Depois de ','Después de ','Après ','Nach ','Dopo ','Na ','После ','在',' の後、',' 이후 ','Sonrasında ','بعد ','के बाद '],
  ', o adversário dá mate imediatamente com ': [', the opponent can deliver immediate checkmate with ', ', o adversário dá mate imediatamente com ', ', el rival puede dar jaque mate inmediatamente con ', ', l’adversaire peut mater immédiatement avec ', ', kann der Gegner sofort mit ', ', l’avversario può dare matto immediatamente con ', ', kan de tegenstander direct mat zetten met ', ', соперник может сразу поставить мат ходом ', '，对手可以立即用','、相手はすぐに次の手でチェックメイトできます：',' 상대는 다음 수로 즉시 체크메이트할 수 있습니다: ', ', rakip şu hamleyle hemen mat edebilir: ', '، يستطيع الخصم تحقيق كش مات فورًا باستخدام ', ' के बाद प्रतिद्वंद्वी तुरंत मात दे सकता है: '],
  '. O motor recomenda ': ['. The engine recommends ',' . O motor recomenda ','. El motor recomienda ','. Le moteur recommande ','. Die Engine empfiehlt ','. Il motore consiglia ','. De engine adviseert ','. Движок рекомендует ', '。引擎建议','。エンジンの推奨手は','。엔진의 추천 수는','. Motor şunu öneriyor: ',' . يوصي المحرك بـ ','। इंजन सुझाव देता है '],
  ', o adversário passa a ter mate forçado em ': [', the opponent now has forced mate in ', ', o adversário passa a ter mate forçado em ', ', el rival ahora tiene mate forzado en ', ', l’adversaire dispose maintenant d’un mat forcé en ', ', hat der Gegner ein erzwungenes Matt in ', ', l’avversario ha ora un matto forzato in ', ', heeft de tegenstander nu geforceerd mat in ', ', у соперника теперь форсированный мат за ', '，对手现在有','、相手は','、상대는',' hamlede zorunlu mat bulur: ', '، أصبح لدى الخصم كش مات قسري خلال ',' चालों में प्रतिद्वंद्वी के पास जबरन मात है: '],
  '. Com ': ['. With ',' . Com ','. Con ','. Avec ','. Mit ','. Con ','. Met ','. С ходом ','。如果走','。','。',' ile ',' . باستخدام ','। '],
  ', essa sequência é evitada.': [', that sequence is avoided.', ', essa sequência é evitada.', ', se evita esa secuencia.', ', cette séquence est évitée.', ', wird diese Sequenz vermieden.', ', quella sequenza viene evitata.', ', wordt die reeks vermeden.', ', эта последовательность предотвращается.', '，即可避免这条变化。','、その手順を防げます。','로 해당 수순을 피할 수 있습니다.',' bu dizi önlenir.','، يتم تجنب هذا التسلسل.',' से उस क्रम से बचा जा सकता है।'],
  ' iniciava um mate forçado em ': [' started a forced mate in ',' iniciava um mate forçado em ',' iniciaba un mate forzado en ',' lançait un mat forcé en ',' leitete ein erzwungenes Matt in ',' iniziava un matto forzato in ',' begon een geforceerde mat in ',' начинал форсированный мат за ',' 开始了',' で強制メイトを開始しました。',' 수로 강제 메이트를 시작했습니다.',' hamlede zorunlu mat başlatıyordu: ',' بدأ كش مات إجباريًا خلال ',' में जबरन मात शुरू करता था '],
  '. Ao jogar ': ['. By playing ',' . Ao jogar ','. Al jugar ','. En jouant ','. Mit dem Zug ',' . Giocando ','. Door ',' . Сыграв ', '。如果走','。','。',' oynayarak ',' . عند لعب ','। '],
  ', você perdeu essa sequência.': [', you missed that sequence.', ', você perdeu essa sequência.', ', perdiste esa secuencia.', ', vous avez manqué cette séquence.', ', hast du diese Sequenz verpasst.', ', hai perso quella sequenza.', ', heb je die reeks gemist.', ', вы упустили эту последовательность.', '，你错过了这条变化。','、その手順を逃しました。',' 해당 수순을 놓쳤습니다.',' bu diziyi kaçırdınız.','، فقدت هذا التسلسل.',' से आप वह क्रम चूक गए।'],
  'A resposta ': ['The reply ','A resposta ','La respuesta ','La réponse ','Die Antwort ','La risposta ','Het antwoord ','Ответ ','应对着法','応手は','응수는','Yanıt ','الرد ','जवाब '],
  ' captura ': [' captures ',' captura ',' captura ',' capture ',' schlägt ',' cattura ',' slaat ',' берёт ',' 吃掉',' を取ります：',' 를 잡습니다: ',' alır: ',' تأسر ',' को पकड़ती है '],
  'Na continuação analisada, ': ['In the analyzed continuation, ','Na continuação analisada, ','En la continuación analizada, ','Dans la suite analysée, ','In der analysierten Fortsetzung, ','Nella continuazione analizzata, ','In de geanalyseerde voortzetting, ','В проанализированном продолжении ','在分析的后续变化中，','分析した継続手順では、','분석한 후속 수순에서 ','Analiz edilen devamda ','في المتابعة التي تم تحليلها، ','विश्लेषित निरंतरता में, '],
  ' preserva cerca de ': [' preserves about ',' preserva cerca de ',' conserva aproximadamente ',' préserve environ ',' erhält etwa ',' preserva circa ',' behoudt ongeveer ',' сохраняет около ',' 保留约',' を約',' 를 약',' yaklaşık',' تحافظ على نحو ',' लगभग '],
  ' ponto': [' point',' ponto',' punto',' point',' Punkt',' punto',' punt',' пункт',' 分',' 点',' 점',' puan',' نقطة',' अंक'],
  ' pontos': [' points',' pontos',' puntos',' points',' Punkte',' punti',' punten',' пункта',' 分',' 点',' 점',' puan',' نقاط',' अंक'],
  'A avaliação piora para o lado que jogou ': ['The evaluation worsens for the side that played ','A avaliação piora para o lado que jogou ','La evaluación empeora para el bando que jugó ','L’évaluation se dégrade pour le camp qui a joué ','Die Bewertung verschlechtert sich für die Seite, die ','La valutazione peggiora per il lato che ha giocato ','De evaluatie verslechtert voor de partij die ','Оценка ухудшается для стороны, сыгравшей ','局面评估对走出',' この手を指した側にとって評価が悪化します：',' 이 수를 둔 쪽의 평가가 나빠집니다: ',' hamlesini yapan taraf için değerlendirme kötüleşiyor: ',' يتراجع التقييم للجانب الذي لعب ',' जिस पक्ष ने यह चाल चली उसके लिए मूल्यांकन खराब होता है '],
  '. O adversário pode responder com ': ['. The opponent can reply with ',' . O adversário pode responder com ','. El rival puede responder con ','. L’adversaire peut répondre par ','. Der Gegner kann mit ','. L’avversario può rispondere con ','. De tegenstander kan antwoorden met ','. Соперник может ответить ходом ', '。对手可以应对','。相手は次に','。상대는 다음 수로 응수할 수 있습니다: ',' Rakip şu hamleyle karşılık verebilir: ',' . يمكن للخصم الرد بـ ','। प्रतिद्वंद्वी जवाब दे सकता है '],
  ' Compare essa sequência com a continuação após ': ['. Compare this line with the continuation after ',' Compare essa sequência com a continuação após ','. Compara esta secuencia con la continuación tras ','. Comparez cette séquence avec la suite après ','. Vergleiche diese Variante mit der Fortsetzung nach ','. Confronta questa sequenza con la continuazione dopo ','. Vergelijk deze reeks met de voortzetting na ','. Сравните эту последовательность с продолжением после ','。请将这条变化与之后的续着进行比较：','。次の手以降の継続手順と比較してください：','。다음 수 이후의 후속 수순과 비교하세요: ',' hamlesinden sonraki devamla karşılaştırın. ',' . قارن هذا التسلسل بالمتابعة بعد ','। इस क्रम की तुलना इसके बाद की निरंतरता से करें '],
  'A posição após ': ['The position after ','A posição após ','La posición después de ','La position après ','Die Stellung nach ','La posizione dopo ','De stelling na ','Позиция после ','走出',' の後の局面は',' 이후 포지션은',' sonrasındaki konum ','الوضعية بعد ','के बाद की स्थिति '],
  ' ficou próxima da melhor linha encontrada, que começa com ': [' remained close to the best line found, which starts with ',' ficou próxima da melhor linha encontrada, que começa com ',' quedó cerca de la mejor línea encontrada, que comienza con ',' est proche de la meilleure variante trouvée, qui commence par ',' liegt nahe an der besten gefundenen Variante, die mit ',' è rimasta vicina alla migliore linea trovata, che inizia con ',' bleef dicht bij de beste gevonden lijn, die begint met ',' близка к лучшей найденной линии, начинающейся с ',' 与找到的最佳变化接近，该变化以',' は、次の手で始まる最善手順に近いままです：',' 는 다음 수로 시작하는 최선의 수순과 가까웠습니다: ',' bulunan en iyi çizgiye yakın kaldı; bu çizgi şu hamleyle başlıyor: ',' بقيت قريبة من أفضل خط تم العثور عليه، والذي يبدأ بـ ',' सबसे अच्छी मिली लाइन के करीब रही, जो इस चाल से शुरू होती है '],
  'Último lance do adversário: ': ['Opponent’s previous move: ','Último lance do adversário: ','Última jugada del rival: ','Dernier coup adverse : ','Letzter Zug des Gegners: ','Ultima mossa dell’avversario: ','Vorige zet van de tegenstander: ','Предыдущий ход соперника: ','对手上一步：','相手の直前の手：','상대의 직전 수: ','Rakibin önceki hamlesi: ','نقلة الخصم السابقة: ','प्रतिद्वंद्वी की पिछली चाल: '],
  ' Ir para ': [' Go to ',' Ir para ',' Ir a ',' Aller à ',' Gehe zu ',' Vai a ',' Ga naar ',' Перейти к ',' 跳转到 ',' に移動 ',' 이동: ',' Şuraya git: ',' الانتقال إلى ',' जाएँ: ']
});


Object.assign(MESSAGES, {
  'Variações': ['Variations','Variações','Variantes','Variantes','Varianten','Varianti','Varianten','Варианты','变化','変化','수순','Varyantlar','التحليلات','विकल्प'],
  'Posição ': ['Position ','Posição ','Posición ','Position ','Stellung ','Posizione ','Positie ','Позиция ','局面 ','局面 ','포지션 ','Konum ','الوضعية ','स्थिति '],
  'Você jogou ': ['You played ','Você jogou ','Jugaste ','Vous avez joué ','Du hast ','Hai giocato ','Je speelde ','Вы сыграли ','你走了','あなたは','당신이 둔 수: ','Şunu oynadınız: ','لقد لعبت ','आपने खेला '],
  ' resolve a posição.': [' solves the position.',' resolve a posição.',' resuelve la posición.',' résout la position.',' löst die Stellung.',' risolve la posizione.',' lost de stelling op.',' решает позицию.',' 可以解决局面。',' で局面を解決できます。',' 포지션을 해결합니다.',' konumu çözer.',' يحل الوضعية.',' स्थिति हल करता है।'],
  ' não resolve.': [' does not solve it.',' não resolve.',' no resuelve.',' ne résout pas la position.',' löst die Stellung nicht.',' non risolve.',' lost de stelling niet op.',' не решает позицию.',' 无法解决局面。',' では解決できません。',' 해결하지 못합니다.',' çözmüyor.',' لا يحل الوضعية.',' हल नहीं करता।'],
  'lances analisados; são necessários pelo menos 5.': ['moves analyzed; at least 5 are required.','lances analisados; são necessários pelo menos 5.','jugadas analizadas; se necesitan al menos 5.','coups analysés ; 5 au minimum sont nécessaires.','Züge analysiert; mindestens 5 sind erforderlich.','mosse analizzate; ne servono almeno 5.','zetten geanalyseerd; minstens 5 vereist.','ходов проанализировано; требуется не менее 5.','步已分析；至少需要 5 步。','手を分析済み。最低5手必要です。','수 분석됨; 최소 5수가 필요합니다.','hamle analiz edildi; en az 5 gerekli.','نقلة تم تحليلها؛ يلزم 5 على الأقل.','चालों का विश्लेषण; कम से कम 5 आवश्यक हैं।'],
  'posições…': ['positions…','posições…','posiciones…','positions…','Positionen…','posizioni…','posities…','позиций…','个局面…','局面…','포지션…','konum…','وضعيات…','स्थितियाँ…'],
  'fullscreen indisponível': ['fullscreen unavailable','fullscreen indisponível','pantalla completa no disponible','plein écran indisponible','Vollbild nicht verfügbar','schermo intero non disponibile','volledig scherm niet beschikbaar','полноэкранный режим недоступен','全屏不可用','全画面表示は利用できません','전체 화면을 사용할 수 없습니다','tam ekran kullanılamıyor','ملء الشاشة غير متاح','पूर्ण स्क्रीन उपलब्ध नहीं है'],
  'Primeiro lance': ['First move','Primeiro lance','Primera jugada','Premier coup','Erster Zug','Prima mossa','Eerste zet','Первый ход','第一步','最初の手','첫 수','İlk hamle','النقلة الأولى','पहली चाल'],
  'Último lance': ['Last move','Último lance','Última jugada','Dernier coup','Letzter Zug','Ultima mossa','Laatste zet','Последний ход','最后一步','最後の手','마지막 수','Son hamle','النقلة الأخيرة','आखिरी चाल']
});

let activeLanguage = 'en';
const textSources = new WeakMap();
const textRendered = new WeakMap();
const attributeSources = new WeakMap();
const attributeRendered = new WeakMap();
Object.assign(MESSAGES, {"Rating informado no PGN":["Rating from PGN","Rating informado no PGN","Rating del PGN","Classement du PGN","Rating aus PGN","Rating dal PGN","Rating uit PGN","Рейтинг из PGN","PGN 中的等级分","PGN のレーティング","PGN 레이팅","PGN derecesi","تصنيف PGN","PGN रेटिंग"],"Desempenho equivalente":["Performance equivalent","Desempenho equivalente","Rendimiento equivalente","Performance équivalente","Vergleichbare Spielstärke","Prestazione equivalente","Vergelijkbaar spelniveau","Эквивалентная сила","对应表现水平","相当する実力","환산 경기력","Eşdeğer performans","الأداء المكافئ","समकक्ष प्रदर्शन"],"Desempenho por área":["Performance by area","Desempenho por área","Rendimiento por área","Performance par domaine","Leistung nach Bereich","Prestazioni per area","Prestatie per onderdeel","Результаты по этапам","分项表现","分野別の成績","영역별 경기력","Bölümlere göre performans","الأداء حسب المرحلة","क्षेत्र के अनुसार प्रदर्शन"],"Abertura":["Opening","Abertura","Apertura","Ouverture","Eröffnung","Apertura","Opening","Дебют","开局","序盤","오프닝","Açılış","الافتتاح","ओपनिंग"],"Táticas":["Tactics","Táticas","Táctica","Tactique","Taktik","Tattica","Tactiek","Тактика","战术","戦術","전술","Taktikler","التكتيكات","रणनीति"],"Estratégia":["Strategy","Estratégia","Estrategia","Stratégie","Strategie","Strategia","Strategie","Стратегия","战略","戦略","전략","Strateji","الاستراتيجية","रणनीति"],"Final":["Endgame","Final","Final","Finale","Endspiel","Finale","Eindspel","Эндшпиль","残局","終盤","엔드게임","Oyun sonu","النهاية","एंडगेम"],"Chance perdida":["Missed opportunity","Chance perdida","Oportunidad perdida","Occasion manquée","Verpasste Chance","Occasione persa","Gemiste kans","Упущенный шанс","错失机会","逃したチャンス","놓친 기회","Kaçırılan fırsat","فرصة ضائعة","छूटा हुआ अवसर"],"Blitz":["Blitz","Blitz","Blitz","Blitz","Blitz","Blitz","Blitz","Блиц","快棋","ブリッツ","블리츠","Blitz","بليتز","ब्लिट्ज़"],"Rapid":["Rapid","Rápido","Rápidas","Rapide","Rapid","Rapide","Rapid","Рапид","快棋","ラピッド","래피드","Hızlı","سريع","रैपिड"],"Partida curta demais para estimar.":["Game too short to estimate.","Partida curta demais para estimar.","Partida demasiado corta para estimar.","Partie trop courte pour estimer.","Partie zu kurz für eine Schätzung.","Partita troppo breve per stimare.","Partij te kort om te schatten.","Партия слишком короткая для оценки.","对局太短，无法估算。","対局が短すぎるため推定できません。","게임이 너무 짧아 추정할 수 없습니다.","Tahmin için oyun çok kısa.","المباراة قصيرة جدًا للتقدير.","अनुमान के लिए खेल बहुत छोटा है।"],"Ritmo não informado no PGN.":["Time control is missing from the PGN.","Ritmo não informado no PGN.","El ritmo no está indicado en el PGN.","Le rythme n’est pas indiqué dans le PGN.","Die Bedenkzeit fehlt in der PGN.","Il ritmo non è indicato nel PGN.","Het speeltempo ontbreekt in de PGN.","Контроль времени не указан в PGN.","PGN 未提供用时信息。","PGN に持ち時間がありません。","PGN에 시간 제한 정보가 없습니다.","PGN içinde süre kontrolü yok.","الوقت غير مذكور في PGN.","PGN में समय नियंत्रण नहीं दिया गया है。"],"Precisão isolada não estima bem rating bullet.":["A single game cannot estimate bullet rating reliably.","Precisão isolada não estima bem rating bullet.","Una sola partida no estima bien el rating bullet.","Une seule partie ne permet pas d’estimer le classement bullet.","Eine einzelne Bullet-Partie erlaubt keine verlässliche Rating-Schätzung.","Una singola partita bullet non consente una stima affidabile.","Eén bulletpartij geeft geen betrouwbare ratinginschatting.","По одной пуле нельзя надёжно оценить рейтинг.","单局超快棋无法可靠估算等级分。","一局のブレットではレーティングを正確に推定できません。","불릿 한 판으로는 레이팅을 신뢰성 있게 추정할 수 없습니다.","Tek bir bullet oyunu güvenilir rating tahmini sağlamaz.","لا يمكن تقدير التصنيف في البلِتز السريع من مباراة واحدة.","एक बुलेट गेम से रेटिंग का विश्वसनीय अनुमान नहीं मिलता।"],"Sem curva de referência para partidas clássicas.":["No reference curve for classical games.","Sem curva de referência para partidas clássicas.","No hay una curva de referencia para partidas clásicas.","Aucune courbe de référence pour les parties classiques.","Keine Referenzkurve für klassische Partien.","Nessuna curva di riferimento per le partite classiche.","Geen referentiecurve voor klassieke partijen.","Нет эталонной кривой для классических партий.","古典棋没有可用的参考曲线。","クラシカル対局の基準曲線はありません。","클래식 경기의 기준 곡선이 없습니다.","Klasik oyunlar için referans eğrisi yok.","لا يوجد منحنى مرجعي للمباريات الكلاسيكية.","क्लासिकल खेलों के लिए संदर्भ वक्र उपलब्ध नहीं है।"],"Dados insuficientes para estimar.":["Not enough data to estimate.","Dados insuficientes para estimar.","No hay datos suficientes para estimar.","Données insuffisantes pour estimer.","Nicht genügend Daten für eine Schätzung.","Dati insufficienti per stimare.","Onvoldoende gegevens om te schatten.","Недостаточно данных для оценки.","数据不足，无法估算。","推定に必要なデータが足りません。","추정할 데이터가 부족합니다.","Tahmin için yeterli veri yok.","البيانات غير كافية للتقدير.","अनुमान के लिए पर्याप्त डेटा नहीं है।"],"Complete a revisão para ver o desempenho por área.":["Complete the review to see performance by area.","Complete a revisão para ver o desempenho por área.","Completa la revisión para ver el rendimiento por área.","Terminez l’analyse pour voir les performances par domaine.","Schließe die Analyse ab, um die Leistung nach Bereich zu sehen.","Completa la revisione per vedere le prestazioni per area.","Voltooi de analyse om prestaties per onderdeel te zien.","Завершите анализ, чтобы увидеть результаты по этапам.","完成复盘后即可查看各方面表现。","分析を完了すると分野別の成績が表示されます。","분석을 완료하면 영역별 경기력이 표시됩니다.","Bölümlere göre performansı görmek için analizi tamamlayın.","أكمل المراجعة لعرض الأداء حسب المرحلة.","क्षेत्र के अनुसार प्रदर्शन देखने के लिए समीक्षा पूरी करें।"],"Área":["Area","Área","Área","Domaine","Bereich","Area","Onderdeel","Раздел","项目","分野","영역","Alan","المرحلة","क्षेत्र"],"Sem dados":["No data","Sem dados","Sin datos","Aucune donnée","Keine Daten","Nessun dato","Geen gegevens","Нет данных","暂无数据","データなし","데이터 없음","Veri yok","لا توجد بيانات","कोई डेटा नहीं"],"oportunidades perdidas":["missed opportunities","oportunidades perdidas","oportunidades perdidas","occasions manquées","verpasste Chancen","occasioni perse","gemiste kansen","упущенные шансы","错失的机会","逃したチャンス","놓친 기회","kaçırılan fırsatlar","فرص ضائعة","छूटे हुए अवसर"],"Abertura não identificada nos dados do PGN.":["Opening not identified in the PGN.","Abertura não identificada nos dados do PGN.","Apertura no identificada en el PGN.","Ouverture non identifiée dans le PGN.","Eröffnung in der PGN nicht erkannt.","Apertura non identificata nel PGN.","Opening niet vermeld in de PGN.","Дебют не указан в PGN.","PGN 中未提供开局名称。","PGN にオープニング情報がありません。","PGN에 오프닝 정보가 없습니다.","PGN içinde açılış belirtilmemiş.","الافتتاح غير محدد في PGN.","PGN में ओपनिंग की जानकारी नहीं है।"],"Abertura: ":["Opening: ","Abertura: ","Apertura: ","Ouverture : ","Eröffnung: ","Apertura: ","Opening: ","Дебют: ","开局：","オープニング：","오프닝: ","Açılış: ","الافتتاح: ","ओपनिंग: "],"Táticas considera posições com capturas, xeques ou promoções nas principais linhas do motor. Estratégia considera lances tranquilos do meio-jogo.":["Tactics covers positions where engine main lines contain captures, checks, or promotions. Strategy covers quiet middlegame moves.","Táticas considera posições com capturas, xeques ou promoções nas principais linhas do motor. Estratégia considera lances tranquilos do meio-jogo.","Táctica incluye posiciones con capturas, jaques o promociones en las líneas principales del motor. Estrategia incluye jugadas tranquilas del medio juego.","La tactique couvre les positions où les variantes principales contiennent des captures, des échecs ou des promotions. La stratégie couvre les coups calmes du milieu de jeu.","Taktik umfasst Stellungen mit Schlägen, Schachgeboten oder Umwandlungen in den Hauptvarianten. Strategie umfasst ruhige Mittelspielzüge.","La tattica include posizioni con catture, scacchi o promozioni nelle linee principali del motore. La strategia include mosse tranquille del mediogioco.","Tactiek omvat stellingen met slagen, schaakzetten of promoties in de hoofdvarianten. Strategie omvat rustige zetten in het middenspel.","Тактика охватывает позиции со взятиями, шахами или превращениями в главных линиях движка. Стратегия охватывает спокойные ходы миттельшпиля.","战术统计引擎主要变化中的吃子、将军或升变局面。战略统计中局中的平静着法。","戦術はエンジンの主な変化に含まれる捕獲、チェック、昇格の局面です。戦略は中盤の静かな手を対象とします。","전술은 엔진 주요 수순의 포획, 체크, 승격이 포함된 포지션을 계산합니다. 전략은 미들게임의 조용한 수를 계산합니다.","Taktikler motorun ana varyantlarındaki taş alma, şah ve terfi konumlarını kapsar. Strateji, oyun ortasındaki sakin hamleleri kapsar.","تشمل التكتيكات المواقف التي تتضمن أخذ قطع أو كشًا أو ترقية في الخطوط الرئيسية للمحرك. وتشمل الاستراتيجية النقلات الهادئة في وسط اللعب.","रणनीति में इंजन की मुख्य लाइनों में कैप्चर, चेक या प्रमोशन वाली स्थितियाँ शामिल हैं। रणनीति मध्यखेल की शांत चालों को कवर करती है।"],"Rating informado e desempenho estimado":["Known rating and estimated performance","Rating informado e desempenho estimado","Rating registrado y rendimiento estimado","Classement indiqué et performance estimée","Angegebenes Rating und geschätzte Leistung","Rating indicato e prestazione stimata","Opgegeven rating en geschatte prestatie","Указанный рейтинг и оценка выступления","PGN 等级分与估算表现","記録されたレーティングと推定パフォーマンス","기록된 레이팅 및 추정 경기력","PGN derecesi ve tahmini performans","التصنيف المسجل والأداء التقديري","दर्ज रेटिंग और अनुमानित प्रदर्शन"],"Os dados de rating e desempenho aparecem após a revisão.":["Rating and performance details appear after the review.","Os dados de rating e desempenho aparecem após a revisão.","Los datos de rating y rendimiento aparecen después del análisis.","Les données de classement et de performance apparaissent après l’analyse.","Rating- und Leistungsdaten erscheinen nach der Analyse.","I dati sul rating e sulla prestazione appaiono dopo la revisione.","Rating- en prestatiegegevens verschijnen na de analyse.","Данные о рейтинге и выступлении появятся после анализа.","分析完成后会显示等级分和表现数据。","分析後にレーティングとパフォーマンスが表示されます。","분석 후 레이팅 및 경기력 정보가 표시됩니다.","Rating ve performans bilgileri analizden sonra görünür.","تظهر بيانات التصنيف والأداء بعد المراجعة.","समीक्षा के बाद रेटिंग और प्रदर्शन का विवरण दिखाई देगा।"],"O rating do PGN é o valor registrado na partida. O desempenho equivalente usa uma referência Lichess, não converte para Chess.com e não representa o rating real do jogador.":["The PGN rating is the value recorded for the game. Equivalent performance uses a Lichess reference; it is not a Chess.com conversion or the player's actual rating.","O rating do PGN é o valor registrado na partida. O desempenho equivalente usa uma referência Lichess, não converte para Chess.com e não representa o rating real do jogador.","El rating del PGN es el valor registrado en la partida. El rendimiento equivalente usa una referencia de Lichess; no es una conversión de Chess.com ni el rating real del jugador.","Le classement du PGN est la valeur enregistrée pour la partie. La performance équivalente utilise une référence Lichess ; ce n’est pas une conversion Chess.com ni le classement réel du joueur.","Das PGN-Rating ist der für die Partie angegebene Wert. Die vergleichbare Leistung nutzt eine Lichess-Referenz und ist weder eine Chess.com-Umrechnung noch das tatsächliche Rating des Spielers.","Il rating del PGN è il valore registrato nella partita. La prestazione equivalente usa un riferimento Lichess, non una conversione Chess.com né il rating reale del giocatore.","Het PGN-rating is de waarde die bij de partij is opgeslagen. De vergelijkbare prestatie gebruikt een Lichess-referentie en is geen Chess.com-omrekening of de echte rating van de speler.","Рейтинг PGN — это значение, указанное для партии. Эквивалентное выступление основано на данных Lichess и не является рейтингом Chess.com или реальным рейтингом игрока.","PGN 等级分是本局记录的数值。等效表现参考 Lichess 数据，并非 Chess.com 换算值，也不代表棋手的真实等级分。","PGN のレーティングは対局に記録された値です。同等パフォーマンスは Lichess の基準を使用し、Chess.com への換算値でも実際のレーティングでもありません。","PGN 레이팅은 해당 대국에 기록된 값입니다. 환산 경기력은 Lichess 기준을 사용하며 Chess.com 환산값이나 실제 레이팅이 아닙니다.","PGN derecesi, oyunda kaydedilen değerdir. Eşdeğer performans Lichess referansı kullanır; Chess.com dönüşümü veya oyuncunun gerçek ratingi değildir.","تصنيف PGN هو القيمة المسجلة للمباراة. يعتمد الأداء المكافئ على مرجع Lichess، ولا يمثل تحويلًا إلى Chess.com أو التصنيف الحقيقي للاعب.","PGN रेटिंग खेल में दर्ज मान है। समकक्ष प्रदर्शन Lichess संदर्भ का उपयोग करता है; यह Chess.com रूपांतरण या खिलाड़ी की वास्तविक रेटिंग नहीं है।"],"A revisão mostrará abertura, táticas, estratégia e final.":["The review will show the opening, tactics, strategy, and endgame.","A revisão mostrará abertura, táticas, estratégia e final.","El análisis mostrará la apertura, táctica, estrategia y final.","L’analyse présentera l’ouverture, la tactique, la stratégie et la finale.","Die Analyse zeigt Eröffnung, Taktik, Strategie und Endspiel.","La revisione mostrerà apertura, tattica, strategia e finale.","De analyse toont de opening, tactiek, strategie en het eindspel.","В анализе будут показаны дебют, тактика, стратегия и эндшпиль.","复盘将展示开局、战术、战略和残局。","分析では序盤、戦術、戦略、終盤が表示されます。","분석에서 오프닝, 전술, 전략, 엔드게임을 확인할 수 있습니다.","Analiz açılış, taktik, strateji ve oyun sonunu gösterecek.","ستعرض المراجعة الافتتاح والتكتيك والاستراتيجية والنهاية.","समीक्षा में ओपनिंग, रणनीति, रणनीति और एंडगेम दिखेंगे।"],"Faixa indicativa: ":["Indicative range: ","Faixa indicativa: ","Rango orientativo: ","Fourchette indicative : ","Ungefährer Bereich: ","Intervallo indicativo: ","Indicatieve bandbreedte: ","Ориентировочный диапазон: ","参考范围：","目安の範囲：","대략적인 범위: ","Yaklaşık aralık: ","النطاق التقريبي: ","अनुमानित सीमा: "],"Precisão média por lance: ":["Average move accuracy: ","Precisão média por lance: ","Precisión media por jugada: ","Précision moyenne par coup : ","Durchschnittliche Genauigkeit pro Zug: ","Precisione media per mossa: ","Gemiddelde nauwkeurigheid per zet: ","Средняя точность за ход: ","平均每步准确率：","1手あたりの平均精度：","평균 수 정확도: ","Hamle başına ortalama doğruluk: ","متوسط الدقة لكل نقلة: ","प्रति चाल औसत सटीकता: "]," lances":[" moves"," lances"," jugadas"," coups"," Züge"," mosse"," zetten"," ходов"," 步"," 手"," 수"," hamle"," نقلات"," चाल"],"Precisão fora da faixa de referência; uma partida não permite estimar com segurança.":["Accuracy is outside the reference range; one game is not enough for a reliable estimate.","Precisão fora da faixa de referência; uma partida não permite estimar com segurança.","La precisión está fuera del rango de referencia; una sola partida no permite estimarlo con seguridad.","La précision est hors de la plage de référence ; une seule partie ne permet pas une estimation fiable.","Die Genauigkeit liegt außerhalb des Referenzbereichs; eine Partie reicht für eine sichere Schätzung nicht aus.","La precisione è fuori dall'intervallo di riferimento; una sola partita non consente una stima affidabile.","De nauwkeurigheid valt buiten het referentiebereik; één partij is onvoldoende voor een betrouwbare schatting.","Точность вне эталонного диапазона; одной партии недостаточно для надёжной оценки.","准确率超出参考范围；仅凭一局无法可靠估算。","精度が基準範囲外です。一局だけでは信頼できる推定はできません。","정확도가 기준 범위를 벗어났습니다. 한 판만으로는 신뢰할 수 있는 추정이 어렵습니다.","Doğruluk referans aralığının dışında; tek bir oyun güvenilir tahmin için yeterli değil.","الدقة خارج النطاق المرجعي؛ لا تكفي مباراة واحدة لتقدير موثوق.","सटीकता संदर्भ सीमा से बाहर है; एक खेल से विश्वसनीय अनुमान संभव नहीं है।"]});

Object.assign(MESSAGES, {
"Profile & language": ["Profile & language","Perfil e idioma","Perfil e idioma","Profil et langue","Profil & Sprache","Profilo e lingua","Profiel en taal","Профиль и язык","个人资料与语言","プロフィールと言語","프로필 및 언어","Profil ve dil","الملف الشخصي واللغة","प्रोफ़ाइल और भाषा"],
  "Your chess profile": ["Your chess profile","Seu perfil de xadrez","Tu perfil de ajedrez","Votre profil d’échecs","Dein Schachprofil","Il tuo profilo scacchistico","Je schaakprofiel","Ваш шахматный профиль","你的国际象棋资料","チェスプロフィール","체스 프로필","Satranç profiliniz","ملفك الشخصي للشطرنج","आपकी शतरंज प्रोफ़ाइल"],
  "Main chess platform": ["Main chess platform","Plataforma principal de xadrez","Plataforma principal de ajedrez","Plateforme d’échecs principale","Hauptplattform für Schach","Piattaforma scacchistica principale","Belangrijkste schaakplatform","Основная шахматная платформа","主要国际象棋平台","メインのチェスプラットフォーム","주요 체스 플랫폼","Ana satranç platformu","منصة الشطرنج الرئيسية","मुख्य शतरंज प्लेटफ़ॉर्म"],
  "No account / skip": ["No account / skip","Não tenho conta / pular","No tengo cuenta / omitir","Pas de compte / ignorer","Kein Konto / überspringen","Nessun account / salta","Geen account / overslaan","Нет аккаунта / пропустить","没有账号 / 跳过","アカウントなし / スキップ","계정 없음 / 건너뛰기","Hesabım yok / geç","ليس لدي حساب / تخطي","कोई खाता नहीं / छोड़ें"],
  "FIDE (FIDE ID)": ["FIDE (FIDE ID)","FIDE (ID FIDE)","FIDE (ID FIDE)","FIDE (identifiant FIDE)","FIDE (FIDE-ID)","FIDE (ID FIDE)","FIDE (FIDE-ID)","ФИДЕ (ID FIDE)","FIDE（FIDE ID）","FIDE（FIDE ID）","FIDE (FIDE ID)","FIDE (FIDE kimliği)","FIDE (معرّف FIDE)","FIDE (FIDE ID)"],
  "Other platform": ["Other platform","Outra plataforma","Otra plataforma","Autre plateforme","Andere Plattform","Altra piattaforma","Ander platform","Другая платформа","其他平台","その他のプラットフォーム","다른 플랫폼","Diğer platform","منصة أخرى","अन्य प्लेटफ़ॉर्म"],
  "Nickname or FIDE ID": ["Nickname or FIDE ID","Nickname ou ID FIDE","Nombre de usuario o ID FIDE","Pseudo ou identifiant FIDE","Benutzername oder FIDE-ID","Nome utente o ID FIDE","Gebruikersnaam of FIDE-ID","Никнейм или ID FIDE","昵称或 FIDE ID","ニックネームまたはFIDE ID","닉네임 또는 FIDE ID","Takma ad veya FIDE kimliği","الاسم المستعار أو معرّف FIDE","उपनाम या FIDE ID"],
  "Your nickname or FIDE ID (optional)": ["Your nickname or FIDE ID (optional)","Seu nickname ou ID FIDE (opcional)","Tu nombre de usuario o ID FIDE (opcional)","Votre pseudo ou identifiant FIDE (facultatif)","Dein Benutzername oder deine FIDE-ID (optional)","Il tuo nome utente o ID FIDE (facoltativo)","Je gebruikersnaam of FIDE-ID (optioneel)","Ваш никнейм или ID FIDE (необязательно)","你的昵称或 FIDE ID（可选）","ニックネームまたはFIDE ID（任意）","닉네임 또는 FIDE ID (선택 사항)","Takma adınız veya FIDE kimliğiniz (isteğe bağlı)","اسمك المستعار أو معرّف FIDE (اختياري)","आपका उपनाम या FIDE ID (वैकल्पिक)"],
  "Chess.com and Lichess nicknames will be filled in automatically when you search for games. FIDE ID is saved to your local profile.": ["Chess.com and Lichess nicknames will be filled in automatically when you search for games. FIDE ID is saved to your local profile.","Os nicknames do Chess.com e do Lichess serão preenchidos automaticamente ao buscar partidas. O ID FIDE ficará salvo no seu perfil local.","Los nombres de Chess.com y Lichess se completarán automáticamente al buscar partidas. El ID FIDE se guardará en tu perfil local.","Les pseudos Chess.com et Lichess seront remplis automatiquement lors de la recherche de parties. L’identifiant FIDE sera enregistré dans votre profil local.","Chess.com- und Lichess-Benutzernamen werden bei der Partiensuche automatisch eingetragen. Die FIDE-ID wird lokal in deinem Profil gespeichert.","I nomi utente di Chess.com e Lichess verranno inseriti automaticamente quando cerchi partite. L'ID FIDE sarà salvato nel tuo profilo locale.","Chess.com- en Lichess-gebruikersnamen worden automatisch ingevuld wanneer je partijen zoekt. Je FIDE-ID wordt lokaal opgeslagen.","Никнеймы Chess.com и Lichess будут автоматически подставляться при поиске партий. ID FIDE сохранится в локальном профиле.","搜索棋局时会自动填入 Chess.com 和 Lichess 用户名。FIDE ID 将保存在本地个人资料中。","棋譜を検索するとChess.comとLichessのユーザー名が自動入力されます。FIDE IDはこのブラウザーのプロフィールに保存されます。","게임을 검색할 때 Chess.com 및 Lichess 닉네임이 자동 입력됩니다. FIDE ID는 이 브라우저의 프로필에 저장됩니다.","Oyun ararken Chess.com ve Lichess kullanıcı adları otomatik doldurulur. FIDE kimliği yerel profilinizde saklanır.","سيتم إدخال أسماء Chess.com وLichess تلقائيًا عند البحث عن المباريات. سيُحفظ معرّف FIDE في ملفك الشخصي المحلي.","गेम खोजते समय Chess.com और Lichess उपनाम अपने आप भर जाएंगे। FIDE ID आपकी स्थानीय प्रोफ़ाइल में सहेजी जाएगी।"],
  "Your profile is stored only in this browser. You can edit it later from Profile & language.": ["Your profile is stored only in this browser. You can edit it later from Profile & language.","Seu perfil fica salvo somente neste navegador. Você poderá editá-lo depois em Perfil e idioma.","Tu perfil solo se guarda en este navegador. Podrás editarlo más tarde en Perfil e idioma.","Votre profil est enregistré uniquement dans ce navigateur. Vous pourrez le modifier plus tard dans Profil et langue.","Dein Profil wird nur in diesem Browser gespeichert. Du kannst es später unter Profil & Sprache bearbeiten.","Il tuo profilo viene salvato solo in questo browser. Potrai modificarlo in seguito da Profilo e lingua.","Je profiel wordt alleen in deze browser opgeslagen. Je kunt het later wijzigen via Profiel en taal.","Ваш профиль хранится только в этом браузере. Позже его можно изменить в разделе «Профиль и язык».","你的个人资料仅保存在此浏览器中。之后可在“个人资料与语言”中修改。","プロフィールはこのブラウザーにのみ保存されます。後から「プロフィールと言語」で編集できます。","프로필은 이 브라우저에만 저장됩니다. 나중에 프로필 및 언어에서 수정할 수 있습니다.","Profiliniz yalnızca bu tarayıcıda saklanır. Daha sonra Profil ve dil bölümünden düzenleyebilirsiniz.","يُحفظ ملفك الشخصي في هذا المتصفح فقط. يمكنك تعديله لاحقًا من قسم الملف الشخصي واللغة.","आपकी प्रोफ़ाइल केवल इसी ब्राउज़र में सहेजी जाती है। आप बाद में प्रोफ़ाइल और भाषा से इसे संपादित कर सकते हैं।"]
});

const trackedAttributes = ['title', 'aria-label', 'aria-description', 'placeholder', 'alt', 'content'];


Object.assign(MESSAGES, {
  'Desempenho equivalente estimado': ['Estimated game performance','Desempenho equivalente estimado','Rendimiento equivalente estimado','Performance équivalente estimée','Geschätzte Spielleistung','Prestazione equivalente stimata','Geschatte gelijkwaardige prestatie','Оценка результата партии','估算对局表现','推定パフォーマンス','추정 경기 퍼포먼스','Tahmini oyun performansı','الأداء التقديري للمباراة','अनुमानित खेल प्रदर्शन'],
  'Faixa indicativa': ['Indicative range','Faixa indicativa','Rango orientativo','Fourchette indicative','Orientierungsbereich','Intervallo indicativo','Indicatieve bandbreedte','Ориентировочный диапазон','参考范围','参考範囲','참고 범위','Yaklaşık aralık','النطاق التقريبي','अनुमानित सीमा'],
  'lances analisados': ['moves analyzed','lances analisados','jugadas analizadas','coups analysés','analysierte Züge','mosse analizzate','zetten geanalyseerd','ходов проанализировано','已分析着法','解析した手','분석된 수','analiz edilen hamle','نقلة تم تحليلها','चालों का विश्लेषण किया गया'],
  'Erro médio absoluto no teste histórico': ['Historical test mean absolute error','Erro médio absoluto no teste histórico','Error absoluto medio en la prueba histórica','Erreur absolue moyenne sur le test historique','Mittlerer absoluter Fehler im historischen Test','Errore assoluto medio nel test storico','Gemiddelde absolute fout op de historische test','Средняя абсолютная ошибка на историческом тесте','历史测试平均绝对误差','過去のテストにおける平均絶対誤差','과거 테스트 평균 절대 오차','Geçmiş testte ortalama mutlak hata','متوسط الخطأ المطلق في الاختبار التاريخي','ऐतिहासिक परीक्षण में औसत निरपेक्ष त्रुटि'],
  'Sem situação relevante para avaliar': ['No relevant situation to evaluate','Sem situação relevante para avaliar','No hay una situación relevante para evaluar','Aucune situation pertinente à évaluer','Keine relevante Situation zu bewerten','Nessuna situazione rilevante da valutare','Geen relevante situatie om te beoordelen','Нет подходящей ситуации для оценки','没有相关局面可评估','評価できる関連局面がありません','평가할 관련 상황이 없습니다','Değerlendirilecek ilgili durum yok','لا توجد حالة ذات صلة للتقييم','मूल्यांकन के लिए कोई प्रासंगिक स्थिति नहीं'],
  'As notas usam as classificações dos lances relevantes; áreas sem amostra não recebem nota.': ['Grades use classifications of relevant moves; areas without a sample are not graded.','As notas usam as classificações dos lances relevantes; áreas sem amostra não recebem nota.','Las notas usan las clasificaciones de las jugadas relevantes; las áreas sin muestra no reciben nota.','Les notes utilisent les classifications des coups pertinents ; les domaines sans échantillon ne sont pas notés.','Die Noten basieren auf den Klassifizierungen relevanter Züge; Bereiche ohne Stichprobe werden nicht bewertet.','I voti usano le classificazioni delle mosse pertinenti; le aree senza campione non ricevono un voto.','Scores gebruiken de classificaties van relevante zetten; gebieden zonder steekproef krijgen geen score.','Оценки основаны на классификации значимых ходов; области без выборки не оцениваются.','评分根据相关着法的分类计算；没有样本的类别不评分。','評価は関連する手の分類を使用し、サンプルのない分野は評価しません。','평가는 관련 수의 분류를 사용하며 표본이 없는 영역은 점수를 매기지 않습니다.','Notlar ilgili hamlelerin sınıflandırmalarını kullanır; örnek bulunmayan alanlar puanlanmaz.','تستخدم الدرجات تصنيفات النقلات ذات الصلة؛ ولا تُقيَّم المجالات التي لا تحتوي على عينة.','अंक प्रासंगिक चालों के वर्गीकरण पर आधारित हैं; नमूना न होने वाले क्षेत्रों को अंक नहीं दिए जाते।'],
  'Análise da variante exploratória': ['Exploratory variation analysis','Análise da variante exploratória','Análisis de la variante exploratoria','Analyse de la variante exploratoire','Analyse der Erkundungsvariante','Analisi della variante esplorativa','Analyse van de verkennende variant','Анализ исследовательского варианта','探索变例分析','探索変化の分析','탐색 변형 분석','Keşif varyantı analizi','تحليل التفرع الاستكشافي','अन्वेषणात्मक वैरिएशन विश्लेषण'],
  'Melhor alternativa': ['Best alternative','Melhor alternativa','Mejor alternativa','Meilleure alternative','Beste Alternative','Migliore alternativa','Beste alternatief','Лучшая альтернатива','最佳选择','最善の代替手','최선의 대안','En iyi alternatif','أفضل بديل','सर्वश्रेष्ठ विकल्प'],
  'Sua jogada': ['Your move','Sua jogada','Tu jugada','Votre coup','Dein Zug','La tua mossa','Jouw zet','Ваш ход','你的着法','あなたの手','내 수','Senin hamlen','نقلتك','आपकी चाल'],
  'Variação da avaliação para quem jogou': ['Evaluation change for the player to move','Variação da avaliação para quem jogou','Cambio de evaluación para quien jugó','Variation de l’évaluation pour le joueur','Bewertungsänderung für den Spieler am Zug','Variazione della valutazione per chi ha mosso','Evaluatieverandering voor de speler die aan zet was','Изменение оценки для сделавшего ход','当前行棋方的评估变化','手番側から見た評価の変化','착수한 쪽 기준 평가 변화','Hamleyi yapan taraf için değerlendirme farkı','تغير التقييم للاعب الذي تحرك','चाल चलने वाले खिलाड़ी के लिए मूल्यांकन परिवर्तन']
});
Object.assign(MESSAGES, {
  "Resumo da partida": [
    "Game summary",
    "Resumo da partida",
    "Resumen de la partida",
    "Résumé de la partie",
    "Partieübersicht",
    "Riepilogo della partita",
    "Partijoverzicht",
    "Итоги партии",
    "对局摘要",
    "対局の概要",
    "경기 요약",
    "Oyun özeti",
    "ملخص المباراة",
    "खेल का सारांश"
  ],
  "Jogadores": [
    "Players",
    "Jogadores",
    "Jugadores",
    "Joueurs",
    "Spieler",
    "Giocatori",
    "Spelers",
    "Игроки",
    "棋手",
    "プレイヤー",
    "선수",
    "Oyuncular",
    "اللاعبون",
    "खिलाड़ी"
  ],
  "Precisão": [
    "Accuracy",
    "Precisão",
    "Precisión",
    "Précision",
    "Genauigkeit",
    "Precisione",
    "Nauwkeurigheid",
    "Точность",
    "准确率",
    "精度",
    "정확도",
    "Doğruluk",
    "الدقة",
    "सटीकता"
  ],
  "Rating da partida": [
    "Game rating",
    "Rating da partida",
    "Rating de la partida",
    "Performance de la partie",
    "Partieleistung",
    "Rating della partita",
    "Partijrating",
    "Рейтинг партии",
    "对局表现分",
    "対局レーティング",
    "경기 레이팅",
    "Oyun derecesi",
    "تصنيف المباراة",
    "खेल की रेटिंग"
  ],
  "Rating do PGN": [
    "PGN rating",
    "Rating do PGN",
    "Rating del PGN",
    "Classement du PGN",
    "PGN-Rating",
    "Rating del PGN",
    "PGN-rating",
    "Рейтинг из PGN",
    "PGN 等级分",
    "PGN レーティング",
    "PGN 레이팅",
    "PGN derecesi",
    "تصنيف PGN",
    "PGN रेटिंग"
  ],
  "Detalhes da estimativa": [
    "Estimate details",
    "Detalhes da estimativa",
    "Detalles de la estimación",
    "Détails de l’estimation",
    "Details zur Schätzung",
    "Dettagli della stima",
    "Details van de schatting",
    "Детали оценки",
    "估算详情",
    "推定の詳細",
    "추정 세부 정보",
    "Tahmin ayrıntıları",
    "تفاصيل التقدير",
    "अनुमान का विवरण"
  ],
  "Gráfico da avaliação ao longo da partida. Use as setas para navegar pelos lances.": [
    "Evaluation chart. Use the arrow keys to navigate the moves.",
    "Gráfico da avaliação ao longo da partida. Use as setas para navegar pelos lances.",
    "Gráfico de evaluación. Usa las flechas para recorrer las jugadas.",
    "Graphique d’évaluation. Utilisez les flèches pour parcourir les coups.",
    "Bewertungsdiagramm. Mit den Pfeiltasten durch die Züge navigieren.",
    "Grafico della valutazione. Usa le frecce per scorrere le mosse.",
    "Evaluatiegrafiek. Gebruik de pijltoetsen om door de zetten te gaan.",
    "График оценки. Используйте стрелки для перехода между ходами.",
    "评估曲线。用方向键浏览着法。",
    "評価グラフ。矢印キーで指し手を移動します。",
    "평가 그래프. 화살표 키로 수를 탐색합니다.",
    "Değerlendirme grafiği. Hamleler arasında ok tuşlarıyla gezinin.",
    "مخطط التقييم. استخدم مفاتيح الأسهم للتنقل بين النقلات.",
    "मूल्यांकन ग्राफ़। चालों के बीच जाने के लिए तीर कुंजियाँ दबाएँ।"
  ],
  "Poucas decisões úteis para estimar.": [
    "Too few informative moves to estimate.",
    "Poucas decisões úteis para estimar."
  ],
  "Origem da partida não identificada no PGN.": [
    "Game platform unavailable in the PGN.",
    "Origem da partida não identificada no PGN."
  ],
  "O PGN não informa um rating válido.": [
    "The PGN has no usable player rating.",
    "O PGN não informa um rating válido."
  ],
  "Estimativa indisponível no bullet.": [
    "Estimate unavailable for bullet.",
    "Estimativa indisponível no bullet."
  ],
  "Estimativa indisponível no clássico.": [
    "Estimate unavailable for classical.",
    "Estimativa indisponível no clássico."
  ],
  "Escala: ": [
    "Rating scale: ",
    "Escala: "
  ]
});

Object.assign(MESSAGES, {
  "Detalhes do lance": [
    "Move details",
    "Detalhes do lance"
  ],
  "Ver melhor lance": [
    "See best move",
    "Ver melhor lance",
    "Ver mejor jugada",
    "Voir le meilleur coup",
    "Besten Zug ansehen",
    "Vedi la mossa migliore",
    "Beste zet bekijken",
    "Показать лучший ход",
    "查看最佳着法",
    "最善手を見る",
    "최선의 수 보기",
    "En iyi hamleyi gör",
    "عرض أفضل نقلة",
    "सबसे अच्छी चाल देखें"
  ],
  "Próxima oportunidade": [
    "Next missed chance",
    "Próxima oportunidade",
    "Siguiente oportunidad",
    "Occasion suivante",
    "Nächste verpasste Chance",
    "Prossima opportunità",
    "Volgende gemiste kans",
    "Следующая возможность",
    "下一次错失机会",
    "次のチャンス",
    "다음 놓친 기회",
    "Sonraki fırsat",
    "الفرصة التالية",
    "अगला मौका"
  ],
  "Comparar linhas": [
    "Compare lines",
    "Comparar linhas",
    "Comparar líneas",
    "Comparer les variantes",
    "Varianten vergleichen",
    "Confronta le varianti",
    "Varianten vergelijken",
    "Сравнить варианты",
    "比较变化",
    "変化を比較",
    "변화 비교",
    "Varyantları karşılaştır",
    "مقارنة الخطوط",
    "चाल-क्रमों की तुलना"
  ],
  "Havia mate em ": [
    "There was mate in ",
    "Havia mate em "
  ],
  "Havia mate forçado em ": [
    "There was a forced mate in ",
    "Havia mate forçado em "
  ],
  "Depois do lance, o motor aponta mate em ": [
    "After the move, the engine finds mate in ",
    "Depois do lance, o motor aponta mate em "
  ],
  "abria um ataque descoberto sobre a dama em ": [
    "opened a discovered attack on the queen on ",
    "abria um ataque descoberto sobre a dama em "
  ]
});

Object.assign(MESSAGES, {
  "Começar revisão": [
    "Start review",
    "Começar revisão",
    "Empezar revisión",
    "Commencer la revue",
    "Analyse starten",
    "Avvia revisione",
    "Analyse starten",
    "Начать разбор",
    "开始复盘",
    "振り返りを始める",
    "리뷰 시작",
    "İncelemeyi başlat",
    "ابدأ المراجعة",
    "समीक्षा शुरू करें"
  ],
  "Ver resumo": [
    "See summary",
    "Ver resumo",
    "Ver resumen",
    "Voir le résumé",
    "Übersicht ansehen",
    "Vedi riepilogo",
    "Bekijk overzicht",
    "Показать сводку",
    "查看摘要",
    "概要を見る",
    "요약 보기",
    "Özeti gör",
    "عرض الملخص",
    "सारांश देखें"
  ],
  "Próximo destaque": [
    "Next highlight",
    "Próximo destaque",
    "Siguiente momento",
    "Moment suivant",
    "Nächster Schlüsselmoment",
    "Prossimo momento",
    "Volgende moment",
    "Следующий момент",
    "下一个关键着法",
    "次のポイント",
    "다음 주요 수",
    "Sonraki kritik hamle",
    "اللحظة التالية",
    "अगला अहम क्षण"
  ],
  "Voltar ao lance": [
    "Back to move",
    "Voltar ao lance"
  ],
  "A explicação aparece quando esta posição for revisada.": [
    "The explanation appears once this position is reviewed.",
    "A explicação aparece quando esta posição for revisada."
  ],
  "Selecione um lance no histórico ou no gráfico.": [
    "Select a move in the list or chart.",
    "Selecione um lance no histórico ou no gráfico."
  ],
  "Explicar": [
    "Explain",
    "Explicar"
  ]
});

MESSAGES['No tabuleiro: '] = ['On the board: ', 'No tabuleiro: '];

Object.assign(MESSAGES, {
  "Meus erros": [
    "My mistakes",
    "Meus erros"
  ],
  "Todos os lances": [
    "All moves",
    "Todos os lances"
  ],
  "Erros das brancas": [
    "White mistakes",
    "Erros das brancas"
  ],
  "Erros das pretas": [
    "Black mistakes",
    "Erros das pretas"
  ],
  "Link da partida": [
    "Game link",
    "Link da partida"
  ],
  "Abrir link": [
    "Open link",
    "Abrir link"
  ],
  "Explicar no tabuleiro": [
    "Explain on the board",
    "Explicar no tabuleiro"
  ],
  "Encerrar demonstração": [
    "End demonstration",
    "Encerrar demonstração"
  ],
  "Voltar à explicação": [
    "Back to the explanation",
    "Voltar à explicação"
  ],
  "Ver dica": [
    "Show hint",
    "Ver dica"
  ],
  "Ocultar dica": [
    "Hide hint",
    "Ocultar dica"
  ],
  "Tentar de novo": [
    "Try again",
    "Tentar de novo"
  ],
  "Revisão salva": [
    "Saved review",
    "Revisão salva"
  ],
  "Sincronizar entre dispositivos": [
    "Sync across devices",
    "Sincronizar entre dispositivos"
  ],
  "Sincronizar agora": [
    "Sync now",
    "Sincronizar agora"
  ],
  "Código de sincronização": [
    "Sync code",
    "Código de sincronização"
  ],
  "Criar código": [
    "Create code",
    "Criar código"
  ],
  "Copiar código": [
    "Copy code",
    "Copiar código"
  ],
  "Abrir revisão salva": [
    "Open saved review",
    "Abrir revisão salva"
  ]
});

Object.assign(MESSAGES, {
  'Melhor': MESSAGES.Melhor ?? ['Best', 'Melhor'],
  'Bom': MESSAGES.Bom ?? ['Good', 'Bom'],
  'Vez de jogar': MESSAGES['Vez de jogar'] ?? ['To move', 'Vez de jogar'],
  'Ir ao painel': ['Go to analysis panel', 'Ir ao painel'],
  'Ir ao tabuleiro': ['Go to board', 'Ir ao tabuleiro'],
  'Precisão estimada por um modelo provisório.': ['Accuracy is estimated with a provisional model.', 'Precisão estimada por um modelo provisório.'],
});

Object.assign(MESSAGES, {
  "VOLUNTARY CONTRIBUTION": [
    "VOLUNTARY CONTRIBUTION",
    "CONTRIBUIÇÃO VOLUNTÁRIA",
    "CONTRIBUCIÓN VOLUNTARIA",
    "CONTRIBUTION VOLONTAIRE",
    "FREIWILLIGER BEITRAG",
    "CONTRIBUTO VOLONTARIO",
    "VRIJWILLIGE BIJDRAGE",
    "ДОБРОВОЛЬНЫЙ ВКЛАД",
    "自愿贡献",
    "任意のご協力",
    "자발적 참여",
    "GÖNÜLLÜ KATKI",
    "مساهمة طوعية",
    "स्वैच्छिक योगदान"
  ],
  "Help improve chess statistics": [
    "Help improve chess statistics",
    "Ajude a melhorar as estatísticas do xadrez",
    "Ayuda a mejorar las estadísticas de ajedrez",
    "Aidez à améliorer les statistiques d’échecs",
    "Hilf mit, Schachstatistiken zu verbessern",
    "Aiuta a migliorare le statistiche degli scacchi",
    "Help de schaakstatistieken te verbeteren",
    "Помогите улучшить шахматную статистику",
    "帮助改进国际象棋统计数据",
    "チェスの統計改善にご協力ください",
    "체스 통계 개선에 참여해 주세요",
    "Satranç istatistiklerini geliştirmeye yardımcı olun",
    "ساهم في تحسين إحصاءات الشطرنج",
    "शतरंज के आँकड़ों को बेहतर बनाने में मदद करें"
  ],
  "May we share the first 24 individual moves (12 per side) and compact statistics from games you review to improve opening statistics and rating estimates? The complete PGN, player names and usernames are never sent.": [
    "May we share the first 24 individual moves (12 per side) and compact statistics from games you review to improve opening statistics and rating estimates? The complete PGN, player names and usernames are never sent.",
    "Você permite compartilhar os 24 primeiros meios-lances (12 por jogador) e estatísticas resumidas das partidas que revisar para melhorar os dados de abertura e as estimativas de rating? O PGN completo, nomes de jogadores e usernames não são enviados.",
    "¿Nos permites compartir las primeras 24 medias jugadas (12 por jugador) y estadísticas resumidas de las partidas que revises para mejorar los datos de aperturas y las estimaciones de rating? Nunca se envían el PGN completo, los nombres de jugadores ni los nombres de usuario.",
    "Acceptez-vous de partager les 24 premiers demi-coups (12 par joueur) et des statistiques résumées des parties que vous analysez afin d’améliorer les données d’ouverture et les estimations de classement ? Le PGN complet, les noms des joueurs et les noms d’utilisateur ne sont jamais envoyés.",
    "Dürfen wir die ersten 24 Halbzüge (12 pro Seite) und zusammengefasste Statistiken deiner analysierten Partien teilen, um Eröffnungsdaten und Rating-Schätzungen zu verbessern? Die vollständige PGN-Datei, Spielernamen und Benutzernamen werden niemals gesendet.",
    "Autorizzi la condivisione delle prime 24 semimosse (12 per lato) e di statistiche sintetiche delle partite che analizzi per migliorare i dati sulle aperture e le stime del rating? Il PGN completo, i nomi dei giocatori e i nomi utente non vengono mai inviati.",
    "Mogen we de eerste 24 halve zetten (12 per speler) en beknopte statistieken van je geanalyseerde partijen delen om openingsgegevens en ratinginschattingen te verbeteren? De volledige PGN, spelersnamen en gebruikersnamen worden nooit verzonden.",
    "Разрешаете ли вы делиться первыми 24 полуходами (по 12 за каждую сторону) и краткой статистикой разобранных вами партий, чтобы улучшать данные об дебютах и оценку рейтинга? Полный PGN, имена игроков и имена пользователей никогда не отправляются.",
    "您是否允许分享您复盘棋局的前 24 个半回合（双方各 12 步）及精简统计数据，以改进开局数据和等级分估算？完整 PGN、棋手姓名和用户名绝不会发送。",
    "分析した対局の最初の24手（各側12手）と要約統計を共有し、定跡データやレーティング推定の改善に役立ててもよいですか？棋譜全体、プレイヤー名、ユーザー名は送信されません。",
    "분석한 대국의 첫 24개 반수(각 진영 12수)와 요약 통계를 공유하여 오프닝 데이터와 레이팅 추정치를 개선하는 데 동의하시나요? 전체 PGN, 선수 이름, 사용자 이름은 전송되지 않습니다.",
    "İncelediğiniz oyunların ilk 24 yarım hamlesini (her taraf için 12) ve özet istatistiklerini, açılış verilerini ve rating tahminlerini geliştirmek için paylaşmamıza izin veriyor musunuz? Tam PGN, oyuncu adları ve kullanıcı adları asla gönderilmez.",
    "هل تسمح بمشاركة أول 24 نصف نقلة (12 لكل لاعب) وإحصاءات موجزة من المباريات التي تحللها لتحسين بيانات الافتتاحيات وتقديرات التصنيف؟ لا يتم إرسال ملف PGN الكامل أو أسماء اللاعبين أو أسماء المستخدمين مطلقًا.",
    "क्या आप ओपनिंग डेटा और रेटिंग अनुमानों को बेहतर बनाने के लिए आपके विश्लेषित खेलों की पहली 24 आधी चालें (हर पक्ष की 12) और संक्षिप्त आँकड़े साझा करने की अनुमति देते हैं? पूरा PGN, खिलाड़ियों के नाम और यूज़रनेम कभी नहीं भेजे जाते।"
  ],
  "What exactly is shared?": [
    "What exactly is shared?",
    "O que exatamente é compartilhado?",
    "¿Qué se comparte exactamente?",
    "Quelles données sont partagées exactement ?",
    "Was genau wird geteilt?",
    "Che cosa viene condiviso esattamente?",
    "Wat wordt er precies gedeeld?",
    "Что именно передаётся?",
    "具体会分享哪些内容？",
    "具体的に何が共有されますか？",
    "구체적으로 어떤 정보가 공유되나요?",
    "Tam olarak hangi veriler paylaşılır?",
    "ما البيانات التي تتم مشاركتها تحديدًا؟",
    "वास्तव में कौन-सा डेटा साझा किया जाता है?"
  ],
  "Only after a review is completed: the first 24 individual moves (up to 12 moves per side), the game result and time control, aggregated accuracy and error statistics for both sides, estimated ratings, platform category, and Stockfish version/settings. Ratings read from PGN are labelled as unverified.": [
    "Only after a review is completed: the first 24 individual moves (up to 12 moves per side), the game result and time control, aggregated accuracy and error statistics for both sides, estimated ratings, platform category, and Stockfish version/settings. Ratings read from PGN are labelled as unverified.",
    "Somente após a revisão ser concluída: os 24 primeiros meios-lances (até 12 jogadas de cada lado), o resultado e o ritmo da partida, estatísticas agregadas de precisão e erros dos dois lados, ratings estimados, categoria da plataforma e versão/configuração do Stockfish. Ratings extraídos do PGN são identificados como não verificados.",
    "Solo después de completar el análisis: las primeras 24 medias jugadas (hasta 12 jugadas por lado), el resultado y el ritmo de la partida, estadísticas agregadas de precisión y errores de ambos lados, ratings estimados, categoría de plataforma y versión/configuración de Stockfish. Los ratings obtenidos del PGN se marcan como no verificados.",
    "Uniquement après la fin de l’analyse : les 24 premiers demi-coups (jusqu’à 12 coups par camp), le résultat et la cadence de la partie, les statistiques agrégées de précision et d’erreurs des deux camps, les ratings estimés, la catégorie de plateforme et la version/configuration de Stockfish. Les ratings issus du PGN sont indiqués comme non vérifiés.",
    "Erst nach Abschluss der Analyse: die ersten 24 Halbzüge (bis zu 12 Züge pro Seite), Ergebnis und Bedenkzeit, zusammengefasste Genauigkeits- und Fehlerstatistiken beider Seiten, geschätzte Ratings, Plattformkategorie sowie Stockfish-Version/Einstellungen. Ratings aus PGN-Dateien werden als ungeprüft gekennzeichnet.",
    "Solo dopo aver completato l’analisi: le prime 24 semimosse (fino a 12 mosse per lato), il risultato e il ritmo della partita, statistiche aggregate di precisione ed errori di entrambi i lati, rating stimati, categoria della piattaforma e versione/impostazioni di Stockfish. I rating letti dal PGN sono contrassegnati come non verificati.",
    "Pas nadat een analyse is voltooid: de eerste 24 halve zetten (maximaal 12 zetten per speler), de uitslag en het speeltempo, geaggregeerde nauwkeurigheids- en foutstatistieken van beide spelers, geschatte ratings, platformcategorie en Stockfish-versie/instellingen. Ratings uit PGN-bestanden worden als niet-geverifieerd gemarkeerd.",
    "Только после завершения анализа: первые 24 полухода (до 12 ходов за каждую сторону), результат и контроль времени, сводная статистика точности и ошибок обеих сторон, предполагаемые рейтинги, категория платформы и версия/настройки Stockfish. Рейтинги из PGN помечаются как непроверенные.",
    "仅在复盘完成后分享：开局前 24 个半回合（每方最多 12 步）、对局结果和时限、双方汇总的准确率与失误统计、估算等级分、平台类别以及 Stockfish 版本/设置。PGN 中读取的等级分会标记为未经验证。",
    "分析完了後に限り、最初の24手（各側最大12手）、対局結果と持ち時間、双方の精度・ミスの集計、推定レーティング、プラットフォームの種類、Stockfishのバージョンと設定を共有します。棋譜のPGNから読み取ったレーティングは未検証として扱います。",
    "분석이 완료된 후에만 첫 24개 반수(각 진영 최대 12수), 대국 결과와 시간 형식, 양측의 정확도 및 실수 통계 요약, 추정 레이팅, 플랫폼 종류, Stockfish 버전과 설정을 공유합니다. PGN에서 읽은 레이팅은 검증되지 않은 값으로 표시됩니다.",
    "Yalnızca analiz tamamlandıktan sonra: ilk 24 yarım hamle (her taraf için en fazla 12 hamle), oyun sonucu ve zaman kontrolü, iki tarafın toplu doğruluk ve hata istatistikleri, tahmini ratingler, platform kategorisi ve Stockfish sürümü/ayarları paylaşılır. PGN’den alınan ratingler doğrulanmamış olarak işaretlenir.",
    "بعد اكتمال التحليل فقط: أول 24 نصف نقلة (حتى 12 نقلة لكل طرف)، ونتيجة المباراة وضبط الوقت، وإحصاءات مجمعة لدقة وأخطاء الطرفين، والتصنيفات التقديرية، وفئة المنصة، وإصدار Stockfish وإعداداته. وتُوسم التصنيفات المستخرجة من PGN بأنها غير موثقة.",
    "विश्लेषण पूरा होने के बाद ही साझा किया जाता है: पहली 24 आधी चालें (हर पक्ष की अधिकतम 12 चालें), खेल का परिणाम और समय नियंत्रण, दोनों पक्षों की सटीकता व गलतियों के समेकित आँकड़े, अनुमानित रेटिंग, प्लेटफ़ॉर्म श्रेणी और Stockfish संस्करण/सेटिंग्स। PGN से ली गई रेटिंग को अप्रमाणित चिह्नित किया जाता है।"
  ],
  "What is never uploaded?": [
    "What is never uploaded?",
    "क्या कभी अपलोड नहीं किया जाता?",
    "¿Qué nunca se sube?",
    "Qu’est-ce qui n’est jamais envoyé ?",
    "Was wird niemals hochgeladen?",
    "Che cosa non viene mai caricato?",
    "Wat wordt nooit geüpload?",
    "Что никогда не загружается?",
    "哪些内容绝不会上传？",
    "アップロードされない情報は？",
    "업로드되지 않는 정보는 무엇인가요?",
    "Neler asla yüklenmez?",
    "ما الذي لا يتم رفعه مطلقًا؟",
    "क्या कभी अपलोड नहीं किया जाता?"
  ],
  "The complete PGN, the remaining move list, player names, usernames, game links, and FEN positions are never uploaded. Analysis continues locally in your browser. This contribution is optional and you can change your choice at any time in Settings.": [
    "The complete PGN, the remaining move list, player names, usernames, game links, and FEN positions are never uploaded. Analysis continues locally in your browser. This contribution is optional and you can change your choice at any time in Settings.",
    "O PGN completo, o restante da lista de lances, nomes de jogadores, usernames, links das partidas e posições FEN nunca são enviados. A análise continua sendo executada localmente no seu navegador. A contribuição é opcional e você pode mudar sua escolha a qualquer momento em Ajustes.",
    "Nunca se suben el PGN completo, el resto de la lista de jugadas, los nombres de los jugadores, los nombres de usuario, los enlaces de las partidas ni las posiciones FEN. El análisis sigue ejecutándose localmente en tu navegador. Esta contribución es opcional y puedes cambiar tu elección en cualquier momento en Ajustes.",
    "Le PGN complet, le reste de la liste des coups, les noms des joueurs, les noms d’utilisateur, les liens des parties et les positions FEN ne sont jamais envoyés. L’analyse continue de s’exécuter localement dans votre navigateur. Cette contribution est facultative et vous pouvez modifier votre choix à tout moment dans les paramètres.",
    "Die vollständige PGN-Datei, die übrige Zugliste, Spielernamen, Benutzernamen, Partielinks und FEN-Stellungen werden niemals hochgeladen. Die Analyse läuft weiterhin lokal in deinem Browser. Dieser Beitrag ist freiwillig und kann jederzeit in den Einstellungen geändert werden.",
    "Il PGN completo, il resto dell’elenco delle mosse, i nomi dei giocatori, i nomi utente, i link alle partite e le posizioni FEN non vengono mai caricati. L’analisi continua a essere eseguita localmente nel browser. Il contributo è facoltativo e puoi cambiare scelta in qualsiasi momento nelle Impostazioni.",
    "De volledige PGN, de overige zettenlijst, spelersnamen, gebruikersnamen, partijkoppelingen en FEN-posities worden nooit geüpload. De analyse blijft lokaal in je browser draaien. Bijdragen is optioneel en je kunt je keuze op elk moment wijzigen via Instellingen.",
    "Полный PGN, оставшаяся запись ходов, имена игроков, имена пользователей, ссылки на партии и позиции FEN никогда не загружаются. Анализ продолжает выполняться локально в браузере. Участие необязательно, и изменить выбор можно в настройках в любое время.",
    "完整 PGN、其余棋步列表、棋手姓名、用户名、对局链接和 FEN 局面都不会上传。分析仍在浏览器本地运行。是否贡献数据完全自愿，您可以随时在设置中更改选择。",
    "棋譜全体、残りの指し手一覧、プレイヤー名、ユーザー名、対局リンク、FEN局面はアップロードされません。分析は引き続きブラウザー内で実行されます。共有は任意で、設定からいつでも選択を変更できます。",
    "전체 PGN, 나머지 기보, 선수 이름, 사용자 이름, 대국 링크, FEN 포지션은 업로드되지 않습니다. 분석은 브라우저에서 계속 로컬로 실행됩니다. 참여는 선택 사항이며 설정에서 언제든지 선택을 변경할 수 있습니다.",
    "Tam PGN, kalan hamle listesi, oyuncu adları, kullanıcı adları, oyun bağlantıları ve FEN konumları asla yüklenmez. Analiz tarayıcınızda yerel olarak çalışmaya devam eder. Katılım isteğe bağlıdır ve seçiminizi istediğiniz zaman Ayarlar'dan değiştirebilirsiniz.",
    "لا يتم رفع ملف PGN الكامل أو بقية قائمة النقلات أو أسماء اللاعبين أو أسماء المستخدمين أو روابط المباريات أو أوضاع FEN مطلقًا. يستمر التحليل محليًا في متصفحك. هذه المساهمة اختيارية ويمكنك تغيير اختيارك في الإعدادات في أي وقت.",
    "पूरा PGN, बाकी चालों की सूची, खिलाड़ियों के नाम, यूज़रनेम, खेल के लिंक और FEN स्थितियाँ कभी अपलोड नहीं की जातीं। विश्लेषण आपके ब्राउज़र में स्थानीय रूप से चलता रहता है। योगदान वैकल्पिक है और आप सेटिंग्स में कभी भी अपनी पसंद बदल सकते हैं।"
  ],
  "Allow contribution": [
    "Allow contribution",
    "Permitir contribuição",
    "Permitir la contribución",
    "Autoriser la contribution",
    "Beitrag erlauben",
    "Consenti il contributo",
    "Bijdragen toestaan",
    "Разрешить участие",
    "允许贡献数据",
    "共有を許可する",
    "데이터 제공 허용",
    "Katkıya izin ver",
    "السماح بالمساهمة",
    "योगदान की अनुमति दें"
  ],
  "Do not allow": [
    "Do not allow",
    "Não permitir",
    "No permitir",
    "Ne pas autoriser",
    "Nicht erlauben",
    "Non consentire",
    "Niet toestaan",
    "Не разрешать",
    "不允许",
    "許可しない",
    "허용하지 않음",
    "İzin verme",
    "عدم السماح",
    "अनुमति न दें"
  ],
  "Please choose whether to share review statistics before continuing.": [
    "Please choose whether to share review statistics before continuing.",
    "Escolha se deseja compartilhar as estatísticas da revisão antes de continuar.",
    "Elige si deseas compartir las estadísticas del análisis antes de continuar.",
    "Veuillez choisir si vous souhaitez partager les statistiques d’analyse avant de continuer.",
    "Bitte entscheide, ob du Analyse-Statistiken teilen möchtest, bevor du fortfährst.",
    "Scegli se condividere le statistiche dell’analisi prima di continuare.",
    "Kies of je analysestatistieken wilt delen voordat je verdergaat.",
    "Выберите, хотите ли вы делиться статистикой анализа, прежде чем продолжить.",
    "继续之前，请选择是否分享复盘统计数据。",
    "続行する前に、分析統計を共有するか選択してください。",
    "계속하기 전에 분석 통계를 공유할지 선택해 주세요.",
    "Devam etmeden önce analiz istatistiklerini paylaşmak isteyip istemediğinizi seçin.",
    "يرجى اختيار ما إذا كنت تريد مشاركة إحصاءات التحليل قبل المتابعة.",
    "आगे बढ़ने से पहले चुनें कि आप विश्लेषण के आँकड़े साझा करना चाहते हैं या नहीं।"
  ],
  "Your choice is saved. Contribution is enabled.": [
    "Your choice is saved. Contribution is enabled.",
    "Sua escolha foi salva. A contribuição está ativada.",
    "Tu elección se ha guardado. La contribución está activada.",
    "Votre choix est enregistré. La contribution est activée.",
    "Deine Wahl wurde gespeichert. Die Teilnahme ist aktiviert.",
    "La scelta è stata salvata. Il contributo è attivo.",
    "Je keuze is opgeslagen. Bijdragen is ingeschakeld.",
    "Ваш выбор сохранён. Передача данных включена.",
    "已保存您的选择。数据贡献已启用。",
    "選択を保存しました。データ共有は有効です。",
    "선택이 저장되었습니다. 데이터 제공이 활성화되었습니다.",
    "Seçiminiz kaydedildi. Katkı etkinleştirildi.",
    "تم حفظ اختيارك. المساهمة مفعّلة.",
    "आपकी पसंद सहेज ली गई है। योगदान चालू है。"
  ],
  "Your choice is saved. Contribution is disabled.": [
    "Your choice is saved. Contribution is disabled.",
    "Sua escolha foi salva. A contribuição está desativada.",
    "Tu elección se ha guardado. La contribución está desactivada.",
    "Votre choix est enregistré. La contribution est désactivée.",
    "Deine Wahl wurde gespeichert. Die Teilnahme ist deaktiviert.",
    "La scelta è stata salvata. Il contributo è disattivato.",
    "Je keuze is opgeslagen. Bijdragen is uitgeschakeld.",
    "Ваш выбор сохранён. Передача данных отключена.",
    "已保存您的选择。数据贡献已关闭。",
    "選択を保存しました。データ共有は無効です。",
    "선택이 저장되었습니다. 데이터 제공이 비활성화되었습니다.",
    "Seçiminiz kaydedildi. Katkı devre dışı bırakıldı.",
    "تم حفظ اختيارك. المساهمة معطّلة.",
    "आपकी पसंद सहेज ली गई है। योगदान बंद है。"
  ]
});

Object.assign(MESSAGES, {
  "Do you agree to share the complete move sequence and compact Stockfish analysis for every move in imported games you fully review? This includes evaluations before and after each move, accuracy, move classification and the engine's best move, plus the result, time control and platform category. Ratings read from PGN are marked as unverified. A starting FEN is included only when a game begins from a non-standard position. The complete PGN, comments, player names, usernames and game links are never uploaded.": [
    "Do you agree to share the complete move sequence and compact Stockfish analysis for every move in imported games you fully review? This includes evaluations before and after each move, accuracy, move classification and the engine's best move, plus the result, time control and platform category. Ratings read from PGN are marked as unverified. A starting FEN is included only when a game begins from a non-standard position. The complete PGN, comments, player names, usernames and game links are never uploaded.",
    "Você concorda em compartilhar a sequência completa de lances e uma análise compacta do Stockfish para cada lance das partidas importadas que revisar por completo? Isso inclui avaliações antes e depois de cada lance, precisão, classificação do lance e a melhor jogada sugerida pelo motor, além do resultado, ritmo e categoria da plataforma. Ratings lidos do PGN são marcados como não verificados. A FEN inicial só é incluída quando a partida começa de uma posição personalizada. O PGN completo, comentários, nomes, usernames e links das partidas nunca são enviados.",
    "¿Aceptas compartir la secuencia completa de movimientos y un análisis compacto de Stockfish para cada movimiento de las partidas importadas que revises por completo? Incluye evaluaciones antes y después de cada movimiento, precisión, clasificación y la mejor jugada del motor, además del resultado, ritmo y plataforma. Los ratings leídos del PGN se marcan como no verificados. La FEN inicial solo se incluye si la partida comienza desde una posición personalizada. Nunca se envían el PGN completo, comentarios, nombres, usuarios ni enlaces.",
    "Acceptez-vous de partager la séquence complète des coups et une analyse Stockfish compacte pour chaque coup des parties importées que vous analysez entièrement ? Cela inclut les évaluations avant et après chaque coup, la précision, sa classification et le meilleur coup du moteur, ainsi que le résultat, la cadence et la catégorie de la plateforme. Les ratings issus du PGN sont indiqués comme non vérifiés. La FEN initiale n’est incluse que si la partie commence depuis une position personnalisée. Le PGN complet, les commentaires, les noms, les noms d’utilisateur et les liens ne sont jamais envoyés.",
    "Stimmst du zu, die vollständige Zugfolge und eine kompakte Stockfish-Analyse für jeden Zug importierter Partien zu teilen, die du vollständig analysierst? Dazu gehören Bewertungen vor und nach jedem Zug, Genauigkeit, Zugklassifizierung und der beste Zug des Motors sowie Ergebnis, Bedenkzeit und Plattformkategorie. Ratings aus PGN-Dateien werden als ungeprüft gekennzeichnet. Eine Start-FEN wird nur bei einer benutzerdefinierten Ausgangsstellung gespeichert. Die vollständige PGN-Datei, Kommentare, Namen, Benutzernamen und Partielinks werden niemals hochgeladen.",
    "Acconsenti a condividere la sequenza completa delle mosse e un’analisi compatta di Stockfish per ogni mossa delle partite importate che analizzi completamente? Include valutazioni prima e dopo ogni mossa, precisione, classificazione e migliore mossa del motore, oltre a risultato, cadenza e categoria della piattaforma. I rating letti dal PGN sono contrassegnati come non verificati. La FEN iniziale viene inclusa solo se la partita parte da una posizione personalizzata. Il PGN completo, i commenti, i nomi, i nomi utente e i link non vengono mai inviati.",
    "Ga je akkoord met het delen van de volledige zettenreeks en een compacte Stockfish-analyse per zet van geïmporteerde partijen die je volledig analyseert? Dit omvat evaluaties vóór en na elke zet, nauwkeurigheid, zetclassificatie en de beste zet van de engine, plus uitslag, speeltempo en platformcategorie. Ratings uit PGN-bestanden worden als niet-geverifieerd gemarkeerd. Een start-FEN wordt alleen opgenomen bij een aangepaste beginstelling. De volledige PGN, opmerkingen, namen, gebruikersnamen en partijkoppelingen worden nooit verzonden.",
    "Согласны ли вы делиться полной последовательностью ходов и кратким анализом Stockfish для каждого хода импортированных партий, которые вы разобрали полностью? Сюда входят оценки до и после каждого хода, точность, классификация хода и лучший ход движка, а также результат, контроль времени и категория платформы. Рейтинги из PGN помечаются как непроверенные. Начальная FEN включается только для нестандартной начальной позиции. Полный PGN, комментарии, имена, имена пользователей и ссылки на партии не отправляются.",
    "您是否同意分享您完整复盘的已导入棋局的全部着法序列，以及 Stockfish 对每一步的精简分析？数据包括每步前后的评估、准确率、着法分类和引擎推荐的最佳着法，以及对局结果、时限和平台类别。PGN 中读取的等级分会标记为未经验证。只有在自定义初始局面时才会包含起始 FEN。完整 PGN、评论、姓名、用户名和对局链接绝不会上传。",
    "最後まで分析したインポート対局について、全指し手の棋譜と各手の簡潔なStockfish分析を共有してもよいですか？各手の前後の評価、精度、分類、エンジンの最善手に加え、結果、持ち時間、プラットフォーム種別が含まれます。PGNから読み取ったレーティングは未検証として表示されます。カスタム局面から始まる場合のみ開始時のFENを含めます。PGN全体、コメント、氏名、ユーザー名、対局リンクは送信されません。",
    "완전히 분석한 가져온 대국의 전체 수순과 각 수에 대한 간략한 Stockfish 분석을 공유하는 데 동의하시나요? 각 수 전후의 평가, 정확도, 수 분류, 엔진의 최선수와 대국 결과, 시간 형식, 플랫폼 종류가 포함됩니다. PGN에서 읽은 레이팅은 검증되지 않은 값으로 표시됩니다. 사용자 지정 시작 포지션인 경우에만 시작 FEN을 포함합니다. 전체 PGN, 댓글, 이름, 사용자 이름, 대국 링크는 업로드되지 않습니다.",
    "Tamamen analiz ettiğiniz içe aktarılmış oyunların tüm hamle dizisini ve her hamle için kompakt Stockfish analizini paylaşmayı kabul ediyor musunuz? Buna her hamleden önceki ve sonraki değerlendirme, doğruluk, hamle sınıflandırması, motorun en iyi hamlesi, oyun sonucu, zaman kontrolü ve platform kategorisi dahildir. PGN'den alınan ratingler doğrulanmamış olarak işaretlenir. Başlangıç FEN'i yalnızca oyun özel bir konumdan başlıyorsa eklenir. Tam PGN, yorumlar, adlar, kullanıcı adları ve oyun bağlantıları yüklenmez.",
    "هل توافق على مشاركة تسلسل النقلات الكامل وتحليل Stockfish مختصر لكل نقلة في المباريات المستوردة التي تحللها بالكامل؟ يشمل ذلك التقييم قبل كل نقلة وبعدها، والدقة، وتصنيف النقلة، وأفضل نقلة يقترحها المحرك، إضافة إلى النتيجة وضبط الوقت وفئة المنصة. وتُوسم التصنيفات المستخرجة من PGN بأنها غير موثقة. لا تتم إضافة FEN للبداية إلا إذا بدأت المباراة من وضع مخصص. لا يتم رفع ملف PGN الكامل أو التعليقات أو الأسماء أو أسماء المستخدمين أو روابط المباريات.",
    "क्या आप पूरी तरह विश्लेषित आयातित खेलों की पूरी चाल-श्रृंखला और हर चाल के लिए संक्षिप्त Stockfish विश्लेषण साझा करने की अनुमति देते हैं? इसमें हर चाल से पहले और बाद का मूल्यांकन, सटीकता, चाल का वर्गीकरण, इंजन की सर्वोत्तम चाल, खेल का परिणाम, समय नियंत्रण और प्लेटफ़ॉर्म श्रेणी शामिल हैं। PGN से ली गई रेटिंग को अप्रमाणित चिह्नित किया जाता है। शुरुआती FEN केवल तब शामिल होती है जब खेल किसी कस्टम स्थिति से शुरू होता है। पूरा PGN, टिप्पणियाँ, नाम, यूज़रनेम और खेल के लिंक अपलोड नहीं किए जाते।"
  ],
  "Only imported games that have been fully reviewed are eligible. We store the complete mainline move sequence in UCI format and a compact 10-byte record for each move: evaluations before and after the move, move accuracy, move classification, whether the move was forced, mate indicators and the engine's best-move suggestion. We also store the result, time control, platform category, aggregated player statistics, estimated ratings and Stockfish version/settings. Ratings copied from PGN headers are labelled as unverified. Data is automatically removed after 180 days.": [
    "Only imported games that have been fully reviewed are eligible. We store the complete mainline move sequence in UCI format and a compact 10-byte record for each move: evaluations before and after the move, move accuracy, move classification, whether the move was forced, mate indicators and the engine's best-move suggestion. We also store the result, time control, platform category, aggregated player statistics, estimated ratings and Stockfish version/settings. Ratings copied from PGN headers are labelled as unverified. Data is automatically removed after 180 days.",
    "Somente partidas importadas e revisadas por completo são elegíveis. Guardamos a sequência principal completa em UCI e um registro compacto de 10 bytes por lance: avaliações antes e depois, precisão, classificação, se o lance era forçado, indicadores de mate e sugestão do melhor lance do motor. Também guardamos resultado, ritmo, categoria da plataforma, estatísticas agregadas, ratings estimados e versão/configuração do Stockfish. Ratings copiados do PGN são identificados como não verificados. Os dados são removidos automaticamente após 180 dias.",
    "Solo son elegibles las partidas importadas y analizadas por completo. Guardamos la secuencia principal completa en UCI y un registro compacto de 10 bytes por movimiento: evaluaciones antes y después, precisión, clasificación, si era forzado, indicadores de mate y sugerencia de la mejor jugada del motor. También guardamos resultado, ritmo, plataforma, estadísticas agregadas, ratings estimados y versión/configuración de Stockfish. Los ratings del PGN se marcan como no verificados. Los datos se eliminan automáticamente después de 180 días.",
    "Seules les parties importées et entièrement analysées sont admissibles. Nous conservons la séquence principale complète au format UCI et un enregistrement compact de 10 octets par coup : évaluations avant/après, précision, classification, caractère forcé, indicateurs de mat et meilleur coup suggéré. Nous conservons aussi le résultat, la cadence, la catégorie de plateforme, les statistiques agrégées, les ratings estimés et la version/configuration de Stockfish. Les ratings du PGN sont marqués comme non vérifiés. Les données sont supprimées automatiquement après 180 jours.",
    "Nur importierte und vollständig analysierte Partien sind zugelassen. Gespeichert werden die vollständige Hauptvariante im UCI-Format und ein kompakter 10-Byte-Datensatz pro Zug: Bewertungen davor und danach, Genauigkeit, Klassifizierung, erzwungener Zug, Mattindikatoren und der beste Zug des Motors. Zusätzlich werden Ergebnis, Bedenkzeit, Plattformkategorie, zusammengefasste Statistiken, geschätzte Ratings und Stockfish-Version/Einstellungen gespeichert. PGN-Ratings gelten als ungeprüft. Die Daten werden nach 180 Tagen automatisch gelöscht.",
    "Sono idonee solo le partite importate e analizzate completamente. Conserviamo la sequenza principale completa in formato UCI e un record compatto di 10 byte per mossa: valutazioni prima e dopo, precisione, classificazione, mossa forzata, indicatori di matto e migliore mossa suggerita dal motore. Conserviamo anche risultato, cadenza, categoria della piattaforma, statistiche aggregate, rating stimati e versione/impostazioni di Stockfish. I rating del PGN sono contrassegnati come non verificati. I dati vengono eliminati automaticamente dopo 180 giorni.",
    "Alleen geïmporteerde partijen die volledig zijn geanalyseerd komen in aanmerking. We bewaren de volledige hoofdvariant in UCI-formaat en een compact record van 10 bytes per zet: evaluaties vóór en na de zet, nauwkeurigheid, classificatie, geforceerde zet, mataanduidingen en de beste zet van de engine. Ook bewaren we uitslag, speeltempo, platformcategorie, geaggregeerde statistieken, geschatte ratings en Stockfish-versie/instellingen. PGN-ratings zijn niet geverifieerd. De gegevens worden na 180 dagen automatisch verwijderd.",
    "Учитываются только импортированные и полностью разобранные партии. Мы сохраняем полную основную последовательность ходов в формате UCI и компактную запись размером 10 байт на ход: оценки до и после хода, точность, классификацию, признак вынужденного хода, признаки мата и лучший ход движка. Также сохраняются результат, контроль времени, категория платформы, сводная статистика, оценка рейтинга и версия/настройки Stockfish. Рейтинги из PGN помечаются как непроверенные. Данные автоматически удаляются через 180 дней.",
    "仅收集已导入且完整复盘的对局。我们保存完整主线 UCI 着法序列，以及每步 10 字节的精简记录：着法前后评估、准确率、分类、是否为强制着法、将杀标记和引擎推荐的最佳着法。还会保存结果、时限、平台类别、汇总统计、估算等级分和 Stockfish 版本/设置。PGN 中的等级分会标记为未经验证。数据会在 180 天后自动删除。",
    "インポートされ、最後まで分析された対局のみ対象です。完全な主線のUCI指し手列と、各手につき10バイトの簡潔な記録（手前/後の評価、精度、分類、強制手かどうか、詰み情報、エンジンの最善手）を保存します。結果、持ち時間、プラットフォーム種別、集計統計、推定レーティング、Stockfishのバージョンと設定も保存します。PGNのレーティングは未検証として扱います。データは180日後に自動削除されます。",
    "가져온 뒤 전체 분석이 완료된 대국만 수집합니다. 전체 메인라인 UCI 수순과 각 수당 10바이트의 간략한 기록(수 전후 평가, 정확도, 분류, 강제수 여부, 메이트 표시, 엔진 최선수)을 저장합니다. 결과, 시간 형식, 플랫폼 종류, 통계 요약, 추정 레이팅, Stockfish 버전과 설정도 저장합니다. PGN의 레이팅은 검증되지 않은 값으로 표시됩니다. 데이터는 180일 후 자동 삭제됩니다.",
    "Yalnızca içe aktarılan ve tamamen analiz edilen oyunlar dahil edilir. Tam ana hamle dizisini UCI biçiminde ve her hamle için 10 baytlık kompakt kayıt (hamle öncesi/sonrası değerlendirme, doğruluk, sınıflandırma, zorunlu hamle bilgisi, mat göstergeleri ve motorun en iyi hamlesi) saklarız. Ayrıca sonuç, zaman kontrolü, platform kategorisi, toplu istatistikler, tahmini rating ve Stockfish sürümü/ayarları tutulur. PGN ratingleri doğrulanmamış olarak işaretlenir. Veriler 180 gün sonra otomatik silinir.",
    "تُدرج فقط المباريات المستوردة التي اكتمل تحليلها. نحفظ تسلسل النقلات الرئيسي الكامل بصيغة UCI وسجلًا مختصرًا بحجم 10 بايت لكل نقلة: التقييم قبل النقلة وبعدها، والدقة، والتصنيف، وما إذا كانت النقلة إجبارية، ومؤشرات الكش مات، وأفضل نقلة يقترحها المحرك. كما نحفظ النتيجة وضبط الوقت وفئة المنصة والإحصاءات المجمعة والتصنيفات التقديرية وإصدار Stockfish وإعداداته. وتُوسم تصنيفات PGN بأنها غير موثقة. تُحذف البيانات تلقائيًا بعد 180 يومًا.",
    "केवल आयात किए गए और पूरी तरह विश्लेषित खेल शामिल होते हैं। हम पूरी मुख्य चाल-श्रृंखला UCI प्रारूप में और हर चाल के लिए 10-बाइट का संक्षिप्त रिकॉर्ड सहेजते हैं: चाल से पहले/बाद का मूल्यांकन, सटीकता, वर्गीकरण, जबरन चाल का संकेत, मात संकेत और इंजन की सर्वोत्तम चाल। परिणाम, समय नियंत्रण, प्लेटफ़ॉर्म श्रेणी, समेकित आँकड़े, अनुमानित रेटिंग और Stockfish संस्करण/सेटिंग्स भी सहेजे जाते हैं। PGN रेटिंग को अप्रमाणित चिह्नित किया जाता है। डेटा 180 दिनों बाद अपने-आप हटा दिया जाता है।"
  ],
  "The full PGN file, comments, player names, usernames, account identifiers, game links and intermediate FEN positions are never uploaded. Only the starting FEN is stored when needed to reconstruct a non-standard starting position.": [
    "The full PGN file, comments, player names, usernames, account identifiers, game links and intermediate FEN positions are never uploaded. Only the starting FEN is stored when needed to reconstruct a non-standard starting position.",
    "O arquivo PGN completo, comentários, nomes de jogadores, usernames, identificadores de contas, links das partidas e FENs intermediárias nunca são enviados. A FEN inicial só é armazenada quando necessária para reconstruir uma posição inicial personalizada.",
    "Nunca se envían el PGN completo, comentarios, nombres de jugadores, nombres de usuario, identificadores de cuenta, enlaces ni FEN intermedias. La FEN inicial solo se guarda si es necesaria para reconstruir una posición inicial personalizada.",
    "Le PGN complet, les commentaires, les noms des joueurs, les noms d’utilisateur, les identifiants de compte, les liens et les FEN intermédiaires ne sont jamais envoyés. La FEN initiale n’est conservée que si elle est nécessaire pour reconstruire une position de départ personnalisée.",
    "Die vollständige PGN-Datei, Kommentare, Spielernamen, Benutzernamen, Kontokennungen, Partielinks und Zwischen-FENs werden niemals hochgeladen. Eine Start-FEN wird nur gespeichert, wenn sie zum Wiederherstellen einer benutzerdefinierten Ausgangsstellung erforderlich ist.",
    "Il PGN completo, i commenti, i nomi dei giocatori, i nomi utente, gli identificatori degli account, i link e le FEN intermedie non vengono mai inviati. La FEN iniziale viene salvata solo se serve a ricostruire una posizione di partenza personalizzata.",
    "Het volledige PGN-bestand, opmerkingen, spelersnamen, gebruikersnamen, account-ID's, partijkoppelingen en tussenliggende FEN-posities worden nooit verzonden. Een start-FEN wordt alleen opgeslagen als die nodig is om een aangepaste beginstelling te reconstrueren.",
    "Полный PGN, комментарии, имена игроков, имена пользователей, идентификаторы аккаунтов, ссылки и промежуточные FEN никогда не отправляются. Начальная FEN сохраняется только для восстановления нестандартной начальной позиции.",
    "完整 PGN、评论、棋手姓名、用户名、账户标识、对局链接和中间 FEN 局面都不会上传。只有在重建自定义初始局面所必需时，才会保存起始 FEN。",
    "PGN全体、コメント、プレイヤー名、ユーザー名、アカウント識別子、対局リンク、中間のFEN局面は送信されません。カスタム初期局面の再構築に必要な場合のみ、開始時のFENを保存します。",
    "전체 PGN, 댓글, 선수 이름, 사용자 이름, 계정 식별자, 대국 링크 및 중간 FEN 포지션은 업로드되지 않습니다. 사용자 지정 시작 포지션을 복원하는 데 필요한 경우에만 시작 FEN을 저장합니다.",
    "Tam PGN, yorumlar, oyuncu adları, kullanıcı adları, hesap tanımlayıcıları, oyun bağlantıları ve ara FEN konumları asla gönderilmez. Başlangıç FEN'i yalnızca özel bir başlangıç konumunu yeniden oluşturmak gerektiğinde saklanır.",
    "لا يتم إرسال ملف PGN الكامل أو التعليقات أو أسماء اللاعبين أو أسماء المستخدمين أو معرّفات الحسابات أو روابط المباريات أو أوضاع FEN الوسيطة مطلقًا. تُحفظ FEN الابتدائية فقط عند الحاجة إلى إعادة إنشاء وضع بداية مخصص.",
    "पूरा PGN, टिप्पणियाँ, खिलाड़ियों के नाम, यूज़रनेम, खाता पहचानकर्ता, खेल के लिंक और बीच की FEN स्थितियाँ कभी अपलोड नहीं की जातीं। शुरुआती FEN केवल कस्टम प्रारंभिक स्थिति को फिर से बनाने के लिए आवश्यक होने पर सहेजी जाती है।"
  ],
  "Analysis still runs locally in your browser. This contribution is optional and you can change your choice at any time in Settings.": [
    "Analysis still runs locally in your browser. This contribution is optional and you can change your choice at any time in Settings.",
    "A análise ainda é executada localmente no seu navegador. A contribuição é opcional e você pode alterar sua escolha a qualquer momento em Ajustes.",
    "El análisis sigue ejecutándose localmente en tu navegador. Esta contribución es opcional y puedes cambiar tu elección en cualquier momento en Ajustes.",
    "L’analyse continue de s’exécuter localement dans votre navigateur. Cette contribution est facultative et vous pouvez modifier votre choix à tout moment dans les paramètres.",
    "Die Analyse läuft weiterhin lokal in deinem Browser. Die Teilnahme ist freiwillig und kann jederzeit in den Einstellungen geändert werden.",
    "L’analisi continua a essere eseguita localmente nel browser. Il contributo è facoltativo e puoi cambiare scelta in qualsiasi momento nelle Impostazioni.",
    "De analyse blijft lokaal in je browser draaien. Bijdragen is optioneel en je kunt je keuze op elk moment wijzigen via Instellingen.",
    "Анализ по-прежнему выполняется локально в браузере. Участие добровольное, изменить выбор можно в настройках в любое время.",
    "分析仍在浏览器本地运行。是否贡献数据完全自愿，您可以随时在设置中更改选择。",
    "分析は引き続きブラウザー内で実行されます。共有は任意で、設定からいつでも選択を変更できます。",
    "분석은 브라우저에서 계속 로컬로 실행됩니다. 참여는 선택 사항이며 설정에서 언제든지 선택을 변경할 수 있습니다.",
    "Analiz tarayıcınızda yerel olarak çalışmaya devam eder. Katılım isteğe bağlıdır ve seçiminizi istediğiniz zaman Ayarlar'dan değiştirebilirsiniz.",
    "يستمر التحليل محليًا في متصفحك. المساهمة اختيارية ويمكنك تغيير اختيارك في الإعدادات في أي وقت.",
    "विश्लेषण आपके ब्राउज़र में स्थानीय रूप से चलता रहता है। योगदान वैकल्पिक है और आप सेटिंग्स में कभी भी अपनी पसंद बदल सकते हैं।"
  ]
});

Object.assign(MESSAGES, {
  "Compartilhar partidas completas para melhorar a análise": [
    "Share full games to improve analysis",
    "Compartilhar partidas completas para melhorar a análise",
    "Compartir partidas completas para mejorar el análisis",
    "Partager des parties complètes pour améliorer l’analyse",
    "Vollständige Partien teilen, um die Analyse zu verbessern",
    "Condividi partite complete per migliorare l’analisi",
    "Deel volledige partijen om de analyse te verbeteren",
    "Делиться полными партиями для улучшения анализа",
    "分享完整对局以改进分析",
    "分析改善のために棋譜全体を共有する",
    "분석 개선을 위해 전체 대국 공유",
    "Analizi geliştirmek için tam oyunları paylaş",
    "مشاركة المباريات الكاملة لتحسين التحليل",
    "विश्लेषण बेहतर बनाने के लिए पूरे खेल साझा करें"
  ],
  "Opcional. Após a revisão completa, compartilha a sequência de lances em UCI e estatísticas compactas de cada lance. Não envia o PGN bruto, comentários, nomes, usernames ou links. Você pode desativar quando quiser.": [
    "Optional. After a full review, shares the UCI move sequence and compact statistics for every move. Raw PGN, comments, names, usernames and links are not sent. You can turn this off at any time.",
    "Opcional. Após a revisão completa, compartilha a sequência de lances em UCI e estatísticas compactas de cada lance. Não envia o PGN bruto, comentários, nomes, usernames ou links. Você pode desativar quando quiser.",
    "Opcional. Tras una revisión completa, comparte la secuencia de jugadas UCI y estadísticas compactas de cada jugada. No se envían el PGN original, comentarios, nombres, usuarios ni enlaces. Puedes desactivarlo cuando quieras.",
    "Facultatif. Après une analyse complète, partage la séquence de coups UCI et des statistiques compactes pour chaque coup. Le PGN brut, les commentaires, les noms, les noms d’utilisateur et les liens ne sont pas envoyés. Vous pouvez désactiver cette option à tout moment.",
    "Optional. Nach einer vollständigen Analyse werden die UCI-Zugfolge und kompakte Statistiken zu jedem Zug geteilt. Rohes PGN, Kommentare, Namen, Benutzernamen und Links werden nicht gesendet. Du kannst dies jederzeit deaktivieren.",
    "Facoltativo. Dopo un’analisi completa, condivide la sequenza delle mosse UCI e statistiche compatte per ogni mossa. PGN grezzo, commenti, nomi, nomi utente e link non vengono inviati. Puoi disattivarlo in qualsiasi momento.",
    "Optioneel. Na een volledige analyse worden de UCI-zettenreeks en compacte statistieken per zet gedeeld. Ruwe PGN, opmerkingen, namen, gebruikersnamen en links worden niet verzonden. Je kunt dit op elk moment uitschakelen.",
    "Необязательно. После полного анализа передаются последовательность ходов UCI и краткая статистика по каждому ходу. Исходный PGN, комментарии, имена, имена пользователей и ссылки не отправляются. Вы можете отключить это в любое время.",
    "可选。完整复盘后，会分享 UCI 着法序列及每一步的精简统计。不会发送原始 PGN、评论、姓名、用户名或链接。您可以随时关闭此功能。",
    "任意です。分析完了後、UCI指し手列と各手の簡潔な統計を共有します。元のPGN、コメント、氏名、ユーザー名、リンクは送信されません。いつでも無効にできます。",
    "선택 사항입니다. 전체 분석 후 UCI 수순과 각 수의 요약 통계를 공유합니다. 원본 PGN, 댓글, 이름, 사용자 이름, 링크는 전송되지 않습니다. 언제든지 끌 수 있습니다.",
    "İsteğe bağlıdır. Tam analizden sonra UCI hamle dizisi ve her hamleye ait kompakt istatistikler paylaşılır. Ham PGN, yorumlar, adlar, kullanıcı adları ve bağlantılar gönderilmez. İstediğiniz zaman kapatabilirsiniz.",
    "اختياري. بعد اكتمال التحليل، تتم مشاركة تسلسل نقلات UCI وإحصاءات موجزة لكل نقلة. لا يتم إرسال PGN الخام أو التعليقات أو الأسماء أو أسماء المستخدمين أو الروابط. يمكنك إيقاف ذلك في أي وقت.",
    "वैकल्पिक। पूरा विश्लेषण होने के बाद UCI चाल-श्रृंखला और हर चाल के संक्षिप्त आँकड़े साझा किए जाते हैं। मूल PGN, टिप्पणियाँ, नाम, यूज़रनेम और लिंक नहीं भेजे जाते। आप इसे कभी भी बंद कर सकते हैं。"
  ]
});

Object.assign(MESSAGES, {
  "A complete move sequence may be matched against a game published elsewhere. Even without names or usernames, the stored data is not guaranteed to be anonymous.": [
    "A complete move sequence may be matched against a game published elsewhere. Even without names or usernames, the stored data is not guaranteed to be anonymous.",
    "Uma sequência completa de lances pode ser comparada com uma partida publicada em outro lugar. Mesmo sem nomes ou usernames, não há garantia de que os dados armazenados sejam anônimos.",
    "Una secuencia completa de jugadas puede compararse con una partida publicada en otro sitio. Incluso sin nombres ni usuarios, no se garantiza que los datos almacenados sean anónimos.",
    "Une séquence complète de coups peut être comparée à une partie publiée ailleurs. Même sans noms ni noms d’utilisateur, l’anonymat des données stockées n’est pas garanti.",
    "Eine vollständige Zugfolge kann mit einer andernorts veröffentlichten Partie abgeglichen werden. Auch ohne Namen oder Benutzernamen ist die Anonymität der gespeicherten Daten nicht garantiert.",
    "Una sequenza completa di mosse può essere confrontata con una partita pubblicata altrove. Anche senza nomi o nomi utente, l’anonimato dei dati archiviati non è garantito.",
    "Een volledige zettenreeks kan worden vergeleken met een partij die elders is gepubliceerd. Ook zonder namen of gebruikersnamen is anonimiteit van opgeslagen gegevens niet gegarandeerd.",
    "Полную последовательность ходов можно сопоставить с партией, опубликованной в другом месте. Даже без имён и имён пользователей анонимность сохранённых данных не гарантируется.",
    "完整着法序列可能会与其他地方发布的对局进行比对。即使不包含姓名或用户名，也无法保证存储的数据完全匿名。",
    "完全な指し手列は、他の場所で公開された対局と照合される可能性があります。氏名やユーザー名がなくても、保存データの匿名性は保証されません。",
    "전체 수순은 다른 곳에 공개된 대국과 대조될 수 있습니다. 이름이나 사용자 이름이 없더라도 저장된 데이터의 익명성은 보장되지 않습니다.",
    "Tam hamle dizisi başka bir yerde yayımlanmış oyunla karşılaştırılabilir. Adlar veya kullanıcı adları bulunmasa bile saklanan verilerin anonim olduğu garanti edilemez.",
    "يمكن مطابقة تسلسل النقلات الكامل مع مباراة منشورة في مكان آخر. وحتى من دون الأسماء أو أسماء المستخدمين، لا يمكن ضمان إخفاء هوية البيانات المخزنة.",
    "पूरी चाल-श्रृंखला की तुलना कहीं और प्रकाशित खेल से की जा सकती है। नाम या यूज़रनेम न होने पर भी संग्रहीत डेटा के पूरी तरह गुमनाम होने की गारंटी नहीं है।"
  ],
  "Opcional. Após a revisão completa, compartilha a sequência de lances em UCI e estatísticas compactas de cada lance. Não envia o PGN bruto, comentários, nomes, usernames ou links. Uma sequência completa pode ser comparada com jogos públicos, portanto não há garantia de anonimato. Você pode desativar quando quiser.": [
    "Optional. After a full review, shares the UCI move sequence and compact statistics for every move. Raw PGN, comments, names, usernames and links are not sent. A complete move sequence may be matched against public games, so anonymity is not guaranteed. You can turn this off at any time.",
    "Opcional. Após a revisão completa, compartilha a sequência de lances em UCI e estatísticas compactas de cada lance. Não envia o PGN bruto, comentários, nomes, usernames ou links. Uma sequência completa pode ser comparada com jogos públicos, portanto não há garantia de anonimato. Você pode desativar quando quiser.",
    "Opcional. Tras una revisión completa, comparte la secuencia de jugadas UCI y estadísticas compactas de cada jugada. No se envían el PGN original, comentarios, nombres, usuarios ni enlaces. Una secuencia completa puede compararse con partidas públicas, por lo que no se garantiza el anonimato. Puedes desactivarlo cuando quieras.",
    "Facultatif. Après une analyse complète, partage la séquence de coups UCI et des statistiques compactes pour chaque coup. Le PGN brut, les commentaires, les noms, les noms d’utilisateur et les liens ne sont pas envoyés. Une séquence complète peut être rapprochée de parties publiques ; l’anonymat n’est donc pas garanti. Vous pouvez désactiver cette option à tout moment.",
    "Optional. Nach einer vollständigen Analyse werden die UCI-Zugfolge und kompakte Statistiken zu jedem Zug geteilt. Rohes PGN, Kommentare, Namen, Benutzernamen und Links werden nicht gesendet. Eine vollständige Zugfolge kann mit öffentlichen Partien abgeglichen werden; Anonymität ist daher nicht garantiert. Du kannst dies jederzeit deaktivieren.",
    "Facoltativo. Dopo un’analisi completa, condivide la sequenza delle mosse UCI e statistiche compatte per ogni mossa. PGN grezzo, commenti, nomi, nomi utente e link non vengono inviati. Una sequenza completa può essere confrontata con partite pubbliche, quindi l’anonimato non è garantito. Puoi disattivarlo in qualsiasi momento.",
    "Optioneel. Na een volledige analyse worden de UCI-zettenreeks en compacte statistieken per zet gedeeld. Ruwe PGN, opmerkingen, namen, gebruikersnamen en links worden niet verzonden. Een volledige zettenreeks kan met openbare partijen worden vergeleken, dus anonimiteit is niet gegarandeerd. Je kunt dit op elk moment uitschakelen.",
    "Необязательно. После полного анализа передаются последовательность ходов UCI и краткая статистика по каждому ходу. Исходный PGN, комментарии, имена, имена пользователей и ссылки не отправляются. Полную последовательность ходов можно сопоставить с публичной партией, поэтому анонимность не гарантируется. Вы можете отключить это в любое время.",
    "可选。完整复盘后，会分享 UCI 着法序列及每一步的精简统计。不会发送原始 PGN、评论、姓名、用户名或链接。完整着法序列可能与公开对局匹配，因此无法保证匿名。您可以随时关闭此功能。",
    "任意です。分析完了後、UCI指し手列と各手の簡潔な統計を共有します。元のPGN、コメント、氏名、ユーザー名、リンクは送信されません。指し手列が公開対局と照合される可能性があるため、匿名性は保証されません。いつでも無効にできます。",
    "선택 사항입니다. 전체 분석 후 UCI 수순과 각 수의 요약 통계를 공유합니다. 원본 PGN, 댓글, 이름, 사용자 이름, 링크는 전송되지 않습니다. 전체 수순이 공개 대국과 대조될 수 있으므로 익명성은 보장되지 않습니다. 언제든지 끌 수 있습니다.",
    "İsteğe bağlıdır. Tam analizden sonra UCI hamle dizisi ve her hamleye ait kompakt istatistikler paylaşılır. Ham PGN, yorumlar, adlar, kullanıcı adları ve bağlantılar gönderilmez. Tam hamle dizisi herkese açık oyunlarla karşılaştırılabileceğinden anonimlik garanti edilmez. İstediğiniz zaman kapatabilirsiniz.",
    "اختياري. بعد اكتمال التحليل، تتم مشاركة تسلسل نقلات UCI وإحصاءات موجزة لكل نقلة. لا يتم إرسال PGN الخام أو التعليقات أو الأسماء أو أسماء المستخدمين أو الروابط. يمكن مطابقة تسلسل النقلات الكامل مع مباريات عامة، لذا لا يمكن ضمان إخفاء الهوية. يمكنك إيقاف ذلك في أي وقت.",
    "वैकल्पिक। पूरा विश्लेषण होने के बाद UCI चाल-श्रृंखला और हर चाल के संक्षिप्त आँकड़े साझा किए जाते हैं। मूल PGN, टिप्पणियाँ, नाम, यूज़रनेम और लिंक नहीं भेजे जाते। पूरी चाल-श्रृंखला का मिलान सार्वजनिक खेलों से हो सकता है, इसलिए गुमनामी की गारंटी नहीं है। आप इसे कभी भी बंद कर सकते हैं।"
  ]
});


Object.assign(MESSAGES, {
  "Privacy note:": [
    "Privacy note:",
    "Aviso de privacidade:",
    "Nota de privacidad:",
    "Note de confidentialité :",
    "Datenschutzhinweis:",
    "Nota sulla privacy:",
    "Privacyverklaring:",
    "Примечание о конфиденциальности:",
    "隐私说明：",
    "プライバシーに関する注意：",
    "개인정보 안내:",
    "Gizlilik notu:",
    "ملاحظة الخصوصية:",
    "गोपनीयता सूचना:"
  ],
  "Request and IP logs:": [
    "Request and IP logs:",
    "Registros de requisição e IP:",
    "Registros de solicitudes e IP:",
    "Journaux des requêtes et des adresses IP :",
    "Anfrage- und IP-Protokolle:",
    "Log delle richieste e degli indirizzi IP:",
    "Verzoeken- en IP-logboeken:",
    "Журналы запросов и IP-адресов:",
    "请求与 IP 日志：",
    "リクエストとIPのログ：",
    "요청 및 IP 로그:",
    "İstek ve IP günlükleri:",
    "سجلات الطلبات وعناوين IP:",
    "अनुरोध और IP लॉग:"
  ],
  "When you contribute, Supabase may record your IP address and request/network metadata in its operational logs. These logs are separate from the community game dataset, which stores HMAC-protected subnet identifiers rather than plaintext IP addresses. Access and retention of provider logs follow Supabase and project settings; this app does not set or promise a specific retention period for them.": [
    "When you contribute, Supabase may record your IP address and request/network metadata in its operational logs. These logs are separate from the community game dataset, which stores HMAC-protected subnet identifiers rather than plaintext IP addresses. Access and retention of provider logs follow Supabase and project settings; this app does not set or promise a specific retention period for them.",
    "Quando você envia uma contribuição, o Supabase pode registrar seu endereço IP e metadados de rede/requisição nos logs operacionais. Esses logs são separados da base comunitária de partidas, que armazena identificadores de sub-rede protegidos por HMAC, e não endereços IP em texto puro. O acesso e a retenção desses logs seguem os controles do Supabase e as configurações do projeto; este app não define nem promete um prazo específico de retenção para eles.",
    "Cuando contribuyes, Supabase puede registrar tu dirección IP y metadatos de red o de la solicitud en sus registros operativos. Estos registros son independientes de la base comunitaria de partidas, que guarda identificadores de subred protegidos con HMAC y no direcciones IP en texto plano. El acceso y la conservación de esos registros se rigen por los controles de Supabase y la configuración del proyecto; esta aplicación no establece ni promete un plazo específico de conservación.",
    "Lorsque vous contribuez, Supabase peut enregistrer votre adresse IP ainsi que des métadonnées réseau ou de requête dans ses journaux opérationnels. Ces journaux sont distincts de la base communautaire des parties, qui stocke des identifiants de sous-réseau protégés par HMAC et non des adresses IP en clair. L’accès à ces journaux et leur durée de conservation dépendent des contrôles de Supabase et des paramètres du projet ; cette application ne fixe ni ne promet de durée précise.",
    "Wenn du Daten beiträgst, kann Supabase deine IP-Adresse sowie Netzwerk- und Anfrage-Metadaten in seinen Betriebsprotokollen erfassen. Diese Protokolle sind vom gemeinschaftlichen Spieldatensatz getrennt. Dieser enthält HMAC-geschützte Subnetzkennungen und keine IP-Adressen im Klartext. Zugriff und Aufbewahrung dieser Protokolle richten sich nach den Kontrollen von Supabase und den Projekteinstellungen; diese App legt keine bestimmte Aufbewahrungsdauer fest und verspricht sie auch nicht.",
    "Quando contribuisci, Supabase può registrare il tuo indirizzo IP e i metadati di rete o della richiesta nei propri log operativi. Questi log sono separati dal database comunitario delle partite, che conserva identificatori di subnet protetti tramite HMAC e non indirizzi IP in chiaro. L'accesso e la conservazione dei log seguono i controlli di Supabase e le impostazioni del progetto; questa app non stabilisce né garantisce un periodo di conservazione specifico.",
    "Wanneer je gegevens bijdraagt, kan Supabase je IP-adres en netwerk- of aanvraagmetadata opnemen in operationele logboeken. Deze logboeken staan los van de gemeenschappelijke partijendatabase, waarin subnet-id's met HMAC worden beschermd en geen IP-adressen in platte tekst worden opgeslagen. Toegang tot en bewaring van deze logboeken vallen onder de controles van Supabase en de projectinstellingen; deze app stelt geen specifieke bewaartermijn vast en belooft die ook niet.",
    "При отправке данных Supabase может записывать ваш IP-адрес и метаданные сети или запроса в эксплуатационные журналы. Эти журналы хранятся отдельно от общей базы партий: в ней сохраняются защищённые с помощью HMAC идентификаторы подсетей, а не IP-адреса в открытом виде. Доступ к журналам и срок их хранения регулируются средствами Supabase и настройками проекта; приложение не устанавливает и не гарантирует конкретный срок хранения.",
    "贡献数据时，Supabase 可能会在运行日志中记录您的 IP 地址以及网络或请求元数据。这些日志与社区棋局数据集相互独立；数据集中保存的是经过 HMAC 保护的子网标识符，而不是明文 IP 地址。日志的访问和保留由 Supabase 的控制措施及项目设置决定；本应用不会设定或承诺具体的日志保留期限。",
    "データを提供すると、Supabase の運用ログに IP アドレスやネットワーク・リクエストのメタデータが記録される場合があります。このログはコミュニティ対局データとは別のものです。対局データには平文の IP アドレスではなく、HMAC で保護されたサブネット識別子が保存されます。ログへのアクセスと保存期間は Supabase の管理機能およびプロジェクト設定に従います。このアプリは具体的なログ保存期間を設定または保証しません。",
    "데이터를 제공하면 Supabase 운영 로그에 IP 주소와 네트워크 또는 요청 메타데이터가 기록될 수 있습니다. 이 로그는 커뮤니티 대국 데이터셋과 별개입니다. 데이터셋에는 일반 텍스트 IP 주소가 아니라 HMAC로 보호된 서브넷 식별자가 저장됩니다. 로그 접근 및 보존은 Supabase의 관리 기능과 프로젝트 설정을 따르며, 이 앱은 특정 로그 보존 기간을 설정하거나 보장하지 않습니다.",
    "Katkı gönderdiğinizde Supabase, IP adresinizi ve ağ/istek meta verilerini operasyonel günlüklerine kaydedebilir. Bu günlükler topluluk oyun veri kümesinden ayrıdır; veri kümesinde düz metin IP adresleri yerine HMAC ile korunan alt ağ tanımlayıcıları saklanır. Günlüklere erişim ve bunların saklanma süresi Supabase denetimlerine ve proje ayarlarına tabidir; bu uygulama belirli bir günlük saklama süresi belirlemez veya garanti etmez.",
    "عند إرسال مساهمة، قد تسجل Supabase عنوان IP الخاص بك وبيانات الشبكة أو الطلب الوصفية في سجلاتها التشغيلية. هذه السجلات منفصلة عن مجموعة بيانات المباريات المجتمعية؛ إذ تُخزَّن في المجموعة معرّفات الشبكات الفرعية المحمية بواسطة HMAC، وليس عناوين IP بنص واضح. يخضع الوصول إلى هذه السجلات والاحتفاظ بها لضوابط Supabase وإعدادات المشروع؛ ولا يحدد هذا التطبيق مدة احتفاظ معينة بهذه السجلات ولا يضمنها.",
    "जब आप योगदान भेजते हैं, तो Supabase अपने संचालन लॉग में आपका IP पता और नेटवर्क/अनुरोध मेटाडेटा दर्ज कर सकता है। ये लॉग सामुदायिक खेल डेटासेट से अलग हैं। डेटासेट में सामान्य-पाठ IP पते नहीं, बल्कि HMAC से सुरक्षित सबनेट पहचानकर्ता रखे जाते हैं। इन लॉग तक पहुँच और उन्हें कितने समय तक रखा जाता है, यह Supabase के नियंत्रणों और प्रोजेक्ट सेटिंग्स पर निर्भर करता है; यह ऐप लॉग रखने की कोई निश्चित अवधि तय या सुनिश्चित नहीं करता।"
  ]
});

Object.assign(MESSAGES, {
  'Contribution queue full. Pending games are safe; this game was not added.': [
    'Contribution queue full. Pending games are safe; this game was not added.',
    'Fila de contribuições cheia. As partidas pendentes estão salvas; esta partida não foi adicionada.',
    'La cola de contribuciones está llena. Las partidas pendientes están guardadas; esta partida no se añadió.',
    'La file de contributions est pleine. Les parties en attente sont conservées ; cette partie n’a pas été ajoutée.',
    'Die Beitragswarteschlange ist voll. Ausstehende Partien bleiben gespeichert; diese Partie wurde nicht hinzugefügt.',
    'La coda dei contributi è piena. Le partite in attesa sono conservate; questa partita non è stata aggiunta.',
    'De wachtrij voor bijdragen is vol. Openstaande partijen zijn bewaard; deze partij is niet toegevoegd.',
    'Очередь отправки заполнена. Ожидающие партии сохранены; эта партия не добавлена.',
    '贡献队列已满。待发送的棋局已保留；本局未加入队列。',
    '投稿キューがいっぱいです。保留中の対局は保存されています。この対局は追加されませんでした。',
    '기여 대기열이 가득 찼습니다. 대기 중인 대국은 보존되며, 이번 대국은 추가되지 않았습니다.',
    'Katkı kuyruğu dolu. Bekleyen oyunlar korundu; bu oyun kuyruğa eklenmedi.',
    'قائمة المساهمات ممتلئة. تم الاحتفاظ بالمباريات المعلّقة؛ ولم تُضف هذه المباراة.',
    'योगदान कतार भर गई है। लंबित खेल सुरक्षित हैं; यह खेल कतार में नहीं जोड़ा गया।'
  ],
  'Native Stockfish 19 reviews stay on this device and are not added to community statistics yet.': [
    'Native Stockfish 19 reviews stay on this device and are not added to community statistics yet.',
    'As revisões com Stockfish 19 nativo ficam no aparelho e ainda não entram nas estatísticas comunitárias.',
    'Las revisiones con Stockfish 19 nativo permanecen en el dispositivo y todavía no se incluyen en las estadísticas comunitarias.',
    'Les analyses avec Stockfish 19 natif restent sur cet appareil et ne sont pas encore ajoutées aux statistiques communautaires.',
    'Analysen mit nativem Stockfish 19 bleiben auf diesem Gerät und fließen noch nicht in die Community-Statistiken ein.',
    'Le analisi con Stockfish 19 nativo restano su questo dispositivo e per ora non vengono incluse nelle statistiche della community.',
    'Analyses met de native Stockfish 19 blijven op dit apparaat en worden nog niet opgenomen in de communitystatistieken.',
    'Анализы с нативным Stockfish 19 остаются на устройстве и пока не добавляются в общую статистику.',
    '使用原生 Stockfish 19 的复盘会保留在本设备上，目前不会加入社区统计。',
    'ネイティブ Stockfish 19 による解析はこの端末に保存され、現時点ではコミュニティ統計に追加されません。',
    '네이티브 Stockfish 19 분석은 이 기기에만 보관되며 아직 커뮤니티 통계에 추가되지 않습니다.',
    'Yerel Stockfish 19 analizleri bu cihazda kalır ve henüz topluluk istatistiklerine eklenmez.',
    'تبقى التحليلات باستخدام Stockfish 19 الأصلي على هذا الجهاز ولا تُضاف إلى إحصاءات المجتمع بعد.',
    'नेटिव Stockfish 19 की समीक्षाएँ इसी डिवाइस पर रहती हैं और अभी सामुदायिक आँकड़ों में नहीं जोड़ी जातीं।'
  ]
});

Object.assign(MESSAGES, {
  'Puzzles da comunidade': ['Community puzzles','Puzzles da comunidade','Problemas de la comunidad','Problèmes communautaires','Community-Aufgaben','Problemi della comunità','Communitypuzzels','Задачи сообщества','社区谜题','コミュニティパズル','커뮤니티 퍼즐','Topluluk bulmacaları','ألغاز المجتمع','पहेलियाँ समुदाय'],
  'Da partida': ['From game','Da partida','De la partida','De la partie','Aus der Partie','Dalla partita','Uit de partij','Из партии','来自对局','対局から','대국에서','Oyundan','من المباراة','खेल से'],
  'Comunidade': ['Community','Comunidade','Comunidad','Communauté','Community','Comunità','Gemeenschap','Сообщество','社区','コミュニティ','커뮤니티','Topluluk','المجتمع','समुदाय'],
  'Puzzle do dia': ['Puzzle of the day','Puzzle do dia','Problema del día','Problème du jour','Puzzle des Tages','Problema del giorno','Puzzel van de dag','Задача дня','每日谜题','今日のパズル','오늘의 퍼즐','Günün bulmacası','لغز اليوم','आज की पहेली'],
  'Cole o ID ou link do Lichess': ['Paste a Lichess ID or link','Cole o ID ou link do Lichess','Pega el ID o enlace de Lichess','Collez l’identifiant ou le lien Lichess','Lichess-ID oder -Link einfügen','Incolla ID o link Lichess','Plak een Lichess-ID of -link','Вставьте ID или ссылку Lichess','粘贴 Lichess ID 或链接','Lichess の ID またはリンクを貼り付け','Lichess ID 또는 링크 붙여넣기','Lichess kimliğini veya bağlantısını yapıştırın','ألصق معرّف Lichess أو رابطه','Lichess आईडी या लिंक पेस्ट करें'],
  'Carregar': ['Load','Carregar','Cargar','Charger','Laden','Carica','Laden','Загрузить','加载','読み込む','불러오기','Yükle','تحميل','लोड करें'],
  'Carregando puzzle…': ['Loading puzzle…','Carregando puzzle…','Cargando problema…','Chargement du problème…','Puzzle wird geladen…','Caricamento del puzzle…','Puzzel laden…','Загрузка задачи…','正在加载谜题…','パズルを読み込み中…','퍼즐 불러오는 중…','Bulmaca yükleniyor…','جارٍ تحميل اللغز…','पहेली लोड हो रही है…'],
  'Não foi possível carregar o puzzle. Verifique sua conexão ou o código.': ['Could not load the puzzle. Check your connection or the code.','Não foi possível carregar o puzzle. Verifique sua conexão ou o código.','No se pudo cargar el problema. Comprueba tu conexión o el código.','Impossible de charger le problème. Vérifiez votre connexion ou le code.','Das Puzzle konnte nicht geladen werden. Prüfe deine Verbindung oder den Code.','Impossibile caricare il puzzle. Controlla la connessione o il codice.','De puzzel kon niet worden geladen. Controleer je verbinding of de code.','Не удалось загрузить задачу. Проверьте подключение или код.','无法加载谜题。请检查网络连接或代码。','パズルを読み込めませんでした。接続またはコードを確認してください。','퍼즐을 불러오지 못했습니다. 연결 또는 코드를 확인하세요.','Bulmaca yüklenemedi. Bağlantınızı veya kodu kontrol edin.','تعذر تحميل اللغز. تحقق من الاتصال أو الرمز.','पहेली लोड नहीं हो सकी। अपना कनेक्शन या कोड जाँचें।'],
  'Puzzle inválido ou indisponível.': ['Invalid or unavailable puzzle.','Puzzle inválido ou indisponível.','Problema no válido o no disponible.','Problème invalide ou indisponible.','Ungültiges oder nicht verfügbares Puzzle.','Puzzle non valido o non disponibile.','Ongeldige of niet beschikbare puzzel.','Задача недействительна или недоступна.','谜题无效或不可用。','無効または利用できないパズルです。','유효하지 않거나 이용할 수 없는 퍼즐입니다.','Geçersiz veya kullanılamayan bulmaca.','اللغز غير صالح أو غير متاح.','अमान्य या अनुपलब्ध पहेली।'],
  'Informe um ID válido de 4 a 16 caracteres ou um link do Lichess.': ['Enter a valid 4–16 character ID or a Lichess link.','Informe um ID válido de 4 a 16 caracteres ou um link do Lichess.','Introduce un ID válido de 4 a 16 caracteres o un enlace de Lichess.','Saisissez un identifiant valide de 4 à 16 caractères ou un lien Lichess.','Gib eine gültige ID mit 4 bis 16 Zeichen oder einen Lichess-Link ein.','Inserisci un ID valido da 4 a 16 caratteri o un link Lichess.','Voer een geldige ID van 4–16 tekens of een Lichess-link in.','Введите ID длиной от 4 до 16 символов или ссылку Lichess.','请输入 4 至 16 个字符的有效 ID 或 Lichess 链接。','4〜16 文字の有効な ID または Lichess リンクを入力してください。','4~16자의 유효한 ID 또는 Lichess 링크를 입력하세요.','4–16 karakterli geçerli bir kimlik veya Lichess bağlantısı girin.','أدخل معرّفًا صالحًا من 4 إلى 16 حرفًا أو رابط Lichess.','4 से 16 अक्षरों की मान्य आईडी या Lichess लिंक दर्ज करें।'],
  'Encontre o melhor lance para as brancas.': ['Find the best move for White.','Encontre o melhor lance para as brancas.','Encuentra la mejor jugada para las blancas.','Trouvez le meilleur coup pour les Blancs.','Finde den besten Zug für Weiß.','Trova la mossa migliore per il Bianco.','Vind de beste zet voor wit.','Найдите лучший ход за белых.','为白方找到最佳着法。','白の最善手を見つけてください。','백의 최선의 수를 찾으세요.','Beyazlar için en iyi hamleyi bulun.','اعثر على أفضل نقلة للأبيض.','सफेद के लिए सबसे अच्छी चाल खोजें।'],
  'Encontre o melhor lance para as pretas.': ['Find the best move for Black.','Encontre o melhor lance para as pretas.','Encuentra la mejor jugada para las negras.','Trouvez le meilleur coup pour les Noirs.','Finde den besten Zug für Schwarz.','Trova la mossa migliore per il Nero.','Vind de beste zet voor zwart.','Найдите лучший ход за чёрных.','为黑方找到最佳着法。','黒の最善手を見つけてください。','흑의 최선의 수를 찾으세요.','Siyahlar için en iyi hamleyi bulun.','اعثر على أفضل نقلة للأسود.','काले के लिए सबसे अच्छी चाल खोजें।'],
  'Puzzle resolvido!': ['Puzzle solved!','Puzzle resolvido!','¡Problema resuelto!','Problème résolu !','Puzzle gelöst!','Puzzle risolto!','Puzzel opgelost!','Задача решена!','谜题已解！','パズルを解きました！','퍼즐 해결!','Bulmaca çözüldü!','تم حل اللغز!','पहेली हल हो गई!'],
  'Você ficou sem vidas. Solução:': ['No lives left. Solution:','Você ficou sem vidas. Solução:','Te has quedado sin vidas. Solución:','Vous n’avez plus de vies. Solution :','Keine Leben mehr. Lösung:','Hai esaurito le vite. Soluzione:','Geen levens meer. Oplossing:','Попытки закончились. Решение:','机会用尽。答案：','残りライフがありません。解答：','기회를 모두 사용했습니다. 해답:','Canınız kalmadı. Çözüm:','نفدت المحاولات. الحل:','आपके सभी मौके समाप्त हो गए। समाधान:'],
  'Lance correto! Continue.': ['Correct move! Keep going.','Lance correto! Continue.','¡Jugada correcta! Continúa.','Bon coup ! Continuez.','Richtiger Zug! Weiter so.','Mossa corretta! Continua.','Goede zet! Ga door.','Верный ход! Продолжайте.','走得正确！继续。','正解です！続けてください。','정확한 수입니다! 계속하세요.','Doğru hamle! Devam edin.','نقلة صحيحة! تابع.','सही चाल! जारी रखें।'],
  'Esse lance não resolve. Tente novamente.': ['That move does not solve it. Try again.','Esse lance não resolve. Tente novamente.','Esa jugada no resuelve el problema. Inténtalo de nuevo.','Ce coup ne résout pas le problème. Réessayez.','Dieser Zug löst das Puzzle nicht. Versuche es erneut.','Questa mossa non risolve il puzzle. Riprova.','Die zet lost de puzzel niet op. Probeer opnieuw.','Этот ход не решает задачу. Попробуйте ещё раз.','这步棋无法解题。请重试。','その手では解けません。もう一度試してください。','이 수로는 해결되지 않습니다. 다시 시도하세요.','Bu hamle çözüm değil. Tekrar deneyin.','هذه النقلة لا تحل اللغز. حاول مرة أخرى.','यह चाल समाधान नहीं है। फिर से प्रयास करें।'],
  'Dica: procure a peça que inicia a combinação.': ['Hint: find the piece that starts the combination.','Dica: procure a peça que inicia a combinação.','Pista: busca la pieza que inicia la combinación.','Indice : trouvez la pièce qui lance la combinaison.','Tipp: Finde die Figur, die die Kombination beginnt.','Suggerimento: trova il pezzo che avvia la combinazione.','Hint: zoek het stuk dat de combinatie begint.','Подсказка: найдите фигуру, начинающую комбинацию.','提示：找到发起战术组合的棋子。','ヒント：コンビネーションを始める駒を探してください。','힌트: 조합을 시작하는 기물을 찾으세요.','İpucu: kombinasyonu başlatan taşı bulun.','تلميح: ابحث عن القطعة التي تبدأ التركيبة.','संकेत: संयोजन शुरू करने वाले मोहरे को खोजें।'],
  'Rating do puzzle': ['Puzzle rating','Rating do puzzle','Elo del problema','Classement du problème','Puzzle-Wertungszahl','Rating del puzzle','Puzzelrating','Рейтинг задачи','谜题等级分','パズルレーティング','퍼즐 레이팅','Bulmaca puanı','تصنيف اللغز','पहेली रेटिंग'],
  'Ver no Lichess': ['View on Lichess','Ver no Lichess','Ver en Lichess','Voir sur Lichess','Auf Lichess ansehen','Visualizza su Lichess','Bekijk op Lichess','Открыть на Lichess','在 Lichess 查看','Lichess で見る','Lichess에서 보기','Lichess üzerinde görüntüle','عرض على Lichess','Lichess पर देखें'],
  'Nenhum puzzle carregado. Busque o puzzle do dia ou informe um código do Lichess.': ['No puzzle loaded. Get the puzzle of the day or enter a Lichess code.','Nenhum puzzle carregado. Busque o puzzle do dia ou informe um código do Lichess.','No hay ningún problema cargado. Obtén el problema del día o introduce un código de Lichess.','Aucun problème chargé. Chargez celui du jour ou saisissez un code Lichess.','Kein Puzzle geladen. Lade das Puzzle des Tages oder gib einen Lichess-Code ein.','Nessun puzzle caricato. Carica il puzzle del giorno o inserisci un codice Lichess.','Geen puzzel geladen. Laad de puzzel van de dag of voer een Lichess-code in.','Задача не загружена. Загрузите задачу дня или введите код Lichess.','尚未加载谜题。请获取每日谜题或输入 Lichess 代码。','パズルが読み込まれていません。今日のパズルを取得するか、Lichess コードを入力してください。','퍼즐이 로드되지 않았습니다. 오늘의 퍼즐을 불러오거나 Lichess 코드를 입력하세요.','Bulmaca yüklenmedi. Günün bulmacasını alın veya bir Lichess kodu girin.','لم يتم تحميل أي لغز. حمّل لغز اليوم أو أدخل رمز Lichess.','कोई पहेली लोड नहीं हुई। आज की पहेली लाएँ या Lichess कोड दर्ज करें।'],
  'Fonte: base pública do Lichess, em domínio público.': ['Source: Lichess public database, in the public domain.','Fonte: base pública do Lichess, em domínio público.','Fuente: base pública de Lichess, de dominio público.','Source : base publique Lichess, dans le domaine public.','Quelle: öffentliche Lichess-Datenbank, gemeinfrei.','Fonte: database pubblica Lichess, di pubblico dominio.','Bron: openbare Lichess-database, in het publieke domein.','Источник: открытая база Lichess, общественное достояние.','来源：Lichess 公共数据库，属于公有领域。','出典：パブリックドメインの Lichess 公開データベース。','출처: 퍼블릭 도메인인 Lichess 공개 데이터베이스.','Kaynak: kamu malı olan Lichess açık veritabanı.','المصدر: قاعدة بيانات Lichess العامة، ضمن الملكية العامة.','स्रोत: सार्वजनिक डोमेन में उपलब्ध Lichess सार्वजनिक डेटाबेस।'],
  'Sobre a base': ['About the database','Sobre a base','Acerca de la base de datos','À propos de la base','Über die Datenbank','Informazioni sul database','Over de database','О базе данных','关于数据库','データベースについて','데이터베이스 정보','Veritabanı hakkında','حول قاعدة البيانات','डेटाबेस के बारे में'],
});

Object.assign(MESSAGES, {
  'Ver dica': ['Show hint','Ver dica','Ver pista','Voir l’indice','Hinweis anzeigen','Mostra suggerimento','Toon hint','Показать подсказку','显示提示','ヒントを表示','힌트 보기','İpucunu göster','إظهار التلميح','संकेत दिखाएँ'],
  'Ocultar dica': ['Hide hint','Ocultar dica','Ocultar pista','Masquer l’indice','Hinweis ausblenden','Nascondi suggerimento','Hint verbergen','Скрыть подсказку','隐藏提示','ヒントを隠す','힌트 숨기기','İpucunu gizle','إخفاء التلميح','संकेत छिपाएँ'],
  'Puzzles da base pública do Lichess, em domínio público.': ['Puzzles from the Lichess public database, in the public domain.','Puzzles da base pública do Lichess, em domínio público.','Problemas de la base pública de Lichess, de dominio público.','Problèmes de la base publique Lichess, dans le domaine public.','Aufgaben aus der öffentlichen Lichess-Datenbank, gemeinfrei.','Puzzle dal database pubblico di Lichess, di pubblico dominio.','Puzzels uit de openbare Lichess-database, in het publieke domein.','Задачи из открытой базы Lichess, общественное достояние.','来自 Lichess 公共数据库的谜题，属于公有领域。','パブリックドメインの Lichess 公開データベースのパズルです。','퍼블릭 도메인인 Lichess 공개 데이터베이스의 퍼즐입니다.','Kamu malı olan Lichess açık veritabanından bulmacalar.','ألغاز من قاعدة بيانات Lichess العامة، ضمن الملكية العامة.','सार्वजनिक डोमेन में उपलब्ध Lichess सार्वजनिक डेटाबेस की पहेलियाँ।'],
  'Base pública de puzzles do Lichess.': ['Lichess public puzzle database.','Base pública de puzzles do Lichess.','Base pública de problemas de Lichess.','Base publique de problèmes Lichess.','Öffentliche Lichess-Puzzledatenbank.','Database pubblica dei puzzle Lichess.','Openbare Lichess-puzzeldatabase.','Открытая база задач Lichess.','Lichess 公共谜题数据库。','Lichess 公開パズルデータベース。','Lichess 공개 퍼즐 데이터베이스.','Lichess açık bulmaca veritabanı.','قاعدة ألغاز Lichess العامة.','Lichess सार्वजनिक पहेली डेटाबेस।'],
  "Biblioteca de puzzles": ["Puzzle library","Biblioteca de puzzles","Biblioteca de puzzles","Bibliothèque de puzzles","Puzzle-Bibliothek","Biblioteca di puzzle","Puzzelbibliotheek","Библиотека задач","谜题库","パズルライブラリ","퍼즐 라이브러리","Bulmaca kütüphanesi","مكتبة الألغاز","पहेली लाइब्रेरी"],
  "50.000 puzzles locais do Lichess": ["50,000 local Lichess puzzles","50.000 puzzles locais do Lichess","50.000 problemas locales de Lichess","50 000 problèmes Lichess locaux","50.000 lokale Lichess-Puzzles","50.000 puzzle Lichess locali","50.000 lokale Lichess-puzzels","50 000 локальных задач Lichess","50,000 道本地 Lichess 谜题","Lichessのパズル50,000問","Lichess 퍼즐 50,000개","50.000 yerel Lichess bulmacası","50,000 لغز محلي من Lichess","Lichess की 50,000 स्थानीय पहेलियाँ"],
  "Puzzle aleatório": ["Random puzzle","Puzzle aleatório","Problema aleatorio","Problème aléatoire","Zufälliges Puzzle","Puzzle casuale","Willekeurige puzzel","Случайная задача","随机谜题","ランダムパズル","무작위 퍼즐","Rastgele bulmaca","لغز عشوائي","यादृच्छिक पहेली"],
  "Dificuldade": ["Difficulty","Dificuldade","Dificultad","Difficulté","Schwierigkeit","Difficoltà","Moeilijkheid","Сложность","难度","難易度","난이도","Zorluk","الصعوبة","कठिनाई"],
  "Todas as dificuldades": ["All difficulties","Todas as dificuldades","Todas las dificultades","Toutes les difficultés","Alle Schwierigkeitsgrade","Tutte le difficoltà","Alle moeilijkheidsgraden","Все уровни сложности","所有难度","すべての難易度","모든 난이도","Tüm zorluklar","كل مستويات الصعوبة","सभी कठिनाइयाँ"],
  "Iniciante · 400–999": ["Beginner · 400–999","Iniciante · 400–999","Principiante · 400–999","Débutant · 400–999","Anfänger · 400–999","Principiante · 400–999","Beginner · 400–999","Начальный · 400–999","初级 · 400–999","初級 · 400–999","초급 · 400–999","Başlangıç · 400–999","مبتدئ · 400–999","शुरुआती · 400–999"],
  "Intermediário · 1000–1399": ["Intermediate · 1000–1399","Intermediário · 1000–1399","Intermedio · 1000–1399","Intermédiaire · 1000–1399","Mittelstufe · 1000–1399","Intermedio · 1000–1399","Gemiddeld · 1000–1399","Средний · 1000–1399","中级 · 1000–1399","中級 · 1000–1399","중급 · 1000–1399","Orta · 1000–1399","متوسط · 1000–1399","मध्यम · 1000–1399"],
  "Avançado · 1400–1799": ["Advanced · 1400–1799","Avançado · 1400–1799","Avanzado · 1400–1799","Avancé · 1400–1799","Fortgeschritten · 1400–1799","Avanzato · 1400–1799","Gevorderd · 1400–1799","Продвинутый · 1400–1799","高级 · 1400–1799","上級 · 1400–1799","고급 · 1400–1799","İleri · 1400–1799","متقدم · 1400–1799","उन्नत · 1400–1799"],
  "Difícil · 1800–2199": ["Hard · 1800–2199","Difícil · 1800–2199","Difícil · 1800–2199","Difficile · 1800–2199","Schwer · 1800–2199","Difficile · 1800–2199","Moeilijk · 1800–2199","Сложный · 1800–2199","困难 · 1800–2199","難しい · 1800–2199","어려움 · 1800–2199","Zor · 1800–2199","صعب · 1800–2199","कठिन · 1800–2199"],
  "Especialista · 2200–2400": ["Expert · 2200–2400","Especialista · 2200–2400","Experto · 2200–2400","Expert · 2200–2400","Experte · 2200–2400","Esperto · 2200–2400","Expert · 2200–2400","Эксперт · 2200–2400","专家 · 2200–2400","エキスパート · 2200–2400","전문가 · 2200–2400","Uzman · 2200–2400","خبير · 2200–2400","विशेषज्ञ · 2200–2400"],
  "Tema": ["Theme","Tema","Tema","Thème","Thema","Tema","Thema","Тема","主题","テーマ","테마","Tema","السمة","थीम"],
  "Todos os temas": ["All themes","Todos os temas","Todos los temas","Tous les thèmes","Alle Themen","Tutti i temi","Alle thema's","Все темы","所有主题","すべてのテーマ","모든 테마","Tüm temalar","كل السمات","सभी थीम"],
  "Garfo": ["Fork","Garfo","Clavada doble","Fourchette","Gabel","Forchetta","Vork","Вилка","双攻","両取り","포크","Çatal","شوكة","दोहरा हमला"],
  "Cravada": ["Pin","Cravada","Clavada","Clouage","Fesselung","Inchiodatura","Penning","Связка","牵制","ピン","핀","Açmaz","تثبيت","पिन"],
  "Espeto": ["Skewer","Espeto","Enfilada","Enfilade","Spiess","Infilata","Spies","Связка насквозь","串击","串刺し","스큐어","Şiş","سيخ","स्कewer"],
  "Ataque descoberto": ["Discovered attack","Ataque descoberto","Ataque descubierto","Attaque à la découverte","Abzug","Attacco di scoperta","Ontdekkingsaanval","Вскрытое нападение","闪击","ディスカバードアタック","디스커버드 어택","Açmazdan saldırı","هجوم مكتشف","खुला हमला"],
  "Peça desprotegida": ["Hanging piece","Peça desprotegida","Pieza indefensa","Pièce en prise","Ungedeckte Figur","Pezzo indifeso","Onbeschermd stuk","Подвешенная фигура","悬子","浮き駒","걸린 기물","Savunmasız taş","قطعة معلقة","असुरक्षित मोहरा"],
  "Sacrifício": ["Sacrifice","Sacrifício","Sacrificio","Sacrifice","Opfer","Sacrificio","Offer","Жертва","弃子","サクリファイス","희생","Fedâ","تضحية","बलिदान"],
  "Mate em 1": ["Mate in 1","Mate em 1","Mate en 1","Mat en 1","Matt in 1","Matto in 1","Mat in 1","Мат в 1","一步杀","1手詰め","1수 메이트","1 hamlede mat","كش مات في نقلة","1 चाल में मात"],
  "Mate em 2": ["Mate in 2","Mate em 2","Mate en 2","Mat en 2","Matt in 2","Matto in 2","Mat in 2","Мат в 2","两步杀","2手詰め","2수 메이트","2 hamlede mat","كش مات في نقلتين","2 चाल में मात"],
  "Mate na última fileira": ["Back-rank mate","Mate na última fileira","Mate en la última fila","Mat du couloir","Grundreihenmatt","Matto di traversa","Mat op de achterste rij","Мат по последней горизонтали","底线杀","バックランクメイト","백랭크 메이트","Son yatay matı","مات الصف الخلفي","बैक रैंक mate"],
  "Lance defensivo": ["Defensive move","Lance defensivo","Jugada defensiva","Coup défensif","Verteidigungszug","Mossa difensiva","Verdedigende zet","Защитный ход","防守着法","受けの手","수비 수","Savunma hamlesi","نقلة دفاعية","रक्षात्मक चाल"],
  "Final": ["Endgame","Final","Final","Finale","Endspiel","Finale","Eindspel","Эндшпиль","残局","エンドゲーム","엔드게임","Oyun sonu","نهاية اللعب","एंडगेम"],
  "Ou cole o ID ou link do Lichess": ["Or paste a Lichess ID or link","Ou cole o ID ou link do Lichess","O pega un ID o enlace de Lichess","Ou collez un ID ou lien Lichess","Oder eine Lichess-ID oder einen Link einfügen","Oppure incolla un ID o link Lichess","Of plak een Lichess-ID of -link","Или вставьте ID или ссылку Lichess","或粘贴 Lichess ID 或链接","またはLichessのIDかリンクを貼り付け","또는 Lichess ID 또는 링크 붙여넣기","Ya da Lichess kimliği veya bağlantısı yapıştırın","أو ألصق معرّف Lichess أو رابطه","या Lichess आईडी या लिंक पेस्ट करें"],
  "Biblioteca local baseada na base pública do Lichess, em domínio público.": ["Local library based on the public-domain Lichess database.","Biblioteca local baseada na base pública do Lichess, em domínio público.","Biblioteca local basada en la base pública de Lichess, de dominio público.","Bibliothèque locale issue de la base publique Lichess, dans le domaine public.","Lokale Bibliothek auf Basis der gemeinfreien Lichess-Datenbank.","Libreria locale basata sul database pubblico Lichess, di pubblico dominio.","Lokale bibliotheek op basis van de publieke Lichess-database.","Локальная библиотека на основе общедоступной базы Lichess.","基于 Lichess 公共领域数据库的本地题库。","パブリックドメインのLichessデータベースに基づくローカルライブラリ。","퍼블릭 도메인인 Lichess 데이터베이스 기반 로컬 라이브러리.","Kamu malı Lichess veritabanına dayalı yerel kütüphane.","مكتبة محلية مستندة إلى قاعدة بيانات Lichess المتاحة للعموم.","सार्वजनिक डोमेन Lichess डेटाबेस पर आधारित स्थानीय लाइब्रेरी।"],
  "puzzles locais do Lichess": ["local Lichess puzzles","puzzles locais do Lichess","problemas locales de Lichess","puzzles locaux Lichess","lokale Lichess-Puzzles","puzzle Lichess locali","lokale Lichess-puzzels","локальных задач Lichess","道本地 Lichess 谜题","件のローカルLichessパズル","개의 로컬 Lichess 퍼즐","yerel Lichess bulmacası","لغز محلي من Lichess","स्थानीय Lichess पहेलियाँ"],
  "Biblioteca com milhares de puzzles do Lichess, selecionados por dificuldade e tema.": ["Thousands of Lichess puzzles, selected by difficulty and theme.","Biblioteca com milhares de puzzles do Lichess, selecionados por dificuldade e tema.","Miles de problemas de Lichess, seleccionados por dificultad y tema.","Des milliers de puzzles Lichess, sélectionnés par difficulté et thème.","Tausende Lichess-Puzzles, nach Schwierigkeit und Thema ausgewählt.","Migliaia di puzzle Lichess, selezionati per difficoltà e tema.","Duizenden Lichess-puzzels, geselecteerd op moeilijkheid en thema.","Тысячи задач Lichess, отобранных по сложности и теме.","数千道按难度和主题筛选的 Lichess 谜题。","難易度とテーマで選べる何千ものLichessパズル。","난이도와 테마별로 선택한 수천 개의 Lichess 퍼즐.","Zorluk ve temaya göre seçilmiş binlerce Lichess bulmacası.","آلاف ألغاز Lichess المختارة حسب الصعوبة والموضوع.","कठिनाई और थीम के अनुसार चुनी गई हजारों Lichess पहेलियाँ।"],
  "Clique em Puzzle aleatório para começar a resolver exercícios da biblioteca local.": ["Click Random puzzle to start solving exercises from the local library.","Clique em Puzzle aleatório para começar a resolver exercícios da biblioteca local.","Haz clic en Problema aleatorio para empezar a resolver ejercicios de la biblioteca local.","Cliquez sur Problème aléatoire pour commencer à résoudre des exercices de la bibliothèque locale.","Klicke auf Zufälliges Puzzle, um Aufgaben aus der lokalen Bibliothek zu lösen.","Fai clic su Puzzle casuale per iniziare a risolvere gli esercizi della libreria locale.","Klik op Willekeurige puzzel om oefeningen uit de lokale bibliotheek op te lossen.","Нажмите «Случайная задача», чтобы начать решать задачи из локальной библиотеки.","点击“随机谜题”开始练习本地题库。","「ランダムパズル」を押してローカルライブラリの問題を解きましょう。","무작위 퍼즐을 눌러 로컬 라이브러리의 문제를 풀어보세요.","Yerel kütüphanedeki bulmacaları çözmek için Rastgele bulmaca'ya tıklayın.","انقر على لغز عشوائي لبدء حل التمارين من المكتبة المحلية.","स्थानीय लाइब्रेरी से अभ्यास शुरू करने के लिए यादृच्छिक पहेली पर क्लिक करें।"],
  "Não há puzzles para esses filtros. Escolha outro tema ou dificuldade.": ["No puzzles match these filters. Choose another theme or difficulty.","Não há puzzles para esses filtros. Escolha outro tema ou dificuldade.","No hay problemas con estos filtros. Elige otro tema o dificultad.","Aucun puzzle ne correspond à ces filtres. Choisissez un autre thème ou niveau.","Keine Puzzles für diese Filter. Wähle ein anderes Thema oder eine andere Schwierigkeit.","Nessun puzzle corrisponde a questi filtri. Scegli un altro tema o difficoltà.","Geen puzzels voor deze filters. Kies een ander thema of niveau.","Нет задач для этих фильтров. Выберите другую тему или сложность.","没有符合这些筛选条件的谜题。请选择其他主题或难度。","この条件に合うパズルはありません。別のテーマや難易度を選んでください。","이 필터에 맞는 퍼즐이 없습니다. 다른 테마나 난이도를 선택하세요.","Bu filtrelere uygun bulmaca yok. Başka bir tema veya zorluk seçin.","لا توجد ألغاز بهذه المرشحات. اختر موضوعًا أو مستوى صعوبة آخر.","इन फ़िल्टरों से कोई पहेली नहीं मिली। दूसरी थीम या कठिनाई चुनें।"],
  "Não foi possível abrir a biblioteca local de puzzles. Tente novamente.": ["Could not open the local puzzle library. Try again.","Não foi possível abrir a biblioteca local de puzzles. Tente novamente.","No se pudo abrir la biblioteca local de problemas. Inténtalo de nuevo.","Impossible d’ouvrir la bibliothèque locale de puzzles. Réessayez.","Die lokale Puzzle-Bibliothek konnte nicht geöffnet werden. Versuche es erneut.","Impossibile aprire la libreria locale dei puzzle. Riprova.","De lokale puzzelbibliotheek kon niet worden geopend. Probeer het opnieuw.","Не удалось открыть локальную библиотеку задач. Попробуйте ещё раз.","无法打开本地谜题库。请重试。","ローカルパズルライブラリを開けませんでした。もう一度お試しください。","로컬 퍼즐 라이브러리를 열 수 없습니다. 다시 시도하세요.","Yerel bulmaca kütüphanesi açılamadı. Tekrar deneyin.","تعذر فتح مكتبة الألغاز المحلية. حاول مرة أخرى.","स्थानीय पहेली लाइब्रेरी नहीं खुल सकी। फिर कोशिश करें।"],

});

const partialKeys = Object.keys(MESSAGES).filter(key => key.length > 3 && key !== 'Melhor').sort((a, b) => b.length - a.length);
const englishReviewPatterns = [
  [/Revisão concluída · profundidade (\d+)/g, 'Review complete · depth $1'],
  [/Revisão salva · profundidade (\d+|—)/g, 'Saved review · depth $1'],
  [/Avaliando (\d+) de (\d+) posições…/g, 'Evaluating $1 of $2 positions…'],
  [/ · profundidade /g, ' · depth '],
  [/(\d+) de 3 vidas/g, '$1 of 3 lives'],
  [/(\d+) de (\d+) resolvidos/g, '$1 of $2 solved'],
  [/\b1 vidas\b/g, '1 life'],
  [/(\d+) vidas/g, '$1 lives'],
  [/ das brancas/g, ' for White'],
  [/ das pretas/g, ' for Black'],
];

function languageIndex() {
  const index = CODES.indexOf(activeLanguage);
  return index < 0 ? 0 : index;
}

export function translate(value) {
  if (typeof value !== 'string' || !value) return value;
  const index = languageIndex();
  const trimmed = value.trim();
  if (!trimmed) return value;
  const leading = value.match(/^\s*/)?.[0] ?? '';
  const trailing = value.match(/\s*$/)?.[0] ?? '';
  const exact = MESSAGES[trimmed];
  if (exact) return leading + (exact[index] || exact[0]) + trailing;

  let output = value;
  if (index === 0 && /^[a-h][1-8], Rei /.test(output)) output = output.replace(', Rei ', ', King ');
  if (index === 0) {
    for (const [pattern, replacement] of englishReviewPatterns) output = output.replace(pattern, replacement);
  }
  for (const key of partialKeys) {
    if (!output.includes(key)) continue;
    const replacement = MESSAGES[key][index] || MESSAGES[key][0];
    output = output.split(key).join(replacement);
  }
  return output;
}

function applyNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const current = node.nodeValue ?? '';
    if (!textSources.has(node) || textRendered.get(node) !== current) textSources.set(node, current);
    const next = translate(textSources.get(node));
    if (next !== current) {
      node.nodeValue = next;
      textRendered.set(node, next);
    } else {
      textRendered.set(node, current);
    }
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_NODE) return;

  if (node.nodeType === Node.ELEMENT_NODE) {
    let sources = attributeSources.get(node);
    if (!sources) {
      sources = new Map();
      attributeSources.set(node, sources);
    }
    let rendered = attributeRendered.get(node);
    if (!rendered) {
      rendered = new Map();
      attributeRendered.set(node, rendered);
    }
    for (const name of trackedAttributes) {
      if (!node.hasAttribute(name)) continue;
      const current = node.getAttribute(name);
      if (!sources.has(name) || rendered.get(name) !== current) sources.set(name, current);
      const next = translate(sources.get(name));
      if (next !== current) node.setAttribute(name, next);
      rendered.set(name, next);
    }
  }
  for (const child of node.childNodes) applyNode(child);
}

let observer;

export function setLanguage(code) {
  activeLanguage = CODES.includes(code) ? code : 'en';
  document.documentElement.lang = activeLanguage;
  document.documentElement.dir = activeLanguage === 'ar' ? 'rtl' : 'ltr';
  try { localStorage.setItem('move-by-move/language', activeLanguage); } catch { /* Storage is optional. */ }
  document.title = translate('Move by Move — Chess Analysis');
  applyNode(document.documentElement);
  return activeLanguage;
}

export function getLanguage() {
  return activeLanguage;
}

export function hasSavedLanguage() {
  try { return CODES.includes(localStorage.getItem('move-by-move/language')); } catch { return false; }
}

export function initLanguage() {
  let saved = null;
  try { saved = localStorage.getItem('move-by-move/language'); } catch { /* Storage is optional. */ }
  activeLanguage = CODES.includes(saved) ? saved : 'en';
  document.documentElement.lang = activeLanguage;
  document.documentElement.dir = activeLanguage === 'ar' ? 'rtl' : 'ltr';
  document.title = translate('Move by Move — Chess Analysis');
  applyNode(document.documentElement);
  if (!observer) {
    observer = new MutationObserver(records => {
      for (const record of records) {
        if (record.type === 'characterData') applyNode(record.target);
        for (const node of record.addedNodes ?? []) applyNode(node);
        if (record.type === 'attributes') applyNode(record.target);
      }
    });
    observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: trackedAttributes });
  }
  return { language: activeLanguage, saved: Boolean(saved && CODES.includes(saved)) };
}

export function languageOptions() {
  return LANGUAGES.map(language => ({ ...language }));
}
