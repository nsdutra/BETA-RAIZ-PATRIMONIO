// ============================================================================
// investimentos.js — Raiz Patrimônio · Ramo Investimentos (conta e aplicações)
// Versão: 1.29.0 · 20/12/2026
//
// v1.29.0 (20/12/2026, sessão 20261220-2250-aposentadoria-patrocinador, demanda 99d623d6; de acordo do Nicola 20/12 22:45 "Sim") — aplicação nova com mais de uma parte no formulário
// (fundo de pensão e FGTS: entidade + empresa patrocinadora, papel pagador): carrega a lista de cada campo e grava todos os papéis
// (contrato-catalogo 1.4.0, campos 1.1.0). Versão anterior: 1.28.0
//
// v1.28.0 (19/12/2026, sessão 20261219-1430-lancamento-ficha, demanda 3298491f; de acordo do Nicola 19/12 14:28 "Isto deveria ser um
//   padrão evitando múltiplas telas espalhadas pra mesma coisa") — porta única abrirLancamentoSeInvestimento: Recebimentos, Saídas e
//   Agenda abrem a ficha do movimento para todo lançamento de aplicação. A ficha mostra o previsto (bruto, IR, líquido, "Previsto ·
//   valor estimado") com "Registrar o valor real" e "Excluir previsto"; o resgate previsto pela rotina é sempre o total.
//   Versão anterior: 1.27.0
//
// v1.27.0 (19/12/2026, sessão 20261219-1200-resgate-vencimento, demanda 3298491f; FICHA_RESGATE_VENCIMENTO_RENDA_FIXA_RAIZ v1.0.0, de
//   acordo do Nicola 19/12 11:59) — resgate no vencimento (PV02) e cupom do Tesouro (PV03) baixados pela rotina abrem a mesma ficha da
//   baixa automática do provento: mostram que foi a rotina e quando, e ganham "Voltar para previsto". Versão anterior: 1.26.0
//
// v1.26.0 (19/12/2026, sessão 20261219-0100-aposentadoria-p1, demanda 99d623d6; PLANO_EXECUCAO_P1_APOSENTADORIA_RAIZ v1.1.0, de acordo do
//   Nicola 19/12 00:58) — tipos novos de aplicação Fundo de pensão (inv_prev_fundo) e FGTS (inv_prev_fgts), com ícone próprio; os dois
//   entram no grupo Previdência (prefixo inv_prev) e os campos vêm do catálogo (contrato_tipos_campos). Versão anterior: 1.25.0
// v1.25.0 (19/12/2026, sessão 20261219-0025-proventos-baixa, demanda 92b764a1; FICHA_BAIXA_AUTOMATICA_PROVENTOS_RAIZ v1.0.0, de acordo do
//   Nicola 19/12 00:20) — movimento de provento baixado sozinho na data de pagamento (regra PV01): a ficha mostra a baixa automática e
//   quando foi registrada, e ganha "Voltar para previsto" (fn_provento_baixa_desfazer). Amortização baixada sozinha abre esta ficha, não
//   a do evento. Versão anterior: 1.24.0
//
// v1.24.0 (14/12/2026, sessão 20261214-1930-rv-ganho-mes, demanda 885410f9; relato do Nicola 14/12 19:16 "o que seriam os 43 mil de dezembro?"
//   na ALOS3, de acordo 19:29) — no gráfico Ganho por mês e nos Indicadores, ação e FII (inv_rv_*) passam a valer em cada mês a quantidade
//   daquele fim de mês (eventos da renda variável, mesma conta da fn_rv_calcular_interno) × o fechamento do mês (investimento_cotacoes, até
//   10 dias antes do fim do mês); sem cotação, vale o valor guardado do mês ou, sem ele, o custo. Antes, o mês sem valor guardado contava
//   zero: a posição "nascia" no mês da primeira cotação gravada (ALOS3: dezembro com R$ 43 mil de ganho). Só cálculo, nada é gravado.
// v1.23.0 (06/12/2026, sessão 20261206-1625-cnpj-bancos, demanda 885410f9; F47 v2 do PLANO_EXECUCAO_INVESTIMENTOS_I5, de acordo do Nicola
// 06/12 14:36 com a F70 v2, e a regra de 16:16 "uma etapa só") — tela Bancos (menu › Cadastros e regras › Bancos): os bancos da empresa com o
// CNPJ de hoje e o CNPJ da lista oficial do Banco Central (BrasilAPI, pela edge cotacoes-captura 1.8.0, modo bancos_lista). Proposta única vem
// marcada para conferir; mais de um banco com o mesmo nome → escolher; sem correspondência → só informa. Gravar passa só os marcados
// (fn_bancos_cnpj_completar, nunca troca CNPJ já preenchido). A chave "Atualizar sozinho os bancos novos" é a própria rotina "CNPJ dos bancos"
// da empresa (fn_rotina_empresa_ligar / fn_rotina_empresa_desligar); com ela ligada, a rotina mensal preenche só as propostas únicas e elas
// aparecem em "Preenchidos sozinho". Versão anterior: 1.22.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.22.0 … v1.22.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.29.0';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = (m, t) => (typeof mostrarToast === 'function' ? mostrarToast(m, t) : console.log(m));
const icones = () => { if (typeof refrescarIcones === 'function') refrescarIcones(); else if (window.lucide) window.lucide.createIcons(); };
const moeda = (v) => (typeof formatarMoedaBR === 'function' ? formatarMoedaBR(Number(v || 0)) : 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const dataBR = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '—');
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const db = () => (typeof dbAuth !== 'undefined' ? dbAuth : window.dbAuth);
const sk = (n) => (typeof rzSk === 'function' ? rzSk('linhas', n) : '');

// ---------------------------------------------------------------------------------------------------- catálogo
const GRUPOS = [
    { g: 'Renda fixa', pref: 'inv_rf_' }, { g: 'Renda variável', pref: 'inv_rv_' }, { g: 'Fundos', pref: 'inv_fundo' },
    { g: 'Previdência', pref: 'inv_prev' }, { g: 'Poupança', pref: 'inv_poup' },
];
const grupoDoTipo = (cod) => (GRUPOS.find(x => String(cod || '').startsWith(x.pref)) || { g: 'Outras' }).g;
const ICONE_TIPO = { inv_rf_cdb: 'percent', inv_rf_lci: 'percent', inv_rf_tesouro: 'landmark', inv_rf_credito: 'scroll-text', inv_fundo: 'pie-chart', inv_prev: 'umbrella', inv_prev_fundo: 'building', inv_prev_fgts: 'briefcase', inv_poup: 'piggy-bank', inv_rv_acao: 'line-chart', inv_rv_fii: 'building-2' };
const EH_RV = (cod) => String(cod || '').startsWith('inv_rv_');
const moduloRV = () => import('./investimentos-rv.js');
const TEM_VENC = (cod) => String(cod || '').startsWith('inv_rf_');
const INDEXADORES = [['cdi', '% do CDI'], ['cdi_mais', 'CDI +'], ['ipca', 'IPCA +'], ['pre', 'Prefixado'], ['selic', 'Selic +'], ['poupanca', 'Poupança'], ['outro', 'Outro']];
const LIQUIDEZ = [['vencimento', 'No vencimento'], ['diaria', 'Diária'], ['carencia', 'Depois da carência']];
let tiposCache = null;
async function tiposAplicacao() {
    if (tiposCache) return tiposCache;
    const { data, error } = await db().from('contrato_tipos').select('codigo, nome, descricao, ordem, status').eq('modelo', 'investimento').eq('status', 'ativo').order('ordem');
    if (error) throw error;
    tiposCache = data || [];
    return tiposCache;
}
const nomeTipo = (cod) => (tiposCache || []).find(t => t.codigo === cod)?.nome || 'Aplicação';
function indexadorTexto(dm) {
    const t = dm?.taxa != null && dm?.taxa !== '' ? Number(dm.taxa).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '';
    switch (dm?.indexador) {
        case 'cdi': return t ? `${t}% do CDI` : 'CDI';
        case 'cdi_mais': return t ? `CDI + ${t}%` : 'CDI +'; // v1.8.0 — P1
        case 'ipca': return t ? `IPCA + ${t}%` : 'IPCA';
        case 'pre': return t ? `${t}% a.a.` : 'Prefixado';
        case 'selic': return t ? `Selic + ${t}%` : 'Selic';
        case 'poupanca': return 'Poupança';
        case 'outro': return dm?.indexador_texto || 'Outro';
        default: return '';
    }
}

// ---------------------------------------------------------------------------------------------------- dados
async function aplicacoesDaConta(ativoId) {
    const { data, error } = await db().from('contratos').select('id, tipo_contrato, descricao, valor, inicio, fim, status, dados_modelo')
        .eq('ativo_id', ativoId).eq('modelo', 'investimento');
    if (error) throw error;
    return (data || []).map(c => ({ ...c, st: String(c.status || '').toLowerCase() }));
}
const encerrada = (c) => c.st === 'encerrado' || c.st === 'finalizado';
const tiposConta = new Map(); // v1.13.0 — ativo → Set de tipos escolhidos no Financeiro (null = todos)
let subAtualizarId = null;
async function historicoValores(contratoIds) {
    if (!contratoIds.length) return [];
    if (!subAtualizarId) {
        const { data } = await db().from('cofre_controle_subtipos').select('id').eq('codigo', 'aplicacao_atualizar_valor').is('cliente_id', null).maybeSingle();
        subAtualizarId = data?.id || null;
    }
    if (!subAtualizarId) return [];
    const { data: itens, error: e1 } = await db().from('cofre_itens_controle').select('id, contrato_id').in('contrato_id', contratoIds).eq('subtipo_id', subAtualizarId);
    if (e1) throw e1;
    if (!(itens || []).length) return [];
    const porItem = Object.fromEntries(itens.map(i => [i.id, i.contrato_id]));
    const { data: oc, error: e2 } = await db().from('cofre_ocorrencias_controle').select('id, item_controle_id, data_prevista_atual, valor_real, origem, tratamento_descricao, tratado_em')
        .in('item_controle_id', Object.keys(porItem)).eq('status_execucao', 'concluido').not('valor_real', 'is', null);
    if (e2) throw e2;
    return (oc || []).map(o => ({ contrato_id: porItem[o.item_controle_id], data_base: String(o.data_prevista_atual).slice(0, 10), valor: Number(o.valor_real),
        origem: o.origem, obs: o.tratamento_descricao, criado_em: o.tratado_em || '' }));
}
const ORIGEM_ROT = { manual: 'Informado', extrato: 'Extrato', print: 'Print', movimento: 'Movimento', estimativa: 'Estimativa', cotacao: 'Cotação', planilha: 'Planilha' }; // v1.5.0 — I3a

// Série da conta para o card Valor do bem: uma linha por mês em que alguma aplicação teve valor novo (ou foi encerrada),
// com a soma do último valor de cada aplicação naquele fim de mês. Mês sem evento repete a soma (o card marca "estimado").
export async function linhasValorConta(ativoId) {
    const apl = await aplicacoesDaConta(ativoId);
    const hist = await historicoValores(apl.map(c => c.id));
    const meses = new Set(hist.map(h => h.data_base.slice(0, 7)));
    apl.filter(c => encerrada(c) && c.fim).forEach(c => meses.add(String(c.fim).slice(0, 7)));
    const fimDoMes = (ym) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m, 0).getDate(); const f = `${ym}-${String(d).padStart(2, '0')}`; return f > hoje() ? hoje() : f; };
    const linhas = [...meses].sort().map(ym => {
        const fim = fimDoMes(ym);
        let soma = 0;
        apl.forEach(c => {
            if (encerrada(c) && c.fim && String(c.fim).slice(0, 10) <= fim) return; // resgatada: zero depois do fim
            const ult = hist.filter(h => h.contrato_id === c.id && h.data_base <= fim).sort((a, b) => a.data_base.localeCompare(b.data_base)).pop();
            if (ult) soma += ult.valor;
        });
        return { tipo: 'mercado', data_base: fim, valor: Math.round(soma * 100) / 100, fonte: 'aplicacoes', criado_em: fim };
    }).filter(l => l.valor > 0);
    const ativas = apl.filter(c => !encerrada(c));
    return { linhas, atual: ativas.reduce((s, c) => s + Number(c.valor || 0), 0), ativas: ativas.length, total: apl.length };
}

