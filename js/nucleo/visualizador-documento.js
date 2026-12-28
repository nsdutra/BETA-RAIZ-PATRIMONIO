// ============================================================================
// nucleo/visualizador-documento.js — Raiz Patrimônio · Núcleo de plataforma
//                                    ver o documento na tela (PDF e imagem)
// Versão: 1.1.0 · 28/12/2026
//
// v1.1.0 (28/12/2026, sessão 20261228-1915-links-curtos, demanda 66aff76c; pedido do Nicola 28/12 19:08: "Altere tb a geração de links de 10 anos para 15 dias")
// — o link dos documentos da área contratos-documentos vale 15 dias (era 10 anos) e quem abre gera um link novo na hora, pelo caminho
// do arquivo: linkDocumentoContrato e abrirDocumentoContrato. Link de fora (Drive) abre como está. Versão anterior: 1.0.0
//
// v1.0.0 (06/12/2026, sessão 20261206-1525-leitura-gerencial-ajustes, demanda 885410f9; pedido do Nicola 06/12 15:20 "ao clicar no
// anexo, eu queria que abrisse aquele padrão onde não precisasse baixar") — o visualizador que nasceu na Ficha do Documento do Cofre
// (cofre-documentos.js v2.40.0) sai para o núcleo, sem depender do estado do Cofre: quem chama passa como gerar o link e o que fazer
// no Baixar. Usado pelo Cofre e pelos anexos do contrato (contratos.js v1.87.0), que antes só tinham "Baixar".
// ============================================================================
export const VERSAO = '1.1.0'; // v-check: manter igual ao header

// Documentos de contrato e modelos de minuta guardam o link no cadastro. O link vence; o caminho do arquivo, não.
export const VALIDADE_LINK_DOCUMENTO_S = 15 * 24 * 60 * 60;
const AREA_CONTRATOS = 'contratos-documentos';

export function caminhoDocumentoContrato(url) {
    const m = String(url || '').match(/\/object\/(?:sign|authenticated|public)\/contratos-documentos\/([^?#]+)/);
    if (!m) return null;
    try { return decodeURIComponent(m[1]); } catch (_e) { return m[1]; }
}

export async function linkDocumentoContrato(url, segundos = 600) {
    const caminho = caminhoDocumentoContrato(url);
    if (!caminho) return url;
    const { data, error } = await dbAuth.storage.from(AREA_CONTRATOS).createSignedUrl(caminho, segundos);
    if (error) throw error;
    return data.signedUrl;
}

// A aba abre antes do pedido: aberta depois, o celular bloqueia.
export async function abrirDocumentoContrato(url) {
    const aba = window.open('', '_blank');
    try {
        const link = await linkDocumentoContrato(url);
        if (aba) { aba.opener = null; aba.location.href = link; } else window.location.href = link;
    } catch (e) {
        aba?.close();
        console.warn('[abrirDocumentoContrato]', e?.message || e);
        if (typeof mostrarToast === 'function') mostrarToast('Não consegui abrir o documento.', 'danger');
    }
}

// 'imagem' | 'pdf' | null (o resto não abre na tela)
export function tipoVisualizavel(d) {
    const m = String(d?.mime_type || '').toLowerCase(), e = String(d?.extensao || '').toLowerCase();
    if (m.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(e)) return 'imagem';
    if (m === 'application/pdf' || e === 'pdf' || /\.pdf$/i.test(String(d?.storage_path || ''))) return 'pdf';
    return null;
}

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

// d: { nome_exibicao, mime_type, extensao, storage_path }
// op: { gerarUrl: async () => url, aoBaixar: () => void, aoAbrir?: () => void }
export async function abrirVisualizador(d, op) {
    const tipo = tipoVisualizavel(d);
    if (!tipo) { op?.aoBaixar?.(); return; }
    document.getElementById('rz-visualizador')?.remove();
    const ov = document.createElement('div');
    ov.id = 'rz-visualizador';
    ov.setAttribute('role', 'dialog');
    ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(14,20,17,.96);display:flex;flex-direction:column';
    const bt = 'background:rgba(255,255,255,.14);color:white;border:0;border-radius:10px;height:38px;font:inherit;cursor:pointer';
    ov.innerHTML = `<div style="display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;color:white">
            <b style="flex:1;min-width:0;font-size:var(--fs-titulo);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(d.nome_exibicao || 'Documento')}</b>
            <button type="button" data-vz-baixar style="${bt};padding:0 14px">Baixar</button>
            <button type="button" data-vz-fechar aria-label="Fechar" style="${bt};width:38px;font-size:var(--fs-heroi)">✕</button></div>
        <div data-vz-corpo style="flex:1;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0 8px 24px;color:white"><p style="margin-top:48px">Abrindo…</p></div>`;
    document.body.appendChild(ov);
    const tecla = (e) => { if (e.key === 'Escape') fechar(); };
    const fechar = () => { ov.remove(); document.removeEventListener('keydown', tecla); };
    document.addEventListener('keydown', tecla);
    ov.querySelector('[data-vz-fechar]').addEventListener('click', fechar);
    ov.querySelector('[data-vz-baixar]').addEventListener('click', () => op?.aoBaixar?.());
    const corpo = ov.querySelector('[data-vz-corpo]');
    try {
        const url = await op.gerarUrl();
        try { op?.aoAbrir?.(); } catch (_e) { /* registro de acesso não bloqueia a visão */ }
        if (tipo === 'imagem') {
            corpo.innerHTML = `<img src="${url}" alt="" style="max-width:100%;height:auto;margin:auto 0;touch-action:pinch-zoom">`;
            return;
        }
        const { carregarBiblioteca } = await import('./bibliotecas.js');
        const pdfjsLib = await carregarBiblioteca('pdfjs');
        const pdf = await pdfjsLib.getDocument(url).promise;
        corpo.innerHTML = '';
        const largura = Math.min(window.innerWidth - 16, 900);
        const limite = Math.min(pdf.numPages, 30);
        for (let n = 1; n <= limite; n++) {
            if (!ov.isConnected) return;
            const pg = await pdf.getPage(n);
            const base = pg.getViewport({ scale: 1 });
            const vp = pg.getViewport({ scale: (largura / base.width) * Math.min(window.devicePixelRatio || 1, 2) });
            const cv = document.createElement('canvas');
            cv.width = vp.width; cv.height = vp.height;
            cv.style.cssText = `width:${largura}px;height:auto;background:white;border-radius:4px`;
            corpo.appendChild(cv);
            await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
        }
        if (pdf.numPages > limite) corpo.insertAdjacentHTML('beforeend', `<p>Mostrando ${limite} de ${pdf.numPages} páginas. Baixe para ver tudo.</p>`);
    } catch (e) {
        console.warn('[visualizador-documento]', e?.message || e);
        corpo.innerHTML = '<p style="margin-top:48px;text-align:center">Não consegui abrir aqui.<br>Toque em Baixar.</p>';
    }
}
