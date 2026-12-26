// ============================================================================
// relatorios-pecuaria.js — Raiz Patrimônio · Relatórios da Pecuária: Produção de leite, Vida da vaca, Partos e inseminação
// Versão: 1.2.0 · 26/12/2026
//
// v1.2.0 (26/12/2026, sessão 20261226-1430-ferias-funcionario, demanda 4caaaa07; FICHA_MEDICOES_CICLOS_E_TRABALHO_RAIZ v1.3.0, seção 3.2, Nicola 25/12 14:05 e 26/12 14:25)
// — relatório "Férias dos funcionários" (REL-56); números da fn_funcionarios_ferias. Versão anterior: 1.1.0.
//
// v1.1.0 (25/12/2026, sessão 20261225-1430-contrato-funcionario, demanda 4caaaa07; FICHA_MEDICOES_CICLOS_E_TRABALHO_RAIZ v1.3.0, seção 3, de acordo do Nicola 25/12 14:05)
// — relatório "Acerto do mês" do funcionário (REL-56: só fatos e dados); números da fn_funcionarios_acerto. Versão anterior: 1.0.0.
//
// v1.0.0 (24/12/2026, sessão 20261224-1935-vinculo-funcionario, demanda e32bdcaf; FICHA_LEITE_L2_L3_VACINAS_RAIZ v1.3.0, §3, de acordo
// do Nicola 24/12 18:16 e 19:31) — criação. Forma pedida pelo Nicola em 24/12 19:40: menos frases e conclusões, só fatos e dados. Por
// isso não há manchete, "Leitura" nem os três pontos (REL-56): números, gráficos com título neutro e tabelas. Dados: fn_membros_medicoes,
// fn_membro_detalhe e fn_relatorio_partos; a conta do leite estimado é a de pecuaria-leite.js (CAN-01). Aberto por relatorios-executivos.js,
// que dá a moldura, o PDF e o Compartilhar.
// ============================================================================
export const VERSAO = '1.2.0';

import * as api from './cofre-api.js';
import { pesagensDe, agrupamentos, estimadoPorMes, estimadoNoAno } from './pecuaria-leite.js';

const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const d10 = (x) => String(x || '').slice(0, 10);
const dma = (x) => (x ? d10(x).split('-').reverse().join('/') : '–');
const dm = (x) => dma(x).slice(0, 5);
const mesAno = (m) => `${MES[Number(m.slice(5, 7)) - 1]}/${m.slice(0, 4)}`;
const nf = (n, c = 0) => Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const soma = (v, k = 'l') => v.reduce((s, x) => s + Number(x[k] || 0), 0);
const media = (v) => (v.length ? soma(v) / v.length : 0);
const dias = (a, b) => Math.round((Date.parse(d10(b)) - Date.parse(d10(a))) / 864e5);
const taxa = (p, n) => (n ? nf(p / n * 100) + '%' : '–');
const FASE = { apta: 'Aptas a cobrir', coberta: 'Cobertas, sem diagnóstico', prenhe: 'Prenhes', seca: 'Secas' };
const TAREFA = { parida: 'Parto', seca: 'Secar', prenhe: 'Ver prenhez' };

// ---------------------------------------------------------------------------- dados
let lotes = null; // { cliente, L: [{ id, nome, fazenda, r }] } — os lotes de leite da empresa
export function limpar() { lotes = null; }
async function lerLotes(cliente) {
    if (lotes?.cliente === cliente) return lotes.L;
    const { data, error } = await api.dbAuth.from('cofre_ativos').select('id, nome_exibicao, ativo_principal_id').eq('cliente_id', cliente).eq('tipo_ativo', 'pecuaria').eq('status', 'ativo').order('nome_exibicao');
    if (error) throw new Error(error.message);
    const L = [];
    for (const a of data || []) {
        const { data: r, error: e } = await api.dbAuth.rpc('fn_membros_medicoes', { p_ativo_id: a.id });
        if (e) throw new Error(e.message);
        if (r?.pode_ver && (r.datas?.length || r.em_leite)) L.push({ id: a.id, nome: a.nome_exibicao, r });
    }
    lotes = { cliente, L };
    return L;
}
/** f: { loteId, membroId } — preenche o que faltar. */
export async function buscar(tipo, cliente, f) {
    const L = await lerLotes(cliente);
    if (!L.length) return { vazio: 'Nenhum lote com pesagem de leite.', lotes: [] };
    const lote = L.find(x => x.id === f.loteId) || L.slice().sort((a, b) => (b.r.datas?.length || 0) - (a.r.datas?.length || 0))[0];
    const d = { lotes: L.map(x => ({ id: x.id, nome: x.nome })), lote: { id: lote.id, nome: lote.nome }, r: lote.r };
    if (tipo === 'partos') {
        const { data, error } = await api.dbAuth.rpc('fn_relatorio_partos', { p_ativo_id: lote.id });
        if (error) throw new Error(error.message);
        if (!data?.pode_ver) throw new Error('Seu perfil não vê este relatório.');
        d.p = data;
    }
    if (tipo === 'vida_vaca') {
        let id = f.membroId;
        if (!id) { const P = pesagensDe(lote.r), u = P[P.length - 1]; id = u ? u.v.slice().sort((a, b) => b.l - a.l)[0].id : null; }
        if (!id) return { ...d, vazio: 'Nenhuma vaca pesada neste lote.' };
        const { data, error } = await api.dbAuth.rpc('fn_membro_detalhe', { p_membro_id: id });
        if (error) throw new Error(error.message);
        if (!data?.pode_ver) throw new Error('Seu perfil não vê este relatório.');
        d.v = data;
    }
    return d;
}

