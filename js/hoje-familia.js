// =====================================================================
// RAIZ PATRIMÔNIO — js/hoje-familia.js
// VERSÃO: Beta v1.1.0 (22/12/2026 — cards da família no molde novo)
// LINHAS: (ver versoes.json)
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.1.0) (22/12/2026, sessão 20261222-0850-cards-e4d3, demanda e1736e90; plano v1.1.0 E4, prints do Nicola 21/12 21:36 e
//   "Bora fazer os próximos" 22/12 08:48) — manchete menor, sem palavra repetida em cada linha
//   (aniversário, feita, pago), Crescimento sem a manchete que repetia a primeira linha, barras das diárias com o valor, e o ano do
//   nascimento não conta mais como aniversário (Harry "0 anos"). Versão anterior: 1.0.1
// NOVIDADES (Beta v1.0.1) (10/12/2026, sessão 20261210-0720-familia-vacina-atrasada, demanda 29ada4f1; achado do Nicola 07:19 "faltou
//   vacina 09.12?") — no card Saúde em dia, a vacina prevista que passou da data sem baixa sumia (não era feita nem futura); agora
//   aparece como "atrasada", no topo e na manchete. Versão anterior: 1.0.0
// NOVIDADES (Beta v1.0.0) (09/12/2026, sessão 20261209-2235-familia-retrospectiva, demanda 29ada4f1;
//   FICHA_RETROSPECTIVA_FAMILIA_RAIZ v1.0.0 e PROTOTIPO_RETROSPECTIVA_FAMILIA_RAIZ v1.0.0, de acordo do Nicola 09/12 22:32) —
//   "Seu ano em família" na lente Família do Hoje: seletor Ano · Mês · Semana e seis cards (Viagens, Crescimento, Saúde em dia,
//   Diárias, Calendário, Documentos), cada um com código ramo.familia.* (estrela e "Seus favoritos") e que some sem dado no período.
//   Dados: listas datadas de fn_hoje_ramo_indicadores (migration hoje_familia_ano_v1); a tela só corta o período.
// -----------------------------------------------------------------
export const VERSAO = '1.1.0';

const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const moeda = v => (typeof formatarMoedaBR === 'function' ? formatarMoedaBR(Number(v) || 0, { semCentavos: true }) : 'R$ ' + Math.round(Number(v) || 0));
const num = (v, d = 1) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d });
const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const DIAS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const ROTULO = { ano: 'Ano', mes: 'Mês', semana: 'Semana' };

let periodo = 'ano';
let ultimo = null; // { ind, marcar } do último desenho, para trocar o período sem nova leitura

const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dt = s => { const [a, m, d] = String(s || '').slice(0, 10).split('-').map(Number); return new Date(a, (m || 1) - 1, d || 1); };
const ddmm = s => String(s || '').slice(8, 10) + '/' + String(s || '').slice(5, 7);
const primeiroNome = n => String(n || '').split(' ')[0];

function janela(ano) {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const anoAtual = ano === hoje.getFullYear();
    const p = anoAtual ? periodo : 'ano';
    let ini, fim;
    if (p === 'mes') { ini = new Date(hoje.getFullYear(), hoje.getMonth(), 1); fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0); }
    else if (p === 'semana') { ini = new Date(hoje); ini.setDate(hoje.getDate() - 6); fim = new Date(hoje); }
    else { ini = new Date(ano, 0, 1); fim = new Date(ano, 11, 31); }
    const prox = new Date(hoje); prox.setDate(hoje.getDate() + 60);
    return { p, ini: iso(ini), fim: iso(fim), hoje: iso(hoje), prox: iso(prox), anoAtual, ano };
}
const dentro = (s, j) => s >= j.ini && s <= j.fim;

