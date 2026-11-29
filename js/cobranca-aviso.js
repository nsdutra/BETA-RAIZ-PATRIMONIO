// ============================================================================
// cobranca-aviso.js — Raiz Patrimônio · Financeiro › detalhe do recebimento › bloco "Cobrança"
// Versão: 1.0.0 · 29/11/2026
//
// v1.0.0 (29/11/2026, sessão 20261129-1702-aviso-cobranca, demanda a32cff71; FICHA_AVISO_COBRANCA_PIX_RAIZ v1.1.0, de acordo do Nicola
// 29/11 15:37 e 17:02) — criação. No detalhe do recebimento (financeiro.js), o bloco mostra:
//   · cada Aviso de cobrança enviado (quando, a quem, se foi entregue e lido — fn_cobranca_historico, que lê ia_eventos_log);
//   · o que a pessoa tocou no aviso (Já paguei · Enviar comprovante · Copiar Pix);
//   · o comprovante que chegou pelo robô, para ver e confirmar a baixa;
//   · "Mensagem de cobrança": o texto como chega e o Pix (diario-eventos, modo cobranca_previa), com copiar e "Pedir ao robô para
//     enviar" ao inquilino ou ao proprietário (modo cobranca_enviar, que confere o login e o perfil).
// ============================================================================
export const VERSAO = '1.0.0';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const quando = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' }) + ' ' +
        d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
};
const OPCAO = { ja_paguei: 'Já paguei', comprovante: 'Enviar comprovante', copiar_pix: 'Copiar Pix' };
const PIX = { cpf: 'CPF', cnpj: 'CNPJ', email: 'e-mail', telefone: 'telefone', aleatoria: 'chave aleatória' };

function seloEntrega(e) {
    if (e.resultado && e.resultado !== 'ok') return ['bad', 'Não enviada'];
    const en = e.entrega || {};
    if (en.falha_em) return ['bad', 'Falhou'];
    if (en.lido_em) return ['ok', 'Lida ' + quando(en.lido_em)];
    if (en.entregue_em) return ['ok', 'Entregue'];
    return ['neu', 'Enviada'];
}

async function copiar(texto, rzToast) {
    try { await navigator.clipboard.writeText(texto); rzToast?.('Copiado.', { tipo: 'success' }); }
    catch (_e) { rzToast?.('Não consegui copiar. Toque e segure o texto para copiar.', { tipo: 'danger' }); }
}

async function verDocumento(dbAuth, documentoId, rzToast) {
    const { data: doc } = await dbAuth.from('cofre_documentos').select('bucket, storage_path').eq('id', documentoId).maybeSingle();
    if (!doc?.storage_path) { rzToast?.('Arquivo não encontrado.', { tipo: 'danger' }); return; }
    const { data: s, error } = await dbAuth.storage.from(doc.bucket || 'cofre-documentos').createSignedUrl(doc.storage_path, 600);
    if (error || !s?.signedUrl) { rzToast?.('Não consegui abrir o arquivo.', { tipo: 'danger' }); return; }
    window.open(s.signedUrl, '_blank', 'noopener');
}

/** Abre a mensagem como chega, o Pix e o envio pelo robô. */
async function abrirMensagem({ dbAuth, mensalidadeId, rzToast, aoEnviar }) {
    if (typeof window.abrirSheetForm !== 'function') return;
    const { data: p, error } = await dbAuth.functions.invoke('diario-eventos', { body: { modo: 'cobranca_previa', mensalidade_id: mensalidadeId } });
    if (error || !p?.ok) { rzToast?.(p?.motivo || 'Não consegui montar a mensagem agora.', { tipo: 'danger' }); return; }
    const g = p.destinos?.gestor || {}; const i = p.destinos?.inquilino || {};
    const padrao = p.envio_contrato === 'robo' ? 'inquilino' : 'gestor';
    const opt = (v, rotulo, motivo) => `<option value="${v}" ${motivo ? 'disabled' : ''} ${v === padrao && !motivo ? 'selected' : ''}>${esc(rotulo)}${motivo ? ' — ' + esc(motivo) : ''}</option>`;
    const pix = p.pix;
    window.abrirSheetForm({
        titulo: 'Mensagem de cobrança', sub: 'Aviso de ' + (p.cabecalho || ''),
        rotuloSalvar: 'Pedir ao robô para enviar',
        corpo: `
            <div class="rz-f"><label>Como chega no WhatsApp</label>
                <div style="white-space:pre-wrap;font-size:13px;line-height:1.45;background:var(--surface-2, #f4f6f5);border-radius:10px;padding:10px">${esc(p.texto)}</div></div>
            ${pix ? `
            <div class="rz-f"><label>Pix (${esc(PIX[pix.tipo] || 'chave')} · ${esc(pix.favorecido)})</label>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                    <button type="button" class="rz-btn rz-btn-2 rz-sm" data-cob-copiar="chave">Copiar chave</button>
                    ${pix.brcode ? '<button type="button" class="rz-btn rz-btn-2 rz-sm" data-cob-copiar="brcode">Copiar Pix copia e cola</button>' : ''}
                </div></div>` : '<span class="rz-hint" style="display:block;margin-bottom:10px">Sem chave Pix: cadastre a chave na conta que recebe (Minha empresa › Contas).</span>'}
            <div class="rz-f"><label>Enviar para</label>
                <select id="cob-destino">${opt('inquilino', 'Inquilino (WhatsApp do contrato)', i.motivo)}${opt('gestor', 'Proprietário' + (g.nome ? ' (' + g.nome + ')' : ''), g.motivo)}</select>
                <span class="rz-hint">O inquilino recebe com os botões Já paguei, Enviar comprovante e Copiar Pix. O proprietário pode encaminhar ou tocar em Já paguei para dar a baixa.</span></div>`,
        aoSalvar: async (el) => {
            const destino = el.querySelector('#cob-destino')?.value;
            if (!destino) { rzToast?.('Escolha para quem enviar.', { tipo: 'danger' }); return false; }
            const { data: r, error: e } = await dbAuth.functions.invoke('diario-eventos', { body: { modo: 'cobranca_enviar', mensalidade_id: mensalidadeId, destino } });
            if (e || !r?.ok) { rzToast?.(r?.motivo || 'O envio não saiu.', { tipo: 'danger' }); return false; }
            rzToast?.(destino === 'inquilino' ? 'Cobrança enviada ao inquilino.' : `Cobrança enviada a ${r.destinatario || 'o proprietário'}.`, { tipo: 'success' });
            aoEnviar?.();
        },
    });
    document.querySelectorAll('[data-cob-copiar]').forEach(b => b.addEventListener('click', () =>
        copiar(b.dataset.cobCopiar === 'brcode' ? pix.brcode : pix.chave, rzToast)));
}