// ---------------------------------------------------------------------------------------------------- card Aplicações (conta)
const modoLista = new Map();
let cardLa = null; // v1.20.0 — estado da barra de agrupar do card Aplicações
export async function montarCardAplicacoes(a, { abrirContrato, aoContar } = {}) {
    const base = document.getElementById('fa-card-contratos');
    if (!base) return;
    base.classList.add('hidden');
    let card = document.getElementById('fa-card-aplicacoes');
    if (!card) { card = document.createElement('div'); card.className = 'rz-card rz-list'; card.id = 'fa-card-aplicacoes'; base.insertAdjacentElement('afterend', card); }
    card.innerHTML = `<div class="rz-card-h"><h3>Aplicações</h3></div>${sk(3)}`;
    let apl = [];
    let atualizadoEm = null; // v1.9.0 — dia da última atualização do valor da conta
    try { await tiposAplicacao(); apl = await aplicacoesDaConta(a.id);
        try { const { data: va } = await db().from('cofre_ativos').select('valor_referencia_em').eq('id', a.id).maybeSingle(); atualizadoEm = va?.valor_referencia_em || null; } catch (e) { /* sem a data, o card segue */ }
    } catch (e) { card.innerHTML = `<div class="rz-card-h"><h3>Aplicações</h3></div><p class="rz-desc">${esc(e?.message || 'Não consegui ler as aplicações.')}</p>`; return; }
    const ativas = apl.filter(c => !encerrada(c)), fechadas = apl.filter(encerrada);
    aoContar?.(ativas.length);
    const total = ativas.reduce((s, c) => s + Number(c.valor || 0), 0);
    const modo = modoLista.get(a.id) || 'tipo';
    const ordVenc = (x, y) => (x.fim && y.fim) ? String(x.fim).localeCompare(String(y.fim)) : x.fim ? -1 : y.fim ? 1 : Number(y.valor || 0) - Number(x.valor || 0);
    const linha = (c) => {
        const venc = EH_RV(c.tipo_contrato) ? (c.dados_modelo?.ticker || '') : TEM_VENC(c.tipo_contrato) && c.fim ? 'vence ' + dataBR(c.fim) : 'sem vencimento';
        const idx = indexadorTexto(c.dados_modelo || {});
        const st = encerrada(c) ? `<span class="rz-st rz-neu">${EH_RV(c.tipo_contrato) ? 'Zerada' : 'Encerrada'}</span>` : '<span class="rz-st rz-ok">Ativa</span>';
        return `<div class="rz-row rz-link" data-apl="${c.id}"><div class="rz-ic"><i data-lucide="${ICONE_TIPO[c.tipo_contrato] || 'coins'}"></i></div>
            <div class="rz-tx"><b>${esc(c.descricao || nomeTipo(c.tipo_contrato))}</b><span>${esc([nomeTipo(c.tipo_contrato), venc, idx].filter(Boolean).join(' · '))}</span></div>
            <div class="rz-rt"><b>${esc(moeda(c.valor))}</b>${st}</div><i data-lucide="chevron-right" class="rz-chev"></i></div>`;
    };
    let corpo = '';
    // v1.20.0 — mais de 10 aplicações ativas: barra única de agrupar, ordenar e filtrar (js/nucleo/lista-agrupada.js)
    const la = ativas.length > 10 ? await import('./nucleo/lista-agrupada.js') : null;
    const chaveLa = 'aplicacoes:' + a.id;
    if (la) {
        const IDX_CURTO = { cdi: 'CDI', cdi_mais: 'CDI +', ipca: 'IPCA +', pre: 'Prefixado', selic: 'Selic +', poupanca: 'Poupança' };
        const diasAte = (f) => Math.round((new Date(String(f).slice(0, 10) + 'T00:00:00') - new Date(hoje() + 'T00:00:00')) / 864e5);
        const temV = (c) => TEM_VENC(c.tipo_contrato) && c.fim;
        const dims = {
            tipo: { rotulo: 'Tipo', sub: 'CDB, Tesouro, FII…', valor: c => nomeTipo(c.tipo_contrato) },
            classe: { rotulo: 'Classe', sub: 'Renda fixa, variável…', valor: c => grupoDoTipo(c.tipo_contrato), ordem: GRUPOS.map(x => x.g).concat('Outras') },
            parte: { rotulo: 'Banco ou emissor', sub: 'Quem emitiu', valor: c => c.dados_modelo?.emissor_nome || (EH_RV(c.tipo_contrato) ? 'Bolsa (ações e FIIs)' : 'Sem emissor') },
            status: { rotulo: 'Status', sub: 'Vence em breve, vencida…', valor: c => !temV(c) ? 'Sem vencimento' : diasAte(c.fim) < 0 ? 'Vencida' : diasAte(c.fim) <= 90 ? 'Vence em até 90 dias' : 'Ativa',
                ordem: ['Vencida', 'Vence em até 90 dias', 'Ativa', 'Sem vencimento'] },
            venc: { rotulo: 'Vencimento', sub: 'Faixas de prazo', valor: c => la.faixaVencimento(temV(c) ? c.fim : null), ordem: la.FAIXAS_VENC },
            indexador: { rotulo: 'Indexador', sub: 'CDI, IPCA, prefixado…', valor: c => EH_RV(c.tipo_contrato) ? 'Renda variável' : (IDX_CURTO[c.dados_modelo?.indexador] || 'Outro') },
        };
        const ordens = {
            valor: { rotulo: 'Maior valor', cmp: (x, y) => Number(y.valor || 0) - Number(x.valor || 0) },
            venc: { rotulo: 'Vencimento mais próximo', cmp: ordVenc },
            nome: { rotulo: 'Nome (A–Z)', cmp: (x, y) => String(x.descricao || '').localeCompare(String(y.descricao || ''), 'pt-BR') },
        };
        const est = la.lerEscolha(chaveLa, { g: 'tipo', o: 'valor' }); est.g = 'tipo'; est.o = 'valor'; est.q = ''; // v1.21.0 — sempre por tipo e pelo maior valor
        const texto = (c) => [c.descricao, c.dados_modelo?.emissor_nome, c.dados_modelo?.ticker, nomeTipo(c.tipo_contrato)].filter(Boolean).join(' ');
        const somaL = (l) => l.reduce((t, c) => t + Number(c.valor || 0), 0);
        const desenharGrupos = () => {
            const r = la.aplicar(ativas, est, { dims, ordens, texto });
            const grupos = est.g === 'nenhum' ? r.grupos : la.ordenarGrupos(r.grupos, dims[est.g], somaL);
            if (!r.itens.length) return '<p class="rz-desc">Nada com esses filtros.</p>';
            if (est.g === 'nenhum') return grupos[0].itens.map(linha).join('');
            // v1.21.0 — grupo por tipo, só com o nome e quantos (sem soma, sem peso, sem recolher)
            return grupos.map(g => `<div class="rz-group">${esc(g.chave)} · ${g.itens.length}</div>` + g.itens.map(linha).join('')).join('');
        };
        corpo = la.barraHtml(chaveLa, est, { dims, ordens, comBusca: false, comAgrupar: false, comOrdenar: false }) + `<div data-la-lista>${desenharGrupos()}</div>`;
        cardLa = { la, chaveLa, est, dims, ordens, desenharGrupos };
    } else if (!apl.length) {
        corpo = `<div class="rz-empty"><div class="rz-ic"><i data-lucide="coins"></i></div><p>Nenhuma aplicação nesta conta ainda. Comece por "Nova aplicação".</p></div>`;
    } else if (modo === 'tipo') {
        GRUPOS.concat([{ g: 'Outras' }]).forEach(({ g }) => {
            const l = ativas.filter(c => grupoDoTipo(c.tipo_contrato) === g).sort(ordVenc);
            if (!l.length) return;
            corpo += `<div class="rz-group rz-group-t"><span>${esc(g)} · ${l.length}</span><b>${esc(moeda(l.reduce((s, c) => s + Number(c.valor || 0), 0)))}</b></div>` + l.map(linha).join('');
        });
    } else {
        const cV = ativas.filter(c => TEM_VENC(c.tipo_contrato) && c.fim).sort(ordVenc), sV = ativas.filter(c => !(TEM_VENC(c.tipo_contrato) && c.fim)).sort(ordVenc);
        if (cV.length) corpo += '<div class="rz-group">Com vencimento · o mais próximo primeiro</div>' + cV.map(linha).join('');
        if (sV.length) corpo += '<div class="rz-group">Sem vencimento · pelo valor</div>' + sV.map(linha).join('');
    }
    if (fechadas.length) corpo += `<div class="rz-group">Encerradas · ${fechadas.length}</div>` + fechadas.sort((x, y) => String(y.fim || '').localeCompare(String(x.fim || ''))).map(linha).join('');
    card.innerHTML = `<div class="rz-card-h"><h3>Aplicações</h3><span class="rz-sub">${ativas.length} · ${esc(moeda(total))}${atualizadoEm && ativas.length ? ` · atualizado ${esc(dataBR(atualizadoEm).slice(0, 5))}` : ''}</span></div>
        ${apl.length && !la ? `<div class="rz-seg rz-apl-seg" role="group" aria-label="Organizar aplicações"><button type="button" data-apl-modo="tipo" class="${modo === 'tipo' ? 'rz-on' : ''}">Por tipo</button><button type="button" data-apl-modo="venc" class="${modo === 'venc' ? 'rz-on' : ''}">Por vencimento</button></div>` : ''}
        ${corpo}
        <button type="button" class="rz-add" data-rz-codigo="contratos.criar" data-apl-nova><i data-lucide="plus"></i> Nova aplicação</button>`;
    ultimoCard = { a, opcoes: { abrirContrato, aoContar } }; // v1.14.0 — para recarregar depois do Ler print
    if (la && cardLa) { // v1.20.0 — barra de agrupar, ordenar e filtrar
        const ligarLinhas = () => card.querySelectorAll('[data-la-lista] [data-apl]').forEach(r => r.addEventListener('click', async () => {
            if (typeof contratos !== 'undefined' && Array.isArray(contratos) && !contratos.some(c => c.id === r.dataset.apl)) await recarregarContratosApp();
            abrirContrato?.(r.dataset.apl);
        }));
        const redesenharLista = () => { const box = card.querySelector('[data-la-lista]'); if (!box) return; box.innerHTML = cardLa.desenharGrupos(); ligarLinhas(); icones(); };
        la.ligarBarra(card, chaveLa, cardLa.est, { dims: cardLa.dims, ordens: cardLa.ordens, itens: ativas,
            aoMudar: (_e, { soBusca } = {}) => (soBusca ? redesenharLista() : montarCardAplicacoes(a, { abrirContrato, aoContar })) });
        ligarLinhas();
    }
    card.querySelectorAll('[data-apl-modo]').forEach(b => b.addEventListener('click', () => { modoLista.set(a.id, b.dataset.aplModo); montarCardAplicacoes(a, { abrirContrato, aoContar }); }));
    card.querySelectorAll('[data-apl]').forEach(r => !r.closest('[data-la-lista]') && r.addEventListener('click', async () => {
        if (typeof contratos !== 'undefined' && Array.isArray(contratos) && !contratos.some(c => c.id === r.dataset.apl)) await recarregarContratosApp(); // v1.16.0
        abrirContrato?.(r.dataset.apl);
    }));
    card.querySelector('[data-apl-nova]')?.addEventListener('click', () => abrirNovaAplicacao(a, () => montarCardAplicacoes(a, { abrirContrato, aoContar })));
    icones();
}

// v1.14.0 — Ler print ou extrato (F44/F45), aberto pelo ⋮ da conta ou pela Raiz IA
let ultimoCard = null;
export async function abrirLerPrintDaConta(a) {
    const recarregar = () => {
        if (ultimoCard?.a?.id === a.id && document.getElementById('fa-card-aplicacoes')) montarCardAplicacoes(a, ultimoCard.opcoes);
        window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
    };
    (await import('./investimentos-print.js')).abrirLerPrint(a, { aoConcluir: recarregar, abrirNova: async (codigo, row) => {
        const t = (await tiposAplicacao().catch(() => [])).find(x => x.codigo === codigo);
        if (t && !EH_RV(t.codigo)) abrirFormAplicacao(a, t, recarregar, row); else abrirNovaAplicacao(a, recarregar);
    } });
}
export async function abrirLerPrintEscolherConta() {
    const cli = typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : window.CLIENTE_ID_SUPABASE;
    const { data: cs, error } = await db().from('contratos').select('ativo_id').eq('cliente_id', cli).eq('modelo', 'investimento');
    if (error) { toast(error.message || 'Não consegui ler as contas.', 'erro'); return; }
    const ids = [...new Set((cs || []).map(c => c.ativo_id).filter(Boolean))];
    if (!ids.length) { toast('Nenhuma conta de investimento com aplicações ainda.', 'erro'); return; }
    const { data: contas } = await db().from('cofre_ativos').select('id, cliente_id, nome_exibicao').in('id', ids).eq('status', 'ativo');
    const l = (contas || []).sort((x, y) => String(x.nome_exibicao).localeCompare(String(y.nome_exibicao), 'pt-BR'));
    if (!l.length) { toast('Nenhuma conta de investimento ativa.', 'erro'); return; }
    if (l.length === 1) return abrirLerPrintDaConta(l[0]);
    const escolher = window.rzEscolher || (await import('./raiz-ui.js')).rzEscolher;
    const a = await escolher({ titulo: 'Ler print ou extrato', sub: 'De qual conta?', opcoes: l.map(c => ({ icone: 'landmark', titulo: c.nome_exibicao, valor: c })) });
    if (a) abrirLerPrintDaConta(a);
}

// ---------------------------------------------------------------------------------------------------- nova aplicação
async function abrirNovaAplicacao(a, aoConcluir) {
    if (typeof rzMostrarBloqueio === 'function' && rzMostrarBloqueio('contratos.criar')) return;
    let tipos = [];
    try { tipos = await tiposAplicacao(); } catch (e) { toast(e?.message || 'Não consegui ler os tipos.', 'erro'); return; }
    if (typeof abrirSheetAcoes !== 'function') { toast('Abra pelo app principal.', 'erro'); return; }
    const acoes = [{ icone: 'sparkles', tipo: 'ia', titulo: 'Ler print ou extrato', sub: 'Raiz IA · print do banco', codigo: 'cofre.editar',
        aoTocar: () => abrirLerPrintDaConta(a) }].concat(tipos.map(t => ({ // v1.15.0
        icone: ICONE_TIPO[t.codigo] || 'coins', titulo: t.nome, sub: t.descricao || '', codigo: 'contratos.criar',
        aoTocar: () => abrirFormAplicacao(a, t, aoConcluir),
    })));
    // v1.4.0 — I2a: várias compras e vendas de ações e FII de uma vez (cria as aplicações dos códigos novos)
    if (tipos.some(t => EH_RV(t.codigo))) acoes.push({ icone: 'list-checks', titulo: 'Várias compras e vendas', sub: 'Ações e FII, em lote', codigo: 'contratos.criar',
        aoTocar: async () => (await moduloRV()).abrirLote(a, async () => { await recarregarContratosApp(); aoConcluir?.(); }) }); // v1.16.0
    if (tipos.some(t => EH_RV(t.codigo))) acoes.push({ icone: 'clipboard', titulo: 'Colar preços', sub: 'Ações e FII, da planilha', codigo: 'cofre.editar', // v1.6.0 — F30
        aoTocar: async () => (await moduloRV()).abrirColarPrecos(a.cliente_id, aoConcluir) });
    abrirSheetAcoes({ titulo: 'Nova aplicação', sub: a.nome_exibicao, acoes });
}

const campo = (id, rot, html, extra = '') => `<div class="rz-f"${extra}><label for="${id}">${rot}</label>${html}</div>`;
// v1.10.0 — T: Tesouro pelo título (F40/F41). Enche a lista do campo "titulo" com os títulos do último dia do arquivo do Tesouro.
export async function prepararTitulo(campos, ctx = {}) {
    const c = campos.find(x => x.chave === 'titulo' && x.opcoes?.fonte === 'tesouro_titulos'); if (!c) return null;
    let lista = [];
    try {
        const { data } = await db().from('tesouro_titulos').select('codigo, tipo, nome, vencimento, indexador, juros_semestrais, pu_data').gte('vencimento', hoje()).order('tipo').order('vencimento');
        const ult = (data || []).reduce((m, t) => (String(t.pu_data || '') > m ? String(t.pu_data) : m), '');
        lista = (data || []).filter(t => String(t.pu_data || '') === ult);
    } catch (e) { console.warn('[investimentos] títulos do Tesouro:', e?.message || e); }
    const atual = (ctx.row?.dados_modelo || {}).titulo;
    const itens = [['', '— escolha o título —'], ...lista.map(t => [t.codigo, `${t.nome} · vence ${dataBR(t.vencimento)}`])];
    if (atual && !lista.some(t => t.codigo === atual)) itens.push([atual, String(atual).replace('|', ' · vence ')]); // título que saiu do arquivo
    c.opcoes = { ...(c.opcoes || {}), itens };
    return lista;
}
// Liga o campo: escolhido o título, Vencimento e Indexador vêm dele e ficam travados; o nome vem sugerido se estiver vazio.
export function ligarTitulo(raiz, lista, prefixo) {
    const sel = raiz.querySelector(`#${prefixo}titulo`); if (!sel || !lista) return;
    const fim = raiz.querySelector(`#${prefixo}fim`), idx = raiz.querySelector(`#${prefixo}indexador`), nome = raiz.querySelector(`#${prefixo}descricao`);
    let sugerido = '';
    const aplicar = () => {
        const t = lista.find(x => x.codigo === sel.value);
        [fim, idx].forEach(el => { if (el) { el.disabled = !!t; el.title = t ? 'Vem do título do Tesouro' : ''; } });
        if (!t) return;
        if (fim) fim.value = t.vencimento;
        if (idx) { idx.value = t.indexador; idx.dispatchEvent(new Event('change')); }
        if (nome && (!nome.value.trim() || nome.value === sugerido)) { nome.value = t.nome; sugerido = t.nome; }
    };
    sel.addEventListener('change', aplicar); aplicar();
}
// v1.8.0 — P2: a conta de onde sai (ou para onde vai) o dinheiro do movimento. Padrão: a conta do único dono da conta de
// investimento (Propriedade); sem dono único com conta, a conta padrão da empresa — a mesma regra da fn_aplicacao_movimento_registrar v4.
export async function contasDoMovimento(clienteId, ativoId) {
    try {
        const [k, p] = await Promise.all([
            db().from('conta_controle').select('id, nome, titular_tipo, pessoa_id, padrao, criado_em').eq('cliente_id', clienteId).eq('situacao', 'ativa').eq('tipo', 'conta'),
            ativoId ? db().from('propriedade_ativo').select('pessoa_id').eq('ativo_id', ativoId) : Promise.resolve({ data: [] }),
        ]);
        const contas = (k.data || []).slice().sort((a, b) => (b.padrao ? 1 : 0) - (a.padrao ? 1 : 0) || String(a.criado_em).localeCompare(String(b.criado_em)));
        const donos = p.data || [], dono = donos.length === 1 ? donos[0].pessoa_id : null;
        const doDono = dono ? contas.find(c => c.titular_tipo === 'pessoa' && c.pessoa_id === dono) : null;
        const padrao = doDono || contas.find(c => c.titular_tipo === 'empresa') || contas[0] || null;
        return { contas, padrao: padrao?.id || null, doDono: !!doDono };
    } catch (e) { console.warn('[investimentos] contas:', e?.message || e); return { contas: [], padrao: null, doDono: false }; }
}
export function campoContaHtml(id, info, rotulo = 'Conta') {
    if (!info || info.contas.length < 2) return '';
    const op = info.contas.map(c => `<option value="${esc(c.id)}"${c.id === info.padrao ? ' selected' : ''}>${esc(c.nome)}${c.titular_tipo === 'empresa' ? ' · empresa' : ''}</option>`).join('');
    return campo(id, rotulo, `<select id="${id}">${op}</select><span class="rz-hint">${info.doDono ? 'Padrão: a conta do dono' : 'Padrão: a conta da empresa'}</span>`);
}
export const contaLida = (id, info) => document.getElementById(id)?.value || info?.padrao || null;
const catalogo = () => import('./contrato-catalogo.js');
const nucleoCampos = () => import('./nucleo/campos.js');

// A (F10) — formulário pelo catálogo do tipo
async function abrirFormAplicacao(a, t, aoConcluir, pre = null) { // v1.12.0 — pre: campos já preenchidos (aplicação nova lida do print)
    if (typeof abrirSheetForm !== 'function') { toast('Abra pelo app principal.', 'erro'); return; }
    let cat, nc, campos = [], partes = { usados: [], outras: [] }, partesPorCampo = {};
    try {
        [cat, nc] = await Promise.all([catalogo(), nucleoCampos()]);
        campos = await cat.camposDoTipo(t.codigo);
        ({ partes, partesPorCampo } = await cat.partesDosCampos(a.cliente_id, campos)); // v1.29.0 — todas as partes do formulário
    } catch (e) { toast(e?.message || 'Não consegui ler os campos do tipo.', 'erro'); return; }
    const ctx = { novo: true, prefixo: 'inv-', row: pre || {}, partes, partesPorCampo, infoBtn: cat.infoBtn };
    const titulos = await prepararTitulo(campos, ctx); // v1.10.0 — T
    if (EH_RV(t.codigo)) { // v1.4.0 — I2a: começa pela posição que já tem ou por uma compra
        const rv = await moduloRV();
        return rv.abrirNovaRV(a, t, { campos, ctx, nc, cat, aoConcluir, criar: (r) => criarAplicacao(a, t.codigo, r) });
    }
    const contasInfo = await contasDoMovimento(a.cliente_id, a.id); // v1.8.0 — P2
    abrirSheetForm({
        titulo: t.nome, sub: a.nome_exibicao, rotuloSalvar: 'Salvar aplicação', empilhar: !!pre,
        corpo: nc.camposHtml(campos, ctx) + campoContaHtml('inv-n-conta', contasInfo, 'Sai da conta') + '<p class="rz-desc">A aplicação conta no limite de contratos do plano. Novas aplicações no mesmo título e resgates entram depois, em "Registrar movimento".</p>',
        aoSalvar: async () => {
            const r = nc.lerCampos(document, campos, ctx);
            if (!r.ok) { toast(r.erro, 'erro'); return false; }
            const valor = Number(r.dados.aplicado_inicial || 0);
            if (!(valor > 0)) { toast('Informe o valor aplicado.', 'erro'); return false; }
            try {
                await criarAplicacao(a, t.codigo, r, contaLida('inv-n-conta', contasInfo));
                toast('Aplicação registrada', 'sucesso');
                aoConcluir?.();
                return true;
            } catch (e) { toast(e?.message || 'Não consegui registrar a aplicação.', 'erro'); return false; }
        },
    });
    setTimeout(() => { nc.ligarCampos(document, campos, ctx); ligarTitulo(document, titulos, 'inv-'); cat.ligarInfos(document, campos); icones(); }, 0);
}

