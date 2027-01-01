// ============================================================================
// relatorio-provento-cota.js — Raiz Patrimônio · relatório "Provento por cota" (ramo Investimentos)
// Versão: 1.0.0 · 01/01/2027
//
// v1.0.0 (01/01/2027, sessão 20270101-1114-provento-cota, demanda 885410f9; FICHA_RELATORIO_PROVENTO_POR_COTA_RAIZ v1.5.0 e
//   PROTOTIPO_RELATORIO_PROVENTO_POR_COTA_RAIZ v1.5.0, de acordo do Nicola 01/01 12:37) — criação. Quanto cada FII e ação em carteira paga
//   por cota, mês a mês e ano a ano, contra IPCA e CDI, com a situação pelos últimos 12 meses fechados × 12 anteriores.
//   Situação, variações, índices e projeção do gestor vêm prontos de fn_rv_relatorio_dividendos (bloco por_cota); aqui só o desenho.
// ============================================================================
import { rzMostrarBloqueio } from './comum-licenca.js';
import { rzToast } from './raiz-ui.js';
import RaizDevice from './raiz-device.js';

export const VERSAO = '1.0.0';
const CODIGO = 'relatorios.provento_cota', NOME = 'Provento por cota';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const db = () => (typeof dbAuth !== 'undefined' ? dbAuth : window.dbAuth);
const cliente = () => (typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : window.CLIENTE_ID_SUPABASE);
const empresa = () => (typeof CONFIG_CLIENTE === 'object' && CONFIG_CLIENTE?.nomeEmpresa) || 'Empresa'; // eslint-disable-line no-undef
const quem = () => (typeof socioLogado === 'string' && socioLogado) || ''; // eslint-disable-line no-undef
const icones = () => { if (typeof refrescarIcones === 'function') refrescarIcones(); else if (window.lucide) window.lucide.createIcons(); }; // eslint-disable-line no-undef

const N = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const br = (v, c = 2) => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const rs = v => (v < 0 ? '−' : '') + 'R$ ' + br(Math.abs(v));
const ct = v => (v == null ? '—' : br(v, v < 1 ? 3 : 2));
const cb = v => (v >= .2 ? br(v, 2) : br(v, 3).replace(/0$/, ''));
const pc = v => (v == null ? '—' : (Math.abs(v) < .05 ? '' : v > 0 ? '+' : '−') + br(Math.abs(v), 1) + '%');
const cl = v => (v == null ? 'mu' : v >= .05 ? 'up' : v <= -.05 ? 'dn' : 'mu');
const rot = m => N[+m.slice(5, 7) - 1] + '/' + m.slice(2, 4);
const dma = s => String(s || '').slice(0, 10).split('-').reverse().join('/');
const add = (m, k) => { let y = +m.slice(0, 4), x = +m.slice(5) - 1 + k; y += Math.floor(x / 12); x = ((x % 12) + 12) % 12; return y + '-' + String(x + 1).padStart(2, '0'); };
const seq = (a, n) => Array.from({ length: n }, (_, i) => add(a, i));
const soma = a => a.reduce((t, x) => t + x, 0);
const med = l => { const a = [...l].sort((x, y) => x - y), n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : null; };
const ult = (o, f = () => true) => Object.keys(o).filter(f).sort().pop() || null;

const SIT = { crescente: 'cr', estavel: 'es', queda: 'qu', sem: 'ir', curto: 'cu' };
const ST = { cr: 'Crescente', es: 'Estável', qu: 'Em queda', ir: 'Sem provento', cu: 'Histórico curto' };
const tag = s => `<span class="st ${s}">${ST[s]}</span>`;

let E = null; // { t, v, f, a, b, titular, titularNome, D }

