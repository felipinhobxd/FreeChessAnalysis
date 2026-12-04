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
  "Uma ou mais avaliações foram limitadas pelo Stockfish.": ["One or more evaluations were bounded by Stockfish.","Uma ou mais avaliações foram limitadas pelo Stockfish.","Una o más evaluaciones fueron limitadas por Stockfish.","Une ou plusieurs évaluations ont été limitées par Stockfish.","Eine oder mehrere Bewertungen wurden von Stockfish begrenzt.","Una o più valutazioni sono state limitate da Stockfish.","Een of meer evaluaties zijn door Stockfish begrensd.","Одна или несколько оценок были ограничены Stockfish.","Stockfish 对一项或多项评估返回了边界值。","Stockfish によって 1 つ以上の評価が境界値に制限されました。","Stockfish가 하나 이상의 평가에 경계값을 반환했습니다.","Bir veya daha fazla değerlendirme Stockfish tarafından sınırlandırıldı.","قام Stockfish بإرجاع حدّ لتقييم واحد أو أكثر.","Stockfish ने एक या अधिक मूल्यांकनों के लिए सीमित मान लौटाया।"],
  "O Stockfish retornou um limite de avaliação, não um valor exato. Este lance ficou sem classificação para evitar uma conclusão incorreta.": ["Stockfish returned an evaluation bound, not an exact value. This move was left unclassified to avoid an unreliable conclusion.","O Stockfish retornou um limite de avaliação, não um valor exato. Este lance ficou sem classificação para evitar uma conclusão incorreta.","Stockfish devolvió un límite de evaluación, no un valor exacto. Esta jugada quedó sin clasificar para evitar una conclusión poco fiable.","Stockfish a renvoyé une borne d’évaluation, pas une valeur exacte. Ce coup n’a pas été classé afin d’éviter une conclusion peu fiable.","Stockfish lieferte eine Bewertungsgrenze statt eines exakten Werts. Dieser Zug wurde nicht klassifiziert, um eine unzuverlässige Schlussfolgerung zu vermeiden.","Stockfish ha restituito un limite di valutazione, non un valore esatto. Questa mossa non è stata classificata per evitare conclusioni inaffidabili.","Stockfish gaf een evaluatiegrens terug, geen exacte waarde. Deze zet is niet geclassificeerd om een onbetrouwbare conclusie te voorkomen.","Stockfish вернул границу оценки, а не точное значение. Ход оставлен без классификации, чтобы избежать ненадёжного вывода.","Stockfish 返回的是评估边界，而不是精确值。为避免得出不可靠的结论，此步未进行分类。","Stockfish は正確な値ではなく評価の境界値を返しました。不確かな結論を避けるため、この手は分類されていません。","Stockfish가 정확한 값이 아닌 평가 경계값을 반환했습니다. 신뢰할 수 없는 결론을 피하기 위해 이 수는 분류하지 않았습니다.","Stockfish kesin bir değer değil, değerlendirme sınırı döndürdü. Güvenilmez bir sonuca varmamak için bu hamle sınıflandırılmadı.","أعاد Stockfish حدًا للتقييم وليس قيمة دقيقة. لم تُصنّف هذه النقلة لتجنب استنتاج غير موثوق.","Stockfish ने सटीक मान के बजाय मूल्यांकन की सीमा दी। अविश्वसनीय निष्कर्ष से बचने के लिए इस चाल का वर्गीकरण नहीं किया गया।"],
  "Quando surgir uma sequência para ganhar material, calcule também as melhores respostas e possíveis recapturas.": ["Whenever a sequence can win material, calculate the strongest replies and possible recaptures as well.","Quando surgir uma sequência para ganhar material, calcule também as melhores respostas e possíveis recapturas.","Cuando una secuencia pueda ganar material, calcula también las mejores respuestas y posibles recapturas.","Lorsqu’une séquence permet de gagner du matériel, calculez aussi les meilleures réponses et les reprises possibles.","Wenn eine Kombination Material gewinnen kann, berechne auch die stärksten Antworten und möglichen Rückschläge.","Quando una sequenza può guadagnare materiale, calcola anche le migliori risposte e le possibili ricatture.","Als een combinatie materiaal kan winnen, reken dan ook de sterkste reacties en mogelijke terugslaan door.","Если комбинация позволяет выиграть материал, рассчитайте также лучшие ответы и возможные взятия в ответ.","如果有机会通过组合赢得子力，也要计算对手的最佳应对和可能的回吃。","駒得につながる手順がある場合は、最善の応手や取り返される可能性も計算しましょう。","기물을 얻는 수순이 있다면 상대의 최선의 응수와 재탈환 가능성도 계산하세요.","Materyal kazandıran bir dizi varsa en iyi yanıtları ve olası geri alışları da hesaplayın.","عندما توجد سلسلة تكسب مادة، احسب أيضًا أفضل ردود الخصم وإمكانية استعادة القطعة.","जब कोई संयोजन सामग्री जीत सकता हो, तो सबसे अच्छे जवाब और संभावित वापसी की चालें भी गणना करें।"],
  "Ganho de material": ["Material gain","Ganho de material","Ganancia de material","Gain de matériel","Materialgewinn","Guadagno di materiale","Materiaalwinst","Выигрыш материала","得子","駒得","기물 획득","Materyal kazanımı","كسب المادة","सामग्री की बढ़त"],
  "Tática forçada": ["Forcing tactic","Tática forçada","Táctica forzada","Tactique forcée","Erzwungene Taktik","Tattica forzante","Geforceerde tactiek","Форсированная тактика","强制战术","強制戦術","강제 전술","Zorlayıcı taktik","تكتيك إجباري","जबरन रणनीति"],
  "Imprecisões": ["Inaccuracies","Imprecisões","Imprecisiones","Imprécisions","Ungenauigkeiten","Imprecisioni","Onnauwkeurigheden","Неточности","不精确","不正確","부정확한 수","Hatalar","عدم الدقة","अशुद्धियाँ"],
  "Erros": ["Mistakes","Erros","Errores","Erreurs","Fehler","Errori","Fouten","Ошибки","错误","ミス","실수","Hatalar","أخطاء","गलतियाँ"],
  "Erros graves": ["Blunders","Erros graves","Errores graves","Gaffes","Große Fehler","Gravi errori","Grove fouten","Грубые ошибки","严重错误","重大なミス","큰 실수","Büyük hatalar","أخطاء فادحة","गंभीर गलतियाँ"],
  "Oportunidades perdidas": ["Missed opportunities","Oportunidades perdidas","Oportunidades perdidas","Occasions manquées","Verpasste Chancen","Occasioni mancate","Gemiste kansen","Упущенные возможности","错失机会","見逃したチャンス","놓친 기회","Kaçırılan fırsatlar","فرص ضائعة","छूटे हुए अवसर"],
  "Foco de treino desta partida": ["Training focus from this game","Foco de treino desta partida","Enfoque de entrenamiento de esta partida","Axe de travail de cette partie","Trainingsschwerpunkt dieser Partie","Obiettivo di allenamento di questa partita","Trainingspunt uit deze partij","Цель тренировки по этой партии","本局训练重点","この対局の練習ポイント","이번 대국의 훈련 초점","Bu oyunun çalışma odağı","محور التدريب من هذه المباراة","इस खेल का अभ्यास लक्ष्य"],
  "Padrões calculados apenas com os lances avaliados desta partida.": ["Patterns are based only on the moves assessed in this game.","Padrões calculados apenas com os lances avaliados desta partida.","Patrones calculados solo a partir de las jugadas evaluadas de esta partida.","Les tendances sont calculées uniquement à partir des coups évalués de cette partie.","Muster werden nur aus den bewerteten Zügen dieser Partie berechnet.","Gli schemi sono calcolati solo sulle mosse valutate in questa partita.","Patronen worden alleen berekend op basis van de beoordeelde zetten in deze partij.","Закономерности рассчитаны только по оценённым ходам этой партии.","模式仅根据本局已评估的着法计算。","パターンは、この対局で評価された手のみから算出します。","패턴은 이 대국에서 평가된 수만으로 계산됩니다.","Örüntüler yalnızca bu oyunda değerlendirilen hamlelerden hesaplanır.","تُحسب الأنماط اعتمادًا على النقلات التي جرى تقييمها في هذه المباراة فقط.","पैटर्न केवल इस खेल में मूल्यांकित चालों के आधार पर निकाले गए हैं।"],
  "decisões avaliadas": ["decisions assessed","decisões avaliadas","decisiones evaluadas","décisions évaluées","bewertete Entscheidungen","decisioni valutate","beoordeelde beslissingen","оценённых решений","个已评估的决策","評価した判断","평가된 의사결정","değerlendirilen karar","قرارات تم تقييمها","मूल्यांकित निर्णय"],
  "imprecisões ou erros": ["inaccuracies or errors","imprecisões ou erros","imprecisiones o errores","imprécisions ou erreurs","Ungenauigkeiten oder Fehler","imprecisioni o errori","onnauwkeurigheden of fouten","неточностей или ошибок","次不精确或错误","回の不正確またはミス","번의 부정확한 수 또는 실수","hatalı veya yanlış hamle","حالات عدم الدقة أو الأخطاء","गलतियाँ या अशुद्धियाँ"],
  "Ainda não há decisões suficientes para detectar um padrão confiável.": ["There are not enough decisions to identify a reliable pattern yet.","Ainda não há decisões suficientes para detectar um padrão confiável.","Aún no hay suficientes decisiones para detectar un patrón fiable.","Pas encore assez de décisions pour dégager une tendance fiable.","Noch nicht genügend Entscheidungen für ein verlässliches Muster.","Non ci sono ancora abbastanza decisioni per individuare uno schema affidabile.","Nog niet genoeg beslissingen om een betrouwbaar patroon vast te stellen.","Пока недостаточно решений, чтобы выявить надёжную закономерность.","决策数量不足，暂时无法识别可靠模式。","信頼できる傾向を特定するには、まだ判断数が足りません。","신뢰할 수 있는 패턴을 찾기에는 아직 판단 수가 부족합니다.","Güvenilir bir örüntü belirlemek için henüz yeterli karar yok.","لا توجد قرارات كافية بعد لاكتشاف نمط موثوق.","विश्वसनीय पैटर्न पहचानने के लिए अभी पर्याप्त निर्णय नहीं हैं।"],
  "Padrão recorrente": ["Recurring pattern","Padrão recorrente","Patrón recurrente","Tendance récurrente","Wiederkehrendes Muster","Schema ricorrente","Terugkerend patroon","Повторяющаяся закономерность","重复出现的模式","繰り返し現れる傾向","반복되는 패턴","Tekrarlayan örüntü","نمط متكرر","बार-बार दिखने वाला पैटर्न"],
  "Fase com mais erros nesta partida": ["Phase with the most errors in this game","Fase com mais erros nesta partida","Fase con más errores en esta partida","Phase avec le plus d’erreurs dans cette partie","Phase mit den meisten Fehlern in dieser Partie","Fase con più errori in questa partita","Fase met de meeste fouten in deze partij","Этап с наибольшим числом ошибок в этой партии","本局错误最多的阶段","この対局で最もミスが多かった段階","이 대국에서 실수가 가장 많았던 단계","Bu oyunda en çok hatanın yapıldığı aşama","المرحلة التي شهدت أكبر عدد من الأخطاء في هذه المباراة","इस खेल में सबसे अधिक गलतियों वाला चरण"],
  "Categoria de erro mais frequente": ["Most frequent error category","Categoria de erro mais frequente","Categoría de error más frecuente","Catégorie d’erreur la plus fréquente","Häufigste Fehlerkategorie","Categoria di errore più frequente","Meest voorkomende foutcategorie","Самая частая категория ошибок","最常见的错误类别","最も多かったミスの種類","가장 자주 나타난 실수 유형","En sık görülen hata türü","فئة الخطأ الأكثر شيوعًا","सबसे आम गलती की श्रेणी"],
  "Não apareceu um padrão recorrente claro nesta partida.": ["No clear recurring pattern appeared in this game.","Não apareceu um padrão recorrente claro nesta partida.","No apareció un patrón recurrente claro en esta partida.","Aucune tendance récurrente claire n’apparaît dans cette partie.","In dieser Partie zeigte sich kein klares wiederkehrendes Muster.","In questa partita non è emerso uno schema ricorrente chiaro.","In deze partij kwam geen duidelijk terugkerend patroon naar voren.","В этой партии не выявлено явной повторяющейся закономерности.","本局没有出现明显的重复模式。","この対局では、明確な繰り返し傾向は見られませんでした。","이 대국에서는 뚜렷한 반복 패턴이 나타나지 않았습니다.","Bu oyunda belirgin bir tekrarlayan örüntü görülmedi.","لم يظهر نمط متكرر واضح في هذه المباراة.","इस खेल में कोई स्पष्ट दोहराया जाने वाला पैटर्न नहीं मिला।"],
  "Maior perda de pontos esperados": ["Largest expected-points loss","Maior perda de pontos esperados","Mayor pérdida de puntos esperados","Plus grande perte de points attendus","Größter Verlust an Erwartungspunkten","Maggiore perdita di punti attesi","Grootste verlies aan verwachte punten","Наибольшая потеря ожидаемых очков","预期得分损失最大的一步","期待得点の損失が最も大きい手","기대 점수 손실이 가장 큰 수","Beklenen puan kaybının en yüksek olduğu hamle","أكبر خسارة في النقاط المتوقعة","अपेक्षित अंकों का सबसे बड़ा नुकसान"],
  "Ver lance": ["View move","Ver lance","Ver jugada","Voir le coup","Zug ansehen","Vedi mossa","Bekijk zet","Посмотреть ход","查看着法","手を見る","수 보기","Hamleyi gör","عرض النقلة","चाल देखें"],
  "Garfo": ["Fork","Garfo","Horquilla","Fourchette","Gabel","Forchetta","Vork","Вилка","捉双","フォーク","포크","Çatal","شوكة","दोहरा हमला"],
  "Cravada": ["Pin","Cravada","Clavada","Clouage","Fesselung","Inchiodatura","Penning","Связка","牵制","ピン","핀","Açmaz","تثبيت","पिन"],
  "Espeto": ["Skewer","Espeto","Enfilada","Enfilade","Spieß","Infilata","Penning langs achter","Сквозной удар","串击","スキュア","스큐어","Şiş","هجوم مزدوج خلفي","स्क्यूअर"],
  "Ataque descoberto": ["Discovered attack","Ataque descoberto","Ataque descubierto","Attaque à la découverte","Abzugangriff","Attacco scoperto","Ontdekte aanval","Вскрытое нападение","闪击","ディスカバードアタック","디스커버드 어택","Açmaz açma saldırısı","هجوم مكتشف","खुला हमला"],
  "Remoção do defensor": ["Removal of the defender","Remoção do defensor","Eliminación del defensor","Élimination du défenseur","Beseitigung des Verteidigers","Eliminazione del difensore","Uitschakelen van de verdediger","Устранение защитника","消除防守者","守備駒の排除","수비수 제거","Savunucuyu ortadan kaldırma","إزالة المدافع","रक्षक को हटाना"],
  "Desvio do defensor": ["Deflection","Desvio do defensor","Desviación del defensor","Déviation du défenseur","Ablenkung des Verteidigers","Deviazione del difensore","Afleiding van de verdediger","Отвлечение защитника","引离防守者","ディフレクション","수비수 유인","Savunucuyu saptırma","إبعاد المدافع","रक्षक को भटकाना"],
  "Atração": ["Attraction","Atração","Atracción","Attraction","Ablenkung","Attrazione","Aantrekking","Привлечение","引诱","誘引","유인","Cezbetme","استدراج","आकर्षण"],
  "Peça presa": ["Trapped piece","Peça presa","Pieza atrapada","Pièce piégée","Gefangene Figur","Pezzo intrappolato","Ingesloten stuk","Запертая фигура","困住的棋子","閉じ込められた駒","갇힌 기물","Kapana kısılmış taş","قطعة محاصرة","फँसा हुआ मोहरा"],
  "Mate perdido": ["Missed mate","Mate perdido","Mate desaprovechado","Mat manqué","Matt verpasst","Matto mancato","Gemiste mat","Упущенный мат","错失将杀","逃したメイト","놓친 체크메이트","Kaçırılan mat","كش مات فائت","छूटा हुआ मात"],
  "Peça pendurada": ["Hanging piece","Peça pendurada","Pieza colgada","Pièce en prise","Eingestellte Figur","Pezzo in presa","Onverdedigd stuk","Подвешенная фигура","悬子","タダ取りの駒","걸린 기물","Boştaki taş","قطعة غير محمية","असुरक्षित मोहरा"],
  "Vantagem não convertida": ["Unconverted advantage","Vantagem não convertida","Ventaja no convertida","Avantage non converti","Nicht verwerteter Vorteil","Vantaggio non convertito","Niet verzilverde voorsprong","Нереализованное преимущество","未能转化的优势","活かせなかった優勢","살리지 못한 우세","Değerlendirilemeyen üstünlük","أفضلية لم تُحوّل إلى فوز","लाभ को जीत में नहीं बदलना"],
  "Meio-jogo": ["Middlegame","Meio-jogo","Medio juego","Milieu de jeu","Mittelspiel","Mediogioco","Middenspel","Миттельшпиль","中局","中盤","미들게임","Orta oyun","وسط اللعب","मध्य खेल"],
  "Antes de confirmar um lance, procure ataques duplos contra o rei, a dama e outras peças importantes.": ["Before committing to a move, look for double attacks against the king, queen and other important pieces.","Antes de confirmar um lance, procure ataques duplos contra o rei, a dama e outras peças importantes.","Antes de confirmar una jugada, busca ataques dobles contra el rey, la dama y otras piezas importantes.","Avant de jouer, recherchez les attaques doubles contre le roi, la dame et les autres pièces importantes.","Prüfe vor jedem Zug auf Doppelangriffe gegen König, Dame und andere wichtige Figuren.","Prima di confermare una mossa, cerca attacchi doppi contro re, donna e altri pezzi importanti.","Zoek vóór je een zet doet naar dubbele aanvallen op koning, dame en andere belangrijke stukken.","Перед ходом ищите двойные удары по королю, ферзю и другим важным фигурам.","落子前，先检查是否有针对王、后及其他重要棋子的双重攻击。","着手を決める前に、キングやクイーン、重要な駒への両取りを探しましょう。","수를 확정하기 전에 킹, 퀸 및 다른 주요 기물을 동시에 공격하는 수가 있는지 확인하세요.","Hamleyi kesinleştirmeden önce şah, vezir ve diğer önemli taşlara yönelik çatal saldırıları arayın.","قبل تثبيت النقلة، ابحث عن الهجمات المزدوجة على الملك والوزير والقطع المهمة الأخرى.","चाल तय करने से पहले राजा, वज़ीर और अन्य महत्वपूर्ण मोहरों पर दोहरे हमले देखें।"],
  "Confira as peças alinhadas atrás de uma peça atacada e se ela pode realmente se mover.": ["Check the pieces lined up behind an attacked piece and whether it can safely move.","Confira as peças alinhadas atrás de uma peça atacada e se ela pode realmente se mover.","Revisa las piezas alineadas detrás de una pieza atacada y si realmente puede moverse.","Vérifiez les pièces alignées derrière une pièce attaquée et si elle peut réellement bouger.","Prüfe die Figuren hinter einer angegriffenen Figur und ob diese sich wirklich bewegen darf.","Controlla i pezzi allineati dietro un pezzo attaccato e se può davvero muoversi.","Controleer welke stukken achter een aangevallen stuk staan en of het veilig kan wegzetten.","Проверяйте фигуры за атакованной фигурой и возможность безопасно её переместить.","检查被攻击棋子后方是否还有其他棋子，以及它能否安全移动。","攻撃された駒の後ろに並ぶ駒を確認し、その駒が本当に動けるか考えましょう。","공격받는 기물 뒤에 어떤 기물이 정렬되어 있는지, 안전하게 움직일 수 있는지 확인하세요.","Saldırı altındaki taşın arkasında sıralanan taşları ve güvenle hareket edip edemeyeceğini kontrol edin.","تحقق من القطع المصطفة خلف القطعة المهاجمة وما إذا كان يمكنها التحرك بأمان.","हमला झेल रहे मोहरे के पीछे मौजूद मोहरों को देखें और जाँचें कि वह सुरक्षित रूप से हट सकता है या नहीं।"],
  "Observe se uma peça valiosa está atrás da peça que você está atacando.": ["Check whether a valuable piece is behind the piece you are attacking.","Observe se uma peça valiosa está atrás da peça que você está atacando.","Comprueba si hay una pieza valiosa detrás de la pieza que estás atacando.","Vérifiez si une pièce de valeur se trouve derrière la pièce que vous attaquez.","Prüfe, ob hinter der angegriffenen Figur eine wertvollere Figur steht.","Controlla se dietro il pezzo che attacchi si trova un pezzo di maggior valore.","Kijk of er achter het aangevallen stuk een waardevoller stuk staat.","Проверяйте, не стоит ли за атакуемой фигурой более ценная фигура.","检查被攻击棋子的后方是否有更有价值的棋子。","攻撃している駒の後ろに、より価値の高い駒がないか確認しましょう。","공격하는 기물 뒤에 더 가치 있는 기물이 있는지 확인하세요.","Saldırdığınız taşın arkasında daha değerli bir taş olup olmadığını kontrol edin.","تحقق مما إذا كانت هناك قطعة ثمينة خلف القطعة التي تهاجمها.","जाँचें कि जिस मोहरे पर आप हमला कर रहे हैं, उसके पीछे कोई अधिक मूल्यवान मोहरा तो नहीं है।"],
  "Antes de mover uma peça, confira quais linhas de ataque ela está bloqueando.": ["Before moving a piece, check which lines of attack it is blocking.","Antes de mover uma peça, confira quais linhas de ataque ela está bloqueando.","Antes de mover una pieza, revisa qué líneas de ataque está bloqueando.","Avant de déplacer une pièce, vérifiez quelles lignes d’attaque elle bloque.","Prüfe vor dem Ziehen einer Figur, welche Angriffslinien sie blockiert.","Prima di muovere un pezzo, controlla quali linee d'attacco sta bloccando.","Controleer voordat je een stuk verplaatst welke aanvalslijnen het blokkeert.","Перед ходом фигуры проверьте, какие линии атаки она перекрывает.","移动棋子前，检查它当前挡住了哪些攻击线路。","駒を動かす前に、その駒がどの攻撃ラインを塞いでいるか確認しましょう。","기물을 움직이기 전에 그 기물이 어떤 공격선을 막고 있는지 확인하세요.","Bir taşı hareket ettirmeden önce hangi saldırı hatlarını kapattığını kontrol edin.","قبل تحريك قطعة، تحقق من خطوط الهجوم التي تحجبها.","मोहरा चलाने से पहले देखें कि वह किन आक्रमण पंक्तियों को रोक रहा है।"],
  "Conte os defensores reais da peça importante antes de capturar ou trocar.": ["Count the actual defenders of an important piece before capturing or trading.","Conte os defensores reais da peça importante antes de capturar ou trocar.","Cuenta los defensores reales de una pieza importante antes de capturar o cambiar.","Comptez les défenseurs réels d’une pièce importante avant de prendre ou d’échanger.","Zähle vor einem Schlagabtausch die tatsächlichen Verteidiger einer wichtigen Figur.","Conta i difensori effettivi di un pezzo importante prima di catturare o cambiare.","Tel de daadwerkelijke verdedigers van een belangrijk stuk voordat je slaat of ruilt.","Считайте реальных защитников важной фигуры перед взятием или разменом.","吃子或交换前，先数清重要棋子实际有多少防守者。","駒を取ったり交換したりする前に、重要な駒を守る駒の数を数えましょう。","잡거나 교환하기 전에 중요한 기물을 실제로 지키는 수비 기물을 세어 보세요.","Almadan veya değişmeden önce önemli bir taşın gerçek savunucularını sayın.","احسب المدافعين الفعليين عن القطعة المهمة قبل الأخذ أو التبادل.","किसी महत्वपूर्ण मोहरे को लेने या बदलने से पहले उसके वास्तविक रक्षकों की संख्या गिनें।"],
  "Procure ameaças que possam afastar o único defensor de uma peça importante.": ["Look for threats that can draw the only defender away from an important piece.","Procure ameaças que possam afastar o único defensor de uma peça importante.","Busca amenazas que puedan alejar al único defensor de una pieza importante.","Recherchez les menaces qui peuvent éloigner l’unique défenseur d’une pièce importante.","Suche nach Drohungen, die den einzigen Verteidiger einer wichtigen Figur weglocken.","Cerca minacce che possano allontanare l'unico difensore di un pezzo importante.","Zoek naar dreigingen die de enige verdediger van een belangrijk stuk kunnen weglokken.","Ищите угрозы, способные отвлечь единственного защитника важной фигуры.","寻找能够引开重要棋子唯一防守者的威胁。","重要な駒を守る唯一の駒をそらす手を探しましょう。","중요한 기물의 유일한 수비수를 다른 곳으로 유인하는 위협을 찾아보세요.","Önemli bir taşın tek savunucusunu uzaklaştırabilecek tehditleri arayın.","ابحث عن تهديدات يمكنها إبعاد المدافع الوحيد عن قطعة مهمة.","ऐसी धमकियाँ खोजें जो किसी महत्वपूर्ण मोहरे के एकमात्र रक्षक को हटा दें।"],
  "Confira se uma resposta forçada pode atrair uma peça adversária para uma casa vulnerável.": ["Check whether a forced reply can lure an enemy piece onto a vulnerable square.","Confira se uma resposta forçada pode atrair uma peça adversária para uma casa vulnerável.","Comprueba si una respuesta forzada puede atraer una pieza enemiga a una casilla vulnerable.","Vérifiez si une réponse forcée peut attirer une pièce adverse sur une case vulnérable.","Prüfe, ob eine erzwungene Antwort eine gegnerische Figur auf ein verwundbares Feld lockt.","Controlla se una risposta forzata può attirare un pezzo avversario su una casa vulnerabile.","Controleer of een gedwongen antwoord een vijandelijk stuk naar een kwetsbaar veld lokt.","Проверьте, может ли вынужденный ответ заманить фигуру соперника на уязвимое поле.","检查是否能通过强制应对将对方棋子引到脆弱的格子。","強制的な応手によって相手の駒を弱いマスへ誘い込めないか確認しましょう。","강제 응수로 상대 기물을 취약한 칸으로 유인할 수 있는지 확인하세요.","Zorunlu bir yanıtın rakip taşı savunmasız bir kareye çekip çekemeyeceğini kontrol edin.","تحقق مما إذا كان الرد الإجباري قد يستدرج قطعة الخصم إلى مربع ضعيف.","जाँचें कि क्या मजबूर जवाब से विरोधी मोहरे को कमज़ोर खाने पर लाया जा सकता है।"],
  "Observe as rotas de fuga das peças e identifique quando uma delas não tem casas seguras.": ["Watch the escape routes of pieces and spot when one has no safe squares.","Observe as rotas de fuga das peças e identifique quando uma delas não tem casas seguras.","Observa las rutas de escape de las piezas e identifica cuándo una no tiene casillas seguras.","Observez les voies de fuite des pièces et repérez celles qui n’ont aucune case sûre.","Achte auf Fluchtfelder und erkenne, wenn eine Figur kein sicheres Feld hat.","Osserva le vie di fuga dei pezzi e individua quando uno non ha case sicure.","Let op vluchtvelden en herken wanneer een stuk geen veilig veld heeft.","Следите за путями отхода фигур и замечайте, когда у них нет безопасных полей.","留意棋子的逃跑路线，判断它是否没有安全的落脚点。","駒の逃げ道を確認し、安全なマスがない駒を見つけましょう。","기물의 탈출 경로를 살피고 안전한 칸이 없는 기물을 찾아보세요.","Taşların kaçış yollarını izleyin ve güvenli karesi kalmayanları belirleyin.","راقب مسارات هروب القطع وحدد متى لا تملك أي مربع آمن.","मोहरों के बचने के रास्ते देखें और पहचानें कि किसके पास सुरक्षित घर नहीं है।"],
  "Quando houver uma posição favorável, procure xeques forçados e possíveis sequências de mate antes de jogar.": ["When you have an advantage, look for forcing checks and mating sequences before moving.","Quando houver uma posição favorável, procure xeques forçados e possíveis sequências de mate antes de jogar.","Cuando tengas ventaja, busca jaques forzados y posibles secuencias de mate antes de mover.","Lorsque vous avez l’avantage, cherchez les échecs forcés et les séquences de mat avant de jouer.","Wenn du besser stehst, suche vor dem Zug nach erzwungenen Schachs und Mattkombinationen.","Quando hai una posizione favorevole, cerca scacchi forzanti e sequenze di matto prima di muovere.","Zoek bij voordeel eerst naar geforceerde schaakzetten en matcombinaties.","Имея преимущество, ищите форсированные шахи и варианты мата перед ходом.","局面占优时，走棋前先寻找强制将军和将杀路线。","優勢の局面では、指す前に強制チェックや詰みの手順を探しましょう。","유리한 국면에서는 착수 전에 강제 체크와 메이트 수순을 찾아보세요.","Avantajlı konumdayken hamle yapmadan önce zorlayıcı şahları ve mat dizilerini arayın.","عندما تكون في وضع أفضل، ابحث عن كشّات إجبارية وتسلسلات كش مات قبل اللعب.","बढ़त होने पर चाल चलने से पहले जबरन शह और मात की चालें खोजें।"],
  "Antes de jogar, confira quais peças suas ficarão sem defesa ou poderão ser capturadas.": ["Before moving, check which of your pieces will be left undefended or could be captured.","Antes de jogar, confira quais peças suas ficarão sem defesa ou poderão ser capturadas.","Antes de mover, comprueba qué piezas tuyas quedarán indefensas o podrán ser capturadas.","Avant de jouer, vérifiez quelles pièces resteront sans défense ou pourront être prises.","Prüfe vor dem Zug, welche deiner Figuren ungedeckt bleiben oder geschlagen werden können.","Prima di muovere, controlla quali tuoi pezzi resteranno indifesi o potranno essere catturati.","Controleer vóór je zet welke stukken ongedekt blijven of geslagen kunnen worden.","Перед ходом проверьте, какие ваши фигуры останутся без защиты или могут быть взяты.","走棋前检查哪些己方棋子会失去保护或可能被吃掉。","指す前に、守りがなくなる駒や取られる可能性のある駒を確認しましょう。","두기 전에 수비가 사라지거나 잡힐 수 있는 내 기물이 있는지 확인하세요.","Hamleden önce hangi taşlarınızın savunmasız kalacağını veya alınabileceğini kontrol edin.","قبل اللعب، تحقق من القطع التي ستبقى بلا دفاع أو قد تتعرض للأخذ.","चलने से पहले देखें कि आपके कौन-से मोहरे बिना रक्षा के रह जाएँगे या पकड़े जा सकते हैं।"],
  "Quando estiver melhor, procure simplificar sem permitir contra-jogo ou perder material.": ["When you are better, simplify without allowing counterplay or dropping material.","Quando estiver melhor, procure simplificar sem permitir contra-jogo ou perder material.","Cuando estés mejor, simplifica sin permitir contrajuego ni perder material.","Lorsque vous avez l’avantage, simplifiez sans laisser de contre-jeu ni perdre de matériel.","Wenn du besser stehst, vereinfache, ohne Gegenspiel oder Materialverlust zuzulassen.","Quando sei in vantaggio, semplifica senza concedere controgioco o perdere materiale.","Vereenvoudig bij voordeel zonder tegenspel of materiaalverlies toe te staan.","Имея преимущество, упрощайте позицию, не допуская контригры и потери материала.","占优时，尝试简化局面，但不要给对手反击或丢失子力。","優勢のときは、反撃や駒損を許さずに局面を単純化しましょう。","우세할 때는 반격이나 기물 손실을 허용하지 않고 기물을 교환해 단순화하세요.","Üstün durumdayken karşı oyun veya taş kaybına izin vermeden sadeleştirin.","عندما تكون متفوقًا، بسّط الوضع دون السماح بهجوم مضاد أو خسارة مواد.","बढ़त होने पर जवाबी खेल या सामग्री खोए बिना स्थिति को सरल बनाएँ।"],
  "Priorize desenvolver as peças menores, disputar o centro e colocar o rei em segurança.": ["Prioritize developing minor pieces, contesting the center and keeping your king safe.","Priorize desenvolver as peças menores, disputar o centro e colocar o rei em segurança.","Prioriza desarrollar las piezas menores, luchar por el centro y mantener seguro al rey.","Priorisez le développement des pièces mineures, le contrôle du centre et la sécurité du roi.","Entwickle zuerst die Leichtfiguren, kämpfe um das Zentrum und bringe den König in Sicherheit.","Dai priorità allo sviluppo dei pezzi leggeri, al controllo del centro e alla sicurezza del re.","Ontwikkel eerst de lichte stukken, strijd om het centrum en breng je koning in veiligheid.","Сначала развивайте лёгкие фигуры, боритесь за центр и обеспечьте безопасность короля.","优先出动轻子、争夺中心并确保王的安全。","まずは軽駒を展開し、中央を争い、キングの安全を確保しましょう。","마이너 기물을 먼저 전개하고 중앙을 다투며 킹의 안전을 확보하세요.","Önce hafif taşları geliştirin, merkezi kontrol edin ve şahınızı güvene alın.","أعطِ الأولوية لتطوير القطع الصغيرة والسيطرة على الوسط وتأمين الملك.","पहले हल्के मोहरों का विकास करें, केंद्र पर संघर्ष करें और राजा को सुरक्षित रखें।"],
  "Antes de executar seu plano, confira os xeques, as capturas e as ameaças do adversário.": ["Before carrying out your plan, check your opponent's checks, captures and threats.","Antes de executar seu plano, confira os xeques, as capturas e as ameaças do adversário.","Antes de ejecutar tu plan, revisa los jaques, capturas y amenazas del rival.","Avant d’exécuter votre plan, vérifiez les échecs, les prises et les menaces adverses.","Prüfe vor deinem Plan die Schachs, Schläge und Drohungen des Gegners.","Prima di attuare il tuo piano, controlla scacchi, catture e minacce dell'avversario.","Controleer voordat je je plan uitvoert de schaakzetten, slagen en dreigingen van je tegenstander.","Перед выполнением плана проверьте шахи, взятия и угрозы соперника.","执行计划前，先检查对手的将军、吃子和威胁。","自分の計画を実行する前に、相手のチェック、取り、脅威を確認しましょう。","계획을 실행하기 전에 상대의 체크, 잡기, 위협을 확인하세요.","Planınızı uygulamadan önce rakibinizin şahlarını, taş alışlarını ve tehditlerini kontrol edin.","قبل تنفيذ خطتك، تحقق من كشّات الخصم وأخذه وتهديداته.","अपनी योजना लागू करने से पहले प्रतिद्वंद्वी की शह, मार और धमकियाँ जाँचें।"],
  "Ative o rei, conte as corridas de peões e calcule com cuidado os finais de peões.": ["Activate your king, count pawn races and calculate pawn endings carefully.","Ative o rei, conte as corridas de peões e calcule com cuidado os finais de peões.","Activa el rey, calcula las carreras de peones y estudia con cuidado los finales de peones.","Activez le roi, calculez les courses de pions et les finales de pions avec soin.","Aktiviere den König, berechne Bauernrennen und analysiere Bauernendspiele sorgfältig.","Attiva il re, calcola le corse dei pedoni e valuta con cura i finali di pedoni.","Activeer de koning, tel pionnenraces en reken pionneneindspelen zorgvuldig door.","Активизируйте короля, считайте гонки пешек и внимательно рассчитывайте пешечные окончания.","激活王，计算兵的竞赛，并仔细分析兵残局。","キングを活性化し、ポーンレースを数え、ポーンエンディングを慎重に計算しましょう。","킹을 적극적으로 활용하고 폰 레이스와 폰 엔딩을 신중하게 계산하세요.","Şahı etkinleştirin, piyon yarışlarını sayın ve piyon sonlarını dikkatle hesaplayın.","نشّط الملك، واحسب سباقات البيادق، وحلّل نهايات البيادق بعناية.","राजा को सक्रिय करें, प्यादों की दौड़ गिनें और प्यादों के अंतिम खेल सावधानी से गणना करें।"],
  "Compare mais de um lance candidato e confira a resposta mais forte do adversário antes de decidir.": ["Compare more than one candidate move and check the opponent's strongest reply before deciding.","Compare mais de um lance candidato e confira a resposta mais forte do adversário antes de decidir.","Compara varias jugadas candidatas y revisa la respuesta más fuerte del rival antes de decidir.","Comparez plusieurs coups candidats et vérifiez la meilleure réponse adverse avant de décider.","Vergleiche mehrere Kandidatenzüge und prüfe vor der Entscheidung die stärkste Antwort des Gegners.","Confronta più mosse candidate e controlla la risposta più forte dell'avversario prima di decidere.","Vergelijk meerdere kandidaat-zetten en controleer de sterkste reactie van je tegenstander.","Сравните несколько ходов-кандидатов и проверьте сильнейший ответ соперника перед выбором.","比较多个候选着法，并在决定前检查对手最强的应对。","複数の候補手を比較し、決める前に相手の最善の応手を確認しましょう。","후보 수를 두 개 이상 비교하고 결정하기 전에 상대의 가장 강한 응수를 확인하세요.","Birden fazla aday hamleyi karşılaştırın ve karar vermeden önce rakibin en güçlü yanıtını kontrol edin.","قارن بين أكثر من نقلة مرشحة وتحقق من أقوى رد للخصم قبل اتخاذ القرار.","एक से अधिक संभावित चालों की तुलना करें और निर्णय लेने से पहले प्रतिद्वंद्वी का सबसे मजबूत जवाब देखें।"],
  "Adote uma pausa de segurança: confira primeiro o que o adversário ameaça e se alguma peça sua ficará pendurada.": ["Use a safety pause: first check what your opponent threatens and whether any of your pieces will be left hanging.","Adote uma pausa de segurança: confira primeiro o que o adversário ameaça e se alguma peça sua ficará pendurada.","Haz una pausa de seguridad: revisa primero qué amenaza el rival y si alguna pieza tuya quedará colgando.","Faites une pause de sécurité : vérifiez d’abord les menaces adverses et les pièces qui pourraient rester en prise.","Lege eine Sicherheitspause ein: Prüfe zuerst die Drohungen des Gegners und ob eine Figur ungedeckt bleibt.","Fai una pausa di sicurezza: controlla prima le minacce avversarie e se qualche tuo pezzo resta indifeso.","Neem een veiligheidsmoment: controleer eerst de dreigingen van je tegenstander en of een stuk ongedekt blijft.","Сделайте паузу безопасности: сначала проверьте угрозы соперника и не остаются ли ваши фигуры без защиты.","先停顿检查：确认对手的威胁，以及自己是否有棋子会失去保护。","安全確認のため一呼吸置き、相手の脅威と自分の駒が取られないかを確認しましょう。","안전 점검을 위해 잠시 멈추고 상대의 위협과 내 기물이 걸리는지 먼저 확인하세요.","Güvenlik molası verin: önce rakibin tehditlerini ve taşlarınızdan birinin savunmasız kalıp kalmayacağını kontrol edin.","توقف لحظة للمراجعة: تحقق أولاً مما يهدد به الخصم وما إذا كانت إحدى قطعك ستبقى بلا دفاع.","सुरक्षा के लिए रुकें: पहले प्रतिद्वंद्वी की धमकी और अपने असुरक्षित मोहरों की जाँच करें।"],
  "Em cada posição crítica, procure xeques, capturas e ameaças forçadas antes de escolher um plano tranquilo.": ["In every critical position, look for checks, captures and forcing threats before choosing a quiet plan.","Em cada posição crítica, procure xeques, capturas e ameaças forçadas antes de escolher um plano tranquilo.","En cada posición crítica, busca jaques, capturas y amenazas forzadas antes de elegir un plan tranquilo.","Dans chaque position critique, cherchez les échecs, les prises et les menaces forcées avant un plan calme.","Suche in jeder kritischen Stellung nach Schachs, Schlagzügen und erzwungenen Drohungen, bevor du ruhig weiterspielst.","In ogni posizione critica, cerca scacchi, catture e minacce forzanti prima di scegliere un piano tranquillo.","Zoek in elke kritieke stelling naar schaakzetten, slagen en geforceerde dreigingen voordat je rustig verder speelt.","В каждой критической позиции ищите шахи, взятия и форсированные угрозы, прежде чем выбирать спокойный план.","每个关键局面中，先寻找将军、吃子和强制威胁，再考虑平静的计划着法。","重要な局面では、落ち着いたプランを選ぶ前にチェック、取り、強制的な脅威を探しましょう。","중요한 국면에서는 조용한 계획을 세우기 전에 체크, 잡기, 강제 위협을 먼저 찾아보세요.","Her kritik konumda sakin bir plan seçmeden önce şahları, taş alışlarını ve zorlayıcı tehditleri arayın.","في كل وضع حاسم، ابحث عن الكشّات والأخذ والتهديدات الإجبارية قبل اختيار خطة هادئة.","हर महत्वपूर्ण स्थिति में शांत योजना चुनने से पहले शह, मार और जबरन धमकियाँ खोजें।"],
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


