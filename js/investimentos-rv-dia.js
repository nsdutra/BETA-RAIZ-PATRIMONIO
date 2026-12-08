// ============================================================================
// investimentos-rv-dia.js — Raiz Patrimônio · Ramo Investimentos · renda variável no dia
// Versão: 1.0.0 · 08/12/2026
//
// v1.0.0 (08/12/2026, sessão 20261208-1925-rv-dia, demanda 885410f9; F71 do PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.18.0, protótipo
//   PROTOTIPO_CARD_RV_DIA_RAIZ v1.1.0, de acordo do Nicola 08/12 19:25 "Ótimo. Vamos fazer") — card "Renda variável hoje" no Hoje (lente
//   Investimentos, depois do card Investimentos, com a mesma pessoa): FIIs e Ações separados (variação do dia, valor, quantos subiram e
//   caíram), proventos em três números (recebido hoje, não recebido, a receber em 7 dias) e chips de diagnóstico. "Ver ativo por ativo"
//   abre a tela cheia "Renda variável no dia" com abas FIIs · Ações, ordenação e o ativo que abre a ficha do contrato. Dados: fn_rv_dia.
// ============================================================================
export const VERSAO = '1.0.0';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const db = () => (typeof dbAuth !== 'undefined' ? dbAuth : window.dbAuth);
const cliente = () => (typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : window.CLIENTE_ID_SUPABASE);
const icones = () => { if (typeof refrescarIcones === 'function') refrescarIcones(); else if (window.lucide) window.lucide.createIcons(); };
const br = (v, c = 2) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const brl = (v) => (Number(v) < 0 ? '− ' : '') + 'R$ ' + br(Math.abs(Number(v) || 0));
const sinal = (v) => (Number(v) > 0 ? '+ ' : '') + brl(v);
const pct = (v) => (Number(v) > 0 ? '+' : Number(v) < 0 ? '−' : '') + br(Math.abs(Number(v) || 0)) + '%';
const cor = (v) => (Number(v) > 0 ? 'rd-up' : Number(v) < 0 ? 'rd-dn' : 'rd-mut');
const dia = (iso) => String(iso || '').slice(0, 10).split('-').reverse().slice(0, 2).join('/');

let ult = null;   // último resultado da fn_rv_dia (card e tela usam o mesmo)
let tela = null;  // { aba, ord }

