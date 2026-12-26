// ============================================================================
// contrato-funcionario.js — Raiz Patrimônio · Contrato de trabalho do lado de quem paga (modelo "funcionario")
// Versão: 1.3.0 · 26/12/2026
//
// v1.3.0 (26/12/2026, sessão 20261226-1430-ferias-funcionario, demanda 4caaaa07; FICHA_MEDICOES_CICLOS_E_TRABALHO_RAIZ v1.3.0, seção 3.2, Nicola 25/12 14:05 e 26/12 14:25)
// — Controles ganha Férias (contrato CLT): um período por ano, programar com venda de 10 dias, desmarcar, atualizar pelo salário novo e
// relatório. As regras e os valores são do banco (fn_funcionarios_ferias, fn_funcionarios_ferias_gravar). Versão anterior: 1.2.0.
//
// v1.2.0 (25/12/2026, sessão 20261225-2305-evolucao-salario, demanda 4caaaa07; Nicola 25/12 22:59) — o gráfico do card Reajuste é o salário do
// funcionário, com a previsão tracejada quando o salário mínimo do ano já saiu; o gráfico do mínimo vai para o ⋮; no formulário, o percentual
// diz do que se trata; o acesso pelo celular mostra a situação em selo e liga ou desliga pelo ⋮. Versão anterior: 1.1.0.
//
// v1.1.0 (25/12/2026, sessão 20261225-2245-ajustes-contrato-funcionario, demanda 4caaaa07; Nicola 25/12 22:39) — sem botão em card: registrar é
// a linha "+", e o relatório fica dentro do mês; sai o bloco "Todo mês"; o Financeiro é o mesmo componente das outras fichas
// (rzFinCompetencias), com o mês em aberto como previsto; o acesso pelo celular é só da fazenda do contrato; o card Reajuste segue a
// variação do salário mínimo (série salario_minimo dos indicadores). Versão anterior: 1.0.1.
//
// v1.0.1 (25/12/2026, sessão 20261225-2010-contrato-na-fazenda, demanda 4caaaa07) — o voltar diz "Ativo" quando a ficha foi aberta pela fazenda.
// Versão anterior: 1.0.0.
//
// v1.0.0 (25/12/2026, sessão 20261225-1430-contrato-funcionario, demanda 4caaaa07; FICHA_MEDICOES_CICLOS_E_TRABALHO_RAIZ v1.3.0, seção 3, e
// PROTOTIPO_CONTRATO_TRABALHO_RAIZ v1.1.0, de acordo do Nicola 25/12 14:05) — criação. Tudo do funcionário mora no contrato, não na fazenda:
// Resumo (condições, reajuste, acesso pelo celular, anotações), Controles (acerto do mês), Financeiro (líquido, impostos, outros),
// Partes e Anexos. As contas são do banco (fn_funcionarios_acerto, fn_funcionarios_acertar); aqui só se desenha e se pede.
// Carregado por contratos.js (ficha, novo contrato e lista), pecuaria-funcionario.js e partes.js.
// ============================================================================
export const VERSAO = '1.3.0';

import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const erroDe = (m) => aviso(g('rzMensagemDeErro') ? g('rzMensagemDeErro')(m || '') : (m || 'Não deu certo.'), 'danger');
const db = () => api.dbAuth;
const empresa = () => (typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : null);
const nomeEmpresa = () => (typeof CONFIG_CLIENTE === 'object' && CONFIG_CLIENTE?.nomeEmpresa) || 'Empresa';
const travado = (cod) => (g('rzMostrarBloqueio') ? g('rzMostrarBloqueio')(cod) : false);
const MES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const n2 = (v) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rs = (v) => (Number(v || 0) < 0 ? '− ' : '') + 'R$ ' + n2(Math.abs(Number(v || 0)));
const dma = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '–');
const mesN = (c) => `${MES[Number(String(c).slice(5, 7)) - 1]} ${String(c).slice(0, 4)}`;
const mesC = (c) => mesN(c).slice(0, 3).toLowerCase() + '/' + String(c).slice(0, 4);
const hoje = () => new Date().toLocaleDateString('sv-SE');
const fimDoMes = (c) => { const [a, m] = String(c).split('-').map(Number); return `${a}-${String(m).padStart(2, '0')}-${String(new Date(a, m, 0).getDate()).padStart(2, '0')}`; };
const maisMes = (c, n) => { const [a, m] = String(c).split('-').map(Number), d = new Date(a, m - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; };
const numero = (t) => { const s = String(t ?? '').trim().replace(/[R$\s]/g, ''); if (!s) return null; const v = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s); return Number.isFinite(v) ? v : null; };
const st = (c, t) => `<span class="rz-st rz-${c}">${esc(t)}</span>`;
const ini = (n) => String(n || '?').trim().split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();
const TIPO = { func_clt: 'CLT', func_diarista: 'Diarista', func_combinado: 'Combinado' };
const SITUACAO = { aberto: ['neu', 'Em aberto'], a_acertar: ['warn', 'A acertar'], acertado: ['ok', 'Acertado'] };
const IC = { salario: 'banknote', combinado: 'handshake', combinado_mensal: 'handshake', diaria: 'sun', hora_extra: 'clock', falta: 'calendar-x', imprevisto: 'triangle-alert', desconto: 'minus-circle', adiantamento: 'hand-coins', inss: 'landmark', irrf: 'landmark', fgts: 'landmark', inss_empresa: 'landmark', plano_saude: 'heart-pulse', seguro: 'shield', outro_custo: 'receipt' };

// ---------------------------------------------------------------------------- peças
const linha = (o) => `<div class="rz-row${o.at ? ' rz-link' : ''}"${o.at ? ` ${o.at} role="button" tabindex="0"` : ''}>${o.ini ? `<span class="rz-av-ini">${esc(o.ini)}</span>` : o.i ? `<div class="rz-ic"><svg data-lucide="${o.i}"></svg></div>` : ''}<div class="rz-tx"><b>${esc(o.t)}</b>${o.s ? `<span>${esc(o.s)}</span>` : ''}</div>${o.v ? `<div class="rz-rt"><b>${o.v}</b></div>` : ''}${o.d || ''}${o.at && !o.sem ? '<svg data-lucide="chevron-right" class="rz-chev"></svg>' : ''}</div>`;
const lista = (L, vazio) => (L.length ? `<div class="rz-list">${L.map(linha).join('')}</div>` : `<p class="rz-desc" style="margin:0 0 4px">${vazio || 'Nada registrado.'}</p>`);
const grupo = (t, v) => `<div class="rz-group rz-group-t"><span>${esc(t)}</span>${v ? `<span>${v}</span>` : ''}</div>`;
const kv = (L) => `<div class="rz-kv">${L.map(([r, v]) => `<div><small>${esc(r)}</small><b>${v}</b></div>`).join('')}</div>`;
const card = (t, sub, corpo, pe = '') => `<div class="rz-card"><div class="rz-card-h"><h3>${esc(t)}</h3>${sub ? (sub[0] === '<' ? sub : `<span class="rz-sub">${esc(sub)}</span>`) : ''}</div>${corpo}${pe ? `<div class="rz-card-f">${pe}</div>` : ''}</div>`;
const mais = (at, rot) => `<button type="button" class="rz-more" ${at} aria-label="${rot}"><svg data-lucide="ellipsis-vertical"></svg></button>`;
const soma = (t, at) => `<button type="button" class="rz-add" ${at}><svg data-lucide="plus"></svg>${t}</button>`;
const campo = (id, r, h) => `<div class="rz-f"><label for="${id}">${r}</label>${h}</div>`;
const cValor = (id, r, v = '') => campo(id, r, `<input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${v === '' || v == null ? '' : n2(v)}">`);
const cData = (id, r, v, min, max) => campo(id, r, `<input id="${id}" type="date" value="${v}"${min ? ` min="${min}"` : ''}${max ? ` max="${max}"` : ''}>`);
const cTexto = (id, r, ph = '') => campo(id, r, `<input id="${id}" type="text" maxlength="120" autocomplete="off" placeholder="${esc(ph)}">`);
const cLista = (id, r, L, sel) => campo(id, r, `<select id="${id}">${L.map(([k, t]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`);