Object.assign(MESSAGES, {
  'Revisar agora': ['Review now','Revisar agora','Revisar ahora','Réviser maintenant','Jetzt wiederholen','Ripassa ora','Nu opnieuw oefenen','Повторить сейчас','现在复习','今すぐ復習','지금 복습','Şimdi tekrar et','راجع الآن','अभी दोहराएँ'],
  'Revisar em': ['Review in','Revisar em','Revisar en','Réviser dans','Wiederholen in','Ripassa tra','Herhaal over','Повторить через','距离复习','次の復習まで','다음 복습까지','Şu sürede tekrar','راجع خلال','में दोहराएँ'],
  'dia': ['day','dia','día','jour','Tag','giorno','dag','день','天','日','일','gün','يوم','दिन'],
  'dias': ['days','dias','días','jours','Tage','giorni','dagen','дней','天','日','일','gün','أيام','दिन'],
  'para revisar': ['to review','para revisar','por repasar','à réviser','zum Wiederholen','da ripassare','om te oefenen','для повторения','待复习','復習する','복습할 항목','tekrar edilecek','للمراجعة','समीक्षा के लिए'],
  'puzzle para revisar': ['puzzle to review','puzzle para revisar','puzzle por repasar','puzzle à réviser','Puzzle zum Wiederholen','puzzle da ripassare','puzzel om te oefenen','задача для повторения','待复习题目','復習するパズル','복습할 퍼즐','tekrar edilecek bulmaca','لغز للمراجعة','दोहराने की पहेली'],
  'puzzles para revisar': ['puzzles to review','puzzles para revisar','puzzles por repasar','puzzles à réviser','Puzzles zum Wiederholen','puzzle da ripassare','puzzels om te oefenen','задачи для повторения','待复习题目','復習するパズル','복습할 퍼즐','tekrar edilecek bulmacalar','ألغاز للمراجعة','दोहराने की पहेलियाँ'],
  'revisão pendente': ['review due','revisão pendente','revisión pendiente','révision due','fällige Wiederholung','ripasso in scadenza','herhaling nodig','пора повторить','待复习','復習期限','복습 예정','tekrar zamanı','مراجعة مستحقة','समीक्षा लंबित'],
  'revisões pendentes': ['reviews due','revisões pendentes','revisiones pendientes','révisions dues','fällige Wiederholungen','ripassi in scadenza','herhalingen nodig','пора повторить','待复习','復習期限','복습 예정','tekrar zamanı','مراجعات مستحقة','समीक्षाएँ लंबित']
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
  ],
  'lance aprofundado até': [
    'move reanalyzed through depth',
    'lance aprofundado até',
    'jugada reanalizada hasta la profundidad',
    'coup réanalysé jusqu’à la profondeur',
    'Zug erneut analysiert bis Tiefe',
    'mossa rianalizzata fino alla profondità',
    'zet opnieuw geanalyseerd tot diepte',
    'ход перепроверен до глубины',
    '该着法已重新分析至深度',
    '手を深さまで再解析',
    '수를 해당 깊이까지 재분석',
    'hamle belirtilen derinliğe kadar yeniden analiz edildi',
    'أُعيد تحليل النقلة حتى العمق',
    'चाल का इस गहराई तक पुनः विश्लेषण'
  ],
  'lances aprofundados até': [
    'moves reanalyzed through depth',
    'lances aprofundados até',
    'jugadas reanalizadas hasta la profundidad',
    'coups réanalysés jusqu’à la profondeur',
    'Züge erneut analysiert bis Tiefe',
    'mosse rianalizzate fino alla profondità',
    'zetten opnieuw geanalyseerd tot diepte',
    'ходов перепроверено до глубины',
    '这些着法已重新分析至深度',
    '手を深さまで再解析',
    '수들을 해당 깊이까지 재분석',
    'hamle belirtilen derinliğe kadar yeniden analiz edildi',
    'أُعيد تحليل النقلات حتى العمق',
    'चालों का इस गहराई तक पुनः विश्लेषण'
  ],
  'busca adicional parcial': [
    'partial deeper search',
    'busca adicional parcial',
    'búsqueda profunda parcial',
    'recherche approfondie partielle',
    'teilweise vertiefte Suche',
    'ricerca più profonda parziale',
    'gedeeltelijk diepere zoekactie',
    'частичный углублённый поиск',
    '深度补充搜索未完成',
    '追加の深い探索は一部のみ完了',
    '심층 추가 검색 일부 완료',
    'kısmi derinleştirilmiş arama',
    'بحث تعميقي إضافي جزئي',
    'आंशिक गहन खोज'
  ],
  'aprofundamento adicional não confirmado; avaliação base preservada': [
    'deeper pass not confirmed; base evaluation preserved',
    'aprofundamento adicional não confirmado; avaliação base preservada',
    'no se confirmó la búsqueda profunda; se conservó la evaluación base',
    'approfondissement non confirmé ; évaluation initiale conservée',
    'Vertiefte Suche nicht bestätigt; Basisbewertung beibehalten',
    'approfondimento non confermato; valutazione di base conservata',
    'verdiepte zoekactie niet bevestigd; basisevaluatie behouden',
    'углублённый поиск не подтверждён; базовая оценка сохранена',
    '深度补充分析未确认，保留基础评估',
    '追加の深い解析を確認できず、基本評価を保持',
    '심층 추가 분석이 확인되지 않아 기본 평가를 유지',
    'derinleştirilmiş arama doğrulanmadı; temel değerlendirme korundu',
    'لم يتم تأكيد التحليل الأعمق؛ تم الحفاظ على التقييم الأساسي',
    'गहन पुनः खोज की पुष्टि नहीं हुई; आधार मूल्यांकन सुरक्षित रखा गया'
  ],
  'Aprofundando posições críticas': [
    'Deepening critical positions',
    'Aprofundando posições críticas',
    'Profundizando posiciones críticas',
    'Approfondissement des positions critiques',
    'Kritische Stellungen werden vertieft',
    'Approfondimento delle posizioni critiche',
    'Kritieke stellingen worden verdiept',
    'Углублённый анализ критических позиций',
    '正在加深分析关键局面',
    '重要局面をさらに深く解析中',
    '핵심 포지션 심층 분석 중',
    'Kritik konumlar daha derin analiz ediliyor',
    'يجري تعميق تحليل المواقف الحرجة',
    'महत्वपूर्ण स्थितियों का गहन विश्लेषण जारी'
  ],

  'Estatísticas externas': ['External statistics','Estatísticas externas','Estadísticas externas','Statistiques externes','Externe Statistiken','Statistiche esterne','Externe statistieken','Внешняя статистика','外部统计','外部統計','외부 통계','Harici istatistikler','إحصاءات خارجية','बाहरी आँकड़े'],
  'Compare partidas de mestres com jogos ranqueados do Lichess. A consulta usa a posição selecionada e só acontece quando você pede.': ['Compare master games with rated Lichess games. Queries use the selected position and run only when you ask.','Compare partidas de mestres com jogos ranqueados do Lichess. A consulta usa a posição selecionada e só acontece quando você pede.','Compara partidas de maestros con partidas clasificadas de Lichess. La consulta usa la posición seleccionada y solo se ejecuta cuando la solicitas.','Comparez les parties de maîtres aux parties classées de Lichess. La recherche utilise la position sélectionnée et ne démarre qu’à votre demande.','Vergleiche Meisterpartien mit gewerteten Lichess-Partien. Die Abfrage nutzt die ausgewählte Stellung und läuft nur auf deine Anfrage.','Confronta le partite dei maestri con quelle classificate di Lichess. La ricerca usa la posizione selezionata e parte solo su richiesta.','Vergelijk meesterpartijen met gerate Lichess-partijen. De zoekopdracht gebruikt de geselecteerde stelling en wordt alleen op verzoek uitgevoerd.','Сравнивайте партии мастеров с рейтинговыми партиями Lichess. Запрос использует выбранную позицию и выполняется только по запросу.','比较大师对局与 Lichess 等级分对局。查询使用当前选中局面，并且只会在你主动请求时执行。','マスターの対局とLichessのレーティング戦を比較します。選択中の局面を使い、リクエストしたときだけ検索します。','마스터 대국과 Lichess 레이팅 대국을 비교합니다. 선택한 포지션을 사용하며 요청할 때만 조회합니다.','Usta oyunlarını Lichess puanlı oyunlarıyla karşılaştırın. Sorgu seçili konumu kullanır ve yalnızca siz istediğinizde çalışır.','قارن مباريات الأساتذة بمباريات Lichess المصنفة. يستخدم الاستعلام الوضع المحدد ولا يعمل إلا عند طلبك.','मास्टर्स की बाज़ियों की तुलना Lichess रेटेड बाज़ियों से करें। खोज चुनी हुई स्थिति का उपयोग करती है और आपके अनुरोध पर ही चलती है।'],
  'Faixa de rating do Lichess': ['Lichess rating range','Faixa de rating do Lichess','Rango de rating de Lichess','Tranche de classement Lichess','Lichess-Bewertungsbereich','Fascia Elo Lichess','Lichess-ratingbereik','Диапазон рейтинга Lichess','Lichess 等级分范围','Lichessレーティング帯','Lichess 레이팅 범위','Lichess rating aralığı','نطاق تصنيف Lichess','Lichess रेटिंग सीमा'],
  'Todas as faixas': ['All rating groups','Todas as faixas','Todos los rangos','Toutes les tranches','Alle Bewertungsgruppen','Tutte le fasce','Alle ratinggroepen','Все диапазоны рейтинга','所有等级分区间','すべてのレーティング帯','모든 레이팅 구간','Tüm rating aralıkları','كل نطاقات التصنيف','सभी रेटिंग समूह'],
  'Ritmo das partidas': ['Game speed','Ritmo das partidas','Ritmo de las partidas','Cadence des parties','Bedenkzeit der Partien','Ritmo delle partite','Speeltempo','Контроль времени','对局速度','対局速度','대국 속도','Oyun temposu','سرعة المباريات','खेल की गति'],
  'Todos os ritmos': ['All speeds','Todos os ritmos','Todos los ritmos','Toutes les cadences','Alle Bedenkzeiten','Tutti i ritmi','Alle snelheden','Все контроли времени','所有速度','すべての速度','모든 속도','Tüm tempolar','كل السرعات','सभी गतियाँ'],
  'Blitz, Rapid e Clássico': ['Blitz, rapid and classical','Blitz, Rapid e Clássico','Blitz, rápido y clásico','Blitz, rapide et classique','Blitz, Rapid und klassisch','Blitz, rapid e classico','Blitz, rapid en klassiek','Блиц, рапид и классика','快棋、快速棋和经典棋','ブリッツ、ラピッド、クラシカル','블리츠, 래피드, 클래식','Blitz, rapid ve klasik','خاطف وسريع وكلاسيكي','ब्लिट्ज़, रैपिड और क्लासिकल'],
  'Rapid e Clássico': ['Rapid and classical','Rapid e Clássico','Rápido y clásico','Rapide et classique','Rapid und klassisch','Rapid e classico','Rapid en klassiek','Рапид и классика','快速棋和经典棋','ラピッドとクラシカル','래피드와 클래식','Rapid ve klasik','سريع وكلاسيكي','रैपिड और क्लासिकल'],
  'Consultar partidas de mestres': ['Query master games','Consultar partidas de mestres','Consultar partidas de maestros','Consulter les parties de maîtres','Meisterpartien abfragen','Consulta partite dei maestri','Meesterpartijen opvragen','Запросить партии мастеров','查询大师对局','マスター対局を検索','마스터 대국 조회','Usta oyunlarını sorgula','استعلام عن مباريات الأساتذة','मास्टर्स की बाज़ियाँ खोजें'],
  'Consultar partidas ranqueadas do Lichess': ['Query rated Lichess games','Consultar partidas ranqueadas do Lichess','Consultar partidas clasificadas de Lichess','Consulter les parties classées de Lichess','Gewertete Lichess-Partien abfragen','Consulta partite classificate di Lichess','Gerate Lichess-partijen opvragen','Запросить рейтинговые партии Lichess','查询 Lichess 等级分对局','Lichessレーティング戦を検索','Lichess 레이팅 대국 조회','Lichess puanlı oyunlarını sorgula','استعلام عن مباريات Lichess المصنفة','Lichess रेटेड बाज़ियाँ खोजें'],
  'Escolha uma base para consultar a posição atual.': ['Choose a database to explore the current position.','Escolha uma base para consultar a posição atual.','Elige una base para consultar la posición actual.','Choisissez une base pour consulter la position actuelle.','Wähle eine Datenbank für die aktuelle Stellung.','Scegli un database per consultare la posizione attuale.','Kies een database om de huidige stelling op te vragen.','Выберите базу для запроса текущей позиции.','选择数据库以查询当前局面。','現在の局面を検索するデータベースを選択してください。','현재 포지션을 조회할 데이터베이스를 선택하세요.','Mevcut konumu sorgulamak için bir veritabanı seçin.','اختر قاعدة بيانات للاستعلام عن الوضع الحالي.','वर्तमान स्थिति खोजने के लिए डेटाबेस चुनें।'],
  'Não há uma posição carregada para explorar.': ['There is no loaded position to explore.','Não há uma posição carregada para explorar.','No hay una posición cargada para explorar.','Aucune position chargée à explorer.','Es ist keine Stellung zum Erkunden geladen.','Non è stata caricata alcuna posizione da esplorare.','Er is geen stelling geladen om te verkennen.','Нет загруженной позиции для анализа.','没有可供探索的已加载局面。','探索できる局面が読み込まれていません。','탐색할 포지션이 로드되지 않았습니다.','Keşfedilecek yüklü bir konum yok.','لا يوجد وضع محمّل لاستكشافه.','खोजने के लिए कोई स्थिति लोड नहीं है।'],
  'Consultando o Lichess…': ['Querying Lichess…','Consultando o Lichess…','Consultando Lichess…','Consultation de Lichess…','Lichess wird abgefragt…','Interrogazione di Lichess…','Lichess wordt geraadpleegd…','Запрос к Lichess…','正在查询 Lichess…','Lichessに問い合わせ中…','Lichess 조회 중…','Lichess sorgulanıyor…','جارٍ الاستعلام من Lichess…','Lichess से खोज जारी है…'],
  'partidas na amostra': ['games in sample','partidas na amostra','partidas en la muestra','parties dans l’échantillon','Partien in der Stichprobe','partite nel campione','partijen in de steekproef','партий в выборке','局样本','局のサンプル','표본 대국','oyun örneklemde','مباراة في العينة','खेल नमूने में'],
  'resultado em cache': ['cached result','resultado em cache','resultado en caché','résultat en cache','Zwischengespeichertes Ergebnis','risultato in cache','resultaat uit cache','результат из кэша','缓存结果','キャッシュ済み','캐시된 결과','önbellekteki sonuç','نتيجة مخزنة مؤقتًا','कैश किया गया परिणाम'],
  'Base de mestres': ['Masters database','Base de mestres','Base de maestros','Base des maîtres','Meisterdatenbank','Database dei maestri','Meesterdatabase','База мастеров','大师数据库','マスター棋譜データベース','마스터 데이터베이스','Ustalar veritabanı','قاعدة بيانات الأساتذة','मास्टर्स डेटाबेस'],
  'Partidas ranqueadas do Lichess': ['Rated Lichess games','Partidas ranqueadas do Lichess','Partidas clasificadas de Lichess','Parties classées de Lichess','Gewertete Lichess-Partien','Partite classificate di Lichess','Gerate Lichess-partijen','Рейтинговые партии Lichess','Lichess 等级分对局','Lichessレーティング戦','Lichess 레이팅 대국','Lichess puanlı oyunları','مباريات Lichess المصنفة','Lichess रेटेड बाज़ियाँ'],
  'Brancas': ['White','Brancas','Blancas','Blancs','Weiß','Bianco','Wit','Белые','白方','白','백','Beyaz','الأبيض','सफ़ेद'],
  'Empates': ['Draws','Empates','Tablas','Nulles','Remis','Patte','Remises','Ничьи','和棋','引き分け','무승부','Beraberlik','تعادلات','ड्रॉ'],
  'Pretas': ['Black','Pretas','Negras','Noirs','Schwarz','Nero','Zwart','Чёрные','黑方','黒','흑','Siyah','الأسود','काला'],
  'Nenhuma partida encontrada para esta posição e estes filtros.': ['No games found for this position and these filters.','Nenhuma partida encontrada para esta posição e estes filtros.','No se encontraron partidas para esta posición y estos filtros.','Aucune partie trouvée pour cette position et ces filtres.','Für diese Stellung und Filter wurden keine Partien gefunden.','Nessuna partita trovata per questa posizione e questi filtri.','Geen partijen gevonden voor deze stelling en filters.','Для этой позиции и фильтров партии не найдены.','没有找到符合此局面和筛选条件的对局。','この局面とフィルターに一致する対局はありません。','이 포지션과 필터에 맞는 대국이 없습니다.','Bu konum ve filtreler için oyun bulunamadı.','لم يتم العثور على مباريات لهذا الوضع وهذه المرشحات.','इस स्थिति और फ़िल्टर के लिए कोई खेल नहीं मिला।'],
  'Amostra pequena: os resultados podem variar bastante.': ['Small sample: results may vary considerably.','Amostra pequena: os resultados podem variar bastante.','Muestra pequeña: los resultados pueden variar bastante.','Petit échantillon : les résultats peuvent varier considérablement.','Kleine Stichprobe: Die Ergebnisse können stark schwanken.','Campione ridotto: i risultati possono variare molto.','Kleine steekproef: resultaten kunnen sterk variëren.','Малая выборка: результаты могут сильно меняться.','样本较少：结果可能波动较大。','サンプルが少ないため、結果は大きく変動する可能性があります。','표본이 적어 결과가 크게 달라질 수 있습니다.','Örneklem küçük: sonuçlar oldukça değişebilir.','العينة صغيرة: قد تتباين النتائج كثيرًا.','नमूना छोटा है: परिणाम काफ़ी बदल सकते हैं।'],
  'Continuações mais frequentes': ['Most common continuations','Continuações mais frequentes','Continuaciones más frecuentes','Suites les plus fréquentes','Häufigste Fortsetzungen','Continuazioni più frequenti','Meest voorkomende voortzettingen','Самые частые продолжения','最常见的后续着法','最も多い継続手','가장 흔한 후속 수','En sık devam yolları','أكثر الاستمرارات شيوعًا','सबसे आम आगे की चालें'],
  'O Lichess não retornou continuações para esta posição.': ['Lichess returned no continuations for this position.','O Lichess não retornou continuações para esta posição.','Lichess no devolvió continuaciones para esta posición.','Lichess n’a renvoyé aucune suite pour cette position.','Lichess lieferte keine Fortsetzungen für diese Stellung.','Lichess non ha restituito continuazioni per questa posizione.','Lichess gaf geen voortzettingen voor deze stelling terug.','Lichess не вернул продолжений для этой позиции.','Lichess 未返回此局面的后续着法。','Lichessはこの局面の継続手を返しませんでした。','Lichess가 이 포지션의 후속 수를 반환하지 않았습니다.','Lichess bu konum için devam yolu döndürmedi.','لم يُرجع Lichess استمرارات لهذا الوضع.','Lichess ने इस स्थिति के लिए आगे की चालें नहीं दीं।'],
  'partidas': ['games','partidas','partidas','parties','Partien','partite','partijen','партий','局','局','대국','oyun','مباريات','खेल'],
  'Explorar esta jogada no tabuleiro': ['Explore this move on the board','Explorar esta jogada no tabuleiro','Explorar esta jugada en el tablero','Explorer ce coup sur l’échiquier','Diesen Zug auf dem Brett erkunden','Esplora questa mossa sulla scacchiera','Deze zet op het bord verkennen','Посмотреть этот ход на доске','在棋盘上探索此着法','この手を盤上で検討','보드에서 이 수 살펴보기','Bu hamleyi tahtada incele','استكشف هذه النقلة على الرقعة','बोर्ड पर इस चाल को देखें'],
  'Estatísticas carregadas do cache local.': ['Statistics loaded from the local cache.','Estatísticas carregadas do cache local.','Estadísticas cargadas desde la caché local.','Statistiques chargées depuis le cache local.','Statistiken aus dem lokalen Cache geladen.','Statistiche caricate dalla cache locale.','Statistieken geladen uit de lokale cache.','Статистика загружена из локального кэша.','统计数据已从本地缓存加载。','ローカルキャッシュから統計を読み込みました。','로컬 캐시에서 통계를 불러왔습니다.','İstatistikler yerel önbellekten yüklendi.','تم تحميل الإحصاءات من ذاكرة التخزين المؤقت المحلية.','आँकड़े स्थानीय कैश से लोड किए गए।'],
  'Estatísticas atualizadas do Lichess.': ['Statistics updated from Lichess.','Estatísticas atualizadas do Lichess.','Estadísticas actualizadas desde Lichess.','Statistiques mises à jour depuis Lichess.','Statistiken von Lichess aktualisiert.','Statistiche aggiornate da Lichess.','Statistieken bijgewerkt vanuit Lichess.','Статистика обновлена из Lichess.','统计数据已从 Lichess 更新。','Lichessから統計を更新しました。','Lichess에서 통계를 업데이트했습니다.','İstatistikler Lichess üzerinden güncellendi.','تم تحديث الإحصاءات من Lichess.','Lichess से आँकड़े अपडेट किए गए।'],
  'A valid Lichess personal API token is required.': ['A valid Lichess personal API token is required.','É necessário um token pessoal válido da API do Lichess.','Se necesita un token personal válido de la API de Lichess.','Un jeton personnel API Lichess valide est requis.','Ein gültiges persönliches Lichess-API-Token ist erforderlich.','È necessario un token API personale Lichess valido.','Een geldig persoonlijk Lichess-API-token is vereist.','Требуется действительный личный API-токен Lichess.','需要有效的 Lichess 个人 API 令牌。','有効なLichess個人APIトークンが必要です。','유효한 Lichess 개인 API 토큰이 필요합니다.','Geçerli bir Lichess kişisel API tokenı gerekiyor.','يلزم رمز API شخصي صالح من Lichess.','एक मान्य Lichess व्यक्तिगत API टोकन आवश्यक है।'],
  'Lichess rate limit reached. Wait at least 60 seconds before retrying.': ['Lichess rate limit reached. Wait at least 60 seconds before retrying.','Limite de consultas do Lichess atingido. Aguarde pelo menos 60 segundos antes de tentar novamente.','Se alcanzó el límite de Lichess. Espera al menos 60 segundos antes de volver a intentarlo.','Limite de requêtes Lichess atteint. Attendez au moins 60 secondes avant de réessayer.','Lichess-Ratenlimit erreicht. Warte mindestens 60 Sekunden vor einem erneuten Versuch.','Limite di richieste Lichess raggiunto. Attendi almeno 60 secondi prima di riprovare.','Lichess-limiet bereikt. Wacht minstens 60 seconden voordat je het opnieuw probeert.','Достигнут лимит запросов Lichess. Подождите не менее 60 секунд перед повторной попыткой.','已达到 Lichess 请求限制。请至少等待 60 秒后再试。','Lichessのレート制限に達しました。再試行する前に少なくとも60秒待ってください。','Lichess 요청 한도에 도달했습니다. 다시 시도하기 전에 최소 60초 기다리세요.','Lichess istek sınırına ulaşıldı. Yeniden denemeden önce en az 60 saniye bekleyin.','تم بلوغ حد طلبات Lichess. انتظر 60 ثانية على الأقل قبل إعادة المحاولة.','Lichess अनुरोध सीमा तक पहुँच गया। दोबारा प्रयास करने से पहले कम से कम 60 सेकंड प्रतीक्षा करें।'],
  'Lichess rejected this token. Check that it is valid and has no restrictions.': ['Lichess rejected this token. Check that it is valid and has no restrictions.','O Lichess rejeitou este token. Confira se ele é válido e não tem restrições.','Lichess rechazó este token. Comprueba que sea válido y no tenga restricciones.','Lichess a refusé ce jeton. Vérifiez qu’il est valide et sans restriction.','Lichess hat dieses Token abgelehnt. Prüfe, ob es gültig und nicht eingeschränkt ist.','Lichess ha rifiutato questo token. Verifica che sia valido e senza restrizioni.','Lichess heeft dit token geweigerd. Controleer of het geldig en niet beperkt is.','Lichess отклонил этот токен. Проверьте его действительность и ограничения.','Lichess 拒绝了此令牌。请检查令牌是否有效且未受限制。','Lichessがこのトークンを拒否しました。有効で制限がないか確認してください。','Lichess가 이 토큰을 거부했습니다. 유효하고 제한이 없는지 확인하세요.','Lichess bu tokenı reddetti. Geçerli ve kısıtlanmamış olduğunu kontrol edin.','رفض Lichess هذا الرمز. تحقق من صلاحيته وعدم وجود قيود عليه.','Lichess ने इस टोकन को अस्वीकार कर दिया। जाँचें कि यह मान्य है और इस पर कोई प्रतिबंध नहीं है।'],


  'Conta do Lichess': ['Lichess account','Conta do Lichess','Cuenta de Lichess','Compte Lichess','Lichess-Konto','Account Lichess','Lichess-account','Аккаунт Lichess','Lichess 账号','Lichessアカウント','Lichess 계정','Lichess hesabı','حساب Lichess','Lichess खाता'],
  'Conecte sua conta pelo Lichess. O FreeChessAnalysis não recebe sua senha e não solicita permissões para alterar sua conta.': ['Connect your account through Lichess. FreeChessAnalysis never receives your password and does not request permission to change your account.','Conecte sua conta pelo Lichess. O FreeChessAnalysis não recebe sua senha e não solicita permissões para alterar sua conta.','Conecta tu cuenta mediante Lichess. FreeChessAnalysis no recibe tu contraseña ni solicita permisos para modificar tu cuenta.','Connectez votre compte via Lichess. FreeChessAnalysis ne reçoit jamais votre mot de passe et ne demande pas l’autorisation de modifier votre compte.','Verbinde dein Konto über Lichess. FreeChessAnalysis erhält weder dein Passwort noch fordert es Rechte zum Ändern deines Kontos an.','Collega il tuo account tramite Lichess. FreeChessAnalysis non riceve la password e non richiede autorizzazioni per modificare il tuo account.','Verbind je account via Lichess. FreeChessAnalysis ontvangt je wachtwoord niet en vraagt geen toestemming om je account te wijzigen.','Подключите аккаунт через Lichess. FreeChessAnalysis не получает ваш пароль и не запрашивает разрешения на изменение аккаунта.','通过 Lichess 连接你的账号。FreeChessAnalysis 不会获取你的密码，也不会请求修改账号的权限。','Lichess経由でアカウントを接続します。FreeChessAnalysisがパスワードを受け取ることはなく、アカウント変更の権限も要求しません。','Lichess를 통해 계정을 연결하세요. FreeChessAnalysis는 비밀번호를 받지 않으며 계정 변경 권한을 요청하지 않습니다.','Hesabınızı Lichess üzerinden bağlayın. FreeChessAnalysis parolanızı almaz ve hesabınızı değiştirme izni istemez.','اربط حسابك عبر Lichess. لا يتلقى FreeChessAnalysis كلمة مرورك ولا يطلب إذنًا لتغيير حسابك.','Lichess के ज़रिए अपना खाता जोड़ें। FreeChessAnalysis को आपका पासवर्ड नहीं मिलता और यह खाता बदलने की अनुमति नहीं माँगता।'],
  'Conectar com Lichess': ['Connect with Lichess','Conectar com Lichess','Conectar con Lichess','Se connecter à Lichess','Mit Lichess verbinden','Connetti con Lichess','Verbinden met Lichess','Подключиться к Lichess','连接 Lichess','Lichessに接続','Lichess 연결','Lichess ile bağlan','الاتصال بـ Lichess','Lichess से जोड़ें'],
  'Desconectar': ['Disconnect','Desconectar','Desconectar','Déconnecter','Trennen','Disconnetti','Verbreken','Отключить','断开连接','接続解除','연결 해제','Bağlantıyı kes','قطع الاتصال','डिस्कनेक्ट करें'],
  'Conta do Lichess conectada neste navegador.': ['Lichess account connected in this browser.','Conta do Lichess conectada neste navegador.','Cuenta de Lichess conectada en este navegador.','Compte Lichess connecté dans ce navigateur.','Lichess-Konto in diesem Browser verbunden.','Account Lichess collegato in questo browser.','Lichess-account verbonden in deze browser.','Аккаунт Lichess подключён в этом браузере.','Lichess 账号已在此浏览器连接。','このブラウザーでLichessアカウントが接続されています。','이 브라우저에 Lichess 계정이 연결되었습니다.','Lichess hesabı bu tarayıcıya bağlandı.','تم ربط حساب Lichess في هذا المتصفح.','इस ब्राउज़र में Lichess खाता कनेक्ट है।'],
  'Conecte sua conta para consultar as estatísticas externas.': ['Connect your account to query external statistics.','Conecte sua conta para consultar as estatísticas externas.','Conecta tu cuenta para consultar estadísticas externas.','Connectez votre compte pour consulter les statistiques externes.','Verbinde dein Konto, um externe Statistiken abzufragen.','Collega il tuo account per consultare le statistiche esterne.','Verbind je account om externe statistieken op te vragen.','Подключите аккаунт для просмотра внешней статистики.','连接账号以查询外部统计数据。','外部統計を検索するにはアカウントを接続してください。','외부 통계를 조회하려면 계정을 연결하세요.','Harici istatistikleri sorgulamak için hesabınızı bağlayın.','اربط حسابك للاستعلام عن الإحصاءات الخارجية.','बाहरी आँकड़े देखने के लिए अपना खाता जोड़ें।'],
  'Abrindo a autorização segura do Lichess…': ['Opening secure Lichess authorization…','Abrindo a autorização segura do Lichess…','Abriendo la autorización segura de Lichess…','Ouverture de l’autorisation sécurisée Lichess…','Sichere Lichess-Autorisierung wird geöffnet…','Apertura dell’autorizzazione sicura Lichess…','Beveiligde Lichess-autorisatie openen…','Открываем безопасную авторизацию Lichess…','正在打开 Lichess 安全授权…','Lichessの安全な認証を開いています…','Lichess 보안 인증을 여는 중…','Güvenli Lichess yetkilendirmesi açılıyor…','جارٍ فتح تفويض Lichess الآمن…','Lichess सुरक्षित अनुमति खोली जा रही है…'],
  'Não foi possível iniciar a autorização do Lichess.': ['Could not start Lichess authorization.','Não foi possível iniciar a autorização do Lichess.','No se pudo iniciar la autorización de Lichess.','Impossible de démarrer l’autorisation Lichess.','Die Lichess-Autorisierung konnte nicht gestartet werden.','Impossibile avviare l’autorizzazione Lichess.','Lichess-autorisatie kon niet worden gestart.','Не удалось начать авторизацию Lichess.','无法启动 Lichess 授权。','Lichess認証を開始できませんでした。','Lichess 인증을 시작할 수 없습니다.','Lichess yetkilendirmesi başlatılamadı.','تعذر بدء تفويض Lichess.','Lichess अनुमति शुरू नहीं हो सकी।'],
  'A autorização do Lichess expirou ou não pôde ser validada. Tente conectar novamente.': ['Lichess authorization expired or could not be validated. Please connect again.','A autorização do Lichess expirou ou não pôde ser validada. Tente conectar novamente.','La autorización de Lichess caducó o no se pudo validar. Intenta conectarte de nuevo.','L’autorisation Lichess a expiré ou n’a pas pu être validée. Reconnectez-vous.','Die Lichess-Autorisierung ist abgelaufen oder konnte nicht geprüft werden. Verbinde dich erneut.','L’autorizzazione Lichess è scaduta o non è stata convalidata. Riconnettiti.','De Lichess-autorisatie is verlopen of kon niet worden gevalideerd. Verbind opnieuw.','Срок авторизации Lichess истёк или её не удалось проверить. Подключитесь снова.','Lichess 授权已过期或无法验证。请重新连接。','Lichess認証の有効期限が切れたか、検証できませんでした。再接続してください。','Lichess 인증이 만료되었거나 확인할 수 없습니다. 다시 연결하세요.','Lichess yetkilendirmesinin süresi doldu veya doğrulanamadı. Yeniden bağlanın.','انتهت صلاحية تفويض Lichess أو تعذر التحقق منه. أعد الاتصال.','Lichess अनुमति की अवधि समाप्त हो गई या सत्यापित नहीं हो सकी। फिर से कनेक्ट करें।'],
  'A autorização do Lichess foi cancelada.': ['Lichess authorization was cancelled.','A autorização do Lichess foi cancelada.','Se canceló la autorización de Lichess.','L’autorisation Lichess a été annulée.','Die Lichess-Autorisierung wurde abgebrochen.','L’autorizzazione Lichess è stata annullata.','De Lichess-autorisatie is geannuleerd.','Авторизация Lichess отменена.','Lichess 授权已取消。','Lichess認証はキャンセルされました。','Lichess 인증이 취소되었습니다.','Lichess yetkilendirmesi iptal edildi.','تم إلغاء تفويض Lichess.','Lichess अनुमति रद्द कर दी गई।'],
  'O Lichess não autorizou a conexão. Tente novamente.': ['Lichess did not authorize the connection. Please try again.','O Lichess não autorizou a conexão. Tente novamente.','Lichess no autorizó la conexión. Inténtalo de nuevo.','Lichess n’a pas autorisé la connexion. Réessayez.','Lichess hat die Verbindung nicht autorisiert. Versuche es erneut.','Lichess non ha autorizzato la connessione. Riprova.','Lichess heeft de verbinding niet goedgekeurd. Probeer het opnieuw.','Lichess не разрешил подключение. Попробуйте ещё раз.','Lichess 未授权连接。请重试。','Lichessが接続を許可しませんでした。もう一度お試しください。','Lichess가 연결을 승인하지 않았습니다. 다시 시도하세요.','Lichess bağlantıya izin vermedi. Yeniden deneyin.','لم يمنح Lichess إذن الاتصال. حاول مجددًا.','Lichess ने कनेक्शन की अनुमति नहीं दी। फिर से प्रयास करें।'],
  'A resposta de autorização do Lichess estava incompleta.': ['The Lichess authorization response was incomplete.','A resposta de autorização do Lichess estava incompleta.','La respuesta de autorización de Lichess estaba incompleta.','La réponse d’autorisation Lichess était incomplète.','Die Lichess-Autorisierungsantwort war unvollständig.','La risposta di autorizzazione Lichess era incompleta.','Het Lichess-autorisatieantwoord was onvolledig.','Ответ авторизации Lichess был неполным.','Lichess 授权响应不完整。','Lichessの認証応答が不完全でした。','Lichess 인증 응답이 불완전합니다.','Lichess yetkilendirme yanıtı eksikti.','كان رد تفويض Lichess غير مكتمل.','Lichess अनुमति प्रतिक्रिया अधूरी थी।'],
  'Conta do Lichess conectada com segurança neste navegador.': ['Lichess account securely connected in this browser.','Conta do Lichess conectada com segurança neste navegador.','Cuenta de Lichess conectada de forma segura en este navegador.','Compte Lichess connecté en toute sécurité dans ce navigateur.','Lichess-Konto sicher in diesem Browser verbunden.','Account Lichess collegato in modo sicuro in questo browser.','Lichess-account veilig verbonden in deze browser.','Аккаунт Lichess безопасно подключён в этом браузере.','Lichess 账号已安全连接到此浏览器。','このブラウザーでLichessアカウントが安全に接続されました。','이 브라우저에 Lichess 계정이 안전하게 연결되었습니다.','Lichess hesabı bu tarayıcıya güvenli şekilde bağlandı.','تم ربط حساب Lichess بأمان في هذا المتصفح.','इस ब्राउज़र में Lichess खाता सुरक्षित रूप से कनेक्ट किया गया।'],
  'Não foi possível concluir a conexão com o Lichess.': ['Could not complete the Lichess connection.','Não foi possível concluir a conexão com o Lichess.','No se pudo completar la conexión con Lichess.','Impossible de terminer la connexion à Lichess.','Die Verbindung mit Lichess konnte nicht abgeschlossen werden.','Impossibile completare la connessione a Lichess.','De verbinding met Lichess kon niet worden voltooid.','Не удалось завершить подключение к Lichess.','无法完成与 Lichess 的连接。','Lichessへの接続を完了できませんでした。','Lichess 연결을 완료할 수 없습니다.','Lichess bağlantısı tamamlanamadı.','تعذر إكمال الاتصال بـ Lichess.','Lichess कनेक्शन पूरा नहीं हो सका।'],
  'Token do Lichess revogado e removido deste navegador.': ['Lichess token revoked and removed from this browser.','Token do Lichess revogado e removido deste navegador.','Token de Lichess revocado y eliminado de este navegador.','Jeton Lichess révoqué et supprimé de ce navigateur.','Lichess-Token widerrufen und aus diesem Browser entfernt.','Token Lichess revocato e rimosso da questo browser.','Lichess-token ingetrokken en uit deze browser verwijderd.','Токен Lichess отозван и удалён из этого браузера.','Lichess 令牌已撤销并从此浏览器删除。','Lichessトークンを失効させ、このブラウザーから削除しました。','Lichess 토큰이 취소되고 이 브라우저에서 삭제되었습니다.','Lichess tokenı iptal edildi ve bu tarayıcıdan kaldırıldı.','تم إلغاء رمز Lichess وإزالته من هذا المتصفح.','Lichess टोकन रद्द करके इस ब्राउज़र से हटा दिया गया।'],
  'Token removido deste navegador, mas não foi possível confirmar a revogação no Lichess.': ['Token removed from this browser, but revocation could not be confirmed with Lichess.','Token removido deste navegador, mas não foi possível confirmar a revogação no Lichess.','Token eliminado de este navegador, pero no se pudo confirmar su revocación en Lichess.','Jeton supprimé de ce navigateur, mais sa révocation auprès de Lichess n’a pas pu être confirmée.','Token aus diesem Browser entfernt, aber der Widerruf bei Lichess konnte nicht bestätigt werden.','Token rimosso da questo browser, ma non è stato possibile confermare la revoca su Lichess.','Token uit deze browser verwijderd, maar intrekking bij Lichess kon niet worden bevestigd.','Токен удалён из браузера, но не удалось подтвердить его отзыв на Lichess.','令牌已从此浏览器删除，但无法确认是否已在 Lichess 撤销。','このブラウザーからトークンを削除しましたが、Lichessでの失効を確認できませんでした。','이 브라우저에서 토큰을 삭제했지만 Lichess에서 취소되었는지 확인하지 못했습니다.','Token bu tarayıcıdan kaldırıldı ancak Lichess üzerinden iptal edildiği doğrulanamadı.','تمت إزالة الرمز من هذا المتصفح، لكن تعذر تأكيد إلغائه لدى Lichess.','टोकन इस ब्राउज़र से हटा दिया गया, लेकिन Lichess पर रद्द होने की पुष्टि नहीं हो सकी।'],


  'A posição mudou. Faça uma nova consulta antes de aplicar esta continuação.': ['The position changed. Run a new query before applying this continuation.','A posição mudou. Faça uma nova consulta antes de aplicar esta continuação.','La posición cambió. Haz una nueva consulta antes de aplicar esta continuación.','La position a changé. Effectuez une nouvelle recherche avant d’appliquer cette suite.','Die Stellung hat sich geändert. Führe eine neue Abfrage aus, bevor du diese Fortsetzung anwendest.','La posizione è cambiata. Esegui una nuova ricerca prima di applicare questa continuazione.','De stelling is gewijzigd. Voer een nieuwe zoekopdracht uit voordat je deze voortzetting toepast.','Позиция изменилась. Выполните новый запрос перед применением этого продолжения.','局面已更改。请重新查询后再应用此后续着法。','局面が変わりました。この継続手を適用する前に再検索してください。','포지션이 변경되었습니다. 이 후속 수를 적용하기 전에 다시 조회하세요.','Konum değişti. Bu devam yolunu uygulamadan önce yeni bir sorgu yapın.','تغير الوضع. أجرِ استعلامًا جديدًا قبل تطبيق هذا الاستمرار.','स्थिति बदल गई है। इस आगे की चाल को लागू करने से पहले नई खोज करें。'],
  'Comparação com Stockfish 19': ['Comparison with Stockfish 19','Comparação com Stockfish 19'],
  'O Stockfish ainda não analisou esta posição. A tablebase é independente do motor.': ['Stockfish has not analyzed this position yet. The tablebase is independent of the engine.','O Stockfish ainda não analisou esta posição. A tablebase é independente do motor.'],
  'Analisar com Stockfish em Variantes': ['Analyze with Stockfish in Variations','Analisar com Stockfish em Variantes'],
  'Melhor lance do Stockfish:': ['Stockfish best move:','Melhor lance do Stockfish:'],
  'Profundidade:': ['Depth:','Profundidade:'],
  'Avaliação:': ['Evaluation:','Avaliação:'],
  'Stockfish e Syzygy indicam o mesmo melhor lance.': ['Stockfish and Syzygy agree on the same best move.','Stockfish e Syzygy indicam o mesmo melhor lance.'],
  'O lance do Stockfish tem o mesmo resultado WDL e DTZ preciso do melhor lance Syzygy.': ['Stockfish chose another move with the same WDL result and precise DTZ as Syzygy’s best move.','O lance do Stockfish tem o mesmo resultado WDL e DTZ preciso do melhor lance Syzygy.'],
  'O lance do Stockfish tem a mesma categoria e DTZ arredondado; a igualdade exata não está confirmada.': ['Stockfish chose a move with the same category and rounded DTZ; an exact tie is not confirmed.','O lance do Stockfish tem a mesma categoria e DTZ arredondado; a igualdade exata não está confirmada.'],
  'O melhor lance do Stockfish aparece em outra posição na lista Syzygy:': ['Stockfish’s best move appears lower in the Syzygy move list:','O melhor lance do Stockfish aparece em outra posição na lista Syzygy:'],
  'O melhor lance do Stockfish não aparece na lista de candidatos retornada pela tablebase.': ['Stockfish’s best move is not in the candidate list returned by the tablebase.','O melhor lance do Stockfish não aparece na lista de candidatos retornada pela tablebase.'],
  'A tablebase não retornou lances para comparar.': ['The tablebase returned no moves to compare.','A tablebase não retornou lances para comparar.'],
  'Não foi possível identificar o melhor lance do Stockfish.': ['Could not identify Stockfish’s best move.','Não foi possível identificar o melhor lance do Stockfish.'],
  'lance da lista Syzygy': ['move in the Syzygy list','lance da lista Syzygy'],
  'Melhor lance Syzygy:': ['Syzygy best move:','Melhor lance Syzygy:'],
  'Tablebases Syzygy': ['Syzygy tablebases','Tablebases Syzygy'],
  'Consulte resultados de finais com até sete peças. A regra dos 50 lances continua valendo.': ['Look up exact endgame results for positions with up to seven pieces. The 50-move rule still applies.','Consulte resultados de finais com até sete peças. A regra dos 50 lances continua valendo.'],
  'Peças na posição:': ['Pieces in position:','Peças na posição:'],
  'Vez de jogar:': ['Side to move:','Vez de jogar:'],
  'Esta posição ainda tem direitos de roque, que não são codificados pela tablebase.': ['This position still has castling rights, which are not encoded by the tablebase.','Esta posição ainda tem direitos de roque, que não são codificados pela tablebase.'],
  'Esta posição tem uma captura en passant disponível, não representada pela tablebase.': ['This position has an en-passant capture available, which is not represented by the tablebase.','Esta posição tem uma captura en passant disponível, não representada pela tablebase.'],
  'Esta posição não pode ser consultada na tablebase.': ['This position cannot be queried in the tablebase.','Esta posição não pode ser consultada na tablebase.'],
  'Consultar Syzygy': ['Query Syzygy','Consultar Syzygy'],
  'Tentar novamente': ['Try again','Tentar novamente'],
  'Consultando as tablebases…': ['Querying tablebases…','Consultando as tablebases…'],
  'A posição não foi encontrada nas tablebases disponíveis.': ['The position was not found in the available tablebases.','A posição não foi encontrada nas tablebases disponíveis.'],
  'Limite temporário de consultas. Aguarde um minuto antes de tentar novamente.': ['Temporary query limit. Wait one minute before trying again.','Limite temporário de consultas. Aguarde um minuto antes de tentar novamente.'],
  'Outra consulta Syzygy está em andamento nesta aba.': ['Another Syzygy lookup is already running in this tab.','Outra consulta Syzygy está em andamento nesta aba.'],
  'Não foi possível consultar as tablebases agora.': ['The tablebases could not be queried right now.','Não foi possível consultar as tablebases agora.'],
  'Tempo de espera restante:': ['Time remaining:','Tempo de espera restante:'],
  'Vitória forçada para quem joga': ['Forced win for the side to move','Vitória forçada para quem joga'],
  'Derrota forçada para quem joga': ['Forced loss for the side to move','Derrota forçada para quem joga'],
  'Empate com jogo perfeito': ['Draw with perfect play','Empate com jogo perfeito'],
  'Empate pela regra dos 50 lances; seria vitória sem ela': ['Draw under the 50-move rule; a win without it','Empate pela regra dos 50 lances; seria vitória sem ela'],
  'Empate pela regra dos 50 lances; seria derrota sem ela': ['Draw under the 50-move rule; a loss without it','Empate pela regra dos 50 lances; seria derrota sem ela'],
  'Ganho Syzygy; a regra dos 50 lances pode afetar a conversão': ['Syzygy win; the 50-move rule may affect conversion','Ganho Syzygy; a regra dos 50 lances pode afetar a conversão'],
  'Perda Syzygy; a regra dos 50 lances pode afetar a conversão': ['Syzygy loss; the 50-move rule may affect conversion','Perda Syzygy; a regra dos 50 lances pode afetar a conversão'],
  'Possível ganho; efeito da regra dos 50 lances indeterminado': ['Possible win; the effect of the 50-move rule is undetermined','Possível ganho; efeito da regra dos 50 lances indeterminado'],
  'Possível perda; efeito da regra dos 50 lances indeterminado': ['Possible loss; the effect of the 50-move rule is undetermined','Possível perda; efeito da regra dos 50 lances indeterminado'],
  'Resultado desconhecido': ['Unknown result','Resultado desconhecido'],
  'Resultado salvo em cache.': ['Result loaded from cache.','Resultado salvo em cache.'],
  'Xeque-mate.': ['Checkmate.','Xeque-mate.'],
  'Afogamento.': ['Stalemate.','Afogamento.'],
  'Material insuficiente.': ['Insufficient material.','Material insuficiente.'],
  'DTZ (meias-jogadas):': ['DTZ (plies):','DTZ (meias-jogadas):'],
  'DTZ preciso:': ['Precise DTZ:','DTZ preciso:'],
  'DTM (meias-jogadas):': ['DTM (plies):','DTM (meias-jogadas):'],
  'DTC (meias-jogadas):': ['DTC (plies):','DTC (meias-jogadas):'],
  'DTM não está disponível para posições de sete peças.': ['DTM is not available for seven-piece positions.','DTM não está disponível para posições de sete peças.'],
  'Melhores lances segundo Syzygy': ['Best moves according to Syzygy','Melhores lances segundo Syzygy'],
  'Aplicar esta jogada no tabuleiro': ['Play this move on the board','Aplicar esta jogada no tabuleiro'],
  'A posição mudou. Consulte novamente antes de aplicar este lance.': ['The position changed. Query again before playing this move.','A posição mudou. Consulte novamente antes de aplicar este lance.'],
  'A tablebase retornou uma jogada que não é legal nesta posição.': ['The tablebase returned a move that is not legal in this position.','A tablebase retornou uma jogada que não é legal nesta posição.'],
  'A tablebase não retornou lances candidatos para esta posição.': ['The tablebase returned no candidate moves for this position.','A tablebase não retornou lances candidatos para esta posição.'],
  'O tempo de espera terminou. Tente novamente.': ['The cooldown has ended. Try again.','O tempo de espera terminou. Tente novamente.']
});