const CSS = `
#rz-pvc{position:fixed;inset:0;z-index:80;background:var(--paper);color:var(--ink);display:flex;flex-direction:column;font-size:var(--fs-corpo);font-variant-numeric:tabular-nums lining-nums}
#rz-pvc *{box-sizing:border-box;min-width:0}
#rz-pvc h1,#rz-pvc h2,#rz-pvc h3{font-family:var(--font-title);margin:0;color:var(--ink)}
#rz-pvc .pv-top{display:flex;align-items:center;gap:4px;background:var(--card);border-bottom:1px solid var(--line);padding:4px 8px}
#rz-pvc .pv-top button{border:0;background:none;min-width:44px;min-height:44px;color:var(--pine);display:inline-flex;align-items:center;justify-content:center}
#rz-pvc .pv-top svg{width:22px;height:22px}
#rz-pvc .pv-top h1{font-size:var(--fs-tela);flex:1}
#rz-pvc .pv-rola{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}
#rz-pvc .pv-corpo{padding:12px;max-width:760px;width:100%;margin:0 auto}
#rz-pvc .pv-cab,#rz-pvc .pv-pe{display:none}
#rz-pvc .chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
#rz-pvc .cd{background:var(--card);border-radius:14px;padding:14px;margin-bottom:12px}#rz-pvc .cd h3{font-size:var(--fs-titulo)}
#rz-pvc .sb{color:var(--muted);font-size:var(--fs-sec);margin:2px 0 8px}
#rz-pvc .k{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
#rz-pvc .k button{border:1px solid transparent;background:var(--paper);border-radius:12px;padding:9px 4px;text-align:center;color:inherit;min-height:44px}#rz-pvc .k button.on{border-color:var(--pine)}
#rz-pvc .k b{display:block;font-size:var(--fs-heroi);line-height:1.15}#rz-pvc .k span{font-size:var(--fs-min);color:var(--muted)}
#rz-pvc .ref{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 6px}#rz-pvc .ref.r3{grid-template-columns:1fr 1fr 1fr}
#rz-pvc .ref div{background:var(--paper);border-radius:12px;padding:8px 10px;font-size:var(--fs-sec);color:var(--muted)}#rz-pvc .ref b{display:block;font-size:var(--fs-titulo);color:var(--ink)}
#rz-pvc table{width:100%;border-collapse:collapse;font-size:var(--fs-sec)}
#rz-pvc th{font-size:var(--fs-min);font-weight:600;color:var(--muted);text-align:right;padding:6px 2px;border-bottom:1px solid var(--ink);vertical-align:bottom}
#rz-pvc td{padding:8px 2px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}
#rz-pvc th:first-child,#rz-pvc td:first-child{text-align:left}#rz-pvc .v0 th:first-child,#rz-pvc .l2 td:first-child{text-align:right}
#rz-pvc .l1 td{border:0;padding-bottom:0}#rz-pvc .l1 div{display:flex;justify-content:space-between;gap:6px}
#rz-pvc tr.tt td{border-top:1px solid var(--ink);font-weight:600}#rz-pvc tr[data-a]{cursor:pointer}
#rz-pvc .an1{color:var(--sprout);font-weight:600}#rz-pvc .ge1{color:var(--brass);font-weight:600}
#rz-pvc .hm{display:none}@media (min-width:640px){#rz-pvc .hm{display:table-cell}}
#rz-pvc .st{display:inline-block;font-size:var(--fs-min);border-radius:var(--r-pill);padding:0 7px;white-space:nowrap}
#rz-pvc .cr{background:var(--success-bg);color:var(--success)}#rz-pvc .es{background:var(--paper);color:var(--pine)}#rz-pvc .qu{background:var(--danger-bg);color:var(--danger)}#rz-pvc .ir,#rz-pvc .cu{background:var(--warning-bg);color:var(--warning)}
#rz-pvc .mu{color:var(--muted);font-weight:400}#rz-pvc .up,#rz-pvc .ref b.up,#rz-pvc .ln b .up{color:var(--success)}#rz-pvc .dn,#rz-pvc .ref b.dn,#rz-pvc .ln b .dn{color:var(--danger)}
#rz-pvc .leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:var(--fs-min);color:var(--muted);margin-top:6px}
#rz-pvc .leg i{display:inline-block;width:12px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}#rz-pvc .leg i.l{height:3px;vertical-align:3px}
#rz-pvc .ln{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid var(--line)}#rz-pvc .ln>span{color:var(--muted)}#rz-pvc .ln b{text-align:right;font-weight:600}#rz-pvc .ln b .mu{font-weight:400}
#rz-pvc .sel{display:flex;justify-content:space-between;gap:8px;width:100%;min-height:44px;align-items:center;border:0;border-radius:12px;background:var(--paper);padding:0 12px;margin-top:8px;text-align:left;color:inherit}#rz-pvc .sel>span:last-child{color:var(--pine);white-space:nowrap}
#rz-pvc .ano{font-weight:600;margin:8px 0 0}#rz-pvc .fo{font-size:var(--fs-min);color:var(--muted);margin:8px 0 0}
#rz-pvc svg.gr{display:block;max-width:640px;margin:0 auto}#rz-pvc svg.gr text{font-family:inherit}
#rz-pvc .cabA{display:flex;align-items:center;gap:8px;margin-bottom:10px}#rz-pvc .cabA h2{font-size:var(--fs-heroi)}
#rz-pvc .cabA button{border:0;background:none;min-height:44px;padding:0 6px 0 0;color:var(--pine)}
#rz-pvc .rod{background:var(--card);border-top:1px solid var(--line);padding:8px 12px calc(8px + env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:8px}
@media print{
  body.rz-imprimindo-pvc>*:not(#rz-pvc){display:none!important}
  body.rz-imprimindo-pvc #rz-pvc{position:static;display:block;background:none}
  body.rz-imprimindo-pvc #rz-pvc .pv-top,body.rz-imprimindo-pvc #rz-pvc .rod,body.rz-imprimindo-pvc #rz-pvc .chips,body.rz-imprimindo-pvc #rz-pvc .cabA button{display:none!important}
  body.rz-imprimindo-pvc #rz-pvc .pv-rola{overflow:visible}body.rz-imprimindo-pvc #rz-pvc .pv-corpo{padding:0;max-width:none}
  body.rz-imprimindo-pvc #rz-pvc .pv-cab{display:flex;justify-content:space-between;gap:12px;border-top:4px solid var(--pine);padding:10px 0;font-size:var(--fs-sec);color:var(--muted)}
  body.rz-imprimindo-pvc #rz-pvc .pv-cab h1{font-size:var(--fs-heroi)}
  body.rz-imprimindo-pvc #rz-pvc .pv-pe{display:block;font-size:var(--fs-min);color:var(--muted)}
  body.rz-imprimindo-pvc #rz-pvc .tq{display:none}
  body.rz-imprimindo-pvc #rz-pvc .cd{border:1px solid var(--line);break-inside:avoid}
  body.rz-imprimindo-pvc #rz-pvc tr,body.rz-imprimindo-pvc #rz-pvc svg.gr,body.rz-imprimindo-pvc #rz-pvc .ref,body.rz-imprimindo-pvc #rz-pvc .ln{break-inside:avoid}
  body.rz-imprimindo-pvc #rz-pvc *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  @page{size:A4 portrait;margin:16mm 18mm 14mm}
}`;
function garantirCss() {
    if (document.getElementById('rz-pvc-css')) return;
    const s = document.createElement('style'); s.id = 'rz-pvc-css'; s.textContent = CSS; document.head.appendChild(s);
}

