import type { AppSettings } from '../../domain/types';
import type { LibraryIntegrityReport } from '../../domain/library-integrity';
import type { SettingsSection } from '../core/app-state';
import { escapeHtml } from '../../domain/format';
import { icon } from '../components/icons';

type CategoryColour = 'blue' | 'green' | 'amber' | 'purple';

function sectionButton(id: Exclude<SettingsSection, 'home'>, glyph: string, title: string, description: string, colour: CategoryColour): string {
  return '<button class="settings-category" data-action="settings-section" data-section="' + id + '">' +
    '<span class="settings-category__icon settings-category__icon--' + colour + '">' + icon(glyph, 23) + '</span>' +
    '<span class="settings-category__copy"><strong>' + title + '</strong><small>' + description + '</small></span>' +
    '<span class="settings-category__chevron">' + icon('chevron-right', 18) + '</span></button>';
}

function backButton(): string {
  return '<button class="settings-back" data-action="settings-home">' + icon('arrow-left', 18) + '<span>Todos os ajustes</span></button>';
}

function detailHeading(glyph: string, colour: CategoryColour, eyebrow: string, title: string, description: string): string {
  return '<header class="settings-detail-heading">' +
    '<span class="settings-detail-heading__icon settings-detail-heading__icon--' + colour + '">' + icon(glyph, 25) + '</span>' +
    '<div><span class="eyebrow">' + eyebrow + '</span><h2>' + title + '</h2><p>' + description + '</p></div></header>';
}

function formatDate(value?: string): string {
  if (!value) return 'Nenhuma cópia exportada neste dispositivo.';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Data da última cópia indisponível.' : 'Última cópia: ' + date.toLocaleString('pt-BR', { dateStyle: 'medium', timeStyle: 'short' });
}

function renderIntegrityReport(report?: LibraryIntegrityReport): string {
  if (!report) {
    return '<div class="integrity-empty"><span class="integrity-empty__icon">' + icon('scan-search', 26) + '</span>' +
      '<strong>A biblioteca ainda não foi verificada.</strong><p>Executa uma análise de consistência para procurar referências quebradas, identificadores repetidos e entradas incompletas. A análise não altera nem elimina os teus dados.</p></div>';
  }

  const errors = report.issues.filter((issue) => issue.severity === 'error').length;
  const warnings = report.issues.filter((issue) => issue.severity === 'warning').length;
  const clean = errors === 0 && warnings === 0;
  const statusClass = errors ? 'error' : warnings ? 'warning' : 'success';
  const statusTitle = errors ? 'Foram encontradas inconsistências' : warnings ? 'Há pontos que merecem revisão' : 'A biblioteca está consistente';
  const examples = report.issues.slice(0, 3).map((issue) =>
    '<li class="integrity-issue integrity-issue--' + issue.severity + '"><span>' + icon(issue.severity === 'error' ? 'alert-circle' : 'info', 17) + '</span><div><strong>' + escapeHtml(issue.title) + '</strong><small>' + escapeHtml(issue.detail) + '</small></div></li>',
  ).join('');
  const checked = new Date(report.checkedAt).toLocaleString('pt-BR', { dateStyle: 'medium', timeStyle: 'short' });

  return '<div class="integrity-report integrity-report--' + statusClass + '">' +
    '<div class="integrity-report__status"><span class="integrity-report__symbol">' + icon(clean ? 'check-circle' : errors ? 'alert-circle' : 'info', 22) + '</span>' +
    '<div><strong>' + statusTitle + '</strong><small>Verificação concluída em ' + checked + '</small></div></div>' +
    '<div class="integrity-metrics"><div><strong>' + report.entriesChecked + '</strong><small>Entradas analisadas</small></div><div><strong>' + report.collectionsChecked + '</strong><small>Dicionários</small></div><div><strong>' + errors + '</strong><small>Erros</small></div><div><strong>' + warnings + '</strong><small>Avisos</small></div></div>' +
    (examples ? '<ul class="integrity-issues">' + examples + '</ul>' : '<p class="integrity-clean-note">Nenhuma referência quebrada, duplicação ou entrada incompleta foi detectada.</p>') +
    (report.issues.length > 3 ? '<p class="integrity-more">E mais ' + (report.issues.length - 3) + ' ocorrência(s). Executa a análise novamente depois de corrigir os itens apresentados.</p>' : '') +
    '</div>';
}