function card(titulo, manchete, corpo, sub = '') {
    return `<div class="rz-card rz-ck rz-fam"><div class="rz-card-h"><h3>${esc(titulo)}</h3>${sub ? `<span class="rz-sub">${esc(sub)}</span>` : ''}</div>`
        + `${manchete ? `<p class="rz-fam-man">${manchete}</p>` : ''}${corpo}</div>`;
}
function linha(tit, sub, rt, rtSub = '') {
    return `<div class="rz-row rz-ck-li"><div class="rz-tx"><b>${esc(tit)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`
        + `${rt != null ? `<div class="rz-rt"><b>${esc(rt)}</b>${rtSub ? `<small>${esc(rtSub)}</small>` : ''}</div>` : ''}</div>`;
}
function barras(valores, rotulos) { // v1.1.0 — valor em cima de cada barra com dado
    const mx = Math.max(...valores, 0);
    if (!mx) return '';
    return `<div class="rz-fam-barras">${valores.map((v, i) => `<span><small>${v || ''}</small><i class="${v === mx ? 'rz-on' : ''}" style="height:${Math.max(4, Math.round(v / mx * 100))}%" title="${esc(rotulos[i])}: ${v}"></i></span>`).join('')}</div>`
        + `<div class="rz-fam-rot">${rotulos.map(r => `<span>${esc(r)}</span>`).join('')}</div>`;
}
function linhaEvolucao(vals) {
    if (vals.length < 2) return '';
    const mn = Math.min(...vals), mx = Math.max(...vals), w = 90, h = 28;
    const pts = vals.map((y, i) => `${(i / (vals.length - 1) * w).toFixed(1)},${(h - 3 - (y - mn) / ((mx - mn) || 1) * (h - 6)).toFixed(1)}`).join(' ');
    return `<svg class="rz-fam-sp" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts}"/></svg>`;
}