// ------------------------------------------------------------------ dados (o que a função devolve, no formato do desenho)
function preparar(d) {
    const g = d.por_cota, ref = g.ref, fecha = ref.slice(5) === '12', yfim = fecha ? g.anof : g.anof - 1;
    const anos = Array.from({ length: g.anof - g.ano0 + 1 }, (_, i) => g.ano0 + i).slice(-6);
    const J1 = seq(add(ref, -11), 12), J0 = seq(add(ref, -23), 12);
    const A = (d.ativos || []).filter(a => a.por_cota).map(a => {
        const p = a.por_cota, n = x => (x == null ? null : Number(x));
        const o = { c: a.codigo, t: a.tipo, q: Number(a.quantidade || 0), cu: Number(a.custo || 0), pm: n(a.pm), p: n(a.preco), pd: a.preco_data, pl: n(a.brapi?.multiplos?.pl),
            vp: n(p.vp), vpr: p.vp_ref, pvp: n(p.pvp), ini: p.desde ? String(p.desde).slice(0, 7) : null, m: p.mes || {}, am: p.amort || {}, fut: p.futuro || [], ano: p.ano || {},
            u12: n(p.u12), a12: n(p.a12), var: n(p.var), st: SIT[p.situacao] || 'cu', base: p.ano_base, des: n(p.var_base), dy: n(p.rend12), at: n(p.valor) };
        o.v = m => Number(o.m[m] || 0); o.cheio = o.st !== 'cu';
        o.q12 = J1.filter(m => o.v(m) > 0).length; o.ultm = ult(o.m, m => o.v(m) > 0); o.ud = o.ultm ? o.v(o.ultm) : null;
        o.ix = k => (o.base ? (g.indices[k].ano[yfim] / g.indices[k].ano[o.base] - 1) * 100 : null);
        return o;
    });
    return { g, ref, fecha, yfim, anos, J1, J0, A, base: d.base, ip1: Number(g.ipca_janela), cd1: Number(g.cdi_janela), cd12: Number(g.cdi_12m),
        ind: (k, m) => Number(g.indices[k].mes[m]), iano: (k, y) => Number(g.indices[k].ano[y]) };
}
const futuro = (a, n = 12) => seq(add(E.D.ref, 1), n).map(m => { const f = a.fut.find(x => x.m === m); return f ? { ...f, v: Number(f.v) } : { m, v: null, f: 'nd' }; });
const COR = { pago: 'var(--pine-light)', anunciado: 'var(--sprout)', gestor: 'url(#rz-pvc-h)' };
const HACHURA = '<defs><pattern id="rz-pvc-h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--brass)" fill-opacity=".22"/><rect width="2.5" height="6" fill="var(--brass)"/></pattern></defs>';
const jan = J => rot(J[0]) + ' a ' + rot(J[11]);
const parcial = y => !E.D.fecha && y === E.D.g.anof;
const cabAno = y => (parcial(y) ? `${y}<br>até ${N[+E.D.ref.slice(5) - 1]}` : y);

// ------------------------------------------------------------------ carteira
const bloco = (a, s) => a.st === s || (s === 'ir' && a.st === 'cu');
function lista() {
    const D = E.D, fii = E.t === 'fii', T = D.A.filter(a => a.t === E.t), nF = D.A.filter(a => a.t === 'fii').length, nA = D.A.length - nF;
    const L = T.filter(a => !E.f || bloco(a, E.f)).sort((x, y) => (y.var ?? -1e9) - (x.var ?? -1e9) || x.c.localeCompare(y.c));
    const comBase = T.filter(a => a.des != null), acima = T.filter(a => a.var != null && a.var > D.ip1).length, ac = k => comBase.filter(a => a.des > a.ix(k)).length;
    const nome = a => `<td><b>${esc(a.c)}</b><br>${tag(a.st)}</td>`; let tb;
    if (E.v === 'A') {
        tb = `<tr>${D.anos.map(y => `<th>${cabAno(y)}</th>`).join('')}</tr>` + L.map(a => `<tr data-a="${esc(a.c)}" class="l1"><td colspan="${D.anos.length}"><div><span><b>${esc(a.c)}</b> ${tag(a.st)}</span><span>${a.var == null ? '' : `<b class="${cl(a.var)}">${pc(a.var)}</b> <span class="mu">em 12 meses</span>`}</span></div></td></tr>
        <tr data-a="${esc(a.c)}" class="l2">${D.anos.map(y => `<td>${ct(a.ano[y] || null)}</td>`).join('')}</tr>`).join('');
    } else if (fii) {
        tb = '<tr><th>FII</th><th>12m ant.</th><th>12m atuais</th><th>Variação</th><th>Próximo</th></tr>' + L.map(a => { const p = futuro(a, 1)[0];
            return `<tr data-a="${esc(a.c)}">${nome(a)}<td>${a.cheio ? ct(a.a12 / 12) : '—'}</td><td><b>${a.cheio ? ct(a.u12 / 12) : '—'}</b></td><td class="${cl(a.var)}">${pc(a.var)}</td>
            <td class="${p.v && a.ud && p.f !== 'gestor' ? cl((p.v / a.ud - 1) * 100).replace('mu', '') : 'mu'}">${ct(p.v)}<br><span class="mu">${p.f === 'nd' ? '' : p.f}</span></td></tr>`; }).join('');
    } else {
        tb = '<tr><th>Ação</th><th>Último</th><th class="hm">Meses pagos</th><th>12 meses</th><th>Próximo</th></tr>' + L.map(a => { const p = futuro(a).find(x => x.v);
            return `<tr data-a="${esc(a.c)}">${nome(a)}<td>${a.ultm ? ct(a.ud) + `<br><span class="mu">${rot(a.ultm)}</span>` : '—'}</td><td class="hm">${a.q12} de 12</td><td><b>${a.u12 ? ct(a.u12) : '—'}</b></td>
            <td>${p ? ct(p.v) + `<br><span class="mu">${rot(p.m)}</span>` : '—'}</td></tr>`; }).join('');
    }
    const cot = (k, r) => `<div><b>${br((D.iano(k, D.yfim) / D.iano(k, D.g.ano0) - 1) * 100, 1)}%</b>${r} de ${D.g.ano0} a ${D.yfim}${fii ? ` · ${ac(k)} de ${comBase.length} FIIs acima` : ''}</div>`;
    return `${bolhas(T)}<div class="cd"><h3>Situação do provento por cota</h3><p class="sb">${jan(D.J1)} × ${jan(D.J0)}<span class="tq"> · toque para filtrar</span></p>
      <div class="k">${['cr', 'es', 'qu', 'ir'].map(s => `<button type="button" data-f="${s}" class="${E.f === s ? 'on' : ''}"><b>${T.filter(a => bloco(a, s)).length}</b><span>${s === 'ir' ? 'Sem base' : ST[s]}</span></button>`).join('')}</div>
      <div class="ref">${E.v === 'M' ? `<div><b>${br(D.ip1, 1)}%</b>IPCA no mesmo período · ${acima} ${fii ? 'FIIs' : 'ações'} acima</div><div><b>${br(D.cd1, 1)}%</b>CDI no mesmo período</div>` : cot('ipca', 'IPCA') + cot('cdi', 'CDI')}</div></div>
      <div class="cd"><h3>Por ativo</h3><p class="sb">R$ por ${fii ? 'cota' : 'ação'}${fii && E.v === 'M' ? ', média por mês' : ''}<span class="tq"> · toque para abrir o ativo</span></p><table class="${E.v === 'A' ? 'v0' : ''}">${tb}</table>
      <p class="fo">Situação: soma dos últimos 12 meses fechados contra a soma dos 12 anteriores. A janela anda todo mês. Estável é variação de 0,0%.${fii && E.v === 'M' ? ' Próximo em vermelho ou verde: anunciado abaixo ou acima do último pago.' : ''}</p></div>
      <div class="cd"><h3>Notas</h3><p class="sb">O valor é o que o fundo ou a empresa pagou por cota, desde ${D.g.ano0}, mesmo antes da sua compra. O preço de compra e a quantidade só entram no quadro A preço de mercado. Amortização fica fora, porque devolve capital. Valores antigos já ajustados por desdobramento. JCP é bruto. No anual, IPCA e CDI usam o índice médio de cada ano, a mesma base da soma do ano. O IPCA vai até ${rot(D.g.ipca_ate)}.</p></div>`
        .replace(/^/, `<div class="chips"><button type="button" class="rz-chip${fii ? ' rz-on' : ''}" data-t="fii">FIIs · ${nF}</button><button type="button" class="rz-chip${fii ? '' : ' rz-on'}" data-t="acao">Ações · ${nA}</button>${chipsVista()}
        <button type="button" class="rz-chip${E.titular ? ' rz-on' : ''}" data-pessoa>${esc(E.titularNome || 'Todas as pessoas')}</button></div>`);
}
const chipsVista = () => `<button type="button" class="rz-chip${E.v === 'M' ? ' rz-on' : ''}" data-v="M">Mensal</button><button type="button" class="rz-chip${E.v === 'A' ? ' rz-on' : ''}" data-v="A">Anual</button>`;

