import type { AppSettings } from '../../domain/types';
import { icon } from '../components/icons';

export function renderSettings(storageMode: string, settings: AppSettings): string {
  const scale = String(settings.fontScale || 1);
  const option = (value: string, label: string) => '<option value="' + value + '"' + (scale === value ? ' selected' : '') + '>' + label + '</option>';
  const storageName = storageMode === 'indexeddb' ? 'IndexedDB disponível'
    : storageMode === 'localstorage' ? 'Armazenamento alternativo'
    : 'Modo temporário';
  const storageDescription = storageMode === 'indexeddb' ? 'Base de dados local persistente do navegador'
    : storageMode === 'localstorage' ? 'Os dados são guardados no armazenamento local alternativo'
    : 'Os dados existem apenas enquanto esta sessão estiver aberta';
  const storageWarning = storageMode === 'memory'
    ? '<p class="storage-warning">O navegador não permitiu armazenamento persistente. Exporta uma cópia JSON antes de fechar ou actualizar esta sessão.</p>'
    : '';
  return '<section class="page-view settings-view">' +
    '<div class="page-intro"><div><span class="eyebrow">PREFERÊNCIAS & SEGURANÇA</span><h1>Settings<span class="accent-dot">.</span></h1><p>Os teus dicionários permanecem neste dispositivo, sob o teu controlo.</p></div></div>' +
    '<div class="settings-layout">' +
      '<section class="settings-panel"><span class="eyebrow">ARMAZENAMENTO</span><h2>Os teus dados, sob o teu controlo.</h2><p>A Lexora não exige conta, não apresenta publicidade e não envia o teu vocabulário para serviços externos.</p><div class="storage-status"><span class="status-dot"></span><div><strong>' + storageName + '</strong><small>' + storageDescription + '</small></div></div>' + storageWarning + '<div class="settings-actions"><button class="button button--accent" data-action="export-backup">' + icon('download', 17) + ' Exportar cópia JSON</button><button class="button button--quiet" data-action="import-trigger">' + icon('upload', 17) + ' Importar cópia</button><input id="backup-file" type="file" accept=".json,application/json" hidden></div></section>' +
      '<section class="settings-panel settings-panel--secondary"><span class="eyebrow">LEITURA</span><h2>Conforto tipográfico</h2><p>O tamanho da leitura pode ser ajustado sem alterar os dados guardados.</p><label class="settings-select"><span>ESCALA DO TEXTO</span><select data-setting-font>' + option('0.92','Compacta') + option('1','Padrão') + option('1.12','Ampliada') + option('1.24','Muito ampliada') + '</select></label><div class="type-preview">A precise word can change an entire sentence.</div></section>' +
      '<section class="settings-panel settings-panel--wide"><span class="eyebrow">INTEGRIDADE</span><h2>Uma cópia de segurança é parte do sistema.</h2><p>Exporta regularmente um ficheiro JSON e guarda-o num local seguro. A importação valida a versão, os identificadores e a estrutura das entradas antes de substituir os dados existentes.</p><ul class="integrity-list"><li><span>01</span> Validação estrutural antes da importação</li><li><span>02</span> Limite de 10 MB por cópia de segurança</li><li><span>03</span> Sem envio do conteúdo lexical para terceiros</li></ul></section>' +
    '</div>' +
  '</section>';
}
