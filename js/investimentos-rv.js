// ============================================================================
// investimentos-rv.js — Raiz Patrimônio · Ramo Investimentos · renda variável (ações, BDR, ETF e fundos imobiliários)
// Versão: 1.12.0 · 16/12/2026
//
// v1.12.0 (16/12/2026, sessão 20261216-2315-proventos-completar, demanda 885410f9; FICHA_COMPLETAR_PROVENTOS_APOS_COMPRA_RAIZ v1.0.0 e
// PROTOTIPO_COMPLETAR_PROVENTOS_RAIZ v1.0.0, de acordo do Nicola 16/12 23:11) — "Proventos já pagos": depois de lançar uma compra com data
// passada (Registrar movimento, nova aplicação ou várias compras e vendas) a Raiz confere na brapi os proventos com data-com desde a compra
// e pagamento até hoje (edge cotacoes-captura 1.10.0, modo completar) e mostra os que faltam já marcados; "Lançar N" grava como realizado.
// Linha com bonificação ou desdobramento depois da data-com vem desmarcada ("valor a conferir"). Novo item "Conferir proventos" no
// Registrar movimento da ação/FII. Exporta conferirProventos para o print em lote e para a conta. Versão anterior: 1.11.0
//
// v1.11.0 (06/12/2026, sessão 20261206-1620-leitura-rotina-sozinha, demanda 885410f9; Nicola 06/12 16:16 "Não deveria ter duas etapas") —
// marcar o FII já liga a rotina "Relatórios gerenciais dos FIIs" da empresa e desmarcar o último a desliga (migration
// investimentos_f70_rotina_acompanha_fiis_v1, na fn_ativo_leitura_auto_definir). Sai o aviso que mandava ligar a rotina em Minha empresa;
// o texto passa a dizer quando roda e quanto conta. Versão anterior: 1.10.0
//
// v1.10.0 (06/12/2026, sessão 20261206-1610-leitura-auto-todos-2, demanda 885410f9; Nicola 06/12 16:07 "só comparar o total de FIIs em
// aberto com o total de IA do plano, e aí o próprio cliente tomar a decisão se ele quer ampliar ou não ... mostra as quantidades e aí dá
// a opção dele seguir ali para um upgrade de plano") — "Todos os FIIs" deixa de julgar se cabe e de usar o consumo do mês: mostra os
// FIIs em aberto (1 leitura por mês cada) e a Raiz IA do plano por mês, com Ligar os N FIIs e Ver opções de plano lado a lado. Plano
// sem limite: diz que não tem limite e não oferece plano. Versão anterior: 1.9.0
//
// v1.9.0 (06/12/2026, sessão 20261206-1540-leitura-auto-todos, demanda 885410f9; pedido do Nicola 06/12 15:37 "Ao clicar em ligar rotina de
// leitura do relatório gerencial, perguntar se quer só pra este FII ou todos. Ao clicar todos, verifique se a qtde de FII é suportada pela
// qtde de IA que o plano cobre. Informe que o limite é X e se quer ver opções para upgrade do plano, levando pra tela de ofertas. Vamos
// seguir.") — Leitura automática pergunta "Só o XXXX11" ou "Todos os FIIs"; em todos, compara os FIIs em aberto (1 leitura por FII por
// mês) com a Raiz IA do plano (limite e uso do mês da porta, podeUsar('ia.usar')): cabendo, confirma e liga um a um
// (fn_ativo_leitura_auto_definir); não cabendo, mostra o limite e leva para "Ver opções de plano" (abrirRenovacao, a tela de planos
// e ofertas). Na conferência do relatório: a caixa de guardar diz "Relatório gerencial" e, quando o relatório já está em Documentos,
// mostra isso no lugar da caixa; o aviso final só diz "guardado" se guardou. Versão anterior: 1.8.0
//
// v1.8.0 (06/12/2026, sessão 20261206-1440-leitura-gerencial, demanda 885410f9; F70 v2 do PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.16.0, de acordo
// do Nicola 06/12 14:36) — relatório do gestor a pedido, FII a FII: "Ler relatório do gestor" (Raiz IA, espera padrão das leituras,
// conferência com Confirmar / Não confere e "Guardar o relatório em Documentos"), "Projeção dos rendimentos" (6 meses do FII) e a
// leitura automática do FII, chamados pelo ⋮ do card Valor. Versão anterior: 1.7.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.7.0 … v1.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.12.0';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = (m, t) => (typeof mostrarToast === 'function' ? mostrarToast(m, t) : console.log(m));
const icones = () => { if (typeof refrescarIcones === 'function') refrescarIcones(); else if (window.lucide) window.lucide.createIcons(); };
const moeda = (v) => (typeof formatarMoedaBR === 'function' ? formatarMoedaBR(Number(v || 0)) : 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const dataBR = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '—');
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const db = () => (typeof dbAuth !== 'undefined' ? dbAuth : window.dbAuth);
const sk = (n) => (typeof rzSk === 'function' ? rzSk('linhas', n) : '');
const aviso = (titulo, linhas) => (typeof rzAviso === 'function' ? rzAviso({ titulo, linhas: [].concat(linhas) }) : toast([].concat(linhas).join(' ')));
const qtd = (n) => Number(n || 0).toLocaleString('pt-BR', { maximumFractionDigits: 8 });
const n2 = (n, d = 2) => Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const sinal = (v) => (Number(v) > 0 ? '+' : Number(v) < 0 ? '−' : '') + moeda(Math.abs(Number(v || 0)));
const campo = (id, rot, html, extra = '') => `<div class="rz-f"${extra}><label for="${id}">${rot}</label>${html}</div>`;
const val = (id) => document.getElementById(id)?.value ?? '';
const numero = (id) => { const v = String(val(id)).trim().replace(',', '.'); return v ? Number(v) : 0; };
const ANO = new Date().getFullYear();

export const ehRV = (cod) => String(cod || '').startsWith('inv_rv_');
export const ICONE_RV = { inv_rv_acao: 'line-chart', inv_rv_fii: 'building-2' };
const unidade = (con, n) => (con?.tipoContrato === 'inv_rv_fii' ? (Number(n) === 1 ? 'cota' : 'cotas') : (Number(n) === 1 ? 'ação' : 'ações'));
const codigo = (con) => con?.dadosModelo?.ticker || con?.descricao || 'Ativo';

const INFO = {
    indicadores: ['Indicadores da ação ou FII', 'Ganho desde o início = valor de hoje + vendas + amortizações + proventos − tudo que foi aplicado (compras, subscrições, taxas e a migração de cotas como aporte). A TIR usa as mesmas datas e valores. Não realizado = valor − custo da posição. Rendimento (12m) = proventos dos últimos 12 meses sobre a cotação ou sobre o custo.'],
    posicao: ['Posição e custo médio', 'Preço médio = custo ÷ quantidade. A compra soma quantidade × preço + taxas; a venda tira a quantidade pelo preço médio (o preço médio não muda) e a diferença é o resultado. O valor usa a cotação do dia quando existe; sem ela, o último preço negociado.'],
    subscricao: ['Emissão (subscrição)', 'A empresa ou o fundo vende ações ou cotas novas. Quem já tem pode comprar primeiro (direito de preferência), na proporção do que tem e até a data-limite. O que você comprar entra pelo preço da emissão e o preço médio é recalculado.'],
    bonificacao: ['Bonificação', 'A empresa distribui ações novas aos acionistas, sem você pagar. A quantidade sobe e o preço médio cai. Se a empresa informar um custo atribuído por ação, ele soma ao custo (é o que vale para o IR).'],
    desdobramento: ['Desdobramento', 'Cada ação vira mais de uma (fator 2: cada 1 vira 2). A quantidade multiplica pelo fator e o preço médio divide; o custo não muda.'],
    grupamento: ['Grupamento', 'Várias ações viram uma (fator 10: cada 10 viram 1). A quantidade divide pelo fator e o preço médio multiplica; o custo não muda.'],
    amortizacao: ['Amortização (FII)', 'O fundo devolve parte do capital. O valor recebido entra no caixa e baixa o custo; o preço médio cai na mesma proporção.'],
    gestor: ['Gestor e estrutura', 'Segmento, composição e valor patrimonial vêm do informe mensal que o fundo entrega à CVM. A orientação de proventos, os indexadores e os FIIs de dentro são lidos pela IA no relatório gerencial do fundo (B3) e só entram nos relatórios depois que você confirma. Se o gestor mudar a orientação, você recebe um aviso para conferir de novo.'],
    ajuste: ['Ajustar preço médio', 'Se a corretora mostra outro preço médio, grave um acerto com data. Ele fica na memória do cálculo e os próximos movimentos partem dele.'],
};
const NOME_EV = { posicao_inicial: 'Posição inicial', compra: 'Compra', venda: 'Venda', subscricao: 'Emissão (subscrição)', bonificacao: 'Bonificação',
    desdobramento: 'Desdobramento', grupamento: 'Grupamento', amortizacao: 'Amortização', ajuste_pm: 'Ajuste do preço médio' };
const ICONE_EV = { posicao_inicial: 'flag', compra: 'arrow-down-left', venda: 'arrow-up-right', subscricao: 'git-branch', bonificacao: 'gift',
    desdobramento: 'split', grupamento: 'merge', amortizacao: 'coins', ajuste_pm: 'pencil' };
const infoBtn = (k) => `<button type="button" class="rz-i" data-rv-info="${k}" aria-label="O que é?"><svg data-lucide="info"></svg></button>`;
function ligarInfos(raiz = document) {
    raiz.querySelectorAll('[data-rv-info]').forEach(b => {
        if (b.dataset.rvLigado) return; b.dataset.rvLigado = '1';
        b.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); const t = INFO[b.dataset.rvInfo]; if (t) aviso(t[0], t[1]); });
    });
    icones();
}

// ---------------------------------------------------------------------------------------------------- dados
export async function posicao(contratoId) {
    const { data, error } = await db().rpc('fn_rv_posicao', { p_contrato_id: contratoId });
    if (error) throw error;
    return data || {};
}
async function registrar(con, args) {
    const { data, error } = await db().rpc('fn_rv_evento_registrar', { p_contrato_id: con.id, p_tipo: args.tipo, p_data: args.data,
        p_quantidade: args.quantidade ?? null, p_preco: args.preco ?? null, p_taxas: args.taxas || 0, p_fator: args.fator ?? null, p_valor: args.valor ?? null,
        p_situacao: args.situacao || 'realizado', p_data_limite: args.dataLimite || null, p_observacao: args.obs || null, p_anunciado_id: args.anunciadoId || null, p_conta_id: args.conta || null });
    if (error) throw error;
    return data;
}
async function excluirEvento(eventoId) {
    const { data, error } = await db().rpc('fn_rv_evento_excluir', { p_evento_id: eventoId });
    if (error) throw error;
    return data;
}