function bolhas(T) {
    const fii = E.t === 'fii', P = T.filter(a => a.var != null && a.pvp && a.at), fora = T.filter(a => !P.includes(a)).map(a => a.c);
    if (!P.length) return '';
    const W = 330, H = fii ? 330 : 290, L = 42, R0 = 8, Tp = 10, B = 34;
    const xt = fii ? [.4, .6, .8, 1] : [.2, .5, 1, 2, 5], yt = fii ? [-20, -10, 0, 10, 20] : [-100, -50, 0, 50, 100, 150], f = fii ? v => v : Math.log10;
    const x0 = f(Math.min(xt[0], ...P.map(a => a.pvp)) * (fii ? .95 : .8)), x1 = f(Math.max(xt[xt.length - 1] * (fii ? 1.08 : 1.15), ...P.map(a => a.pvp * 1.1)));
    const y0 = fii ? -27 : -118, y1 = fii ? 28 : 172, mg = fii ? 2.6 : 16, dentro = a => Math.max(y0 + mg, Math.min(y1 - mg, a.var)), corta = a => dentro(a) !== a.var;
    const X = v => L + (f(v) - x0) / (x1 - x0) * (W - L - R0), Y = v => Tp + (y1 - v) / (y1 - y0) * (H - Tp - B), mx = Math.max(...P.map(a => a.at)), r = a => Math.max(4, Math.sqrt(a.at / mx) * 17);
    let s = '';
    xt.forEach(v => { s += `<line x1="${X(v)}" x2="${X(v)}" y1="${Tp}" y2="${H - B}" stroke="var(--${v === 1 ? 'muted' : 'line'})" ${v === 1 ? 'stroke-dasharray="4 3"' : ''}/><text x="${X(v)}" y="${H - B + 14}" font-size="11" text-anchor="middle" fill="var(--muted)">${br(v, 1)}</text>`; });
    yt.forEach(v => { s += `<line x1="${L}" x2="${W - R0}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--${v === 0 ? 'muted' : 'line'})"/><text x="${L - 4}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="var(--muted)">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}%</text>`; });
    s += `<text x="${W - R0}" y="${H - 4}" font-size="11.5" text-anchor="end" fill="var(--ink)">P/VP →</text>`;
    const O = [...P].sort((a, b) => b.at - a.at), ap = a => E.f && !bloco(a, E.f);
    O.forEach(a => { s += `<circle cx="${X(a.pvp)}" cy="${Y(dentro(a))}" r="${r(a)}" fill="var(--${E.b === a.c ? 'brass' : 'sprout'})" fill-opacity="${ap(a) ? .12 : E.b === a.c ? .95 : .62}" stroke="var(--card)" stroke-width="1.5"/>`; });
    // rótulos: o escolhido e os maiores primeiro; só entra o que não encosta em outro rótulo nem em outra bolha
    const cx = [];
    [...O].sort((a, b) => (b.c === E.b) - (a.c === E.b)).forEach(a => {
        if (ap(a) && a.c !== E.b) return;
        const tx = a.c + (corta(a) ? (a.var < 0 ? ' ↓ ' : ' ↑ ') + pc(a.var) : ''), w = tx.length * 6.1, px = X(a.pvp), py = Y(dentro(a)), R = r(a);
        for (const [x, y] of [[px - w / 2, py - R - 3], [px - w / 2, py + R + 10], [px + R + 2, py + 4], [px - R - 2 - w, py + 4]]) {
            const q = [x - 1, y - 9, x + w + 1, y + 2];
            if (q[0] < L || q[2] > W || q[1] < 0 || q[3] > H - B) continue;
            if (cx.some(c => q[0] < c[2] && q[2] > c[0] && q[1] < c[3] && q[3] > c[1])) continue;
            if (O.some(o => o !== a && X(o.pvp) > q[0] - 2 && X(o.pvp) < q[2] + 2 && Y(dentro(o)) > q[1] - 2 && Y(dentro(o)) < q[3] + 2)) continue;
            cx.push(q); s += `<text x="${x}" y="${y}" font-size="10.5" font-weight="${a.c === E.b ? 700 : 500}" fill="var(--ink)" paint-order="stroke" stroke="var(--card)" stroke-width="2.5">${esc(tx)}</text>`; break;
        }
    });
    O.forEach(a => { s += `<circle data-b="${esc(a.c)}" cx="${X(a.pvp)}" cy="${Y(dentro(a))}" r="${Math.max(r(a), 11)}" fill="transparent"><title>${esc(a.c)}: ${pc(a.var)} · P/VP ${br(a.pvp)} · ${rs(a.at)}</title></circle>`; });
    const z = P.find(a => a.c === E.b);
    return `<div class="cd"><h3>Provento, preço e peso na carteira</h3><p class="sb">Altura: variação do provento por ${fii ? 'cota' : 'ação'}, 12 meses × 12 anteriores · tamanho: valor atual em carteira</p>
      <svg class="gr" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Variação do provento por P/VP e valor em carteira">${s}</svg>
      ${z ? `<button type="button" class="sel" data-a="${esc(z.c)}"><span><b>${esc(z.c)}</b> <span class="${cl(z.var)}">${pc(z.var)}</span> · P/VP ${br(z.pvp)} · R$ ${br(z.at, 0)}</span><span>Abrir ›</span></button>` : `<p class="fo"><span class="tq">Toque numa bolha para ver os números. </span>${P.some(corta) ? 'Com seta: fora da escala, no valor escrito.' : ''}</p>`}
      ${fora.length ? `<p class="fo">Fora do gráfico, sem 24 meses de histórico, sem provento ou sem P/VP: ${esc(fora.join(', '))}.</p>` : ''}</div>`;
}