function garantirCss() {
    if (document.getElementById('rz-rvdia-css')) return;
    const s = document.createElement('style'); s.id = 'rz-rvdia-css';
    s.textContent = `.rd-up{color:var(--success)}.rd-dn{color:var(--danger)}.rd-mut{color:var(--muted)}.rd-warn{color:var(--warning)}
.rd-cl{padding:10px 0;border-top:1px solid var(--line)}.rd-cl:first-of-type{border-top:0;padding-top:2px}
.rd-l1{display:flex;align-items:baseline;gap:8px}.rd-l1 b{flex:1;font-size:var(--fs-corpo)}.rd-l1 .rd-v{font-size:var(--fs-card);font-weight:700}
.rd-l2{display:flex;justify-content:space-between;gap:8px;font-size:var(--fs-min);color:var(--muted)}
.rd-bar{display:flex;height:6px;border-radius:6px;overflow:hidden;margin:6px 0 4px;background:var(--tile)}.rd-bar i{display:block;height:100%}
.rd-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}
.rd-g3 div{background:var(--tile);border-radius:var(--r-md,12px);padding:8px}.rd-g3 b{display:block;font-size:var(--fs-corpo)}.rd-g3 span{font-size:var(--fs-min);color:var(--muted)}
.rd-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.rd-chip{font-size:var(--fs-min);border-radius:var(--r-pill);padding:4px 10px;background:var(--warning-bg);color:var(--warning)}.rd-chip.rd-n{background:var(--danger-bg);color:var(--danger)}
.rd-mais{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;margin-top:12px;padding-top:12px;border:0;border-top:1px solid var(--line);background:none;color:var(--sprout);font-weight:600;font-size:var(--fs-corpo);min-height:44px}
#rz-rvdia{position:fixed;inset:0;z-index:80;background:var(--paper);display:flex;flex-direction:column}
#rz-rvdia .rd-top{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--card);border-bottom:1px solid var(--line)}
#rz-rvdia .rd-top h2{flex:1;margin:0;font-family:var(--font-title);font-size:var(--fs-card);color:var(--ink)}
#rz-rvdia .rd-top button{min-height:44px;min-width:44px;border:0;background:none;color:var(--pine);display:inline-flex;align-items:center;justify-content:center}
#rz-rvdia .rd-corpo{flex:1;overflow:auto;padding:12px;max-width:760px;width:100%;margin:0 auto;box-sizing:border-box}
#rz-rvdia .rd-res{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:4px 2px 10px}
#rz-rvdia .rd-res b{font-size:var(--fs-card)}
#rz-rvdia .rd-at{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--line);cursor:pointer}
#rz-rvdia .rd-at:first-child{border-top:0}
#rz-rvdia .rd-tx{flex:1;min-width:0}#rz-rvdia .rd-tx b{font-size:var(--fs-corpo)}#rz-rvdia .rd-tx span{display:block;font-size:var(--fs-min);color:var(--muted)}
#rz-rvdia .rd-vl{text-align:right}#rz-rvdia .rd-vl b{display:block;font-size:var(--fs-corpo)}#rz-rvdia .rd-vl span{font-size:var(--fs-min)}
#rz-rvdia .rd-tg{display:inline-block;font-size:var(--fs-min);border-radius:var(--r-pill);padding:1px 7px;margin-left:6px;background:var(--tile);color:var(--muted)}
#rz-rvdia .rd-tg.rd-n{background:var(--danger-bg);color:var(--danger)}#rz-rvdia .rd-tg.rd-ia{background:var(--warning-bg);color:var(--warning)}`;
    document.head.appendChild(s);
}

// ---------------------------------------------------------------------------------------------------- card do Hoje
// Devolve o esqueleto; preencherCardRVDia(titular) troca o conteúdo quando os dados chegam (sem posição: o card some).
export function cardRVDiaHtml() {
    garantirCss();
    return `<div class="rz-card" id="hoje-rvdia-card"><div class="rz-card-h"><h3>Renda variável hoje</h3></div>${typeof rzSk === 'function' ? rzSk('linhas', 3) : ''}</div>`;
}
export async function preencherCardRVDia(titular = null) {
    garantirCss();
    const { data, error } = await db().rpc('fn_rv_dia', { p_cliente_id: cliente(), p_titular: titular || null });
    const el = document.getElementById('hoje-rvdia-card'); if (!el) return; // o Hoje pode ter sido redesenhado no meio
    if (error) { console.warn('[rv-dia]', error.message); el.remove(); return; }
    ult = { ...(data || {}), titular };
    const cl = ult.classes || {};
    if (!(cl.fii?.n || cl.acao?.n)) { el.remove(); return; }
    const pv = ult.proventos || {}, dg = ult.diagnostico || {};
    const bloco = (nome, c) => {
        if (!c?.n) return `<div class="rd-cl"><div class="rd-l1"><b>${nome}</b><span class="rd-mut">sem posição</span></div></div>`;
        const t = (c.sobe + c.cai + c.igual) || 1, p = c.base ? c.var_rs / c.base * 100 : 0;
        return `<div class="rd-cl"><div class="rd-l1"><b>${nome} · ${c.n}</b><span class="rd-v ${cor(c.var_rs)}">${sinal(c.var_rs)}</span></div>
          <div class="rd-bar"><i style="width:${c.sobe / t * 100}%;background:var(--success)"></i><i style="width:${c.igual / t * 100}%;background:var(--line)"></i><i style="width:${c.cai / t * 100}%;background:var(--danger)"></i></div>
          <div class="rd-l2"><span>${brl(c.valor)} · <span class="${cor(c.var_rs)}">${pct(p)}</span></span><span><span class="rd-up">${c.sobe} subiram</span> · <span class="rd-dn">${c.cai} caíram</span>${c.sem_cotacao ? ` · ${c.sem_cotacao} sem cotação` : ''}</span></div></div>`;
    };
    const chips = [];
    if (pv.nao_recebido_n) chips.push(`<span class="rd-chip rd-n">${pv.nao_recebido_n} ${pv.nao_recebido_n === 1 ? 'provento sem confirmar' : 'proventos sem confirmar'}</span>`);
    if ((dg.gestor_conferir || []).length) chips.push(`<span class="rd-chip">${dg.gestor_conferir.length} ${dg.gestor_conferir.length === 1 ? 'orientação do gestor a conferir' : 'orientações do gestor a conferir'}</span>`);
    if (dg.abaixo_pm) chips.push(`<span class="rd-chip">${dg.abaixo_pm} abaixo do preço médio</span>`);
    const quando = ult.preco_data ? `cotação de ${dia(ult.preco_data)}${ult.ant_data ? ' contra ' + dia(ult.ant_data) : ''}` : 'sem cotação';
    el.innerHTML = `<div class="rz-card-h"><h3>Renda variável hoje</h3><span class="rz-sub">${esc(quando)}</span></div>
      ${bloco('FIIs', cl.fii)}${bloco('Ações', cl.acao)}
      <div class="rd-g3"><div><b class="rd-up">${brl(pv.recebido_hoje)}</b><span>recebido hoje</span></div>
        <div><b class="${pv.nao_recebido ? 'rd-warn' : ''}">${brl(pv.nao_recebido)}</b><span>não recebido${pv.nao_recebido_n ? ` (${pv.nao_recebido_n})` : ''}</span></div>
        <div><b>${brl(pv.a_receber_7d)}</b><span>a receber em 7 dias</span></div></div>
      ${chips.length ? `<div class="rd-chips">${chips.join('')}</div>` : ''}
      <button type="button" class="rd-mais" data-rd-abrir>Ver ativo por ativo<svg data-lucide="chevron-right" style="width:16px;height:16px"></svg></button>`;
    el.querySelector('[data-rd-abrir]')?.addEventListener('click', () => abrirRVDia(cl.fii?.n ? 'fii' : 'acao'));
    icones();
}

