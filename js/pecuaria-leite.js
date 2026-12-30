// ============================================================================
// pecuaria-leite.js — Raiz Patrimônio · Pecuária · Leite (programa, grupos de produção, lançar pesagem e cards)
// Versão: 2.7.0 · 30/12/2026
//
// v2.7.0 (30/12/2026, sessão 20261230-1318-graficos-largura, demanda e1736e90; Nicola 30/12 13:18: "mais um card com letras grandes no computador")
// — Litros por vaca e Litros por dia desenham na largura real do cartão e a letra usa --fs-graf. Versão anterior: 2.6.0.
//
// v2.6.0 (30/12/2026, sessão 20261230-0127-leite-estimado, demanda e32bdcaf; Nicola 30/12 01:25) — o gráfico do card Leite é o leite estimado de
// cada mês, com o total do ano; litros no dia, por pesagem, fica só na tela da produção. Versão anterior: 2.5.0.
//
// v2.5.0 (30/12/2026, sessão 20261230-0035-patrimonio-computador, demanda e32bdcaf; Nicola 30/12 00:29)
// — card Leite da ficha do lote com o gráfico da produção (litros no dia, por pesagem inteira); lançar é a linha "+" e a produção abre por
// linha, sem botão no card. O gráfico da média não estica no computador. Versão anterior: 2.4.0.
//
// v2.4.0 (25/12/2026, sessão 20261225-1150-virada-0501, demanda e32bdcaf; FICHA_MEDICOES_CICLOS_E_TRABALHO_RAIZ v1.1.0, seção 1, de acordo
// do Nicola 25/12 11:46) — o ano vira em 05/01, ou na primeira pesagem do ano novo; com mais de um ano, escolha do ano no topo; cada ano
// mostra os números e as pesagens dele. Versão anterior: 2.3.0.
//
// v2.3.0 (24/12/2026, sessão 20261224-2235-virada-ciclo, demanda e32bdcaf; FICHA_ROTINA_FAZENDA_E_CICLO_RAIZ v1.0.0, Parte A, de acordo do
// Nicola 24/12 22:32) — ciclo "A fechar": o Resumo mostra o que falta para o ano fechar sozinho (resultado.pendencias, da
// fn_ciclo_anual_virar). Versão anterior: 2.2.0.
// --------------------------------------------------------------------------
// Versões anteriores (v2.2.0 … v2.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '2.7.0';