// ------------------------------------------------------------------ ativo
function grafMes(a) {
    const D = E.D, yr = +D.ref.slice(0, 4), yb = yr - 2, P = futuro(a).filter(p => p.v), b24 = seq(yb + '-01', 12).map(a.v), ok = a.t === 'fii' && b24.filter(x => x > 0).length >= 11, b0 = ok ? med(b24) : 0;
    const W = 330, bw = W / 12, H = 84, T = 8, val = m => (m <= D.ref ? { v: a.v(m), f: 'pago' } : (P.find(p => p.m === m) || { v: 0 })), ix = (k, m) => b0 * D.ind(k, m) / D.iano(k, yb);
    const anos = [yr - 1, yr, ...(P.some(p => +p.m.slice(0, 4) > yr) ? [yr + 1] : [])], tod = anos.flatMap(y => seq(y + '-01', 12));
    const mx = Math.max(...tod.map(m => (val(m).max ? Number(val(m).max) : val(m).v)), ...(ok ? [ix('cdi', D.ref)] : [])) * 1.04 || 1, y = v => T + H - v / mx * H, gir = tod.some(m => val(m).v && cb(val(m).v).length > 4);
    const svg = anos.map(an => {
        let s = '', tx = ''; const ms = seq(an + '-01', 12);
        ms.forEach((m, i) => {
            const p = val(m); if (!p.v) return;
            const h = T + H - y(p.v), d = h > (gir ? 32 : 17), c = i * bw + bw / 2, ge = p.f === 'gestor';
            s += `<rect x="${i * bw + 1}" y="${y(p.v)}" width="${bw - 2}" height="${h}" rx="2" fill="${COR[p.f]}"/>`;
            if (ge) s += `<rect x="${i * bw + 1.5}" y="${T + H - (gir ? 34 : 16)}" width="${bw - 3}" height="${gir ? 32 : 14}" rx="2" fill="var(--card)"/>`;
            tx += `<text paint-order="stroke" stroke-width="3" stroke="${d && !ge ? COR[p.f] : 'var(--card)'}" ${gir ? `transform="translate(${c + 4} ${d ? T + H - 4 : y(p.v) - 3}) rotate(-90)"` : `x="${c}" y="${d ? T + H - 5 : y(p.v) - 3}" text-anchor="middle"`} font-size="11" font-weight="600" fill="${d && !ge ? 'var(--card)' : 'var(--ink)'}">${cb(p.v)}</text>`;
            if (ge) s += `<path d="M${c} ${y(p.min)}V${y(p.max)}M${c - 5} ${y(p.max)}h10M${c - 5} ${y(p.min)}h10" stroke="var(--ink)" stroke-width="1.3"/>`;
        });
        const ml = ms.filter(m => m <= D.ref);
        if (ok && ml.length > 1) [['ipca', 'var(--brass)', ''], ['cdi', 'var(--info)', 'stroke-dasharray="5 3"']].forEach(([k, c, d]) => { s += `<polyline fill="none" stroke="${c}" stroke-width="2" ${d} points="${ml.map((m, i) => (i * bw + bw / 2) + ',' + y(ix(k, m))).join(' ')}"/>`; });
        s += tx + `<line x1="0" x2="${W}" y1="${T + H}" y2="${T + H}" stroke="var(--ink)" stroke-width=".8"/>` + N.map((n, i) => `<text x="${i * bw + bw / 2}" y="${T + H + 13}" font-size="10.5" text-anchor="middle" fill="var(--muted)">${n}</text>`).join('');
        return `<p class="ano">${an}</p><svg class="gr" viewBox="0 0 ${W} ${T + H + 17}" width="100%" role="img" aria-label="Provento por cota em ${an}">${HACHURA}${s}</svg>`;
    }).join('');
    return { svg, ok, yb, an: P.some(p => p.f === 'anunciado'), ge: P.some(p => p.f === 'gestor') };
}
function grafAno(a) {
    const D = E.D, p = futuro(a), prox = D.g.anof + 1, cheio = D.fecha && p.some(x => x.f === 'gestor') && p.every(x => x.v), vp = soma(p.map(x => x.v || 0));
    const ys = cheio ? [...D.anos, prox] : D.anos, W = 330, H = 150, T = 10, bw = W / ys.length, v = y => (y === prox ? vp : Number(a.ano[y] || 0));
    const li = k => (a.base ? D.anos.filter(y => y >= a.base && y <= D.yfim).map(y => [y, a.ano[a.base] * D.iano(k, y) / D.iano(k, a.base)]) : []), L1 = li('ipca'), L2 = li('cdi');
    const mx = Math.max(...ys.map(v), ...L1.map(x => x[1]), ...L2.map(x => x[1])) * 1.05 || 1, y = z => T + H - z / mx * H; let s = '';
    ys.forEach((an, i) => { const z = v(an), d = z && T + H - y(z) > 22, ge = an === prox;
        if (z) s += `<rect x="${i * bw + 7}" y="${y(z)}" width="${bw - 14}" height="${T + H - y(z)}" rx="2" fill="${ge ? COR.gestor : COR.pago}"/>`;
        s += `<text x="${i * bw + bw / 2}" y="${d ? T + H - 7 : (z ? y(z) : T + H) - 4}" font-size="13" text-anchor="middle" font-weight="600" fill="${d && !ge ? 'var(--card)' : 'var(--ink)'}" ${ge ? 'paint-order="stroke" stroke="var(--card)" stroke-width="4"' : ''}>${z ? ct(z) : '—'}</text><text x="${i * bw + bw / 2}" y="${T + H + 15}" font-size="12" text-anchor="middle" fill="var(--muted)">${an}${parcial(an) ? '*' : ''}</text>`; });
    const pl = (L, c, d) => (L.length > 1 ? `<polyline fill="none" stroke="${c}" stroke-width="2.2" ${d} points="${L.map(([an, z]) => (ys.indexOf(an) * bw + bw / 2) + ',' + y(z)).join(' ')}"/>` : '');
    s += pl(L1, 'var(--brass)', '') + pl(L2, 'var(--info)', 'stroke-dasharray="5 3"') + `<line x1="0" x2="${W}" y1="${T + H}" y2="${T + H}" stroke="var(--ink)" stroke-width=".8"/>`;
    return { ge: cheio, svg: `<svg class="gr" viewBox="0 0 ${W} ${T + H + 20}" width="100%" role="img" aria-label="Provento por cota por ano">${HACHURA}${s}</svg>${D.fecha ? '' : `<p class="fo">* ${D.g.anof} até ${rot(D.ref)}</p>`}` };
}
const lg = L => `<div class="leg">${L.map(([n, c, l]) => `<span><i class="${l ? 'l' : ''}" style="background:${c}"></i>${n}</span>`).join('')}</div>`;
const LG_GESTOR = ['Projeção do gestor', 'repeating-linear-gradient(45deg,var(--brass) 0 2px,var(--warning-bg) 2px 5px)'];
const ln = (x, y) => `<div class="ln"><span>${x}</span><b>${y}</b></div>`;
function ativo(a) {
    const D = E.D, fii = a.t === 'fii', un = fii ? 'cota' : 'ação';
    let c = `<div class="cabA"><button type="button" data-lista>‹ Todos</button><h2>${esc(a.c)}</h2>${tag(a.st)}</div><div class="chips">${chipsVista()}</div>`;
    if (E.v === 'M') {
        const G = grafMes(a), yr = +D.ref.slice(0, 4), am = Object.keys(a.am).filter(m => m >= (yr - 1) + '-01');
        c += `<div class="cd"><h3>Provento por ${un}, mês a mês</h3><p class="sb">R$ por ${un}</p>${G.svg}${lg([['Pago', 'var(--pine-light)'], ...(G.an ? [['Anunciado', 'var(--sprout)']] : []), ...(G.ge ? [LG_GESTOR] : []), ...(G.ok ? [[`Valor de ${G.yb} corrigido pelo IPCA`, 'var(--brass)', 1], ['pelo CDI', 'var(--info)', 1]] : [])])}
          <div class="ref r3"><div><b class="${cl(a.var)}">${pc(a.var)}</b>Provento, 12 meses × 12 anteriores</div><div><b>${pc(D.ip1)}</b>IPCA</div><div><b>${pc(D.cd1)}</b>CDI</div></div>
          ${am.length ? ln(`Amortização desde ${yr - 1} (fora da conta)`, 'R$ ' + ct(soma(am.map(m => Number(a.am[m]))))) : ''}</div>`;
        const Q = futuro(a), ys = [...new Set([...D.anos, ...Q.filter(p => p.v).map(p => +p.m.slice(0, 4))])].slice(-6);
        const cel = (y, i) => { const m = y + '-' + String(i + 1).padStart(2, '0'); if (m <= D.ref) return `<td>${a.v(m) ? cb(a.v(m)) : '—'}</td>`;
            const p = Q.find(x => x.m === m); return `<td class="${p?.f === 'anunciado' ? 'an1' : p?.f === 'gestor' ? 'ge1' : ''}">${p?.v ? cb(p.v) : '—'}</td>`; };
        const cor = [G.an ? '<span class="an1">anunciado</span>' : '', G.ge ? '<span class="ge1">gestor</span>' : ''].filter(Boolean).join(' e ');
        c += `<div class="cd"><h3>Valores por mês</h3><p class="sb">R$ por ${un}${cor ? ` · depois de ${rot(D.ref)}: ${cor}` : ''}</p><table><tr><th>Mês</th>${ys.map(y => `<th>${y}</th>`).join('')}</tr>
          ${N.map((n, i) => `<tr><td>${n}</td>${ys.map(y => cel(y, i)).join('')}</tr>`).join('')}<tr class="tt"><td>Ano</td>${ys.map(y => `<td>${y <= D.yfim ? ct(a.ano[y] || null) : ''}</td>`).join('')}</tr></table></div>`;
    } else {
        const G = grafAno(a);
        c += `<div class="cd"><h3>Provento por ${un}, ano a ano</h3><p class="sb">R$ por ${un}, soma do ano${a.base ? ` · linhas: valor de ${a.base} corrigido` : ''}</p>${G.svg}${lg([['Pago', 'var(--pine-light)'], ...(G.ge ? [LG_GESTOR] : []), ...(a.base ? [['Corrigido pelo IPCA', 'var(--brass)', 1], ['Corrigido pelo CDI', 'var(--info)', 1]] : [])])}</div>
          <div class="cd"><h3>Valores por ano</h3><p class="sb">Variação sobre o ano anterior</p><table><tr><th>Ano</th><th>R$ por ${un}</th><th>Variação</th><th>IPCA</th><th>CDI</th></tr>
          ${D.anos.map(y => { const q = a.ano[y - 1], z = a.ano[y], in2 = y > D.g.ano0 && y <= D.yfim, cmp = in2 && q && a.ini <= (y - 1) + '-01', vr = cmp ? (z / q - 1) * 100 : null, iv = k => (in2 ? pc((D.iano(k, y) / D.iano(k, y - 1) - 1) * 100) : '—');
              return `<tr><td>${cabAno(y)}</td><td><b>${ct(z || null)}</b></td><td class="${cl(vr)}">${pc(vr)}</td><td>${iv('ipca')}</td><td>${iv('cdi')}</td></tr>`; }).join('')}
          ${a.base && a.base < D.yfim ? `<tr><td><b>${a.base}–${String(D.yfim).slice(2)}</b></td><td></td><td class="${cl(a.des)}"><b>${pc(a.des)}</b></td><td><b>${pc(a.ix('ipca'))}</b></td><td><b>${pc(a.ix('cdi'))}</b></td></tr>` : ''}</table></div>`;
    }
    const dm = a.p && a.pm ? (a.p / a.pm - 1) * 100 : null, dif = a.at - a.cu, vpT = a.vp ? `VP ${rs(a.vp)}${a.vpr ? ' · ' + rot(a.vpr) : ''}` : '';
    c += `<div class="cd"><h3>A preço de mercado</h3><p class="sb">${a.p ? 'Cotação de ' + dma(a.pd) : 'Sem cotação'} · ${br(a.q, 0)} ${fii ? 'cotas' : 'ações'}</p>
      <div class="ref"><div><b>${a.dy == null ? '—' : br(a.dy, 1) + '%'}</b>Rendimento em 12 meses</div><div><b>${br(D.cd12, 1)}%</b>CDI bruto em 12 meses</div></div>
      ${ln(fii ? 'Cota a mercado' : 'Ação a mercado', a.p ? rs(a.p) : '—')}${ln('Seu preço médio', a.pm ? rs(a.pm) : '—')}${ln('Mercado × preço médio', `<span class="${cl(dm)}">${pc(dm)}</span>`)}
      ${ln('P/VP', a.pvp ? `${br(a.pvp)}<br><span class="mu">${vpT}</span>` : a.vp ? '— <span class="mu">· VP a conferir</span>' : '— <span class="mu">· sem VP</span>')}${fii ? '' : ln('P/L', a.pl == null ? '—' : a.pl < 0 ? 'negativo <span class="mu">· prejuízo</span>' : br(a.pl, 1))}
      ${ln('Total investido', rs(a.cu))}${ln('Valor atual', a.at ? `${rs(a.at)}<br><span class="${cl(dm)}">${dif < 0 ? '−' : '+'}${rs(Math.abs(dif))}</span>` : '—')}</div>`;
    return c;
}

