import type { AppSettings } from '../../domain/types';
import type { SettingsSection } from '../core/app-state';
import { icon } from '../components/icons';

function sectionButton(id: Exclude<SettingsSection, 'home'>, glyph: string, title: string, description: string): string {
  return '<button class="settings-category" data-action="settings-section" data-section="' + id + '">' +
    '<span class="settings-category__icon">' + icon(glyph, 23) + '</span>' +
    '<span class="settings-category__copy"><strong>' + title + '</strong><small>' + description + '</small></span>' +
    icon('chevron-right', 18) + '</button>';
}

function backButton(): string {
  return '<button class="settings-back" data-action="settings-home">' + icon('arrow-left', 18) + '<span>Todos os ajustes</span></button>';
}

export function renderSettings(storageMode: string, settings: AppSettings, section: SettingsSection = 'home'): string {
  const scale = String(settings.fontScale || 1);
  const option = (value: string, label: string) => '<option value="' + value + '"' + (scale === value ? ' selected' : '') + '>' + label + '</option>';
  const storageName = storageMode === 'localstorage' ? 'Armazenamento local activo' : 'Armazenamento indisponível';
  const storageDescription = storageMode === 'localstorage'
    ? 'Uma estrutura JSON versionada, guardada neste navegador'
    : 'O navegador não confirmou uma área de armazenamento utilizável';
  const storageWarning = storageMode !== 'localstorage'
    ? '<p class="storage-warning">O navegador não permitiu aceder ao armazenamento local. A biblioteca não será apresentada como persistida.</p>'
    : '';

  let content = '';
  if (section === 'home') {
    content = '<div class="settings-category-list">' +
      sectionButton('storage', 'database', 'Armazenamento', 'Estado dos dados e gestão das cópias locais') +
      sectionButton('reading', 'type', 'Leitura', 'Tamanho e conforto tipográfico') +
      sectionButton('integrity', 'shield-check', 'Integridade e segurança', 'Validação, privacidade e protecção dos dados') +
      '</div>';
  } else if (section === 'storage') {
    content = backButton() + '<section class="settings-panel settings-panel--detail"><span class="eyebrow">DADOS LOCAIS</span><h2>Os teus dados, sob o teu controlo.</h2><p>A Lexora não exige conta, não apresenta publicidade e não envia o teu vocabulário para serviços externos.</p><div class="storage-status"><span class="status-dot"></span><div><strong>' + storageName + '</strong><small>' + storageDescription + '</small></div></div>' + storageWarning + '<div class="settings-actions"><button class="button button--accent" data-action="export-backup">' + icon('download', 17) + ' Exportar cópia JSON</button><button class="button button--quiet" data-action="import-trigger">' + icon('upload', 17) + ' Importar cópia</button><input id="backup-file" type="file" accept=".json,application/json" hidden></div></section>';
  } else if (section === 'reading') {
    content = backButton() + '<section class="settings-panel settings-panel--detail"><span class="eyebrow">CONFORTO TIPOGRÁFICO</span><h2>Uma leitura confortável.</h2><p>Ajusta a escala do texto sem alterar as palavras ou os dados guardados.</p><label class="settings-select"><span>ESCALA DO TEXTO</span><select data-setting-font>' + option('0.92','Compacta') + option('1','Padrão') + option('1.12','Ampliada') + option('1.24','Muito ampliada') + '</select></label><div class="type-preview">A precise word can change an entire sentence.</div></section>';
  } else {
    content = backButton() + '<section class="settings-panel settings-panel--detail"><span class="eyebrow">INTEGRIDADE</span><h2>Protecção sem complicações.</h2><p>A importação valida a versão, os identificadores e a estrutura das entradas antes de substituir os dados existentes.</p><ul class="integrity-list"><li><span>01</span> Validação estrutural antes da importação</li><li><span>02</span> Limite de 10 MB por cópia de segurança</li><li><span>03</span> Sem envio do conteúdo lexical para terceiros</li><li><span>04</span> Os dados permanecem no dispositivo</li></ul></section>';
  }

  const title = section === 'home' ? 'Ajustes' : section === 'storage' ? 'Armazenamento' : section === 'reading' ? 'Leitura' : 'Integridade';
  return '<section class="page-view settings-view settings-view--' + section + '">' +
    '<div class="page-intro settings-intro"><div><span class="eyebrow">PREFERÊNCIAS & CONTROLO</span><h1>' + title + '<span class="accent-dot">.</span></h1>' +
    (section === 'home' ? '<p>Configura a tua biblioteca, sem sair desta área.</p>' : '<p>Controlos independentes para a tua biblioteca lexical.</p>') +
    '</div></div>' + content + '</section>';
}