Object.assign(MESSAGES, {
  "Minha conta": [
    "My account",
    "Minha conta",
    "Mi cuenta",
    "Mon compte",
    "Mein Konto",
    "Il mio account",
    "Mijn account",
    "Мой аккаунт",
    "我的账户",
    "マイアカウント",
    "내 계정",
    "Hesabım",
    "حسابي",
    "मेरा खाता"
  ],
  "Minha evolução": [
    "My progress",
    "Minha evolução",
    "Mi progreso",
    "Ma progression",
    "Mein Fortschritt",
    "I miei progressi",
    "Mijn voortgang",
    "Мой прогресс",
    "我的进步",
    "上達の記録",
    "나의 발전",
    "Gelişimim",
    "تقدمي",
    "मेरी प्रगति"
  ],
  "Seu e-mail": [
    "Your email",
    "Seu e-mail",
    "Tu correo",
    "Votre e-mail",
    "Deine E-Mail",
    "La tua email",
    "Je e-mail",
    "Ваш email",
    "你的邮箱",
    "メールアドレス",
    "이메일",
    "E-postan",
    "بريدك الإلكتروني",
    "आपका ईमेल"
  ],
  "Nome de exibição": [
    "Display name",
    "Nome de exibição",
    "Nombre visible",
    "Nom affiché",
    "Anzeigename",
    "Nome visualizzato",
    "Weergavenaam",
    "Отображаемое имя",
    "显示名称",
    "表示名",
    "표시 이름",
    "Görünen ad",
    "الاسم المعروض",
    "दिखने वाला नाम"
  ],
  "Enviar link de acesso": [
    "Send sign-in link",
    "Enviar link de acesso",
    "Enviar enlace de acceso",
    "Envoyer le lien de connexion",
    "Anmeldelink senden",
    "Invia link di accesso",
    "Stuur inloglink",
    "Отправить ссылку для входа",
    "发送登录链接",
    "ログインリンクを送信",
    "로그인 링크 보내기",
    "Giriş bağlantısı gönder",
    "إرسال رابط تسجيل الدخول",
    "साइन-इन लिंक भेजें"
  ],
  "Salvar perfil": [
    "Save profile",
    "Salvar perfil",
    "Guardar perfil",
    "Enregistrer le profil",
    "Profil speichern",
    "Salva profilo",
    "Profiel opslaan",
    "Сохранить профиль",
    "保存资料",
    "プロフィールを保存",
    "프로필 저장",
    "Profili kaydet",
    "حفظ الملف الشخصي",
    "प्रोफ़ाइल सहेजें"
  ],
  "Sair": [
    "Sign out",
    "Sair",
    "Cerrar sesión",
    "Se déconnecter",
    "Abmelden",
    "Esci",
    "Uitloggen",
    "Выйти",
    "退出登录",
    "ログアウト",
    "로그아웃",
    "Çıkış yap",
    "تسجيل الخروج",
    "साइन आउट"
  ],
  "Perfil salvo.": [
    "Profile saved.",
    "Perfil salvo.",
    "Perfil guardado.",
    "Profil enregistré.",
    "Profil gespeichert.",
    "Profilo salvato.",
    "Profiel opgeslagen.",
    "Профиль сохранён.",
    "资料已保存。",
    "プロフィールを保存しました。",
    "프로필을 저장했습니다.",
    "Profil kaydedildi.",
    "تم حفظ الملف الشخصي.",
    "प्रोफ़ाइल सहेजी गई।"
  ],
  "Sessão encerrada.": [
    "Signed out.",
    "Sessão encerrada.",
    "Sesión cerrada.",
    "Session fermée.",
    "Abgemeldet.",
    "Disconnessione effettuata.",
    "Uitgelogd.",
    "Вы вышли.",
    "已退出。",
    "ログアウトしました。",
    "로그아웃했습니다.",
    "Oturum kapatıldı.",
    "تم تسجيل الخروج.",
    "साइन आउट हो गया।"
  ],
  "Decisões avaliadas": [
    "Decisions analyzed",
    "Decisões avaliadas",
    "Decisiones analizadas",
    "Décisions analysées",
    "Analysierte Entscheidungen",
    "Decisioni analizzate",
    "Geanalyseerde beslissingen",
    "Разобранные решения",
    "已分析决策",
    "分析済みの判断",
    "분석한 결정",
    "İncelenen kararlar",
    "القرارات المحللة",
    "विश्लेषित निर्णय"
  ],
  "Imprecisões e erros": [
    "Inaccuracies and errors",
    "Imprecisões e erros",
    "Imprecisiones y errores",
    "Imprécisions et erreurs",
    "Ungenauigkeiten und Fehler",
    "Imprecisioni ed errori",
    "Onnauwkeurigheden en fouten",
    "Неточности и ошибки",
    "失误与错误",
    "不正確な手とミス",
    "부정확한 수와 실수",
    "İsabetsizlikler ve hatalar",
    "عدم الدقة والأخطاء",
    "अशुद्धियाँ और गलतियाँ"
  ],
  "Melhores lances": [
    "Best moves",
    "Melhores lances",
    "Mejores jugadas",
    "Meilleurs coups",
    "Beste Züge",
    "Mosse migliori",
    "Beste zetten",
    "Лучшие ходы",
    "最佳着法",
    "最善手",
    "최선의 수",
    "En iyi hamleler",
    "أفضل النقلات",
    "सर्वश्रेष्ठ चालें"
  ],
  "Fases com mais erros": [
    "Errors by phase",
    "Fases com mais erros",
    "Errores por fase",
    "Erreurs par phase",
    "Fehler nach Phase",
    "Errori per fase",
    "Fouten per fase",
    "Ошибки по стадиям",
    "各阶段错误",
    "局面別のミス",
    "단계별 실수",
    "Aşamalara göre hatalar",
    "الأخطاء حسب المرحلة",
    "चरण के अनुसार गलतियाँ"
  ],
  "Evolução mensal da taxa de erro": [
    "Monthly error rate",
    "Evolução mensal da taxa de erro",
    "Tasa mensual de errores",
    "Taux d’erreur mensuel",
    "Monatliche Fehlerquote",
    "Tasso mensile di errori",
    "Maandelijks foutpercentage",
    "Доля ошибок по месяцам",
    "每月错误率",
    "月別ミス率",
    "월별 실수율",
    "Aylık hata oranı",
    "معدل الأخطاء الشهري",
    "मासिक गलती दर"
  ],
  "Confira seu e-mail para abrir o link de acesso. O envio pode levar de 30 segundos a 1 minuto. Se não chegar, confira a pasta de spam.": [
    "Check your email for the sign-in link. It may take 30 seconds to a minute. Check your spam folder if it doesn’t arrive.",
    "Confira seu e-mail para abrir o link de acesso. O envio pode levar de 30 segundos a 1 minuto. Se não chegar, confira a pasta de spam.",
    "Revisa tu correo para abrir el enlace. Puede tardar entre 30 segundos y un minuto. Si no llega, revisa el correo no deseado.",
    "Consultez votre e-mail pour ouvrir le lien. Il peut arriver sous 30 secondes à une minute. Vérifiez les courriers indésirables si besoin.",
    "Öffne den Anmeldelink in deiner E-Mail. Der Versand kann 30 Sekunden bis eine Minute dauern. Prüfe bei Bedarf den Spamordner.",
    "Controlla l’email per il link. L’invio può richiedere da 30 secondi a un minuto. Se non arriva, controlla lo spam.",
    "Controleer je e-mail voor de inloglink. Dit kan 30 seconden tot een minuut duren. Kijk zo nodig in je spammap.",
    "Проверьте почту: ссылка может прийти через 30 секунд или минуту. Если письма нет, проверьте спам.",
    "请查收登录邮件。发送可能需要30秒到1分钟，如未收到请查看垃圾邮件。",
    "ログインメールを確認してください。届くまで30秒〜1分かかる場合があります。届かなければ迷惑メールを確認してください。",
    "로그인 링크를 이메일에서 확인하세요. 30초~1분이 걸릴 수 있습니다. 도착하지 않으면 스팸함을 확인하세요.",
    "Giriş bağlantısı için e-postanı kontrol et. 30 saniye ile bir dakika sürebilir. Gelmezse spam klasörüne bak.",
    "تحقق من بريدك لفتح رابط الدخول. قد يستغرق الإرسال من 30 ثانية إلى دقيقة. إذا لم يصلك، فتحقق من مجلد الرسائل غير المرغوب فيها.",
    "साइन-इन लिंक के लिए ईमेल देखें। आने में 30 सेकंड से एक मिनट लग सकता है। न मिले तो स्पैम फ़ोल्डर देखें।"
  ]
});


