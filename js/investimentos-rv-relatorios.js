// ============================================================================
// investimentos-rv-relatorios.js — Raiz Patrimônio · Ramo Investimentos · relatórios da renda variável
// Versão: 1.0.0 · 06/12/2026
//
// v1.0.0 (06/12/2026, sessão 20261206-0010-rv-relatorios, demanda 885410f9; F66 do PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.12.0, protótipos
//   PROTOTIPO_RELATORIO_DIVIDENDOS_RV v1.3.0 e PROTOTIPO_RELATORIO_CARTEIRA_INTERNA_FII v1.1.0, de acordo do Nicola 05/12 23:48 "Excelente!
//   Pode fazer", 05/12 23:55 e 06/12 00:07) — dois relatórios em tela cheia, com o filtro Pessoa:
//   · "Dividendos e cotas" (R10): Visão geral (cotação, PM, P/VP, último provento por cota, média de 12 meses, DY, rendimento sobre
//     o custo, tendência e padrão; múltiplos das ações), Por ativo (provento por cota em 24 meses por tipo, outros proventos e eventos,
//     preço médio e a cotação mês a mês), Projeção (6 meses: anunciado → orientação do gestor confirmada → média de 6 meses) e Evolução.
//   · "Carteira por dentro" (R11): a carteira pela composição dos FIIs (tipo de ativo pela CVM; indexador e FIIs de dentro pelo
//     relatório gerencial confirmado), FIIs por dentro (direto + via fundos, sem contar duas vezes) e Por fundo.
//   Dados: fn_rv_relatorio_dividendos e fn_rv_relatorio_composicao (F65). Amortização fica fora do DY e da média.
// ============================================================================
export const VERSAO = '1.0.0';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const db = () => (typeof dbAuth !== 'undefined' ? dbAuth : window.dbAuth);
const cliente = () => (typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : window.CLIENTE_ID_SUPABASE);
const icones = () => { if (typeof refrescarIcones === 'function') refrescarIcones(); else if (window.lucide) window.lucide.createIcons(); };
const br = (v, c = 2) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const pc = (v) => (v >= 0 ? '+' : '−') + br(Math.abs(v), 1) + '%';
const kbr = (v) => (Math.abs(v) >= 1e3 ? 'R$ ' + br(v / 1e3, 1) + ' mil' : 'R$ ' + br(v, 0));
const cota = (v) => br(v, Math.abs(v) < 1 ? 3 : 2);
const NOMES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const rot = (m) => NOMES[Number(m.slice(2)) - 1] + '/' + m.slice(0, 2);
const ym = (d) => String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0');
function mesesAte(base, n, depois = 0) { const out = []; for (let i = -n + 1; i <= depois; i++) out.push(ym(new Date(base.getFullYear(), base.getMonth() + i, 1))); return out; }
const mesBR = (iso) => String(iso || '').slice(0, 7).split('-').reverse().join('/');

const TP = { rend: ['Rendimento', 'var(--sprout)'], div: ['Dividendo', 'var(--pine-light)'], jcp: ['JCP', 'var(--info)'], amort: ['Amortização', 'var(--brass)'] };
const CL = { imoveis: ['Imóveis', 'var(--pine)'], cri: ['CRI', 'var(--info)'], lci: ['LCI e letras', 'var(--sage)'], cotas_fii: ['Cotas de outros FIIs', 'var(--brass)'],
    outros_fundos: ['Outros fundos', 'var(--wine-light)'], sociedades: ['Sociedades imobiliárias', 'var(--pine-light)'], caixa: ['Caixa e renda fixa', 'var(--line)'], outros: ['Outros', 'var(--muted)'] };
const IX = { ipca: ['IPCA', 'var(--pine)'], igpm: ['IGP-M', 'var(--sage)'], cdi: ['CDI', 'var(--info)'], pre: ['Pré', 'var(--brass)'], outros: ['Outros', 'var(--muted)'] };
const PALETA = ['var(--pine)', 'var(--info)', 'var(--brass)', 'var(--sage)', 'var(--sprout)', 'var(--wine-light)', 'var(--pine-light)', 'var(--muted)'];

let est = null; // { tipo, titular, titularNome, dados, aba, sel, ord, vis }

function garantirCss() {
    if (document.getElementById('rz-rvrel-css')) return;
    const s = document.createElement('style'); s.id = 'rz-rvrel-css';
    s.textContent = `#rz-rvrel{position:fixed;inset:0;z-index:80;background:var(--paper);display:flex;flex-direction:column}
#rz-rvrel .rv-top{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--card);border-bottom:1px solid var(--line)}
#rz-rvrel .rv-top h2{flex:1;margin:0;font-family:var(--font-title);font-size:var(--fs-card);color:var(--ink)}
#rz-rvrel .rv-top button{min-height:44px;min-width:44px;border:0;background:none;color:var(--pine);display:inline-flex;align-items:center;justify-content:center}
#rz-rvrel .rv-corpo{flex:1;overflow:auto;padding:12px;max-width:760px;width:100%;margin:0 auto;box-sizing:border-box}
#rz-rvrel .rv-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin-bottom:10px}
#rz-rvrel .rv-tb{width:100%;border-collapse:collapse;font-size:var(--fs-sec)}
#rz-rvrel .rv-tb th{color:var(--muted);font-weight:600;text-align:right;padding:6px 4px;border-bottom:1px solid var(--line);white-space:nowrap;cursor:pointer}
#rz-rvrel .rv-tb td{padding:7px 4px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}
#rz-rvrel .rv-tb th:first-child,#rz-rvrel .rv-tb td:first-child{text-align:left}
#rz-rvrel .rv-tb tr[data-tk]{cursor:pointer}
#rz-rvrel .rv-up{color:var(--success)}#rz-rvrel .rv-dn{color:var(--danger)}#rz-rvrel .rv-mut{color:var(--muted);font-weight:400}
#rz-rvrel .rv-row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--line);font-size:var(--fs-corpo)}
#rz-rvrel .rv-row>span{color:var(--muted)}#rz-rvrel .rv-row>b{text-align:right}
#rz-rvrel .rv-leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:var(--fs-min);color:var(--muted);margin-top:6px}
#rz-rvrel .rv-dot{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
#rz-rvrel .rv-stk{display:flex;height:12px;border-radius:6px;overflow:hidden;margin:6px 0;background:var(--tile)}
#rz-rvrel .rv-stk i{display:block;height:100%}
#rz-rvrel .rv-tag{font-size:var(--fs-min);border-radius:var(--r-pill);padding:1px 7px;background:var(--success-bg);color:var(--success);font-weight:600}
#rz-rvrel .rv-tag.rv-os{background:var(--warning-bg);color:var(--warning)}#rz-rvrel .rv-tag.rv-ir{background:var(--danger-bg);color:var(--danger)}
#rz-rvrel .rv-nota{font-size:var(--fs-min);color:var(--muted);margin-top:6px}
#rz-rvrel .rv-fund{padding:9px 0;border-top:1px solid var(--line);cursor:pointer}
#rz-rvrel .rv-fund .rv-t{display:flex;justify-content:space-between;gap:8px;font-size:var(--fs-corpo)}
#rz-rvrel .rv-k3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px}`;
    document.head.appendChild(s);
}

