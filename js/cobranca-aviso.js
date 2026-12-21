// ============================================================================
// cobranca-aviso.js — Raiz Patrimônio · Financeiro › detalhe do recebimento › bloco "Cobrança"
// Versão: 1.3.0 · 20/12/2026
//
// v1.3.0 (20/12/2026, sessão 20261220-2344-escala-e3a, demanda e1736e90; PLANO_EXECUCAO_ESCALA_LETRAS_CARDS_RAIZ v1.1.0, etapa E3) — ESCALA DE
// LETRAS: 1 tamanhos em px soltos (text-[10–13px], font-size em px) trocados pelos tokens --fs-sec (12) e --fs-corpo (12,5).
// Campo de formulário fica em 16. Versão anterior: 1.2.1
//
// v1.2.1 (09/12/2026, sessão 20261208-1945-app-android, demanda 720492fa; PLANO_EXECUCAO_TELA_DENSA_LETRA_RAMO_RAIZ v1.0.0, de acordo do Nicola 09/12 13:39) — escala de letras, fase 2: font-size em px passa a usar o token --fs-* da faixa (mesma tabela da fase 1); campo de formulário em 16 px e desenho ficam em px.
//   Versão anterior: 1.2.0
//
// v1.2.0 (01/12/2026, sessão 20261201-2201-boleto-email, demanda 0d60f59e; PROPOSTA_BOLETO_POR_EMAIL_COBRANCA_RAIZ v1.1.0, de acordo do
// Nicola 01/12 22:01) — boleto por e-mail no bloco Cobrança (fn_cobranca_historico v2): "Boleto enviado por e-mail" (ou "Boleto
// recebido", antes do envio) com Ver, cada e-mail com o destino, a hora e o selo de teste, e o pedido do boleto ao responsável
// na lista dos avisos. O boleto não aparece mais como "Comprovante recebido". Versão anterior: 1.1.0.
//
// v1.1.0 (29/11/2026, sessão 20261129-2228-cobrar-app-meses, demanda a32cff71; Nicola 22:28 "App ok") — abrirCobrarWhatsApp: a tela
// "Cobrar pelo WhatsApp" do Financeiro passa a ser o Aviso de cobrança. Mostra os meses em aberto do contrato para marcar (o mês
// tocado já vem marcado; pelo grupo do locatário, os vencidos), a prévia muda na hora (diario-eventos 1.44: um mês = o aviso; vários
// = um aviso com a lista, o total e o Pix do total), "Abrir no WhatsApp" abre a conversa com o inquilino e depois oferece o Pix
// copia e cola em mensagem separada; "Pedir ao robô para enviar" manda um aviso por mês marcado (modelo com os botões). Sai o texto
// "Notificação de caixa" com o nome do locatário e o Pix do cadastro da empresa. Versão anterior: 1.0.0.
//
// v1.0.0 (29/11/2026, sessão 20261129-1702-aviso-cobranca, demanda a32cff71; FICHA_AVISO_COBRANCA_PIX_RAIZ v1.1.0, de acordo do Nicola
// 29/11 15:37 e 17:02) — criação. No detalhe do recebimento (financeiro.js), o bloco mostra:
//   · cada Aviso de cobrança enviado (quando, a quem, se foi entregue e lido — fn_cobranca_historico, que lê ia_eventos_log);
//   · o que a pessoa tocou no aviso (Já paguei · Enviar comprovante · Copiar Pix);
//   · o comprovante que chegou pelo robô, para ver e confirmar a baixa;
//   · "Mensagem de cobrança": o texto como chega e o Pix (diario-eventos, modo cobranca_previa), com copiar e "Pedir ao robô para
//     enviar" ao inquilino ou ao proprietário (modo cobranca_enviar, que confere o login e o perfil).
// ============================================================================
export const VERSAO = '1.3.0';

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
                <div style="white-space:pre-wrap;font-size:var(--fs-sec);line-height:1.45;background:var(--surface-2, #f4f6f5);border-radius:10px;padding:10px">${esc(p.texto)}</div></div>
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
        const oQue = e.contexto === 'cobranca_boleto_pedido' ? 'Pedido do boleto · ' : '';
        return `<div class="rz-row"><div class="rz-ic"><svg data-lucide="send"></svg></div>
            <div class="rz-tx"><b>${esc(oQue + aQuem)}${e.teste ? ' (teste)' : ''}</b><span>${esc(quando(e.em))}${e.pedido_por ? ' · pedido no app' : ''}</span></div>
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
    // boleto por e-mail: cada e-mail com o destino; o boleto com Ver (o mais recente primeiro)
    const emails = (h.emails || []).map(m => {
        const para = Array.isArray(m.para) ? m.para.join(', ') : '';
        return `<div class="rz-row"><div class="rz-ic"><svg data-lucide="mail"></svg></div>
            <div class="rz-tx"><b>Boleto enviado por e-mail${m.teste ? ' (teste)' : ''}</b><span>${esc(quando(m.em))}${para ? ' · para ' + esc(para) : ''}</span></div>
            <div class="rz-rt" style="display:flex;gap:6px">${m.documento_id ? `<button type="button" class="rz-btn rz-btn-2 rz-sm" data-cob-ver="${esc(m.documento_id)}">Ver</button>` : ''}
                ${m.status === 'enviado' ? '' : st('bad', 'Não saiu')}</div></div>`;
    }).join('');
    const comEmail = new Set((h.emails || []).filter(m => m.status === 'enviado').map(m => m.documento_id));
    const boletos = (h.boletos || []).filter(b => !comEmail.has(b.documento_id)).map(b => `<div class="rz-row"><div class="rz-ic"><svg data-lucide="file-text"></svg></div>
            <div class="rz-tx"><b>Boleto recebido</b><span>${esc(quando(b.em))} · ainda não enviado por e-mail</span></div>
            <div class="rz-rt"><button type="button" class="rz-btn rz-btn-2 rz-sm" data-cob-ver="${esc(b.documento_id)}">Ver</button></div></div>`).join('');
    const vazio = !envios && !respostas && !comps && !emails && !boletos ? '<div class="rz-row"><div class="rz-tx"><span>Nenhuma cobrança enviada por WhatsApp.</span></div></div>' : '';
    el.innerHTML = `
        <p class="text-[length:var(--fs-sec,12px)] font-bold text-gray-500" style="margin:4px 2px 6px">COBRANÇA</p>
        <div class="rz-card rz-list">${comps}${emails}${boletos}${respostas}${envios}${vazio}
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