const completeLanguageRepairs = {
  "Sem posição relevante": ["No relevant position","Sem posição relevante","No hay una posición relevante","Aucune position pertinente","Keine relevante Position","Nessuna posizione rilevante","Geen relevante positie","Нет подходящей позиции","没有相关局面","関連する局面がありません","관련된 포지션 없음","İlgili konum yok","لا يوجد وضع ذو صلة","कोई प्रासंगिक स्थिति नहीं"],
  "Imprecisões ou erros": ["Inaccuracies or errors","Imprecisões ou erros","Imprecisiones o errores","Imprécisions ou erreurs","Ungenauigkeiten oder Fehler","Imprecisioni o errori","Onnauwkeurigheden of fouten","Неточности или ошибки","失误或不精确着法","不正確な手やミス","부정확한 수 또는 실수","İsabetsizlikler veya hatalar","حالات عدم الدقة أو الأخطاء","अशुद्धियाँ या गलतियाँ"],
  "Revisão incompleta": ["Incomplete review","Revisão incompleta","Revisión incompleta","Analyse incomplète","Unvollständige Analyse","Revisione incompleta","Onvolledige analyse","Неполный анализ","分析未完成","分析未完了","분석 미완료","Eksik inceleme","تحليل غير مكتمل","अधूरी समीक्षा"],
  "Fora da amostra": ["Outside the sample","Fora da amostra","Fuera de la muestra","Hors échantillon","Außerhalb der Stichprobe","Fuori dal campione","Buiten de steekproef","Вне выборки","不在样本范围内","サンプル対象外","표본 범위 밖","Örneklem dışında","خارج العينة","नमूने से बाहर"],
  "Ritmo sem calibração": ["Uncalibrated time control","Ritmo sem calibração","Ritmo sin calibrar","Cadence non calibrée","Nicht kalibrierte Bedenkzeit","Ritmo non calibrato","Niet-gekalibreerd speeltempo","Контроль времени без калибровки","未校准的时限模式","未較正の持ち時間","보정되지 않은 시간제","Kalibre edilmemiş tempo","وقت لعب غير معاير","बिना अंशांकन वाला समय नियंत्रण"],
  "Método e validação": ["Method and validation","Método e validação","Método y validación","Méthode et validation","Methode und Validierung","Metodo e convalida","Methode en validatie","Метод и проверка","方法与验证","方法と検証","방법 및 검증","Yöntem ve doğrulama","المنهج والتحقق","विधि और सत्यापन"],
  "Faixa de referência Lichess. Uma partida tem alta incerteza.": ["Lichess reference range. A single game carries substantial uncertainty.","Faixa de referência Lichess. Uma partida tem alta incerteza.","Rango de referencia de Lichess. Una sola partida tiene mucha incertidumbre.","Fourchette de référence Lichess. Une seule partie comporte une forte incertitude.","Lichess-Referenzbereich. Eine einzelne Partie ist mit großer Unsicherheit verbunden.","Intervallo di riferimento Lichess. Una singola partita comporta molta incertezza.","Lichess-referentiebereik. Eén partij brengt veel onzekerheid met zich mee.","Референсный диапазон Lichess. По одной партии оценка очень неточна.","Lichess 参考区间。仅凭一盘棋存在较大不确定性。","Lichess の参考範囲。1 局だけでは不確実性が大きくなります。","Lichess 참고 범위입니다. 한 판만으로는 불확실성이 큽니다.","Lichess referans aralığı. Tek bir oyun yüksek belirsizlik taşır.","النطاق المرجعي في Lichess. تنطوي مباراة واحدة على قدر كبير من عدم اليقين.","Lichess संदर्भ सीमा। केवल एक खेल के आधार पर अनुमान में काफी अनिश्चितता रहती है।"],
  "Nenhum momento destacado na análise disponível.": ["No key moment in the available analysis.","Nenhum momento destacado na análise disponível.","No hay ningún momento clave en el análisis disponible.","Aucun moment clé dans l’analyse disponible.","In der vorliegenden Analyse gibt es keinen hervorgehobenen Moment.","Nessun momento chiave nell’analisi disponibile.","Geen belangrijk moment in de beschikbare analyse.","В доступном анализе нет ключевых моментов.","当前分析中没有可突出的关键时刻。","利用可能な分析に注目すべき局面はありません。","현재 분석에서 강조할 만한 순간이 없습니다.","Mevcut analizde öne çıkan bir an yok.","لا توجد لحظة بارزة في التحليل المتاح.","उपलब्ध विश्लेषण में कोई प्रमुख क्षण नहीं है।"],
  "Poucas decisões úteis para estimar.": ["Too few informative moves to estimate.","Poucas decisões úteis para estimar.","Hay muy pocas jugadas útiles para estimar.","Trop peu de décisions pertinentes pour faire une estimation.","Zu wenige aussagekräftige Entscheidungen für eine Schätzung.","Troppo poche decisioni utili per una stima.","Te weinig bruikbare beslissingen voor een schatting.","Слишком мало значимых решений для оценки.","有效决策太少，无法进行估算。","推定に使える判断が少なすぎます。","추정에 활용할 수 있는 판단이 너무 적습니다.","Tahmin için yeterli sayıda anlamlı karar yok.","عدد القرارات المفيدة للتقدير قليل جدًا.","अनुमान लगाने के लिए उपयोगी निर्णय बहुत कम हैं।"],
  "Origem da partida não identificada no PGN.": ["Game platform unavailable in the PGN.","Origem da partida não identificada no PGN.","No se identifica la plataforma de la partida en el PGN.","La plateforme de la partie n’est pas indiquée dans le PGN.","Die Spielplattform ist im PGN nicht angegeben.","La piattaforma della partita non è indicata nel PGN.","Het PGN vermeldt niet van welk platform de partij afkomstig is.","В PGN не указана платформа, на которой сыграна партия.","PGN 中未标明对局平台。","PGN に対局プラットフォームが記録されていません。","PGN에 대국 플랫폼 정보가 없습니다.","PGN dosyasında oyunun platformu belirtilmemiş.","لا يحدد ملف PGN منصة المباراة.","PGN में खेल का प्लेटफ़ॉर्म दर्ज नहीं है।"],
  "O PGN não informa um rating válido.": ["The PGN has no usable player rating.","O PGN não informa um rating válido.","El PGN no contiene una puntuación válida del jugador.","Le PGN ne contient aucun classement de joueur exploitable.","Das PGN enthält keine verwertbare Spielerstärke.","Il PGN non contiene un rating del giocatore valido.","Het PGN bevat geen bruikbare spelersrating.","В PGN нет действительного рейтинга игрока.","PGN 中没有可用的棋手等级分。","PGN に有効なプレイヤーレーティングがありません。","PGN에 유효한 플레이어 레이팅이 없습니다.","PGN dosyasında geçerli bir oyuncu puanı yok.","لا يحتوي ملف PGN على تصنيف صالح للاعب.","PGN में खिलाड़ी की कोई मान्य रेटिंग नहीं है।"],
  "Estimativa indisponível no bullet.": ["Estimate unavailable for bullet.","Estimativa indisponível no bullet.","Estimación no disponible para bullet.","Estimation indisponible en bullet.","Schätzung für Bullet nicht verfügbar.","Stima non disponibile per il bullet.","Schatting niet beschikbaar voor bullet.","Оценка для блица недоступна.","Bullet 模式暂无估算。","ブレットでは推定できません。","불릿에서는 추정할 수 없습니다.","Bullet temposu için tahmin kullanılamıyor.","التقدير غير متاح لنمط Bullet.","बुलेट के लिए अनुमान उपलब्ध नहीं है।"],
  "Estimativa indisponível no clássico.": ["Estimate unavailable for classical.","Estimativa indisponível no clássico.","Estimación no disponible para clásica.","Estimation indisponible en classique.","Schätzung für klassisches Schach nicht verfügbar.","Stima non disponibile per il classico.","Schatting niet beschikbaar voor klassiek.","Оценка для классического контроля времени недоступна.","经典模式暂无估算。","クラシカルでは推定できません。","클래식에서는 추정할 수 없습니다.","Klasik tempo için tahmin kullanılamıyor.","التقدير غير متاح للنمط الكلاسيكي.","क्लासिकल के लिए अनुमान उपलब्ध नहीं है।"],
  "Escala: ": ["Rating scale: ","Escala: ","Escala de puntuación: ","Échelle de classement : ","Bewertungsskala: ","Scala di valutazione: ","Ratingschaal: ","Шкала рейтинга: ","等级分范围：","レーティング尺度：","레이팅 척도: ","Puan ölçeği: ","مقياس التصنيف: ","रेटिंग पैमाना: "],
  "Detalhes do lance": ["Move details","Detalhes do lance","Detalles de la jugada","Détails du coup","Zugdetails","Dettagli della mossa","Zetdetails","Подробности хода","着法详情","手の詳細","수 상세 정보","Hamle ayrıntıları","تفاصيل النقلة","चाल का विवरण"],
  "Havia mate em ": ["There was mate in ","Havia mate em ","Había mate en ","Il y avait mat en ","Es gab Matt in ","C’era matto in ","Er was mat in ","Был мат в ","有一步可在 ","で詰みがありました（","수 후에 체크메이트가 가능했습니다 ("," hamlede mat vardı (","كان هناك كش مات خلال ","में मात थी ("],
  "Havia mate forçado em ": ["There was a forced mate in ","Havia mate forçado em ","Había un mate forzado en ","Il y avait un mat forcé en ","Es gab ein erzwungenes Matt in ","C’era un matto forzato in ","Er was geforceerd mat in ","Был форсированный мат в ","有强制杀棋，最多 ","で強制詰みがありました（","수 안에 강제 체크메이트가 가능했습니다 ("," hamlede zorunlu mat vardı (","كان هناك كش مات قسري خلال ","में जबरन मात थी ("],
  "Depois do lance, o motor aponta mate em ": ["After the move, the engine finds mate in ","Depois do lance, o motor aponta mate em ","Después de la jugada, el motor encuentra mate en ","Après ce coup, le moteur annonce mat en ","Nach dem Zug findet die Engine Matt in ","Dopo la mossa, il motore trova matto in ","Na deze zet vindt de engine mat in ","После хода движок находит мат в ","走完这步后，引擎发现可在 ","この手の後、エンジンは","이 수 이후 엔진은 "," hamle sonra motor mat buluyor ","بعد النقلة، يجد المحرك كش مات خلال ","इस चाल के बाद इंजन ने मात तक पहुँचने के लिए चालें बताईं: "],
  "abria um ataque descoberto sobre a dama em ": ["opened a discovered attack on the queen on ","abria um ataque descoberto sobre a dama em ","abrió un ataque descubierto a la dama en ","ouvrait une attaque à la découverte contre la dame en ","eröffnete einen Abzugangriff auf die Dame auf ","apriva un attacco scoperto sulla donna in ","opende een ontdekte aanval op de dame op ","открывало вскрытое нападение на ферзя на ","在该位置形成了对皇后的闪击：","でクイーンへのディスカバードアタックを仕掛けました：","에서 퀸을 노리는 디스커버드 어택을 만들었습니다:"," karesine karşı açmaz açma saldırısı başlattı:","فتح هجومًا مكتشفًا على الملكة في "," पर रानी पर खुला हमला शुरू किया "],
  "Voltar ao lance": ["Back to move","Voltar ao lance","Volver a la jugada","Revenir au coup","Zum Zug zurückkehren","Torna alla mossa","Terug naar de zet","Вернуться к ходу","返回该着法","手に戻る","수로 돌아가기","Hamleye dön","العودة إلى النقلة","चाल पर लौटें"],
  "A explicação aparece quando esta posição for revisada.": ["The explanation appears once this position is reviewed.","A explicação aparece quando esta posição for revisada.","La explicación aparecerá cuando se analice esta posición.","L’explication apparaîtra lorsque cette position aura été analysée.","Die Erklärung erscheint, sobald diese Stellung analysiert wurde.","La spiegazione apparirà quando questa posizione sarà analizzata.","De uitleg verschijnt zodra deze stelling is geanalyseerd.","Объяснение появится после анализа этой позиции.","分析此局面后会显示解释。","この局面を分析すると解説が表示されます。","이 포지션을 분석하면 설명이 표시됩니다.","Bu konum analiz edildiğinde açıklama gösterilir.","سيظهر الشرح بعد تحليل هذا الوضع.","इस स्थिति का विश्लेषण होने पर स्पष्टीकरण दिखाई देगा।"],
  "Selecione um lance no histórico ou no gráfico.": ["Select a move in the list or chart.","Selecione um lance no histórico ou no gráfico.","Selecciona una jugada en la lista o en el gráfico.","Sélectionnez un coup dans la liste ou sur le graphique.","Wähle einen Zug in der Liste oder im Diagramm aus.","Seleziona una mossa nell’elenco o nel grafico.","Selecteer een zet in de lijst of grafiek.","Выберите ход в списке или на графике.","请在着法列表或图表中选择一步棋。","棋譜リストまたはグラフから手を選択してください。","수 목록이나 그래프에서 수를 선택하세요.","Listeden veya grafikten bir hamle seçin.","اختر نقلة من القائمة أو الرسم البياني.","सूची या ग्राफ़ में कोई चाल चुनें।"],
  "Explicar": ["Explain","Explicar","Explicar","Expliquer","Erklären","Spiega","Uitleggen","Объяснить","解释","解説","설명","Açıkla","اشرح","समझाएँ"],
  "Meus erros": ["My mistakes","Meus erros","Mis errores","Mes erreurs","Meine Fehler","I miei errori","Mijn fouten","Мои ошибки","我的错误","自分のミス","내 실수","Hatalarım","أخطائي","मेरी गलतियाँ"],
  "Todos os lances": ["All moves","Todos os lances","Todas las jugadas","Tous les coups","Alle Züge","Tutte le mosse","Alle zetten","Все ходы","所有着法","すべての手","모든 수","Tüm hamleler","كل النقلات","सभी चालें"],
  "Erros das brancas": ["White mistakes","Erros das brancas","Errores de las blancas","Erreurs des Blancs","Fehler von Weiß","Errori del Bianco","Fouten van wit","Ошибки белых","白方的错误","白のミス","백의 실수","Beyazın hataları","أخطاء الأبيض","सफ़ेद की गलतियाँ"],
  "Erros das pretas": ["Black mistakes","Erros das pretas","Errores de las negras","Erreurs des Noirs","Fehler von Schwarz","Errori del Nero","Fouten van zwart","Ошибки чёрных","黑方的错误","黒のミス","흑의 실수","Siyahın hataları","أخطاء الأسود","काले की गलतियाँ"],
  "Link da partida": ["Game link","Link da partida","Enlace de la partida","Lien de la partie","Partielink","Link della partita","Partijlink","Ссылка на партию","对局链接","対局リンク","대국 링크","Oyun bağlantısı","رابط المباراة","खेल का लिंक"],
  "Abrir link": ["Open link","Abrir link","Abrir enlace","Ouvrir le lien","Link öffnen","Apri link","Link openen","Открыть ссылку","打开链接","リンクを開く","링크 열기","Bağlantıyı aç","فتح الرابط","लिंक खोलें"],
  "Explicar no tabuleiro": ["Explain on the board","Explicar no tabuleiro","Explicar en el tablero","Expliquer sur l’échiquier","Auf dem Brett erklären","Spiega sulla scacchiera","Uitleg op het bord","Объяснить на доске","在棋盘上解释","盤面上で解説","보드에서 설명","Tahtada açıkla","اشرح على الرقعة","बिसात पर समझाएँ"],
  "Encerrar demonstração": ["End demonstration","Encerrar demonstração","Finalizar demostración","Terminer la démonstration","Vorführung beenden","Termina dimostrazione","Demonstratie beëindigen","Завершить демонстрацию","结束演示","デモを終了","시연 종료","Gösterimi bitir","إنهاء العرض التوضيحي","प्रदर्शन समाप्त करें"],
  "Voltar à explicação": ["Back to explanation","Voltar à explicação","Volver a la explicación","Revenir à l’explication","Zurück zur Erklärung","Torna alla spiegazione","Terug naar de uitleg","Вернуться к объяснению","返回解释","解説に戻る","설명으로 돌아가기","Açıklamaya dön","العودة إلى الشرح","स्पष्टीकरण पर लौटें"],
  "Ver dica": ["Show hint","Ver dica","Ver pista","Afficher l’indice","Hinweis anzeigen","Mostra suggerimento","Hint tonen","Показать подсказку","显示提示","ヒントを表示","힌트 보기","İpucunu göster","إظهار التلميح","संकेत दिखाएँ"],
  "Ocultar dica": ["Hide hint","Ocultar dica","Ocultar pista","Masquer l’indice","Hinweis ausblenden","Nascondi suggerimento","Hint verbergen","Скрыть подсказку","隐藏提示","ヒントを隠す","힌트 숨기기","İpucunu gizle","إخفاء التلميح","संकेत छिपाएँ"],
  "Tentar de novo": ["Try again","Tentar de novo","Intentarlo de nuevo","Réessayer","Erneut versuchen","Riprova","Opnieuw proberen","Попробовать снова","再试一次","もう一度試す","다시 시도","Tekrar dene","حاول مرة أخرى","फिर से प्रयास करें"],
  "Revisão salva": ["Saved review","Revisão salva","Análisis guardado","Analyse enregistrée","Gespeicherte Analyse","Analisi salvata","Opgeslagen analyse","Сохранённый анализ","已保存的分析","保存済みの分析","저장된 분석","Kaydedilmiş analiz","تحليل محفوظ","सहेजा गया विश्लेषण"],
  "Sincronizar entre dispositivos": ["Sync across devices","Sincronizar entre dispositivos","Sincronizar entre dispositivos","Synchroniser entre appareils","Zwischen Geräten synchronisieren","Sincronizza tra dispositivi","Synchroniseren tussen apparaten","Синхронизация между устройствами","在设备间同步","デバイス間で同期","기기 간 동기화","Cihazlar arasında eşitle","المزامنة بين الأجهزة","डिवाइसों के बीच सिंक करें"],
  "Sincronizar agora": ["Sync now","Sincronizar agora","Sincronizar ahora","Synchroniser maintenant","Jetzt synchronisieren","Sincronizza ora","Nu synchroniseren","Синхронизировать сейчас","立即同步","今すぐ同期","지금 동기화","Şimdi eşitle","زامن الآن","अभी सिंक करें"],
  "Código de sincronização": ["Sync code","Código de sincronização","Código de sincronización","Code de synchronisation","Synchronisierungscode","Codice di sincronizzazione","Synchronisatiecode","Код синхронизации","同步代码","同期コード","동기화 코드","Eşitleme kodu","رمز المزامنة","सिंक कोड"],
  "Criar código": ["Create code","Criar código","Crear código","Créer un code","Code erstellen","Crea codice","Code maken","Создать код","创建代码","コードを作成","코드 만들기","Kod oluştur","إنشاء رمز","कोड बनाएँ"],
  "Copiar código": ["Copy code","Copiar código","Copiar código","Copier le code","Code kopieren","Copia codice","Code kopiëren","Скопировать код","复制代码","コードをコピー","코드 복사","Kodu kopyala","نسخ الرمز","कोड कॉपी करें"],
  "Abrir revisão salva": ["Open saved review","Abrir revisão salva","Abrir análisis guardado","Ouvrir l’analyse enregistrée","Gespeicherte Analyse öffnen","Apri analisi salvata","Opgeslagen analyse openen","Открыть сохранённый анализ","打开已保存的分析","保存済みの分析を開く","저장된 분석 열기","Kaydedilmiş analizi aç","فتح التحليل المحفوظ","सहेजा गया विश्लेषण खोलें"],
  "Ir ao painel": ["Go to analysis panel","Ir ao painel","Ir al panel de análisis","Aller au panneau d’analyse","Zum Analysebereich","Vai al pannello di analisi","Naar het analysepaneel","Перейти к панели анализа","转到分析面板","分析パネルへ移動","분석 패널로 이동","Analiz paneline git","الانتقال إلى لوحة التحليل","विश्लेषण पैनल पर जाएँ"],
  "Ir ao tabuleiro": ["Go to board","Ir ao tabuleiro","Ir al tablero","Aller à l’échiquier","Zum Brett","Vai alla scacchiera","Naar het bord","Перейти к доске","转到棋盘","盤面へ移動","보드로 이동","Tahtaya git","الانتقال إلى الرقعة","बिसात पर जाएँ"],
  "Precisão estimada por um modelo provisório.": ["Accuracy is estimated with a provisional model.","Precisão estimada por um modelo provisório.","La precisión se estima con un modelo provisional.","La précision est estimée à l’aide d’un modèle provisoire.","Die Genauigkeit wird mit einem vorläufigen Modell geschätzt.","La precisione è stimata con un modello provvisorio.","De nauwkeurigheid wordt geschat met een voorlopig model.","Точность оценивается предварительной моделью.","准确率由临时模型估算。","精度は暫定モデルで推定されます。","정확도는 임시 모델로 추정됩니다.","Doğruluk geçici bir modelle tahmin edilir.","تُقدّر الدقة باستخدام نموذج مؤقت.","सटीकता का अनुमान एक अस्थायी मॉडल से लगाया जाता है।"],
  "Comparação com Stockfish 19": ["Comparison with Stockfish 19","Comparação com Stockfish 19","Comparación con Stockfish 19","Comparaison avec Stockfish 19","Vergleich mit Stockfish 19","Confronto con Stockfish 19","Vergelijking met Stockfish 19","Сравнение со Stockfish 19","与 Stockfish 19 比较","Stockfish 19 との比較","Stockfish 19과 비교","Stockfish 19 ile karşılaştırma","مقارنة مع Stockfish 19","Stockfish 19 से तुलना"],
  "O Stockfish ainda não analisou esta posição. A tablebase é independente do motor.": ["Stockfish has not analyzed this position yet. The tablebase is independent of the engine.","O Stockfish ainda não analisou esta posição. A tablebase é independente do motor.","Stockfish todavía no ha analizado esta posición. La tabla de finales es independiente del motor.","Stockfish n’a pas encore analysé cette position. La table de finales est indépendante du moteur.","Stockfish hat diese Stellung noch nicht analysiert. Die Endspieldatenbank ist unabhängig von der Engine.","Stockfish non ha ancora analizzato questa posizione. La tablebase è indipendente dal motore.","Stockfish heeft deze stelling nog niet geanalyseerd. De tablebase staat los van de engine.","Stockfish ещё не анализировал эту позицию. Таблица окончаний не зависит от движка.","Stockfish 尚未分析此局面。残局库独立于引擎。","Stockfish はまだこの局面を分析していません。テーブルベースはエンジンとは独立しています。","Stockfish가 아직 이 포지션을 분석하지 않았습니다. 테이블베이스는 엔진과 별개입니다.","Stockfish bu konumu henüz analiz etmedi. Tablebase motordan bağımsızdır.","لم يقم Stockfish بتحليل هذا الوضع بعد. قاعدة بيانات النهايات مستقلة عن المحرك.","Stockfish ने अभी इस स्थिति का विश्लेषण नहीं किया है। टेबलबेस इंजन से स्वतंत्र है।"],
  "Analisar com Stockfish em Variantes": ["Analyze with Stockfish in Variations","Analisar com Stockfish em Variantes","Analizar con Stockfish en Variantes","Analyser avec Stockfish dans les variantes","Mit Stockfish in Varianten analysieren","Analizza con Stockfish nelle varianti","Analyseren met Stockfish in varianten","Анализировать Stockfish в вариантах","使用 Stockfish 分析变例","Stockfish で変化を分析","Stockfish로 수순 분석","Varyantlarda Stockfish ile analiz et","حلّل باستخدام Stockfish في التفرعات","वेरिएशन में Stockfish से विश्लेषण करें"],
  "Melhor lance do Stockfish:": ["Stockfish best move:","Melhor lance do Stockfish:","Mejor jugada de Stockfish:","Meilleur coup de Stockfish :","Bester Zug von Stockfish:","Migliore mossa di Stockfish:","Beste zet van Stockfish:","Лучший ход Stockfish:","Stockfish 的最佳着法：","Stockfish の最善手：","Stockfish의 최선의 수:","Stockfish'in en iyi hamlesi:","أفضل نقلة لدى Stockfish:","Stockfish की सर्वश्रेष्ठ चाल:"],
  "Profundidade:": ["Depth:","Profundidade:","Profundidad:","Profondeur :","Tiefe:","Profondità:","Diepte:","Глубина:","深度：","深さ：","깊이:","Derinlik:","العمق:","गहराई:"],
  "Avaliação:": ["Evaluation:","Avaliação:","Evaluación:","Évaluation :","Bewertung:","Valutazione:","Evaluatie:","Оценка:","评估：","評価：","평가:","Değerlendirme:","التقييم:","मूल्यांकन:"],
  "Stockfish e Syzygy indicam o mesmo melhor lance.": ["Stockfish and Syzygy agree on the same best move.","Stockfish e Syzygy indicam o mesmo melhor lance.","Stockfish y Syzygy señalan la misma mejor jugada.","Stockfish et Syzygy indiquent le même meilleur coup.","Stockfish und Syzygy empfehlen denselben besten Zug.","Stockfish e Syzygy indicano la stessa mossa migliore.","Stockfish en Syzygy geven dezelfde beste zet aan.","Stockfish и Syzygy указывают на один и тот же лучший ход.","Stockfish 与 Syzygy 指向相同的最佳着法。","Stockfish と Syzygy は同じ最善手を示しています。","Stockfish와 Syzygy가 같은 최선의 수를 가리킵니다.","Stockfish ve Syzygy aynı en iyi hamleyi gösteriyor.","يشير Stockfish وSyzygy إلى أفضل نقلة نفسها.","Stockfish और Syzygy एक ही सर्वश्रेष्ठ चाल बताते हैं।"],
  "O lance do Stockfish tem o mesmo resultado WDL e DTZ preciso do melhor lance Syzygy.": ["Stockfish chose another move with the same WDL result and precise DTZ as Syzygy’s best move.","O lance do Stockfish tem o mesmo resultado WDL e DTZ preciso do melhor lance Syzygy.","La jugada de Stockfish tiene el mismo resultado WDL y el mismo DTZ exacto que la mejor jugada de Syzygy.","Le coup de Stockfish obtient le même résultat WDL et le même DTZ précis que le meilleur coup de Syzygy.","Der Stockfish-Zug hat dasselbe WDL-Ergebnis und denselben exakten DTZ-Wert wie der beste Syzygy-Zug.","La mossa di Stockfish ha lo stesso risultato WDL e lo stesso DTZ preciso della migliore mossa di Syzygy.","De zet van Stockfish heeft hetzelfde WDL-resultaat en dezelfde nauwkeurige DTZ als de beste zet van Syzygy.","Ход Stockfish имеет тот же результат WDL и точное значение DTZ, что и лучший ход Syzygy.","Stockfish 的着法与 Syzygy 最佳着法具有相同的 WDL 结果和精确 DTZ。","Stockfish の手は Syzygy の最善手と同じ WDL 結果および正確な DTZ です。","Stockfish의 수는 Syzygy 최선의 수와 WDL 결과 및 정확한 DTZ가 같습니다.","Stockfish hamlesi, Syzygy'nin en iyi hamlesiyle aynı WDL sonucuna ve kesin DTZ değerine sahip.","تحقق نقلة Stockfish نتيجة WDL وقيمة DTZ الدقيقة نفسيهما لأفضل نقلة في Syzygy.","Stockfish की चाल का WDL परिणाम और सटीक DTZ, Syzygy की सर्वश्रेष्ठ चाल के समान है।"],
  "O lance do Stockfish tem a mesma categoria e DTZ arredondado; a igualdade exata não está confirmada.": ["Stockfish chose a move with the same category and rounded DTZ; an exact tie is not confirmed.","O lance do Stockfish tem a mesma categoria e DTZ arredondado; a igualdade exata não está confirmada.","La jugada de Stockfish tiene la misma categoría y el DTZ redondeado; no se confirma un empate exacto.","Le coup de Stockfish a la même catégorie et le même DTZ arrondi ; une égalité exacte n’est pas confirmée.","Der Stockfish-Zug hat dieselbe Kategorie und den gerundeten DTZ-Wert; Gleichstand ist nicht bestätigt.","La mossa di Stockfish ha la stessa categoria e il DTZ arrotondato; la parità esatta non è confermata.","De zet van Stockfish heeft dezelfde categorie en afgeronde DTZ; een exacte gelijke stand is niet bevestigd.","Ход Stockfish имеет ту же категорию и округлённый DTZ; точное равенство не подтверждено.","Stockfish 的着法类别和四舍五入后的 DTZ 相同，但无法确认完全相等。","Stockfish の手は同じカテゴリと丸めた DTZ ですが、完全な同等性は確認されていません。","Stockfish의 수는 같은 범주와 반올림된 DTZ를 갖지만 정확히 동등한지는 확인되지 않았습니다.","Stockfish hamlesi aynı kategoriye ve yuvarlanmış DTZ değerine sahip; tam eşitlik doğrulanmadı.","لنقلة Stockfish الفئة نفسها وقيمة DTZ المقربة نفسها، لكن لم يتم تأكيد التعادل التام.","Stockfish की चाल की श्रेणी और पूर्णांकित DTZ समान हैं, लेकिन सटीक बराबरी की पुष्टि नहीं हुई है।"],
  "O melhor lance do Stockfish aparece em outra posição na lista Syzygy:": ["Stockfish’s best move appears lower in the Syzygy move list:","O melhor lance do Stockfish aparece em outra posição na lista Syzygy:","La mejor jugada de Stockfish aparece en otra posición de la lista de Syzygy:","Le meilleur coup de Stockfish apparaît à une autre position dans la liste Syzygy :","Der beste Stockfish-Zug steht an einer anderen Stelle in der Syzygy-Liste:","La migliore mossa di Stockfish compare in un'altra posizione nell'elenco Syzygy:","De beste zet van Stockfish staat op een andere positie in de Syzygy-lijst:","Лучший ход Stockfish находится на другой позиции в списке Syzygy:","Stockfish 的最佳着法出现在 Syzygy 列表的另一位置：","Stockfish の最善手は Syzygy の手の一覧で別の順位にあります：","Stockfish의 최선의 수는 Syzygy 목록의 다른 순위에 있습니다:","Stockfish'in en iyi hamlesi Syzygy listesinde başka bir sırada yer alıyor:","تظهر أفضل نقلة لدى Stockfish في موضع آخر من قائمة Syzygy:","Stockfish की सर्वश्रेष्ठ चाल Syzygy सूची में किसी अन्य स्थान पर है:"],
  "O melhor lance do Stockfish não aparece na lista de candidatos retornada pela tablebase.": ["Stockfish’s best move is not in the candidate list returned by the tablebase.","O melhor lance do Stockfish não aparece na lista de candidatos retornada pela tablebase.","La mejor jugada de Stockfish no aparece en la lista de candidatas devuelta por la tabla de finales.","Le meilleur coup de Stockfish ne figure pas dans la liste des coups candidats renvoyée par la table de finales.","Der beste Stockfish-Zug ist nicht in der von der Tablebase zurückgegebenen Kandidatenliste enthalten.","La migliore mossa di Stockfish non compare nell'elenco delle mosse candidate restituito dalla tablebase.","De beste zet van Stockfish staat niet in de kandidatenlijst van de tablebase.","Лучшего хода Stockfish нет в списке кандидатов, возвращённом таблицей окончаний.","残局库返回的候选着法列表中没有 Stockfish 的最佳着法。","テーブルベースが返した候補手の一覧に Stockfish の最善手はありません。","테이블베이스가 반환한 후보 목록에 Stockfish의 최선의 수가 없습니다.","Stockfish'in en iyi hamlesi tablebase tarafından döndürülen aday listesinde yok.","أفضل نقلة لدى Stockfish غير موجودة في قائمة النقلات المرشحة التي أعادتها قاعدة بيانات النهايات.","टेबलबेस की उम्मीदवार सूची में Stockfish की सर्वश्रेष्ठ चाल मौजूद नहीं है।"],
  "A tablebase não retornou lances para comparar.": ["The tablebase returned no moves to compare.","A tablebase não retornou lances para comparar.","La tabla de finales no devolvió jugadas para comparar.","La table de finales n’a renvoyé aucun coup à comparer.","Die Tablebase hat keine Züge zum Vergleichen zurückgegeben.","La tablebase non ha restituito mosse da confrontare.","De tablebase heeft geen zetten teruggegeven om te vergelijken.","Таблица окончаний не вернула ходов для сравнения.","残局库没有返回可供比较的着法。","テーブルベースから比較する手が返されませんでした。","테이블베이스가 비교할 수를 반환하지 않았습니다.","Tablebase karşılaştırılacak hamle döndürmedi.","لم تُرجع قاعدة بيانات النهايات أي نقلات للمقارنة.","टेबलबेस ने तुलना के लिए कोई चाल नहीं लौटाई।"],
  "Não foi possível identificar o melhor lance do Stockfish.": ["Could not identify Stockfish’s best move.","Não foi possível identificar o melhor lance do Stockfish.","No se pudo identificar la mejor jugada de Stockfish.","Impossible d’identifier le meilleur coup de Stockfish.","Der beste Stockfish-Zug konnte nicht ermittelt werden.","Impossibile identificare la migliore mossa di Stockfish.","De beste zet van Stockfish kon niet worden vastgesteld.","Не удалось определить лучший ход Stockfish.","无法识别 Stockfish 的最佳着法。","Stockfish の最善手を特定できませんでした。","Stockfish의 최선의 수를 확인할 수 없습니다.","Stockfish'in en iyi hamlesi belirlenemedi.","تعذر تحديد أفضل نقلة لدى Stockfish.","Stockfish की सर्वश्रेष्ठ चाल की पहचान नहीं हो सकी।"],
  "lance da lista Syzygy": ["move in the Syzygy list","lance da lista Syzygy","jugada de la lista de Syzygy","coup de la liste Syzygy","Zug aus der Syzygy-Liste","mossa nell'elenco Syzygy","zet uit de Syzygy-lijst","ход из списка Syzygy","Syzygy 列表中的着法","Syzygy の一覧にある手","Syzygy 목록의 수","Syzygy listesindeki hamle","نقلة من قائمة Syzygy","Syzygy सूची की चाल"],
  "Melhor lance Syzygy:": ["Syzygy best move:","Melhor lance Syzygy:","Mejor jugada de Syzygy:","Meilleur coup Syzygy :","Bester Syzygy-Zug:","Migliore mossa Syzygy:","Beste zet van Syzygy:","Лучший ход Syzygy:","Syzygy 最佳着法：","Syzygy の最善手：","Syzygy 최선의 수:","Syzygy'nin en iyi hamlesi:","أفضل نقلة في Syzygy:","Syzygy की सर्वश्रेष्ठ चाल:"],
  "Tablebases Syzygy": ["Syzygy tablebases","Tablebases Syzygy","Tablas de finales Syzygy","Tables de finales Syzygy","Syzygy-Endspieldatenbanken","Tablebase Syzygy","Syzygy-tablebases","Таблицы окончаний Syzygy","Syzygy 残局库","Syzygy テーブルベース","Syzygy 테이블베이스","Syzygy tablebase'leri","قواعد بيانات نهايات Syzygy","Syzygy एंडगेम टेबलबेस"],
  "Consulte resultados de finais com até sete peças. A regra dos 50 lances continua valendo.": ["Look up exact endgame results for positions with up to seven pieces. The 50-move rule still applies.","Consulte resultados de finais com até sete peças. A regra dos 50 lances continua valendo.","Consulta los resultados exactos de finales con hasta siete piezas. Se sigue aplicando la regla de los 50 movimientos.","Consultez les résultats exacts des finales comportant jusqu’à sept pièces. La règle des 50 coups reste applicable.","Rufe exakte Endspielergebnisse für Stellungen mit bis zu sieben Figuren ab. Die 50-Züge-Regel gilt weiterhin.","Consulta i risultati esatti dei finali con un massimo di sette pezzi. La regola delle 50 mosse resta valida.","Bekijk exacte eindspelresultaten voor stellingen met maximaal zeven stukken. De 50-zettenregel blijft gelden.","Проверяйте точные результаты окончаний с числом фигур до семи. Правило 50 ходов продолжает действовать.","查询最多包含七个棋子的残局的精确结果。仍适用 50 回合规则。","最大 7 駒の局面の正確なエンドゲーム結果を確認できます。50 手ルールは引き続き適用されます。","최대 7개의 기물이 있는 엔드게임의 정확한 결과를 확인합니다. 50수 규칙은 계속 적용됩니다.","Yedi taşa kadar olan konumların kesin oyunsonu sonuçlarını görüntüleyin. 50 hamle kuralı geçerlidir.","اعرض نتائج نهايات اللعب الدقيقة للوضعيات التي تحتوي على سبع قطع كحد أقصى. تظل قاعدة الخمسين نقلة سارية.","अधिकतम सात मोहरों वाली स्थितियों के सटीक एंडगेम परिणाम देखें। 50 चाल का नियम लागू रहता है।"],
  "Peças na posição:": ["Pieces in position:","Peças na posição:","Piezas en la posición:","Pièces sur l’échiquier :","Figuren auf dem Brett:","Pezzi sulla scacchiera:","Stukken op het bord:","Фигур на доске:","局面中的棋子：","局面の駒：","포지션의 기물:","Konumdaki taşlar:","القطع في الوضعية:","स्थिति में मोहरे:"],
  "Vez de jogar:": ["Side to move:","Vez de jogar:","Turno de juego:","Trait :","Am Zug:","Tratto:","Aan zet:","Ход:","行棋方：","手番：","둘 차례:","Sıra:","الدور على:","चलने की बारी:"],
  "Esta posição ainda tem direitos de roque, que não são codificados pela tablebase.": ["This position still has castling rights, which are not encoded by the tablebase.","Esta posição ainda tem direitos de roque, que não são codificados pela tablebase.","Esta posición aún conserva derechos de enroque, que la tabla de finales no codifica.","Cette position conserve des droits au roque, qui ne sont pas encodés dans la table de finales.","Diese Stellung hat noch Rochaderechte, die in der Tablebase nicht codiert sind.","Questa posizione conserva i diritti di arrocco, che non sono codificati nella tablebase.","Deze stelling heeft nog rokaderechten, die niet in de tablebase zijn vastgelegd.","В этой позиции ещё есть права на рокировку, которые не закодированы в таблице окончаний.","此局面仍有易位权，而残局库不会编码这一信息。","この局面にはキャスリング権が残っていますが、テーブルベースには記録されません。","이 포지션에는 캐슬링 권리가 남아 있지만 테이블베이스에는 기록되지 않습니다.","Bu konumda hâlâ rok hakları var; bunlar tablebase'de kodlanmaz.","في هذه الوضعية لا تزال حقوق التبييت قائمة، ولا تسجلها قاعدة بيانات النهايات.","इस स्थिति में अभी भी कैसलिंग अधिकार हैं, जिन्हें टेबलबेस में दर्ज नहीं किया जाता।"],
  "Esta posição tem uma captura en passant disponível, não representada pela tablebase.": ["This position has an en-passant capture available, which is not represented by the tablebase.","Esta posição tem uma captura en passant disponível, não representada pela tablebase.","Esta posición permite una captura al paso, que no está representada en la tabla de finales.","Cette position permet une prise en passant, qui n’est pas représentée dans la table de finales.","In dieser Stellung ist ein En-passant-Schlag möglich, der in der Tablebase nicht dargestellt wird.","In questa posizione è possibile una cattura en passant, non rappresentata nella tablebase.","In deze stelling is en passant slaan mogelijk; dit wordt niet weergegeven in de tablebase.","В этой позиции возможен взятие на проходе, которое не представлено в таблице окончаний.","此局面允许吃过路兵，但残局库不会表示这一规则状态。","この局面ではアンパッサンが可能ですが、テーブルベースには反映されません。","이 포지션에는 앙파상 캡처가 가능하지만 테이블베이스에는 표현되지 않습니다.","Bu konumda geçerken alma mümkündür; bu hak tablebase'de gösterilmez.","تتوفر في هذه الوضعية نقلة أخذ بالتجاوز، ولا تمثلها قاعدة بيانات النهايات.","इस स्थिति में एन पासां से मोहरा मारना संभव है, जिसे टेबलबेस में दर्शाया नहीं जाता।"],
  "Esta posição não pode ser consultada na tablebase.": ["This position cannot be queried in the tablebase.","Esta posição não pode ser consultada na tablebase.","Esta posición no se puede consultar en la tabla de finales.","Cette position ne peut pas être interrogée dans la table de finales.","Diese Stellung kann nicht in der Tablebase abgefragt werden.","Questa posizione non può essere consultata nella tablebase.","Deze stelling kan niet in de tablebase worden opgevraagd.","Эту позицию нельзя проверить по таблице окончаний.","无法在残局库中查询此局面。","この局面はテーブルベースで検索できません。","이 포지션은 테이블베이스에서 조회할 수 없습니다.","Bu konum tablebase'de sorgulanamaz.","لا يمكن الاستعلام عن هذه الوضعية في قاعدة بيانات النهايات.","इस स्थिति को टेबलबेस में नहीं देखा जा सकता।"],
  "Consultar Syzygy": ["Query Syzygy","Consultar Syzygy","Consultar Syzygy","Consulter Syzygy","Syzygy abfragen","Consulta Syzygy","Syzygy raadplegen","Запросить Syzygy","查询 Syzygy","Syzygy を照会","Syzygy 조회","Syzygy'yi sorgula","استعلام Syzygy","Syzygy से पूछें"],
  "Tentar novamente": ["Try again","Tentar novamente","Intentar de nuevo","Réessayer","Erneut versuchen","Riprova","Opnieuw proberen","Повторить попытку","重试","再試行","다시 시도","Yeniden dene","حاول مجددًا","फिर से प्रयास करें"],
  "Consultando as tablebases…": ["Querying tablebases…","Consultando as tablebases…","Consultando las tablas de finales…","Interrogation des tables de finales…","Endspieldatenbanken werden abgefragt…","Consultazione delle tablebase…","Tablebases worden geraadpleegd…","Запрос к таблицам окончаний…","正在查询残局库…","テーブルベースを照会中…","테이블베이스 조회 중…","Tablebase sorgulanıyor…","جارٍ الاستعلام عن قواعد بيانات النهايات…","टेबलबेस से जानकारी ली जा रही है…"],
  "A posição não foi encontrada nas tablebases disponíveis.": ["The position was not found in the available tablebases.","A posição não foi encontrada nas tablebases disponíveis.","La posición no se encontró en las tablas de finales disponibles.","La position est introuvable dans les tables de finales disponibles.","Die Stellung wurde in den verfügbaren Tablebases nicht gefunden.","La posizione non è stata trovata nelle tablebase disponibili.","De stelling is niet gevonden in de beschikbare tablebases.","Позиция не найдена в доступных таблицах окончаний.","在可用的残局库中找不到此局面。","利用可能なテーブルベースにこの局面はありません。","사용 가능한 테이블베이스에서 이 포지션을 찾을 수 없습니다.","Konum, kullanılabilir tablebase'lerde bulunamadı.","لم يتم العثور على الوضعية في قواعد بيانات النهايات المتاحة.","यह स्थिति उपलब्ध टेबलबेस में नहीं मिली।"],
  "Limite temporário de consultas. Aguarde um minuto antes de tentar novamente.": ["Temporary query limit. Wait one minute before trying again.","Limite temporário de consultas. Aguarde um minuto antes de tentar novamente.","Límite temporal de consultas. Espera un minuto antes de intentarlo de nuevo.","Limite temporaire de requêtes. Attendez une minute avant de réessayer.","Vorübergehendes Abfragelimit. Warte eine Minute und versuche es erneut.","Limite temporaneo di richieste. Attendi un minuto prima di riprovare.","Tijdelijke aanvraaglimiet. Wacht een minuut voordat je het opnieuw probeert.","Временный лимит запросов. Подождите минуту и повторите попытку.","查询次数暂时受限。请等待一分钟后重试。","一時的な照会制限です。1 分待ってから再試行してください。","일시적인 조회 제한입니다. 1분 후 다시 시도하세요.","Geçici sorgu sınırı. Yeniden denemeden önce bir dakika bekleyin.","تم بلوغ الحد المؤقت للاستعلامات. انتظر دقيقة قبل المحاولة مجددًا.","अस्थायी क्वेरी सीमा। दोबारा प्रयास करने से पहले एक मिनट प्रतीक्षा करें।"],
  "Outra consulta Syzygy está em andamento nesta aba.": ["Another Syzygy lookup is already running in this tab.","Outra consulta Syzygy está em andamento nesta aba.","Ya hay otra consulta de Syzygy en curso en esta pestaña.","Une autre requête Syzygy est déjà en cours dans cet onglet.","In diesem Tab läuft bereits eine weitere Syzygy-Abfrage.","In questa scheda è già in corso un'altra richiesta Syzygy.","Er wordt al een andere Syzygy-aanvraag uitgevoerd in dit tabblad.","В этой вкладке уже выполняется другой запрос Syzygy.","此标签页中已有一个 Syzygy 查询正在进行。","このタブではすでに別の Syzygy 照会が実行中です。","이 탭에서 다른 Syzygy 조회가 이미 진행 중입니다.","Bu sekmede başka bir Syzygy sorgusu zaten sürüyor.","يوجد استعلام Syzygy آخر قيد التنفيذ في علامة التبويب هذه.","इस टैब में एक और Syzygy क्वेरी पहले से चल रही है।"],
  "Não foi possível consultar as tablebases agora.": ["The tablebases could not be queried right now.","Não foi possível consultar as tablebases agora.","No se pudieron consultar las tablas de finales ahora.","Impossible d’interroger les tables de finales pour le moment.","Die Tablebases können derzeit nicht abgefragt werden.","Impossibile consultare le tablebase in questo momento.","De tablebases kunnen nu niet worden geraadpleegd.","Сейчас не удалось выполнить запрос к таблицам окончаний.","现在无法查询残局库。","現在テーブルベースを照会できません。","지금은 테이블베이스를 조회할 수 없습니다.","Tablebase'lere şu anda erişilemiyor.","تعذر الاستعلام عن قواعد بيانات النهايات الآن.","अभी टेबलबेस से जानकारी नहीं ली जा सकी।"],
  "Tempo de espera restante:": ["Time remaining:","Tempo de espera restante:","Tiempo restante:","Temps d’attente restant :","Verbleibende Wartezeit:","Tempo di attesa rimanente:","Resterende wachttijd:","Осталось ждать:","剩余等待时间：","残り待機時間：","남은 대기 시간:","Kalan bekleme süresi:","الوقت المتبقي للانتظار:","शेष प्रतीक्षा समय:"],
  "Vitória forçada para quem joga": ["Forced win for the side to move","Vitória forçada para quem joga","Victoria forzada para quien juega","Gain forcé pour le camp au trait","Erzwungener Sieg für die Seite am Zug","Vittoria forzata per chi muove","Geforceerde winst voor de speler aan zet","Форсированный выигрыш для стороны, чей ход","行棋方可强制获胜","手番側の強制勝ち","둘 차례인 쪽의 강제 승리","Sırası gelen taraf için zorunlu galibiyet","فوز قسري للطرف صاحب الدور","चलने वाले पक्ष के लिए जबरन जीत"],
  "Derrota forçada para quem joga": ["Forced loss for the side to move","Derrota forçada para quem joga","Derrota forzada para quien juega","Défaite forcée pour le camp au trait","Erzwungene Niederlage für die Seite am Zug","Sconfitta forzata per chi muove","Gedwongen verlies voor de speler aan zet","Форсированный проигрыш для стороны, чей ход","行棋方必败","手番側の強制負け","둘 차례인 쪽의 강제 패배","Sırası gelen taraf için zorunlu yenilgi","خسارة قسرية للطرف صاحب الدور","चलने वाले पक्ष के लिए जबरन हार"],
  "Empate com jogo perfeito": ["Draw with perfect play","Empate com jogo perfeito","Tablas con juego perfecto","Nulle avec jeu parfait","Remis bei bestem Spiel","Patta con gioco perfetto","Remise bij perfect spel","Ничья при идеальной игре","双方完美发挥时和棋","最善を尽くすと引き分け","완벽한 플레이 시 무승부","Kusursuz oyunla beraberlik","تعادل مع اللعب المثالي","सर्वोत्तम खेल पर ड्रॉ"],
  "Empate pela regra dos 50 lances; seria vitória sem ela": ["Draw under the 50-move rule; a win without it","Empate pela regra dos 50 lances; seria vitória sem ela","Tablas por la regla de los 50 movimientos; sería victoria sin ella","Nulle selon la règle des 50 coups ; victoire sans cette règle","Remis nach der 50-Züge-Regel; ohne sie wäre es ein Sieg","Patta per la regola delle 50 mosse; sarebbe una vittoria senza di essa","Remise volgens de 50-zettenregel; zonder die regel zou het winst zijn","Ничья по правилу 50 ходов; без него была бы победа","因 50 回合规则判和；若无此规则则为胜局","50 手ルールにより引き分け。このルールがなければ勝ち","50수 규칙에 따른 무승부이며, 규칙이 없다면 승리입니다","50 hamle kuralı nedeniyle beraberlik; kural olmasaydı galibiyet olurdu","تعادل وفق قاعدة الخمسين نقلة؛ وكان سيكون فوزًا لولاها","50 चाल के नियम से ड्रॉ; इसके बिना जीत होती"],
  "Empate pela regra dos 50 lances; seria derrota sem ela": ["Draw under the 50-move rule; a loss without it","Empate pela regra dos 50 lances; seria derrota sem ela","Tablas por la regla de los 50 movimientos; sería derrota sin ella","Nulle selon la règle des 50 coups ; défaite sans cette règle","Remis nach der 50-Züge-Regel; ohne sie wäre es eine Niederlage","Patta per la regola delle 50 mosse; sarebbe una sconfitta senza di essa","Remise volgens de 50-zettenregel; zonder die regel zou het verlies zijn","Ничья по правилу 50 ходов; без него было бы поражение","因 50 回合规则判和；若无此规则则为败局","50 手ルールにより引き分け。このルールがなければ負け","50수 규칙에 따른 무승부이며, 규칙이 없다면 패배입니다","50 hamle kuralı nedeniyle beraberlik; kural olmasaydı yenilgi olurdu","تعادل وفق قاعدة الخمسين نقلة؛ وكان سيكون خسارة لولاها","50 चाल के नियम से ड्रॉ; इसके बिना हार होती"],
  "Ganho Syzygy; a regra dos 50 lances pode afetar a conversão": ["Syzygy win; the 50-move rule may affect conversion","Ganho Syzygy; a regra dos 50 lances pode afetar a conversão","Victoria según Syzygy; la regla de los 50 movimientos puede afectar la conversión","Gain selon Syzygy ; la règle des 50 coups peut affecter la conversion","Syzygy-Gewinn; die 50-Züge-Regel kann die Umwandlung beeinflussen","Vittoria secondo Syzygy; la regola delle 50 mosse può influire sulla conversione","Winst volgens Syzygy; de 50-zettenregel kan de winstomzetting beïnvloeden","Выигрыш по Syzygy; правило 50 ходов может повлиять на реализацию","Syzygy 判定为胜；50 回合规则可能影响胜势转化","Syzygy では勝ちですが、50 手ルールが勝ち切りに影響する可能性があります。","Syzygy 승리입니다. 50수 규칙이 승리 전환에 영향을 줄 수 있습니다.","Syzygy galibiyeti; 50 hamle kuralı kazanmanın uygulanmasını etkileyebilir","فوز وفق Syzygy؛ قد تؤثر قاعدة الخمسين نقلة في تحويل الأفضلية إلى فوز","Syzygy के अनुसार जीत; 50 चाल का नियम जीत को साकार करने पर असर डाल सकता है"],
  "Perda Syzygy; a regra dos 50 lances pode afetar a conversão": ["Syzygy loss; the 50-move rule may affect conversion","Perda Syzygy; a regra dos 50 lances pode afetar a conversão","Derrota según Syzygy; la regla de los 50 movimientos puede afectar la conversión","Défaite selon Syzygy ; la règle des 50 coups peut affecter la conversion","Syzygy-Verlust; die 50-Züge-Regel kann die Umwandlung beeinflussen","Sconfitta secondo Syzygy; la regola delle 50 mosse può influire sulla conversione","Verlies volgens Syzygy; de 50-zettenregel kan de omzetting beïnvloeden","Проигрыш по Syzygy; правило 50 ходов может повлиять на реализацию","Syzygy 判定为败；50 回合规则可能影响局面转化","Syzygy では負けですが、50 手ルールが局面の推移に影響する可能性があります。","Syzygy 패배입니다. 50수 규칙이 결과 전환에 영향을 줄 수 있습니다.","Syzygy mağlubiyeti; 50 hamle kuralı sonucun uygulanmasını etkileyebilir","خسارة وفق Syzygy؛ قد تؤثر قاعدة الخمسين نقلة في تحويل النتيجة","Syzygy के अनुसार हार; 50 चाल का नियम परिणाम के रूपांतरण को प्रभावित कर सकता है"],
  "Possível ganho; efeito da regra dos 50 lances indeterminado": ["Possible win; the effect of the 50-move rule is undetermined","Possível ganho; efeito da regra dos 50 lances indeterminado","Posible victoria; el efecto de la regla de los 50 movimientos no está determinado","Gain possible ; l’effet de la règle des 50 coups est indéterminé","Möglicher Gewinn; Auswirkung der 50-Züge-Regel unbestimmt","Possibile vittoria; effetto della regola delle 50 mosse indeterminato","Mogelijke winst; het effect van de 50-zettenregel is onbepaald","Возможный выигрыш; влияние правила 50 ходов не определено","可能获胜；50 回合规则的影响尚不确定","勝ちの可能性あり。50 手ルールの影響は不明です。","승리 가능성이 있으나 50수 규칙의 영향은 불확실합니다.","Olası galibiyet; 50 hamle kuralının etkisi belirsiz","فوز محتمل؛ تأثير قاعدة الخمسين نقلة غير محدد","संभावित जीत; 50 चाल के नियम का प्रभाव अनिश्चित है"],
  "Possível perda; efeito da regra dos 50 lances indeterminado": ["Possible loss; the effect of the 50-move rule is undetermined","Possível perda; efeito da regra dos 50 lances indeterminado","Posible derrota; el efecto de la regla de los 50 movimientos no está determinado","Défaite possible ; l’effet de la règle des 50 coups est indéterminé","Mögliche Niederlage; Auswirkung der 50-Züge-Regel unbestimmt","Possibile sconfitta; effetto della regola delle 50 mosse indeterminato","Mogelijk verlies; het effect van de 50-zettenregel is onbepaald","Возможный проигрыш; влияние правила 50 ходов не определено","可能失败；50 回合规则的影响尚不确定","負けの可能性あり。50 手ルールの影響は不明です。","패배 가능성이 있으나 50수 규칙의 영향은 불확실합니다.","Olası mağlubiyet; 50 hamle kuralının etkisi belirsiz","خسارة محتملة؛ تأثير قاعدة الخمسين نقلة غير محدد","संभावित हार; 50 चाल के नियम का प्रभाव अनिश्चित है"],
  "Resultado desconhecido": ["Unknown result","Resultado desconhecido","Resultado desconocido","Résultat inconnu","Unbekanntes Ergebnis","Risultato sconosciuto","Onbekende uitkomst","Неизвестный результат","结果未知","結果不明","알 수 없는 결과","Bilinmeyen sonuç","نتيجة غير معروفة","अज्ञात परिणाम"],
  "Resultado salvo em cache.": ["Result loaded from cache.","Resultado salvo em cache.","Resultado cargado desde la caché.","Résultat chargé depuis le cache.","Ergebnis aus dem Cache geladen.","Risultato caricato dalla cache.","Resultaat uit de cache geladen.","Результат загружен из кэша.","已从缓存加载结果。","キャッシュから結果を読み込みました。","캐시에서 결과를 불러왔습니다.","Sonuç önbellekten yüklendi.","تم تحميل النتيجة من ذاكرة التخزين المؤقت.","परिणाम कैश से लोड किया गया।"],
  "Xeque-mate.": ["Checkmate.","Xeque-mate.","Jaque mate.","Échec et mat.","Schachmatt.","Scacco matto.","Schaakmat.","Мат.","将死。","チェックメイト。","체크메이트.","Şah mat.","كش مات.","शह और मात।"],
  "Afogamento.": ["Stalemate.","Afogamento.","Ahogado.","Pat.","Patt.","Stallo.","Patstelling.","Пат.","逼和。","ステイルメイト。","스테일메이트.","Pat.","تعادل بسبب الجمود.","गतिरोध।"],
  "Material insuficiente.": ["Insufficient material.","Material insuficiente.","Material insuficiente.","Matériel insuffisant.","Nicht genügend Material.","Materiale insufficiente.","Onvoldoende materiaal.","Недостаточно материала.","子力不足。","駒不足です。","기물 부족.","Yetersiz taş.","مادة غير كافية.","अपर्याप्त सामग्री।"],
  "DTZ (meias-jogadas):": ["DTZ (plies):","DTZ (meias-jogadas):","DTZ (medias jugadas):","DTZ (demi-coups) :","DTZ (Halbzüge):","DTZ (semimosse):","DTZ (halve zetten):","DTZ (полуходы):","DTZ（半回合）：","DTZ（半手）：","DTZ(플라이):","DTZ (yarım hamle):","DTZ (أنصاف النقلات):","DTZ (अर्ध-चाल):"],
  "DTZ preciso:": ["Precise DTZ:","DTZ preciso:","DTZ exacto:","DTZ précis :","Exakter DTZ:","DTZ preciso:","Nauwkeurige DTZ:","Точный DTZ:","精确 DTZ：","正確な DTZ：","정확한 DTZ:","Kesin DTZ:","DTZ الدقيق:","सटीक DTZ:"],
  "DTM (meias-jogadas):": ["DTM (plies):","DTM (meias-jogadas):","DTM (medias jugadas):","DTM (demi-coups) :","DTM (Halbzüge):","DTM (semimosse):","DTM (halve zetten):","DTM (полуходы):","DTM（半回合）：","DTM（半手）：","DTM(플라이):","DTM (yarım hamle):","DTM (أنصاف النقلات):","DTM (अर्ध-चाल):"],
  "DTC (meias-jogadas):": ["DTC (plies):","DTC (meias-jogadas):","DTC (medias jugadas):","DTC (demi-coups) :","DTC (Halbzüge):","DTC (semimosse):","DTC (halve zetten):","DTC (полуходы):","DTC（半回合）：","DTC（半手）：","DTC(플라이):","DTC (yarım hamle):","DTC (أنصاف النقلات):","DTC (अर्ध-चाल):"],
  "DTM não está disponível para posições de sete peças.": ["DTM is not available for seven-piece positions.","DTM não está disponível para posições de sete peças.","DTM no está disponible para posiciones de siete piezas.","Le DTM n’est pas disponible pour les positions à sept pièces.","DTM ist für Stellungen mit sieben Figuren nicht verfügbar.","Il DTM non è disponibile per le posizioni con sette pezzi.","DTM is niet beschikbaar voor stellingen met zeven stukken.","DTM недоступен для позиций с семью фигурами.","七子局面不提供 DTM。","7 駒の局面では DTM を利用できません。","7개 기물 포지션에서는 DTM을 사용할 수 없습니다.","Yedi taşlı konumlarda DTM kullanılamaz.","لا يتوفر DTM للوضعيات التي تحتوي على سبع قطع.","सात मोहरों वाली स्थितियों के लिए DTM उपलब्ध नहीं है।"],
  "Melhores lances segundo Syzygy": ["Best moves according to Syzygy","Melhores lances segundo Syzygy","Mejores jugadas según Syzygy","Meilleurs coups selon Syzygy","Beste Züge laut Syzygy","Migliori mosse secondo Syzygy","Beste zetten volgens Syzygy","Лучшие ходы по версии Syzygy","Syzygy 推荐的最佳着法","Syzygy による最善手","Syzygy 기준 최선의 수","Syzygy'ye göre en iyi hamleler","أفضل النقلات وفق Syzygy","Syzygy के अनुसार सर्वश्रेष्ठ चालें"],
  "Aplicar esta jogada no tabuleiro": ["Play this move on the board","Aplicar esta jogada no tabuleiro","Jugar esta jugada en el tablero","Jouer ce coup sur l’échiquier","Diesen Zug auf dem Brett ausführen","Esegui questa mossa sulla scacchiera","Speel deze zet op het bord","Сделать этот ход на доске","在棋盘上走这步棋","この手を盤面に適用","보드에서 이 수 두기","Bu hamleyi tahtada uygula","تطبيق هذه النقلة على الرقعة","इस चाल को बिसात पर चलें"],
  "A posição mudou. Consulte novamente antes de aplicar este lance.": ["The position changed. Query again before playing this move.","A posição mudou. Consulte novamente antes de aplicar este lance.","La posición ha cambiado. Vuelve a consultar antes de jugar esta jugada.","La position a changé. Relancez la requête avant de jouer ce coup.","Die Stellung hat sich geändert. Frage erneut ab, bevor du diesen Zug ausführst.","La posizione è cambiata. Esegui una nuova consultazione prima di giocare questa mossa.","De stelling is veranderd. Raadpleeg opnieuw voordat je deze zet speelt.","Позиция изменилась. Выполните запрос ещё раз перед тем, как сделать этот ход.","局面已改变。请重新查询后再走这步棋。","局面が変わりました。この手を指す前に再照会してください。","포지션이 변경되었습니다. 이 수를 두기 전에 다시 조회하세요.","Konum değişti. Bu hamleyi yapmadan önce yeniden sorgulayın.","تغيرت الوضعية. أعد الاستعلام قبل تنفيذ هذه النقلة.","स्थिति बदल गई है। यह चाल चलने से पहले फिर से पूछें।"],
  "A tablebase retornou uma jogada que não é legal nesta posição.": ["The tablebase returned a move that is not legal in this position.","A tablebase retornou uma jogada que não é legal nesta posição.","La tabla de finales devolvió una jugada ilegal en esta posición.","La table de finales a renvoyé un coup illégal dans cette position.","Die Tablebase hat einen in dieser Stellung illegalen Zug zurückgegeben.","La tablebase ha restituito una mossa illegale in questa posizione.","De tablebase heeft een zet teruggegeven die in deze stelling niet legaal is.","Таблица окончаний вернула ход, который недопустим в этой позиции.","残局库返回了一个在此局面中不合法的着法。","テーブルベースがこの局面では合法でない手を返しました。","테이블베이스가 이 포지션에서 합법적이지 않은 수를 반환했습니다.","Tablebase bu konumda yasal olmayan bir hamle döndürdü.","أعادت قاعدة بيانات النهايات نقلة غير قانونية في هذه الوضعية.","टेबलबेस ने ऐसी चाल लौटाई जो इस स्थिति में वैध नहीं है।"],
  "A tablebase não retornou lances candidatos para esta posição.": ["The tablebase returned no candidate moves for this position.","A tablebase não retornou lances candidatos para esta posição.","La tabla de finales no devolvió jugadas candidatas para esta posición.","La table de finales n’a renvoyé aucun coup candidat pour cette position.","Die Tablebase hat für diese Stellung keine Kandidatenzüge zurückgegeben.","La tablebase non ha restituito mosse candidate per questa posizione.","De tablebase heeft geen kandidaat-zetten voor deze stelling teruggegeven.","Таблица окончаний не вернула кандидатных ходов для этой позиции.","残局库没有为此局面返回候选着法。","テーブルベースはこの局面の候補手を返しませんでした。","테이블베이스가 이 포지션의 후보 수를 반환하지 않았습니다.","Tablebase bu konum için aday hamle döndürmedi.","لم تُرجع قاعدة بيانات النهايات نقلات مرشحة لهذه الوضعية.","टेबलबेस ने इस स्थिति के लिए कोई उम्मीदवार चाल नहीं लौटाई।"],
  "O tempo de espera terminou. Tente novamente.": ["The cooldown has ended. Try again.","O tempo de espera terminou. Tente novamente.","El tiempo de espera ha terminado. Inténtalo de nuevo.","Le délai d’attente est terminé. Réessayez.","Die Wartezeit ist abgelaufen. Versuche es erneut.","Il periodo di attesa è terminato. Riprova.","De wachttijd is voorbij. Probeer het opnieuw.","Время ожидания истекло. Повторите попытку.","等待时间已结束。请重试。","待機時間が終了しました。もう一度お試しください。","대기 시간이 끝났습니다. 다시 시도하세요.","Bekleme süresi sona erdi. Tekrar deneyin.","انتهت فترة الانتظار. حاول مرة أخرى.","प्रतीक्षा अवधि समाप्त हो गई है। फिर से प्रयास करें।"],

  "Arquivo local": ["Local archive","Arquivo local","Archivo local","Archives locales","Lokales Archiv","Archivio locale","Lokaal archief","Локальный архив","本地档案","ローカルアーカイブ","로컬 보관함","Yerel arşiv","الأرشيف المحلي","स्थानीय संग्रह"],
  "Baixar backup completo": ["Download full backup","Baixar backup completo","Descargar copia de seguridad completa","Télécharger la sauvegarde complète","Vollständiges Backup herunterladen","Scarica backup completo","Volledige back-up downloaden","Скачать полную резервную копию","下载完整备份","完全バックアップをダウンロード","전체 백업 다운로드","Tam yedeği indir","تنزيل نسخة احتياطية كاملة","पूरा बैकअप डाउनलोड करें"],
  "Importar backup": ["Import backup","Importar backup","Importar copia de seguridad","Importer une sauvegarde","Backup importieren","Importa backup","Back-up importeren","Импортировать резервную копию","导入备份","バックアップをインポート","백업 가져오기","Yedeği içe aktar","استيراد نسخة احتياطية","बैकअप आयात करें"],
  "Minha evolução": ["My progress","Minha evolução","Mi progreso","Ma progression","Mein Fortschritt","I miei progressi","Mijn voortgang","Мой прогресс","我的进步","自分の成長","나의 성장","Gelişimim","تقدمي","मेरी प्रगति"],
  "Explorador de aberturas": ["Opening explorer","Explorador de aberturas","Explorador de aperturas","Explorateur d’ouvertures","Eröffnungs-Explorer","Esplora aperture","Openingenverkenner","Исследователь дебютов","开局探索器","定跡エクスプローラー","오프닝 탐색기","Açılış gezgini","مستكشف الافتتاحيات","ओपनिंग एक्सप्लोरर"],
  "A sincronização é opcional. Ela copia revisões, posições e progresso de treino para a nuvem. Guarde o código em segredo para abrir o seu arquivo em outro dispositivo. A nuvem mantém até 40 revisões por código; as demais continuam no arquivo local. Códigos inativos por 180 dias podem ser removidos quando o espaço global estiver cheio.": ["Sync is optional. It copies reviews, positions, and training progress to the cloud. Keep your code private to open your archive on another device. The cloud keeps up to 40 reviews per code; the rest remain in the local archive. Codes inactive for 180 days may be removed when global storage is full.","A sincronização é opcional. Ela copia revisões, posições e progresso de treino para a nuvem. Guarde o código em segredo para abrir o seu arquivo em outro dispositivo. A nuvem mantém até 40 revisões por código; as demais continuam no arquivo local. Códigos inativos por 180 dias podem ser removidos quando o espaço global estiver cheio.","La sincronización es opcional. Copia análisis, posiciones y progreso de entrenamiento a la nube. Mantén tu código en privado para abrir tu archivo en otro dispositivo. La nube conserva hasta 40 análisis por código; los demás permanecen en el archivo local. Los códigos inactivos durante 180 días pueden eliminarse cuando el almacenamiento global esté lleno.","La synchronisation est facultative. Elle copie les analyses, les positions et la progression de l’entraînement dans le cloud. Gardez votre code secret pour ouvrir vos archives sur un autre appareil. Le cloud conserve jusqu’à 40 analyses par code ; les autres restent dans l’archive locale. Les codes inactifs pendant 180 jours peuvent être supprimés lorsque l’espace global est saturé.","Die Synchronisierung ist optional. Sie kopiert Analysen, Stellungen und Trainingsfortschritt in die Cloud. Halte deinen Code geheim, um dein Archiv auf einem anderen Gerät zu öffnen. Die Cloud speichert bis zu 40 Analysen pro Code; weitere bleiben im lokalen Archiv. Codes, die 180 Tage inaktiv sind, können bei vollem Gesamtspeicher gelöscht werden.","La sincronizzazione è facoltativa. Copia analisi, posizioni e progressi di allenamento nel cloud. Tieni segreto il codice per aprire il tuo archivio su un altro dispositivo. Il cloud conserva fino a 40 analisi per codice; le altre restano nell’archivio locale. I codici inattivi per 180 giorni possono essere rimossi quando lo spazio globale è pieno.","Synchronisatie is optioneel. Hiermee worden analyses, stellingen en trainingsvoortgang naar de cloud gekopieerd. Houd je code geheim om je archief op een ander apparaat te openen. De cloud bewaart maximaal 40 analyses per code; de rest blijft in het lokale archief. Codes die 180 dagen inactief zijn, kunnen worden verwijderd wanneer de globale opslag vol is.","Синхронизация необязательна. Она копирует анализы, позиции и прогресс тренировок в облако. Храните код в секрете, чтобы открыть архив на другом устройстве. В облаке сохраняется до 40 анализов на один код; остальные остаются в локальном архиве. Коды, не использовавшиеся 180 дней, могут быть удалены при заполнении общего хранилища.","同步为可选功能。它会将分析、局面和训练进度复制到云端。请妥善保管代码，以便在其他设备上打开档案。每个代码在云端最多保存 40 份分析，其余内容仍保留在本地档案中。若全局存储空间已满，闲置 180 天的代码可能会被删除。","同期は任意です。分析、局面、トレーニングの進捗をクラウドにコピーします。他のデバイスでアーカイブを開くため、コードは秘密にしてください。クラウドにはコードごとに最大 40 件の分析が保存され、残りはローカルアーカイブに残ります。全体の保存容量がいっぱいの場合、180 日間使用されていないコードは削除されることがあります。","동기화는 선택 사항입니다. 분석, 포지션, 훈련 진행 상황을 클라우드에 복사합니다. 다른 기기에서 보관함을 열 수 있도록 코드를 비밀로 유지하세요. 클라우드에는 코드당 최대 40개의 분석이 저장되며 나머지는 로컬 보관함에 남습니다. 전체 저장 공간이 가득 차면 180일 동안 비활성 상태인 코드는 삭제될 수 있습니다.","Eşitleme isteğe bağlıdır. Analizleri, konumları ve çalışma ilerlemesini buluta kopyalar. Arşivinizi başka bir cihazda açmak için kodunuzu gizli tutun. Bulut, kod başına en fazla 40 analiz saklar; geri kalanı yerel arşivde kalır. Genel depolama alanı dolduğunda 180 gün etkin olmayan kodlar silinebilir.","المزامنة اختيارية. تنسخ التحليلات والوضعيات وتقدم التدريب إلى السحابة. احتفظ بالرمز سريًا لفتح أرشيفك على جهاز آخر. تحتفظ السحابة بما يصل إلى 40 تحليلًا لكل رمز؛ وتبقى بقية التحليلات في الأرشيف المحلي. قد تُحذف الرموز غير النشطة لمدة 180 يومًا عند امتلاء مساحة التخزين العامة.","सिंक करना वैकल्पिक है। यह विश्लेषण, स्थितियाँ और प्रशिक्षण की प्रगति क्लाउड पर कॉपी करता है। दूसरे डिवाइस पर अपना संग्रह खोलने के लिए कोड गोपनीय रखें। क्लाउड प्रति कोड अधिकतम 40 विश्लेषण रखता है; बाकी स्थानीय संग्रह में रहते हैं। वैश्विक स्टोरेज भर जाने पर 180 दिनों से निष्क्रिय कोड हटाए जा सकते हैं।"],
  "Calculando evolução a partir das revisões salvas…": ["Calculating progress from saved reviews…","Calculando evolução a partir das revisões salvas…","Calculando el progreso a partir de los análisis guardados…","Calcul de la progression à partir des analyses enregistrées…","Fortschritt anhand gespeicherter Analysen wird berechnet…","Calcolo dei progressi dalle analisi salvate…","Voortgang berekenen op basis van opgeslagen analyses…","Расчёт прогресса по сохранённым анализам…","正在根据已保存的分析计算进度…","保存済みの分析から成長を計算中…","저장된 분석을 바탕으로 성장 기록 계산 중…","Kaydedilen analizlerden gelişim hesaplanıyor…","جارٍ حساب التقدم من التحليلات المحفوظة…","सहेजे गए विश्लेषणों से प्रगति की गणना की जा रही है…"],
  "As estatísticas usam somente partidas revisadas e salvas neste navegador. Jogadores são agrupados pelo nome do cabeçalho PGN, que não é uma identidade verificada.": ["Statistics use only games reviewed and saved in this browser. Players are grouped by the name in the PGN header, which is not a verified identity.","As estatísticas usam somente partidas revisadas e salvas neste navegador. Jogadores são agrupados pelo nome do cabeçalho PGN, que não é uma identidade verificada.","Las estadísticas solo usan partidas analizadas y guardadas en este navegador. Los jugadores se agrupan por el nombre del encabezado PGN, que no es una identidad verificada.","Les statistiques utilisent uniquement les parties analysées et enregistrées dans ce navigateur. Les joueurs sont regroupés selon le nom indiqué dans l’en-tête PGN, qui ne constitue pas une identité vérifiée.","Die Statistiken verwenden nur Partien, die in diesem Browser analysiert und gespeichert wurden. Spieler werden anhand des Namens im PGN-Kopf gruppiert, der keine verifizierte Identität darstellt.","Le statistiche usano solo le partite analizzate e salvate in questo browser. I giocatori sono raggruppati in base al nome nell’intestazione PGN, che non è un'identità verificata.","De statistieken gebruiken alleen partijen die in deze browser zijn geanalyseerd en opgeslagen. Spelers worden gegroepeerd op basis van de naam in de PGN-header, die geen geverifieerde identiteit is.","В статистике учитываются только партии, проанализированные и сохранённые в этом браузере. Игроки группируются по имени в заголовке PGN, которое не является подтверждённой личностью.","统计数据仅使用在此浏览器中分析并保存的对局。棋手按 PGN 标头中的名称分组，该名称并非经过验证的身份。","統計には、このブラウザーで分析・保存された対局のみを使用します。プレイヤーは PGN ヘッダーの名前でグループ化されますが、その名前は本人確認済みの身元情報ではありません。","통계에는 이 브라우저에서 분석하고 저장한 대국만 사용됩니다. 플레이어는 PGN 헤더의 이름으로 분류되며, 이 이름은 검증된 신원 정보가 아닙니다.","İstatistikler yalnızca bu tarayıcıda analiz edilip kaydedilen oyunları kullanır. Oyuncular, doğrulanmış bir kimlik olmayan PGN başlığındaki ada göre gruplanır.","تستخدم الإحصاءات المباريات التي تم تحليلها وحفظها في هذا المتصفح فقط. ويُجمع اللاعبون وفق الاسم الوارد في ترويسة PGN، وهوية الاسم غير مؤكدة.","आँकड़ों में केवल इस ब्राउज़र में विश्लेषित और सहेजे गए खेल शामिल हैं। खिलाड़ियों को PGN हेडर के नाम से समूहित किया जाता है, जो सत्यापित पहचान नहीं है।"],
  "Ainda não há partidas com análises compatíveis. Conclua e salve algumas revisões para começar o histórico.": ["There are no compatible analyzed games yet. Complete and save a few reviews to start your history.","Ainda não há partidas com análises compatíveis. Conclua e salve algumas revisões para começar o histórico.","Todavía no hay partidas con análisis compatibles. Completa y guarda algunos análisis para iniciar tu historial.","Aucune partie avec une analyse compatible pour le moment. Terminez et enregistrez quelques analyses pour commencer votre historique.","Es gibt noch keine Partien mit kompatiblen Analysen. Schließe einige Analysen ab und speichere sie, um deinen Verlauf zu starten.","Non ci sono ancora partite con analisi compatibili. Completa e salva alcune analisi per iniziare la cronologia.","Er zijn nog geen partijen met compatibele analyses. Rond enkele analyses af en sla ze op om je geschiedenis te beginnen.","Пока нет партий с подходящим анализом. Завершите и сохраните несколько анализов, чтобы начать историю.","目前还没有兼容的分析对局。完成并保存几份分析即可开始建立历史记录。","互換性のある分析済み対局はまだありません。いくつかの分析を完了して保存すると履歴が始まります。","호환되는 분석 대국이 아직 없습니다. 몇 개의 분석을 완료하고 저장하면 기록이 시작됩니다.","Henüz uyumlu analiz edilmiş oyun yok. Geçmişinizi başlatmak için birkaç analizi tamamlayıp kaydedin.","لا توجد مباريات بتحليلات متوافقة بعد. أكمل بعض التحليلات واحفظها لبدء سجلك.","अभी तक संगत विश्लेषण वाले खेल नहीं हैं। इतिहास शुरू करने के लिए कुछ विश्लेषण पूरे करके सहेजें।"],
  "Amostra curta: são necessárias pelo menos 3 partidas e 30 decisões para destacar uma tendência.": ["Small sample: at least 3 games and 30 decisions are required to highlight a trend.","Amostra curta: são necessárias pelo menos 3 partidas e 30 decisões para destacar uma tendência.","Muestra pequeña: se necesitan al menos 3 partidas y 30 decisiones para destacar una tendencia.","Échantillon réduit : au moins 3 parties et 30 décisions sont nécessaires pour faire ressortir une tendance.","Kleine Stichprobe: Für einen Trend sind mindestens 3 Partien und 30 Entscheidungen erforderlich.","Campione ridotto: servono almeno 3 partite e 30 decisioni per evidenziare una tendenza.","Kleine steekproef: er zijn minstens 3 partijen en 30 beslissingen nodig om een trend te tonen.","Малая выборка: для выявления тенденции необходимо не менее 3 партий и 30 решений.","样本较少：至少需要 3 盘棋和 30 次决策才能显示趋势。","サンプルが少ないため、傾向を示すには少なくとも 3 局・30 回の判断が必要です。","표본이 적습니다. 추세를 표시하려면 최소 3개 대국과 30개의 판단이 필요합니다.","Küçük örneklem: Bir eğilimi göstermek için en az 3 oyun ve 30 karar gerekir.","العينة صغيرة: يلزم ما لا يقل عن 3 مباريات و30 قرارًا لإظهار اتجاه.","नमूना छोटा है: रुझान दिखाने के लिए कम से कम 3 खेल और 30 निर्णय आवश्यक हैं।"],
  "Evolução mensal da taxa de erro": ["Monthly error-rate trend","Evolução mensal da taxa de erro","Evolución mensual de la tasa de errores","Évolution mensuelle du taux d’erreur","Monatlicher Fehlerquotenverlauf","Andamento mensile del tasso di errore","Maandelijkse ontwikkeling van het foutenpercentage","Динамика доли ошибок по месяцам","每月错误率变化","月別のミス率の推移","월별 실수율 추이","Aylık hata oranı değişimi","تطور معدل الأخطاء الشهري","मासिक त्रुटि दर का रुझान"],
  "Contando aberturas nas partidas salvas…": ["Counting openings in saved games…","Contando aberturas nas partidas salvas…","Contando aperturas en las partidas guardadas…","Comptage des ouvertures dans les parties enregistrées…","Eröffnungen in gespeicherten Partien werden gezählt…","Conteggio delle aperture nelle partite salvate…","Openingen in opgeslagen partijen tellen…","Подсчёт дебютов в сохранённых партиях…","正在统计已保存对局中的开局…","保存済み対局のオープニングを集計中…","저장된 대국의 오프닝 계산 중…","Kaydedilen oyunlardaki açılışlar sayılıyor…","جارٍ إحصاء الافتتاحيات في المباريات المحفوظة…","सहेजे गए खेलों में ओपनिंग गिनी जा रही हैं…"],
  "Estatísticas calculadas somente a partir dos PGNs salvos neste navegador. Não representam a popularidade nem os resultados da população geral de jogadores.": ["Statistics are calculated only from PGNs saved in this browser. They do not represent opening popularity or results for the overall chess population.","Estatísticas calculadas somente a partir dos PGNs salvos neste navegador. Não representam a popularidade nem os resultados da população geral de jogadores.","Las estadísticas se calculan únicamente a partir de los PGN guardados en este navegador. No representan la popularidad de las aperturas ni los resultados de la población general de jugadores.","Les statistiques sont calculées uniquement à partir des PGN enregistrés dans ce navigateur. Elles ne représentent ni la popularité des ouvertures ni les résultats de l’ensemble des joueurs.","Die Statistiken werden ausschließlich anhand der in diesem Browser gespeicherten PGN-Dateien berechnet. Sie spiegeln weder die Beliebtheit von Eröffnungen noch die Ergebnisse der gesamten Spielerschaft wider.","Le statistiche sono calcolate solo dai PGN salvati in questo browser. Non rappresentano la popolarità delle aperture né i risultati della popolazione generale dei giocatori.","De statistieken worden uitsluitend berekend op basis van PGN-bestanden die in deze browser zijn opgeslagen. Ze geven niet de populariteit van openingen of de resultaten van alle schakers weer.","Статистика рассчитывается только по PGN-файлам, сохранённым в этом браузере. Она не отражает популярность дебютов или результаты всех шахматистов.","统计数据仅根据保存在此浏览器中的 PGN 计算，不代表开局在全体棋手中的流行程度或总体成绩。","統計はこのブラウザーに保存された PGN のみから算出されます。オープニングの人気度やチェス人口全体の成績を示すものではありません。","통계는 이 브라우저에 저장된 PGN만을 바탕으로 계산됩니다. 전체 체스 인구의 오프닝 인기도나 결과를 나타내지 않습니다.","İstatistikler yalnızca bu tarayıcıda kayıtlı PGN dosyalarından hesaplanır. Açılışların genel oyuncu kitlesindeki popülerliğini veya sonuçlarını temsil etmez.","تُحسب الإحصاءات اعتمادًا على ملفات PGN المحفوظة في هذا المتصفح فقط. وهي لا تمثل شعبية الافتتاحيات أو نتائج مجتمع اللاعبين عمومًا.","आँकड़े केवल इस ब्राउज़र में सहेजी गई PGN फ़ाइलों से निकाले जाते हैं। वे सभी खिलाड़ियों के बीच ओपनिंग की लोकप्रियता या समग्र परिणाम नहीं दर्शाते।"],
  "Amostra pequena. Não tire conclusões sobre a qualidade da abertura.": ["Small sample. Do not draw conclusions about the quality of the opening.","Amostra pequena. Não tire conclusões sobre a qualidade da abertura.","Muestra pequeña. No saques conclusiones sobre la calidad de la apertura.","Échantillon réduit. Ne tirez pas de conclusions sur la qualité de l’ouverture.","Kleine Stichprobe. Ziehe keine Rückschlüsse auf die Qualität der Eröffnung.","Campione ridotto. Non trarre conclusioni sulla qualità dell'apertura.","Kleine steekproef. Trek geen conclusies over de kwaliteit van de opening.","Малая выборка. Не делайте выводов о качестве дебюта.","样本较少。请勿据此判断开局质量。","サンプルが少ないため、オープニングの良し悪しを判断しないでください。","표본이 적습니다. 오프닝의 품질을 단정하지 마세요.","Örneklem küçük. Açılışın kalitesi hakkında sonuca varmayın.","العينة صغيرة. لا تستنتج جودة الافتتاحية من هذه البيانات.","नमूना छोटा है। ओपनिंग की गुणवत्ता के बारे में निष्कर्ष न निकालें।"],
  "Continuações mais frequentes na coleção": ["Most frequent continuations in your collection","Continuações mais frequentes na coleção","Continuaciones más frecuentes de tu colección","Suites les plus fréquentes de votre collection","Häufigste Fortsetzungen in deiner Sammlung","Continuazioni più frequenti nella raccolta","Meest voorkomende voortzettingen in je verzameling","Самые частые продолжения в вашей коллекции","收藏中最常见的后续着法","コレクション内で最も多い応手","컬렉션에서 가장 자주 나타나는 후속 수","Koleksiyonunuzdaki en sık devam yolları","أكثر الاستمرارات شيوعًا في مجموعتك","आपके संग्रह में सबसे आम आगे की चालें"],
  "Carregando arquivo…": ["Loading archive…","Carregando arquivo…","Cargando archivo…","Chargement des archives…","Archiv wird geladen…","Caricamento archivio…","Archief laden…","Загрузка архива…","正在加载档案…","アーカイブを読み込み中…","보관함 불러오는 중…","Arşiv yükleniyor…","جارٍ تحميل الأرشيف…","संग्रह लोड हो रहा है…"],
  "As revisões concluídas aparecem aqui automaticamente.": ["Completed reviews appear here automatically.","As revisões concluídas aparecem aqui automaticamente.","Los análisis completados aparecerán aquí automáticamente.","Les analyses terminées apparaîtront ici automatiquement.","Abgeschlossene Analysen erscheinen hier automatisch.","Le analisi completate appariranno qui automaticamente.","Voltooide analyses verschijnen hier automatisch.","Завершённые анализы будут автоматически появляться здесь.","完成的分析会自动显示在这里。","完了した分析はここに自動的に表示されます。","완료된 분석이 여기에 자동으로 표시됩니다.","Tamamlanan analizler burada otomatik olarak görünür.","ستظهر التحليلات المكتملة هنا تلقائيًا.","पूरे किए गए विश्लेषण यहाँ अपने आप दिखाई देंगे।"],
  "Abrir partida": ["Open game","Abrir partida","Abrir partida","Ouvrir la partie","Partie öffnen","Apri partita","Partij openen","Открыть партию","打开对局","対局を開く","대국 열기","Oyunu aç","فتح المباراة","खेल खोलें"],
  "Crie ou cole um código de sincronização válido.": ["Create or paste a valid sync code.","Crie ou cole um código de sincronização válido.","Crea o pega un código de sincronización válido.","Créez ou collez un code de synchronisation valide.","Erstelle einen gültigen Synchronisierungscode oder füge ihn ein.","Crea o incolla un codice di sincronizzazione valido.","Maak een geldige synchronisatiecode of plak deze.","Создайте или вставьте действительный код синхронизации.","请创建或粘贴有效的同步代码。","有効な同期コードを作成するか貼り付けてください。","유효한 동기화 코드를 만들거나 붙여넣으세요.","Geçerli bir eşitleme kodu oluşturun veya yapıştırın.","أنشئ رمز مزامنة صالحًا أو الصقه.","मान्य सिंक कोड बनाएँ या चिपकाएँ।"],
  "Sincronizando revisões…": ["Syncing reviews…","Sincronizando revisões…","Sincronizando análisis…","Synchronisation des analyses…","Analysen werden synchronisiert…","Sincronizzazione delle analisi…","Analyses synchroniseren…","Синхронизация анализов…","正在同步分析…","分析を同期中…","분석 동기화 중…","Analizler eşitleniyor…","جارٍ مزامنة التحليلات…","विश्लेषण सिंक किए जा रहे हैं…"],
  "Este código ainda não tem um arquivo. Sincronize primeiro no dispositivo em que ele foi criado.": ["This code has no archive yet. Sync first on the device where it was created.","Este código ainda não tem um arquivo. Sincronize primeiro no dispositivo em que ele foi criado.","Este código aún no tiene un archivo. Sincroniza primero en el dispositivo donde se creó.","Ce code ne contient encore aucune archive. Effectuez d’abord la synchronisation sur l’appareil où il a été créé.","Für diesen Code gibt es noch kein Archiv. Synchronisiere zuerst auf dem Gerät, auf dem er erstellt wurde.","Questo codice non contiene ancora un archivio. Sincronizza prima sul dispositivo in cui è stato creato.","Deze code heeft nog geen archief. Synchroniseer eerst op het apparaat waarop de code is aangemaakt.","Для этого кода ещё нет архива. Сначала выполните синхронизацию на устройстве, где он был создан.","此代码尚无档案。请先在创建它的设备上进行同步。","このコードにはまだアーカイブがありません。最初に作成したデバイスで同期してください。","이 코드에는 아직 보관함이 없습니다. 코드를 만든 기기에서 먼저 동기화하세요.","Bu kodun henüz bir arşivi yok. Önce oluşturulduğu cihazda eşitleyin.","لا يوجد أرشيف لهذا الرمز بعد. قم بالمزامنة أولًا على الجهاز الذي أُنشئ عليه.","इस कोड में अभी कोई संग्रह नहीं है। पहले उस डिवाइस पर सिंक करें जहाँ इसे बनाया गया था।"],
  "Não foi possível sincronizar suas revisões.": ["Could not sync your reviews.","Não foi possível sincronizar suas revisões.","No se pudieron sincronizar tus análisis.","Impossible de synchroniser vos analyses.","Deine Analysen konnten nicht synchronisiert werden.","Impossibile sincronizzare le tue analisi.","Je analyses konden niet worden gesynchroniseerd.","Не удалось синхронизировать ваши анализы.","无法同步你的分析。","分析を同期できませんでした。","분석을 동기화하지 못했습니다.","Analizleriniz eşitlenemedi.","تعذرت مزامنة تحليلاتك.","आपके विश्लेषण सिंक नहीं हो सके।"],
  "Não foi possível abrir essa partida.": ["Could not open this game.","Não foi possível abrir essa partida.","No se pudo abrir esta partida.","Impossible d’ouvrir cette partie.","Diese Partie konnte nicht geöffnet werden.","Impossibile aprire questa partita.","Deze partij kon niet worden geopend.","Не удалось открыть эту партию.","无法打开此对局。","この対局を開けませんでした。","이 대국을 열 수 없습니다.","Bu oyun açılamadı.","تعذر فتح هذه المباراة.","यह खेल नहीं खोला जा सका।"],
  "Partidas incluídas": ["Games included","Partidas incluídas","Partidas incluidas","Parties incluses","Enthaltene Partien","Partite incluse","Opgenomen partijen","Учтённые партии","纳入的对局","対象の対局","포함된 대국","Dahil edilen oyunlar","المباريات المُدرجة","शामिल खेल"],
  "sem dados suficientes ou compatíveis.": ["without sufficient or compatible data.","sem dados suficientes ou compatíveis.","sin datos suficientes o compatibles.","sans données suffisantes ou compatibles.","ohne ausreichende oder kompatible Daten.","senza dati sufficienti o compatibili.","zonder voldoende of compatibele gegevens.","без достаточных или совместимых данных.","缺少足够或兼容的数据。","十分なデータまたは互換性のあるデータがありません。","충분하거나 호환되는 데이터가 없습니다.","yeterli veya uyumlu veri olmadan.","من دون بيانات كافية أو متوافقة.","पर्याप्त या संगत डेटा के बिना।"],
  "partida salva": ["saved game","partida salva","partida guardada","partie enregistrée","gespeicherte Partie","partita salvata","opgeslagen partij","сохранённая партия","已保存对局","保存済みの対局","저장된 대국","kaydedilmiş oyun","مباراة محفوظة","सहेजा गया खेल"],
  "partidas salvas": ["saved games","partidas salvas","partidas guardadas","parties enregistrées","gespeicherte Partien","partite salvate","opgeslagen partijen","сохранённые партии","已保存对局","保存済みの対局","저장된 대국","kaydedilmiş oyunlar","مباريات محفوظة","सहेजे गए खेल"],
  "puzzle resolvido": ["solved puzzle","puzzle resolvido","problema resuelto","problème résolu","gelöstes Rätsel","problema risolto","opgeloste puzzel","решённая задача","已解谜题","解いたパズル","해결한 퍼즐","çözülmüş bulmaca","لغز محلول","हल की गई पहेली"],
  "puzzles resolvidos": ["solved puzzles","puzzles resolvidos","problemas resueltos","problèmes résolus","gelöste Rätsel","problemi risolti","opgeloste puzzels","решённые задачи","已解谜题","解いたパズル","해결한 퍼즐","çözülmüş bulmacalar","ألغاز محلولة","हल की गई पहेलियाँ"],
  "tentativa": ["attempt","tentativa","intento","tentative","Versuch","tentativo","poging","попытка","次尝试","回の試行","회 시도","deneme","محاولة","प्रयास"],
  "tentativas": ["attempts","tentativas","intentos","tentatives","Versuche","tentativi","pogingen","попытки","次尝试","回の試行","회 시도","deneme","محاولات","प्रयास"],
  "partidas identificadas": ["identified games","partidas identificadas","partidas identificadas","parties identifiées","identifizierte Partien","partite identificate","geïdentificeerde partijen","определённые партии","已识别对局","特定された対局","식별된 대국","tanımlanan oyunlar","المباريات المحددة","पहचाने गए खेल"],
  "sem abertura confirmada.": ["without a confirmed opening.","sem abertura confirmada.","sin apertura confirmada.","sans ouverture confirmée.","ohne bestätigte Eröffnung.","senza apertura confermata.","zonder bevestigde opening.","без подтверждённого дебюта.","未确认开局。","オープニング未確認。","확인된 오프닝 없음.","doğrulanmış açılış olmadan.","من دون افتتاحية مؤكدة.","पुष्ट ओपनिंग के बिना।"],
  "resultados conhecidos": ["known results","resultados conhecidos","resultados conocidos","résultats connus","bekannte Ergebnisse","risultati noti","bekende resultaten","известные результаты","已知结果","既知の結果","알려진 결과","bilinen sonuçlar","النتائج المعروفة","ज्ञात परिणाम"],
  "Pontuação das brancas: ": ["White score: ","Pontuação das brancas: ","Puntuación de blancas: ","Score des Blancs : ","Punkte für Weiß: ","Punteggio del Bianco: ","Score van wit: ","Очки белых: ","白方得分：","白の得点：","백 점수: ","Beyaz puanı: ","نقاط الأبيض: ","सफ़ेद का स्कोर: "],
  "Pretas: ": ["Black: ","Pretas: ","Negras: ","Noirs : ","Schwarz: ","Nero: ","Zwart: ","Чёрные: ","黑方：","黒：","흑: ","Siyah: ","الأسود: ","काले: "],
  "partida na nuvem.": ["game in the cloud.","partida na nuvem.","partida en la nube.","partie dans le cloud.","Partie in der Cloud.","partita nel cloud.","partij in de cloud.","партия в облаке.","盘对局已同步到云端。","局をクラウドに保存しました。","대국을 클라우드에 저장했습니다.","oyun bulutta.","مباراة في السحابة.","खेल क्लाउड में।"],
  "partidas na nuvem.": ["games in the cloud.","partidas na nuvem.","partidas en la nube.","parties dans le cloud.","Partien in der Cloud.","partite nel cloud.","partijen in de cloud.","партий в облаке.","盘对局已同步到云端。","局をクラウドに保存しました。","대국을 클라우드에 저장했습니다.","oyun bulutta.","مباريات في السحابة.","खेल क्लाउड में।"],
  "revisões exportadas com análises e progresso dos puzzles.": ["reviews exported with analysis and puzzle progress.","revisões exportadas com análises e progresso dos puzzles.","análisis exportados con evaluaciones y progreso de problemas.","analyses exportées avec les évaluations et la progression des puzzles.","Analysen mit Bewertungen und Rätsel-Fortschritt exportiert.","analisi esportate con valutazioni e progressi dei problemi.","analyses geëxporteerd met evaluaties en puzzelvoortgang.","анализов экспортировано вместе с оценками и прогрессом задач.","份分析及谜题进度已导出。","件の分析とパズルの進捗をエクスポートしました。","개의 분석과 퍼즐 진행 상황을 내보냈습니다.","analiz ve bulmaca ilerlemesi dışa aktarıldı.","تم تصدير التحليلات وتقدم الألغاز.","विश्लेषण और पहेली प्रगति सहित समीक्षाएँ निर्यात की गईं।"]
};
Object.assign(MESSAGES, completeLanguageRepairs);