// ---------------------------------------------------------------------------- peças
function colunas(D, c = 0, aria = '') {
    if (!D.length) return '<div class="mut">Sem dados.</div>';
    const W = 320, H = 160, mx = Math.max(...D.map(x => x[1]), 1), b = W / D.length, w = Math.min(28, b * .6), fs = D.length > 10 ? 8.5 : 9.5;
    const t = (x, y, s, cor, p) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="${p}" fill="${cor}" class="${p === 400 ? 'mu' : ''}" font-family="Inter,system-ui,sans-serif">${s}</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">${D.map((x, i) => { const h = Math.max(1, x[1] / mx * (H - 42)), X = i * b + b / 2; return `<rect x="${X - w / 2}" y="${H - 20 - h}" width="${w}" height="${h}" rx="2" fill="#3f8163"/>${t(X, H - 25 - h, nf(x[1], c), '#17211e', 600)}${t(X, H - 6, x[0], '#6f7a76', 400)}`; }).join('')}<line class="zl" x1="0" x2="${W}" y1="${H - 20}" y2="${H - 20}" stroke="#17211e" stroke-width=".8"/></svg>`;
}
/** Tabela: cabeçalho com "#" no fim da palavra = número (à direita); com "~" = só no papel e na tela larga. */
function tabela(cab, linhas, vazio = 'Sem registro.') {
    if (!linhas.length) return `<div class="mut" style="padding:6px 0">${vazio}</div>`;
    const k = cab.map(c => (/#/.test(c) ? 'n' : '') + (/~/.test(c) ? ' hm' : '')), nome = cab.map(c => c.replace(/[#~]/g, ''));
    return `<table><thead><tr>${nome.map((c, i) => `<th class="${k[i]}">${c}</th>`).join('')}</tr></thead><tbody>${linhas.map(l => `<tr>${l.map((c, i) => `<td class="${k[i]}" style="white-space:nowrap">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
const partes = (L, n) => Array.from({ length: Math.ceil(L.length / n) }, (_, i) => L.slice(i * n, i * n + n));
const nota = (t) => `<div class="notes"><p>${t}</p></div>`;
const vaca = (x, esc) => `<b data-rp-vaca="${esc(x.id)}" style="cursor:pointer">${esc(x.b)}</b>`;
function ligarVacas(abrir) { return (corpo) => corpo.querySelectorAll('[data-rp-vaca]').forEach(x => x.addEventListener('click', () => abrir(x.dataset.rpVaca))); }

// ---------------------------------------------------------------------------- Produção de leite
function producao(d, A) {
    const { esc, kpi, figura, secao } = A, r = d.r, P = pesagensDe(r), U = P[P.length - 1], Q = P[P.length - 2];
    if (!U) return vazioDoc(d, A, 'Produção de leite', 'Nenhuma pesagem lançada.');
    const M = estimadoPorMes(r), ano = Number(U.t.slice(0, 4)), E = estimadoNoAno(r, ano), M12 = M.slice(-12), ant = new Map((Q?.v || []).map(x => [x.id, x.l])), tot = soma(U.v);
    const cfg = { nome: 'Produção de leite', medida: 'Produção de leite em litros', subtitulo: `${esc(d.lote.nome)} · pesagem de ${dma(U.t)}` };
    const grupo = (k) => { const g = agrupamentos()[k]; return `${secao(g.nome, `Pesagem de ${dma(U.t)}`)}${tabela(['Grupo', 'Vacas#', 'L por vaca#', 'Litros#~', '% do leite#'], g.g.map(q => { const v = U.v.filter(q[2]); return [`${q[0]} <span class="mut">${q[1]}</span>`, v.length, v.length ? nf(media(v), 1) : '–', nf(soma(v)), taxa(soma(v), tot)]; }))}`; };
    const capa = `<div class="kpis">${kpi('Litros no dia', nf(tot) + ' L', Q ? `${dm(Q.t)}: ${nf(soma(Q.v))} L` : '')}${kpi('Litros por vaca', nf(media(U.v), 1) + ' L', Q ? `${dm(Q.t)}: ${nf(media(Q.v), 1)} L` : '')}${kpi('Vacas pesadas', String(U.v.length), `com leite hoje: ${r.em_leite}`)}${kpi(`Estimado em ${ano}`, E ? nf(E.litros / 1000) + ' mil L' : '–', E ? `${mesAno(E.de)} a ${mesAno(E.ate)}` : '')}</div>
        <div class="g2">${figura('Litros por mês', 'Mil litros · estimado', colunas(M12.map(x => [MES[Number(x.mes.slice(5, 7)) - 1], x.litros / 1000]), 0, 'Litros por mês'), 'pesagens do rebanho')}${figura('Litros por vaca', 'Média de cada pesagem', colunas(P.map(p => [dm(p.t), media(p.v)]), 1, 'Litros por vaca em cada pesagem'), 'pesagens do rebanho')}</div>${grupo('prod')}${grupo('fase')}`;
    const D = (r.datas || []).filter(x => x.vacas).slice(-12).reverse();
    const p2 = `${grupo('cria')}${secao('Mês a mês', 'Litros estimados')}${tabela(['Mês', 'Litros#', 'Litros por dia#', 'Dias#~'], M12.slice().reverse().map(x => [mesAno(x.mes), nf(x.litros), nf(x.litros / x.dias), x.dias]))}
        ${secao('Pesagens', 'Litros medidos no dia')}${tabela(['Data', 'Vacas#', 'Litros#', 'L por vaca#'], D.map(x => [dma(x.data), x.vacas, nf(x.litros), nf(x.litros / x.vacas, 1)]))}
        ${nota('Medido: soma das vacas pesadas no dia. Estimado: média por vaca × vacas com leite × dias do mês.')}`;
    const V = partes(U.v.slice().sort((x, y) => y.l - x.l).map(x => [vaca(x, esc), nf(x.l, 1), ant.has(x.id) ? nf(ant.get(x.id), 1) : '–', x.d ?? '–', x.p]), 33);
    return { cfg, linhas3: [`Produção de leite · ${d.lote.nome}`, `${dma(U.t)}: ${nf(tot)} L, ${U.v.length} vacas, ${nf(media(U.v), 1)} L por vaca`, E ? `${ano}: ${nf(E.litros)} L estimados` : ''],
        paginas: [[capa, ['Resumo', 'Evolução', 'Composição']], [p2, ['Evolução', 'Composição', 'Notas']], ...V.map((v, i) => [`${secao(`Vaca a vaca${V.length > 1 ? ` · ${i + 1} de ${V.length}` : ''}`, `Litros em ${dma(U.t)}${Q ? ` e em ${dma(Q.t)}` : ''}`)}${tabela(['Brinco', 'Litros#', 'Antes#', 'Dias#', 'Partos#'], v)}`, ['Detalhe']])], ligar: ligarVacas(A.abrirVaca) };
}

// ---------------------------------------------------------------------------- Vida da vaca
function vida(d, A) {
    const { esc, kpi, figura, secao } = A, v = d.v, m = v.membro, F = v.familia || [], eu = F.find(x => x.r === 'eu') || { lac: [], pes: [] }, L = eu.lac || [], pes = eu.pes || [], cr = F.filter(x => x.r === 'cria');
    const cob = (v.ciclos || []).flatMap(c => c.resultado?.coberturas || []).filter(x => x.data).sort((a, b) => (a.data < b.data ? 1 : -1)), abertos = (v.ciclos || []).find(c => c.situacao !== 'fechado');
    const u = pes[pes.length - 1], la = L[L.length - 1], lb = L[L.length - 2], idade = m.idade_meses != null ? (m.idade_meses >= 24 ? `${nf(Math.floor(m.idade_meses / 12))} anos` : `${m.idade_meses} meses`) : '';
    const cfg = { nome: 'Vida da vaca', medida: `Vaca ${esc(m.identificador)}`, subtitulo: [esc(v.ativo.nome), esc(m.categoria_nome || ''), m.nascimento ? 'nasceu em ' + dma(m.nascimento) : (m.safra ? 'safra ' + m.safra : ''), idade].filter(Boolean).join(' · ') };
    const prox = (abertos?.previstas || []).filter(x => x.data && x.aviso);
    const capa = `<div class="kpis">${kpi('Partos', String(m.partos ?? 0), la ? 'último: ' + dma(la.ini) : '')}${kpi('Última pesagem', u ? nf(u[1], 1) + ' L' : '–', u ? dma(u[0]) : '')}${kpi('Média da lactação', la?.media ? nf(la.media, 1) + ' L' : '–', la?.dias ? `${la.dias} dias` : '')}${kpi('Entre partos', la && lb ? dias(lb.ini, la.ini) + ' dias' : '–', '')}</div>
        <div class="g2">${figura('Média por lactação', 'Litros por dia', colunas(L.map((l, i) => [`${i + 1}ª`, Number(l.media || 0)]).filter(x => x[1]), 1, 'Média por lactação'), 'lactações e pesagens')}${figura('Pesagens', 'Litros no dia', colunas(pes.slice(-8).map(x => [dm(x[0]), x[1]]), 1, 'Últimas pesagens'), 'pesagens do rebanho')}</div>
        ${secao('Situação', 'Reprodução e família')}${tabela(['Dado', 'Valor'], [['Fase', esc(abertos?.fase_atual?.nome || '–') + (abertos?.fase_atual?.inicio ? ` desde ${dma(abertos.fase_atual.inicio)}` : '')], ...prox.map(x => [esc(x.aviso), dma(x.data)]), ['Com leite', eu.em_leite ? 'Sim' : 'Não'], ['Mãe', esc(m.mae?.identificador || m.dados?.mae_nome || '–')], ['Pai', esc(m.pai?.identificador || m.dados?.pai_nome || '–')]])}`;
    const p2 = `${secao('Lactações', 'Do parto à secagem')}${tabela(['Nº', 'Início', 'Fim', 'Dias#~', 'Litros#', 'Média#'], L.map((l, i) => [`${i + 1}ª`, dma(l.ini), l.fim ? dma(l.fim) : 'em curso', l.dias ?? '–', l.total ? nf(l.total) : '–', l.media ? nf(l.media, 1) : '–']).reverse())}
        ${secao('Coberturas', 'Inseminação e touro')}${tabela(['Data', 'Tipo~', 'Touro ou sêmen', 'Resultado'], cob.slice(0, 20).map(x => [dma(x.data), x.tipo === 'monta' ? 'Touro' : 'Inseminação', esc(x.touro && x.touro !== 'Touro' ? x.touro : '–'), x.resultado === 'prenhe' ? 'Prenhe' : x.resultado === 'vazia' ? 'Vazia' : 'Sem diagnóstico']))}
        ${secao('Crias', 'No cadastro do rebanho')}${tabela(['Brinco', 'Sexo', 'Nascimento', 'Média de leite#'], cr.map(c => [c.sexo === 'femea' ? vaca(c, esc) : `<b>${esc(c.b)}</b>`, c.sexo === 'femea' ? 'Fêmea' : 'Macho', dma(c.nascimento), c.lac?.length && c.lac[c.lac.length - 1].media ? nf(c.lac[c.lac.length - 1].media, 1) + ' L' : '–']))}`;
    const p3 = pes.length > 8 ? [[`${secao('Pesagens', 'Todas, da mais recente à mais antiga')}${tabela(['Data', 'Litros#'], pes.slice().reverse().slice(0, 40).map(x => [dma(x[0]), nf(x[1], 1)]))}`, ['Detalhe']]] : [];
    return { cfg, linhas3: [`Vaca ${m.identificador} · ${v.ativo.nome}`, `${m.partos ?? 0} partos${u ? ` · ${nf(u[1], 1)} L em ${dma(u[0])}` : ''}`, la ? `Último parto: ${dma(la.ini)}` : ''], paginas: [[capa, ['Resumo', 'Evolução']], [p2, ['Detalhe']], ...p3], ligar: ligarVacas(A.abrirVaca) };
}

// ---------------------------------------------------------------------------- Partos e inseminação
function partos(d, A) {
    const { esc, kpi, figura, secao } = A, p = d.p, ano = p.hoje.slice(0, 4), PM = p.partos_mes || [], doAno = PM.filter(x => x.mes.slice(0, 4) === ano), anoAnt = PM.filter(x => x.mes.slice(0, 4) === String(ano - 1));
    const iv = (p.intervalo || []), ia = iv.find(x => x.ano === Number(ano)) || iv[iv.length - 1], venc = p.vencidas || {}, nv = (venc.parida || 0) + (venc.seca || 0) + (venc.prenhe || 0), px = p.proximas || [];
    const cfg = { nome: 'Partos e inseminação', medida: 'Partos e inseminação', subtitulo: `${esc(d.lote.nome)} · situação em ${dma(p.hoje)}${p.ultimo_parto ? ` · último parto lançado em ${dma(p.ultimo_parto)}` : ''}` };
    const mesN = (x) => [MES[Number(x.mes.slice(5, 7)) - 1], x.n];
    const capa = `<div class="kpis">${kpi(`Partos em ${ano}`, String(soma(doAno, 'n')), `${ano - 1}: ${soma(anoAnt, 'n')}`)}${kpi('Entre partos', ia ? ia.mediana + ' dias' : '–', ia ? `mediana de ${ia.n}, ${ia.ano}` : '')}${kpi('Partos em 60 dias', String(px.filter(x => x.k === 'parida').length), `até ${dm(new Date(Date.parse(p.hoje) + 60 * 864e5).toISOString())}`)}${kpi('Datas vencidas', String(nv), 'sem confirmação')}</div>
        <div class="g2">${figura(`Partos em ${ano}`, 'Por mês', colunas(doAno.map(mesN), 0, 'Partos por mês'), 'vacas que estão no rebanho')}${figura('Partos previstos', 'Por mês', colunas((p.previstos_mes || []).slice(0, 10).map(mesN), 0, 'Partos previstos por mês'), 'programa Reprodução')}</div>
        ${secao('Situação do rebanho', dma(p.hoje))}${tabela(['Fase', 'Vacas#'], Object.entries(FASE).filter(([k]) => p.fases?.[k]).map(([k, n]) => [n, p.fases[k]]))}
        ${secao('Datas vencidas', 'Sem confirmação')}${tabela(['Tarefa', 'Vacas#'], Object.entries(TAREFA).filter(([k]) => venc[k]).map(([k, n]) => [n, venc[k]]), 'Nenhuma.')}`;
    const cb = (p.coberturas || []).filter(x => x.ano >= ano - 2).sort((a, b) => b.ano - a.ano || (a.tipo < b.tipo ? -1 : 1));
    const S = (y) => { const T = (p.semen || []).filter(x => x.ano === y), g = T.filter(x => x.n >= 10), o = T.filter(x => x.n < 10); if (o.length) g.push({ nome: `Outros (${o.length})`, n: soma(o, 'n'), prenhes: soma(o, 'prenhes'), sem: soma(o, 'sem') }); return g; };
    const tabS = (y) => (S(y).length ? `${secao(`Sêmen em ${y}`, 'Inseminações')}${tabela(['Sêmen', 'Doses#', 'Prenhas#', 'Sem diag.#', 'Taxa#'], S(y).map(x => [esc(x.nome), x.n, x.prenhes, x.sem, taxa(x.prenhes, x.n)]))}` : '');
    const p2 = `${secao('Coberturas por ano', 'Inseminação e touro')}${tabela(['Ano', 'Tipo', 'Total#', 'Prenhas#', 'Sem diag.#', 'Taxa#'], cb.map(x => [x.ano, x.tipo === 'touro' ? 'Touro' : 'Insem.', x.n, x.prenhes, x.sem, taxa(x.prenhes, x.n)]))}
        ${secao('Intervalo entre partos', 'Dias')}${tabela(['Ano', 'Intervalos#', 'Mediana#', 'Média#'], iv.slice().reverse().map(x => [x.ano, x.n, x.mediana, x.media]))}
        ${tabS(Number(ano))}${tabS(ano - 1)}${nota('Taxa: prenhas ÷ total, contando as sem diagnóstico.')}`;
    const G = partes(px.map(x => [dma(x.d), TAREFA[x.k], vaca(x, esc)]), 33);
    return { cfg, linhas3: [`Partos e inseminação · ${d.lote.nome}`, `${soma(doAno, 'n')} partos em ${ano}${ia ? ` · ${ia.mediana} dias entre partos` : ''}`, `${px.filter(x => x.k === 'parida').length} partos previstos em 60 dias`],
        paginas: [[capa, ['Resumo', 'Evolução']], [p2, ['Composição', 'Notas']], ...G.map((g, i) => [`${secao(`Próximos 60 dias${G.length > 1 ? ` · ${i + 1} de ${G.length}` : ''}`, 'Datas previstas')}${tabela(['Data', 'Tarefa', 'Brinco'], g)}`, ['Detalhe']])], ligar: ligarVacas(A.abrirVaca) };
}
function vazioDoc(d, A, nome, t) { return { cfg: { nome, medida: nome, subtitulo: A.esc(d.lote?.nome || '') }, linhas3: [nome, t, ''], paginas: [[`<div class="mut" style="padding:24px 0">${A.esc(t)}</div>`, ['Resumo']]] }; }
// ---------------------------------------------------------------------------- Acerto do mês do funcionário (v1.1.0)
/** f: { contratoId, competencia } — sem contrato, o primeiro da empresa. */
export async function buscarAcerto(cliente, f) {
    const { data: L, error } = await api.dbAuth.rpc('fn_funcionarios_acerto', { p_cliente_id: cliente });
    if (error) throw new Error(error.message);
    if (!L?.pode_ver) throw new Error('Seu perfil não vê este relatório.');
    const id = f.contratoId || L.contratos?.[0]?.id;
    if (!id) return { vazio: 'Nenhum contrato de trabalho.', contratos: [] };
    const { data, error: e } = await api.dbAuth.rpc('fn_funcionarios_acerto', { p_cliente_id: cliente, p_contrato_id: id, p_competencia: f.competencia });
    if (e) throw new Error(e.message);
    return { ...data, contratos: L.contratos || [] };
}
const dn = (v) => nf(v, 2), comSinal = (v, s) => (Number(v) ? s + dn(v) : '–');
export function montarAcerto(d, A) {
    const { esc, kpi, secao } = A;
    if (d.vazio) return vazioDoc(d, A, 'Acerto do mês', d.vazio);
    const c = d.contrato, m = d.mes, ac = m.situacao === 'acertado', mm = mesAno(m.competencia), T = (cab, L, tot, vz) => { const h = tabela(cab, L, vz); return tot && L.length ? h.replace('</tbody>', `<tr class="tot">${tot.map((x, i) => `<td class="${/#/.test(cab[i]) ? 'n' : ''}${/~/.test(cab[i]) ? ' hm' : ''}">${x}</td>`).join('')}</tr></tbody>`) : h; };
    const it = (L) => L.map(x => [esc(x.nome), esc(x.ref || ''), dn(x.valor)]);
    const px = new Date(Number(m.competencia.slice(0, 4)), Number(m.competencia.slice(5, 7)), 20), venc = (g) => (g === 'impostos' ? dma(`${px.getFullYear()}-${String(px.getMonth() + 1).padStart(2, '0')}-20`) : dma(m.vence));
    const cfg = { nome: 'Acerto do mês', medida: 'Acerto do mês em R$', subtitulo: [c.nome, c.funcao, c.tipo_nome, mm].filter(Boolean).map(esc).join(' · ') };
    const capa = `<div class="kpis">${kpi('Vencimentos', dn(m.total_vencimentos), '')}${kpi('Descontos', dn(m.total_descontos), '')}${kpi('A pagar', dn(m.a_pagar), ac ? 'acertado em ' + dma(m.pago_em) : 'vence em ' + dma(m.vence))}${kpi('Adiantado para depois', dn(m.adiantado_depois), '')}</div>
        ${secao('Vencimentos', 'R$')}${T(['Item', 'Referência', 'Valor#'], it(m.vencimentos), ['Total', '', dn(m.total_vencimentos)], 'Nenhum.')}
        ${secao('Descontos', 'R$')}${T(['Item', 'Referência', 'Valor#'], it(m.descontos), ['Total', '', dn(m.total_descontos)], 'Nenhum.')}
        ${secao('Acerto', 'R$')}${T(['Item', 'Valor#'], [['Saldo anterior', dn(m.saldo_anterior)], ['Vencimentos', dn(m.total_vencimentos)], ['(−) Descontos', dn(m.total_descontos)], ['(−) Pago', dn(m.pago)]], ['(=) Saldo', dn(m.saldo)])}`;
    const EF = { soma: '+', desconta: '−' }, G = m.encargos.slice().sort((a, b) => (a.grupo < b.grupo ? -1 : a.grupo > b.grupo ? 1 : 0));
    const p2 = `${secao('Adiantamentos', 'R$')}${T(['Data', 'Valor#', 'Descontado#', 'A descontar#'], (m.adiantamentos || []).map(x => [dma(x.data), dn(x.valor), dn(x.descontado), dn(x.a_descontar)]), null, 'Nenhum.')}
        ${secao('Ocorrências do mês', 'Efeito no acerto, em R$')}${T(['Data', 'Ocorrência', 'Efeito#'], (m.eventos || []).map(x => [dma(x.data), esc(x.nome), comSinal(x.valor, EF[x.efeito] || '')]), null, 'Nenhuma.')}
        ${secao('Impostos e outros pagamentos', 'R$')}${T(['Item', 'Vencimento', 'Valor#'], G.map(x => [esc(x.nome), venc(x.grupo), dn(x.valor)]), ['Total', '', dn(Number(m.impostos) + Number(m.outros))], 'Nenhum.')}
        ${secao('Mês a mês', 'R$')}${T(['Mês', 'Vencimentos#', 'Descontos#', 'Pago#', 'Saldo#~'], (d.meses || []).slice().reverse().map(x => [mesAno(x.competencia), dn(x.vencimentos), dn(x.descontos), dn(x.pago), dn(x.saldo)]))}
        <div class="g2" style="margin-top:38px"><div style="border-top:1px solid #17211e;padding-top:4px">${esc(c.nome || 'Funcionário')}</div><div style="border-top:1px solid #17211e;padding-top:4px">${esc(d.empresa || '')}</div></div>
        ${nota('Saldo = saldo anterior + vencimentos − descontos − pago.')}`;
    return { cfg, linhas3: [`Acerto do mês · ${c.nome} · ${mm}`, `Vencimentos R$ ${dn(m.total_vencimentos)} · Descontos R$ ${dn(m.total_descontos)}`, ac ? `Pago R$ ${dn(m.pago)} · Saldo R$ ${dn(m.saldo)}` : `A pagar R$ ${dn(m.a_pagar)}`], paginas: [[capa, ['Resumo', 'Composição']], [p2, ['Detalhe', 'Notas']]] };
}
// ---------------------------------------------------------------------------- Férias dos funcionários (v1.2.0)
/** f: { contratoId } — sem contrato, todos os contratos CLT em vigor. */
export async function buscarFerias(cliente, f) {
    const { data, error } = await api.dbAuth.rpc('fn_funcionarios_ferias', { p_cliente_id: cliente });
    if (error) throw new Error(error.message);
    if (!data?.pode_ver) throw new Error('Seu perfil não vê este relatório.');
    let C = data.contratos || []; const todos = C.map(c => ({ id: c.id, nome: c.nome, tipo: 'Funcionário CLT' }));
    if (f.contratoId) {
        C = C.filter(c => c.id === f.contratoId);
        if (!C.length) { const r = await api.dbAuth.rpc('fn_funcionarios_ferias', { p_cliente_id: cliente, p_contrato_id: f.contratoId }); if (r.error) throw new Error(r.error.message); C = r.data?.contratos || []; } // contrato encerrado
    }
    return C.length ? { hoje: data.hoje, contratos: C, todos } : { vazio: 'Nenhum contrato CLT.', todos };
}
export function montarFerias(d, A) {
    const { esc, kpi, secao } = A, nome = 'Férias dos funcionários';
    if (d.vazio) return vazioDoc(d, A, nome, d.vazio);
    const P = d.contratos.flatMap(c => c.periodos.filter(p => p.situacao !== 'em_curso').map(p => ({ ...p, quem: c.nome }))).sort((a, b) => (a.prazo < b.prazo ? -1 : 1)), X = P.flatMap(p => p.partes.map(x => ({ ...x, quem: p.quem }))).sort((a, b) => (a.inicio < b.inicio ? -1 : 1));
    const so = (L, k) => L.reduce((t, x) => t + Number(x[k] || 0), 0), lim = new Date(d.hoje + 'T12:00:00'); lim.setDate(lim.getDate() + 90);
    const perto = P.filter(p => p.saldo > 0 && p.prazo <= lim.toLocaleDateString('sv-SE')), um = d.contratos.length === 1 ? d.contratos[0].nome : '';
    const T = (cab, L, tot, vz) => { const h = tabela(cab, L, vz); return tot && L.length ? h.replace('</tbody>', `<tr class="tot">${tot.map((x, i) => `<td class="${/#/.test(cab[i]) ? 'n' : ''}${/~/.test(cab[i]) ? ' hm' : ''}">${x}</td>`).join('')}</tr></tbody>`) : h; };
    const cur = d.contratos.map(c => ({ c, p: c.periodos.find(p => p.situacao === 'em_curso') })).filter(x => x.p), cfg = { nome, medida: 'Férias dos funcionários em dias', subtitulo: `${esc(um || 'Todos os contratos')} · situação em ${dma(d.hoje)}` };
    const corpo = `<div class="kpis">${kpi('Saldo a programar', so(P, 'saldo') + ' dias', '')}${kpi('Programados', so(P, 'programados') + ' dias', '')}${kpi('Vendidos', so(P, 'vendidos') + ' dias', '')}${kpi('Prazo em 90 dias', String(perto.length), [...new Set(perto.map(p => esc(p.quem)))].join(', '))}</div>
        ${secao('Períodos', 'Dias')}${T(['Funcionário', 'Período~', 'Tirar até', 'Direito#~', 'Progr.#', 'Vend.#', 'Saldo#'], P.map(p => [esc(p.quem), p.nome, dma(p.prazo), p.direito, p.programados, p.vendidos, p.saldo]), ['Total', '', '', so(P, 'direito'), so(P, 'programados'), so(P, 'vendidos'), so(P, 'saldo')], 'Nenhum período completo.')}
        ${secao('Programadas', 'Datas e valor bruto em R$')}${T(['Funcionário', 'Início', 'Volta~', 'Pagamento', 'Valor#'], X.map(x => [esc(x.quem), dma(x.inicio), dma(x.volta), dma(x.pago ? x.pago_em : x.pagamento), dn(x.total)]), ['Total', '', '', '', dn(so(X, 'total'))], 'Nenhuma.')}
        ${X.length ? `${secao('Composição', 'R$')}${T(['Início', 'Férias#', '1/3#', 'Venda + 1/3#'], X.map(x => [dma(x.inicio), dn(x.ferias), dn(x.terco), dn(Number(x.venda) + Number(x.terco_venda))]), ['Total', dn(so(X, 'ferias')), dn(so(X, 'terco')), dn(so(X, 'venda') + so(X, 'terco_venda'))])}` : ''}
        ${cur.length ? `${secao('Em curso', 'Período que ainda não completou')}${T(['Funcionário', 'Período', 'Completa em'], cur.map(x => [esc(x.c.nome), x.p.nome, dma(x.p.fim)]))}` : ''}
        ${nota('Saldo = direito − programados − vendidos. Valores brutos, antes de INSS e IR.')}`;
    return { cfg, linhas3: [`${nome}${um ? ' · ' + um : ''}`, `Saldo ${so(P, 'saldo')} dias · Programados ${so(P, 'programados')} · Vendidos ${so(P, 'vendidos')}`, `Valor bruto R$ ${dn(so(X, 'total'))}`], paginas: [[corpo, ['Resumo', 'Períodos', 'Notas']]] };
}
const NOMES = { leite_producao: 'Produção de leite', vida_vaca: 'Vida da vaca', partos: 'Partos e inseminação' };
export function montar(tipo, d, A) { return d.vazio ? vazioDoc(d, A, NOMES[tipo], d.vazio) : ({ leite_producao: producao, vida_vaca: vida, partos })[tipo](d, A); }

/** Troca a vaca do relatório pelo brinco. */
export async function escolherVaca(loteId, aoEscolher) {
    const { data, error } = await api.dbAuth.from('ativo_membros').select('id, identificador, partos').eq('ativo_id', loteId).eq('sexo', 'femea').neq('situacao', 'saiu').order('identificador');
    if (error) { window.rzToast?.(error.message, 'danger'); return; }
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), q = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
    const achar = (t) => { const x = q(t); return x ? (data || []).filter(v => q(v.identificador).includes(x)).sort((a, b) => a.identificador.length - b.identificador.length).slice(0, 8) : []; };
    const ok = (id) => { window.fecharSheet?.(); aoEscolher(id); };
    const el = window.abrirSheetForm?.({ titulo: 'Escolher a vaca', sub: 'Pelo brinco', rotuloSalvar: 'Abrir', corpo: '<div class="rz-f"><label for="rp-b">Brinco</label><input id="rp-b" autocomplete="off" inputmode="text"></div><div class="rz-list" id="rp-l"></div>',
        aoSalvar: (s) => { const a = achar(s.querySelector('#rp-b').value), e = a.find(v => q(v.identificador) === q(s.querySelector('#rp-b').value)) || (a.length === 1 ? a[0] : null); if (!e) { window.rzToast?.(a.length ? 'Toque no brinco certo.' : 'Brinco não encontrado.', 'warning'); return false; } setTimeout(() => aoEscolher(e.id), 0); } });
    const raiz = el?.querySelector ? el : document, i = raiz.querySelector('#rp-b'), l = raiz.querySelector('#rp-l'); if (!i) return;
    i.addEventListener('input', () => { l.innerHTML = achar(i.value).map(v => `<div class="rz-row rz-link" role="button" tabindex="0" data-rp="${esc(v.id)}"><div class="rz-tx"><b>${esc(v.identificador)}</b><span>${v.partos || 0} ${v.partos === 1 ? 'parto' : 'partos'}</span></div></div>`).join(''); l.querySelectorAll('[data-rp]').forEach(x => x.addEventListener('click', () => ok(x.dataset.rp))); });
    setTimeout(() => i.focus(), 120);
}
