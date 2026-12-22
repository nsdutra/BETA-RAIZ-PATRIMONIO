// ============================================================================
// investimentos-rv-dia.js — Raiz Patrimônio · Ramo Investimentos · renda variável no dia
// Versão: 1.4.1 · 21/12/2026
//
// v1.4.1 (21/12/2026, sessão 20261221-2130-cards-e4d1b, demanda e1736e90; print do Nicola 21:27) — a faixa do mercado rola sem a
//   barra de rolagem cinza embaixo. Versão anterior: 1.4.0
//
// v1.4.0 (21/12/2026, sessão 20261221-0025-cards-e4d1, demanda e1736e90; PLANO_EXECUCAO_ESCALA_LETRAS_CARDS_RAIZ v1.1.0 E4, Nicola
//   00:12 com o print do card) — molde novo no card: valores compactos (R$ 5,5 mil, sem quebrar linha), período em abas sublinhadas,
//   mercado numa faixa sem caixas, proventos em 3 números sem caixa (não recebido em vermelho), avisos como texto, cabeçalho da
//   tabela numa linha e o Atualizar só com o ícone. A tela ativo por ativo não muda. Versão anterior: 1.3.0
//
// v1.3.0 (11/12/2026, sessão 20261211-1830-rv-cotacao-agora, demanda 885410f9; relato do Nicola 11/12 18:20 "o card diz que o dia está
//   negativo e a planilha diz positivo", de acordo 18:22 "Pode corrigir e implementar conforme sugerido") — o botão Atualizar busca antes o
//   preço da bolsa de agora (cotacoes-captura, fonte brapi, só os códigos da empresa; o mesmo "Atualizar agora" da ficha) e só então
//   recalcula o card. Sem permissão de editar, ou se a bolsa não responder, recalcula com o último preço guardado e avisa. O card e a tela
//   dizem quais dias estão sendo comparados ("pregão de 11/12 contra 10/12"; nos outros períodos, "11/12 contra 30/11"). Antes, o Dia
//   mostrava a variação do último pregão guardado sem dizer qual era: até a rotina das 18:30, a de ontem.
// v1.2.0 (10/12/2026, sessão 20261209-2155-performance, demanda eaeb34b6; pedido do Nicola 11:46 "ao invés dele atualizar sempre,
//   ter um botão pra pedir atualização", de acordo 12:59) — o card abre com o último resultado guardado no aparelho (mesmo cache do
//   Hoje: por login, apagado ao sair) e diz quando foi atualizado; o botão Atualizar vai ao banco (fn_rv_dia, ~1,4 s). Sem nada
//   guardado, carrega sozinho uma vez. Trocar a pessoa busca de novo. Preenche todo card #hoje-rvdia-card que estiver na tela
//   (Visão geral e Raio-X) e não se perde se o card entrar depois (favorito que só aparece ao rolar).
// v1.1.0 (09/12/2026, sessão 20261209-1350-rv-f72, demanda 885410f9; F72 do PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.19.0, protótipo
//   PROTOTIPO_RV_INDICADORES_E_PRINT_LOTE_RAIZ v1.1.0, de acordo do Nicola 09/12 13:45) — período Dia · 7 dias · Mês · Ano; faixa de mercado
//   (Ibovespa, IFIX, Nasdaq, S&P 500 e dólar); tabela por classe (Ações, FIIs, Exterior em US$ e em R$, Total) com a variação no período, o
//   acumulado sobre o PM, a TIR e o DY de 12 meses sobre o PM e sobre o valor de mercado; a tela ativo por ativo com abas Ações · FIIs ·
//   Exterior, a variação no período e, no Exterior, os valores em US$ e em R$. Dados: fn_rv_dia v2.
// v1.0.0 (08/12/2026, sessão 20261208-1925-rv-dia, demanda 885410f9; F71 do PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.18.0, protótipo
//   PROTOTIPO_CARD_RV_DIA_RAIZ v1.1.0, de acordo do Nicola 08/12 19:25 "Ótimo. Vamos fazer") — card "Renda variável hoje" no Hoje (lente
//   Investimentos, depois do card Investimentos, com a mesma pessoa): FIIs e Ações separados (variação do dia, valor, quantos subiram e
//   caíram), proventos em três números (recebido hoje, não recebido, a receber em 7 dias) e chips de diagnóstico. "Ver ativo por ativo"
//   abre a tela cheia "Renda variável no dia" com abas FIIs · Ações, ordenação e o ativo que abre a ficha do contrato. Dados: fn_rv_dia.
// ============================================================================
export const VERSAO = '1.4.1';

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
let buscando = null; // leitura do banco em andamento (uma só por vez)
// Guardado no aparelho: o mesmo IndexedDB das respostas do Hoje (rzIdbGet/rzIdbPut do index), chave por login, empresa e pessoa.
const chaveGuardada = (titular) => {
    const dono = typeof rzDonoCache === 'function' ? rzDonoCache() : null;
    return dono && typeof rzIdbGet === 'function' ? `rvdia|${dono}|${cliente()}|${titular || ''}` : null;
};
const VALIDADE = 7 * 86400000;
const hora = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const diaHora = (t) => { const d = new Date(t), h = new Date(); return d.toDateString() === h.toDateString() ? 'hoje às ' + hora(t) : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' às ' + hora(t); };
let per = 'dia'; // período do card e da tela (dia, d7, mes, ano)
const PER = [['dia', 'Dia'], ['d7', '7 dias'], ['mes', 'Mês'], ['ano', 'Ano']];
const usd = (v) => (Number(v) < 0 ? '− ' : '') + 'US$ ' + br(Math.abs(Number(v) || 0));
const sinalU = (v) => (Number(v) > 0 ? '+ ' : '') + usd(v);
const pctOu = (v) => (v == null ? '—' : pct(v));
// v1.3.0 — quais dias estão sendo comparados no período escolhido
const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function comparacao() {
    if (!ult?.preco_data) return 'sem cotação';
    const ref = per === 'dia' ? ult.ant_data : ult.referencias?.[per];
    const base = per === 'dia' ? `pregão de ${dia(ult.preco_data)}` : dia(ult.preco_data);
    const atras = per === 'dia' && String(ult.preco_data).slice(0, 10) < hojeISO() && ![0, 6].includes(new Date().getDay()) ? ' · hoje ainda sem preço' : '';
    return base + (ref ? ` contra ${dia(ref)}` : '') + atras;
}