Object.assign(MESSAGES, {
  "partida": ["game","partida","partida","partie","Partie","partita","partij","партия","对局","対局","대국","oyun","مباراة","खेल"],
  "partidas": ["games","partidas","partidas","parties","Partien","partite","partijen","партии","对局","対局","대국","oyunlar","مباريات","खेल"],
  "Abertura": ["Opening","Abertura","Apertura","Ouverture","Eröffnung","Apertura","Opening","Дебют","开局","オープニング","오프닝","Açılış","الافتتاحية","ओपनिंग"],
  "Final": ["Endgame","Final","Final","Finale","Endspiel","Finale","Eindspel","Эндшпиль","残局","終盤","엔드게임","Oyunsonu","نهاية اللعب","एंडगेम"],
  "Arquivo sincronizado · ": ["Archive synced · ","Arquivo sincronizado · ","Archivo sincronizado · ","Archive synchronisé · ","Archiv synchronisiert · ","Archivio sincronizzato · ","Archief gesynchroniseerd · ","Архив синхронизирован · ","档案已同步 · ","アーカイブを同期しました · ","보관함 동기화 완료 · ","Arşiv eşitlendi · ","تمت مزامنة الأرشيف · ","संग्रह सिंक हुआ · "],
  "revisão ficou": ["review remains","revisão ficou","análisis quedó","analyse reste","Analyse bleibt","analisi resta","analyse blijft","анализ остался","份分析仍保留","件の分析が残っています","개의 분석이 남아 있습니다","analiz kaldı","تحليل بقي","विश्लेषण शेष है"],
  "revisões ficaram": ["reviews remain","revisões ficaram","análisis quedaron","analyses restent","Analysen bleiben","analisi restano","analyses blijven","анализов осталось","份分析仍保留","件の分析が残っています","개의 분석이 남아 있습니다","analiz kaldı","تحليلات بقيت","विश्लेषण शेष हैं"],
  " revisões verificadas. O arquivo local foi atualizado.": [" reviews verified. The local archive has been updated."," revisões verificadas. O arquivo local foi atualizado."," análisis verificados. El archivo local se ha actualizado."," analyses vérifiées. L’archive locale a été mise à jour."," Analysen überprüft. Das lokale Archiv wurde aktualisiert."," analisi verificate. L’archivio locale è stato aggiornato."," analyses gecontroleerd. Het lokale archief is bijgewerkt."," анализов проверено. Локальный архив обновлён.","份分析已验证。本地档案已更新。","件の分析を検証しました。ローカルアーカイブを更新しました。","개의 분석을 확인했습니다. 로컬 보관함이 업데이트되었습니다."," analiz doğrulandı. Yerel arşiv güncellendi."," تحليلًا تم التحقق منه. تم تحديث الأرشيف المحلي."," विश्लेषण सत्यापित। स्थानीय संग्रह अपडेट किया गया।"],
  "Arquivo sincronizado": ["Archive synced","Arquivo sincronizado","Archivo sincronizado","Archive synchronisé","Archiv synchronisiert","Archivio sincronizzato","Archief gesynchroniseerd","Архив синхронизирован","档案已同步","アーカイブを同期しました","보관함이 동기화되었습니다","Arşiv eşitlendi","تمت مزامنة الأرشيف","संग्रह सिंक हुआ"],
  "Partidas identificadas": ["Identified games","Partidas identificadas","Partidas identificadas","Parties identifiées","Identifizierte Partien","Partite identificate","Geïdentificeerde partijen","Определённые партии","已识别对局","特定された対局","식별된 대국","Tanımlanan oyunlar","المباريات المحددة","पहचाने गए खेल"]
});


