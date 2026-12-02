import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  languageOptions,
  translateForLanguage,
  translationDiagnostics,
} from '../dist/i18n.js';

const libraryCopy = [
  'Arquivo local',
  'Baixar backup completo',
  'Importar backup',
  'Explorador de aberturas',
  'A sincronização é opcional. Ela copia revisões, posições e progresso de treino para a nuvem. Guarde o código em segredo para abrir o seu arquivo em outro dispositivo. A nuvem mantém até 40 revisões por código; as demais continuam no arquivo local. Códigos inativos por 180 dias podem ser removidos quando o espaço global estiver cheio.',
  'Calculando evolução a partir das revisões salvas…',
  'As estatísticas usam somente partidas revisadas e salvas neste navegador. Jogadores são agrupados pelo nome do cabeçalho PGN, que não é uma identidade verificada.',
  'Ainda não há partidas com análises compatíveis. Conclua e salve algumas revisões para começar o histórico.',
  'Amostra curta: são necessárias pelo menos 3 partidas e 30 decisões para destacar uma tendência.',
  'Estatísticas calculadas somente a partir dos PGNs salvos neste navegador. Não representam a popularidade nem os resultados da população geral de jogadores.',
  'Amostra pequena. Não tire conclusões sobre a qualidade da abertura.',
  'Continuações mais frequentes na coleção',
  'As revisões concluídas aparecem aqui automaticamente.',
  'Nenhuma abertura identificada ainda. Salve partidas com PGN para montar seu repertório estatístico.',
  'Sincronizando revisões…',
  'Este código ainda não tem um arquivo. Sincronize primeiro no dispositivo em que ele foi criado.',
  'Crie ou cole um código de sincronização válido.',
  'Abrir revisão salva',
  'Abrir partida',
];

test('every message has a non-empty translation for all 14 supported languages', () => {
  const diagnostics = translationDiagnostics();
  assert.equal(diagnostics.languages.length, 14);
  assert.equal(languageOptions().length, 14);
  assert.deepEqual(diagnostics.incomplete, []);
  assert.deepEqual(diagnostics.blank, []);
  assert.ok(diagnostics.entries >= 600);
});

test('Library helper copy is translated instead of leaking Portuguese or English', () => {
  const languages = languageOptions().map(language => language.code);
  for (const source of libraryCopy) {
    const english = translateForLanguage(source, 'en');
    const portuguese = translateForLanguage(source, 'pt-BR');
    assert.notEqual(english, source, `English translation missing: ${source}`);
    assert.equal(portuguese, source, `Portuguese source changed: ${source}`);
    for (const language of languages) {
      const translated = translateForLanguage(source, language);
      assert.ok(translated && translated.trim(), `Empty ${language} translation: ${source}`);
      if (language !== 'en' && language !== 'pt-BR') {
        assert.notEqual(translated, source, `Portuguese leaked into ${language}: ${source}`);
        assert.notEqual(translated, english, `English leaked into ${language}: ${source}`);
      }
    }
  }
});

test('newly completed UI entries no longer use the English-only fallback', () => {
  const languages = ['es', 'fr', 'de', 'it', 'nl', 'ru', 'zh-CN', 'ja', 'ko', 'tr', 'ar', 'hi'];
  const phrases = [
    'Sincronizar entre dispositivos',
    'Código de sincronização',
    'Ver dica',
    'Ocultar dica',
    'O Stockfish ainda não analisou esta posição. A tablebase é independente do motor.',
    'A posição não foi encontrada nas tablebases disponíveis.',
    'Melhores lances segundo Syzygy',
  ];
  for (const phrase of phrases) {
    const english = translateForLanguage(phrase, 'en');
    for (const language of languages) {
      assert.notEqual(translateForLanguage(phrase, language), english, `${language} fell back to English: ${phrase}`);
    }
  }
});