// ---------------------------------------------------------------------------------------------------- ficha (v1.6.0)
// v1.6.0 — no padrão do Tesouro: a aquisição fica no Resumo (faixa, Condições e Valor) e os resultados e a projeção no card
// Indicadores do chip Financeiro. O card "Posição e custo médio" deixou de existir; os eventos anunciados ganham um card no Resumo.
let ctxFicha = null; // { con, aoMudar }
export async function aplicarFichaRV(con, raiz, { aoMudar, abrirRegistrar } = {}) {
    ctxFicha = { con, aoMudar, abrirRegistrar, raiz };
    const ind = raiz.querySelector('#fc-card-apl-ind');
    if (ind) ind.innerHTML = sk(4);
    let p = null, lanc = [];
    try {
        [p, lanc] = await Promise.all([posicao(con.id), lancamentosRV(con.id)]);
    } catch (e) {
        if (ind) ind.innerHTML = `<div class="rz-card-h"><h3>Indicadores</h3></div><p class="rz-desc">${esc(e?.message || 'Não consegui ler a posição.')}</p>`;
        return;
    }
    const faixa = raiz.querySelector('.rz-fc-faixa');
    if (faixa) faixa.innerHTML = `<div><small>${con.tipoContrato === 'inv_rv_fii' ? 'Cotas' : 'Ações'}</small><b>${esc(qtd(p.quantidade))}</b></div>
        <div><small>Preço médio</small><b>${esc(moeda(p.pm))}</b></div>
        <div><small>Valor</small><b>${esc(moeda(p.valor).replace(/,00$/, ''))}</b></div>`;
    const temEventos = (p.memoria || []).length > 0;
    const prov = padraoProventos(lanc);
    if (temEventos) condicoesRV(raiz, con, p, prov); else cardSemPosicao(raiz, con, p);
    cardAnunciados(raiz, con, p);
    if (ind) desenharIndicadoresRV(ind, con, p, lanc, prov);
    cardGestor(raiz, con).catch(e => console.warn('[rv] gestor:', e?.message || e)); // v1.7.0
}
// lançamentos do contrato (financeiro do ativo): operações, proventos recebidos e previstos
async function lancamentosRV(contratoId) {
    const { data, error } = await db().from('lancamentos').select('categoria, direcao, valor, status, vencimento, data_pagamento, descricao, observacao')
        .eq('contrato_id', contratoId).like('categoria', 'inv_%');
    if (error) throw error;
    return data || [];
}
const CAT_PROV = ['inv_dividendo', 'inv_jcp', 'inv_rendimento'];
const MES3 = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const isoMenos = (dias) => { const d = new Date(); d.setDate(d.getDate() - dias); return d.toISOString().slice(0, 10); };
const moda = (arr) => { const c = {}; arr.forEach(x => { c[x] = (c[x] || 0) + 1; }); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null; };
// padrão dos proventos nos últimos 12 meses: dia da data-com e do pagamento, frequência, meses e valor por cota
function padraoProventos(lanc) {
    const desde = isoMenos(365), hojeI = hoje();
    const rec = lanc.filter(l => CAT_PROV.includes(l.categoria) && l.status === 'realizado');
    const r12 = rec.filter(l => String(l.vencimento) > desde && String(l.vencimento) <= hojeI);
    const taxa = (l) => { const m = String(l.descricao || '').match(/R\$ ([\d.]+,\d+)\/cota/); return m ? Number(m[1].replace(/\./g, '').replace(',', '.')) : null; };
    const diasCom = r12.map(l => (String(l.observacao || '').match(/data-com (\d{2})\//) || [])[1]).filter(Boolean).map(Number);
    const diasPg = r12.map(l => Number(String(l.vencimento).slice(8, 10)));
    const meses = [...new Set(r12.map(l => Number(String(l.vencimento).slice(5, 7))))].sort((a, b) => a - b);
    const ordenados = rec.slice().sort((a, b) => String(a.vencimento).localeCompare(String(b.vencimento)));
    const previstos = lanc.filter(l => CAT_PROV.includes(l.categoria) && l.status === 'previsto' && String(l.vencimento) >= hojeI)
        .sort((a, b) => String(a.vencimento).localeCompare(String(b.vencimento)));
    return {
        total: rec.reduce((t, l) => t + Number(l.valor || 0), 0), n: rec.length,
        ano: rec.filter(l => String(l.vencimento).slice(0, 4) === String(ANO)).reduce((t, l) => t + Number(l.valor || 0), 0),
        v12: r12.reduce((t, l) => t + Number(l.valor || 0), 0),
        taxa12: r12.map(taxa).filter(v => v != null).reduce((t, v) => t + v, 0), taxasOk: r12.length > 0 && r12.every(l => taxa(l) != null),
        diaCom: moda(diasCom), diaPg: moda(diasPg), meses, mensal: meses.length >= 10,
        ultimo: ordenados[ordenados.length - 1] || null, ultimaTaxa: ordenados.length ? taxa(ordenados[ordenados.length - 1]) : null,
        previsto: previstos[0] || null,
    };
}
// Resumo › Condições: a aquisição (quantidade, preço médio, custo, datas) e o calendário dos proventos
function condicoesRV(raiz, con, p, prov) {
    const kv = raiz.querySelector('[data-fc-secao="resumo.condicoes"] .rz-kv'); if (!kv) return;
    kv.querySelectorAll('[data-rv-cond]').forEach(x => x.remove());
    const mem = (p.memoria || []).slice().sort((a, b) => String(a.data).localeCompare(String(b.data)));
    const pri = mem[0], ult = mem[mem.length - 1], q = Number(p.quantidade || 0);
    const it = (rot, val, sub = '') => `<div data-rv-cond><small>${esc(rot)}</small><b>${esc(val)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
    const freq = prov.mensal ? 'mensal, nos últimos 12 meses' : prov.meses.length ? 'em ' + prov.meses.map(m => MES3[m - 1]).join(', ') : '';
    kv.insertAdjacentHTML('beforeend', [
        pri ? it('Primeira aplicação', dataBR(pri.data)) : '',
        ult ? it('Última movimentação', dataBR(ult.data), (NOME_EV[ult.tipo] || '').toLowerCase()) : '',
        it('Quantidade', `${qtd(q)} ${unidade(con, q)}`),
        it('Preço médio', moeda(p.pm)),
        it('Custo da posição', moeda(p.custo), 'quantidade × preço médio'),
        prov.diaCom ? it('Data-com dos proventos', `dia ${prov.diaCom}`, freq) : '',
        prov.diaPg ? it('Pagamento', `dia ${String(prov.diaPg).padStart(2, '0')}`, prov.mensal ? 'mensal' : '') : '',
    ].join(''));
}
function cardSemPosicao(raiz, con) {
    const cond = raiz.querySelector('[data-fc-secao="resumo.condicoes"]'); if (!cond) return;
    raiz.querySelector('#fc-card-rv-vazio')?.remove();
    cond.insertAdjacentHTML('beforebegin', `<div class="rz-card" id="fc-card-rv-vazio"><div class="rz-card-h"><h3>Posição</h3>${infoBtn('posicao')}</div>
        <div class="rz-empty"><div class="rz-ic"><i data-lucide="${ICONE_RV[con.tipoContrato] || 'line-chart'}"></i></div><p>Sem posição ainda. Informe a posição que você já tem ou lance a primeira compra.</p></div>
        <button type="button" class="rz-act" data-rv-ini><div class="rz-ic"><svg data-lucide="flag"></svg></div><div>Posição que já tenho<small>Quantidade e preço médio de hoje</small></div></button>
        <button type="button" class="rz-act" data-rv-compra><div class="rz-ic"><svg data-lucide="arrow-down-left"></svg></div><div>Primeira compra<small>Quantidade, preço e taxas</small></div></button></div>`);
    const card = raiz.querySelector('#fc-card-rv-vazio');
    card.querySelector('[data-rv-ini]')?.addEventListener('click', () => bloqueado() || abrirPosicaoInicial(con));
    card.querySelector('[data-rv-compra]')?.addEventListener('click', () => bloqueado() || abrirCompraVenda(con, {}, 'compra'));
    ligarInfos(card);
}
// Resumo › Anunciado: emissão, bonificação, desdobramento, grupamento e amortização anunciados, com o que fazer
function cardAnunciados(raiz, con, p) {
    raiz.querySelector('#fc-card-rv-anuncio')?.remove();
    const anunciados = p.anunciados || []; if (!anunciados.length) return;
    const ref = raiz.querySelector('#fc-card-apl-oc') || raiz.querySelector('[data-fc-secao="resumo.condicoes"]'); if (!ref) return;
    ref.insertAdjacentHTML('beforebegin', `<div class="rz-card rz-list" id="fc-card-rv-anuncio"><div class="rz-card-h"><h3>Anunciado</h3></div>
        ${anunciados.map((e, i) => `<div class="rz-row rz-link" data-rv-anuncio="${i}"><div class="rz-ic rz-warn"><i data-lucide="megaphone"></i></div>
        <div class="rz-tx"><b>${esc(NOME_EV[e.tipo] || 'Evento')} anunciada</b><span>${esc(e.data_limite ? 'decidir até ' + dataBR(e.data_limite) : 'para ' + dataBR(e.data))}${e.preco ? ' · ' + esc(moeda(e.preco)) : ''}</span></div>
        <i data-lucide="chevron-right" class="rz-chev"></i></div>`).join('')}</div>`);
    raiz.querySelectorAll('#fc-card-rv-anuncio [data-rv-anuncio]').forEach(r => r.addEventListener('click', () => tratarAnuncio(con, p, anunciados[Number(r.dataset.rvAnuncio)])));
    icones();
}
// ---------------------------------------------------------------------------------------------------- gestor e estrutura (v1.7.0)
// v1.7.0 (F62 v2 + F66) — FII em aberto: tipo e segmento (informe da CVM), composição, e a leitura do relatório gerencial (orientação
// de proventos, indexadores, FIIs de dentro) com Confirmar / Não confere. A confirmação vale para o código na empresa
// (fn_ativo_dado_confirmar grava em todos os contratos em aberto do mesmo código).
const CL_GESTOR = { imoveis: 'Imóveis', cri: 'CRI', lci: 'LCI e letras', cotas_fii: 'Cotas de FII', outros_fundos: 'Outros fundos', sociedades: 'Sociedades', caixa: 'Caixa', outros: 'Outros' };
const IX_GESTOR = { ipca: 'IPCA', igpm: 'IGP-M', cdi: 'CDI', pre: 'Pré', outros: 'Outros' };
const pctTxt = (o, nomes) => Object.entries(o || {}).filter(([, v]) => Number(v) > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${nomes[k] || k} ${n2(v, 0)}%`).join(' · ');
const orientTxt = (o) => (!o || !(Number(o.min) > 0) ? 'sem orientação de proventos'
    : `R$ ${n2(o.min)}${Number(o.max) && Number(o.max) !== Number(o.min) ? ' a ' + n2(o.max) : ''}/cota${o.ate ? ' até ' + String(o.ate).slice(5, 7) + '/' + String(o.ate).slice(0, 4) : ''}`);
async function cardGestor(raiz, con) {
    raiz.querySelector('#fc-card-rv-gestor')?.remove();
    if (con.tipoContrato !== 'inv_rv_fii') return;
    const tk = String(codigo(con)).toUpperCase();
    const ref = raiz.querySelector('#fc-card-apl-oc') || raiz.querySelector('[data-fc-secao="resumo.condicoes"]'); if (!ref) return;
    const [{ data: dados }, { data: cons }] = await Promise.all([
        db().from('investimento_ativo_dados').select('id, fonte, competencia, segmento, vp_cota, composicao, orientacao, documento_url, lido_em').eq('codigo', tk).order('competencia', { ascending: false }).order('lido_em', { ascending: false }).limit(12),
        db().from('contratos').select('dados_modelo').eq('cliente_id', con.clienteId).eq('modelo', 'investimento').eq('tipo_contrato', 'inv_rv_fii')]);
    const cvm = (dados || []).find(d => d.fonte === 'cvm_informe_mensal'), ger = (dados || []).find(d => d.fonte === 'relatorio_gerencial');
    if (!cvm && !ger) return;
    const confs = (cons || []).filter(c => String(c.dados_modelo?.ticker || '').toUpperCase() === tk && c.dados_modelo?.gestor_confirmacao).map(c => c.dados_modelo.gestor_confirmacao)
        .sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
    const g = confs[0] || null, ant = g && g.decisao === 'confirmado' && ger && g.dado_id !== ger.id ? (dados || []).find(d => d.id === g.dado_id) : null;
    const semTrecho = (o) => JSON.stringify(Object.fromEntries(Object.entries(o || {}).filter(([k]) => !['trecho', 'pagina'].includes(k)).sort()));
    const estado = !ger ? null : g && g.dado_id === ger.id ? g.decisao : (g && g.decisao === 'confirmado') ? (ant && semTrecho(ant.orientacao) === semTrecho(ger.orientacao) ? 'igual' : 'mudou') : 'confirmar';
    const mesAno = (d) => String(d || '').slice(0, 7).split('-').reverse().join('/');
    const comp = ger?.composicao || {}, o = ger?.orientacao;
    const linhas = [];
    if (cvm) {
        linhas.push(['Segmento', esc(cvm.segmento || '—')]);
        if (cvm.composicao?.tipo) linhas.push(['Patrimônio em', esc(pctTxt(cvm.composicao.tipo, CL_GESTOR))]);
        if (Number(cvm.vp_cota) > 0) linhas.push(['Valor patrimonial da cota', esc(moeda(cvm.vp_cota))]);
    }
    if (ger) {
        linhas.push(['Orientação de proventos', esc(orientTxt(o))]);
        if (comp.indexador && pctTxt(comp.indexador, IX_GESTOR)) linhas.push(['Crédito por indexador', esc(pctTxt(comp.indexador, IX_GESTOR))]);
        if (comp.alugueis && pctTxt(comp.alugueis, IX_GESTOR)) linhas.push(['Aluguéis por índice', esc(pctTxt(comp.alugueis, IX_GESTOR))]);
        if ((comp.fiis || []).length) linhas.push(['FIIs de dentro', esc(comp.fiis.slice(0, 6).map(f => `${f.codigo} ${n2(f.pct, 1)}%`).join(' · ') + (comp.fiis.length > 6 ? ` e mais ${comp.fiis.length - 6}` : ''))]);
    }
    const st = { confirmar: ['rz-warn', 'Leitura nova para conferir'], mudou: ['rz-warn', `Mudou · antes ${orientTxt(ant?.orientacao)}`], confirmado: ['rz-ok', 'Confirmado por você'],
        igual: ['rz-ok', 'Igual à confirmada'], nao_confere: ['rz-bad', 'Marcado como não confere'] }[estado];
    const fonteTxt = `${cvm ? 'Informe da CVM de ' + mesAno(cvm.competencia) : ''}${cvm && ger ? ' · ' : ''}${ger ? 'relatório gerencial de ' + mesAno(ger.competencia) + ' lido pela IA' : ''}`;
    ref.insertAdjacentHTML('beforebegin', `<div class="rz-card" id="fc-card-rv-gestor"><div class="rz-card-h"><h3>Gestor e estrutura</h3>${infoBtn('gestor')}</div>
        ${st ? `<p class="rz-desc"><span class="rz-st ${st[0]}">${esc(st[1])}</span></p>` : ''}
        <div class="rz-kv">${linhas.map(([k, v]) => `<div class="rz-full"><small>${esc(k)}</small><b>${v}</b></div>`).join('')}</div>
        ${o?.trecho ? `<p class="rz-desc">“${esc(o.trecho)}”${o.pagina ? ' · página ' + esc(o.pagina) : ''}</p>` : ''}
        <p class="rz-desc">${esc(fonteTxt)}${ger?.documento_url ? ` · <a href="${esc(ger.documento_url)}" target="_blank" rel="noopener">abrir o relatório</a>` : ''}</p>
        ${['confirmar', 'mudou'].includes(estado) ? `<button type="button" class="rz-act" data-rv-gestor="confirmado"><div class="rz-ic"><svg data-lucide="check"></svg></div><div>Confirmar<small>Entra nos relatórios</small></div></button>
        <button type="button" class="rz-act" data-rv-gestor="nao_confere"><div class="rz-ic"><svg data-lucide="x"></svg></div><div>Não confere<small>Fica de fora</small></div></button>` : ''}</div>`);
    const card = raiz.querySelector('#fc-card-rv-gestor');
    card.querySelectorAll('[data-rv-gestor]').forEach(b => b.addEventListener('click', async () => {
        if (bloqueado()) return;
        const { error } = await db().rpc('fn_ativo_dado_confirmar', { p_cliente_id: con.clienteId, p_dado: ger.id, p_decisao: b.dataset.rvGestor, p_obs: null });
        if (error) { toast(error.message || 'Não consegui gravar.', 'erro'); return; }
        toast(b.dataset.rvGestor === 'confirmado' ? 'Orientação confirmada' : 'Marcado como não confere');
        cardGestor(raiz, con);
    }));
    ligarInfos(card);
}
// ---------------------------------------------------------------------------------------------------- relatório do gestor a pedido (v1.8.0)
// v1.8.0 (F70 v2) — ⋮ do card Valor do FII: "Ler relatório do gestor" (Raiz IA, espera padrão das leituras e conferência no padrão do
// upload: Confirmar / Não confere e "Guardar o relatório em Documentos"), "Projeção dos rendimentos" e a leitura automática do FII.
const gW = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
async function erroDaFuncao(error, data) {
    let msg = data?.erro || error?.message || 'Não consegui ler agora.';
    try { const corpo = await error?.context?.json?.(); if (corpo?.erro) msg = corpo.erro; } catch (_) { /* sem corpo */ }
    return msg;
}
export async function lerRelatorioGestor(con) {
    if (bloqueado()) return;
    const abrirSheet = gW('abrirSheet'), cab = gW('rzSheetCabecalho'), prog0 = gW('rzProgressoLeitura');
    if (!abrirSheet || !cab) return;
    const tk = String(codigo(con)).toUpperCase();
    const sheet = abrirSheet(cab('Relatório do gestor', `${tk} · Raiz IA`) + `<div class="rz-sh-b"><div data-rg-espera></div></div>`, { empilhar: true });
    icones();
    const prog = prog0 ? prog0({ alvo: sheet.querySelector('[data-rg-espera]'), passos: ['Baixando o relatório na B3', 'Raiz IA lendo proventos e carteira', 'Montando o resultado'], passoIa: 1, tempoTipicoS: 20 })
        : { passo() {}, fim() {} };
    prog.passo(0); const t = setTimeout(() => prog.passo(1), 1500);
    let r;
    try {
        const { data, error } = await db().functions.invoke('fundos-documentos', { body: { modo: 'ler', cliente_id: con.clienteId, codigo: tk } });
        if (error || !data?.ok) throw new Error(await erroDaFuncao(error, data));
        r = data; clearTimeout(t); prog.passo(2);
    } catch (e) {
        clearTimeout(t); prog.fim();
        const b = sheet.querySelector('.rz-sh-b');
        if (b) b.innerHTML = `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="alert-circle"></svg></div><p>${esc(e?.message || e)}</p></div></div>`;
        icones(); return;
    }
    prog.fim();
    const d = r.dado || {}, o = d.orientacao, comp = d.composicao || {};
    const linha = (ic, ti, tx) => `<div class="rz-row"><div class="rz-ic"><svg data-lucide="${ic}"></svg></div><div class="rz-tx"><b>${esc(ti)}</b><span>${esc(tx)}</span></div></div>`;
    const ref = String(r.data_referencia || '').split('/').slice(1).join('/');
    const corpo = `<div class="rz-card rz-list">
        <div class="rz-row"><div class="rz-ic rz-ia"><svg data-lucide="sparkles"></svg></div><div class="rz-tx"><b>${esc(o && Number(o.min) > 0 ? 'Gestor indica ' + orientTxt(o) : 'Sem orientação de proventos')}</b>
          <span>Relatório gerencial ${esc(ref || '')}${r.reaproveitada ? ' · leitura já feita, reaproveitada' : ''}</span></div></div>
        ${o?.trecho ? linha('quote', 'Trecho', `“${o.trecho}”${o.pagina ? ' · página ' + o.pagina : ''}`) : ''}
        ${comp.indexador && pctTxt(comp.indexador, IX_GESTOR) ? linha('percent', 'Crédito por indexador', pctTxt(comp.indexador, IX_GESTOR)) : ''}
        ${comp.alugueis && pctTxt(comp.alugueis, IX_GESTOR) ? linha('building', 'Aluguéis por índice', pctTxt(comp.alugueis, IX_GESTOR)) : ''}
        ${(comp.fiis || []).length ? linha('layers', `FIIs de dentro · ${comp.fiis.length}`, comp.fiis.slice(0, 8).map(f => `${f.codigo} ${n2(f.pct, 1)}%`).join(' · ') + (comp.fiis.length > 8 ? ' …' : '')) : ''}
      </div>
      ${d.documento_url ? `<p class="rz-desc" style="margin:8px 2px"><a href="${esc(d.documento_url)}" target="_blank" rel="noopener">Abrir o relatório na B3</a></p>` : ''}
      ${r.ja_guardado ? `<div class="rz-row" style="margin-top:6px"><div class="rz-ic"><svg data-lucide="file-check-2"></svg></div>
        <div class="rz-tx"><b>Já está em Documentos</b><span>Relatório gerencial · ${esc(tk)}</span></div></div>`
      : r.tmp_path ? `<label class="rz-row" style="cursor:pointer;margin-top:6px"><input type="checkbox" data-rg-guardar ${r.guardar_padrao ? 'checked' : ''} style="width:20px;height:20px;flex:none;accent-color:var(--pine)">
        <div class="rz-tx"><b>Guardar o relatório em Documentos</b><span>Relatório gerencial · ligado a ${esc(tk)}</span></div></label>` : ''}`;
    const b = sheet.querySelector('.rz-sh-b'); if (b) b.innerHTML = corpo;
    sheet.querySelector('.rz-sh-f')?.remove();
    sheet.insertAdjacentHTML('beforeend', `<div class="rz-sh-f"><button type="button" class="rz-btn rz-btn-2" data-rg="nao_confere">Não confere</button>
        <button type="button" class="rz-btn rz-btn-1" data-rg="confirmado">Confirmar</button></div>`);
    icones();
    sheet.querySelectorAll('[data-rg]').forEach(btn => btn.addEventListener('click', async () => {
        const decisao = btn.dataset.rg, guardar = !!sheet.querySelector('[data-rg-guardar]')?.checked;
        btn.disabled = true;
        const { error } = await db().rpc('fn_ativo_dado_confirmar', { p_cliente_id: con.clienteId, p_dado: d.id, p_decisao: decisao, p_obs: null });
        if (error) { btn.disabled = false; toast(error.message || 'Não consegui gravar.', 'erro'); return; }
        let guardou = false;
        if (r.tmp_path) {
            const { data: g2, error: e2 } = await db().functions.invoke('fundos-documentos', { body: { modo: 'guardar', cliente_id: con.clienteId, codigo: tk,
                contrato_id: con.id, tmp_path: r.tmp_path, guardar: guardar && decisao === 'confirmado', data_referencia: r.data_referencia } });
            if (e2 || !g2?.ok) toast(await erroDaFuncao(e2, g2), 'erro'); else guardou = guardar && decisao === 'confirmado';
        }
        gW('fecharSheet')?.();
        toast(decisao === 'confirmado' ? (guardou ? 'Confirmado e guardado' : 'Orientação confirmada') : 'Marcado como não confere');
        if (ctxFicha?.raiz) cardGestor(ctxFicha.raiz, con).catch(() => {});
    }));
}
export async function abrirProjecaoFII(con) {
    const tk = String(codigo(con)).toUpperCase();
    const [{ data, error }, rel] = await Promise.all([db().rpc('fn_rv_relatorio_dividendos', { p_cliente_id: con.clienteId, p_titular: null }), import('./investimentos-rv-relatorios.js')]);
    if (error) { toast(error.message || 'Não consegui calcular.', 'erro'); return; }
    const a = (rel._interno.preparar(data || {}).ativos || []).find(x => x.codigo === tk);
    if (!a) { aviso('Projeção dos rendimentos', 'Sem posição em aberto deste FII.'); return; }
    const NM = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const FN = { anun: 'anunciado', guia: 'gestor', est: 'média de 6 meses' };
    const linhas = a.proj.map(p => `${NM[Number(p.m.slice(2)) - 1]}/${p.m.slice(0, 2)} · R$ ${n2(p.v, 4)}/cota · ${moeda(p.v * a.q)} · ${FN[p.f]}`);
    const soma = a.proj.reduce((t, p) => t + p.v, 0);
    linhas.push(`6 meses: ${moeda(soma * a.q)} · YoC ${n2(a.yocp, 1)}% ao ano sobre o PM`);
    const g = a.gestor;
    if (!g?.valida?.orientacao?.min) linhas.push(g && ['confirmar', 'mudou'].includes(g.estado) ? 'Há orientação do gestor para confirmar no card Gestor e estrutura.' : 'Sem orientação do gestor confirmada: leia o relatório do gestor no ⋮ do Valor.');
    aviso(`Projeção · ${tk}`, linhas);
}
export async function alternarLeituraAuto(con, ligar) {
    if (bloqueado()) return;
    if (ligar) { escolherLeituraAuto(con); return; } // v1.9.0 — este FII ou todos
    const { error } = await db().rpc('fn_ativo_leitura_auto_definir', { p_cliente_id: con.clienteId, p_codigo: String(codigo(con)).toUpperCase(), p_ligar: ligar, p_guardar_pdf: null });
    if (error) { toast(error.message || 'Não consegui gravar.', 'erro'); return; }
    if (con.dadosModelo) con.dadosModelo.gestor_leitura_auto = ligar;
    toast(ligar ? 'Leitura automática ligada' : 'Leitura automática desligada');
}
// v1.9.0 — ligar a leitura automática: só este FII ou todos (conferindo a Raiz IA do plano)
const AVISO_ROTINA = 'Toda segunda a Raiz IA confere se saiu relatório novo de cada FII marcado. Cada relatório novo conta 1 na Raiz IA da empresa.';
async function ligarLeituraAuto(con, codigos) {
    let ok = 0;
    for (const cod of codigos) {
        const { error } = await db().rpc('fn_ativo_leitura_auto_definir', { p_cliente_id: con.clienteId, p_codigo: cod, p_ligar: true, p_guardar_pdf: null });
        if (error) { toast(error.message || 'Não consegui gravar.', 'erro'); break; }
        ok++;
    }
    if (codigos.includes(String(codigo(con)).toUpperCase()) && con.dadosModelo) con.dadosModelo.gestor_leitura_auto = true;
    return ok;
}
function escolherLeituraAuto(con) {
    const abrirSheetAcoes = gW('abrirSheetAcoes');
    const tk = String(codigo(con)).toUpperCase();
    const soEste = async () => {
        if (await ligarLeituraAuto(con, [tk])) toast('Leitura automática ligada');
    };
    if (!abrirSheetAcoes) { soEste(); return; }
    abrirSheetAcoes({ titulo: 'Leitura automática', sub: 'Relatório do gestor', acoes: [
        { icone: 'building-2', titulo: `Só o ${tk}`, sub: '1 leitura por mês', aoTocar: soEste },
        { icone: 'layers', titulo: 'Todos os FIIs', sub: 'Confere a Raiz IA do plano', aoTocar: () => conferirTodos(con) },
    ] });
}
async function conferirTodos(con) {
    const { data, error } = await db().rpc('fn_fii_leitura_lista', { p_cliente_id: con.clienteId });
    if (error) { toast(error.message || 'Não consegui ler os FIIs.', 'erro'); return; }
    const fiis = [...new Set((data || []).map(f => String(f.codigo || '').toUpperCase()).filter(Boolean))];
    const faltam = fiis.filter(c => !(data || []).some(f => String(f.codigo).toUpperCase() === c && f.leitura_auto));
    let lim = null;
    try { const lic = await import('./comum-licenca.js'); const p = lic.podeUsar('ia.usar'); lim = p.limite == null ? null : Number(p.limite); } catch (_) { /* sem porta: segue sem limite */ }
    const n = fiis.length;
    const abrirSheet = gW('abrirSheet'), cab = gW('rzSheetCabecalho');
    if (!abrirSheet || !cab) { await ligarLeituraAuto(con, faltam); toast('Leitura automática ligada'); return; }
    const linha = (ic, ti, tx, ia = false) => `<div class="rz-row"><div class="rz-ic${ia ? ' rz-ia' : ''}"><svg data-lucide="${ic}"></svg></div><div class="rz-tx"><b>${esc(ti)}</b><span>${esc(tx)}</span></div></div>`;
    const sheet = abrirSheet(cab('Todos os FIIs', 'Leitura automática') + `<div class="rz-sh-b"><div class="rz-card rz-list">
        ${linha('building-2', `${n} FIIs em aberto`, `até ${n} leituras por mês, 1 por relatório novo`)}
        ${linha('sparkles', lim == null ? 'Raiz IA sem limite' : `Raiz IA do plano: ${lim} por mês`, lim == null ? 'o plano da empresa não tem limite' : 'para todas as leituras da empresa', true)}
      </div><p class="rz-desc" style="margin:8px 2px">${esc(AVISO_ROTINA)}</p></div>
      <div class="rz-sh-f">${lim == null ? `<button type="button" class="rz-btn rz-btn-2" data-la="fechar">Agora não</button>` : `<button type="button" class="rz-btn rz-btn-2" data-la="plano">Ver opções de plano</button>`}
        <button type="button" class="rz-btn rz-btn-1" data-la="ligar">Ligar os ${n} FIIs</button></div>`, { empilhar: true });
    icones();
    sheet.querySelectorAll('[data-la]').forEach(b => b.addEventListener('click', async () => {
        const q = b.dataset.la; b.disabled = true;
        if (q === 'fechar') { gW('fecharSheet')?.(); return; }
        if (q === 'ligar') { const k = await ligarLeituraAuto(con, faltam); gW('fecharSheet')?.(); if (k === faltam.length) toast(`Leitura ligada em ${n} FIIs`); return; }
        if (q === 'plano') {
            gW('fecharSheet')?.();
            try { const { abrirRenovacao } = await import('./comum-renovacao.js'); await abrirRenovacao({ dbAuth: db(), clienteId: con.clienteId, toast }); }
            catch (e) { toast('Não consegui abrir os planos.', 'erro'); console.warn('[investimentos-rv] planos:', e?.message || e); }
        }
    }));
}
// TIR anual dos fluxos [{d, v}] (aplicado negativo, recebido positivo), por bisseção
function tirAnual(fluxos) {
    if (fluxos.length < 2 || !fluxos.some(f => f.v < 0) || !fluxos.some(f => f.v > 0)) return null;
    const t0 = Math.min(...fluxos.map(f => new Date(f.d + 'T00:00:00').getTime()));
    const vpl = (r) => fluxos.reduce((t, f) => t + f.v / Math.pow(1 + r, (new Date(f.d + 'T00:00:00').getTime() - t0) / (365 * 86400000)), 0);
    let lo = -0.99, hi = 5; if (vpl(lo) * vpl(hi) > 0) return null;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (vpl(m) > 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
}
// Financeiro › Indicadores: resultados (ganho, proventos, TIR, não realizado, realizado, rendimentos) e projeção
function desenharIndicadoresRV(card, con, p, lanc, prov) {
    const q = Number(p.quantidade || 0), valor = Number(p.valor || 0), custo = Number(p.custo || 0), hojeI = hoje();
    if (!(p.memoria || []).length) {
        card.innerHTML = `<div class="rz-card-h"><h3>Indicadores</h3></div><p class="rz-desc">Os resultados aparecem depois da primeira compra ou da posição que você já tem.</p>`;
        return;
    }
    const fluxos = [];
    lanc.filter(l => l.status === 'realizado').forEach(l => {
        const d = String(l.data_pagamento || l.vencimento).slice(0, 10), v = Number(l.valor || 0);
        if (l.categoria === 'inv_aplicacao' || l.categoria === 'inv_taxa' || l.categoria === 'inv_ir' || l.categoria === 'inv_iof') fluxos.push({ d, v: -v });
        else if (l.categoria === 'inv_resgate' || l.categoria === 'inv_amortizacao' || CAT_PROV.includes(l.categoria)) fluxos.push({ d, v });
    });
    // bonificação com custo (migração de cotas): entra como aporte, sem ter saído dinheiro do caixa
    (p.memoria || []).filter(m => m.tipo === 'bonificacao' && Number(m.preco) > 0)
        .forEach(m => fluxos.push({ d: String(m.data).slice(0, 10), v: -Number(m.preco) * (Number(m.qtd_depois) - Number(m.qtd_antes)) }));
    if (q > 0) fluxos.push({ d: hojeI, v: valor });
    const aplicado = -fluxos.filter(f => f.v < 0).reduce((t, f) => t + f.v, 0);
    const ganho = fluxos.reduce((t, f) => t + f.v, 0);
    const tir = tirAnual(fluxos);
    const aberto = valor - custo;
    const pct = (v, base) => (base > 0 ? `${v >= 0 ? '+' : '−'}${n2(Math.abs(v / base * 100), 1)}%` : '');
    const cor = (v) => (v < 0 ? ' style="color:var(--danger)"' : '');
    const pri = (p.memoria || []).map(m => String(m.data)).sort()[0];
    // projeção: o anunciado (previsto no Financeiro) ou a média dos últimos 12 meses
    let proximo = '';
    if (prov.previsto) proximo = `${moeda(prov.previsto.valor)} · ${dataBR(prov.previsto.vencimento).slice(0, 5)} (anunciado)`;
    else if (prov.ultimaTaxa && prov.mensal && q > 0) {
        const u = new Date(String(prov.ultimo.vencimento) + 'T00:00:00'); u.setMonth(u.getMonth() + 1);
        proximo = `≈ ${moeda(prov.ultimaTaxa * q)} · ${String(u.getDate()).padStart(2, '0')}/${String(u.getMonth() + 1).padStart(2, '0')} (estimado)`;
    }
    const proj12 = prov.taxasOk && q > 0 ? prov.taxa12 * q : (q > 0 ? prov.v12 : 0);
    const linha = (rot, v, extra = '') => `<div class="rz-row"><div class="rz-tx"><span>${esc(rot)}</span></div><div class="rz-rt"><b${extra}>${v}</b></div></div>`;
    card.innerHTML = `<div class="rz-card-h"><h3>Indicadores</h3>${infoBtn('indicadores')}<button type="button" class="rz-more" data-rv-ind-menu aria-label="Ações"><i data-lucide="ellipsis-vertical"></i></button></div>
        <div class="rz-kv">
            <div><small>Ganho desde o início</small><b${cor(ganho)}>${esc(sinal(ganho))}</b><small>${esc(pct(ganho, aplicado))} sobre o aplicado</small></div>
            <div><small>TIR</small><b${cor(tir || 0)}>${tir == null ? '—' : esc((tir >= 0 ? '+' : '−') + n2(Math.abs(tir * 100), 1) + '% a.a.')}</b>${pri ? `<small>desde ${esc(dataBR(pri))}</small>` : ''}</div>
            <div><small>Proventos recebidos</small><b>${esc(moeda(prov.total))}</b><small>${prov.n} ${prov.n === 1 ? 'pagamento' : 'pagamentos'}</small></div>
            <div><small>Valor</small><b>${esc(moeda(valor))}</b>${p.preco_ref ? `<small>${esc(moeda(p.preco_ref))} · ${p.cotacao_data ? 'cotação ' + esc(dataBR(p.cotacao_data).slice(0, 5)) : 'último preço'}</small>` : ''}</div>
        </div>
        <div class="rz-list" style="margin-top:8px">
            ${q > 0 ? linha('Não realizado', esc(sinal(aberto) + (custo > 0 ? ` (${pct(aberto, custo)})` : '')), cor(aberto)) : ''}
            ${linha('Realizado', esc(sinal(p.realizado_total ?? p.realizado_ano)) + ` <small>· ${esc(sinal(p.realizado_ano))} em ${ANO}</small>`)}
            ${linha(`Proventos em ${ANO}`, esc(moeda(prov.ano)))}
            ${linha('Proventos em 12 meses', esc(moeda(prov.v12)))}
            ${q > 0 && valor > 0 ? linha('Rendimento sobre a cotação (12m)', esc(n2(prov.v12 / valor * 100, 1) + '%')) : ''}
            ${q > 0 && custo > 0 ? linha('Rendimento sobre o custo (12m)', esc(n2(prov.v12 / custo * 100, 1) + '%')) : ''}
        </div>
        ${q > 0 ? `<div class="rz-group">Projeção</div><div class="rz-list">
            ${proximo ? linha('Próximo provento', esc(proximo)) : ''}
            ${proj12 > 0 ? linha('Próximos 12 meses', '≈ ' + esc(moeda(proj12))) : ''}
            ${custo > 0 && p.preco_ref ? linha('Cotação × preço médio', esc(`${pct(Number(p.preco_ref) - Number(p.pm), Number(p.pm))} ${Number(p.preco_ref) < Number(p.pm) ? 'abaixo' : 'acima'} do PM`), cor(Number(p.preco_ref) - Number(p.pm))) : ''}
        </div><p class="rz-desc">Projeção pela média dos últimos 12 meses e a quantidade de hoje; o anunciado pela brapi entra como previsto no Financeiro.</p>` : ''}`;
    card.querySelector('[data-rv-ind-menu]')?.addEventListener('click', () => abrirSheetAcoes({ titulo: 'Indicadores', sub: codigo(con), acoes: [
        { icone: 'calculator', titulo: 'Conferir o cálculo', sub: 'Como chegamos ao preço médio', aoTocar: () => abrirMemoria(con, p) },
        { icone: 'refresh-cw', titulo: 'Atualizar cotação', sub: 'Preço da bolsa agora', codigo: 'cofre.editar', aoTocar: () => atualizarCotacoes(con) },
    ] }));
    ligarInfos(card);
}
export const atualizarCotacoesRV = (con) => (bloqueado() || atualizarCotacoes(con));
const bloqueado = () => typeof rzMostrarBloqueio === 'function' && rzMostrarBloqueio('cofre.editar');
// Preço da bolsa na hora para todos os códigos da empresa (cotacoes-captura, fonte brapi): grava cotação, valor e proventos anunciados.
async function atualizarCotacoes(con) {
    toast('Buscando os preços da bolsa…');
    const { data, error } = await db().functions.invoke('cotacoes-captura', { body: { fonte: 'brapi', cliente_id: con.clienteId } });
    const r = data?.brapi;
    if (error || !r?.ok) { toast(r?.erro || data?.erro || 'Não consegui atualizar agora.', 'erro'); return; }
    await depois(con, `${r.valores} ${r.valores === 1 ? 'posição atualizada' : 'posições atualizadas'}${r.proventos_previstos ? ` · ${r.proventos_previstos} proventos` : ''}`);
}
async function depois(con, msg) {
    toast(msg, 'sucesso');
    if (typeof ctxFicha?.aoMudar === 'function' && ctxFicha.con?.id === con.id) { await ctxFicha.aoMudar(); return; }
    if (typeof window.abrirFichaContrato === 'function') window.abrirFichaContrato(con.id);
}

// ---------------------------------------------------------------------------------------------------- memória do cálculo (tela 9)
function abrirMemoria(con, p) {
    const mem = p.memoria || [];
    const mov = (m) => {
        if (m.tipo === 'compra' || m.tipo === 'venda' || m.tipo === 'subscricao') return `${NOME_EV[m.tipo]} ${qtd(m.quantidade)} × ${n2(m.preco)}${Number(m.taxas) > 0 ? ' + taxas ' + n2(m.taxas) : ''}`;
        if (m.tipo === 'posicao_inicial') return `Posição inicial ${qtd(m.quantidade)} × ${n2(m.preco)}`;
        if (m.tipo === 'bonificacao') return `Bonificação +${qtd(m.qtd_depois - m.qtd_antes)}${m.preco ? ' · custo ' + n2(m.preco) : ' · sem custo'}`;
        if (m.tipo === 'desdobramento' || m.tipo === 'grupamento') return `${NOME_EV[m.tipo]} · fator ${qtd(m.fator)}`;
        if (m.tipo === 'amortizacao') return `Amortização ${n2(m.valor)}`;
        return `Ajuste do preço médio para ${n2(m.preco, 4)}`;
    };
    const neg = (v) => (Number(v) < 0 ? ' style="color:var(--danger)"' : '');
    const linhas = mem.map((m, i) => `<div class="rz-row rz-link" data-rv-mem="${i}"><div class="rz-ic"><i data-lucide="${ICONE_EV[m.tipo] || 'circle-dollar-sign'}"></i></div>
        <div class="rz-tx"><b>${esc(mov(m))}</b><span>${esc(dataBR(m.data))} · custo ${esc(n2(m.custo_depois))}${m.resultado != null ? ` · <span${neg(m.resultado)}>resultado ${esc(sinal(m.resultado))}</span>` : ''}</span></div>
        <div class="rz-rt"><b>${esc(qtd(m.qtd_depois))}</b><small>PM ${esc(n2(m.pm_depois, 4))}</small></div><i data-lucide="chevron-right" class="rz-chev"></i></div>`).join('');
    abrirSheetForm({ titulo: 'Como chegamos ao preço médio', sub: `${codigo(con)} · ${qtd(p.quantidade)} ${unidade(con, p.quantidade)}`, semRodape: true, empilhar: true,
        corpo: `<div class="rz-card rz-list"><div class="rz-card-h"><h3>Evento a evento</h3><span class="rz-sub">quantidade e PM depois</span></div>${linhas}</div>
            <p class="rz-desc">${esc(INFO.posicao[1].split('. O valor')[0])}. Toque numa linha para ver ou excluir o evento.</p>
            <button type="button" class="rz-act" data-rv-csv><div class="rz-ic"><svg data-lucide="download"></svg></div><div>Baixar em planilha<small>CSV com todas as linhas</small></div></button>
            <button type="button" class="rz-act" data-rv-ajuste><div class="rz-ic"><svg data-lucide="pencil"></svg></div><div>Ajustar preço médio<small>Acerto com data, fica na memória</small></div></button>` });
    setTimeout(() => {
        document.querySelectorAll('[data-rv-mem]').forEach(r => r.addEventListener('click', () => abrirEvento(con, p, mem[Number(r.dataset.rvMem)])));
        document.querySelector('[data-rv-csv]')?.addEventListener('click', () => baixarCsv(con, mem));
        document.querySelector('[data-rv-ajuste]')?.addEventListener('click', () => bloqueado() || abrirAjuste(con, p));
        icones();
    }, 0);
}
function baixarCsv(con, mem) {
    const nb = (v) => (v == null || v === '' ? '' : String(v).replace('.', ','));
    const cab = ['Data', 'Movimento', 'Quantidade', 'Preço', 'Fator', 'Taxas', 'Valor', 'Qtd depois', 'Custo depois', 'PM depois', 'Resultado'];
    const linhas = mem.map(m => [dataBR(m.data), NOME_EV[m.tipo] || m.tipo, nb(m.quantidade), nb(m.preco), nb(m.fator), nb(m.taxas), nb(m.valor),
        nb(m.qtd_depois), nb(m.custo_depois), nb(m.pm_depois), nb(m.resultado)].join(';'));
    const blob = new Blob(['﻿' + [cab.join(';'), ...linhas].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `preco_medio_${String(codigo(con)).toLowerCase()}.csv`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

// ---------------------------------------------------------------------------------------------------- evento (ver, excluir)
function abrirEvento(con, p, m, { contaVolta = null } = {}) {
    const kv = [['Data', dataBR(m.data)], ...(m.quantidade != null ? [['Quantidade', qtd(m.quantidade)]] : []), ...(m.preco != null ? [[m.tipo === 'ajuste_pm' ? 'Preço médio' : 'Preço', moeda(m.preco)]] : []),
        ...(m.fator != null ? [['Fator', qtd(m.fator)]] : []), ...(Number(m.taxas) > 0 ? [['Taxas', moeda(m.taxas)]] : []), ...(m.valor != null ? [['Valor', moeda(m.valor)]] : []),
        ...(m.resultado != null ? [['Resultado', sinal(m.resultado)]] : []), ['Depois', `${qtd(m.qtd_depois)} ${unidade(con, m.qtd_depois)} · PM ${moeda(m.pm_depois)}`],
        ...(m.observacao ? [['Observação', m.observacao]] : [])];
    const dinheiro = ['compra', 'venda', 'subscricao', 'amortizacao'].includes(m.tipo);
    const relanca = m.tipo === 'compra' || m.tipo === 'venda';
    abrirSheetForm({ titulo: NOME_EV[m.tipo] || 'Evento', sub: codigo(con), semRodape: true, empilhar: true,
        corpo: `<div class="rz-card"><div class="rz-card-h"><h3>O que foi registrado</h3></div><div class="rz-kv">${kv.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div></div>
            <div class="rz-group">O que fazer</div>
            ${relanca ? `<button type="button" class="rz-act" data-rv-ev="relancar"><div class="rz-ic"><svg data-lucide="rotate-ccw"></svg></div><div>Excluir e lançar de novo<small>Vem preenchido para ajustar</small></div></button>` : ''}
            <button type="button" class="rz-act rz-bad" data-rv-ev="excluir"><div class="rz-ic rz-bad"><svg data-lucide="trash-2"></svg></div><div>Excluir ${esc((NOME_EV[m.tipo] || 'evento').toLowerCase())}<small>${dinheiro ? 'Sai do Financeiro e o preço médio é refeito' : 'O preço médio é refeito'}</small></div></button>` });
    setTimeout(() => {
        document.querySelectorAll('[data-rv-ev]').forEach(b => b.addEventListener('click', () => {
            if (bloqueado()) return;
            if (typeof fecharSheet === 'function') fecharSheet();
            setTimeout(() => {
                if (b.dataset.rvEv === 'relancar') abrirCompraVenda(con, p, m.tipo, { data: String(m.data).slice(0, 10), quantidade: m.quantidade, preco: m.preco, taxas: m.taxas, obs: m.observacao, eventoAntigo: m.evento_id, contaVolta });
                else confirmarExcluir(con, m, contaVolta);
            }, 60);
        }));
        icones();
    }, 0);
}
function confirmarExcluir(con, m, contaVolta) {
    abrirSheetAcoes({ titulo: `Excluir ${(NOME_EV[m.tipo] || 'evento').toLowerCase()}?`, sub: `${codigo(con)} · ${dataBR(m.data)} · refaz o preço médio`, empilhar: true, acoes: [
        { icone: 'trash-2', titulo: 'Excluir', sub: 'Não dá para desfazer', tipo: 'bad', codigo: 'cofre.editar', aoTocar: async () => {
            try { await excluirEvento(m.evento_id); } catch (e) { toast(e?.message || 'Não consegui excluir.', 'erro'); return; }
            if (contaVolta && typeof window.abrirFichaAtivoNoChip === 'function') { toast('Excluído', 'sucesso'); window.abrirFichaAtivoNoChip(contaVolta, 'movimento'); return; }
            await depois(con, 'Excluído');
        } },
    ] });
}
// linha do Financeiro (compra, venda, amortização e as taxas delas) → o evento
export async function abrirEventoDoLancamento(con, origemId, { contaVolta = null } = {}) {
    let p;
    try { p = await posicao(con.id); } catch (e) { toast(e?.message || 'Não consegui ler a posição.', 'erro'); return false; }
    const m = (p.memoria || []).find(x => x.origem_id === origemId);
    if (!m) return false;
    abrirEvento(con, p, m, { contaVolta });
    return true;
}

// ---------------------------------------------------------------------------------------------------- formulários
function abrirPosicaoInicial(con) {
    abrirSheetForm({ titulo: 'Posição que já tenho', sub: codigo(con), rotuloSalvar: 'Salvar posição', empilhar: true,
        corpo: `<p class="rz-desc">Quantidade e preço médio de hoje, da corretora ou do informe de rendimentos. Entra sem saída de caixa no Financeiro; os próximos movimentos partem daqui.</p>
            <div class="rz-f2">${campo('rv-q', 'Quantidade', '<input type="number" id="rv-q" step="any" min="0" inputmode="decimal">')}${campo('rv-p', 'Preço médio (R$)', '<input type="number" id="rv-p" step="0.0001" min="0" inputmode="decimal">')}</div>
            ${campo('rv-d', 'Posição em', `<input type="date" id="rv-d" max="${hoje()}" value="${hoje()}">`)}
            <p class="rz-desc" id="rv-custo"></p>`,
        aoSalvar: async () => {
            const q = numero('rv-q'), pr = numero('rv-p'), d = val('rv-d');
            if (!(q > 0) || !(pr > 0) || !d) { toast('Informe quantidade, preço médio e data.', 'erro'); return false; }
            try { await registrar(con, { tipo: 'posicao_inicial', data: d, quantidade: q, preco: pr }); } catch (e) { toast(e?.message || 'Não consegui salvar.', 'erro'); return false; }
            await depois(con, 'Posição registrada'); return true;
        } });
    setTimeout(() => {
        const at = () => { const el = document.getElementById('rv-custo'); if (el) el.textContent = numero('rv-q') > 0 && numero('rv-p') > 0 ? `Custo da posição: ${moeda(numero('rv-q') * numero('rv-p'))}` : ''; };
        ['rv-q', 'rv-p'].forEach(id => document.getElementById(id)?.addEventListener('input', at));
    }, 0);
}

async function abrirCompraVenda(con, p, tipo, pre = null) {
    const venda = tipo === 'venda', tem = Number(p?.quantidade || 0), pm = Number(p?.pm || 0);
    if (venda && !(tem > 0) && !pre) { aviso('Sem posição', 'Não há quantidade para vender nesta aplicação.'); return; }
    // v1.3.0 — P2: a conta do movimento (helpers do investimentos.js)
    const inv = await import('./investimentos.js'), contasInfo = await inv.contasDoMovimento(con.clienteId, con.ativoId);
    const sub = `${codigo(con)}${tem > 0 ? ` · ${qtd(tem)} ${unidade(con, tem)} · PM ${moeda(pm)}` : ''}`;
    abrirSheetForm({ titulo: venda ? 'Venda' : 'Compra', sub, rotuloSalvar: pre?.eventoAntigo ? 'Excluir o antigo e registrar' : venda ? 'Registrar venda' : 'Registrar compra', empilhar: true,
        corpo: `<div class="rz-f2">${campo('rv-d', 'Data', `<input type="date" id="rv-d" max="${hoje()}" value="${esc(pre?.data || hoje())}">`)}${campo('rv-q', 'Quantidade', `<input type="number" id="rv-q" step="any" min="0" inputmode="decimal" value="${pre?.quantidade ?? ''}">`)}</div>
            ${venda && tem > 0 ? `<p class="rz-desc">de ${esc(qtd(tem))} · <a href="#" data-rv-tudo>vender tudo</a></p>` : ''}
            <div class="rz-f2">${campo('rv-p', `Preço por ${con.tipoContrato === 'inv_rv_fii' ? 'cota' : 'ação'} (R$)`, `<input type="number" id="rv-p" step="0.0001" min="0" inputmode="decimal" value="${pre?.preco ?? ''}">`)}${campo('rv-t', 'Taxas (R$)', `<input type="number" id="rv-t" step="0.01" min="0" inputmode="decimal" value="${Number(pre?.taxas) > 0 ? pre.taxas : ''}">`)}</div>
            <div class="rz-card" id="rv-conta"></div>
            ${inv.campoContaHtml('rv-k', contasInfo, venda ? 'Cai na conta' : 'Sai da conta')}
            ${campo('rv-o', 'Observação (opcional)', `<input type="text" id="rv-o" maxlength="120" value="${esc(pre?.obs || '')}">`)}`,
        aoSalvar: async () => {
            const d = val('rv-d'), q = numero('rv-q'), pr = numero('rv-p'), tx = numero('rv-t');
            if (!d || !(q > 0) || !(pr > 0)) { toast('Informe data, quantidade e preço.', 'erro'); return false; }
            if (pre?.eventoAntigo && !pre.feito) {
                try { await excluirEvento(pre.eventoAntigo); pre.feito = true; } catch (e) { toast(e?.message || 'Não consegui excluir o antigo.', 'erro'); return false; }
            }
            let r;
            try { r = await registrar(con, { tipo, data: d, quantidade: q, preco: pr, taxas: tx, obs: val('rv-o').trim() || null, conta: inv.contaLida('rv-k', contasInfo) }); }
            catch (e) { toast((pre?.feito ? 'O antigo já foi excluído: confira e salve de novo. ' : '') + (e?.message || 'Não consegui registrar.'), 'erro'); return false; }
            const msg = venda ? `Venda registrada · resultado ${sinal(r?.resultado)}` : 'Compra registrada';
            const conferir = !venda && ehPassada(d) ? () => conferirProventos({ clienteId: con.clienteId, contratoIds: [con.id], sub: codigo(con), silencioso: true, aoConcluir: () => depois(con, 'Financeiro atualizado') }) : null; // v1.12.0
            if (pre?.contaVolta && typeof window.abrirFichaAtivoNoChip === 'function') { toast(msg, 'sucesso'); window.abrirFichaAtivoNoChip(pre.contaVolta, 'movimento'); if (conferir) setTimeout(conferir, 400); return true; }
            await depois(con, msg); if (conferir) setTimeout(conferir, 400); return true;
        } });
    setTimeout(() => {
        const box = document.getElementById('rv-conta');
        const at = () => {
            if (!box) return;
            const q = numero('rv-q'), pr = numero('rv-p'), tx = numero('rv-t');
            if (!(q > 0 && pr > 0)) { box.innerHTML = ''; box.classList.add('hidden'); return; }
            box.classList.remove('hidden');
            if (venda) {
                const res = q * pr - tx - q * pm;
                box.innerHTML = `<div class="rz-kv"><div><small>Valor da venda</small><b>${esc(moeda(q * pr))}</b></div>
                    <div><small>Custo (${esc(qtd(q))} × ${esc(n2(pm))})</small><b>${esc(moeda(q * pm))}</b></div>
                    <div><small>Resultado</small><b${res < 0 ? ' style="color:var(--danger)"' : ''}>${esc(sinal(res))}</b></div>
                    <div><small>Fica</small><b>${q > tem ? 'mais do que tem' : `${esc(qtd(tem - q))} · PM ${esc(n2(pm))}`}</b></div></div>
                    ${con.tipoContrato === 'inv_rv_acao' ? '<p class="rz-desc">Vendas de ações até R$ 20 mil no mês são isentas de IR para pessoa física. Só informativo.</p>' : '<p class="rz-desc">Ganho na venda de cotas de FII é tributado a 20%. Só informativo.</p>'}`;
            } else {
                const custo = Number(p?.custo || 0) + q * pr + tx, nq = tem + q;
                box.innerHTML = `<div class="rz-kv"><div><small>Valor da compra</small><b>${esc(moeda(q * pr + tx))}</b></div><div><small>Preço médio depois</small><b>${esc(moeda(nq > 0 ? custo / nq : 0))}</b></div></div>`;
            }
        };
        ['rv-q', 'rv-p', 'rv-t'].forEach(id => document.getElementById(id)?.addEventListener('input', at));
        document.querySelector('[data-rv-tudo]')?.addEventListener('click', (ev) => { ev.preventDefault(); const el = document.getElementById('rv-q'); if (el) { el.value = String(tem); at(); } });
        at();
    }, 0);
}

function abrirAjuste(con, p) {
    abrirSheetForm({ titulo: 'Ajustar preço médio', sub: `${codigo(con)} · hoje ${moeda(p.pm)}`, rotuloSalvar: 'Salvar acerto', empilhar: true,
        corpo: `<p class="rz-desc">${esc(INFO.ajuste[1])}</p>
            <div class="rz-f2">${campo('rv-p', 'Preço médio certo (R$)', '<input type="number" id="rv-p" step="0.0001" min="0" inputmode="decimal">')}${campo('rv-d', 'A partir de', `<input type="date" id="rv-d" max="${hoje()}" value="${hoje()}">`)}</div>
            ${campo('rv-o', 'Observação (opcional)', '<input type="text" id="rv-o" maxlength="120" placeholder="Ex.: conforme a corretora">')}`,
        aoSalvar: async () => {
            const pr = numero('rv-p'), d = val('rv-d');
            if (!(pr > 0) || !d) { toast('Informe o preço médio e a data.', 'erro'); return false; }
            try { await registrar(con, { tipo: 'ajuste_pm', data: d, preco: pr, obs: val('rv-o').trim() || null }); } catch (e) { toast(e?.message || 'Não consegui salvar.', 'erro'); return false; }
            await depois(con, 'Preço médio ajustado'); return true;
        } });
}

const EVENTOS = [['subscricao', 'Emissão (subscrição)'], ['bonificacao', 'Bonificação'], ['desdobramento', 'Desdobramento'], ['grupamento', 'Grupamento'], ['amortizacao', 'Amortização (FII)']];
function abrirEventoPosicao(con, p, pre = {}) {
    const tem = Number(p?.quantidade || 0);
    abrirSheetForm({ titulo: 'Evento da posição', sub: `${codigo(con)} · ${qtd(tem)} ${unidade(con, tem)} · PM ${moeda(p?.pm)}`, rotuloSalvar: 'Registrar evento', empilhar: true,
        corpo: `<div class="rz-f2">${campo('rv-e', `Tipo ${infoBtn(pre.tipo || 'subscricao').replace('data-rv-info=', 'id="rv-e-i" data-rv-info=')}`, `<select id="rv-e">${EVENTOS.map(([k, n]) => `<option value="${k}"${(pre.tipo || 'subscricao') === k ? ' selected' : ''}>${n}</option>`).join('')}</select>`)}
            ${campo('rv-s', 'Situação', `<select id="rv-s"><option value="anunciado"${pre.situacao === 'realizado' ? '' : ' selected'}>Anunciada</option><option value="realizado"${pre.situacao === 'realizado' ? ' selected' : ''}>Feita</option></select>`)}</div>
            <p class="rz-desc" id="rv-e-txt"></p>
            <div class="rz-f2">${campo('rv-d', 'Data', `<input type="date" id="rv-d" value="${esc(pre.data || hoje())}">`, ' id="rv-c-d"')}${campo('rv-l', 'Decidir até', `<input type="date" id="rv-l" value="${esc(pre.dataLimite || '')}">`, ' id="rv-c-l"')}</div>
            <div class="rz-f2">${campo('rv-q', 'Quantidade', `<input type="number" id="rv-q" step="any" min="0" inputmode="decimal" value="${pre.quantidade ?? ''}">`, ' id="rv-c-q"')}${campo('rv-p', 'Preço (R$)', `<input type="number" id="rv-p" step="0.0001" min="0" inputmode="decimal" value="${pre.preco ?? ''}">`, ' id="rv-c-p"')}</div>
            <div class="rz-f2">${campo('rv-f', 'Fator', `<input type="number" id="rv-f" step="any" min="0" inputmode="decimal" value="${pre.fator ?? ''}">`, ' id="rv-c-f"')}${campo('rv-v', 'Valor recebido (R$)', `<input type="number" id="rv-v" step="0.01" min="0" inputmode="decimal" value="${pre.valor ?? ''}">`, ' id="rv-c-v"')}</div>
            ${campo('rv-o', 'Observação (opcional)', `<input type="text" id="rv-o" maxlength="120" value="${esc(pre.obs || '')}">`)}
            <p class="rz-desc" id="rv-e-nota"></p>`,
        aoSalvar: async () => {
            const tipo = val('rv-e'), sit = val('rv-s'), d = val('rv-d');
            if (!d) { toast('Informe a data.', 'erro'); return false; }
            if (sit === 'realizado' && d > hoje()) { toast('Evento feito não pode ter data futura.', 'erro'); return false; }
            const args = { tipo, situacao: sit, data: d, dataLimite: sit === 'anunciado' ? (val('rv-l') || null) : null, obs: val('rv-o').trim() || null, anunciadoId: pre.anunciadoId || null };
            if (tipo === 'subscricao') Object.assign(args, { quantidade: numero('rv-q') || null, preco: numero('rv-p') || null });
            if (tipo === 'bonificacao') Object.assign(args, { quantidade: numero('rv-q') || null, preco: numero('rv-p') || null, fator: numero('rv-f') || null });
            if (tipo === 'desdobramento' || tipo === 'grupamento') args.fator = numero('rv-f') || null;
            if (tipo === 'amortizacao') args.valor = numero('rv-v') || null;
            try { await registrar(con, args); } catch (e) { toast(e?.message || 'Não consegui registrar.', 'erro'); return false; }
            await depois(con, sit === 'anunciado' ? 'Anúncio registrado' : 'Evento registrado'); return true;
        } });
    setTimeout(() => {
        const mostra = (id, sim) => document.getElementById(id)?.classList.toggle('hidden', !sim);
        const rot = (id, t) => { const l = document.querySelector(`#${id} label`); if (l) l.textContent = t; };
        const at = () => {
            const tipo = val('rv-e'), anun = val('rv-s') === 'anunciado';
            const i = document.getElementById('rv-e-i'); if (i) i.dataset.rvInfo = tipo;
            const txt = document.getElementById('rv-e-txt'); if (txt) txt.textContent = INFO[tipo]?.[1] || '';
            mostra('rv-c-l', anun);
            mostra('rv-c-q', tipo === 'subscricao' || tipo === 'bonificacao');
            mostra('rv-c-p', tipo === 'subscricao' || tipo === 'bonificacao');
            mostra('rv-c-f', tipo === 'bonificacao' || tipo === 'desdobramento' || tipo === 'grupamento');
            mostra('rv-c-v', tipo === 'amortizacao');
            rot('rv-c-d', tipo === 'subscricao' ? (anun ? 'Liquidação' : 'Data da compra') : anun ? 'Data do evento' : 'Data');
            rot('rv-c-q', tipo === 'bonificacao' ? 'Ações recebidas' : anun ? 'Quantidade (opcional)' : 'Quantidade comprada');
            rot('rv-c-p', tipo === 'bonificacao' ? 'Custo por ação (R$, opcional)' : 'Preço da emissão (R$)');
            rot('rv-c-f', tipo === 'bonificacao' ? 'Ou o percentual (%)' : 'Fator');
            const nota = document.getElementById('rv-e-nota');
            if (nota) nota.textContent = anun ? 'Vai aparecer na central de alertas até a data. Quando fizer, registre aqui como "Feita".'
                : tipo === 'subscricao' ? 'A compra cai no Financeiro e o preço médio é recalculado.'
                : tipo === 'amortizacao' ? 'O valor cai no Financeiro e baixa o custo.' : 'Sem dinheiro: aparece só na memória do preço médio.';
        };
        ['rv-e', 'rv-s'].forEach(id => document.getElementById(id)?.addEventListener('change', at));
        at(); ligarInfos(document.getElementById('rz-sheet-corpo') || document);
    }, 0);
}
function tratarAnuncio(con, p, e) {
    if (!e) return;
    abrirSheetAcoes({ titulo: `${NOME_EV[e.tipo] || 'Evento'} anunciada`, sub: `${codigo(con)} · ${e.data_limite ? 'decidir até ' + dataBR(e.data_limite) : 'para ' + dataBR(e.data)}${e.observacao ? ' · ' + e.observacao : ''}`, empilhar: true, acoes: [
        { icone: 'check', titulo: e.tipo === 'subscricao' ? 'Exerci (comprei)' : 'Aconteceu', sub: 'Registra o evento feito', codigo: 'cofre.editar',
            aoTocar: () => abrirEventoPosicao(con, p, { tipo: e.tipo, situacao: 'realizado', data: e.tipo === 'subscricao' ? hoje() : (e.data <= hoje() ? e.data : hoje()), quantidade: e.quantidade, preco: e.preco, fator: e.fator, valor: e.valor, anunciadoId: e.evento_id }) },
        { icone: 'ban', titulo: e.tipo === 'subscricao' ? 'Não vou exercer' : 'Não aconteceu', sub: 'Sai dos alertas', codigo: 'cofre.editar', aoTocar: async () => {
            const { error } = await db().rpc('fn_rv_anuncio_encerrar', { p_evento_id: e.evento_id });
            if (error) { toast(error.message || 'Não consegui salvar.', 'erro'); return; }
            await depois(con, 'Anúncio encerrado');
        } },
        { icone: 'trash-2', titulo: 'Excluir anúncio', sub: 'Foi lançado por engano', tipo: 'bad', codigo: 'cofre.editar', aoTocar: async () => {
            try { await excluirEvento(e.evento_id); } catch (er) { toast(er?.message || 'Não consegui excluir.', 'erro'); return; }
            await depois(con, 'Anúncio excluído');
        } },
    ] });
}

// ---------------------------------------------------------------------------------------------------- Registrar movimento (tela 4)
export async function abrirRegistrarRV(con, { rendimento, taxa, despesa } = {}) {
    let p = {};
    try { p = await posicao(con.id); } catch (e) { toast(e?.message || 'Não consegui ler a posição.', 'erro'); return; }
    const sem = !(p.memoria || []).length;
    const conta = con.ativoId ? { id: con.ativoId, cliente_id: con.clienteId } : null;
    abrirSheetAcoes({ titulo: 'Registrar movimento', sub: codigo(con), acoes: [
        ...(sem ? [{ icone: 'flag', titulo: 'Posição que já tenho', sub: 'Quantidade e PM de hoje', codigo: 'cofre.editar', aoTocar: () => abrirPosicaoInicial(con) }] : []),
        { icone: 'arrow-down-left', titulo: 'Compra', sub: 'Quantidade e preço', codigo: 'cofre.editar', aoTocar: () => abrirCompraVenda(con, p, 'compra') },
        ...(Number(p.quantidade) > 0 ? [{ icone: 'arrow-up-right', titulo: 'Venda', sub: 'Com o resultado', codigo: 'cofre.editar', aoTocar: () => abrirCompraVenda(con, p, 'venda') }] : []),
        ...(conta ? [{ icone: 'list-checks', titulo: 'Várias compras e vendas', sub: 'Em lote, de vários códigos', codigo: 'cofre.editar', aoTocar: () => abrirLote(conta, null) }] : []),
        { icone: 'refresh-cw', titulo: 'Atualizar cotação', sub: 'Preço da bolsa agora', codigo: 'cofre.editar', aoTocar: () => atualizarCotacoes(con) },
        { icone: 'clipboard', titulo: 'Colar preços', sub: 'Da sua planilha', codigo: 'cofre.editar', aoTocar: () => abrirColarPrecos(con.clienteId, () => depois(con, 'Preços gravados')) },
        { icone: 'sprout', titulo: 'Rendimento', sub: 'Dividendos, JCP, FII', codigo: 'cofre.editar', aoTocar: () => rendimento?.() },
        ...(sem ? [] : [{ icone: 'search-check', titulo: 'Conferir proventos', sub: 'Já pagos e fora do Financeiro', codigo: 'cofre.editar', aoTocar: () => conferirDoContrato(con, () => depois(con, 'Financeiro atualizado')) }]), // v1.12.0
        { icone: 'git-branch', titulo: 'Evento da posição', sub: 'Emissão, bonificação…', codigo: 'cofre.editar', aoTocar: () => abrirEventoPosicao(con, p) },
        { icone: 'receipt', titulo: 'Taxa ou custódia', sub: 'Cobrada à parte', codigo: 'cofre.editar', aoTocar: () => taxa?.() },
        ...(despesa ? [{ icone: 'arrow-up-right', titulo: 'Outra despesa', sub: 'Saída ligada à conta', codigo: 'saidas.registrar', aoTocar: despesa }] : []),
    ] });
}

// ---------------------------------------------------------------------------------------------------- proventos já pagos (v1.12.0)
// alvo: { clienteId, contratoIds?, ativoId?, sub, silencioso, aoConcluir }. silencioso: sem aviso quando não falta nada (depois da compra).
export async function conferirProventos(alvo) {
    if (!alvo?.clienteId) return;
    if (typeof podeUsar === 'function' && !podeUsar('cofre.editar')) { if (!alvo.silencioso) bloqueado(); return; }
    const corpo = { fonte: 'brapi', modo: 'completar', cliente_id: alvo.clienteId, simular: true,
        ...(alvo.contratoIds?.length ? { contrato_ids: alvo.contratoIds } : {}), ...(alvo.ativoId ? { ativo_id: alvo.ativoId } : {}) };
    if (!alvo.silencioso) toast('Conferindo proventos na brapi…', 'info');
    const { data, error } = await db().functions.invoke('cotacoes-captura', { body: corpo });
    if (error || data?.erro) { if (!alvo.silencioso) toast(data?.erro || 'Não consegui conferir agora.', 'erro'); return; }
    const itens = data?.itens || [];
    if (!itens.length) { if (!alvo.silencioso) toast('Nenhum provento faltando', 'sucesso'); return; }
    const marc = new Set(itens.filter(i => !i.conferir).map(i => i.chave));
    const total = () => itens.filter(i => marc.has(i.chave)).reduce((t, i) => t + Number(i.valor || 0), 0);
    const rotulo = () => { const b = document.getElementById('rz-sheet-salvar'); if (b) b.textContent = marc.size ? `Lançar ${marc.size}` : 'Nada marcado'; const t = document.getElementById('pv-total'); if (t) t.textContent = `${marc.size} de ${itens.length} marcados · ${moeda(total())}`; };
    const linhaPv = (i) => `<label class="rz-row" style="cursor:pointer"><input type="checkbox" data-pv="${esc(i.chave)}" ${marc.has(i.chave) ? 'checked' : ''} style="width:20px;height:20px;flex:none;margin-right:10px;accent-color:var(--pine)">
        <div class="rz-tx"><b>${esc(i.codigo)} · ${esc(i.tipo)} · ${esc(moeda(i.valor))}</b>
        <span>Pago em ${esc(dataBR(i.pagamento))} · data-com ${esc(dataBR(i.data_com))} · ${esc(qtd(i.quantidade))} × R$ ${esc(Number(i.por_cota).toLocaleString('pt-BR', { maximumFractionDigits: 4 }))}${i.categoria === 'inv_jcp' ? ' · líquido de 15% de IR' : ''}</span>
        ${i.conferir ? '<span style="color:var(--warn,#b7791f)">Valor a conferir: houve bonificação ou desdobramento depois da data-com</span>' : ''}</div></label>`;
    const cods = [...new Set(itens.map(i => i.codigo))];
    abrirSheetForm({ titulo: 'Proventos já pagos', sub: alvo.sub || (cods.length === 1 ? cods[0] : `${cods.length} códigos`), rotuloSalvar: `Lançar ${marc.size}`, empilhar: true,
        corpo: `<p class="rz-desc">Pagos depois da sua compra e que ainda não estão no Financeiro. Ficam como recebidos na data do pagamento.</p>
            <div class="rz-list">${itens.map(linhaPv).join('')}</div>
            <p class="rz-desc" id="pv-total"></p>
            <p class="rz-desc">Fonte: brapi. Os desmarcados ficam de fora e podem ser lançados à mão em Rendimento.</p>`,
        aoSalvar: async () => {
            if (!marc.size) { toast('Marque ao menos um provento.', 'erro'); return false; }
            const { data: g, error: eg } = await db().functions.invoke('cotacoes-captura', { body: { ...corpo, simular: false, chaves: [...marc] } });
            if (eg || g?.erro) { toast(g?.erro || 'Não consegui lançar.', 'erro'); return false; }
            const n = Number(g?.gravados || 0), err = (g?.erros || []).length;
            toast(`${n} ${n === 1 ? 'provento lançado' : 'proventos lançados'}${err ? ` · ${err} com erro` : ''}`, err ? 'aviso' : 'sucesso');
            await alvo.aoConcluir?.(); return true;
        } });
    setTimeout(() => {
        document.querySelectorAll('[data-pv]').forEach(cb => cb.addEventListener('change', () => { cb.checked ? marc.add(cb.dataset.pv) : marc.delete(cb.dataset.pv); rotulo(); }));
        rotulo(); icones();
    }, 0);
}
const ehPassada = (d) => d && String(d).slice(0, 10) < hoje();
const conferirDoContrato = (con, aoConcluir) => conferirProventos({ clienteId: con.clienteId, contratoIds: [con.id], sub: codigo(con), aoConcluir });

// ---------------------------------------------------------------------------------------------------- Nova aplicação (tela 7)
// criar(r) cria o contrato pelo caminho comum (investimentos.js) e devolve o id; aqui só a primeira posição
export async function abrirNovaRV(a, t, { campos, ctx, nc, cat, criar, aoConcluir }) {
    const tFii = t.codigo === 'inv_rv_fii';
    abrirSheetForm({ titulo: t.nome, sub: a.nome_exibicao, rotuloSalvar: 'Criar aplicação',
        corpo: nc.camposHtml(campos, ctx)
            + `${campo('rv-com', 'Começar com', '<select id="rv-com"><option value="posicao">Posição que já tenho</option><option value="compra">Uma compra</option></select>')}
            <div class="rz-f2">${campo('rv-q', 'Quantidade', '<input type="number" id="rv-q" step="any" min="0" inputmode="decimal">')}${campo('rv-p', 'Preço médio (R$)', '<input type="number" id="rv-p" step="0.0001" min="0" inputmode="decimal">', ' id="rv-c-p"')}</div>
            ${campo('rv-t', 'Taxas (R$)', '<input type="number" id="rv-t" step="0.01" min="0" inputmode="decimal">', ' id="rv-c-t"')}
            <p class="rz-desc" id="rv-nota"></p>
            <p class="rz-desc">A aplicação conta no limite de contratos do plano. Para vários códigos de uma vez, use "Várias compras e vendas".</p>`,
        aoSalvar: async () => {
            const r = nc.lerCampos(document, campos, ctx);
            if (!r.ok) { toast(r.erro, 'erro'); return false; }
            r.dados.ticker = String(r.dados.ticker || '').trim().toUpperCase();
            if (!r.dados.ticker) { toast('Informe o código na bolsa.', 'erro'); return false; }
            if (!r.colunas.descricao) r.colunas.descricao = r.dados.ticker;
            const q = numero('rv-q'), pr = numero('rv-p'), tx = numero('rv-t'), com = val('rv-com');
            if (!(q > 0) || !(pr > 0)) { toast('Informe quantidade e preço.', 'erro'); return false; }
            const data = r.colunas.inicio || hoje();
            let id;
            try { id = await criar(r); } catch (e) { toast(e?.message || 'Não consegui criar a aplicação.', 'erro'); return false; }
            try { await registrar({ id }, com === 'posicao' ? { tipo: 'posicao_inicial', data, quantidade: q, preco: pr } : { tipo: 'compra', data, quantidade: q, preco: pr, taxas: tx }); }
            catch (e) { toast(`A aplicação foi criada, mas a ${com === 'posicao' ? 'posição' : 'compra'} não: ${e?.message || 'erro'}. Registre pela ficha.`, 'erro'); aoConcluir?.(); return true; }
            toast('Aplicação criada', 'sucesso'); aoConcluir?.();
            if (com === 'compra' && ehPassada(data)) setTimeout(() => conferirProventos({ clienteId: a.cliente_id, contratoIds: [id], sub: r.dados.ticker, silencioso: true, aoConcluir }), 400); // v1.12.0
            return true;
        } });
    setTimeout(() => {
        nc.ligarCampos(document, campos, ctx); cat.ligarInfos(document, campos);
        const at = () => {
            const pos = val('rv-com') === 'posicao';
            const l = document.querySelector('#rv-c-p label'); if (l) l.textContent = pos ? 'Preço médio (R$)' : `Preço por ${tFii ? 'cota' : 'ação'} (R$)`;
            document.getElementById('rv-c-t')?.classList.toggle('hidden', pos);
            const nota = document.getElementById('rv-nota'), q = numero('rv-q'), pr = numero('rv-p');
            if (nota) nota.textContent = (q > 0 && pr > 0 ? `Custo: ${moeda(q * pr + (pos ? 0 : numero('rv-t')))}. ` : '')
                + (pos ? 'Entra como posição inicial, sem saída de caixa no Financeiro. "Desde" é a data da posição.' : 'A compra cai no Financeiro na data em "Desde".');
        };
        document.getElementById('rv-com')?.addEventListener('change', at);
        ['rv-q', 'rv-p', 'rv-t'].forEach(id => document.getElementById(id)?.addEventListener('input', at));
        at(); icones();
    }, 0);
}

// ---------------------------------------------------------------------------------------------------- várias compras e vendas (tela 5)
const lerNumBR = (s) => {
    let v = String(s ?? '').trim().replace(/[R$\s]/g, '');
    if (!v) return '';
    if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.');
    const n = Number(v); return Number.isFinite(n) ? n : '';
};
const lerDataBR = (s) => {
    const v = String(s ?? '').trim();
    let m = v.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    m = v.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
    if (m) { const y = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : String(new Date().getFullYear()); return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
    return '';
};
export function abrirLote(a, aoConcluir) {
    const linhas = [{ data: hoje(), op: 'compra', ticker: '', q: '', p: '', t: '' }];
    let conferido = null, assinatura = '';
    const html = () => linhas.map((l, i) => `<div class="rz-lote-l" data-rv-l="${i}" style="display:grid;grid-template-columns:7.2em 3.6em 1fr;gap:6px;margin-bottom:6px">
            <input type="date" data-k="data" max="${hoje()}" value="${esc(l.data)}" aria-label="Data">
            <select data-k="op" aria-label="Compra ou venda"><option value="compra"${l.op === 'compra' ? ' selected' : ''}>C</option><option value="venda"${l.op === 'venda' ? ' selected' : ''}>V</option></select>
            <input type="text" data-k="ticker" maxlength="12" placeholder="Código" value="${esc(l.ticker)}" aria-label="Código" style="text-transform:uppercase">
            <input type="number" data-k="q" step="any" min="0" inputmode="decimal" placeholder="Qtd" value="${l.q}" aria-label="Quantidade">
            <input type="number" data-k="p" step="0.0001" min="0" inputmode="decimal" placeholder="Preço" value="${l.p}" aria-label="Preço">
            <div style="display:flex;gap:6px"><input type="number" data-k="t" step="0.01" min="0" inputmode="decimal" placeholder="Taxas" value="${l.t}" aria-label="Taxas" style="flex:1">
            <button type="button" class="rz-more" data-rv-del="${i}" aria-label="Tirar a linha"><svg data-lucide="x"></svg></button></div></div>`).join('');
    const itens = () => linhas.filter(l => l.ticker || l.q || l.p).map(l => ({ data: l.data, operacao: l.op, ticker: String(l.ticker).trim().toUpperCase(),
        quantidade: Number(l.q) || null, preco: Number(l.p) || null, taxas: Number(l.t) || 0 }));
    const desenhar = () => {
        const box = document.getElementById('rv-lote'); if (!box) return;
        box.innerHTML = html();
        box.querySelectorAll('[data-rv-l]').forEach(row => {
            const i = Number(row.dataset.rvL);
            row.querySelectorAll('[data-k]').forEach(inp => inp.addEventListener('input', () => { linhas[i][inp.dataset.k] = inp.value; marcarMudou(); }));
            row.querySelector('[data-rv-del]')?.addEventListener('click', () => { linhas.splice(i, 1); if (!linhas.length) linhas.push({ data: hoje(), op: 'compra', ticker: '', q: '', p: '', t: '' }); desenhar(); marcarMudou(); });
        });
        icones();
    };
    const botao = () => document.getElementById('rz-sheet-salvar');
    const marcarMudou = () => {
        const n = itens().length, b = botao();
        if (b) b.textContent = conferido && assinatura === JSON.stringify(itens()) ? `Lançar ${n} ${n === 1 ? 'operação' : 'operações'}` : 'Conferir';
    };
    const mostrarConferencia = (r) => {
        const box = document.getElementById('rv-conf'); if (!box) return;
        const ROT = { ok: ['ok', 'Entra'], novo: ['run', 'Código novo'], duplicado: ['neu', 'Já lançada'], erro: ['bad', 'Erro'] };
        box.innerHTML = `<div class="rz-group">Como fica · ${r.ok} ${r.ok === 1 ? 'entra' : 'entram'}${r.duplicados ? ` · ${r.duplicados} já ${r.duplicados === 1 ? 'lançada' : 'lançadas'}` : ''}${r.erros ? ` · ${r.erros} com erro` : ''}</div>
            ${(r.itens || []).sort((x, y) => x.linha - y.linha).map(x => `<div class="rz-row"><div class="rz-tx"><b>${esc(x.ticker || '—')} · ${x.operacao === 'venda' ? 'venda' : 'compra'} ${esc(qtd(x.quantidade))} × ${esc(n2(x.preco))}</b>
                <span>${esc(x.mensagem || (x.qtd_depois != null ? `fica ${qtd(x.qtd_depois)} · PM ${n2(x.pm_depois)}${x.resultado != null ? ' · resultado ' + sinal(x.resultado) : ''}` : ''))}</span></div>
                <div class="rz-rt"><span class="rz-st rz-${ROT[x.status]?.[0] || 'neu'}">${esc(ROT[x.status]?.[1] || x.status)}</span></div></div>`).join('')}
            ${r.erros ? '<p class="rz-desc">Corrija as linhas com erro para lançar: nada é gravado enquanto houver erro.</p>' : ''}`;
    };
    const colar = () => {
        abrirSheetForm({ titulo: 'Colar da planilha', sub: 'Uma operação por linha', rotuloSalvar: 'Usar estas linhas', empilhar: true,
            corpo: `<p class="rz-desc">Na ordem: data, C ou V, código, quantidade, preço e taxas (opcional), separados por tabulação ou ponto e vírgula. Ex.: 03/11/2026; C; HGLG11; 20; 158,90; 0</p>
                ${campo('rv-cola', 'Linhas', '<textarea id="rv-cola" rows="8" style="width:100%"></textarea>')}`,
            aoSalvar: () => {
                const novas = String(val('rv-cola')).split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(s => {
                    const c = s.includes('\t') ? s.split('\t') : s.includes(';') ? s.split(';') : s.split(/\s+/);
                    const op = String(c[1] || '').trim().toLowerCase();
                    return { data: lerDataBR(c[0]), op: op.startsWith('v') ? 'venda' : 'compra', ticker: String(c[2] || '').trim().toUpperCase(), q: lerNumBR(c[3]), p: lerNumBR(c[4]), t: lerNumBR(c[5]) };
                }).filter(l => l.ticker);
                if (!novas.length) { toast('Não reconheci nenhuma linha.', 'erro'); return false; }
                const vazias = linhas.every(l => !l.ticker && !l.q && !l.p);
                if (vazias) linhas.length = 0;
                linhas.push(...novas); setTimeout(() => { desenhar(); marcarMudou(); }, 80); return true;
            } });
    };
    abrirSheetForm({ titulo: 'Várias compras e vendas', sub: a.nome_exibicao || 'Conta', rotuloSalvar: 'Conferir', empilhar: true,
        corpo: `<p class="rz-desc">Uma linha por operação, de qualquer código desta conta. Código que ainda não existe vira aplicação nova (final 11 entra como fundo imobiliário). Antes de gravar, o app mostra como fica cada código.</p>
            <div style="display:grid;grid-template-columns:7.2em 3.6em 1fr;gap:6px" class="rz-desc"><span>Data</span><span>C/V</span><span>Código · qtd · preço · taxas</span></div>
            <div id="rv-lote"></div>
            <button type="button" class="rz-add" data-rv-mais><svg data-lucide="plus"></svg> Linha</button>
            <button type="button" class="rz-add" data-rv-colar><svg data-lucide="clipboard"></svg> Colar da planilha</button>
            <div id="rv-conf"></div>`,
        aoSalvar: async () => {
            const it = itens();
            if (!it.length) { toast('Preencha ao menos uma linha.', 'erro'); return false; }
            const sig = JSON.stringify(it), gravar = conferido && assinatura === sig && !conferido.erros;
            const { data, error } = await db().rpc('fn_rv_eventos_lote', { p_ativo_id: a.id, p_itens: it, p_simular: !gravar });
            if (error) { toast(error.message || 'Não consegui conferir.', 'erro'); return false; }
            if (gravar && data?.gravado) {
                toast(`${data.ok} ${data.ok === 1 ? 'operação lançada' : 'operações lançadas'}${data.novos ? ` · ${data.novos} ${data.novos === 1 ? 'aplicação nova' : 'aplicações novas'}` : ''}`, 'sucesso');
                aoConcluir?.();
                if (it.some(x => x.operacao !== 'venda' && x.op !== 'venda' && ehPassada(x.data))) setTimeout(() => conferirProventos({ clienteId: a.cliente_id, ativoId: a.id, sub: a.nome_exibicao, silencioso: true, aoConcluir }), 400); // v1.12.0
                return true;
            }
            conferido = data; assinatura = sig; mostrarConferencia(data); marcarMudou();
            if (data?.erros) toast('Há linhas com erro: veja a conferência.', 'erro');
            return false;
        } });
    setTimeout(() => {
        desenhar();
        document.querySelector('[data-rv-mais]')?.addEventListener('click', () => { const u = linhas[linhas.length - 1]; linhas.push({ data: u?.data || hoje(), op: 'compra', ticker: '', q: '', p: '', t: '' }); desenhar(); marcarMudou(); });
        document.querySelector('[data-rv-colar]')?.addEventListener('click', colar);
        icones();
    }, 0);
}

// ---------------------------------------------------------------------------------------------------- colar preços (F30)
export function abrirColarPrecos(clienteId, aoConcluir) {
    let conferido = null, assinatura = '';
    const ler = () => String(val('rv-precos')).split(/\r?\n/).map(t => t.trim()).filter(Boolean).map(t => {
        const c = t.includes('\t') ? t.split('\t') : t.includes(';') ? t.split(';') : t.split(/\s+/);
        return { codigo: String(c[0] || '').trim().toUpperCase(), preco: lerNumBR(c[1]), data: lerDataBR(c[2]) || null };
    }).filter(l => l.codigo);
    const mostrar = (r) => {
        const box = document.getElementById('rv-precos-conf'); if (!box) return;
        box.innerHTML = `<div class="rz-group">Como fica · ${r.ok} ${r.ok === 1 ? 'código' : 'códigos'}${r.erros ? ` · ${r.erros} com erro` : ''}</div>
            ${(r.itens || []).map(x => `<div class="rz-row"><div class="rz-tx"><b>${esc(x.codigo || '—')} · ${esc(moeda(x.preco))}</b>
                <span>${esc(x.status === 'ok' ? (x.aplicacoes || []).map(a => `${qtd(a.quantidade)} × ${n2(x.preco)} = ${moeda(a.valor)}`).join(' · ') : x.mensagem || '')}</span></div>
                <div class="rz-rt"><span class="rz-st rz-${x.status === 'ok' ? 'ok' : 'bad'}">${x.status === 'ok' ? 'Entra' : 'Erro'}</span></div></div>`).join('')}
            ${r.erros ? '<p class="rz-desc">As linhas com erro ficam de fora; as outras são gravadas.</p>' : ''}`;
    };
    abrirSheetForm({ titulo: 'Colar preços', sub: 'Ações, FII, ETF e BDR', rotuloSalvar: 'Conferir', empilhar: true,
        corpo: `<p class="rz-desc">Uma linha por código: código, preço e a data (opcional, padrão hoje), separados por tabulação ou ponto e vírgula. Ex.: VALE3; 58,29</p>
            ${campo('rv-precos', 'Preços', '<textarea id="rv-precos" rows="8" style="width:100%"></textarea>')}
            <div id="rv-precos-conf"></div>`,
        aoSalvar: async () => {
            const itens = ler();
            if (!itens.length) { toast('Cole ao menos uma linha.', 'erro'); return false; }
            const sig = JSON.stringify(itens), gravar = !!conferido && assinatura === sig && conferido.ok > 0;
            const { data, error } = await db().rpc('fn_cotacoes_colar', { p_cliente_id: clienteId, p_itens: itens, p_simular: !gravar });
            if (error) { toast(error.message || 'Não consegui conferir.', 'erro'); return false; }
            if (gravar) { toast(`${data.ok} ${data.ok === 1 ? 'preço gravado' : 'preços gravados'}`, 'sucesso'); aoConcluir?.(); return true; }
            conferido = data; assinatura = sig; mostrar(data);
            const b = document.getElementById('rz-sheet-salvar');
            if (b) b.textContent = data.ok ? `Gravar ${data.ok} ${data.ok === 1 ? 'preço' : 'preços'}` : 'Conferir';
            return false;
        } });
    setTimeout(() => {
        document.getElementById('rv-precos')?.addEventListener('input', () => { const b = document.getElementById('rz-sheet-salvar'); if (b && conferido && assinatura !== JSON.stringify(ler())) b.textContent = 'Conferir'; });
    }, 0);
}