import * as api from './cofre-api.js';
import { naLargura } from './nucleo/colunas.js'; // v2.7.0

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const erroDe = (e) => aviso(g('rzMensagemDeErro') ? g('rzMensagemDeErro')(e?.message || '') : (e?.message || 'Não deu certo.'), 'erro');
const nf = (n, c = 1) => Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const dataBR = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '');
const dm = (iso) => dataBR(iso).slice(0, 5);
const vacas = (n) => `${n} vaca${n === 1 ? '' : 's'}`;
const sinal = (v, c = 1) => (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), c);
const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const diaISO = (menos = 0) => { const d = new Date(); d.setDate(d.getDate() - menos); return isoLocal(d); };
const entreDias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const media = (v) => (v.length ? v.reduce((s, x) => s + x.l, 0) / v.length : 0);
const CHAVE = 'rz-leite-faixas';
const faixas = () => { try { const v = JSON.parse(localStorage.getItem(CHAVE)); if (Array.isArray(v) && v.length === 3 && v[0] > v[1] && v[1] > v[2] && v[2] > 0) return v; } catch { /* aparelho sem armazenamento */ } return [30, 20, 10]; };
const telVisivel = (t) => { const d = String(t || '').replace(/^55/, ''); return d.length >= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}` : t; };
const voltarHtml = (txt) => `<button type="button" class="rz-ctl-todos" data-lt-voltar><i data-lucide="chevron-left"></i>${esc(txt)}</button>`;

let atual = null; // "Vacas por produção": { ativo, dados, aberto, todasQuedas, voltar }
let prog = null;  // tela do programa: { a, d, r, P, aba, lente, aberto, metrica, ... }

async function ler(ativoId, data) {
    const { data: r, error } = await api.dbAuth.rpc('fn_membros_medicoes', { p_ativo_id: ativoId, p_data: data || null });
    if (error) throw error;
    return r;
}
const clienteDe = (a) => a.cliente_id || (typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : null);

// ============================================================================ contas
/** Pesagens com 20 vacas ou mais, cada uma com { t, v: [{ id, b, l litros, d dias de leite, p partos }] }. */
export function pesagensDe(r) {
    const P = (r?.hdatas || []).map(t => ({ t: String(t).slice(0, 10), v: [] }));
    (r?.rebanho || []).forEach(x => {
        const ini = (x.i || []).filter(Boolean).map(s => String(s).slice(0, 10)).sort();
        P.forEach((p, k) => {
            const l = x.h?.[k]; if (l == null) return;
            const ate = ini.filter(i => i <= p.t), u = ate[ate.length - 1];
            p.v.push({ id: x.id, b: x.b, l: Number(l), d: u ? entreDias(u, p.t) : null, p: Math.max(1, (x.p || 0) - (ini.length - ate.length)) });
        });
    });
    return P.filter(p => p.v.length);
}
export function agrupamentos() {
    const [a, b, c] = faixas(), n = (x) => nf(x, Number.isInteger(x) ? 0 : 1);
    return {
        prod: { nome: 'Produção', g: [['Alta', `${n(a)} L ou mais`, x => x.l >= a], ['Média', `de ${n(b)} a ${n(a)} L`, x => x.l >= b && x.l < a], ['Baixa', `de ${n(c)} a ${n(b)} L`, x => x.l >= c && x.l < b], ['Muito baixa', `menos de ${n(c)} L`, x => x.l < c]] },
        fase: { nome: 'Dias de leite', g: [['Começo', 'até 100 dias do parto', x => x.d != null && x.d <= 100], ['Meio', 'de 101 a 200 dias', x => x.d > 100 && x.d <= 200], ['Fim', 'de 201 a 305 dias', x => x.d > 200 && x.d <= 305], ['Passou', 'mais de 305 dias', x => x.d > 305]] },
        cria: { nome: 'Partos', g: [['1º parto', 'primeira cria', x => x.p === 1], ['2º parto', 'segunda cria', x => x.p === 2], ['3º ou mais', 'vacas adultas', x => x.p >= 3]] },
    };
}
/** Vacas com menos de 60% da média das que têm os mesmos dias de leite, a partir do 10º dia. */
export function abaixoDoEsperado(p) {
    const o = [];
    agrupamentos().fase.g.forEach(q => { const v = p.v.filter(q[2]), m = media(v); v.forEach(x => { if (x.d >= 10 && x.l < m * 0.6) o.push({ ...x, m }); }); });
    return o.sort((x, y) => x.l / x.m - y.l / y.m);
}
function mudancas(U, A) {
    const G = agrupamentos().prod.g, fx = (x) => G.findIndex(q => q[2](x)), antes = new Map(A.v.map(x => [x.id, x])), s = [], d = [];
    U.v.forEach(x => { const y = antes.get(x.id); if (!y) return; const i = fx(x), j = fx(y); if (i < j) s.push({ ...x, a: y.l }); if (i > j) d.push({ ...x, a: y.l }); });
    return { s, d: d.sort((p, q) => (p.l - p.a) - (q.l - q.a)) };
}
/** Pesagem parcial: menos de 80% das vacas esperadas (as com leite hoje, se for desta semana; senão, a mediana das pesagens). */
function esperadas(r, data) {
    if (entreDias(data, diaISO()) <= 7 && r.em_leite) return r.em_leite;
    const n = (r.datas || []).map(x => x.vacas || 0).filter(x => x >= 20).sort((a, b) => a - b);
    return n.length ? n[Math.floor(n.length / 2)] : 0;
}
const ehParcial = (r, x) => (x.vacas || 0) < 0.8 * esperadas(r, x.data);
/** Litros estimados de cada mês: entre duas pesagens inteiras a produção do dia caminha de uma para a outra; antes da primeira e
 *  depois da última, dentro do mesmo mês, repete a mais próxima. Mesma conta da fn_membros_medicoes para o robô. */
export function estimadoPorMes(r) {
    const D = (r?.datas || []).filter(x => x.vacas && !ehParcial(r, x)).map(x => ({ t: String(x.data).slice(0, 10), l: Number(x.litros) / x.vacas * Math.max(x.vacas, entreDias(x.data, diaISO()) <= 7 ? r.em_leite || 0 : 0) }));
    if (!D.length) return [];
    const u = D[D.length - 1].t, [au, mu] = u.split('-').map(Number), fimMes = isoLocal(new Date(au, mu, 0)), limite = fimMes < diaISO() ? fimMes : (diaISO() > u ? diaISO() : u);
    const M = new Map(), d = new Date(D[0].t.slice(0, 7) + '-01T12:00:00');
    for (let k = 0, iso = isoLocal(d); iso <= limite; d.setDate(d.getDate() + 1), iso = isoLocal(d)) {
        while (k < D.length - 1 && D[k + 1].t <= iso) k++;
        const a = D[k], b = D[k + 1], l = iso < a.t || !b ? a.l : a.l + (b.l - a.l) * entreDias(a.t, iso) / entreDias(a.t, b.t), m = iso.slice(0, 7), x = M.get(m) || { mes: m, litros: 0, dias: 0 };
        x.litros += l; x.dias++; M.set(m, x);
    }
    return [...M.values()];
}
export function estimadoNoAno(r, ano) {
    const L = estimadoPorMes(r).filter(x => x.mes.slice(0, 4) === String(ano));
    return L.length ? { litros: L.reduce((s, x) => s + x.litros, 0), de: L[0].mes, ate: L[L.length - 1].mes, meses: L } : null;
}
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const nomeMes = (m) => MES[Number(m.slice(5, 7)) - 1], Maiu = (x) => x[0].toUpperCase() + x.slice(1);
const litrosCurto = (l) => (l >= 1e6 ? nf(l / 1e6, 2) + ' mi L' : l >= 1e4 ? nf(l / 1e3, 0) + ' mil L' : nf(l, 0) + ' L');

// ============================================================================ pedaços de tela
function barrasMedia(P) {
    const t = P.slice(-8), M = t.map(p => media(p.v)), mx = Math.max(...M);
    return naLargura((W) => { const bw = W / t.length; return `<svg viewBox="0 0 ${W} 136" width="100%" role="img" aria-label="Média de litros por vaca em cada pesagem" style="display:block">${M.map((m, i) => {
        const h = m / mx * 88, X = i * bw + bw / 2;
        return `<rect x="${i * bw + 4}" y="${106 - h}" width="${bw - 8}" height="${h}" rx="3" fill="var(--ramo-acc)" opacity="${i === M.length - 1 ? 1 : .32}"/><text x="${X}" y="${101 - h}" text-anchor="middle" style="font-size:var(--fs-graf)" font-weight="600" fill="var(--ink)">${nf(m)}</text><text x="${X}" y="124" text-anchor="middle" style="font-size:var(--fs-graf)" fill="var(--muted)">${dm(t[i].t)}</text>`; }).join('')}</svg>`; }, 340, 'margin-top:8px;max-width:520px');
}
/** Colunas com o valor em cima. C: [{ v, topo, pe }]; W: largura real do lugar, para o texto não esticar no computador. */
function colunas(C, W, rotulo) {
    const bw = W / C.length, lb = Math.min(bw - (bw < 34 ? 4 : 8), 64), mx = Math.max(...C.map(x => x.v)) || 1;
    return `<svg viewBox="0 0 ${W} 136" width="100%" role="img" aria-label="${esc(rotulo)}: ${C.map(x => `${esc(x.pe)} ${x.topo}`).join(', ')}" style="display:block">${C.map((x, i) => {
        const h = x.v / mx * 88, X = i * bw + bw / 2, u = i === C.length - 1;
        return `<rect x="${X - lb / 2}" y="${106 - h}" width="${lb}" height="${h}" rx="3" fill="var(--ramo-acc)" opacity="${u ? 1 : .32}"/><text x="${X}" y="${101 - h}" text-anchor="middle" style="font-size:var(--fs-graf)" font-weight="${u ? 600 : 500}" fill="var(${u ? '--ink' : '--muted'})">${x.topo}</text><text x="${X}" y="124" text-anchor="middle" style="font-size:var(--fs-graf)" fill="var(--muted)">${esc(x.pe)}</text>`; }).join('')}</svg>`;
}
/** Desenha as colunas na largura do lugar e refaz quando ela muda. */
function pintarColunas(alvo, C, rotulo) {
    if (!alvo) return;
    const pintar = () => { const w = Math.round(alvo.clientWidth); if (w > 0 && w !== Number(alvo.dataset.w)) { alvo.dataset.w = w; alvo.innerHTML = colunas(C, w, rotulo); } };
    pintar(); if (typeof ResizeObserver === 'function') new ResizeObserver(pintar).observe(alvo); else if (!alvo.dataset.w) alvo.innerHTML = colunas(C, 340, rotulo);
}
const ate = (r, C) => r.datas.filter(x => !C?.fim_previsto || String(x.data).slice(0, 10) <= String(C.fim_previsto).slice(0, 10)); // como a média por vaca: até o fim do ano escolhido
const pesagensInteiras = (r, C) => ate(r, C).filter(x => x.vacas && !ehParcial(r, x)).slice(-8);
const barra = (pct) => `<span class="rz-lt-bar"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></span>`;
const seg = (attr, ops, sel) => `<div class="rz-seg" style="margin:10px 0">${ops.map(([k, n]) => `<button type="button" ${attr}="${k}" class="${k === sel ? 'rz-on' : ''}" aria-pressed="${k === sel}">${esc(n)}</button>`).join('')}</div>`;
const tab = (cab, linhas) => `<table class="rz-lt-tab"><thead><tr>${cab.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${linhas.join('')}</tbody></table>`;
const brinco = (x) => `<button type="button" class="rz-lt-br" data-lt-vaca="${esc(x.id)}">${esc(x.b)}</button>`;

// ============================================================================ card "Leite" na ficha do lote
export async function montarCardLeite(a) {
    const painel = document.getElementById('fa-painel-resumo'); if (!painel || !a) return;
    let r;
    try { r = await ler(a.id); } catch (e) { console.warn('[pecuaria-leite]', e?.message || e); r = null; }
    if (!r?.pode_ver || (!r.datas.length && !r.em_leite && !r.links.length)) { document.getElementById('fa-card-leite')?.remove(); return; }
    let card = document.getElementById('fa-card-leite');
    if (!card) {
        card = document.createElement('div'); card.id = 'fa-card-leite'; card.className = 'rz-card';
        const ref = document.getElementById('fa-card-membros') || painel.querySelector('.rz-card');
        if (ref) ref.insertAdjacentElement('beforebegin', card); else painel.prepend(card);
    }
    const u = r.datas[r.datas.length - 1], M = estimadoPorMes(r).slice(-12), fim = M[M.length - 1], est = fim && estimadoNoAno(r, fim.mes.slice(0, 4));
    const parcial = fim && fim.dias < new Date(Number(fim.mes.slice(0, 4)), Number(fim.mes.slice(5, 7)), 0).getDate();
    const graf = M.length ? `<div class="rz-group rz-group-t"><span>Estimado por mês, mil L</span><span style="white-space:nowrap">${fim.mes.slice(0, 4)}: ${litrosCurto(est.litros)}</span></div><div data-lt-graf></div>${parcial ? `<p class="rz-desc" style="margin:4px 0 0">${Maiu(nomeMes(fim.mes))}: ${fim.dias} dias.</p>` : ''}` : '';
    card.innerHTML = `<div class="rz-card-h"><h3>Leite</h3><span class="rz-sub">${u ? 'Pesagem de ' + dataBR(u.data) : 'Nenhuma pesagem'}</span></div>
        <div class="rz-kpis"><div class="rz-kpi"><small>Por vaca</small><b>${u && u.vacas ? nf(u.litros / u.vacas) + ' L' : '–'}</b></div>
        <div class="rz-kpi"><small>No dia</small><b>${u ? nf(u.litros, 0) + ' L' : '–'}</b></div></div>${graf}
        <div class="rz-list" style="margin-top:8px"><div class="rz-row rz-link" role="button" tabindex="0" data-lt-abrir><div class="rz-ic"><i data-lucide="milk"></i></div><div class="rz-tx"><b>${u ? 'Ver a produção' : 'Vacas por produção'}</b><span>${u ? 'Grupos, pesagens e mês a mês' : 'Quem tem leite hoje'}</span></div><i data-lucide="chevron-right" class="rz-chev"></i></div></div>
        ${r.pode_lancar ? '<button type="button" class="rz-add" data-lt-lancar><i data-lucide="plus"></i>Lançar pesagem</button>' : ''}`;
    pintarColunas(card.querySelector('[data-lt-graf]'), M.map(x => ({ v: x.litros, topo: nf(x.litros / 1e3, x.litros < 1e4 ? 1 : 0), pe: nomeMes(x.mes).slice(0, 3) })), 'Leite estimado por mês, em mil litros');
    icones();
    card.querySelector('[data-lt-lancar]')?.addEventListener('click', () => abrirLancar(a));
    card.querySelector('[data-lt-abrir]').addEventListener('click', () => (u ? abrirProducaoDoLote(a) : abrirRelatorio(a, r)));
}
/** Uma pesagem pela data (ficha do item Pesagem do leite). */
export async function abrirPesagem(a, data) {
    try { await abrirRelatorio(a, await ler(a.id, data)); } catch (e) { erroDe(e); }
}
const dia10 = (x) => String(x || '').slice(0, 10);
/** Pesagens até o fim do ciclo aberto na tela (a comparação com a pesagem anterior atravessa o ano). */
const pesagensAte = (r, C) => pesagensDe(r).filter(p => !C?.fim_previsto || p.t <= dia10(C.fim_previsto));
const noCiclo = (x, C) => !C || (dia10(x.data) >= dia10(C.inicio) && dia10(x.data) <= dia10(C.fim_previsto || '9999-12-31'));
/** Abre a tela do programa do lote; sem o programa ligado, abre a lista da última pesagem. */
export async function abrirProducaoDoLote(a) {
    const { data } = await api.dbAuth.from('ativo_programas').select('id').eq('ativo_id', a.id).eq('programa_codigo', 'controle_leiteiro').eq('situacao', 'ativo').limit(1);
    if (data?.[0]) (await import('./cofre-controles.js')).abrirExecucao(data[0].id); else abrirRelatorio(a);
}

// ============================================================================ tela do programa
/** o: { d detalhe da execução, ativo, abrirItem(id), verLista() }. */
export async function abrirPrograma(o) {
    if (!g('abrirSheet')) return;
    let r;
    try { r = await ler(o.ativo.id); } catch (e) { erroDe(e); return; }
    if (!r?.pode_ver) { o.verLista?.(); return; }
    prog = { aba: abaPedida(), lente: 'prod', aberto: null, metrica: 'media', ...o, a: o.ativo, r, P: pesagensAte(r, o.d.ciclo) };
    pintarPrograma();
}
async function reabrirPrograma(releia) {
    if (!prog) return;
    if (releia) { try { prog.r = await ler(prog.a.id); prog.P = pesagensAte(prog.r, prog.d.ciclo); } catch (e) { erroDe(e); } }
    pintarPrograma();
}
function pintarPrograma() {
    const d = prog.d, C = d.ciclo, nome = prog.a.nome_exibicao || prog.r.lote;
    g('abrirSheet')(g('rzSheetCabecalho')(C ? C.nome : 'Leite', nome) + '<div class="rz-sh-b" id="ltp-corpo"></div>'
        + (prog.r.pode_lancar ? '<div class="rz-sh-f"><button type="button" class="rz-btn rz-btn-1 rz-wide" data-ltp-lancar>Lançar pesagem</button></div>' : ''), { classe: 'rz-cheio' });
    document.querySelector('[data-ltp-lancar]')?.addEventListener('click', () => abrirLancar(prog.a, { voltar: (mudou) => reabrirPrograma(mudou), rotulo: 'Produção' }));
    desenharPrograma();
}
function desenharPrograma() {
    const el = document.getElementById('ltp-corpo'); if (!el) return;
    const Cs = prog.d.ciclos || [], anos = Cs.length > 1 ? `<div class="rz-chips" style="margin:0 0 4px">${Cs.map(c => `<button type="button" class="rz-chip ${c.id === prog.d.ciclo?.id ? 'rz-on' : ''}" data-ltp-ciclo="${esc(c.id)}">${esc(c.nome)}</button>`).join('')}</div>` : '';
    const abas = anos + seg('data-ltp-aba', [['resumo', 'Resumo'], ['grupos', 'Grupos'], ['pesagens', 'Pesagens']], prog.aba);
    el.innerHTML = abas + (prog.aba === 'grupos' ? abaGrupos() : prog.aba === 'pesagens' ? abaPesagens() : abaResumo());
    ligarPrograma(el);
}
const semPesagem = () => `<div class="rz-card"><p class="rz-desc" style="margin:0">Nenhuma pesagem ainda. ${prog.r.em_leite ? vacas(prog.r.em_leite) + ' com leite neste lote.' : ''}</p></div>`;
function abaResumo() {
    const { d, r, P } = prog, C = d.ciclo, doAno = r.datas.filter(x => noCiclo(x, C)), u = doAno[doAno.length - 1], ano = String(C?.inicio || diaISO()).slice(0, 4);
    const est = estimadoNoAno(r, ano), ult = est?.meses[est.meses.length - 1], custo = Number(d.custo?.realizado || 0) + Number(d.custo?.a_pagar || 0);
    const situ = C ? (C.situacao === 'fechado' ? ['neu', 'Fechado'] : C.situacao === 'a_fechar' ? ['warn', 'A fechar'] : ['ok', 'Em andamento']) : null;
    const st = situ ? (g('renderStatus') ? g('renderStatus')(situ[0], situ[1]) : esc(situ[1])) : '';
    const parc = u && ehParcial(r, u) ? `<p class="rz-desc" style="margin:0 0 6px">Última pesagem parcial: ${u.vacas} de ${esperadas(r, u.data)} vacas.</p>` : '';
    return `<div class="rz-card"><div class="rz-card-h"><h3>${esc(C?.nome || 'Produção')}</h3><span>${st}</span></div>
            <div class="rz-kpis" style="margin-bottom:8px"><div class="rz-kpi"><small>Por vaca</small><b>${u?.vacas ? nf(u.litros / u.vacas) + ' L' : '–'}</b></div>
            <div class="rz-kpi"><small>Medido${u ? ' em ' + dm(u.data) : ' no dia'}</small><b>${u ? nf(u.litros, 0) + ' L' : '–'}</b></div>
            <div class="rz-kpi"><small>${ult ? Maiu(nomeMes(ult.mes)) : 'Mês'}, estimado</small><b>${ult ? litrosCurto(ult.litros) : '–'}</b></div>
            <div class="rz-kpi"><small>${ano}, estimado</small><b>${est ? litrosCurto(est.litros) : '–'}</b></div></div>
            ${C?.situacao === 'a_fechar' && C.resultado?.pendencias?.length ? `<p class="rz-desc" style="margin:0 0 6px"><b>Falta para fechar o ano:</b><br>${C.resultado.pendencias.map(esc).join('<br>')}</p>` : ''}${C?.situacao === 'a_fechar' ? `<p class="rz-desc" style="margin:0 0 6px">Fecha em ${fechaEm(C)} ou na primeira pesagem do ano novo.</p>` : ''}${C?.situacao === 'fechado' && C.resultado?.pendencias?.length ? `<p class="rz-desc" style="margin:0 0 6px"><b>Fechou com pendência:</b><br>${C.resultado.pendencias.map(esc).join('<br>')}</p>` : ''}${parc}<p class="rz-desc" style="margin:0">${est ? `Ano: soma de ${nomeMes(est.de)} a ${nomeMes(est.ate)}. ` : ''}Custo por litro: ${est && custo ? 'R$ ' + nf(custo / est.litros, 2) : 'aparece quando houver despesa neste ciclo'}.</p></div>
        ${P.length ? `<div class="rz-card"><div class="rz-card-h"><h3>Litros por vaca</h3><span class="rz-sub">média de cada pesagem</span></div>${barrasMedia(P)}</div>` : semPesagem()}
        ${pesagensInteiras(r, C).length ? `<div class="rz-card"><div class="rz-card-h"><h3>Litros no dia</h3><span class="rz-sub">por pesagem</span></div><div data-ltp-dia></div>${pesagensInteiras(r, C).length < ate(r, C).slice(-8).length ? '<p class="rz-desc" style="margin:4px 0 0">Pesagem parcial não entra.</p>' : ''}</div>` : ''}
        ${est ? `<div class="rz-card"><div class="rz-card-h"><h3>Leite por mês, estimado</h3></div>${tab(['Mês', 'Por dia', 'No mês'], [...est.meses].reverse().map(x => `<tr><td>${Maiu(nomeMes(x.mes))}${x.dias < 28 ? ` <small>${x.dias} dias</small>` : ''}</td><td>${nf(x.litros / x.dias, 0)} L</td><td><b>${nf(x.litros, 0)} L</b></td></tr>`))}
            <p class="rz-desc" style="margin:8px 0 0">Média por vaca × vacas com leite × dias do mês. Entre duas pesagens, a média caminha de uma para a outra. Pesagem com menos de 80% das vacas não entra.</p></div>` : ''}
        <div class="rz-card"><div class="rz-card-h"><h3>Rotina</h3></div><div class="rz-list">${(d.itens || []).map(i => `<div class="rz-row rz-link" role="button" tabindex="0" data-ltp-item="${esc(i.id)}"><div class="rz-tx"><b>${esc(i.titulo)}</b><span>${i.proximo?.data ? (i.proximo.data < diaISO() ? 'Venceu ' : 'Próxima ') + dataBR(i.proximo.data) : 'Sem data'}</span></div><i data-lucide="chevron-right" class="rz-chev"></i></div>`).join('')}</div>
            ${prog.verLista ? '<button type="button" class="rz-btn rz-btn-3 rz-wide" data-ltp-lista>Ciclo, fases e custos</button>' : ''}</div>`;
}
function abaGrupos() {
    const { P } = prog; if (!P.length) return semPesagem();
    const U = P[P.length - 1], A = P[P.length - 2], L = agrupamentos()[prog.lente], M = L.g.map(q => media(U.v.filter(q[2]))), mx = Math.max(...M, 1);
    const grupos = L.g.map((q, i) => {
        const v = U.v.filter(q[2]), o = A ? A.v.filter(q[2]) : [], on = prog.aberto === i;
        const dif = !A ? '' : prog.lente === 'prod' ? (v.length === o.length ? 'igual' : sinal(v.length - o.length, 0) + (Math.abs(v.length - o.length) === 1 ? ' vaca' : ' vacas')) : (o.length && v.length ? sinal(M[i] - media(o)) + ' L' : '');
        const cor = !A || prog.lente === 'prod' || !o.length || !v.length ? '' : M[i] < media(o) ? 'rz-lt-dn' : 'rz-lt-up';
        return `<div class="rz-lt-g"><button type="button" data-ltp-grupo="${i}" aria-expanded="${on}"><span class="rz-lt-l"><b>${q[0]}</b><b class="rz-lt-n">${v.length ? nf(M[i]) : '–'} <small>L por vaca</small></b></span>${barra(M[i] / mx * 100)}
            <span class="rz-lt-l rz-desc"><span>${q[1]} · ${vacas(v.length)}</span><span class="${cor}">${dif}</span></span></button>
            ${on && v.length ? tab(['Brinco', 'Litros', 'Dias', 'Partos'], [...v].sort((x, y) => y.l - x.l).slice(0, prog.todosG === i ? 999 : 10).map(x => `<tr><td>${brinco(x)}</td><td>${nf(x.l)}</td><td>${x.d ?? '–'}</td><td>${x.p ?? '–'}</td></tr>`))
                + (v.length > 10 && prog.todosG !== i ? `<button type="button" class="rz-btn rz-btn-3 rz-wide" data-ltp-todosg="${i}">Ver as ${v.length}</button>` : '') : ''}</div>`; }).join('');
    const q5 = P.slice(-4), cel = (v) => (prog.metrica === 'media' ? (v.length ? nf(media(v)) : '–') : v.length);
    const m = A ? mudancas(U, A) : null, b = abaixoDoEsperado(U);
    return `<div class="rz-card"><div class="rz-card-h"><h3>Média por grupo</h3><span class="rz-sub">${dataBR(U.t)}${A ? ', antes ' + dm(A.t) : ''}</span></div>
            ${seg('data-ltp-lente', Object.entries(agrupamentos()).map(([k, x]) => [k, x.nome]), prog.lente)}${grupos}
            <p class="rz-desc" style="margin:0;padding-top:10px;border-top:1px solid var(--line)">Rebanho: <b>${nf(media(U.v))} L por vaca</b> em ${vacas(U.v.length)}</p></div>
        <div class="rz-card"><div class="rz-card-h"><h3>Mês a mês</h3></div>${seg('data-ltp-metrica', [['media', 'Média'], ['n', 'Vacas']], prog.metrica)}
            ${tab(['Grupo', ...q5.map(p => dm(p.t))], [...L.g.map(q => `<tr><td>${q[0]}</td>${q5.map(p => `<td>${cel(p.v.filter(q[2]))}</td>`).join('')}</tr>`), `<tr><td><b>Rebanho</b></td>${q5.map(p => `<td><b>${cel(p.v)}</b></td>`).join('')}</tr>`])}</div>
        ${m && (m.s.length || m.d.length) ? `<div class="rz-card"><div class="rz-card-h"><h3>Mudaram de grupo</h3><span class="rz-sub">de ${dm(A.t)} a ${dm(U.t)}</span></div>
            <div class="rz-kpis" style="margin-bottom:4px"><div class="rz-kpi"><small>Subiram</small><b class="rz-lt-up">${m.s.length}</b></div><div class="rz-kpi"><small>Desceram</small><b class="rz-lt-dn">${m.d.length}</b></div></div>
            ${m.d.length ? tab(['Desceram', 'Antes', 'Agora'], (prog.todosD ? m.d : m.d.slice(0, 6)).map(x => `<tr><td>${brinco(x)}</td><td>${nf(x.a)}</td><td>${nf(x.l)}</td></tr>`)) : ''}${m.d.length > 6 && !prog.todosD ? '<button type="button" class="rz-btn rz-btn-3 rz-wide" data-ltp-mais="todosD">Ver todas</button>' : ''}</div>` : ''}
        ${b.length ? `<div class="rz-card"><div class="rz-card-h"><h3>Abaixo do esperado · ${b.length}</h3></div><p class="rz-desc" style="margin:0">Menos de 60% da média das vacas com os mesmos dias de leite. Conta a partir do 10º dia.</p>
            ${tabelaAbaixo(prog.todosB ? b : b.slice(0, 8))}${b.length > 8 && !prog.todosB ? '<button type="button" class="rz-btn rz-btn-3 rz-wide" data-ltp-mais="todosB">Ver todas</button>' : ''}</div>` : ''}`;
}
const tabelaAbaixo = (L) => tab(['Brinco', 'Litros', 'Média', 'Dias'], L.map(x => `<tr><td>${brinco(x)}</td><td>${nf(x.l)}</td><td>${nf(x.m)}</td><td>${x.d}</td></tr>`));
const fechaEm = (C) => { const x = new Date(dia10(C.fim_previsto) + 'T12:00:00'); x.setDate(x.getDate() + 5); return dataBR(isoLocal(x)); };
function abaPesagens() {
    const { r, d } = prog, D = [...r.datas].reverse(), C = d.ciclo, primeiro = !(d.ciclos || []).some(c => c.inicio < C?.inicio);
    const lista = (tit, f) => { const L = D.map((x, i) => [x, D[i + 1]]).filter(([x]) => f(x)); return !L.length ? '' : `<div class="rz-card"><div class="rz-card-h"><h3>${esc(tit)}</h3><span class="rz-sub">${L.length} ${L.length === 1 ? 'pesagem' : 'pesagens'}</span></div><div class="rz-list">${L.map(([x, ant]) => linhaPesagem({ ...x, parcial: ehParcial(r, x) }, ant)).join('')}</div></div>`; };
    return (lista(C?.nome || 'Pesagens', x => noCiclo(x, C)) || `<div class="rz-card"><p class="rz-desc" style="margin:0">Nenhuma pesagem em ${esc(C?.nome || 'produção')}.</p></div>`)
        + (C && primeiro ? lista('Antes de ' + dia10(C.inicio).slice(0, 4), x => dia10(x.data) < dia10(C.inicio)) : '') + acesso(r);
}
/** Linha de uma pesagem (também usada na ficha do item Pesagem do leite). */
export function linhaPesagem(x, ant, attr = `data-ltp-data="${esc(x.data)}"`) {
    const m = x.vacas ? x.litros / x.vacas : 0, v = ant?.vacas ? m - ant.litros / ant.vacas : null;
    return `<div class="rz-row rz-link" role="button" tabindex="0" ${attr}><div class="rz-ic"><i data-lucide="milk"></i></div><div class="rz-tx"><b>${dataBR(x.data)}</b><span>${nf(x.litros, 0)} L · ${vacas(x.vacas || 0)}${x.parcial ? ' · parcial' : ''}</span></div>
        <div class="rz-rt" style="text-align:right"><b>${nf(m)} L</b><small style="display:block" class="${v == null ? 'rz-sub' : v < 0 ? 'rz-lt-dn' : 'rz-lt-up'}">${v == null ? 'por vaca' : sinal(v) + ' L'}</small></div></div>`;
}
function abrirVaca(id, voltar) {
    import('./cofre-membros.js').then(m => m.abrirFichaMembro(id, { voltar })).catch(() => aviso('Não consegui abrir a vaca.', 'erro'));
}
function ligarPrograma(el) {
    pintarColunas(el.querySelector('[data-ltp-dia]'), pesagensInteiras(prog.r, prog.d.ciclo).map(x => ({ v: Number(x.litros), topo: nf(x.litros, 0), pe: dm(x.data) })), 'Litros no dia, por pesagem');
    icones();
    const toque = (sel, fn) => el.querySelectorAll(sel).forEach(x => x.addEventListener('click', () => fn(x)));
    const de = (attr, campo, fn) => toque(`[${attr}]`, x => { prog[campo] = x.getAttribute(attr); prog.aberto = null; prog.todosG = null; fn?.(); desenharPrograma(); });
    de('data-ltp-aba', 'aba', () => { el.scrollTop = 0; }); de('data-ltp-lente', 'lente'); de('data-ltp-metrica', 'metrica');
    toque('[data-ltp-grupo]', x => { const i = Number(x.dataset.ltpGrupo); prog.aberto = prog.aberto === i ? null : i; desenharPrograma(); });
    toque('[data-ltp-todosg]', x => { prog.todosG = Number(x.dataset.ltpTodosg); desenharPrograma(); });
    toque('[data-ltp-mais]', x => { prog[x.dataset.ltpMais] = true; desenharPrograma(); });
    toque('[data-ltp-ciclo]', async x => { if (x.dataset.ltpCiclo !== prog.d.ciclo?.id) (await import('./cofre-controles.js')).abrirExecucao(prog.d.programa.id, x.dataset.ltpCiclo); });
    toque('[data-ltp-item]', x => prog.abrirItem?.(x.dataset.ltpItem));
    toque('[data-ltp-lista]', () => prog.verLista());
    toque('[data-ltp-data]', async x => abrirRelatorio(prog.a, await ler(prog.a.id, x.dataset.ltpData).catch(() => null), { voltar: () => reabrirPrograma(false) }));
    toque('[data-lt-vaca]', x => abrirVaca(x.dataset.ltVaca, () => reabrirPrograma(false)));
    ligarAcesso(el, prog.a, prog.r, () => reabrirPrograma(true));
}

// ============================================================================ lançar pesagem no app
let L = null;
const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
/** Folha "Lançar pesagem": dia, brinco e litros. opc: { data, voltar(mudou), rotulo }. */
export async function abrirLancar(a, opc = {}) {
    if (!g('abrirSheet')) return;
    const { data, error } = await api.dbAuth.rpc('fn_ativo_membros', { p_ativo_id: a.id, p_busca: null, p_limite: 1000, p_saidos: false, p_categoria: 'vaca' });
    if (error) { erroDe(error); return; }
    L = { a, opc, data: opc.data || diaISO(), rebanho: (data?.lista || []).map(m => ({ id: m.id, b: m.identificador, leite: !!m.em_leite, u: [...(m.h || [])].reverse().find(x => x != null) ?? null })),
        dia: new Map(), sel: null, faltam: false, mudou: false, novas: [] };
    if (!L.rebanho.length) { aviso('Cadastre as vacas deste lote antes de lançar.', 'erro'); return; }
    const fim = () => { const m = L?.mudou; if (m) { montarCardLeite(a); window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos')); } return m; };
    g('abrirSheet')(g('rzSheetCabecalho')('Lançar pesagem', a.nome_exibicao || '') + '<div class="rz-sh-b" id="ltl-corpo"></div>', { classe: 'rz-cheio', aoFechar: () => { fim(); opc.aoFechar?.(L?.mudou); } });
    L.fim = fim;
    await lerDia();
}
async function lerDia() {
    L.dia = new Map(); L.sel = null; L.novas = [];
    try { const r = await ler(L.a.id, L.data); if (r?.data === L.data) (r.vacas || []).forEach(x => L.dia.set(x.id, Number(x.l))); } catch (e) { erroDe(e); }
    pintarLancar();
}
const totalDia = () => [...L.dia.values()].reduce((s, x) => s + x, 0);
function resumoDiaHtml() {
    const comLeite = L.rebanho.filter(v => v.leite), faltam = comLeite.filter(v => !L.dia.has(v.id)), n = L.dia.size;
    const nome = (id) => L.rebanho.find(v => v.id === id)?.b || '?';
    const ordem = [...L.novas.filter(id => L.dia.has(id)), ...[...L.dia.keys()].filter(id => !L.novas.includes(id)).sort((x, y) => nome(x).localeCompare(nome(y), 'pt-BR', { numeric: true }))];
    return `<div class="rz-card"><div class="rz-card-h"><h3>${n ? `${vacas(n)} · ${nf(totalDia(), 0)} L` : 'Nenhuma vaca neste dia'}</h3><span class="rz-sub">${n ? nf(totalDia() / n) + ' L por vaca' : ''}</span></div>${barra(comLeite.length ? (comLeite.length - faltam.length) / comLeite.length * 100 : 0)}
            ${n ? `<div class="rz-list">${ordem.slice(0, L.todas ? 999 : 6).map(id => { const v = L.rebanho.find(x => x.id === id), u = v?.u; return `<div class="rz-row rz-link" role="button" tabindex="0" data-ltl-vaca="${esc(id)}"><div class="rz-tx"><b>${esc(nome(id))}</b>${u != null ? `<span>Antes ${nf(u)} L</span>` : ''}</div><div class="rz-rt"><b>${nf(L.dia.get(id))} L</b></div></div>`; }).join('')}</div>
            ${ordem.length > 6 && !L.todas ? `<button type="button" class="rz-btn rz-btn-3 rz-wide" data-ltl-todas>Ver as ${ordem.length}</button>` : ''}` : ''}</div>
        ${faltam.length ? `<div class="rz-card"><button type="button" class="rz-lt-falta" data-ltl-faltam aria-expanded="${L.faltam}"><b>Faltam ${faltam.length}</b><i data-lucide="${L.faltam ? 'chevron-up' : 'chevron-down'}"></i></button>${L.faltam ? `<div class="rz-lt-brs">${faltam.map(v => `<button type="button" class="rz-chip" data-ltl-vaca="${esc(v.id)}">${esc(v.b)}</button>`).join('')}</div>` : ''}</div>` : ''}`;
}
function pintarLancar() {
    const el = document.getElementById('ltl-corpo'); if (!el || !L) return;
    const dias = [[diaISO(0), 'Hoje'], [diaISO(1), 'Ontem'], [diaISO(2), 'Anteontem']], outra = !dias.some(x => x[0] === L.data);
    el.innerHTML = `${L.opc.voltar ? voltarHtml(L.opc.rotulo || 'Voltar') : ''}${seg('data-ltl-dia', [...dias, ['outra', outra ? dm(L.data) : 'Outro dia']], outra ? 'outra' : L.data)}
        <div class="rz-f ${L.escolheDia ? '' : 'hidden'}" id="ltl-outra"><label for="ltl-data">Dia da pesagem</label><input type="date" id="ltl-data" max="${diaISO()}" value="${esc(L.data)}"></div>
        <div class="rz-card" id="ltl-form"></div><div id="ltl-resumo"></div>`;
    pintarForm(); pintarResumo(); icones();
    el.querySelector('[data-lt-voltar]')?.addEventListener('click', () => L.opc.voltar(L.fim()));
    el.querySelectorAll('[data-ltl-dia]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.ltlDia === 'outra') { L.escolheDia = true; pintarLancar(); return; }
        L.escolheDia = false; L.data = b.dataset.ltlDia; lerDia();
    }));
    el.querySelector('#ltl-data')?.addEventListener('change', (ev) => { const v = ev.target.value; if (v && v <= diaISO()) { L.data = v; L.escolheDia = false; lerDia(); } });
}
function pintarForm(focar) {
    const f = document.getElementById('ltl-form'); if (!f) return;
    const v = L.sel;
    if (!v) {
        f.innerHTML = '<div class="rz-f" style="margin:0"><label for="ltl-brinco">Brinco</label><input id="ltl-brinco" autocomplete="off" autocapitalize="characters" enterkeyhint="next" placeholder="Digite o número"></div><div class="rz-lt-brs" id="ltl-sug"></div>';
        const inp = f.querySelector('#ltl-brinco'), sug = f.querySelector('#ltl-sug');
        const achar = () => { const q = norm(inp.value); if (!q) return [];
            const peso = (x) => (norm(x.b) === q ? 0 : norm(x.b).startsWith(q) ? 1 : 2) * 4 + (x.leite ? 0 : 2) + (L.dia.has(x.id) ? 1 : 0);
            return L.rebanho.filter(x => norm(x.b).includes(q)).sort((x, y) => peso(x) - peso(y) || x.b.localeCompare(y.b, 'pt-BR', { numeric: true })).slice(0, 6); };
        inp.addEventListener('input', () => { const R = achar();
            sug.innerHTML = R.map(x => `<button type="button" class="rz-chip" data-ltl-vaca="${esc(x.id)}">${esc(x.b)}${x.leite ? '' : ' · sem leite'}</button>`).join('') || (inp.value.trim() ? '<p class="rz-desc" style="margin:8px 0 0">Nenhuma vaca com esse brinco neste lote.</p>' : '');
            ligarVacas(sug); });
        inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); const R = achar(), ex = R.find(x => norm(x.b) === norm(inp.value)) || (R.length === 1 ? R[0] : null); if (ex) escolher(ex.id); } });
        if (focar) inp.focus();
        return;
    }
    const ja = L.dia.get(v.id);
    f.innerHTML = `<div class="rz-card-h"><h3>Vaca ${esc(v.b)}</h3><button type="button" class="rz-lt-br" data-ltl-trocar>Trocar</button></div>
        <p class="rz-desc" style="margin:0 0 8px">${[v.leite ? '' : 'Sem leite no cadastro', v.u != null ? `Última: ${nf(v.u)} L` : 'Primeira pesagem'].filter(Boolean).join(' · ')}</p>
        <div class="rz-f" style="margin:0 0 10px"><label for="ltl-litros">Litros no dia</label><input id="ltl-litros" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${ja != null ? String(ja).replace('.', ',') : ''}"></div>
        <div style="display:flex;gap:8px">${ja != null ? '<button type="button" class="rz-btn rz-btn-3" data-ltl-tirar>Tirar</button>' : ''}<button type="button" class="rz-btn rz-btn-1" style="flex:1" data-ltl-salvar>Salvar</button></div>`;
    const inp = f.querySelector('#ltl-litros'), btn = f.querySelector('[data-ltl-salvar]');
    const salvar = async (valor) => {
        btn.disabled = true;
        const { error } = await api.dbAuth.rpc('fn_membros_medir', { p_ativo_id: L.a.id, p_data: L.data, p_leite: { [v.id]: valor }, p_canal: 'app' });
        if (error) { btn.disabled = false; erroDe(error); return; }
        L.mudou = true;
        if (valor == null) { L.dia.delete(v.id); aviso(`${v.b} saiu desta pesagem.`, 'sucesso'); }
        else { L.dia.set(v.id, valor); L.novas = [v.id, ...L.novas.filter(x => x !== v.id)]; aviso(`${v.b}: ${nf(valor)} L${v.u != null ? ` (${sinal(valor - v.u)})` : ''}`, 'sucesso'); }
        L.sel = null; pintarForm(true); pintarResumo(); icones();
    };
    const confirmar = () => { const t = inp.value.trim().replace(',', '.'), n = Number(t); if (!t || !(n > 0)) { aviso('Diga os litros desta vaca.', 'erro'); inp.focus(); return; } salvar(Math.round(n * 10) / 10); };
    btn.addEventListener('click', confirmar);
    inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); confirmar(); } });
    f.querySelector('[data-ltl-tirar]')?.addEventListener('click', () => salvar(null));
    f.querySelector('[data-ltl-trocar]').addEventListener('click', () => { L.sel = null; pintarForm(true); });
    inp.focus(); inp.select();
}
function escolher(id) { L.sel = L.rebanho.find(v => v.id === id) || null; pintarForm(true); document.getElementById('ltl-form')?.scrollIntoView({ block: 'nearest' }); }
function ligarVacas(el) { el.querySelectorAll('[data-ltl-vaca]').forEach(b => b.addEventListener('click', () => escolher(b.dataset.ltlVaca))); }
function pintarResumo() {
    const el = document.getElementById('ltl-resumo'); if (!el) return;
    el.innerHTML = resumoDiaHtml(); ligarVacas(el); icones();
    el.querySelector('[data-ltl-faltam]')?.addEventListener('click', () => { L.faltam = !L.faltam; pintarResumo(); });
    el.querySelector('[data-ltl-todas]')?.addEventListener('click', () => { L.todas = true; pintarResumo(); });
}

// ============================================================================ cards da Pecuária no Hoje
const TIT = { leite_vaca: 'Leite por vaca', leite_grupos: 'Grupos de produção', partos: 'Partos e cobertura', leite_olhar: 'Vacas para olhar' };
export const CARDS_LEITE = Object.keys(TIT);
/** Enche os cards [data-rz-leite] de `raiz`. progs: ids do programa Controle leiteiro (um por lote). Sem dado, o card sai. */
const lidos = new Map(); // progs → { em, dado }: os 4 cards leem uma vez só
async function lerCards(progs) {
    const k = progs.join(), c = lidos.get(k);
    if (c && Date.now() - c.em < 60000) return c.dado;
    const dado = (async () => {
        const { data: aps } = await api.dbAuth.from('ativo_programas').select('id, ativo_id, cliente_id').in('id', progs);
        const lotes = (await Promise.all((aps || []).map(async ap => { const r = await ler(ap.ativo_id).catch(() => null); return r?.pode_ver ? { ap, r, P: pesagensDe(r) } : null; }))).filter(x => x && x.P.length)
            .sort((x, y) => y.P[y.P.length - 1].v.length - x.P[x.P.length - 1].v.length);
        const { data: ag } = aps?.[0] ? await api.dbAuth.rpc('fn_membros_agenda', { p_cliente_id: aps[0].cliente_id, p_dias: 30 }) : { data: [] };
        return { lote: lotes[0] || null, varios: lotes.length > 1, agenda: Array.isArray(ag) ? ag : [] };
    })();
    lidos.set(k, { em: Date.now(), dado }); dado.catch(() => lidos.delete(k));
    return dado;
}
export async function preencherCards(raiz, progs) {
    const alvos = [...raiz.querySelectorAll('[data-rz-leite]')].filter(x => !x.dataset.pronto); if (!alvos.length || !progs?.length) return;
    alvos.forEach(x => { x.dataset.pronto = '1'; });
    let c; try { c = await lerCards(progs); } catch (e) { console.warn('[pecuaria-leite] cards:', e?.message || e); c = { agenda: [] }; }
    alvos.forEach(el => {
        const cod = el.dataset.rzLeite, card = el.closest('.rz-card'), html = cardHtml(cod, c);
        if (!html) { card?.remove(); return; }
        el.innerHTML = html;
        el.querySelectorAll('[data-lt-vaca]').forEach(b => b.addEventListener('click', () => abrirVaca(b.dataset.ltVaca)));
        el.querySelectorAll('[data-ltc-abrir]').forEach(b => b.addEventListener('click', () => { proximaAba = b.dataset.ltcAbrir; import('./cofre-controles.js').then(m => m.abrirExecucao(c.lote.ap.id)).catch(() => aviso('Não consegui abrir.', 'erro')); }));
        el.querySelectorAll('[data-ltc-lista]').forEach(b => b.addEventListener('click', () => abrirListaAgenda(b.dataset.ltcLista, c.agenda)));
    });
    icones();
}
let proximaAba = null;
export function abaPedida() { const x = proximaAba; proximaAba = null; return x || 'resumo'; }
function cardHtml(cod, c) {
    if (cod === 'partos') {
        const G = [['Parto previsto', 'Partos'], ['Diagnóstico de prenhez', 'Ver prenhez'], ['Secar', 'Secar']];
        const L = G.map(([rot, nome]) => { const v = c.agenda.filter(x => x.rotulo === rot), at = v.filter(x => x.atrasado).length; return [rot, nome, v.length, at, v.length - at]; }).filter(x => x[2]);
        return L.length ? `<div class="rz-list">${L.map(([rot, nome, , at, vem]) => `<button type="button" class="rz-row rz-ck-li" data-ltc-lista="${esc(rot)}"><div class="rz-tx"><b>${nome}</b><span>${vem ? `${vem} nos próximos 30 dias` : 'nenhum nos próximos 30 dias'}</span></div>${at ? `<span class="rz-ck-tag rz-ruim">${at} atrasado${at === 1 ? '' : 's'}</span>` : ''}</button>`).join('')}</div>` : '';
    }
    if (!c.lote) return '';
    const { r, P } = c.lote, U = P[P.length - 1], A = P[P.length - 2], onde = c.varios ? `<p class="rz-desc" style="margin:0 0 4px">${esc(r.lote)}</p>` : '';
    const abrir = (aba, t) => `<button type="button" class="rz-btn rz-btn-3 rz-wide" data-ltc-abrir="${aba}">${t}</button>`;
    if (cod === 'leite_vaca') {
        const m = media(U.v), v = A ? m - media(A.v) : null;
        return `${onde}<p class="rz-res-num"><b>${nf(m)} L</b><span>${v == null ? '' : `<span class="${v < 0 ? 'rz-lt-dn' : 'rz-lt-up'}">${sinal(v)} L</span> desde ${dm(A.t)}`}</span></p>${barrasMedia(P)}
            <p class="rz-desc" style="margin:4px 0 0">${nf(U.v.reduce((s, x) => s + x.l, 0), 0)} L em ${dm(U.t)}, ${vacas(U.v.length)}</p>${abrir('resumo', 'Ver a produção')}`;
    }
    if (cod === 'leite_grupos') {
        const G = agrupamentos().prod.g.map(q => [q[0], q[1], U.v.filter(q[2])]), mx = Math.max(...G.map(q => media(q[2])), 1);
        return `${onde}${G.map(q => `<div class="rz-lt-h"><span>${q[0]}<small>${vacas(q[2].length)}</small></span>${barra(media(q[2]) / mx * 100)}<b>${q[2].length ? nf(media(q[2])) + ' L' : '–'}</b></div>`).join('')}${abrir('grupos', 'Ver os grupos')}`;
    }
    const b = abaixoDoEsperado(U);
    return b.length ? `${onde}<p class="rz-res-num"><b>${b.length}</b><span>com pouco leite para os dias de parida</span></p>${tabelaAbaixo(b.slice(0, 4))}${b.length > 4 ? abrir('grupos', 'Ver todas') : ''}` : '';
}
function abrirListaAgenda(rot, agenda) {
    const v = agenda.filter(x => x.rotulo === rot).sort((x, y) => String(y.data).localeCompare(String(x.data)));
    const lin = (x) => `<div class="rz-row rz-link" role="button" tabindex="0" data-lt-vaca="${esc(x.membro_id)}"><div class="rz-tx"><b>${esc(x.identificador)}</b><span>${esc(x.ativo_nome)}</span></div><div class="rz-rt ${x.atrasado ? 'rz-lt-dn' : ''}">${dataBR(x.data)}</div></div>`;
    const vem = v.filter(x => !x.atrasado).reverse(), at = v.filter(x => x.atrasado);
    const s = g('abrirSheet')?.(g('rzSheetCabecalho')(rot, `${v.length} ${v.length === 1 ? 'animal' : 'animais'}`) + `<div class="rz-sh-b">${vem.length ? `<div class="rz-group rz-group-t"><span>Próximos 30 dias · ${vem.length}</span></div><div class="rz-card rz-list">${vem.map(lin).join('')}</div>` : ''}${at.length ? `<div class="rz-group rz-group-t"><span>Passou da data · ${at.length}</span></div><div class="rz-card rz-list">${at.map(lin).join('')}</div>` : ''}</div>`, { classe: 'rz-cheio' });
    s?.querySelectorAll('[data-lt-vaca]').forEach(b => b.addEventListener('click', () => abrirVaca(b.dataset.ltVaca, () => abrirListaAgenda(rot, agenda))));
}

// ============================================================================ pesagem de um dia: vacas por produção
export async function abrirRelatorio(a, dados, opc = {}) {
    const abrirSheet = g('abrirSheet'); if (!abrirSheet) return;
    try { atual = { ativo: a, dados: dados || await ler(a.id), aberto: null, todasQuedas: false, voltar: opc.voltar || null }; } catch (e) { aviso(e?.message || 'Não consegui abrir.', 'erro'); return; }
    abrirSheet(g('rzSheetCabecalho')('Vacas por produção', a.nome_exibicao || atual.dados.lote) + '<div class="rz-sh-b" id="lt-corpo"></div>', { classe: 'rz-cheio' });
    desenhar();
}

function grafico(d, data) {
    const t = d.slice(-8), H = 150, m = Math.max(...t.map(x => Number(x.litros)));
    return naLargura((W) => { const bw = W / t.length; return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Litros por dia em cada pesagem" style="display:block;margin-top:8px">${t.map((x, i) => {
        const h = Number(x.litros) / m * 100, on = x.data === data, X = i * bw + bw / 2, ano = i === 0 || x.data.slice(0, 4) !== t[i - 1].data.slice(0, 4);
        return `<g data-lt-data="${x.data}" style="cursor:pointer"><rect x="${i * bw}" y="0" width="${bw}" height="${H}" fill="transparent"/><rect x="${i * bw + 4}" y="${118 - h}" width="${bw - 8}" height="${h}" rx="3" fill="var(--pine)" opacity="${on ? 1 : .3}"/>
            <text x="${X}" y="${113 - h}" text-anchor="middle" style="font-size:var(--fs-graf)" font-weight="${on ? 700 : 500}" fill="var(--ink)">${nf(x.litros, 0)}</text><text x="${X}" y="133" text-anchor="middle" style="font-size:var(--fs-graf)" fill="var(--muted)">${dataBR(x.data).slice(0, 5)}</text>${ano ? `<text x="${X}" y="146" text-anchor="middle" style="font-size:var(--fs-graf)" fill="var(--muted)">${x.data.slice(0, 4)}</text>` : ''}</g>`; }).join('')}</svg>`; }, 340);
}
const cel = 'text-align:right;padding:8px 0;border-top:1px solid var(--line);white-space:nowrap';
const tabela = (L) => `<table style="width:100%;border-collapse:collapse;font-size:var(--fs-sec);font-variant-numeric:tabular-nums;margin-top:8px"><thead><tr style="color:var(--muted)">${['Brinco', 'Litros', 'Anterior', 'Variação', 'Dias de leite']
    .map((x, i) => `<th style="font-weight:500;padding:6px 0;text-align:${i ? 'right' : 'left'}">${x}</th>`).join('')}</tr></thead><tbody>${L.map(x => {
    const v = x.a ? x.l - x.a : null;
    return `<tr><td style="${cel};text-align:left;font-weight:600">${esc(x.b)}</td><td style="${cel}">${nf(x.l)}</td><td style="${cel}">${x.a ? nf(x.a) : '–'}</td>
        <td style="${cel};color:var(--${v === null ? 'muted' : v < 0 ? 'danger' : 'success'})">${v === null ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v))}</td><td style="${cel}">${x.d ?? '–'}</td></tr>`; }).join('')}</tbody></table>`;

