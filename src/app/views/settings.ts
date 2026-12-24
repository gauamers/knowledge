import type { AppSettings } from '../../domain/types';
import type { SettingsSection } from '../core/app-state';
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

export function renderSettings(storageMode: string, settings: AppSettings, section: SettingsSection = 'home'): string {
  const scale = String(settings.fontScale || 1);
  const option = (value: string, label: string) => '<option value="' + value + '"' + (scale === value ? ' selected' : '') + '>' + label + '</option>';
  const storageReady = storageMode === 'localstorage';
  const storageName = storageReady ? 'Armazenamento disponível' : 'Armazenamento indisponível';
  const storageDescription = storageReady ? 'Os teus dados estão guardados neste dispositivo.' : 'O navegador não confirmou uma área de armazenamento utilizável.';
  const storageWarning = !storageReady ? '<p class="storage-warning">O navegador não permitiu aceder ao armazenamento local. A biblioteca não será apresentada como persistida.</p>' : '';

  let content = '';
  if (section === 'home') {
    content = '<div class="settings-category-groups">' +
      '<section class="settings-group"><h2 class="settings-group__heading">Biblioteca e dados</h2><div class="settings-category-list">' +
      sectionButton('storage', 'database', 'Armazenamento', 'Dados locais e cópias de segurança', 'blue') +
      sectionButton('integrity', 'shield-check', 'Integridade e segurança', 'Privacidade e protecção da biblioteca', 'green') +
      '</div></section>' +
      '<section class="settings-group"><h2 class="settings-group__heading">Experiência de leitura</h2><div class="settings-category-list">' +
      sectionButton('reading', 'type', 'Leitura', 'Tamanho e conforto tipográfico', 'amber') +
      '</div></section></div>';
  } else if (section === 'storage') {
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('database', 'blue', 'BIBLIOTECA LOCAL', 'Os teus dados, sob o teu controlo.', 'A Lexora guarda o conteúdo no navegador deste dispositivo e não envia o teu vocabulário para serviços externos.') +
      '<div class="storage-status"><span class="storage-status__icon">' + icon(storageReady ? 'check' : 'alert-circle', 20) + '</span><span class="storage-status__copy"><strong>' + storageName + '</strong><small>' + storageDescription + '</small></span></div>' +
      storageWarning +
      '<div class="settings-actions"><button class="button button--accent" data-action="export-backup">' + icon('download', 17) + ' Exportar cópia JSON</button><button class="button button--quiet" data-action="import-trigger">' + icon('upload', 17) + ' Importar cópia</button><input id="backup-file" type="file" accept=".json,application/json" hidden></div>' +
      '</section>';
  } else if (section === 'reading') {
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('type', 'amber', 'CONFORTO TIPOGRÁFICO', 'Uma leitura mais confortável.', 'Ajusta o tamanho do texto sem alterar as palavras ou os dados guardados.') +
      '<label class="settings-select"><span>ESCALA DO TEXTO</span><select data-setting-font>' +
      option('0.92','Compacta') + option('1','Padrão') + option('1.12','Ampliada') + option('1.24','Muito ampliada') +
      '</select></label><div class="type-preview">A precise word can change an entire sentence.</div></section>';
  } else {
    content = backButton() + '<section class="settings-panel settings-panel--detail">' +
      detailHeading('shield-check', 'green', 'PRIVACIDADE E PROTECÇÃO', 'Protecção sem complicações.', 'A biblioteca permanece local e as cópias são verificadas antes de qualquer importação.') +
      '<ul class="integrity-list"><li><span>✓</span> Validação estrutural antes da importação</li><li><span>✓</span> Limite de 10 MB por cópia de segurança</li><li><span>✓</span> Sem envio do conteúdo lexical para terceiros</li><li><span>✓</span> Os dados permanecem neste dispositivo</li></ul></section>';
  }

  const title = section === 'home' ? 'Ajustes' : section === 'storage' ? 'Armazenamento' : section === 'reading' ? 'Leitura' : 'Integridade e segurança';
  return '<section class="page-view settings-view settings-view--' + section + '">' +
    '<div class="page-intro settings-intro"><div><span class="eyebrow">PERSONALIZAÇÃO</span><h1>' + title + '<span class="accent-dot">.</span></h1>' +
    (section === 'home' ? '<p>Organiza a experiência da tua biblioteca.</p>' : '<p>Controlos simples, claros e independentes.</p>') +
    '</div></div>' + content + '</section>';
}