function garantirCss() {
    if (document.getElementById('rz-rvdia-css')) return;
    const s = document.createElement('style'); s.id = 'rz-rvdia-css';
    s.textContent = `.rd-up{color:var(--success)}.rd-dn{color:var(--danger)}.rd-mut{color:var(--muted)}.rd-warn{color:var(--warning)}
.rd-cl{padding:10px 0;border-top:1px solid var(--line)}.rd-cl:first-of-type{border-top:0;padding-top:2px}
.rd-l1{display:flex;align-items:baseline;gap:8px}.rd-l1 b{flex:1;font-size:var(--fs-corpo)}.rd-l1 .rd-v{font-size:var(--fs-card);font-weight:700}
.rd-l2{display:flex;justify-content:space-between;gap:8px;font-size:var(--fs-min);color:var(--muted)}
.rd-bar{display:flex;height:6px;border-radius:6px;overflow:hidden;margin:6px 0 4px;background:var(--tile)}.rd-bar i{display:block;height:100%}
.rd-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}
.rd-g3{border-top:1px solid var(--line);padding-top:8px}.rd-g3 div{min-width:0}.rd-g3 b{display:block;font-size:var(--fs-card);font-weight:600;white-space:nowrap}.rd-g3 small{display:block;font-size:var(--fs-sec);color:var(--muted)}
.rd-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.rd-chips{gap:2px 12px}.rd-chip{font-size:var(--fs-sec);color:var(--warning)}.rd-chip.rd-n{color:var(--danger)}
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
#rz-rvdia .rd-tg.rd-n{background:var(--danger-bg);color:var(--danger)}#rz-rvdia .rd-tg.rd-ia{background:var(--warning-bg);color:var(--warning)}
.rd-per{display:flex;gap:16px;margin:2px 0 8px;border-bottom:1px solid var(--line)}.rd-per button{min-height:36px;border:0;border-bottom:2px solid transparent;background:none;padding:0 2px;font-size:var(--fs-corpo);font-weight:600;color:var(--muted)}
.rd-per button.rz-on{color:var(--ink);border-bottom-color:var(--ramo-acc,var(--sprout))}
.rd-mk{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin-bottom:6px}
.rd-mk{gap:14px;scrollbar-width:none}.rd-mk::-webkit-scrollbar{display:none}.rd-mk div{flex:none}.rd-mk b{display:block;font-size:var(--fs-corpo);font-weight:600}.rd-mk span{font-size:var(--fs-sec);color:var(--muted)}
.rd-tb{width:100%;border-collapse:collapse;font-size:var(--fs-sec);font-variant-numeric:tabular-nums}.rd-tb td small{white-space:nowrap}.rd-tb td{padding-left:6px}.rd-tb td:first-child{padding-left:2px}.rd-tb th{white-space:nowrap}.rd-tb th{font-weight:500;color:var(--muted);text-align:right;padding:4px 2px}.rd-tb th:first-child{text-align:left}
.rd-tb td{padding:7px 2px;border-top:1px solid var(--line);text-align:right;vertical-align:top}.rd-tb td:first-child{text-align:left;font-weight:600}
.rd-tb td small{display:block;font-weight:400;color:var(--muted)}.rd-tb tr.rd-sub td{border-top:0;padding-top:0}.rd-tb tr.rd-sub td:first-child{font-weight:400;padding-left:10px}.rd-tb tr.rd-tot td{font-weight:700}`;
    s.textContent += `.rd-atu{margin-left:auto;display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:0 10px;border:1px solid var(--line);border-radius:var(--r-pill);background:var(--card);color:var(--pine);font-size:var(--fs-min);font-weight:600}
.rd-atu svg{width:14px;height:14px}.rd-atu:disabled{opacity:.6}.rd-girando svg{animation:rd-gira 1s linear infinite}@keyframes rd-gira{to{transform:rotate(360deg)}}
.rd-quando{margin:-4px 0 8px;font-size:var(--fs-min);color:var(--muted)}`;
    document.head.appendChild(s);
}