// ---------------------------------------------------------------------------- dados
let S = null; // { con, fn, d, chip, sm }
async function ler(contratoId, comp) {
    const { data, error } = await db().rpc('fn_funcionarios_acerto', { p_cliente_id: empresa(), p_contrato_id: contratoId, p_competencia: comp || null });
    if (error) throw new Error(error.message);
    if (!data?.pode_ver) throw new Error('Seu perfil não vê contratos.');
    return data;
}
async function gravar(acao, dados) {
    const { data, error } = await db().rpc('fn_funcionarios_acertar', { p_contrato_id: S.con.id, p_acao: acao, p_dados: dados, p_canal: 'app' });
    if (error) { erroDe(error.message); return null; }
    aviso(data?.mensagem || 'Salvo.', 'success');
    listaCache = null;
    window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
    return data;
}
/** O mês mais antigo ainda sem acerto; sem nenhum, o mês atual. */
const aAcertar = (d) => (d.meses || []).filter(m => m.situacao === 'a_acertar').pop() || (d.meses || []).find(m => m.situacao === 'aberto') || null;

// ============================================================================ ficha do contrato
/** con: contrato da lista em memória; fn: funções da contratos.js { editar, excluir, documentos, anexar, trocarChip }. */
export async function abrirFicha(con, fn) {
    const el = document.getElementById('ficha-contrato-conteudo'); if (!el) return;
    const chip = S?.con?.id === con.id ? S.chip : 'resumo';
    S = { con, fn, d: null, chip, sm: null };
    const eu = S;
    const btn = document.getElementById('fc-voltar');
    if (btn) btn.innerHTML = `<svg data-lucide="chevron-left"></svg> ${window.fichaContratoOrigem?.tipo === 'lista' ? 'Contratos' : 'Ativo'}`;
    el.innerHTML = `<div class="rz-card">${g('rzSkeleton') ? g('rzSkeleton')('linhas', 5) : '<p class="rz-desc">Carregando.</p>'}</div>`;
    g('switchTab')?.('tab-contrato-ficha'); icones();
    try { const d = await ler(con.id); if (S !== eu) return; S.d = d; } catch (e) { el.innerHTML = `<div class="rz-card"><p class="rz-desc">${esc(e.message)}</p></div>`; return; }
    desenhar();
}
async function recarregar() {
    const eu = S; if (!eu) return;
    try { const d = await ler(eu.con.id); if (S !== eu) return; eu.d = d; } catch (e) { erroDe(e.message); return; }
    if (S === eu) desenhar();
}
function desenhar() {
    const el = document.getElementById('ficha-contrato-conteudo'); if (!el || !S?.d) return;
    const { d } = S, c = d.contrato, vig = c.status === 'ativo', m = aAcertar(d), pc = d.parte ? 2 : 1;
    const stt = vig ? st('ok', 'Vigente') : c.status === 'suspenso' ? st('warn', 'Suspenso') : st('neu', 'Encerrado');
    const chips = [['resumo', 'Resumo'], ['controles', 'Controles'], ['financeiro', 'Financeiro'], ['partes', `Partes <span class="rz-n">${pc}</span>`], ['arquivos', 'Anexos <span class="rz-n" id="fc-chip-n-arquivos">0</span>']];
    el.innerHTML = `<div class="rz-entity"><div class="rz-ic"><svg data-lucide="file-text"></svg></div><div class="rz-tx"><b>${esc(c.nome || 'Funcionário')}</b><span>${esc(['Contrato de trabalho', TIPO[c.tipo] || c.tipo_nome].filter(Boolean).join(' · '))}</span></div>${stt}${mais('data-cf="acoes" id="fc-mais"', 'Ações do contrato').replace('rz-more"', 'rz-more rz-more-topo"')}</div>
        <div class="rz-fc-faixa"><div><small>${c.tipo === 'func_clt' ? 'Salário' : c.tipo === 'func_diarista' ? 'Diária' : 'Por mês'}</small><b>${rs(c.valor).replace(/,00$/, '')}</b></div><div><small>${m ? 'A pagar · ' + mesC(m.competencia).slice(0, 3) : 'A pagar'}</small><b>${rs(m ? m.a_pagar : 0).replace(/,00$/, '')}</b></div><div><small>Fim</small><b>${c.fim ? dma(c.fim) : 'sem fim'}</b></div></div>
        <div class="rz-chips" id="fc-chips">${chips.map(([k, t]) => `<button type="button" class="rz-chip${k === S.chip ? ' rz-on' : ''}" data-fc-chip="${k}">${t}</button>`).join('')}</div>
        ${chips.map(([k]) => `<div class="fc-painel${k === S.chip ? '' : ' hidden'}" id="fc-painel-${k}">${PAINEL[k](d, c)}</div>`).join('')}`;
    el.querySelectorAll('[data-fc-chip]').forEach(b => b.addEventListener('click', () => { S.chip = b.dataset.fcChip; S.fn.trocarChip(S.chip); b.scrollIntoView?.({ inline: 'center', block: 'nearest' }); }));
    ligar(el);
    db().from('lancamentos').select('id').eq('contrato_id', S.con.id).limit(1).then(r => { if (S) S.temLancamento = !!r.data?.length; }); // com lançamento, encerra; não exclui
    financeiro(); condicoes(); reajuste(); cardAcesso(); cardFerias(); S.fn.documentos(S.con.id); icones();
}
const PAINEL = {
    resumo: (d, c) => {
        return card('Condições', d.pode_editar ? mais('data-cf="editar"', 'Editar contrato') : '', '<div class="rz-kv" id="cf-cond"></div>')
            + '<div class="rz-card" id="cf-reajuste"></div>'
            + '<div id="cf-acesso"></div>'
            + card('Ocorrências', 'Anotações do contrato', lista(d.notas.map(x => ({ i: 'notebook-pen', t: x.texto, s: dma(x.data), at: d.pode_editar ? `data-cf="nota-x" data-id="${esc(x.id)}"` : '' })), 'Nenhuma anotação.') + (d.pode_editar ? soma('Adicionar anotação', 'data-cf="nota"') : ''));
    },
    controles: (d, c) => {
        const L = d.meses.map(m => { const s = SITUACAO[m.situacao]; return { i: 'calendar-check', t: mesN(m.competencia), s: m.situacao === 'acertado' ? `Pago ${rs(m.pago)}` : `A pagar ${rs(m.a_pagar)}`, d: `<div class="rz-rt">${st(...s)}</div>`, at: `data-cf="mes" data-m="${m.competencia}"` }; });
        return card('Acerto do mês', `${L.length} ${L.length === 1 ? 'mês' : 'meses'}`, lista(L) + (d.pode_editar && c.status === 'ativo' ? soma('Registrar', 'data-cf="registrar"') : '')) + (c.tipo === 'func_clt' ? '<div id="cf-ferias"></div>' : '');
    },
    // o mesmo card e o mesmo componente da ficha dos outros contratos (contratos.js)
    financeiro: (d, c) => `<div class="rz-card"><div id="fc-fin-comp"></div>${d.pode_editar && c.status === 'ativo' ? soma('Registrar movimento', 'data-cf="registrar"') : ''}</div>`,
    partes: (d) => card('Partes', '', `<div class="rz-list">${d.parte ? linha({ ini: ini(d.parte.nome), t: d.parte.nome, s: d.parte.whatsapp ? 'Celular cadastrado' : 'Sem celular', d: '<span class="rz-papel">Funcionário</span>', at: 'data-cf="parte"' }) : ''}${linha({ ini: ini(nomeEmpresa()), t: nomeEmpresa(), d: '<span class="rz-papel">Empregador</span>' })}</div>`),
    arquivos: () => `<div class="rz-chips" id="fc-anexos-chips"></div><div class="rz-card"><div class="rz-card-h"><h3 id="fc-anexos-titulo">Anexos</h3><span class="rz-sub" id="fc-anexos-sub"></span></div><div id="fc-documentos"></div>${soma('Adicionar documento', 'data-cf="anexo"')}</div>`,
};
async function condicoes() {
    const { con, d } = S, c = d.contrato, el = document.getElementById('cf-cond'); if (!el) return;
    try {
        const m = await import('./contrato-catalogo.js'), campos = await m.camposDoTipo(c.tipo);
        el.innerHTML = m.condicoesHtml(campos, { descricao: c.funcao, inicio: c.inicio, fim: c.fim, valor: c.valor, dados_modelo: c.dados }); m.ligarInfos(el, campos); icones();
    } catch (e) { console.warn('[contrato-funcionario] condições:', con.id, e?.message || e); }
}