function desenhar() {
    const el = document.getElementById('lt-corpo'); if (!el || !atual) return;
    const d = atual.dados, F = faixas(), [a, b, c] = F, V = d.vacas, u = d.datas.find(x => x.data === d.data);
    if (!u) {
        el.innerHTML = `${atual.voltar ? voltarHtml('Pesagens') : ''}<div class="rz-card"><p class="rz-desc" style="margin:0">Nenhuma pesagem ainda. ${d.em_leite ? vacas(d.em_leite) + ' com leite neste lote.' : 'Os brincos entram com a lista ou o arquivo da fazenda.'}</p></div>${acesso(d)}`;
        ligar(el); return;
    }
    const tot = V.reduce((s, x) => s + Number(x.l), 0), n = V.length;
    const grupos = [[a, Infinity, `${nf(a, 0)} L ou mais`], [b, a, `De ${nf(b, 0)} a ${nf(a, 0)} L`], [c, b, `De ${nf(c, 0)} a ${nf(b, 0)} L`], [0, c, `Menos de ${nf(c, 0)} L`]]
        .map(([de, ate, nome], i) => ({ i, nome, L: V.filter(x => x.l >= de && x.l < ate) }));
    const quedas = V.filter(x => x.a && !x.seca && x.l <= x.a * 0.75).sort((x, y) => (x.l - x.a) - (y.l - y.a));
    // a pesagem antiga guarda o total do rebanho inteiro; as vacas que já saíram não aparecem uma a uma
    const fora = (u.vacas || n) - n;
    el.innerHTML = `${atual.voltar ? voltarHtml('Pesagens') : ''}<div class="rz-card"><div class="rz-card-h"><h3>Leite no dia</h3><span class="rz-sub">${dataBR(d.data)}</span></div>
            <b style="font:700 var(--fs-tela) var(--font-title)">${nf(u.litros, 0)} L</b> <span class="rz-desc">${vacas(u.vacas || n)} · ${nf(u.litros / (u.vacas || n || 1))} L por vaca</span>
            ${d.datas.length > 1 ? grafico(d.datas, d.data) : ''}</div>
        <div class="rz-card"><div class="rz-card-h"><h3>Grupos</h3>${fora > 0 ? `<span class="rz-sub">sem ${vacas(fora)} que já ${fora === 1 ? 'saiu' : 'saíram'}</span>` : ''}</div>${grupos.map(q => {
            const s = q.L.reduce((x, y) => x + Number(y.l), 0), on = atual.aberto === q.i;
            return `<div style="border-top:1px solid var(--line);padding:10px 0"><button type="button" data-lt-grupo="${q.i}" aria-expanded="${on}" style="width:100%;border:0;background:none;padding:0;text-align:left;font:inherit;color:inherit;min-height:44px">
                <span style="display:flex;justify-content:space-between;font-weight:600"><span>${q.nome}</span><span>${vacas(q.L.length)}</span></span>
                <span style="display:block;height:8px;border-radius:9px;background:var(--tile);overflow:hidden;margin:8px 0 4px"><span style="display:block;height:100%;width:${n ? q.L.length / n * 100 : 0}%;background:var(--pine)"></span></span>
                <span class="rz-desc" style="display:flex;justify-content:space-between;margin:0"><span>${nf(s, 0)} L · ${nf(tot ? s / tot * 100 : 0, 0)}% do leite</span><span>${q.L.length ? nf(s / q.L.length) + ' L por vaca' : ''}</span></span></button>${on && q.L.length ? tabela(q.L) : ''}</div>`; }).join('')}
            <div class="rz-card-h" style="margin-top:10px"><h3>Limites dos grupos (litros)</h3></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${['Alta', 'Média', 'Baixa'].map((r, i) => `<div class="rz-f" style="margin:0;min-width:0"><label for="lt-f${i}">${r}</label><input id="lt-f${i}" data-lt-faixa="${i}" inputmode="decimal" style="width:100%;min-width:0;box-sizing:border-box" value="${String(F[i]).replace('.', ',')}"></div>`).join('')}</div></div>
        ${quedas.length ? `<div class="rz-card"><div class="rz-card-h"><h3>Queda de 25% ou mais · ${quedas.length}</h3><span class="rz-sub">desde ${dataBR(d.anterior)}</span></div>${tabela(atual.todasQuedas ? quedas : quedas.slice(0, 8))}
            ${quedas.length > 8 && !atual.todasQuedas ? '<button type="button" class="rz-btn rz-btn-3 rz-wide" data-lt-quedas>Ver todas</button>' : ''}</div>` : ''}
        ${d.lactacao.length ? `<div class="rz-card"><div class="rz-card-h"><h3>Partos e secagens</h3><span class="rz-sub">desde ${dataBR(d.anterior || d.data)}</span></div><div class="rz-list">${d.lactacao.map(x => `<div class="rz-row"><div class="rz-tx"><b>${esc(x.b)}</b></div><div class="rz-rt">${esc(x.motivo)} ${dataBR(x.data)}</div></div>`).join('')}</div></div>` : ''}
        ${acesso(d)}`;
    ligar(el);
}