// ---- os seis cards: cada um devolve '' sem dado no período ----
function cViagens(ind, j) {
    const v = (ind.viagens || []).filter(x => x.inicio <= j.fim && (x.fim || x.inicio) >= j.ini);
    if (!v.length) return '';
    const dias = v.reduce((s, x) => s + (Number(x.dias) || 0), 0), pago = v.reduce((s, x) => s + (Number(x.pago) || 0), 0);
    return card('Viagens', `${v.length} ${v.length === 1 ? 'viagem' : 'viagens'} · ${dias} ${dias === 1 ? 'dia' : 'dias'} fora`,
        v.map(x => linha(x.nome, `${ddmm(x.inicio)} a ${ddmm(x.fim)}${(x.viajantes || []).length ? ' · ' + x.viajantes.join(', ') : ''}`,
            Number(x.pago) ? moeda(x.pago) : null)).join(''), pago ? `${moeda(pago)} pago` : ''); // v1.1.0 — "pago" só no cabeçalho
}
function cCrescimento(ind, j) {
    const m = (ind.medidas || []).filter(x => x.valor != null && x.data <= j.fim);
    const vidas = [...new Set(m.filter(x => dentro(x.data, j)).map(x => x.vida))];
    if (!vidas.length) return '';
    const linhas = vidas.map(n => {
        const s = m.filter(x => x.vida === n).sort((a, b) => (a.data < b.data ? -1 : 1));
        const ult = s[s.length - 1], base = s.find(x => x.data >= j.ini && x.data < ult.data) || s.find(x => x.data < ult.data);
        const un = ult.unidade || '';
        const d = base ? Number(ult.valor) - Number(base.valor) : null;
        return { n, ult, d, un, base, sp: linhaEvolucao(s.map(x => Number(x.valor))) };
    });
    const man = ''; // v1.1.0 — sem manchete: repetia a primeira linha
    return card('Crescimento', man, linhas.map(l => `<div class="rz-row rz-ck-li"><div class="rz-tx"><b>${esc(primeiroNome(l.n))}</b>`
        + `<span>${l.d ? `${l.d > 0 ? '+' : '−'}${num(Math.abs(l.d))} ${esc(l.un)} desde ${ddmm(l.base.data)}` : 'primeira medida'}</span></div>`
        + `${l.sp}<div class="rz-rt"><b>${num(l.ult.valor)} ${esc(l.un)}</b><small>${ddmm(l.ult.data)}</small></div></div>`).join(''));
}
function cSaude(ind, j) {
    const v = ind.vacinas || [];
    const feitas = v.filter(x => x.feito && dentro(x.data, j) && x.data <= j.hoje);
    const prev = v.filter(x => !x.feito && x.data >= j.hoje && x.data <= j.prox);
    const atras = v.filter(x => !x.feito && x.data < j.hoje && x.data >= j.ini); // v1.0.1 — passou da data sem baixa
    if (!feitas.length && !prev.length && !atras.length) return '';
    const p = (n, s, pl) => `${n} ${n === 1 ? s : pl}`;
    return card('Saúde em dia', [atras.length ? p(atras.length, 'atrasada', 'atrasadas') : '', feitas.length ? p(feitas.length, 'vacina feita', 'vacinas feitas') : '', prev.length ? p(prev.length, 'prevista', 'previstas') : ''].filter(Boolean).join(' · '),
        [...atras.map(x => linha(primeiroNome(x.vida), x.titulo, ddmm(x.data), 'atrasada')), ...prev.map(x => linha(primeiroNome(x.vida), x.titulo, ddmm(x.data), 'prevista')), ...feitas.slice(-3).reverse().map(x => linha(primeiroNome(x.vida), x.titulo, ddmm(x.data)))].join(''),
        'vacinas');
}
function cDiarias(ind, j) {
    const d = (ind.diarias || []).filter(x => dentro(x.data, j));
    if (!d.length) return '';
    const nomes = [...new Set(d.map(x => x.nome))];
    const total = d.reduce((s, x) => s + (Number(x.valor) || 0), 0);
    let vals, rot;
    if (j.p === 'ano') { vals = MESES.map((_, i) => d.filter(x => dt(x.data).getMonth() === i).length); rot = MESES.map(m => m[0]); }
    else if (j.p === 'mes') { vals = [0, 0, 0, 0, 0]; d.forEach(x => { vals[Math.min(4, Math.floor((dt(x.data).getDate() - 1) / 7))]++; }); rot = ['S1', 'S2', 'S3', 'S4', 'S5']; }
    else { const ini = dt(j.ini); vals = Array.from({ length: 7 }, (_, i) => { const k = new Date(ini); k.setDate(ini.getDate() + i); return d.filter(x => x.data === iso(k)).length; });
        rot = vals.map((_, i) => { const k = new Date(ini); k.setDate(ini.getDate() + i); return DIAS[k.getDay()]; }); }
    const man = nomes.length === 1 ? `${d.length} ${d.length === 1 ? 'diária' : 'diárias'} de ${esc(nomes[0])}` : `${d.length} diárias`;
    return card('Diárias', man, barras(vals, rot) + (nomes.length > 1 ? nomes.map(n => { const z = d.filter(x => x.nome === n);
        return linha(n, `${z.length} ${z.length === 1 ? 'diária' : 'diárias'}`, moeda(z.reduce((s, x) => s + (Number(x.valor) || 0), 0))); }).join('') : ''),
        `${moeda(total)} confirmados`);
}
function cCalendario(ind, j) {
    const anos = j.p === 'ano' ? [j.ano] : [...new Set([dt(j.ini).getFullYear(), dt(j.fim).getFullYear()])];
    const aniv = [];
    (ind.aniversarios || []).forEach(a => anos.forEach(y => { const s = y + String(a.nascimento).slice(4, 10); const idade = y - Number(String(a.nascimento).slice(0, 4)); if (idade >= 1 && dentro(s, j)) aniv.push({ ...a, quando: s, idade }); })); // v1.1.0 — o ano do nascimento não é aniversário (Harry "0 anos")
    aniv.sort((a, b) => (a.quando < b.quando ? -1 : 1));
    const ev = (ind.eventos || []).filter(x => dentro(x.data, j) && x.data <= j.hoje);
    if (!aniv.length && !ev.length) return '';
    const porTipo = {}; ev.forEach(x => { porTipo[x.tipo_nome || 'Evento'] = (porTipo[x.tipo_nome || 'Evento'] || 0) + 1; });
    const man = [aniv.length ? `${aniv.length} ${aniv.length === 1 ? 'aniversário' : 'aniversários'}` : '', ev.length ? `${ev.length} ${ev.length === 1 ? 'evento' : 'eventos'}` : ''].filter(Boolean).join(' · ');
    const futuros = aniv.filter(a => a.quando >= j.hoje), lista = (futuros.length ? futuros : aniv).slice(0, 4);
    return card('Calendário', man, lista.map(a => linha(primeiroNome(a.vida), a.pet ? `${a.idade} ${a.idade === 1 ? 'ano' : 'anos'}` : `faz ${a.idade}`,
        ddmm(a.quando))).join('') // v1.1.0 — sem "aniversário" repetido em cada linha
        + (ev.length ? `<div class="rz-fam-tags">${Object.entries(porTipo).map(([k, n]) => `<span>${esc(k)} ${n}</span>`).join('')}</div>` : ''));
}
function cDocumentos(ind, j) {
    const d = ind.documentos || [];
    const ren = d.filter(x => x.feito && x.feito_em && dentro(x.feito_em, j));
    const vence = d.filter(x => !x.feito && x.data >= j.hoje && x.data <= j.prox);
    if (!ren.length && !vence.length) return '';
    return card('Documentos', [ren.length ? `${ren.length} ${ren.length === 1 ? 'renovado' : 'renovados'}` : '', vence.length ? `${vence.length} ${vence.length === 1 ? 'vence' : 'vencem'} em 60 dias` : ''].filter(Boolean).join(' · '),
        [...vence.map(x => linha(`${x.titulo} · ${primeiroNome(x.vida)}`, 'vence', ddmm(x.data))), ...ren.map(x => linha(`${x.titulo} · ${primeiroNome(x.vida)}`, 'renovado', ddmm(x.feito_em)))].join(''));
}