let partialKeys = Object.keys(MESSAGES).filter(key => key.length > 3 && key !== 'Melhor').sort((a, b) => b.length - a.length);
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

Object.assign(MESSAGES, {
  'Precisão local': ['Local accuracy','Precisão local','Precisión local','Précision locale','Lokale Genauigkeit','Precisione locale','Lokale nauwkeurigheid','Локальная точность','本地准确率','ローカル精度','로컬 정확도','Yerel doğruluk','الدقة المحلية','स्थानीय सटीकता'],
  'Tempo gasto': ['Time spent','Tempo gasto','Tiempo empleado','Temps écoulé','Verbrauchte Zeit','Tempo impiegato','Bestede tijd','Затраченное время','用时','考慮時間','소요 시간','Harcanan süre','الوقت المستغرق','लगा समय'],
  'Relógio antes do lance': ['Clock before move','Relógio antes do lance','Reloj antes de la jugada','Temps avant le coup','Restzeit vor dem Zug','Tempo prima della mossa','Klok vóór de zet','Время до хода','走棋前剩余时间','着手前の残り時間','착수 전 남은 시간','Hamle öncesi süre','الوقت قبل النقلة','चाल से पहले बचा समय'],
  'Review timing': ['Review timing','Tempo da revisão','Tiempo de revisión','Durée de la révision','Analysedauer','Durata della revisione','Analysetijd','Время анализа','复盘用时','レビュー時間','리뷰 시간','İnceleme süresi','مدة المراجعة','समीक्षा का समय'],
  'First position': ['First position','Primeira posição','Primera posición','Première position','Erste Stellung','Prima posizione','Eerste stelling','Первая позиция','首个局面','最初の局面','첫 포지션','İlk konum','الوضعية الأولى','पहली स्थिति'],
  'Total analysis time': ['Total analysis time','Tempo total da análise','Tiempo total de análisis','Temps total d’analyse','Gesamte Analysezeit','Tempo totale di analisi','Totale analysetijd','Общее время анализа','总分析时间','総解析時間','총 분석 시간','Toplam analiz süresi','إجمالي وقت التحليل','कुल विश्लेषण समय'],
  'Nenhuma partida nova para revisar.': ['No new games to review.','Nenhuma partida nova para revisar.','No hay partidas nuevas para analizar.','Aucune nouvelle partie à analyser.',"Keine neuen Partien zur Analyse.","Nessuna nuova partita da analizzare.","Geen nieuwe partijen om te analyseren.","Нет новых партий для анализа.","没有可复盘的新对局。","新しくレビューできる対局はありません。","새로 복기할 게임이 없습니다.","İncelenecek yeni oyun yok.","لا توجد مباريات جديدة للمراجعة.","समीक्षा के लिए कोई नया खेल नहीं है।"],
  'As partidas selecionadas já foram revisadas.': ['The selected games have already been reviewed.','As partidas selecionadas já foram revisadas.','Las partidas seleccionadas ya se analizaron.','Les parties sélectionnées ont déjà été analysées.',"Die ausgewählten Partien wurden bereits analysiert.","Le partite selezionate sono già state analizzate.","De geselecteerde partijen zijn al geanalyseerd.","Выбранные партии уже проанализированы.","所选对局已复盘。","選択した対局はレビュー済みです。","선택한 게임은 이미 복기했습니다.","Seçilen oyunlar zaten incelendi.","تمت مراجعة المباريات المحددة بالفعل.","चुने गए खेलों की समीक्षा पहले ही हो चुकी है।"],
  'Continuar': ['Continue','Continuar','Continuar','Continuer','Weiter','Continua','Doorgaan','Продолжить','继续','続ける','계속','Devam et','متابعة','जारी रखें'],
  'Priorizar partida': ['Prioritize game','Priorizar partida','Priorizar partida','Prioriser la partie','Partie priorisieren','Dai priorità alla partita','Partij voorrang geven','Приоритет партии','优先分析对局','対局を優先','게임 우선 처리','Oyuna öncelik ver','أعطِ المباراة الأولوية','पार्टी को प्राथमिकता दें'],
  'Próxima da fila': ['Next in queue','Próxima da fila','Siguiente en la cola','Suivante dans la file','Als Nächstes','Prossima in coda','Volgende in wachtrij','Следующая в очереди','队列中的下一局','キューの次の対局','다음 대기 게임','Sıradaki oyun','التالية في قائمة الانتظار','कतार में अगली'],
  'Ir ao primeiro erro': ['Go to first mistake', 'Ir ao primeiro erro', 'Ir al primer error', 'Aller à la première erreur', 'Zum ersten Fehler', 'Vai al primo errore', 'Naar de eerste fout', 'К первой ошибке', '跳到第一个错误', '最初のミスへ', '첫 실수로 이동', 'İlk hataya git', 'اذهب إلى أول خطأ', 'पहली गलती पर जाएँ'],
  'Mais destaques': ['More highlights', 'Mais destaques', 'Más momentos clave', 'Autres moments clés', 'Weitere Schlüsselmomente', 'Altri momenti chiave', 'Meer hoogtepunten', 'Другие ключевые моменты', '更多关键时刻', 'その他の重要局面', '주요 장면 더 보기', 'Diğer önemli anlar', 'المزيد من اللحظات المهمة', 'और अहम क्षण'],
  'Resposta possível do motor': ['Possible engine reply', 'Resposta possível do motor', 'Respuesta posible del motor', 'Réponse possible du moteur', 'Mögliche Engine-Antwort', 'Possibile risposta del motore', 'Mogelijk engineantwoord', 'Возможный ответ движка', '引擎给出的可能应对', 'エンジンが示す応手', '엔진이 제시한 응수', 'Motorun olası yanıtı', 'رد المحرك المحتمل', 'इंजन का संभावित जवाब'],
});

