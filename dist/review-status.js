const labels = {
  en: ['Evaluating positions', 'Deepening critical positions', 'Depth'],
  'pt-BR': ['Avaliando posições', 'Aprofundando posições críticas', 'Profundidade'],
  es: ['Evaluando posiciones', 'Profundizando posiciones críticas', 'Profundidad'],
  fr: ['Analyse des positions', 'Analyse approfondie des positions critiques', 'Profondeur'],
  de: ['Stellungen werden bewertet', 'Kritische Stellungen werden vertieft', 'Tiefe'],
  it: ['Valutazione delle posizioni', 'Approfondimento delle posizioni critiche', 'Profondità'],
  nl: ['Stellingen beoordelen', 'Kritieke stellingen verder analyseren', 'Diepte'],
  ru: ['Оценка позиций', 'Углублённый анализ критических позиций', 'Глубина'],
  'zh-CN': ['正在评估局面', '正在深入分析关键局面', '深度'],
  ja: ['局面を評価中', '重要な局面を詳細解析中', '深さ'],
  ko: ['포지션 평가 중', '중요 포지션 심층 분석 중', '깊이'],
  tr: ['Konumlar değerlendiriliyor', 'Kritik konumlar derinlemesine inceleniyor', 'Derinlik'],
  ar: ['تقييم الوضعيات', 'تحليل أعمق للوضعيات الحرجة', 'العمق'],
  hi: ['स्थितियों का मूल्यांकन', 'महत्वपूर्ण स्थितियों का गहन विश्लेषण', 'गहराई'],
};

export function reviewStatus(locale, pass, completed, total, depth) {
  const [base, deep, depthLabel] = labels[locale] ?? labels.en;
  const progress = (pass === 'deep' ? deep : base) + ' · ' + completed + '/' + total;
  return pass === 'deep' ? progress + ' · ' + depthLabel + ' ' + depth : progress;
}