// ---------------------------------------------------------------------------------------------------- tela ativo por ativo
const ORD = {
    queda: ['Maior queda', (a, b) => (a.var_rs ?? 1e12) - (b.var_rs ?? 1e12)],
    alta: ['Maior alta', (a, b) => (b.var_rs ?? -1e12) - (a.var_rs ?? -1e12)],
    posicao: ['Maior posição', (a, b) => (b.valor || 0) - (a.valor || 0)],
    az: ['A–Z', (a, b) => String(a.codigo).localeCompare(String(b.codigo))],
    provento: ['Provento próximo', (a, b) => String(a.proximo?.data || '9999') .localeCompare(String(b.proximo?.data || '9999'))],
};
export function fecharRVDia() { document.getElementById('rz-rvdia')?.remove(); tela = null; }
export async function abrirRVDia(aba = 'fii') {
    garantirCss(); fecharRVDia();
    tela = { aba, ord: 'queda' };
    const el = document.createElement('div'); el.id = 'rz-rvdia'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="rd-top"><button type="button" data-rd-fechar aria-label="Voltar"><svg data-lucide="chevron-left"></svg></button><h2>Renda variável no dia</h2></div>
      <div class="rd-corpo"><div class="rz-card">${typeof rzSk === 'function' ? rzSk('linhas', 6) : ''}</div></div>`;
    document.body.appendChild(el);
    el.querySelector('[data-rd-fechar]').addEventListener('click', fecharRVDia);
    icones();
    if (!ult) {
        const { data, error } = await db().rpc('fn_rv_dia', { p_cliente_id: cliente(), p_titular: null });
        if (!tela) return;
        if (error) { corpo(`<div class="rz-card"><p class="rz-desc">${esc(error.message || 'Não consegui montar o dia.')}</p></div>`); return; }
        ult = { ...(data || {}), titular: null };
    }
    desenhar();
}
const corpo = (html) => { const c = document.querySelector('#rz-rvdia .rd-corpo'); if (c) { c.innerHTML = html; icones(); } };
function desenhar() {
    if (!tela || !ult) return;
    const cl = ult.classes || {}, c = cl[tela.aba] || { n: 0 };
    const abas = [['fii', 'FIIs', cl.fii?.n || 0], ['acao', 'Ações', cl.acao?.n || 0]]
        .map(([k, t, n]) => `<button type="button" class="rz-chip${tela.aba === k ? ' rz-on' : ''}" data-rd-aba="${k}">${t} · ${n}</button>`).join('');
    const ords = Object.entries(ORD).map(([k, [t]]) => `<button type="button" class="rz-chip${tela.ord === k ? ' rz-on' : ''}" data-rd-ord="${k}">${t}</button>`).join('');
    const quando = ult.preco_data ? `Cotação de ${dia(ult.preco_data)}${ult.ant_data ? ' contra ' + dia(ult.ant_data) : ''}` : 'Sem cotação';
    const lista = (ult.ativos || []).filter(a => a.tipo === tela.aba).sort(ORD[tela.ord][1]);
    const linhas = lista.map(a => {
        const nr = (a.nao_recebido || [])[0];
        const tags = (nr ? `<span class="rd-tg rd-n">não recebido ${dia(nr.data)}</span>` : a.proximo ? `<span class="rd-tg">paga ${dia(a.proximo.data)} · ${brl(a.proximo.valor)}</span>` : '')
            + (['confirmar', 'mudou'].includes(a.gestor) ? '<span class="rd-tg rd-ia">gestor a conferir</span>' : '');
        const q = Number(a.quantidade || 0).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
        return `<div class="rd-at" role="button" tabindex="0" data-rd-con="${esc((a.contratos || [])[0] || '')}">
          <div class="rd-tx"><b>${esc(a.codigo)}</b>${tags}<span>${q} ${a.tipo === 'fii' ? 'cotas' : 'ações'} × ${a.preco != null ? brl(a.preco) + ' = ' + brl(a.valor) : 'sem cotação'}</span></div>
          <div class="rd-vl">${a.var_pct != null ? `<b class="${cor(a.var_rs)}">${pct(a.var_pct)}</b><span class="${cor(a.var_rs)}">${sinal(a.var_rs)}</span>` : '<span class="rd-mut">—</span>'}</div></div>`;
    }).join('');
    const p = c.base ? c.var_rs / c.base * 100 : 0;
    corpo(`<div class="rz-chips" style="margin-bottom:8px">${abas}</div>
      <p class="rz-desc" style="margin:0 2px 8px">${esc(quando)}</p>
      ${c.n ? `<div class="rd-res"><span class="rd-mut">${brl(c.valor)} · ${c.sobe} subiram · ${c.cai} caíram</span><b class="${cor(c.var_rs)}">${sinal(c.var_rs)} · ${pct(p)}</b></div>
        <div class="rz-chips" style="margin-bottom:8px">${ords}</div><div class="rz-card">${linhas}</div>`
        : `<div class="rz-card"><p class="rz-desc">${tela.aba === 'acao' ? 'Nenhuma ação em aberto. Quando houver, cada ação aparece aqui com a variação do dia e o próximo dividendo ou JCP.' : 'Nenhum FII em aberto.'}</p></div>`}`);
    const raiz = document.getElementById('rz-rvdia'); if (!raiz) return;
    raiz.querySelectorAll('[data-rd-aba]').forEach(b => b.addEventListener('click', () => { tela.aba = b.dataset.rdAba; desenhar(); }));
    raiz.querySelectorAll('[data-rd-ord]').forEach(b => b.addEventListener('click', () => { tela.ord = b.dataset.rdOrd; desenhar(); }));
    raiz.querySelectorAll('[data-rd-con]').forEach(r => {
        const abrir = () => { const id = r.dataset.rdCon; if (!id || typeof window.abrirFichaContrato !== 'function') return; fecharRVDia(); window.abrirFichaContrato(id); };
        r.addEventListener('click', abrir); r.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(); } });
    });
}