/** Desenha o bloco no elemento dado. `aoConfirmar` dá a baixa com o formulário do detalhe (recebimento em aberto). */
export async function cobrancaBlocoRender({ el, dbAuth, mensalidadeId, pago = false, rzToast, aoConfirmar }) {
    if (!el || !dbAuth || !mensalidadeId) return;
    el.innerHTML = '<div class="rz-card" style="padding:12px"><span class="rz-hint">Carregando a cobrança…</span></div>';
    const { data: h, error } = await dbAuth.rpc('fn_cobranca_historico', { p_mensalidade: mensalidadeId });
    if (error || !h?.ok) { el.innerHTML = ''; return; }
    const st = typeof window.renderStatus === 'function' ? window.renderStatus : (c, t) => `<span class="rz-st rz-${esc(c)}">${esc(t)}</span>`;
    const envios = (h.envios || []).map(e => {
        const [cls, txt] = seloEntrega(e);
        const aQuem = e.destino === 'inquilino' ? 'Inquilino' : ('Proprietário' + (e.pessoa ? ' · ' + e.pessoa.split(' ')[0] : ''));
        return `<div class="rz-row"><div class="rz-ic"><svg data-lucide="send"></svg></div>
            <div class="rz-tx"><b>${esc(aQuem)}${e.teste ? ' (teste)' : ''}</b><span>${esc(quando(e.em))}${e.pedido_por ? ' · pedido no app' : ''}</span></div>
            <div class="rz-rt">${st(cls, txt)}</div></div>`;
    }).join('');
    const respostas = (h.respostas || []).map(r => `<div class="rz-row"><div class="rz-ic"><svg data-lucide="message-circle"></svg></div>
            <div class="rz-tx"><b>${esc(OPCAO[r.opcao] || r.opcao)}</b><span>${esc(r.quem === 'inquilino' ? 'Inquilino' : 'Proprietário')} · ${esc(quando(r.em))}</span></div></div>`).join('');
    const comps = (h.comprovantes || []).map(c => `<div class="rz-row"><div class="rz-ic"><svg data-lucide="paperclip"></svg></div>
            <div class="rz-tx"><b>Comprovante recebido</b><span>${esc(quando(c.em))}${c.origem === 'bot_whatsapp' ? ' · pelo WhatsApp' : ''}</span></div>
            <div class="rz-rt" style="display:flex;gap:6px">
                <button type="button" class="rz-btn rz-btn-2 rz-sm" data-cob-ver="${esc(c.documento_id)}">Ver</button>
                ${pago ? st('ok', 'Baixado') : '<button type="button" class="rz-btn rz-btn-1 rz-sm" data-cob-confirmar="1">Confirmar baixa</button>'}
            </div></div>`).join('');
    const vazio = !envios && !respostas && !comps ? '<div class="rz-row"><div class="rz-tx"><span>Nenhuma cobrança enviada por WhatsApp.</span></div></div>' : '';
    el.innerHTML = `
        <p class="text-[11px] font-bold text-gray-500" style="margin:4px 2px 6px">COBRANÇA</p>
        <div class="rz-card rz-list">${comps}${respostas}${envios}${vazio}
            <div class="rz-row rz-link" role="button" tabindex="0" data-cob-msg="1">
                <div class="rz-ic"><svg data-lucide="message-square"></svg></div>
                <div class="rz-tx"><b>Mensagem de cobrança</b><span>Ver o texto e o Pix · pedir ao robô para enviar</span></div>
                <svg data-lucide="chevron-right" class="rz-chev"></svg></div>
        </div>`;
    el.querySelectorAll('[data-cob-ver]').forEach(b => b.addEventListener('click', () => verDocumento(dbAuth, b.dataset.cobVer, rzToast)));
    el.querySelectorAll('[data-cob-confirmar]').forEach(b => b.addEventListener('click', () => aoConfirmar?.()));
    el.querySelector('[data-cob-msg]')?.addEventListener('click', () => abrirMensagem({ dbAuth, mensalidadeId, rzToast,
        aoEnviar: () => cobrancaBlocoRender({ el, dbAuth, mensalidadeId, pago, rzToast, aoConfirmar }) }));
    if (typeof lucide !== 'undefined') lucide.createIcons();
}