// ------------------------------------------------------------------ tela
const raiz = () => document.getElementById('rz-pvc');
function desenhar() {
    const el = raiz(); if (!el || !E) return;
    const C = el.querySelector('.pv-corpo');
    if (!E.D) return;
    const a = E.D.A.find(x => x.c === E.a);
    if (!E.D.A.length) C.innerHTML = `<div class="chips"><button type="button" class="rz-chip${E.titular ? ' rz-on' : ''}" data-pessoa>${esc(E.titularNome || 'Todas as pessoas')}</button></div><div class="rz-card"><div class="rz-empty"><p>Nenhum FII ou ação com cotas em aberto${E.titularNome ? ' para ' + esc(E.titularNome) : ''}.</p></div></div>`;
    else C.innerHTML = a ? ativo(a) : lista();
    const agora = new Date(), q = quem(), ger = `${agora.toLocaleDateString('pt-BR')} ${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}${q ? ' por ' + q : ''}`;
    el.querySelector('.pv-cab').innerHTML = `<div><h1>${esc(empresa())} · provento por cota em R$</h1>${esc([a ? a.c : E.t === 'fii' ? 'FIIs' : 'Ações', jan(E.D.J1) + ' × ' + jan(E.D.J0), E.titularNome, 'só ativos com cotas em aberto'].filter(Boolean).join(' · '))}</div><div>Raiz Patrimônio<br>Gerado em ${esc(ger)}</div>`;
    el.querySelector('.pv-pe').textContent = `${NOME} · gerado em ${ger} · Fonte: brapi (proventos e cotação), CVM (valor patrimonial), IBGE (IPCA), Banco Central (CDI), relatórios gerenciais dos FIIs`;
    const on = (s, f) => C.querySelectorAll(s).forEach(b => b.addEventListener('click', () => { f(b.dataset); desenhar(); }));
    const topo = () => { el.querySelector('.pv-rola').scrollTop = 0; };
    on('[data-t]', d => { E.t = d.t; E.f = null; E.b = null; }); on('[data-v]', d => { E.v = d.v; }); on('[data-b]', d => { E.b = E.b === d.b ? null : d.b; }); on('[data-f]', d => { E.f = E.f === d.f ? null : d.f; });
    on('[data-a]', d => { E.pos = el.querySelector('.pv-rola').scrollTop; E.a = d.a; setTimeout(topo, 0); }); on('[data-lista]', voltarLista);
    C.querySelector('[data-pessoa]')?.addEventListener('click', escolherPessoa);
}
function voltarLista() { const p = E.pos || 0; E.a = null; setTimeout(() => { const r = raiz()?.querySelector('.pv-rola'); if (r) r.scrollTop = p; }, 0); }
async function carregar() {
    const el = raiz(), C = el?.querySelector('.pv-corpo'); if (!C) return;
    C.innerHTML = `<div class="rz-card">${typeof rzSk === 'function' ? rzSk('linhas', 6) : ''}</div>`; // eslint-disable-line no-undef
    const { data, error } = await db().rpc('fn_rv_relatorio_dividendos', { p_cliente_id: cliente(), p_titular: E.titular });
    if (!E || !raiz()) return;
    if (error || !data?.por_cota) { C.innerHTML = `<div class="rz-card"><p class="rz-desc">${esc(error?.message || 'Não consegui montar o relatório.')}</p></div>`; return; }
    E.D = preparar(data);
    if (!E.D.A.some(a => a.t === E.t)) E.t = E.D.A[0]?.t || 'fii';
    if (E.a) E.t = E.D.A.find(a => a.c === E.a)?.t || E.t;
    desenhar();
}
async function escolherPessoa() {
    const { listarTitulares } = await import('./relatorios-executivos.js');
    const r = await listarTitulares(true);
    if (r.erro) { rzToast('Não consegui listar as pessoas', 'danger'); return; }
    const por = (k, nome) => () => { Object.assign(E, { titular: k, titularNome: nome, f: null, b: null, a: null }); carregar(); };
    window.abrirSheetAcoes?.({ titulo: 'Pessoa', sub: NOME, acoes: [{ icone: 'users', titulo: 'Todas as pessoas', aoTocar: por(null, null) }, ...r.lista.map(p => ({ icone: p.ic, titulo: p.nome, sub: p.sub, aoTocar: por(p.k, p.nome) }))] });
}
const slug = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
function imprimir() {
    if (!E?.D) return;
    const antes = document.title; document.title = `raiz_provento_por_cota_${slug(empresa())}_${E.a ? slug(E.a) + '_' : ''}${E.D.ref}`; // REL-38
    document.body.classList.add('rz-imprimindo-pvc');
    const fim = () => { document.body.classList.remove('rz-imprimindo-pvc'); document.title = antes; window.removeEventListener('afterprint', fim); };
    window.addEventListener('afterprint', fim); setTimeout(() => window.print(), 50);
}
function resumo() {
    const D = E.D, a = D.A.find(x => x.c === E.a), cab = `${NOME} · ${a ? a.c : E.t === 'fii' ? 'FIIs' : 'Ações'} · ${empresa()}`, T = D.A.filter(x => x.t === E.t), q = s => T.filter(x => bloco(x, s)).length;
    return [cab, a ? `12 meses: R$ ${ct(a.u12)} por ${a.t === 'fii' ? 'cota' : 'ação'}, ${pc(a.var)} sobre os 12 anteriores` : `${q('cr')} crescentes, ${q('es')} estáveis, ${q('qu')} em queda, ${q('ir')} sem base`,
        `${jan(D.J1)} × ${jan(D.J0)} · IPCA ${pc(D.ip1)} · CDI ${pc(D.cd1)}`];
}
async function enviarResumo() {
    const l = resumo(), texto = l.join('\n'), r = await RaizDevice.share({ titulo: l[0], texto });
    if (r && r.ok === false && r.motivo === 'sem_share') { try { await navigator.clipboard.writeText(texto); rzToast('Resumo copiado'); } catch (e) { rzToast('Sem compartilhar aqui. Use PDF.', 'warning'); } }
}
async function planilha() {
    const D = E.D, { baixarPlanilhaLista } = await import('./relatorios-executivos.js');
    await baixarPlanilhaLista({ titulo: NOME, recorte: [jan(D.J1) + ' × ' + jan(D.J0), E.titularNome].filter(Boolean).join(' · '), arquivo: 'provento_por_cota', aba: 'Provento por cota', sufixo: D.ref,
        colunas: [{ cab: 'Ativo', larg: 11, ler: a => a.c }, { cab: 'Tipo', larg: 8, ler: a => (a.t === 'fii' ? 'FII' : 'Ação') }, { cab: 'Situação', larg: 14, ler: a => ST[a.st] },
            { cab: '12 meses', larg: 12, fmt: 'cota', ler: a => a.u12 }, { cab: '12 anteriores', larg: 12, fmt: 'cota', ler: a => (a.cheio ? a.a12 : null) }, { cab: 'Variação (%)', larg: 12, fmt: 'moeda', ler: a => a.var },
            ...D.anos.map(y => ({ cab: String(y) + (parcial(y) ? ' até ' + rot(D.ref) : ''), larg: 11, fmt: 'cota', ler: a => a.ano[y] ?? null })),
            { cab: 'P/VP', larg: 9, fmt: 'moeda', ler: a => a.pvp }, { cab: 'Cotação (R$)', larg: 12, fmt: 'moeda', ler: a => a.p }, { cab: 'Preço médio (R$)', larg: 12, fmt: 'moeda', ler: a => a.pm },
            { cab: 'Investido (R$)', larg: 15, fmt: 'moeda', ler: a => a.cu, total: true }, { cab: 'Valor atual (R$)', larg: 15, fmt: 'moeda', ler: a => a.at, total: true }],
        linhas: D.A, kpis: [{ rot: 'Ativos', formula: f => `COUNTA(${f('Ativo')})`, fmt: 'int' }, { rot: 'Investido (R$)', formula: f => `SUM(${f('Investido (R$)')})`, fmt: 'moeda' }, { rot: 'Valor atual (R$)', formula: f => `SUM(${f('Valor atual (R$)')})`, fmt: 'moeda' }],
        sobre: [['Linha', 'Um FII ou ação com cotas em aberto.'], ['Provento', 'R$ por cota, pelo mês de pagamento. Amortização fora. JCP bruto. Valores antigos ajustados por desdobramento.'], ['Situação', 'Últimos 12 meses fechados contra os 12 anteriores. Estável é 0,0%.']], fonte: 'brapi e CVM' });
}
function compartilhar() {
    if (!E?.D?.A.length) return;
    window.abrirSheetAcoes?.({ titulo: 'Compartilhar', sub: NOME, acoes: [{ icone: 'share-2', titulo: 'Enviar o resumo', sub: 'Título e números', aoTocar: enviarResumo }, { icone: 'sheet', titulo: 'Baixar a planilha', sub: 'Excel com todos os ativos', aoTocar: planilha }] });
}
export function fecharProventoCota() { raiz()?.remove(); document.body.classList.remove('rz-imprimindo-pvc'); E = null; }
export function abrirProventoCota(opcoes = {}) {
    if (rzMostrarBloqueio(CODIGO)) return;
    garantirCss(); fecharProventoCota();
    E = { t: 'fii', v: 'M', f: null, a: opcoes.codigo ? String(opcoes.codigo).toUpperCase() : null, b: null, titular: opcoes.titular || null, titularNome: opcoes.titularNome || null, D: null };
    const el = document.createElement('div'); el.id = 'rz-pvc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', NOME);
    el.innerHTML = `<div class="pv-top"><button type="button" data-volta aria-label="Voltar"><svg data-lucide="chevron-left"></svg></button><h1>${NOME}</h1></div>
      <div class="pv-rola"><div class="pv-cab"></div><div class="pv-corpo"></div><div class="pv-pe"></div></div>
      <div class="rod"><button type="button" class="rz-btn rz-btn-2" data-pdf>PDF</button><button type="button" class="rz-btn rz-btn-1" data-comp>Compartilhar</button></div>`;
    document.body.appendChild(el);
    el.querySelector('[data-volta]').addEventListener('click', () => { if (E?.a && !opcoes.codigo) { voltarLista(); desenhar(); } else fecharProventoCota(); });
    el.querySelector('[data-pdf]').addEventListener('click', imprimir); el.querySelector('[data-comp]').addEventListener('click', compartilhar);
    icones(); carregar();
}
export const _interno = { preparar };