function acesso(d) {
    if (!d.pode_link) return '';
    return `<div class="rz-card"><div class="rz-card-h"><h3>Quem lança a pesagem</h3></div>${d.links.length ? `<div class="rz-list">${d.links.map((l, i) => `<div class="rz-row rz-link" role="button" tabindex="0" data-lt-link="${i}"><div class="rz-ic"><i data-lucide="user"></i></div>
        <div class="rz-tx"><b>${esc(l.nome)}</b><span>${esc(telVisivel(l.telefone))} · ${l.ultimo_acesso ? 'entrou em ' + new Date(l.ultimo_acesso).toLocaleDateString('pt-BR') : 'ainda não entrou'}</span></div></div>`).join('')}</div>` : '<p class="rz-desc" style="margin:0 0 8px">Quem tem o vínculo lança o leite pelo celular.</p>'}
        <button type="button" class="rz-add" data-lt-novo><i data-lucide="plus"></i>Vincular funcionário</button></div>`;
}

// ============ quem lança (link do funcionário)
async function recarregar(data) {
    try { atual.dados = await ler(atual.ativo.id, data); atual.aberto = null; desenhar(); } catch (e) { aviso(g('rzMensagemDeErro') ? g('rzMensagemDeErro')(e?.message || '') : e?.message, 'erro'); }
}
function ligar(el) {
    icones();
    const toque = (sel, fn) => el.querySelectorAll(sel).forEach(x => x.addEventListener('click', () => fn(x)));
    toque('[data-lt-data]', x => recarregar(x.dataset.ltData));
    toque('[data-lt-grupo]', x => { const i = Number(x.dataset.ltGrupo); atual.aberto = atual.aberto === i ? null : i; desenhar(); });
    toque('[data-lt-voltar]', () => atual.voltar?.());
    toque('[data-lt-quedas]', () => { atual.todasQuedas = true; desenhar(); });
    ligarAcesso(el, atual.ativo, atual.dados, () => recarregar(atual.dados.data));
    el.querySelectorAll('[data-lt-faixa]').forEach(i => i.addEventListener('change', () => {
        const n = faixas(); n[i.dataset.ltFaixa] = parseFloat(i.value.replace(',', '.'));
        if (n[0] > n[1] && n[1] > n[2] && n[2] > 0) { try { localStorage.setItem(CHAVE, JSON.stringify(n)); } catch { /* fica só nesta tela */ } } else aviso('Os limites vão do maior para o menor.', 'erro');
        desenhar();
    }));
}
function ligarAcesso(el, a, d, depois) { // v2.2.0 — pelo vínculo de Funcionário com a fazenda
    const toque = (sel, fn) => el.querySelectorAll(sel).forEach(x => x.addEventListener('click', () => fn(x)));
    const mod = () => import('./pecuaria-funcionario.js');
    toque('[data-lt-novo]', async () => (await mod()).escolherParte(a.id, d.links.map(l => l.parte_id), depois));
    toque('[data-lt-link]', async x => (await mod()).acoes(d.links[Number(x.dataset.ltLink)], a.id, '', depois));
}