// ---------------------------------------------------------------------------- Reajuste pela variação do salário mínimo
async function salarioMinimo() { // [{ c: 'aaaa-mm-01', v }] em ordem
    const { data: s } = await db().from('indicador_series').select('id').eq('codigo', 'salario_minimo').limit(1); if (!s?.[0]) return [];
    const { data } = await db().from('indicador_valores').select('competencia, valor').eq('serie_id', s[0].id).order('competencia', { ascending: false }).limit(60);
    return (data || []).map(x => ({ c: String(x.competencia).slice(0, 10), v: Number(x.valor) })).reverse();
}
/** Próximo reajuste: a data (mês do reajuste, ou janeiro), a variação do mínimo em 12 meses e o salário que resulta. */
export function proximoReajuste(c, desde, SM, h = hoje()) {
    const mr = Number(c.dados?.reajuste_mes || 1), dia = (a) => `${a}-${String(mr).padStart(2, '0')}-01`, u = (c.reajustes || [])[0];
    const base = [c.inicio, desde, u?.data].filter(Boolean).sort().pop().slice(0, 7) + '-01'; // o salário de hoje vale desde aqui
    let a = Number(base.slice(0, 4)); while (dia(a) <= base) a++;
    while (dia(a + 1) <= h) a++; // vários anos sem reajuste: vale o mais recente
    const data = dia(a), em = (x, ano) => SM.filter(p => p.c <= x && p.c.slice(0, 4) === ano).pop()?.v, novo = em(data, String(a)), antes = em(dia(a - 1), String(a - 1));
    const pct = novo && antes ? (novo / antes - 1) * 100 : null;
    return { data, novo, antes, pct, valor: pct == null ? null : Math.round(Number(c.valor) * novo / antes * 100) / 100 };
}
/** Reajustes aplicados, do mais novo ao mais antigo, com o salário de antes de cada um. */
async function historicoSalario(c) {
    const { data, error } = await db().from('cofre_ocorrencias_controle').select('data_prevista_atual, valor_a_receber, medidas').eq('contrato_id', S.con.id).eq('tipo', 'reajuste').eq('status_execucao', 'concluido').order('data_prevista_atual', { ascending: false });
    if (error) console.warn('[contrato-funcionario] reajustes:', error.message);
    return (c.reajustes || []).map(x => { const o = (data || []).find(y => String(y.data_prevista_atual).slice(0, 10) === String(x.data).slice(0, 10) && Number(y.valor_a_receber) === Number(x.valor));
        return { ...x, antes: Number(o?.medidas?.valor_antes) || Math.round(Number(x.valor) / (1 + Number(x.pct || 0) / 100) * 100) / 100 }; });
}
/** Linha com o valor em cada ponto. P: [{ r: rótulo, v, s: segunda linha, prev: previsto }]. */
function curva(P, rotulo) {
    if (P.length < 2) return '';
    const W = 300, H = 104, B = 74, n = P.length - 1, vs = P.map(x => x.v), mn = Math.min(...vs), amp = Math.max(...vs) - mn, cor = 'var(--info, #3d6b8c)', m = 8;
    const X = (i) => +(m + i / n * (W - 2 * m)).toFixed(1), Y = (v) => +(amp ? B - 14 - (v - mn) / amp * (B - 36) : B - 30).toFixed(1), pt = (i) => `${X(i)},${Y(P[i].v)}`, ate = P[n].prev ? n - 1 : n;
    const anc = (i) => (i === 0 ? 'start' : i === n ? 'end' : 'middle'), xt = (i) => (i === 0 ? 0 : i === n ? W : X(i)), txt = (i, y, s, forte) => `<text x="${xt(i)}" y="${y}" text-anchor="${anc(i)}" style="font-size:var(--fs-graf);fill:var(${forte ? '--ink' : '--muted'});font-weight:${forte ? 600 : 500}">${esc(s)}</text>`;
    const real = P.slice(0, ate + 1).map((_, i) => pt(i)).join(' ');
    return `<svg class="rz-reaj-curva" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(rotulo)}: ${P.map(x => `${x.r} ${rs(x.v)}${x.prev ? ' previsto' : ''}`).join(', ')}">
        <polygon points="${X(0)},${B} ${P.map((_, i) => pt(i)).join(' ')} ${X(n)},${B}" style="fill:${cor};opacity:.1"/>
        ${ate > 0 ? `<polyline points="${real}" fill="none" style="stroke:${cor}" stroke-width="2" stroke-linejoin="round"/>` : ''}${ate < n ? `<polyline points="${pt(ate)} ${pt(n)}" fill="none" style="stroke:${cor}" stroke-width="2" stroke-dasharray="5 4"/>` : ''}
        ${P.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.v)}" r="3.5" style="fill:${x.prev ? 'var(--card)' : cor};stroke:${cor}" stroke-width="2"/>${txt(i, Y(x.v) - 10, n2(x.v).replace(/,00$/, ''), i === n)}${txt(i, B + 14, x.r)}${x.s ? txt(i, B + 27, x.s) : ''}`).join('')}</svg>`;
}
const pc = (v) => `${v >= 0 ? '+' : '−'}${n2(Math.abs(v))}%`;
async function reajuste() {
    const el = document.getElementById('cf-reajuste'), eu = S; if (!el) return;
    const { d } = S, c = d.contrato;
    const [sm, R] = await Promise.all([S.sm || salarioMinimo().catch(e => { console.warn('[contrato-funcionario] salário mínimo:', e?.message || e); return []; }), historicoSalario(c)]);
    if (S !== eu || !el.isConnected) return;
    S.sm = sm;
    const p = S.prox = proximoReajuste(c, d.meses[d.meses.length - 1]?.competencia, sm), un = c.tipo === 'func_diarista' ? '/dia' : '/mês', fut = R[0] && R[0].data > hoje() ? R[0] : null, prev = !fut && p.pct != null;
    const U = R.slice(0, prev ? 3 : 4).reverse(), P = U.length ? [{ r: 'antes', v: U[0].antes }, ...U.map(x => ({ r: mesC(x.data), v: Number(x.valor) }))] : [{ r: 'hoje', v: Number(c.valor) }];
    if (prev) P.push({ r: mesC(p.data), v: p.valor, s: 'previsto', prev: true });
    const [num, tag, sub] = fut ? [fut.valor, `Aplicado ${pc(Number(fut.pct))}`, `vale a partir de ${dma(fut.data)} · hoje ${rs(fut.antes)}`]
        : prev ? [p.valor, `Salário mínimo ${pc(p.pct)}`, `previsto para ${dma(p.data)} · hoje ${rs(c.valor)}`]
            : [c.valor, 'mínimo a definir', `próximo reajuste em ${dma(p.data)}`];
    el.innerHTML = `<div class="rz-card-h"><h3>Reajuste ${(fut || p).data.slice(0, 4)}</h3><button type="button" class="rz-reaj-info" data-cf="reaj-info" aria-label="O que é isso?"><svg data-lucide="info" style="width:16px;height:16px"></svg></button>${mais('data-cf="reaj-acoes"', 'Ações do reajuste')}</div>
        <div class="rz-res-num"><b>${rs(num)}${un}</b><span class="rz-reaj-tag${fut || prev ? ' rz-on' : ''}">${tag}</span></div>
        <p class="rz-vb-sub">${sub}</p>${curva(P, 'Evolução do salário')}
        ${R.length ? lista(R.slice(0, 6).map(x => ({ i: 'trending-up', t: rs(x.valor), s: 'Desde ' + dma(x.data), v: pc(Number(x.pct)) }))) : ''}`;
    ligar(el); icones();
}
/** O mínimo por ano, com a variação de cada um. */
function verSalarioMinimo() {
    const cab = g('rzSheetCabecalho'), A = [...new Map((S.sm || []).map(x => [x.c.slice(0, 4), x])).values()], V = A.map((x, i) => ({ r: x.c.slice(0, 4), v: x.v, s: i ? pc((x.v / A[i - 1].v - 1) * 100) : '' })).slice(-5);
    if (!cab || V.length < 2) return aviso('Sem dados do salário mínimo.', 'info');
    g('abrirSheet')?.(cab('Salário mínimo', 'Valor e variação por ano') + `<div class="rz-sh-b">${curva(V, 'Salário mínimo por ano')}<p class="rz-desc" style="margin:8px 0 0">Fonte: Banco Central e decreto do ano.</p></div>`); icones();
}
function acoesReajuste() {
    const c = S.d.contrato, p = S.prox || {}, L = [];
    if (S.d.pode_editar && c.status === 'ativo') L.push({ icone: 'trending-up', titulo: 'Aplicar reajuste', sub: p.valor ? `De ${rs(c.valor)}`.replace(/,00$/, '') + ` para ${rs(p.valor)}` : 'Muda o salário', codigo: 'contratos.reajustar', aoTocar: () => formReajuste() });
    L.push({ icone: 'line-chart', titulo: 'Ver o salário mínimo', sub: 'Evolução por ano', aoTocar: () => verSalarioMinimo() });
    g('abrirSheetAcoes')?.({ titulo: 'Reajuste', sub: c.nome, acoes: L });
}

// ---------------------------------------------------------------------------- Financeiro: o componente padrão, com o mês em aberto como previsto
async function previstos(ano) {
    const eu = S, L = (eu?.d?.meses || []).filter(m => m.situacao !== 'acertado' && m.competencia.slice(0, 4) === String(ano)), itens = [];
    for (const x of L) {
        const m = x.competencia === eu.d.mes.competencia ? eu.d.mes : (await ler(eu.con.id, x.competencia)).mes, imp = maisMes(m.competencia, 1).slice(0, 8) + '20', abrir = () => abrirMes(m.competencia);
        const it = (cat, titulo, valor, data) => itens.push({ k: 'prev', comp: m.competencia, grupo: 'despesa', cat, titulo, valor: -valor, data, sub: '', status: 'Previsto', abrir });
        if (Number(m.a_pagar) > 0) it('Salários e acertos', `Acerto de ${mesC(m.competencia)}`, Number(m.a_pagar), m.vence);
        m.encargos.forEach(e => (e.grupo === 'impostos' ? it('INSS, FGTS e IR', e.nome, Number(e.valor), imp) : it('Plano de saúde, seguro e outros', e.nome, Number(e.valor), m.vence)));
    }
    return itens;
}
function financeiro() {
    g('rzFinCompetencias')?.('fc-fin-comp', { contratoId: S.con.id, custo: true, previstos,
        aoTocar: (i) => { if (!['func_salario', 'func_adiantamento'].includes(i.codCat)) return false; abrirMes(i.comp); return true; } }); // o acerto se mexe pelo mês; imposto e benefício, pela despesa
}

// ---------------------------------------------------------------------------- Acesso pelo celular, na fazenda do contrato
async function cardAcesso() {
    const el = document.getElementById('cf-acesso'), eu = S; if (!el) return;
    const pt = S.d.parte, c = S.d.contrato;
    try {
        const m = await import('./pecuaria-funcionario.js'); if (!pt || !await m.temRebanho(c.ativo_id)) return;
        const [{ data: V }, { data: K }] = await Promise.all([
            db().from('partes_papeis').select('id').eq('parte_id', pt.id).eq('papel', 'funcionario').eq('entidade_tipo', 'ativo').eq('entidade_id', c.ativo_id).eq('ativo', true),
            db().from('links_vitrine').select('token, escopo').eq('cliente_id', empresa()).eq('finalidade', 'pesagem').eq('escopo->>parte_id', pt.id)]);
        if (S !== eu || !el.isConnected) return;
        const k = (K || []).find(x => !x.escopo?.removido), pode = S.d.pode_editar && c.status === 'ativo', on = !!V?.length && !!k && !k.escopo?.pausado, u = k?.escopo?.ultimo_acesso;
        S.token = on ? k.token : null; S.acesso = { on, link: k?.token };
        el.innerHTML = card('Acesso pelo celular', pode ? mais('data-cf="acesso"', 'Ações do acesso') : '', linha({ i: 'smartphone', t: c.ativo, s: u ? 'Entrou em ' + new Date(u).toLocaleDateString('pt-BR') : 'Ainda não entrou', d: on ? st('ok', 'Ativo') : st('neu', 'Desativado') }));
        ligar(el); icones();
    } catch (e) { console.warn('[contrato-funcionario] acesso:', e?.message || e); }
}
async function ativarAcesso() {
    const pt = S.d.parte, id = S.d.contrato.ativo_id; if (!pt.whatsapp) return pedirCelular(id);
    await (await import('./pecuaria-funcionario.js')).vincular(pt.id, id, 'Acesso ativado. Mande o link.'); cardAcesso();
}
async function desativarAcesso() { if (await (await import('./pecuaria-funcionario.js')).desativar(S.d.parte.id, S.d.parte.nome)) cardAcesso(); }
function acoesAcesso() {
    const L = S.acesso?.on ? [{ icone: 'message-circle', titulo: 'Mandar o link', sub: 'Pelo WhatsApp', aoTocar: () => ACAO.link() }, { icone: 'bell', titulo: 'Avisos', sub: 'O que ele recebe', aoTocar: () => ACAO.parte() },
        { icone: 'pause-circle', titulo: 'Desativar acesso', sub: 'Deixa de lançar na hora', tipo: 'bad', aoTocar: () => desativarAcesso() }] : [{ icone: 'play-circle', titulo: 'Ativar acesso', sub: 'Lança pelo celular', aoTocar: () => ativarAcesso() }];
    g('abrirSheetAcoes')?.({ titulo: 'Acesso pelo celular', sub: S.d.parte.nome, acoes: L });
}
function pedirCelular(ativoId) {
    const pt = S.d.parte;
    g('abrirSheetForm')?.({ titulo: 'Celular do funcionário', sub: pt.nome, rotuloSalvar: 'Salvar e ativar', corpo: campo('cf-tel', 'Celular com DDD', '<input id="cf-tel" type="tel" inputmode="tel" autocomplete="off">'),
        aoSalvar: async (s) => {
            const t = s.querySelector('#cf-tel').value.replace(/\D/g, ''); if (!await gravar('celular', { telefone: t })) return false;
            pt.whatsapp = t; await (await import('./pecuaria-funcionario.js')).vincular(pt.id, ativoId, 'Acesso ativado. Mande o link.'); cardAcesso(); return true;
        } });
}

// ---------------------------------------------------------------------------- Férias (v1.3.0): um período por ano de contrato
const FER = { em_curso: ['neu', 'Em curso'], a_programar: ['warn', 'A programar'], parcial: ['warn', 'Em parte'], programadas: ['ok', 'Programadas'], tiradas: ['ok', 'Tiradas'], vencida: ['bad', 'Vencidas'] };
const dm = (d) => dma(d).slice(0, 5), maisDia = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toLocaleDateString('sv-SE'); };
const quando = (x) => `${x.inicio.slice(0, 4) === x.fim.slice(0, 4) ? dm(x.inicio) : dma(x.inicio)} a ${dma(x.fim)}`;
const podeFerias = (p) => S.d.pode_editar && S.d.contrato.status === 'ativo' && p.situacao !== 'em_curso' && p.saldo > 0;
async function lerFerias() {
    const { data, error } = await db().rpc('fn_funcionarios_ferias', { p_cliente_id: empresa(), p_contrato_id: S.con.id });
    if (error) throw new Error(error.message);
    return data?.contratos?.[0]?.periodos || [];
}
async function cardFerias() {
    const el = document.getElementById('cf-ferias'), eu = S; if (!el) return;
    let P; try { P = await lerFerias(); } catch (e) { console.warn('[contrato-funcionario] férias:', e?.message || e); return; }
    if (S !== eu || !el.isConnected) return;
    S.fer = P;
    const sub = (p) => (p.situacao === 'em_curso' ? 'Fecha em ' + dma(p.fim) : p.saldo > 0 ? 'Até ' + dma(p.prazo) : p.partes.length === 1 ? `${dm(p.partes[0].inicio)} a ${dm(p.partes[0].fim)}` : p.partes.length + ' partes');
    el.style.marginTop = '12px';
    el.innerHTML = card('Férias', `${P.length} ${P.length === 1 ? 'período' : 'períodos'}`, lista(P.slice().reverse().map(p => ({ i: 'palmtree', t: 'Férias ' + p.nome, s: sub(p), d: `<div class="rz-rt">${st(...FER[p.situacao])}</div>`, at: `data-cf="ferias" data-p="${p.inicio}"` })))
        + (P.some(podeFerias) ? soma('Programar férias', 'data-cf="ferias-nova"') : ''));
    ligar(el); icones();
}
async function relerFerias(ini) { await recarregar(); try { S.fer = await lerFerias(); } catch (e) { erroDe(e.message); return; } abrirFerias(ini); }
function abrirFerias(ini) {
    const p = (S.fer || []).find(x => x.inicio === ini); if (!p) return;
    const pode = podeFerias(p), fim = [{ i: 'file-text', t: 'Relatório de férias', s: 'Para conferir, imprimir ou mandar', at: 'data-fer="relatorio"' }];
    const s = g('abrirSheetForm')?.({ titulo: 'Férias ' + p.nome, sub: S.d.contrato.nome, semRodape: !pode, rotuloSalvar: 'Programar férias', aoSalvar: () => { setTimeout(() => formFerias(p), 80); },
        corpo: kv([['Período', `${dma(p.inicio)} a ${dma(p.fim)}`], ['Tirar até', dma(p.prazo)], ['Programados', p.programados + ' dias'], ['Vendidos', p.vendidos + ' dias'], ['Saldo', p.situacao === 'em_curso' ? 'Completa em ' + dma(p.fim) : p.saldo + ' dias']])
            + (p.situacao === 'em_curso' ? '' : `<div style="margin-top:12px">${grupo('Programadas')}${lista(p.partes.map(x => ({ i: 'palmtree', t: quando(x), s: `${x.dias} dias${x.vender ? ' · vendeu ' + x.vender : ''}${x.pago ? ' · paga' : ''}`, v: rs(x.total), at: `data-fer-x="${esc(x.id)}"` })), 'Nenhuma.')}</div>`)
            + `<div style="margin-top:10px">${lista(fim)}</div>` });
    if (!s) return;
    s.querySelectorAll('[data-fer-x]').forEach(x => x.addEventListener('click', () => depois(() => abrirParteFerias(p, x.dataset.ferX))));
    s.querySelector('[data-fer="relatorio"]')?.addEventListener('click', () => depois(() => g('abrirRelatorioExecutivo')?.('ferias_funcionarios', { contratoId: S.con.id })));
    icones();
}
const contaFerias = (sal, dias, vd) => { const c2 = (v) => Math.round(v * 100) / 100, a = c2(sal / 30 * dias), b = c2(sal / 30 * dias / 3), x = c2(sal / 30 * vd), y = c2(sal / 30 * vd / 3); return { ferias: a, terco: b, venda: x, terco_venda: y, total: c2(a + b + x + y) }; };
const composicao = (x, dias, vd) => grupo('Valor bruto', rs(x.total)) + lista([{ t: 'Férias', s: dias + ' dias', v: rs(x.ferias) }, { t: '1/3 de férias', v: rs(x.terco) }, ...(vd ? [{ t: 'Venda de férias', s: vd + ' dias', v: rs(x.venda) }, { t: '1/3 da venda', v: rs(x.terco_venda) }] : [])]);
function abrirParteFerias(p, id) {
    const x = p.partes.find(y => y.id === id); if (!x) return;
    const ed = S.d.pode_editar, novo = !x.pago && Number(x.salario_hoje) !== Number(x.salario);
    const L = ed ? [novo ? { i: 'refresh-cw', t: 'Atualizar o valor', s: `Salário nas férias: ${rs(x.salario_hoje)}`, at: 'data-fer="atualizar"' } : null, { i: 'calendar-x', t: 'Desmarcar férias', s: 'Sai também a despesa', at: 'data-fer="desmarcar"' }].filter(Boolean) : [];
    const s = g('abrirSheetForm')?.({ titulo: quando(x), sub: `Férias ${p.nome} · ${S.d.contrato.nome}`, semRodape: true,
        corpo: kv([['Volta em', dma(x.volta)], [x.pago ? 'Paga em' : 'Pagar em', dma(x.pago ? x.pago_em : x.pagamento)], ['Salário', rs(x.salario)]]) + `<div style="margin-top:12px">${composicao(x, x.dias, x.vender)}</div>` + (L.length ? `<div style="margin-top:10px">${lista(L)}</div>` : '') });
    if (!s) return;
    s.querySelector('[data-fer="atualizar"]')?.addEventListener('click', () => depois(async () => { if (await gravarFerias('atualizar', { id })) relerFerias(p.inicio); }));
    s.querySelector('[data-fer="desmarcar"]')?.addEventListener('click', () => depois(async () => {
        if (g('rzPerguntar') && !await g('rzPerguntar')({ titulo: 'Desmarcar férias?', impacto: `As férias de ${quando(x)} e a despesa delas saem. O salário do mês volta a contar esses dias.`, rotuloConfirmar: 'Desmarcar' })) return;
        if (await gravarFerias('desmarcar', { id })) relerFerias(p.inicio); }));
    icones();
}
async function gravarFerias(acao, dados) {
    const { data, error } = await db().rpc('fn_funcionarios_ferias_gravar', { p_contrato_id: S.con.id, p_acao: acao, p_dados: dados, p_canal: 'app' });
    if (error) { erroDe(error.message); return null; }
    aviso(data?.mensagem || 'Salvo.', 'success'); window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
    return data;
}
async function formFerias(p) {
    if (travado('contratos.editar')) return;
    const c = S.d.contrato, R = await historicoSalario(c), terceira = p.partes.length === 2, podeVender = p.saldo >= 15 && !p.vendidos;
    const min = maisDia(p.fim, 1), m1 = maisMes(maisDia(hoje(), 30), 1), pad = m1 > min ? m1 : maisMes(min, min.slice(8) === '01' ? 0 : 1);
    const salarioEm = (d) => R.filter(x => x.data > d).pop()?.antes ?? Number(c.valor); // antes de um reajuste que ainda não vale na data
    const opcoes = (vd) => { const mx = p.saldo - vd, L = []; for (let d = mx; d >= 5; d--) if (d === mx || (mx - d >= 5 && !terceira)) L.push(d); return L; };
    const s = g('abrirSheetForm')?.({ titulo: 'Programar férias', sub: `${c.nome} · ${p.nome} · saldo ${p.saldo} dias`, rotuloSalvar: 'Programar',
        corpo: cData('cf-fi', 'Início', pad, min) + (podeVender ? cLista('cf-fv', 'Vender férias', [['0', 'Não vender'], ['10', 'Vender 10 dias']], '0') : '') + campo('cf-fd', 'Dias de descanso', '<select id="cf-fd"></select>' + (p.saldo > 14 ? '<span class="rz-hint">Em partes, uma precisa ter 14 dias ou mais.</span>' : ''))
            + '<div data-calc aria-live="polite"></div><p class="rz-desc" style="margin-top:10px">Valor antes de INSS e IR. O salário do mês desconta os dias de férias.</p>',
        aoSalvar: async (x) => {
            const ini = x.querySelector('#cf-fi').value; if (!ini) { aviso('Informe o início.', 'danger'); return false; }
            if (!await gravarFerias('programar', { periodo: p.inicio, inicio: ini, dias: Number(x.querySelector('#cf-fd').value), vender: x.querySelector('#cf-fv')?.value === '10' })) return false;
            setTimeout(() => relerFerias(p.inicio), 60);
        } });
    if (!s) return;
    const el = (i) => s.querySelector('#' + i), vd = () => Number(el('cf-fv')?.value || 0);
    const dias = () => { const antes = Number(el('cf-fd').value), L = opcoes(vd()); el('cf-fd').innerHTML = L.map(d => `<option value="${d}"${d === antes ? ' selected' : ''}>${d} dias</option>`).join(''); };
    const conta = () => {
        const ini = el('cf-fi').value, d = Number(el('cf-fd').value), v = vd(), alvo = s.querySelector('[data-calc]'); if (!ini) { alvo.innerHTML = ''; return; }
        let pag = maisDia(ini, -2); const w = new Date(pag + 'T12:00:00').getDay(); if (w === 6) pag = maisDia(pag, -1); if (w === 0) pag = maisDia(pag, -2);
        alvo.innerHTML = composicao(contaFerias(salarioEm(ini), d, v), d, v) + `<div style="margin-top:12px">${kv([['Volta em', dma(maisDia(ini, d))], ['Pagar em', dma(pag)], ['Salário', rs(salarioEm(ini))], ['Saldo', `${p.saldo - d - v} dias`]])}</div>`;
    };
    el('cf-fv')?.addEventListener('change', () => { dias(); conta(); }); ['cf-fi', 'cf-fd'].forEach(i => el(i).addEventListener('input', conta));
    dias(); conta();
}

// ============================================================================ toques
function ligar(raiz) {
    raiz.querySelectorAll('[data-cf]').forEach(x => {
        if (x.dataset.cfOk) return; x.dataset.cfOk = '1';
        const ir = (e) => { e.stopPropagation(); if (x.disabled) return; ACAO[x.dataset.cf]?.(x.dataset); };
        x.addEventListener('click', ir); if (x.getAttribute('role') === 'button') x.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(e); } });
    });
}
const depois = (f) => { g('fecharSheet')?.(); setTimeout(f, 80); };
const ACAO = {
    acoes: () => acoesDoContrato(),
    editar: () => S.fn.editar(S.con.id),
    'reaj-acoes': () => acoesReajuste(),
    nota: () => formNota(),
    'nota-x': (d) => excluir(d.id, 'esta anotação'),
    'evento-x': (d) => excluir(d.id, d.n),
    mes: (d) => abrirMes(d.m),
    ferias: (d) => abrirFerias(d.p),
    'ferias-nova': () => { const p = (S.fer || []).find(podeFerias); if (p) formFerias(p); },
    registrar: () => registrar(aAcertar(S.d)?.competencia || S.d.mes.competencia),
    'reaj-info': () => { const p = S.prox; g('rzAviso')?.({ titulo: 'Reajuste pelo salário mínimo', linhas: [p?.pct == null ? 'O salário mínimo deste ano ainda não foi publicado.' : `Salário mínimo: de ${rs(p.antes)} para ${rs(p.novo)} (${p.pct >= 0 ? '+' : ''}${n2(p.pct)}%).`, 'É uma referência: o salário só muda quando você aplica o reajuste. Confira a convenção coletiva da categoria.'] }); },
    acesso: () => acoesAcesso(),
    parte: async () => { if (g('carregarPartes')) await g('carregarPartes')(); g('abrirFichaParte')?.(S.d.parte.id, 'vinculos'); },
    link: async () => { const m = await import('./pecuaria-funcionario.js'); m.mandarLink(S.d.parte.nome, S.d.parte.whatsapp, S.token); },
    anexo: () => { if (!travado('cofre.upload')) S.fn.anexar(S.con.id); },
};
function relatorio(comp) { g('abrirRelatorioExecutivo')?.('acerto_funcionario', { contratoId: S.con.id, competencia: comp }); }
function acoesDoContrato() {
    const c = S.d.contrato, id = S.con.id, L = [{ icone: 'pencil', titulo: 'Editar contrato', codigo: 'contratos.editar', aoTocar: () => S.fn.editar(id) }];
    const corta = 'Perde o acesso pelo celular na hora';
    if (c.status === 'ativo') L.push({ icone: 'pause-circle', titulo: 'Suspender contrato', sub: corta, codigo: 'contratos.editar', aoTocar: () => mudarStatus('suspender', 'Suspender contrato?', `${c.nome} deixa de lançar e de responder pelo celular na hora.`, 'Suspender') });
    if (c.status === 'suspenso') L.push({ icone: 'play-circle', titulo: 'Reativar contrato', sub: 'O acesso pelo celular volta', codigo: 'contratos.editar', aoTocar: () => mudarStatus('reativar', 'Reativar contrato?', 'O acesso pelo celular volta.', 'Reativar') });
    if (['ativo', 'suspenso'].includes(c.status)) L.push({ icone: 'square-check-big', titulo: 'Encerrar contrato', sub: corta, codigo: 'contratos.editar', aoTocar: () => formEncerrar() });
    if (c.status === 'finalizado') L.push({ icone: 'rotate-ccw', titulo: 'Reativar contrato', sub: 'O acesso pelo celular volta', codigo: 'contratos.editar', aoTocar: () => mudarStatus('reativar', 'Reativar contrato?', 'A data de saída é apagada e o acesso pelo celular volta.', 'Reativar') });
    if (!S.temLancamento) L.push({ icone: 'trash-2', titulo: 'Excluir contrato', codigo: 'contratos.excluir', tipo: 'bad', aoTocar: () => S.fn.excluir(id) });
    g('abrirSheetAcoes')?.({ titulo: c.nome || 'Funcionário', sub: 'Contrato de trabalho', acoes: L });
}
// a data de saída vai no contrato (o acerto do último mês é proporcional); o corte do acesso é do banco
async function reler() {
    try { if (g('carregarContratosSupabase') && typeof contratos !== 'undefined') contratos = await window.carregarContratosSupabase(); } catch (_) { /* a ficha relê do banco */ } // eslint-disable-line no-global-assign
    listaCache = null; const id = S.con.id; g('abrirFichaContrato')?.(id);
}
async function mudarStatus(acao, titulo, impacto, rotulo) {
    if (g('rzPerguntar') && !await g('rzPerguntar')({ titulo, impacto, rotuloConfirmar: rotulo })) return;
    if (await gravar(acao, {})) reler();
}
function formEncerrar() {
    const c = S.d.contrato;
    g('abrirSheetForm')?.({ titulo: 'Encerrar contrato', sub: c.nome, rotuloSalvar: 'Encerrar', corpo: cData('cf-d', 'Último dia de trabalho', hoje(), c.inicio) + cTexto('cf-t', 'Motivo', 'Opcional') + '<p class="rz-desc">O acesso pelo celular acaba na hora. O último mês entra proporcional no acerto; registre nele o que mais for devido.</p>', aoSalvar: async (s) => {
        const d = s.querySelector('#cf-d').value; if (!d || d < c.inicio) { aviso('Confira a data.', 'danger'); return false; }
        if (!await gravar('encerrar', { data: d, descricao: s.querySelector('#cf-t').value })) return false;
        setTimeout(reler, 60); } });
}
async function excluir(id, nome, volta) {
    if (g('rzPerguntar') && !await g('rzPerguntar')({ titulo: 'Excluir?', impacto: `${String(nome || 'O registro').replace(/^./, c => c.toUpperCase())} sai do acerto dos meses em aberto. Mês já acertado não muda.`, rotuloConfirmar: 'Excluir' })) return;
    if (await gravar('excluir', { id })) { await recarregar(); volta?.(); }
}

// ---------------------------------------------------------------------------- o mês
async function abrirMes(comp) {
    let m; const c = S.d.contrato, eu = S;
    try { m = (await ler(S.con.id, comp)).mes; } catch (e) { erroDe(e.message); return; }
    if (S !== eu) return;
    const ac = m.situacao === 'acertado', pode = S.d.pode_editar && !ac;
    const L = (V, s) => lista(V.map(x => ({ i: IC[x.classe] || 'receipt', t: x.nome, s: x.ref, v: s + rs(x.valor), at: pode && x.id ? `data-mes-x="${esc(x.id)}" data-n="${esc(x.nome)}"` : '' })), 'Nenhum.');
    const nada = (m.eventos || []).filter(x => x.efeito === 'nada');
    const antigo = aAcertar(S.d), vez = !ac && antigo?.competencia === m.competencia, ult = S.d.meses.find(x => x.situacao === 'acertado')?.competencia === m.competencia;
    const fim = [pode ? { i: 'plus', t: 'Registrar', s: 'Adiantamento, falta, combinado', at: 'data-mes="registrar"' } : null, { i: 'file-text', t: 'Relatório do mês', s: 'Para conferir, imprimir ou mandar', at: 'data-mes="relatorio"' }, ac && S.d.pode_editar && ult ? { i: 'rotate-ccw', t: 'Reabrir o acerto', s: 'Pede o motivo', at: 'data-mes="reabrir"' } : null].filter(Boolean);
    const s = g('abrirSheetForm')?.({ titulo: mesN(m.competencia), sub: `Acerto do mês · ${c.nome}`, semRodape: !(pode && vez), rotuloSalvar: 'Acertar o mês', aoSalvar: () => { setTimeout(() => formAcertar(m), 80); },
        corpo: grupo('Vencimentos', rs(m.total_vencimentos)) + L(m.vencimentos, '') + grupo('Descontos', rs(m.total_descontos)) + L(m.descontos, '− ')
            + (nada.length ? grupo('Sem efeito no acerto') + lista(nada.map(x => ({ i: IC[x.classe], t: x.nome, s: dma(x.data), at: pode ? `data-mes-x="${esc(x.id)}" data-n="${esc(x.nome)}"` : '' }))) : '')
            + `<div style="margin-top:12px">${kv([...(Number(m.saldo_anterior) ? [['Saldo anterior', rs(m.saldo_anterior)]] : []), ['A pagar', rs(m.a_pagar)], ['Pago', ac ? `${rs(m.pago)}` : rs(0)], ['Saldo', rs(m.saldo)], ...(Number(m.adiantado_depois) ? [['Adiantado para depois', rs(m.adiantado_depois)]] : []), ...(ac ? [['Acertado em', dma(m.pago_em)]] : [])])}</div>
            ${!ac && pode && !vez && antigo ? `<p class="rz-desc" style="margin-top:10px">Acerte antes ${mesN(antigo.competencia).toLowerCase()}.</p>` : ''}<div style="margin-top:10px">${lista(fim)}</div>` });
    if (!s) return;
    s.querySelectorAll('[data-mes-x]').forEach(x => x.addEventListener('click', () => depois(() => excluir(x.dataset.mesX, x.dataset.n, () => abrirMes(comp)))));
    s.querySelectorAll('[data-mes]').forEach(b => b.addEventListener('click', () => depois(() => ({ relatorio: () => relatorio(comp), registrar: () => registrar(comp), reabrir: () => formReabrir(comp) })[b.dataset.mes]())));
    icones();
}
function registrar(comp) {
    if (travado('contratos.editar')) return;
    const c = S.d.contrato, a = (icone, titulo, sub, f) => ({ icone, titulo, sub, aoTocar: () => setTimeout(() => f(comp), 60) });
    g('abrirSheetAcoes')?.({ titulo: `Registrar em ${mesN(comp).toLowerCase()}`, sub: c.nome, acoes: [
        ...(c.tipo === 'func_diarista' ? [a('sun', 'Diárias', 'Dias trabalhados', formDiaria)] : []),
        a('hand-coins', 'Adiantamento', 'Sai do caixa na hora', formAdiantamento), a('calendar-x', 'Ocorrência do mês', 'Falta, hora extra ou imprevisto', formOcorrencia),
        a('handshake', 'Combinado', 'Uma vez ou todo mês', formCombinado), a('landmark', 'Imposto ou benefício do mês', 'Quando o valor é diferente do contrato', formGuia), a('receipt', 'Outro pagamento', 'Pago pela fazenda, não desconta', formOutro)] });
}
/** Formulário padrão do mês: lê os campos, grava e volta para o mês. */
function form(titulo, comp, corpo, montar, rotulo = 'Salvar', aoAbrir) {
    const s = g('abrirSheetForm')?.({ titulo, sub: `${mesN(comp)} · ${S.d.contrato.nome}`, corpo, rotuloSalvar: rotulo, aoSalvar: async (x) => {
        const v = (id) => x.querySelector('#' + id)?.value ?? '', r = montar(v); if (!r) return false;
        if (!await gravar(r.acao || 'evento', r.dados)) return false;
        setTimeout(async () => { await recarregar(); abrirMes(comp); }, 60);
    } });
    if (s && aoAbrir) aoAbrir(s);
}
const dataPadrao = (comp) => (hoje().slice(0, 7) === comp.slice(0, 7) ? hoje() : fimDoMes(comp));
const minimo = (comp) => (S.d.contrato.inicio > comp ? S.d.contrato.inicio : comp);
const valorOk = (t) => { const n = numero(t); if (!(n > 0)) { aviso('Digite o valor.', 'danger'); return null; } return n; };
const formAdiantamento = (comp) => form('Adiantamento', comp, cValor('cf-v', 'Valor') + cData('cf-d', 'Data', dataPadrao(comp), minimo(comp), fimDoMes(comp)) + cLista('cf-p', 'Descontar em', Array.from({ length: 12 }, (_, i) => [String(i + 1), i ? `${i + 1} meses` : '1 mês']), '1') + '<p class="rz-desc" data-calc></p>',
    (v) => { const n = valorOk(v('cf-v')); return n && { dados: { classe: 'adiantamento', valor: n, data: v('cf-d'), parcelas: v('cf-p') } }; }, 'Salvar', (s) => {
        const f = () => { const n = numero(s.querySelector('#cf-v').value), p = Number(s.querySelector('#cf-p').value); s.querySelector('[data-calc]').textContent = n > 0 ? (p > 1 ? `${rs(Math.round(n / p * 100) / 100)} por mês, de ${mesC(comp)} a ${mesC(maisMes(comp, p - 1))}.` : `Desconta tudo em ${mesC(comp)}.`) : ''; };
        s.querySelectorAll('#rz-sheet-corpo input, #rz-sheet-corpo select').forEach(x => x.addEventListener('input', f)); });
async function formOcorrencia(comp) {
    let m = S.d.mes; if (m?.competencia !== comp) try { m = (await ler(S.con.id, comp)).mes; } catch (e) { erroDe(e.message); return; }
    const c = S.d.contrato, sal = (m.vencimentos || []).find(x => x.classe === 'salario' && x.ref === '30 dias'), dia = Math.round(Number(sal ? sal.valor : c.valor) / 30 * 100) / 100; // um dia do salário daquele mês
    form('Ocorrência do mês', comp, cLista('cf-c', 'O que aconteceu', [['falta', 'Falta'], ['hora_extra', 'Hora extra'], ['imprevisto', 'Imprevisto'], ['desconto', 'Desconto']], 'falta') + cTexto('cf-t', 'Detalhe', 'Opcional') + cData('cf-d', 'Data', dataPadrao(comp), minimo(comp), fimDoMes(comp))
        + cLista('cf-e', 'No acerto', [['desconta', 'Desconta'], ['soma', 'Soma'], ['nada', 'Não muda']], 'desconta') + cValor('cf-v', 'Valor', c.tipo === 'func_diarista' ? '' : dia),
        (v) => { const e = v('cf-e'), n = e === 'nada' ? 0 : valorOk(v('cf-v')); return n === null ? null : { dados: { classe: v('cf-c'), efeito: e, valor: n, data: v('cf-d'), descricao: v('cf-t') } }; }, 'Salvar', (s) => {
            const q = (i) => s.querySelector(i), f = () => { q('#cf-v').closest('.rz-f').classList.toggle('hidden', q('#cf-e').value === 'nada'); };
            q('#cf-c').addEventListener('change', () => { const k = q('#cf-c').value; q('#cf-e').value = k === 'hora_extra' ? 'soma' : k === 'imprevisto' ? 'nada' : 'desconta'; q('#cf-e').disabled = k === 'desconto'; q('#cf-v').value = k === 'falta' && c.tipo !== 'func_diarista' ? n2(dia) : ''; f(); });
            q('#cf-e').addEventListener('change', f); });
}
const formCombinado = (comp) => form('Combinado', comp, cTexto('cf-t', 'O que foi combinado', 'Ajuda de custo') + cValor('cf-v', 'Valor') + cLista('cf-q', 'Quando', [['combinado_mensal', 'Todo mês'], ['combinado', 'Uma vez']], 'combinado_mensal'),
    (v) => { if (!v('cf-t').trim()) { aviso('Diga o que foi combinado.', 'danger'); return null; } const n = valorOk(v('cf-v')); return n && { dados: { classe: v('cf-q'), valor: n, data: dataPadrao(comp), descricao: v('cf-t') } }; });
const formDiaria = (comp) => form('Diárias', comp, campo('cf-q', 'Dias trabalhados', '<input id="cf-q" type="text" inputmode="decimal" value="1">') + cValor('cf-v', 'Valor da diária', S.d.contrato.valor) + cData('cf-d', 'Último dia', dataPadrao(comp), minimo(comp), fimDoMes(comp)),
    (v) => { const q = numero(v('cf-q')), n = valorOk(v('cf-v')); if (!n) return null; if (!(q > 0 && q <= 31)) { aviso('Confira os dias.', 'danger'); return null; } return { dados: { classe: 'diaria', valor: Math.round(q * n * 100) / 100, data: v('cf-d'), descricao: q === 1 ? '1 diária' : `${String(q).replace('.', ',')} diárias` } }; });
const formGuia = (comp) => form('Imposto ou benefício do mês', comp, cLista('cf-c', 'Qual', [['inss', 'INSS do funcionário'], ['irrf', 'IR do funcionário'], ['fgts', 'FGTS'], ['inss_empresa', 'INSS da empresa'], ['plano_saude', 'Plano de saúde'], ['seguro', 'Seguro de vida']], 'inss') + cValor('cf-v', 'Valor da guia') + '<p class="rz-desc">Vale só para este mês. Para todo mês, use Editar contrato.</p>',
    (v) => { const n = numero(v('cf-v')); if (n === null || n < 0) { aviso('Digite o valor.', 'danger'); return null; } return { dados: { classe: v('cf-c'), valor: n, data: dataPadrao(comp) } }; });
const formOutro = (comp) => form('Outro pagamento', comp, cTexto('cf-t', 'O que foi pago', 'Uniforme') + cValor('cf-v', 'Valor'),
    (v) => { if (!v('cf-t').trim()) { aviso('Diga o que foi pago.', 'danger'); return null; } const n = valorOk(v('cf-v')); return n && { dados: { classe: 'outro_custo', valor: n, data: dataPadrao(comp), descricao: v('cf-t') } }; });
const formAcertar = (m) => form(`Acertar ${mesN(m.competencia).toLowerCase()}`, m.competencia, `<div class="mb-3">${kv([['A pagar', rs(m.a_pagar)], ...(Number(m.adiantado_depois) ? [['Adiantado para depois', rs(m.adiantado_depois)]] : [])])}</div>` + cValor('cf-v', 'Valor pago', Math.max(0, Number(m.a_pagar))) + cData('cf-d', 'Data', hoje()) + `<p class="rz-desc">Pagando outro valor, a diferença vira saldo de ${mesC(maisMes(m.competencia, 1))}.</p>`,
    (v) => { const n = numero(v('cf-v')); if (n === null || n < 0) { aviso('Digite o valor pago.', 'danger'); return null; } if (!v('cf-d')) { aviso('Informe a data.', 'danger'); return null; } return { acao: 'acertar', dados: { competencia: m.competencia, valor: n, data: v('cf-d') } }; }, 'Acertar');
const formReabrir = (comp) => form('Reabrir o acerto', comp, cTexto('cf-t', 'Motivo') + '<p class="rz-desc">O pagamento do acerto e os impostos previstos deste mês saem do Financeiro.</p>',
    (v) => { if (!v('cf-t').trim()) { aviso('Diga o motivo.', 'danger'); return null; } return { acao: 'reabrir', dados: { competencia: comp, descricao: v('cf-t') } }; }, 'Reabrir');
function formNota() {
    if (travado('contratos.editar')) return;
    g('abrirSheetForm')?.({ titulo: 'Anotação', sub: S.d.contrato.nome, corpo: campo('cf-t', 'Anotação', '<textarea id="cf-t" rows="3" maxlength="500"></textarea>') + cData('cf-d', 'Data', hoje()), aoSalvar: async (s) => {
        const t = s.querySelector('#cf-t').value.trim(); if (!t) { aviso('Escreva a anotação.', 'danger'); return false; }
        if (!await gravar('nota', { descricao: t, data: s.querySelector('#cf-d').value })) return false; recarregar(); } });
}
function formReajuste() {
    if (travado('contratos.reajustar')) return;
    const c = S.d.contrato, p = S.prox || {}, pad = p.data || maisMes(hoje(), 1);
    const s = g('abrirSheetForm')?.({ titulo: 'Reajuste', sub: `${c.nome} · atual ${rs(c.valor)}`, rotuloSalvar: 'Aplicar', corpo: cValor('cf-v', c.tipo === 'func_clt' ? 'Novo salário' : 'Novo valor', p.valor ?? '').replace(/<\/div>$/, '<span class="rz-hint" data-calc aria-live="polite"></span></div>') + cData('cf-d', 'Vale a partir de', pad) + cLista('cf-m', 'Motivo', [['Salário mínimo', 'Salário mínimo'], ['Dissídio', 'Dissídio'], ['Aumento', 'Aumento'], ['Combinado', 'Combinado']], p.valor ? 'Salário mínimo' : 'Dissídio') + '<p class="rz-desc">Entra no acerto a partir do mês da data. Mês já acertado não muda.</p>', aoSalvar: async (x) => {
        const n = valorOk(x.querySelector('#cf-v').value), d = x.querySelector('#cf-d').value; if (!n) return false; if (!d) { aviso('Informe a data.', 'danger'); return false; }
        const { error } = await db().rpc('fn_contrato_reajustar', { p_contrato_id: S.con.id, p_novo_valor: n, p_percentual: Math.round((n / Number(c.valor) - 1) * 1e4) / 100, p_vigencia: d, p_observacao: x.querySelector('#cf-m').value });
        if (error) { erroDe(error.message); return false; }
        S.con.valor = n; aviso('Reajuste aplicado.', 'success'); listaCache = null; recarregar(); } });
    const v = s?.querySelector('#cf-v'), conta = () => { const n = numero(v.value); s.querySelector('[data-calc]').textContent = !(n > 0) ? '' : n === Number(c.valor) ? 'Igual ao salário atual' : `${n > c.valor ? 'Aumento' : 'Redução'} de ${n2(Math.abs(n / Number(c.valor) - 1) * 100)}% sobre o salário atual`; };
    if (v) { v.addEventListener('input', conta); conta(); }
}

// ============================================================================ novo contrato de trabalho
/** Escolhe o tipo e a fazenda, e abre o formulário do catálogo. o: { ativoId, parteId, aoConcluir }. */
export async function novoContrato(o = {}) {
    if (travado('contratos.criar')) return;
    const { data: tf } = await db().from('ativo_tipos').select('id').eq('codigo', 'fazenda');
    const [{ data: T, error }, { data: A }] = await Promise.all([db().from('contrato_tipos').select('codigo, nome, descricao, modelo').eq('modelo', 'funcionario').eq('status', 'ativo').order('ordem'),
        db().from('cofre_ativos').select('id, cliente_id, nome_exibicao').eq('cliente_id', empresa()).eq('status', 'ativo').in('tipo_detalhe_id', (tf || []).map(x => x.id)).order('nome_exibicao')]);
    if (error || !T?.length) { erroDe(error?.message); return; }
    if (!A?.length) { aviso('Cadastre antes a fazenda, em Patrimônio.', 'danger'); return; }
    const abrir = async (t, a) => {
        const m = await import('./contrato-catalogo.js');
        await m.abrirNovoContratoCatalogo(a, t, { aoConcluir: (id) => { listaCache = null; if (o.aoConcluir) o.aoConcluir(id); else { window.fichaContratoOrigem = { tipo: 'ativo', id: a.id }; g('abrirFichaContrato')?.(id); } } });
        if (o.parteId) setTimeout(() => { const s = document.getElementById('ccn-funcionario'); if (s && [...s.options].some(x => x.value === o.parteId)) { s.value = o.parteId; s.dispatchEvent(new Event('change')); } }, 80);
    };
    const fazenda = (t) => { const a = A.find(x => x.id === o.ativoId) || (A.length === 1 ? A[0] : null); if (a) { abrir(t, a); return; }
        g('abrirSheetAcoes')?.({ titulo: 'Fazenda', sub: 'Onde o contrato fica registrado', acoes: A.map(x => ({ icone: 'tractor', titulo: x.nome_exibicao, aoTocar: () => setTimeout(() => abrir(t, x), 60) })) }); };
    g('abrirSheetAcoes')?.({ titulo: 'Contrato de trabalho', sub: 'Como ele trabalha', acoes: T.map(t => ({ icone: t.codigo === 'func_clt' ? 'id-card' : t.codigo === 'func_diarista' ? 'sun' : 'handshake', titulo: t.nome, sub: t.descricao, aoTocar: () => setTimeout(() => fazenda(t), 60) })) });
}
/** Partes com contrato de trabalho em vigor (na fazenda, se vier): [{ id, nome, whatsapp }]. */
export async function partesComContrato(ativoId) {
    let q = db().from('contratos').select('id').eq('cliente_id', empresa()).eq('modelo', 'funcionario').eq('status', 'ativo'); if (ativoId) q = q.eq('ativo_id', ativoId);
    const { data: C } = await q; if (!C?.length) return [];
    const { data: V } = await db().from('partes_papeis').select('parte_id').eq('papel', 'funcionario').eq('entidade_tipo', 'contrato').eq('ativo', true).in('entidade_id', C.map(x => x.id)); if (!V?.length) return [];
    const { data: P } = await db().from('partes').select('id, nome, whatsapp').in('id', V.map(x => x.parte_id)).order('nome');
    return P || [];
}

// ============================================================================ lista de contratos: "A acertar" ou "Em dia"
let listaCache = null; // { cliente, em, m: Map(id → a_acertar) }
export async function pintarLista(raiz) {
    const X = [...(raiz?.querySelectorAll('[data-cfu]') || [])]; if (!X.length) return;
    if (!listaCache || listaCache.cliente !== empresa() || Date.now() - listaCache.em > 60000) {
        const { data, error } = await db().rpc('fn_funcionarios_acerto', { p_cliente_id: empresa() });
        if (error || !data?.contratos) return;
        listaCache = { cliente: empresa(), em: Date.now(), m: new Map(data.contratos.map(c => [c.id, c.a_acertar])) };
    }
    X.forEach(x => { if (listaCache.m.has(x.dataset.cfu)) x.innerHTML = listaCache.m.get(x.dataset.cfu) ? st('warn', 'A acertar') : st('ok', 'Em dia'); });
}