export function renderSettings(
  storageMode: string,
  settings: AppSettings,
  section: SettingsSection = 'home',
  integrityReport?: LibraryIntegrityReport,
): string {
  const scale = String(settings.fontScale || 1);
  const option = (value: string, label: string, selected: string) =>
    '<option value="' + value + '"' + (selected === value ? ' selected' : '') + '>' + label + '</option>';
  const storageReady = storageMode === 'localstorage';
  const storageName = storageReady ? 'Armazenamento disponível' : 'Armazenamento indisponível';
  const storageDescription = storageReady ? 'O navegador confirmou o acesso à área local da Lexora.' : 'O navegador não confirmou uma área de armazenamento utilizável.';
  const storageWarning = !storageReady
    ? '<p class="storage-warning">Não foi possível confirmar o armazenamento local. Evita fechar esta página antes de exportar uma cópia dos teus dados.</p>'
    : '';

  let content = '';
  if (section === 'home') {
    content = '<div class="settings-category-groups">' +
      '<section class="settings-group"><h2 class="settings-group__heading">Biblioteca</h2><div class="settings-category-list">' +
      sectionButton('storage', 'database', 'Armazenamento e cópias', 'Consultar estado, exportar ou restaurar dados', 'blue') +
      sectionButton('integrity', 'scan-search', 'Diagnóstico da biblioteca', 'Verificar entradas e ligações entre dicionários', 'green') +
      '</div></section>' +
      '<section class="settings-group"><h2 class="settings-group__heading">Experiência</h2><div class="settings-category-list">' +
      sectionButton('reading', 'type', 'Leitura e acessibilidade', 'Fonte, tamanho e espaçamento', 'amber') +
      sectionButton('writing', 'languages', 'Escrita e idiomas', 'Direcção do texto e códigos de idioma', 'purple') +
      '</div></section></div>';
  } else if (section === 'storage') {
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('database', 'blue', 'DADOS LOCAIS', 'Armazenamento e cópias', 'Os dicionários ficam guardados neste navegador. Exporta uma cópia para poderes transferir ou recuperar a biblioteca.') +
      '<div class="storage-status storage-status--' + (storageReady ? 'ready' : 'unavailable') + '"><span class="storage-status__icon">' + icon(storageReady ? 'check-circle' : 'alert-circle', 20) + '</span><span class="storage-status__copy"><strong>' + storageName + '</strong><small>' + storageDescription + '</small></span></div>' +
      '<div class="backup-last">' + icon('history', 17) + '<span>' + escapeHtml(formatDate(settings.lastBackupAt)) + '</span></div>' +
      storageWarning +
      '<div class="settings-actions"><button class="button button--accent" data-action="export-backup">' + icon('download', 17) + ' Exportar cópia</button><button class="button button--quiet" data-action="import-trigger">' + icon('upload', 17) + ' Restaurar cópia</button><input id="backup-file" type="file" accept=".json,application/json" hidden></div>' +
      '<p class="settings-footnote">A restauração substitui os dados actuais depois da validação e da tua confirmação.</p></section>';
  } else if (section === 'reading') {
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('type', 'amber', 'LEITURA E ACESSIBILIDADE', 'Adapta a leitura', 'Escolhe uma apresentação confortável. As alterações não modificam o conteúdo guardado.') +
      '<label class="settings-field"><span>TAMANHO DO TEXTO</span><select data-setting-font>' +
      option('0.92', 'Compacto', scale) + option('1', 'Padrão', scale) + option('1.12', 'Ampliado', scale) + option('1.24', 'Muito ampliado', scale) +
      '</select><small>Aplica-se aos termos, definições, exemplos e relações.</small></label>' +
      '<label class="settings-field"><span>FAMÍLIA TIPOGRÁFICA DO CONTEÚDO</span><select data-setting-content-font>' +
      option('system', 'Sistema do dispositivo (recomendado)', settings.contentFont ?? 'system') +
      option('serif', 'Serifada', settings.contentFont ?? 'system') +
      option('mono', 'Monoespaçada', settings.contentFont ?? 'system') +
      '</select><small>As fontes disponíveis dependem do dispositivo. A opção de sistema usa alternativas para vários sistemas de escrita.</small></label>' +
      '<label class="settings-field"><span>ESPAÇAMENTO ENTRE LINHAS</span><select data-setting-line-spacing>' +
      option('compact', 'Compacto', settings.lineSpacing ?? 'normal') +
      option('normal', 'Confortável', settings.lineSpacing ?? 'normal') +
      option('relaxed', 'Amplo', settings.lineSpacing ?? 'normal') +
      '</select></label>' +
      '<div class="type-preview"><span class="eyebrow">PRÉ-VISUALIZAÇÃO MULTIESCRITA</span><p lang="en">Words are the building blocks of thought.</p><p lang="ru" dir="auto">Пример текста</p><p lang="ar" dir="auto">مثال على النص</p><p lang="hi" dir="auto">पाठ का उदाहरण</p><p lang="ja" dir="auto">テキストの例</p><p lang="zh-Hans" dir="auto">中文示例</p><p lang="he" dir="auto">דוגמת טקסט</p></div></section>';
  } else if (section === 'writing') {
    const language = escapeHtml(settings.defaultLanguage || 'en-CA');
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('languages', 'purple', 'ESCRITA MULTILÍNGUE', 'Escreve em qualquer alfabeto', 'A interface continua em português. Esta preferência define o idioma padrão das novas entradas e não limita os caracteres que podes escrever.') +
      '<label class="settings-field"><span>IDIOMA PADRÃO PARA NOVAS ENTRADAS · CÓDIGO BCP 47</span><input data-setting-language type="text" inputmode="text" maxlength="35" dir="ltr" list="lexora-languages" value="' + language + '" placeholder="Ex.: ru, ar, hi, zh-Hans"><datalist id="lexora-languages"><option value="en-CA">English · Canada</option><option value="pt-BR">Português · Brasil</option><option value="es-MX">Español · México</option><option value="ru">Русский</option><option value="ar">العربية</option><option value="he">עברית</option><option value="hi">हिन्दी</option><option value="zh-Hans">中文 · 简体</option><option value="zh-Hant">中文 · 繁體</option><option value="ja">日本語</option><option value="ko">한국어</option><option value="el">Ελληνικά</option><option value="uk">Українська</option><option value="bn">বাংলা</option><option value="th">ไทย</option></datalist><small>Podes escrever qualquer código de idioma BCP 47 válido. Exemplos: ru, ar-EG, zh-Hans, sr-Latn ou pa-Arab.</small></label>' +
      '<label class="settings-field"><span>DIRECÇÃO PADRÃO DA ESCRITA</span><select data-setting-direction>' +
      option('auto', 'Automática (recomendada)', settings.writingDirection ?? 'auto') +
      option('ltr', 'Esquerda para direita', settings.writingDirection ?? 'auto') +
      option('rtl', 'Direita para esquerda', settings.writingDirection ?? 'auto') +
      '</select><small>Automática detecta a direcção de cada termo e campo de texto individualmente.</small></label>' +
      '<div class="script-support"><div><strong>Alfabetos e sistemas de escrita</strong><small>Latino · Cirílico · Árabe · Hebraico · Grego · Devanágari · CJK · e outros suportados pelo dispositivo.</small></div><span>' + icon('check-circle', 20) + '</span></div>' +
      '<p class="settings-footnote">A escrita é guardada em Unicode. A aparência exacta das letras depende das fontes instaladas no sistema operativo ou navegador.</p></section>';
  } else {
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('scan-search', 'green', 'ANÁLISE LOCAL', 'Diagnóstico da biblioteca', 'Verifica a consistência dos teus dados sem os modificar. A análise é executada neste dispositivo.') +
      renderIntegrityReport(integrityReport) +
      '<div class="settings-actions"><button class="button button--accent" data-action="run-library-check">' + icon('scan-search', 17) + ' ' + (integrityReport ? 'Verificar novamente' : 'Executar verificação') + '</button></div>' +
      '<p class="settings-footnote">A verificação procura identificadores repetidos, referências inexistentes e entradas sem definição. Termos repetidos são tratados como avisos, pois podem ser homónimos legítimos.</p></section>';
  }

  const titles: Record<SettingsSection, string> = {
    home: 'Ajustes', storage: 'Armazenamento', reading: 'Leitura e acessibilidade',
    writing: 'Escrita e idiomas', integrity: 'Diagnóstico',
  };
  return '<section class="page-view settings-view settings-view--' + section + '">' +
    '<div class="page-intro settings-intro"><div><span class="eyebrow">PREFERÊNCIAS</span><h1>' + titles[section] + '<span class="accent-dot">.</span></h1>' +
    (section === 'home' ? '<p>Controlos da tua biblioteca, leitura e escrita.</p>' : '<p>Configurações aplicadas à tua biblioteca.</p>') +
    '</div></div>' + content + '</section>';
}