// ---------------------------------------------------------------------------------------------- v1.1.0 — Cobrar pelo WhatsApp
async function foneDoInquilino(dbAuth, contratoId) {
    const num = (v) => { const d = String(v || '').replace(/\D/g, ''); return d.length < 10 ? '' : (d.length <= 11 ? '55' + d : d); };
    try {
        const { data: c } = await dbAuth.from('contratos').select('whatsapp').eq('id', contratoId).maybeSingle();
        if (num(c?.whatsapp)) return num(c.whatsapp);
        const { data } = await dbAuth.from('partes_papeis').select('partes(whatsapp)')
            .eq('entidade_tipo', 'contrato').eq('entidade_id', contratoId).eq('papel', 'locatario').eq('ativo', true).limit(1).maybeSingle();
        return num(data?.partes?.whatsapp);
    } catch (_e) { return ''; }
}

/** Tela "Cobrar pelo WhatsApp": marca os meses, vê o aviso, abre no WhatsApp ou pede ao robô. `marcadas` = ids já marcados (null = os vencidos). */
export async function abrirCobrarWhatsApp({ dbAuth, contratoId, marcadas = null, rzToast }) {
    if (!dbAuth || !contratoId || typeof window.abrirSheetForm !== 'function') return;
    const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
    const { data: ms, error } = await dbAuth.from('mensalidades').select('id, competencia, valor_confirmado, data_pgto, status')
        .eq('contrato_id', contratoId).in('status', ['pendente', 'atrasado']).order('competencia');
    if (error || !(ms || []).length) { rzToast?.(error ? 'Não consegui ler os meses em aberto.' : 'Este contrato não tem mês em aberto.', { tipo: 'danger' }); return; }
    const marc = new Set(marcadas && marcadas.length ? marcadas : ms.filter(m => (m.data_pgto || '') < hoje).map(m => m.id));
    if (!marc.size) marc.add(ms[0].id);
    const comp = (c) => `${String(c).slice(5, 7)}/${String(c).slice(0, 4)}`;
    const moeda = (v) => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const dataBR = (d) => d ? `${String(d).slice(8, 10)}/${String(d).slice(5, 7)}/${String(d).slice(0, 4)}` : '';
    let previa = null, fone = '', pedido = 0;
    const linhas = ms.map(m => `<label class="rz-row" style="cursor:pointer"><input type="checkbox" data-cob-mes="${esc(m.id)}" ${marc.has(m.id) ? 'checked' : ''} style="margin-right:10px">
        <div class="rz-tx"><b>${esc(comp(m.competencia))} · ${esc(moeda(m.valor_confirmado))}</b><span>${(m.data_pgto || '') < hoje ? 'venceu' : 'vence'} ${esc(dataBR(m.data_pgto))}</span></div></label>`).join('');
    const sheet = window.abrirSheetForm({
        titulo: 'Cobrar pelo WhatsApp', sub: 'Aviso de cobrança · marque os meses',
        rotuloSalvar: 'Abrir no WhatsApp',
        corpo: `<div class="rz-card rz-list" style="margin-bottom:10px">${linhas}</div>
            <div class="rz-f"><label>Como vai</label><div id="cob-w-previa" style="white-space:pre-wrap;font-size:var(--fs-sec);line-height:1.45;background:var(--surface-2, #f4f6f5);border-radius:10px;padding:10px">Montando o aviso…</div></div>
            <span class="rz-hint" id="cob-w-pix" style="display:block;margin-bottom:8px"></span>
            <span class="rz-hint" id="cob-w-fone" style="display:block;margin-bottom:8px" hidden>Celular do inquilino não cadastrado: o WhatsApp abre para você escolher o contato.</span>
            <button type="button" class="rz-btn rz-btn-2 rz-wide" id="cob-w-robo"><svg data-lucide="send"></svg> Pedir ao robô para enviar</button>
            <span class="rz-hint" style="display:block;margin-top:6px">O robô manda um aviso por mês marcado, com os botões Já paguei, Enviar comprovante e Copiar Pix.</span>`,
        aoSalvar: (el) => {
            if (!previa?.ok) { rzToast?.('Espere o aviso ficar pronto.', { tipo: 'danger' }); return false; }
            const dev = (n, t) => (typeof window.rzDev === 'function' ? window.rzDev('whatsapp', n, t) : window.open(`https://wa.me/${n}?text=${encodeURIComponent(t)}`, '_blank', 'noopener'));
            dev(fone, previa.texto_encaminhar || previa.texto);
            if (!previa.pix?.brcode) return true;
            // 2º passo: o código sozinho, para o inquilino copiar com um toque longo
            el.innerHTML = '<p class="text-sm" style="margin:0 0 8px"><b>1. Aviso aberto no WhatsApp.</b> Volte aqui e mande o Pix copia e cola em uma mensagem separada: assim o inquilino copia só o código.</p>' +
                '<button type="button" class="rz-btn rz-btn-1 rz-wide" id="cob-w-code"><svg data-lucide="copy"></svg> 2. Enviar o Pix copia e cola</button>';
            if (typeof lucide !== 'undefined') lucide.createIcons();
            el.closest('.rz-sheet')?.querySelector('.rz-sh-f')?.classList.add('hidden');
            el.querySelector('#cob-w-code').addEventListener('click', () => { dev(fone, previa.pix.brcode); window.fecharSheet?.(); });
            return false;
        },
    });
    const corpo = sheet?.querySelector('#rz-sheet-corpo') || sheet;
    if (!corpo) return;
    if (typeof lucide !== 'undefined') lucide.createIcons();
    const ids = () => [...corpo.querySelectorAll('[data-cob-mes]')].filter(i => i.checked).map(i => i.dataset.cobMes);
    const montar = async () => {
        const meus = ids(), n = ++pedido;
        const box = corpo.querySelector('#cob-w-previa');
        if (!meus.length) { previa = null; if (box) box.textContent = 'Marque pelo menos um mês.'; return; }
        if (box) box.textContent = 'Montando o aviso…';
        const { data, error: e } = await dbAuth.functions.invoke('diario-eventos', { body: { modo: 'cobranca_previa', mensalidade_id: meus[0], mensalidade_ids: meus } });
        if (n !== pedido || !corpo.isConnected) return;
        previa = !e && data?.ok ? data : null;
        if (box) box.textContent = previa ? (previa.texto_encaminhar || previa.texto) : (data?.motivo || 'Não consegui montar o aviso agora.');
        const px = corpo.querySelector('#cob-w-pix');
        if (px) px.textContent = previa && !previa.pix ? 'Sem chave Pix para este contrato: cadastre na conta que recebe (Minha empresa › Contas).' : '';
    };
    corpo.querySelectorAll('[data-cob-mes]').forEach(i => i.addEventListener('change', montar));
    corpo.querySelector('#cob-w-robo')?.addEventListener('click', async (ev) => {
        const meus = ids(); if (!meus.length) { rzToast?.('Marque pelo menos um mês.', { tipo: 'danger' }); return; }
        const b = ev.currentTarget; b.disabled = true;
        let ok = 0, motivo = '';
        for (const id of meus) {
            const { data: r, error: e } = await dbAuth.functions.invoke('diario-eventos', { body: { modo: 'cobranca_enviar', mensalidade_id: id, destino: 'inquilino' } });
            if (!e && r?.ok) ok++; else motivo = r?.motivo || 'o envio não saiu';
        }
        b.disabled = false;
        if (ok) { rzToast?.(`Aviso enviado ao inquilino (${ok} ${ok > 1 ? 'meses' : 'mês'}).` + (motivo ? ` Um não saiu: ${motivo}.` : ''), { tipo: 'success' }); window.fecharSheet?.(); }
        else rzToast?.(`Não saiu: ${motivo}.`, { tipo: 'danger' });
    });
    [fone] = await Promise.all([foneDoInquilino(dbAuth, contratoId), montar()]);
    const af = corpo.querySelector('#cob-w-fone'); if (af) af.hidden = !!fone;
}