export function fecharRelatorioRV() { document.getElementById('rz-rvrel')?.remove(); est = null; }
export async function abrirRelatorioRV(tipo, opcoes = {}) {
    garantirCss(); fecharRelatorioRV();
    est = { tipo, titular: opcoes.titular || null, titularNome: opcoes.titularNome || null, dados: null, aba: 'A', sel: null, ord: { k: 'valor', d: -1 }, vis: 'tipo' };
    const el = document.createElement('div'); el.id = 'rz-rvrel'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="rv-top"><button type="button" data-rv-fechar aria-label="Voltar"><svg data-lucide="chevron-left"></svg></button>
        <h2>${tipo === 'composicao' ? 'Carteira por dentro' : 'Dividendos e cotas'}</h2></div><div class="rv-corpo"><div class="rz-card">${typeof rzSk === 'function' ? rzSk('linhas', 6) : ''}</div></div>`;
    document.body.appendChild(el);
    el.querySelector('[data-rv-fechar]').addEventListener('click', fecharRelatorioRV);
    icones();
    const fn = tipo === 'composicao' ? 'fn_rv_relatorio_composicao' : 'fn_rv_relatorio_dividendos';
    const { data, error } = await db().rpc(fn, { p_cliente_id: cliente(), p_titular: est.titular });
    if (!est) return;
    if (error) { corpo(`<div class="rz-card"><p class="rz-desc">${esc(error.message || 'Não consegui montar o relatório.')}</p></div>`); return; }
    est.dados = tipo === 'composicao' ? prepararComp(data || {}) : preparar(data || {});
    desenhar();
}
const corpo = (html) => { const c = document.querySelector('#rz-rvrel .rv-corpo'); if (c) { c.innerHTML = html; icones(); } };

// ---------------------------------------------------------------------------------------------------- dados derivados (R10)
function preparar(d) {
    const base = new Date(String(d.base || new Date().toISOString().slice(0, 10)) + 'T12:00:00');
    const atual = ym(base), M24 = mesesAte(base, 24, 0);
    const M12 = mesesAte(new Date(base.getFullYear(), base.getMonth() - 1, 1), 12), P12 = mesesAte(new Date(base.getFullYear(), base.getMonth() - 13, 1), 12);
    const M6 = M12.slice(-6), M3 = M12.slice(-3), PROX = mesesAte(base, 1, 5);
    const ativos = (d.ativos || []).map(a => {
        const meses = a.meses || {};
        const pago = (m) => { const t = meses[m] || {}; return (t.rend || 0) + (t.div || 0) + (t.jcp || 0); };
        const amort = (m) => (meses[m] || {}).amort || 0;
        const anun = (m) => { const t = meses[m] || {}; return (t.anun_rend || 0) + (t.anun_div || 0) + (t.anun_jcp || 0); };
        const s12 = M12.reduce((t, m) => t + pago(m), 0), sp = P12.reduce((t, m) => t + pago(m), 0);
        const v12 = M12.map(pago).filter(x => x > 0), med = v12.length ? s12 / v12.length : 0;
        const sd = v12.length ? Math.sqrt(v12.reduce((t, x) => t + (x - med) ** 2, 0) / v12.length) : 0, cv = med ? sd / med : 0;
        const ext = M12.filter(m => pago(m) > med * 1.3).length;
        const ult = [...M24].reverse().find(m => m <= atual && pago(m) > 0);
        const m3 = M3.reduce((t, m) => t + pago(m), 0) / 3;
        const v6 = M6.map(pago).filter(x => x > 0), est6 = v6.length ? v6.reduce((t, x) => t + x, 0) / v6.length : 0;
        const preco = Number(a.preco || 0), pm = Number(a.pm || 0), q = Number(a.quantidade || 0);
        const vp = a.tipo === 'fii' ? Number(a.cvm?.vp_cota || 0) : Number(a.brapi?.vp_cota || 0);
        let pvp = vp > 0 && preco > 0 ? preco / vp : null; const pvpDuvida = pvp !== null && (pvp < 0.2 || pvp > 5); if (pvpDuvida) pvp = null;
        const o = a.gestor?.valida?.orientacao || null, ate = o?.ate ? String(o.ate).slice(2, 4) + String(o.ate).slice(5, 7) : null;
        const proj = PROX.map(m => (anun(m) > 0 ? { m, v: anun(m), f: 'anun' }
            : (o && Number(o.min) > 0 && (!ate || m <= ate)) ? { m, v: (Number(o.min) + Number(o.max || o.min)) / 2, f: 'guia' } : { m, v: est6, f: 'est' }));
        const p6 = proj.reduce((t, x) => t + x.v, 0);
        return { ...a, q, pm, preco, valor: q * (preco || pm), custo: q * pm, meses, pago, amort, anun, s12, sp, med, cv, ext, ult, ultv: ult ? pago(ult) : 0,
            dy: preco ? s12 / preco * 100 : 0, yoc: pm ? s12 / pm * 100 : 0, cres: sp ? (s12 / sp - 1) * 100 : null,
            tend: m3 > med * 1.03 ? 'up' : m3 < med * 0.97 ? 'dn' : 'eq', padrao: cv < 0.06 && !ext ? 'Estável' : cv < 0.25 ? 'Oscila' : 'Irregular',
            vpm: pm && preco ? (preco / pm - 1) * 100 : 0, vp, pvp, pvpDuvida, est6, proj, dyp: preco ? p6 * 2 / preco * 100 : 0, yocp: pm ? p6 * 2 / pm * 100 : 0,
            segmento: a.tipo === 'fii' ? (a.cvm?.segmento || '—') : (a.brapi?.segmento || '—') };
    });
    return { ...d, base, atual, M24, M12, P12, PROX, ativos };
}
// R11: o payload traz cvm (tipo) e gerencial confirmado
function prepararComp(d) {
    return { ...d, ativos: (d.ativos || []).map(a => ({ ...a, codigo: String(a.codigo), q: Number(a.quantidade || 0),
        valor: Number(a.quantidade || 0) * Number(a.preco || a.pm || 0), segmento: a.segmento || '—', cvm: { tipo: a.cvm?.tipo || null }, gerencial: a.gerencial || null })) };
}

// ---------------------------------------------------------------------------------------------------- desenho
function abas() {
    const L = est.tipo === 'composicao' ? [['A', 'Minha carteira'], ['C', 'FIIs por dentro'], ['B', 'Por fundo']] : [['A', 'Visão geral'], ['B', 'Por ativo'], ['D', 'Projeção'], ['C', 'Evolução']];
    return `<div class="rv-chips">${L.map(([k, n]) => `<button type="button" class="rz-chip${est.aba === k ? ' rz-on' : ''}" data-rv-aba="${k}">${n}</button>`).join('')}
        <span class="rz-chip"><svg data-lucide="user"></svg>${esc(est.titularNome || 'Todas as pessoas')}</span></div>`;
}
function desenhar() {
    const D = est.dados; let html;
    if (!D.ativos.length) html = `<div class="rz-card"><div class="rz-empty"><p>Nenhum ${est.tipo === 'composicao' ? 'FII' : 'FII ou ação'} em aberto${est.titularNome ? ' para ' + esc(est.titularNome) : ''}.</p></div></div>`;
    else if (est.tipo === 'composicao') html = ({ A: compCarteira, B: compPorFundo, C: compFiis })[est.aba]();
    else html = ({ A: visaoGeral, B: porAtivo, C: evolucao, D: projecao })[est.aba]();
    corpo(abas() + html);
    const raiz = document.getElementById('rz-rvrel');
    raiz.querySelectorAll('[data-rv-aba]').forEach(b => b.addEventListener('click', () => { est.aba = b.dataset.rvAba; desenhar(); }));
    raiz.querySelectorAll('[data-rv-ord]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.rvOrd; est.ord = { k, d: est.ord.k === k ? -est.ord.d : -1 }; desenhar(); }));
    raiz.querySelectorAll('[data-tk]').forEach(b => b.addEventListener('click', () => {
        if (est.tipo === 'composicao') est.sel = est.sel === b.dataset.tk ? null : b.dataset.tk; else { est.sel = b.dataset.tk; est.aba = 'B'; }
        desenhar();
    }));
    raiz.querySelectorAll('[data-rv-vis]').forEach(b => b.addEventListener('click', () => { est.vis = b.dataset.rvVis; desenhar(); }));
}
const linha = (n, v) => `<div class="rv-row"><span>${n}</span><b>${v}</b></div>`;
function barras(series, labels, { media = null, alto = 140, fmt = (v) => br(v, 3) } = {}) {
    // series: [{cor, vals:[]}] empilhadas
    const W = 400, H = alto, n = labels.length, tot = labels.map((_, i) => series.reduce((t, s) => t + (s.vals[i] || 0), 0));
    const mx = Math.max(...tot, media || 0) * 1.15 || 1, bw = W / n;
    let rects = '';
    labels.forEach((l, i) => {
        let y = H;
        series.forEach(s => { const v = s.vals[i] || 0; if (!v) return; const h = v / mx * H; y -= h;
            rects += `<rect x="${i * bw + 1.5}" y="${y}" width="${Math.max(bw - 3, 1)}" height="${h}" rx="2" fill="${s.cor}"><title>${esc(rot(l))}: ${esc(fmt(v))}</title></rect>`; });
    });
    const lm = media ? `<line x1="0" x2="${W}" y1="${H - media / mx * H}" y2="${H - media / mx * H}" stroke="var(--ink)" stroke-dasharray="4 3" stroke-width="1"/>` : '';
    const tx = labels.map((l, i) => (i % 3 === 0 || n <= 8 ? `<text x="${i * bw + bw / 2}" y="${H + 15}" font-size="10" text-anchor="middle" fill="var(--muted)">${rot(l)}</text>` : '')).join('');
    return `<svg viewBox="0 0 ${W} ${H + 22}" width="100%" role="img">${rects}${lm}${tx}</svg>`;
}
const leg = (L) => `<div class="rv-leg">${L.map(([n, c]) => `<span><i class="rv-dot" style="background:${c}"></i>${n}</span>`).join('')}</div>`;

function visaoGeral() {
    const D = est.dados, A = D.ativos, tot = A.reduce((t, a) => t + a.valor, 0), cus = A.reduce((t, a) => t + a.custo, 0);
    const p12 = A.reduce((t, a) => t + a.s12 * a.q, 0), am12 = A.reduce((t, a) => t + D.M12.reduce((x, m) => x + a.amort(m), 0) * a.q, 0);
    const porTipo = (k) => A.reduce((t, a) => t + D.M12.reduce((x, m) => x + ((a.meses[m] || {})[k] || 0), 0) * a.q, 0);
    const ini = '20' + D.M12[0].slice(0, 2) + '-' + D.M12[0].slice(2) + '-01';
    const ev12 = A.reduce((t, a) => t + (a.eventos || []).filter(e => e.tipo !== 'amortizacao' && String(e.data) >= ini).length, 0);
    const ord = est.ord, lin = [...A].sort((x, y) => (typeof x[ord.k] === 'string' ? ord.d * -String(x[ord.k]).localeCompare(String(y[ord.k])) : ord.d * ((x[ord.k] ?? -1e9) - (y[ord.k] ?? -1e9))) || x.codigo.localeCompare(y.codigo));
    const th = (k, n) => `<th data-rv-ord="${k}">${n}${ord.k === k ? (ord.d < 0 ? ' ▾' : ' ▴') : ''}</th>`;
    const tag = (s) => `<span class="rv-tag${s === 'Oscila' ? ' rv-os' : s === 'Irregular' ? ' rv-ir' : ''}">${s}</span>`;
    const fiis = A.filter(a => a.tipo === 'fii'), acoes = A.filter(a => a.tipo === 'acao');
    const duvidas = A.filter(a => a.pvpDuvida).map(a => a.codigo), semPreco = A.filter(a => !a.preco).map(a => a.codigo);
    const tabela = `<table class="rv-tb"><tr>${th('codigo', 'Ativo')}${th('preco', 'Cotação')}${th('pm', 'PM')}${th('vpm', '× PM')}${th('pvp', 'P/VP')}${th('ultv', 'Último')}${th('med', 'Média 12m')}${th('dy', 'DY 12m')}${th('yoc', 'YoC')}${th('cres', '12m × ant.')}<th>Tend.</th><th>Padrão</th></tr>
        ${lin.map(a => `<tr data-tk="${esc(a.codigo)}"><td><b>${esc(a.codigo)}</b><br><span class="rv-mut">${esc(a.segmento)}</span></td><td>${a.preco ? br(a.preco) : '—'}</td><td>${br(a.pm)}</td>
        <td class="${a.vpm < 0 ? 'rv-dn' : 'rv-up'}">${a.preco ? pc(a.vpm) : '—'}</td><td class="${a.pvp && a.pvp < 0.95 ? 'rv-up' : a.pvp && a.pvp > 1.05 ? 'rv-dn' : ''}">${a.pvp ? br(a.pvp) : '—'}</td>
        <td>${a.ultv ? cota(a.ultv) : '—'}</td><td>${a.med ? cota(a.med) : '—'}</td>
        <td><b>${a.preco ? br(a.dy, 1) + '%' : '—'}</b></td><td>${br(a.yoc, 1)}%</td><td class="${a.cres == null ? '' : a.cres < 0 ? 'rv-dn' : 'rv-up'}">${a.cres == null ? '—' : pc(a.cres)}</td>
        <td class="${a.tend === 'up' ? 'rv-up' : a.tend === 'dn' ? 'rv-dn' : 'rv-mut'}">${a.med ? (a.tend === 'up' ? '▲' : a.tend === 'dn' ? '▼' : '=') : '—'}</td><td>${a.med ? tag(a.padrao) : '—'}</td></tr>`).join('')}</table>`;
    const f1 = (v, s = '') => (v == null ? '—' : br(v, 1) + s);
    const mult = acoes.length ? `<div class="rz-card" style="overflow-x:auto"><div class="rz-card-h"><h3>Ações · múltiplos</h3></div>
        <table class="rv-tb"><tr><th>Ação</th><th>Cotação</th><th>P/L</th><th>P/VP</th><th>DY</th><th>ROE</th><th>EV/EBITDA</th></tr>
        ${acoes.map(a => { const m = a.brapi?.multiplos || {};
            return `<tr data-tk="${esc(a.codigo)}"><td><b>${esc(a.codigo)}</b><br><span class="rv-mut">${esc(a.segmento)}</span></td><td>${a.preco ? br(a.preco) : '—'}</td><td>${f1(m.pl)}</td><td>${m.pvp == null ? '—' : br(m.pvp)}</td>
            <td>${m.dy == null ? '—' : br(m.dy < 1 ? m.dy * 100 : m.dy, 1) + '%'}</td><td>${f1(m.roe, '%')}</td><td>${f1(m.ev_ebitda)}</td></tr>`; }).join('')}</table>
        <p class="rv-nota">Fonte: brapi (fundamentos de ${esc(mesBR(acoes[0]?.brapi?.competencia))}). JCP é bruto, com 15% de IR na fonte.</p></div>` : '';
    const dot = (c) => `<i class="rv-dot" style="background:${c}"></i>`;
    return `<div class="rz-card"><div class="rz-card-h"><h3>Carteira de renda variável</h3></div><p class="rz-desc">${fiis.length} FIIs${acoes.length ? ' · ' + acoes.length + ' ações' : ''} · proventos de ${rot(D.M12[0])} a ${rot(D.M12[11])}</p>
        <div class="rz-kpis"><div class="rz-kpi"><small>Valor de mercado</small><b>${kbr(tot)}</b></div><div class="rz-kpi"><small>Proventos 12 meses</small><b>${kbr(p12)}</b></div>
        <div class="rz-kpi"><small>DY 12m da carteira</small><b>${br(tot ? p12 / tot * 100 : 0, 1)}%</b></div><div class="rz-kpi"><small>Rendimento sobre o custo</small><b>${br(cus ? p12 / cus * 100 : 0, 1)}%</b></div></div>
        <p class="rv-nota">Custo da posição ${kbr(cus)}. Proventos com as cotas de hoje.</p></div>
      <div class="rz-card"><div class="rz-card-h"><h3>Proventos de 12 meses por tipo</h3></div>
        ${linha(dot(TP.rend[1]) + 'Rendimentos (FIIs)', kbr(porTipo('rend')) + ' <span class="rv-mut">· isento · entra no DY</span>')}
        ${linha(dot(TP.div[1]) + 'Dividendos (ações)', acoes.length ? kbr(porTipo('div')) : '—')}
        ${linha(dot(TP.jcp[1]) + 'JCP (ações)', acoes.length ? kbr(porTipo('jcp')) + ' <span class="rv-mut">· bruto</span>' : '—')}
        ${linha(dot(TP.amort[1]) + 'Amortização', kbr(am12) + ' <span class="rv-mut">· devolve capital · fora do DY</span>')}
        ${linha(dot('var(--line)') + 'Eventos sem dinheiro', ev12 + ' <span class="rv-mut">· bonificação, desdobramento, subscrição</span>')}</div>
      <div class="rz-card" style="overflow-x:auto"><div class="rz-card-h"><h3>Por ativo</h3></div><p class="rz-desc">Toque no título para ordenar e na linha para abrir o ativo</p>${tabela}
        <p class="rv-nota">Último = último provento pago por cota. DY = 12 meses ÷ cotação. YoC = 12 meses ÷ preço médio. P/VP = cotação ÷ valor patrimonial da cota (informe mensal do fundo na CVM; ações pela brapi); verde abaixo de 0,95, vermelho acima de 1,05. Tendência = média dos últimos 3 meses contra a de 12. Os proventos vêm do financeiro de cada ativo, desde que você tem o ativo.</p></div>
      ${mult}
      ${duvidas.length || semPreco.length ? `<div class="rz-card"><p class="rz-desc">${duvidas.length ? 'P/VP a conferir (valor patrimonial fora do esperado no informe da CVM): ' + esc(duvidas.join(', ')) + '. ' : ''}${semPreco.length ? 'Sem cotação na brapi: ' + esc(semPreco.join(', ')) + '.' : ''}</p></div>` : ''}`;
}
function porAtivo() {
    const D = est.dados, A = [...D.ativos].sort((x, y) => x.codigo.localeCompare(y.codigo));
    if (!est.sel || !A.find(a => a.codigo === est.sel)) est.sel = D.ativos[0].codigo;
    const a = A.find(x => x.codigo === est.sel), ms = D.M24, mm = (m) => a.meses[m] || {};
    const sr = [{ cor: TP.rend[1], vals: ms.map(m => mm(m).rend || 0) }, { cor: TP.div[1], vals: ms.map(m => mm(m).div || 0) }, { cor: TP.jcp[1], vals: ms.map(m => mm(m).jcp || 0) },
        { cor: 'var(--warning)', vals: ms.map(m => a.anun(m)) }, { cor: TP.amort[1], vals: ms.map(m => a.amort(m) + (mm(m).anun_amort || 0)) }];
    const am = Object.entries(a.meses).filter(([, t]) => t.amort || t.anun_amort).map(([m, t]) => ({ k: '20' + m.slice(0, 2) + '-' + m.slice(2), mes: true, t: 'Amortização',
        d: `R$ ${br(t.amort || t.anun_amort, 4)}/cota${t.anun_amort ? ' · anunciada' : ''} · reduz o PM` }));
    const NE = { bonificacao: 'Bonificação', desdobramento: 'Desdobramento', grupamento: 'Grupamento', subscricao: 'Subscrição' };
    const ev = (a.eventos || []).filter(e => e.tipo !== 'amortizacao').map(e => ({ k: String(e.data), t: NE[e.tipo] || e.tipo,
        d: e.tipo === 'desdobramento' || e.tipo === 'grupamento' ? `fator ${br(e.fator, 0)}` : `${br(e.quantidade, 0)} cotas${e.preco ? ' a R$ ' + br(e.preco) : ''}${e.tipo === 'bonificacao' ? ' · sem dinheiro' : ''}` }));
    const outros = [...am, ...ev].sort((x, y) => y.k.localeCompare(x.k));
    const h = a.historico || [];
    let cotaSvg = '<p class="rz-desc">Sem histórico de cotação ainda.</p>';
    if (h.length > 1) {
        const W = 400, H = 120, ps = h.map(x => Number(x.preco)), mn = Math.min(...ps, a.pm || ps[0]) * 0.95, mx = Math.max(...ps, a.pm || ps[0]) * 1.05, y = (v) => H - (v - mn) / (mx - mn) * H;
        cotaSvg = `<svg viewBox="0 0 ${W} ${H + 22}" width="100%" role="img"><polyline fill="none" stroke="var(--pine)" stroke-width="2" points="${ps.map((p, i) => `${i * W / (ps.length - 1)},${y(p)}`).join(' ')}"/>
        ${a.pm ? `<line x1="0" x2="${W}" y1="${y(a.pm)}" y2="${y(a.pm)}" stroke="var(--danger)" stroke-dasharray="4 3"/><text x="${W - 2}" y="${y(a.pm) - 4}" font-size="10" text-anchor="end" fill="var(--danger)">PM R$ ${br(a.pm)}</text>` : ''}
        ${h.map((x, i) => (i % 3 === 0 ? `<text x="${i * W / (h.length - 1)}" y="${H + 15}" font-size="10" text-anchor="middle" fill="var(--muted)">${rot(x.m)}</text>` : '')).join('')}</svg>`;
    }
    const v12 = D.M12.map(a.pago).filter(x => x > 0);
    return `<div class="rv-chips">${A.map(x => `<button type="button" class="rz-chip${x.codigo === a.codigo ? ' rz-on' : ''}" data-tk="${esc(x.codigo)}">${esc(x.codigo)}</button>`).join('')}</div>
      <div class="rz-card"><div class="rz-card-h"><h3>${esc(a.codigo)} · provento por cota</h3></div><p class="rz-desc">${esc(a.segmento)} · ${rot(ms[0])} a ${rot(ms[ms.length - 1])} · tracejado = média de 12 meses</p>
        ${barras(sr, ms, { media: a.med, fmt: (v) => 'R$ ' + br(v, 4) })}
        ${leg([[a.tipo === 'fii' ? 'rendimento' : 'dividendo', a.tipo === 'fii' ? TP.rend[1] : TP.div[1]], ...(a.tipo === 'acao' ? [['JCP', TP.jcp[1]]] : []), ['anunciado', 'var(--warning)'], ['amortização (fora da média e do DY)', TP.amort[1]]])}
        ${linha('Último pago', a.ult ? `R$ ${br(a.ultv, 4)} · ${rot(a.ult)}` : '—')}${linha('Média de 12 meses', a.med ? 'R$ ' + br(a.med, 4) : '—')}
        ${linha('Soma 12m × 12m anteriores', a.cres == null ? (a.s12 ? 'R$ ' + br(a.s12) : '—') : `R$ ${br(a.s12)} × R$ ${br(a.sp)} (${pc(a.cres)})`)}
        ${v12.length ? linha('Mínimo e máximo em 12m', `R$ ${br(Math.min(...v12), 4)} – R$ ${br(Math.max(...v12), 4)}`) : ''}
        ${linha('Pagamentos extraordinários', a.ext ? a.ext + ' em 12 meses' : 'nenhum')}${linha('Padrão', a.med ? a.padrao : '—')}</div>
      <div class="rz-card"><div class="rz-card-h"><h3>Outros proventos e eventos</h3></div><p class="rz-desc">O que não é provento do mês</p>
        ${outros.length ? outros.map(e => linha(`${e.mes ? rot(e.k.slice(2, 4) + e.k.slice(5, 7)) : e.k.split('-').reverse().join('/')} · <b style="color:var(--ink)">${esc(e.t)}</b>`, `<span class="rv-mut">${esc(e.d)}</span>`)).join('') : '<p class="rz-desc">Nenhum em 24 meses.</p>'}</div>
      <div class="rz-card"><div class="rz-card-h"><h3>Seu preço médio</h3></div><p class="rz-desc">${br(a.q, 0)} ${a.tipo === 'fii' ? 'cotas' : 'ações'}</p>
        ${linha('Preço médio', 'R$ ' + br(a.pm))}${a.vp ? linha('Valor patrimonial', `R$ ${br(a.vp)}${a.pvp ? ' · P/VP ' + br(a.pvp) : ' · a conferir'}`) : ''}
        ${linha('Custo da posição', kbr(a.custo))}${a.preco ? linha('Valor hoje', `${kbr(a.valor)} · <span class="${a.vpm < 0 ? 'rv-dn' : 'rv-up'}">${pc(a.vpm)}</span>`) : ''}
        ${a.ultv && a.pm ? linha('Último provento sobre o PM', br(a.ultv / a.pm * 100, 2) + '% ao mês') : ''}${linha('Rendimento sobre o custo 12m', br(a.yoc, 1) + '%')}
        ${a.preco && a.med ? (a.vpm < 0 ? linha('Queda coberta por proventos em', Math.ceil((a.pm - a.preco) / a.med) + ' meses') : linha('Ganho sobre o PM equivale a', br((a.preco - a.pm) / a.med, 0) + ' meses de provento')) : ''}</div>
      <div class="rz-card"><div class="rz-card-h"><h3>Cotação mês a mês</h3></div><p class="rz-desc">Fechamento de cada mês (brapi) e o seu preço médio</p>${cotaSvg}
        ${a.preco ? linha('Cotação hoje', `R$ ${br(a.preco)} · ${pc(a.vpm)} contra o PM`) : ''}${a.preco ? linha('DY 12m sobre a cotação de hoje', br(a.dy, 1) + '%') : ''}</div>`;
}
function projecao() {
    const D = est.dados, A = D.ativos, COR = { anun: 'var(--pine)', guia: 'var(--sprout)', est: 'var(--line)' };
    const series = ['anun', 'guia', 'est'].map(f => ({ cor: COR[f], vals: D.PROX.map((m, j) => A.reduce((t, a) => t + (a.proj[j].f === f ? a.proj[j].v * a.q : 0), 0)) }));
    const soma = series.reduce((t, s) => t + s.vals.reduce((x, y) => x + y, 0), 0), cus = A.reduce((t, a) => t + a.custo, 0), val = A.reduce((t, a) => t + a.valor, 0);
    const amAn = A.filter(a => D.PROX.some(m => (a.meses[m] || {}).anun_amort));
    const confirmados = A.filter(a => a.gestor?.valida?.orientacao?.min).length, pendentes = A.filter(a => ['confirmar', 'mudou'].includes(a.gestor?.estado)).map(a => a.codigo);
    return `<div class="rz-card"><div class="rz-card-h"><h3>Proventos previstos · 6 meses</h3></div><p class="rz-desc">Com as cotas de hoje · a cor diz de onde veio o valor</p>
        ${barras(series, D.PROX, { fmt: (v) => 'R$ ' + br(v, 0) })}${leg([['anunciado oficialmente', COR.anun], ['orientação do gestor confirmada', COR.guia], ['estimativa (média de 6 meses)', COR.est]])}
        ${amAn.map(a => linha(`+ Amortização anunciada ${esc(a.codigo)}`, kbr(D.PROX.reduce((t, m) => t + ((a.meses[m] || {}).anun_amort || 0), 0) * a.q))).join('')}
        ${linha('Total previsto em 6 meses (sem amortização)', 'R$ ' + br(soma, 0))}${linha('Anualizado sobre o custo · sobre o valor', `${br(cus ? soma * 2 / cus * 100 : 0, 1)}% · ${br(val ? soma * 2 / val * 100 : 0, 1)}%`)}
        <p class="rv-nota">Orientação do gestor confirmada em ${confirmados} ${confirmados === 1 ? 'fundo' : 'fundos'}.${pendentes.length ? ' Para confirmar no card "Gestor e estrutura" do FII: ' + esc(pendentes.join(', ')) + '.' : ''}</p></div>
      <div class="rz-card" style="overflow-x:auto"><div class="rz-card-h"><h3>Por ativo</h3></div><p class="rz-desc">Valor por cota previsto e a fonte de cada um</p>
        <table class="rv-tb"><tr><th>Ativo</th><th>PM</th>${D.PROX.map(m => `<th>${rot(m)}</th>`).join('')}<th>YoC prev.</th><th>DY prev.</th></tr>
        ${[...A].sort((x, y) => y.yocp - x.yocp).map(a => { const o = a.gestor?.valida?.orientacao;
            return `<tr data-tk="${esc(a.codigo)}"><td><b>${esc(a.codigo)}</b>${o && o.min ? `<br><span class="rv-mut">gestor: ${br(o.min)}${o.max && Number(o.max) !== Number(o.min) ? '–' + br(o.max) : ''}${o.ate ? ' até ' + String(o.ate).slice(5, 7) + '/' + String(o.ate).slice(2, 4) : ''}</span>` : ''}</td><td>${br(a.pm)}</td>
            ${a.proj.map(p => `<td style="color:${p.f === 'est' ? 'var(--muted)' : p.f === 'anun' ? 'var(--pine)' : 'var(--success)'};font-weight:${p.f === 'anun' ? 700 : 400}">${p.v ? cota(p.v) : '—'}</td>`).join('')}
            <td><b>${br(a.yocp, 1)}%</b></td><td>${a.preco ? br(a.dyp, 1) + '%' : '—'}</td></tr>`; }).join('')}</table>
        <p class="rv-nota">Ordem: anunciado oficialmente → orientação do gestor (relatório gerencial confirmado, meio da faixa) → média dos últimos 6 meses. YoC e DY previstos = 6 meses × 2.</p></div>`;
}
function evolucao() {
    const D = est.dados, A = D.ativos;
    const sr = [{ cor: TP.rend[1], vals: D.M24.map(m => A.reduce((t, a) => t + a.pago(m) * a.q, 0)) }, { cor: TP.amort[1], vals: D.M24.map(m => A.reduce((t, a) => t + a.amort(m) * a.q, 0)) }];
    const v12 = D.M12.reduce((t, m) => t + A.reduce((x, a) => x + a.pago(m) * a.q, 0), 0), vp = D.P12.reduce((t, m) => t + A.reduce((x, a) => x + a.pago(m) * a.q, 0), 0);
    const seg = {}; A.forEach(a => { const s = seg[a.segmento] = seg[a.segmento] || { v: 0, p: 0, n: 0 }; s.v += a.valor; s.p += a.s12 * a.q; s.n++; });
    return `<div class="rz-card"><div class="rz-card-h"><h3>Proventos da carteira por mês</h3></div><p class="rz-desc">Provento por cota de cada mês × cotas de hoje · tracejado = média de 12 meses</p>
        ${barras(sr, D.M24, { media: v12 / 12, fmt: (v) => 'R$ ' + br(v, 0) })}${leg([['proventos', TP.rend[1]], ['amortização (fora da média)', TP.amort[1]]])}
        ${linha('Média mensal 12m', 'R$ ' + br(v12 / 12, 0))}${linha('12 meses × 12 anteriores', vp ? `<span class="${v12 >= vp ? 'rv-up' : 'rv-dn'}">${pc((v12 / vp - 1) * 100)}</span>` : '—')}</div>
      <div class="rz-card"><div class="rz-card-h"><h3>DY por segmento</h3></div><p class="rz-desc">12 meses sobre o valor de hoje · segmento informado à CVM</p>
        ${Object.entries(seg).sort((x, y) => (y[1].v ? y[1].p / y[1].v : 0) - (x[1].v ? x[1].p / x[1].v : 0)).map(([s, o]) => linha(`${esc(s)} · ${o.n}`, `${br(o.v ? o.p / o.v * 100 : 0, 1)}% <span class="rv-mut">· ${kbr(o.v)}</span>`)).join('')}</div>`;
}

// ---------------------------------------------------------------------------------------------------- R11 · carteira por dentro
const stk = (ent, P, base) => `<div class="rv-stk">${ent.map(([k, v]) => `<i style="width:${v / base * 100}%;background:${(P[k] || [k, 'var(--muted)'])[1]}" title="${esc((P[k] || [k])[0])}"></i>`).join('')}</div>`;
function soma(f) {
    const o = {};
    est.dados.ativos.forEach(a => { const c = f(a); if (!c) return; Object.entries(c).forEach(([k, v]) => { if (Number(v) > 0) o[k] = (o[k] || 0) + Number(v) / 100 * a.valor; }); });
    return Object.entries(o).sort((x, y) => y[1] - x[1]);
}
function indexadorDe(a) {
    const g = a.gerencial; if (!g) return null; const t = a.cvm?.tipo || {}; const o = {};
    const add = (k, v) => { if (v > 0) o[IX[k] ? k : 'outros'] = (o[IX[k] ? k : 'outros'] || 0) + v; };
    const cri = (t.cri || 0) + (t.lci || 0), im = (t.imoveis || 0) + (t.sociedades || 0);
    if (g.indexador) Object.entries(g.indexador).forEach(([k, v]) => add(k, cri * Number(v || 0) / 100));
    if (g.alugueis) Object.entries(g.alugueis).forEach(([k, v]) => add(k, im * Number(v || 0) / 100));
    return Object.keys(o).length ? o : null;
}
function compCarteira() {
    const A = est.dados.ativos, tot = A.reduce((t, a) => t + a.valor, 0);
    const f = est.vis === 'idx' ? indexadorDe : est.vis === 'seg' ? (a) => ({ [a.segmento || 'Sem segmento']: 100 }) : (a) => a.cvm?.tipo;
    const ent = soma(f), base = ent.reduce((t, [, v]) => t + v, 0) || 1;
    const pal = est.vis === 'idx' ? IX : est.vis === 'seg' ? Object.fromEntries(ent.map(([k], i) => [k, [k, PALETA[i % PALETA.length]]])) : CL;
    const cobre = A.filter(a => f(a)).reduce((t, a) => t + a.valor, 0);
    const tipo = soma(a => a.cvm?.tipo), tb = tipo.reduce((t, [, v]) => t + v, 0) || 1, g = (ks) => tipo.filter(([k]) => ks.includes(k)).reduce((t, [, v]) => t + v, 0) / tb * 100;
    const nota = est.vis === 'idx' ? `Pelo relatório gerencial confirmado: CRI e letras pelo indexador; imóveis pelo índice de reajuste dos aluguéis. Cobre ${br(tot ? cobre / tot * 100 : 0, 0)}% da carteira; os outros fundos ainda não têm leitura confirmada.`
        : est.vis === 'seg' ? 'Segmento de atuação que cada fundo informa à CVM.' : `Tipo de ativo do informe mensal de cada fundo na CVM. Cobre ${br(tot ? cobre / tot * 100 : 0, 0)}% da carteira.`;
    return `<div class="rz-card"><div class="rz-card-h"><h3>Minha carteira por dentro</h3></div><p class="rz-desc">${A.length} FIIs · ${kbr(tot)} · cada fundo pesa pelo valor que você tem nele</p>
        <div class="rv-k3"><div class="rz-kpi"><small>Imóveis</small><b>${br(g(['imoveis', 'sociedades']), 1)}%</b></div>
        <div class="rz-kpi"><small>CRI e letras</small><b>${br(g(['cri', 'lci']), 1)}%</b></div><div class="rz-kpi"><small>Cotas de FII</small><b>${br(g(['cotas_fii']), 1)}%</b></div></div></div>
      <div class="rz-card"><div class="rz-seg">${[['tipo', 'Tipo de ativo'], ['idx', 'Indexador'], ['seg', 'Segmento']].map(([k, n]) => `<button type="button" class="${est.vis === k ? 'rz-on' : ''}" data-rv-vis="${k}">${n}</button>`).join('')}</div>
        ${ent.length ? stk(ent, pal, base) + ent.map(([k, v]) => linha(`<i class="rv-dot" style="background:${(pal[k] || [k, 'var(--muted)'])[1]}"></i>${esc((pal[k] || [k])[0])}`, `${br(v / base * 100, 1)}% <span class="rv-mut">· ${kbr(v)}</span>`)).join('') : '<p class="rz-desc">Sem dado ainda.</p>'}
        <p class="rv-nota">${nota}</p></div>`;
}
function compFiis() {
    const A = est.dados.ativos, tot = A.reduce((t, a) => t + a.valor, 0), o = {};
    const add = (k, f, v, via) => { const x = o[k] = o[k] || { d: 0, i: 0, via: new Set() }; x[f] += v; if (via) x.via.add(via); };
    A.forEach(a => {
        const fiis = a.gerencial?.fiis || [], pctFii = fiis.reduce((t, x) => t + Number(x.pct || 0), 0);
        add(a.codigo, 'd', a.valor * (fiis.length ? Math.max(0, 1 - pctFii / 100) : 1));
        fiis.forEach(x => add(String(x.codigo).toUpperCase(), 'i', a.valor * Number(x.pct || 0) / 100, a.codigo));
    });
    const L = Object.entries(o).map(([k, v]) => ({ k, ...v, t: v.d + v.i })).sort((x, y) => y.t - x.t);
    const sob = L.filter(x => (x.d > 0 && x.i > 0) || x.via.size > 1), abertos = A.filter(a => (a.gerencial?.fiis || []).length).map(a => a.codigo);
    const fofs = A.filter(a => (a.cvm?.tipo?.cotas_fii || 0) > 50 && !(a.gerencial?.fiis || []).length).map(a => a.codigo);
    const topo = L[0]?.t || 1;
    return `<div class="rz-card"><div class="rz-card-h"><h3>FIIs por dentro</h3></div><p class="rz-desc">Cada FII somado: o que você tem direto + a sua parte dentro dos fundos de fundos</p>
        <div class="rz-kpis"><div class="rz-kpi"><small>FIIs diferentes</small><b>${L.length}</b></div><div class="rz-kpi"><small>Em mais de um lugar</small><b>${sob.length}</b></div></div>
        <p class="rv-nota">${abertos.length ? 'Abertos pelo relatório gerencial confirmado: ' + esc(abertos.join(', ')) + '.' : 'Nenhum fundo de fundos aberto ainda.'}${fofs.length ? ' Fundos de fundos sem leitura confirmada: ' + esc(fofs.join(', ')) + '.' : ''}</p></div>
      <div class="rz-card"><p class="rz-desc">Ordem pela exposição total · <span style="color:var(--pine)">■</span> direto <span style="color:var(--brass)">■</span> via fundos</p>
        ${L.slice(0, 40).map(x => `<div class="rv-fund" style="cursor:default"><div class="rv-t"><b>${esc(x.k)}${(x.d > 0 && x.i > 0) || x.via.size > 1 ? ' <span class="rv-tag rv-ir">sobreposição</span>' : ''}</b><span>${kbr(x.t)} · ${br(tot ? x.t / tot * 100 : 0, 1)}%</span></div>
        <div class="rv-stk" style="height:8px"><i style="width:${x.d / topo * 100}%;background:var(--pine)"></i><i style="width:${x.i / topo * 100}%;background:var(--brass)"></i></div>
        <div class="rv-nota" style="margin-top:0">${x.d ? 'direto ' + kbr(x.d) : ''}${x.d && x.i ? ' · ' : ''}${x.i ? 'via ' + esc([...x.via].join(', ')) + ' ' + kbr(x.i) : ''}</div></div>`).join('')}
        <p class="rv-nota">Nos fundos de fundos abertos, o "direto" é só o que eles têm fora de cotas de FII; as cotas aparecem em cada FII, sem contar duas vezes.</p></div>`;
}
function compPorFundo() {
    const A = [...est.dados.ativos].sort((x, y) => y.valor - x.valor), tot = A.reduce((t, a) => t + a.valor, 0);
    const lista = (o) => Object.entries(o).filter(([, v]) => Number(v) > 0).map(([k, v]) => `${(IX[k] || [k])[0]} ${br(v, 0)}%`).join(' · ');
    return `<div class="rz-card"><div class="rz-card-h"><h3>Composição de cada fundo</h3></div><p class="rz-desc">Ordem pelo valor que você tem · toque para abrir</p>
        ${A.map(a => {
            const e = Object.entries(a.cvm?.tipo || {}).sort((x, y) => y[1] - x[1]), g = a.gerencial, ab = est.sel === a.codigo;
            let det = '';
            if (ab) {
                det = e.map(([k, v]) => linha(`<i class="rv-dot" style="background:${(CL[k] || [k, 'var(--muted)'])[1]}"></i>${esc((CL[k] || [k])[0])}`, `${br(v, 1)}% <span class="rv-mut">· seu ${kbr(v / 100 * a.valor)}</span>`)).join('');
                if (g?.alugueis && lista(g.alugueis)) det += linha('Aluguéis por índice', lista(g.alugueis));
                if (g?.indexador && lista(g.indexador)) det += linha('Crédito por indexador', lista(g.indexador));
                if ((g?.fiis || []).length) det += `<div class="rv-nota" style="font-weight:600;color:var(--ink)">FIIs dentro do ${esc(a.codigo)}</div>`
                    + g.fiis.map(f => linha(`${esc(f.codigo)}${est.dados.ativos.some(x => x.codigo === String(f.codigo).toUpperCase()) ? ' <span class="rv-tag rv-ir">você tem direto</span>' : ''}`, `${br(f.pct, 1)}% <span class="rv-mut">· seu ${kbr(a.valor * f.pct / 100)}</span>`)).join('');
                det += `<p class="rv-nota">CVM ${esc(mesBR(a.cvm_competencia) || '—')} · ${g ? 'relatório gerencial de ' + esc(mesBR(a.gerencial_competencia)) + ' confirmado' : 'relatório gerencial não confirmado'}</p>`;
            }
            return `<div class="rv-fund" data-tk="${esc(a.codigo)}"><div class="rv-t"><b>${esc(a.codigo)} <span class="rv-mut">· ${esc(a.segmento)}</span></b><span>${kbr(a.valor)} · ${br(tot ? a.valor / tot * 100 : 0, 1)}%</span></div>
            ${e.length ? stk(e, CL, 100) : '<p class="rv-nota">Sem informe da CVM.</p>'}${det}</div>`;
        }).join('')}
        ${leg(Object.values(CL))}</div>`;
}
export const _interno = { preparar, prepararComp };