function languageIndex() {
  const index = CODES.indexOf(activeLanguage);
  return index < 0 ? 0 : index;
}

function translateAtIndex(value, index) {
  if (typeof value !== 'string' || !value) return value;
  const trimmed = value.trim();
  if (!trimmed) return value;
  const leadingLength = value.length - value.trimStart().length;
  const trailingLength = value.length - value.trimEnd().length;
  const leading = value.slice(0, leadingLength);
  const trailing = trailingLength ? value.slice(-trailingLength) : '';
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

const translationCache = new Map();

export function translate(value) {
  const index = languageIndex();
  let cache = translationCache.get(index);
  if (!cache) translationCache.set(index, cache = new Map());
  if (cache.has(value)) return cache.get(value);
  const output = translateAtIndex(value, index);
  if (cache.size >= 1000) cache.clear();
  cache.set(value, output);
  return output;
}

export function translateForLanguage(value, code) {
  const index = CODES.indexOf(code);
  return translateAtIndex(value, index < 0 ? 0 : index);
}


Object.assign(MESSAGES, {
  " partidas incluídas · ": [" games included · "," partidas incluídas · "," partidas incluidas · "," parties incluses · "," enthaltene Partien · "," partite incluse · "," opgenomen partijen · "," учтённых партий · ","盘纳入统计 · ","局を対象 · ","개 대국 포함 · "," oyun dahil · "," مباراة مُدرجة · "," खेल शामिल · "],
  "Nenhuma abertura identificada ainda. Salve partidas com PGN para montar seu repertório estatístico.": ["No openings identified yet. Save games with PGNs to build your opening repertoire.","Nenhuma abertura identificada ainda. Salve partidas com PGN para montar seu repertório estatístico.","Todavía no se ha identificado ninguna apertura. Guarda partidas con PGN para crear tu repertorio de aperturas.","Aucune ouverture identifiée pour le moment. Enregistrez des parties avec leur PGN pour constituer votre répertoire d’ouvertures.","Noch keine Eröffnung erkannt. Speichere Partien mit PGN, um dein Eröffnungsrepertoire aufzubauen.","Nessuna apertura identificata. Salva partite con PGN per creare il tuo repertorio di aperture.","Nog geen openingen herkend. Sla partijen met PGN op om je openingsrepertoire op te bouwen.","Дебюты пока не определены. Сохраняйте партии с PGN, чтобы создать свой дебютный репертуар.","尚未识别任何开局。保存带有 PGN 的对局即可建立你的开局库。","オープニングはまだ特定されていません。PGN 付きの対局を保存してレパートリーを作成してください。","아직 오프닝이 식별되지 않았습니다. PGN이 포함된 대국을 저장해 오프닝 레퍼토리를 만드세요.","Henüz açılış tanımlanmadı. Açılış repertuvarınızı oluşturmak için PGN içeren oyunları kaydedin.","لم يتم تحديد أي افتتاحية بعد. احفظ مباريات بملفات PGN لبناء repertuar الافتتاحيات الخاص بك.","अभी तक कोई ओपनिंग नहीं पहचानी गई। अपना ओपनिंग संग्रह बनाने के लिए PGN वाले खेल सहेजें।"],
  " somente neste navegador.": [" only in this browser."," somente neste navegador."," solo en este navegador."," uniquement dans ce navigateur."," nur in diesem Browser."," solo in questo browser."," alleen in deze browser."," только в этом браузере.","仅保留在此浏览器中。","このブラウザーにのみ保存されています。","이 브라우저에만 보관됩니다.","yalnızca bu tarayıcıda.","في هذا المتصفح فقط.","केवल इसी ब्राउज़र में।"],
  "O backup ultrapassa o limite de 64 MB.": ["The backup exceeds the 64 MB limit.","O backup ultrapassa o limite de 64 MB.","La copia de seguridad supera el límite de 64 MB.","La sauvegarde dépasse la limite de 64 Mo.","Das Backup überschreitet die Grenze von 64 MB.","Il backup supera il limite di 64 MB.","De back-up overschrijdt de limiet van 64 MB.","Размер резервной копии превышает лимит 64 МБ.","备份超过 64 MB 限制。","バックアップが 64 MB の上限を超えています。","백업이 64MB 제한을 초과했습니다.","Yedek 64 MB sınırını aşıyor.","تتجاوز النسخة الاحتياطية الحد البالغ 64 ميجابايت.","बैकअप 64 MB की सीमा से बड़ा है।"],
  "Não foi possível criar o backup.": ["Could not create the backup.","Não foi possível criar o backup.","No se pudo crear la copia de seguridad.","Impossible de créer la sauvegarde.","Das Backup konnte nicht erstellt werden.","Impossibile creare il backup.","De back-up kon niet worden gemaakt.","Не удалось создать резервную копию.","无法创建备份。","バックアップを作成できませんでした。","백업을 만들 수 없습니다.","Yedek oluşturulamadı.","تعذر إنشاء النسخة الاحتياطية.","बैकअप नहीं बनाया जा सका।"],
  "Não foi possível importar o backup. Nenhuma revisão foi importada.": ["Could not import the backup. No reviews were imported.","Não foi possível importar o backup. Nenhuma revisão foi importada.","No se pudo importar la copia de seguridad. No se importó ningún análisis.","Impossible d’importer la sauvegarde. Aucune analyse n’a été importée.","Das Backup konnte nicht importiert werden. Es wurden keine Analysen importiert.","Impossibile importare il backup. Non è stata importata alcuna analisi.","De back-up kon niet worden geïmporteerd. Er zijn geen analyses geïmporteerd.","Не удалось импортировать резервную копию. Анализы не импортированы.","无法导入备份。没有导入任何分析。","バックアップをインポートできませんでした。分析は一件もインポートされていません。","백업을 가져오지 못했습니다. 분석은 가져오지 않았습니다.","Yedek içe aktarılamadı. Hiçbir analiz içe aktarılmadı.","تعذر استيراد النسخة الاحتياطية. لم يتم استيراد أي تحليل.","बैकअप आयात नहीं किया जा सका। कोई विश्लेषण आयात नहीं किया गया।"]
});


Object.assign(MESSAGES, {
  "Maximum strength · uses more CPU, memory and battery": ["Maximum strength · uses more CPU, memory and battery","Força máxima · usa mais CPU, memória e bateria","Máxima potencia · usa más CPU, memoria y batería","Puissance maximale · utilise davantage de processeur, de mémoire et de batterie","Maximale Stärke · benötigt mehr CPU, Arbeitsspeicher und Akku","Massima potenza · usa più CPU, memoria e batteria","Maximale sterkte · gebruikt meer CPU, geheugen en batterij","Максимальная сила · требуется больше ресурсов процессора, памяти и батареи","最高强度 · 占用更多 CPU、内存和电量","最高性能 · CPU、メモリ、バッテリーの使用量が増えます","최대 성능 · CPU, 메모리 및 배터리를 더 많이 사용합니다","En yüksek güç · daha fazla CPU, bellek ve pil kullanır","أقصى قوة · يستهلك مزيدًا من المعالج والذاكرة والبطارية","अधिकतम शक्ति · अधिक CPU, मेमोरी और बैटरी का उपयोग करती है"],
  "Engine compatibility:": ["Engine compatibility:","Compatibilidade do motor:","Compatibilidad del motor:","Compatibilité du moteur :","Engine-Kompatibilität:","Compatibilità del motore:","Compatibiliteit van de engine:","Совместимость движка:","引擎兼容性：","エンジンの互換性：","엔진 호환성:","Motor uyumluluğu:","توافق المحرك:","इंजन संगतता:"],
  "Community contributions currently accept reviews produced by the browser's Stockfish 19.0.1 build. Reviews produced by the native Stockfish 19 Android engine stay on the device and are not submitted to this dataset.": ["Community contributions currently accept reviews produced by the browser's Stockfish 19.0.1 build. Reviews produced by the native Stockfish 19 Android engine stay on the device and are not submitted to this dataset.","As contribuições da comunidade aceitam atualmente análises produzidas pela versão 19.0.1 do Stockfish no navegador. Análises produzidas pelo Stockfish 19 nativo do Android permanecem no dispositivo e não são enviadas para este conjunto de dados.","Las contribuciones de la comunidad aceptan actualmente análisis realizados con la versión 19.0.1 de Stockfish en el navegador. Los análisis del motor nativo Stockfish 19 para Android permanecen en el dispositivo y no se envían a este conjunto de datos.","Les contributions communautaires acceptent actuellement les analyses produites par la version 19.0.1 de Stockfish dans le navigateur. Les analyses produites par le moteur natif Stockfish 19 sur Android restent sur l’appareil et ne sont pas envoyées à ce jeu de données.","Community-Beiträge akzeptieren derzeit Analysen, die mit der Browser-Version 19.0.1 von Stockfish erstellt wurden. Analysen der nativen Stockfish-19-Android-Engine bleiben auf dem Gerät und werden nicht an diesen Datensatz übermittelt.","I contributi della community accettano attualmente analisi prodotte dalla versione 19.0.1 di Stockfish nel browser. Le analisi prodotte dal motore nativo Stockfish 19 per Android restano sul dispositivo e non vengono inviate a questo set di dati.","Bijdragen aan de community accepteren momenteel analyses die zijn gemaakt met de browserbuild van Stockfish 19.0.1. Analyses van de native Stockfish 19 Android-engine blijven op het apparaat en worden niet naar deze dataset verzonden.","Вклад сообщества сейчас принимает анализы, созданные браузерной сборкой Stockfish 19.0.1. Анализы нативного движка Stockfish 19 для Android остаются на устройстве и не отправляются в этот набор данных.","社区贡献目前仅接受由浏览器版 Stockfish 19.0.1 生成的分析。由 Android 原生 Stockfish 19 引擎生成的分析会保留在设备上，不会提交到此数据集。","コミュニティへの投稿は現在、ブラウザー版 Stockfish 19.0.1 で作成された分析のみ受け付けます。Android ネイティブ版 Stockfish 19 エンジンの分析は端末内に残り、このデータセットには送信されません。","커뮤니티 기여는 현재 브라우저용 Stockfish 19.0.1 빌드로 생성된 분석만 허용합니다. Android 네이티브 Stockfish 19 엔진으로 생성된 분석은 기기에 남으며 이 데이터 세트로 전송되지 않습니다.","Topluluk katkıları şu anda tarayıcıdaki Stockfish 19.0.1 derlemesiyle üretilen analizleri kabul eder. Yerel Android Stockfish 19 motoruyla üretilen analizler cihazda kalır ve bu veri kümesine gönderilmez.","تقبل مساهمات المجتمع حاليًا التحليلات التي ينتجها إصدار Stockfish 19.0.1 في المتصفح. وتبقى التحليلات التي ينتجها محرك Stockfish 19 الأصلي على Android على الجهاز ولا تُرسل إلى مجموعة البيانات هذه.","समुदाय योगदान फिलहाल ब्राउज़र के Stockfish 19.0.1 बिल्ड से बने विश्लेषण स्वीकार करता है। Android के मूल Stockfish 19 इंजन से बने विश्लेषण डिवाइस पर ही रहते हैं और इस डेटासेट में नहीं भेजे जाते।"],
  "Your profile is stored only in this browser. You can edit it later from Profile & language.": ["Your profile is stored only in this browser. You can edit it later from Profile & language.","Seu perfil fica salvo somente neste navegador. Você pode editá-lo depois em Perfil e idioma.","Tu perfil se guarda solo en este navegador. Puedes editarlo más tarde en Perfil e idioma.","Votre profil est enregistré uniquement dans ce navigateur. Vous pourrez le modifier plus tard dans Profil et langue.","Dein Profil wird nur in diesem Browser gespeichert. Du kannst es später unter Profil und Sprache bearbeiten.","Il tuo profilo viene salvato solo in questo browser. Puoi modificarlo in seguito da Profilo e lingua.","Je profiel wordt alleen in deze browser opgeslagen. Je kunt het later aanpassen via Profiel en taal.","Ваш профиль хранится только в этом браузере. Позже его можно изменить в разделе «Профиль и язык».","你的个人资料仅保存在此浏览器中。之后可在“个人资料和语言”中编辑。","プロフィールはこのブラウザーにのみ保存されます。後から「プロフィールと言語」で編集できます。","프로필은 이 브라우저에만 저장됩니다. 나중에 프로필 및 언어 메뉴에서 수정할 수 있습니다.","Profiliniz yalnızca bu tarayıcıda saklanır. Daha sonra Profil ve dil bölümünden düzenleyebilirsiniz.","يُحفظ ملفك الشخصي في هذا المتصفح فقط. يمكنك تعديله لاحقًا من قسم الملف الشخصي واللغة.","आपकी प्रोफ़ाइल केवल इस ब्राउज़र में सहेजी जाती है। आप इसे बाद में प्रोफ़ाइल और भाषा से संपादित कर सकते हैं।"],
  "Profile & language": ["Profile & language","Perfil e idioma","Perfil e idioma","Profil et langue","Profil und Sprache","Profilo e lingua","Profiel en taal","Профиль и язык","个人资料和语言","プロフィールと言語","프로필 및 언어","Profil ve dil","الملف الشخصي واللغة","प्रोफ़ाइल और भाषा"],
  "Qual lado é o seu?": ["Which side are you?","Qual lado é o seu?","¿Qué lado eres?","Quel camp jouez-vous ?","Welche Seite spielst du?","Da che parte giochi?","Welke kleur speel je?","За какую сторону вы играете?","你是哪一方？","どちらの側ですか？","어느 쪽을 플레이하나요?","Hangi tarafı oynuyorsunuz?","أي جانب تلعب؟","आप किस पक्ष से खेलते हैं?"],
  "Jogador do Chess.com (opcional)": ["Chess.com player (optional)","Jogador do Chess.com (opcional)","Jugador de Chess.com (opcional)","Joueur Chess.com (facultatif)","Chess.com-Spieler (optional)","Giocatore Chess.com (facoltativo)","Chess.com-speler (optioneel)","Игрок Chess.com (необязательно)","Chess.com 棋手（可选）","Chess.com のプレイヤー（任意）","Chess.com 플레이어(선택 사항)","Chess.com oyuncusu (isteğe bağlı)","لاعب Chess.com (اختياري)","Chess.com खिलाड़ी (वैकल्पिक)"],
  "Os momentos importantes aparecerão depois da revisão.": ["Key moments will appear after the review.","Os momentos importantes aparecerão depois da revisão.","Los momentos importantes aparecerán después del análisis.","Les moments clés apparaîtront après l’analyse.","Wichtige Momente erscheinen nach der Analyse.","I momenti chiave appariranno dopo l’analisi.","Belangrijke momenten verschijnen na de analyse.","Ключевые моменты появятся после анализа.","分析完成后将显示关键时刻。","分析後に重要な局面が表示されます。","분석 후 주요 순간이 표시됩니다.","Önemli anlar analizden sonra görünecek.","ستظهر اللحظات المهمة بعد التحليل.","विश्लेषण के बाद महत्वपूर्ण क्षण दिखाई देंगे।"],
  "Desempenho por área": ["Performance by area","Desempenho por área","Rendimiento por área","Performance par domaine","Leistung nach Bereich","Prestazioni per area","Prestaties per onderdeel","Показатели по разделам","各领域表现","分野別の成績","영역별 성과","Alana göre performans","الأداء حسب المجال","क्षेत्र के अनुसार प्रदर्शन"],
  "A revisão mostrará abertura, táticas, estratégia, final e princípios.": ["The review will show openings, tactics, strategy, endgames and principles.","A revisão mostrará abertura, táticas, estratégia, final e princípios.","El análisis mostrará aperturas, táctica, estrategia, finales y principios.","L’analyse présentera les ouvertures, la tactique, la stratégie, les finales et les principes.","Die Analyse zeigt Eröffnungen, Taktik, Strategie, Endspiele und Schachprinzipien.","L’analisi mostrerà aperture, tattica, strategia, finali e principi.","De analyse toont openingen, tactiek, strategie, eindspelen en principes.","В анализе будут показаны дебюты, тактика, стратегия, эндшпиль и принципы.","分析将展示开局、战术、战略、残局和原则。","分析では、オープニング、戦術、戦略、終盤、原則を表示します。","분석에서 오프닝, 전술, 전략, 엔드게임 및 원칙을 보여줍니다.","Analiz açılışları, taktiği, stratejiyi, oyunsonunu ve ilkeleri gösterecek.","سيعرض التحليل الافتتاحيات والتكتيكات والاستراتيجية ونهايات اللعب والمبادئ.","विश्लेषण में ओपनिंग, रणनीति, रणनीतिक खेल, एंडगेम और सिद्धांत दिखाए जाएँगे।"],
  "Créditos e licenças": ["Credits and licenses","Créditos e licenças","Créditos y licencias","Crédits et licences","Mitwirkende und Lizenzen","Crediti e licenze","Credits en licenties","Авторы и лицензии","致谢与许可","クレジットとライセンス","제작자 및 라이선스","Katkıda bulunanlar ve lisanslar","الاعتمادات والتراخيص","श्रेय और लाइसेंस"],
  "Navegação principal": ["Main navigation","Navegação principal","Navegación principal","Navigation principale","Hauptnavigation","Navigazione principale","Hoofdnavigatie","Основная навигация","主导航","メインナビゲーション","기본 탐색","Ana gezinme","التنقل الرئيسي","मुख्य नेविगेशन"],
  "Reprodução automática": ["Auto-play","Reprodução automática","Reproducción automática","Lecture automatique","Automatische Wiedergabe","Riproduzione automatica","Automatisch afspelen","Автовоспроизведение","自动播放","自動再生","자동 재생","Otomatik oynat","التشغيل التلقائي","स्वचालित चलाएँ"],
  "Girar tabuleiro": ["Flip board","Girar tabuleiro","Girar tablero","Retourner l’échiquier","Brett drehen","Ruota scacchiera","Bord omdraaien","Перевернуть доску","翻转棋盘","盤面を反転","보드 뒤집기","Tahtayı çevir","اقلب الرقعة","बिसात पलटें"],
  "Link": ["Link","Link","Enlace","Lien","Link","Link","Link","Ссылка","链接","リンク","링크","Bağlantı","رابط","लिंक"],
  "Community data consent": ["Community data consent","Consentimento para compartilhar dados com a comunidade","Consentimiento para compartir datos con la comunidad","Consentement au partage des données communautaires","Einwilligung zur Weitergabe von Community-Daten","Consenso alla condivisione dei dati con la community","Toestemming voor het delen van communitygegevens","Согласие на передачу данных сообществу","社区数据共享许可","コミュニティデータ共有への同意","커뮤니티 데이터 제공 동의","Topluluk verilerini paylaşma izni","الموافقة على مشاركة بيانات المجتمع","समुदाय डेटा साझा करने की सहमति"],
  "Move by Move, home": ["Move by Move, home","Move by Move, início","Move by Move, inicio","Move by Move, accueil","Move by Move, Startseite","Move by Move, home","Move by Move, startpagina","Move by Move, главная","Move by Move，主页","Move by Move ホーム","Move by Move 홈","Move by Move, ana sayfa","Move by Move، الصفحة الرئيسية","Move by Move, होम"],
  "Analyze chess games with Stockfish 19 in your browser.": ["Analyze chess games with Stockfish 19 in your browser.","Analise partidas de xadrez com Stockfish 19 no navegador.","Analiza partidas de ajedrez con Stockfish 19 en tu navegador.","Analysez des parties d’échecs avec Stockfish 19 dans votre navigateur.","Analysiere Schachpartien mit Stockfish 19 in deinem Browser.","Analizza le partite a scacchi con Stockfish 19 nel browser.","Analyseer schaakpartijen met Stockfish 19 in je browser.","Анализируйте шахматные партии с Stockfish 19 в браузере.","在浏览器中使用 Stockfish 19 分析国际象棋对局。","ブラウザーで Stockfish 19 を使ってチェスの対局を分析できます。","브라우저에서 Stockfish 19로 체스 대국을 분석하세요.","Tarayıcınızda Stockfish 19 ile satranç oyunlarını analiz edin.","حلّل مباريات الشطرنج باستخدام Stockfish 19 في متصفحك.","अपने ब्राउज़र में Stockfish 19 के साथ शतरंज के खेलों का विश्लेषण करें。"]
});


Object.assign(MESSAGES, {
  " sem dados suficientes ou compatíveis.": [" without sufficient or compatible data."," sem dados suficientes ou compatíveis."," sin datos suficientes o compatibles."," sans données suffisantes ou compatibles."," ohne ausreichende oder kompatible Daten."," senza dati sufficienti o compatibili."," zonder voldoende of compatibele gegevens."," без достаточных или совместимых данных.","缺少足够或兼容的数据。","十分なデータまたは互換性のあるデータがありません。","충분하거나 호환되는 데이터가 없습니다.","yeterli veya uyumlu veri olmadan."," من دون بيانات كافية أو متوافقة.","पर्याप्त या संगत डेटा के बिना।"],
  "Minha conta": ["My account","Minha conta","Mi cuenta","Mon compte","Mein Konto","Il mio account","Mijn account","Мой аккаунт","我的账户","マイアカウント","내 계정","Hesabım","حسابي","मेरा खाता"],
  "Seu e-mail": ["Your email","Seu e-mail","Tu correo electrónico","Votre adresse e-mail","Deine E-Mail-Adresse","La tua email","Je e-mailadres","Ваш адрес электронной почты","你的电子邮箱","メールアドレス","이메일 주소","E-posta adresiniz","بريدك الإلكتروني","आपका ईमेल"],
  "Enviar link de acesso": ["Send sign-in link","Enviar link de acesso","Enviar enlace de acceso","Envoyer le lien de connexion","Anmeldelink senden","Invia link di accesso","Inloglink verzenden","Отправить ссылку для входа","发送登录链接","ログインリンクを送信","로그인 링크 보내기","Giriş bağlantısı gönder","إرسال رابط تسجيل الدخول","साइन-इन लिंक भेजें"],
  "Nome de exibição": ["Display name","Nome de exibição","Nombre para mostrar","Nom affiché","Anzeigename","Nome visualizzato","Weergavenaam","Отображаемое имя","显示名称","表示名","표시 이름","Görünen ad","اسم العرض","प्रदर्शन नाम"],
  "Salvar perfil": ["Save profile","Salvar perfil","Guardar perfil","Enregistrer le profil","Profil speichern","Salva profilo","Profiel opslaan","Сохранить профиль","保存个人资料","プロフィールを保存","프로필 저장","Profili kaydet","حفظ الملف الشخصي","प्रोफ़ाइल सहेजें"],
  "Não foi possível abrir sua sessão. Tente novamente.": ["Could not load your session. Try again.","Não foi possível abrir sua sessão. Tente novamente.","No se pudo cargar tu sesión. Inténtalo de nuevo.","Impossible de charger votre session. Réessayez.","Deine Sitzung konnte nicht geladen werden. Versuche es erneut.","Impossibile caricare la sessione. Riprova.","Je sessie kon niet worden geladen. Probeer het opnieuw.","Не удалось загрузить сеанс. Повторите попытку.","无法加载会话。请重试。","セッションを読み込めませんでした。もう一度お試しください。","세션을 불러오지 못했습니다. 다시 시도하세요.","Oturumunuz açılamadı. Tekrar deneyin.","تعذر تحميل جلستك. حاول مرة أخرى.","आपका सत्र लोड नहीं हो सका। फिर से प्रयास करें।"],
  "Aguarde um pouco antes de tentar novamente.": ["Please wait a moment before trying again.","Aguarde um pouco antes de tentar novamente.","Espera un momento antes de volver a intentarlo.","Veuillez patienter un instant avant de réessayer.","Warte kurz, bevor du es erneut versuchst.","Attendi un momento prima di riprovare.","Wacht even voordat je het opnieuw probeert.","Подождите немного и повторите попытку.","请稍等片刻后重试。","少し待ってからもう一度お試しください。","잠시 기다린 후 다시 시도하세요.","Tekrar denemeden önce biraz bekleyin.","يرجى الانتظار قليلًا قبل المحاولة مجددًا.","दोबारा प्रयास करने से पहले थोड़ा इंतज़ार करें।"],
  "Não foi possível concluir. Tente novamente.": ["Could not complete the request. Try again.","Não foi possível concluir. Tente novamente.","No se pudo completar la solicitud. Inténtalo de nuevo.","Impossible de terminer l’opération. Réessayez.","Die Anfrage konnte nicht abgeschlossen werden. Versuche es erneut.","Impossibile completare la richiesta. Riprova.","De aanvraag kon niet worden voltooid. Probeer het opnieuw.","Не удалось выполнить запрос. Повторите попытку.","无法完成请求。请重试。","処理を完了できませんでした。もう一度お試しください。","요청을 완료하지 못했습니다. 다시 시도하세요.","İşlem tamamlanamadı. Tekrar deneyin.","تعذر إكمال الطلب. حاول مرة أخرى.","अनुरोध पूरा नहीं हो सका। फिर से प्रयास करें।"],
  "Digite um nome para o perfil.": ["Enter a name for your profile.","Digite um nome para o perfil.","Escribe un nombre para tu perfil.","Saisissez un nom pour votre profil.","Gib einen Namen für dein Profil ein.","Inserisci un nome per il profilo.","Voer een naam voor je profiel in.","Введите имя для профиля.","请输入个人资料名称。","プロフィール名を入力してください。","프로필 이름을 입력하세요.","Profiliniz için bir ad girin.","أدخل اسمًا لملفك الشخصي.","अपनी प्रोफ़ाइल के लिए नाम दर्ज करें।"],
  "Não foi possível encerrar a sessão. Tente novamente.": ["Could not sign out. Try again.","Não foi possível encerrar a sessão. Tente novamente.","No se pudo cerrar la sesión. Inténtalo de nuevo.","Impossible de fermer la session. Réessayez.","Du konntest nicht abgemeldet werden. Versuche es erneut.","Impossibile terminare la sessione. Riprova.","Uitloggen is niet gelukt. Probeer het opnieuw.","Не удалось завершить сеанс. Повторите попытку.","无法退出登录。请重试。","サインアウトできませんでした。もう一度お試しください。","로그아웃하지 못했습니다. 다시 시도하세요.","Oturum kapatılamadı. Tekrar deneyin.","تعذر تسجيل الخروج. حاول مرة أخرى.","साइन आउट नहीं हो सका। फिर से प्रयास करें।"]
});

Object.assign(MESSAGES, {
  "No tabuleiro: ": [
    "On the board: ",
    "No tabuleiro: ",
    "En el tablero: ",
    "Sur l’échiquier : ",
    "Auf dem Brett: ",
    "Sulla scacchiera: ",
    "Op het bord: ",
    "На доске: ",
    "棋盘上：",
    "盤上：",
    "보드에서: ",
    "Tahtada: ",
    "على الرقعة: ",
    "बोर्ड पर: "
  ],
  "Melhor": [
    "Best",
    "Melhor",
    "Mejor",
    "Meilleur",
    "Bester Zug",
    "Migliore",
    "Beste zet",
    "Лучший ход",
    "最佳",
    "最善手",
    "최선",
    "En iyi",
    "الأفضل",
    "सर्वश्रेष्ठ"
  ],
  "Bom": [
    "Good",
    "Bom",
    "Buena",
    "Bon coup",
    "Gut",
    "Buona",
    "Goede zet",
    "Хороший ход",
    "好棋",
    "良い手",
    "좋은 수",
    "İyi",
    "جيد",
    "अच्छी चाल"
  ],
  "Vez de jogar": [
    "To move",
    "Vez de jogar",
    "Turno de jugar",
    "Au trait",
    "Am Zug",
    "Al tratto",
    "Aan zet",
    "Очередь хода",
    "轮到走棋",
    "手番",
    "둘 차례",
    "Hamle sırası",
    "الدور للعب",
    "चाल की बारी"
  ],
  "Abrir partida": [
    "Open game",
    "Abrir partida",
    "Abrir la partida",
    "Ouvrir la partie",
    "Partie öffnen",
    "Apri partita",
    "Partij openen",
    "Открыть партию",
    "打开对局",
    "対局を開く",
    "경기 열기",
    "Oyunu aç",
    "افتح المباراة",
    "खेल खोलें"
  ]
});

const extraMessages = {"Automático":["Automatic","Automático","Automático","Automatique","Automatisch","Automatico","Automatisch","Авто","自动","自動","자동","Otomatik","تلقائي","स्वचालित"],"Revisão em lote":["Batch review","Revisão em lote","Revisión por lotes","Analyse par lot","Stapelanalyse","Analisi in gruppo","Batchanalyse","Пакетный анализ","批量复盘","一括レビュー","일괄 복기","Toplu inceleme","مراجعة دفعية","बैच समीक्षा"],"Em lote":["Batch","Em lote","Por lotes","Par lot","Stapel","In gruppo","Batch","Пакет","批量","一括","일괄","Toplu","دفعات","बैच"],"Buscar partidas":["Find games","Buscar partidas","Buscar partidas","Rechercher des parties","Partien suchen","Cerca partite","Partijen zoeken","Найти партии","查找对局","対局を探す","대국 찾기","Oyunları bul","ابحث عن المباريات","मैच खोजें"],"Revisar":["Review","Revisar","Revisar","Analyser","Analysieren","Analizza","Analyseren","Анализировать","复盘","レビュー","복기","İncele","راجع","समीक्षा करें"],"Aguardando":["Waiting","Aguardando","En espera","En attente","Wartet","In attesa","In wachtrij","В очереди","等待中","待機中","대기 중","Bekliyor","قيد الانتظار","प्रतीक्षा में"],"Revisando":["Reviewing","Revisando","Revisando","Analyse en cours","Analyse läuft","Analisi in corso","Analyse bezig","Анализ","复盘中","レビュー中","복기 중","İnceleniyor","قيد المراجعة","समीक्षा जारी"],"Concluída":["Complete","Concluída","Completada","Terminée","Abgeschlossen","Completata","Voltooid","Готово","已完成","完了","완료","Tamamlandı","اكتملت","पूर्ण"],"Abrir revisão":["Open review","Abrir revisão","Abrir revisión","Ouvrir l’analyse","Analyse öffnen","Apri analisi","Analyse openen","Открыть анализ","打开复盘","レビューを開く","복기 열기","İncelemeyi aç","افتح المراجعة","समीक्षा खोलें"],"Falha na revisão":["Review failed","Falha na revisão","Falló la revisión","Échec de l’analyse","Analyse fehlgeschlagen","Analisi non riuscita","Analyse mislukt","Ошибка анализа","复盘失败","レビュー失敗","복기 실패","İnceleme başarısız","فشلت المراجعة","समीक्षा विफल"],"Usuário do Chess.com":["Chess.com username","Usuário do Chess.com","Usuario de Chess.com","Pseudo Chess.com","Chess.com-Benutzername","Nome utente Chess.com","Chess.com-gebruikersnaam","Имя пользователя Chess.com","Chess.com 用户名","Chess.com のユーザー名","Chess.com 사용자 이름","Chess.com kullanıcı adı","اسم مستخدم Chess.com","Chess.com उपयोगकर्ता नाम"],"Escolha partidas da sua conta do Chess.com ou importe arquivos PGN. Acompanhe até 10 revisões e abra cada resultado quando estiver pronto.":["Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready.","Escolha partidas da sua conta do Chess.com ou importe arquivos PGN. Acompanhe até 10 revisões e abra cada resultado quando estiver pronto.","Elige partidas de Chess.com o importa archivos PGN. Sigue hasta 10 revisiones y abre cada resultado cuando esté listo.","Choisissez des parties Chess.com ou importez des fichiers PGN. Suivez jusqu’à 10 analyses et ouvrez chaque résultat dès qu’il est prêt.","Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready.","Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready.","Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready.","Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready.","Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready.","Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready.","Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready.","Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready.","Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready.","Choose games from your Chess.com account or import PGN files. Track up to 10 reviews and open each result when ready."],"Mostrar mais partidas":["Show more games","Mostrar mais partidas","Mostrar más partidas","Afficher plus de parties","Show more games","Show more games","Show more games","Show more games","Show more games","Show more games","Show more games","Show more games","Show more games","Show more games"],"Importar PGN":["Import PGN","Importar PGN","Importar PGN","Importer un PGN","Import PGN","Import PGN","Import PGN","Import PGN","Import PGN","Import PGN","Import PGN","Import PGN","Import PGN","Import PGN"],"Partidas em PGN":["Games in PGN","Partidas em PGN","Partidas en PGN","Parties au format PGN","Games in PGN","Games in PGN","Games in PGN","Games in PGN","Games in PGN","Games in PGN","Games in PGN","Games in PGN","Games in PGN","Games in PGN"],"Arquivos PGN":["PGN files","Arquivos PGN","Archivos PGN","Fichiers PGN","PGN files","PGN files","PGN files","PGN files","PGN files","PGN files","PGN files","PGN files","PGN files","PGN files"],"Revisões simultâneas":["Concurrent reviews","Revisões simultâneas","Revisiones simultáneas","Analyses simultanées","Concurrent reviews","Concurrent reviews","Concurrent reviews","Concurrent reviews","Concurrent reviews","Concurrent reviews","Concurrent reviews","Concurrent reviews","Concurrent reviews","Concurrent reviews"],"Mais revisões simultâneas usam mais memória. O Stockfish mantém a profundidade configurada no site.":["Concurrent reviews use more memory. Stockfish keeps the configured depth.","Mais revisões simultâneas usam mais memória. O Stockfish mantém a profundidade configurada no site.","Las revisiones simultáneas usan más memoria. Stockfish mantiene la profundidad configurada.","Les analyses simultanées utilisent plus de mémoire. Stockfish conserve la profondeur définie.","Concurrent reviews use more memory. Stockfish keeps the configured depth.","Concurrent reviews use more memory. Stockfish keeps the configured depth.","Concurrent reviews use more memory. Stockfish keeps the configured depth.","Concurrent reviews use more memory. Stockfish keeps the configured depth.","Concurrent reviews use more memory. Stockfish keeps the configured depth.","Concurrent reviews use more memory. Stockfish keeps the configured depth.","Concurrent reviews use more memory. Stockfish keeps the configured depth.","Concurrent reviews use more memory. Stockfish keeps the configured depth.","Concurrent reviews use more memory. Stockfish keeps the configured depth.","Concurrent reviews use more memory. Stockfish keeps the configured depth."],"Revisar partidas":["Review games","Revisar partidas","Revisar partidas","Analyser les parties","Review games","Review games","Review games","Review games","Review games","Review games","Review games","Review games","Review games","Review games"],"Fila de revisão":["Review queue","Fila de revisão","Cola de revisión","File d’analyse","Review queue","Review queue","Review queue","Review queue","Review queue","Review queue","Review queue","Review queue","Review queue","Review queue"],"Adicione partidas para começar.":["Add games to get started.","Adicione partidas para começar.","Añade partidas para empezar.","Ajoutez des parties pour commencer.","Add games to get started.","Add games to get started.","Add games to get started.","Add games to get started.","Add games to get started.","Add games to get started.","Add games to get started.","Add games to get started.","Add games to get started.","Add games to get started."],"Buscando partidas públicas…":["Finding public games…","Buscando partidas públicas…","Buscando partidas públicas…","Recherche des parties publiques…","Finding public games…","Finding public games…","Finding public games…","Finding public games…","Finding public games…","Finding public games…","Finding public games…","Finding public games…","Finding public games…","Finding public games…"],"Nenhuma partida pública encontrada.":["No public games found.","Nenhuma partida pública encontrada.","No se encontraron partidas públicas.","Aucune partie publique trouvée.","No public games found.","No public games found.","No public games found.","No public games found.","No public games found.","No public games found.","No public games found.","No public games found.","No public games found.","No public games found."],"Usuário não encontrado.":["User not found.","Usuário não encontrado.","Usuario no encontrado.","Utilisateur introuvable.","User not found.","User not found.","User not found.","User not found.","User not found.","User not found.","User not found.","User not found.","User not found.","User not found."],"Não foi possível carregar todo o histórico.":["Could not load the full history.","Não foi possível carregar todo o histórico.","No se pudo cargar todo el historial.","Impossible de charger tout l’historique.","Could not load the full history.","Could not load the full history.","Could not load the full history.","Could not load the full history.","Could not load the full history.","Could not load the full history.","Could not load the full history.","Could not load the full history.","Could not load the full history.","Could not load the full history."],"partidas selecionadas":["games selected","partidas selecionadas","partidas seleccionadas","parties sélectionnées","games selected","games selected","games selected","games selected","games selected","games selected","games selected","games selected","games selected","games selected"],"Iniciando motor":["Starting engine","Iniciando motor","Iniciando motor","Démarrage du moteur","Starting engine","Starting engine","Starting engine","Starting engine","Starting engine","Starting engine","Starting engine","Starting engine","Starting engine","Starting engine"],"Fila encerrada":["Queue finished","Fila encerrada","Cola finalizada","File terminée","Queue finished","Queue finished","Queue finished","Queue finished","Queue finished","Queue finished","Queue finished","Queue finished","Queue finished","Queue finished"],"Revisões concluídas":["Reviews complete","Revisões concluídas","Revisiones completadas","Analyses terminées","Reviews complete","Reviews complete","Reviews complete","Reviews complete","Reviews complete","Reviews complete","Reviews complete","Reviews complete","Reviews complete","Reviews complete"],"Cancelada":["Canceled","Cancelada","Cancelada","Annulée","Canceled","Canceled","Canceled","Canceled","Canceled","Canceled","Canceled","Canceled","Canceled","Canceled"],"Falha ao iniciar":["Could not start","Falha ao iniciar","No se pudo iniciar","Échec du démarrage","Could not start","Could not start","Could not start","Could not start","Could not start","Could not start","Could not start","Could not start","Could not start","Could not start"],"Adicione de 1 a 10 partidas.":["Add 1 to 10 games.","Adicione de 1 a 10 partidas.","Añade de 1 a 10 partidas.","Ajoutez entre 1 et 10 parties.","Add 1 to 10 games.","Add 1 to 10 games.","Add 1 to 10 games.","Add 1 to 10 games.","Add 1 to 10 games.","Add 1 to 10 games.","Add 1 to 10 games.","Add 1 to 10 games.","Add 1 to 10 games.","Add 1 to 10 games."],"Iniciando revisões…":["Starting reviews…","Iniciando revisões…","Iniciando revisiones…","Démarrage des analyses…","Starting reviews…","Starting reviews…","Starting reviews…","Starting reviews…","Starting reviews…","Starting reviews…","Starting reviews…","Starting reviews…","Starting reviews…","Starting reviews…"],"Informe um usuário válido do Chess.com.":["Enter a valid Chess.com username.","Informe um usuário válido do Chess.com.","Introduce un usuario válido de Chess.com.","Saisissez un pseudo Chess.com valide.","Enter a valid Chess.com username.","Enter a valid Chess.com username.","Enter a valid Chess.com username.","Enter a valid Chess.com username.","Enter a valid Chess.com username.","Enter a valid Chess.com username.","Enter a valid Chess.com username.","Enter a valid Chess.com username.","Enter a valid Chess.com username.","Enter a valid Chess.com username."],"O lote pode ter até 2 MB de PGN.":["Each batch supports up to 2 MB of PGN.","O lote pode ter até 2 MB de PGN.","Cada lote admite hasta 2 MB de PGN.","Chaque lot accepte jusqu’à 2 Mo de PGN.","Each batch supports up to 2 MB of PGN.","Each batch supports up to 2 MB of PGN.","Each batch supports up to 2 MB of PGN.","Each batch supports up to 2 MB of PGN.","Each batch supports up to 2 MB of PGN.","Each batch supports up to 2 MB of PGN.","Each batch supports up to 2 MB of PGN.","Each batch supports up to 2 MB of PGN.","Each batch supports up to 2 MB of PGN.","Each batch supports up to 2 MB of PGN."],"Nenhuma partida no histórico.":["No games in the history.","Nenhuma partida no histórico.","No hay partidas en el historial.","Aucune partie dans l’historique.","No games in the history.","No games in the history.","No games in the history.","No games in the history.","No games in the history.","No games in the history.","No games in the history.","No games in the history.","No games in the history.","No games in the history."],"Abrir revisão salva":["Open saved review","Abrir revisão salva","Abrir revisión guardada","Ouvrir l’analyse enregistrée","Open saved review","Open saved review","Open saved review","Open saved review","Open saved review","Open saved review","Open saved review","Open saved review","Open saved review","Open saved review"],"Usuário não encontrado no Chess.com.":["Chess.com user not found.","Usuário não encontrado no Chess.com.","Usuario de Chess.com no encontrado.","Utilisateur Chess.com introuvable.","Chess.com user not found.","Chess.com user not found.","Chess.com user not found.","Chess.com user not found.","Chess.com user not found.","Chess.com user not found.","Chess.com user not found.","Chess.com user not found.","Chess.com user not found.","Chess.com user not found."],"Não foi possível carregar todo o histórico. Tente novamente.":["Could not load the full history. Try again.","Não foi possível carregar todo o histórico. Tente novamente.","No se pudo cargar todo el historial. Inténtalo de nuevo.","Impossible de charger tout l’historique. Réessayez.","Could not load the full history. Try again.","Could not load the full history. Try again.","Could not load the full history. Try again.","Could not load the full history. Try again.","Could not load the full history. Try again.","Could not load the full history. Try again.","Could not load the full history. Try again.","Could not load the full history. Try again.","Could not load the full history. Try again.","Could not load the full history. Try again."],"partidas no histórico":["games in history","partidas no histórico","partidas en el historial","parties dans l’historique","games in history","games in history","games in history","games in history","games in history","games in history","games in history","games in history","games in history","games in history"],"Tentar novamente":["Try again","Tentar novamente","Intentar de nuevo","Réessayer","Try again","Try again","Try again","Try again","Try again","Try again","Try again","Try again","Try again","Try again"],"Editar perfil":["Edit profile","Editar perfil","Editar perfil","Modifier le profil","Edit profile","Edit profile","Edit profile","Edit profile","Edit profile","Edit profile","Edit profile","Edit profile","Edit profile","Edit profile"],"Aprofundando posições críticas":["Deepening critical positions","Aprofundando posições críticas","Profundizando posiciones críticas","Analyse approfondie des positions critiques","Deepening critical positions","Deepening critical positions","Deepening critical positions","Deepening critical positions","Deepening critical positions","Deepening critical positions","Deepening critical positions","Deepening critical positions","Deepening critical positions","Deepening critical positions"],"Avaliando":["Evaluating","Avaliando","Evaluando","Analyse de","Evaluating","Evaluating","Evaluating","Evaluating","Evaluating","Evaluating","Evaluating","Evaluating","Evaluating","Evaluating"],"posições…":["positions…","posições…","posiciones…","positions…","positions…","positions…","positions…","positions…","positions…","positions…","positions…","positions…","positions…","positions…"],"lances aprofundados até":["moves searched to depth","lances aprofundados até","jugadas analizadas hasta profundidad","coups approfondis jusqu’à la profondeur","moves searched to depth","moves searched to depth","moves searched to depth","moves searched to depth","moves searched to depth","moves searched to depth","moves searched to depth","moves searched to depth","moves searched to depth","moves searched to depth"],"lance aprofundado até":["move searched to depth","lance aprofundado até","jugada analizada hasta profundidad","coup approfondi jusqu’à la profondeur","move searched to depth","move searched to depth","move searched to depth","move searched to depth","move searched to depth","move searched to depth","move searched to depth","move searched to depth","move searched to depth","move searched to depth"],"busca adicional parcial":["partial additional search","busca adicional parcial","búsqueda adicional parcial","recherche supplémentaire partielle","partial additional search","partial additional search","partial additional search","partial additional search","partial additional search","partial additional search","partial additional search","partial additional search","partial additional search","partial additional search"],"aprofundamento adicional não confirmado; avaliação base preservada":["additional depth unavailable, base evaluation retained","aprofundamento adicional não confirmado; avaliação base preservada","profundización adicional sin confirmar, se conserva la evaluación base","approfondissement indisponible, évaluation initiale conservée","additional depth unavailable, base evaluation retained","additional depth unavailable, base evaluation retained","additional depth unavailable, base evaluation retained","additional depth unavailable, base evaluation retained","additional depth unavailable, base evaluation retained","additional depth unavailable, base evaluation retained","additional depth unavailable, base evaluation retained","additional depth unavailable, base evaluation retained","additional depth unavailable, base evaluation retained","additional depth unavailable, base evaluation retained"]};
for (const [key, value] of Object.entries(extraMessages)) MESSAGES[key] ??= value;

Object.assign(MESSAGES, {"Silenciar tabuleiro":["Mute board","Silenciar tabuleiro","Silenciar tablero","Couper le son de l’échiquier","Brett stummschalten","Silenzia la scacchiera","Bord dempen","Отключить звук доски","关闭棋盘声音","盤面の音を消す","보드 소리 끄기","Tahta sesini kapat","كتم صوت الرقعة","बोर्ड की ध्वनि बंद करें"],"Ativar som do tabuleiro":["Unmute board","Ativar som do tabuleiro","Activar sonido del tablero","Activer le son de l’échiquier","Brettton einschalten","Attiva audio della scacchiera","Bordgeluid aanzetten","Включить звук доски","开启棋盘声音","盤面の音を出す","보드 소리 켜기","Tahta sesini aç","تشغيل صوت الرقعة","बोर्ड की ध्वनि चालू करें"]});

Object.assign(MESSAGES, {"Prêmios":["Awards","Prêmios","Premios","Récompenses","Awards","Awards","Awards","Awards","Awards","Awards","Awards","Awards","Awards","Awards"],"Primeira revisão":["First review","Primeira revisão","Primera revisión","Première analyse","First review","First review","First review","First review","First review","First review","First review","First review","First review","First review"],"10 partidas revisadas":["10 games reviewed","10 partidas revisadas","10 partidas revisadas","10 parties analysées","10 games reviewed","10 games reviewed","10 games reviewed","10 games reviewed","10 games reviewed","10 games reviewed","10 games reviewed","10 games reviewed","10 games reviewed","10 games reviewed"],"25 partidas revisadas":["25 games reviewed","25 partidas revisadas","25 partidas revisadas","25 parties analysées","25 games reviewed","25 games reviewed","25 games reviewed","25 games reviewed","25 games reviewed","25 games reviewed","25 games reviewed","25 games reviewed","25 games reviewed","25 games reviewed"],"ABERTURA":["OPENING","ABERTURA","APERTURA","OUVERTURE","OPENING","OPENING","OPENING","OPENING","OPENING","OPENING","OPENING","OPENING","OPENING","OPENING"],"BRANCAS":["WHITE","BRANCAS","BLANCAS","BLANCS","WHITE","WHITE","WHITE","WHITE","WHITE","WHITE","WHITE","WHITE","WHITE","WHITE"],"NEGRAS":["BLACK","NEGRAS","NEGRAS","NOIRS","BLACK","BLACK","BLACK","BLACK","BLACK","BLACK","BLACK","BLACK","BLACK","BLACK"],"Abertura não identificada":["Opening not identified","Abertura não identificada","Apertura sin identificar","Ouverture non identifiée","Opening not identified","Opening not identified","Opening not identified","Opening not identified","Opening not identified","Opening not identified","Opening not identified","Opening not identified","Opening not identified","Opening not identified"],"O PGN não informa o nome ou o código ECO, e a sequência ainda não corresponde a uma linha identificada no catálogo local.":["The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog.","O PGN não informa o nome ou o código ECO, e a sequência ainda não corresponde a uma linha identificada no catálogo local.","El PGN no indica el nombre ni el código ECO, y la secuencia no coincide con una apertura del catálogo local.","Le PGN ne fournit ni nom ni code ECO, et la suite ne correspond à aucune ouverture du catalogue local.","The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog.","The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog.","The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog.","The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog.","The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog.","The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog.","The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog.","The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog.","The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog.","The PGN provides no opening name or ECO code, and the move sequence does not match an opening in the local catalog."],"catálogo local":["local catalog","catálogo local","catálogo local","catalogue local","local catalog","local catalog","local catalog","local catalog","local catalog","local catalog","local catalog","local catalog","local catalog","local catalog"],"Aspecto":["Aspect","Aspecto","Aspecto","Aspect","Aspect","Aspect","Aspect","Aspect","Aspect","Aspect","Aspect","Aspect","Aspect","Aspect"],"Disputa pelo centro":["Fight for the center","Disputa pelo centro","Disputa por el centro","Lutte pour le centre","Fight for the center","Fight for the center","Fight for the center","Fight for the center","Fight for the center","Fight for the center","Fight for the center","Fight for the center","Fight for the center","Fight for the center"],"Captura e cálculo":["Capture and calculation","Captura e cálculo","Captura y cálculo","Prise et calcul","Capture and calculation","Capture and calculation","Capture and calculation","Capture and calculation","Capture and calculation","Capture and calculation","Capture and calculation","Capture and calculation","Capture and calculation","Capture and calculation"]});


partialKeys = Object.keys(MESSAGES).filter(key => key.length > 3 && key !== 'Melhor').sort((a, b) => b.length - a.length);

export function translationDiagnostics() {
  const incomplete = [];
  const blank = [];
  for (const [key, translations] of Object.entries(MESSAGES)) {
    if (!Array.isArray(translations) || translations.length !== CODES.length) {
      incomplete.push({ key, count: Array.isArray(translations) ? translations.length : 0 });
      continue;
    }
    translations.forEach((value, index) => {
      if (typeof value !== 'string' || !value.trim()) blank.push({ key, language: CODES[index] });
    });
  }
  return { languages: CODES.slice(), entries: Object.keys(MESSAGES).length, incomplete, blank };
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