async function garantirUsoInvestimento(a, inicio) {
    const { data } = await db().from('ativo_usos').select('id, inicio, fim').eq('ativo_id', a.id).eq('modelo', 'investimento');
    const hojeS = hoje();
    if ((data || []).some(u => !u.fim || u.fim >= hojeS)) return;
    const { error } = await db().rpc('fn_ativo_uso_iniciar', { p_ativo_id: a.id, p_modelo: 'investimento', p_inicio: inicio, p_fim: null, p_observacao: null, p_canal: 'app' });
    if (error) throw error;
}
// C — a aplicação herda a divisão da Propriedade da conta (mesma solução do aluguel: divisao_repasse_contrato)
async function herdarDivisaoDaConta(ativoId, contratoId) {
    const { data } = await db().from('propriedade_ativo').select('tipo_proprietario, pessoa_id, nome_externo, percentual, parte_id').eq('ativo_id', ativoId);
    if (!(data || []).length) return;
    const { error } = await db().from('divisao_repasse_contrato').insert(data.map(p => ({ contrato_id: contratoId, tipo_beneficiario: p.tipo_proprietario,
        pessoa_id: p.pessoa_id, nome_externo: p.nome_externo, percentual: p.percentual, parte_id: p.parte_id })));
    if (error) throw error;
}
async function criarAplicacao(a, cod, r, contaId = null) {
    const clienteId = a.cliente_id, cat = await catalogo();
    const data = r.colunas.inicio, valor = Number(r.dados.aplicado_inicial || 0);
    await garantirUsoInvestimento(a, data);
    const dados = { ...r.dados }; Object.keys(dados).forEach(k => { if (dados[k] === null) delete dados[k]; });
    const { data: con, error } = await db().from('contratos').insert({
        cliente_id: clienteId, ativo_id: a.id, modelo: 'investimento', tipo_contrato: cod, status: 'ativo', ...r.colunas, dados_modelo: dados,
    }).select('id').single();
    if (error) throw error;
    // emissor (papel do contrato) — falha aqui não desfaz a aplicação: aparece em Partes para completar
    await cat.papeisDoContratoGravar(con.id, clienteId, r); // v1.29.0 — emissor e patrocinador
    try { await herdarDivisaoDaConta(a.id, con.id); } catch (e) { console.warn('[investimentos] divisão:', e?.message || e); }
    // itens do tipo (automáticos): "Atualizar valor"
    try {
        const { data: mods } = await db().from('cofre_modelos_item_controle').select('id').eq('escopo_tipo', 'contrato_tipo').eq('escopo_valor', cod).eq('automatico', true).eq('ativo', true);
        const ids = (mods || []).map(m => m.id);
        if (ids.length) await db().rpc('fn_contrato_itens_sugeridos_criar', { p_contrato_id: con.id, p_modelos: ids, p_canal: 'app' });
    } catch (e) { console.warn('[investimentos] itens:', e?.message || e); }
    if (cod === 'inv_rf_tesouro' && dados.titulo) { // v1.17.0 — A2: Tesouro com juros semestrais ganha o item "Cupom semestral"
        try {
            const { data: tt } = await db().from('tesouro_titulos').select('juros_semestrais, vencimento').eq('codigo', dados.titulo).maybeSingle();
            if (tt?.juros_semestrais && tt.vencimento) await criarItemCupom(clienteId, con.id, tt.vencimento);
        } catch (e) { console.warn('[investimentos] cupom:', e?.message || e); }
    }
    if (!EH_RV(cod)) { // v1.4.0 — na renda variável a primeira posição vem por fn_rv_evento_registrar (investimentos-rv.js)
        const { error: eMov } = await db().rpc('fn_aplicacao_movimento_registrar', { p_contrato_id: con.id, p_tipo: 'aplicacao', p_data: data, p_valor: valor, p_observacao: 'Aplicação inicial', p_conta_id: contaId || null });
        if (eMov) throw eMov;
    }
    await recarregarContratosApp();
    window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
    return con.id;
}
// v1.17.0 — A2: próximo cupom (no dia e mês do vencimento e 6 meses depois) a partir de uma data
function proximoCupom(vencimento, aPartirDe) {
    const [vy, vm, vd] = String(vencimento).slice(0, 10).split('-').map(Number);
    for (let k = 0; k < 120; k++) {
        const d = new Date(vy, vm - 1 - 6 * k, vd), iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const ant = new Date(vy, vm - 1 - 6 * (k + 1), vd), isoAnt = `${ant.getFullYear()}-${String(ant.getMonth() + 1).padStart(2, '0')}-${String(ant.getDate()).padStart(2, '0')}`;
        if (isoAnt < aPartirDe) return iso >= aPartirDe ? iso : null;
    }
    return null;
}
async function criarItemCupom(clienteId, contratoId, vencimento) {
    const prox = proximoCupom(vencimento, hoje()); if (!prox) return;
    const { data: it, error } = await db().from('cofre_itens_controle').insert({ cliente_id: clienteId, contrato_id: contratoId, tipo: 'evento', titulo: 'Cupom semestral',
        descricao: 'Juros pagos a cada 6 meses pelo Tesouro; registre como Rendimento (juros/cupom).', recorrente: true, frequencia_intervalo: 6, frequencia_unidade: 'mes',
        data_base: prox, data_fim: String(vencimento).slice(0, 10), alerta_ativo: true, antecedencia_alerta_dias: 7, origem: 'manual', direcao_alerta: 'inicio',
        gerar_desde_inicio: false, origem_chave: 'cupom:' + contratoId }).select('id').single();
    if (error) throw error;
    await criarOcorrenciaCupom(clienteId, it.id, prox);
}
async function criarOcorrenciaCupom(clienteId, itemId, data) {
    const { error } = await db().from('cofre_ocorrencias_controle').insert({ cliente_id: clienteId, item_controle_id: itemId, competencia: data.slice(0, 7) + '-01',
        data_prevista_original: data, data_prevista_atual: data, tipo: 'prevista', origem: 'regra' });
    if (error) throw error;
}
async function recarregarContratosApp() {
    try {
        if (typeof window.carregarContratosSupabase === 'function' && typeof contratos !== 'undefined') {
            contratos = await window.carregarContratosSupabase(); // eslint-disable-line no-global-assign
        }
    } catch (e) { console.warn('[investimentos] recarregar contratos:', e?.message || e); }
}

// ---------------------------------------------------------------------------------------------------- ficha da aplicação
async function lerAplicacao(id) {
    const { data: row } = await db().from('contratos').select('id, cliente_id, descricao, valor, dados_modelo, status, inicio, fim, tipo_contrato, ativo_id').eq('id', id).maybeSingle();
    return row ? { id: row.id, clienteId: row.cliente_id, descricao: row.descricao, valor: row.valor, dadosModelo: row.dados_modelo || {}, status: String(row.status || ''),
        inicio: row.inicio, fim: row.fim, tipoContrato: row.tipo_contrato, ativoId: row.ativo_id, row } : null;
}
export async function aplicarFichaAplicacao(conApp, raiz) {
    if (!raiz) return;
    await tiposAplicacao().catch(() => []);
    // a lista do app não traz descricao nem o status 'finalizado' como no banco: a ficha lê a linha do contrato
    const con = (await lerAplicacao(conApp.id)) || conApp;
    const dm = con.dadosModelo || {};
    const tipoNome = nomeTipo(con.tipoContrato);
    // título e faixa
    const tit = raiz.querySelector('.rz-entity .rz-tx b'); if (tit) tit.textContent = con.descricao || tipoNome;
    const sub = raiz.querySelector('.rz-entity .rz-tx span'); if (sub) sub.textContent = [tipoNome, dm.emissor_nome].filter(Boolean).join(' · ');
    const ic = raiz.querySelector('.rz-entity .rz-ic'); if (ic) ic.innerHTML = `<svg data-lucide="${ICONE_TIPO[con.tipoContrato] || 'coins'}"></svg>`;
    const faixa = raiz.querySelector('.rz-fc-faixa');
    const vencimento = TEM_VENC(con.tipoContrato) && con.fim;
    const meses = vencimento ? Math.round((new Date(con.fim + 'T00:00:00') - new Date()) / (30.44 * 86400000)) : null;
    if (faixa) faixa.innerHTML = `<div><small>Valor atual</small><b>${esc(moeda(con.valor).replace(/,00$/, ''))}</b></div>
        <div><small>Aplicado</small><b>${esc(moeda(dm.aplicado_inicial || 0).replace(/,00$/, ''))}</b></div>
        <div><small>${vencimento ? 'Vence em' : 'Vencimento'}</small><b>${vencimento ? (meses > 0 ? `${meses} ${meses === 1 ? 'mês' : 'meses'}` : 'vencida') : 'sem'}</b></div>`;
    // A (F10) — Condições pelo catálogo do tipo, com o "i" de cada campo
    const kv = raiz.querySelector('[data-fc-secao="resumo.condicoes"] .rz-kv');
    if (kv && con.row) {
        try {
            const cat = await catalogo();
            const campos = await cat.camposDoTipo(con.tipoContrato);
            kv.innerHTML = cat.condicoesHtml(campos, con.row) || '<p class="rz-desc">Sem condições cadastradas.</p>';
            cat.ligarInfos(kv, campos);
        } catch (e) { console.warn('[investimentos] condições:', e?.message || e); }
    }
    // cards do Resumo: Valor e Ocorrências (o card padrão de Ocorrências só lê ocorrência do contrato: fica escondido aqui)
    raiz.querySelector('#fc-card-ocorrencias')?.classList.add('hidden');
    const cond = raiz.querySelector('[data-fc-secao="resumo.condicoes"]');
    if (cond && !raiz.querySelector('#fc-card-apl-valor')) {
        cond.insertAdjacentHTML('afterend', `<div class="rz-card" id="fc-card-apl-valor">${sk(3)}</div>
            <div class="rz-card rz-list" id="fc-card-apl-oc"><div class="rz-card-h"><h3>Ocorrências</h3></div>${sk(2)}</div>`);
    }
    // D/H — Financeiro: o card padrão (contratos.js, olhar do investimento) + o card Indicadores logo abaixo
    const painel = raiz.querySelector('#fc-painel-cobrancas');
    if (painel && !raiz.querySelector('#fc-card-apl-ind')) painel.insertAdjacentHTML('beforeend', `<div class="rz-card" id="fc-card-apl-ind">${sk(3)}</div>`);
    // v1.19.0 — ação e FII: o card Indicadores é o da renda variável (investimentos-rv.js); o de sempre só registra o Financeiro, escondido
    if (EH_RV(con.tipoContrato) && painel && !raiz.querySelector('#fc-card-apl-ind-base')) painel.insertAdjacentHTML('beforeend', '<div class="hidden" id="fc-card-apl-ind-base"></div>');
    const chipFin = raiz.querySelector('#fc-chips [data-fc-chip="cobrancas"] .rz-n'); if (chipFin) chipFin.textContent = '';
    const partes = raiz.querySelector('#fc-painel-partes');
    if (partes) partes.innerHTML = `<div class="rz-card rz-list" id="fc-card-apl-partes"><div class="rz-card-h"><h3>Partes</h3></div>${sk(2)}</div>`;
    const chipPartes = raiz.querySelector('#fc-chips [data-fc-chip="partes"] .rz-n'); if (chipPartes) chipPartes.textContent = '';
    icones();
    montarValorAplicacao(con).catch(e => console.warn('[investimentos] valor:', e?.message || e));
    prepararIndicadores([con.id], 'fc-fin-comp', EH_RV(con.tipoContrato) ? 'fc-card-apl-ind-base' : 'fc-card-apl-ind').catch(e => console.warn('[investimentos] indicadores:', e?.message || e));
    montarOcorrenciasAplicacao(con).catch(e => console.warn('[investimentos] ocorrências:', e?.message || e));
    montarPartesAplicacao(con).catch(e => console.warn('[investimentos] partes:', e?.message || e));
    if (EH_RV(con.tipoContrato)) { // v1.19.0 — faixa, Condições, Anunciado e Indicadores da renda variável (antes: card Posição e custo médio)
        moduloRV().then(rv => rv.aplicarFichaRV(con, raiz, { aoMudar: () => reabrirFicha(con.id) }))
            .catch(e => console.warn('[investimentos] posição:', e?.message || e));
    }
}

const modoValor = new Map();
async function montarValorAplicacao(con) {
    const card = document.getElementById('fc-card-apl-valor'); if (!card) return;
    const hist = (await historicoValores([con.id])).map(h => ({ tipo: 'mercado', data_base: h.data_base, valor: h.valor, fonte: h.origem, criado_em: h.criado_em, obs: h.obs }));
    const { data: lap } = await db().from('lancamentos').select('categoria, valor').eq('contrato_id', con.id).eq('categoria', 'inv_aplicacao');
    const aplicado = (lap || []).reduce((s, l) => s + Number(l.valor || 0), 0);
    // v1.19.0 — ação e FII: o custo da posição (quantidade × preço médio) no lugar do total de compras
    const rv = EH_RV(con.tipoContrato) ? await moduloRV() : null;
    const rvPos = rv ? await rv.posicao(con.id).catch(() => null) : null;
    const ca = await import('./cofre-ativos.js');
    const rot = (x) => ORIGEM_ROT[x.fonte] || 'Informado';
    const modoIni = ca.vbModoInicial(hist);
    const modo = modoIni ? (modoValor.get(con.id) || modoIni) : null;
    const op = { semVariacao: true }; // H — sem a frase de %: o % vai para o card Indicadores
    const menu = `<button type="button" class="rz-more" data-apl-valor-menu aria-label="Ações do valor"><i data-lucide="ellipsis-vertical"></i></button>`;
    card.innerHTML = `<div class="rz-card-h"><h3>Valor</h3>${menu}</div>
        <div class="rz-kv"><div><small>Valor atual</small><b>${esc(moeda(con.valor))}</b>${hist.length ? (() => { const u = hist.slice().sort((a, b) => a.data_base.localeCompare(b.data_base)).pop(); return `<small>${esc(dataBR(u.data_base))} · ${esc(rot(u))}</small>`; })() : ''}</div>
        ${rvPos ? `<div><small>Custo da posição</small><b>${esc(moeda(rvPos.custo))}</b><small>quantidade × preço médio</small></div>` : `<div><small>Aplicado no total</small><b>${esc(moeda(aplicado))}</b></div>`}</div>
        ${modo ? `<div class="rz-seg rz-vb-seg" role="group"><button type="button" data-vb-modo="mes" class="${modo === 'mes' ? 'rz-on' : ''}">Mês</button><button type="button" data-vb-modo="ano" class="${modo === 'ano' ? 'rz-on' : ''}">Ano</button></div>
        <div data-vb-grafico>${ca.vbGraficoHtml(hist, modo, rot, op)}</div>` : '<p class="rz-vb-sub">As colunas aparecem a partir do segundo valor informado.</p>'}`;
    const ligar = (m) => {
        const cols = ca.vbSerie(hist, m);
        card.querySelectorAll('[data-vb-grafico] .rz-vb-col').forEach(g => g.addEventListener('click', () => {
            const c = cols[Number(g.getAttribute('data-i'))]; if (!c) return;
            if (c.estado !== 'est') { tocarValor(con, { data: c.linha.data_base, valor: c.linha.valor, origem: c.linha.fonte, obs: c.linha.obs }); return; }
            const linhas = [`${moeda(c.valor)} em ${c.longo}.`, `Sem valor novo neste período: repete o de ${dataBR(c.linha.data_base)}.`];
            if (typeof rzAviso === 'function') rzAviso({ titulo: `Valor · ${c.longo}`, linhas }); else toast(linhas.join(' '));
        }));
    };
    if (modo) {
        ligar(modo);
        card.querySelectorAll('[data-vb-modo]').forEach(b => b.addEventListener('click', () => {
            const m = b.dataset.vbModo; modoValor.set(con.id, m);
            card.querySelectorAll('[data-vb-modo]').forEach(x => x.classList.toggle('rz-on', x === b));
            card.querySelector('[data-vb-grafico]').innerHTML = ca.vbGraficoHtml(hist, m, rot, op); ligar(m);
        }));
    }
    card.querySelector('[data-apl-valor-menu]')?.addEventListener('click', () => abrirSheetAcoes({ titulo: 'Valor', sub: con.descricao || '', acoes: [
        ...(rv ? [{ icone: 'refresh-cw', titulo: 'Atualizar cotação', sub: 'Preço da bolsa agora', codigo: 'cofre.editar', aoTocar: () => rv.atualizarCotacoesRV(con) }] : []),
        ...(rv && con.tipoContrato === 'inv_rv_fii' ? [ // v1.22.0 (F70 v2) — relatório do gestor, FII a FII
            { icone: 'sparkles', tipo: 'ia', titulo: 'Ler relatório do gestor', sub: 'Orientação e carteira', codigo: 'cofre.editar', aoTocar: () => rv.lerRelatorioGestor(con) },
            { icone: 'trending-up', titulo: 'Projeção dos rendimentos', sub: 'Próximos 6 meses', aoTocar: () => rv.abrirProjecaoFII(con) },
            con.dadosModelo?.gestor_leitura_auto
                ? { icone: 'calendar-x', titulo: 'Parar leitura automática', sub: 'Ligada neste FII', codigo: 'cofre.editar', aoTocar: () => rv.alternarLeituraAuto(con, false) }
                : { icone: 'calendar-check', titulo: 'Leitura automática', sub: 'Todo relatório novo', codigo: 'cofre.editar', aoTocar: () => rv.alternarLeituraAuto(con, true) },
        ] : []),
        { icone: 'pencil', titulo: 'Informar valor', codigo: 'cofre.editar', sub: 'Do extrato ou app do banco', aoTocar: () => abrirInformarValor(con) },
        { icone: 'history', titulo: 'Ver todos os valores', sub: `${hist.length} ${hist.length === 1 ? 'valor' : 'valores'}`, aoTocar: () => (typeof rzAviso === 'function'
            ? rzAviso({ titulo: 'Todos os valores', linhas: hist.length ? hist.slice().sort((a, b) => b.data_base.localeCompare(a.data_base)).map(h => `${dataBR(h.data_base)} · ${moeda(h.valor)} · ${rot(h)}`) : ['Nenhum valor ainda.'] })
            : null) },
    ] }));
    icones();
}
// v1.7.0 — tocar num valor: corrigir (Informar valor preenchido) ou, se veio de um movimento, onde corrigir
function tocarValor(con, { data, valor, origem, obs }) {
    const rotO = ORIGEM_ROT[origem] || 'Informado', d = String(data).slice(0, 10);
    if (origem === 'movimento') {
        const linhas = [`${dataBR(d)} · ${moeda(valor)} · ${rotO}`, obs || '', 'Este valor vem de um movimento. A aplicação inicial se corrige em ⋮ › Editar aplicação; aportes e resgates, no Financeiro, tocando no lançamento.'].filter(Boolean);
        if (typeof rzAviso === 'function') rzAviso({ titulo: 'Valor', linhas }); else toast(linhas.join(' '));
        return;
    }
    abrirSheetAcoes({ titulo: `${moeda(valor)} · ${dataBR(d)}`, sub: `${rotO}${obs ? ' · ' + obs : ''}`, empilhar: true, acoes: [
        { icone: 'pencil', titulo: 'Corrigir este valor', sub: 'Mesma data, valor certo', codigo: 'cofre.editar', aoTocar: () => abrirInformarValor(con, d, valor, 'Corrigir valor') },
        { icone: 'plus', titulo: 'Informar outro valor', sub: 'Outra data', codigo: 'cofre.editar', aoTocar: () => abrirInformarValor(con) },
    ] });
}
const somaDias = (iso, n) => { const d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); d.setDate(d.getDate() + Number(n || 0)); return d.toISOString().slice(0, 10); };