const CARDS = [['viagens', cViagens], ['crescimento', cCrescimento], ['saude', cSaude], ['diarias', cDiarias], ['calendario', cCalendario], ['documentos', cDocumentos]];

function corpo(ind, marcar) {
    const j = janela(Number(ind.ano) || new Date().getFullYear());
    const cards = CARDS.map(([c, f]) => marcar(`ramo.familia.${c}`, f(ind, j))).filter(Boolean);
    const chips = j.anoAtual ? `<div class="rz-chips" role="group" aria-label="Período">${Object.keys(ROTULO).map(p =>
        `<button type="button" class="rz-chip${p === j.p ? ' rz-on' : ''}" onclick="rzFamPeriodo('${p}')">${ROTULO[p]}</button>`).join('')}</div>` : '';
    return { cards, html: `<div class="rz-fam-cab"><h3 class="rz-plain-title">Seu ano em família${j.anoAtual ? '' : ' · ' + j.ano}</h3>${chips}</div>`
        + (cards.length ? cards.join('') : `<p class="rz-desc rz-fam-vazio">Nada registrado ${j.p === 'semana' ? 'nos últimos 7 dias' : 'neste mês'}.</p>`) };
}

// Seção inteira (cabeçalho, seletor e cards) da lente Família. marcar = marcarCard de js/hoje-favoritos.js.
// Sem nenhum card em nenhum período, devolve '' (a seção some).
export function montarSecaoFamilia(ind, marcar) {
    if (!ind || ind.pode_ver === false) return '';
    const algum = ['viagens', 'medidas', 'vacinas', 'diarias', 'aniversarios', 'eventos', 'documentos'].some(k => Array.isArray(ind[k]) && ind[k].length);
    if (!algum) return '';
    ultimo = { ind, marcar };
    const r = corpo(ind, marcar);
    if (!r.cards.length && periodo === 'ano') return '';
    return `<section id="rz-fam-ano" class="rz-fam-sec">${r.html}</section>`;
}

if (typeof window !== 'undefined') {
    window.rzFamPeriodo = function (p) {
        if (!ROTULO[p] || !ultimo) return;
        periodo = p;
        const el = document.getElementById('rz-fam-ano');
        if (!el) return;
        el.innerHTML = corpo(ultimo.ind, ultimo.marcar).html;
        if (typeof rzIcones === 'function') rzIcones();
    };
}