// ---------------------------------------------------------------------------------------------------- card do Hoje
// Devolve o esqueleto; preencherCardRVDia(titular) troca o conteúdo quando os dados chegam (sem posição: o card some).
export function cardRVDiaHtml() {
    garantirCss();
    return `<div class="rz-card" id="hoje-rvdia-card"><div class="rz-card-h"><h3>Renda variável hoje</h3></div>${typeof rzSk === 'function' ? rzSk('linhas', 3) : ''}</div>`;
}
export async function preencherCardRVDia(titular = null, { forcar = false } = {}) {
    garantirCss();
    titular = titular || null;
    if (!forcar && ult && ult.titular === titular) { desenharCards(); return; } // já lido nesta abertura: só desenha
    const k = chaveGuardada(titular);
    if (!forcar && k) {
        const g = await rzIdbGet(k);
        if (g && g.dado && Date.now() - g.t < VALIDADE) { ult = { ...g.dado, titular, em: g.t }; desenharCards(); return; }
    }
    await buscarRVDia(titular, k);
}
// A única ida ao banco do card: no primeiro uso, no botão Atualizar e ao trocar a pessoa.
async function buscarRVDia(titular, k = chaveGuardada(titular), { precoAgora = false } = {}) {
    if (buscando) return buscando;
    marcarAtualizando(true);
    buscando = (async () => {
        if (precoAgora) await buscarPrecoAgora();   // v1.3.0
        const { data, error } = await db().rpc('fn_rv_dia', { p_cliente_id: cliente(), p_titular: titular });
        if (error) {
            console.warn('[rv-dia]', error.message);
            if (ult) { marcarAtualizando(false); if (typeof mostrarToast === 'function') mostrarToast('Não deu para atualizar agora.', 'danger'); }
            else document.querySelectorAll('#hoje-rvdia-card').forEach(el => el.remove());
            return;
        }
        const em = Date.now();
        ult = { ...(data || {}), titular, em };
        if (k) rzIdbPut(k, { t: em, dado: data || {} });
        desenharCards();
    })().finally(() => { buscando = null; });
    return buscando;
}
// v1.3.0 — preço da bolsa de agora para os códigos da empresa (grava a cotação do dia); falhar não impede o recálculo
async function buscarPrecoAgora() {
    const aviso = (m, t) => { if (typeof mostrarToast === 'function') mostrarToast(m, t); };
    if (typeof podeUsar === 'function' && podeUsar('cofre.editar')?.ok === false) { aviso('Sem permissão: último preço guardado.', 'info'); return; }
    aviso('Buscando os preços da bolsa…', 'info');
    try {
        const { data, error } = await db().functions.invoke('cotacoes-captura', { body: { fonte: 'brapi', cliente_id: cliente() } });
        if (error || !data?.brapi?.ok) { console.warn('[rv-dia] preço de agora', error?.message || data?.erro || data?.brapi?.erro); aviso('Bolsa sem resposta: último preço.', 'info'); }
    } catch (e) { console.warn('[rv-dia] preço de agora', e); aviso('Bolsa sem resposta: último preço.', 'info'); }
}
function marcarAtualizando(on) {
    document.querySelectorAll('#hoje-rvdia-card [data-rd-atualizar]').forEach(b => { b.disabled = on; b.classList.toggle('rd-girando', on); });
}
function desenharCards() {
    const rs = ult?.resumo || {};
    const els = document.querySelectorAll('#hoje-rvdia-card');
    if (!(rs.fii?.n || rs.acao?.n || rs.exterior?.n)) { els.forEach(el => el.remove()); return; }
    els.forEach(el => desenharCard(el));
}
function botoesPer() { return `<div class="rd-per">${PER.map(([k, t]) => `<button type="button" class="${per === k ? 'rz-on' : ''}" data-rd-per="${k}">${t}</button>`).join('')}</div>`; }
function desenharCard(el) {
    const rs = ult.resumo || {}, pv = ult.proventos || {}, dg = ult.diagnostico || {}, mk = ult.mercado || {};
    const mercado = ['^BVSP', 'IFIX', '^IXIC', '^GSPC', 'USDBRL=X'].map(c => mk[c]).filter(m => m && m.preco != null).map(m => {
        const p = m.periodos?.[per];
        return `<div><b class="${cor(p)}">${pctOu(p)}</b><span>${esc(m.nome)}${m.nome === 'Dólar' ? ' · R$ ' + br(m.preco, 4) : ''}</span></div>`;
    }).join('');
    const linha = (nome, c, opt = {}) => {
        if (!c?.n) return '';
        const p = c.periodos?.[per] || {}, f = opt.usd ? sinalU : sinal;
        return `<tr class="${opt.cls || ''}"><td>${esc(nome)}${opt.sub === false ? '' : `<small>${opt.usd ? usd(c.valor) : brl(c.valor)}${opt.n === false ? '' : ' · ' + c.n}</small>`}</td>
          <td class="${cor(p.var)}">${pctOu(p.pct)}<small>${p.var != null ? f(p.var) : ''}</small></td>
          <td class="${cor(c.acum_rs)}">${pctOu(c.acum_pct)}<small>${f(c.acum_rs)}</small></td>
          <td class="${cor(c.tir)}">${c.tir != null ? br(c.tir, 1) + '%' : '—'}</td>
          <td>${c.dy_pm != null ? br(c.dy_pm, 1) + '%' : '—'}<small>${c.dy_vm != null ? br(c.dy_vm, 1) + '%' : ''}</small></td></tr>`;
    };
    const chips = [];
    if (pv.nao_recebido_n) chips.push(`<span class="rd-chip rd-n">${pv.nao_recebido_n} ${pv.nao_recebido_n === 1 ? 'provento sem confirmar' : 'proventos sem confirmar'}</span>`);
    if ((dg.gestor_conferir || []).length) chips.push(`<span class="rd-chip">${dg.gestor_conferir.length} ${dg.gestor_conferir.length === 1 ? 'orientação do gestor a conferir' : 'orientações do gestor a conferir'}</span>`);
    if (dg.abaixo_pm) chips.push(`<span class="rd-chip">${dg.abaixo_pm} abaixo do preço médio</span>`);
    const semCot = Object.values(ult.classes || {}).reduce((t, c) => t + (c.sem_cotacao || 0), 0);
    if (semCot) chips.push(`<span class="rd-chip">${semCot} sem cotação</span>`);
    const quando = comparacao().replace('pregão de ', 'pregão ').replace(' contra ', ' × ') + (ult.em ? ` · atualizado ${diaHora(ult.em)}` : '');   // v1.4.0 — mais curto
    // v1.4.0 (E4d) — molde novo: valores compactos (sem quebrar linha), período em abas sublinhadas, mercado numa faixa sem caixas,
    // proventos em 3 números sem caixa e o botão Atualizar só com o ícone
    const curto = (v) => { const n = Number(v) || 0, a = Math.abs(n), s = n < 0 ? '−' : ''; return s + 'R$ ' + (a >= 1e6 ? br(a / 1e6, 2) + ' mi' : a >= 1e4 ? br(a / 1e3, 0) + ' mil' : a >= 1e3 ? br(a / 1e3, 1) + ' mil' : br(a, 0)); };
    const curtoU = (v) => curto(v).replace('R$', 'US$');
    const curtoS = (v, u) => (Number(v) > 0 ? '+' : '') + (u ? curtoU(v) : curto(v));
    const linhaC = (nome, c, opt = {}) => {
        if (!c?.n) return '';
        const p = c.periodos?.[per] || {};
        return `<tr class="${opt.cls || ''}"><td>${esc(nome)}${opt.sub === false ? '' : `<small>${opt.usd ? curtoU(c.valor) : curto(c.valor)}${opt.n === false ? '' : ' · ' + c.n}</small>`}</td>
          <td class="${cor(p.var)}">${pctOu(p.pct)}<small>${p.var != null ? curtoS(p.var, opt.usd) : ''}</small></td>
          <td class="${cor(c.acum_rs)}">${pctOu(c.acum_pct)}<small>${curtoS(c.acum_rs, opt.usd)}</small></td>
          <td class="${cor(c.tir)}">${c.tir != null ? br(c.tir, 1) + '%' : '—'}</td>
          <td>${c.dy_pm != null ? br(c.dy_pm, 1) + '%' : '—'}<small>${c.dy_vm != null ? br(c.dy_vm, 1) + '%' : ''}</small></td></tr>`;
    };
    el.innerHTML = `<div class="rz-card-h"><h3>Renda variável hoje</h3><button type="button" class="rd-atu" data-rd-atualizar aria-label="Atualizar a renda variável"><svg data-lucide="refresh-cw"></svg></button></div>
      <p class="rd-quando">${esc(quando)}</p>
      ${botoesPer()}
      ${mercado ? `<div class="rd-mk">${mercado}</div>` : ''}
      <table class="rd-tb"><thead><tr><th></th><th>Período</th><th title="Acumulado sobre o preço médio">Acum.</th><th>TIR</th><th title="DY 12 meses: sobre o PM e, embaixo, sobre o valor de mercado">DY</th></tr></thead><tbody>
        ${linhaC('Ações', rs.acao)}${linhaC('FIIs', rs.fii)}
        ${rs.exterior?.n ? linhaC('Exterior', rs.exterior, { usd: true }) + linhaC('em R$', rs.exterior_brl, { cls: 'rd-sub', n: false }) : ''}
        ${linhaC('Total', rs.total, { cls: 'rd-tot' })}</tbody></table>
      <div class="rd-g3"><div><small>Recebido hoje</small><b>${curto(pv.recebido_hoje)}</b></div>
        <div><small>Não recebido${pv.nao_recebido_n ? ` · ${pv.nao_recebido_n}` : ''}</small><b class="${pv.nao_recebido ? 'rd-dn' : ''}">${curto(pv.nao_recebido)}</b></div>
        <div><small>A receber 7 dias</small><b>${curto(pv.a_receber_7d)}</b></div></div>
      ${chips.length ? `<div class="rd-chips">${chips.join('')}</div>` : ''}
      <button type="button" class="rd-mais" data-rd-abrir>Ver ativo por ativo<svg data-lucide="chevron-right" style="width:16px;height:16px"></svg></button>`;
    el.querySelectorAll('[data-rd-per]').forEach(b => b.addEventListener('click', () => { per = b.dataset.rdPer; desenharCard(el); }));
    el.querySelector('[data-rd-atualizar]')?.addEventListener('click', ev => { ev.stopPropagation(); buscarRVDia(ult?.titular || null, undefined, { precoAgora: true }); });
    el.querySelector('[data-rd-abrir]')?.addEventListener('click', () => abrirRVDia(rs.acao?.n ? 'acao' : rs.fii?.n ? 'fii' : 'exterior'));
    icones();
}