function abrirInformarValor(con, dataSugerida, valorSugerido = null, titulo = 'Informar valor') {
    const dIni = dataSugerida && String(dataSugerida).slice(0, 10) <= hoje() ? String(dataSugerida).slice(0, 10) : hoje();
    abrirSheetForm({ titulo, sub: con.descricao || '', rotuloSalvar: 'Salvar valor', empilhar: true,
        corpo: `<div class="rz-f2">${campo('inv-v-data', 'Data', `<input type="date" id="inv-v-data" max="${hoje()}" value="${dIni}">`)}${campo('inv-v-valor', 'Valor (R$)', `<input type="number" id="inv-v-valor" step="0.01" min="0" inputmode="decimal" value="${valorSugerido != null ? esc(valorSugerido) : ''}">`)}</div>
            ${campo('inv-v-origem', 'De onde veio', `<select id="inv-v-origem"><option value="manual">App ou site do banco</option><option value="extrato">Extrato</option></select>`)}
            ${valorSugerido != null ? '<p class="rz-desc">Na mesma data (e no mesmo mês), o valor novo substitui o anterior.</p>' : ''}`,
        aoSalvar: async () => {
            const data = document.getElementById('inv-v-data')?.value, valor = Number(String(document.getElementById('inv-v-valor')?.value || '').replace(',', '.'));
            if (!data || !(valor > 0)) { toast('Informe a data e o valor.', 'erro'); return false; }
            const { error } = await db().rpc('fn_aplicacao_valor_registrar', { p_contrato_id: con.id, p_data: data, p_valor: valor, p_origem: document.getElementById('inv-v-origem')?.value || 'manual', p_observacao: null });
            if (error) { toast(error.message || 'Não consegui salvar.', 'erro'); return false; }
            toast('Valor registrado', 'sucesso');
            await reabrirFicha(con.id);
            return true;
        } });
}

// ---------------------------------------------------------------------------------------------------- movimentos (D, E, F, G)
const INFO_MOV = {
    aplicacao: ['Aplicação', 'Dinheiro novo no mesmo título (mesma taxa e vencimento). Aumenta o valor da aplicação e sai do seu caixa. Não é rendimento.'],
    resgate_parcial: ['Resgate parcial', 'Você tira parte do dinheiro. O valor bruto sai da aplicação; IR, IOF e taxas são descontados; o líquido cai no caixa.'],
    resgate_total: ['Resgate total', 'Você tira tudo: a aplicação vai para Encerradas e sai da soma da conta. O líquido cai no caixa.'],
    rendimento: ['Rendimento', 'Tudo o que a aplicação paga sem você resgatar: juros/cupom, amortização, dividendos, JCP e rendimento de fundo ou poupança. O tipo se escolhe dentro.'],
    taxa: ['Taxa ou custódia', 'Taxa cobrada à parte (custódia da B3, corretagem, administração cobrada fora do fundo). Entra em Impostos e taxas.'],
};
const TIPOS_REND = {
    juros: { nome: 'Juros / cupom', cat: 'inv_juros', info: 'Juros pagos durante a vida do título, sem tirar o principal (ex.: Tesouro IPCA+ com juros semestrais, debêntures, CRI, CRA). IR pela tabela regressiva — 22,5% até 180 dias, 20% até 360, 17,5% até 720 e 15% acima —, exceto os isentos para pessoa física (LCI, LCA, CRI, CRA, debêntures incentivadas).' },
    amortizacao: { nome: 'Amortização', cat: 'inv_amortizacao', info: 'Devolução de parte do dinheiro aplicado (principal) antes do vencimento. Reduz o valor da aplicação e não é rendimento; o IR só incide sobre juros que vierem junto.' },
    dividendo: { nome: 'Dividendos', cat: 'inv_dividendo', info: 'Parte do lucro da empresa paga aos acionistas, em dinheiro. Isento de IR para pessoa física até R$ 50 mil por mês da mesma empresa; acima disso, desde 2026, há retenção de 10% sobre o total pago (Lei 15.270/2025).' },
    jcp: { nome: 'JCP', cat: 'inv_jcp', info: 'Juros sobre capital próprio: outra forma de a empresa distribuir lucro. Tem 15% de IR retido na fonte — o que cai no caixa já é o líquido.' },
    rendimento: { nome: 'Rendimento de fundo ou poupança', cat: 'inv_rendimento', info: 'Rendimento distribuído por fundo (ex.: FII todo mês) ou juros da poupança no aniversário. Em geral isento para pessoa física (poupança; FII que cumpre as regras).' },
};
const somaDiasIso = (iso, n) => { const d = new Date(String(iso).slice(0, 10) + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }; // v1.17.0
const aliqTabela = (dias) => (dias <= 180 ? 0.225 : dias <= 360 ? 0.20 : dias <= 720 ? 0.175 : 0.15);
const diasDesde = (iso) => Math.max(0, Math.round((new Date(hoje() + 'T12:00:00') - new Date(String(iso || hoje()).slice(0, 10) + 'T12:00:00')) / 86400000));
const pctTxt = (v) => (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
const aviso = (titulo, texto) => (typeof rzAviso === 'function' ? rzAviso({ titulo, linhas: [texto] }) : toast(texto));
const infoBtnHtml = (k) => `<button type="button" class="rz-i" data-inv-info="${k}" aria-label="O que é?"><svg data-lucide="info"></svg></button>`;
const numero = (id) => { const v = String(document.getElementById(id)?.value || '').trim().replace(',', '.'); return v ? Number(v) : 0; };

// E — "Registrar movimento" da aplicação (financeiro.js › rzRegistrarMovimento chama aqui)
export async function abrirRegistrarMovimento(contratoId) {
    voltarParaConta = null;
    const con = await lerAplicacao(contratoId); if (!con) return;
    if (EH_RV(con.tipoContrato)) { // v1.4.0 — I2a: compra, venda, lote e eventos no módulo de renda variável
        const rv = await moduloRV();
        return rv.abrirRegistrarRV(con, { rendimento: () => abrirFormRendimento(con, con.tipoContrato === 'inv_rv_fii' ? 'rendimento' : 'dividendo'),
            taxa: () => abrirFormTaxa(con), despesa: () => (typeof window.abrirNovaDespesa === 'function' ? window.abrirNovaDespesa(con.ativoId || null) : null) });
    }
    const fechada = ['encerrado', 'finalizado'].includes(con.status.toLowerCase());
    const acoes = [
        ...(fechada ? [] : [
            { icone: 'arrow-up-right', titulo: 'Aplicação', sub: 'No mesmo título', codigo: 'cofre.editar', aoTocar: () => abrirFormAporte(con) },
            { icone: 'arrow-down-left', titulo: 'Resgate parcial', sub: 'Bruto, impostos e líquido', codigo: 'cofre.editar', aoTocar: () => abrirFormResgate(con, 'resgate_parcial') },
            { icone: 'log-out', titulo: 'Resgate total', sub: 'A aplicação fica encerrada', codigo: 'cofre.editar', aoTocar: () => abrirFormResgate(con, 'resgate_total') },
        ]),
        { icone: 'sprout', titulo: 'Rendimento', sub: 'Juros, dividendos, JCP…', codigo: 'cofre.editar', aoTocar: () => abrirFormRendimento(con, 'jcp') },
        { icone: 'receipt', titulo: 'Taxa ou custódia', sub: 'Cobrada à parte', codigo: 'cofre.editar', aoTocar: () => abrirFormTaxa(con) },
        { icone: 'arrow-up-right', titulo: 'Outra despesa', sub: 'Saída ligada à conta', codigo: 'saidas.registrar', aoTocar: () => (typeof window.abrirNovaDespesa === 'function' ? window.abrirNovaDespesa(con.ativoId || null) : null) },
    ];
    abrirSheetAcoes({ titulo: 'Registrar movimento', sub: con.descricao || '', acoes });
}
// v1.3.0 — quem abriu o movimento pelo Financeiro da conta volta para a conta (chip Movimento), não para a ficha da aplicação
let voltarParaConta = null;
async function depoisDoMovimento(con) {
    const conta = voltarParaConta; voltarParaConta = null;
    await recarregarContratosApp();
    if (conta && typeof window.abrirFichaAtivoNoChip === 'function') { window.abrirFichaAtivoNoChip(conta, 'movimento'); return; }
    await reabrirFicha(con.id);
}
// v1.3.0 (B) — "Excluir e lançar de novo": o formulário vem preenchido e, ao salvar, exclui o movimento antigo antes (F11)
async function antesDeSalvar(pre) {
    if (!pre?.antes || pre.feito) return true;
    const ok = await pre.antes(); if (ok) pre.feito = true; return ok;
}
const erroRelancar = (pre, error) => toast((pre?.feito ? 'O movimento antigo já foi excluído: confira e salve de novo. ' : '') + (error?.message || 'Não consegui registrar.'), 'erro');
const valorPre = (v) => (Number(v) > 0 ? String(Math.round(Number(v) * 100) / 100) : '');
function ligarInfosMov(extra = {}) {
    document.querySelectorAll('[data-inv-info]').forEach(b => {
        if (b.dataset.invLigado) return; b.dataset.invLigado = '1';
        b.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); const k = b.dataset.invInfo; const t = extra[k] || INFO_MOV[k]; if (t) aviso(t[0], t[1]); });
    });
    icones();
}
async function abrirFormAporte(con, pre = null) {
    const contasInfo = await contasDoMovimento(con.clienteId, con.ativoId); // v1.8.0 — P2
    abrirSheetForm({ titulo: 'Aplicação', sub: con.descricao || '', rotuloSalvar: pre ? 'Excluir o antigo e registrar' : 'Registrar aplicação', empilhar: true,
        corpo: `<p class="rz-desc">${esc(INFO_MOV.aplicacao[1])}</p>
            <div class="rz-f2">${campo('inv-m-data', 'Data', `<input type="date" id="inv-m-data" max="${hoje()}" value="${esc(pre?.data || hoje())}">`)}${campo('inv-m-valor', 'Valor (R$)', `<input type="number" id="inv-m-valor" step="0.01" min="0" inputmode="decimal" value="${valorPre(pre?.bruto)}">`)}</div>
            ${campoContaHtml('inv-m-conta', contasInfo, 'Sai da conta')}
            ${campo('inv-m-obs', 'Observação (opcional)', `<input type="text" id="inv-m-obs" maxlength="120" value="${esc(pre?.obs || '')}">`)}`,
        aoSalvar: async () => {
            const data = document.getElementById('inv-m-data')?.value, valor = numero('inv-m-valor');
            if (!data || !(valor > 0)) { toast('Informe a data e o valor.', 'erro'); return false; }
            if (!(await antesDeSalvar(pre))) return false;
            const { error } = await db().rpc('fn_aplicacao_movimento_registrar', { p_contrato_id: con.id, p_tipo: 'aplicacao', p_data: data, p_valor: valor, p_observacao: document.getElementById('inv-m-obs')?.value || null, p_conta_id: contaLida('inv-m-conta', contasInfo) });
            if (error) { erroRelancar(pre, error); return false; }
            toast('Aplicação registrada', 'sucesso'); await depoisDoMovimento(con); return true;
        } });
}

