import type { AppSettings } from '../../domain/types';
import { icon } from '../components/icons';

export function renderSettings(storageMode: string, settings: AppSettings): string {
  const scale = String(settings.fontScale || 1);
  const option = (value: string, label: string) => '<option value="' + value + '"' + (scale === value ? ' selected' : '') + '>' + label + '</option>';
  return '<section class="page-view settings-view">' +
    '<div class="page-intro"><div><span class="eyebrow">PREFERÊNCIAS & SEGURANÇA</span><h1>Settings<span class="accent-dot">.</span></h1><p>O teu conteúdo permanece no dispositivo. A exportação é o teu mecanismo de recuperação.</p></div></div>' +
    '<div class="settings-layout">' +
      '<section class="settings-panel"><span class="eyebrow">ARMAZENAMENTO</span><h2>Os teus dados, sob o teu controlo.</h2><p>O KNOWLEDGE guarda entradas e colecções localmente. Não existe conta, publicidade ou sincronização automática nesta versão.</p><div class="storage-status"><span class="status-dot"></span><div><strong>' + (storageMode === 'indexeddb' ? 'IndexedDB disponível' : 'Modo de compatibilidade') + '</strong><small>' + (storageMode === 'indexeddb' ? 'Base de dados local do navegador' : 'Armazenamento local alternativo') + '</small></div></div><div class="settings-actions"><button class="button button--accent" data-action="export-backup">' + icon('download', 17) + ' Exportar cópia JSON</button><button class="button button--quiet" data-action="import-trigger">' + icon('upload', 17) + ' Importar cópia</button><input id="backup-file" type="file" accept=".json,application/json" hidden></div></section>' +
      '<section class="settings-panel settings-panel--secondary"><span class="eyebrow">LEITURA</span><h2>Conforto tipográfico</h2><p>O tamanho da leitura pode ser ajustado sem alterar os dados guardados.</p><label class="settings-select"><span>ESCALA DO TEXTO</span><select data-setting-font>' + option('0.92','Compacta') + option('1','Padrão') + option('1.12','Ampliada') + option('1.24','Muito ampliada') + '</select></label><div class="type-preview">A precise word can change an entire sentence.</div></section>' +
      '<section class="settings-panel settings-panel--wide"><span class="eyebrow">INTEGRIDADE</span><h2>Uma cópia de segurança é parte do sistema.</h2><p>Exporta regularmente um ficheiro JSON e guarda-o num local seguro. A importação valida a versão, os identificadores e a estrutura das entradas antes de substituir os dados existentes.</p><ul class="integrity-list"><li><span>01</span> Validação estrutural antes da importação</li><li><span>02</span> Limite de 10 MB por cópia de segurança</li><li><span>03</span> Sem envio de palavras para serviços externos</li></ul></section>' +
    '</div>' +
  '</section>';
}