// ---------------------------------------------------------------------------------------------------- tela ativo por ativo
const vp = (a) => a.periodos?.[per]?.var;
const ORD = {
    queda: ['Maior queda', (a, b) => (vp(a) ?? 1e12) - (vp(b) ?? 1e12)],
    alta: ['Maior alta', (a, b) => (vp(b) ?? -1e12) - (vp(a) ?? -1e12)],
    posicao: ['Maior posição', (a, b) => (b.valor_brl || 0) - (a.valor_brl || 0)],
    az: ['A–Z', (a, b) => String(a.codigo).localeCompare(String(b.codigo))],
    provento: ['Provento próximo', (a, b) => String(a.proximo?.data || '9999') .localeCompare(String(b.proximo?.data || '9999'))],
};
export function fecharRVDia() { document.getElementById('rz-rvdia')?.remove(); tela = null; }
export async function abrirRVDia(aba = 'acao') {
    garantirCss(); fecharRVDia();
    tela = { aba, ord: 'queda' };
    const el = document.createElement('div'); el.id = 'rz-rvdia'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="rd-top"><button type="button" data-rd-fechar aria-label="Voltar"><svg data-lucide="chevron-left"></svg></button><h2>Renda variável</h2></div>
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
    const rs = ult.resumo || {}, c = rs[tela.aba] || { n: 0 }, ext = tela.aba === 'exterior';
    const abas = [['acao', 'Ações', rs.acao?.n || 0], ['fii', 'FIIs', rs.fii?.n || 0], ['exterior', 'Exterior', rs.exterior?.n || 0]]
        .map(([k, t, n]) => `<button type="button" class="rz-chip${tela.aba === k ? ' rz-on' : ''}" data-rd-aba="${k}">${t} · ${n}</button>`).join('');
    const ords = Object.entries(ORD).map(([k, [t]]) => `<button type="button" class="rz-chip${tela.ord === k ? ' rz-on' : ''}" data-rd-ord="${k}">${t}</button>`).join('');
    const quando = (c => c[0].toUpperCase() + c.slice(1))(comparacao());   // v1.3.0
    const lista = (ult.ativos || []).filter(a => a.tipo === tela.aba).sort(ORD[tela.ord][1]);
    const dolar = Number(ult.dolar || 0);
    const linhas = lista.map(a => {
        const nr = (a.nao_recebido || [])[0], p = a.periodos?.[per] || {};
        const tags = (nr ? `<span class="rd-tg rd-n">não recebido ${dia(nr.data)}</span>` : a.proximo ? `<span class="rd-tg">paga ${dia(a.proximo.data)} · ${brl(a.proximo.valor)}</span>` : '')
            + (['confirmar', 'mudou'].includes(a.gestor) ? '<span class="rd-tg rd-ia">gestor a conferir</span>' : '');
        const q = Number(a.quantidade || 0).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
        const m = ext ? usd : brl, fs = ext ? sinalU : sinal;
        const desc = `${q} ${a.tipo === 'fii' ? 'cotas' : 'ações'} × ${a.preco != null ? m(a.preco) + ' = ' + m(a.valor) : 'sem cotação'}`
            + (ext && a.valor_brl != null ? `<span>${brl(a.valor_brl)} · PM ${usd(a.pm)}</span>` : `<span>PM ${m(a.pm)}</span>`);
        return `<div class="rd-at" role="button" tabindex="0" data-rd-con="${esc((a.contratos || [])[0] || '')}">
          <div class="rd-tx"><b>${esc(a.codigo)}</b>${tags}<span>${desc}</span></div>
          <div class="rd-vl">${p.pct != null ? `<b class="${cor(p.var)}">${pct(p.pct)}</b><span class="${cor(p.var)}">${fs(p.var)}</span>${ext && dolar ? `<span class="rd-mut">${sinal(p.var * dolar)} em R$</span>` : ''}` : '<span class="rd-mut">—</span>'}</div></div>`;
    }).join('');
    const p = c.periodos?.[per] || {}, cb = ext ? rs.exterior_brl : null, pb = cb?.periodos?.[per] || {};
    corpo(`<div class="rz-chips" style="margin-bottom:8px">${abas}</div>
      ${botoesPer()}
      <p class="rz-desc" style="margin:0 2px 8px">${esc(quando)}${ext && dolar ? ` · dólar R$ ${br(dolar, 4)}` : ''}</p>
      ${c.n ? `<div class="rd-res"><span class="rd-mut">${ext ? usd(c.valor) : brl(c.valor)} · acumulado ${pctOu(c.acum_pct)}</span><b class="${cor(p.var)}">${p.var != null ? (ext ? sinalU(p.var) : sinal(p.var)) + ' · ' + pctOu(p.pct) : '—'}</b></div>
        ${cb ? `<div class="rd-res"><span class="rd-mut">em R$ ${brl(cb.valor)} · acumulado ${pctOu(cb.acum_pct)}</span><b class="${cor(pb.var)}">${pb.var != null ? sinal(pb.var) + ' · ' + pctOu(pb.pct) : '—'}</b></div>` : ''}
        <div class="rz-chips" style="margin-bottom:8px">${ords}</div><div class="rz-card">${linhas}</div>`
        : `<div class="rz-card"><p class="rz-desc">${ext ? 'Nenhum ativo no exterior. Cadastre a conta da corretora com a moeda Dólar e lance as ações nela.' : tela.aba === 'acao' ? 'Nenhuma ação em aberto.' : 'Nenhum FII em aberto.'}</p></div>`}`);
    const raiz = document.getElementById('rz-rvdia'); if (!raiz) return;
    raiz.querySelectorAll('[data-rd-aba]').forEach(b => b.addEventListener('click', () => { tela.aba = b.dataset.rdAba; desenhar(); }));
    raiz.querySelectorAll('[data-rd-ord]').forEach(b => b.addEventListener('click', () => { tela.ord = b.dataset.rdOrd; desenhar(); }));
    raiz.querySelectorAll('[data-rd-per]').forEach(b => b.addEventListener('click', () => { per = b.dataset.rdPer; desenhar(); }));
    raiz.querySelectorAll('[data-rd-con]').forEach(r => {
        const abrir = () => { const id = r.dataset.rdCon; if (!id || typeof window.abrirFichaContrato !== 'function') return; fecharRVDia(); window.abrirFichaContrato(id); };
        r.addEventListener('click', abrir); r.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(); } });
    });
}