// F — resgate: Bruto, IR, IOF, Taxa e Líquido; dois lados fecham o terceiro
async function abrirFormResgate(con, tipo, pre = null) {
    const total = tipo === 'resgate_total';
    const { data: lanc } = await db().from('lancamentos').select('categoria, valor').eq('contrato_id', con.id).in('categoria', ['inv_aplicacao', 'inv_resgate', 'inv_amortizacao']);
    const aplicado = (lanc || []).filter(l => l.categoria === 'inv_aplicacao').reduce((s, l) => s + Number(l.valor || 0), 0);
    const tirado = (lanc || []).filter(l => l.categoria !== 'inv_aplicacao').reduce((s, l) => s + Number(l.valor || 0), 0);
    const custo = Math.max(aplicado - tirado, 0), valorAtual = Number(con.valor || 0);
    const isento = !!con.dadosModelo?.isento_ir, dias = diasDesde(con.inicio), aliq = aliqTabela(dias);
    const contasInfo = await contasDoMovimento(con.clienteId, con.ativoId); // v1.8.0 — P2
    const vl = (id, rot) => campo(id, rot, `<input type="number" id="${id}" step="0.01" min="0" inputmode="decimal"><span class="rz-hint" id="${id}-pc"></span>`);
    abrirSheetForm({ titulo: INFO_MOV[tipo][0], sub: con.descricao || '', rotuloSalvar: pre ? 'Excluir o antigo e registrar' : 'Registrar resgate', empilhar: true,
        corpo: `<p class="rz-desc">${esc(INFO_MOV[tipo][1])} ${infoBtnHtml(tipo)}</p>
            <div class="rz-f2">${campo('inv-r-data', 'Data', `<input type="date" id="inv-r-data" max="${hoje()}" value="${esc(pre?.data || hoje())}">`)}${campo('inv-r-atual', 'Valor atual', `<input type="text" id="inv-r-atual" value="${esc(moeda(valorAtual))}" disabled>`)}</div>
            ${vl('inv-r-bruto', 'Bruto (sai da aplicação)')}
            <div class="rz-f2">${vl('inv-r-ir', 'IR')}${vl('inv-r-iof', 'IOF')}</div>
            ${vl('inv-r-taxa', 'Taxa')}
            ${vl('inv-r-liq', 'Líquido (cai no caixa)')}
            <p class="rz-desc" id="inv-r-calc">Preencha dois lados: bruto e descontos, bruto e líquido, ou líquido e descontos.</p>
            ${campoContaHtml('inv-r-conta', contasInfo, 'Cai na conta')}
            ${campo('inv-r-obs', 'Observação (opcional)', `<input type="text" id="inv-r-obs" maxlength="120" value="${esc(pre?.obs || '')}">`)}`,
        aoSalvar: async () => {
            const data = document.getElementById('inv-r-data')?.value;
            const bruto = numero('inv-r-bruto'), ir = numero('inv-r-ir'), iof = numero('inv-r-iof'), taxa = numero('inv-r-taxa');
            if (!data || !(bruto > 0)) { toast('Informe a data e o bruto.', 'erro'); return false; }
            if (bruto - ir - iof - taxa <= 0) { toast('Os descontos passam do bruto.', 'erro'); return false; }
            if (!(await antesDeSalvar(pre))) return false;
            const { error } = await db().rpc('fn_aplicacao_movimento_registrar', { p_contrato_id: con.id, p_tipo: tipo, p_data: data, p_valor: bruto,
                p_observacao: document.getElementById('inv-r-obs')?.value || null, p_ir: ir, p_iof: iof, p_taxa: taxa, p_conta_id: contaLida('inv-r-conta', contasInfo) });
            if (error) { erroRelancar(pre, error); return false; }
            toast('Resgate registrado', 'sucesso'); await depoisDoMovimento(con); return true;
        } });
    setTimeout(() => {
        const ids = ['inv-r-bruto', 'inv-r-ir', 'inv-r-iof', 'inv-r-taxa', 'inv-r-liq'], toque = [];
        const set = (id, x) => { const el = document.getElementById(id); if (el) el.value = x > 0 ? String(Math.round(x * 100) / 100) : ''; };
        const lado = (id) => (id === 'inv-r-bruto' ? 'B' : id === 'inv-r-liq' ? 'L' : 'D');
        const recalc = (origem) => {
            if (origem) { const i = toque.indexOf(origem); if (i >= 0) toque.splice(i, 1); toque.push(origem); }
            const lados = [...new Set(toque.map(lado))].slice(-2);
            const desc = () => numero('inv-r-ir') + numero('inv-r-iof') + numero('inv-r-taxa');
            let msg = '';
            if (lados.includes('B') && lados.includes('D') && toque[toque.length - 1] !== 'inv-r-liq') { set('inv-r-liq', numero('inv-r-bruto') - desc()); msg = 'Líquido = bruto − descontos.'; }
            else if (lados.includes('B') && lados.includes('L')) { set('inv-r-ir', Math.max(numero('inv-r-bruto') - numero('inv-r-liq') - numero('inv-r-iof') - numero('inv-r-taxa'), 0)); msg = 'A diferença entre bruto e líquido foi para o IR — mova para IOF ou Taxa se for o caso.'; }
            else if (lados.includes('L') && lados.includes('D')) { set('inv-r-bruto', numero('inv-r-liq') + desc()); msg = 'Bruto = líquido + descontos.'; }
            const b = numero('inv-r-bruto');
            ['inv-r-ir', 'inv-r-iof', 'inv-r-taxa', 'inv-r-liq'].forEach(id => { const el = document.getElementById(id + '-pc'); if (el) el.textContent = b > 0 && numero(id) > 0 ? pctTxt(numero(id) / b) + ' do bruto' : ''; });
            if (b > 0) {
                const ganho = valorAtual > 0 ? Math.max(b * (1 - custo / valorAtual), 0) : 0;
                const irEl = document.getElementById('inv-r-ir-pc');
                if (irEl && numero('inv-r-ir') > 0 && ganho > 0) irEl.textContent = `${pctTxt(numero('inv-r-ir') / b)} do bruto · ≈ ${pctTxt(numero('inv-r-ir') / ganho)} do ganho`;
                msg += isento ? ' Esta aplicação é isenta de IR para pessoa física.'
                    : ganho > 0 ? ` Tabela pelo prazo (${dias} dias): ${pctTxt(aliq)} do ganho ≈ ${moeda(ganho * aliq)}.` : '';
            }
            if (numero('inv-r-liq') < 0) msg = 'Os descontos passam do bruto.';
            const c = document.getElementById('inv-r-calc'); if (c) c.textContent = msg || 'Preencha dois lados: bruto e descontos, bruto e líquido, ou líquido e descontos.';
        };
        ids.forEach(id => document.getElementById(id)?.addEventListener('input', () => recalc(id)));
        if (pre) { set('inv-r-bruto', pre.bruto); set('inv-r-ir', pre.ir); set('inv-r-iof', pre.iof); set('inv-r-taxa', pre.taxa); toque.push('inv-r-bruto', 'inv-r-ir'); recalc(); }
        else if (total && valorAtual > 0) { set('inv-r-bruto', valorAtual); recalc('inv-r-bruto'); }
        ligarInfosMov();
    }, 0);
}

// G — um link só "Rendimento": o tipo é o primeiro campo e a tela se ajusta
async function abrirFormRendimento(con, tipo, pre = null, oc = null) { // v1.17.0 — oc: ocorrência do cupom que este lançamento conclui
    const contasInfo = await contasDoMovimento(con.clienteId, con.ativoId); // v1.8.0 — P2
    const T = TIPOS_REND[tipo] || TIPOS_REND.jcp;
    const dias = diasDesde(con.inicio), isento = !!con.dadosModelo?.isento_ir;
    const sug = tipo === 'jcp' ? 0.15 : tipo === 'juros' ? (isento ? 0 : aliqTabela(dias)) : 0;
    const sugTxt = tipo === 'jcp' ? 'sugerido 15% (retido na fonte)' : tipo === 'juros' ? (isento ? 'isenta para pessoa física' : `sugerido ${pctTxt(sug)} pela tabela (${dias} dias)`)
        : tipo === 'dividendo' ? 'só acima de R$ 50 mil/mês da mesma empresa' : tipo === 'amortizacao' ? 'só sobre juros que vierem junto' : 'em geral isento';
    const opcoes = Object.entries(TIPOS_REND).map(([k, t]) => `<option value="${k}"${k === tipo ? ' selected' : ''}>${esc(t.nome)}</option>`).join('') + '<option value="bonificacao" disabled>Bonificação · chega com a Renda variável</option>';
    const vl = (id, rot) => campo(id, rot, `<input type="number" id="${id}" step="0.01" min="0" inputmode="decimal"><span class="rz-hint" id="${id}-pc"></span>`);
    abrirSheetForm({ titulo: 'Rendimento', sub: con.descricao || '', rotuloSalvar: pre ? 'Excluir o antigo e lançar' : 'Lançar', empilhar: true,
        corpo: `${campo('inv-p-tipo', `Tipo ${infoBtnHtml('tipo_' + tipo)}`, `<select id="inv-p-tipo">${opcoes}</select>`)}
            ${oc ? `<p class="rz-desc">${oc.provento ? `Provento anunciado${oc.descricao ? ': ' + esc(oc.descricao) : ''}. Lance o que caiu na conta; a ocorrência é concluída.` : 'Cupom semestral do Tesouro: lance o que caiu na conta. A ocorrência do cupom é concluída e a do próximo é criada.'}</p>` : ''}
            ${campo('inv-p-data', 'Data do pagamento', `<input type="date" id="inv-p-data" max="${hoje()}" value="${esc(pre?.data || (oc && oc.data_prevista_atual <= hoje() ? oc.data_prevista_atual : hoje()))}">`)}
            ${vl('inv-p-bruto', 'Bruto')}
            ${vl('inv-p-ir', `IR <small>${esc(sugTxt)}</small>`)}
            ${vl('inv-p-liq', 'Líquido (cai no caixa)')}
            ${campoContaHtml('inv-p-conta', contasInfo, 'Cai na conta')}
            ${tipo === 'amortizacao' ? '<p class="rz-desc">O bruto sai da aplicação (o valor dela cai), como num resgate; não conta como rendimento.</p>' : ''}`,
        aoSalvar: async () => {
            const data = document.getElementById('inv-p-data')?.value, bruto = numero('inv-p-bruto'), ir = numero('inv-p-ir');
            if (!data || !(bruto > 0)) { toast('Informe a data e o bruto.', 'erro'); return false; }
            if (ir >= bruto) { toast('O IR passa do bruto.', 'erro'); return false; }
            if (!(await antesDeSalvar(pre))) return false;
            if (tipo === 'amortizacao') {
                const { error } = await db().rpc('fn_aplicacao_movimento_registrar', { p_contrato_id: con.id, p_tipo: 'amortizacao', p_data: data, p_valor: bruto, p_observacao: pre?.obs || null, p_ir: ir, p_iof: 0, p_taxa: 0, p_conta_id: contaLida('inv-p-conta', contasInfo) });
                if (error) { erroRelancar(pre, error); return false; }
            } else {
                const origem = oc?.id || (crypto?.randomUUID ? crypto.randomUUID() : null); // v1.17.0 — o cupom liga o lançamento à ocorrência
                const base = { cliente_id: con.clienteId, ativo_id: con.ativoId || null, contrato_id: con.id, competencia: data.slice(0, 7) + '-01', status: 'realizado', reembolsavel: false,
                    origem_tipo: oc ? 'ocorrencia_controle' : 'manual', origem_id: origem, vencimento: data, data_pagamento: data, incluir_contabilidade: true, natureza_economica: 'operacao', observacao: pre?.obs || null };
                const contaP = contaLida('inv-p-conta', contasInfo); if (contaP) base.conta_id = contaP; // v1.8.0 — P2
                const linhas = [{ ...base, direcao: 'entrada', categoria: T.cat, valor: bruto, descricao: `${T.nome} · ${con.descricao || ''}` }];
                if (ir > 0) linhas.push({ ...base, direcao: 'saida', categoria: 'inv_ir', valor: ir, descricao: `IR retido · ${T.nome} · ${con.descricao || ''}` });
                const { error } = await db().from('lancamentos').insert(linhas);
                if (error) { erroRelancar(pre, error); return false; }
            }
            if (oc) { // v1.17.0 — A2: conclui o cupom e abre o seguinte
                try {
                    await db().from('cofre_ocorrencias_controle').update({ status_execucao: 'concluido', tratado_em: new Date().toISOString(), valor_real: bruto,
                        tratamento_descricao: `${oc.provento ? 'Provento' : 'Cupom'} recebido em ${dataBR(data)}` }).eq('id', oc.id);
                    if (oc.item?.data_fim) { const seg = proximoCupom(oc.item.data_fim, somaDiasIso(oc.data_prevista_atual, 1)); if (seg) await criarOcorrenciaCupom(con.clienteId, oc.item_controle_id, seg); }
                } catch (e) { console.warn('[investimentos] cupom:', e?.message || e); }
            }
            toast('Rendimento registrado', 'sucesso'); await depoisDoMovimento(con); return true;
        } });
    if (oc?.valor_previsto && !pre) setTimeout(() => { // v1.18.0 — provento: já vem com o valor previsto (cotas × valor por cota)
        const el = document.getElementById('inv-p-bruto'); if (el && !el.value) { el.value = String(Number(oc.valor_previsto)); el.dispatchEvent(new Event('input', { bubbles: true })); }
    }, 160);
    setTimeout(() => {
        document.getElementById('inv-p-tipo')?.addEventListener('change', (e) => { if (typeof fecharSheet === 'function') fecharSheet(); setTimeout(() => abrirFormRendimento(con, e.target.value, pre, oc), 60); });
        let ultimo = 'inv-p-bruto';
        const set = (id, x) => { const el = document.getElementById(id); if (el) el.value = x > 0 ? String(Math.round(x * 100) / 100) : ''; };
        const recalc = (o) => {
            if (o) ultimo = o;
            if (ultimo === 'inv-p-bruto') { set('inv-p-ir', numero('inv-p-bruto') * sug); set('inv-p-liq', numero('inv-p-bruto') - numero('inv-p-ir')); }
            else if (ultimo === 'inv-p-ir') set('inv-p-liq', numero('inv-p-bruto') - numero('inv-p-ir'));
            else { set('inv-p-bruto', sug < 1 ? numero('inv-p-liq') / (1 - sug) : numero('inv-p-liq')); set('inv-p-ir', numero('inv-p-bruto') - numero('inv-p-liq')); }
            const b = numero('inv-p-bruto');
            ['inv-p-ir', 'inv-p-liq'].forEach(id => { const el = document.getElementById(id + '-pc'); if (el) el.textContent = b > 0 && numero(id) > 0 ? pctTxt(numero(id) / b) + ' do bruto' : ''; });
        };
        ['inv-p-bruto', 'inv-p-ir', 'inv-p-liq'].forEach(id => document.getElementById(id)?.addEventListener('input', () => recalc(id)));
        if (pre) { set('inv-p-bruto', pre.bruto); set('inv-p-ir', pre.ir); recalc('inv-p-ir'); }
        ligarInfosMov({ ['tipo_' + tipo]: [T.nome, T.info] });
    }, 0);
}
async function abrirFormTaxa(con, pre = null) {
    const contasInfo = await contasDoMovimento(con.clienteId, con.ativoId); // v1.8.0 — P2
    abrirSheetForm({ titulo: 'Taxa ou custódia', sub: con.descricao || '', rotuloSalvar: pre ? 'Excluir o antigo e lançar' : 'Lançar', empilhar: true,
        corpo: `<p class="rz-desc">${esc(INFO_MOV.taxa[1])}</p>
            <div class="rz-f2">${campo('inv-t-data', 'Data', `<input type="date" id="inv-t-data" max="${hoje()}" value="${esc(pre?.data || hoje())}">`)}${campo('inv-t-valor', 'Valor (R$)', `<input type="number" id="inv-t-valor" step="0.01" min="0" inputmode="decimal" value="${valorPre(pre?.bruto)}">`)}</div>
            ${campoContaHtml('inv-t-conta', contasInfo, 'Sai da conta')}`,
        aoSalvar: async () => {
            const data = document.getElementById('inv-t-data')?.value, valor = numero('inv-t-valor');
            if (!data || !(valor > 0)) { toast('Informe a data e o valor.', 'erro'); return false; }
            if (!(await antesDeSalvar(pre))) return false;
            const { error } = await db().from('lancamentos').insert({ cliente_id: con.clienteId, direcao: 'saida', categoria: 'inv_taxa', ativo_id: con.ativoId || null, contrato_id: con.id,
                competencia: data.slice(0, 7) + '-01', valor, status: 'realizado', reembolsavel: false, origem_tipo: 'manual', descricao: 'Taxa · ' + (con.descricao || ''),
                vencimento: data, data_pagamento: data, incluir_contabilidade: true, natureza_economica: 'operacao', observacao: pre?.obs || null,
                ...(contaLida('inv-t-conta', contasInfo) ? { conta_id: contaLida('inv-t-conta', contasInfo) } : {}) });
            if (error) { erroRelancar(pre, error); return false; }
            toast('Taxa registrada', 'sucesso'); await depoisDoMovimento(con); return true;
        } });
}

// ---------------------------------------------------------------------------------------------------- ficha do movimento (I1.3)
// A linha do movimento no card Financeiro (olhar do investimento) abre aqui: o que foi lançado (bruto, descontos e líquido do
// mesmo origem_id) e três ações — corrigir data ou observação, excluir e lançar de novo, excluir (fn_aplicacao_movimento_excluir).
const CAT_PRINCIPAL = ['inv_aplicacao', 'inv_resgate', 'inv_amortizacao'];
const CAT_VALOR = { inv_aplicacao: 'aplicacao', inv_resgate: 'resgate_parcial', inv_amortizacao: 'amortizacao' };
const REND_DA_CAT = Object.fromEntries(Object.entries(TIPOS_REND).map(([k, t]) => [t.cat, k]));
const NOME_DESC = { inv_ir: 'IR', inv_iof: 'IOF', inv_taxa: 'Taxa' };
function nomeMovimento(cat, total) {
    if (cat === 'inv_aplicacao') return 'Aplicação';
    if (cat === 'inv_resgate') return total ? 'Resgate total' : 'Resgate';
    if (REND_DA_CAT[cat]) return TIPOS_REND[REND_DA_CAT[cat]].nome;
    return cat === 'inv_taxa' ? 'Taxa ou custódia' : NOME_DESC[cat] || 'Movimento';
}
async function lerMovimento(lancId) {
    const cols = 'id, contrato_id, origem_id, categoria, direcao, valor, status, data_pagamento, vencimento, observacao, criado_em, conciliado_em, conciliacao_forma, conciliacao_regra';
    const { data: l } = await db().from('lancamentos').select(cols).eq('id', lancId).maybeSingle();
    if (!l?.contrato_id) return null;
    const { data: grupo } = l.origem_id ? await db().from('lancamentos').select(cols).eq('origem_id', l.origem_id).eq('contrato_id', l.contrato_id) : { data: [l] };
    const linhas = grupo?.length ? grupo : [l];
    const p = linhas.slice().sort((a, b) => (CAT_PRINCIPAL.includes(b.categoria) - CAT_PRINCIPAL.includes(a.categoria)) || ((b.direcao === 'entrada') - (a.direcao === 'entrada')))[0];
    const desc = linhas.filter(x => x !== p && NOME_DESC[x.categoria]);
    const dsc = (c) => desc.filter(x => x.categoria === c).reduce((t, x) => t + Number(x.valor || 0), 0);
    return { p, ids: linhas.map(x => x.id), bruto: Number(p.valor || 0), ir: dsc('inv_ir'), iof: dsc('inv_iof'), taxa: dsc('inv_taxa'), linhas };
}
export async function abrirMovimento(lancId, { origem = null } = {}) {
    const m = await lerMovimento(lancId);
    if (!m) { toast('Não encontrei este movimento.', 'erro'); return; }
    const con = await lerAplicacao(m.p.contrato_id); if (!con) return;
    const baixaAuto = m.p.status === 'realizado' && ['PV01', 'PV02', 'PV03'].includes(m.p.conciliacao_regra); // baixado pela rotina: a ficha é esta, com o Desfazer
    const BAIXA_TXT = { PV01: 'Automática na data de pagamento', PV02: 'Automática no vencimento', PV03: 'Automática na data do cupom' };
    if (EH_RV(con.tipoContrato) && m.p.origem_id && !baixaAuto) { // v1.4.0 — I2a: compra, venda e amortização (e as taxas delas) abrem o evento
        const rv = await moduloRV();
        if (await rv.abrirEventoDoLancamento(con, m.p.origem_id, { contaVolta: origem === 'fa-mov-comp' ? con.ativoId : null })) return;
    }
    const fechada = ['encerrado', 'finalizado'].includes(con.status.toLowerCase());
    let total = false;
    const previsto = m.p.status === 'previsto';
    if (previsto && m.p.categoria === 'inv_resgate') total = true; // o resgate previsto pela rotina no vencimento é o total
    else if (m.p.categoria === 'inv_resgate' && fechada) {
        const { data: rs } = await db().from('lancamentos').select('id, data_pagamento, criado_em').eq('contrato_id', con.id).eq('categoria', 'inv_resgate');
        const ult = (rs || []).slice().sort((a, b) => String(b.data_pagamento).localeCompare(String(a.data_pagamento)) || String(b.criado_em).localeCompare(String(a.criado_em)) || String(b.id).localeCompare(String(a.id)))[0];
        total = ult?.id === m.p.id;
    }
    const contaVolta = origem === 'fa-mov-comp' ? con.ativoId : null;
    const cat = m.p.categoria, nome = nomeMovimento(cat, total), mudaValor = !!CAT_VALOR[cat];
    const liquido = m.bruto - m.ir - m.iof - m.taxa;
    const pc = (v) => (m.bruto > 0 ? ` (${pctTxt(v / m.bruto)})` : '');
    const kv = [...(previsto ? [['Situação', 'Previsto · valor estimado']] : []), [previsto ? 'Data prevista' : 'Data', dataBR(m.p.data_pagamento || m.p.vencimento)], [cat === 'inv_aplicacao' || cat === 'inv_taxa' ? 'Valor' : 'Bruto', moeda(m.bruto)],
        ...[['IR', m.ir], ['IOF', m.iof], ['Taxa', m.taxa]].filter(x => x[1] > 0).map(([k, v]) => [k, moeda(v) + pc(v)]),
        ...(m.ir + m.iof + m.taxa > 0 ? [['Líquido', moeda(liquido)]] : []),
        ...(m.p.observacao ? [['Observação', m.p.observacao]] : []),
        ...(baixaAuto ? [['Baixa', BAIXA_TXT[m.p.conciliacao_regra]], ['Registrada em', dataHoraBR(m.p.conciliado_em)]] : [])];
    const efeito = previsto ? 'O valor da aplicação não muda; o previsto sai do Financeiro e da Agenda.'
        : cat === 'inv_aplicacao' ? `O valor da aplicação cai ${moeda(m.bruto)}.`
        : cat === 'inv_resgate' && total ? 'A aplicação volta para Ativas e a soma da conta é refeita.'
        : mudaValor ? `O valor da aplicação volta a somar ${moeda(m.bruto)}.` : 'O valor da aplicação não muda; sai do Financeiro e dos Indicadores.';
    const pre = { data: String(m.p.data_pagamento || m.p.vencimento || '').slice(0, 10), bruto: m.bruto, ir: m.ir, iof: m.iof, taxa: m.taxa, obs: m.p.observacao || '',
        antes: async () => { const r = await excluirMovimentoRpc(m.p.id); return !!r; } };
    const relancar = () => {
        voltarParaConta = contaVolta;
        if (cat === 'inv_aplicacao') return abrirFormAporte(con, pre);
        if (cat === 'inv_resgate') return abrirFormResgate(con, total ? 'resgate_total' : 'resgate_parcial', pre);
        if (cat === 'inv_amortizacao') return abrirFormRendimento(con, 'amortizacao', pre);
        if (REND_DA_CAT[cat]) return abrirFormRendimento(con, REND_DA_CAT[cat], pre);
        if (cat === 'inv_taxa') return abrirFormTaxa(con, pre);
    };
    const podeRelancar = cat === 'inv_aplicacao' || cat === 'inv_resgate' || cat === 'inv_amortizacao' || !!REND_DA_CAT[cat] || cat === 'inv_taxa';
    const chaveInfo = cat === 'inv_aplicacao' ? 'aplicacao' : cat === 'inv_resgate' ? (total ? 'resgate_total' : 'resgate_parcial') : cat === 'inv_taxa' ? 'taxa' : REND_DA_CAT[cat] ? 'tipo_' + REND_DA_CAT[cat] : '';
    const extraInfo = REND_DA_CAT[cat] ? { ['tipo_' + REND_DA_CAT[cat]]: [TIPOS_REND[REND_DA_CAT[cat]].nome, TIPOS_REND[REND_DA_CAT[cat]].info] } : {};
    const acoes = [
        { k: 'corrigir', icone: 'pencil', titulo: 'Corrigir dados', sub: mudaValor ? 'Só a observação' : 'Data e observação' },
        ...(podeRelancar ? [{ k: 'relancar', icone: 'rotate-ccw', titulo: previsto ? 'Registrar o valor real' : 'Excluir e lançar de novo', sub: 'Vem preenchido para ajustar' }] : []),
        ...(baixaAuto ? [{ k: 'desfazer', icone: 'undo-2', titulo: 'Voltar para previsto', sub: 'Desfaz a baixa automática', tipo: 'bad' }] : []),
        { k: 'excluir', icone: 'trash-2', titulo: previsto ? 'Excluir previsto' : 'Excluir movimento', sub: mudaValor && !previsto ? 'Desfaz o efeito no valor' : 'O valor não muda', tipo: 'bad' },
    ];
    abrirSheetForm({ titulo: nome, sub: con.descricao || '', semRodape: true, empilhar: true,
        corpo: `<div class="rz-card"><div class="rz-card-h"><h3>O que foi lançado</h3>${chaveInfo ? infoBtnHtml(chaveInfo) : ''}</div>
            <div class="rz-kv">${kv.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div></div>
            <div class="rz-group">O que fazer</div>${acoes.map((a, i) => `<button type="button" class="rz-act${a.tipo === 'bad' ? ' rz-bad' : ''}" data-inv-mov="${i}"><div class="rz-ic${a.tipo ? ' rz-' + a.tipo : ''}"><svg data-lucide="${a.icone}"></svg></div><div>${esc(a.titulo)}<small>${esc(a.sub)}</small></div></button>`).join('')}` });
    setTimeout(() => {
        ligarInfosMov(extraInfo);
        document.querySelectorAll('[data-inv-mov]').forEach(b => b.addEventListener('click', () => {
            if (typeof rzMostrarBloqueio === 'function' && rzMostrarBloqueio('cofre.editar')) return;
            const a = acoes[Number(b.dataset.invMov)];
            if (typeof fecharSheet === 'function') fecharSheet();
            setTimeout(() => {
                if (a.k === 'corrigir') abrirCorrigirMovimento(con, m, mudaValor, contaVolta);
                else if (a.k === 'relancar') relancar();
                else if (a.k === 'desfazer') confirmarDesfazerBaixa(con, m, nome, contaVolta);
                else confirmarExcluirMovimento(con, m, nome, efeito, contaVolta);
            }, 60);
        }));
    }, 0);
}
// Porta única do lançamento de aplicação (categoria inv_* com contrato), previsto ou realizado: abre a ficha do movimento, venha de
// Recebimentos, Saídas, Agenda ou da ficha da aplicação. Devolve false quando não é de aplicação, para a tela seguir com o seu sheet.
export async function abrirLancamentoSeInvestimento(id, categoria) {
    let cat = categoria, temContrato = true;
    if (cat === undefined) {
        const { data } = await db().from('lancamentos').select('categoria, contrato_id').eq('id', id).maybeSingle();
        cat = data?.categoria; temContrato = !!data?.contrato_id;
    }
    if (!temContrato || !String(cat || '').startsWith('inv_')) return false;
    await abrirMovimento(id);
    return true;
}
async function excluirMovimentoRpc(lancId) {
    const { data, error } = await db().rpc('fn_aplicacao_movimento_excluir', { p_lancamento_id: lancId });
    if (error) { toast(error.message || 'Não consegui excluir o movimento.', 'erro'); return null; }
    if (data?.conferir_vencimento) aviso('Aplicação reaberta', 'Ela voltou para Ativas. Confira o vencimento em Editar aplicação.');
    return data || { ok: true };
}
function confirmarExcluirMovimento(con, m, nome, efeito, contaVolta) {
    const junto = m.ids.length > 2 ? ` Saem também os ${m.ids.length - 1} descontos dele.` : m.ids.length > 1 ? ' Sai também o desconto dele.' : '';
    abrirSheetAcoes({ titulo: 'Excluir este movimento?', sub: `${nome} · ${dataBR(m.p.data_pagamento)} · ${moeda(m.bruto)}. ${efeito}${junto}`, empilhar: true, acoes: [
        { icone: 'trash-2', titulo: 'Excluir', sub: 'Não dá para desfazer', tipo: 'bad', codigo: 'cofre.editar',
            aoTocar: async () => {
                const r = await excluirMovimentoRpc(m.p.id); if (!r) return;
                toast('Movimento excluído', 'sucesso'); voltarParaConta = contaVolta; await depoisDoMovimento(con);
            } },
    ] });
}
// Volta o provento baixado sozinho para previsto; a rotina não o baixa de novo (fn_provento_baixa_desfazer).
function confirmarDesfazerBaixa(con, m, nome, contaVolta) {
    abrirSheetAcoes({ titulo: 'Voltar para previsto?', sub: `${nome} · ${dataBR(m.p.data_pagamento)} · ${moeda(m.bruto)}`, empilhar: true, acoes: [
        { icone: 'undo-2', titulo: 'Voltar para previsto', sub: 'Não baixa sozinho de novo', tipo: 'bad', codigo: 'cofre.editar',
            aoTocar: async () => {
                const { data, error } = await db().rpc('fn_provento_baixa_desfazer', { p_lancamento_id: m.p.id, p_motivo: null, p_canal: 'app' });
                if (error || !data?.ok) { toast(error?.message || 'Não consegui desfazer a baixa.', 'erro'); return; }
                toast('Voltou para previsto', 'sucesso'); voltarParaConta = contaVolta; await depoisDoMovimento(con);
            } },
    ] });
}
function dataHoraBR(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    return isNaN(d) ? '—' : d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function abrirCorrigirMovimento(con, m, soObs, contaVolta) {
    const data0 = String(m.p.data_pagamento || m.p.vencimento || '').slice(0, 10);
    abrirSheetForm({ titulo: 'Corrigir dados', sub: con.descricao || '', rotuloSalvar: 'Salvar', empilhar: true,
        corpo: `${soObs ? '' : campo('inv-c-data', 'Data', `<input type="date" id="inv-c-data" max="${hoje()}" value="${esc(data0)}">`)}
            ${campo('inv-c-obs', 'Observação', `<input type="text" id="inv-c-obs" maxlength="120" value="${esc(m.p.observacao || '')}">`)}
            ${m.ids.length > 1 ? `<p class="rz-desc">Vale para o movimento e ${m.ids.length > 2 ? `os ${m.ids.length - 1} descontos` : 'o desconto'} dele.</p>` : ''}`,
        aoSalvar: async () => {
            const obs = document.getElementById('inv-c-obs')?.value.trim() || null;
            const muda = { observacao: obs };
            if (!soObs) {
                const data = document.getElementById('inv-c-data')?.value;
                if (!data) { toast('Informe a data.', 'erro'); return false; }
                Object.assign(muda, { data_pagamento: data, vencimento: data, competencia: data.slice(0, 7) + '-01' });
            }
            const { error } = await db().from('lancamentos').update(muda).in('id', m.ids);
            if (error) { toast(error.message || 'Não consegui salvar.', 'erro'); return false; }
            toast('Movimento corrigido', 'sucesso'); voltarParaConta = contaVolta; await depoisDoMovimento(con); return true;
        } });
}

// ---------------------------------------------------------------------------------------------------- indicadores (H)
// Mês a mês, por aplicação: ganho = V1 − V0 − aplicações + resgates (bruto) + rendimentos pagos (bruto); capital médio (Dietz
// modificado) = V0 + Σ aplicação × peso − Σ (resgate + rendimento) × peso, peso = dias do dinheiro no mês ÷ dias do mês. Nos
// períodos maiores, as rentabilidades mensais encadeadas (1+r1)(1+r2)… − 1, como corretoras e fundos.
const CAT_A = ['inv_aplicacao'], CAT_R = ['inv_resgate', 'inv_amortizacao'], CAT_P = ['inv_rendimento', 'inv_juros', 'inv_dividendo', 'inv_jcp'], CAT_T = ['inv_ir', 'inv_iof', 'inv_taxa'];
const MESES_L = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const ymDe = (iso) => String(iso).slice(0, 7);
const fimDoMes = (ym) => { const [y, m] = ym.split('-').map(Number); const f = `${ym}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}`; return f > hoje() ? hoje() : f; };
const diasNoMes = (ym) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const INFO_IND = {
    sempre: ['Sempre visíveis', 'No ano, Últimos 12 meses e Desde o início não dependem do filtro: rentabilidade e ganho bruto de cada período, encadeando os meses.'],
    saldo_ini: ['Saldo inicial', 'Quanto a aplicação valia no último dia antes do período.'],
    aplic: ['Aplicações', 'Dinheiro novo que você colocou no período. Aumenta o saldo, mas não é ganho: por isso fica fora do rendimento.'],
    resg: ['Resgates', 'Valor bruto que você tirou da aplicação no período (antes de IR, IOF e taxas), mais amortizações. Diminui o saldo, mas não é perda.'],
    valoriz: ['Valorização', 'Quanto o saldo mudou só pelo mercado: saldo final − saldo inicial − aplicações + resgates.'],
    rend: ['Rendimentos pagos', 'Juros, cupons, dividendos, JCP e rendimentos que caíram no seu caixa no período, pelo valor bruto. São ganho, mesmo tendo saído da aplicação.'],
    saldo_fim: ['Saldo final', 'Quanto a aplicação valia no último dia do período (último valor informado; mês sem valor repete o anterior).'],
    ganho: ['Ganho bruto', 'Valorização + rendimentos pagos: o que o dinheiro rendeu no período, antes de impostos e taxas.'],
    imp: ['Impostos e taxas', 'IR e IOF retidos nos resgates e nos rendimentos, e taxas lançadas (custódia, corretagem, administração cobrada à parte).'],
    liq: ['Ganho líquido', 'Ganho bruto − impostos e taxas: o que de fato ficou para você.'],
    rent: ['Rentabilidade', 'Ganho bruto ÷ capital médio do período. O capital médio pesa cada aplicação e resgate pelos dias em que ficou investido (método de Dietz modificado). Em mais de um mês, as rentabilidades mensais são encadeadas, como fazem corretoras e fundos — assim dinheiro novo não vira rendimento.'],
    rent_liq: ['Rentabilidade líquida', 'O mesmo cálculo com o ganho líquido (depois de IR, IOF e taxas).'],
    cdi: ['CDI no período', 'O CDI acumulado nos mesmos meses (Banco Central, série 4391). O mês corrente entra até o último dia divulgado.'],
    pct_cdi: ['% do CDI', 'Rentabilidade ÷ CDI do período. 100% é render igual ao CDI; um CDB de 110% do CDI tende a ficar perto de 110%.'],
    tir: ['TIR', 'Taxa interna de retorno: a taxa que iguala o dinheiro que saiu (aplicações, impostos e taxas) ao que entrou (resgates, proventos) e ao valor de hoje, cada um na sua data. No período, o valor do início conta como aplicado no primeiro dia. Ao ano; ao mês é a mesma taxa em meses. Diferente da rentabilidade, pesa quanto tempo cada real ficou aplicado.'],
    real: ['Acima do IPCA', 'Ganho real: (1 + rentabilidade) ÷ (1 + IPCA do período) − 1. IPCA do Banco Central (série 433); mês ainda sem IPCA divulgado fica de fora.'],
};
async function dadosIndicadores(ids) {
    if (!ids.length) return { meses: [] };
    const [{ data: rows, error: e1 }, hist, { data: lanc, error: e2 }] = await Promise.all([
        db().from('contratos').select('id, inicio, fim, status, tipo_contrato, dados_modelo').in('id', ids),
        historicoValores(ids),
        db().from('lancamentos').select('contrato_id, categoria, valor, data_pagamento, vencimento, competencia, status').in('contrato_id', ids).eq('status', 'realizado'),
    ]);
    // v1.11.0 — posição inicial de renda variável (sem lançamento no caixa) entra como aplicação pelo custo, senão vira ganho (= F31)
    let posIni = [];
    try {
        const { data: ev } = await db().from('investimento_eventos').select('contrato_id, data, quantidade, preco_unitario, taxas, valor')
            .in('contrato_id', ids).eq('tipo', 'posicao_inicial').eq('situacao', 'realizado');
        posIni = (ev || []).map(e => ({ c: e.contrato_id, cat: 'inv_aplicacao', v: Number(e.valor ?? (Number(e.quantidade || 0) * Number(e.preco_unitario || 0) + Number(e.taxas || 0))), d: String(e.data).slice(0, 10) }));
    } catch (e) { console.warn('[investimentos] posição inicial:', e?.message || e); }
    // v1.5.0 — I3a: CDI e IPCA do mês (indicador_valores) para comparar no período
    const idx = { cdi: {}, ipca: {} };
    try {
        const { data: ser } = await db().from('indicador_series').select('id, codigo').in('codigo', ['cdi', 'ipca']);
        const porId = Object.fromEntries((ser || []).map(x => [x.id, x.codigo]));
        if ((ser || []).length) {
            const { data: vals } = await db().from('indicador_valores').select('serie_id, competencia, valor').in('serie_id', Object.keys(porId));
            (vals || []).forEach(v => { idx[porId[v.serie_id]][String(v.competencia).slice(0, 7)] = Number(v.valor) / 100; });
        }
    } catch (e) { console.warn('[investimentos] índices:', e?.message || e); }
    if (e1) throw e1; if (e2) throw e2;
    const apl = (rows || []).map(c => ({ ...c, st: String(c.status || '').toLowerCase() }));
    const ini = apl.map(c => String(c.inicio || hoje()).slice(0, 7)).sort()[0] || ymDe(hoje());
    const meses = [];
    for (let [y, m] = ini.split('-').map(Number); `${y}-${String(m).padStart(2, '0')}` <= ymDe(hoje()); m === 12 ? (y++, m = 1) : m++) meses.push(`${y}-${String(m).padStart(2, '0')}`);
    const rv = await rvPorMes(apl);   // v1.24.0
    const valorEm = (c, ym) => {
        const fim = fimDoMes(ym);
        if (String(c.inicio || '') > fim) return 0;
        if ((c.st === 'encerrado' || c.st === 'finalizado') && c.fim && String(c.fim).slice(0, 10) <= fim) return 0;
        const ult = hist.filter(h => h.contrato_id === c.id && h.data_base <= fim).sort((a, b) => a.data_base.localeCompare(b.data_base)).pop();
        if (rv[c.id]) return rv[c.id](fim, ult);   // v1.24.0 — ação e FII: quantidade do mês × fechamento do mês
        return ult ? ult.valor : 0;
    };
    const fluxos = (lanc || []).map(l => ({ c: l.contrato_id, cat: l.categoria, v: Number(l.valor || 0), d: String(l.data_pagamento || l.vencimento || l.competencia).slice(0, 10) })).concat(posIni);
    const mm = meses.map((k, i) => {
        let V0 = 0, V1 = 0, A = 0, R = 0, P = 0, T = 0, cap = 0;
        apl.forEach(c => {
            const v0 = i ? valorEm(c, meses[i - 1]) : 0, v1 = valorEm(c, k);
            let capC = v0;
            fluxos.filter(f => f.c === c.id && f.d.slice(0, 7) === k).forEach(f => {
                const peso = (diasNoMes(k) - Number(f.d.slice(8, 10)) + 1) / diasNoMes(k);
                if (CAT_A.includes(f.cat)) { A += f.v; capC += f.v * peso; }
                else if (CAT_R.includes(f.cat)) { R += f.v; capC -= f.v * peso; }
                else if (CAT_P.includes(f.cat)) { P += f.v; capC -= f.v * peso; }
                else if (CAT_T.includes(f.cat)) T += f.v;
            });
            V0 += v0; V1 += v1; cap += Math.max(capC, 0);
        });
        const ganho = V1 - V0 - A + R + P, liq = ganho - T;
        return { k, V0, V1, A, R, P, T, ganho, liq, cap, r: cap > 0 ? ganho / cap : 0, rl: cap > 0 ? liq / cap : 0 };
    });
    return { meses: mm, idx, fluxos, apl, valorEm }; // v1.13.0 — fluxos e valorEm para a TIR
}
// v1.24.0 — renda variável mês a mês: posição (quantidade e custo) em cada data pelos eventos, na mesma ordem e conta da
// fn_rv_calcular_interno, e o fechamento do mês pela investimento_cotacoes. Devolve, por contrato, (fim, valorGuardado) => valor.
async function rvPorMes(apl) {
    const rvs = apl.filter(c => String(c.tipo_contrato || '').startsWith('inv_rv_') && c.dados_modelo?.ticker);
    if (!rvs.length) return {};
    try {
        const ids = rvs.map(c => c.id), cods = [...new Set(rvs.map(c => String(c.dados_modelo.ticker).toUpperCase().trim()))];
        const grupos = []; for (let i = 0; i < cods.length; i += 3) grupos.push(cods.slice(i, i + 3));   // o banco devolve até 1000 linhas por leitura (≈ 300 por código por ano)
        const [{ data: ev, error: e1 }, ...cs] = await Promise.all([
            db().from('investimento_eventos').select('contrato_id, tipo, data, quantidade, preco_unitario, fator, taxas, valor, criado_em, id')
                .in('contrato_id', ids).eq('situacao', 'realizado'),
            ...grupos.map(g => db().from('investimento_cotacoes').select('codigo, data, preco').in('codigo', g).order('data', { ascending: true })),
        ]);
        if (e1) throw e1;
        const cot = cs.flatMap(r => { if (r.error) throw r.error; return r.data || []; });
        const precos = {}; (cot || []).forEach(x => { (precos[x.codigo] = precos[x.codigo] || []).push([String(x.data).slice(0, 10), Number(x.preco)]); });
        const out = {};
        rvs.forEach(c => {
            const lista = (ev || []).filter(e => e.contrato_id === c.id).sort((a, b) => String(a.data).localeCompare(String(b.data))
                || ((b.tipo === 'posicao_inicial') - (a.tipo === 'posicao_inicial')) || String(a.criado_em).localeCompare(String(b.criado_em)) || String(a.id).localeCompare(String(b.id)));
            let q = 0, custo = 0; const pos = [];   // [data, q, custo] depois de cada evento
            lista.forEach(e => {
                const qt = Number(e.quantidade || 0), pr = Number(e.preco_unitario || 0), tx = Number(e.taxas || 0), pm = q > 0 ? custo / q : 0;
                if (e.tipo === 'posicao_inicial') { q = qt; custo = qt * pr + tx; }
                else if (e.tipo === 'compra' || e.tipo === 'subscricao') { custo += qt * pr + tx; q += qt; }
                else if (e.tipo === 'venda') { if (qt > q) { q = 0; custo = 0; } else { custo -= qt * pm; q -= qt; if (q === 0) custo = 0; } }
                else if (e.tipo === 'bonificacao') { const add = e.quantidade != null ? qt : (e.fator != null ? Math.trunc(q * Number(e.fator) / 100) : 0); custo += add * pr; q += add; }
                else if (e.tipo === 'desdobramento') q = q * Number(e.fator || 1);
                else if (e.tipo === 'grupamento') q = q / Number(e.fator || 1);
                else if (e.tipo === 'amortizacao') custo = Math.max(custo - Number(e.valor || 0), 0);
                else if (e.tipo === 'ajuste_pm') custo = q * (e.preco_unitario != null ? pr : pm);
                pos.push([String(e.data).slice(0, 10), q, custo]);
            });
            const p = precos[String(c.dados_modelo.ticker).toUpperCase().trim()] || [];
            out[c.id] = (fim, guardado) => {
                const at = pos.filter(x => x[0] <= fim).pop(); if (!at || !(at[1] > 0)) return 0;
                const lim = new Date(Date.parse(fim + 'T12:00:00Z') - 10 * 864e5).toISOString().slice(0, 10), ate = fim < hoje() ? fim : hoje();
                const px = p.filter(x => x[0] <= ate && x[0] >= lim).pop();
                if (px) return at[1] * px[1];
                if (guardado && guardado.data_base.slice(0, 7) === fim.slice(0, 7)) return guardado.valor;
                return at[2];   // sem cotação no mês: vale o custo (sem salto)
            };
        });
        return out;
    } catch (e) { console.warn('[investimentos] renda variável por mês:', e?.message || e); return {}; }
}
// v1.13.0 — TIR (taxa interna de retorno) ao ano, pelos dias corridos; null quando não há saída e entrada
function tirAnual(fl) {
    const f = fl.filter(x => Math.abs(x.v) > 0.004).sort((a, b) => a.d.localeCompare(b.d));
    if (f.length < 2 || !f.some(x => x.v < 0) || !f.some(x => x.v > 0)) return null;
    const t0 = Date.parse(f[0].d);
    const vpl = (r) => f.reduce((s, x) => s + x.v / Math.pow(1 + r, (Date.parse(x.d) - t0) / 864e5 / 365), 0);
    let lo = -0.9999, hi = 10, flo = vpl(lo), fhi = vpl(hi);
    if (!isFinite(flo) || !isFinite(fhi) || flo * fhi > 0) return null;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2, fm = vpl(m); if (Math.abs(fm) < 1e-6) return m; if (flo * fm < 0) { hi = m; fhi = fm; } else { lo = m; flo = fm; } }
    return (lo + hi) / 2;
}
function tirPeriodo(d, de, ate) {
    if (!d.fluxos || !d.apl) return null;
    const desdeInicio = de <= '0000-99';
    const ini = desdeInicio ? '0000-01-01' : `${de}-01`, fim = fimDoMes(ate);
    const fl = [];
    if (!desdeInicio) {
        const [y, m] = de.split('-').map(Number), ant = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
        const v0 = d.apl.reduce((t, c) => t + d.valorEm(c, ant), 0);
        if (v0 > 0) fl.push({ d: ini, v: -v0 });
    }
    d.fluxos.filter(f => f.d >= ini && f.d <= fim).forEach(f => {
        if (CAT_A.includes(f.cat) || CAT_T.includes(f.cat)) fl.push({ d: f.d, v: -f.v });
        else if (CAT_R.includes(f.cat) || CAT_P.includes(f.cat)) fl.push({ d: f.d, v: f.v });
    });
    const v1 = d.apl.reduce((t, c) => t + d.valorEm(c, ate), 0);
    if (v1 > 0) fl.push({ d: fim, v: v1 });
    const a = tirAnual(fl);
    return a == null ? null : { a, m: Math.pow(1 + a, 1 / 12) - 1 };
}
function periodo(d, de, ate) {
    const mm = d.meses.filter(x => x.k >= de && x.k <= ate);
    if (!mm.length) return null;
    const soma = (c) => mm.reduce((s, x) => s + x[c], 0);
    const enc = (c) => mm.reduce((s, x) => s * (1 + x[c]), 1) - 1;
    // v1.5.0 — I3a: CDI e IPCA acumulados nos mesmos meses (null quando falta algum mês)
    const acum = (serie) => { let f = 1; for (const x of mm) { const v = d.idx?.[serie]?.[x.k]; if (v == null) return null; f *= 1 + v; } return f - 1; };
    const ipcaMeses = mm.filter(x => d.idx?.ipca?.[x.k] != null);
    const ipca = ipcaMeses.length ? ipcaMeses.reduce((f, x) => f * (1 + d.idx.ipca[x.k]), 1) - 1 : null;
    return { V0: mm[0].V0, V1: mm[mm.length - 1].V1, A: soma('A'), R: soma('R'), P: soma('P'), T: soma('T'), ganho: soma('ganho'), liq: soma('liq'), r: enc('r'), rl: enc('rl'), meses: mm.length,
        cdi: acum('cdi'), ipca, tir: tirPeriodo(d, de, ate) };
}
const pctS = (v) => `${v < 0 ? '−' : v > 0 ? '+' : ''}${Math.abs(v * 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
const kmil = (v) => { const a = Math.abs(v) / 1000; return (v < -0.004 ? '−' : '') + (a >= 10 ? Math.round(a).toLocaleString('pt-BR') : a.toLocaleString('pt-BR', { maximumFractionDigits: 1 })); };
const moedaS = (v) => `${v < 0 ? '−' : ''}${moeda(Math.abs(v))}`;
function desenharIndicadores(card, d, ano, sel, porAplicacao) {
    if (!card) return;
    const agora = ymDe(hoje()), anoAtual = Number(agora.slice(0, 4));
    const ultimoAno = ano === anoAtual ? agora : `${ano}-12`;
    const [de, ate, rotP] = sel === null || sel === undefined ? [`${ano}-01`, ultimoAno, `${ano}${ano === anoAtual ? ' até ' + MESES_L[Number(agora.slice(5)) - 1].toLowerCase() : ''}`]
        : [`${ano}-${String(sel + 1).padStart(2, '0')}`, `${ano}-${String(sel + 1).padStart(2, '0')}`, `${MESES_L[sel]} de ${ano}`];
    const r = periodo(d, de, ate);
    const a12 = (() => { const [y, m] = agora.split('-').map(Number); const dd = new Date(y, m - 12, 1); return `${dd.getFullYear()}-${String(dd.getMonth() + 1).padStart(2, '0')}`; })();
    const fixo = (rot, x) => `<div class="rz-ind-fixo"><small>${esc(rot)}</small><b class="${x && x.r >= 0 ? 'rz-in' : ''}">${x ? pctS(x.r) : '—'}</b><span>${x ? esc(moedaS(x.ganho).replace(/,\d\d$/, '')) : ''}</span></div>`;
    const linha = (k, val, destaque, cls = '') => `<div class="rz-ind${destaque ? ' rz-ind-dest' : ''}"><span>${esc(INFO_IND[k][0])} ${infoInd(k)}</span><b class="${cls}">${esc(val)}</b></div>`;
    const valoriz = r ? r.ganho - r.P : 0;
    card.innerHTML = `<div class="rz-card-h"><h3>Indicadores</h3>${infoInd('sempre')}</div>
        <div class="rz-ind-fixos">${fixo('No ano', periodo(d, `${anoAtual}-01`, agora))}${fixo('12 meses', periodo(d, a12 > agora ? agora : a12, agora))}${fixo('Desde o início', periodo(d, '0000-00', agora))}</div>
        ${(() => { const t = periodo(d, '0000-00', agora)?.tir; return t ? `<p class="rz-desc">TIR desde o início: <b>${esc(pctS(t.a))} ao ano</b> (${esc(pctS(t.m))} ao mês) ${infoInd('tir')}</p>` : ''; })()}
        <div class="rz-card-h"><h3>${esc(rotP)}</h3><span class="rz-sub">filtro do Financeiro</span></div>
        ${r ? [linha('saldo_ini', moeda(r.V0)), linha('aplic', '+' + moeda(r.A)), linha('resg', '−' + moeda(r.R)), linha('valoriz', (valoriz >= 0 ? '+' : '') + moedaS(valoriz)),
            linha('rend', '+' + moeda(r.P)), linha('saldo_fim', moeda(r.V1)), linha('ganho', moedaS(r.ganho), true, r.ganho >= 0 ? 'rz-in' : ''), linha('imp', '−' + moeda(r.T)),
            linha('liq', moedaS(r.liq), true, r.liq >= 0 ? 'rz-in' : ''), linha('rent', pctS(r.r), true, r.r >= 0 ? 'rz-in' : ''), linha('rent_liq', pctS(r.rl), false, r.rl >= 0 ? 'rz-in' : ''),
            linha('tir', r.tir ? `${pctS(r.tir.a)} a.a. · ${pctS(r.tir.m)} a.m.` : '—', true, r.tir && r.tir.a >= 0 ? 'rz-in' : '')].join('')
            + comparar(r) : '<p class="rz-desc">Sem valores no período.</p>'}
        ${porAplicacao ? porAplicacao(de, ate, rotP) : ''}`;
    card.querySelectorAll('[data-ind-info]').forEach(b => b.addEventListener('click', (ev) => {
        ev.stopPropagation(); const k = b.dataset.indInfo;
        if (k === 'sempre') { if (typeof rzAviso === 'function') rzAviso({ titulo: 'Sobre os indicadores', linhas: Object.values(INFO_IND).map(([t, x]) => `${t}: ${x}`) }); return; }
        aviso(INFO_IND[k][0], INFO_IND[k][1]);
    }));
    icones();
}
// v1.5.0 — I3a: comparar com o CDI e o IPCA do mesmo período
function comparar(r) {
    const linha = (k, val, cls = '') => `<div class="rz-ind"><span>${esc(INFO_IND[k][0])} ${infoInd(k)}</span><b class="${cls}">${esc(val)}</b></div>`;
    const out = [];
    if (r.cdi != null) {
        out.push(linha('cdi', pctS(r.cdi)));
        if (r.cdi > 0) out.push(linha('pct_cdi', `${Math.round(r.r / r.cdi * 100).toLocaleString('pt-BR')}%`, r.r >= r.cdi ? 'rz-in' : ''));
    }
    if (r.ipca != null) { const real = (1 + r.r) / (1 + r.ipca) - 1; out.push(linha('real', pctS(real), real >= 0 ? 'rz-in' : '')); }
    return out.length ? `<div class="rz-group">Comparação</div>${out.join('')}` : '';
}
const infoInd = (k) => `<button type="button" class="rz-i" data-ind-info="${k}" aria-label="O que é ${esc(INFO_IND[k][0])}?"><svg data-lucide="info"></svg></button>`;
function registrarFinanceiro(finId, d, card, porAplicacao, tipos = null) {
    window.__rzFinInvest = window.__rzFinInvest || {};
    window.__rzFinInvest[finId] = {
        // v1.13.0 — filtro por tipo de aplicação (só na conta, com mais de um tipo): chips e o filtro da lista do Financeiro
        chipTipos: tipos && tipos.lista.length > 1 ? () => `<div class="rz-chips" style="margin:2px 0 10px">${[['', 'Todos']].concat(tipos.lista.map(t => [t, nomeTipo(t)])).map(([k, n]) =>
            `<button type="button" class="rz-chip${(k ? tipos.sel?.has(k) : !tipos.sel) ? ' rz-on' : ''}" data-fc-inv-tipo="${esc(k)}">${esc(n)}</button>`).join('')}</div>` : null,
        aoTipo: tipos ? (k) => tipos.alternar(k) : null,
        filtrar: tipos?.sel ? (i) => !!i.contratoId && tipos.ids.has(i.contratoId) : null,
        serie: (ano) => MES_CURTO.map((_, m) => d.meses.find(x => x.k === `${ano}-${String(m + 1).padStart(2, '0')}`)?.ganho || 0),
        titulo: (ano, serie, mesHoje) => {
            const viv = serie.slice(0, mesHoje + 1); if (!viv.length || viv.every(v => Math.abs(v) < 0.5)) return `Nenhum ganho registrado em ${ano}`;
            const acum = viv.reduce((t, v) => t + v, 0), melhor = viv.indexOf(Math.max(...viv));
            return `Ganho de R$ ${kmil(acum)} mil em ${ano}${mesHoje < 11 ? ' até ' + MES_CURTO[mesHoje] : ''}; ${MESES_L[melhor].toLowerCase()} foi o melhor mês`;
        },
        aoFiltrar: (ano, sel) => desenharIndicadores(card(), d, ano, sel, porAplicacao),
    };
}
async function prepararIndicadores(ids, finId, cardId, tipos = null) {
    const d = await dadosIndicadores(ids);
    registrarFinanceiro(finId, d, () => document.getElementById(cardId), undefined, tipos);
    desenharIndicadores(document.getElementById(cardId), d, new Date().getFullYear(), new Date().getMonth());
    try { (await import('./financeiro.js')).rzFinRedesenhar(finId); } catch (e) { console.warn('[investimentos] financeiro:', e?.message || e); }
}
// H — conta: os mesmos indicadores somando as aplicações (v1.8.0: sem a tabela por aplicação)
export async function montarIndicadoresConta(a, finId, cardId) {
    const card = document.getElementById(cardId); if (card) card.innerHTML = sk(3);
    await tiposAplicacao().catch(() => []);
    const apl = await aplicacoesDaConta(a.id);
    if (!apl.length) { if (card) card.innerHTML = '<div class="rz-card-h"><h3>Indicadores</h3></div><p class="rz-desc">Nenhuma aplicação nesta conta ainda.</p>'; return; }
    // v1.8.0 — P3 (Nicola 29/11 15:44): sem a lista "Por aplicação"; o retorno de cada aplicação fica no chip Financeiro dela
    // v1.13.0 — tipos escolhidos nos chips do Financeiro (vale enquanto a tela está aberta)
    const lista = [...new Set(apl.map(c => c.tipo_contrato))].sort((x, y) => nomeTipo(x).localeCompare(nomeTipo(y), 'pt-BR'));
    let sel = tiposConta.get(a.id) || null;
    if (sel) { sel = new Set([...sel].filter(t => lista.includes(t))); if (!sel.size) sel = null; }
    const escolhidas = apl.filter(c => !sel || sel.has(c.tipo_contrato));
    const tipos = { lista, sel, ids: new Set(escolhidas.map(c => c.id)), alternar: (k) => {
        let n = k ? new Set(sel || []) : null;
        if (n) { n.has(k) ? n.delete(k) : n.add(k); if (!n.size || n.size === lista.length) n = null; }
        tiposConta.set(a.id, n); montarIndicadoresConta(a, finId, cardId);
    } };
    await prepararIndicadores(escolhidas.map(c => c.id), finId, cardId, tipos);
}

const MES_CURTO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mesAno = (iso) => { const [y, m] = String(iso || '').slice(0, 7).split('-'); return y && m ? `${MES_CURTO[Number(m) - 1]}/${y}` : '—'; };
async function montarOcorrenciasAplicacao(con) {
    const card = document.getElementById('fc-card-apl-oc'); if (!card) return;
    const { data: itens, error: e1 } = await db().from('cofre_itens_controle').select('id, titulo, frequencia_intervalo, frequencia_unidade, ativo, subtipo_id, data_fim').eq('contrato_id', con.id);
    if (e1) throw e1;
    const porItem = Object.fromEntries((itens || []).map(i => [i.id, i]));
    let oc = [];
    if ((itens || []).length) {
        const { data, error } = await db().from('cofre_ocorrencias_controle').select('id, item_controle_id, status_execucao, data_prevista_atual, valor_real, valor_previsto, descricao, origem, tratado_em, tratamento_descricao')
            .in('item_controle_id', Object.keys(porItem)).neq('status_execucao', 'cancelado');
        if (error) throw error;
        oc = data || [];
    }
    const UN = { dia: 'dia', semana: 'semana', mes: 'mês', ano: 'ano' };
    const freq = (i) => (i.frequencia_intervalo ? (i.frequencia_intervalo > 1 ? `a cada ${i.frequencia_intervalo} ${UN[i.frequencia_unidade] || i.frequencia_unidade}` : `todo ${UN[i.frequencia_unidade] || i.frequencia_unidade}`) : 'uma vez');
    const vivos = (itens || []).filter(i => i.ativo);
    const subt = vivos.map(i => `${i.titulo} · ${freq(i)}`).join(' · ');
    const abertas = oc.filter(o => o.status_execucao === 'aberto').sort((a, b) => String(a.data_prevista_atual).localeCompare(String(b.data_prevista_atual)));
    const feitas = oc.filter(o => o.status_execucao !== 'aberto').sort((a, b) => String(b.data_prevista_atual).localeCompare(String(a.data_prevista_atual)));
    const lista = [...abertas, ...feitas].slice(0, 12);
    const ehAporte = (o) => /aporte/i.test(porItem[o.item_controle_id]?.titulo || '');
    const ehCupom = (o) => /cupom/i.test(porItem[o.item_controle_id]?.titulo || ''); // v1.17.0 — A2
    const ehProvento = (o) => /provento/i.test(porItem[o.item_controle_id]?.titulo || ''); // v1.18.0 — F56
    const linha = (o) => {
        const it = porItem[o.item_controle_id] || {}, aberta = o.status_execucao === 'aberto';
        const sub = aberta ? `${mesAno(o.data_prevista_atual)} · a fazer até ${dataBR(o.data_prevista_atual)}`
            : `${mesAno(o.data_prevista_atual)} · ${dataBR(o.data_prevista_atual)} · ${ORIGEM_ROT[o.origem] || 'Informado'}`;
        return `<div class="rz-row rz-link" data-apl-oc="${o.id}"><div class="rz-ic"><i data-lucide="${ehAporte(o) || ehCupom(o) || ehProvento(o) ? 'coins' : 'refresh-cw'}"></i></div>
            <div class="rz-tx"><b>${esc(it.titulo || 'Ocorrência')}</b><span>${esc(sub)}</span></div>
            <div class="rz-rt">${o.valor_real != null ? `<b>${esc(moeda(o.valor_real))}</b>` : ''}${aberta ? '<span class="rz-st rz-warn">Em aberto</span>' : ''}</div><i data-lucide="chevron-right" class="rz-chev"></i></div>`;
    };
    card.innerHTML = `<div class="rz-card-h"><h3>Ocorrências</h3>${subt ? `<span class="rz-sub">${esc(subt)}</span>` : ''}</div>
        ${lista.length ? lista.map(linha).join('') : '<div class="rz-empty"><div class="rz-ic"><i data-lucide="calendar-check"></i></div><p>Nada registrado ainda.</p></div>'}`;
    card.querySelectorAll('[data-apl-oc]').forEach(r => r.addEventListener('click', () => {
        const o = oc.find(x => x.id === r.dataset.aplOc); if (!o) return;
        if (o.status_execucao === 'aberto' && ehProvento(o)) { abrirFormRendimento(con, con.tipoContrato === 'inv_rv_fii' ? 'rendimento' : 'dividendo', null, { ...o, item: porItem[o.item_controle_id], provento: true }); return; }
        if (o.status_execucao === 'aberto') { if (ehCupom(o)) abrirFormRendimento(con, 'juros', null, { ...o, item: porItem[o.item_controle_id] }); else if (ehAporte(o)) abrirFormAporte(con); else abrirInformarValor(con, o.data_prevista_atual); return; }
        const it = porItem[o.item_controle_id] || {};
        if (o.valor_real != null && !ehAporte(o) && !ehCupom(o) && !ehProvento(o)) { tocarValor(con, { data: o.data_prevista_atual, valor: o.valor_real, origem: o.origem, obs: o.tratamento_descricao }); return; }
        const linhas = [`${mesAno(o.data_prevista_atual)} · ${dataBR(o.data_prevista_atual)}`, o.valor_real != null ? `Valor: ${moeda(o.valor_real)}` : '', `Origem: ${ORIGEM_ROT[o.origem] || 'Informado'}`, o.tratamento_descricao || ''].filter(Boolean);
        if (typeof rzAviso === 'function') rzAviso({ titulo: it.titulo || 'Ocorrência', linhas }); else toast(linhas.join(' · '));
    }));
    icones();
}
async function montarPartesAplicacao(con) {
    const card = document.getElementById('fc-card-apl-partes'); if (!card) return;
    const { data, error } = await db().from('partes_papeis').select('papel, parte_id, partes(nome, documento)').eq('entidade_tipo', 'contrato').eq('entidade_id', con.id).eq('ativo', true);
    if (error) throw error;
    const ROT = { emissor: 'Emissor', instituicao: 'Instituição financeira' };
    const l = (data || []);
    card.innerHTML = `<div class="rz-card-h"><h3>Partes</h3></div>
        ${l.length ? l.map(p => `<div class="rz-row"><div class="rz-ic"><i data-lucide="landmark"></i></div><div class="rz-tx"><b>${esc(p.partes?.nome || '—')}</b><span>${esc([ROT[p.papel] || p.papel, p.partes?.documento].filter(Boolean).join(' · '))}</span></div></div>`).join('')
            : `<p class="rz-desc">${esc(con.dadosModelo?.emissor_nome ? 'Emissor: ' + con.dadosModelo.emissor_nome + ' (sem cadastro em Partes).' : 'Nenhuma parte.')}</p>`}`;
    icones();
}
async function reabrirFicha(id) {
    if (typeof window.abrirFichaContrato === 'function') { await recarregarContratosApp(); window.abrirFichaContrato(id); }
}

// ---------------------------------------------------------------------------------------------------- Bancos · CNPJ (v1.23.0, F47 v2)
async function rotinaBancosItem(clienteId) {
    const { data } = await db().from('cofre_itens_controle').select('id, cofre_controle_subtipos!inner(codigo)')
        .eq('cliente_id', clienteId).eq('tipo', 'rotina').eq('ativo', true).eq('cofre_controle_subtipos.codigo', 'cnpj_bancos').limit(1);
    return (data || [])[0]?.id || null;
}
export async function abrirBancosCnpj() {
    const clienteId = typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : window.CLIENTE_ID_SUPABASE;
    const abrirSheet = window.abrirSheet, cab = window.rzSheetCabecalho;
    if (!clienteId || typeof abrirSheet !== 'function' || typeof cab !== 'function') return;
    const sheet = abrirSheet(cab('Bancos', 'CNPJ pela lista do Banco Central') + `<div class="rz-sh-b"><div data-bc-corpo>${typeof rzSk === 'function' ? rzSk('linhas', 5) : ''}</div></div>`, { empilhar: true });
    icones();
    let r, lista;
    try {
        const { data: l, error: el } = await db().functions.invoke('cotacoes-captura', { body: { modo: 'bancos_lista' } });
        if (el || !l?.ok) throw new Error(l?.erro || 'Não consegui baixar a lista oficial de bancos agora.');
        lista = l.bancos;
        const { data, error } = await db().rpc('fn_bancos_cnpj_completar', { p_cliente_id: clienteId, p_lista: lista, p_simular: true });
        if (error) throw error;
        r = data || {};
    } catch (e) {
        const c = sheet.querySelector('[data-bc-corpo]');
        if (c) c.innerHTML = `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="alert-circle"></svg></div><p>${esc(e?.message || e)}</p></div></div>`;
        icones(); return;
    }
    const bancos = r.bancos || [];
    const por = (s) => bancos.filter(b => b.situacao === s);
    const prop = por('proposto'), esc2 = por('escolher'), com = por('com_cnpj'), sem = por('sem_correspondencia'), auto = r.preenchidos_sozinho || [];
    const linha = (ic, ti, tx, dir = '') => `<div class="rz-row"><div class="rz-ic"><svg data-lucide="${ic}"></svg></div><div class="rz-tx"><b>${esc(ti)}</b><span>${esc(tx)}</span></div>${dir}</div>`;
    const bloco = (titulo, corpo) => corpo ? `<div class="rz-card rz-list" style="margin-top:10px"><div class="rz-card-h"><h3>${esc(titulo)}</h3></div>${corpo}</div>` : '';
    const html = `
      <div class="rz-card rz-list"><div class="rz-row"><div class="rz-tx"><b>Atualizar sozinho os bancos novos</b>
        <span>Todo mês, só quando o nome bate com um só banco da lista oficial. O que mudar aparece aqui.</span></div>
        <button type="button" role="switch" class="rz-switch" data-bc-rotina aria-checked="${r.rotina_ligada ? 'true' : 'false'}" aria-label="Atualizar sozinho os bancos novos"></button></div></div>
      ${bloco(`Para conferir · ${prop.length}`, prop.map(b => `<label class="rz-row" style="cursor:pointer"><input type="checkbox" data-bc-ok="${b.parte_id}" data-bc-ispb="${esc(b.proposto.ispb)}" data-bc-banco="${esc(b.proposto.nome)}" checked style="width:20px;height:20px;flex:none;accent-color:var(--pine)">
          <div class="rz-tx"><b>${esc(b.nome)}</b><span>${esc(b.proposto.cnpj)} · ${esc(b.proposto.nome)}</span></div></label>`).join(''))}
      ${bloco(`Escolha o banco · ${esc2.length}`, esc2.map(b => `<div class="rz-f" style="padding:8px 4px"><label for="bc-${b.parte_id}">${esc(b.nome)}</label>
          <select id="bc-${b.parte_id}" data-bc-esc="${b.parte_id}"><option value="">Nenhum destes</option>${(b.opcoes || []).map(o => `<option value="${esc(o.ispb)}">${esc(o.nome)}</option>`).join('')}</select></div>`).join(''))}
      ${bloco(`Sem correspondência · ${sem.length}`, sem.map(b => linha('alert-circle', b.nome, 'Não está na lista do Banco Central')).join(''))}
      ${bloco(`Preenchidos sozinho · ${auto.length}`, auto.map(a => linha('sparkles', a.nome, `${a.cnpj} · ${dataBR(a.em)}`)).join(''))}
      ${bloco(`Já com CNPJ · ${com.length}`, com.map(b => linha('check-circle-2', b.nome, b.documento)).join(''))}`;
    const c = sheet.querySelector('[data-bc-corpo]'); if (c) c.innerHTML = html;
    sheet.querySelector('.rz-sh-f')?.remove();
    if (prop.length || esc2.length) sheet.insertAdjacentHTML('beforeend', `<div class="rz-sh-f"><button type="button" class="rz-btn rz-btn-2" data-bc="fechar">Agora não</button>
        <button type="button" class="rz-btn rz-btn-1" data-bc="gravar">Gravar CNPJ</button></div>`);
    icones();
    sheet.querySelector('[data-bc-rotina]')?.addEventListener('click', async (ev) => {
        const b = ev.currentTarget, ligar = b.getAttribute('aria-checked') !== 'true'; b.disabled = true;
        try {
            if (ligar) { const { error } = await db().rpc('fn_rotina_empresa_ligar', { p_cliente_id: clienteId, p_subtipo_codigo: 'cnpj_bancos' }); if (error) throw error; }
            else { const id = await rotinaBancosItem(clienteId); if (id) { const { error } = await db().rpc('fn_rotina_empresa_desligar', { p_item_id: id, p_motivo: 'tela Bancos' }); if (error) throw error; } }
            b.setAttribute('aria-checked', ligar ? 'true' : 'false');
            toast(ligar ? 'Atualização automática ligada' : 'Atualização automática desligada');
        } catch (e) { toast(e?.message || 'Não consegui mudar agora.', 'erro'); }
        b.disabled = false;
    });
    sheet.querySelectorAll('[data-bc]').forEach(btn => btn.addEventListener('click', async () => {
        if (btn.dataset.bc === 'fechar') { window.fecharSheet?.(); return; }
        const itens = [...sheet.querySelectorAll('[data-bc-ok]:checked')].map(i => ({ parte_id: i.dataset.bcOk, ispb: i.dataset.bcIspb, banco: i.dataset.bcBanco }));
        sheet.querySelectorAll('[data-bc-esc]').forEach(sl => { if (sl.value) itens.push({ parte_id: sl.dataset.bcEsc, ispb: sl.value, banco: sl.selectedOptions[0]?.textContent || '' }); });
        if (!itens.length) { toast('Nada marcado para gravar.'); return; }
        btn.disabled = true;
        const { data, error } = await db().rpc('fn_bancos_cnpj_completar', { p_cliente_id: clienteId, p_lista: itens, p_simular: false });
        if (error) { btn.disabled = false; toast(error.message || 'Não consegui gravar.', 'erro'); return; }
        window.fecharSheet?.();
        toast(`CNPJ gravado em ${data?.gravados ?? 0} bancos`);
    }));
}
