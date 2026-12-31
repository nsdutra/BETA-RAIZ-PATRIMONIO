// ============================================================================
// financeiro.js — Raiz Patrimônio · Financeiro (Recebimentos · Atrasados · Saídas
//                  · conciliação de extrato · recibo · detalhe do recebimento)
// Versão: 1.130.1 · 31/12/2026
//
// v1.130.1 (31/12/2026, sessão 20261231-1253-holerite-ajustes, demanda 99d623d6; pedido do Nicola 31/12 12:53) — "Holerite" com a marca da Raiz IA em
// Registrar movimento, e também no ⋮ do Financeiro › Importar. Versão anterior: 1.130.0.
//
// v1.130.0 (31/12/2026, sessão 20261231-1202-holerite-importar, demanda 99d623d6; PLANO_EXECUCAO_HOLERITE_IMPORTAR_RAIZ v1.0.0, de acordo do Nicola 31/12 12:14)
// — Financeiro do contrato de trabalho: o líquido do holerite e do 13º desconta a previdência, que é lançada no contrato do plano (antes ficava
// de fora e o líquido saía maior); Registrar movimento ganha "Holerite" (importar PDF, print ou foto). Versão anterior: 1.129.0.
//
// v1.129.0 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; PLANO_EXECUCAO_I_DAS_TELAS_RAIZ v1.0.0, de acordo do Nicola 30/12 11:57)
// — o "i" do status da conciliação vem do banco; "Resumo da conciliação" e "Ver detalhe" ganham ícone próprio: o "i" fica só para explicação. Versão anterior: 1.128.0.
//
// v1.128.0 (26/12/2026, sessão 20261226-1618-cartao-debito-automatico, demanda c4a1f190; de acordo do Nicola 26/12 16:18) — CARTÃO EM DÉBITO
// AUTOMÁTICO (conta_controle.debito_automatico): a fatura mostra "Débito automático em DD/MM" no lugar de "Marcar como paga"; a importação
// não pergunta se já foi paga (entra paga no vencimento quando ele já passou; senão a rotina diária paga no dia). Versão anterior: 1.127.0
//
// v1.127.0 (26/12/2026, sessão 20261226-1511-fatura-cancelamento, demanda 311c9136; de acordo do Nicola 26/12 15:11) — CANCELAMENTO NA FATURA:
// todas as parcelas da mesma compra na mesma fatura e um crédito com o total delas (financeiroCancelamentosFatura). Na importação ficam de
// fora, marcadas ("Não importar essas N linhas"); na fatura já importada, aviso com "Descartar" (mesma exclusão de "Excluir compra",
// registrada com origem cancelamento). Versão anterior: 1.126.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.126.0 … v1.126.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.130.1'; // v-check: lido por ⚙️ › Conta › Versões — manter igual ao header

// v1.17.0 (Fase 1 do wrapper de escrita, rollout Financeiro) — emitirEscrita
// é o evento padrão pra "algo mudou que módulos DE FORA deste arquivo podem
// precisar saber" (ver changelog do topo). aoEscrever usado só pelo listener
// interno registrado em montarAbaFinanceiro(), logo abaixo.
import { emitirEscrita, aoEscrever } from './raiz-eventos.js';
import { carregarBiblioteca } from './nucleo/bibliotecas.js'; // bibliotecas pesadas, sob demanda (dem 6b11c602)
// v1.28.0 (UXR-30, D25) — substitutos dos diálogos nativos (js/raiz-ui.js 1.0.0).
import { rzToast, rzConfirmar, rzAviso, rzEscolher, rzEditarDivisao } from './raiz-ui.js';
import { pessoasRender } from './pessoas-extrato.js'; // v1.96.0 — aba Pessoas (dem 679b2700)
import { conciliacaoPilhasRender } from './conciliacao-pilhas.js'; // v1.97.0 — Conciliação em pilhas (dem 679b2700)
import { resumoRender } from './financeiro-resumo.js'; // v1.99.0 — aba Resumo (dem 679b2700, Onda 3)
import { quadroRender, gruposHtml, naLente, lenteRamos, garantirCatalogo, catalogoPronto } from './financeiro-natureza.js'; // v1.120.0 (dem 6ab1335a)
import { cartaoDescobrir } from './cartao-descobrir.js'; // v1.103.0 — "Descobrir o que é" (dem 1e32c5a1)
import { cobrancaBlocoRender, abrirCobrarWhatsApp } from './cobranca-aviso.js'; // v1.112.0 — bloco Cobrança · v1.113.0 tela Cobrar (dem a32cff71)

/** Ponto de entrada do switchTab (1 chamada por troca de aba; barato). */
// v1.43.0 (etapa 6 · A) — barra digitável de cada aba: o termo mora no campo guardador de sempre.
const FIN_BUSCA = {
    mensal: { guarda: 'men-busca-texto', redesenha: () => renderMensalidades() },
    saidas: { guarda: 'saidas-busca-texto', redesenha: () => renderSaidas() },
    conciliacao: { guarda: 'conc-busca-texto', redesenha: () => renderConciliacaoUnificada() },
    inad: { guarda: 'inad-busca-texto', redesenha: () => renderInadimplencia() },
};
function financeiroLigarBusca(aba) {
    const cfg = FIN_BUSCA[aba]; if (!cfg || typeof rzBuscaInline !== 'function') return;
    const guarda = document.getElementById(cfg.guarda);
    const el = rzBuscaInline('fin-busca-q-' + aba, (v) => { if (guarda) guarda.value = v; cfg.redesenha(); });
    if (el && guarda && document.activeElement !== el && el.value.trim() !== guarda.value) { el.value = guarda.value; el._rzMarcar && el._rzMarcar(); }
}
// Texto ou valor: "nexo", "15500", "15.500,00" — valor compara pelos dígitos (inteiro ou com centavos).
function financeiroTextoBate(termo, campos, valor) {
    if (campos.some(c => (c || '').toString().toLowerCase().includes(termo))) return true;
    const dig = termo.replace(/\D/g, '');
    if (!dig || valor == null || isNaN(Number(valor))) return false;
    const v = Math.abs(Number(valor));
    return String(Math.round(v)).includes(dig) || String(Math.round(v * 100)).includes(dig);
}
// v1.110.0 (D3, Nicola 27/11 22:31) — busca geral (lupa do Hoje e do Resumo): lançamentos e recebimentos do mês aberto no
// Financeiro (sem mês aberto, o mês de hoje), por descrição, locatário ou valor. Tocar abre Saídas ou Recebimentos já filtrado.
export async function buscarLancamentosTexto(termo) {
    const t = String(termo || '').trim().toLowerCase();
    if (t.length < 2 || typeof CLIENTE_ID_SUPABASE === 'undefined' || !CLIENTE_ID_SUPABASE) return [];
    const comp = String(financeiroCompetenciaAtual || financeiroCompetenciaHojeISO()).slice(0, 7) + '-01';
    const [rL, rM] = await Promise.all([
        dbAuth.from('lancamentos').select('id, descricao, valor, direcao, vencimento, data_pagamento').eq('cliente_id', CLIENTE_ID_SUPABASE).eq('competencia', comp).limit(1000),
        dbAuth.from('mensalidades').select('id, valor_confirmado, data_pgto, status, contratos!inner(locatario)').eq('cliente_id', CLIENTE_ID_SUPABASE).eq('competencia', comp).limit(1000),
    ]);
    if (rL.error) throw rL.error;
    const dmy = (d) => (d ? `${String(d).slice(8, 10)}/${String(d).slice(5, 7)}` : '');
    const itens = (rL.data || []).filter(l => financeiroTextoBate(t, [l.descricao], l.valor)).map(l => ({ id: 'l' + l.id, nome: l.descricao || (l.direcao === 'entrada' ? 'Entrada' : 'Saída'),
        sub: [formatarMoedaBR(Math.abs(Number(l.valor || 0))), dmy(l.data_pagamento || l.vencimento)].filter(Boolean).join(' · '),
        icone: l.direcao === 'entrada' ? 'arrow-down-left' : 'arrow-up-right', aba: l.direcao === 'entrada' ? 'mensal' : 'saidas', termo: l.descricao || '', competencia: comp }));
    (rM.error ? [] : (rM.data || [])).filter(m => financeiroTextoBate(t, [m.contratos?.locatario], m.valor_confirmado)).forEach(m => itens.push({ id: 'm' + m.id,
        nome: 'Aluguel · ' + (m.contratos?.locatario || ''), sub: [formatarMoedaBR(Number(m.valor_confirmado || 0)), dmy(m.data_pgto)].filter(Boolean).join(' · '),
        icone: 'arrow-down-left', aba: 'mensal', termo: m.contratos?.locatario || '', competencia: comp }));
    return itens.slice(0, 30);
}
export function abrirLancamentoDaBusca(it) {
    if (!it) return;
    financeiroDefinirCompetencia(it.competencia);
    switchTab(it.aba === 'mensal' ? 'tab-mensal' : 'tab-saidas');
    setTimeout(() => {
        const q = document.getElementById('fin-busca-q-' + it.aba);
        if (q) { q.value = it.termo; q.dispatchEvent(new Event('input', { bubbles: true })); }
        setTimeout(() => { if (typeof rzHdrBuscaSync === 'function') rzHdrBuscaSync(); }, 300);
    }, 400);
}
export function montarAbaFinanceiro(tabId) {
    // v1.30.1 — rotinas podem ter sido ligadas/desligadas em Minha empresa
    // desde a última visita: reverifica nesta entrada (fechamento também).
    financeiroRotinaReverificar = true;
    if (typeof window !== 'undefined') window.__rzFinRotinasEpoca = (window.__rzFinRotinasEpoca || 0) + 1;
    // v1.17.0 (Fase 1 do wrapper de escrita) — assina 1x por boot o evento
    // padrão de escrita pras 4 entidades que este módulo emite (despesa/
    // mensalidade/conciliacao/recibo — ver changelog do topo). Guard por
    // window.* de propósito: montarAbaFinanceiro roda a cada troca de aba,
    // um listener duplicado dispararia o refresh 2x a cada escrita (mesmo
    // cuidado do listener 'ativo' em index.html). Sem um "boot" único e
    // separado neste módulo (é só um objeto de funções soltas, sem classe/
    // inicializador), este é o ponto mais natural: primeira função chamada
    // sempre que a aba Financeiro é aberta. Só redesenha a aba que estiver
    // ATIVA agora — as outras já se resolvem sozinhas ao serem abertas
    // (montarAbaFinanceiro busca de novo a cada entrada).
    if (!window.__rzListenerEscritaFinanceiroLigado) {
        window.__rzListenerEscritaFinanceiroLigado = true;
        aoEscrever('*', (detalhe) => {
            if (!['despesa', 'mensalidade', 'conciliacao', 'recibo', 'receita', 'repasse'].includes(detalhe.entidade)) return;
            if (document.getElementById('tab-resumo')?.classList.contains('active')) { renderResumo(); return; } // v1.99.0
            if (document.getElementById('tab-socios')?.classList.contains('active')) { if (detalhe.entidade !== 'repasse') renderDistribuicao(); return; } // v1.29.0 — a própria tela já recarrega depois de lançar/excluir retirada
            if (document.getElementById('tab-mensal')?.classList.contains('active')) { financeiroRenderCabecalho('mensal'); renderMensalidades(); renderOutrasReceitas(); }
            else if (document.getElementById('tab-inadimplencia')?.classList.contains('active')) { renderInadimplencia(); }
            else if (document.getElementById('tab-saidas')?.classList.contains('active')) { financeiroRenderCabecalho('saidas'); renderSaidas(); }
            else if (document.getElementById('tab-conciliacao')?.classList.contains('active')) { financeiroRenderCabecalho('conciliacao'); carregarConciliacaoUnificada(); }
        });
    }
    if (!window.__rzListenerLenteFinanceiroLigado) { // v1.120.0 — a lente do topo vale para Resumo, Recebimentos e Saídas
        window.__rzListenerLenteFinanceiroLigado = true;
        window.addEventListener('raiz:ramo', () => {
            if (document.getElementById('tab-resumo')?.classList.contains('active')) renderResumo();
            else if (document.getElementById('tab-mensal')?.classList.contains('active')) { financeiroRenderCabecalho('mensal'); renderMensalidades(); renderOutrasReceitas(); }
            else if (document.getElementById('tab-saidas')?.classList.contains('active')) { financeiroRenderCabecalho('saidas'); renderSaidas(); }
        });
    }
    const abaBusca = { 'tab-mensal': 'mensal', 'tab-saidas': 'saidas', 'tab-conciliacao': 'conciliacao' }[tabId]; // v1.43.0
    if (abaBusca) financeiroLigarBusca(abaBusca);
    if (tabId === 'tab-resumo') { financeiroRenderCabecalho('resumo'); renderResumo(); } // v1.99.0 (Onda 3)
    else if (tabId === 'tab-mensal') { financeiroRenderCabecalho('mensal'); renderMensalidades(); renderOutrasReceitas(); }
    else if (tabId === 'tab-socios') { const elAbas = document.getElementById('fin-chips-nivel-socios'); if (elAbas) elAbas.innerHTML = financeiroChipsNivelHtml('socios'); renderDistribuicao(); } // v1.29.0 — Distribuição (P1b)
    else if (tabId === 'tab-inadimplencia') { renderInadimplencia(); }
    else if (tabId === 'tab-saidas') { financeiroRenderCabecalho('saidas'); renderSaidas(); }
    // v1.178.2 — Etapa 7/8 + retirada do painel de Pendências legado:
    // Conciliação é aba própria, só carregarConciliacaoUnificada() agora
    // (renderPendenciasExtrato() removida — painel legado retirado).
    else if (tabId === 'tab-conciliacao') { financeiroRenderCabecalho('conciliacao'); carregarConciliacaoUnificada(); }
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

// v1.99.0 (Onda 3) — aba Resumo: o módulo lê o banco (fn_financeiro_resumo_mes) e desenha; aqui só o contexto.
export function renderResumo() {
    if (!financeiroCompetenciaAtual) financeiroDefinirCompetencia(financeiroCompetenciaHojeISO());
    const ramo = (typeof geralRamoFiltro !== 'undefined' && geralRamoFiltro) ? geralRamoFiltro : 'tudo';
    const ramos = Array.isArray(window.RZ_RAMOS_LENTE) && window.RZ_RAMOS_LENTE.length > 1 ? window.RZ_RAMOS_LENTE : null; // v1.102.0 (Onda 5a)
    const nomeDe = (c) => (typeof rzNomeRamo === 'function' && rzNomeRamo(c)) || c;
    const nomeRamo = ramos ? ramos.map(nomeDe).join(' + ') : ramo === 'tudo' ? 'Todo o patrimônio' : nomeDe(ramo);
    return resumoRender({ el: document.getElementById('fin-resumo-corpo'), dbAuth, clienteId: CLIENTE_ID_SUPABASE,
        competencia: String(financeiroCompetenciaAtual).slice(0, 7) + '-01', ramo, ramos, nomeRamo, contaId: financeiroContaFiltro || null });
}

// v1.16.0 (demanda 60284322) — ver changelog do topo do arquivo.
export function resetarFinanceiroParaAbaInicial() {
    financeiroCompetenciaAtual = null;
}

// ============================================================================
// ENTREGA F.1 (21/09/2026 — PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL
// v2.0.0, REGRAS_EXPERIENCIA_RAIZ v3.18.0 §11) — "Totalizadores e
// reordenação do Financeiro (preservando chips e listas)".
//
// Card de competência (‹ Mês/Ano ›) sozinho no topo de Recebimentos e
// Saídas + camada de chips de nível superior (Recebimentos · Saídas ·
// Fechamento, substituindo o antigo .rz-seg — REGRAS §7: "NUNCA chips e
// segmento para a mesma decisão") + 4 KPIs de totalizador que agora vêm de
// fn_financeiro_totalizadores (banco), nunca de soma no cliente.
//
// DECISÃO TÉCNICA (registrada pra não repetir a investigação): o card de
// competência é um estado NOVO e independente do <select> escondido
// (men-filtro-competencia/saidas-filtro-competencia) que a lupa de Buscar já
// usa pra filtrar a LISTA. Cheguei a cogitar unificar os dois, mas
// popularFiltrosSaidas()/popularFiltrosMensal() só aceitam, como valor do
// select, uma competência que já tenha lançamento/mensalidade carregado —
// qualquer valor fora da lista de opções é descartado e volta pra "todos"
// (linha 554/558 acima). Isso quebraria o caso mais comum de um flip de
// mês: navegar pra um mês futuro (ou um mês já 100% quitado) que ainda não
// tem nada na lista. Por isso o card de competência SÓ alimenta os 4 KPIs
// (via RPC, que devolve zero de boa pra mês vazio); a lista continua
// exatamente como hoje, agrupada por todas as competências, com seu próprio
// filtro (Buscar) intocado. Unificar os dois de verdade é trabalho da
// Entrega F.2 (Fechamento da competência), que introduz a competência
// "corrente" de verdade (fn_fechamento_verificar/fechar/reabrir).
//
// REVISTO NA ENTREGA F.3 (21/09/2026 — achado do Nicola: "uma vez que tem
// o chip do mês no topo, não precisa mais ter os agrupamentos e filtros
// por competência"): a cautela acima segue válida para o CARD (continua
// alimentando só os 4 KPIs), mas a LISTA deixou de ter filtro/agrupamento
// próprio de competência — renderMensalidades()/renderSaidas() agora leem
// financeiroCompetenciaAtual direto (mesma fonte do card) e mostram só
// essa competência, sem agrupar por mês. O <select> escondido
// (men-/saidas-filtro-competencia) e o agrupamento colapsável
// (gruposMensalAbertos/gruposSaidasAbertos, alternarGrupoMensal/Saidas)
// saíram junto — deixaram de ter consumidor. Um mês futuro/vazio agora
// mostra a lista vazia mesmo (mesmo comportamento do KPI zerado) — é a
// consequência aceita da unificação, não um bug.
let financeiroCompetenciaAtual = null; // 'YYYY-MM-01'; null = ainda não inicializada (usa o mês corrente)
let financeiroRotinaFechamentoClienteId = null; // v1.30.1
let financeiroRotinaReverificar = false; // v1.30.1 — true a cada entrada na aba
let financeiroRotinaFechamentoLigada = null; // null = ainda não verificado nesta sessão; true/false depois
let financeiroRotinaContadorLigada = null; // v1.66.0 — rotina "Envio ao contador" (envio_contador); null = não verificada

function financeiroCompetenciaHojeISO() {
    const h = new Date();
    return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-01`;
}

// Entrega F.2 — único ponto que ESCREVE financeiroCompetenciaAtual, pra
// nunca esquecer de espelhar em window.RZ_FIN_COMPETENCIA (fechamento.js
// lê essa variável; módulos isolados não se importam, ver nota do topo).
function financeiroDefinirCompetencia(iso) {
    financeiroCompetenciaAtual = iso;
    if (typeof window !== 'undefined') window.RZ_FIN_COMPETENCIA = iso;
}

function financeiroCompetenciaLabel(iso) {
    const nomes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const [ano, mes] = iso.split('-');
    return `${nomes[parseInt(mes, 10) - 1]}/${ano}`;
}

/** Flip ‹ › do card de competência — reage em qual das 3 abas estiver
 * ativa agora (Entrega F.2: Fechamento também tem o card, ver
 * financeiroRenderCabecalho e js/fechamento.js).
 * Entrega F.4 (21/09/2026, pedido explícito — REVERTE a decisão da F.1/F.2
 * registrada aqui antes) — Conciliação deixou de ter filtro de competência
 * próprio: agora ela também recarrega a LISTA no flip de mês (não só o
 * card), igual Recebimentos/Saídas. */
export function financeiroMudarCompetencia(delta) {
    if (!financeiroCompetenciaAtual) financeiroDefinirCompetencia(financeiroCompetenciaHojeISO());
    const [ano, mes] = financeiroCompetenciaAtual.split('-').map(Number);
    const passo = (document.getElementById('tab-socios')?.classList.contains('active') && distribModo === 'ano') ? delta * 12 : delta; // v1.29.0 — Distribuição no modo Ano anda de ano em ano
    const d = new Date(ano, (mes - 1) + passo, 1);
    financeiroDefinirCompetencia(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`);
    if (document.getElementById('tab-resumo')?.classList.contains('active')) montarAbaFinanceiro('tab-resumo'); // v1.99.0
    else if (document.getElementById('tab-mensal')?.classList.contains('active')) montarAbaFinanceiro('tab-mensal');
    else if (document.getElementById('tab-saidas')?.classList.contains('active')) montarAbaFinanceiro('tab-saidas');
    else if (document.getElementById('tab-conciliacao')?.classList.contains('active')) montarAbaFinanceiro('tab-conciliacao');
    else if (document.getElementById('tab-socios')?.classList.contains('active')) montarAbaFinanceiro('tab-socios');
}

/** Seletor de nível Recebimentos · Saídas · Fechamento — 1 cópia por aba
 * (tab-mensal/tab-saidas/tab-conciliacao), cada uma sempre com a SUA
 * própria opção marcada .rz-on (não é um estado compartilhado — quem
 * decide qual está "ativa" é em qual das 3 seções esta cópia vive).
 * Entrega F.4 (21/09/2026, pedido explícito — "deve seguir o padrao do
 * seletor da tela de visao geral") — virou .rz-seg (era .rz-chips desde a
 * F.1). Fechamento desligado por rotina continua "bloqueado com motivo"
 * (REGRAS §7/§11 — semântica de chip, não de segmento), só que agora como
 * opção .rz-off dentro do próprio .rz-seg (CSS genérico, não mais preso a
 * .rz-chip). CORRIGIDO (QUA-01, achado revisando esta função): o contador
 * da badge comparava `x.status`, campo que não existe em
 * extrato_fingerprints (é `status_conciliacao`) — a badge nunca mostrava
 * nada de verdade. Agora conta em cima do próprio cache, que desde esta
 * entrega só guarda pendente+não controlado (ver carregarConciliacaoUnificada). */
function financeiroChipsNivelHtml(aba) {
    // v1.28.0 (UXR-25, demanda 94245176) — 4ª opção "Distribuição" (retiradas
    // e distribuição por sócio, vinda de Resultados — D24 do estudo de UX).
    // Gate do catálogo repasses.ver: sem direito, aparece com cadeado e o
    // toque mostra o motivo (REGRAS regra 9, ACE-04) — nunca some.
    // "Recebimentos" tem rótulo curto em tela estreita (.rz-seg-4, index.html).
    const fechamentoOff = financeiroRotinaFechamentoLigada === false;
    const distrib = (typeof podeUsar === 'function') ? podeUsar('repasses.ver') : { ok: true };
    const itens = [
        { chave: 'resumo', rotulo: 'Resumo', tab: 'tab-resumo' }, // v1.99.0 (Onda 3, D2) — a primeira aba
        { chave: 'mensal', rotulo: '<span class="rz-seg-l">Recebimentos</span><span class="rz-seg-s">Receb.</span>', tab: 'tab-mensal' },
        { chave: 'saidas', rotulo: 'Saídas', tab: 'tab-saidas' },
        { chave: 'conciliacao', rotulo: 'Conciliação', tab: 'tab-conciliacao', off: fechamentoOff }, // v1.21.0 — pedido explícito: "Mude o titulo da aba fechamento para conciliacao"
        { chave: 'socios', rotulo: 'Pessoas', tab: 'tab-socios', bloqueio: distrib.ok ? null : 'repasses.ver' },
    ];
    return itens.map(it => {
        const off = it.off || !!it.bloqueio;
        const classes = [it.chave === aba ? 'rz-on' : '', off ? 'rz-off' : ''].filter(Boolean).join(' ');
        const onclick = it.bloqueio ? `rzMostrarBloqueio('${it.bloqueio}')` : (it.off ? 'rzTocarChipFechamentoDesligado()' : `switchTab('${it.tab}')`);
        const nPend = it.chave === 'conciliacao' ? conciliacaoUniCache.filter(x => x.status_conciliacao === 'pendente').length : 0;
        const contador = nPend ? ` <span class="rz-n">${nPend}</span>` : '';
        return `<button type="button" class="${classes}" onclick="${onclick}"${off ? ' aria-disabled="true"' : ''}>${it.rotulo}${contador}</button>`;
    }).join('');
}

function financeiroRedesenharChipsNivel() {
    ['resumo', 'mensal', 'saidas', 'conciliacao', 'socios'].forEach(aba => { // v1.99.0 — + Resumo e Pessoas
        const el = document.getElementById(`fin-chips-nivel-${aba}`);
        if (el) el.innerHTML = financeiroChipsNivelHtml(aba);
    });
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

// ============================================================================
// v1.18.0 (demanda 0e40951a — redesenho do Financeiro, pedido explícito do
// Nicola 22/09/2026): "Reorganizar os botoes... para as funcoes, extrato,
// adicionar, abrir/fechar compentencia, compartilhar com contador: colocar
// a esquerda o botão e uma explicação da funcao na frente. Colocar 2
// botoes a direita e dois a esquerda como se fosse 4 quadrantes, 1 pra
// cada função. As 4 funcoes sao aplicaveis as 3 telas." Substitui a fileira
// de ícones soltos (.rz-ico-btn) que existia nos 3 cabeçalhos — grid 2x2
// (.rz-fin-quad-grid, index.html) com ícone+título+explicação por célula,
// texto QUEBRANDO linha de propósito (era a causa do achado "mensagens
// saindo da tela"). O 3º quadrante (Fechar/Reabrir) é preenchido por
// js/fechamento.js (fechamentoRenderBotaoDedicado, mesmo id
// fin-quad-fechamento-${aba}) — módulos isolados, mesmo padrão de ponte já
// usado pro card de competência (ver financeiroRenderCabecalho).
//
// v1.19.0 (pedido explícito do Nicola, 22/09/2026, em resposta direto à
// pergunta feita na entrega anterior) — "Adicionar" DEIXOU de ser
// contextual: a decisão "não existe criar recebimento avulso" (v1.6.5)
// foi revertida — abrirNovoRecebimento() abaixo é a funcionalidade nova.
// O quadrante agora abre abrirAcoesAdicionarFinanceiro(), mesmo menu nas
// 3 abas, com 2 ações (Novo recebimento / Nova despesa).
// v1.20.0 (demanda 7bdcb8d4, pedido explícito do Nicola 23/09/2026: "Fazer
// caber 6 botoes, trazendo a opcao fiscal para um dos botoes... Os botoes
// devem sinalizar seus status (sinalizar com cor do icone ou do botao) a
// depender do status da compentencia, ex nao posso adicionar mais itens se
// ja ta fechada") — grid 3x2, mesma ordem nas 3 abas:
//   Extrato · Adicionar · Fechar/Abrir competência · Contador · Fiscal · Atrasados
// O ESTADO vem de js/fechamento.js, publicado em window (módulos isolados,
// mesmo padrão de window.RZ_FIN_COMPETENCIA_FECHADA):
//   window.RZ_FIN_FECHAMENTO — null enquanto verifica a competência; depois
//     { status: 'aberto'|'concluido'|'sem_rotina', fechadoEm, motivo,
//       pendencias: { tem, recebimentosEmAtraso, saidasEmAtraso } }
//   window.RZ_FIN_FISCAL — null enquanto verifica; depois { ligada, total, notas } (notas: v1.23.0)
// fechamento.js chama financeiroRedesenharQuadrantes() quando o estado muda.
// Regras de status:
//   · competência FECHADA → Adicionar indisponível (toque explica e aponta
//     pro "Abrir competência"); Fechar vira "Abrir" com cadeado verde e a
//     data do fechamento; Contador verde (pronto pra enviar).
//   · ABERTA → Fechar com ícone de atenção se há atraso; Contador apagado
//     (continua tocável: envia competências anteriores já fechadas).
//   · rotina de fechamento desligada → Fechar e Contador indisponíveis,
//     toque leva a Empresa › Rotinas (mesmo destino do chip Fechamento).
//   · Fiscal: verde sem pendência, atenção com N pendências, indisponível
//     com a rotina nfse_competencia desligada.
//   · Atrasados: vermelho com o valor em atraso, verde quando não há.
// Extrato fica sempre disponível: o import cobre várias datas e o banco já
// bloqueia gravação em competência fechada (trigger), então travar aqui
// esconderia o extrato dos outros meses.
function financeiroMesExtenso(iso) {
    const nomes = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    return nomes[parseInt(String(iso || financeiroCompetenciaHojeISO()).split('-')[1], 10) - 1];
}

// v1.28.0 (UXR-25, demanda 94245176 — absorve a F3.4 do PLANO_UX) — a grade
// 3x2 vira o card "Rotinas de <mês>", com 4 linhas e estado: Fechar/Reabrir o
// mês · Contador · Fiscal · Atrasados. Importar e Adicionar saíram da grade e
// foram para o "+" do topo (abrirLancarFinanceiro, UXR-12). Os ESTADOS são os
// mesmos da v1.20.0 (window.RZ_FIN_FECHAMENTO / RZ_FIN_FISCAL, publicados por
// js/fechamento.js) — só a forma mudou: linha (.rz-row) com placa, título,
// 1 linha de contexto e status (renderStatus), em vez de botão de grade.
// Rotina desligada aparece desabilitada com o motivo (UXR-25) e leva a
// Empresa › Rotinas, como antes.
function financeiroRotinasHtml(aba) {
    // v1.57.0 (UX onda 4, D9) — o card "Rotinas de <mês>" (4 linhas) vira uma faixa de status: um botão curto por
    // rotina, com ícone, texto e cor do estado. Mesmos estados (window.RZ_FIN_FECHAMENTO / RZ_FIN_FISCAL, de
    // js/fechamento.js) e mesmos destinos de antes; rotina desligada aparece apagada e leva a Empresa › Rotinas.
    const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const rot = ({ icone, cls = 'neu', texto, onclick, off = false }) =>
        `<button type="button" class="rz-rot rz-${off ? 'off' : cls}" onclick="${esc(onclick)}"${off ? ' aria-disabled="true"' : ''}><svg data-lucide="${off ? 'lock' : icone}"></svg>${esc(texto)}</button>`;
    const est = (typeof window !== 'undefined') ? (window.RZ_FIN_FECHAMENTO || null) : null;
    const fis = (typeof window !== 'undefined') ? (window.RZ_FIN_FISCAL || null) : null;
    const rotinaOff = financeiroRotinaFechamentoLigada === false || est?.status === 'sem_rotina';
    const fechada = est?.status === 'concluido';
    const pend = est?.pendencias || null;
    const fechar = rotinaOff ? rot({ icone: 'lock-open', texto: 'Fechamento desligado', off: true, onclick: 'rzTocarChipFechamentoDesligado()' })
        : !est ? rot({ icone: 'lock-open', texto: 'Mês…', onclick: 'fechamentoAlternarBotao()' })
        : fechada ? rot({ icone: 'lock', cls: pend?.tem ? 'warn' : 'ok', texto: 'Mês fechado', onclick: 'fechamentoAlternarBotao()' })
        : rot({ icone: 'lock-open', cls: pend?.tem ? 'warn' : 'neu', texto: 'Mês aberto', onclick: 'fechamentoAlternarBotao()' });
    const contador = rotinaOff ? rot({ icone: 'send', texto: 'Contador', off: true, onclick: 'rzTocarChipFechamentoDesligado()' })
        : financeiroRotinaContadorLigada === false ? rot({ icone: 'send', texto: 'Contador desligado', off: true, onclick: 'financeiroIrParaRotinas()' })
        : rot({ icone: 'send', cls: fechada ? 'ok' : 'neu', texto: fechada ? 'Contador pronto' : 'Contador', onclick: 'fechamentoAbrirCompartilharContador()' });
    let fiscal;
    if (!fis) fiscal = rot({ icone: 'file-check-2', texto: 'Fiscal…', onclick: 'abrirFiscalCompetencia()' });
    else if (!fis.ligada) fiscal = rot({ icone: 'file-check-2', texto: 'Fiscal desligado', off: true, onclick: 'financeiroIrParaRotinas()' });
    else if (fis.notas && (fis.notas.aPreparar + fis.notas.preparadas) > 0) { const n = fis.notas.aPreparar + fis.notas.preparadas; fiscal = rot({ icone: 'file-check-2', cls: 'warn', texto: `Fiscal · ${n} nota${n > 1 ? 's' : ''}`, onclick: 'abrirFiscalCompetencia()' }); }
    else if (fis.total === 0) fiscal = rot({ icone: 'file-check-2', cls: 'ok', texto: 'Fiscal em dia', onclick: 'abrirFiscalCompetencia()' });
    else fiscal = rot({ icone: 'file-check-2', cls: 'warn', texto: `Fiscal · ${fis.total}`, onclick: 'abrirFiscalCompetencia()' });
    const valorAtraso = Number(pend?.recebimentosEmAtraso || 0);
    const atrasados = (!est || est.status === 'sem_rotina' || est.status === 'indisponivel')
        ? rot({ icone: 'alarm-clock', texto: 'Atrasados', onclick: 'abrirTelaAtrasados()' })
        : valorAtraso > 0 ? rot({ icone: 'alarm-clock', cls: 'bad', texto: `Atraso ${formatarMoedaBR(valorAtraso)}`, onclick: 'abrirTelaAtrasados()' })
        : rot({ icone: 'alarm-clock', cls: 'ok', texto: 'Sem atraso', onclick: 'abrirTelaAtrasados()' });
    return `<div class="rz-fin-rotinas" aria-label="Rotinas de ${financeiroMesExtenso(financeiroCompetenciaAtual)}">${fechar}${contador}${fiscal}${atrasados}</div>`;
}

// v1.20.0 — cadeado ao lado do mês (#fin-competencia-lock-*), só com a
// competência fechada (pedido explícito). Mesmo estado dos botões.
function financeiroRenderCadeadoCompetencia() {
    const fechada = (typeof window !== 'undefined') && window.RZ_FIN_FECHAMENTO?.status === 'concluido';
    ['resumo', 'mensal', 'saidas', 'conciliacao'].forEach(aba => {
        const el = document.getElementById(`fin-competencia-lock-${aba}`);
        if (el) el.classList.toggle('hidden', !fechada);
    });
}

// v1.20.0 — chamado por js/fechamento.js (ponte window) sempre que o estado
// da competência ou do fiscal muda. Redesenha os 6 botões das 3 abas (só as
// já montadas) e o cadeado.
export function financeiroRedesenharQuadrantes() {
    ['mensal', 'saidas', 'conciliacao'].forEach(aba => {
        const el = document.getElementById(`fin-rotinas-${aba}`); // v1.28.0 — card Rotinas (era a grade fin-quadrantes-*)
        if (el) el.innerHTML = ''; // v1.99.0 (D3) — as rotinas foram para o ⋮
    });
    financeiroRenderCadeadoCompetencia();
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

// v1.20.0 — toque no Fiscal indisponível: leva a Empresa › Rotinas (mesmo
// destino/padrão de rzTocarChipFechamentoDesligado).
export function financeiroIrParaRotinas() {
    if (typeof mostrarToast === 'function') mostrarToast('Ative a NFS-e em Empresa › Rotinas.', 'info');
    switchTab('tab-minha-empresa');
    setTimeout(() => document.getElementById('cme-rotinas-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
}

// v1.28.0 (UXR-10/12, demanda 94245176) — o "+" do topo do Financeiro abre
// "Lançar": um Sheet só com o que era Importar + Adicionar (a v1.19.0/v1.21.0
// tinha 2 botões e 2 menus). IA no topo (rzOrdenarAcoes). Competência fechada:
// Adicionar recebimento/saída aparecem com o motivo e o toque explica — o
// mesmo bloqueio da grade antiga. "Falar um lançamento" (UXR-12) só entra
// quando a Raiz IA embutida existir (F4.1); "Importar fatura de cartão" entra
// na onda P5 com código próprio no catálogo (REGRAS regra 9: sem código, não
// entra no menu). Reprocessar fica disponível só a partir de Conciliação.
export function abrirLancarFinanceiro(aba) {
    // v1.99.0 (Onda 3, D3) — o ⋮ do Financeiro em 3 grupos: Importar, Lançar e Rotinas do mês. As rotinas eram a faixa abaixo
    // dos números; os estados são os mesmos (window.RZ_FIN_FECHAMENTO / RZ_FIN_FISCAL, de js/fechamento.js) e vão no texto.
    if (typeof abrirSheetAcoes !== 'function') return;
    const est = (typeof window !== 'undefined') ? (window.RZ_FIN_FECHAMENTO || null) : null;
    const fis = (typeof window !== 'undefined') ? (window.RZ_FIN_FISCAL || null) : null;
    const fechada = est?.status === 'concluido';
    const avisoFechada = () => rzToast('Mês fechado. Reabra em Rotinas do mês, no ⋮.', { tipo: 'info' });
    // O formulário abre por cima da aba atual e o render pós-salvar só redesenha a aba ativa: sem trocar antes, a saída
    // lançada a partir de Recebimentos (ou o recebimento a partir de Saídas) some da vista.
    const irPara = (tab) => { if (!document.getElementById(tab)?.classList.contains('active') && typeof switchTab === 'function') switchTab(tab); };
    const importar = [
        { icone: 'file-down', tipo: 'ia', titulo: 'Extrato (IA)', codigo: 'conciliacao.importar', sub: 'Excel, PDF ou foto', aoTocar: () => document.getElementById('extrato-file-input')?.click() },
        { icone: 'receipt', tipo: 'ia', titulo: 'Comprovante (IA)', codigo: 'conciliacao.importar', sub: 'PIX ou TED recebido', aoTocar: () => financeiroImportarComprovante() }, // v1.111.0 (955d2336)
        { icone: 'credit-card', tipo: 'ia', titulo: 'Fatura do cartão (IA)', codigo: 'cartao.importar', sub: 'PDF ou foto', aoTocar: () => financeiroImportarFatura() }, // v1.37.0 (P5a)
        { icone: 'file-plus', tipo: 'ia', titulo: 'Documento (IA)', codigo: 'cofre.analisar_ia', sub: 'Comprovante, boleto, nota', aoTocar: () => { if (typeof abrirUploadDocumentoNoApp === 'function') abrirUploadDocumentoNoApp(); } },
    ];
    if (typeof podeUsar !== 'function' || podeUsar('holerite.importar').ok) importar.splice(3, 0, { icone: 'receipt', tipo: 'ia', titulo: 'Holerite (IA)', codigo: 'holerite.importar', sub: 'PDF, print ou foto', aoTocar: () => import('./holerite.js').then(m => m.importarHolerite()) }); // só quem tem o ramo Família vê
    const lancar = [
        { icone: 'arrow-down-left', titulo: 'Nova entrada', sub: fechada ? 'Mês fechado: reabra' : 'De contrato, avulsa ou de sócio', aoTocar: () => { if (fechada) return avisoFechada(); irPara('tab-mensal'); abrirAdicionarRecebimento(); } },
        { icone: 'arrow-up-right', titulo: 'Nova saída', sub: fechada ? 'Mês fechado: reabra' : 'Avulsa ou para sócio', aoTocar: () => { if (fechada) return avisoFechada(); abrirAdicionarSaida(irPara); } }, // v1.101.0
    ];
    const rotinaOff = financeiroRotinaFechamentoLigada === false || est?.status === 'sem_rotina';
    const pend = est?.pendencias || null;
    const dataFech = est?.fechadoEm ? new Date(est.fechadoEm).toLocaleDateString('pt-BR') : '';
    const rotinas = [];
    if (rotinaOff) rotinas.push({ icone: 'lock-open', titulo: 'Fechar o mês', sub: 'Rotina desligada em Minha empresa › Rotinas', aoTocar: () => rzTocarChipFechamentoDesligado() });
    else rotinas.push({ icone: fechada ? 'lock' : 'lock-open', titulo: fechada ? 'Reabrir o mês' : 'Fechar o mês',
        sub: !est ? 'Verificando…' : fechada ? `Fechado${dataFech ? ' em ' + dataFech : ''}` : (pend?.tem ? 'Há pendências no mês' : 'Sem pendências'), aoTocar: () => fechamentoAlternarBotao() });
    if (!rotinaOff && financeiroRotinaContadorLigada !== false) rotinas.push({ icone: 'send', titulo: 'Contador', sub: fechada ? 'Pronto para enviar' : 'Pacote da competência', aoTocar: () => fechamentoAbrirCompartilharContador() });
    else rotinas.push({ icone: 'send', titulo: 'Contador', sub: 'Desligado · ligue em Minha empresa › Rotinas', aoTocar: () => rotinaOff ? rzTocarChipFechamentoDesligado() : financeiroIrParaRotinas() }); // v1.100.0
    if (fis?.ligada === false) rotinas.push({ icone: 'file-check-2', titulo: 'Fiscal', sub: 'Desligado · ligue em Minha empresa › Rotinas', aoTocar: () => financeiroIrParaRotinas() }); // v1.100.0
    else {
        const nNotas = fis?.notas ? (fis.notas.aPreparar + fis.notas.preparadas) : 0;
        rotinas.push({ icone: 'file-check-2', titulo: 'Fiscal', sub: !fis ? 'Verificando…' : nNotas ? `${nNotas} nota${nNotas > 1 ? 's' : ''} a preparar` : fis.total ? `${fis.total} pendência${fis.total > 1 ? 's' : ''}` : 'Em dia', aoTocar: () => abrirFiscalCompetencia() });
    }
    const valorAtraso = Number(pend?.recebimentosEmAtraso || 0);
    rotinas.push({ icone: 'alarm-clock', titulo: 'Atrasados', sub: valorAtraso > 0 ? `${formatarMoedaBR(valorAtraso)} em atraso` : (est ? 'Sem atraso' : 'Recebimentos em atraso'), aoTocar: () => abrirTelaAtrasados() });
    const grupos = [{ titulo: 'Importar', acoes: importar }, { titulo: 'Lançar', acoes: lancar }, { titulo: 'Rotinas do mês', acoes: rotinas }];
    if (aba === 'conciliacao') grupos.push({ titulo: 'Extrato do mês', acoes: [
        { icone: 'refresh-cw', titulo: 'Reprocessar pendências', codigo: 'conciliacao.resolver', sub: 'Compara de novo', aoTocar: () => reprocessarConciliacaoPendente() },
        { icone: 'trash-2', titulo: 'Descartar pendentes do mês', codigo: 'conciliacao.descartar', sub: 'Para importar o extrato de novo', aoTocar: () => financeiroDescartarPendentesMes() }, // v1.84.0
    ] });
    abrirSheetAcoes({ titulo: financeiroCompetenciaLabel(financeiroCompetenciaAtual || financeiroCompetenciaHojeISO()), sub: 'Importar, lançar e rotinas do mês', grupos });
}

// v1.84.0 (demanda c4fd93e6) — descarta do mês (e da conta filtrada) as linhas do extrato ainda pendentes e sem vínculo,
// para importar de novo. Primeiro simula (quantas saem, quantas ficam), depois confirma como ação destrutiva.
export async function financeiroDescartarPendentesMes() {
    const comp = financeiroCompetenciaAtual || financeiroCompetenciaHojeISO();
    const conta = financeiroContaFiltro || null;
    const args = { p_cliente_id: CLIENTE_ID_SUPABASE, p_competencia: comp, p_conta_id: conta };
    const { data: sim, error: e1 } = await dbAuth.rpc('fn_extrato_descartar_pendentes', { ...args, p_simular: true });
    if (e1) { rzToast(window.rzMensagemDeErro ? window.rzMensagemDeErro(e1) : e1.message, { tipo: 'danger' }); return; }
    const mes = financeiroCompetenciaLabel(comp);
    if (!sim || !sim.qtd) { rzToast(`Nenhuma linha pendente em ${mes}${conta ? ' nesta conta' : ''}.`, { tipo: 'info' }); return; }
    const moeda = (v) => (typeof formatarMoedaBR === 'function' ? formatarMoedaBR(v) : 'R$ ' + Number(v || 0).toFixed(2));
    const contas = (sim.por_conta || []).length > 1 ? ' (' + sim.por_conta.map(c => `${c.conta}: ${c.qtd}`).join(' · ') + ')' : '';
    const ok = await rzConfirmar({
        titulo: `Descartar ${sim.qtd} ${sim.qtd === 1 ? 'linha pendente' : 'linhas pendentes'} de ${mes}?`,
        impacto: `${moeda(sim.total)} em linhas do extrato ainda não conciliadas${contas} saem ${conta ? 'desta conta' : 'de todas as contas'}. ` +
                 `${sim.ficam ? `${sim.ficam} já ${sim.ficam === 1 ? 'tratada fica' : 'tratadas ficam'} como estão. ` : ''}Depois, importe o extrato de novo.`,
        destrutivo: true, rotuloConfirmar: 'Descartar e importar de novo'
    });
    if (!ok) return;
    const { data: r, error: e2 } = await dbAuth.rpc('fn_extrato_descartar_pendentes', { ...args, p_simular: false });
    if (e2) { rzToast(window.rzMensagemDeErro ? window.rzMensagemDeErro(e2) : e2.message, { tipo: 'danger' }); return; }
    rzToast(`${r?.qtd || 0} ${r?.qtd === 1 ? 'linha descartada' : 'linhas descartadas'}. Agora importe o extrato de ${mes}.`, { tipo: 'success' });
    if (typeof carregarConciliacaoUnificada === 'function') await carregarConciliacaoUnificada();
}

// v1.28.0 — barra de busca do topo (UXR-10/11): abre o filtro da lista da aba
// em que está (os mesmos overlays de antes; a busca universal é a F2.3).
export function abrirBuscaFinanceiro(aba) {
    // v1.43.0 — a busca é a própria barra: põe o foco nela (o formulário de filtros não abre mais)
    const k = aba === 'saidas' || aba === 'conciliacao' ? aba : 'mensal';
    financeiroLigarBusca(k);
    document.getElementById('fin-busca-q-' + k)?.focus();
}

// Mantidas por compatibilidade (ponte window do index.html e chamadas antigas):
// as duas abrem o mesmo "Lançar".
export function abrirAcoesAdicionarFinanceiro() { abrirLancarFinanceiro(); }

// ============================================================================
// v1.19.0 (demanda 0e40951a, complemento — pedido explícito do Nicola,
// 22/09/2026, em resposta à pergunta feita na entrega anterior sobre o
// quadrante "Adicionar"): "O quadrante 'Adicionar' deve permitir adicionar
// um recebimento ou uma despesas. Como adicionar um recebimento e uma
// funcionalidade nova, adicione esta possibilidade tb no card financeiro
// do contrato. Ao criar um recebimento, perguntar se ja quer entrar
// recebido ou a receber. Se for recebido entrar com a baixa finalizada, e
// se for em aberto, inclui-lo no ha receber."
//
// abrirNovoRecebimento(contratoIdPreSelecionado) — 2 pontos de entrada:
//   · Financeiro › Recebimentos/Saídas/Fechamento, quadrante Adicionar →
//     abrirNovoRecebimento() SEM contrato (mostra um <select> com todos os
//     contratos 'Ativo' — mensalidade sem contrato_id não aparece em
//     nenhuma lista do app, ver renderMensalidades()/abrirFichaContrato()).
//   · card "Financeiro" da Ficha do contrato (contratos.js,
//     abrirAcoesCobrancasContrato) → abrirNovoRecebimento(contratoId) JÁ
//     com o contrato certo, sem seletor.
//
// Grava direto em `mensalidades` (mesma tabela de sempre, sem RPC nova —
// mesmo padrão de escrita client-side que liquidarMensalidade/
// sincronizarMensalidadeSupabase já usam). Campos NÃO preenchidos aqui
// (multa/taxa/energia/iptu/condominio, envio_log, chave_transacao_origem)
// ficam null — só existem depois de uma baixa/conciliação de verdade,
// mesmo comportamento de uma mensalidade nascida do cron/fn_gerar_
// mensalidades_competencia. valor_confirmado é o ÚNICO campo de valor
// da tabela (conferido no schema) — serve tanto de "previsto" (linha
// pendente) quanto de "pago" (linha liquidada), exatamente como as
// mensalidades que nascem do contrato.
// "Já recebido" grava status='pago' + data_pgto/banco direto — SEM passar
// por liquidarMensalidade() (que é pra dar baixa numa pendente já
// existente) — "entrar com a baixa finalizada" é um único INSERT.
// "A receber" grava status='pendente', data_pgto/banco null — dataVencMensal()
// (renderMensalidades/abrirFichaContrato) já sabe calcular a data de
// vencimento exibida a partir de referencia + con.vencimentoDia quando
// data_pgto vem vazio (mesmo fallback usado pra mensalidade legada).
// ============================================================================
export async function abrirNovoRecebimento(contratoIdPreSelecionado) {
    if (typeof abrirSheetForm !== 'function') return;
    const con = contratoIdPreSelecionado ? contratos.find(c => c.id === contratoIdPreSelecionado) : null;

    let campoContrato;
    if (con) {
        campoContrato = `<input type="hidden" id="nrec-contrato" value="${con.id}">
            <div class="rz-f"><label>Contrato</label><div style="padding:8px 0 2px;font-size:var(--fs-sec,12.5px);font-weight:bold;color:var(--pine)">${escapeHtmlSaidas(con.locatario || 'Locatário')}</div></div>`;
    } else {
        const ativos = contratos.filter(c => c.status === 'Ativo').slice()
            .sort((a, b) => (a.locatario || '').localeCompare(b.locatario || ''));
        if (!ativos.length) {
            mostrarToast('Nenhum contrato ativo.', 'danger');
            return;
        }
        const optsContrato = `<option value="">— selecionar —</option>` + ativos.map(c => {
            const imo = imoveis.find(i => i.id === c.imovelId);
            const rotulo = `${escapeHtmlSaidas(c.locatario || 'Locatário')} — ${escapeHtmlSaidas(imo ? (imo.empreendimento || imo.enderecoRua || '') : '')}`;
            return `<option value="${c.id}">${rotulo}</option>`;
        }).join('');
        campoContrato = `<div class="rz-f"><label>Contrato <i>*</i></label><select id="nrec-contrato" onchange="nrecAoTrocarContrato(this.value)">${optsContrato}</select></div>`;
    }

    const competenciaPadrao = dataParaCompetencia(financeiroCompetenciaAtual || financeiroCompetenciaHojeISO());
    const opcoesComp = [...new Set([competenciaPadrao, ...gerarProximasCompetencias(3)])];
    const optsCompetencia = opcoesComp.map(c => `<option value="${c}" ${c === competenciaPadrao ? 'selected' : ''}>${c}</option>`).join('');

    const corpo = `
        ${campoContrato}
        <div class="rz-f2">
            <div class="rz-f"><label>Competência <i>*</i></label><select id="nrec-competencia">${optsCompetencia}</select></div>
            <div class="rz-f"><label>Valor (R$) <i>*</i></label><input type="number" step="0.01" id="nrec-valor" value="${con?.valor ?? ''}"></div>
        </div>
        <div class="rz-f"><label>Situação <i>*</i></label>
            <input type="hidden" id="nrec-situacao" value="receber">
            <div class="rz-seg" id="nrec-seg-situacao">
                <button type="button" class="rz-on" data-v="receber" onclick="nrecAlternarSituacao('receber')">A receber</button>
                <button type="button" data-v="recebido" onclick="nrecAlternarSituacao('recebido')">Já recebido</button>
            </div>
        </div>
        <div id="nrec-campos-baixa" class="hidden">
            <div class="rz-f2">
                <div class="rz-f"><label>Forma de recebimento</label><select id="nrec-banco"><option value="PIX">PIX</option><option value="Boleto">Boleto</option><option value="Dinheiro">Dinheiro</option><option value="Transferência">Transferência</option><option value="Cheque">Cheque</option></select></div>
                <div class="rz-f"><label>Data do recebimento <i>*</i></label><input type="date" id="nrec-data" value="${new Date().toISOString().slice(0, 10)}"></div>
            </div>
        </div>
        <div class="rz-f"><label>Observação</label><input type="text" id="nrec-observacao" placeholder="Opcional"></div>`;

    abrirSheetForm({
        titulo: 'Novo recebimento', sub: con ? (con.locatario || '') : 'Recebimento avulso',
        corpo, rotuloSalvar: 'Salvar',
        aoSalvar: () => salvarNovoRecebimento(),
    });
}

// Só usado quando o contrato NÃO veio pré-selecionado (seletor visível) —
// pré-preenche o valor com o aluguel do contrato, mesmo padrão de sugestão
// de valor de montarPopupDespesa() (sugestoes.valor).
export function nrecAoTrocarContrato(contratoId) {
    const con = contratos.find(c => c.id === contratoId);
    const campoValor = document.getElementById('nrec-valor');
    if (campoValor) campoValor.value = con?.valor ?? '';
}

export function nrecAlternarSituacao(v) {
    const seg = document.getElementById('nrec-seg-situacao');
    if (seg) seg.querySelectorAll('button').forEach(b => b.classList.toggle('rz-on', b.dataset.v === v));
    const campo = document.getElementById('nrec-situacao');
    if (campo) campo.value = v;
    const camposBaixa = document.getElementById('nrec-campos-baixa');
    if (camposBaixa) camposBaixa.classList.toggle('hidden', v !== 'recebido');
}

export async function salvarNovoRecebimento() {
    const contratoId = document.getElementById('nrec-contrato')?.value;
    const competencia = document.getElementById('nrec-competencia')?.value;
    const valor = parseFloat(document.getElementById('nrec-valor')?.value);
    const situacao = document.getElementById('nrec-situacao')?.value || 'receber';
    const observacao = document.getElementById('nrec-observacao')?.value.trim();

    if (!contratoId) { mostrarToast('Selecione o contrato.', 'danger'); return false; }
    if (!competencia || isNaN(valor)) { mostrarToast('Preencha competência e valor.', 'danger'); return false; }

    const con = contratos.find(c => c.id === contratoId);
    if (!con) { mostrarToast('Contrato não encontrado.', 'danger'); return false; }

    const competenciaISO = competenciaParaData(competencia);
    // Mesma checagem que fn_gerar_mensalidades_competencia já faz no banco
    // (não deixa 2 mensalidades pro mesmo contrato na mesma competência) —
    // replicada aqui pra avisar ANTES de gravar (client-side, mensalidades
    // já carregadas na sessão; não é constraint de banco).
    if (mensalidades.some(m => m.contratoId === contratoId && m.referencia === competencia)) {
        mostrarToast('Este mês já tem recebimento.', 'danger');
        return false;
    }

    let banco = null, dataPgto = null;
    if (situacao === 'recebido') {
        banco = document.getElementById('nrec-banco')?.value || null;
        dataPgto = document.getElementById('nrec-data')?.value || null;
        if (!dataPgto) { mostrarToast('Informe a data do recebimento.', 'danger'); return false; }
    }

    mostrarCarregamentoGlobal('Salvando...');
    try {
        const linha = {
            cliente_id: CLIENTE_ID_SUPABASE,
            contrato_id: contratoId,
            competencia: competenciaISO,
            status: situacao === 'recebido' ? 'pago' : 'pendente',
            banco,
            data_pgto: dataPgto,
            observacao: observacao || null,
            valor_confirmado: valor,
        };
        const { data: criado, error } = await dbAuth.from('mensalidades').insert(linha).select('id').single();
        if (error) throw error;

        mensalidades = await carregarMensalidadesSupabase();
        // v1.19.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
        emitirEscrita('mensalidade', { id: criado.id, contratoId, acao: 'criar' });
        esconderCarregamentoGlobal();
        mostrarToast('Recebimento criado.', 'success');
        renderMensalidades();
        renderInadimplencia();
        if (typeof renderSociosDistribricao === 'function') renderSociosDistribricao();
    } catch (err) {
        esconderCarregamentoGlobal();
        mostrarToast('Erro ao criar recebimento: ' + err.message, 'danger');
        logScreen('Erro ao criar recebimento manual: ' + err.message, true);
        return false;
    }
}

// REGRAS §11/§7 ("regra 9 do §0"): chip que representa uma rotina desligada
// aparece desabilitado, com o motivo, e leva a Empresa › Rotinas — mesmo
// destino/padrão já usado pelos 5 alertas de rotina de escopo empresa
// (rzAbrirDestinoAlerta, case 'empresa/rotinas', Entrega AL.3).
async function financeiroVerificarRotinaFechamento() {
    // v1.30.1 — reverifica a cada entrada na aba (financeiroRotinaReverificar)
    // e quando a empresa muda; antes era 1x por sessão e ligar/desligar a
    // rotina em Minha empresa só aparecia depois de recarregar a página.
    const mesmaEmpresa = financeiroRotinaFechamentoClienteId === CLIENTE_ID_SUPABASE;
    if (financeiroRotinaFechamentoLigada !== null && mesmaEmpresa && !financeiroRotinaReverificar) return;
    financeiroRotinaReverificar = false;
    financeiroRotinaFechamentoClienteId = CLIENTE_ID_SUPABASE;
    const anterior = financeiroRotinaFechamentoLigada;
    const anteriorContador = financeiroRotinaContadorLigada;
    try {
        const { data, error } = await dbAuth.rpc('fn_rotinas_empresa_listar', { p_cliente_id: CLIENTE_ID_SUPABASE });
        if (error) throw error;
        const linha = (data || []).find(r => r.codigo === 'fechamento_mensal');
        financeiroRotinaFechamentoLigada = linha ? !!linha.ligada : true; // rotina fora do catálogo não deve travar o chip
        // v1.66.0 (Nicola 14/10 22:12: "Envio ao contador desligado na empresa mas Financeiro sem cadeado") — o chip
        // Contador segue a própria rotina, como o Fiscal segue a dele.
        const envio = (data || []).find(r => r.codigo === 'envio_contador');
        financeiroRotinaContadorLigada = envio ? !!envio.ligada : true;
    } catch (e) {
        console.error('[financeiro] fn_rotinas_empresa_listar', e);
        financeiroRotinaFechamentoLigada = (anterior === null || !mesmaEmpresa) ? true : anterior; // falha de rede nunca trava o chip — só a rotina desligada de propósito trava
    }
    if (mesmaEmpresa && anterior === financeiroRotinaFechamentoLigada && anteriorContador === financeiroRotinaContadorLigada) return; // v1.30.1 — nada mudou, não redesenha
    financeiroRedesenharChipsNivel();
    financeiroRedesenharQuadrantes(); // v1.20.0 — Fechar/Contador dependem da rotina
}

export function rzTocarChipFechamentoDesligado() {
    if (typeof mostrarToast === 'function') mostrarToast('Ative o fechamento em Empresa › Rotinas.', 'info');
    switchTab('tab-minha-empresa');
    setTimeout(() => document.getElementById('cme-rotinas-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
}

// 4 KPIs de totalizador — SEMPRE de fn_financeiro_totalizadores (banco),
// nunca somados no cliente (REGRAS §11). aba: 'mensal' (Recebimentos) ou
// 'saidas' (Saídas); Fechamento mantém o próprio hero (Pendentes/
// Conciliados), que não muda nesta entrega.
// v1.27.2 — lista de Saídas sempre fresca (mesma fonte dos totais).
let financeiroSaidasCarregando = false;
async function financeiroRecarregarSaidas() {
    if (financeiroSaidasCarregando || typeof carregarLancamentosSupabase !== 'function') return;
    financeiroSaidasCarregando = true;
    try {
        lancamentos = await carregarLancamentosSupabase();
        renderSaidas();
    } catch (e) {
        console.warn('[financeiro] recarregar saídas:', e.message);
    } finally { financeiroSaidasCarregando = false; }
}

// ---------------------------------------------------------------------------
// v1.33.0 — CONTAS (P4a). Regra no banco: fn_contas_listar já devolve só as
// contas visíveis e diz se a funcionalidade está liberada (Premium).
// ---------------------------------------------------------------------------
let financeiroContasInfo = { clienteId: null, liberado: false, contas: [] };
let financeiroContaFiltro = null; // null = todas as visíveis
let financeiroContasCarregando = null;
async function financeiroGarantirContas() {
    if (financeiroContasInfo.clienteId === CLIENTE_ID_SUPABASE) return financeiroContasInfo;
    if (financeiroContasCarregando) return financeiroContasCarregando;
    financeiroContasCarregando = (async () => {
        try {
            const { data, error } = await dbAuth.rpc('fn_contas_listar', { p_cliente_id: CLIENTE_ID_SUPABASE });
            if (error) throw error;
            const ativasP5 = (data?.dados || []).filter(c => c.situacao === 'ativa'); // v1.38.0 — cartão nunca é conta de lançamento (F8)
            financeiroContasInfo = { clienteId: CLIENTE_ID_SUPABASE, liberado: !!data?.liberado, contas: ativasP5.filter(c => c.tipo !== 'cartao_credito'),
                cartoes: ativasP5.filter(c => c.tipo === 'cartao_credito' && !c.cartao_principal_id), // v1.62.0 — o adicional não tem fatura própria
                adicionais: ativasP5.filter(c => c.tipo === 'cartao_credito' && c.cartao_principal_id) };
        } catch (e) {
            console.warn('[financeiro] contas:', e.message);
            financeiroContasInfo = { clienteId: CLIENTE_ID_SUPABASE, liberado: false, contas: [] };
        }
        financeiroContaFiltro = null;
        financeiroContasCarregando = null;
        return financeiroContasInfo;
    })();
    return financeiroContasCarregando;
}
function financeiroContasMultiplas() {
    return financeiroContasInfo.clienteId === CLIENTE_ID_SUPABASE && financeiroContasInfo.liberado && financeiroContasInfo.contas.length > 1;
}
function financeiroNomeConta(id) {
    const c = financeiroContasInfo.contas.find(x => x.id === id);
    return c ? c.nome : '';
}
function financeiroChipContaHtml() {
    if (!financeiroContasMultiplas()) return '';
    const nome = financeiroContaFiltro ? financeiroNomeConta(financeiroContaFiltro) || 'Conta' : 'Todas';
    return `<button type="button" onclick="financeiroEscolherContaFiltro()" class="rz-chip ${financeiroContaFiltro ? 'rz-on' : ''}">Conta: ${escapeHtmlSaidas(nome)} ▾</button>`;
}
export async function financeiroEscolherContaFiltro() {
    if (!financeiroContasMultiplas() || typeof window.rzEscolher !== 'function') return;
    const opcoes = [{ valor: '__todas', titulo: 'Todas as contas', icone: 'layers' }]
        .concat(financeiroContasInfo.contas.map(c => ({ valor: c.id, titulo: c.nome, sub: c.titular_tipo === 'empresa' ? 'Empresa' : (c.titular_nome || ''), icone: c.titular_tipo === 'empresa' ? 'building-2' : 'user' })));
    const v = await window.rzEscolher({ titulo: 'Ver qual conta', opcoes });
    if (!v) return;
    financeiroContaFiltro = v === '__todas' ? null : v;
    if (document.getElementById('tab-mensal')?.classList.contains('active')) { financeiroAtualizarKpis('mensal'); renderMensalidades(); renderOutrasReceitas(); }
    if (document.getElementById('tab-saidas')?.classList.contains('active')) { financeiroAtualizarKpis('saidas'); renderSaidas(); }
}
// ---------------------------------------------------------------------------
// v1.35.0 (P4b · B1b) — DIVISÃO: quem arca com o movimento. Leitura e escrita no
// banco (fn_divisao_movimento / fn_divisao_excecao_definir); a tela só mostra.
// ---------------------------------------------------------------------------
const DIVISAO_ORIGEM = {
    excecao: 'Ajustada só neste lançamento',
    contrato: 'Pela divisão do contrato',
    propriedade: 'Pela propriedade do imóvel',
    cartao: 'Fica com o titular do cartão (compra sem ativo)',
    empresa: 'Fica com a empresa (sem imóvel nem divisão)'
};
const pctBR = (v) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + '%';
// empilhar: true quando a Divisão sai de um Sheet que deve continuar atrás (a fatura do cartão).
function financeiroAcaoDivisao(origemTipo, id, valor, ajustada, aoMudar, empilhar = false) {
    return [{ icone: 'split', titulo: ajustada ? 'Divisão: ajustada' : 'Divisão', sub: ajustada ? 'Ajustada só neste lançamento' : 'Quem arca com este valor',
        aoTocar: () => financeiroAbrirDivisao(origemTipo, id, valor, aoMudar, { empilhar }) }];
}
async function financeiroAbrirDivisao(origemTipo, id, valor, aoMudar, opcoes = {}) {
    const { data, error } = await dbAuth.rpc('fn_divisao_movimento', { p_origem_tipo: origemTipo, p_origem_id: id });
    if (error) { rzToast('Não consegui ler a divisão: ' + error.message, { tipo: 'danger' }); return; }
    const linhas = Array.isArray(data) ? data : [];
    const origem = linhas[0]?.origem || 'empresa';
    const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const compFechada = window.RZ_FIN_COMPETENCIA_FECHADA === true;
    const rows = linhas.map(l => `<div class="rz-row"><div class="rz-ic${l.origem === 'empresa' ? ' rz-neu' : ''}"><svg data-lucide="${l.origem === 'empresa' ? 'building-2' : 'user'}"></svg></div>
        <div class="rz-tx"><b>${esc(l.nome)}</b><span>${formatarMoedaBR(Number(valor || 0) * Number(l.percentual || 0) / 100)}${l.pessoa_id || l.origem === 'empresa' ? '' : ' · externo'}</span></div>
        <div class="rz-rt"><b>${pctBR(l.percentual)}</b></div></div>`).join('');
    const nota = compFechada ? '<p style="margin:8px 0 0;font-size:var(--fs-sec,12.5px);color:var(--muted)">Competência fechada: a divisão só muda reabrindo o fechamento.</p>' : '';
    const botoes = compFechada ? '' : `<div class="rz-sh-f">${origem === 'excecao' ? '<button type="button" class="rz-btn rz-btn-2" data-div-padrao>Voltar ao padrão</button>' : ''}<button type="button" class="rz-btn rz-btn-1${origem === 'excecao' ? '' : ' rz-wide'}" data-div-editar>Editar divisão</button></div>`;
    const sheet = abrirSheet(rzSheetCabecalho('Divisão', DIVISAO_ORIGEM[origem] || '') + `<div class="rz-sh-b"><div class="rz-card rz-list">${rows}</div>${nota}</div>${botoes}`, { empilhar: !!opcoes.empilhar });
    sheet.querySelector('[data-div-editar]')?.addEventListener('click', () => {
        if (typeof podeUsar === 'function' && !podeUsar('financeiro.divisao.editar').ok) { window.rzMostrarBloqueio?.('financeiro.divisao.editar'); return; }
        financeiroEditarDivisao(origemTipo, id, valor, origem === 'empresa' ? [] : linhas, aoMudar);
    });
    sheet.querySelector('[data-div-padrao]')?.addEventListener('click', async () => {
        if (typeof podeUsar === 'function' && !podeUsar('financeiro.divisao.editar').ok) { window.rzMostrarBloqueio?.('financeiro.divisao.editar'); return; }
        await financeiroGravarDivisao(origemTipo, id, [], aoMudar);
        fecharSheet();
    });
}
async function financeiroGravarDivisao(origemTipo, id, itens, aoMudar) {
    const { data, error } = await dbAuth.rpc('fn_divisao_excecao_definir', { p_origem_tipo: origemTipo, p_origem_id: id, p_itens: itens });
    if (error) { rzToast(error.message, { tipo: 'danger' }); return false; }
    rzToast(data?.mensagem || 'Feito.', { tipo: data?.ok ? 'success' : 'danger' });
    if (!data?.ok) return false;
    aoMudar?.(data.acao === 'divisao_ajustada');
    return true;
}
// v1.49.0 — "Dividir com outras pessoas" na Nova despesa: abre o editor com quem pagou já na lista.
function financeiroDividirNovaDespesa(id, valor, contaId) {
    const conta = (financeiroContasInfo.contas || []).find(c => c.id === contaId);
    const pagador = conta && conta.titular_tipo === 'pessoa' && conta.pessoa_id
        ? [{ pessoa_id: conta.pessoa_id, nome: conta.titular_nome || conta.nome, percentual: 100 }] : [];
    financeiroEditarDivisao('lancamento', id, valor, pagador, () => { lancamentos && renderSaidas(); });
}
async function financeiroEditarDivisao(origemTipo, id, valor, atuais, aoMudar) {
    // v1.35.1 — editor único de divisão (raiz-ui rzEditarDivisao), o mesmo do contrato e do ativo
    const lista = (typeof pessoas !== 'undefined' && Array.isArray(pessoas)) ? pessoas : [];
    // v1.53.0 — reabre no modo salvo (% · cotas · valor): o divisao_excecao guarda modo, cotas e valor por pessoa
    let salvo = {};
    try {
        const { data } = await dbAuth.from(origemTipo === 'mensalidade' ? 'mensalidades' : 'lancamentos').select('divisao_excecao').eq('id', id).maybeSingle();
        (Array.isArray(data?.divisao_excecao) ? data.divisao_excecao : []).forEach(x => { if (x?.pessoa_id) salvo[x.pessoa_id] = x; });
    } catch (e) { /* sem o modo salvo, abre em % */ }
    rzEditarDivisao({
        titulo: 'Editar divisão', sub: 'Só este lançamento', nota: 'O contrato e a propriedade do imóvel não mudam. Quem divide precisa estar em Pessoas (nome e WhatsApp bastam).',
        itens: atuais.map(l => ({ pessoa_id: l.pessoa_id || null, nome_externo: l.pessoa_id ? null : (l.nome_externo || l.nome), nome: l.nome, percentual: Number(l.percentual),
            modo: salvo[l.pessoa_id]?.modo === 'igual' ? 'percentual' : salvo[l.pessoa_id]?.modo, cotas: salvo[l.pessoa_id]?.cotas ?? null, valor: salvo[l.pessoa_id]?.valor ?? null })),
        modos: true, // v1.53.0
        candidatos: lista.filter(p => p.id).sort((a, b) => String(a.nome).localeCompare(String(b.nome)))
            .map(p => ({ id: p.id, nome: p.nome, sub: Number(p.percentualCotasEmpresa) > 0 ? 'Sócio' : '' })),
        permitirExterno: false, valorBase: Number(valor || 0), igualar: true, // v1.49.0 — D60 e "Dividir igual"
        aoSalvar: (itens, info) => financeiroGravarDivisao(origemTipo, id, itens.map(i => ({ pessoa_id: i.pessoa_id, percentual: i.percentual,
            modo: info?.modo && info.modo !== 'percentual' ? info.modo : (info?.igual ? 'igual' : 'percentual'), cotas: i.cotas, valor: i.valor })), aoMudar)
    });
}

/** Linha "Conta: <nome>" nos sheets de recebimento/despesa (só com mais de 1 conta). */
function financeiroAcaoConta(origemTipo, id, contaId, aoMudar) {
    if (!financeiroContasMultiplas()) return [];
    return [{ icone: 'wallet', titulo: `Conta: ${financeiroNomeConta(contaId) || '—'}`, sub: 'Trocar a conta', codigo: 'financeiro.contas.escolher',
        aoTocar: async () => {
            if (typeof window.rzEscolher !== 'function') return;
            const v = await window.rzEscolher({ titulo: 'Mover para a conta', opcoes: financeiroContasInfo.contas.map(c => ({ valor: c.id, titulo: c.nome, sub: c.id === contaId ? 'Conta atual' : (c.titular_tipo === 'empresa' ? 'Empresa' : (c.titular_nome || '')), icone: c.titular_tipo === 'empresa' ? 'building-2' : 'user' })) });
            if (!v || v === contaId) return;
            const { data, error } = await dbAuth.rpc('fn_lancamento_definir_conta', { p_origem_tipo: origemTipo, p_origem_id: id, p_conta_id: v });
            if (error) { mostrarToast(error.message, 'danger'); return; }
            mostrarToast(data?.mensagem || 'Feito.', data?.ok ? 'success' : 'danger');
            if (data?.ok) aoMudar?.(v);
        } }];
}

// v1.120.0 (dem 6ab1335a, D4/D6) — no lugar dos 4 KPIs e da faixa "por natureza" (v1.95.0): o quadro Resultado + Movimentação com as
// colunas Previsto · Recebido/Pago · Atraso · A vencer (financeiro-natureza.js, números da fn_financeiro_resumo_mes). Os 4 KPIs continuam
// sendo lidos (ids usados por outras telas), só ficam escondidos.
function financeiroQuadro(aba, tipo, comp, idPrevisto) {
    const grade = document.getElementById(idPrevisto)?.closest('.rz-kpis');
    if (!grade) return;
    grade.hidden = true;
    document.getElementById('fin-natureza-' + aba)?.remove(); // faixa antiga, se ficou de uma versão anterior em cache
    let el = document.getElementById('fin-quadro-' + aba);
    if (!el) { el = document.createElement('div'); el.id = 'fin-quadro-' + aba; grade.insertAdjacentElement('afterend', el); }
    quadroRender({ el, dbAuth, clienteId: CLIENTE_ID_SUPABASE, competencia: String(comp).slice(0, 7) + '-01', ramos: lenteRamos(),
        contaId: financeiroContaFiltro || null, tipo,
        aoTocarAtraso: tipo === 'recebimento' && typeof abrirTelaAtrasados === 'function' ? () => abrirTelaAtrasados() : null }); // o "Em atraso" que era KPI
}

async function financeiroAtualizarKpis(aba) {
    const tipo = aba === 'mensal' ? 'recebimento' : 'saida';
    const comp = financeiroCompetenciaAtual || financeiroCompetenciaHojeISO();
    const idsMensal = { previsto: 'fin-kpi-mensal-previsto', realizado: 'mensal-resumo-recebido', em_atraso: 'mensal-resumo-atraso', em_aberto: 'mensal-resumo-avencer' };
    const idsSaidas = { previsto: 'saidas-resumo-total', realizado: 'saidas-resumo-pago', em_atraso: 'saidas-resumo-atrasado', em_aberto: 'saidas-resumo-avencer' };
    const ids = aba === 'mensal' ? idsMensal : idsSaidas;
    // Zera visualmente enquanto busca (evita mostrar o total do mês anterior
    // por 1 instante como se já fosse do mês novo).
    Object.values(ids).forEach(id => { const el = document.getElementById(id); if (el) el.textContent = '...'; });
    financeiroQuadro(aba, tipo, comp, ids.previsto); // v1.120.0 — quadro Resultado + Movimentação (sem await; não depende dos totais)
    try {
        const contasPrimeiraVez = financeiroContasInfo.clienteId !== CLIENTE_ID_SUPABASE; // v1.33.0
        await financeiroGarantirContas();
        if (contasPrimeiraVez && financeiroContasMultiplas()) { if (aba === 'mensal') renderMensalidades(); else renderSaidas(); } // chip "Conta" aparece
        const { data, error } = await dbAuth.rpc('fn_financeiro_totalizadores_por_conta', { p_cliente_id: CLIENTE_ID_SUPABASE, p_competencia: comp, p_tipo: tipo, p_conta_id: financeiroContaFiltro });
        if (error) throw error;
        const linha = (data && data[0]) || { previsto: 0, realizado: 0, em_atraso: 0, em_aberto: 0 };
        Object.entries(ids).forEach(([campo, id]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = formatarMoedaBR(Number(linha[campo] || 0));
        });
    } catch (e) {
        console.error('[financeiro] fn_financeiro_totalizadores', e);
        Object.values(ids).forEach(id => { const el = document.getElementById(id); if (el) el.textContent = 'R$ 0'; });
        if (typeof mostrarToast === 'function') mostrarToast('Totais do mês indisponíveis agora.', 'danger');
    }
}

/** Desenha o cabeçalho novo (competência + chips de nível) de uma das 3
 * abas do grupo Financeiro. Chamado 1x por troca de aba (montarAbaFinanceiro)
 * e pelo flip de competência. */
function financeiroRenderCabecalho(aba) {
    if (!financeiroCompetenciaAtual) financeiroDefinirCompetencia(financeiroCompetenciaHojeISO());
    const elLabel = document.getElementById(`fin-competencia-label-${aba}`);
    if (elLabel) elLabel.textContent = financeiroCompetenciaLabel(financeiroCompetenciaAtual);
    const elChips = document.getElementById(`fin-chips-nivel-${aba}`);
    if (elChips) elChips.innerHTML = financeiroChipsNivelHtml(aba);
    // v1.28.0 — card "Rotinas de <mês>" (UXR-25) no lugar da grade 3x2.
    const elRot = document.getElementById(`fin-rotinas-${aba}`);
    if (elRot) elRot.innerHTML = ''; // v1.99.0 (D3) — as rotinas foram para o ⋮ (abrirLancarFinanceiro)
    financeiroRenderCadeadoCompetencia(); // v1.20.0 (demanda 7bdcb8d4)
    financeiroVerificarRotinaFechamento(); // v1.30.1 — a função decide se precisa ir ao banco
    if (aba === 'mensal' || aba === 'saidas') financeiroAtualizarKpis(aba);
    if (aba === 'saidas') financeiroRecarregarSaidas(); // v1.27.2 (v1.73.0: a Simulação de venda foi para o ⋮ do plano no ativo)
    // Entrega F.2 — card de Fechar/Reabrir dentro do chip Fechamento
    // (REGRAS §11.1). Ponte global pra js/fechamento.js, módulo isolado
    // (mesmo padrão de mostrarToast/abrirSheetAcoes usados aqui).
    // CORRIGIDO v1.15.0 (QUA-01, achado nesta mesma entrega) — antes só
    // chamava pra aba==='conciliacao'; o botão dedicado (cadeado) vive nos
    // 3 chips (REGRAS §11.1), então precisa ser redesenhado nos 3, não só
    // quando o usuário abre Fechamento — senão Recebimentos/Saídas ficavam
    // com o cadeado do estado errado (ou vazio) até visitar Fechamento
    // pelo menos 1x na sessão. fechamentoAtualizarCard já redesenha os 3
    // botões de uma vez (FECHAMENTO_IDS_BOTAO), então chamar aqui pras 3
    // abas não duplica nada.
    if (typeof fechamentoAtualizarCard === 'function') fechamentoAtualizarCard();
}

        let gruposInadimplenciaAbertos = null; // v1.179.1 — idem, cortinas de Atrasados
        let mensalChipStatus = 'todos'; // v1.178.9 — chip de status (Recebimentos): todos · pago · atrasado · a_vencer
        let mensalUltimasFiltradas = [];   // v1.120.0 — para recontar os chips quando as receitas sem contrato chegam
        let outrasReceitasStatus = [];     // v1.120.0 — status (pago · atrasado · a_vencer) das receitas sem contrato do mês, na lente

        // v1.52.0 — overlay de busca da aba Cobrança, mesmo padrão.
        // v1.179.1 — achado do Nicola: caminho pra Atrasados mais visível —
        // toque em "Em atraso" (hero de Recebimentos) mostra o "< Voltar"
        // condicional lá, mesmo padrão de btn-voltar-financeiro/-saidas.
        export function abrirTelaAtrasados() {
            switchTab('tab-inadimplencia');
            document.getElementById('btn-voltar-inadimplencia')?.classList.remove('hidden');
        }

        export function abrirBuscaInadimplencia() {
            // v1.43.0 — a busca é a barra digitável da tela (o formulário não abre mais)
            financeiroLigarBusca('inad');
            document.getElementById('fin-busca-q-inad')?.focus();
        }

        export function fecharBuscaInadimplencia() {
            document.getElementById('modal-busca-inadimplencia').classList.add('hidden');
        }

        // v1.51.0 — "Financeiro" no box da ficha abre a aba cheia já
        // filtrada por este imóvel, com "< Voltar" pra retornar. Fora deste
        // fluxo (uso normal pela barra inferior), o botão de voltar
        // continua escondido — só aparece quando entrou por aqui.
        let financeiroFiltradoOrigem = null;

        export function abrirFinanceiroFiltradoImovel(imovelId, nomeEmpreendimento) {
            financeiroFiltradoOrigem = fichaImovelAtualId;
            document.getElementById('men-filtro-imovel').value = imovelId;
            document.getElementById('men-filtro-imovel-resumo').textContent = nomeEmpreendimento;
            switchTab('tab-mensal');
            document.getElementById('btn-voltar-financeiro')?.classList.remove('hidden');
            renderMensalidades();
        }

        export function voltarDoFinanceiroFiltrado() {
            document.getElementById('btn-voltar-financeiro')?.classList.add('hidden');
            document.getElementById('men-filtro-imovel').value = 'todos';
            document.getElementById('men-filtro-imovel-resumo').textContent = 'Todos';
            const origem = financeiroFiltradoOrigem;
            financeiroFiltradoOrigem = null;
            if (origem) { abrirFichaImovel(origem); } else { renderMensalidades(); }
        }

        // "Atrasado" NUNCA é lido de um campo gravado — sempre calculado
        // (vencimento < hoje). Mesma lição já aprendida em Recebimentos
        // (v1.63.0): gravar esse estado já causou bug de badge errado.
        // Status de uma linha de Saídas para chips e filtro: compra de cartão segue a fatura (paga, em atraso ou a
        // vencer pelo vencimento da fatura); as demais despesas seguem o próprio lançamento.
        function financeiroStatusSaida(d) {
            const f = d.faturaId ? financeiroFaturasInfo.porId[d.faturaId] : null;
            if (f) {
                if (f.status === 'paga') return 'pago';
                const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
                return (f.data_vencimento && new Date(f.data_vencimento + 'T00:00:00') < hoje) ? 'atrasado' : 'a_vencer';
            }
            return d.status === 'realizado' ? 'pago' : estaAtrasadaDespesa(d) ? 'atrasado' : 'a_vencer';
        }

        // Mês em que a linha aparece em Saídas: compra de cartão aparece no mês da fatura, não no da compra.
        function financeiroCompetenciaSaida(d) {
            const f = d.faturaId ? financeiroFaturasInfo.porId[d.faturaId] : null;
            return f?.competencia || d.competencia;
        }

        export function estaAtrasadaDespesa(d) {
            if (d.status !== 'previsto' || !d.vencimento) return false;
            const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
            return new Date(d.vencimento + 'T00:00:00') < hoje;
        }

        // ENTREGA F.3 (21/09/2026) — perdeu o <select> de competência (ver
        // nota grande no topo do arquivo): a lista agora lê
        // financeiroCompetenciaAtual direto, sem popular opção nenhuma pra
        // isso. Ativo/Fornecedor continuam exatamente como antes.
        export function popularFiltrosSaidas() {
            const selAtivo = document.getElementById('saidas-filtro-ativo-select');
            const selFornecedor = document.getElementById('saidas-filtro-fornecedor');
            if (!selAtivo || !selFornecedor) return;

            const valAtivo = selAtivo.value || 'todos';
            const valForn = selFornecedor.value || 'todos';

            const ativosUsados = [...new Map(lancamentos.filter(d => d.ativoId).map(d => [d.ativoId, d.ativoNome])).entries()];
            selAtivo.innerHTML = '<option value="todos">Todos</option>' + ativosUsados.map(([id, nome]) => `<option value="${id}">${escapeHtmlSaidas(nome)}</option>`).join('');
            selAtivo.value = ativosUsados.some(([id]) => id === valAtivo) ? valAtivo : 'todos';

            const fornecedoresUsados = [...new Map(lancamentos.filter(d => d.parteId).map(d => [d.parteId, d.parteNome])).entries()];
            selFornecedor.innerHTML = '<option value="todos">Todos</option>' + fornecedoresUsados.map(([id, nome]) => `<option value="${id}">${escapeHtmlSaidas(nome)}</option>`).join('');
            selFornecedor.value = fornecedoresUsados.some(([id]) => id === valForn) ? valForn : 'todos';
        }

        // v1.6.5 — achado do Nicola: "Atrasado" do hero de Saídas filtra a
        // própria lista (mesmo <select> escondido que "Buscar" já usa) em
        // vez de navegar — Saídas não tem uma tela de inadimplência própria
        // como Recebimentos tem (tab-inadimplencia é só de recebimento).
        export function filtrarSaidasPorStatus(status) {
            const sel = document.getElementById('saidas-filtro-status');
            if (!sel) return;
            sel.value = status;
            renderSaidas();
            document.getElementById('lista-saidas')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        // v1.178.9 — achado do Nicola: chips de status em Saídas, mesmo
        // padrão de Recebimentos — reaproveita o <select> escondido
        // (saidas-filtro-status) que "Buscar" já usava como guarda de estado.
        export function renderChipsSaidas(filtradas) {
            const wrap = document.getElementById('saidas-chips-status');
            if (!wrap) return;
            const contagem = { todos: 0, pago: 0, atrasado: 0, a_vencer: 0 };
            const faturasContadas = new Set(); // a fatura do cartão conta como uma conta só (v1.39.0)
            filtradas.forEach(d => {
                if (d.faturaId) { if (faturasContadas.has(d.faturaId)) return; faturasContadas.add(d.faturaId); }
                contagem.todos++; contagem[financeiroStatusSaida(d)]++;
            });
            const atual = document.getElementById('saidas-filtro-status')?.value || 'todos';
            const chips = [
                { chave: 'todos', rotulo: 'Todas', n: contagem.todos },
                { chave: 'pago', rotulo: 'Pagas', n: contagem.pago },
                { chave: 'a_vencer', rotulo: 'A vencer', n: contagem.a_vencer },
                { chave: 'atrasado', rotulo: 'Atrasadas', n: contagem.atrasado },
            ];
            wrap.innerHTML = chips.map(c => `<button type="button" onclick="filtrarSaidasPorChip('${c.chave}')" class="rz-chip ${atual === c.chave ? 'rz-on' : ''}">${c.rotulo} <span class="rz-n">${c.n}</span></button>`).join('') + financeiroChipContaHtml(); // v1.33.0
        }

        // Chip — mesmo <select> de sempre, sem o scroll do toque no hero
        // (os chips já ficam colados na lista, não precisam rolar até ela).
        export function filtrarSaidasPorChip(chave) {
            const sel = document.getElementById('saidas-filtro-status');
            if (!sel) return;
            sel.value = chave;
            renderSaidas();
        }

        // v1.179.2 — achado do Nicola: padroniza Saídas com Recebimentos —
        // toque na linha abre um menu (⋮) com as opções daquele status, em
        // vez de pular direto pro formulário completo. "Estornar pagamento"
        // vira opção direta do menu pra quem já pagou (mesma agilidade que
        // Recebimentos já tinha) — Ver detalhe/Dar baixa continuam abrindo
        // o formulário de sempre (despesa não tem baixa "leve" separada
        // como mensalidade tem).
        // v1.29.0 (RF-18.22/18.25, parte Financeiro — demanda 4a369778) — de
        // onde a despesa veio: quando nasceu de uma ocorrência de item de
        // controle (origem_tipo='ocorrencia_controle'), devolve o item, a data
        // da ocorrência e o vínculo (ativo ou "da empresa") para o ⋮ mostrar
        // e abrir a ficha do item (ponte abrirAlertaItemControle do index).
        async function origemDaDespesa(d) {
            if (d.origemTipo !== 'ocorrencia_controle' || !d.origemId) return null;
            try {
                const { data, error } = await dbAuth.from('cofre_ocorrencias_controle')
                    .select('id, competencia, data_prevista_atual, item_controle_id, cofre_itens_controle(id, titulo, ativo_id, contrato_id, empresa_id)')
                    .eq('cliente_id', CLIENTE_ID_SUPABASE).eq('id', d.origemId).maybeSingle();
                if (error || !data) return null;
                const item = data.cofre_itens_controle || {};
                return { itemId: item.id || data.item_controle_id, ativoId: item.ativo_id || null, titulo: item.titulo || 'Item de controle',
                         data: data.data_prevista_atual || data.competencia, daEmpresa: !item.ativo_id && !item.contrato_id };
            } catch (e) { console.warn('[financeiro] origem da despesa:', e.message); return null; }
        }

        // v1.27.3 — comprovante guardado no Cofre da empresa para a despesa da licença.
        async function comprovanteDaDespesa(d) {
            if (d.origemTipo !== 'licenca' || !d.origemId) return null;
            try {
                const { data } = await dbAuth.from('cofre_documento_vinculos')
                    .select('documento_id, cofre_documentos(storage_path, bucket, nome_exibicao, status)')
                    .eq('cliente_id', CLIENTE_ID_SUPABASE).eq('entidade_tipo', 'pagamento').eq('entidade_id', d.origemId);
                const doc = (data || []).map(v => v.cofre_documentos).find(x => x && x.status !== 'excluido');
                if (!doc) return null;
                const { data: s } = await dbAuth.storage.from(doc.bucket || 'cofre-documentos').createSignedUrl(doc.storage_path, 600);
                return s?.signedUrl || null;
            } catch (e) { console.warn('[financeiro] comprovante da despesa:', e.message); return null; }
        }

        // v1.68.0 (usos fatia 6b — FICHA_FATIA6 F6-7 v1.3 e D6-4c, de acordo do Nicola 15/10 22:16 e 22:27) — DESTINO e DIVISÃO do
        // lançamento. Destino: o lançamento inteiro vai para a obra, a safra, a etapa ou o item (fn_lancamento_destinar). Dividir em
        // partes: como a retirada, a parte 1 fica no lançamento original (mesmo id e conciliação) e as outras viram lançamentos com
        // categoria e destino próprios (fn_lancamento_dividir); a soma é sempre o total e "Unir as partes" desfaz (fn_lancamento_unir).
        async function lancExtrasDestino(id) {
            try {
                const { data } = await dbAuth.from('lancamentos')
                    .select('dividido_de, item_controle_id, ativo_fase_id, ciclo_id, ativo_programa_id, cofre_itens_controle(titulo), ativo_fases(nome), ciclos(nome)')
                    .eq('id', id).maybeSingle();
                if (!data) return null;
                const raiz = data.dividido_de || id;
                const { data: grupo } = await dbAuth.from('lancamentos').select('id').or(`id.eq.${raiz},dividido_de.eq.${raiz}`);
                return { ...data, raiz, partes: (grupo || []).length,
                    destinoNome: data.cofre_itens_controle?.titulo || data.ativo_fases?.nome || data.ciclos?.nome || (data.ativo_programa_id ? 'Programa' : '') };
            } catch (e) { console.warn('[financeiro] destino do lançamento:', e.message); return null; }
        }
        async function arvoreDestinos(ativoId) {
            if (!ativoId) return [];
            const { data, error } = await dbAuth.rpc('fn_lancamento_destinos', { p_ativo_id: ativoId });
            if (error) { console.warn('[financeiro] destinos:', error.message); return []; }
            const ops = [];
            (data || []).forEach(p => {
                ops.push({ chave: 'ativo_programa_id:' + p.id, rotulo: p.nome + ' (inteiro)', nivel: 0 });
                const ciclos = p.ciclos || [];
                ciclos.forEach(c => {
                    ops.push({ chave: 'ciclo_id:' + c.id, rotulo: c.nome + (c.situacao === 'fechado' ? ' · fechada' : ''), nivel: 1 });
                    (p.fases || []).filter(f => f.ciclo_id === c.id).forEach(f => ops.push({ chave: 'ativo_fase_id:' + f.id, rotulo: f.nome, nivel: 2 }));
                });
                (p.fases || []).filter(f => !f.ciclo_id).forEach(f => ops.push({ chave: 'ativo_fase_id:' + f.id, rotulo: f.nome, nivel: 1 }));
                (p.itens || []).forEach(i => ops.push({ chave: 'item_controle_id:' + i.id, rotulo: 'Item: ' + i.titulo, nivel: 1 }));
            });
            return ops;
        }
        const destinoJson = (chave) => { if (!chave) return {}; const [k, v] = chave.split(':'); return { [k]: v }; };
        async function recarregarSaidasDepoisDe(id, acao) {
            lancamentos = await carregarLancamentosSupabase();
            emitirEscrita('lancamento', { id, acao });
            renderSaidas();
        }
        async function financeiroAbrirDestino(d) {
            const ops = await arvoreDestinos(d.ativoId);
            if (!ops.length) { rzToast('Este ativo não tem obra nem safra.', { tipo: 'danger' }); return; }
            const esc = escapeHtmlSaidas;
            const item = (o) => `<button type="button" class="rz-act" data-dest="${esc(o.chave)}" style="padding-left:${12 + o.nivel * 16}px"><div class="rz-ic"><svg data-lucide="${o.chave.startsWith('item') ? 'list-checks' : o.chave.startsWith('ativo_fase') ? 'milestone' : o.chave.startsWith('ciclo') ? 'refresh-cw' : 'package'}"></svg></div><div>${esc(o.rotulo)}</div></button>`;
            const sheet = abrirSheet(rzSheetCabecalho('Destino', `${esc(d.descricao || 'Despesa')} · ${formatarMoedaBR(d.valor)}`) +
                `<div class="rz-sh-b"><p style="margin:0 0 10px;font-size:var(--fs-corpo,14px);color:var(--muted)">O lançamento inteiro vai para o ponto escolhido. Para dividir entre vários, use "Dividir em partes".</p>${ops.map(item).join('')}
                <button type="button" class="rz-act" data-dest=""><div class="rz-ic"><svg data-lucide="x"></svg></div><div>Sem destino<small>Fica só no ativo</small></div></button></div>`);
            if (typeof lucide !== 'undefined') lucide.createIcons();
            sheet.querySelectorAll('[data-dest]').forEach(b => b.addEventListener('click', async () => {
                const { data, error } = await dbAuth.rpc('fn_lancamento_destinar', { p_lancamento_id: d.id, p_destino: destinoJson(b.dataset.dest), p_canal: 'app' });
                if (error) { rzToast(error.message || 'Não foi possível.', { tipo: 'danger' }); return; }
                fecharSheet();
                rzToast(b.dataset.dest ? 'Destino gravado.' : 'Destino retirado.');
                if (typeof d.aposGravar === 'function') { emitirEscrita('receita', { id: d.id, acao: 'destino' }); d.aposGravar(); } // v1.83.0 — receita
                else await recarregarSaidasDepoisDe(d.id, 'destino');
            }));
        }
        async function financeiroDividirLancamento(d, extras) {
            const cat = (await carregarCatalogoCategorias()) || [];
            const ops = await arvoreDestinos(d.ativoId);
            const raiz = extras?.raiz || d.id;
            const { data: grupo } = await dbAuth.from('lancamentos').select('id, valor, categoria, descricao, dividido_de, criado_em, item_controle_id, ativo_fase_id, ciclo_id, ativo_programa_id')
                .or(`id.eq.${raiz},dividido_de.eq.${raiz}`);
            const linhas = (grupo || []).sort((a, b) => (a.dividido_de ? 1 : 0) - (b.dividido_de ? 1 : 0) || String(a.criado_em).localeCompare(String(b.criado_em)));
            const chaveDe = (x) => x.item_controle_id ? 'item_controle_id:' + x.item_controle_id : x.ativo_fase_id ? 'ativo_fase_id:' + x.ativo_fase_id
                : x.ciclo_id ? 'ciclo_id:' + x.ciclo_id : x.ativo_programa_id ? 'ativo_programa_id:' + x.ativo_programa_id : '';
            const total = Math.round(linhas.reduce((t, x) => t + Number(x.valor || 0), 0) * 100) / 100 || d.valor;
            const partes = linhas.length > 1
                ? linhas.map(x => ({ valor: Number(x.valor || 0), categoria: x.categoria, destino: chaveDe(x), descricao: x.descricao || '' }))
                : [{ valor: total, categoria: d.categoria, destino: linhas[0] ? chaveDe(linhas[0]) : '', descricao: d.descricao || '' },
                   { valor: 0, categoria: d.categoria, destino: '', descricao: '' }];
            const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
            const resto = () => r2(total - partes.slice(1).reduce((t, p) => t + (Number(p.valor) || 0), 0));
            const esc = escapeHtmlSaidas;
            const est = 'box-sizing:border-box;height:44px;padding:0 10px;border:1.5px solid var(--line);border-radius:var(--r-ctl);font:inherit;font-size:16px;background:var(--card);color:var(--ink)';
            const grupos = cat.filter(c => !c.categoria_pai && c.direcao === 'saida' && cat.some(f => f.categoria_pai === c.codigo));
            const optsCat = (sel) => grupos.map(g => `<optgroup label="${esc(g.nome)}">${cat.filter(f => f.categoria_pai === g.codigo && f.direcao === 'saida')
                .map(f => `<option value="${esc(f.codigo)}" ${f.codigo === sel ? 'selected' : ''}>${esc(f.nome)}</option>`).join('')}</optgroup>`).join('')
                + (sel && !cat.some(f => f.codigo === sel) ? `<option value="${esc(sel)}" selected>${esc(rotuloCategoriaSaida(sel))}</option>` : '');
            const optsDest = (sel) => `<option value="">Sem destino</option>` + ops.map(o => `<option value="${esc(o.chave)}" ${o.chave === sel ? 'selected' : ''}>${' '.repeat(o.nivel * 3)}${esc(o.rotulo)}</option>`).join('');
            const sheet = abrirSheet(rzSheetCabecalho(linhas.length > 1 ? 'Refazer a divisão' : 'Dividir em partes', `${esc(d.descricao || 'Despesa')} · ${formatarMoedaBR(total)}`) +
                `<div class="rz-sh-b" data-dl-corpo></div><div class="rz-sh-f"><button type="button" class="rz-btn rz-btn-2" data-dl-cancelar>Cancelar</button><button type="button" class="rz-btn rz-btn-1" data-dl-salvar>Salvar partes</button></div>`);
            const corpo = sheet.querySelector('[data-dl-corpo]'), salvar = sheet.querySelector('[data-dl-salvar]');
            const valido = () => partes.length >= 2 && partes.length <= 20 && resto() > 0 && partes.slice(1).every(p => Number(p.valor) > 0);
            const atualizar = () => {
                partes[0].valor = resto();
                const el0 = corpo.querySelector('[data-dl-resto]'); if (el0) { el0.textContent = formatarMoedaBR(partes[0].valor); el0.style.color = partes[0].valor > 0 ? 'var(--ink)' : 'var(--danger)'; }
                const msg = corpo.querySelector('[data-dl-msg]');
                if (msg) msg.textContent = partes[0].valor > 0 ? (partes.slice(1).every(p => Number(p.valor) > 0) ? '' : 'Informe o valor de cada parte.') : 'As partes passam do total.';
                salvar.disabled = !valido();
            };
            const desenhar = () => {
                corpo.innerHTML = `<p style="margin:0 0 10px;font-size:var(--fs-corpo,14px);color:var(--muted);line-height:1.4">A soma das partes é sempre ${esc(formatarMoedaBR(total))}: a parte 1 fica com o restante e com a conciliação do extrato. Cada parte tem a sua categoria${ops.length ? ' e o seu destino' : ''}.</p>` +
                    partes.map((p, k) => `<div class="rz-card" style="padding:12px 14px;margin-bottom:8px">
                        <div style="display:flex;align-items:center;gap:10px"><b style="flex:1">Parte ${k + 1}</b>${k === 0
                            ? `<small style="color:var(--muted)">Restante</small><b data-dl-resto style="font-variant-numeric:tabular-nums">${esc(formatarMoedaBR(p.valor))}</b>`
                            : `<span style="color:var(--muted);font-size:var(--fs-corpo,14px)">R$</span><input type="number" inputmode="decimal" step="0.01" min="0" data-dl-valor="${k}" value="${p.valor || ''}" aria-label="Valor da parte ${k + 1}" style="${est};width:120px;text-align:right">` +
                              (partes.length > 2 ? `<button type="button" data-dl-tirar="${k}" aria-label="Tirar parte ${k + 1}" style="flex:none;width:40px;height:44px;border:0;background:none;color:var(--muted);display:grid;place-items:center;cursor:pointer"><svg data-lucide="trash-2" style="width:18px;height:18px"></svg></button>` : '')}</div>
                        <select data-dl-cat="${k}" aria-label="Categoria da parte ${k + 1}" style="${est};width:100%;margin-top:8px">${optsCat(p.categoria)}</select>
                        ${ops.length ? `<select data-dl-dest="${k}" aria-label="Destino da parte ${k + 1}" style="${est};width:100%;margin-top:8px">${optsDest(p.destino)}</select>` : ''}
                        <input type="text" data-dl-desc="${k}" value="${esc(p.descricao)}" placeholder="Descrição (opcional)" aria-label="Descrição da parte ${k + 1}" style="${est};width:100%;margin-top:8px">
                    </div>`).join('') +
                    (partes.length < 20 ? `<button type="button" class="rz-act" data-dl-add><div class="rz-ic"><svg data-lucide="plus"></svg></div><div>Adicionar parte<small>Até 20 partes</small></div></button>` : '') +
                    `<p data-dl-msg style="margin:8px 0 0;font-size:var(--fs-sec,12.5px);color:var(--danger)"></p>`;
                corpo.querySelectorAll('[data-dl-valor]').forEach(inp => inp.addEventListener('input', () => { partes[Number(inp.dataset.dlValor)].valor = r2(String(inp.value).replace(',', '.')); atualizar(); }));
                corpo.querySelectorAll('[data-dl-cat]').forEach(s => s.addEventListener('change', () => { partes[Number(s.dataset.dlCat)].categoria = s.value; }));
                corpo.querySelectorAll('[data-dl-dest]').forEach(s => s.addEventListener('change', () => { partes[Number(s.dataset.dlDest)].destino = s.value; }));
                corpo.querySelectorAll('[data-dl-desc]').forEach(inp => inp.addEventListener('input', () => { partes[Number(inp.dataset.dlDesc)].descricao = inp.value; }));
                corpo.querySelectorAll('[data-dl-tirar]').forEach(b => b.addEventListener('click', () => { partes.splice(Number(b.dataset.dlTirar), 1); desenhar(); }));
                corpo.querySelector('[data-dl-add]')?.addEventListener('click', () => { partes.push({ valor: 0, categoria: partes[0].categoria, destino: '', descricao: '' }); desenhar(); corpo.querySelector(`[data-dl-valor="${partes.length - 1}"]`)?.focus(); });
                if (typeof lucide !== 'undefined') lucide.createIcons();
                atualizar();
            };
            desenhar();
            sheet.querySelector('[data-dl-cancelar]')?.addEventListener('click', () => fecharSheet());
            salvar.addEventListener('click', async () => {
                if (!valido()) return;
                salvar.disabled = true;
                const { data, error } = await dbAuth.rpc('fn_lancamento_dividir', { p_lancamento_id: raiz, p_canal: 'app',
                    p_partes: partes.map(p => ({ valor: r2(p.valor), categoria: p.categoria || null, descricao: String(p.descricao || '').trim() || null, destino: destinoJson(p.destino) })) });
                if (error) { rzToast(error.message || 'Não consegui dividir.', { tipo: 'danger' }); salvar.disabled = false; return; }
                fecharSheet();
                rzToast(data?.mensagem || 'Lançamento dividido.');
                await recarregarSaidasDepoisDe(raiz, 'dividir');
            });
        }
        async function financeiroUnirLancamento(d, extras) {
            if (!await rzConfirmar({ titulo: 'Unir as partes', impacto: `As ${extras.partes} partes voltam a ser um lançamento só, com a categoria e o destino da parte 1.`, rotuloConfirmar: 'Unir' })) return;
            const { error } = await dbAuth.rpc('fn_lancamento_unir', { p_lancamento_id: extras.raiz, p_canal: 'app' });
            if (error) { rzToast(error.message || 'Não foi possível unir.', { tipo: 'danger' }); return; }
            rzToast('Partes unidas.');
            await recarregarSaidasDepoisDe(extras.raiz, 'unir');
        }
        function acoesDestinoDivisao(d, extras, realizado, compFechada) {
            if (!extras) return [];
            const acoes = [];
            if (d.ativoId) acoes.push({ icone: 'git-branch', titulo: 'Destino', sub: extras.destinoNome || 'Obra, safra, etapa ou item', aoTocar: () => financeiroAbrirDestino(d) });
            if (realizado && !compFechada) {
                acoes.push({ icone: 'layers', titulo: extras.partes > 1 ? 'Refazer a divisão' : 'Dividir em partes',
                    sub: extras.partes > 1 ? `${extras.partes} partes` : 'Categorias e destinos', aoTocar: () => financeiroDividirLancamento(d, extras) });
                if (extras.partes > 1) acoes.push({ icone: 'merge', titulo: 'Unir as partes', sub: 'Volta a um lançamento', aoTocar: () => financeiroUnirLancamento(d, extras) });
            }
            return acoes;
        }

        export async function rzAcoesDespesa(id) {
            const d = lancamentos.find(x => x.id === id); if (!d || typeof abrirSheetAcoes !== 'function') return;
            if (String(d.categoria || '').startsWith('inv_') && await (await import('./investimentos.js')).abrirLancamentoSeInvestimento(id)) return; // uma ficha só
            if (d.faturaId) { financeiroAbrirFatura(d.faturaId); return; } // compra de cartão se paga pela fatura, nunca sozinha
            const [urlComprovante, origem, extras] = await Promise.all([comprovanteDaDespesa(d), origemDaDespesa(d), lancExtrasDestino(id)]); // v1.68.0: destino e divisão
            // v1.29.0 (RF-18.22) — 1ª ação mostra de onde a despesa veio e abre o item.
            // v1.69.0 (item 57) — o ativo da despesa à vista, como 1ª linha (abre a ficha); sem ativo, "Da empresa"
            const acaoAtivo = [{ icone: d.ativoId ? 'building-2' : 'briefcase', titulo: d.ativoId ? 'Ativo: ' + (d.ativoNome || 'sem nome') : 'Da empresa',
                sub: extras?.destinoNome ? 'Destino: ' + extras.destinoNome : (d.ativoId ? 'Abrir a ficha do ativo' : 'Sem ativo ligado'),
                aoTocar: () => { if (d.ativoId && typeof window.abrirFichaAtivoNoChip === 'function') window.abrirFichaAtivoNoChip(d.ativoId, 'resumo'); } }];
            const acaoOrigem = origem ? [{ icone: 'link-2', titulo: `Origem: ${origem.titulo}`,
                sub: `Ocorrência de ${formatarDataBR(origem.data)}${origem.daEmpresa ? ' · da empresa' : ''}`,
                aoTocar: () => { if (typeof abrirAlertaItemControle === 'function') abrirAlertaItemControle(origem.itemId, origem.ativoId); } }] : [];
            // v1.10.0 (18/09/2026, rodada 10 — achado do Nicola: "continua
            // muito texto na frente da data" na linha de Saídas) — a linha
            // da lista virou só descrição + data nua (ver renderSaidas()
            // abaixo); categoria/parte/ativo/reembolsável, que saíram da
            // linha, entram aqui no sub do sheet de ações (ao tocar no
            // item), que é onde o Nicola pediu pra aparecerem agora
            // ("ao clicar no item, aí sim deve aparecer maiores informações").
            // v1.29.0 (RF-18.25) — vínculo à vista: sem ativo, diz "da empresa".
            const sub = `${rotuloCategoriaSaida(d.categoria)}${d.parteNome ? ' · ' + escapeHtmlSaidas(d.parteNome) : ''}${d.ativoNome ? ' · ' + escapeHtmlSaidas(d.ativoNome) : ' · da empresa'}${d.reembolsavel ? ' · reembolsável' : ''}`;
            if (d.status === 'realizado') {
                const acoesRealizado = [
                    ...acaoAtivo,
                    ...acaoOrigem,
                    { icone: 'text', titulo: 'Ver detalhe', aoTocar: () => abrirEditarDespesa(id) },
                ];
                if (urlComprovante) acoesRealizado.push({ icone: 'file-check-2', titulo: 'Ver comprovante', sub: 'Pix guardado no Cofre', aoTocar: () => rzDev('abrirExterno', urlComprovante) });
                // CORRIGIDO v1.15.0 — mesma regra de rzAcoesMensalidade
                // acima (REGRAS §11.1: competência fechada só permite ver
                // detalhes, nunca alterar).
                const compFechada = typeof window !== 'undefined' && window.RZ_FIN_COMPETENCIA_FECHADA === true;
                if (!compFechada) {
                    acoesRealizado.push({ icone: 'undo-2', titulo: 'Estornar pagamento', sub: 'Volta pra "a pagar"', tipo: 'bad', aoTocar: () => estornarPagamentoDespesa(id) });
                }
                // v1.179.5 — mesmo critério de rzAcoesMensalidade: só
                // aparece quando esta despesa veio de fato de uma
                // conciliação de extrato (origem_tipo='extrato' — despesa
                // criada pelo formulário normal não tem isso).
                if (d.origemTipo === 'extrato') {
                    acoesRealizado.push({ icone: 'file-search', titulo: 'Resumo da conciliação', sub: 'Data, origem, modo e canal', aoTocar: () => abrirResumoConciliacaoPorDestino('lancamento', id) });
                }
                // Entrega F.3/F.4 — mesma ação/mesma regra de rzAcoesMensalidade.
                if (!compFechada) {
                    acoesRealizado.push({
                        icone: d.incluirContabilidade === false ? 'plus-circle' : 'ban',
                        titulo: d.incluirContabilidade === false ? 'Incluir na contabilidade' : 'Fora da contabilidade',
                        sub: 'Pacote do contador',
                        codigo: 'financeiro.contabilidade_ajustar',
                        aoTocar: () => alternarIncluirContabilidade('lancamento', id),
                    });
                }
                acoesRealizado.push(...financeiroAcaoConta('lancamento', id, d.contaId, (v) => { d.contaId = v; renderSaidas(); })); // v1.33.0
                acoesRealizado.push(...financeiroAcaoDivisao('lancamento', id, d.valor, d.divisaoAjustada, (aj) => { d.divisaoAjustada = aj; renderSaidas(); })); // v1.35.0
                acoesRealizado.push(...acoesDestinoDivisao(d, extras, true, compFechada)); // v1.68.0
                abrirSheetAcoes({ titulo: escapeHtmlSaidas(d.descricao || 'Despesa'), sub, acoes: acoesRealizado });
                return;
            }
            abrirSheetAcoes({ titulo: estaAtrasadaDespesa(d) ? 'Em atraso' : 'A pagar', sub, acoes: [
                ...acaoAtivo,
                ...acaoOrigem,
                ...financeiroAcaoConta('lancamento', id, d.contaId, (v) => { d.contaId = v; renderSaidas(); }), // v1.33.0
                ...financeiroAcaoDivisao('lancamento', id, d.valor, d.divisaoAjustada, (aj) => { d.divisaoAjustada = aj; renderSaidas(); }), // v1.35.0
                ...acoesDestinoDivisao(d, extras, false, false), // v1.68.0
                { icone: 'check', titulo: 'Dar baixa / editar', sub: 'Abre o formulário completo', aoTocar: () => abrirEditarDespesa(id) },
                { icone: 'trash-2', titulo: 'Excluir despesa', tipo: 'bad', aoTocar: () => excluirDespesa(id) },
            ] });
        }

        // Entrega F.3/F.4 (21/09/2026, pedido explícito) — alterna o flag
        // incluir_contabilidade de 1 mensalidade/lançamento, via RPC central
        // (fn_financeiro_incluir_contabilidade — valida a funcionalidade
        // financeiro.contabilidade_ajustar de novo no banco, nunca confia só
        // no `codigo` do sheet). Usada por rzAcoesMensalidade/rzAcoesDespesa
        // acima. Item fora da contabilidade nunca some da lista (continua
        // "baixado" normalmente) — só sai do pacote enviado ao contador no
        // fechamento (fn_fechamento_calcular_contabil).
        export async function alternarIncluirContabilidade(tipo, id) {
            const lista = tipo === 'mensalidade' ? mensalidades : lancamentos;
            const item = lista.find(x => x.id === id);
            if (!item) return;
            const novoValor = item.incluirContabilidade === false;
            mostrarCarregamentoGlobal(novoValor ? 'Incluindo na contabilidade…' : 'Excluindo da contabilidade…');
            try {
                const { error } = await dbAuth.rpc('fn_financeiro_incluir_contabilidade', { p_tipo: tipo, p_id: id, p_incluir: novoValor });
                if (error) throw error;
                item.incluirContabilidade = novoValor;
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita(tipo === 'mensalidade' ? 'mensalidade' : 'despesa', { id, acao: 'incluir_contabilidade' });
                esconderCarregamentoGlobal();
                if (typeof mostrarToast === 'function') mostrarToast(novoValor ? 'Incluído no pacote da contabilidade.' : 'Não entra mais no pacote da contabilidade.', 'success');
                if (tipo === 'mensalidade') renderMensalidades(); else renderSaidas();
            } catch (e) {
                esconderCarregamentoGlobal();
                if (typeof mostrarToast === 'function') mostrarToast('Não consegui atualizar: ' + e.message, 'danger');
            }
        }

        export function renderSaidas() {
            const container = document.getElementById('lista-saidas');
            if (!container) return;
            if (!catalogoCategoriasLanc) carregarCatalogoCategorias().then(c => { if (c) renderSaidas(); }); // v1.31.0 — 1ª carga redesenha com nome/ícone do catálogo

            popularFiltrosSaidas();

            const fStatus = document.getElementById('saidas-filtro-status')?.value || 'todos';
            const fCategoria = document.getElementById('saidas-filtro-categoria')?.value || 'todos';
            const fAtivo = document.getElementById('saidas-filtro-ativo')?.value || 'todos';
            const fFornecedor = document.getElementById('saidas-filtro-fornecedor')?.value || 'todos';
            const termoBusca = (document.getElementById('saidas-busca-texto')?.value || '').trim().toLowerCase();

            // ENTREGA F.3 (21/09/2026 — achado do Nicola: com o card de
            // competência no topo, a lista não precisa mais do próprio
            // filtro/agrupamento por mês) — a lista mostra só a competência
            // do card (financeiroCompetenciaAtual), a mesma que alimenta os
            // 4 KPIs (ver nota grande no topo do arquivo). O <select>
            // escondido (saidas-filtro-competencia) e o agrupamento
            // colapsável (gruposSaidasAbertos/alternarGrupoSaidas) saíram.
            const compAtualRef = dataParaCompetencia(financeiroCompetenciaAtual || financeiroCompetenciaHojeISO());

            // v1.178.9 — achado do Nicola: filtros sem o status (pro hero e
            // pros chips contarem sem o próprio chip se esconder da contagem).
            // sem as faturas carregadas, a compra de cartão ainda não sabe o mês da fatura: carrega e redesenha
            if (financeiroFaturasInfo.clienteId !== CLIENTE_ID_SUPABASE && !financeiroFaturasCarregando && lancamentos.some(d => d.faturaId)) {
                financeiroGarantirFaturas().then(() => renderSaidas());
            }
            const filtroDeItem = !!(financeiroContaFiltro || fCategoria !== 'todos' || fAtivo !== 'todos' || fFornecedor !== 'todos' || termoBusca);
            const ramosLenteS = lenteRamos(); // v1.120.0 — lente de ramos do topo
            if (!catalogoPronto()) garantirCatalogo(dbAuth).then(() => renderSaidas()); // v1.120.0 — cartões pela categoria raiz
            // v1.121.0 (H1) — descontos do holerite ficam dentro dele (Recebimentos), não soltos aqui
            const compIsoHol = financeiroCompetenciaAtual || financeiroCompetenciaHojeISO();
            const holMod = window.__rzHoleriteMod;
            const idsHol = holMod ? holMod.idsItens(compIsoHol) : null;
            if (!idsHol && lancamentos.some(d => d.origemTipo === 'ocorrencia_controle')) {
                import('./holerite.js').then(m => { window.__rzHoleriteMod = m; return m.listar(compIsoHol); }).then(() => renderSaidas()).catch(() => {});
            }
            const filtradasSemStatus = lancamentos.filter(d => {
                if (idsHol && idsHol.has(d.id)) return false;
                if (dataParaCompetencia(financeiroCompetenciaSaida(d)) !== compAtualRef) return false;
                if (!naLente(d.ativoId, ramosLenteS)) return false; // v1.120.0 — sem bem, só com todos os ramos
                if (financeiroContaFiltro && d.contaId !== financeiroContaFiltro) return false; // v1.33.0
                if (fCategoria !== 'todos' && d.categoria !== fCategoria) return false;
                if (fAtivo !== 'todos' && d.ativoId !== fAtivo) return false;
                if (fFornecedor !== 'todos' && d.parteId !== fFornecedor) return false;
                if (termoBusca) {
                    const campos = [d.descricao, d.parteNome, d.ativoNome, d.categoria, rotuloCategoriaSaida(d.categoria)]; // v1.43.0 — + categoria e valor
                    if (!financeiroTextoBate(termoBusca, campos, d.valor)) return false;
                }
                return true;
            });
            renderChipsSaidas(filtradasSemStatus);

            const filtradas = filtradasSemStatus.filter(d => fStatus === 'todos' || financeiroStatusSaida(d) === fStatus);

            // ENTREGA F.1 (21/09/2026) — os 4 KPIs (Previsto/Pago/Vencido/A
            // pagar) SAÍRAM daqui: vêm de fn_financeiro_totalizadores,
            // escopados pela competência do card do topo
            // (financeiroCompetenciaAtual), via financeiroAtualizarKpis
            // ('saidas') — chamada por financeiroRenderCabecalho() a cada
            // troca de aba/flip de mês, não a cada renderSaidas().

            if (!filtradas.length) {
                container.innerHTML = `<p class="text-xs text-center py-8" style="color:var(--sage)">Nenhuma despesa encontrada.</p>`;
                return;
            }

            // v1.178.9 — achado do Nicola: lista "sai da ordem" depois de
            // dar baixa — não tinha ordenação estável, ficava na ordem que
            // `lancamentos` vinha do banco (que muda a cada recarregamento,
            // não é cronológica). Ordena por vencimento (paga usa a data de
            // pagamento) — mesma leitura natural de sempre, estável entre renders.
            const itens = [...filtradas].sort((a, b) => {
                const da = (a.status === 'realizado' && a.dataPagamento) ? a.dataPagamento : a.vencimento;
                const db = (b.status === 'realizado' && b.dataPagamento) ? b.dataPagamento : b.vencimento;
                return (da || '').localeCompare(db || '');
            });

            // v1.179.2 — achados do Nicola: (1) padroniza com Recebimentos —
            // toque abre o menu (⋮) de opções do status, não pula direto
            // pro formulário; (2) ícone por categoria (repasse, tributo,
            // seguro etc. cada um com o seu, não só pago/atrasado/a-vencer);
            // (3) descrição limpa — mesma função que já tira "SAÍDA BOLETO
            // PAGO"/"PIX TRANSF"/TED etc. na Conciliação
            // (limparRotuloConciliacao), aplicada aqui também.
            const rsS = (sem, t) => (typeof renderStatus === 'function') ? renderStatus(sem, t) : `<span class="rz-st rz-${sem}">${t}</span>`;
            // Entrega F.3/F.4 — mesmo rótulo curto de origem de renderMensalidades().
            const origemSaidaHtml = (d) => {
                const partes = [];
                partes.push(d.conciliacaoForma === 'automatica' ? 'Automática' : d.origemTipo === 'extrato' ? 'Extrato' : 'Manual'); // v1.120.0 — baixa automática
                if (d.incluirContabilidade === false) partes.push('Fora da contabilidade');
                return ' · ' + partes.join(' · ');
            };
            // Compras de cartão viram UMA linha por fatura, no mês da fatura; toque abre a fatura item a item
            // (financeiroAbrirFatura).
            const porFatura = new Map();
            const linhasLista = [];
            itens.forEach(d => {
                if (!d.faturaId) { linhasLista.push({ d }); return; }
                if (!porFatura.has(d.faturaId)) { const g = { faturaId: d.faturaId, itens: [] }; porFatura.set(d.faturaId, g); linhasLista.push({ g }); }
                porFatura.get(d.faturaId).itens.push(d);
            });
            if (finMesa()) { finDesenharTabela('sai', container, linhasLista.map(({ d, g }) => g ? finLinhaFatura(g) : finLinhaSaida(d))); return; } // v1.63.0 — ONDA 8c
            const htmlDe = (ls) => ls.map(({ d, g }) => {
                if (g) return financeiroLinhaFaturaHtml(g, rsS, filtroDeItem);
                const atrasada = estaAtrasadaDespesa(d);
                const pago = d.status === 'realizado';
                const st = pago ? rsS('ok', 'Pago') : atrasada ? rsS('bad', 'Em atraso') : rsS('run', 'A pagar');
                const ic = categoriaDoCatalogo(d.categoria)?.icone || ICONE_POR_CATEGORIA_SAIDA[d.categoria] || 'circle-dollar-sign';
                return `
                    <div class="rz-row rz-link" onclick="rzAcoesDespesa('${d.id}')">
                        <div class="rz-ic${atrasada && !pago ? ' rz-bad' : ''}"><svg data-lucide="${ic}"></svg></div>
                        <div class="rz-tx"><b>${escapeHtmlSaidas(limparRotuloConciliacao(d.descricao))}</b><span>${d.vencimento ? formatarDataBR(pago && d.dataPagamento ? d.dataPagamento : d.vencimento) : ''}${pago ? origemSaidaHtml(d) : ''}${d.divisaoAjustada ? ' · divisão ajustada' : ''}</span></div>
                        <div class="rz-rt"><b class="rz-out">− ${formatarMoedaBR(d.valor)}</b>${st}</div>
                        <svg data-lucide="ellipsis-vertical" class="rz-chev"></svg>
                    </div>`;
            }).join('');
            const atalhoRetiradas = `<div class="rz-row rz-link" role="button" tabindex="0" onclick="switchTab('tab-socios')"><div class="rz-ic"><svg data-lucide="users"></svg></div><div class="rz-tx"><b>Retiradas dos sócios</b><span>Ficam em Pessoas · não entram nos números de Saídas</span></div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>`;
            // v1.120.0 (D2) — blocos Resultado e Movimentação, um cartão por categoria raiz, por data (antes: De contratos, Avulsas e
            // Para sócios). Fatura de cartão: cartão "Cartão de crédito", no bloco da natureza que pesa mais nos itens dela.
            const natDe = (d) => d.naturezaEconomica || categoriaDoCatalogo(d.categoria)?.natureza_economica || 'operacao';
            const dataDe = (d) => (d.status === 'realizado' && d.dataPagamento) ? d.dataPagamento : d.vencimento;
            const itensGrupo = linhasLista.map(({ d, g }) => {
                if (g) {
                    const peso = {}; g.itens.forEach(i => { const n = natDe(i); peso[n] = (peso[n] || 0) + Number(i.valor || 0); });
                    const nat = Object.entries(peso).sort((x, y) => y[1] - x[1])[0]?.[0] || 'operacao';
                    const datas = g.itens.map(dataDe).filter(Boolean).sort();
                    return { natureza: nat, cartao: { chave: 'cartao_credito', nome: 'Cartão de crédito' }, data: datas[datas.length - 1] || '',
                        valor: g.itens.reduce((t, i) => t + Number(i.valor || 0), 0), html: htmlDe([{ g }]) };
                }
                return { natureza: natDe(d), categoria: d.categoria, categoriaNome: rotuloCategoriaSaida(d.categoria), data: dataDe(d), valor: Number(d.valor || 0), html: htmlDe([{ d }]) };
            });
            container.innerHTML = gruposHtml(itensGrupo, { moeda: formatarMoedaBR, depois: { mov: `<div class="rz-card rz-list">${atalhoRetiradas}</div>` } });

            if (typeof lucide !== 'undefined') lucide.createIcons();
        }


        // ====================================================================
        // v1.37.0 (07/10/2026, P5a — fichas F1–F5, de acordo do Nicola 09:09) — CARTÃO DE CRÉDITO.
        // Regra no banco: fn_fatura_listar (consolidado e itens), fn_fatura_importar,
        // fn_fatura_item_classificar (um ou em lote, "Sempre assim"), fn_fatura_baixar; leitura do
        // PDF/foto pela Edge extrato-extrair-transacoes (tipo 'fatura_cartao'). A tela só mostra.
        // ====================================================================
        let financeiroFaturasInfo = { clienteId: null, porId: {} };
        let financeiroFaturasCarregando = null;
        function financeiroGarantirFaturas(forcar) {
            if (!forcar && financeiroFaturasInfo.clienteId === CLIENTE_ID_SUPABASE) return Promise.resolve(financeiroFaturasInfo);
            if (financeiroFaturasCarregando) return financeiroFaturasCarregando;
            financeiroFaturasCarregando = (async () => {
                try {
                    const { data, error } = await dbAuth.rpc('fn_fatura_listar', { p_cliente_id: CLIENTE_ID_SUPABASE });
                    if (error) throw error;
                    financeiroFaturasInfo = { clienteId: CLIENTE_ID_SUPABASE, porId: Object.fromEntries((data?.dados || []).map(f => [f.id, f])) };
                } catch (e) {
                    console.warn('[financeiro] faturas:', e.message);
                    financeiroFaturasInfo = { clienteId: CLIENTE_ID_SUPABASE, porId: {} };
                }
                financeiroFaturasCarregando = null;
                return financeiroFaturasInfo;
            })();
            return financeiroFaturasCarregando;
        }
        function financeiroNomeCartao(f) { return f ? `${f.cartao_nome}${f.final ? ' ·· ' + f.final : ''}` : 'Fatura do cartão'; }
        function financeiroStatusFatura(f, rs) {
            if (!f) return rs('run', 'A pagar');
            if (f.status === 'paga') return rs('ok', 'Paga');
            if (f.status === 'paga_parcial') return rs('warn', 'Paga em parte');
            const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
            return (f.data_vencimento && new Date(f.data_vencimento + 'T00:00:00') < hoje) ? rs('bad', 'Em atraso') : rs('run', 'A pagar');
        }
        // Linha da fatura em Saídas: sem filtro de item, mostra a fatura inteira (total, compras e a classificar vêm de
        // fn_fatura_listar); com filtro (conta, categoria, ativo, fornecedor ou busca), só as compras que passaram nele.
        function financeiroLinhaFaturaHtml(g, rs, filtroDeItem) {
            const f = financeiroFaturasInfo.porId[g.faturaId];
            const inteira = f && !filtroDeItem;
            const soma = inteira ? Number(f.soma_itens ?? f.valor_total ?? 0) : g.itens.reduce((t, i) => t + Number(i.valor || 0), 0);
            const ac = inteira ? Number(f.qtd_a_classificar || 0) : g.itens.filter(i => i.categoria === 'a_classificar').length;
            const nCompras = inteira ? Number(f.qtd_itens || 0) : g.itens.length;
            const quem = f && f.titular_tipo === 'pessoa' ? `Cartão de ${escapeHtmlSaidas(f.titular_nome || '')} · ` : '';
            const venc = f?.data_vencimento ? `vence ${formatarDataBR(f.data_vencimento)} · ` : '';
            const qtd = nCompras === 1 ? '1 compra' : `${nCompras} compras`;
            return `
                    <div class="rz-row rz-link" onclick="financeiroAbrirFatura('${g.faturaId}')">
                        <div class="rz-ic rz-ia"><svg data-lucide="credit-card"></svg></div>
                        <div class="rz-tx"><b>Fatura ${escapeHtmlSaidas(financeiroNomeCartao(f))}</b><span>${ac ? `<b style="color:var(--warning);display:inline;font-weight:600">${ac} a classificar</b> · ` : ''}${quem}${venc}${qtd}</span></div>
                        <div class="rz-rt"><b class="rz-out">− ${formatarMoedaBR(soma)}</b>${financeiroStatusFatura(f, rs)}</div>
                        <svg data-lucide="chevron-right" class="rz-chev"></svg>
                    </div>`;
        }

        /** Tela da fatura (Sheet): cabeçalho, "A classificar" com a sugestão do Raiz, classificadas, lote. */
        // v1.62.0 — card "Por cartão" da fatura: principal (o que não é de adicional) e cada adicional, com quem usa, a conta em que
        // ele cai e o total. Tocar filtra as compras; tocar de novo mostra todas. Fatura sem adicional não mostra o card.
        function financeiroCardPorCartaoFatura(f, filtroCartao) {
            const ads = f.adicionais || [];
            if (!ads.length) return '';
            const somaAd = ads.reduce((t, a) => t + Number(a.soma || 0), 0), qtdAd = ads.reduce((t, a) => t + Number(a.qtd || 0), 0);
            const linha = (v, t, sub, soma, qtd) => `<div class="rz-row rz-link" role="button" tabindex="0" data-fat-cartao="${v}" ${filtroCartao === v ? 'style="background:var(--tile)"' : ''}>
                <div class="rz-ic"><svg data-lucide="${filtroCartao === v ? 'filter' : 'credit-card'}"></svg></div>
                <div class="rz-tx"><b>${escapeHtmlSaidas(t)}</b><span>${escapeHtmlSaidas(sub)}</span></div>
                <div class="rz-rt"><b>${formatarMoedaBR(soma)}</b><small style="display:block;text-align:right;color:var(--muted)">${qtd} ${Number(qtd) === 1 ? 'compra' : 'compras'}</small></div></div>`;
            return `<div class="rz-group">Por cartão${filtroCartao ? ' · filtrado' : ''}</div><div class="rz-card rz-list">
                ${f.parcial ? '' : linha('principal', financeiroNomeCartao(f), `Principal · ${f.titular_tipo === 'pessoa' ? f.titular_nome : 'Empresa'}`, Number(f.soma_itens || 0) - somaAd, Number(f.qtd_itens || 0) - qtdAd)}
                ${ads.map(a => linha(a.id, `${a.nome}${a.final ? ' ·· ' + a.final : ''}`, `Adicional · ${a.titular_nome || ''}${a.conta_pagadora_nome ? ' · cai em ' + a.conta_pagadora_nome : ''}`, a.soma, a.qtd)).join('')}
            </div>`;
        }

        export async function financeiroAbrirFatura(faturaId, opcoes = {}) {
            if (typeof abrirSheet !== 'function') return;
            // Releitura só quando algo mudou: voltar de um passo e entrar/sair da seleção usam a fatura já lida.
            const cache = financeiroFaturaAberta && financeiroFaturaAberta.id === faturaId && !financeiroFaturaAberta.sujo ? financeiroFaturaAberta : null;
            let f;
            if (cache && (opcoes.voltando || opcoes.semReler)) {
                f = cache.dados;
            } else {
                const { data, error } = await dbAuth.rpc('fn_fatura_listar', { p_cliente_id: CLIENTE_ID_SUPABASE, p_fatura_id: faturaId });
                if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui abrir a fatura.', { tipo: 'danger' }); return; }
                f = data.dados;
            }
            await carregarCatalogoCategorias();
            const rolagem = (financeiroFaturaAberta && financeiroFaturaAberta.id === faturaId && (opcoes.voltando || opcoes.semReler || opcoes.manterRolagem)) ? financeiroFaturaAberta.rolagem : 0;
            financeiroFaturaAberta = { id: faturaId, dados: f, rolagem, sujo: false };
            financeiroFaturasInfo.porId[f.id] = { ...f, itens: undefined };
            const ads = f.adicionais || []; // v1.62.0 — cartão adicional
            const filtroCartao = ads.length ? (opcoes.cartao || null) : null; // null = todos · 'principal' · id do adicional
            const itens = (f.itens || []).filter(i => !filtroCartao || (filtroCartao === 'principal' ? !i.cartao_uso_id : i.cartao_uso_id === filtroCartao));
            const ac = itens.filter(i => i.categoria === 'a_classificar');
            const ok = itens.filter(i => i.categoria !== 'a_classificar');
            const rs = (sem, t) => (typeof renderStatus === 'function') ? renderStatus(sem, t) : `<span class="rz-st rz-${sem}">${t}</span>`;
            const sel = new Set(opcoes.selecionados || []);
            let selecionando = !!opcoes.selecionando;
            const pode = (c) => typeof podeUsar !== 'function' || podeUsar(c).ok;
            const podeClassificar = pode('cartao.classificar');
            const nomeCat = (c) => categoriaDoCatalogo(c)?.nome || rotuloCategoriaSaida(c);
            const icCat = (c) => c === 'a_classificar' ? 'circle-help' : (categoriaDoCatalogo(c)?.icone || ICONE_POR_CATEGORIA_SAIDA[c] || 'circle-dollar-sign');
            const compra = (i) => i.compra ? 'Compra ' + formatarDataBR(i.compra) : '';
            const parcela = (i) => {
                const m = /parcela ([0-9]+)\/([0-9]+)/.exec(i.observacao || '');
                const v = /virtual(?: ··([0-9]{4}))?/.exec(i.observacao || '');
                const virt = v ? ` · cartão virtual${v[1] ? ' ··' + v[1] : ''}` : '';
                if (!m) return virt;
                const falta = Number(m[2]) - Number(m[1]);
                return ` · parcela ${Number(m[1])}/${Number(m[2])}` + (falta > 0 ? ` · faltam ${falta} · ${formatarMoedaBR(Math.abs(Number(i.valor)) * falta)} a vencer` : ' · última') + virt;
            };
            const linha = (i, pend) => {
                const s = i.sugestao || {};
                const temSug = pend && s.categoria;
                const textoSug = temSug ? financeiroTextoSugestaoCartao(s, nomeCat) : ''; // v1.38.0 — categoria · ativo · fornecedor
                const confSug = Math.round(Number(s.confianca || 0));
                const valorTxt = Number(i.valor) < 0 ? `<b class="rz-in">+ ${formatarMoedaBR(Math.abs(i.valor))}</b>` : `<b class="rz-out">− ${formatarMoedaBR(i.valor)}</b>`;
                const doAd = i.cartao_uso_id ? ` · ··${escapeHtmlSaidas(i.cartao_uso_final || '')} ${escapeHtmlSaidas(i.cartao_uso_nome || 'adicional')}` : ''; // v1.62.0
                const extra = (pend ? '' : ` · ${escapeHtmlSaidas(nomeCat(i.categoria))}${i.ativo_nome ? ' · ' + escapeHtmlSaidas(i.ativo_nome) : ''}${i.parte_nome ? ' · ' + escapeHtmlSaidas(i.parte_nome) : ''}${i.divisao_ajustada ? ' · divisão ajustada' : ''}`) + doAd;
                return `<div class="rz-row rz-link" data-fat-item="${i.id}">
                    ${selecionando && pend ? `<div data-fat-chk style="flex:none;width:24px;height:24px;border-radius:7px;border:2px solid ${sel.has(i.id) ? 'var(--pine)' : 'var(--line)'};background:${sel.has(i.id) ? 'var(--pine)' : 'transparent'};display:grid;place-items:center;color:white;font-size:var(--fs-corpo,14px);font-weight:700">${sel.has(i.id) ? '✓' : ''}</div>` : ''}
                    <div class="rz-ic${temSug ? (confSug < 70 ? ' rz-warn' : ' rz-ia') : (pend ? ' rz-warn' : '')}"><svg data-lucide="${temSug ? 'sparkles' : icCat(i.categoria)}"></svg></div>
                    <div class="rz-tx"><b>${escapeHtmlSaidas(i.descricao)}</b><span>${temSug ? 'Parece: ' + escapeHtmlSaidas(textoSug) + ' · ' : ''}${compra(i)}${parcela(i)}${extra}</span></div>
                    <div class="rz-rt">${valorTxt}${temSug ? `<span class="rz-ia-tag"><svg data-lucide="sparkles"></svg>${confSug}%</span>` : ''}</div>
                </div>`;
            };
            // v1.77.0 — compra que parece uma despesa prevista em aberto (fn_fatura_listar → prevista, com a %); o usuário confirma
            const prevs = f.parcial ? [] : itens.filter(i => i.prevista && i.prevista.id);
            const linhaPrevista = (i) => {
                const pv = i.prevista;
                const nome = pv.item_titulo || pv.descricao || 'Despesa prevista';
                return `<div class="rz-row">
                    <div class="rz-ic rz-ia"><svg data-lucide="link-2"></svg></div>
                    <div class="rz-tx"><b>${escapeHtmlSaidas(i.descricao)} · ${formatarMoedaBR(i.valor)}</b><span>Parece <b>${escapeHtmlSaidas(nome)}</b>, prevista para ${pv.vencimento ? formatarDataBR(pv.vencimento) : '—'} (${formatarMoedaBR(pv.valor)})</span></div>
                    <div class="rz-rt"><span class="rz-ia-tag"><svg data-lucide="sparkles"></svg>${Math.round(Number(pv.pct || 0))}%</span>
                        <button type="button" class="rz-btn rz-btn-1" style="height:32px;padding:0 12px;margin-top:4px" data-fat-casar="${i.id}" data-prev="${pv.id}">Confirmar</button></div>
                </div>`;
            };
            // v1.127.0 — cancelamento já importado: aviso com "Descartar" (mesma exclusão de "Excluir compra")
            const todosItens = f.itens || [];
            const cancelGrupos = f.parcial ? [] : financeiroCancelamentosFatura(todosItens.map(i => ({ descricao: i.descricao, valor: i.valor, data: i.compra,
                parcela: (/parcela ([0-9]+\/[0-9]+)/.exec(i.observacao || '') || [])[1] || '' })));
            const cancelIds = cancelGrupos.flatMap(g => g.idx.map(k => todosItens[k]?.id)).filter(Boolean);
            const cancelHtml = cancelIds.length && pode('cartao.importar') ? `<div class="rz-card">
                    <b style="display:block;margin-bottom:4px">Parece cancelamento</b>
                    ${cancelGrupos.map(g => `<span class="rz-hint" style="display:block">${escapeHtmlSaidas(financeiroTextoCancelamento(g))} (saldo zero)</span>`).join('')}
                    <button type="button" class="rz-btn rz-btn-2" style="width:100%;margin-top:10px" data-fat-cancel>Descartar ${cancelIds.length} ${cancelIds.length === 1 ? 'linha' : 'linhas'}</button>
                </div>` : '';
            // v1.128.0 (dem c4a1f190) — cartão em débito automático: a fatura fica paga sozinha no vencimento (sem "Marcar como paga")
            const debAutoF = !!(financeiroContasInfo.cartoes || []).find(c => c.id === f.cartao_id)?.debito_automatico;
            const classificadas = itens.length - ac.length;
            const pct = itens.length ? Math.round(classificadas * 100 / itens.length) : 100;
            const quem = f.titular_tipo === 'pessoa' ? `Cartão de ${f.titular_nome}` : 'Empresa';
            const corpo = `
                <div class="rz-card">
                    <div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:var(--fs-corpo,14px)"><span style="color:var(--muted)">Fechamento</span><b>${f.data_fechamento ? formatarDataBR(f.data_fechamento) : '—'}</b></div>
                    <div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:var(--fs-corpo,14px)"><span style="color:var(--muted)">Vencimento</span><b>${f.data_vencimento ? formatarDataBR(f.data_vencimento) : '—'}</b></div>
                    <div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:var(--fs-corpo,14px)"><span style="color:var(--muted)">Total da fatura</span><b>${formatarMoedaBR(f.valor_total)}</b></div>
                    ${Math.abs(Number(f.valor_total) - Number(f.soma_itens)) > 0.01 ? `<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:var(--fs-corpo,14px)"><span style="color:var(--muted)">Soma das compras</span><b style="color:var(--danger)">${formatarMoedaBR(f.soma_itens)}</b></div>` : ''}
                    ${f.valor_pago ? `<div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:var(--fs-corpo,14px)"><span style="color:var(--muted)">Pago</span><b>${formatarMoedaBR(f.valor_pago)}${f.data_pagamento ? ' em ' + formatarDataBR(f.data_pagamento) : ''}</b></div>` : ''}
                    <div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:var(--fs-corpo,14px)"><span style="color:var(--muted)">Paga pela conta</span><b>${escapeHtmlSaidas(f.conta_pagadora_nome || '—')}</b></div>
                    <div style="height:8px;border-radius:999px;background:var(--tile);overflow:hidden;margin:10px 0 4px"><i style="display:block;height:100%;width:${pct}%;background:var(--sprout)"></i></div>
                    <span class="rz-hint">${classificadas} de ${itens.length} ${itens.length === 1 ? 'compra classificada' : 'compras classificadas'}</span>
                    ${debAutoF && f.status !== 'paga' ? `<span class="rz-hint" style="display:block;margin-top:6px">Débito automático${f.data_vencimento ? ' em ' + formatarDataBR(f.data_vencimento) : ''}: a fatura fica paga sozinha no vencimento.</span>` : ''}
                    ${f.parcial ? '<span class="rz-hint" style="display:block;margin-top:6px">Você vê só as compras do seu cartão adicional. A fatura inteira é de quem tem o cartão principal.</span>' : ''}
                </div>
                ${cancelHtml}
                ${financeiroCardPorCartaoFatura(f, filtroCartao)}
                <div style="display:flex;gap:8px;margin:0 0 12px">
                    ${ac.length && podeClassificar ? `<button type="button" class="rz-btn rz-btn-2" style="flex:1" data-fat-selecionar>${selecionando ? 'Cancelar seleção' : 'Selecionar'}</button>` : ''}
                    ${f.status !== 'paga' && !f.parcial && !debAutoF ? `<button type="button" class="rz-btn rz-btn-2" style="flex:1" data-fat-baixar>Marcar como paga</button>` : ''}
                </div>
                ${prevs.length ? `<div class="rz-group">Parecem despesas previstas · ${prevs.length}</div><div class="rz-card rz-list">${prevs.map(linhaPrevista).join('')}</div>` : ''}
                ${ac.length ? `<div class="rz-group">A classificar · ${ac.length}</div><div class="rz-card rz-list">${ac.map(i => linha(i, true)).join('')}</div>` : ''}
                ${ok.length ? `<div class="rz-group">Classificadas · ${ok.length}</div><div class="rz-card rz-list">${ok.map(i => linha(i, false)).join('')}</div>` : ''}
                ${ac.length ? '' : '<span class="rz-hint" style="display:block;margin-top:8px">Tudo classificado. Da próxima fatura, o Raiz já usa o que você ensinou.</span>'}`;
            const rodape = selecionando ? `<div class="rz-sh-f"><button type="button" class="rz-btn rz-btn-2" data-fat-selecionar>Cancelar</button><button type="button" class="rz-btn rz-btn-1" data-fat-lote ${sel.size ? '' : 'disabled'}>Classificar ${sel.size || ''}</button></div>` : '';
            const sheet = abrirSheet(rzSheetCabecalho(`Fatura ${financeiroNomeCartao(f)}`, `${financeiroCompetenciaLabel(f.competencia)} · ${quem} · ${f.status === 'paga' ? 'paga' : f.status === 'paga_parcial' ? 'paga em parte' : 'a pagar'}`) +
                `<div class="rz-sh-b">${corpo}</div>${rodape}`, { classe: 'rz-cheio', aoFechar: financeiroPararVoltaFatura });
            const corpoRolagem = sheet.querySelector('.rz-sh-b');
            if (corpoRolagem && rolagem) corpoRolagem.scrollTop = rolagem;
            corpoRolagem?.addEventListener('scroll', () => { if (financeiroFaturaAberta?.id === faturaId) financeiroFaturaAberta.rolagem = corpoRolagem.scrollTop; }, { passive: true });
            financeiroVigiarVoltaFatura(faturaId);
            const btnLote = sheet.querySelector('[data-fat-lote]');
            const marcar = (row, on) => {
                const chk = row.querySelector('[data-fat-chk]');
                if (chk) { chk.style.borderColor = on ? 'var(--pine)' : 'var(--line)'; chk.style.background = on ? 'var(--pine)' : 'transparent'; chk.textContent = on ? '✓' : ''; }
                if (btnLote) { btnLote.disabled = !sel.size; btnLote.textContent = `Classificar ${sel.size || ''}`.trim(); }
            };
            sheet.querySelectorAll('[data-fat-selecionar]').forEach(b => b.addEventListener('click', () => financeiroAbrirFatura(faturaId, { selecionando: !selecionando, selecionados: [], semReler: true, cartao: filtroCartao })));
            sheet.querySelectorAll('[data-fat-cartao]').forEach(b => b.addEventListener('click', () => { // v1.62.0 — filtra as compras pelo cartão
                const v = b.dataset.fatCartao || null;
                financeiroAbrirFatura(faturaId, { semReler: true, cartao: v === filtroCartao ? null : v });
            }));
            sheet.querySelector('[data-fat-baixar]')?.addEventListener('click', () => financeiroBaixarFatura(f));
            sheet.querySelector('[data-fat-cancel]')?.addEventListener('click', async (ev) => { // v1.127.0
                if (!await rzConfirmar({ titulo: `Descartar ${cancelIds.length} ${cancelIds.length === 1 ? 'linha' : 'linhas'}?`, impacto: 'Saem da fatura de vez; o saldo não muda, porque débito e crédito se anulam. Só voltam importando a fatura de novo.', destrutivo: true, rotuloConfirmar: 'Descartar' })) return;
                ev.target.disabled = true;
                for (const id of cancelIds) {
                    const it = todosItens.find(x => x.id === id);
                    const { error: eDel } = await dbAuth.from('lancamentos').delete().eq('id', id);
                    if (eDel) { rzToast('Não consegui descartar uma linha: ' + eDel.message, { tipo: 'danger' }); break; }
                    if (typeof registrarLog === 'function') registrarLog('cartao.excluir_compra', { lancamento_id: id, fatura_id: f.id, descricao: it?.descricao, valor: it?.valor, origem: 'cancelamento' });
                }
                rzToast('Cancelamento descartado.', { tipo: 'success' });
                emitirEscrita('despesa', { id: f.id, acao: 'descartar_cancelamento' });
                financeiroRecarregarSaidas();
                financeiroAbrirFatura(faturaId, { manterRolagem: true });
            });
            sheet.querySelectorAll('[data-fat-casar]').forEach(b => b.addEventListener('click', async (ev) => { // v1.77.0
                ev.stopPropagation();
                b.disabled = true; b.textContent = '…';
                const { data, error } = await dbAuth.rpc('fn_fatura_casar_prevista', { p_compra_id: b.dataset.fatCasar, p_prevista_id: b.dataset.prev });
                if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui conciliar.', { tipo: 'danger' }); b.disabled = false; b.textContent = 'Confirmar'; return; }
                rzToast(data.mensagem, { tipo: 'success' });
                emitirEscrita('despesa', { id: data.id, acao: 'casar_prevista' });
                financeiroRecarregarSaidas();
                financeiroAbrirFatura(faturaId, { manterRolagem: true });
            }));
            sheet.querySelector('[data-fat-lote]')?.addEventListener('click', () => financeiroClassificarItens(itens.filter(i => sel.has(i.id)), faturaId));
            sheet.querySelectorAll('[data-fat-item]').forEach(row => row.addEventListener('click', () => {
                const id = row.dataset.fatItem;
                if (selecionando) {
                    if (!ac.some(i => i.id === id)) return;
                    if (sel.has(id)) sel.delete(id); else sel.add(id);
                    marcar(row, sel.has(id));
                    return;
                }
                const i = itens.find(x => x.id === id);
                if (i) financeiroAcoesItemFatura(i, f);
            }));
        }

        // Fatura aberta: dados lidos, altura da lista e "sujo" (algo mudou, precisa reler). Enquanto a fatura está na
        // tela, um observador do véu dos sheets percebe quando um passo aberto a partir dela (Classificar, Divisão,
        // Marcar como paga…) fecha tudo e reabre a fatura. Fechar a própria fatura (X, toque fora, arraste) desliga o
        // observador pelo aoFechar dela, antes de o véu avisar.
        let financeiroFaturaAberta = null;
        let financeiroFaturaObs = null;
        function financeiroPararVoltaFatura() { financeiroFaturaObs?.disconnect(); financeiroFaturaObs = null; }
        function financeiroVigiarVoltaFatura(faturaId) {
            financeiroPararVoltaFatura();
            const veil = document.getElementById('rz-veil');
            if (!veil || typeof MutationObserver === 'undefined') return;
            financeiroFaturaObs = new MutationObserver(() => {
                if (veil.classList.contains('rz-on')) return;
                if (financeiroFaturaAberta?.sujo) return; // algo mudou: financeiroDepoisDeMudarFatura já vai reabrir relendo
                financeiroPararVoltaFatura();
                financeiroAbrirFatura(faturaId, { voltando: true });
            });
            financeiroFaturaObs.observe(veil, { attributes: true, attributeFilter: ['class'] });
        }

        function financeiroTextoSugestaoCartao(s, nomeCat) {
            return [s.categoria_nome || nomeCat(s.categoria), s.ativo_nome, s.parte_nome].filter(Boolean).join(' · ');
        }

        function financeiroAcoesItemFatura(i, f) {
            const acoes = [];
            const pend = i.categoria === 'a_classificar';
            const s = i.sugestao || {};
            const nomeCat = (c) => categoriaDoCatalogo(c)?.nome || rotuloCategoriaSaida(c);
            if (pend && s.categoria) {
                acoes.push({ icone: 'sparkles', tipo: 'ia', titulo: financeiroTextoSugestaoCartao(s, nomeCat), sub: `Confiança: ${Math.round(Number(s.confianca || 0))}%`, codigo: 'cartao.classificar',
                    aoTocar: () => financeiroGravarClassificacao([i.id], { categoria: s.categoria, ativo_id: s.ativo_id || null, parte_id: s.parte_id || null, divisao: null, sempre_assim: false }, f.id) });
            }
            if (pend) acoes.push({ icone: 'search', titulo: 'Descobrir o que é', sub: 'Pesquisa o nome da compra', codigo: 'cartao.descobrir',
                aoTocar: () => cartaoDescobrir(i, { nomeCat, gravar: (ids, v) => financeiroGravarClassificacao(ids, v, f.id), classificar: (cat) => financeiroClassificarItens([cat ? { ...i, sugestao: { ...(i.sugestao || {}), categoria: cat } } : i], f.id) }) });
            acoes.push({ icone: 'tags', titulo: pend ? (s.categoria ? 'Reclassificar' : 'Classificar') : 'Mudar classificação', sub: 'Categoria, ativo, fornecedor', codigo: 'cartao.classificar', manterAberto: true,
                aoTocar: () => financeiroClassificarItens([i], f.id) });
            if (!pend) {
                acoes.push({ icone: 'undo-2', titulo: 'Voltar para em aberto', sub: 'Volta para "A classificar"', codigo: 'cartao.classificar',
                    aoTocar: () => financeiroGravarClassificacao([i.id], { categoria: 'a_classificar', ativo_id: null, parte_id: null, divisao: null, sempre_assim: false }, f.id) });
                acoes.push({ icone: 'file-search', titulo: 'Resumo da conciliação', sub: 'Data, origem, modo e canal', aoTocar: () => financeiroResumoCompraCartao(i, f) });
            }
            // v1.62.0 — cartão adicional: mover a compra entre o principal e os adicionais (a divisão segue a conta em que o adicional cai)
            const adsAtivos = (f.adicionais || []).filter(a => a.situacao === 'ativa' && a.id !== i.cartao_uso_id);
            if (!f.parcial && i.cartao_uso_id) acoes.push({ icone: 'undo-2', titulo: 'Voltar ao principal', sub: `Volta para ${financeiroNomeCartao(f)}`, codigo: 'cartao.classificar',
                aoTocar: () => financeiroMoverCompraCartao([i.id], f.cartao_id, f.id) });
            if (!f.parcial && adsAtivos.length) acoes.push({ icone: 'credit-card', titulo: adsAtivos.length === 1 ? `Mover para o adicional ${adsAtivos[0].nome}` : 'Mover para um adicional',
                sub: adsAtivos.length === 1 ? `${adsAtivos[0].titular_nome || ''}${adsAtivos[0].final ? ' · final ' + adsAtivos[0].final : ''}` : adsAtivos.map(a => a.nome).join(', '), codigo: 'cartao.classificar', manterAberto: adsAtivos.length > 1,
                aoTocar: () => {
                    if (adsAtivos.length === 1) return financeiroMoverCompraCartao([i.id], adsAtivos[0].id, f.id);
                    abrirSheetAcoes({ titulo: 'Mover para qual adicional?', sub: escapeHtmlSaidas(i.descricao), empilhar: true,
                        acoes: adsAtivos.map(a => ({ icone: 'credit-card', titulo: a.nome, sub: `${a.titular_nome || ''}${a.final ? ' · final ' + a.final : ''}`, codigo: 'cartao.classificar',
                            aoTocar: () => financeiroMoverCompraCartao([i.id], a.id, f.id) })) });
                } });
            acoes.push(...financeiroAcaoDivisao('lancamento', i.id, Math.abs(Number(i.valor)), i.divisao_ajustada, () => financeiroDepoisDeMudarFatura(f.id), true));
            acoes.push({ icone: 'trash-2', titulo: 'Excluir compra', sub: 'Só volta reimportando', tipo: 'bad', codigo: 'cartao.importar',
                aoTocar: async () => {
                    if (!await rzConfirmar({ titulo: 'Excluir esta compra?', impacto: `"${i.descricao}" sai da fatura de vez. Ela só volta importando a fatura de novo.`, destrutivo: true, rotuloConfirmar: 'Excluir compra' })) return;
                    const { error } = await dbAuth.from('lancamentos').delete().eq('id', i.id);
                    if (error) { rzToast(error.message, { tipo: 'danger' }); return; }
                    if (typeof registrarLog === 'function') registrarLog('cartao.excluir_compra', { lancamento_id: i.id, fatura_id: f.id, descricao: i.descricao, valor: i.valor, compra: i.compra });
                    rzToast('Compra excluída', { tipo: 'success' });
                    financeiroDepoisDeMudarFatura(f.id);
                } });
            // nível 2 por cima da fatura: Cancelar volta para a fatura, não para a lista de Saídas
            abrirSheetAcoes({ titulo: escapeHtmlSaidas(i.descricao), sub: `${i.compra ? 'Compra ' + formatarDataBR(i.compra) + ' · ' : ''}${formatarMoedaBR(Math.abs(i.valor))}`, acoes, empilhar: true });
        }

        /** v1.62.0 — move compras da fatura para um adicional (ou de volta ao principal, passando o id do principal). */
        async function financeiroMoverCompraCartao(ids, cartaoUsoId, faturaId) {
            const { data, error } = await dbAuth.rpc('fn_fatura_item_classificar', { p_lancamento_ids: ids, p_categoria: null, p_cartao_uso_id: cartaoUsoId });
            if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui mover a compra.', { tipo: 'danger' }); return; }
            rzToast(data.mensagem, { tipo: 'success' });
            emitirEscrita('despesa', { id: faturaId, acao: 'mover_cartao_uso' });
            financeiroDepoisDeMudarFatura(faturaId);
        }

        /** Resumo da conciliação da compra de cartão — mesmo formato do extrato (data e hora, origem, modo, canal). */
        async function financeiroResumoCompraCartao(i, f) {
            await carregarRegrasConciliacao();
            const dataHora = i.conciliado_em
                ? new Date(i.conciliado_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                : 'Não registrado';
            const regra = i.conciliacao_regra ? nomeRegraConc(i.conciliacao_regra) : '';
            const modo = i.conciliacao_forma === 'automatica' ? `Automático (regra)${regra ? ' · ' + regra : ''}`
                : i.conciliacao_forma === 'sugestao' ? `Sugestão confirmada${regra ? ' · ' + regra : ''}`
                : i.conciliacao_forma === 'manual' ? 'Manual'
                : 'Não registrado (compra de antes desta função existir)';
            const canal = i.conciliacao_forma === 'automatica' ? '—'
                : i.conciliacao_canal === 'app' ? 'App' : i.conciliacao_canal === 'bot' ? 'Bot (WhatsApp)' : 'Não registrado';
            const linha = (rotulo, valor) => `<div class="flex justify-between items-start gap-3 py-2" style="border-bottom:1px solid var(--line)">
                <span class="text-xs font-bold text-gray-600">${rotulo}</span>
                <span class="text-sm text-right" style="color:var(--pine)">${rzEsc(valor)}</span>
            </div>`;
            abrirSheet(rzSheetCabecalho('Resumo da conciliação', `${i.descricao} · − ${formatarMoedaBR(Math.abs(i.valor))}`) +
                `<div class="rz-sh-b">
                    ${linha('Data e hora', dataHora)}
                    ${linha('Origem', `Fatura de cartão — ${financeiroNomeCartao(f)}`)}
                    ${linha('Modo', modo)}
                    ${i.conciliado_por_nome ? linha('Por', i.conciliado_por_nome) : ''}
                    ${linha('Canal', canal)}
                </div>`, { empilhar: true });
        }

        /** Form de classificação (1 ou várias compras): categoria (árvore), ativo, fornecedor, Sempre assim. */
        async function financeiroClassificarItens(lista, faturaId) {
            if (!lista.length || typeof abrirSheetForm !== 'function') return;
            const [ativosOpts, partesOpts] = await Promise.all([carregarAtivosParaSelectSupabase(), carregarPartesParaSelectSupabase(), carregarCatalogoCategorias()]);
            const um = lista.length === 1 ? lista[0] : null;
            const sug = um?.sugestao || {};
            const catAtual = um ? (um.categoria !== 'a_classificar' ? um.categoria : (sug.categoria || '')) : '';
            const cat = (catalogoCategoriasLanc || []).filter(c => c.codigo !== 'a_classificar');
            const ativoAtual = um ? (um.ativo_id || sug.ativo_id || '') : '';
            const ativoIni = ativosOpts.find(a => a.id === ativoAtual);
            const tipoInicial = ativoIni ? { tipo: ativoIni.tipo_ativo || '', detalhe: ativoIni.tipo_detalhe?.codigo || '' } : '';
            const grupoAtual = cat.find(c => c.codigo === catAtual)?.categoria_pai || '';
            const optsGrupos = (tipo, g) => `<option value="">— escolha a categoria —</option>` + gruposSaidaDoTipo(cat, tipo)
                .map(x => `<option value="${x.codigo}" ${x.codigo === g ? 'selected' : ''}>${escapeHtmlSaidas(x.nome)}</option>`).join('');
            const optsFolhas = (g, tipo, sel) => `<option value="">${g ? '— escolha a subcategoria —' : '— escolha a categoria primeiro —'}</option>` +
                folhasSaidaDoTipo(cat, g, tipo).map(c => `<option value="${c.codigo}" ${c.codigo === sel ? 'selected' : ''}>${escapeHtmlSaidas(c.nome)}</option>`).join('');
            const podeContab = typeof podeUsar !== 'function' || podeUsar('financeiro.contabilidade_ajustar').ok;
            const parteAtual = um ? (um.parte_id || sug.parte_id || '') : '';
            const est = [...new Set(lista.map(i => i.estabelecimento).filter(Boolean))];
            const temParcela = lista.some(i => /parcela [0-9]+\/[0-9]+/.test(i.observacao || ''));
            const corpo = `
                ${temParcela ? '<p class="rz-hint" style="margin:0 0 10px">Compra parcelada: a classificação vale para as outras parcelas desta compra, as que já estão no Raiz e as próximas faturas.</p>' : ''}
                <div class="rz-f"><label>Ativo (opcional)</label><select id="fat-ativo"><option value="">${um ? 'Empresa' : 'Manter como está'}</option>${ativosOpts.map(a => optAtivo(a, ativoAtual)).join('')}</select>
                    <span class="rz-hint">O ativo escolhido mostra só as categorias do tipo dele.</span></div>
                <div class="rz-f"><label>Categoria <i>*</i></label><select id="fat-cat-grupo">${optsGrupos(tipoInicial, grupoAtual)}</select></div>
                <div class="rz-f"><label>Subcategoria <i>*</i></label><select id="fat-cat">${optsFolhas(grupoAtual, tipoInicial, catAtual)}</select></div>
                <div class="rz-f"><label>Fornecedor (opcional)</label><select id="fat-parte"><option value="">${um ? 'Nenhum' : 'Manter como está'}</option>${partesOpts.map(p => `<option value="${p.id}" ${p.id === parteAtual ? 'selected' : ''}>${escapeHtmlSaidas(p.nome)}</option>`).join('')}<option value="__novo__">+ Cadastrar como fornecedor</option></select>
                    <input type="text" id="fat-parte-novo" placeholder="Nome do fornecedor" value="${escapeHtmlSaidas(um ? um.descricao : '')}" style="display:none;margin-top:6px">
                    <span class="rz-hint">Escolhendo o fornecedor, o Raiz reconhece este nome nas próximas faturas e extratos.</span></div>
                ${podeContab ? `<label class="rz-row rz-chk"><input type="checkbox" id="fat-contab"><div class="rz-tx"><b>Vai para o contador</b><span>Entra no pacote da contabilidade</span></div></label>` : ''}
                ${est.length ? `<label class="rz-row rz-chk"><input type="checkbox" id="fat-sempre" ${um && um.categoria === 'a_classificar' ? '' : ''}><div class="rz-tx"><b>Sempre assim</b><span>Da próxima vez, compras de ${escapeHtmlSaidas(est.length === 1 ? '"' + est[0] + '"' : 'estes estabelecimentos')} já entram classificadas</span></div></label>` : ''}`;
            const sheet = abrirSheetForm({
                titulo: um ? 'Classificar compra' : `Classificar ${lista.length} compras`,
                sub: um ? `${um.descricao} · ${formatarMoedaBR(Math.abs(um.valor))}` : formatarMoedaBR(lista.reduce((t, i) => t + Number(i.valor || 0), 0)),
                corpo, rotuloSalvar: 'Classificar', empilhar: true,
                aoSalvar: async (el) => {
                    const categoria = el.querySelector('#fat-cat').value;
                    if (!categoria) { rzToast('Escolha a subcategoria.', { tipo: 'danger' }); return false; }
                    let parteId = el.querySelector('#fat-parte').value || null;
                    if (parteId === '__novo__') {
                        const nome = el.querySelector('#fat-parte-novo').value.trim();
                        if (!nome) { rzToast('Informe o nome do fornecedor.', { tipo: 'danger' }); return false; }
                        const { data: np, error: ep } = await dbAuth.from('partes').insert({ cliente_id: CLIENTE_ID_SUPABASE, nome }).select('id').single();
                        if (ep) { rzToast(ep.message, { tipo: 'danger' }); return false; }
                        parteId = np.id;
                        if (typeof partesParaSelect !== 'undefined') partesParaSelect = null; // eslint-disable-line no-global-assign
                    }
                    return financeiroGravarClassificacao(lista.map(i => i.id), {
                        categoria, ativo_id: el.querySelector('#fat-ativo').value || null, parte_id: parteId, divisao: null,
                        sempre_assim: !!el.querySelector('#fat-sempre')?.checked,
                        contab: el.querySelector('#fat-contab') ? el.querySelector('#fat-contab').checked : undefined,
                    }, faturaId);
                },
            });
            const sg = sheet?.querySelector('#fat-cat-grupo');
            const sa = sheet?.querySelector('#fat-ativo'), sc = sheet?.querySelector('#fat-cat'), ck = sheet?.querySelector('#fat-contab');
            let contabTocado = false;
            // padrão do contador: a categoria manda (contabilidade_padrao) e ativo fora da contabilidade tira
            const sugerirContab = () => {
                if (!ck || contabTocado) return;
                const folha = sc?.value ? categoriaDoCatalogo(sc.value) : null;
                const contabAtivo = sa && sa.value ? sa.options[sa.selectedIndex]?.dataset.contab : 'empresa';
                ck.checked = !!folha && folha.contabilidade_padrao !== false && contabAtivo !== 'fora';
            };
            ck?.addEventListener('change', () => { contabTocado = true; });
            sa?.addEventListener('change', () => {
                const tipo = tipoDoSelectAtivo(sa), g = sg.value, f = sc.value;
                const gValido = gruposSaidaDoTipo(cat, tipo).some(x => x.codigo === g) ? g : '';
                sg.innerHTML = optsGrupos(tipo, gValido);
                sc.innerHTML = optsFolhas(gValido, tipo, folhasSaidaDoTipo(cat, gValido, tipo).some(x => x.codigo === f) ? f : '');
                sugerirContab();
            });
            sg?.addEventListener('change', () => { sc.innerHTML = optsFolhas(sg.value, tipoDoSelectAtivo(sa), ''); sugerirContab(); });
            sc?.addEventListener('change', sugerirContab);
            sugerirContab();
            const sp = sheet?.querySelector('#fat-parte');
            sp?.addEventListener('change', () => { sheet.querySelector('#fat-parte-novo').style.display = sp.value === '__novo__' ? 'block' : 'none'; });
        }

        async function financeiroGravarClassificacao(ids, v, faturaId) {
            // pergunta ANTES de gravar: fechar a pergunta cancela tudo (dem f3e6cd27)
            if (!v.semPerguntar && v.categoria !== 'a_classificar' && typeof window.rzEscolher === 'function') {
                const itens = financeiroFaturaAberta?.id === faturaId ? (financeiroFaturaAberta.dados?.itens || []) : [];
                const ests = new Set(itens.filter(i => ids.includes(i.id)).map(i => i.estabelecimento).filter(Boolean));
                const sem = itens.filter(i => i.categoria === 'a_classificar' && !ids.includes(i.id) && ests.has(i.estabelecimento)).map(i => i.id);
                if (sem.length) {
                    const n = sem.length, total = n + ids.length, nomeCat = categoriaDoCatalogo(v.categoria)?.nome || 'a mesma categoria';
                    const item = itens.find(i => i.id === ids[0]);
                    const quem = item?.descricao ? ` de ${item.descricao}` : ' iguais';
                    const escolha = await window.rzEscolher({
                        titulo: n === 1 ? `Há mais 1 compra${quem} a classificar` : `Há mais ${n} compras${quem} a classificar`,
                        sub: `Classificar igual: ${nomeCat}?`,
                        opcoes: [
                            { valor: 'igual', titulo: `Classificar as ${total}`, sub: 'Esta e as iguais', icone: 'copy-check' },
                            { valor: 'sempre', titulo: `Classificar as ${total} e sempre assim`, sub: 'As próximas já classificadas', icone: 'repeat' },
                            { valor: 'so', titulo: 'Só esta', icone: 'check' },
                        ],
                    });
                    if (!escolha) return false;
                    if (escolha !== 'so') { ids = ids.concat(sem); v = { ...v, sempre_assim: v.sempre_assim || escolha === 'sempre' }; }
                }
            }
            const { data, error } = await dbAuth.rpc('fn_fatura_item_classificar', {
                p_lancamento_ids: ids, p_categoria: v.categoria, p_ativo_id: v.ativo_id, p_parte_id: v.parte_id,
                p_divisao: v.divisao, p_sempre_assim: !!v.sempre_assim,
            });
            if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui classificar.', { tipo: 'danger' }); return false; }
            if (v.contab !== undefined && v.categoria !== 'a_classificar') await financeiroGravarContab(ids, v.contab);
            rzToast(data.mensagem, { tipo: 'success' });
            emitirEscrita('despesa', { id: ids[0], acao: 'classificar_cartao' });
            financeiroDepoisDeMudarFatura(faturaId);
            return true;
        }

        // "Vai para o contador" da folha Classificar: o mesmo RPC do ⋮ da despesa, por compra (valida a funcionalidade no banco)
        async function financeiroGravarContab(ids, incluir) {
            for (const id of ids) {
                const { error } = await dbAuth.rpc('fn_financeiro_incluir_contabilidade', { p_tipo: 'lancamento', p_id: id, p_incluir: !!incluir });
                if (error) { rzToast('Classificado; contabilidade não: ' + error.message, { tipo: 'danger' }); return; }
            }
        }

        function financeiroDepoisDeMudarFatura(faturaId) {
            if (financeiroFaturaAberta?.id === faturaId) financeiroFaturaAberta.sujo = true;
            financeiroGarantirFaturas(true);
            financeiroRecarregarSaidas();
            setTimeout(() => financeiroAbrirFatura(faturaId, { manterRolagem: true }), 30); // depois do fecharSheet do form
        }

        /** Baixa manual da fatura (quando não há extrato; com extrato, a CT03 liga sozinha). */
        function financeiroBaixarFatura(f) {
            if (typeof abrirSheetForm !== 'function') return;
            const falta = Number(f.valor_total) - Number(f.valor_pago || 0);
            const contas = (financeiroContasInfo.contas || []).filter(c => (c.tipo || 'conta') === 'conta');
            abrirSheetForm({
                titulo: 'Marcar fatura como paga', sub: `Fatura ${financeiroNomeCartao(f)}`, rotuloSalvar: 'Confirmar pagamento', empilhar: true,
                corpo: `<p class="rz-hint" style="margin:0 0 10px">Se o pagamento aparecer no extrato, o Raiz liga sozinho à fatura. Use aqui quando não houver extrato.</p>
                    <div class="rz-f2">
                        <div class="rz-f"><label>Valor pago (R$)</label><input type="number" step="0.01" id="fb-valor" value="${Math.round(falta * 100) / 100}"></div>
                        <div class="rz-f"><label>Data</label><input type="date" id="fb-data" value="${new Date().toISOString().slice(0, 10)}"></div>
                    </div>
                    ${contas.length > 1 ? `<div class="rz-f"><label>Conta</label><select id="fb-conta">${contas.map(c => `<option value="${c.id}" ${c.id === f.conta_pagadora_id ? 'selected' : ''}>${escapeHtmlSaidas(c.nome)}</option>`).join('')}</select></div>` : ''}`,
                aoSalvar: async (el) => {
                    const valor = parseFloat(el.querySelector('#fb-valor').value);
                    if (!(valor > 0)) { rzToast('Informe o valor pago.', { tipo: 'danger' }); return false; }
                    const conta = el.querySelector('#fb-conta')?.value || null;
                    const { data, error } = await dbAuth.rpc('fn_fatura_baixar', { p_fatura_id: f.id, p_valor: valor, p_data: el.querySelector('#fb-data').value || null, p_conta_id: conta && conta !== f.conta_pagadora_id ? conta : null });
                    if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui registrar.', { tipo: 'danger' }); return false; }
                    rzToast(data.mensagem, { tipo: 'success' });
                    emitirEscrita('despesa', { id: f.id, acao: 'pagar_fatura' });
                    financeiroDepoisDeMudarFatura(f.id);
                    return true;
                },
            });
        }

        /** v1.127.0 (dem 311c9136) — CANCELAMENTO NA FATURA: todas as parcelas 1..N da mesma compra (marca, data e valor) na mesma
         *  fatura e um crédito da mesma marca com o total delas. Débito e crédito se anulam: a fatura já compensa, as linhas só sujam a
         *  classificação. Recebe [{descricao, valor, data, parcela}] e devolve [{marca, n, total, idx: [posições]}]. Igual no robô. */
        export function financeiroCancelamentosFatura(itens) {
            const marca = (d) => String(d || '').toUpperCase().split('*')[0].replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
            const grupos = new Map();
            itens.forEach((i, k) => {
                const v = Number(i.valor || 0); const m = /(\d+)\s*\/\s*(\d+)/.exec(String(i.parcela || ''));
                if (!(v > 0) || !m || Number(m[2]) < 2) return;
                const mc = marca(i.descricao); if (!mc) return;
                const chave = `${mc}|${i.data || ''}|${Math.round(v * 100)}|${Number(m[2])}`;
                const g = grupos.get(chave) || { marca: mc, n: Number(m[2]), valor: v, partes: new Map() };
                if (!g.partes.has(Number(m[1]))) g.partes.set(Number(m[1]), k);
                grupos.set(chave, g);
            });
            const usados = new Set(); const out = [];
            for (const g of grupos.values()) {
                if (g.partes.size !== g.n || ![...g.partes.keys()].every(p => p >= 1 && p <= g.n)) continue;
                const total = Math.round(g.valor * g.n * 100) / 100;
                const kc = itens.findIndex((i, k) => !usados.has(k) && Number(i.valor) < 0 && Math.abs(Math.abs(Number(i.valor)) - total) <= 0.05 && marca(i.descricao) === g.marca);
                if (kc < 0) continue;
                usados.add(kc);
                out.push({ marca: g.marca, n: g.n, total, idx: [...g.partes.values(), kc] });
            }
            return out;
        }
        const financeiroHojeIsoFatura = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }; // v1.128.0 — dia local
        function financeiroAplicarCancelFatura(lido) {
            const fora = new Set(lido.foraCancel ? (lido.cancel || []).flatMap(g => g.idx) : []);
            lido.itens = (lido.todos || lido.itens || []).filter((_, k) => !fora.has(k));
        }
        const financeiroTextoCancelamento = (g) => `${g.marca}: ${g.n} parcelas e o crédito de ${formatarMoedaBR(g.total)} se anulam`;

        /** v1.126.0 (dem 99a3f009) — PDF com senha na fatura: reaproveita detectarPdfProtegido/destravarPdf do Cofre (js/cofre-imagem.js).
         *  Devolve o arquivo para a leitura: o próprio, se não tem senha; uma cópia sem senha, se a senha confere; null se a pessoa desistir.
         *  A senha fica só no celular: não é enviada, gravada nem registrada. */
        async function financeiroAbrirPdfComSenha(file, alvo) {
            let mod = null;
            try { mod = await import('./cofre-imagem.js'); } catch { return file; }
            if (!(await mod.detectarPdfProtegido(file))) return file;
            return new Promise((resolve) => {
                const pedir = (erro) => {
                    alvo.innerHTML = `<div class="rz-card">
                        <p class="rz-hint" style="margin:0 0 8px;${erro ? 'color:var(--danger)' : ''}">${erro ? 'Senha incorreta. Tente de novo.' : 'Este PDF tem senha. Digite a senha para a Raiz IA ler a fatura.'}</p>
                        <div class="rz-f"><label>Senha do PDF</label><input type="password" id="fi-pdf-senha" autocomplete="off" placeholder="Senha do PDF"></div>
                        <span class="rz-hint">A senha é usada só aqui no seu celular e não fica guardada.</span>
                        <div style="display:flex;gap:8px;margin-top:10px">
                            <button type="button" class="rz-btn rz-btn-2" style="flex:1" id="fi-pdf-cancelar">Cancelar</button>
                            <button type="button" class="rz-btn rz-btn-1" style="flex:1" id="fi-pdf-abrir">Abrir e ler</button>
                        </div></div>`;
                    const inp = alvo.querySelector('#fi-pdf-senha');
                    setTimeout(() => inp?.focus(), 50);
                    const abrir = async () => {
                        const senha = inp.value; if (!senha) { inp.focus(); return; }
                        alvo.innerHTML = '<p class="rz-hint">Abrindo o PDF…</p>';
                        try {
                            const r = await mod.destravarPdf(file, senha);
                            if (!r?.blob) throw new Error('Não consegui abrir o PDF.');
                            alvo.innerHTML = '';
                            resolve(new File([r.blob], file.name || 'fatura.pdf', { type: 'application/pdf' }));
                        } catch (e) {
                            if (String(e?.message) === 'senha_incorreta') { pedir(true); return; }
                            rzToast(e?.message || 'Não consegui abrir o PDF.', { tipo: 'danger' }); resolve(null);
                        }
                    };
                    alvo.querySelector('#fi-pdf-abrir').addEventListener('click', abrir);
                    inp.addEventListener('keydown', (k) => { if (k.key === 'Enter') { k.preventDefault(); abrir(); } });
                    alvo.querySelector('#fi-pdf-cancelar').addEventListener('click', () => resolve(null));
                };
                pedir(false);
            });
        }

        /** Lançar › Importar fatura do cartão: escolhe o cartão, lê o PDF/foto com IA, confere e importa. */
        // v1.62.0 — conferência da importação: compras novas por cartão, pelo final lido em cada uma. Final de adicional
        // cadastrado vai para ele; final que não é do principal nem de adicional fica no principal (aviso para cadastrar).
        function financeiroComprasPorCartaoLidas(novos, cartaoId) {
            const cart = (financeiroContasInfo.cartoes || []).find(c => c.id === cartaoId);
            if (!cart || !novos.some(i => i.final)) return '';
            const ads = (financeiroContasInfo.adicionais || []).filter(a => a.cartao_principal_id === cartaoId);
            const u4 = (v) => String(v || '').replace(/\D/g, '').slice(-4);
            const grupos = new Map(); const soltos = new Map(); const virtuais = new Map();
            for (const i of novos) {
                const f = u4(i.final); const ad = f ? ads.find(a => u4(a.final_identificador) === f) : null;
                if (ad) { const g = grupos.get(ad.id) || { n: 0, v: 0, ad }; g.n++; g.v += Number(i.valor || 0); grupos.set(ad.id, g); }
                else if (i.virtual) { const g = virtuais.get(f) || { n: 0, v: 0 }; g.n++; g.v += Number(i.valor || 0); virtuais.set(f, g); } // virtual é do titular
                else if (f && f !== u4(cart.final_identificador)) { const g = soltos.get(f) || { n: 0, v: 0 }; g.n++; g.v += Number(i.valor || 0); soltos.set(f, g); }
            }
            if (!grupos.size && !soltos.size && !virtuais.size) return '';
            const nAd = [...grupos.values()].reduce((t, g) => t + g.n, 0) + [...soltos.values()].reduce((t, g) => t + g.n, 0) + [...virtuais.values()].reduce((t, g) => t + g.n, 0);
            const vAd = [...grupos.values()].reduce((t, g) => t + g.v, 0) + [...soltos.values()].reduce((t, g) => t + g.v, 0) + [...virtuais.values()].reduce((t, g) => t + g.v, 0);
            const linha = (ic, t, sub, n, v) => `<div class="rz-row"><div class="rz-ic"><svg data-lucide="${ic}"></svg></div><div class="rz-tx"><b>${escapeHtmlSaidas(t)}</b><span>${escapeHtmlSaidas(sub)}</span></div><div class="rz-rt"><b>${formatarMoedaBR(v)}</b><small style="display:block;text-align:right;color:var(--muted)">${n} ${n === 1 ? 'compra' : 'compras'}</small></div></div>`;
            return `<div class="rz-group">Por cartão</div><div class="rz-card rz-list">
                ${linha('credit-card', `${cart.nome}${cart.final_identificador ? ' ·· ' + cart.final_identificador : ''}`, 'Principal', novos.length - nAd, novos.reduce((t, i) => t + Number(i.valor || 0), 0) - vAd)}
                ${[...grupos.values()].map(g => linha('credit-card', `${g.ad.nome} ·· ${g.ad.final_identificador}`, `Adicional · ${g.ad.titular_nome || ''}`, g.n, g.v)).join('')}
                ${[...virtuais.entries()].map(([f, g]) => linha('credit-card', `Cartão virtual${f ? ' ·· ' + f : ''}`, 'Do titular · entra na fatura do principal', g.n, g.v)).join('')}
                ${[...soltos.entries()].map(([f, g]) => linha('circle-help', `Final ${f}`, 'Não é adicional cadastrado: fica no principal', g.n, g.v)).join('')}
            </div>${soltos.size ? '<span class="rz-hint">Para separar o final que não é adicional cadastrado, cadastre o adicional no ativo de quem usa (Controles › + › "Conta ou cartão" › Cartão adicional) e mova as compras na fatura.</span>' : ''}`;
        }

        export async function financeiroImportarFatura(opcoes = {}) {
            if (typeof abrirSheetForm !== 'function') return;
            financeiroContasInfo.clienteId = null; // v1.38.1 — relê as contas: cartão cadastrado depois de abrir o Financeiro aparece
            await financeiroGarantirContas();
            const cartoes = financeiroContasInfo.cartoes || []; // v1.38.0
            if (!cartoes.length && (financeiroContasInfo.adicionais || []).length) {
                rzAviso({ titulo: 'A fatura é importada no cartão principal', linhas: ['Você tem acesso só ao cartão adicional. Quem tem o cartão principal importa a fatura; as compras feitas no seu adicional aparecem para você.'] }); // v1.62.0
                return;
            }
            if (!cartoes.length) {
                rzAviso({ titulo: 'Cadastre o cartão primeiro', linhas: ['No ativo do titular (ou em Controles da empresa), abra Controles › + › "Conta ou cartão" e escolha "Cartão de crédito", com o dia do fechamento, o dia do vencimento e a conta que paga a fatura.'] }); // v1.61.0 (47eed96b)
                return;
            }
            let lido = null;
            const desenhar = (el) => {
                const optsCartao = cartoes.map(c => `<option value="${c.id}">${escapeHtmlSaidas(c.nome)}${c.final_identificador ? ' ·· ' + c.final_identificador : ''} (${escapeHtmlSaidas(c.titular_tipo === 'empresa' ? 'Empresa' : (c.titular_nome || ''))})</option>`).join('');
                el.innerHTML = `
                    <div class="rz-f"><label>Cartão</label><select id="fi-cartao">${optsCartao}</select></div>
                    <input type="file" id="fi-arquivo" accept="application/pdf,image/*" style="display:none">
                    <button type="button" class="rz-act" id="fi-escolher"><div class="rz-ic rz-ia"><svg data-lucide="file-up"></svg></div><div>Escolher PDF ou foto da fatura<small>A Raiz IA lê as compras; você confere antes de importar</small></div></button>
                    <div id="fi-conf"></div>`;
                if (opcoes.cartaoId && cartoes.some(c => c.id === opcoes.cartaoId)) el.querySelector('#fi-cartao').value = opcoes.cartaoId; // v1.45.0 (F18)
                el.querySelector('#fi-escolher').addEventListener('click', () => el.querySelector('#fi-arquivo').click());
                el.querySelector('#fi-arquivo').addEventListener('change', async (ev) => {
                    const original = ev.target.files?.[0]; if (!original) return;
                    el.querySelector('#fi-escolher').style.display = 'none';
                    // v1.126.0 — PDF com senha: pede a senha e abre no celular (mesmo recurso do Cofre); a senha não sai do aparelho
                    const file = await financeiroAbrirPdfComSenha(original, el.querySelector('#fi-conf'));
                    if (!file) { el.querySelector('#fi-conf').innerHTML = ''; el.querySelector('#fi-escolher').style.display = ''; ev.target.value = ''; return; }
                    const prog = window.rzProgressoLeitura({ alvo: el.querySelector('#fi-conf'), arquivo: file, passoIa: 1, tempoTipicoS: 40,
                        passos: ['Enviando a fatura', 'Raiz IA lendo as compras', 'Conferindo com o que já está no Raiz', 'Pronto'] });
                    try {
                        const base64 = await arquivoParaBase64(file);
                        prog.passo(1);
                        const { data, error } = await dbAuth.functions.invoke('extrato-extrair-transacoes', { body: { arquivo_base64: base64, mime_type: file.type || 'application/pdf', cliente_id: CLIENTE_ID_SUPABASE, tipo: 'fatura_cartao' } });
                        if (error) throw new Error(error.message || 'Falha ao ler a fatura.');
                        if (!data?.extraido) { prog.fim(); el.querySelector('#fi-escolher').style.display = ''; ev.target.value = ''; rzToast(data?.motivo || data?.erro || 'Não consegui ler essa fatura.', { tipo: 'danger' }); return; }
                        prog.passo(2);
                        lido = data.resultado;
                        // v1.127.0 — cancelamento (parcelas + crédito que se anulam) fica de fora, marcado; a pessoa pode trazer de volta
                        lido.todos = lido.itens || [];
                        lido.cancel = financeiroCancelamentosFatura(lido.todos.map(i => ({ descricao: i.descricao, valor: i.valor, data: i.data, parcela: i.parcela })));
                        lido.foraCancel = true;
                        financeiroAplicarCancelFatura(lido);
                        prog.fim();
                        conferir(el);
                    } catch (e) { prog.fim(); el.querySelector('#fi-escolher').style.display = ''; ev.target.value = ''; rzToast(e.message, { tipo: 'danger' }); }
                });
            };
            let sim = null; // v1.38.0 — resultado da simulação (fn_fatura_importar com simular)
            const simular = async (el) => {
                const box = el.querySelector('#fi-sim'); if (!box) return;
                box.innerHTML = '<p class="rz-hint">Comparando com o que já está na fatura…</p>';
                const { data, error } = await dbAuth.rpc('fn_fatura_importar', {
                    p_cliente_id: CLIENTE_ID_SUPABASE, p_cartao_id: el.querySelector('#fi-cartao').value, p_competencia: el.querySelector('#fi-comp').value,
                    p_cabecalho: { simular: true }, p_itens: lido.itens.map(i => ({ data: i.data, descricao: i.descricao, valor: i.valor, parcela: i.parcela, final: i.final ?? null, virtual: !!i.virtual })), // final e cartão virtual de cada compra
                });
                if (error || !data?.ok) { box.innerHTML = `<p class="rz-hint" style="color:var(--danger)">${escapeHtmlSaidas(error?.message || data?.mensagem || 'Não consegui comparar.')}</p>`; sim = null; return; }
                sim = data.dados;
                const linhaLida = (i) => `<div class="rz-row"><div class="rz-tx"><b>${escapeHtmlSaidas(i.descricao)}</b><span>${formatarDataBR(i.data)}${i.parcela ? ' · parcela ' + escapeHtmlSaidas(i.parcela) : ''}${i.virtual ? ' · cartão virtual' : ''}${i.final ? ' · final ' + escapeHtmlSaidas(i.final) : ''}</span></div><div class="rz-rt">${Number(i.valor) < 0 ? `<b class="rz-in">+ ${formatarMoedaBR(Math.abs(i.valor))}</b>` : `<b class="rz-out">− ${formatarMoedaBR(i.valor)}</b>`}</div></div>`;
                const novos = (sim.novos || []).map(k => lido.itens[k]).filter(Boolean);
                const nRep = (sim.repetidos || []).length;
                const falt = sim.faltando || [];
                const porCartao = financeiroComprasPorCartaoLidas(novos, el.querySelector('#fi-cartao').value); // v1.62.0
                const debAutoImp = !!cartoes.find(c => c.id === el.querySelector('#fi-cartao').value)?.debito_automatico; // v1.128.0
                box.innerHTML = `
                    ${sim.fatura_status === 'paga' && novos.length ? `<label class="rz-row rz-chk"><input type="checkbox" id="fi-conf-paga"><div class="rz-tx"><b>A fatura já está paga</b><span>Marque para acrescentar ${novos.length} ${novos.length === 1 ? 'compra nova' : 'compras novas'}; ela volta para "paga em parte" se o total mudar</span></div></label>` : ''}
                    ${sim.fatura_status !== 'paga' && novos.length && debAutoImp ? `<p class="rz-hint" style="margin:0 0 10px">Cartão em débito automático: ${lido.dataVencimento && lido.dataVencimento <= financeiroHojeIsoFatura() ? `a fatura entra paga em ${formatarDataBR(lido.dataVencimento)}.` : `a fatura fica paga sozinha no vencimento${lido.dataVencimento ? ' (' + formatarDataBR(lido.dataVencimento) + ')' : ''}.`}</p>` : ''}
                    ${sim.fatura_status !== 'paga' && novos.length && !debAutoImp ? `<div class="rz-f"><label>Esta fatura já foi paga? <i>*</i></label><select id="fi-paga"><option value="">— escolha —</option><option value="nao">Ainda não — fica em aberto</option><option value="sim">Sim, já paguei</option></select>
                        <span class="rz-hint">Se já foi paga, a fatura e todas as compras entram como pagas. Se não, ficam em aberto (vencidas ou a vencer pelo vencimento) até você marcar a fatura como paga.</span></div>
                        <div class="rz-f hidden" id="fi-paga-data-box"><label>Data do pagamento</label><input type="date" id="fi-paga-data" value="${(() => { const h = new Date().toISOString().slice(0, 10); const v = lido.dataVencimento || ''; return v && v <= h ? v : h; })()}"></div>` : ''}
                    ${porCartao}
                    <div class="rz-group">Novas · ${novos.length}</div>
                    ${novos.length ? `<div class="rz-card rz-list">${novos.map(linhaLida).join('')}</div>` : '<p class="rz-hint">Nenhuma compra nova neste arquivo.</p>'}
                    ${nRep ? `<div class="rz-group">Já estão na fatura · ${nRep}</div><p class="rz-hint">Não entram de novo.</p>` : ''}
                    ${falt.length ? `<div class="rz-group">No Raiz e não vieram neste arquivo · ${falt.length}</div>
                        <div class="rz-card rz-list">${falt.map(x => `<label class="rz-row rz-chk"><input type="checkbox" data-fi-excluir="${x.id}"><div class="rz-tx"><b>${escapeHtmlSaidas(x.descricao)}</b><span>${x.compra ? 'Compra ' + escapeHtmlSaidas(x.compra) + ' · ' : ''}marque para excluir</span></div><div class="rz-rt"><b class="rz-out">− ${formatarMoedaBR(x.valor)}</b></div></label>`).join('')}</div>` : ''}`;
                const selPaga = box.querySelector('#fi-paga');
                selPaga?.addEventListener('change', () => box.querySelector('#fi-paga-data-box')?.classList.toggle('hidden', selPaga.value !== 'sim'));
                const btn = document.getElementById('rz-sheet-salvar');
                if (btn) btn.textContent = novos.length ? `Importar ${novos.length}` : 'Atualizar fatura';
            };
            const conferir = (el) => {
                const venc = lido.dataVencimento || '';
                const nCancel = (lido.cancel || []).reduce((t, g) => t + g.idx.length, 0);
                const boxCancel = nCancel ? `<div class="rz-card" style="margin-bottom:12px">
                        <b style="display:block;margin-bottom:4px">Parece cancelamento</b>
                        ${lido.cancel.map(g => `<span class="rz-hint" style="display:block">${escapeHtmlSaidas(financeiroTextoCancelamento(g))} (saldo zero)</span>`).join('')}
                        <label class="rz-row rz-chk" style="border-top:0;padding-bottom:0"><input type="checkbox" id="fi-cancel" ${lido.foraCancel ? 'checked' : ''}><div class="rz-tx"><b>Não importar ${nCancel === 1 ? 'essa linha' : `essas ${nCancel} linhas`}</b><span>A fatura já compensa o débito e o crédito</span></div></label>
                    </div>` : '';
                const comp = venc ? venc.slice(0, 7) + '-01' : (financeiroCompetenciaAtual || financeiroCompetenciaHojeISO());
                const meses = [-1, 0, 1].map(d => { const x = new Date(comp + 'T00:00:00'); x.setMonth(x.getMonth() + d); return x.toISOString().slice(0, 7) + '-01'; });
                const soma = lido.itens.reduce((t, i) => t + Number(i.valor || 0), 0);
                const cart = cartoes.find(c => c.id === el.querySelector('#fi-cartao').value);
                const finalDiverge = lido.finalCartao && cart?.final_identificador && lido.finalCartao !== cart.final_identificador
                    && !(lido.itens || []).some(i => i.virtual && i.final === lido.finalCartao); // final do cabeçalho de um virtual não é outro cartão
                el.querySelector('#fi-escolher').style.display = 'none';
                el.querySelector('#fi-conf').innerHTML = `
                    ${boxCancel}
                    ${finalDiverge ? `<p class="rz-hint" style="color:var(--danger);margin:0 0 8px">A fatura é do final ${escapeHtmlSaidas(lido.finalCartao)} e o cartão escolhido é ${escapeHtmlSaidas(cart.final_identificador)}. Confira o cartão.</p>` : ''}
                    <div class="rz-f"><label>Mês da fatura</label><select id="fi-comp">${meses.map(m => `<option value="${m}" ${m === comp ? 'selected' : ''}>${financeiroCompetenciaLabel(m)}</option>`).join('')}</select></div>
                    <div class="rz-card">
                        <div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:var(--fs-corpo,14px)"><span style="color:var(--muted)">Vencimento</span><b>${venc ? formatarDataBR(venc) : 'pelo dia do cartão'}</b></div>
                        <div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:var(--fs-corpo,14px)"><span style="color:var(--muted)">Total da fatura</span><b>${lido.valorTotal != null ? formatarMoedaBR(lido.valorTotal) : '—'}</b></div>
                        <div style="display:flex;justify-content:space-between;gap:12px;padding:4px 0;font-size:var(--fs-corpo,14px)"><span style="color:var(--muted)">Soma das compras</span><b ${lido.valorTotal != null && Math.abs(soma - lido.valorTotal) > 0.01 ? 'style="color:var(--danger)"' : ''}>${formatarMoedaBR(soma)}</b></div>
                    </div>
                    <span class="rz-hint">${lido.itens.length} ${lido.itens.length === 1 ? 'compra lida' : 'compras lidas'} no arquivo</span>
                    <div id="fi-sim"></div>`;
                if (typeof rzIcones === 'function') rzIcones();
                el.querySelector('#fi-cancel')?.addEventListener('change', (ev) => { lido.foraCancel = ev.target.checked; financeiroAplicarCancelFatura(lido); conferir(el); }); // v1.127.0
                el.querySelector('#fi-comp').addEventListener('change', () => simular(el));
                el.querySelector('#fi-cartao').addEventListener('change', () => simular(el));
                simular(el);
            };
            abrirSheetForm({
                titulo: 'Importar fatura do cartão', sub: 'PDF ou foto', rotuloSalvar: 'Importar',
                corpo: (el) => desenhar(el),
                aoSalvar: async (el) => {
                    if (!lido) { rzToast('Escolha o PDF ou a foto da fatura.', { tipo: 'danger' }); return false; }
                    if (!sim) { rzToast('Aguarde a comparação com a fatura.', { tipo: 'info' }); return false; }
                    const confirmarPaga = !!el.querySelector('#fi-conf-paga')?.checked;
                    if (el.querySelector('#fi-conf-paga') && !confirmarPaga) { rzToast('Fatura paga: marque a confirmação.', { tipo: 'danger' }); return false; }
                    const selPaga = el.querySelector('#fi-paga');
                    if (selPaga && !selPaga.value) { rzToast('Diga se a fatura já foi paga.', { tipo: 'danger' }); selPaga.focus(); return false; }
                    // v1.128.0 — débito automático: paga no vencimento quando ele já passou; senão a rotina paga no dia
                    const debAutoSalvar = !!cartoes.find(c => c.id === el.querySelector('#fi-cartao').value)?.debito_automatico;
                    const vencLido = lido.dataVencimento || '';
                    const jaPaga = debAutoSalvar ? !!(vencLido && vencLido <= financeiroHojeIsoFatura()) : selPaga?.value === 'sim';
                    const excluir = [...el.querySelectorAll('[data-fi-excluir]:checked')].map(x => x.dataset.fiExcluir);
                    if (excluir.length && !await rzConfirmar({ titulo: `Excluir ${excluir.length} ${excluir.length === 1 ? 'compra' : 'compras'}?`, impacto: 'Saem da fatura de vez. Só voltam importando a fatura de novo.', destrutivo: true, rotuloConfirmar: 'Excluir e importar' })) return false;
                    const cartaoId = el.querySelector('#fi-cartao').value;
                    const { data, error } = await dbAuth.rpc('fn_fatura_importar', {
                        p_cliente_id: CLIENTE_ID_SUPABASE, p_cartao_id: cartaoId, p_competencia: el.querySelector('#fi-comp').value,
                        p_cabecalho: { data_vencimento: lido.dataVencimento, data_fechamento: lido.dataFechamento, valor_total: lido.valorTotal, confirmar_paga: confirmarPaga,
                            ja_paga: jaPaga, data_pagamento: jaPaga ? (debAutoSalvar ? vencLido : (el.querySelector('#fi-paga-data')?.value || null)) : null },
                        p_itens: lido.itens.map(i => ({ data: i.data, descricao: i.descricao, valor: i.valor, parcela: i.parcela, final: i.final ?? null, virtual: !!i.virtual })), // final e cartão virtual de cada compra
                    });
                    if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui importar.', { tipo: 'danger' }); return false; }
                    for (const id of excluir) {
                        const { error: eDel } = await dbAuth.from('lancamentos').delete().eq('id', id);
                        if (eDel) { rzToast('Não consegui excluir uma compra: ' + eDel.message, { tipo: 'danger' }); break; }
                        if (typeof registrarLog === 'function') registrarLog('cartao.excluir_compra', { lancamento_id: id, fatura_id: data.id, origem: 'reimportacao' });
                    }
                    rzToast(data.mensagem + (excluir.length ? ` ${excluir.length} ${excluir.length === 1 ? 'compra excluída' : 'compras excluídas'}.` : '')
                        + (data.dados?.paga_na_importacao ? ` Fatura e compras pagas em ${formatarDataBR(data.dados.data_pagamento)}.` : ''), { tipo: 'success' });
                    emitirEscrita('despesa', { id: data.id, acao: 'importar_fatura' });
                    financeiroGarantirFaturas(true);
                    financeiroRecarregarSaidas();
                    setTimeout(() => financeiroAbrirFatura(data.id), 30);
                    return true;
                },
            });
        }

        // v1.31.0 — catálogo de categorias (tabela lancamento_categorias, demanda 2923ff4d)
        let catalogoCategoriasLanc = null;
        let catalogoCategoriasCarregando = null;
        export function carregarCatalogoCategorias() {
            if (catalogoCategoriasLanc) return Promise.resolve(catalogoCategoriasLanc);
            if (!catalogoCategoriasCarregando) {
                catalogoCategoriasCarregando = (async () => {
                    try {
                        const { data, error } = await dbAuth.from('lancamento_categorias')
                            .select('codigo,nome,direcao,categoria_pai,icone,ordem,grupo_resultado,contabilidade_padrao,tipos_ativo,tipos_detalhe,natureza_economica').eq('ativo', true).order('ordem'); // v1.34.0
                        if (error) throw error;
                        catalogoCategoriasLanc = data || [];
                    } catch (err) { console.warn('[financeiro] catálogo de categorias:', err.message); }
                    catalogoCategoriasCarregando = null;
                    return catalogoCategoriasLanc;
                })();
            }
            return catalogoCategoriasCarregando;
        }
        function categoriaDoCatalogo(v) { return (catalogoCategoriasLanc || []).find(c => c.codigo === v) || null; }
        // Árvore pelo tipo do ativo escolhido (D54): categoria sem tipos_ativo vale para todo ativo; sem ativo, árvore inteira.
        function categoriaValeParaTipo(c, tipo) {
            const t = typeof tipo === 'string' ? tipo : (tipo?.tipo || ''), d = typeof tipo === 'string' ? '' : (tipo?.detalhe || '');
            if (!t) return true;
            if (Array.isArray(c.tipos_ativo) && c.tipos_ativo.length && !c.tipos_ativo.includes(t)) return false;
            // detalhe só restringe dentro do tipo (pessoa × pet, os dois tipo vida — F9b)
            return !d || !Array.isArray(c.tipos_detalhe) || !c.tipos_detalhe.length || c.tipos_detalhe.includes(d);
        }
        function gruposSaidaDoTipo(cat, tipo) {
            return cat.filter(c => !c.categoria_pai && c.direcao === 'saida' && categoriaValeParaTipo(c, tipo)
                && cat.some(f => f.categoria_pai === c.codigo && categoriaValeParaTipo(f, tipo)));
        }
        function folhasSaidaDoTipo(cat, grupo, tipo) { return cat.filter(c => c.categoria_pai === grupo && c.direcao === 'saida' && categoriaValeParaTipo(c, tipo)); }
        // <option> de ativo carrega o tipo e o registro contábil: quem escuta o select filtra a árvore sem nova busca
        function optAtivo(a, selecionado) {
            return `<option value="${a.id}" data-tipo="${escapeHtmlSaidas(a.tipo_ativo || '')}" data-detalhe="${escapeHtmlSaidas(a.tipo_detalhe?.codigo || '')}" data-contab="${escapeHtmlSaidas(a.registro_contabil || '')}" ${a.id === selecionado ? 'selected' : ''}>${escapeHtmlSaidas(a.nome_exibicao)}</option>`;
        }
        function tipoDoSelectAtivo(sel) {
            const o = sel && sel.value ? sel.options[sel.selectedIndex] : null;
            return o ? { tipo: o.dataset.tipo || '', detalhe: o.dataset.detalhe || '' } : '';
        }
        // v1.34.0 — chips de classificação da folha: resultado (grupo_resultado) e contabilidade
        // Rótulos da natureza econômica (lancamento_categorias.natureza_economica; exceção em lancamentos) — dem fd3898f7
        const NATUREZA_LANC_ROTULO = { operacao: 'Operação', investimento: 'Investimento', financiamento: 'Financiamento', pessoal: 'Pessoal' };

        function chipsClassificacaoLanc(folha, contab) {
            const partes = [];
            if (folha) partes.push(folha.grupo_resultado === 'fora_resultado' ? 'Fora do resultado' : 'Entra no resultado');
            if (contab != null) partes.push(contab ? 'Contabilidade: sim' : 'Contabilidade: não');
            return partes;
        }
        let despContabEdicao = null; // v1.34.0 — na edição, o incluir_contabilidade gravado (só leitura)

        export function rotuloCategoriaSaida(v) {
            const doCatalogo = categoriaDoCatalogo(v); // v1.31.0
            if (doCatalogo) return doCatalogo.nome;
            const mapa = { iptu: 'IPTU', condominio: 'Condomínio', manutencao: 'Manutenção', seguro: 'Seguro', taxa_adm: 'Taxa administrativa', tributo: 'Tributo', repasse_socio: 'Repasse a sócio', tecnologia_assinaturas: 'Tecnologia e assinaturas', reembolso: 'Reembolso', aluguel: 'Aluguel (repasse a terceiro)', outro: 'Outro' };
            return mapa[v] || v;
        }

        // v1.179.2 — achado do Nicola: ícone por categoria na lista de
        // Saídas (repasse, tributo, seguro etc. cada um com o seu), em vez
        // de só variar por status pago/atrasado/a-vencer.
        const ICONE_POR_CATEGORIA_SAIDA = {
            iptu: 'landmark', condominio: 'building-2', manutencao: 'wrench',
            seguro: 'shield-check', taxa_adm: 'percent', tributo: 'receipt',
            repasse_socio: 'arrow-left-right', reembolso: 'rotate-ccw',
            aluguel: 'key-round', tecnologia_assinaturas: 'cloud', outro: 'circle-dollar-sign'
        };

        // v1.13.0 — alternarGrupoSaidas() removida (Entrega F.3): a lista
        // deixou de agrupar por competência, não tem mais o que expandir/
        // recolher (ver nota grande no topo do arquivo).

        export function abrirBuscaSaidas() {
            const modal = document.getElementById('modal-busca-saidas');
            modal.classList.remove('hidden');
            modal.onclick = (ev) => { if (ev.target === modal) fecharBuscaSaidas(); };
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        export function fecharBuscaSaidas() {
            document.getElementById('modal-busca-saidas').classList.add('hidden');
        }

        // "Ver tudo em Saídas" a partir do chip Financeiro da ficha do
        // ativo (cofre-ativos.js v1.10.0) — mesmo espírito de
        // abrirFinanceiroFiltradoImovel, adaptado: a origem aqui é o
        // MÓDULO Ativos (que vive numa pilha de navegação própria,
        // switchTab('tab-ativos') simplesmente revela o que já estava
        // montado lá dentro — não precisa reabrir a ficha explicitamente).
        let saidasFiltradasOrigemAtiva = false;

        export function abrirSaidasFiltradasPorAtivo(ativoId, nomeAtivo) {
            saidasFiltradasOrigemAtiva = true;
            document.getElementById('saidas-filtro-ativo').value = ativoId;
            const selAtivo = document.getElementById('saidas-filtro-ativo-select');
            popularFiltrosSaidas();
            if (selAtivo) selAtivo.value = ativoId;
            document.getElementById('btn-voltar-saidas')?.classList.remove('hidden');
            renderSaidas();
        }

        export function voltarDasSaidasFiltradas() {
            document.getElementById('btn-voltar-saidas')?.classList.add('hidden');
            document.getElementById('saidas-filtro-ativo').value = 'todos';
            const selAtivo = document.getElementById('saidas-filtro-ativo-select');
            if (selAtivo) selAtivo.value = 'todos';
            saidasFiltradasOrigemAtiva = false;
            switchTab('tab-ativos');
        }

        // ---- Popup Tipo B (Nova Despesa / Editar Despesa) ----
        let despesaEmEdicaoId = null;

        // v1.17.0 (NOVO, 02/09/2026) — 3º parâmetro opcional `sugestoes`:
        // { descricao, categoria, partes: [{parte_id, nome}] } — vindo da
        // ponte abrirNovoLancamentoDoItem() (cofre-controles.js). Pedido
        // explícito: "vai precisar de um controle de qual a parte é pra
        // alocar a despesa já que podemos ter mais que 1 parte
        // cadastrada" — quando o item tem 2+ partes, mostra um chip por
        // parte pra escolher qual delas é o fornecedor DESTE lançamento
        // específico (não dá pra adivinhar sozinho).
        export async function abrirNovaDespesa(ativoIdPreSelecionado, sugestoes) {
            despesaEmEdicaoId = null;
            await montarPopupDespesa(null, ativoIdPreSelecionado || null, sugestoes || null);
        }

        export async function abrirEditarDespesa(id) {
            despesaEmEdicaoId = id;
            const d = lancamentos.find(x => x.id === id);
            await montarPopupDespesa(d, null, null);
        }

        export async function montarPopupDespesa(d, ativoPreSelecionadoId, sugestoes) {
            mostrarCarregamentoGlobal('Carregando...');
            const [ativosOpts, partesOpts] = await Promise.all([carregarAtivosParaSelectSupabase(), carregarPartesParaSelectSupabase(), carregarCatalogoCategorias()]);
            esconderCarregamentoGlobal();

            document.getElementById('modal-campo-contrato')?.remove();

            const ehEdicao = !!d;
            const jaFoiPaga = ehEdicao && d.status === 'realizado';
            const ativoSelecionado = d ? d.ativoId : ativoPreSelecionadoId;

            // Se só tem 1 sugestão de parte, já pré-seleciona (não faz
            // sentido perguntar quando não há escolha real); com 2+, o
            // select some sem valor e os chips ficam clicáveis.
            const parteSugeridaUnica = sugestoes?.partes?.length === 1 ? sugestoes.partes[0].parte_id : null;

            const optsAtivos = `<option value="">Empresa</option>` /* v1.38.3 (demanda 6da660db) — era "Nenhum (despesa avulsa)" */ + ativosOpts.map(a => optAtivo(a, ativoSelecionado)).join('');
            const ativoDesp = ativosOpts.find(a => a.id === ativoSelecionado);
            const tipoAtivoDesp = ativoDesp ? { tipo: ativoDesp.tipo_ativo || '', detalhe: ativoDesp.tipo_detalhe?.codigo || '' } : '';
            const optsPartes = `<option value="">— selecionar —</option>` + partesOpts.map(p =>
                `<option value="${p.id}" ${(p.id === d?.parteId || p.id === parteSugeridaUnica) ? 'selected' : ''}>${escapeHtmlSaidas(p.nome)}</option>`).join('') +
                `<option value="__novo__">+ Novo fornecedor</option>`;
            // v1.32.0 — árvore: Categoria (nível 1 de saída) → Subcategoria (folhas). Sem nível 1
            // no catálogo, cai na lista única da v1.31.0 (e esta na fixa, se o catálogo falhar).
            const categoriaAtualDesp = d?.categoria || sugestoes?.categoria || null;
            const catDesp = catalogoCategoriasLanc || [];
            const gruposDesp = gruposSaidaDoTipo(catDesp, tipoAtivoDesp);
            const usarArvoreDesp = gruposDesp.length > 0;
            const grupoAtualDesp = usarArvoreDesp ? (catDesp.find(c => c.codigo === categoriaAtualDesp)?.categoria_pai || '') : '';
            let listaCategoriasDesp;
            if (usarArvoreDesp) listaCategoriasDesp = grupoAtualDesp ? folhasSaidaDoTipo(catDesp, grupoAtualDesp, tipoAtivoDesp).map(c => c.codigo) : [];
            else listaCategoriasDesp = catDesp.length
                ? catDesp.filter(c => c.direcao !== 'entrada' || c.codigo === categoriaAtualDesp).map(c => c.codigo)
                : ['iptu', 'condominio', 'manutencao', 'seguro', 'taxa_adm', 'tributo', 'repasse_socio', 'reembolso', 'aluguel', 'tecnologia_assinaturas', 'outro'];
            if (categoriaAtualDesp && !listaCategoriasDesp.includes(categoriaAtualDesp)) listaCategoriasDesp.push(categoriaAtualDesp);
            const optsGruposDesp = `<option value="">— escolha a categoria —</option>` + gruposDesp
                .map(g => `<option value="${g.codigo}" ${g.codigo === grupoAtualDesp ? 'selected' : ''}>${escapeHtmlSaidas(g.nome)}</option>`).join('');
            const optsCategorias = (usarArvoreDesp ? `<option value="">${grupoAtualDesp ? '— escolha a subcategoria —' : '— escolha a categoria primeiro —'}</option>` : '') + listaCategoriasDesp
                .map(v => `<option value="${v}" ${v === categoriaAtualDesp ? 'selected' : ''}>${rotuloCategoriaSaida(v)}</option>`).join('');
            const optsFormaPagamento = ['pix', 'boleto', 'transferencia', 'dinheiro', 'outro']
                .map(v => `<option value="${v}" ${v === d?.formaPagamento ? 'selected' : ''}>${v.charAt(0).toUpperCase() + v.slice(1)}</option>`).join('');

            // v1.179.2 — achado do Nicola: vencimento agora pré-preenche a
            // partir da sugestão (data do pagamento na Conciliação) — a
            // competência precisa seguir junto, senão o dropdown mostra o
            // mês corrente enquanto o vencimento mostra outro mês.
            const competenciaPadrao = d ? dataParaCompetencia(d.competencia) : dataParaCompetencia(sugestoes?.vencimento || new Date().toISOString().slice(0, 10));
            const opcoesComp = janelaCompetencias(competenciaPadrao); // v1.82.0 — inclui os 12 meses anteriores
            const optsCompetencia = opcoesComp.map(c => `<option value="${c}" ${c === competenciaPadrao ? 'selected' : ''}>${c}</option>`).join('');

            const modal = document.createElement('div');
            modal.id = 'modal-campo-contrato';
            modal.style = 'position:fixed;inset:0;z-index:96;display:flex;align-items:flex-end;justify-content:center;background:rgba(23,33,30,.5);';
            modal.innerHTML = `
                <div style="background:#fff;border-radius:16px 16px 0 0;max-width:480px;width:100%;padding:16px;max-height:88vh;overflow-y:auto;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                        <h3 style="font:700 var(--fs-titulo,17px)/1.25 var(--font-title);color:var(--ink);margin:0">${ehEdicao ? 'Detalhes da despesa' : 'Nova despesa'}</h3>
                        <button onclick="fecharPopupDespesa()" style="background:#e2e8f0;border:none;border-radius:9999px;width:26px;height:26px;flex:none;">✕</button>
                    </div>
                    <div style="display:flex;flex-direction:column;gap:8px;">
                        <div class="rz-f">
                            <label>Vínculo</label>
                            <select id="desp-ativo" >${optsAtivos}</select>
                        </div>
                        <div class="rz-f">
                            <label>Descrição <span style="color:var(--danger)">*</span></label>
                            <input id="desp-descricao" type="text" value="${escapeHtmlSaidas(d?.descricao || sugestoes?.descricao || '')}" placeholder="Ex: Reparo de infiltração — suíte" >
                        </div>
                        ${usarArvoreDesp ? `<div class="rz-f">
                            <label for="desp-categoria-grupo">Categoria <i>*</i></label>
                            <select id="desp-categoria-grupo">${optsGruposDesp}</select>
                        </div>
                        <div class="rz-f">
                            <label for="desp-categoria">Subcategoria <i>*</i></label>
                            <select id="desp-categoria">${optsCategorias}</select>
                        </div>
                        <div class="rz-f">
                            <label for="desp-natureza">Natureza</label>
                            <select id="desp-natureza"><option value="">Da subcategoria</option>${Object.entries(NATUREZA_LANC_ROTULO).map(([v, r]) => `<option value="${v}">${r}</option>`).join('')}</select>
                            <span class="rz-hint">Troque só na exceção, como uma reforma que foi só manutenção.</span>
                        </div>
                        ${ehEdicao ? '' : `<label class="rz-row rz-chk"><input type="checkbox" id="desp-contab" checked><div class="rz-tx"><b>Entra na contabilidade</b><span>Vai no pacote do contador; sugerido pela subcategoria</span></div></label>`}` : ''}
                        <div class="grid grid-cols-2 gap-2">
                            <div class="rz-f${usarArvoreDesp ? ' hidden' : ''}">
                                <label>Categoria <span style="color:var(--danger)">*</span></label>
                                <select id="${usarArvoreDesp ? 'desp-categoria-legado' : 'desp-categoria'}" >${optsCategorias}</select>
                            </div>
                            <div class="rz-f">
                                <label>Valor (R$) <span style="color:var(--danger)">*</span></label>
                                <input id="desp-valor" type="number" step="0.01" value="${d?.valor ?? sugestoes?.valor ?? ''}" >
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div class="rz-f">
                                <label>Vencimento <span style="color:var(--danger)">*</span></label>
                                <input id="desp-vencimento" type="date" value="${d?.vencimento || sugestoes?.vencimento || ''}" >
                            </div>
                            <div class="rz-f">
                                <label>Competência <span style="color:var(--danger)">*</span></label>
                                <select id="desp-competencia" >${optsCompetencia}</select>
                            </div>
                        </div>
                        <div class="rz-f">
                            <label>Fornecedor / beneficiário</label>
                            ${sugestoes?.partes?.length > 1 ? `
                            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;margin-bottom:6px;">
                                ${sugestoes.partes.map(p => `<button type="button" onclick="document.getElementById('desp-fornecedor').value='${p.parte_id}'; alternarNovoFornecedor('${p.parte_id}');" style="font-size:var(--fs-mini,11px);font-weight:bold;padding:5px 10px;border-radius:9999px;background:var(--sprout-light);color:var(--pine);border:1px solid var(--sprout);">${escapeHtmlSaidas(p.nome)}</button>`).join('')}
                            </div>
                            <p style="font-size:var(--fs-sec,12.5px);color:var(--muted);margin:0 0 4px">Este item tem mais de uma parte — toque em quem deve receber esta despesa.</p>` : ''}
                            <select id="desp-fornecedor" onchange="alternarNovoFornecedor(this.value)" >${optsPartes}</select>
                            <input id="desp-fornecedor-novo-nome" type="text" placeholder="Nome do novo fornecedor" style="display:none;margin-top:6px">
                            <p style="font-size:var(--fs-sec,12.5px);color:var(--muted);margin:0">Vira um cadastro em Partes, mesmo que incompleto — dá pra completar depois.</p>
                        </div>
                        ${financeiroContasMultiplas() && (typeof podeUsar !== 'function' || podeUsar('financeiro.contas.escolher').ok) ? `<div class="rz-f"><label>Quem pagou (conta)</label><select id="desp-conta">${financeiroContasInfo.contas.map(c => `<option value="${c.id}" ${(d?.contaId ? d.contaId === c.id : (c.padrao && c.titular_tipo === 'empresa')) ? 'selected' : ''}>${escapeHtmlSaidas(c.nome)}</option>`).join('')}</select></div>` : ''}
                        ${ehEdicao ? '' : `<label class="rz-row rz-chk"><input type="checkbox" id="desp-dividir"><div class="rz-tx"><b>Dividir com outras pessoas</b><span>Depois de salvar, escolha quem divide e quanto (igual ou %)</span></div></label>`}
                        <label class="rz-row rz-chk"><input id="desp-reembolsavel" type="checkbox" ${d?.reembolsavel ? 'checked' : ''}><div class="rz-tx"><b>Reembolsável</b><span>Não entra no cálculo de líquido dos sócios</span></div></label>
                        ${(() => {
                            // v1.6.0 — Etapa 8: só mostra quando a linha do extrato tem
                            // documento (CPF/CNPJ) — fn_conciliacao_sempre_assim exige
                            // documento pra criar a memória (senão não tem como
                            // reconhecer "este favorecido de novo" com segurança).
                            if (ehEdicao || !despesaOrigemFingerprintId) return '';
                            const fpOrigem = conciliacaoUniCache.find(x => x.id === despesaOrigemFingerprintId);
                            if (!fpOrigem?.documento_original) return '';
                            return `<div style="display:flex;align-items:flex-start;gap:8px;background:var(--brass-bg,#f7ecd9);border-radius:8px;padding:8px;">
                                <input id="desp-sempre-assim" type="checkbox" style="margin-top:2px;">
                                <label for="desp-sempre-assim" style="font-size:var(--fs-sec,12.5px);color:var(--brass-deep,#8a5a1f);">Sempre fazer assim com este favorecido — próximas vezes a conciliação registra sozinha, nesta categoria (dá pra desfazer)</label>
                            </div>`;
                        })()}
                        <div class="rz-f">
                            <label>Observação</label>
                            <textarea id="desp-observacao" rows="2" style="height:auto;min-height:76px;padding:10px 12px;resize:none">${escapeHtmlSaidas(d?.observacao || '')}</textarea>
                        </div>
                        ${ehEdicao && !jaFoiPaga ? `
                        <div style="border-top:1px dashed #e6e3da;padding-top:10px;margin-top:2px;">
                            <p style="font-size:var(--fs-mini,11px);font-weight:bold;text-transform:uppercase;letter-spacing:.02em;color:var(--brass-deep);margin-bottom:6px;">Dar baixa</p>
                            <div class="grid grid-cols-2 gap-2">
                                <div class="rz-f">
                                    <label>Data do pagamento</label>
                                    <input id="desp-data-pgto" type="date" value="${new Date().toISOString().slice(0, 10)}" >
                                </div>
                                <div class="rz-f">
                                    <label>Forma de pagamento</label>
                                    <select id="desp-forma-pgto" ><option value="">— não definida —</option>${optsFormaPagamento}</select>
                                </div>
                            </div>
                            <button onclick="confirmarPagamentoDespesa('${d.id}')" style="width:100%;margin-top:8px;background:var(--success);color:#fff;font-weight:bold;font-size:var(--fs-sec,12.5px);padding:9px;border:none;border-radius:8px;">✓ Confirmar pagamento</button>
                        </div>` : ''}
                        ${jaFoiPaga ? `
                        <div style="background:var(--success-bg);border-radius:8px;padding:10px;">
                            <p style="font-size:var(--fs-sec,12.5px);color:#166534;font-weight:bold;">✓ Paga em ${formatarDataBR(d.dataPagamento)}${d.formaPagamento ? ' via ' + d.formaPagamento.toUpperCase() : ''}</p>
                            <button onclick="estornarPagamentoDespesa('${d.id}')" style="margin-top:6px;background:transparent;border:none;color:#92400e;font-size:var(--fs-mini,11px);font-weight:bold;text-decoration:underline;padding:0;">Estornar pagamento</button>
                        </div>` : ''}
                    </div>
                    <div style="display:flex;gap:8px;margin-top:14px;">
                        <button type="button" onclick="fecharPopupDespesa()" class="rz-btn rz-btn-2" style="flex:1">Fechar</button>
                        <button type="button" onclick="salvarDespesa()" class="rz-btn rz-btn-1" style="flex:1">Salvar</button>
                    </div>
                    ${ehEdicao ? `<button onclick="excluirDespesa('${d.id}')" style="width:100%;margin-top:10px;background:transparent;border:none;color:var(--danger);font-size:var(--fs-corpo,14px);font-weight:600;padding:6px;">Excluir despesa</button>` : ''}
                </div>`;
            document.body.appendChild(modal);
            modal.onclick = (ev) => { if (ev.target === modal) modal.remove(); };
            despContabEdicao = ehEdicao ? d?.incluirContabilidade !== false : null; // v1.34.0
            ligarCascataCategoriaDesp(); // v1.32.0
            if (ehEdicao && d?.id) { // dem fd3898f7 — a exceção gravada não vem na lista de lançamentos
                dbAuth.from('lancamentos').select('natureza_economica').eq('id', d.id).maybeSingle().then(({ data: n }) => {
                    const sel = document.getElementById('desp-natureza'); if (sel && n?.natureza_economica) sel.value = n.natureza_economica;
                }).catch(() => {});
            }
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        // v1.32.0 — Categoria → Subcategoria e linha de chips com o caminho escolhido.
        function ligarCascataCategoriaDesp() {
            const selGrupo = document.getElementById('desp-categoria-grupo');
            const selSub = document.getElementById('desp-categoria');
            if (!selSub) return;
            let caminho = document.getElementById('desp-caminho');
            if (!caminho) {
                caminho = document.createElement('div');
                caminho.id = 'desp-caminho';
                caminho.className = 'rz-chips';
                (selGrupo ? selGrupo.parentElement : selSub.closest('.grid'))?.insertAdjacentElement('beforebegin', caminho);
            }
            const atualizar = () => {
                const ativoSel = document.getElementById('desp-ativo');
                const nomeAtivo = ativoSel && ativoSel.value ? ativoSel.options[ativoSel.selectedIndex]?.text : '';
                const grupo = selGrupo && selGrupo.value ? selGrupo.options[selGrupo.selectedIndex]?.text : '';
                const sub = selSub.value ? selSub.options[selSub.selectedIndex]?.text : '';
                const valor = parseFloat(document.getElementById('desp-valor')?.value);
                const chkContab = document.getElementById('desp-contab'); // v1.34.0
                const classif = chipsClassificacaoLanc(selSub.value ? categoriaDoCatalogo(selSub.value) : null, chkContab ? chkContab.checked : despContabEdicao);
                const partes = ['Saída', nomeAtivo, grupo, sub, isNaN(valor) ? '' : valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), ...classif].filter(Boolean);
                caminho.innerHTML = partes.map(p => `<span class="rz-chip">${escapeHtmlSaidas(p)}</span>`).join('');
                const selNat = document.getElementById('desp-natureza'); // dem fd3898f7 — a 1ª opção diz a natureza da subcategoria
                if (selNat) { const nat = selSub.value ? categoriaDoCatalogo(selSub.value)?.natureza_economica : null; selNat.options[0].textContent = nat ? `Da subcategoria (${NATUREZA_LANC_ROTULO[nat] || nat})` : 'Da subcategoria'; }
            };
            const selAtivoDesp = document.getElementById('desp-ativo');
            if (selGrupo) selGrupo.addEventListener('change', () => {
                const g = selGrupo.value;
                const folhas = folhasSaidaDoTipo(catalogoCategoriasLanc || [], g, tipoDoSelectAtivo(selAtivoDesp));
                selSub.innerHTML = `<option value="">${g ? '— escolha a subcategoria —' : '— escolha a categoria primeiro —'}</option>` +
                    folhas.map(f => `<option value="${f.codigo}">${escapeHtmlSaidas(f.nome)}</option>`).join('');
                if (folhas.length === 1) selSub.value = folhas[0].codigo;
                atualizar();
            });
            // v1.34.0 — a subcategoria sugere "Entra na contabilidade" (contabilidade_padrao)
            const sugerirContab = () => {
                const chk = document.getElementById('desp-contab');
                const folha = selSub.value ? categoriaDoCatalogo(selSub.value) : null;
                if (chk && folha) chk.checked = folha.contabilidade_padrao !== false;
            };
            selSub.addEventListener('change', () => { sugerirContab(); atualizar(); });
            if (selGrupo) selGrupo.addEventListener('change', () => { sugerirContab(); atualizar(); });
            document.getElementById('desp-contab')?.addEventListener('change', atualizar);
            document.getElementById('desp-valor')?.addEventListener('input', atualizar);
            // trocar o ativo refaz a árvore pelo tipo dele, mantendo a escolha quando ela ainda vale
            selAtivoDesp?.addEventListener('change', () => {
                if (selGrupo) {
                    const cat = catalogoCategoriasLanc || [], tipo = tipoDoSelectAtivo(selAtivoDesp), g = selGrupo.value, f = selSub.value;
                    const gValido = gruposSaidaDoTipo(cat, tipo).some(x => x.codigo === g) ? g : '';
                    selGrupo.innerHTML = `<option value="">— escolha a categoria —</option>` + gruposSaidaDoTipo(cat, tipo)
                        .map(x => `<option value="${x.codigo}" ${x.codigo === gValido ? 'selected' : ''}>${escapeHtmlSaidas(x.nome)}</option>`).join('');
                    const folhas = folhasSaidaDoTipo(cat, gValido, tipo);
                    selSub.innerHTML = `<option value="">${gValido ? '— escolha a subcategoria —' : '— escolha a categoria primeiro —'}</option>` +
                        folhas.map(x => `<option value="${x.codigo}" ${x.codigo === f ? 'selected' : ''}>${escapeHtmlSaidas(x.nome)}</option>`).join('');
                }
                atualizar();
            });
            atualizar();
        }

        // "MM/AAAA" das próximas N competências a partir de hoje — só pro
        // select de Competência ter opções futuras plausíveis além da
        // atual (não é geração de lançamento nenhum, só rótulo de mês).
        export function gerarProximasCompetencias(n) {
            const lista = [];
            const base = new Date();
            for (let i = 0; i < n; i++) {
                const d = new Date(base.getFullYear(), base.getMonth() + i, 1);
                lista.push(String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear());
            }
            return lista;
        }

        // v1.82.0 — janela de competências "MM/AAAA": N meses antes de hoje, o atual e M depois, em ordem; garante a padrão.
        export function janelaCompetencias(padrao, antes = 12, depois = 3) {
            const base = new Date(), lista = [];
            for (let i = -antes; i <= depois; i++) {
                const d = new Date(base.getFullYear(), base.getMonth() + i, 1);
                lista.push(String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear());
            }
            if (padrao && !lista.includes(padrao)) lista.push(padrao);
            const chave = (c) => c.slice(3) + c.slice(0, 2);
            return lista.sort((a, b) => chave(a).localeCompare(chave(b)));
        }

        export function alternarNovoFornecedor(valor) {
            document.getElementById('desp-fornecedor-novo-nome').style.display = (valor === '__novo__') ? 'block' : 'none';
        }

        export function fecharPopupDespesa() {
            document.getElementById('modal-campo-contrato')?.remove();
            despesaEmEdicaoId = null;
            despesaOrigemFingerprintId = null;
        }

        export async function salvarDespesa() {
            let dividirDepois = null; // v1.49.0 — Dividir com outras pessoas
            const descricao = document.getElementById('desp-descricao').value.trim();
            const categoria = document.getElementById('desp-categoria').value;
            const valor = parseFloat(document.getElementById('desp-valor').value);
            const vencimento = document.getElementById('desp-vencimento').value;
            const competencia = document.getElementById('desp-competencia').value;
            const ativoId = document.getElementById('desp-ativo').value || null;
            const reembolsavel = document.getElementById('desp-reembolsavel').checked;
            const observacao = document.getElementById('desp-observacao').value.trim();
            const fornecedorSel = document.getElementById('desp-fornecedor').value;
            const novoFornecedorNome = document.getElementById('desp-fornecedor-novo-nome').value.trim();

            if (!descricao || !categoria || isNaN(valor) || !vencimento || !competencia) {
                mostrarToast('Preencha os campos obrigatórios.', 'danger');
                return;
            }
            if (fornecedorSel === '__novo__' && !novoFornecedorNome) {
                mostrarToast('Informe ou escolha o fornecedor.', 'danger');
                return;
            }

            mostrarCarregamentoGlobal('Salvando...');
            // v1.17.0 (Fase 1 do wrapper de escrita) — id capturado fora do
            // if/editar/senão/criar pra poder emitir emitirEscrita() depois
            // dos dois caminhos com o id certo (ver changelog do topo).
            let idParaEventoDespesa = despesaEmEdicaoId || null;
            try {
                let parteId = (fornecedorSel && fornecedorSel !== '__novo__') ? fornecedorSel : null;

                // Fornecedor novo: cria a `parte` PRIMEIRO (mesmo que
                // incompleta — só nome), nunca grava texto livre no
                // lançamento (pedido explícito do Nicola, 01/09/2026).
                if (fornecedorSel === '__novo__') {
                    const { data: novaParte, error: errParte } = await dbAuth.from('partes')
                        .insert({ cliente_id: CLIENTE_ID_SUPABASE, nome: novoFornecedorNome })
                        .select('id, nome').single();
                    if (errParte) throw errParte;
                    parteId = novaParte.id;
                    partesParaSelect = null; // invalida cache — próxima abertura já traz o novo
                }

                const payload = {
                    cliente_id: CLIENTE_ID_SUPABASE,
                    direcao: 'saida',
                    categoria, descricao, valor,
                    vencimento, competencia: competenciaParaData(competencia),
                    ativo_id: ativoId, parte_id: parteId,
                    reembolsavel, observacao: observacao || null
                };
                // v1.33.0 — conta escolhida (campo só aparece com mais de 1 conta; sem ele o banco põe a padrão)
                const selConta = document.getElementById('desp-conta');
                if (selConta && selConta.value) payload.conta_id = selConta.value;
                const selNat = document.getElementById('desp-natureza'); // dem fd3898f7 — vazio = segue a categoria
                if (selNat) payload.natureza_economica = selNat.value || null;

                if (despesaEmEdicaoId) {
                    const { error } = await dbAuth.from('lancamentos').update(payload).eq('id', despesaEmEdicaoId);
                    if (error) throw error;
                } else {
                    // v2 — módulo Apoio ao Contador: se veio da conciliação
                    // (despesaOrigemFingerprintId setado por "Nova despesa"),
                    // marca origem_tipo='extrato' (mesma convenção de
                    // fn_extrato_criar_saida — já era um valor aceito no
                    // CHECK) e, depois de criar, vincula o fingerprint de
                    // volta — sem duplicar a lógica de criação, só fecha o
                    // laço com o que já existia.
                    const chkContab = document.getElementById('desp-contab'); // v1.34.0
                    const { data: criado, error } = await dbAuth.from('lancamentos').insert({
                        ...payload, status: despesaOrigemFingerprintId ? 'realizado' : 'previsto', // v1.94.0 — veio do extrato: já saiu do banco
                        ...(despesaOrigemFingerprintId ? { data_pagamento: vencimento } : {}),
                        ...(chkContab ? { incluir_contabilidade: chkContab.checked } : {}),
                        origem_tipo: despesaOrigemFingerprintId ? 'extrato' : 'manual',
                        origem_id: despesaOrigemFingerprintId || null,
                    }).select('id').single();
                    if (error) throw error;
                    idParaEventoDespesa = criado.id;
                    if (document.getElementById('desp-dividir')?.checked) dividirDepois = { id: criado.id, valor, contaId: payload.conta_id || null }; // v1.49.0
                    if (despesaOrigemFingerprintId) {
                        const { error: erroVinculo } = await dbAuth.from('extrato_fingerprints').update({
                            status_conciliacao: 'conciliado', destino_tipo: 'lancamento', destino_id: criado.id, conciliado_em: new Date().toISOString(),
                        }).eq('id', despesaOrigemFingerprintId);
                        if (erroVinculo) devLog('ERRO_CONCILIACAO', 'Despesa criada, mas não consegui vincular o extrato: ' + erroVinculo.message);

                        // v1.6.0 — Etapa 8 (Parte B.5/R12 do plano): "Sempre
                        // fazer assim" — cria a regra do cliente
                        // (fn_conciliacao_sempre_assim) ANTES de zerar
                        // despesaOrigemFingerprintId. Não bloqueia o salvamento
                        // já feito se falhar (documento pode ter sumido, etc.).
                        const querSempreAssim = document.getElementById('desp-sempre-assim')?.checked;
                        if (querSempreAssim) {
                            try {
                                await dbAuth.rpc('fn_conciliacao_sempre_assim', {
                                    p_fingerprint_id: despesaOrigemFingerprintId, p_acao: 'criar_saida_categoria',
                                    p_acao_params: { categoria },
                                });
                            } catch (errMemoria) {
                                devLog('ERRO_CONCILIACAO', 'fn_conciliacao_sempre_assim falhou (despesa já salva, não bloqueia): ' + (errMemoria.message || errMemoria));
                            }
                        }

                        despesaOrigemFingerprintId = null;
                        if (document.getElementById('conc-uni-lista')) await carregarConciliacaoUnificada();
                    }
                }

                lancamentos = await carregarLancamentosSupabase();
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('despesa', { id: idParaEventoDespesa, acao: despesaEmEdicaoId ? 'editar' : 'criar' });
                esconderCarregamentoGlobal();
                mostrarToast('Despesa salva.', 'success');
                fecharPopupDespesa();
                renderSaidas();
                if (typeof renderSociosDistribricao === 'function') renderSociosDistribricao();
                if (dividirDepois) setTimeout(() => financeiroDividirNovaDespesa(dividirDepois.id, dividirDepois.valor, dividirDepois.contaId), 60); // v1.49.0
            } catch (err) {
                esconderCarregamentoGlobal();
                mostrarToast('Erro ao salvar despesa: ' + err.message, 'danger');
                logScreen('Erro ao salvar despesa: ' + err.message, true);
            }
        }

        export async function confirmarPagamentoDespesa(id) {
            const dataPgto = document.getElementById('desp-data-pgto').value;
            const formaPgto = document.getElementById('desp-forma-pgto').value || null;
            if (!dataPgto) { mostrarToast('Informe a data do pagamento.', 'danger'); return; }

            mostrarCarregamentoGlobal('Salvando...');
            try {
                // v1.70.0 (item 60) — o que foi mudado no formulário vai junto com o pagamento (antes só o 2º Salvar gravava o ativo)
                const extra = {};
                const val = (eid) => document.getElementById(eid)?.value;
                if (document.getElementById('desp-ativo')) extra.ativo_id = val('desp-ativo') || null;
                if (val('desp-categoria')) extra.categoria = val('desp-categoria');
                if ((val('desp-descricao') || '').trim()) extra.descricao = val('desp-descricao').trim();
                const vNum = parseFloat(val('desp-valor')); if (!isNaN(vNum)) extra.valor = vNum;
                if (val('desp-vencimento')) extra.vencimento = val('desp-vencimento');
                if (val('desp-competencia')) extra.competencia = competenciaParaData(val('desp-competencia'));
                const forn = val('desp-fornecedor'); if (forn !== undefined && forn !== '__novo__') extra.parte_id = forn || null;
                const chkReemb = document.getElementById('desp-reembolsavel'); if (chkReemb) extra.reembolsavel = chkReemb.checked;
                if (document.getElementById('desp-observacao')) extra.observacao = (val('desp-observacao') || '').trim() || null;
                const { error } = await dbAuth.from('lancamentos').update({
                    ...extra, status: 'realizado', data_pagamento: dataPgto, forma_pagamento: formaPgto
                }).eq('id', id);
                if (error) throw error;
                lancamentos = await carregarLancamentosSupabase();
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('despesa', { id, acao: 'confirmar_pagamento' });
                esconderCarregamentoGlobal();
                mostrarToast('Pagamento confirmado.', 'success');
                fecharPopupDespesa();
                renderSaidas();
                if (typeof renderSociosDistribricao === 'function') renderSociosDistribricao();
            } catch (err) {
                esconderCarregamentoGlobal();
                mostrarToast('Erro ao confirmar pagamento: ' + err.message, 'danger');
                logScreen('Erro ao confirmar pagamento de despesa: ' + err.message, true);
            }
        }

        export async function estornarPagamentoDespesa(id) {
            if (!await rzConfirmar({ titulo: 'Estornar pagamento', impacto: 'A despesa volta para "previsto" e sai do caixa deste mês.', rotuloConfirmar: 'Estornar pagamento' })) return;
            mostrarCarregamentoGlobal('Salvando...');
            try {
                const { error } = await dbAuth.from('lancamentos').update({
                    status: 'previsto', data_pagamento: null, forma_pagamento: null
                }).eq('id', id);
                if (error) throw error;
                // v1.5.0 — Etapa 7/8: fn_lancamento_espelha_fingerprint (trigger,
                // Etapa 3) já resetou o fingerprint na linha UPDATE acima — só
                // atualiza a tela de conciliação, se estiver aberta.
                await atualizarConciliacaoSeAberta();
                lancamentos = await carregarLancamentosSupabase();
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('despesa', { id, acao: 'estornar_pagamento' });
                esconderCarregamentoGlobal();
                mostrarToast('Pagamento estornado.', 'success');
                fecharPopupDespesa();
                renderSaidas();
                if (typeof renderSociosDistribricao === 'function') renderSociosDistribricao();
            } catch (err) {
                esconderCarregamentoGlobal();
                mostrarToast('Erro ao estornar pagamento: ' + err.message, 'danger');
                logScreen('Erro ao estornar pagamento de despesa: ' + err.message, true);
            }
        }

        export async function excluirDespesa(id) {
            if (!await rzConfirmar({ titulo: 'Excluir despesa', impacto: 'A despesa some do Financeiro. Não dá para desfazer.', destrutivo: true, rotuloConfirmar: 'Excluir despesa' })) return;
            mostrarCarregamentoGlobal('Excluindo...');
            try {
                const { error } = await dbAuth.from('lancamentos').delete().eq('id', id);
                if (error) throw error;
                lancamentos = lancamentos.filter(d => d.id !== id);
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('despesa', { id, acao: 'excluir' });
                esconderCarregamentoGlobal();
                mostrarToast('Despesa excluída.', 'success');
                fecharPopupDespesa();
                renderSaidas();
                if (typeof renderSociosDistribricao === 'function') renderSociosDistribricao();
            } catch (err) {
                esconderCarregamentoGlobal();
                mostrarToast('Erro ao excluir despesa: ' + err.message, 'danger');
                logScreen('Erro ao excluir despesa: ' + err.message, true);
            }
        }

        // ===================================================================
        // v1.48.0 — RECORTE DA TELA FINANCEIRO PARA 1 RECEBIMENTO (pedido
        // explícito: "abrir uma nova aba com um recorte das funções da aba
        // financeiro daquele recebimento mantendo comportamento conforme
        // aquela aba"). Os cards abaixo são construídos com a MESMA
        // convenção de IDs que renderMensalidades() já usa
        // (banco-ID/data-ID/valor-ID/obs-ID/energia-ID/multa-ID/taxa-admin-
        // ID) — por isso liquidarMensalidade()/recalcularTotalBaixaExtra()/
        // alternarMenuBaixaExtra() funcionam aqui sem nenhuma alteração
        // nelas. Não é a mesma função de renderização (a de lá desenha
        // MUITOS itens agrupados por competência; esta desenha só 1), mas é
        // o mesmo comportamento de negócio, ponta a ponta.
        // ===================================================================
        let recebimentoDetalheAtualId = null;

        // v1.6.3 — Etapa 8, achado do Nicola: "Voltar" não sabia que podia
        // ter vindo da Conciliação — sempre caía no padrão (tab-mensal),
        // mesmo quando a tela foi aberta a partir de um item já conciliado.
        let recebimentoDetalheVeioDaConciliacao = false;

        export function abrirRecebimentoDetalhe(mensalidadeId, origemConciliacao) {
            if (origemConciliacao !== undefined) recebimentoDetalheVeioDaConciliacao = !!origemConciliacao;

            recebimentoDetalheAtualId = mensalidadeId;
            const men = mensalidades.find(m => m.id === mensalidadeId);
            if (!men) { rzToast('Recebimento não encontrado.', { tipo: 'danger' }); return; }

            const con = contratos.find(c => c.id === men.contratoId);
            if (!con) { rzToast('Contrato não encontrado.', { tipo: 'danger' }); return; }

            const imo = imoveis.find(i => i.id === con.imovelId);
            const localImovel = imo ? `${imo.empreendimento || ''} - ${imo.enderecoRua || ''}, ${imo.enderecoNum || ''}${imo.enderecoComp ? ' - ' + imo.enderecoComp : ''}` : '';

            const el = document.getElementById('recebimento-detalhe-conteudo');
            if (!el) return;

            if (men.status === 'Pago') {

                const log = men.envioLog ? `<p class="text-[length:var(--fs-sec,12px)] raiz-text-pine font-semibold"><svg data-lucide="mail" style="width:11px;height:11px;display:inline;vertical-align:-1px"></svg> Log: Notificado via ${men.envioLog.canal} (${men.envioLog.data})</p>` : `<p class="text-[length:var(--fs-sec,12px)] text-gray-400"><svg data-lucide="alert-triangle" style="width:11px;height:11px;display:inline;vertical-align:-1px"></svg> Envio pendente</p>`;
                const txtObs = men.observacao ? `<p class="text-[length:var(--fs-sec,12px)] text-amber-800 italic bg-amber-50 p-1 rounded mt-1"><svg data-lucide="file-text" style="width:11px;height:11px;display:inline;vertical-align:-1px"></svg> Nota interna: ${men.observacao}</p>` : '';
                const txtObsRecibo = men.observacaoRecibo ? `<p class="text-[length:var(--fs-sec,12px)] text-emerald-800 italic raiz-bg-sprout-light p-1 rounded mt-1"><svg data-lucide="receipt" style="width:11px;height:11px;display:inline;vertical-align:-1px"></svg> No recibo: ${men.observacaoRecibo}</p>` : '';
                const txtEnergia = men.valorEnergia > 0 ? `<p class="text-[length:var(--fs-sec,12px)] text-yellow-700 font-semibold"><svg data-lucide="zap" style="width:11px;height:11px;display:inline;vertical-align:-1px"></svg> Energia (controle interno, fora do recibo): R$ ${fmtBR(men.valorEnergia)}</p>` : '';

                el.innerHTML = `
                    <div class="bg-white p-4 rounded-xl shadow-sm border-l-4 border-green-500">
                        <p class="text-sm font-bold text-gray-900">${con.locatario}</p>
                        <p class="text-xs text-gray-500 mt-0.5">Ref: ${men.referencia} | ${formatarMoedaBR(men.valorConfirmado)} (${men.banco} - ${formatarDataBR(men.dataPgto)})</p>
                        ${localImovel ? `<p class="text-xs text-gray-400 mt-1"><svg data-lucide="map-pin" style="width:12px;height:12px;display:inline;vertical-align:-1px"></svg> ${localImovel}</p>` : ''}
                        ${log}${txtObs}${txtObsRecibo}${txtEnergia}
                        <div class="flex gap-2 mt-3">
                            <button onclick="abrirModalOpcoesRecibo('${men.id}', '${con.id}')" class="flex-1 raiz-bg-pine text-white text-sm py-2.5 rounded-lg font-bold shadow">📄 Recibo</button>
                            <button onclick="estornarMensalidadeERefletirDetalhe('${men.id}')" class="flex-1 bg-red-50 text-red-600 border border-red-200 text-sm py-2.5 rounded-lg font-bold">Estornar</button>
                        </div>
                    </div>`;

            } else {

                const partesRef = (men.referencia || '').split('/');
                const diaVenc = con.vencimentoDia || 15;
                const dataPadraoVenc = partesRef.length === 2 ? `${partesRef[1]}-${partesRef[0]}-${diaVenc < 10 ? '0' + diaVenc : diaVenc}` : '';

                // CORRIGIDO (v1.63.0 — pedido explícito, 25/08/2026): antes
                // todo lançamento não pago virava "Atrasado" aqui, mesmo um
                // lançamento futuro (vencimento ainda não chegou). Agora só
                // usa o badge/borda de atraso quando mensalidadeEmAtraso()
                // confirma que o vencimento já passou.
                const estaAtrasado = mensalidadeEmAtraso(men);
                const corBorda = estaAtrasado ? 'border-amber-500' : 'border-slate-300';
                const badgeStatus = estaAtrasado
                    ? `<span class="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded font-black">Atrasado</span>`
                    : `<span class="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded font-black">A vencer</span>`;

                el.innerHTML = `
                    <div class="bg-white p-4 rounded-xl shadow-sm border-l-4 ${corBorda} space-y-2">
                        <div class="flex justify-between items-start">
                            <div>
                                <p class="text-sm font-bold text-slate-900">${con.locatario}</p>
                                <p class="text-xs text-gray-500">Ref: ${men.referencia}</p>
                                ${localImovel ? `<p class="text-xs text-gray-400">📍 ${localImovel}</p>` : ''}
                            </div>
                            <div class="flex items-center gap-1">
                                ${badgeStatus}
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-2 text-sm">
                            <div>
                                <label class="block text-[length:var(--fs-sec,12px)] font-bold text-gray-500">Forma de Recebimento</label>
                                <select id="banco-${men.id}" class="w-full border p-1.5 rounded bg-gray-50"><option value="PIX">PIX</option><option value="Boleto">Boleto</option><option value="Depósito">Depósito</option></select>
                            </div>
                            <div>
                                <label class="block text-[length:var(--fs-sec,12px)] font-bold text-gray-500">Dia Recebimento</label>
                                <input type="date" id="data-${men.id}" value="${dataPadraoVenc}" class="w-full border p-1 rounded bg-gray-50 text-center">
                            </div>
                        </div>
                        <div class="grid grid-cols-2 gap-2 text-sm">
                            <div>
                                <label class="block text-[length:var(--fs-sec,12px)] font-bold text-gray-500">Líquido (R$)</label>
                                <div class="flex items-center gap-1">
                                    <input type="number" id="valor-${men.id}" value="${men.valorConfirmado || 0}" oninput="recalcularTotalBaixaExtra('${men.id}')" class="w-full border p-1.5 rounded bg-gray-50 font-bold raiz-text-pine">
                                    <button type="button" id="btn-baixa-extra-${men.id}" onclick="alternarMenuBaixaExtra('${men.id}')" title="Energia, multa e taxa" class="raiz-btn-toggle-mini flex-none text-[length:var(--fs-sec,12px)] bg-slate-100 border border-slate-300 rounded-full w-7 h-7 flex items-center justify-center font-bold text-slate-600"><svg data-lucide="more-horizontal" style="width:13px;height:13px"></svg></button>
                                </div>
                            </div>
                            <div>
                                <label class="block text-[length:var(--fs-sec,12px)] font-bold text-gray-500">Observações Internas</label>
                                <input type="text" id="obs-${men.id}" placeholder="Ex: Desconto" class="w-full border p-1.5 rounded bg-gray-50">
                            </div>
                        </div>
                        <div id="menu-baixa-extra-${men.id}" class="hidden bg-slate-50 border border-slate-200 rounded-lg p-2 space-y-1.5">
                            ${imo && imo.energiaRumo === 'Sim' ? `
                            <div>
                                <label class="block text-[length:var(--fs-sec,12px)] font-bold text-yellow-700"><svg data-lucide="zap" style="width:12px;height:12px;display:inline;vertical-align:-1px"></svg> Energia (controle interno)</label>
                                <input type="number" id="energia-${men.id}" value="0" class="w-full border border-yellow-300 p-1 rounded bg-yellow-50 font-bold text-yellow-800 text-sm">
                            </div>` : ''}
                            <div>
                                <label class="block text-[length:var(--fs-sec,12px)] font-bold text-red-700"><svg data-lucide="alert-triangle" style="width:12px;height:12px;display:inline;vertical-align:-1px"></svg> Multa (soma ao líquido)</label>
                                <input type="number" id="multa-${men.id}" value="0" data-multa-anterior="0" oninput="recalcularTotalBaixaExtra('${men.id}')" class="w-full border border-red-300 p-1 rounded bg-red-50 font-bold text-red-800 text-sm">
                            </div>
                            <div>
                                <label class="block text-[length:var(--fs-sec,12px)] font-bold text-slate-700">🏢 Taxa da Administradora</label>
                                <input type="number" id="taxa-admin-${men.id}" value="${men.taxaAdmSugerida || 0}" oninput="recalcularTotalBaixaExtra('${men.id}')" class="w-full border border-slate-300 p-1 rounded bg-white font-bold text-slate-700 text-sm">
                            </div>
                            <div class="grid grid-cols-2 gap-2">
                                <div>
                                    <label class="block text-[length:var(--fs-sec,12px)] font-bold text-slate-500">IPTU (informativo)</label>
                                    <input type="number" id="iptu-${men.id}" value="${men.valorIptu || 0}" class="w-full border border-slate-300 p-1 rounded bg-white text-slate-700 text-sm">
                                </div>
                                <div>
                                    <label class="block text-[length:var(--fs-sec,12px)] font-bold text-slate-500">Condomínio (informativo)</label>
                                    <input type="number" id="condominio-${men.id}" value="${men.valorCondominio || 0}" class="w-full border border-slate-300 p-1 rounded bg-white text-slate-700 text-sm">
                                </div>
                            </div>
                            <div class="pt-1.5 border-t border-slate-300 text-xs text-slate-600">
                                <div class="flex justify-between"><span>Multa</span><span id="resumo-multa-${men.id}">R$ 0,00</span></div>
                                <div class="flex justify-between"><span>Taxa Adm.</span><span id="resumo-taxa-${men.id}">R$ 0,00</span></div>
                                <div class="flex justify-between"><span>Líquido</span><span id="resumo-liquido-${men.id}">R$ 0,00</span></div>
                                <div class="flex justify-between font-black text-slate-800 pt-1 border-t border-slate-200 mt-1"><span>Total</span><span id="resumo-total-${men.id}">R$ 0,00</span></div>
                            </div>
                        </div>
                        <!-- CORRIGIDO (v1.52.0 — pedido explícito): ícone de
                             lixeira isolado removido; "Excluir" virou botão
                             de texto ao lado de "Dar Baixa", mesmo padrão de
                             par de botões usado nos itens já baixados
                             (Recibo/Estornar). -->
                        <div class="flex gap-2">
                            <button onclick="liquidarMensalidadeERefletirDetalhe('${men.id}')" class="flex-1 raiz-bg-pine text-white text-sm py-2 rounded font-bold shadow">Dar Baixa</button>
                            <button onclick="excluirLancamentoMensal('${men.id}')" class="flex-1 bg-red-50 text-red-600 border border-red-200 text-sm py-2 rounded font-bold">Excluir</button>
                        </div>
                    </div>`;

            }

            // v1.112.0 (a32cff71) — bloco Cobrança: avisos, respostas, comprovante e a mensagem com o Pix
            const cobEl = document.createElement('div'); cobEl.style.marginTop = '12px'; el.appendChild(cobEl);
            cobrancaBlocoRender({ el: cobEl, dbAuth, mensalidadeId: men.id, pago: men.status === 'Pago', rzToast,
                aoConfirmar: () => liquidarMensalidadeERefletirDetalhe(men.id) });

            switchTab('tab-recebimento-detalhe');
            if (typeof lucide !== 'undefined') lucide.createIcons();

        }

        export function voltarDoRecebimentoDetalhe() {
            recebimentoDetalheAtualId = null;
            if (recebimentoDetalheVeioDaConciliacao) { recebimentoDetalheVeioDaConciliacao = false; switchTab('tab-conciliacao'); return; }
            if (fichaImovelAtualId) { abrirFichaImovel(fichaImovelAtualId); return; }
            switchTab('tab-mensal');
        }

        // Wrappers finos só pra redesenhar ESTE recorte depois da ação —
        // liquidarMensalidade()/estornarMensalidade() em si não mudaram
        // nada (continuam as mesmas usadas pela aba Financeiro inteira).
        export async function liquidarMensalidadeERefletirDetalhe(menId) {
            await liquidarMensalidade(menId);
            if (recebimentoDetalheAtualId === menId) abrirRecebimentoDetalhe(menId);
        }

        export function estornarMensalidadeERefletirDetalhe(menId) {
            estornarMensalidade(menId);
            if (recebimentoDetalheAtualId === menId) setTimeout(() => abrirRecebimentoDetalhe(menId), 50);
        }

        // v1.177.0 — Etapa 7 da conciliação (Parte G do plano): gerarMensalidades()
        // ("Gerar Mês") saiu — o cron (diario-eventos) já gera os recebimentos dos
        // próximos 90 dias sozinho pra todo contrato ativo com valor cadastrado, e
        // ativar/renovar contrato chamam o mesmo horizonte na hora
        // (fn_gerar_mensalidades_horizonte, contratos.js). mensal.gerar continua
        // no catálogo de funcionalidades como argumento comercial (D16 do plano).

        // Menu extra de baixa (energia/multa/taxa) — abre um painel ao lado do
        // campo Líquido. Multa soma automaticamente ao líquido (idempotente:
        // guarda a multa anterior num data-attribute para não somar 2x se o
        // usuário editar o valor da multa depois de já ter somado uma vez).
        export function alternarMenuBaixaExtra(menId) {
            const menu = document.getElementById('menu-baixa-extra-' + menId);
            const btn = document.getElementById('btn-baixa-extra-' + menId);
            if (!menu) return;
            menu.classList.toggle('hidden');
            const aberto = !menu.classList.contains('hidden');
            if (btn) btn.classList.toggle('ativo', aberto);
            if (aberto) recalcularTotalBaixaExtra(menId);
        }

        export function recalcularTotalBaixaExtra(menId) {
            const inputLiquido = document.getElementById('valor-' + menId);
            const inputMulta = document.getElementById('multa-' + menId);
            const inputTaxa = document.getElementById('taxa-admin-' + menId);
            if (!inputLiquido) return;

            if (inputMulta) {
                const multaAtual = parseFloat(inputMulta.value) || 0;
                const multaAnterior = parseFloat(inputMulta.dataset.multaAnterior || '0') || 0;
                const delta = multaAtual - multaAnterior;
                if (delta !== 0) {
                    const liquidoAtual = parseFloat(inputLiquido.value) || 0;
                    inputLiquido.value = (liquidoAtual + delta).toFixed(2);
                    inputMulta.dataset.multaAnterior = String(multaAtual);
                }
            }

            const liquido = parseFloat(inputLiquido.value) || 0;
            const multa = inputMulta ? (parseFloat(inputMulta.value) || 0) : 0;
            const taxa = inputTaxa ? (parseFloat(inputTaxa.value) || 0) : 0;
            const total = liquido + multa + taxa;

            const fmt = function(v) { return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
            const resumoMulta = document.getElementById('resumo-multa-' + menId);
            const resumoTaxa = document.getElementById('resumo-taxa-' + menId);
            const resumoLiquido = document.getElementById('resumo-liquido-' + menId);
            const resumoTotal = document.getElementById('resumo-total-' + menId);
            if (resumoMulta) resumoMulta.textContent = fmt(multa);
            if (resumoTaxa) resumoTaxa.textContent = fmt(taxa);
            if (resumoLiquido) resumoLiquido.textContent = fmt(liquido);
            if (resumoTotal) resumoTotal.textContent = fmt(total);
        }

        // v1.24.0 (demanda d92a6dfc) — recálculo entre os 3 campos do bloco
        // "Valores" do Dar baixa (bruto/taxa/líquido). Mexeu em bruto ou
        // taxa: o líquido é sempre bruto menos taxa (é assim que a geração
        // mensal já calcula). Mexeu direto no líquido (ex.: o valor que
        // realmente caiu na conta veio diferente do esperado): o bruto fica
        // fixo — é o aluguel do contrato — e quem se ajusta é a taxa.
        // Encadeia com recalcularTotalBaixaExtra pro delta de multa
        // continuar valendo por cima do líquido recém-calculado.
        export function recalcularValoresBaixaBruto(menId, origem) {
            const inputBruto = document.getElementById('bruto-' + menId);
            const inputTaxa = document.getElementById('taxa-' + menId);
            const inputLiquido = document.getElementById('valor-' + menId);
            if (!inputBruto || !inputTaxa || !inputLiquido) return;
            const bruto = parseFloat(inputBruto.value) || 0;
            const taxa = parseFloat(inputTaxa.value) || 0;
            const liquido = parseFloat(inputLiquido.value) || 0;
            if (origem === 'liquido') {
                inputTaxa.value = Math.max(0, bruto - liquido).toFixed(2);
            } else {
                inputLiquido.value = Math.max(0, bruto - taxa).toFixed(2);
            }
            if (typeof recalcularTotalBaixaExtra === 'function') recalcularTotalBaixaExtra(menId);
        }

        export async function liquidarMensalidade(menId) {

            const banco = document.getElementById(`banco-${menId}`).value;

            const dataManual = document.getElementById(`data-${menId}`).value;

            const valorManual = parseFloat(document.getElementById(`valor-${menId}`).value);

            let obsManual = document.getElementById(`obs-${menId}`).value.trim();

            const campoEnergia = document.getElementById(`energia-${menId}`);

            const valorEnergiaManual = campoEnergia ? (parseFloat(campoEnergia.value) || 0) : 0;

            // CORRIGIDO (bug real — valores de multa lançados no menu ⋯
            // nunca eram lidos nem salvos em lugar nenhum; ao estornar, sumiam
            // para sempre). Não existe coluna própria pra multa, então —
            // igual já acontecia com energia — o valor vira um resumo dentro
            // da observação DO RECIBO (observacaoRecibo, que sai impressa no
            // "Vale ressaltar que..."), separada da observação interna
            // (observacao, que nunca aparece pro locatário).
            // v1.24.0 — a "Taxa Adm." SAIU daqui (virou o campo estruturado
            // bruto-/taxa-, que grava em valor_bruto/valor_taxa_adm — ver
            // abaixo — em vez de ficar só como texto solto na observação).
            const campoMulta = document.getElementById(`multa-${menId}`);
            const valorMulta = campoMulta ? (parseFloat(campoMulta.value) || 0) : 0;
            const campoIptu = document.getElementById(`iptu-${menId}`);
            const campoCondominio = document.getElementById(`condominio-${menId}`);
            const valorIptuManual = campoIptu ? (parseFloat(campoIptu.value) || 0) : 0;
            const valorCondominioManual = campoCondominio ? (parseFloat(campoCondominio.value) || 0) : 0;

            // v1.24.0 (demanda d92a6dfc) — bruto/taxa do bloco "Valores";
            // quando o form não tiver esses campos (chamador antigo/teste),
            // não mexe no que já estava gravado.
            const campoBrutoNovo = document.getElementById(`bruto-${menId}`);
            const campoTaxaNova = document.getElementById(`taxa-${menId}`);
            const valorBrutoNovo = campoBrutoNovo ? (parseFloat(campoBrutoNovo.value) || 0) : undefined;
            const valorTaxaNova = campoTaxaNova ? (parseFloat(campoTaxaNova.value) || 0) : undefined;

            const resumoExtras = [];
            if (valorEnergiaManual > 0) resumoExtras.push(`Energia: R$ ${fmtBR(valorEnergiaManual)}`);
            if (valorMulta > 0) resumoExtras.push(`Multa: R$ ${fmtBR(valorMulta)}`);
            if (resumoExtras.length > 0) {
                obsManual = (obsManual ? obsManual + ' | ' : '') + resumoExtras.join(' | ');
            }

            if (!dataManual || isNaN(valorManual)) { rzToast('Preencha data e valor.', { tipo: 'danger' }); return false; }

            const idx = mensalidades.findIndex(m => m.id === menId);

            // CORRIGIDO (v1.39.4) — antes, se o id não fosse encontrado
            // (linha renderizada com id antigo — ver comentário em saveAll),
            // essa função simplesmente terminava aqui sem avisar nada.
            // Agora autocorrige: redesenha a lista com os ids atuais e avisa.
            if (idx === -1) {
                mostrarToast('Lista atualizada. Tente de novo.', 'danger');
                renderMensalidades();
                return;
            }

            mensalidades[idx].status = 'Pago';
            mensalidades[idx].banco = banco;
            mensalidades[idx].dataPgto = dataManual.split('-').reverse().join('/');
            mensalidades[idx].valorConfirmado = valorManual;
            mensalidades[idx].observacaoRecibo = obsManual;
            mensalidades[idx].valorEnergia = valorEnergiaManual;
            mensalidades[idx].valorIptu = valorIptuManual;
            mensalidades[idx].valorCondominio = valorCondominioManual;
            // v1.29.0 (RF-05, d11a092e) — multa/juros também na coluna própria
            // (mensalidades.multa_encargos); o texto do recibo continua igual.
            mensalidades[idx].multaEncargos = valorMulta > 0 ? valorMulta : null;
            // v1.24.0 (demanda d92a6dfc) — grava bruto/taxa junto com o
            // líquido; marca como não-mais-estimado (o usuário confirmou os
            // 3 valores na hora da baixa).
            if (valorBrutoNovo !== undefined) {
                mensalidades[idx].valorBruto = valorBrutoNovo;
                mensalidades[idx].valorTaxaAdm = valorTaxaNova;
                mensalidades[idx].valorBrutoEstimado = false;
            }

            registrarLog('mensal.baixar', { mensalidadeId: menId, referencia: mensalidades[idx].referencia, valor: valorManual, banco: banco, via: 'manual' });

            // CORRIGIDO (v1.39.4) — antes chamava saveAll(true, ..., ['mensalidades']),
            // que resincroniza a lista INTEIRA de mensalidades (todo o
            // histórico da empresa), uma linha de cada vez, sequencial. Numa
            // empresa com bastante histórico isso demorava vários segundos
            // pra confirmar 1 baixa. Agora sincroniza só a linha alterada.
            mostrarCarregamentoGlobal("Salvando na nuvem...");
            try {
                await sincronizarMensalidadeSupabase(mensalidades[idx]);
                localStorage.setItem(chaveLocal('mensalidades'), JSON.stringify(mensalidades));
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('mensalidade', { id: menId, acao: 'baixar' });
                esconderCarregamentoGlobal();
                mostrarToast("Pagamento registrado com sucesso!", 'success');
                renderMensalidades();
                renderInadimplencia();
                renderSociosDistribricao();
                renderRelatorios();
            } catch (err) {
                esconderCarregamentoGlobal();
                rzToast('Não consegui salvar o pagamento: ' + err.message, { tipo: 'danger' });
                logScreen('Erro ao dar baixa (mensalidade ' + menId + '): ' + err.message, true);
            }

        }

        export function borderEstornoCheck(menId) {

             // Função mantida de backup caso necessário

        }

        export async function estornarMensalidade(menId) {

            if (!await rzConfirmar({ titulo: 'Estornar recebimento', impacto: 'O recebimento volta para "a receber" e sai do caixa deste mês.', rotuloConfirmar: 'Estornar recebimento' })) return;

            const idx = mensalidades.findIndex(m => m.id === menId);

            if(idx !== -1) {

                mensalidades[idx].status = 'Inadimplente';

                mensalidades[idx].banco = '-';

                mensalidades[idx].chaveTransacaoOrigem = '';
                mensalidades[idx].multaEncargos = null; // v1.29.0 (RF-05) — estorno zera a multa da baixa
                // v1.108.2 (08dd8ec3) — tira as notas automáticas da conciliação ("Conciliado…", "Ligado ao extrato…", "Extrato …");
                // notas do usuário ficam. O banco faz o mesmo no Desfazer da linha do extrato (fn_extrato_estornar_vinculo).
                mensalidades[idx].observacao = String(mensalidades[idx].observacao || '').split(' · ')
                    .filter(t => t && !/^(Conciliado|Ligado ao extrato|Extrato )/.test(t)).join(' · ');

                const con = contratos.find(c => c.id === mensalidades[idx].contratoId);

                const partesRef = mensalidades[idx].referencia.split('/');

                const diaVenc = con ? (con.vencimentoDia || 15) : 15;

                const diaPgoString = diaVenc < 10 ? '0' + diaVenc : diaVenc;

                mensalidades[idx].dataPgto = `${diaPgoString}/${partesRef[0]}/${partesRef[1]}`;

                registrarLog('mensal.estornar', { mensalidadeId: menId, referencia: mensalidades[idx].referencia });

                // v1.5.0 — Etapa 7/8: fn_mensalidade_espelha_fingerprint (trigger,
                // Etapa 3) reseta o fingerprint sozinho quando saveAll grava o status
                // (encadeado com .then — saveAll não é aguardada aqui, mesmo padrão
                // já usado nesta função antes desta mudança).
                // v1.17.0 (Fase 1 do wrapper de escrita) — saveAll aqui é
                // fire-and-forget (já era antes desta mudança); emite só
                // depois de confirmado (dentro do .then), ver changelog do topo.
                saveAll(true, "Pagamento estornado.", ['mensalidades'], { mensalidades: [menId] }).then(() => { // v1.87.0 — só este aluguel
                    atualizarConciliacaoSeAberta();
                    emitirEscrita('mensalidade', { id: menId, acao: 'estornar' });
                });

            }

        }

        export function normalizarNomeParaComparacao(nome) {

            return (nome || '').toUpperCase()

                .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // remove acentos

                .replace(/[.\-\/]/g, ' ')

                .replace(/\b(LTDA|SA|S A|ME|EIRELI|EPP|CONSULTORIA|IMOBILIARIA|IMOBILIARIOS|IMOVEIS|PARTICIPACOES|EMPREENDIMENTOS|SERVICOS|NEGOCIOS|CORRETAGEM|GESTAO|COMERCIO|CENTRO)\b/g, '')

                .replace(/\s+/g, ' ')

                .trim();

        }

        // v1.87.0 (P1) — quem pagou: 1º CPF/CNPJ (só números; com mais de um contrato no mesmo documento, o de valor mais
        // perto, até 5%); 2º nome (nomesParecem), também desempatado pelo valor. Empate sem saída → null (fica pendente e o
        // motor do banco, que usa a mesma ordem, tenta de novo).
        export function financeiroAcharContratoPagador(t) {
            const digitos = (x) => String(x || '').replace(/\D/g, '');
            const valor = Math.abs(Number(t.valor) || 0);
            const ativos = (contratos || []).filter(c => !['encerrado', 'finalizado', 'Encerrado', 'Finalizado'].includes(c.status));
            const desempatar = (lista) => {
                if (lista.length <= 1) return lista[0] || null;
                const perto = lista.filter(c => Math.abs((Number(c.valor) || 0) - valor) <= Math.max((Number(c.valor) || 0) * 0.05, 2));
                return perto.length === 1 ? perto[0] : null;
            };
            const doc = digitos(t.documento);
            if (doc) {
                const porDoc = ativos.filter(c => digitos(c.cpf) === doc);
                if (porDoc.length) return desempatar(porDoc);
            }
            return desempatar(ativos.filter(c => nomesParecem(c.locatario, t.razaoSocial)));
        }

        const CONECTIVOS_NOME = new Set(['DA', 'DE', 'DO', 'DAS', 'DOS', 'E']); // v1.87.0 (P1)
        export function nomesParecem(a, b) {

            const na = normalizarNomeParaComparacao(a);

            const nb = normalizarNomeParaComparacao(b);

            if (!na || !nb) return false;

            if (na.includes(nb) || nb.includes(na)) return true;

            const palavrasA = na.split(' ').filter(p => p.length >= 3 && !CONECTIVOS_NOME.has(p)); // v1.87.0 — "dos" não conta

            const palavrasB = nb.split(' ').filter(p => p.length >= 3 && !CONECTIVOS_NOME.has(p));

            if (palavrasA.length === 0 || palavrasB.length === 0) return false;

            const comuns = palavrasA.filter(p => palavrasB.includes(p));

            return comuns.length >= 1 && (comuns.length / Math.min(palavrasA.length, palavrasB.length)) >= 0.5;

        }

        export function nomesIguaisSocio(a, b) {

            const na = normalizarNomeParaComparacao(a);

            const nb = normalizarNomeParaComparacao(b);

            if (!na || !nb) return false;

            return na.includes(nb) || nb.includes(na);

        }

        // NOVO (v1.66.2) — arquivo de PDF/foto de extrato agora vai pra
        // extração via IA (Edge Function extrato-extrair-transacoes,
        // reaproveita a MESMA extrairTransacoesExtratoIA que o bot já usa
        // desde a v2.23 — não é um parser novo, é a mesma extração
        // chamada por um caminho diferente). xlsx/xls continua 100% local
        // via SheetJS, sem gastar IA — decisão do Nicola: já sabemos que é
        // um extrato (o botão que a pessoa clicou já é essa intenção),
        // então não faz sentido gastar IA em classificação nenhuma, só na
        // leitura de tabela que realmente precisa (PDF não tem célula).
        export function arquivoEhExtratoImagemOuPdf(file) {
            const nome = (file.name || '').toLowerCase();
            return file.type === 'application/pdf' || file.type.startsWith('image/') ||
                nome.endsWith('.pdf') || nome.endsWith('.jpg') || nome.endsWith('.jpeg') || nome.endsWith('.png');
        }

        // v1.111.0 (955d2336) — opcoes.tipo 'comprovante': lê um comprovante (mesma leitura do robô) e segue o mesmo caminho do extrato.
        export async function processarExtratoViaIA(file, inputElement, opcoes = {}) {

            const ehComprovante = opcoes?.tipo === 'comprovante';
            const prog = window.rzProgressoLeitura(ehComprovante
                ? { titulo: 'Lendo o comprovante', arquivo: file, passoIa: 1, tempoTipicoS: 15,
                    passos: ['Enviando o comprovante', 'Raiz IA lendo o pagamento', 'Conferindo com o que já está no Raiz', 'Pronto'] }
                : { titulo: 'Lendo o extrato', arquivo: file, passoIa: 1, tempoTipicoS: 40,
                    passos: ['Enviando o extrato', 'Raiz IA lendo os lançamentos', 'Conferindo com o que já está no Raiz', 'Pronto'] });
            let progEntregueIa = false; // v1.87.0 (P3)

            try {

                const base64 = await arquivoParaBase64(file);
                prog.passo(1);

                const { data, error } = await dbAuth.functions.invoke('extrato-extrair-transacoes', {
                    body: { arquivo_base64: base64, mime_type: file.type || 'application/pdf', cliente_id: CLIENTE_ID_SUPABASE, ...(ehComprovante ? { tipo: 'comprovante' } : {}) },
                });

                if (error) throw new Error(error.message || 'Falha ao chamar a extração por IA.');

                if (!data?.extraido) {
                    prog.fim();
                    rzToast(data?.motivo || 'Não consegui ler as transações desse arquivo.', { tipo: 'danger' });
                    inputElement.value = '';
                    return false;
                }

                // v1.6.0 — Etapa 8 (achado A3/A4, "a alavanca nº 1"): o
                // extrator (_shared_extrato 1.4) já separa historico/
                // razaoSocial/documento — antes esta função ainda usava só
                // t.descricao pra tudo e documento ficava sempre '', então
                // nem app nem a conciliação conseguiam achar contrato por
                // CPF/CNPJ em PDF/foto, só por nome (tolerância maior).
                const transacoes = (data.resultado.transacoes || []).map(t => ({
                    dataISO: t.data,
                    valor: t.tipo === 'debito' ? -Math.abs(t.valor) : Math.abs(t.valor),
                    descricao: (t.historico || t.descricao || '').toUpperCase(),
                    razaoSocial: t.razaoSocial || t.descricao || '',
                    documento: t.documento || '',
                }));

                prog.passo(2);

                if (transacoes.length === 0) {
                    prog.fim();
                    rzToast('Nenhum lançamento no arquivo.', { tipo: 'danger' });
                    inputElement.value = '';
                    return false;
                }

                // v1.6.0 — banco detectado pela IA agora É gravado (achado
                // A5), não só mostrado no toast. 'Banco (PDF/foto)' quando a
                // IA não identifica — nunca mais 'Itaú' chutado.
                const bancoDetectado = ehComprovante ? 'Comprovante (app)' : (data.resultado.banco || 'Banco (PDF/foto)');
                const tituloResumo = ehComprovante ? '📥 Comprovante lido via IA!' : data.resultado.banco
                    ? `📥 Extrato do ${data.resultado.banco} lido via IA!`
                    : '📥 Extrato lido via IA!';

                // v1.87.0 (P3) — o progresso segue aberto na etapa "Conferindo" até a conciliação terminar
                progEntregueIa = true;
                const avisoPagadorIa = ehComprovante ? '' : financeiroAvisoSemPagador(transacoes); // v1.116.0
                await conciliarTransacoes(transacoes, tituloResumo, bancoDetectado, { prog, passoConferir: 2, passoRegras: 2, avisos: avisoPagadorIa ? [avisoPagadorIa] : [] });
                return true; // v1.111.0 — quem chama (Cofre) sabe se lançou

            } catch (err) {

                if (!progEntregueIa) prog.fim();

                rzToast('Não consegui ler o arquivo: ' + err.message, { tipo: 'danger' });

                devLog("ERRO_EXTRATO_IA", `Falha ao processar extrato via IA: ${err.message}`);
                return false;

            }

            inputElement.value = '';

        }

        // v1.111.0 (955d2336) — ⋮ › Comprovante (IA): seletor próprio (sem mexer no index.html), PDF ou foto
        export function financeiroImportarComprovante() {
            const inp = document.createElement('input');
            inp.type = 'file'; inp.accept = '.pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*';
            inp.addEventListener('change', async () => {
                const file = inp.files?.[0];
                if (!file) return;
                if (!arquivoEhExtratoImagemOuPdf(file)) { rzToast('Use um PDF ou uma foto do comprovante.', { tipo: 'danger' }); return; }
                await processarExtratoViaIA(file, inp, { tipo: 'comprovante' });
            });
            inp.click();
        }

        // v1.115.0 (02/12/2026, demanda 6a3e6679) — o .xlsx guarda o "tamanho" da aba (<dimension ref>) e o SheetJS lê só até
        // ele. Extrato do Itaú da Rumo (nov/2026) declarava A1:F13 com dados até a linha 61: a importação pegou 2 de 34
        // lançamentos, sem erro. Aqui o intervalo é refeito pelas células que existem de fato. Custo: uma volta nas chaves
        // já carregadas na memória (frações de milissegundo).
        function financeiroRecalcularIntervaloAba(aba) {
            if (!aba) return;
            // parte do que foi declarado e só AMPLIA: um arquivo certo continua lido exatamente como antes
            const decl = aba['!ref'] ? XLSX.utils.decode_range(aba['!ref']) : null;
            let rMin = decl ? decl.s.r : Infinity, cMin = decl ? decl.s.c : Infinity, rMax = decl ? decl.e.r : -1, cMax = decl ? decl.e.c : -1;
            for (const chave of Object.keys(aba)) {
                if (chave.charAt(0) === '!') continue;
                const c = XLSX.utils.decode_cell(chave);
                if (c.r < rMin) rMin = c.r; if (c.c < cMin) cMin = c.c;
                if (c.r > rMax) rMax = c.r; if (c.c > cMax) cMax = c.c;
            }
            if (rMax < 0) return;
            const real = XLSX.utils.encode_range({ s: { r: rMin, c: cMin }, e: { r: rMax, c: cMax } });
            if (aba['!ref'] !== real) {
                devLog('EXTRATO_INTERVALO', `Aba declarava ${aba['!ref'] || '(nada)'}; lido ${real}`);
                aba['!ref'] = real;
            }
        }

        // v1.116.0 (02/12/2026, demanda 6a3e6679) — conferência do extrato .xlsx pelo saldo que o próprio banco informa:
        // saldo anterior + soma dos lançamentos lidos = último saldo do período. Só confere quando o arquivo traz as duas
        // pontas (linha "SALDO ANTERIOR" e um saldo de fechamento); sem elas devolve null e nada muda. Aceita o extrato em
        // ordem crescente ou decrescente de data.
        function financeiroNumeroExtrato(v) {
            if (typeof v === 'number') return isFinite(v) ? v : null;
            const t = String(v ?? '').trim().replace(/[R$\s]/g, '');
            if (!t) return null;
            const n = Number(/,\d{1,2}$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, ''));
            return isFinite(n) ? n : null;
        }
        function financeiroConferirSaldoExtrato(linhas, idxCabecalho, transacoes) {
            const cab = (linhas[idxCabecalho] || []).map(c => String(c || '').toLowerCase());
            const colSaldo = cab.findIndex(c => c.includes('saldo'));
            if (colSaldo < 0) return null;
            let inicial = null; const fechamentos = [];
            for (let i = idxCabecalho + 1; i < linhas.length; i++) {
                const l = linhas[i] || [];
                const desc = String(l[1] || '').toUpperCase();
                if (!desc.includes('SALDO')) continue;
                const v = financeiroNumeroExtrato(l[colSaldo]);
                if (v === null) continue;
                if (desc.includes('ANTERIOR')) { if (inicial === null) inicial = v; }
                else if (/SALDO\s+(TOTAL|DO DIA|FINAL|DISPON)/.test(desc)) fechamentos.push(v);
            }
            if (inicial === null || !fechamentos.length) return null;
            const soma = Math.round(transacoes.reduce((t, x) => t + (Number(x.valor) || 0), 0) * 100) / 100;
            const fecha = (fim) => Math.abs(Math.round((inicial + soma - fim) * 100) / 100) < 0.01;
            const ultimo = fechamentos[fechamentos.length - 1], primeiro = fechamentos[0];
            const final = fecha(ultimo) ? ultimo : fecha(primeiro) ? primeiro : ultimo;
            const diferenca = Math.round((inicial + soma - final) * 100) / 100;
            return { ok: Math.abs(diferenca) < 0.01, inicial, final, soma, diferenca };
        }
        // v1.116.0 — o extrato sem nome e sem CPF/CNPJ de quem pagou não deixa a conciliação reconhecer o inquilino: avisa.
        function financeiroAvisoSemPagador(transacoes) {
            const ent = (transacoes || []).filter(t => Number(t.valor) > 0);
            if (!ent.length) return '';
            const sem = ent.filter(t => !String(t.razaoSocial || '').trim() && !String(t.documento || '').trim()).length;
            if (sem === ent.length) return 'Este extrato não traz o nome nem o CPF/CNPJ de quem pagou. Por isso a conciliação automática não reconhece os inquilinos — um extrato do banco com esses dados concilia muito mais.';
            if (sem * 2 >= ent.length) return `${sem} de ${ent.length} entrada(s) vieram sem o nome e sem o CPF/CNPJ de quem pagou — essas a conciliação automática não reconhece.`;
            return '';
        }

        export async function processarExtratoImportado(inputElement) {

            const file = inputElement.files[0];

            if (!file) return;

            if (arquivoEhExtratoImagemOuPdf(file)) {
                await processarExtratoViaIA(file, inputElement);
                return;
            }

            // v1.87.0 (P3) — mesmo progresso por etapas da leitura por IA (antes: carregamento sem etapas)
            const prog = window.rzProgressoLeitura({ titulo: 'Lendo o extrato', arquivo: file, passoIa: 2, tempoTipicoS: 30,
                passos: ['Lendo a planilha', 'Preparando os meses', 'Conferindo com o que já está no Raiz', 'Aplicando as regras', 'Pronto'] });
            let progEntregue = false;
            try {

                const buffer = await file.arrayBuffer();
                await carregarBiblioteca('xlsx');

                const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });

                const nomeAba = workbook.SheetNames.includes('Lançamentos') ? 'Lançamentos' : workbook.SheetNames[0];

                const aba = workbook.Sheets[nomeAba];
                financeiroRecalcularIntervaloAba(aba); // v1.115.0 — não confiar no tamanho que o arquivo declara

                const linhas = XLSX.utils.sheet_to_json(aba, { header: 1, raw: true });

                // Localiza a linha de cabeçalho de verdade (a que contém "Data" e "Lançamento"),

                // já que os primeiros registros do extrato são metadados (nome, agência, conta).

                let idxCabecalho = -1;

                for (let i = 0; i < linhas.length; i++) {

                    const linha = (linhas[i] || []).map(c => String(c || '').toLowerCase());

                    if (linha.some(c => c.includes('data')) && linha.some(c => c.includes('lançamento') || c.includes('lancamento'))) {

                        idxCabecalho = i;

                        break;

                    }

                }

                if (idxCabecalho === -1) {
                    prog.fim();
                    rzAviso({ titulo: 'Formato não reconhecido', linhas: ['Não consegui identificar o formato do extrato.', 'Confira se é o extrato detalhado do Itaú (.xlsx) e tente de novo — ou envie o PDF ou uma foto, que a Raiz IA lê.'] });

                    return;

                }

                const transacoes = [];

                for (let i = idxCabecalho + 1; i < linhas.length; i++) {

                    const linha = linhas[i] || [];

                    const [dataRaw, lancamento, razaoSocial, documento, valorRaw] = linha;

                    if (!dataRaw || valorRaw === undefined || valorRaw === null || valorRaw === '') continue;

                    const descricao = String(lancamento || '').toUpperCase();

                    if (descricao.includes('SALDO')) continue; // linha de saldo do dia, não é lançamento real

                    const valor = parseFloat(valorRaw);

                    if (isNaN(valor) || valor === 0) continue;

                    const dataISO = converterDataExcelParaISO(dataRaw);

                    if (!dataISO) continue;

                    transacoes.push({ dataISO, descricao, razaoSocial: String(razaoSocial || '').trim(), documento: String(documento || '').trim(), valor });

                }

                if (transacoes.length === 0) {
                    prog.fim();
                    rzToast('Nenhum lançamento no arquivo.', { tipo: 'danger' });
                    return;
                }
                // v1.116.0 — confere o que foi lido com o saldo do próprio extrato e avisa se faltar o pagador
                const avisos = [];
                const conf = financeiroConferirSaldoExtrato(linhas, idxCabecalho, transacoes);
                let progConc = prog;
                if (conf && !conf.ok) {
                    prog.fim(); progEntregue = true;
                    const seguir = await rzConfirmar({ titulo: 'O extrato não fecha',
                        impacto: `Li ${transacoes.length} lançamento(s). Saldo anterior R$ ${fmtBR(conf.inicial)} + lançamentos R$ ${fmtBR(conf.soma)} = R$ ${fmtBR(conf.inicial + conf.soma)}, mas o extrato termina em R$ ${fmtBR(conf.final)} (diferença de R$ ${fmtBR(Math.abs(conf.diferenca))}). Pode estar faltando linha no arquivo.`,
                        rotuloConfirmar: 'Importar assim mesmo', rotuloCancelar: 'Cancelar' });
                    if (!seguir) { inputElement.value = ''; return; }
                    progConc = null;
                    avisos.push(`Atenção: o saldo do extrato não fecha com o que foi lido (diferença de R$ ${fmtBR(Math.abs(conf.diferenca))}).`);
                } else if (conf) {
                    avisos.push(`Conferido com o saldo do extrato: ${transacoes.length} lançamento(s), de R$ ${fmtBR(conf.inicial)} a R$ ${fmtBR(conf.final)}.`);
                }
                const avisoPagador = financeiroAvisoSemPagador(transacoes);
                if (avisoPagador) avisos.push(avisoPagador);
                if (progConc) {
                    prog.passo(1);
                    progEntregue = true; // daqui em diante a conciliação fecha o progresso
                    await conciliarTransacoes(transacoes, undefined, undefined, { prog, passoConferir: 2, passoRegras: 3, avisos });
                } else {
                    await conciliarTransacoes(transacoes, undefined, undefined, { titulo: 'Conciliando o extrato', avisos });
                }
            } catch (err) {
                if (!progEntregue) prog.fim();

                rzToast('Não consegui ler o arquivo: ' + err.message, { tipo: 'danger' });

                devLog("ERRO_EXTRATO", `Falha ao processar extrato: ${err.message}`);

            }

            inputElement.value = '';

        }

        // v1.6.0 — Etapa 8 do plano (achado A5): banco_origem gravado sempre
        // como 'Itaú' fixo, mesmo quando a IA já detecta o banco real do PDF/
        // foto (resultado.banco, já mostrado no toast mas nunca persistido).
        // bancoOrigem agora é parâmetro — .xlsx (Itaú, formato próprio) usa o
        // default; IA passa o banco detectado (ou 'Banco (PDF/foto)' se a IA
        // não identificar).
        // v1.85.0 (demanda 89abec4f) — grava as linhas do extrato importado. Toda linha leva a situação preenchida (o insert em
        // lote preenche com null a coluna que falta em alguma linha, e status nulo derrubava o lote inteiro). Se o lote falhar,
        // tenta uma a uma. Devolve as linhas que NÃO entraram (recusadas, ou ignoradas pelo banco por já existirem — mesma
        // data e valor), para a importação desfazer a baixa que dependia delas.
        // v1.118.0 (02/12/2026, demanda 37294770) — o banco (fn_extrato_fingerprint_ignorar_repetido v4) não grava a linha nova quando
        // existe UMA linha igual (data, valor, conta) sem nome e sem CPF/CNPJ: completa a antiga. Conta quantas das "não gravadas"
        // foram isso — a linha do banco com a mesma data e valor agora tem o mesmo pagador, outra chave (a do arquivo antigo) e a nota
        // de hoje ("Nome e CPF/CNPJ completados por outra importação em DD/MM/AAAA"); a repetida comum não tem essa nota.
        // Falha na consulta não atrapalha a importação: devolve 0.
        async function financeiroContarEnriquecidas(naoGravadas) {
            const comPagador = (naoGravadas || []).filter(f => String(f.razaoSocial || '').trim() || String(f.documento || '').trim());
            if (!comPagador.length) return 0;
            try {
                const datas = [...new Set(comPagador.map(f => f.data))];
                const { data, error } = await dbAuth.from('extrato_fingerprints').select('data, valor, razao_social, documento_original, chave, observacao_usuario')
                    .eq('cliente_id', CLIENTE_ID_SUPABASE).in('data', datas);
                if (error) throw error;
                const dig = (t) => String(t || '').replace(/\D/g, '');
                const hoje = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }); // a nota do banco leva a data de hoje
                const marca = 'completados por outra importação em ' + hoje;
                return comPagador.filter(f => (data || []).some(r => r.data === f.data && Math.abs(Number(r.valor) - Number(f.valor)) < 0.005
                    && r.chave !== f.chave && String(r.observacao_usuario || '').includes(marca)
                    && ((dig(f.documento) && dig(r.documento_original) === dig(f.documento))
                        || (!dig(f.documento) && String(r.razao_social || '').trim().toUpperCase() === String(f.razaoSocial || '').trim().toUpperCase())))).length;
            } catch (e) { devLog('ERRO_CONCILIACAO', 'Contagem de linhas completadas falhou (não crítico): ' + (e.message || e)); return 0; }
        }

        async function financeiroGravarFingerprints(novos) {
            if (!novos || !novos.length) return [];
            const agora = new Date().toISOString();
            const linha = (f) => ({
                cliente_id: CLIENTE_ID_SUPABASE, banco_origem: f.banco || 'Itaú', chave: f.chave, data: f.data, valor: f.valor,
                razao_social: f.razaoSocial || null, documento_original: f.documento || null,
                descricao_original: f.descricao || null, // v1.87.0 — histórico do banco (ex.: REND PAGO APLIC), lido pela regra R01
                status_conciliacao: f.statusConciliacao || 'pendente', destino_tipo: f.statusConciliacao ? (f.destinoTipo || null) : null,
                destino_id: f.statusConciliacao ? (f.destinoId || null) : null, conciliado_em: f.statusConciliacao ? agora : null,
                observacao_usuario: f.observacao || null // v1.109.0 — "Pagamento já baixado em MM/AAAA [rec:id]"
            });
            const gravadas = new Set();
            const { data, error } = await dbAuth.from('extrato_fingerprints').insert(novos.map(linha)).select('chave');
            if (!error) {
                (data || []).forEach(r => gravadas.add(r.chave));
            } else {
                devLog('ERRO_CONCILIACAO', 'Lote de linhas do extrato recusado, gravando uma a uma: ' + error.message);
                for (const f of novos) {
                    const r = await dbAuth.from('extrato_fingerprints').insert(linha(f)).select('chave');
                    if (r.error) devLog('ERRO_CONCILIACAO', `Linha do extrato recusada (${f.chave}): ${r.error.message}`);
                    else (r.data || []).forEach(x => gravadas.add(x.chave));
                }
            }
            return novos.filter(f => !gravadas.has(f.chave));
        }

        // v1.87.0 (P3) — progresso por etapas, o mesmo da leitura do extrato e da fatura. Quem chama pode passar o próprio
        // progresso (opcoes.prog, com os índices das etapas); sem ele, abre um. fim() sempre antes do resumo ou do erro.
        export async function conciliarTransacoes(transacoes, tituloResumo, bancoOrigem = 'Itaú', opcoes = {}) {
            const prog = opcoes.prog || window.rzProgressoLeitura({ titulo: opcoes.titulo || 'Conciliando o extrato', passoIa: 1,
                tempoTipicoS: Math.max(10, Math.round((transacoes || []).length * 0.6)),
                passos: ['Preparando os meses', `Conferindo ${(transacoes || []).length} linha(s) com o que já está no Raiz`, 'Aplicando as regras', 'Pronto'] });
            const etapa = { conferir: opcoes.passoConferir ?? 1, regras: opcoes.passoRegras ?? 2 };
            try {
                return await conciliarTransacoesInterno(transacoes, tituloResumo, bancoOrigem, prog, etapa, opcoes.avisos || []);
            } finally {
                prog.fim();
            }
        }

        async function conciliarTransacoesInterno(transacoes, tituloResumo, bancoOrigem, prog, etapa, avisos = []) {

            // IMPORTANTE: os "fingerprints" continuam sendo registrados para fins de

            // auditoria (histórico de tudo que já foi importado), mas NÃO bloqueiam

            // mais uma nova tentativa de conciliação. Motivo: um item conciliado

            // (automática ou manualmente) pode ser estornado depois — e se o mesmo

            // extrato for reimportado, a conciliação precisa conseguir tentar de novo.

            //

            // v3_15 (12/09/2026) — achado do Nicola: pendencias_extrato foi
            // dropada de verdade (não só parou de ser usada) — chavesJaPendentes
            // e a checagem de "pendência já existe" (que dependiam dela, direto
            // ou via fn_classificar_pagamento_contrato) saíram junto.
            const chavesJaPagas = new Set(mensalidades.filter(m => m.status === 'Pago' && m.chaveTransacaoOrigem).map(m => m.chaveTransacaoOrigem));

            const chavesJaRepassadas = new Set(repasses.filter(r => r.chaveTransacaoOrigem).map(r => r.chaveTransacaoOrigem));

            const novosFingerprints = [];

            // NOVO (v1.66.9, 28/08/2026) — rastreadores dos itens realmente
            // tocados nesta importação, pra saveAll() no final sincronizar só
            // isso (itensAlterados) em vez da carteira inteira — mesmo
            // princípio já aplicado nos botões pontuais de pendência
            // (v1.66.7), agora estendido pro caminho de importação em lote.
            const idsMensalidadesAlteradas = [];
            const mensalidadesUsadasNoLote = new Set(); // v1.85.0 — um aluguel só por arquivo
            const baixasAntes = {};                      // v1.85.0 — estado antes da baixa, para desfazer se a linha não gravar
            const logsBaixa = [];                        // v1.85.0 — mensal.baixar só depois de gravar a linha

            let qtdConciliados = 0, qtdRepasses = 0, qtdPendencias = 0, qtdIgnorados = 0, qtdJaProcessadas = 0;
            let qtdConferir = 0; // v1.87.0 (P2) — pagamento num mês já pago por outra baixa

            // CORREÇÃO: antes de tentar conciliar qualquer coisa, garante que as

            // mensalidades das competências realmente cobertas pelo extrato já

            // existem. Sem isso, um pagamento de abril podia acabar batendo (por

            // coincidência de valor) numa mensalidade de agosto que já existia,

            // só porque a de abril ainda nem tinha sido gerada. Gera tanto o mês da

            // transação quanto o mês anterior, pois cobre tanto contratos com

            // aluguel antecipado quanto em atraso.

            const competenciasDoExtrato = new Set();

            transacoes.forEach(t => {

                const [ano, mes] = t.dataISO.split('-');

                const ref = `${mes}/${ano}`;

                competenciasDoExtrato.add(ref);

                competenciasDoExtrato.add(mesAnteriorRef(ref));

            });

            // v1.5.0 — Etapa 7 da conciliação (Parte G do plano): sai o gerador
            // JS local (gerarMensalidadesParaCompetencia/construirLinhaDoTempoValor/
            // valorVigenteEm, index.html) — chama a MESMA RPC de banco que "Gerar
            // mês" e o cron (diario-eventos) já usam, fonte única em todos os
            // caminhos. A RPC grava direto no banco (não passa mais pelo array em
            // memória + saveAll) — recarrega antes da conciliação usar a lista logo
            // abaixo, senão as mensalidades recém-geradas não apareceriam como
            // candidatas no laço de match.
            for (const ref of competenciasDoExtrato) {
                const [mesRef, anoRef] = ref.split('/');
                const referenciaISO = `${anoRef}-${String(mesRef).padStart(2, '0')}-01`;
                try {
                    await dbAuth.rpc('fn_gerar_mensalidades_competencia', { p_cliente_id: CLIENTE_ID_SUPABASE, p_referencia: referenciaISO });
                } catch (err) {
                    devLog('ERRO_CONCILIACAO', `Falha ao gerar mensalidades de ${ref}: ${err.message}`);
                }
            }
            mensalidades = await carregarMensalidadesSupabase();
            prog.passo(etapa.conferir); // v1.87.0 (P3)

            // NOVO (v1.66.2, 27/08/2026) — virou for...of (era forEach) porque
            // o bloco de crédito agora faz 1 chamada assíncrona à RPC
            // compartilhada por transação (fn_classificar_pagamento_contrato).
            // ATENÇÃO se mexer aqui de novo: todo `return;` de dentro de um
            // forEach vira `continue;` num for...of — um `return` aqui dentro
            // sairia da função INTEIRA na primeira transação, não só pulando
            // pra próxima (armadilha clássica dessa conversão).
            const ocorrenciasChave = {}; // v1.109.0 (a7b62194) — lançamentos iguais no mesmo arquivo são pagamentos distintos
            for (const t of transacoes) {

                const chaveBase = `${t.dataISO}|${t.valor.toFixed(2)}|${t.razaoSocial.toUpperCase()}`;
                ocorrenciasChave[chaveBase] = (ocorrenciasChave[chaveBase] || 0) + 1;
                const chave = chaveBase + (ocorrenciasChave[chaveBase] > 1 ? '#' + ocorrenciasChave[chaveBase] : '');

                // v1.2 — mantém a referência pra poder marcar o resultado da
                // conciliação (match/pendência/ignorado) no próprio objeto,
                // sem precisar re-buscar por chave depois.
                const fpAtual = { chave, data: t.dataISO, valor: t.valor, razaoSocial: t.razaoSocial, documento: t.documento, descricao: t.descricao || '', banco: bancoOrigem, importadoEm: new Date().toISOString() };
                novosFingerprints.push(fpAtual);

                const [ano, mes] = t.dataISO.split('-');

                const referenciaDoMes = `${mes}/${ano}`;

                const dataBR = formatarDataBR(t.dataISO);

                if (t.valor > 0) {

                    // ENTRADA — tenta conciliar com uma mensalidade pendente

                    if (t.descricao.includes('RENDIMENTO')) { qtdIgnorados++; continue; }

                    const nomeSocioEntrada = obterSociosConhecidos().find(s => nomesIguaisSocio(s, t.razaoSocial));

                    if (nomeSocioEntrada) { qtdIgnorados++; continue; } // entrada de sócio não é aluguel

                    // Essa transação já pagou uma mensalidade que continua paga —
                    // checagem rápida local (evita até tentar achar contrato de novo);
                    // complementar à RPC abaixo, mesmo espírito de
                    // conciliarRecebimento() no bot.

                    if (chavesJaPagas.has(chave)) { qtdJaProcessadas++; continue; }

                    // Ordem de tentativa para achar o contrato: 1º pelo nome do

                    // locatário, 2º pelo documento (CPF/CNPJ) do extrato.

                    // v1.87.0 (P1) — 1º CPF/CNPJ (+ valor para desempatar), 2º nome. Antes: nome primeiro, e o 1º
                    // contrato "parecido" ganhava (Maria Tereza dos Santos caía em Roberto Rodrigues dos Santos).
                    const contratoCandidato = financeiroAcharContratoPagador(t);

                    if (!contratoCandidato) {

                        // v3_15 (12/09/2026) — achado do Nicola: checagem
                        // contra pendencias_extrato (chavesJaPendentes) saiu
                        // — a tabela foi dropada. O índice único de
                        // extrato_fingerprints (data+valor, corrigido nesta
                        // mesma sessão pra tolerar variação de texto da IA)
                        // já é a proteção real contra reimportação duplicada.

                        // v1.6.1 — Etapa 8, resto (retirada do painel de
                        // Pendências legado, achado do Nicola testando no
                        // celular): sem contrato identificado, a linha só
                        // fica 'pendente' em extrato_fingerprints (já
                        // gravado acima) — a tela de Conciliação mostra e
                        // "Buscar manualmente" resolve. Não duplica mais em
                        // pendencias_extrato.
                        qtdPendencias++;

                        continue;

                    }

                    // NOVO (v1.66.2, 27/08/2026) — RPC compartilhada app+bot
                    // (fn_classificar_pagamento_contrato, migration
                    // conciliacao_rpc_compartilhada_v1) decide o resto: já
                    // conciliado / pendência duplicada / match único /
                    // confirmação dupla / não identificado. Substitui a busca
                    // local de matchUnico + soma de 2 + criação incondicional
                    // de pendência que existiam aqui — motor ÚNICO agora,
                    // compartilhado com conciliarRecebimento() no bot (antes
                    // eram 2 reimplementações paralelas — causa raiz confirmada
                    // de 26 falsos-positivos achados na Rumo em 27/08/2026:
                    // Geneticenter/julho com chave NULL de reconciliação
                    // manual, HWN/julho com chave gravada diferente da chave
                    // da nova transação, mesma transação real).
                    const { data: cls, error: erroCls } = await dbAuth.rpc('fn_classificar_pagamento_contrato', {
                        p_contrato_id: contratoCandidato.id, p_data_transacao: t.dataISO, p_valor: t.valor, p_chave: chave,
                    });
                    if (erroCls) devLog("ERRO_RPC_CONCILIACAO", `fn_classificar_pagamento_contrato falhou pra ${t.razaoSocial}: ${erroCls.message}`);

                    const referenciaEsperada = (cls && cls.referencia_esperada)
                        || ((contratoCandidato.alugelAntecipado !== 'Sim') ? mesAnteriorRef(referenciaDoMes) : referenciaDoMes);

                    if (cls && cls.classificacao === 'ja_conciliado') {
                        // v1.87.0 (P2) — o mês já está pago, mas por OUTRA baixa (chave diferente): este pagamento
                        // é de outro mês ou duplicado. Fica pendente e o resumo diz "para conferir", não "já conciliado".
                        // v1.109.0 — pagamento_ja_baixado: o contrato já tem este pagamento em outro mês; fica para conferir em Possíveis duplicidades
                        if (cls.motivo === 'pagamento_ja_baixado') { fpAtual.observacao = `Pagamento já baixado em ${cls.ref_baixada || ''} [rec:${cls.mensalidade_id}]`; qtdConferir++; qtdPendencias++; }
                        else if (cls.motivo === 'competencia_ja_paga') { qtdConferir++; qtdPendencias++; } else { qtdJaProcessadas++; }
                        continue;
                    }

                    // v3_15 — classificação 'pendencia_ja_existe' não existe
                    // mais (a RPC compartilhada parou de retorná-la — ver
                    // migration dropar_pendencias_extrato_e_codigo_morto).

                    if (cls && cls.classificacao === 'match_unico' && cls.mensalidade_id && mensalidadesUsadasNoLote.has(cls.mensalidade_id)) {
                        qtdPendencias++; // v1.85.0 — 2º pagamento para o mesmo aluguel no mesmo arquivo: fica para você escolher o mês
                        continue;
                    }
                    if (cls && cls.classificacao === 'match_unico' && cls.mensalidade_id) {

                        const idx = mensalidades.findIndex(m => m.id === cls.mensalidade_id);

                        if (idx === -1) {
                            // Rede de segurança: RPC apontou uma mensalidade que não está
                            // no array em memória (dessincronizado) — fica 'pendente' em
                            // extrato_fingerprints (v1.6.1, não duplica mais em
                            // pendencias_extrato) em vez de quebrar ou falhar silenciosamente.
                            qtdPendencias++;
                            continue;
                        }

                        mensalidadesUsadasNoLote.add(cls.mensalidade_id);
                        baixasAntes[cls.mensalidade_id] = { ...mensalidades[idx] };
                        mensalidades[idx].status = 'Pago';

                        mensalidades[idx].banco = 'PIX/TED (extrato)';

                        mensalidades[idx].dataPgto = dataBR;

                        mensalidades[idx].valorConfirmado = t.valor;

                        mensalidades[idx].chaveTransacaoOrigem = chave;

                        // v1.2 — espelha em extrato_fingerprints (só o status,
                        // não muda nada da conciliação de entrada em si) pra
                        // tela unificada de conciliação (protótipo aprovado,
                        // Tudo/Entradas/Saídas) enxergar entrada e saída pela
                        // mesma fonte, sem tocar no match que já funciona.
                        fpAtual.statusConciliacao = 'conciliado';
                        fpAtual.destinoTipo = 'mensalidade';
                        fpAtual.destinoId = cls.mensalidade_id;

                        // Sobrescreve a observação (não acumula) — evita texto duplicado

                        // quando o mesmo item é conciliado, estornado e reconciliado.

                        mensalidades[idx].observacao = `Conciliado automaticamente via extrato — pagador: ${t.razaoSocial}`;

                        idsMensalidadesAlteradas.push(mensalidades[idx].id);

                        logsBaixa.push({ chave, detalhe: { mensalidadeId: cls.mensalidade_id, referencia: referenciaEsperada, valor: t.valor, banco: 'PIX/TED (extrato)', via: 'conciliacao_automatica' } });

                        qtdConciliados++;

                        // v3_15 (12/09/2026) — bloco que resolvia uma
                        // pendência antiga em pendencias_extrato removido:
                        // a tabela foi dropada, não existe mais "pendência
                        // aberta numa tabela separada" pra fechar aqui —
                        // extrato_fingerprints já reflete o estado certo
                        // sozinho.

                        continue;

                    }

                    if (cls && cls.classificacao === 'confirmacao_dupla' && Array.isArray(cls.mensalidade_ids_sugeridas) && cls.mensalidade_ids_sugeridas.length === 2) {

                        // v1.6.1 — Etapa 8, resto: painel de Pendências legado
                        // saiu (achado do Nicola) — a ação especial "Sim, são
                        // os 2 meses" (confirmarPendenciaDupla) que existia só
                        // ali não tem equivalente na tela nova ainda. GAP
                        // CONHECIDO, registrado aqui de propósito (não
                        // escondido): por ora a linha só fica 'pendente' —
                        // "Buscar manualmente" vincula a 1 mensalidade só, não
                        // divide o pagamento entre as 2. Retomar se um caso
                        // real aparecer — não achei nenhum na base da Rumo ao
                        // investigar isto.
                        qtdPendencias++;

                        continue;

                    }

                    // v3_15 (12/09/2026) — checagem local contra
                    // pendencias_extrato removida (tabela dropada) — o
                    // índice único de extrato_fingerprints já cobre isso.

                    // v1.6.1 — Etapa 8, resto: 'nao_identificado' (ou a RPC

                    // falhou) — a linha já ficou 'pendente' em

                    // extrato_fingerprints (gravado acima); não duplica mais

                    // em pendencias_extrato (painel legado retirado, achado

                    // do Nicola). Nunca descarta silenciosamente — só conta

                    // pra revisão manual na tela de Conciliação.

                    qtdPendencias++;

                } else {

                    // SAÍDA — só interessa se for repasse para um dos 4 sócios conhecidos.
                    // (inalterado — repasse fica fora do escopo desta unificação, que
                    // era especificamente sobre entrada/aluguel)

                    const nomeSocio = obterSociosConhecidos().find(s => nomesIguaisSocio(s, t.razaoSocial));

                    if (nomeSocio) {

                        // Essa transação já virou um repasse antes — não duplica ao

                        // reimportar o mesmo extrato.

                        if (chavesJaRepassadas.has(chave)) { qtdJaProcessadas++; continue; }

                        // Usa apenas o primeiro nome do sócio ao lançar o repasse

                        // (ex: "RUYTER CARLOS DA SILVA" -> "Ruyter"), consistente com

                        // como os sócios são identificados no resto do sistema.

                        const primeiroNomeSocio = nomeSocio.split(' ')[0];

                        const primeiroNomeFormatado = primeiroNomeSocio.charAt(0) + primeiroNomeSocio.slice(1).toLowerCase();

                        repasses.push({

                            id: 'rep_' + Date.now() + Math.random().toString(36).substr(2, 4),

                            socio: nomeSocio, mes: referenciaDoMes, valor: Math.abs(t.valor), // v1.85.0 — nome completo (pessoas.nome)

                            dataReal: dataBR, timestamp: Date.now(), chaveTransacaoOrigem: chave

                        });

                        qtdRepasses++;

                    } else {

                        qtdIgnorados++; // boleto pago a terceiro, tarifa, DARF etc — descarta

                    }

                }

            }

            esconderBannerPendencia();

            // v1.85.0 — grava as linhas e desfaz a baixa das que não gravaram (recusadas ou já existentes no banco).
            const naoGravadas = await financeiroGravarFingerprints(novosFingerprints);
            const qtdEnriquecidas = await financeiroContarEnriquecidas(naoGravadas); // v1.118.0 — linhas antigas que ganharam o pagador
            const chavesNaoGravadas = new Set(naoGravadas.map(f => f.chave));
            naoGravadas.forEach(f => {
                if (f.destinoTipo !== 'mensalidade' || !f.destinoId || !baixasAntes[f.destinoId]) return;
                const idx = mensalidades.findIndex(m => m.id === f.destinoId);
                if (idx !== -1) mensalidades[idx] = baixasAntes[f.destinoId];
                const pos = idsMensalidadesAlteradas.indexOf(f.destinoId);
                if (pos !== -1) idsMensalidadesAlteradas.splice(pos, 1);
                qtdConciliados--; qtdPendencias++;
            });
            logsBaixa.filter(l => !chavesNaoGravadas.has(l.chave)).forEach(l => registrarLog('mensal.baixar', l.detalhe));
            const novosGravados = novosFingerprints.filter(f => !chavesNaoGravadas.has(f.chave));

            extratoFingerprints = extratoFingerprints.concat(novosGravados);

            // v1.6.0 — Etapa 8 do plano: fim da importação chama o motor de
            // regras novo (fn_conciliacao_aplicar, banco) uma vez só — trata
            // sozinho o que ficou pendente e o laço acima não resolve
            // (rendimento, tarifa, repasse de administradora, "sempre fazer
            // assim" do cliente). Mesma RPC que o bot chama no fim do lote
            // (whatsapp-webhook v2.55) — fonte única dos dois canais. Erro
            // aqui não derruba a importação já feita; "Reprocessar" resolve depois.
            let resumoMotor = [];
            prog.passo(etapa.regras); // v1.87.0 (P3)
            try {
                const { data: resumoRpc, error: erroMotor } = await dbAuth.rpc('fn_conciliacao_aplicar', { p_cliente_id: CLIENTE_ID_SUPABASE, p_ids: null });
                if (erroMotor) throw erroMotor;
                resumoMotor = resumoRpc || [];
            } catch (errMotor) {
                devLog('ERRO_CONCILIACAO', 'fn_conciliacao_aplicar falhou no fim da importação (não crítico): ' + (errMotor.message || errMotor));
            }

            // CORRIGIDO (v1.66.9, 28/08/2026) — mesmo bug real já corrigido
            // nos botões pontuais de pendência (v1.66.7): saveAll(true,
            // null) sem `rotas` sincronizava as 9 rotas inteiras, mesmo essa
            // importação só podendo tocar mensalidades/repasses — nunca
            // imóveis, contratos, administradoras, síndicos, manutencistas
            // ou minutas. Dentro de mensalidades, `itensAlterados` limita
            // ainda mais: só os IDs realmente tocados nesta importação
            // (gerados ou conciliados), não a carteira inteira — um extrato
            // de 30 transações não paga mais o custo de ressincronizar
            // centenas de mensalidades que não mudaram nada.
            // `rotas` só inclui o que teve pelo menos 1 item tocado nesta
            // rodada, pra não gastar uma sincronização à toa quando, por
            // exemplo, nenhum repasse foi identificado.
            // v3_15 (12/09/2026) — rota 'pendenciasExtrato' removida
            // (tabela dropada).
            const rotasTocadas = [];
            if (idsMensalidadesAlteradas.length > 0) rotasTocadas.push('mensalidades');
            if (qtdRepasses > 0) rotasTocadas.push('repasses');

            if (rotasTocadas.length > 0) {
                await saveAll(true, null, rotasTocadas, {
                    mensalidades: idsMensalidadesAlteradas,
                });
            }

            // v1.17.0 (Fase 1 do wrapper de escrita) — emite mesmo quando
            // rotasTocadas ficou vazia: gravarFingerprintsExtratoSupabase()
            // e fn_conciliacao_aplicar() (acima) já escreveram no banco
            // nesse caso também (fingerprints + o que o motor de regras
            // resolveu sozinho). Ver changelog do topo.
            emitirEscrita('conciliacao', { acao: 'importar', qtdConciliados, qtdRepasses, qtdPendencias });

            // v1.28.0 (UXR-30) — o resumo que era diálogo nativo vira Sheet de leitura (rzAviso).
            const tratadosMotor = resumoMotor.reduce((t, r) => t + (r.quantidade || 0), 0);
            rzAviso({
                titulo: String(tituloResumo || 'Importação concluída').replace(/^[^A-Za-zÀ-ú]+/, '').replace(/!$/, ''),
                linhas: [
                    ...avisos, // v1.116.0 — conferência do saldo e falta de pagador (só na importação)
                    `${qtdConciliados} recebimento(s) conciliado(s) automaticamente.`,
                    `${qtdRepasses} retirada(s) de sócio lançada(s).`,
                    tratadosMotor > 0 ? `${tratadosMotor} linha(s) tratada(s) sozinha(s) pelas regras (rendimento, tarifa, administradora…).` : '',
                    `${qtdPendencias} item(ns) precisam da sua revisão em Conciliação.`,
                    qtdConferir > 0 ? `${qtdConferir} deles caíram num mês que já está pago por outra baixa — confira qual mês cada um quita.` : '',
                    qtdIgnorados > 0 ? `${qtdIgnorados} lançamento(s) sem ação automática — confira em Conciliação.` : '',
                    qtdJaProcessadas > 0 ? `${qtdJaProcessadas} transação(ões) já estava(m) conciliada(s) antes — nada novo feito.` : '',
                    qtdEnriquecidas > 0 ? `${qtdEnriquecidas} linha(s) que já estavam no Raiz sem pagador ganharam o nome e o CPF/CNPJ deste extrato.` : '',
                ],
            });

            if (document.getElementById('conc-uni-lista')) await carregarConciliacaoUnificada();

        }

        // v1.178.2 — retirada do painel de Pendências legado: reprocessar
        // buscava pendências em pendenciasExtrato (agora congelado, só
        // dados históricos) — fonte trocada pra extrato_fingerprints
        // (status_conciliacao='pendente'), a mesma que a Conciliação usa.
        // Reconstrói e passa pelo MESMO pipeline de sempre
        // (conciliarTransacoes → conciliarRecebimento →
        // fn_classificar_pagamento_contrato) — idempotente por natureza (a
        // chave é a mesma, o trigger de banco ignora o insert duplicado do
        // fingerprint, só a reclassificação roda de novo). conciliarTransacoes
        // já chama fn_conciliacao_aplicar no fim (Etapa 8) — saída pendente
        // (que este reprocessamento não tenta re-casar sozinho) também ganha
        // uma chance pelo motor novo de graça.
        // v1.178.9 — achado do Nicola: Importar + Reprocessar viraram 1
        // botão só, que abre este menu com as duas opções (antes eram um
        // card cheio + um link separado, ocupando 2 blocos no topo da aba).
        // v1.28.0 — o menu "Importar" fundiu-se no "Lançar" do "+" (UXR-12).
        export function abrirAcoesImportarConciliacao() { abrirLancarFinanceiro('conciliacao'); }

        export async function reprocessarConciliacaoPendente() {

            const { data: pendentesFp, error: erroFp } = await dbAuth.from('extrato_fingerprints')
                .select('id, data, valor, razao_social, documento_original, descricao_original')
                .eq('cliente_id', CLIENTE_ID_SUPABASE).eq('status_conciliacao', 'pendente').eq('direcao', 'entrada');

            if (erroFp) { mostrarToast('Erro ao buscar pendências: ' + erroFp.message, 'danger'); return; }

            if (!pendentesFp || pendentesFp.length === 0) {

                rzToast('Nada pendente para reprocessar.', { tipo: 'info' });

                return;

            }

            if (!await rzConfirmar({ titulo: 'Reprocessar pendências', impacto: `${pendentesFp.length} entrada(s) pendente(s). A Raiz tenta achar contrato e recebimento de novo para cada uma.`, rotuloConfirmar: 'Reprocessar' })) return;

            // v1.87.0 (P3) — progresso por etapas aberto pela própria conciliação (antes: "Reprocessando…" parado)
            const transacoesReconstituidas = pendentesFp.map(p => ({

                dataISO: p.data, valor: Math.abs(parseFloat(p.valor)),

                razaoSocial: p.razao_social || '', documento: p.documento_original || '', descricao: (p.descricao_original || '').toUpperCase()

            }));

            await conciliarTransacoes(transacoesReconstituidas, '🔄 Reprocessamento concluído!', 'Itaú', { titulo: 'Reprocessando a conciliação' });

        }

        // v1.178.2 — painel de Pendências legado retirado (achado do
        // Nicola testando no celular; migração conferida em banco antes de
        // tirar: as 30 pendências reais da Rumo já tinham fingerprint
        // correspondente, 2 corrigidas por dessincronia, 28 seguem
        // 'pendente' e já visíveis/acionáveis na Conciliação nova — nenhum
        // dado perdido). Removidas: renderPendenciasExtrato,
        // alternarGrupoPendencias, vincularPendenciaExtrato,
        // confirmarPendenciaDupla, descartarPendenciaExtrato,
        // gruposPendenciasAbertos. "Confirmação dupla" (1 pagamento cobrindo
        // 2 meses) fica no backlog — pedido explícito do Nicola (incomum;
        // nenhum caso real achado na base da Rumo ao investigar).


        // v1.177.0 — alternarPainelGerarMes() removida (Etapa 7 — painel
        // "Gerar mês" não existe mais, ver comentário em gerarMensalidades).
        // alternarPainelConciliacao() também removida (Etapa 7/8) —
        // "painel-conciliacao-wrapper" virou a aba própria tab-conciliacao,
        // sempre visível quando a aba está ativa; montarAbaFinanceiro()
        // já chama carregarConciliacaoUnificada()/renderPendenciasExtrato()
        // direto ao entrar na aba.

        // ============================================================================
        // v1.X — Módulo Apoio ao Contador, Etapa 2B: CONCILIAÇÃO UNIFICADA
        // (protótipo Tudo/Entradas/Saídas aprovado pelo Nicola, 10/09/2026).
        // Lê extrato_fingerprints direto (fonte única desde a Etapa 1/2B — a
        // importação já espelha o resultado da entrada aqui, e a saída nasce
        // aqui). Entrada pendente continua sendo tratada pelo painel de
        // Pendências de sempre (não reimplementado); aqui a ação de entrada
        // pendente só aponta pra lá. Saída usa as RPCs da Etapa 2A
        // inteiras: fn_extrato_sugerir_destino/vincular_saida/criar_saida/
        // marcar_nao_controlado/estornar_vinculo.
        // ============================================================================
        let conciliacaoUniCache = [];
        let conciliacaoUniSegmento = 'tudo'; // só o <select> "Tipo" do modal Buscar/Filtrar usa isso agora (Entrega F.4 — chip de segmento saiu da tela)
        let despesaOrigemFingerprintId = null; // v2 — setado quando "Nova despesa" é aberta a partir da conciliação; salvarDespesa() usa isso pra vincular o fingerprint de volta

        // v1.5.0 (Etapa 7/8 da conciliação) — a função que morava aqui
        // (ressincronizarFingerprintAposEstorno) fazia, na mão, exatamente o
        // que fn_mensalidade_espelha_fingerprint/fn_lancamento_espelha_fingerprint
        // (triggers de banco, Etapa 3 do plano) agora fazem sozinhos sempre
        // que o status sai de 'pago' — inclusive limpando regra_codigo, que
        // esta função não fazia. Fica só o refresh da tela, se estiver aberta.
        async function atualizarConciliacaoSeAberta() {
            if (document.getElementById('conc-uni-lista')) await carregarConciliacaoUnificada();
        }

        // v1.6.0 — Etapa 8: sugestões em lote (fn_conciliacao_sugestoes, 1
        // chamada só pra lista inteira) — antes cada linha só buscava
        // sugestão no toque (fn_extrato_sugerir_destino/recebimento,
        // continuam existindo, usadas no fallback de toque em
        // abrirAcoesConciliacaoLinha). Mapa por fingerprint_id.
        let conciliacaoUniSugestoes = {};

        // Entrega F.4 (21/09/2026, pedido explícito) — a lista de Conciliação
        // deixou de trazer os últimos 200 lançamentos de qualquer mês: agora
        // segue a MESMA competência do card do topo (financeiroCompetenciaAtual)
        // e só traz o que ainda precisa de atenção (pendente/não controlado —
        // igual escopo de fn_financeiro_totalizador_fechamento, mesmo campo
        // `data` usado lá). O que já foi conciliado/baixado aparece em
        // Recebimentos/Saídas (mensalidade paga/lançamento realizado), não
        // mais aqui — ver renderMensalidades/renderSaidas.
        export async function carregarConciliacaoUnificada() {
            const lista = document.getElementById('conc-uni-lista');
            if (!lista) return;
            lista.innerHTML = `<p class="text-xs text-center py-3" style="color:var(--sage)">Carregando…</p>`;
            await carregarRegrasConciliacao(); // v1.29.0 (RF-09)
            try {
                const comp = financeiroCompetenciaAtual || financeiroCompetenciaHojeISO();
                const [ano, mes] = comp.split('-').map(Number);
                const inicioMes = `${ano}-${String(mes).padStart(2, '0')}-01`;
                const fimMes = `${mes === 12 ? ano + 1 : ano}-${String(mes === 12 ? 1 : mes + 1).padStart(2, '0')}-01`;
                const { data, error } = await dbAuth.from('extrato_fingerprints')
                    .select('id, data, valor, direcao, razao_social, documento_original, descricao_original, status_conciliacao, destino_tipo, destino_id, observacao_usuario, chave, regra_codigo')
                    .eq('cliente_id', CLIENTE_ID_SUPABASE)
                    .in('status_conciliacao', ['pendente', 'nao_controlado', 'conciliado']) // v1.97.0 — conciliadas também: anel e Desfazer das pilhas
                    .gte('data', inicioMes).lt('data', fimMes)
                    .order('data', { ascending: false });
                if (error) throw error;
                conciliacaoUniCache = data || [];

                conciliacaoUniSugestoes = {};
                try {
                    const { data: sugestoes, error: erroSug } = await dbAuth.rpc('fn_conciliacao_sugestoes', { p_cliente_id: CLIENTE_ID_SUPABASE, p_ids: null });
                    if (!erroSug) (sugestoes || []).forEach(s => { if (s.regra_codigo) conciliacaoUniSugestoes[s.fingerprint_id] = s; });
                } catch (eSug) { /* sem sugestão em lote — linha cai no fluxo de toque de sempre, não bloqueia a lista */ }

                renderConciliacaoUnificada();
                conciliacaoDuplicidadesCarregar(); // v1.109.0 (a7b62194) — não espera: a lista já está na tela
            } catch (err) {
                lista.innerHTML = `<p class="text-xs text-center py-3" style="color:var(--wine)">Não consegui carregar: ${err.message}</p>`;
            }
        }

        // v1.179.0 — achado do Nicola: lupa de filtro na Conciliação.
        export function abrirBuscaConciliacao() {
            document.getElementById('conc-busca-tipo').value = conciliacaoUniSegmento;
            atualizarCamposTipoConciliacao();
            popularFiltrosConciliacao();
            document.getElementById('modal-busca-conciliacao')?.classList.remove('hidden');
        }
        export function fecharBuscaConciliacao() {
            document.getElementById('modal-busca-conciliacao')?.classList.add('hidden');
        }
        export function limparBuscaConciliacao() {
            document.getElementById('conc-busca-texto').value = '';
            document.getElementById('conc-busca-tipo').value = 'tudo';
            document.getElementById('conc-filtro-locatario').value = 'todos';
            document.getElementById('conc-filtro-empreendimento').value = 'todos';
            document.getElementById('conc-filtro-categoria').value = 'todos';
            document.getElementById('conc-filtro-ativo').value = 'todos';
            document.getElementById('conc-filtro-fornecedor').value = 'todos';
            filtrarConciliacaoSegmento('tudo');
            atualizarCamposTipoConciliacao();
        }
        // Mostra só o grupo de campos que faz sentido pro tipo escolhido —
        // esses filtros pressupõem já saber a direção (Entrada usa os campos
        // de Recebimentos; Saída, os de Saídas).
        export function atualizarCamposTipoConciliacao() {
            const tipo = document.getElementById('conc-busca-tipo')?.value || 'tudo';
            document.getElementById('conc-campos-entrada')?.classList.toggle('hidden', tipo !== 'entrada');
            document.getElementById('conc-campos-saida')?.classList.toggle('hidden', tipo !== 'saida');
        }
        // Preenche os selects a partir dos contratos/lançamentos já
        // carregados — mesma fonte que Recebimentos/Saídas usam.
        function popularFiltrosConciliacao() {
            const selLoc = document.getElementById('conc-filtro-locatario');
            const selEmp = document.getElementById('conc-filtro-empreendimento');
            const selAtivo = document.getElementById('conc-filtro-ativo');
            const selForn = document.getElementById('conc-filtro-fornecedor');
            if (!selLoc) return;
            const locatarios = [...new Set(contratos.map(c => c.locatario).filter(Boolean))].sort();
            const vLoc = selLoc.value;
            selLoc.innerHTML = '<option value="todos">Todos</option>' + locatarios.map(l => `<option value="${escapeHtmlSaidas(l)}">${escapeHtmlSaidas(l)}</option>`).join('');
            selLoc.value = locatarios.includes(vLoc) ? vLoc : 'todos';

            const empreendimentos = [...new Set(imoveis.map(i => i.empreendimento).filter(Boolean))].sort();
            const vEmp = selEmp.value;
            selEmp.innerHTML = '<option value="todos">Todos</option>' + empreendimentos.map(e => `<option value="${escapeHtmlSaidas(e)}">${escapeHtmlSaidas(e)}</option>`).join('');
            selEmp.value = empreendimentos.includes(vEmp) ? vEmp : 'todos';

            const ativosUsados = [...new Map(lancamentos.filter(d => d.ativoId).map(d => [d.ativoId, d.ativoNome])).entries()];
            const vAtivo = selAtivo.value;
            selAtivo.innerHTML = '<option value="todos">Todos</option>' + ativosUsados.map(([id, nome]) => `<option value="${id}">${escapeHtmlSaidas(nome)}</option>`).join('');
            selAtivo.value = ativosUsados.some(([id]) => id === vAtivo) ? vAtivo : 'todos';

            const fornecedoresUsados = [...new Map(lancamentos.filter(d => d.parteId).map(d => [d.parteId, d.parteNome])).entries()];
            const vForn = selForn.value;
            selForn.innerHTML = '<option value="todos">Todos</option>' + fornecedoresUsados.map(([id, nome]) => `<option value="${id}">${escapeHtmlSaidas(nome)}</option>`).join('');
            selForn.value = fornecedoresUsados.some(([id]) => id === vForn) ? vForn : 'todos';
        }

        // Entrega F.4 (21/09/2026) — o segmento Tudo/Entradas/Saídas
        // (#conc-uni-seg) saiu da tela; esta função continua existindo só
        // pelo <select> "Tipo" do modal Buscar/Filtrar (conc-busca-tipo),
        // que ainda decide quais campos condicionais mostrar
        // (atualizarCamposTipoConciliacao) e filtra por direção.
        export function filtrarConciliacaoSegmento(seg) {
            conciliacaoUniSegmento = seg;
            renderConciliacaoUnificada();
        }

        // filtrarConciliacaoChip() removida (Entrega F.4) — os chips de
        // status (Todos/Pendentes/Conciliados/Não controlado) saíram da
        // tela: a lista já só traz pendente+não controlado (ver
        // carregarConciliacaoUnificada), não tem mais o que filtrar por chip.

        // v1.6.3 — Etapa 8, pedido explícito do Nicola testando no celular
        // ("o que significa pendente?"): legenda dos 4 status/chips, num
        // sheet em vez de texto sempre visível (economiza espaço).
        export function explicarStatusConciliacao() { rzAjuda('explicar', 'faq.i_20'); }

        // v1.6.0 — Etapa 8: chip "automaticas" é derivado (conciliado +
        // regra_codigo preenchido), não um valor de status_conciliacao
        // direto — cobre tanto o motor novo quanto R03/R06 (motor atual +
        // espelho, Etapa 3), que também gravam regra_codigo.
        // v1.29.0 (RF-09, demanda 4a369778, d9937a2b) — nome e categoria das
        // regras deixam de ser listas fixas aqui: vêm de conciliacao_regras
        // (CAN-03). Nome = coluna `nome` (a da empresa vence a da plataforma);
        // categoria sugerida = acao_params.categoria (preenchido nas regras
        // R08/R09/R10/R13/R14/R15 da plataforma, migration
        // conciliacao_regras_categoria_param). Antes de carregar, mostra o código.
        let regrasConcCache = null;
        async function carregarRegrasConciliacao() {
            if (regrasConcCache) return regrasConcCache;
            const mapa = {};
            try {
                const { data, error } = await dbAuth.from('conciliacao_regras')
                    .select('codigo, nome, acao_params, cliente_id, versao').eq('ativa', true)
                    .or(`cliente_id.is.null,cliente_id.eq.${CLIENTE_ID_SUPABASE}`);
                if (error) throw error;
                (data || []).sort((a, b) => (a.cliente_id ? 1 : 0) - (b.cliente_id ? 1 : 0) || (a.versao || 0) - (b.versao || 0)).forEach(r => {
                    const atual = mapa[r.codigo] || {};
                    mapa[r.codigo] = { nome: r.nome || atual.nome, categoria: r.acao_params?.categoria || atual.categoria || null };
                });
                regrasConcCache = mapa;
            } catch (e) { console.warn('[financeiro] regras de conciliação:', e.message); }
            return mapa;
        }
        const CERTEZA_TOTAL = { CT01: 'Certeza total', CT02: 'Certeza total', PARC: 'Mesma classificação da parcela anterior da compra' };
        function nomeRegraConc(codigo) {
            if (!codigo) return '';
            return regrasConcCache?.[codigo]?.nome || CERTEZA_TOTAL[codigo] || codigo;
        }
        function categoriaRegraConc(codigo) { return regrasConcCache?.[codigo]?.categoria || 'outro'; }

        // v1.6.3 — Etapa 8, achado do Nicola: razão social de saída/entrada
        // vem do banco já com o tipo de transação embutido na frente
        // ("SAÍDA BOLETO PAGO CONDOMINIO - CONDOMINIO EDIFICIO..."),
        // redundante com o segmento Entradas/Saídas que já mostra a direção.
        // Limpa só na EXIBIÇÃO (não mexe no dado gravado). Padrão real do
        // extrato Itaú: o trecho depois do ÚLTIMO " - " é o nome completo
        // do favorecido/pagador — o que vem antes é histórico do banco
        // (tipo de transação), sem valor de identificação, descartado
        // aqui. Sem "- " (rendimento/tarifa, sem contraparte de verdade),
        // só tira o prefixo de direção. Tipo (boleto/PIX/TED) não é
        // mostrado à parte — decisão do Nicola, "ou não trazer".
        // v1.116.0 (demanda 6a3e6679) — rótulo da linha do extrato: o nome de quem pagou; sem ele, o histórico do banco
        // ("SISPAG CONSORCIO MIRANTE...", "PIX TRANSF MARIA T30/11") em vez de "—". Com nome, é exatamente o rótulo de antes.
        function rotuloLinhaExtrato(f, padrao) {
            if (f?.razao_social) return limparRotuloConciliacao(f.razao_social);
            const h = String(f?.descricao_original || '').trim();
            return h || padrao || '—'; // histórico como o banco escreveu, para bater com o extrato
        }

        function limparRotuloConciliacao(razaoSocial) {
            if (!razaoSocial) return '—';
            const partes = razaoSocial.split(' - ');
            if (partes.length >= 2) return partes[partes.length - 1].trim() || razaoSocial;
            let texto = razaoSocial.replace(/^(SAÍDA|ENTRADA)\s+/i, '');
            // v1.6.4 — Etapa 8, achado do Nicola: sem " - " ainda sobrava
            // "PIX TRANSF"/"TED" e a referência do banco antes do nome
            // ("TED 033.0944.HWN ENGENHARIA LTDA" continuava quase inteiro).
            texto = texto.replace(/^(PIX\s+TRANSF\.?|PIX\s+ENVIADO|PIX\s+RECEBIDO|TED|DOC|BOLETO\s+PAGO)\s+/i, '');
            // Referência numérica do banco ("033.0944.") ou nome truncado +
            // data ("ADRIANO09/07 ") logo no início — tira só se sobrar algo
            // depois, nunca esvazia o texto.
            let semRef = texto.replace(/^[\d.]+\s*/, '');
            semRef = semRef.replace(/^[A-Z]+\d{2}\/\d{2}\s+/i, '');
            return (semRef.trim() || texto.trim() || razaoSocial);
        }

        // v1.6.5 — agrupamento por competência (alternarGrupoConciliacao)
        // REMOVIDO na Entrega F.4 (21/09/2026, pedido explícito — "perder o
        // agrupamento de competencia"): a lista já é 1 competência só (a do
        // card do topo), não tem mais o que agrupar/expandir por mês.

        // Uma linha (as 3 variações — automática, com sugestão, ou simples)
        // — extraída da função de render pra poder ser reusada por grupo.
        // Entrega F.4 (21/09/2026, pedido explícito) — reescrita: a lista já
        // chega do banco escopada à competência do card do topo e só com
        // pendente/não controlado (carregarConciliacaoUnificada); esta
        // função ficou só com os filtros de busca (texto/locatário/
        // empreendimento/categoria/ativo/fornecedor) e virou lista FLAT —
        // sem agrupar por competência (só sobra 1 mês) e sem chip de status
        // (só sobram 2 status possíveis, ambos sempre visíveis). O hero
        // "Conciliação do período" saiu (ver index.html) — quem resume agora
        // são os 4 KPIs do chip Fechamento (fin-kpi-fech-*, js/fechamento.js
        // fechamentoAtualizarKpis), nunca somados aqui no cliente.
        // v1.89.0 (D) — ação "Aceitar sugestão · N%" do menu da linha, com o efeito escrito; null quando não há o que aceitar
        // com segurança (aí o menu mostra só as alternativas, e o cartão do topo explica a leitura).
        function conciliacaoAcaoAceitar(f, sug) {
            if (!sug) return null;
            const pct = Math.round(sug.confianca || 0);
            const titulo = `Aceitar sugestão · ${pct}%`;
            const ir = () => confirmarSugestaoConciliacao(f.id);
            if (sug.acao === 'dar_baixa' && sug.destino_tipo === 'mensalidade' && sug.destino_id) {
                const m = mensalidades.find(x => x.id === sug.destino_id);
                const con = m ? contratos.find(c => c.id === m.contratoId) : null;
                return { icone: 'sparkles', tipo: 'ia', titulo, sub: `Dá baixa no aluguel ${m?.referencia || ''}${con ? ' de ' + con.locatario : ''}`, aoTocar: ir };
            }
            if (sug.acao === 'ligar_baixa_atualizar') { // v1.98.0
                const r = conciliacaoRecebimentoResumo(sug.destino_id);
                return { icone: 'sparkles', tipo: 'ia', titulo: `Ligar à baixa de ${r?.referencia || 'o mês'} · ${pct}%`, sub: 'Mostra o antes e o depois do recebimento (data e valor do extrato)', aoTocar: () => abrirLigarBaixaConciliacao(f, sug) };
            }
            if (sug.acao === 'dar_baixa_multipla' && Array.isArray(sug.candidatos) && sug.candidatos.length > 1) { // v1.111.0 (955d2336)
                const refs = sug.candidatos.map(id => mensalidades.find(x => x.id === id)?.referencia).filter(Boolean).join(' e ');
                return { icone: 'split', tipo: 'ia', titulo: `Dividir em ${sug.candidatos.length} meses · ${pct}%`, sub: refs ? `Abre a divisão com ${refs}` : 'Abre a divisão já preenchida',
                         aoTocar: () => abrirDividirRecebimento(f.id, { mensalidades: sug.candidatos }) };
            }
            if (sug.acao === 'ligar_baixa') {
                const m = mensalidades.find(x => x.id === sug.destino_id);
                return { icone: 'sparkles', tipo: 'ia', titulo, sub: `Liga esta linha à baixa já feita de ${m?.referencia || 'o mês'} (a baixa não muda)`, aoTocar: ir };
            }
            if (sug.acao === 'vincular_saida_prevista' && sug.destino_id) {
                const l = lancamentos.find(x => x.id === sug.destino_id);
                return { icone: 'sparkles', tipo: 'ia', titulo, sub: `Liga à despesa prevista ${l?.descricao || ''}`.trim(), aoTocar: ir };
            }
            if (sug.acao === 'nao_controlar') return { icone: 'sparkles', tipo: 'ia', titulo, sub: 'Marca como não controlado', aoTocar: ir };
            if (sug.acao === 'conciliar_holerite') return { icone: 'receipt', tipo: 'ia', titulo, sub: 'Concilia o holerite: salário e descontos ficam recebidos', aoTocar: ir }; // v1.121.0 (HL01)
            if (sug.acao === 'sugerir_categoria') {
                const cat = categoriaRegraConc(sug.regra_codigo);
                const nomeCat = (typeof categoriaDoCatalogo === 'function' && categoriaDoCatalogo(cat)?.nome) || cat;
                return { icone: 'sparkles', tipo: 'ia', titulo,
                    sub: f.direcao === 'entrada' ? `Abre "Lançar entrada" já em ${nomeCat}` : (cat === 'tributo' ? 'Abre a despesa para dizer qual tributo' : `Cria despesa "${nomeCat}" ligada a esta linha`), aoTocar: ir };
            }
            if (sug.modo === 'automatico' && sug.acao === 'pagar_fatura') return { icone: 'sparkles', tipo: 'ia', titulo, sub: 'Paga a fatura do cartão', aoTocar: ir };
            if (sug.modo === 'automatico' && sug.acao === 'criar_saida_categoria') // v1.93.0 — "Sempre fazer assim" (R12)
                return { icone: 'sparkles', tipo: 'ia', titulo, sub: `Lança despesa paga de R$ ${fmtBR(Math.abs(parseFloat(f.valor)) || 0)} em ${formatarDataBR(f.data)}, na categoria da regra`, aoTocar: ir }; // v1.94.0
            return null;
        }

        // v1.89.0 (D) — cartão "O que o Raiz leu" no topo do menu da linha
        function conciliacaoCartaoLido(f, sug) {
            const e = escapeHtmlSaidas;
            const dig = String(f.documento_original || '').replace(/\D/g, '');
            const doc = dig.length === 14 ? dig.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
                : dig.length === 11 ? dig.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4') : '';
            const linhas = [['Extrato', `${formatarDataBR(f.data)} · ${f.direcao === 'entrada' ? '+' : '−'} R$ ${fmtBR(Math.abs(parseFloat(f.valor)) || 0)}`],
                ['Nome no banco', f.razao_social || '—']];
            if (doc) linhas.push([dig.length === 14 ? 'CNPJ' : 'CPF', doc]);
            if (f.descricao_original) linhas.push(['Histórico', f.descricao_original]);
            if (sug?.destino_tipo === 'mensalidade' && sug.destino_id) {
                const m = mensalidades.find(x => x.id === sug.destino_id);
                const con = m ? contratos.find(c => c.id === m.contratoId) : null;
                if (con) linhas.push(['Contrato', [con.locatario, conciliacaoAtivoDaSugestao(sug), 'R$ ' + fmtBR(Number(con.valor) || 0), con.vencimentoDia ? 'dia ' + con.vencimentoDia : ''].filter(Boolean).join(' · ')]);
                if (m) linhas.push(['Mês lido', `${m.referencia} · ${m.status === 'Pago' ? 'já pago' : 'em aberto'}`, m.status === 'Pago' ? m.id : null]); // v1.91.0 — 3º item: preencher quem baixou
            }
            if (sug) linhas.push([`Raiz IA · ${Math.round(sug.confianca || 0)}%`, sug.detalhe || nomeRegraConc(sug.regra_codigo)]);
            else linhas.push(['Raiz IA', 'Sem sugestão — escolha abaixo']);
            return `<div class="rz-card" style="margin-bottom:12px"><div class="rz-kv">${linhas.map(([r, v, menId]) =>
                `<div class="rz-full"><small>${e(r)}</small><b style="font-weight:500;font-size:var(--fs-sec,12.5px)"${menId ? ` data-conc-quem="${menId}"` : ''}>${e(v)}</b></div>`).join('')}</div></div>`;
        }

        // v1.92.0 — sugere gravar no cadastro o CPF/CNPJ que veio no extrato, quando o cadastro ligado está sem documento.
        // Alvo 1: contrato da sugestão (aluguel) sem documento. Alvo 2: pessoa (partes) com o mesmo nome, sem documento, e
        // nenhuma outra pessoa da empresa já com esse documento. Só grava com o toque.
        async function conciliacaoSugerirDocumento(el, f, sug) {
            const dig = String(f.documento_original || '').replace(/\D/g, '');
            if (!(dig.length === 11 || dig.length === 14)) return;
            const tipo = dig.length === 11 ? 'CPF' : 'CNPJ';
            const fmt = dig.length === 14 ? dig.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
                : dig.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
            const norm = (t) => ' ' + String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()
                .replace(/[^A-Z0-9 ]/g, ' ') + ' ';
            const limpo = (t) => norm(t).replace(/ (DA|DE|DO|DAS|DOS|E)(?= )/g, ' ').replace(/\s+/g, ' ').trim();
            let alvo = null;
            if (sug?.destino_tipo === 'mensalidade' && sug.destino_id) {
                const m = mensalidades.find(x => x.id === sug.destino_id);
                const con = m ? contratos.find(c => c.id === m.contratoId) : null;
                if (con && !String(con.cpf || '').replace(/\D/g, '')) alvo = { tipo: 'contrato', id: con.id, nome: con.locatario, con };
            }
            if (!alvo && f.razao_social) {
                try {
                    const { data } = await dbAuth.from('partes').select('id, nome, documento').eq('cliente_id', CLIENTE_ID_SUPABASE);
                    const todas = data || [];
                    const jaTem = todas.some(p => String(p.documento || '').replace(/\D/g, '') === dig);
                    const alvoNome = limpo(limparRotuloConciliacao(f.razao_social));
                    const iguais = todas.filter(p => !String(p.documento || '').replace(/\D/g, '') && limpo(p.nome) === alvoNome);
                    if (!jaTem && iguais.length === 1) alvo = { tipo: 'parte', id: iguais[0].id, nome: iguais[0].nome };
                } catch (e) { return; }
            }
            if (!alvo || !el.isConnected) return;
            const e = escapeHtmlSaidas;
            el.querySelector('.rz-card')?.insertAdjacentHTML('beforeend',
                `<button type="button" class="rz-btn rz-btn-2" data-conc-doc style="margin-top:10px;width:100%">Salvar ${tipo} ${e(fmt)} no ${alvo.tipo === 'contrato' ? 'contrato' : 'cadastro'} de ${e(alvo.nome)}</button>`);
            el.querySelector('[data-conc-doc]')?.addEventListener('click', async (ev) => {
                const b = ev.currentTarget; b.disabled = true;
                try {
                    if (alvo.tipo === 'contrato') {
                        const { error } = await dbAuth.from('contratos').update({ documento: fmt, cpf: fmt, doc_tipo: tipo }).eq('id', alvo.id);
                        if (error) throw error;
                        alvo.con.cpf = fmt;
                    } else {
                        const { error } = await dbAuth.from('partes').update({ documento: dig, doc_tipo: tipo }).eq('id', alvo.id);
                        if (error) throw error;
                    }
                    if (typeof registrarLog === 'function') registrarLog(alvo.tipo === 'contrato' ? 'contratos.editar' : 'partes.editar', { id: alvo.id, campo: 'documento', origem: 'conciliacao', fingerprintId: f.id });
                    b.textContent = `${tipo} salvo no cadastro de ${alvo.nome}`;
                    rzToast(`${tipo} salvo no cadastro de ${alvo.nome}.`);
                } catch (err) {
                    b.disabled = false;
                    rzToast('Não consegui salvar: ' + (/duplicate|uq_partes_doc/i.test(err.message || '') ? 'já existe outro cadastro com esse documento.' : (err.message || err)), { tipo: 'danger' });
                }
            });
        }

        // v1.94.0 — regra do cliente "Sempre fazer assim" (R12): no cartão "O que o Raiz leu", diz qual é a regra, quem criou e
        // quando, quando ela vale e o que exatamente será criado (o mesmo que fn_extrato_criar_saida grava). A regra que vale é a
        // mesma que o motor escolhe: ativa, da empresa, mesma direção, documento igual pelos números, a mais recente.
        async function conciliacaoPreencherRegraCliente(el, f, sug) {
            if (sug?.regra_codigo !== 'R12') return;
            const dig = String(f.documento_original || '').replace(/\D/g, '');
            if (!dig) return;
            try {
                const { data } = await dbAuth.from('conciliacao_regras').select('nome, modo, acao_params, condicoes, criado_em, criado_por')
                    .eq('cliente_id', CLIENTE_ID_SUPABASE).eq('codigo', 'R12').eq('ativa', true).eq('direcao', f.direcao)
                    .order('criado_em', { ascending: false });
                const regra = (data || []).find(r => (r.condicoes || []).some(c => c.campo === 'documento' && String(c.valor || '').replace(/\D/g, '') === dig));
                if (!regra || !el.isConnected) return;
                let quem = '';
                if (regra.criado_por) {
                    const { data: p } = await dbAuth.from('pessoas').select('nome').eq('id', regra.criado_por).maybeSingle();
                    quem = (p?.nome || '').split(' ')[0];
                }
                const quando = new Date(regra.criado_em);
                const doc = dig.length === 14 ? dig.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
                    : dig.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
                const cat = rotuloCategoriaSaida(regra.acao_params?.categoria || 'outro');
                const valor = 'R$ ' + fmtBR(Math.abs(parseFloat(f.valor)) || 0);
                const mes = String(f.data || '').slice(0, 7).split('-').reverse().join('/');
                const auto = regra.modo === 'automatico';
                const linhas = [
                    ['Regra', `Sua regra "Sempre fazer assim" · ${auto ? 'automática' : 'só sugere'} · criada${quem ? ' por ' + quem : ''} em ${quando.toLocaleDateString('pt-BR')} às ${quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`],
                    ['Quando vale', `Toda ${f.direcao === 'entrada' ? 'entrada' : 'saída'} com ${dig.length === 14 ? 'CNPJ' : 'CPF'} ${doc}, de qualquer valor.${auto ? ' No "Reprocessar pendências", as linhas iguais são lançadas sozinhas.' : ''}`],
                    ['O que cria', `Despesa paga em ${cat} · ${valor} · paga em ${formatarDataBR(f.data)} · competência ${mes} · descrição "${limparRotuloConciliacao(f.razao_social)}", ligada a esta linha. Sem imóvel, contrato ou pessoa: dá para completar depois em Saídas.`],
                ];
                const e = escapeHtmlSaidas;
                const kv = el.querySelector('.rz-card .rz-kv');
                kv?.lastElementChild?.remove(); // a linha genérica "Raiz IA · 90% · Regra criada pelo cliente…" dá lugar ao detalhe
                kv?.insertAdjacentHTML('beforeend', `<div class="rz-full"><small>Raiz IA · ${Math.round(sug.confianca || 0)}%</small><b style="font-weight:500;font-size:var(--fs-sec,12.5px)">Segue a sua regra</b></div>`
                    + linhas.map(([r, v]) => `<div class="rz-full"><small>${e(r)}</small><b style="font-weight:500;font-size:var(--fs-sec,12.5px)">${e(v)}</b></div>`).join(''));
            } catch (err) { /* fica o texto curto */ }
        }

        // v1.91.0 — quem deu a baixa do aluguel e quando (registro de ações mensal.baixar; o mais recente vale)
        async function conciliacaoPreencherQuemBaixou(el) {
            const alvo = el?.querySelector('[data-conc-quem]');
            if (!alvo) return;
            const menId = alvo.dataset.concQuem;
            const m = mensalidades.find(x => x.id === menId);
            const dt = (iso) => iso ? new Date(iso).toLocaleDateString('pt-BR') : '';
            let texto = `${m?.referencia || ''} · já pago`;
            try {
                const { data } = await dbAuth.from('log_acessos').select('acao, detalhe, criado_em, pessoas(nome)')
                    .eq('cliente_id', CLIENTE_ID_SUPABASE).eq('acao', 'mensal.baixar').eq('detalhe->>mensalidadeId', menId)
                    .order('criado_em', { ascending: false }).limit(1);
                const r = (data || [])[0];
                if (r) {
                    const d = r.detalhe || {}, nome = (r.pessoas?.nome || '').split(' ')[0];
                    const bot = d.canal === 'bot' || /whats|bot/i.test(String(d.via || '') + String(d.banco || ''));
                    const como = bot ? 'pelo robô do WhatsApp'
                        : d.via === 'conciliacao_automatica' ? `conciliação automática pelo app${nome ? ' (' + nome + ')' : ''}`
                        : `baixa manual${nome ? ' por ' + nome : ''}`;
                    texto += ` · ${como} em ${dt(r.criado_em)}`;
                } else {
                    texto += ' · sem registro de quem baixou';
                }
                if (m?.dataPgto) texto += ` · data do pagamento informada: ${m.dataPgto}`;
            } catch (e) { /* fica o texto curto */ }
            alvo.textContent = texto;
        }

        // v1.89.0 (5eb9e2cf) — "Lançar entrada" a partir da linha do extrato (aporte de sócio, venda, outra receita)
        async function conciliacaoLancarEntrada(f, categoria) {
            let parteId = null;
            const dig = String(f.documento_original || '').replace(/\D/g, '');
            if (dig) {
                try {
                    const { data } = await dbAuth.from('partes').select('id, documento').eq('cliente_id', CLIENTE_ID_SUPABASE).not('documento', 'is', null);
                    parteId = (data || []).find(p => String(p.documento).replace(/\D/g, '') === dig)?.id || null;
                } catch (e) { parteId = null; }
            }
            return abrirReceitaAvulsa({ fingerprintId: f.id, parteId, valor: Math.abs(parseFloat(f.valor)), data: f.data,
                descricao: rotuloLinhaExtrato(f, 'Entrada do extrato'), categoria: categoria || undefined });
        }

        // v1.88.0 (item C) — o que foi lido, em até 3 linhas: extrato (data · CPF/CNPJ · histórico), contrato (locatário · bem ·
        // aluguel · dia) quando a sugestão aponta para um aluguel, e a leitura do motor. Cada <span> já é uma linha com reticências.
        function conciliacaoLinhasLidas(f, sug) {
            const esc = escapeHtmlSaidas;
            const dig = String(f.documento_original || '').replace(/\D/g, '');
            const doc = dig.length === 14 ? dig.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
                : dig.length === 11 ? dig.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4') : '';
            const hist = String(f.descricao_original || '').trim();
            const extrato = ['Extrato ' + formatarDataBR(f.data), doc ? (dig.length === 14 ? 'CNPJ ' : 'CPF ') + doc : '', hist].filter(Boolean).join(' · ');
            let contrato = '';
            if (sug?.destino_tipo === 'mensalidade' && sug.destino_id) {
                const m = mensalidades.find(x => x.id === sug.destino_id);
                const con = m ? contratos.find(c => c.id === m.contratoId) : null;
                if (con) {
                    const bem = conciliacaoAtivoDaSugestao(sug);
                    contrato = ['Contrato: ' + (con.locatario || '—'), bem, 'R$ ' + fmtBR(Number(con.valor) || 0),
                        con.vencimentoDia ? 'dia ' + con.vencimentoDia : ''].filter(Boolean).join(' · ');
                }
            } else {
                const bem = conciliacaoAtivoDaSugestao(sug);
                if (bem) contrato = bem;
            }
            const leitura = sug ? (sug.detalhe || nomeRegraConc(sug.regra_codigo)) : '';
            return `<span>${esc(extrato)}</span>${contrato ? `<span>${esc(contrato)}</span>` : ''}${leitura ? `<span>Parece: ${esc(leitura)}</span>` : ''}`;
        }

        // v1.38.0 — ativo do destino sugerido (despesa prevista ou recebimento do contrato), para "Parece: … · ativo"
        function conciliacaoAtivoDaSugestao(sug) {
            if (!sug?.destino_id) return '';
            if (sug.destino_tipo === 'lancamento') return (lancamentos.find(x => x.id === sug.destino_id)?.ativoNome) || '';
            if (sug.destino_tipo === 'mensalidade') {
                const m = mensalidades.find(x => x.id === sug.destino_id);
                const con = m ? contratos.find(c => c.id === m.contratoId) : null;
                const imo = con ? imoveis.find(i => i.id === con.imovelId) : null;
                return imo ? (imo.empreendimento || imo.enderecoRua || '') : '';
            }
            return '';
        }

        function renderConciliacaoUnificada() {
            const lista = document.getElementById('conc-uni-lista');
            if (!lista) return;

            const termoConc = (document.getElementById('conc-busca-texto')?.value || '').trim().toLowerCase();
            const fLocConc = document.getElementById('conc-filtro-locatario')?.value || 'todos';
            const fEmpConc = document.getElementById('conc-filtro-empreendimento')?.value || 'todos';
            const fCatConc = document.getElementById('conc-filtro-categoria')?.value || 'todos';
            const fAtivoConc = document.getElementById('conc-filtro-ativo')?.value || 'todos';
            const fFornConc = document.getElementById('conc-filtro-fornecedor')?.value || 'todos';

            const filtrados = conciliacaoUniCache.filter(f => {
                if (conciliacaoUniSegmento !== 'tudo' && f.direcao !== conciliacaoUniSegmento) return false;
                if (termoConc && !financeiroTextoBate(termoConc, [f.razao_social, f.descricao, f.descricao_original], f.valor)) return false; // v1.43.0 — + valor
                if ((fLocConc !== 'todos' || fEmpConc !== 'todos') && f.direcao === 'entrada') {
                    const men = f.destino_tipo === 'mensalidade' ? mensalidades.find(m => m.id === f.destino_id) : null;
                    const con = men ? contratos.find(c => c.id === men.contratoId) : null;
                    const imo = con ? imoveis.find(i => i.id === con.imovelId) : null;
                    if (fLocConc !== 'todos' && con?.locatario !== fLocConc) return false;
                    if (fEmpConc !== 'todos' && imo?.empreendimento !== fEmpConc) return false;
                }
                if ((fCatConc !== 'todos' || fAtivoConc !== 'todos' || fFornConc !== 'todos') && f.direcao === 'saida') {
                    const lanc = f.destino_tipo === 'lancamento' ? lancamentos.find(l => l.id === f.destino_id) : null;
                    if (fCatConc !== 'todos' && lanc?.categoria !== fCatConc) return false;
                    if (fAtivoConc !== 'todos' && lanc?.ativoId !== fAtivoConc) return false;
                    if (fFornConc !== 'todos' && lanc?.parteId !== fFornConc) return false;
                }
                return true;
            });

            // Badge do chip Fechamento (financeiroChipsNivelHtml) conta em
            // cima do cache cheio (não do filtrado) — atualiza aqui porque é
            // esta função que dá o "aviso de chegada" dos dados do mês.
            financeiroRedesenharChipsNivel();

            // v1.97.0 (Onda 2) — a aba vira as 4 pilhas (js/conciliacao-pilhas.js). Quem grava continua aqui.
            const compConc = financeiroCompetenciaAtual || financeiroCompetenciaHojeISO();
            conciliacaoPilhasRender({
                el: lista,
                itens: filtrados,
                sugestoes: conciliacaoUniSugestoes,
                rotuloMes: new Date(String(compConc).slice(0, 7) + '-01T12:00:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
                nome: (f) => rotuloLinhaExtrato(f, f.direcao === 'entrada' ? 'Entrada' : 'Saída'),
                nomeRegra: nomeRegraConc,
                elegivel: conciliacaoLoteElegivel,
                efeito: (f, sug) => conciliacaoAcaoAceitar(f, sug)?.sub || '',
                cartaoLido: conciliacaoCartaoLido,
                enriquecer: (el, f, sug) => { if (!el) return; conciliacaoPreencherQuemBaixou(el); conciliacaoSugerirDocumento(el, f, sug); conciliacaoPreencherRegraCliente(el, f, sug); },
                tratarLote: conciliacaoTratarLote,
                estornarLote: conciliacaoEstornarLote,
                aceitarComFormulario: (id) => confirmarSugestaoConciliacao(id),
                recebimento: conciliacaoRecebimentoResumo, // v1.98.0
                ligarBaixa: conciliacaoLigarBaixa,         // v1.98.0
                outra: (id) => abrirAcoesConciliacaoLinha(id),
                dividir: (id, ids) => abrirDividirRecebimento(id, { mensalidades: ids }), // v1.111.0 (955d2336)
            });
        }

        // ===================================================================
        // v1.109.0 (27/11/2026, demanda a7b62194; FICHA_DUPLICIDADE_RECEBIMENTO v1.0.0) — POSSÍVEIS DUPLICIDADES.
        // Bloco no topo da Conciliação (fora das pilhas, num irmão de #conc-uni-lista). Lê fn_recebimento_duplicidades
        // (todas as competências) e cada grupo abre as ações com funções que já existem. Mesmas ações do robô
        // (Tratar processos › Possíveis duplicidades).
        // ===================================================================
        let concDupGrupos = [];
        const CONC_DUP_TIPO = {
            mesma_transacao: 'Mesma linha do extrato em dois meses',
            mesmo_pagamento: 'Dois meses pagos com o mesmo valor',
            baixa_em_lote: 'Vários meses baixados no mesmo dia',
            extrato_duplicado: 'Linha do extrato repetida',
            ja_baixado: 'Pagamento já baixado em outro mês',
        };
        const concDupValor = (v) => 'R$ ' + fmtBR(Math.abs(Number(v)) || 0);
        const concDupData = (d) => d ? formatarDataBR(String(d).slice(0, 10)) : '—';
        async function conciliacaoDuplicidadesCarregar() {
            const lista = document.getElementById('conc-uni-lista');
            if (!lista) return;
            let caixa = document.getElementById('conc-dup');
            if (!caixa) { caixa = document.createElement('div'); caixa.id = 'conc-dup'; lista.parentNode.insertBefore(caixa, lista); }
            try {
                const { data, error } = await dbAuth.rpc('fn_recebimento_duplicidades', { p_cliente_id: CLIENTE_ID_SUPABASE });
                if (error) throw error;
                concDupGrupos = (data && data.grupos) || [];
            } catch (e) { console.warn('[rz] duplicidades', e?.message || e); concDupGrupos = []; }
            if (!concDupGrupos.length) { caixa.innerHTML = ''; return; }
            const e = escapeHtmlSaidas;
            caixa.innerHTML = `<div class="rz-group">Possíveis duplicidades · ${concDupGrupos.length}</div><div class="rz-card rz-list">${concDupGrupos.map((g, i) => {
                const meses = (g.itens || []).map(x => x.ref).filter(Boolean).join(', ');
                return `<div class="rz-row rz-link" role="button" tabindex="0" data-conc-dup="${i}">
                    <div class="rz-ic rz-bad"><svg data-lucide="copy"></svg></div>
                    <div class="rz-tx"><b>${e(g.locatario || limparRotuloConciliacao((g.linhas || [])[0]?.razao_social) || 'Recebimento')}</b><span>${e(CONC_DUP_TIPO[g.tipo] || g.tipo)}${meses ? ' · ' + e(meses) : ''}</span></div>
                    <div class="rz-rt"><b>${concDupValor(g.valor)}</b><span>${concDupData(g.data)}</span></div>
                    <svg data-lucide="chevron-right" class="rz-chev"></svg></div>`;
            }).join('')}</div>`;
            caixa.querySelectorAll('[data-conc-dup]').forEach(el => el.addEventListener('click', () => conciliacaoDuplicidadeAbrir(Number(el.dataset.concDup))));
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }
        // próximo mês em aberto do contrato (o mais antigo que não está pago)
        function conciliacaoDuplicidadeProximoAberto(contratoId) {
            const chave = (r) => { const [m, a] = String(r || '').split('/'); return `${a}-${m}`; };
            return mensalidades.filter(m => m.contratoId === contratoId && m.status !== 'Pago')
                .sort((a, b) => chave(a.referencia).localeCompare(chave(b.referencia)))[0] || null;
        }
        function conciliacaoDuplicidadeAbrir(i) {
            const g = concDupGrupos[i];
            if (!g) return;
            const acoes = [];
            const pagos = (g.itens || []).filter(x => String(x.status).toLowerCase() === 'pago');
            const pendentes = (g.linhas || []).filter(l => l.status === 'pendente');
            pagos.forEach(x => acoes.push({ icone: 'undo-2', tipo: 'bad', titulo: `Desfazer ${x.ref}`, sub: `${concDupData(x.data)} · ${concDupValor(x.valor)}`,
                aoTocar: () => estornarMensalidade(x.mensalidade_id) }));
            pendentes.forEach(l => {
                const rot = `${concDupData(l.data)} · ${concDupValor(l.valor)}`;
                const alvo = pagos[0];
                if (alvo) acoes.push({ icone: 'link', titulo: 'É o mesmo pagamento', sub: `${rot} · baixa de ${alvo.ref}`,
                    aoTocar: () => conciliacaoDuplicidadeMesmo(g, l, alvo) });
                const prox = g.contrato_id ? conciliacaoDuplicidadeProximoAberto(g.contrato_id) : null;
                if (prox) acoes.push({ icone: 'calendar-plus', titulo: `Usar em ${prox.referencia}`, sub: `Pago a mais · ${rot}`,
                    aoTocar: () => conciliacaoDuplicidadeProximo(g, l, prox) });
                acoes.push({ icone: 'hand-coins', titulo: 'Vou devolver', sub: `Pago a mais · ${rot}`,
                    aoTocar: () => conciliacaoDuplicidadeDevolver(g, l) });
                if (conciliacaoUniCache.some(f => f.id === l.fingerprint_id)) acoes.push({ icone: 'split', titulo: 'Dividir a linha', sub: 'Em mais de um mês',
                    aoTocar: () => abrirDividirRecebimento(l.fingerprint_id) });
            });
            acoes.push({ icone: 'check', titulo: 'Manter como está', sub: 'Está certo; sai desta lista', aoTocar: () => conciliacaoDuplicidadeManter(g) });
            const detalhe = (g.linhas || []).length ? (g.linhas || []).map(l => `${concDupData(l.data)} ${concDupValor(l.valor)}${l.observacao ? ' (' + l.observacao.replace(/\s*\[rec:[^\]]*\]/, '') + ')' : ''}`).join(' · ') : '';
            abrirSheetAcoes({ titulo: g.locatario || 'Possível duplicidade', sub: (CONC_DUP_TIPO[g.tipo] || g.tipo) + (detalhe ? ' · ' + detalhe : ''), acoes });
        }
        async function conciliacaoDuplicidadeMesmo(g, l, alvo) {
            const ok = await conciliacaoLigarBaixa(l.fingerprint_id, alvo.mensalidade_id, false);
            if (ok) registrarLog('duplicidade.mesmo_pagamento', { chave: g.chave, fingerprintId: l.fingerprint_id, mensalidadeId: alvo.mensalidade_id, canal: 'app' });
        }
        async function conciliacaoDuplicidadeProximo(g, l, prox) {
            const f = conciliacaoUniCache.find(x => x.id === l.fingerprint_id);
            let fp = f;
            if (!fp) { const r = await dbAuth.from('extrato_fingerprints').select('id, valor, data, razao_social, chave').eq('id', l.fingerprint_id).maybeSingle(); fp = r.data; }
            if (!fp) { rzToast('Não achei a linha do extrato.', { tipo: 'danger' }); return; }
            await confirmarVincularConciliacaoRecebimento(fp.id, prox.id, fp);
            registrarLog('duplicidade.pagamento_a_mais', { chave: g.chave, fingerprintId: fp.id, mensalidadeId: prox.id, destino: 'proximo_mes', canal: 'app' });
        }
        async function conciliacaoDuplicidadeDevolver(g, l) {
            mostrarCarregamentoGlobal('Marcando…');
            try {
                const { error } = await dbAuth.rpc('fn_extrato_marcar_nao_controlado', { p_fingerprint_id: l.fingerprint_id, p_observacao: 'Pagamento a mais — devolver' });
                if (error) throw error;
                registrarLog('duplicidade.pagamento_a_mais', { chave: g.chave, fingerprintId: l.fingerprint_id, destino: 'devolver', canal: 'app' });
                esconderCarregamentoGlobal(); rzToast('Marcada: pago a mais, a devolver.');
                await carregarConciliacaoUnificada();
            } catch (err) { esconderCarregamentoGlobal(); rzToast('Não consegui marcar: ' + (err.message || err), { tipo: 'danger' }); }
        }
        async function conciliacaoDuplicidadeManter(g) {
            await registrarLog('duplicidade.manter', { chave: g.chave, tipo: g.tipo, canal: 'app' });
            rzToast('Mantido. Saiu da lista de duplicidades.');
            await conciliacaoDuplicidadesCarregar();
        }

        // v1.98.0 — o recebimento que a sugestão "ligar à baixa" aponta, para o antes e o depois.
        function conciliacaoRecebimentoResumo(menId) {
            const m = mensalidades.find(x => x.id === menId);
            if (!m) return null;
            const con = contratos.find(c => c.id === m.contratoId);
            return { referencia: m.referencia, data: m.dataPgto || '', valor: Number(m.valorConfirmado) || 0, locatario: con?.locatario || '' };
        }

        // v1.98.0 — liga a linha do extrato à baixa já feita (fn_extrato_ligar_baixa) e, se pedido, atualiza o recebimento.
        async function conciliacaoLigarBaixa(fingerprintId, menId, atualizar = true) {
            if (!fingerprintId || !menId) return false;
            mostrarCarregamentoGlobal('Ligando à baixa…');
            try {
                const { error } = await dbAuth.rpc('fn_extrato_ligar_baixa', { p_fingerprint_id: fingerprintId, p_mensalidade_id: menId, p_atualizar: !!atualizar, p_canal: 'app' });
                if (error) throw error;
                emitirEscrita('conciliacao', { id: fingerprintId, acao: 'ligar_baixa', mensalidadeId: menId });
                registrarLog('conciliacao.ligar_baixa', { fingerprintId, mensalidadeId: menId, atualizar: !!atualizar });
                mensalidades = await carregarMensalidadesSupabase();
                esconderCarregamentoGlobal();
                await carregarConciliacaoUnificada();
                rzToast(atualizar ? 'Linha ligada à baixa; o recebimento ficou com a data e o valor do extrato.' : 'Linha ligada à baixa.');
                return true;
            } catch (e) {
                esconderCarregamentoGlobal();
                rzToast('Não consegui ligar: ' + (e.message || e), { tipo: 'danger' });
                return false;
            }
        }

        // v1.98.0 — mesmo "Ligar à baixa" pelo menu da linha: antes e depois num formulário.
        function abrirLigarBaixaConciliacao(f, sug) {
            const r = conciliacaoRecebimentoResumo(sug?.destino_id);
            if (!f || !r) return abrirAcoesConciliacaoLinha(f?.id);
            const e = escapeHtmlSaidas, dataExtrato = formatarDataBR(f.data);
            abrirSheetForm({
                titulo: `Ligar à baixa de ${r.referencia}`, sub: `${rotuloLinhaExtrato(f)} · + R$ ${fmtBR(Math.abs(parseFloat(f.valor)) || 0)} · ${dataExtrato}`,
                corpo: `<p class="rz-desc" style="margin:0 0 10px">O recebimento de <b>${e(r.locatario)} · ${e(r.referencia)}</b> já foi baixado à mão. Esta linha do extrato passa a ser o pagamento dele.</p>
                    <div class="rz-cp-antes"><div><span>Data do pagamento</span><em>${e(r.data || '—')} → <b>${e(dataExtrato)}</b></em></div>
                    <div><span>Valor</span><em>R$ ${fmtBR(r.valor)} → <b>R$ ${fmtBR(Math.abs(parseFloat(f.valor)) || 0)}</b></em></div></div>
                    <label class="rz-row rz-chk"><input type="checkbox" id="lb-atualizar" checked> Atualizar data e valor pelo extrato</label>`,
                rotuloSalvar: 'Ligar',
                aoSalvar: (el) => { const at = !!(el || document).querySelector('#lb-atualizar')?.checked; fecharSheet(); conciliacaoLigarBaixa(f.id, sug.destino_id, at); return false; },
            });
        }

        // v1.97.0 (Onda 2) — entra no lote só a sugestão que se confirma sozinha, a mesma regra do "Aceitar sugestão"
        // (conciliacaoSugestaoDireta); a categoria sugerida para uma ENTRADA abre "Lançar entrada" e fica de fora.
        function conciliacaoLoteElegivel(f, sug) {
            if (!f || f.status_conciliacao !== 'pendente' || !sug || !conciliacaoSugestaoDireta(sug)) return false;
            if (sug.acao === 'sugerir_categoria' && f.direcao === 'entrada') return false;
            if (sug.regra_codigo === 'R17' && Number(sug.confianca) < 85) return false; // v1.118.0 (D1): extrato sem pagador, só a de 85%
            return true;
        }

        // v1.97.0 (Onda 2) — trata as linhas uma a uma com as mesmas funções do "Aceitar sugestão" (sem abrir sheet), e as do
        // motor (liga à baixa já feita, fatura, "Sempre fazer assim" automático) juntas na fn_conciliacao_aplicar. Recarrega
        // a lista uma vez no fim. modo 'nao_controlar' marca todas como não controladas. → { feitas: [ids], falhas: [ids] }
        async function conciliacaoTratarLote(ids, modo = 'aceitar') {
            const feitas = [], falhas = [], peloMotor = [];
            let mexeuMens = false, mexeuLanc = false;
            mostrarCarregamentoGlobal(ids.length > 1 ? `Tratando ${ids.length} linhas…` : 'Tratando…');
            try {
                for (const id of ids) {
                    const f = conciliacaoUniCache.find(x => x.id === id);
                    const sug = conciliacaoUniSugestoes[id] || null;
                    if (!f || f.status_conciliacao !== 'pendente') continue;
                    try {
                        let acao;
                        if (modo === 'nao_controlar' || sug?.acao === 'nao_controlar') {
                            const { error } = await dbAuth.rpc('fn_extrato_marcar_nao_controlado', { p_fingerprint_id: id, p_observacao: modo === 'nao_controlar' ? null : (sug?.detalhe || null) });
                            if (error) throw error;
                            acao = 'nao_controlado';
                        } else if (!conciliacaoLoteElegivel(f, sug)) {
                            falhas.push(id); continue;
                        } else if (sug.acao === 'ligar_baixa' || (sug.modo === 'automatico' && ['pagar_fatura', 'criar_saida_categoria'].includes(sug.acao))) {
                            peloMotor.push(id); continue;
                        } else if (sug.acao === 'dar_baixa') {
                            const { error } = await dbAuth.rpc('fn_extrato_vincular_recebimento', { p_mensalidade_id: sug.destino_id, p_valor: f.valor, p_data: f.data, p_razao_social: f.razao_social, p_chave: f.chave || null });
                            if (error) throw error;
                            acao = 'vincular_recebimento'; mexeuMens = true;
                        } else if (sug.acao === 'vincular_saida_prevista') {
                            const { error } = await dbAuth.rpc('fn_extrato_vincular_saida', { p_fingerprint_id: id, p_lancamento_id: sug.destino_id });
                            if (error) throw error;
                            acao = 'vincular_saida'; mexeuLanc = true;
                        } else if (sug.acao === 'conciliar_holerite') { // v1.121.0 (HL01)
                            const { error } = await dbAuth.rpc('fn_holerite_conciliar', { p_fingerprint_id: id, p_ocorrencia_id: sug.destino_id });
                            if (error) throw error;
                            acao = 'conciliar_holerite'; mexeuLanc = true;
                        } else if (sug.acao === 'sugerir_categoria') {
                            const categoria = categoriaRegraConc(sug.regra_codigo);
                            const { error } = await dbAuth.rpc('fn_extrato_criar_saida', { p_fingerprint_id: id, p_categoria: categoria, p_descricao: f.razao_social || null });
                            if (error) throw error;
                            acao = 'criar_saida'; mexeuLanc = true;
                        } else { falhas.push(id); continue; }
                        await dbAuth.from('extrato_fingerprints').update({ canal: 'app' }).eq('id', id);
                        emitirEscrita('conciliacao', { id, acao, lote: ids.length > 1 });
                        registrarLog('conciliacao.' + acao, { fingerprintId: id, origem: 'pilhas', lote: ids.length > 1 });
                        feitas.push(id);
                    } catch (e) { console.warn('[conciliação] lote:', id, e?.message || e); falhas.push(id); }
                }
                if (peloMotor.length) {
                    try {
                        const { error } = await dbAuth.rpc('fn_conciliacao_aplicar', { p_cliente_id: CLIENTE_ID_SUPABASE, p_ids: peloMotor });
                        if (error) throw error;
                        peloMotor.forEach(id => { emitirEscrita('conciliacao', { id, acao: 'aplicar' }); registrarLog('conciliacao.aplicar', { fingerprintId: id, origem: 'pilhas' }); });
                        feitas.push(...peloMotor); mexeuMens = true; mexeuLanc = true;
                    } catch (e) { console.warn('[conciliação] motor:', e?.message || e); falhas.push(...peloMotor); }
                }
                if (mexeuMens) mensalidades = await carregarMensalidadesSupabase();
                if (mexeuLanc) lancamentos = await carregarLancamentosSupabase();
            } finally { esconderCarregamentoGlobal(); }
            await carregarConciliacaoUnificada();
            // o motor pode não ter aplicado (a linha continua pendente): conta como não feita
            const aindaPend = new Set(conciliacaoUniCache.filter(x => x.status_conciliacao === 'pendente').map(x => x.id));
            return { feitas: feitas.filter(id => !aindaPend.has(id)), falhas: [...falhas, ...feitas.filter(id => aindaPend.has(id))] };
        }

        // v1.97.0 (Onda 2) — Desfazer das pilhas: a linha volta para pendente (fn_extrato_estornar_vinculo, a mesma do Estornar).
        async function conciliacaoEstornarLote(ids) {
            const feitas = [], falhas = [];
            mostrarCarregamentoGlobal(ids.length > 1 ? `Desfazendo ${ids.length} linhas…` : 'Desfazendo…');
            try {
                for (const id of ids) {
                    try {
                        const { error } = await dbAuth.rpc('fn_extrato_estornar_vinculo', { p_fingerprint_id: id });
                        if (error) throw error;
                        emitirEscrita('conciliacao', { id, acao: 'estornar' });
                        registrarLog('conciliacao.estornar_saida', { fingerprintId: id, origem: 'pilhas' });
                        feitas.push(id);
                    } catch (e) { console.warn('[conciliação] desfazer:', id, e?.message || e); falhas.push(id); }
                }
                if (feitas.length) { mensalidades = await carregarMensalidadesSupabase(); lancamentos = await carregarLancamentosSupabase(); }
            } finally { esconderCarregamentoGlobal(); }
            await carregarConciliacaoUnificada();
            return { feitas, falhas };
        }

        // v1.97.0 — a lista corrida de antes (linhaConciliacaoUniHtml, "Revisar em sequência") ficou sem chamador; sai na Onda 3.
        // v1.47.0 (etapa 6 · D) — deslizar REVELA, o toque no botão age (rzSwipe do index).
        // → Aceitar a sugestão (mesma confirmação do toque) · ← Outra opção (o sheet de opções de sempre).
        // v1.47.0 (etapa 6 · D) — "Revisar em sequência": uma carta por vez. O que não for tratado continua pendente.
        // A sugestão confirma sozinha (sem abrir outro formulário)? Mesmas regras de confirmarSugestaoConciliacao.
        function conciliacaoSugestaoDireta(sug) {
            if (!sug) return false;
            if (sug.acao === 'nao_controlar') return true;
            if (sug.acao === 'dar_baixa') return sug.destino_tipo === 'mensalidade' && !!sug.destino_id;
            if (sug.acao === 'vincular_saida_prevista') return sug.destino_tipo === 'lancamento' && !!sug.destino_id;
            if (sug.acao === 'sugerir_categoria') return categoriaRegraConc(sug.regra_codigo) !== 'tributo';
            if (sug.acao === 'ligar_baixa') return true; // v1.89.0
            if (sug.acao === 'conciliar_holerite') return sug.destino_tipo === 'holerite' && !!sug.destino_id; // v1.121.0 (HL01)
            if (sug.modo === 'automatico' && sug.acao === 'criar_saida_categoria') return true; // v1.93.0
            return false;
        }
        // v1.6.0 — ficha completa do item sugerido, antes de confirmar
        // (mesmo padrão do protótipo v3.3, pedido explícito do Nicola).
        export function verSugestaoConciliacao(fingerprintId) {
            return abrirAcoesConciliacaoLinha(fingerprintId); // v1.89.0 (D) — um menu só; o corpo abaixo ficou sem uso
        }
        // v1.6.0 — Confirmar inline: despacha pra RPC certa conforme a ação
        // sugerida. Ações ambíguas (soma de 2+, valor divergente, memória do
        // cliente sem parâmetro exposto) caem no fluxo de toque de sempre
        // em vez de arriscar confirmar errado — falha fechada, mesmo
        // princípio do motor no banco.
        export async function confirmarSugestaoConciliacao(fingerprintId) {
            const f = conciliacaoUniCache.find(x => x.id === fingerprintId);
            const sug = conciliacaoUniSugestoes[fingerprintId];
            if (!f || !sug) return;

            if (sug.acao === 'nao_controlar') {
                return confirmarNaoControlarConciliacao(fingerprintId, sug.detalhe || null);
            }
            if (sug.acao === 'ligar_baixa_atualizar') { fecharSheet(); return abrirLigarBaixaConciliacao(f, sug); } // v1.98.0
            if (sug.acao === 'conciliar_holerite' && sug.destino_id) { // v1.121.0 (HL01) — holerite inteiro
                const hm = await import('./holerite.js');
                if (await hm.conciliar(fingerprintId, sug.destino_id)) await carregarConciliacaoUnificada();
                return;
            }
            // v1.89.0 — liga à baixa já feita (CT05) e demais sugestões automáticas ainda não aplicadas: o próprio motor
            // aplica, só nesta linha (a mesma função que roda no fim da importação).
            if (sug.acao === 'ligar_baixa' || (sug.modo === 'automatico' && ['pagar_fatura', 'criar_saida_categoria'].includes(sug.acao))) { // v1.93.0 + R12
                mostrarCarregamentoGlobal('Conciliando…');
                try {
                    const { error } = await dbAuth.rpc('fn_conciliacao_aplicar', { p_cliente_id: CLIENTE_ID_SUPABASE, p_ids: [fingerprintId] });
                    if (error) throw error;
                    mensalidades = await carregarMensalidadesSupabase();
                    await carregarConciliacaoUnificada();
                    rzToast('Linha conciliada.');
                } catch (e) { rzToast('Não consegui conciliar: ' + (e.message || e), { tipo: 'danger' }); }
                finally { esconderCarregamentoGlobal(); }
                return;
            }
            if (sug.acao === 'sugerir_categoria' && f.direcao === 'entrada') { // v1.89.0 — ex.: R16 aporte de sócio
                fecharSheet();
                return conciliacaoLancarEntrada(f, categoriaRegraConc(sug.regra_codigo));
            }
            if (sug.acao === 'dar_baixa' && sug.destino_tipo === 'mensalidade' && sug.destino_id) {
                return confirmarVincularConciliacaoRecebimento(fingerprintId, sug.destino_id, f);
            }
            if (sug.acao === 'vincular_saida_prevista' && sug.destino_tipo === 'lancamento' && sug.destino_id) {
                return confirmarVincularConciliacaoSaida(fingerprintId, sug.destino_id);
            }
            if (sug.acao === 'sugerir_categoria') {
                const categoria = categoriaRegraConc(sug.regra_codigo);
                // v1.178.9 — achado do Nicola: DARF/tributo sugerido como
                // categoria genérica "tributo" — mas o texto do banco não
                // carrega QUAL tributo (IRPJ/CSLL/PIS/COFINS/DAS/GPS...), a
                // guia em si é que teria isso, não a linha do extrato. Em
                // vez de criar direto (chutando "tributo" sem detalhe), abre
                // o formulário de despesa pré-preenchido — usuário
                // especifica na descrição antes de salvar. Outras categorias
                // (condomínio, seguro, manutenção, taxa adm.) continuam
                // criando direto — não têm essa ambiguidade de subtipo.
                if (categoria === 'tributo') {
                    fecharSheet();
                    despesaOrigemFingerprintId = fingerprintId;
                    return abrirNovaDespesa(null, { descricao: `${f.razao_social} — especifique o tributo (IRPJ, CSLL, PIS, COFINS, DAS...)`, categoria, valor: Math.abs(parseFloat(f.valor)), vencimento: f.data });
                }
                return confirmarCriarSaidaConciliacao(fingerprintId, categoria, f.razao_social);
            }
            // R04 soma, R05 valor divergente, R12 memória sem params expostos
            // etc. — sem ação segura pra confirmar sozinha: abre o fluxo de
            // toque normal (mesmas RPCs de sugestão pontual).
            return abrirAcoesConciliacaoLinha(fingerprintId);
        }

        // ===================================================================
        // v1.86.0 (demanda 76a2f670, P1 da FICHA_PRESTACAO_CONTAS_ADMINISTRADORA v1.2.0) — DIVIDIR RECEBIMENTO
        // Um depósito (ex.: repasse da administradora) vira o pagamento de vários aluguéis, receitas sem contrato,
        // descontos (condomínio, conta) e um ajuste de centavos até R$ 0,05. Grava pela fn_extrato_dividir_recebimento
        // (a soma tem de fechar). Desfazer: "Desfazer divisão" (fn_extrato_estornar_vinculo, destino 'dividido').
        // ===================================================================
        const divEsc = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        const divNum = (v) => { const n = parseFloat(String(v ?? '').replace(/\./g, '').replace(',', '.')); return isNaN(n) ? 0 : Math.round(n * 100) / 100; };
        const divFmt = (v) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

        // v1.111.0 (955d2336) — opcoes.mensalidades: ids sugeridos pelo motor (dar_baixa_multipla); a divisão abre já com eles
        export async function abrirDividirRecebimento(fingerprintId, opcoes = {}) {
            const f = conciliacaoUniCache.find(x => x.id === fingerprintId);
            if (!f) return;
            fecharSheet();
            const deposito = Math.abs(parseFloat(f.valor));
            mostrarCarregamentoGlobal('Carregando recebimentos em aberto…');
            let abertos = [], sugeridos = [];
            try {
                const [r1, r2] = await Promise.all([
                    dbAuth.from('mensalidades').select('id, contrato_id, competencia, valor_confirmado, valor_bruto, valor_taxa_adm, status')
                        .eq('cliente_id', CLIENTE_ID_SUPABASE).in('status', ['pendente', 'atrasado']).order('competencia'),
                    dbAuth.rpc('fn_extrato_sugerir_recebimento', { p_fingerprint_id: fingerprintId }),
                ]);
                abertos = r1.data || [];
                sugeridos = (r2.data || []).map(c => c.mensalidade_id);
            } catch (e) { /* segue com o que veio */ }
            esconderCarregamentoGlobal();
            const conNome = (cid) => contratos.find(c => c.id === cid)?.locatario || 'Contrato';
            const ref = (comp) => String(comp || '').slice(5, 7) + '/' + String(comp || '').slice(0, 4);
            const partes = []; // { k, tipo, mensalidade_id?, rotulo, bruto, taxa, liquido, valor, descricao, categoria }
            let seq = 0;
            const addMens = (m) => {
                if (partes.some(p => p.mensalidade_id === m.id)) return;
                const liq = Number(m.valor_confirmado || 0), bruto = Number(m.valor_bruto || liq), taxa = Number(m.valor_taxa_adm || Math.max(0, bruto - liq));
                partes.push({ k: ++seq, tipo: 'mensalidade', mensalidade_id: m.id, rotulo: `${conNome(m.contrato_id)} · ${ref(m.competencia)}`, bruto, taxa, liquido: Math.round((bruto - taxa) * 100) / 100 });
            };
            const preDefinidos = Array.isArray(opcoes?.mensalidades) ? opcoes.mensalidades.filter(id => abertos.some(x => x.id === id)) : [];
            (preDefinidos.length ? preDefinidos : sugeridos.slice(0, 1)).forEach(id => { const m = abertos.find(x => x.id === id); if (m) addMens(m); });

            const corpo = `<div id="div-corpo"></div>`;
            const sheet = abrirSheetForm({
                titulo: 'Dividir recebimento', sub: `${rotuloLinhaExtrato(f, 'Entrada')} · R$ ${divFmt(deposito)} · ${formatarDataBR(f.data)}`,
                corpo, rotuloSalvar: 'Confirmar divisão',
                aoSalvar: async () => {
                    const { falta } = somar();
                    if (Math.abs(falta) > 0.05) { rzToast('A divisão ainda não fecha com o depósito.', { tipo: 'danger' }); return false; }
                    const envio = partes.map(p => p.tipo === 'mensalidade'
                        ? { tipo: 'mensalidade', mensalidade_id: p.mensalidade_id, bruto: p.bruto, taxa: p.taxa, liquido: p.liquido }
                        : { tipo: p.tipo, valor: p.valor, descricao: p.descricao || null, categoria: p.categoria || null });
                    if (Math.abs(falta) >= 0.005) envio.push({ tipo: 'ajuste', valor: falta });
                    mostrarCarregamentoGlobal('Dividindo…');
                    try {
                        const { data, error } = await dbAuth.rpc('fn_extrato_dividir_recebimento', { p_fingerprint_id: fingerprintId, p_partes: envio, p_canal: 'app' });
                        if (error) throw error;
                        mensalidades = await carregarMensalidadesSupabase();
                        lancamentos = await carregarLancamentosSupabase();
                        emitirEscrita('conciliacao', { id: fingerprintId, acao: 'dividir' });
                        registrarLog('conciliacao.dividir', { fingerprintId });
                        esconderCarregamentoGlobal();
                        const nd = (data?.diferencas || []).length;
                        mostrarToast(`Recebimento dividido · ${data?.baixas || 0} baixa(s)${nd ? ` · ${nd} diferença(s) no Acompanhamento do mês` : ''}`, 'success');
                        await carregarConciliacaoUnificada();
                        return true;
                    } catch (err) {
                        esconderCarregamentoGlobal();
                        rzToast('Não consegui dividir: ' + (err.message || err), { tipo: 'danger' });
                        return false;
                    }
                },
            });
            const raiz = sheet || document;
            function somar() {
                const soma = partes.reduce((t, p) => t + (p.tipo === 'mensalidade' ? p.liquido : p.tipo === 'desconto' ? -p.valor : p.valor), 0);
                return { soma: Math.round(soma * 100) / 100, falta: Math.round((deposito - soma) * 100) / 100 };
            }
            function desenhar(busca = '') {
                const el = raiz.querySelector('#div-corpo'); if (!el) return;
                const termo = busca.trim().toLowerCase();
                const achados = termo ? abertos.filter(m => !partes.some(p => p.mensalidade_id === m.id) && (conNome(m.contrato_id).toLowerCase().includes(termo) || ref(m.competencia).includes(termo))).slice(0, 8) : [];
                const sug = !termo ? sugeridos.map(id => abertos.find(x => x.id === id)).filter(m => m && !partes.some(p => p.mensalidade_id === m.id)).slice(0, 4) : [];
                const linhaMens = (p) => `<div class="rz-card" style="margin-bottom:8px;padding:10px">
                        <div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:var(--fs-corpo)">${divEsc(p.rotulo)}</b>
                        <button type="button" class="rz-ico-btn" data-div-rem="${p.k}" aria-label="Tirar da divisão"><svg data-lucide="x"></svg></button></div>
                        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px">
                            <label class="rz-desc">Bruto<input inputmode="decimal" data-div-k="${p.k}" data-div-c="bruto" value="${divFmt(p.bruto)}" class="w-full p-2 border rounded text-sm" style="text-align:right"></label>
                            <label class="rz-desc">Taxa${p.bruto > 0 ? ` (${divFmt(p.taxa / p.bruto * 100)}%)` : ''}<input inputmode="decimal" data-div-k="${p.k}" data-div-c="taxa" value="${divFmt(p.taxa)}" class="w-full p-2 border rounded text-sm" style="text-align:right"></label>
                            <label class="rz-desc">Líquido<input value="${divFmt(p.liquido)}" readonly class="w-full p-2 border rounded text-sm" style="text-align:right;background:var(--tile)"></label>
                        </div></div>`;
                const linhaValor = (p) => `<div class="rz-card" style="margin-bottom:8px;padding:10px">
                        <div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:var(--fs-corpo)">${p.tipo === 'desconto' ? 'Desconto da administradora' : 'Receita sem contrato'}</b>
                        <button type="button" class="rz-ico-btn" data-div-rem="${p.k}" aria-label="Tirar da divisão"><svg data-lucide="x"></svg></button></div>
                        <div style="display:grid;grid-template-columns:2fr 1fr;gap:6px;margin-top:6px">
                            <input data-div-k="${p.k}" data-div-c="descricao" value="${divEsc(p.descricao || '')}" placeholder="${p.tipo === 'desconto' ? 'Ex.: condomínio da sala 202' : 'Ex.: Loja 04'}" class="w-full p-2 border rounded text-sm">
                            <input inputmode="decimal" data-div-k="${p.k}" data-div-c="valor" value="${divFmt(p.valor)}" class="w-full p-2 border rounded text-sm" style="text-align:right">
                        </div>
                        ${p.tipo === 'desconto' ? `<select data-div-k="${p.k}" data-div-c="categoria" class="w-full p-2 border rounded text-sm" style="margin-top:6px">
                            <option value="condominio"${p.categoria === 'condominio' ? ' selected' : ''}>Condomínio</option>
                            <option value="taxa_adm"${p.categoria === 'taxa_adm' ? ' selected' : ''}>Taxa administrativa</option>
                            <option value="outro"${p.categoria === 'outro' ? ' selected' : ''}>Outra despesa</option></select>` : ''}</div>`;
                const { soma, falta } = somar();
                const fecha = Math.abs(falta) < 0.005, centavos = !fecha && Math.abs(falta) <= 0.05;
                el.innerHTML = `
                    <div class="rz-group">Aluguéis (bruto − taxa = líquido)</div>
                    ${partes.filter(p => p.tipo === 'mensalidade').map(linhaMens).join('') || '<p class="rz-desc">Nenhum aluguel ainda.</p>'}
                    <input type="search" id="div-busca" value="${divEsc(busca)}" placeholder="Buscar recebimento em aberto (locatário ou mês)" class="w-full p-2 border rounded text-sm" style="margin:4px 0 6px">
                    ${[...sug, ...achados].map(m => `<button type="button" class="rz-row rz-link" data-div-add="${m.id}"><div class="rz-tx"><b>${divEsc(conNome(m.contrato_id))} · ${ref(m.competencia)}</b><span>R$ ${divFmt(m.valor_confirmado)}${sugeridos.includes(m.id) ? ' · sugerido' : ''}</span></div><svg data-lucide="plus" class="rz-chev"></svg></button>`).join('')}
                    <div class="rz-group" style="margin-top:10px">Outros</div>
                    ${partes.filter(p => p.tipo !== 'mensalidade').map(linhaValor).join('')}
                    <div style="display:flex;gap:6px;flex-wrap:wrap">
                        <button type="button" class="rz-chip" data-div-novo="receita">+ Receita sem contrato</button>
                        <button type="button" class="rz-chip" data-div-novo="desconto">+ Desconto (condomínio, conta)</button>
                    </div>
                    <div class="rz-card" style="margin-top:12px;padding:10px;background:${fecha || centavos ? 'var(--success-bg,#e8f5ed)' : 'var(--tile)'}">
                        <div style="display:flex;justify-content:space-between"><span>Depósito</span><b>R$ ${divFmt(deposito)}</b></div>
                        <div style="display:flex;justify-content:space-between"><span>Dividido</span><b>R$ ${divFmt(soma)}</b></div>
                        <div style="display:flex;justify-content:space-between;font-weight:700;margin-top:4px;color:${fecha || centavos ? 'var(--success,#2f8b57)' : 'var(--warning,#7d4b54)'}">
                            <span>${fecha ? 'Fecha ✓' : centavos ? 'Fecha com ajuste de centavos' : falta > 0 ? 'Falta dividir' : 'Passou do depósito'}</span><span>${fecha ? '' : 'R$ ' + divFmt(Math.abs(falta))}</span></div>
                        ${centavos ? '<p class="rz-desc" style="margin-top:4px">A diferença vira um lançamento de arredondamento e aparece no Acompanhamento do mês.</p>' : ''}
                    </div>`;
                el.querySelectorAll('[data-div-add]').forEach(b => b.addEventListener('click', () => { const m = abertos.find(x => x.id === b.dataset.divAdd); if (m) addMens(m); desenhar(''); }));
                el.querySelectorAll('[data-div-rem]').forEach(b => b.addEventListener('click', () => { const i = partes.findIndex(p => p.k === Number(b.dataset.divRem)); if (i >= 0) partes.splice(i, 1); desenhar(busca); }));
                el.querySelectorAll('[data-div-novo]').forEach(b => b.addEventListener('click', () => {
                    const t = b.dataset.divNovo, { falta: fl } = somar();
                    partes.push({ k: ++seq, tipo: t, valor: t === 'receita' ? Math.max(0, fl) : 0, descricao: '', categoria: t === 'desconto' ? 'condominio' : null });
                    desenhar(busca);
                }));
                el.querySelectorAll('[data-div-k]').forEach(inp => inp.addEventListener('change', () => {
                    const p = partes.find(x => x.k === Number(inp.dataset.divK)); if (!p) return;
                    const c = inp.dataset.divC;
                    if (c === 'descricao' || c === 'categoria') p[c] = inp.value;
                    else p[c] = Math.abs(divNum(inp.value));
                    if (p.tipo === 'mensalidade') p.liquido = Math.round((p.bruto - p.taxa) * 100) / 100;
                    desenhar(busca);
                }));
                const bx = el.querySelector('#div-busca');
                if (bx) bx.addEventListener('input', () => { const pos = bx.selectionStart; desenhar(bx.value); const nb = raiz.querySelector('#div-busca'); if (nb) { nb.focus(); try { nb.setSelectionRange(pos, pos); } catch (e) { /* ok */ } } });
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }
            desenhar('');
        }

        function abrirDivisaoConciliada(f) {
            const sub = `+ R$ ${divFmt(Math.abs(parseFloat(f.valor)))} · ${formatarDataBR(f.data)} · Dividido`;
            const mens = mensalidades.filter(m => f.chave && m.chaveTransacaoOrigem === f.chave);
            const lancs = lancamentos.filter(l => (l.origemId || l.origem_id) === f.id);
            const acoes = [
                ...mens.map(m => ({ icone: 'key-round', titulo: `${contratos.find(c => c.id === m.contratoId)?.locatario || 'Recebimento'} · ${m.referencia}`, sub: `Líquido R$ ${divFmt(m.valorConfirmado)}`, aoTocar: () => abrirRecebimentoDetalhe(m.id, true) })),
                ...lancs.map(l => ({ icone: l.direcao === 'saida' ? 'minus' : 'plus', titulo: l.descricao || l.categoria || 'Lançamento', sub: `${l.direcao === 'saida' ? '−' : '+'} R$ ${divFmt(l.valor)}`, aoTocar: () => abrirEditarDespesa(l.id) })),
                { icone: 'undo-2', titulo: 'Desfazer divisão', sub: 'Recebimentos voltam como estavam', tipo: 'bad', aoTocar: () => confirmarEstornarConciliacaoSaida(f.id) },
                { icone: 'file-search', titulo: 'Resumo da conciliação', sub: 'Data, origem, modo e canal', aoTocar: () => abrirResumoConciliacao(f.id) },
            ];
            abrirSheetAcoes({ titulo: rotuloLinhaExtrato(f), sub, acoes });
        }

        export async function abrirAcoesConciliacaoLinha(fingerprintId) {
            const f = conciliacaoUniCache.find(x => x.id === fingerprintId);
            if (!f) return;
            const entrada = f.direcao === 'entrada';
            const valorAbs = Math.abs(parseFloat(f.valor)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            const sub = `${entrada ? '+' : '−'} R$ ${valorAbs} · ${formatarDataBR(f.data)}`;

            // v1.179.2 — achado do Nicola: já conciliado (automático ou não)
            // abre um menu com "Ver detalhe" (tela nativa de sempre) e
            // "Desfazer" (só desvincula da conciliação) em vez de pular
            // direto pra tela nativa — Desfazer deixou de ser um ícone
            // avulso na linha, agora é opção do menu, igual pendente/não
            // controlado.
            if (f.status_conciliacao === 'conciliado' && f.destino_tipo === 'dividido') { abrirDivisaoConciliada(f); return; } // v1.86.0
            if (f.status_conciliacao === 'conciliado' && f.destino_id) {
                const nomeRegra = f.regra_codigo ? nomeRegraConc(f.regra_codigo) : null;
                // v1.25.0 (demanda fb6576c1) — canal='bot' já é gravado pela Edge
                // Function whatsapp-webhook mesmo quando a IA decide sozinha, sem
                // regra do motor (regra_codigo null) — antes isso caía em "Manual".
                // v1.179.5 — achado do Nicola: item de entrada conciliado só
                // tinha "Ver detalhe"+"Desfazer" — faltava "Recibo" direto,
                // mesmo padrão que Recebimentos já tem (ver linha ~2957).
                // "Desfazer" renomeado pra "Estornar", mesmo rótulo usado em
                // Recebimentos/Saídas — era a mesma ação, nome diferente.
                const acoesConciliado = [
                    { icone: 'text', titulo: 'Ver detalhe', aoTocar: () => { entrada ? abrirRecebimentoDetalhe(f.destino_id, true) : abrirEditarDespesa(f.destino_id); } },
                ];
                if (entrada) {
                    const menConciliada = mensalidades.find(m => m.id === f.destino_id);
                    if (menConciliada) {
                        acoesConciliado.push({ icone: 'receipt', titulo: 'Recibo', sub: 'Gerar ou reenviar', aoTocar: () => abrirModalOpcoesRecibo(menConciliada.id, menConciliada.contratoId) });
                    }
                }
                acoesConciliado.push({ icone: 'undo-2', titulo: 'Estornar', sub: 'Desvincular · não apaga', tipo: 'bad', aoTocar: () => confirmarEstornarConciliacaoSaida(fingerprintId) });
                acoesConciliado.push({ icone: 'file-search', titulo: 'Resumo da conciliação', sub: 'Data, origem, modo e canal', aoTocar: () => abrirResumoConciliacao(fingerprintId) });
                abrirSheetAcoes({ titulo: rotuloLinhaExtrato(f), sub: sub + (nomeRegra ? ' · Automático (regra) · ' + nomeRegra : f.canal === 'bot' ? ' · Automático (IA/WhatsApp)' : ' · Manual'), acoes: acoesConciliado });
                return;
            }
            if (f.status_conciliacao === 'nao_controlado') {
                abrirSheetAcoes({ titulo: rotuloLinhaExtrato(f), sub: sub + (f.observacao_usuario ? ' · ' + f.observacao_usuario : ''), acoes: [
                    { icone: 'rotate-ccw', titulo: 'Reabrir', sub: 'Volta pra pendente', aoTocar: () => confirmarEstornarConciliacaoSaida(fingerprintId) },
                    { icone: 'file-search', titulo: 'Resumo da conciliação', sub: 'Data, origem, modo e canal', aoTocar: () => abrirResumoConciliacao(fingerprintId) },
                ] });
                return;
            }

            // v1.98.0 (dem 679b2700, Nicola 17/11 13:14: "não pode recalcular em tela recomendação") — a recomendação é só a do
            // motor (conciliacaoUniSugestoes). O resto são opções sem %. Na saída, as saídas previstas de valor parecido vêm da
            // fn_extrato_sugerir_destino só como lista para escolher (sem %, sem "Confirmar"), e a categoria da "Nova despesa"
            // só vem quando o motor sugeriu uma.
            let previstas = [];
            if (!entrada) {
                mostrarCarregamentoGlobal('Carregando…');
                try {
                    const { data, error } = await dbAuth.rpc('fn_extrato_sugerir_destino', { p_fingerprint_id: fingerprintId });
                    if (!error) previstas = (data || []).filter(c => c.lancamento_id);
                } catch (e) { /* segue sem a lista */ }
                esconderCarregamentoGlobal();
            }
            const sugCache = conciliacaoUniSugestoes[fingerprintId];
            const acoes = [];
            const aceitar = conciliacaoAcaoAceitar(f, sugCache);
            if (aceitar) acoes.push(aceitar);
            if (entrada) {
                acoes.push({ icone: 'search', titulo: 'Buscar manualmente', sub: 'Recebimentos em aberto · mesmo CPF/CNPJ primeiro', aoTocar: () => abrirBuscarMensalidadeManual(fingerprintId) });
                acoes.push({ icone: 'split', titulo: 'Dividir recebimento', sub: 'Vários aluguéis, descontos da administradora', codigo: 'mensal.baixar', aoTocar: () => abrirDividirRecebimento(fingerprintId) }); // v1.86.0
                acoes.push({ icone: 'plus', titulo: 'Lançar entrada', sub: 'Aporte de sócio, venda, outra receita — sem aluguel', aoTocar: () => conciliacaoLancarEntrada(f, null) }); // v1.89.0 (5eb9e2cf)
            } else {
                previstas.filter(c => !(sugCache?.destino_id && sugCache.destino_id === c.lancamento_id)).forEach(c => {
                    acoes.push({ icone: 'link', titulo: `Ligar a: ${c.descricao || c.categoria || 'despesa prevista'}`,
                        sub: `Prevista · R$ ${fmtBR(c.valor)} · vence ${formatarDataBR(c.vencimento)}`,
                        aoTocar: () => confirmarVincularConciliacaoSaida(fingerprintId, c.lancamento_id) });
                });
                const categoriaMotor = sugCache?.acao === 'sugerir_categoria' ? categoriaRegraConc(sugCache.regra_codigo) : null;
                acoes.push({ icone: 'plus', titulo: 'Nova despesa', sub: categoriaMotor ? `Na categoria ${rotuloCategoriaSaida(categoriaMotor)}` : 'Abre o formulário de despesa', aoTocar: () => { fecharSheet(); despesaOrigemFingerprintId = fingerprintId; abrirNovaDespesa(null, { descricao: f.razao_social, categoria: categoriaMotor || undefined, valor: Math.abs(parseFloat(f.valor)), vencimento: f.data }); } });
                acoes.push({ icone: 'arrow-left-right', titulo: 'Marcar como repasse', sub: 'Repasse de sócio ou similar', aoTocar: () => confirmarMarcarComoRepasse(fingerprintId) });
            }
            acoes.push({ icone: 'eye-off', titulo: 'Não controlar', sub: 'A linha do banco fica', aoTocar: () => abrirFormNaoControlarConciliacao(fingerprintId) });

            const sheetLinha = abrirSheetAcoes({ titulo: rotuloLinhaExtrato(f, entrada ? 'Entrada' : 'Saída'), sub, acoes });
            // v1.89.0 (D) — "O que o Raiz leu", no topo do menu
            const corpoSheet = sheetLinha?.querySelector('.rz-sh-b');
            if (corpoSheet) { corpoSheet.insertAdjacentHTML('afterbegin', conciliacaoCartaoLido(f, sugCache)); conciliacaoPreencherQuemBaixou(corpoSheet); conciliacaoSugerirDocumento(corpoSheet, f, sugCache); conciliacaoPreencherRegraCliente(corpoSheet, f, sugCache); } // v1.92.0 · v1.94.0
        }

        // NOVO (v1.179.5) — pedido explícito do Nicola: um resumo de
        // proveniência pra qualquer item já conciliado ou não controlado —
        // data/hora, origem (extrato bancário vs comprovante avulso), modo
        // (automático + regra, ou manual) e canal (app ou bot, só quando
        // manual). Chamável de qualquer lugar (Conciliação, Recebimentos,
        // Saídas) — por isso busca o fingerprint fresco se não achar no
        // cache da Conciliação (as outras abas não carregam esse cache).
        async function abrirResumoConciliacao(fingerprintId) {
            await carregarRegrasConciliacao(); // v1.29.0 (RF-09)
            let f = conciliacaoUniCache.find(x => x.id === fingerprintId);
            if (!f) {
                mostrarCarregamentoGlobal('Carregando…');
                const { data, error } = await dbAuth.from('extrato_fingerprints').select('*').eq('id', fingerprintId).maybeSingle();
                esconderCarregamentoGlobal();
                if (error || !data) { mostrarToast('Não achei essa conciliação.', 'danger'); return; }
                f = data;
            }

            const entrada = f.direcao === 'entrada';
            const valorAbs = Math.abs(parseFloat(f.valor)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

            const dataHora = f.conciliado_em
                ? new Date(f.conciliado_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                : 'Não registrado';

            // Origem: hoje só existem 2 fontes reais (comprovante avulso via
            // WhatsApp, ou extrato bancário importado) — "relatório de
            // administrador" ainda não existe como fonte, aparece sozinho
            // aqui quando existir (basta um novo valor de banco_origem).
            const origem = !f.banco_origem ? 'Não registrado'
                : f.banco_origem === 'WhatsApp' ? 'Comprovante avulso (enviado por WhatsApp)'
                : `Extrato bancário — ${f.banco_origem}`;

            // v1.25.0 (demanda fb6576c1) — "Modo: Manual" aparecia até pra
            // comprovante que o bot conciliou sozinho via IA (regra_codigo
            // null — a Edge Function whatsapp-webhook não usa o motor de
            // regras, mas grava canal='bot' igual). Rótulo próprio agora.
            const automaticoRegra = f.status_conciliacao === 'conciliado' && !!f.regra_codigo;
            const automaticoBot = f.status_conciliacao === 'conciliado' && !f.regra_codigo && f.canal === 'bot';
            const modo = automaticoRegra ? `Automático (regra) · ${nomeRegraConc(f.regra_codigo)}`
                : automaticoBot ? 'Automático (IA/WhatsApp)'
                : (f.status_conciliacao === 'conciliado' || f.status_conciliacao === 'nao_controlado') ? 'Manual'
                : 'Não registrado';

            // Canal só faz sentido quando manual — automático por regra é o
            // motor agindo sozinho, não um canal escolhido por alguém.
            const canal = automaticoRegra ? '—'
                : f.canal === 'app' ? 'App'
                : f.canal === 'bot' ? 'Bot (WhatsApp)'
                : 'Não registrado (item de antes desta função existir)';

            const linha = (rotulo, valor) => `<div class="flex justify-between items-start gap-3 py-2" style="border-bottom:1px solid var(--line)">
                <span class="text-xs font-bold text-gray-600">${rotulo}</span>
                <span class="text-sm text-right" style="color:var(--pine)">${rzEsc(valor)}</span>
            </div>`;

            abrirSheet(rzSheetCabecalho('Resumo da conciliação', `${rotuloLinhaExtrato(f)} · ${entrada ? '+' : '−'} R$ ${valorAbs}`) +
                `<div class="rz-sh-b">
                    ${linha('Data e hora', dataHora)}
                    ${linha('Origem', origem)}
                    ${linha('Modo', modo)}
                    ${linha('Canal', canal)}
                </div>`);
        }

        // Variante por destino (recebimento/despesa) — usada em Recebimentos/
        // Saídas, que não carregam conciliacaoUniCache nem sabem o
        // fingerprintId de cara (só sabem a que mensalidade/lançamento
        // pertencem). Busca o fingerprint pela ponta destino_tipo/destino_id
        // e reaproveita o mesmo resumo.
        async function abrirResumoConciliacaoPorDestino(destinoTipo, destinoId) {
            mostrarCarregamentoGlobal('Carregando…');
            const { data, error } = await dbAuth.from('extrato_fingerprints').select('id').eq('destino_tipo', destinoTipo).eq('destino_id', destinoId).maybeSingle();
            esconderCarregamentoGlobal();
            if (error || !data) { mostrarToast('Não achei o registro de conciliação.', 'danger'); return; }
            return abrirResumoConciliacao(data.id);
        }

        // v1.179.2 — achado do Nicola: "Marcar como repasse" criava uma
        // despesa genérica (categoria repasse_socio) sem saber QUAL sócio —
        // agora usa o mecanismo de repasse de verdade (mesma tabela que a
        // importação usa, mesmo trigger de espelho que já concilia sozinho
        // — corrigido nesta sessão pra casar por data+valor). Tenta
        // identificar o sócio pelo nome do pagador; se não achar, pergunta.
        export function confirmarMarcarComoRepasse(fingerprintId) {
            const f = conciliacaoUniCache.find(x => x.id === fingerprintId);
            if (!f) return;
            const nomeAuto = obterSociosConhecidos().find(s => nomesIguaisSocio(s, f.razao_social));
            if (nomeAuto) { criarRepasseDireto(fingerprintId, nomeAuto); return; }
            const socios = obterSociosConhecidos();
            if (!socios.length) { mostrarToast('Cadastre os sócios em Partes antes.', 'danger'); return; }
            abrirSheetAcoes({ titulo: 'Qual sócio?', sub: 'Pagador não identificado', acoes: socios.map(s => ({
                icone: 'user', titulo: s, aoTocar: () => criarRepasseDireto(fingerprintId, s)
            })) });
        }

        async function criarRepasseDireto(fingerprintId, nomeSocioCompleto) {
            const f = conciliacaoUniCache.find(x => x.id === fingerprintId);
            if (!f) return;
            fecharSheet();
            mostrarCarregamentoGlobal('Registrando repasse…');
            try {
                const primeiroNome = nomeSocioCompleto.split(' ')[0];
                const primeiroNomeFormatado = primeiroNome.charAt(0) + primeiroNome.slice(1).toLowerCase();
                const rep = {
                    id: 'rep_' + Date.now() + Math.random().toString(36).substr(2, 4),
                    socio: nomeSocioCompleto, mes: dataParaCompetencia(f.data), valor: Math.abs(f.valor), // v1.85.0 — nome completo
                    dataReal: formatarDataBR(f.data), timestamp: Date.now(), chaveTransacaoOrigem: f.chave || null
                };
                await sincronizarRepasseSupabase(rep);
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('conciliacao', { id: fingerprintId, acao: 'marcar_repasse' });
                esconderCarregamentoGlobal(); mostrarToast('Repasse registrado!', 'success');
                registrarLog('conciliacao.marcar_repasse', { fingerprintId, socio: primeiroNomeFormatado });
                await carregarConciliacaoUnificada();
            } catch (err) { esconderCarregamentoGlobal(); mostrarToast('Erro: ' + err.message, 'danger'); }
        }

        async function confirmarVincularConciliacaoRecebimento(fingerprintId, mensalidadeId, f) {
            fecharSheet();
            mostrarCarregamentoGlobal('Vinculando…');
            try {
                const { error } = await dbAuth.rpc('fn_extrato_vincular_recebimento', {
                    p_mensalidade_id: mensalidadeId, p_valor: f.valor, p_data: f.data,
                    p_razao_social: f.razao_social, p_chave: f.chave || null,
                });
                if (error) throw error;
                // v1.179.5 — pedido do Nicola (Resumo da conciliação): marca
                // o canal desta confirmação manual. Sem trigger disputando
                // esse campo (diferente de regra_codigo), seguro fazer aqui.
                await dbAuth.from('extrato_fingerprints').update({ canal: 'app' }).eq('id', fingerprintId);
                mensalidades = await carregarMensalidadesSupabase();
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('conciliacao', { id: fingerprintId, acao: 'vincular_recebimento', mensalidadeId });
                esconderCarregamentoGlobal(); mostrarToast('Vinculado!', 'success');
                registrarLog('conciliacao.vincular_recebimento', { fingerprintId, mensalidadeId });
                await carregarConciliacaoUnificada();
            } catch (err) { esconderCarregamentoGlobal(); mostrarToast('Erro: ' + err.message, 'danger'); }
        }

        // v1.6.1 — Etapa 8, resto (retirada do painel de Pendências legado a
        // pedido do Nicola): busca manual de verdade, substitui a dependência
        // de "role até o painel antigo, escolha no <select> gigante". Mesmo
        // filtro de mensalidade em aberto que o painel antigo usava
        // (status 'Inadimplente' cobre pendente e atrasado — ver
        // mapStatusMensalidadeSupabaseParaAntigo), agora buscável por nome.
        export function abrirBuscarMensalidadeManual(fingerprintId) {
            const f = conciliacaoUniCache.find(x => x.id === fingerprintId);
            if (!f) return;
            // v1.98.0 — sem %: primeiro os contratos com o mesmo CPF/CNPJ do extrato, depois o mesmo nome, depois os outros.
            const digExt = String(f.documento_original || '').replace(/\D/g, '');
            const normNome = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ')
                .replace(/ (DA|DE|DO|DAS|DOS|E)(?= )/g, ' ').replace(/\s+/g, ' ').trim();
            const nomeExt = normNome(limparRotuloConciliacao(f.razao_social));
            const abertas = mensalidades.filter(m => m.status === 'Inadimplente').map(m => {
                const c = contratos.find(x => x.id === m.contratoId);
                const imo = c ? imoveis.find(i => i.id === c.imovelId) : null;
                const local = imo ? `${imo.empreendimento}${imo.enderecoRua ? ' - ' + imo.enderecoRua : ''}` : '';
                const grupo = digExt && c && String(c.cpf || '').replace(/\D/g, '') === digExt ? 0 : (nomeExt && c && normNome(c.locatario) === nomeExt ? 1 : 2);
                return { id: m.id, nome: c ? c.locatario : '(sem contrato)', ctx: `Ref ${m.referencia}${local ? ' · ' + local : ''}`, valor: m.valorConfirmado, grupo,
                    ref: m.referencia || '', refOrd: vmRefOrdem(m.referencia) };
            }).sort((a, b) => a.grupo - b.grupo || a.nome.localeCompare(b.nome) || a.refOrd - b.refOrd); // v1.117.0 — mesmo locatário em ordem de competência
            const TIT_GRUPO = ['Mesmo CPF/CNPJ do extrato', 'Mesmo nome do extrato', 'Outros em aberto'];

            const valorAbs = Math.abs(parseFloat(f.valor)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            const corpoLista = abertas.length
                ? abertas.map((l, i) => (i === 0 || abertas[i - 1].grupo !== l.grupo ? `<div class="rz-group" data-grupo="${l.grupo}">${TIT_GRUPO[l.grupo]}</div>` : '') + `<div class="rz-row rz-link" data-txt="${rzEsc(l.nome.toLowerCase())}" data-grupo-item="${l.grupo}" data-valor="${Number(l.valor) || 0}" data-ref="${rzEsc(l.ref)}" onclick="selecionarMensalidadeManual('${fingerprintId}','${l.id}')"><div class="rz-ic"><svg data-lucide="file-text"></svg></div><div class="rz-tx"><b>${rzEsc(l.nome)}</b><span>${rzEsc(l.ctx)}</span></div><div class="rz-rt"><b>R$ ${Number(l.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</b></div></div>`).join('')
                : '<p style="font-size:var(--fs-sec,12.5px);color:var(--sage);padding:8px 0">Nenhum recebimento em aberto no momento.</p>';

            // v1.117.0 — competências que existem na lista, em ordem de calendário
            const comps = [...new Set(abertas.map(l => l.ref).filter(Boolean))].sort((a, b) => vmRefOrdem(a) - vmRefOrdem(b));
            const optsComp = '<option value="">Todas</option>' + comps.map(r => `<option value="${rzEsc(r)}">${rzEsc(r)}</option>`).join('');
            abrirSheet(rzSheetCabecalho('Vincular a um recebimento', `${rotuloLinhaExtrato(f)} · R$ ${valorAbs} · ${formatarDataBR(f.data)}`) +
                `<div class="rz-sh-b">
                    <div class="rz-f"><label>Buscar locatário</label><input id="vm-busca" oninput="filtrarVincularManual()" placeholder="Nome do locatário"></div>
                    <div class="rz-f2 rz-f2-curto">
                        <div class="rz-f"><label>Valor de (R$)</label><input id="vm-vmin" type="number" step="0.01" inputmode="decimal" oninput="filtrarVincularManual()" placeholder="0,00"></div>
                        <div class="rz-f"><label>Até (R$)</label><input id="vm-vmax" type="number" step="0.01" inputmode="decimal" oninput="filtrarVincularManual()" placeholder="0,00"></div>
                    </div>
                    <div class="rz-f"><label>Competência</label><select id="vm-comp" onchange="filtrarVincularManual()">${optsComp}</select></div>
                    <div class="rz-card rz-list"><div id="vm-lista">${corpoLista}</div>
                        <p id="vm-vazio" class="hidden" style="font-size:var(--fs-sec,12.5px);color:var(--sage);padding:8px 0">Nenhum recebimento com esses filtros.</p></div>
                </div>`);
        }

        // v1.117.0 (02/12/2026, demanda c9fdf8e2) — nome + faixa de valores (de/até, cada ponta opcional) + competência, juntos.
        // O título do grupo some quando nenhuma linha dele sobra; sem resultado, mensagem. Sem filtro, a lista é a de antes.
        function vmRefOrdem(ref) {
            const m = String(ref || '').match(/^(\d{1,2})\/(\d{4})$/);
            return m ? Number(m[2]) * 12 + Number(m[1]) : 0;
        }
        export function filtrarVincularManual(termo) {
            const busca = document.getElementById('vm-busca');
            const t = String(termo ?? busca?.value ?? '').toLowerCase();
            const num = (id) => { const v = document.getElementById(id)?.value; return v === '' || v == null ? null : Number(v); };
            const vmin = num('vm-vmin'), vmax = num('vm-vmax');
            const comp = document.getElementById('vm-comp')?.value || '';
            const visiveis = new Set();
            let n = 0;
            document.querySelectorAll('#vm-lista .rz-row').forEach(r => {
                const v = Number(r.dataset.valor) || 0;
                const ok = r.dataset.txt.includes(t) && (vmin === null || isNaN(vmin) || v >= vmin - 0.005)
                    && (vmax === null || isNaN(vmax) || v <= vmax + 0.005) && (!comp || r.dataset.ref === comp);
                r.classList.toggle('hidden', !ok);
                if (ok) { n++; visiveis.add(r.dataset.grupoItem); }
            });
            document.querySelectorAll('#vm-lista .rz-group[data-grupo]').forEach(g => g.classList.toggle('hidden', !visiveis.has(g.dataset.grupo)));
            document.getElementById('vm-vazio')?.classList.toggle('hidden', n > 0 || !document.querySelector('#vm-lista .rz-row'));
        }

        export function selecionarMensalidadeManual(fingerprintId, mensalidadeId) {
            const f = conciliacaoUniCache.find(x => x.id === fingerprintId);
            if (f) confirmarVincularConciliacaoRecebimento(fingerprintId, mensalidadeId, f);
        }

        async function confirmarVincularConciliacaoSaida(fingerprintId, lancamentoId) {
            fecharSheet();
            mostrarCarregamentoGlobal('Vinculando…');
            try {
                const { error } = await dbAuth.rpc('fn_extrato_vincular_saida', { p_fingerprint_id: fingerprintId, p_lancamento_id: lancamentoId });
                if (error) throw error;
                await dbAuth.from('extrato_fingerprints').update({ canal: 'app' }).eq('id', fingerprintId);
                // v1.178.8 — achado do Nicola: abrir uma despesa já
                // conciliada caía no formulário de "nova" — abrirEditarDespesa
                // busca em `lancamentos` (array em memória), que nunca era
                // recarregado depois de vincular/criar saída aqui.
                lancamentos = await carregarLancamentosSupabase();
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('conciliacao', { id: fingerprintId, acao: 'vincular_saida', lancamentoId });
                esconderCarregamentoGlobal(); mostrarToast('Vinculado!', 'success');
                registrarLog('conciliacao.vincular_saida', { fingerprintId, lancamentoId });
                await carregarConciliacaoUnificada();
            } catch (err) { esconderCarregamentoGlobal(); mostrarToast('Erro: ' + err.message, 'danger'); }
        }

        async function confirmarCriarSaidaConciliacao(fingerprintId, categoria, descricao) {
            fecharSheet();
            mostrarCarregamentoGlobal('Criando saída…');
            try {
                const { error } = await dbAuth.rpc('fn_extrato_criar_saida', { p_fingerprint_id: fingerprintId, p_categoria: categoria, p_descricao: descricao || null });
                if (error) throw error;
                await dbAuth.from('extrato_fingerprints').update({ canal: 'app' }).eq('id', fingerprintId);
                lancamentos = await carregarLancamentosSupabase();
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('conciliacao', { id: fingerprintId, acao: 'criar_saida' });
                esconderCarregamentoGlobal(); mostrarToast('Saída criada!', 'success');
                registrarLog('conciliacao.criar_saida', { fingerprintId, categoria });
                await carregarConciliacaoUnificada();
            } catch (err) { esconderCarregamentoGlobal(); mostrarToast('Erro: ' + err.message, 'danger'); }
        }

        function abrirFormNaoControlarConciliacao(fingerprintId) {
            abrirSheetForm({
                titulo: 'Não controlar', sub: 'A linha do banco fica',
                corpo: `<div class="mb-1"><label class="block text-xs font-bold text-gray-600">Observação (opcional)</label><textarea id="nc-obs" rows="2" class="w-full p-2 border rounded text-sm mt-1"></textarea></div>`,
                rotuloSalvar: 'Confirmar',
                aoSalvar: () => { confirmarNaoControlarConciliacao(fingerprintId, document.getElementById('nc-obs').value); return false; },
            });
        }

        async function confirmarNaoControlarConciliacao(fingerprintId, observacao) {
            fecharSheet();
            mostrarCarregamentoGlobal('Salvando…');
            try {
                const { error } = await dbAuth.rpc('fn_extrato_marcar_nao_controlado', { p_fingerprint_id: fingerprintId, p_observacao: observacao || null });
                if (error) throw error;
                await dbAuth.from('extrato_fingerprints').update({ canal: 'app' }).eq('id', fingerprintId);
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('conciliacao', { id: fingerprintId, acao: 'nao_controlado' });
                esconderCarregamentoGlobal(); mostrarToast('Marcado como não controlado.', 'success');
                registrarLog('conciliacao.nao_controlado', { fingerprintId });
                await carregarConciliacaoUnificada();
            } catch (err) { esconderCarregamentoGlobal(); mostrarToast('Erro: ' + err.message, 'danger'); }
        }

        // v1.6.0 — Etapa 8: exportada — agora também chamada via onclick=""
        // (string HTML, escopo global) na linha "Automática" da lista, além
        // do aoTocar de sempre (closure de módulo, não precisava de export).
        export async function confirmarEstornarConciliacaoSaida(fingerprintId) {
            fecharSheet();
            if (!await rzConfirmar({ titulo: 'Estornar conciliação', impacto: 'Se a despesa foi criada a partir desta linha, ela some; se já existia, volta para prevista.', rotuloConfirmar: 'Estornar' })) return;
            (async () => {
                mostrarCarregamentoGlobal('Estornando…');
                try {
                    const { error } = await dbAuth.rpc('fn_extrato_estornar_vinculo', { p_fingerprint_id: fingerprintId });
                    if (error) throw error;
                    // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                    emitirEscrita('conciliacao', { id: fingerprintId, acao: 'estornar' });
                    esconderCarregamentoGlobal(); mostrarToast('Estornado.', 'success');
                    registrarLog('conciliacao.estornar_saida', { fingerprintId });
                    await carregarConciliacaoUnificada();
                } catch (err) { esconderCarregamentoGlobal(); mostrarToast('Erro: ' + err.message, 'danger'); }
            })();
        }

        export async function excluirLancamentoMensal(menId) {

            const men = mensalidades.find(m => m.id === menId);

            // CORRIGIDO (v1.39.4) — mesmo problema de id desatualizado do
            // liquidarMensalidade (ver saveAll). Antes só dava "return"
            // silencioso; agora autocorrige e avisa.
            if (!men) {
                mostrarToast('Lista atualizada. Tente de novo.', 'danger');
                renderMensalidades();
                return;
            }

            if (men.status !== 'Inadimplente') {

                rzToast('Já recebido: use Estornar.', { tipo: 'info' });

                return;

            }

            if (!await rzConfirmar({ titulo: 'Excluir recebimento', impacto: 'O recebimento pendente some do Financeiro. Não dá para desfazer.', destrutivo: true, rotuloConfirmar: 'Excluir recebimento' })) return;

            // CORRIGIDO (v1.39.4) — antes o delete() disparava SEM await (fire
            // and forget) e o código seguia em frente imediatamente, sem saber
            // se deu certo. Se desse erro, o item já tinha sumido da tela
            // (removido do array logo depois) e da lista local salva — ou
            // seja, o usuário via "excluído com sucesso" mesmo se a exclusão
            // real no banco tivesse falhado. Agora aguarda a confirmação do
            // banco antes de tirar da tela.
            mostrarCarregamentoGlobal("Excluindo...");
            try {
                const { error } = await dbAuth.from('mensalidades').delete().eq('id', menId);
                if (error) throw error;

                mensalidades = mensalidades.filter(m => m.id !== menId);
                registrarLog('mensal.excluir', { mensalidadeId: menId, referencia: men.referencia });
                localStorage.setItem(chaveLocal('mensalidades'), JSON.stringify(mensalidades));
                // v1.17.0 (Fase 1 do wrapper de escrita) — ver changelog do topo.
                emitirEscrita('mensalidade', { id: menId, acao: 'excluir' });

                esconderCarregamentoGlobal();
                mostrarToast("Lançamento excluído.", 'success');
                renderMensalidades();
                renderInadimplencia();
                renderSociosDistribricao();
                renderRelatorios();
            } catch (err) {
                esconderCarregamentoGlobal();
                rzToast('Não consegui excluir: ' + err.message, { tipo: 'danger' });
                logScreen('Erro ao excluir mensalidade: ' + err.message, true);
            }

        }

        // ENTREGA F.3 (21/09/2026) — perdeu o <select> de competência (ver
        // nota grande no topo do arquivo): a lista agora lê
        // financeiroCompetenciaAtual direto, sem popular opção nenhuma pra
        // isso. Locatário/Empreendimento/Imóvel continuam como antes.
        export function popularFiltrosMensal() {

            const selLoc = document.getElementById('men-filtro-locatario');

            const selImo = document.getElementById('men-filtro-imovel');

            const selEmp = document.getElementById('men-filtro-empreendimento');

            if (!selLoc || !selImo) return;

            const valLoc = selLoc.value || 'todos';

            const valImo = selImo.value || 'todos';

            const locatarios = [...new Set(contratos.map(c => c.locatario))].sort();

            selLoc.innerHTML = '<option value="todos">Todos</option>' + locatarios.map(l => `<option value="${l}">${l}</option>`).join('');

            // CORRIGIDO — "men-filtro-imovel" agora é o mesmo seletor customizado
            // usado em Contrato/Métricas (input escondido + botão), não precisa
            // mais reconstruir opções aqui.
            if (selEmp) popularFiltroSelect('men-filtro-empreendimento', imoveis.map(i => i.empreendimento));

            // Restaura a seleção anterior (o padrão inicial já é "todos" via option acima).

            selLoc.value = locatarios.includes(valLoc) ? valLoc : 'todos';

            selImo.value = imoveis.some(i => i.id === valImo) ? valImo : 'todos';

            const imoSelecionadoMen = imoveis.find(i => i.id === selImo.value);
            const resumoBtnMen = document.getElementById('men-filtro-imovel-resumo');
            if (resumoBtnMen) resumoBtnMen.textContent = imoSelecionadoMen
                ? `[${imoSelecionadoMen.empreendimento || '-'}] ${imoSelecionadoMen.enderecoRua || ''}, ${imoSelecionadoMen.enderecoNum || ''}`
                : 'Todos';

        }

        // v1.6.5 — rzAcoesRecebimentos() removida (achado do Nicola): o "+"
        // que a chamava saiu de Recebimentos — Importar/Reprocessar/Painel
        // de conciliação (o menu que ela abria) ficaram redundantes com a
        // aba própria de Conciliação. "Gerar mês" já tinha saído antes
        // (v1.177.0, Etapa 7).

        export function rzAcoesMensalidade(menId) {
            const men = mensalidades.find(m => m.id === menId); if (!men || typeof abrirSheetAcoes !== 'function') return;
            const con = contratos.find(c => c.id === men.contratoId) || {};
            // v1.10.0 (18/09/2026, rodada 10) — imóvel e banco saíram da
            // linha da lista (renderMensalidades acima, achado "muito texto
            // na frente da data") e entram aqui, no sub do sheet que abre
            // ao tocar no item — "ao clicar, aí sim maiores informações".
            const imo = imoveis.find(i => i.id === con.imovelId);
            const localImovel = imo ? `${imo.empreendimento || ''} · ${imo.enderecoRua || ''}, ${imo.enderecoNum || ''}` : '';
            const sub = `${con.locatario || ''} · ${men.referencia}${localImovel ? ' · ' + localImovel : ''}${men.banco ? ' · ' + men.banco : ''}`;
            if (men.status === 'Pago') {
                const acoesPago = [
                    { icone: 'receipt', titulo: 'Recibo', sub: 'Gerar ou reenviar', codigo: 'recibo.gerar', aoTocar: () => abrirModalOpcoesRecibo(men.id, con.id) },
                    { icone: 'history', titulo: 'Histórico', sub: 'Quem baixou e por onde', aoTocar: () => abrirHistoricoRecebimento(men.id) }, // v1.108.0
                ];
                // v1.23.0 (Fase 6 fiscal) — status fiscal do recebimento no
                // subtítulo; o toque abre a tela Fiscal da competência já nas
                // ações dele. Só com a rotina fiscal ligada (mesma regra do botão).
                if (window.RZ_FIN_FISCAL?.ligada && typeof window.abrirFiscalCompetencia === 'function') {
                    const ROTULO_FISCAL = { a_preparar: 'A preparar', falta_dado: 'Falta dado para a nota', preparada: 'Rascunho preparado',
                        com_contador: 'Com o contador', emitida: 'Nota emitida', sem_nota: 'Não gera nota', aguardando_recebimento: 'Aguardando pagamento' };
                    const stFiscal = window.RZ_FIN_FISCAL_REC ? window.RZ_FIN_FISCAL_REC[men.id] : null;
                    acoesPago.push({ icone: 'file-check-2', titulo: 'Nota fiscal', sub: ROTULO_FISCAL[stFiscal] || 'Preparar, ver ou registrar a NFS-e',
                                     aoTocar: () => window.abrirFiscalCompetencia(window.RZ_FIN_COMPETENCIA || null, men.id) });
                }
                // CORRIGIDO v1.15.0 (REGRAS §11.1, achado nesta mesma
                // entrega) — competência fechada permite só "gerar recibo e
                // ver detalhes, nunca alterar" (pedido explícito). O trigger
                // fn_trg_bloquear_edicao_competencia_fechada já barra a
                // GRAVAÇÃO de Estornar/incluir_contabilidade no banco; sem
                // este `if`, o menu continuava oferecendo as duas ações como
                // se fossem dar certo, só falhando (com um erro cru) depois
                // do toque. window.RZ_FIN_COMPETENCIA_FECHADA vem de
                // fechamento.js (ponte, módulos isolados).
                const compFechada = typeof window !== 'undefined' && window.RZ_FIN_COMPETENCIA_FECHADA === true;
                if (!compFechada) {
                    acoesPago.push({ icone: 'undo-2', titulo: 'Estornar', sub: 'Volta pra "a receber"', tipo: 'bad', codigo: 'mensal.estornar', aoTocar: () => estornarMensalidade(men.id) });
                    // v1.24.0 (demanda d92a6dfc) — correção pós-baixa de
                    // bruto/taxa/líquido, com motivo obrigatório e
                    // auditoria (fn_mensalidade_valores_ajustar); mesma
                    // trava de competência fechada das ações acima.
                    acoesPago.push({ icone: 'sliders-horizontal', titulo: 'Ajustar valores', sub: 'Bruto, taxa e líquido', codigo: 'mensal.baixar', aoTocar: () => abrirAjusteValoresMensalidade(men.id) });
                }
                // v1.179.5 — pedido do Nicola: "Resumo da conciliação" em
                // todo item conciliado, não só na aba Conciliação — só
                // aparece quando esta mensalidade veio de fato de uma
                // conciliação (chaveTransacaoOrigem só é setado por
                // fn_extrato_vincular_recebimento; "Dar baixa" manual pelo
                // formulário não passa por ali, não tem o que resumir).
                if (men.chaveTransacaoOrigem) {
                    acoesPago.push({ icone: 'file-search', titulo: 'Resumo da conciliação', sub: 'Data, origem, modo e canal', aoTocar: () => abrirResumoConciliacaoPorDestino('mensalidade', men.id) });
                }
                // Entrega F.3/F.4 (21/09/2026, pedido explícito) — todo item
                // baixado entra no pacote do contador por padrão; esta ação
                // permite desmarcar (ou remarcar) 1 item, controlada pela
                // funcionalidade financeiro.contabilidade_ajustar (ACE-03) —
                // rzMostrarBloqueio(a.codigo) barra sozinho quem não tem
                // acesso, mesmo padrão das outras ações com `codigo`. Some
                // com a competência fechada (ver comentário acima).
                if (!compFechada) {
                    acoesPago.push({
                        icone: men.incluirContabilidade === false ? 'plus-circle' : 'ban',
                        titulo: men.incluirContabilidade === false ? 'Incluir na contabilidade' : 'Fora da contabilidade',
                        sub: 'Pacote do contador',
                        codigo: 'financeiro.contabilidade_ajustar',
                        aoTocar: () => alternarIncluirContabilidade('mensalidade', men.id),
                    });
                }
                acoesPago.push(...financeiroAcaoConta('mensalidade', men.id, men.contaId, (v) => { men.contaId = v; renderMensalidades(); })); // v1.33.0
                acoesPago.push(...financeiroAcaoDivisao('mensalidade', men.id, Number(men.valorConfirmado ?? men.valor ?? 0), men.divisaoAjustada, (aj) => { men.divisaoAjustada = aj; renderMensalidades(); })); // v1.35.0
                abrirSheetAcoes({ titulo: 'Recebimento', sub, acoes: acoesPago });
                return;
            }
            const emAtraso = mensalidadeEmAtraso(men);
            const valorMen = Number(men.valorConfirmado ?? men.valor ?? 0);
            const provavel = recExtrato && recExtrato[men.id]; // v1.108.0 (08dd8ec3)
            abrirSheetAcoes({ titulo: emAtraso ? 'Em atraso' : 'A receber', sub, acoes: [
                ...(provavel ? [{ icone: 'sparkles', tipo: 'ia', titulo: `Extrato provável · ${Math.round(Number(provavel.sug.confianca) || 0)}%`,
                    sub: `${formatarDataBR(provavel.f.data)} · R$ ${fmtBR(Math.abs(parseFloat(provavel.f.valor)) || 0)} · ${provavel.f.razao_social || ''}`, codigo: 'mensal.baixar',
                    aoTocar: () => rzAbrirBaixaMensalidade(men.id) }] : []),
                { icone: 'check', titulo: 'Dar baixa', sub: 'Registrar o recebimento', codigo: 'mensal.baixar', aoTocar: () => rzAbrirBaixaMensalidade(men.id) },
                ...(emAtraso ? [{ icone: 'message-circle', titulo: 'Cobrar pelo WhatsApp', sub: 'Aviso com o Pix', codigo: 'cobrar.lembrete',
                    aoTocar: () => financeiroCobrarMensalidade(men.id) }] : []), // v1.44.0 — mesma função do deslize
                ...financeiroAcaoConta('mensalidade', men.id, men.contaId, (v) => { men.contaId = v; renderMensalidades(); }), // v1.33.0
                ...financeiroAcaoDivisao('mensalidade', men.id, valorMen, men.divisaoAjustada, (aj) => { men.divisaoAjustada = aj; renderMensalidades(); }), // v1.35.0
                { icone: 'history', titulo: 'Histórico', sub: 'Atrasos, ajustes e estornos', aoTocar: () => abrirHistoricoRecebimento(men.id) }, // v1.108.0
                { icone: 'trash-2', titulo: 'Excluir lançamento', tipo: 'bad', codigo: 'mensal.excluir', aoTocar: () => excluirLancamentoMensal(men.id) },
            ] });
        }

        export function rzAbrirBaixaMensalidade(menId) {
            const men = mensalidades.find(m => m.id === menId); if (!men || typeof abrirSheetForm !== 'function') return;
            const con = contratos.find(c => c.id === men.contratoId) || {};
            const imo = imoveis.find(i => i.id === con.imovelId);
            const partesRef = men.referencia.split('/');
            const diaVenc = con.vencimentoDia || 15;
            const dataPadrao = `${partesRef[1]}-${partesRef[0]}-${diaVenc < 10 ? '0' + diaVenc : diaVenc}`;
            const temEnergia = imo?.energiaRumo === 'Sim';
            // v1.24.0 — bruto/taxa vêm do que a geração mensal já calculou
            // (fn_gerar_mensalidades_competencia grava os 3 desde a Fase 2
            // fiscal); sem administradora os 2 são iguais ao líquido.
            const bruto0 = men.valorBruto != null ? men.valorBruto : (men.valorConfirmado || 0);
            const taxa0 = men.valorTaxaAdm || 0;
            // mesmos ids que liquidarMensalidade() lê — o sheet vive no <body>
            const corpo = `<div id="rec-ext-${men.id}"></div>
                <div class="rz-f2">
                    <div class="rz-f"><label>Forma de recebimento</label><select id="banco-${men.id}"><option value="PIX">PIX</option><option value="Boleto">Boleto</option><option value="Dinheiro">Dinheiro</option><option value="Transferência">Transferência</option><option value="Cheque">Cheque</option></select></div>
                    <div class="rz-f"><label>Data do recebimento <i>*</i></label><input type="date" id="data-${men.id}" value="${dataPadrao}"></div>
                </div>
                <div class="rz-group" style="margin-top:4px">Valores</div>
                <div class="rz-f2">
                    <div class="rz-f"><label>Aluguel bruto (R$)</label><input type="number" step="0.01" id="bruto-${men.id}" value="${bruto0}" oninput="recalcularValoresBaixaBruto('${men.id}','bruto')"></div>
                    <div class="rz-f"><label>Taxa da administradora (R$)</label><input type="number" step="0.01" id="taxa-${men.id}" value="${taxa0}" oninput="recalcularValoresBaixaBruto('${men.id}','taxa')"></div>
                </div>
                <div class="rz-f2">
                    <div class="rz-f"><label>Líquido recebido (R$) <i>*</i></label><input type="number" step="0.01" id="valor-${men.id}" value="${men.valorConfirmado || 0}" oninput="recalcularValoresBaixaBruto('${men.id}','liquido')"></div>
                    <div class="rz-f"><label>Observação interna</label><input type="text" id="obs-${men.id}" placeholder="Ex.: desconto"></div>
                </div>
                <span class="rz-hint">Sem administradora, taxa é 0 e o líquido é igual ao bruto.</span>
                <div class="rz-group" style="margin-top:4px">Extras</div>
                <div class="rz-f2">
                    ${temEnergia ? `<div class="rz-f"><label>Energia (R$)</label><input type="number" step="0.01" id="energia-${men.id}" value="0"></div>` : ''}
                    <div class="rz-f"><label>Multa / juros (R$)</label><input type="number" step="0.01" id="multa-${men.id}" value="0" data-multa-anterior="0" oninput="recalcularTotalBaixaExtra('${men.id}')"></div>
                </div>`;
            abrirSheetForm({ titulo: 'Dar baixa', sub: `${con.locatario || ''} · ${men.referencia} · ${formatarMoedaBR(men.valorConfirmado)}`, corpo, rotuloSalvar: 'Confirmar recebimento',
                aoSalvar: async () => { const ok = await liquidarMensalidade(men.id); recExtratoInvalidar(); return ok; } });
            recPreencherCartaoExtrato(men); // v1.108.0 (08dd8ec3) — extrato provável para conferir
        }


        // ===================================================================
        // v1.108.0 (26/11/2026, demanda 08dd8ec3; de acordo do Nicola 08:06) — RECEBIMENTO RASTREÁVEL
        // (1) Histórico do recebimento: quem baixou, quando, por qual canal e processo (status_historico, gravado pelo
        //     trg_mensalidade_historico; antes de 26/11 cai no registro de ações e na linha do extrato ligada).
        // (2) Extrato provável: a mesma leitura da Conciliação (fn_conciliacao_sugestoes, 1 chamada) invertida por recebimento —
        //     selo "✨ N%" nos itens em aberto/atraso e cartão no Dar baixa com a linha do extrato para conferir e
        //     "Usar o extrato" (vínculo pela fn_extrato_vincular_recebimento) ou "Confirmar recebimento" (baixa manual).
        // ===================================================================
        let recExtrato = null, recExtratoEm = 0, recExtratoPromessa = null;
        function recExtratoInvalidar() { recExtrato = null; recExtratoEm = 0; }
        async function recCarregarExtratoProvavel(forcar = false) {
            if (!forcar && recExtrato && Date.now() - recExtratoEm < 180000) return recExtrato;
            if (recExtratoPromessa) return recExtratoPromessa;
            recExtratoPromessa = (async () => {
                const mapa = {};
                try {
                    const { data: sug, error } = await dbAuth.rpc('fn_conciliacao_sugestoes', { p_cliente_id: CLIENTE_ID_SUPABASE, p_ids: null });
                    if (error) throw error;
                    const alvo = (sug || []).filter(s => s.destino_tipo === 'mensalidade' && s.destino_id && ['dar_baixa', 'sugerir_recebimento'].includes(s.acao));
                    const ids = [...new Set(alvo.map(s => s.fingerprint_id))], fps = {};
                    for (let i = 0; i < ids.length; i += 150) {
                        const { data } = await dbAuth.from('extrato_fingerprints')
                            .select('id, data, valor, direcao, razao_social, documento_original, descricao_original, chave, banco_origem, status_conciliacao, observacao_usuario')
                            .in('id', ids.slice(i, i + 150)).eq('status_conciliacao', 'pendente');
                        (data || []).forEach(f => { fps[f.id] = f; });
                    }
                    alvo.forEach(s => {
                        const f = fps[s.fingerprint_id];
                        if (!f || f.direcao !== 'entrada') return;
                        if (String(f.observacao_usuario || '').includes('[rec:')) return; // v1.109.0 — pagamento já baixado noutro mês: não é extrato provável
                        const atual = mapa[s.destino_id];
                        if (!atual || Number(s.confianca) > Number(atual.sug.confianca)) mapa[s.destino_id] = { sug: s, f };
                    });
                } catch (e) { console.warn('[rz] extrato provável', e?.message || e); }
                recExtrato = mapa; recExtratoEm = Date.now(); recExtratoPromessa = null;
                return mapa;
            })();
            return recExtratoPromessa;
        }
        // selo da linha (só para recebimento em aberto com linha do extrato pendente que aponta para ele)
        function recSeloExtrato(menId) {
            const x = recExtrato && recExtrato[menId];
            if (!x) return '';
            // v1.108.1 — <em>, não <span>: dentro de .rz-tx a regra ".rz-row .rz-tx span{display:block}" esticava o selo na largura toda
            return `<em class="rz-ia-tag" style="font-style:normal;margin-left:6px;vertical-align:middle" title="Há uma linha do extrato que pode ser este pagamento"><svg data-lucide="sparkles"></svg>${Math.round(Number(x.sug.confianca) || 0)}% extrato</em>`;
        }
        // primeira vez: carrega e redesenha as duas listas uma vez (sem laço: o mapa já existe na volta)
        function recGarantirExtrato() {
            if (recExtrato || recExtratoPromessa) return;
            recCarregarExtratoProvavel().then(() => {
                if (document.getElementById('lista-mensalidades')) renderMensalidades();
                if (document.getElementById('lista-inadimplencia')?.childElementCount) renderInadimplencia();
            });
        }
        function recCartaoExtratoHtml(men, x) {
            const e = escapeHtmlSaidas, f = x.f, pct = Math.round(Number(x.sug.confianca) || 0);
            const dig = String(f.documento_original || '').replace(/\D/g, '');
            const doc = dig.length === 14 ? dig.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
                : dig.length === 11 ? dig.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4') : '';
            const vExt = Math.abs(parseFloat(f.valor)) || 0, vMen = Number(men.valorConfirmado ?? men.valor ?? 0);
            const linhas = [['Extrato', `${formatarDataBR(f.data)} · + R$ ${fmtBR(vExt)}${f.banco_origem ? ' · ' + f.banco_origem : ''}`],
                ['Nome no banco', f.razao_social || '—']];
            if (doc) linhas.push([dig.length === 14 ? 'CNPJ' : 'CPF', doc]);
            if (f.descricao_original) linhas.push(['Histórico', f.descricao_original]);
            linhas.push([`Raiz IA · ${pct}%`, x.sug.detalhe || 'Pode ser este pagamento']);
            const dif = Math.abs(vExt - vMen) > 0.009
                ? `<span class="rz-hint">O extrato tem R$ ${fmtBR(vExt)} e o recebimento R$ ${fmtBR(vMen)}: usando o extrato, vale o valor do extrato.</span>` : '';
            return `<div class="rz-card" style="margin-bottom:12px;border-color:var(--sprout)">
                <div class="rz-card-h"><h3 style="display:flex;align-items:center;gap:6px"><svg data-lucide="sparkles" style="width:16px;height:16px"></svg>Extrato provável</h3><span class="rz-sub">confira</span></div>
                <div class="rz-kv">${linhas.map(([r, v]) => `<div class="rz-full"><small>${e(r)}</small><b style="font-weight:500;font-size:var(--fs-sec,12.5px)">${e(v)}</b></div>`).join('')}</div>
                ${dif}
                <button type="button" class="rz-btn rz-btn-1 rz-wide" style="margin-top:10px" data-rec-usar-extrato="${men.id}"><svg data-lucide="link-2"></svg>Usar o extrato</button>
                <span class="rz-hint">Ou preencha abaixo e toque em "Confirmar recebimento" para a baixa manual.</span></div>`;
        }
        async function recPreencherCartaoExtrato(men) {
            const alvo = document.getElementById('rec-ext-' + men.id); if (!alvo) return;
            const mapa = await recCarregarExtratoProvavel();
            const x = mapa[men.id];
            if (!x || !document.body.contains(alvo)) return;
            alvo.innerHTML = recCartaoExtratoHtml(men, x);
            alvo.querySelector('[data-rec-usar-extrato]')?.addEventListener('click', () => recUsarExtrato(men.id));
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }
        async function recUsarExtrato(menId) {
            const x = recExtrato && recExtrato[menId]; if (!x) return;
            if (typeof rzMostrarBloqueio === 'function' && rzMostrarBloqueio('mensal.baixar')) return;
            await confirmarVincularConciliacaoRecebimento(x.f.id, menId, { ...x.f, valor: Math.abs(parseFloat(x.f.valor)) || 0 });
            recExtratoInvalidar();
            renderMensalidades();
            if (document.getElementById('lista-inadimplencia')?.childElementCount) renderInadimplencia();
        }

        const REC_PROCESSO = { motor: 'conciliação automática do extrato', extrato: 'ligado ao extrato', ligar_extrato: 'baixa manual ligada ao extrato',
            comprovante: 'comprovante no WhatsApp', manual: 'baixa manual', gateway: 'pagamento online', estorno: 'estorno', ajuste: 'ajuste de valores',
            vencimento: 'passou do vencimento', reabertura: 'voltou para a receber' };
        const REC_CANAL = { app: 'pelo app', bot: 'pelo robô do WhatsApp', whatsapp: 'pelo robô do WhatsApp', claude: 'pelo suporte', rotina: 'pela rotina automática', gestao: 'pelo Raiz Gestão' };
        function recQuando(iso) { const d = new Date(iso); return `${d.toLocaleDateString('pt-BR')} às ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`; }
        // v1.108.0 — histórico do recebimento (sheet só de leitura)
        export async function abrirHistoricoRecebimento(menId) {
            const men = mensalidades.find(m => m.id === menId); if (!men) return;
            const con = contratos.find(c => c.id === men.contratoId) || {};
            const e = escapeHtmlSaidas;
            abrirSheetForm({ titulo: 'Histórico do recebimento', sub: `${con.locatario || ''} · ${men.referencia}`, semRodape: true, empilhar: true,
                corpo: `<div id="rec-hist-${menId}">${typeof rzSkeleton === 'function' ? rzSkeleton('lista', 3) : 'Carregando…'}</div>` });
            const alvo = document.getElementById('rec-hist-' + menId);
            const linhas = [];
            try {
                const [{ data: hist }, { data: fps }, { data: logs }] = await Promise.all([
                    dbAuth.from('status_historico').select('de, para, gatilho, canal, motivo, dados, criado_em, pessoas(nome)')
                        .eq('cliente_id', CLIENTE_ID_SUPABASE).eq('entidade', 'mensalidade').eq('entidade_id', menId).order('criado_em', { ascending: false }).limit(40),
                    dbAuth.from('extrato_fingerprints').select('id, data, valor, razao_social, banco_origem, conciliado_em, canal, regra_codigo, pessoas:conciliado_por(nome)')
                        .eq('cliente_id', CLIENTE_ID_SUPABASE).eq('destino_tipo', 'mensalidade').eq('destino_id', menId).eq('status_conciliacao', 'conciliado'),
                    dbAuth.from('log_acessos').select('acao, detalhe, criado_em, pessoas(nome)').eq('cliente_id', CLIENTE_ID_SUPABASE)
                        .in('acao', ['mensal.baixar', 'mensal.estornar']).eq('detalhe->>mensalidadeId', menId).order('criado_em', { ascending: false }).limit(10),
                ]);
                const fpPorId = {}; (fps || []).forEach(f => { fpPorId[f.id] = f; });
                const txtExtrato = (f) => f ? `Extrato ${f.banco_origem || ''} ${formatarDataBR(f.data)} · ${f.razao_social || ''} · R$ ${fmtBR(Math.abs(parseFloat(f.valor)) || 0)}`.replace(/\s+/g, ' ') : '';
                (hist || []).forEach(h => {
                    const d = h.dados || {}, dep = d.depois || {}, ant = d.antes || {};
                    const titulo = h.para === 'pago' && h.de !== 'pago' ? `Recebido · R$ ${fmtBR(Number(dep.valor_confirmado) || 0)} em ${formatarDataBR(dep.data_pgto)}`
                        : h.de === 'pago' && h.para !== 'pago' ? 'Estornado · voltou para a receber'
                        : d.processo === 'vencimento' ? 'Ficou em atraso'
                        : `Valores · R$ ${fmtBR(Number(ant.valor_confirmado) || 0)} → R$ ${fmtBR(Number(dep.valor_confirmado) || 0)}`;
                    const quem = h.pessoas?.nome ? h.pessoas.nome.split(' ')[0] : (h.canal === 'rotina' ? 'Raiz' : 'sem registro de quem');
                    const sub = [recQuando(h.criado_em), quem, REC_CANAL[h.canal] || h.canal, REC_PROCESSO[d.processo] || d.processo].filter(Boolean).join(' · ');
                    const ext = d.fingerprint_id && fpPorId[d.fingerprint_id] ? txtExtrato(fpPorId[d.fingerprint_id]) : '';
                    linhas.push({ em: h.criado_em, titulo, sub: sub + (ext ? ' · ' + ext : '') + (h.motivo ? ' · ' + h.motivo : '') });
                });
                // antes do histórico (26/11/2026): a linha do extrato ligada e o registro de ações
                const temHist = (hist || []).some(h => h.para === 'pago');
                if (!temHist) {
                    (fps || []).forEach(f => linhas.push({ em: f.conciliado_em, titulo: 'Ligado ao extrato', sub: [f.conciliado_em ? recQuando(f.conciliado_em) : '',
                        f.pessoas?.nome ? f.pessoas.nome.split(' ')[0] : '', REC_CANAL[f.canal] || '', f.regra_codigo === 'CT05' ? 'baixa manual ligada ao extrato' : '', txtExtrato(f)].filter(Boolean).join(' · ') }));
                    (logs || []).forEach(l => linhas.push({ em: l.criado_em, titulo: l.acao === 'mensal.estornar' ? 'Estornado' : 'Baixa registrada',
                        sub: [recQuando(l.criado_em), l.pessoas?.nome ? l.pessoas.nome.split(' ')[0] : '', /whats|bot/i.test(JSON.stringify(l.detalhe || {})) ? 'pelo robô do WhatsApp' : 'pelo app'].filter(Boolean).join(' · ') }));
                }
                linhas.sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
            } catch (err) { console.warn('[rz] histórico do recebimento', err?.message || err); }
            if (!alvo || !document.body.contains(alvo)) return;
            const antigo = men.status === 'Pago' && !linhas.length
                ? `<p class="rz-desc">Baixa anterior a 26/11/2026, sem registro de quem fez.${men.banco ? ' Forma: ' + e(men.banco) + '.' : ''}${men.dataPgto ? ' Data: ' + formatarDataBR(men.dataPgto) + '.' : ''}</p>` : '';
            alvo.innerHTML = (linhas.length ? `<div class="rz-card rz-list">${linhas.map(l => `<div class="rz-row"><div class="rz-ic"><svg data-lucide="history"></svg></div>
                <div class="rz-tx"><b>${e(l.titulo)}</b><span>${e(l.sub)}</span></div></div>`).join('')}</div>` : (antigo || '<p class="rz-desc">Nada registrado ainda.</p>'))
                + `<span class="rz-hint">Desde 26/11/2026 toda baixa, estorno, atraso e ajuste fica aqui, com quem fez e por onde.</span>`;
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        // v1.24.0 (demanda d92a6dfc) — correção de bruto/taxa/líquido de um
        // recebimento JÁ pago (⋮ "Ajustar valores"). Diferente do Dar baixa
        // (gravação direta): passa por fn_mensalidade_valores_ajustar, que
        // exige motivo, grava histórico (mensalidade_valores_historico) e
        // respeita o mesmo trigger de competência fechada da tabela.
        export function abrirAjusteValoresMensalidade(menId) {
            const men = mensalidades.find(m => m.id === menId); if (!men || typeof abrirSheetForm !== 'function') return;
            const con = contratos.find(c => c.id === men.contratoId) || {};
            const bruto0 = men.valorBruto != null ? men.valorBruto : (men.valorConfirmado || 0);
            const taxa0 = men.valorTaxaAdm || 0;
            const corpo = `
                <div class="rz-f2">
                    <div class="rz-f"><label>Aluguel bruto (R$) <i>*</i></label><input type="number" step="0.01" id="aj-bruto-${men.id}" value="${bruto0}" oninput="recalcularAjusteValores('${men.id}','bruto')"></div>
                    <div class="rz-f"><label>Taxa da administradora (R$)</label><input type="number" step="0.01" id="aj-taxa-${men.id}" value="${taxa0}" oninput="recalcularAjusteValores('${men.id}','taxa')"></div>
                </div>
                <div class="rz-f"><label>Líquido recebido (R$) <i>*</i></label><input type="number" step="0.01" id="aj-liquido-${men.id}" value="${men.valorConfirmado || 0}" oninput="recalcularAjusteValores('${men.id}','liquido')"></div>
                <div class="rz-f"><label>Motivo do ajuste <i>*</i></label><textarea id="aj-motivo-${men.id}" rows="2" maxlength="300" placeholder="Ex.: taxa da administradora veio diferente do previsto"></textarea>
                    <span class="rz-hint">Fica registrado no histórico deste recebimento.</span></div>`;
            abrirSheetForm({
                titulo: 'Ajustar valores', sub: `${con.locatario || ''} · ${men.referencia} · ${formatarMoedaBR(men.valorConfirmado)}`,
                corpo, rotuloSalvar: 'Salvar ajuste',
                aoSalvar: async () => {
                    const bruto = parseFloat(document.getElementById(`aj-bruto-${men.id}`)?.value);
                    const taxa = parseFloat(document.getElementById(`aj-taxa-${men.id}`)?.value) || 0;
                    const liquido = parseFloat(document.getElementById(`aj-liquido-${men.id}`)?.value);
                    const motivo = (document.getElementById(`aj-motivo-${men.id}`)?.value || '').trim();
                    if (isNaN(bruto) || isNaN(liquido)) { mostrarToast('Preencha bruto e líquido.', 'info'); return false; }
                    if (!motivo) { mostrarToast('Informe o motivo do ajuste.', 'info'); return false; }
                    const { data, error } = await dbAuth.rpc('fn_mensalidade_valores_ajustar', {
                        p_mensalidade_id: men.id, p_valor_bruto: bruto, p_valor_taxa_adm: taxa, p_valor_confirmado: liquido,
                        p_motivo: motivo, p_pessoa_id: (typeof pessoaIdLogada !== 'undefined' ? pessoaIdLogada : null), p_canal: 'app',
                        p_acao: 'ajuste_pos_baixa',
                    });
                    if (error) { rzToast('Não consegui ajustar: ' + error.message, { tipo: 'danger' }); return false; }
                    const idx = mensalidades.findIndex(m => m.id === men.id);
                    if (idx !== -1) {
                        mensalidades[idx].valorBruto = data?.valor_bruto ?? bruto;
                        mensalidades[idx].valorTaxaAdm = data?.valor_taxa_adm ?? taxa;
                        mensalidades[idx].valorConfirmado = data?.valor_confirmado ?? liquido;
                        mensalidades[idx].valorBrutoEstimado = false;
                    }
                    mostrarToast('Valores ajustados.', 'success');
                    renderMensalidades();
                    return true;
                },
            });
        }

        // v1.24.0 — mesmo recálculo do Dar baixa, com os ids "aj-" do sheet
        // de "Ajustar valores".
        export function recalcularAjusteValores(menId, origem) {
            const inputBruto = document.getElementById('aj-bruto-' + menId);
            const inputTaxa = document.getElementById('aj-taxa-' + menId);
            const inputLiquido = document.getElementById('aj-liquido-' + menId);
            if (!inputBruto || !inputTaxa || !inputLiquido) return;
            const bruto = parseFloat(inputBruto.value) || 0;
            const taxa = parseFloat(inputTaxa.value) || 0;
            const liquido = parseFloat(inputLiquido.value) || 0;
            if (origem === 'liquido') {
                inputTaxa.value = Math.max(0, bruto - liquido).toFixed(2);
            } else {
                inputLiquido.value = Math.max(0, bruto - taxa).toFixed(2);
            }
        }

        // v1.178.8 — rzAcoesGrupoMensal() removida junto (achado do Nicola —
        // era o único trigger do menu que só tinha "apagar atrasados").

        // v1.178.9 — achado do Nicola: chips de status em Recebimentos,
        // mesmo padrão .rz-chip de Partes/Conciliação.
        export function renderChipsMensal(filtradas) {
            const wrap = document.getElementById('mensal-chips-status');
            if (!wrap) return;
            const statusMen = (men) => men.status === 'Pago' ? 'pago' : mensalidadeEmAtraso(men) ? 'atrasado' : 'a_vencer';
            const contagem = { todos: filtradas.length + outrasReceitasStatus.length, pago: 0, atrasado: 0, a_vencer: 0 };
            filtradas.forEach(men => { contagem[statusMen(men)]++; });
            outrasReceitasStatus.forEach(st => { contagem[st]++; }); // v1.120.0 — os chips contam também as receitas sem contrato
            const chips = [
                { chave: 'todos', rotulo: 'Todos', n: contagem.todos },
                { chave: 'pago', rotulo: 'Pagos', n: contagem.pago },
                { chave: 'a_vencer', rotulo: 'A vencer', n: contagem.a_vencer },
                { chave: 'atrasado', rotulo: 'Em atraso', n: contagem.atrasado },
            ];
            wrap.innerHTML = chips.map(c => `<button type="button" onclick="filtrarMensalPorChip('${c.chave}')" class="rz-chip ${mensalChipStatus === c.chave ? 'rz-on' : ''}">${c.rotulo} <span class="rz-n">${c.n}</span></button>`).join('') + financeiroChipContaHtml(); // v1.33.0
        }

        export function filtrarMensalPorChip(chave) {
            mensalChipStatus = chave;
            renderMensalidades();
            renderOutrasReceitas(); // v1.120.0 — o chip filtra as duas listas
        }

        export function renderMensalidades() {
            const container = document.getElementById('lista-mensalidades');
            if (!container) return;

            popularFiltrosMensal();

            const fLoc = document.getElementById('men-filtro-locatario')?.value || 'todos';
            const fImo = document.getElementById('men-filtro-imovel')?.value || 'todos';
            const fEmp = document.getElementById('men-filtro-empreendimento')?.value || 'todos';

            // v1.55.0 — NOVO: busca por texto livre (endereço/locatário/
            // bairro), mesmo padrão de Imóveis.
            const termoBuscaMen = (document.getElementById('men-busca-texto')?.value || '').trim().toLowerCase();

            // ENTREGA F.3 (21/09/2026 — achado do Nicola: com o card de
            // competência no topo, a lista não precisa mais do próprio
            // filtro/agrupamento por mês) — mostra só a competência do card
            // (financeiroCompetenciaAtual), a mesma que alimenta os 4 KPIs
            // (ver nota grande no topo do arquivo). O <select> escondido
            // (men-filtro-competencia) e o agrupamento colapsável
            // (gruposMensalAbertos/alternarGrupoMensal) saíram.
            const compAtualRef = dataParaCompetencia(financeiroCompetenciaAtual || financeiroCompetenciaHojeISO());
            const ramosLente = lenteRamos(); // v1.120.0

            const filtradas = mensalidades.filter(men => {
                if (men.referencia !== compAtualRef) return false;
                if (financeiroContaFiltro && men.contaId !== financeiroContaFiltro) return false; // v1.33.0
                const con = contratos.find(c => c.id === men.contratoId);
                if (!con) return false;
                if (!naLente(con.imovelId, ramosLente)) return false; // v1.120.0 — lente de ramos do topo
                if (fLoc !== 'todos' && con.locatario !== fLoc) return false;
                if (fImo !== 'todos' && con.imovelId !== fImo) return false;
                const imo = imoveis.find(i => i.id === con.imovelId);
                if (fEmp !== 'todos') {
                    if (!imo || imo.empreendimento !== fEmp) return false;
                }
                if (termoBuscaMen) {
                    const campos = [con.locatario, imo?.enderecoRua, imo?.enderecoNum, imo?.enderecoBairro, imo?.enderecoCidade, imo?.empreendimento];
                    if (!financeiroTextoBate(termoBuscaMen, campos, men.valorConfirmado)) return false; // v1.43.0 — + valor
                }
                return true;
            });

            // v1.178.9 — achado do Nicola: chips de status. Conta em cima do
            // que já passou pelos outros filtros (locatário/imóvel/busca),
            // sem o chip — senão o próprio chip escondia sua opção
            // "vizinha" da contagem. Aplica o chip DEPOIS de contar.
            mensalUltimasFiltradas = filtradas; // v1.120.0
            renderChipsMensal(filtradas);
            const statusMen = (men) => men.status === 'Pago' ? 'pago' : mensalidadeEmAtraso(men) ? 'atrasado' : 'a_vencer';
            const filtradasComChip = mensalChipStatus === 'todos' ? filtradas : filtradas.filter(men => statusMen(men) === mensalChipStatus);

            // ENTREGA F.1 (21/09/2026) — os 4 KPIs (Previsto/Recebido/Em
            // atraso/A receber) SAÍRAM daqui: vêm de
            // fn_financeiro_totalizadores, escopados pela competência do
            // card do topo, via financeiroAtualizarKpis('mensal').

            if (!filtradasComChip.length) {
                container.innerHTML = ''; // v1.120.0 — o "nada encontrado" sai na lista das receitas sem contrato, que vem logo abaixo
                return;
            }

            // v1.114.0 (FATIA 5 da gramática única, REGRAS §9/§10/§11) — cada
            // mensalidade é uma .rz-row com status nas 5 semânticas (Pago ok ·
            // Em atraso bad · A vencer run). O TOQUE na linha abre o sheet de
            // ações do lançamento (rzAcoesMensalidade): Dar baixa (sheet de
            // formulário com os MESMOS ids banco-/data-/valor-/obs-/energia-/
            // multa-/taxa-admin-${id}, então liquidarMensalidade() não mudou)
            // · Excluir; pago → Recibo · Estornar.
            const rsM = (sem, t) => (typeof renderStatus === 'function') ? renderStatus(sem, t) : `<span class="rz-st rz-${sem}">${t}</span>`;
            // v1.10.0 (18/09/2026, rodada 10 — achado do Nicola: "continua
            // muito texto na frente da data, deve ter apenas a data") —
            // status (Pago/Em atraso/A vencer) já está no badge à direita
            // (rsM), não precisa repetir em texto. dataVencMensal() cobre o
            // caso sem dataPgto ainda gravada: monta a data de vencimento de
            // verdade a partir de referencia (MM/YYYY) + vencimentoDia do
            // contrato, em vez do texto cru "dia N" (sem mês/ano).
            const dataVencMensal = (m, con) => {
                if (m.dataPgto) return formatarDataBR(m.dataPgto);
                const p = (m.referencia || '').split('/');
                return p.length === 2 ? `${String(con.vencimentoDia || 15).padStart(2, '0')}/${p[0]}/${p[1]}` : '';
            };
            // Entrega F.3/F.4 (21/09/2026, pedido explícito — "deve entrar
            // na aba de recebimento com status de baixado e suas
            // informações da conciliação, manual ou via extrato") — rótulo
            // curto de origem, direto na linha (detalhe completo — modo,
            // regra, canal — continua no toque, "Resumo da conciliação").
            const origemMensalHtml = (m) => {
                const partes = [];
                partes.push(m.chaveTransacaoOrigem ? 'Extrato' : 'Manual');
                if (m.incluirContabilidade === false) partes.push('Fora da contabilidade');
                return ' · ' + partes.join(' · ');
            };
            // v1.120.0 (D2) — por data (pagamento, senão vencimento), como as outras listas do Financeiro
            const isoMen = (m) => { const br = dataVencMensal(m, contratos.find(c => c.id === m.contratoId) || {}); const p = String(br).split('/'); return p.length === 3 ? `${p[2]}-${p[1]}-${p[0]}` : ''; };
            const itens = filtradasComChip.slice().sort((a, b) => isoMen(a).localeCompare(isoMen(b))
                || (contratos.find(c => c.id === a.contratoId)?.locatario || '').localeCompare(contratos.find(c => c.id === b.contratoId)?.locatario || ''));
            if (finMesa()) { finDesenharTabela('rec', container, itens.map(men => finLinhaRec(men, dataVencMensal))); recGarantirExtrato(); return; } // v1.63.0 — ONDA 8c · v1.108.0 selo
            const linhas = itens.map(men => {
                const con = contratos.find(c => c.id === men.contratoId) || {};
                if (men.status === 'Pago') {
                    return `<div class="rz-row rz-link" onclick="rzAcoesMensalidade('${men.id}')">
                        <div class="rz-ic"><svg data-lucide="arrow-down-left"></svg></div>
                        <div class="rz-tx"><b>${escapeHtmlSaidas(con.locatario || 'Locatário')}</b><span>${dataVencMensal(men, con)}${origemMensalHtml(men)}${men.divisaoAjustada ? ' · divisão ajustada' : ''}</span></div>
                        <div class="rz-rt"><b>${formatarMoedaBR(men.valorConfirmado)}</b>${rsM('ok', 'Pago')}</div>
                        <svg data-lucide="ellipsis-vertical" class="rz-chev"></svg>
                    </div>`;
                }
                const atrasada = mensalidadeEmAtraso(men);
                // v1.179.3 — achado do Nicola: ícone por TIPO de recebimento
                // (entrada — mesma seta de sempre), não por status — status
                // já está na tag (rsM), não precisa repetir mudando a forma
                // do ícone. Cor ainda muda (rz-bad) quando atrasada, só a
                // forma que ficou fixa.
                return `<div class="rz-row rz-link" data-men="${men.id}" onclick="rzAcoesMensalidade('${men.id}')">
                    <div class="rz-ic${atrasada ? ' rz-bad' : ''}"><svg data-lucide="arrow-down-left"></svg></div>
                    <div class="rz-tx"><b>${escapeHtmlSaidas(con.locatario || 'Locatário')}</b><span>${dataVencMensal(men, con)}${men.divisaoAjustada ? ' · divisão ajustada' : ''}${recSeloExtrato(men.id)}</span></div>
                    <div class="rz-rt"><b>${formatarMoedaBR(men.valorConfirmado)}</b>${atrasada ? rsM('bad', 'Em atraso') : rsM('run', 'A vencer')}</div>
                    <svg data-lucide="ellipsis-vertical" class="rz-chev"></svg>
                </div>`;
            }).join('');
            // v1.120.0 (D2) — bloco Resultado, cartão Aluguéis (as mensalidades dos contratos)
            const totalMen = itens.reduce((t, m) => t + Number(m.valorConfirmado || 0), 0);
            container.innerHTML = `<div class="rz-group">Resultado</div><div class="rz-card rz-list"><div class="rz-card-h"><h3>Aluguéis</h3><span class="rz-sub">${formatarMoedaBR(totalMen)}</span></div>${linhas}</div>`;
            recGarantirExtrato(); // v1.108.0 — selo "extrato provável" (1ª vez carrega e redesenha)
            financeiroLigarDeslizeMensal(container); // v1.44.0 (etapa 6 · B)

            if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        // v1.44.0 (etapa 6 · B) — deslizar REVELA, o toque no botão age (rzSwipe do index, decisão do Nicola 10/10).
        // → Dar baixa (formulário de sempre) · ← Cobrar (só em atraso). Mesma checagem de acesso do ⋮.
        function financeiroLigarDeslizeMensal(container) {
            if (!container || typeof rzSwipe !== 'function') return;
            const comAcesso = (codigo, fn) => () => { if (typeof rzMostrarBloqueio === 'function' && rzMostrarBloqueio(codigo)) return; fn(); };
            container.querySelectorAll('.rz-row[data-men]').forEach(row => {
                const men = mensalidades.find(m => m.id === row.dataset.men);
                if (!men || men.status === 'Pago') return;
                const dir = [{ icone: 'check', titulo: 'Dar baixa', aoTocar: comAcesso('mensal.baixar', () => rzAbrirBaixaMensalidade(men.id)) }];
                const esq = mensalidadeEmAtraso(men)
                    ? [{ icone: 'message-circle', titulo: 'Cobrar', tipo: 'warn', aoTocar: comAcesso('cobrar.lembrete', () => financeiroCobrarMensalidade(men.id)) }]
                    : [];
                rzSwipe(row, { dir, esq });
            });
        }
        // =====================================================================
        // v1.63.0 — ONDA 8c (FICHA_ONDA_8C_FINANCEIRO_COMPUTADOR v1.0.0, D8.1–D8.4): no computador (≥ 1024 px)
        // Recebimentos e Saídas são uma TABELA com seleção e ações em lote. As gravações são as mesmas da linha
        // (sincronizarMensalidadeSupabase / update de lancamentos), uma a uma, com Desfazer no fim. No celular nada muda.
        // =====================================================================
        const FIN_MESA_MQ = (typeof window !== 'undefined' && window.matchMedia) ? window.matchMedia('(min-width:1024px)') : null;
        function finMesa() { return !!(FIN_MESA_MQ && FIN_MESA_MQ.matches); }
        if (FIN_MESA_MQ) {
            const aoTrocar = () => { finSel.rec.clear(); finSel.sai.clear(); try { if (document.getElementById('lista-mensalidades')) renderMensalidades(); if (document.getElementById('lista-saidas')) renderSaidas(); } catch (_) { /* aba ainda não montada */ } };
            try { FIN_MESA_MQ.addEventListener('change', aoTrocar); } catch (_) { FIN_MESA_MQ.addListener(aoTrocar); }
        }
        const finSel = { rec: new Set(), sai: new Set() };
        const finOrd = { rec: { col: 'data', dir: 1 }, sai: { col: 'data', dir: 1 } };
        const finTab = { rec: { linhas: [], abrir: new Map() }, sai: { linhas: [], abrir: new Map() } };
        const FIN_COLS = {
            rec: [['nome', 'Locatário'], ['local', 'Imóvel'], ['data', 'Data'], ['valor', 'Valor'], ['situ', 'Situação']],
            sai: [['nome', 'Descrição'], ['local', 'Ativo'], ['data', 'Data'], ['valor', 'Valor'], ['situ', 'Situação']],
        };
        const finEsc = (s) => escapeHtmlSaidas(String(s ?? ''));
        const finIso = (br) => { const p = String(br || '').split('/'); return p.length === 3 ? `${p[2]}-${p[1]}-${p[0]}` : String(br || ''); };
        const finRotuloImovel = (imo) => !imo ? '—' : ([imo.enderecoRua, imo.enderecoNum].filter(Boolean).join(', ') + (imo.enderecoComp ? ' - ' + imo.enderecoComp : '')) || imo.empreendimento || '—';
        function finLinhaRec(men, dataVencMensal) {
            const con = contratos.find(c => c.id === men.contratoId) || {};
            const pago = men.status === 'Pago'; const atr = !pago && mensalidadeEmAtraso(men);
            const dataTxt = dataVencMensal(men, con);
            const ext = !pago && recExtrato && recExtrato[men.id]; // v1.108.0 — extrato provável
            return { id: men.id, sel: true, aberto: !pago, nome: con.locatario || 'Locatário', local: finRotuloImovel(imoveis.find(i => i.id === con.imovelId)) + (ext ? ` · ✨ ${Math.round(Number(ext.sug.confianca) || 0)}% extrato` : ''),
                data: finIso(dataTxt), dataTxt, valor: Number(men.valorConfirmado || 0), sem: pago ? 'ok' : atr ? 'bad' : 'run', situ: pago ? 'Pago' : atr ? 'Em atraso' : 'A vencer',
                abrir: () => rzAcoesMensalidade(men.id) };
        }
        function finLinhaSaida(d) {
            const pago = d.status === 'realizado'; const atr = !pago && estaAtrasadaDespesa(d);
            const data = (pago && d.dataPagamento) ? d.dataPagamento : (d.vencimento || '');
            return { id: d.id, sel: true, aberto: !pago, nome: limparRotuloConciliacao(d.descricao) || 'Despesa', local: d.ativoNome || 'Empresa',
                data, dataTxt: data ? formatarDataBR(data) : '', valor: -Math.abs(Number(d.valor || 0)), sem: pago ? 'ok' : atr ? 'bad' : 'run', situ: pago ? 'Pago' : atr ? 'Em atraso' : 'A pagar',
                abrir: () => rzAcoesDespesa(d.id) };
        }
        function finLinhaFatura(g) {
            const total = g.itens.reduce((s, i) => s + Number(i.valor || 0), 0);
            const data = g.itens.map(i => i.vencimento || '').sort().pop() || '';
            const todasPagas = g.itens.every(i => i.status === 'realizado');
            return { id: 'fat:' + g.faturaId, sel: false, aberto: false, nome: `Fatura do cartão · ${g.itens.length} ${g.itens.length === 1 ? 'compra' : 'compras'}`, local: 'Cartão',
                data, dataTxt: data ? formatarDataBR(data) : '', valor: -Math.abs(total), sem: todasPagas ? 'ok' : 'neu', situ: todasPagas ? 'Paga' : 'Fatura',
                abrir: () => financeiroAbrirFatura(g.faturaId) };
        }
        function finOrdenar(aba, linhas) {
            const { col, dir } = finOrd[aba];
            const chave = (l) => col === 'valor' ? Math.abs(l.valor) : col === 'situ' ? ({ bad: 0, run: 1, neu: 2, ok: 3 }[l.sem] ?? 4) : String(l[col] || '').toLowerCase();
            return linhas.slice().sort((a, b) => { const x = chave(a), y = chave(b); return (x < y ? -1 : x > y ? 1 : 0) * dir || String(a.nome).localeCompare(String(b.nome)); });
        }
        function finDesenharTabela(aba, container, linhas) {
            const ordenadas = finOrdenar(aba, linhas);
            const tab = finTab[aba]; tab.linhas = ordenadas; tab.abrir = new Map(ordenadas.map(l => [l.id, l.abrir]));
            const ids = new Set(ordenadas.filter(l => l.sel).map(l => l.id));
            [...finSel[aba]].forEach(id => { if (!ids.has(id)) finSel[aba].delete(id); }); // a seleção vale só para o que está à vista
            const rs = (sem, t) => (typeof renderStatus === 'function') ? renderStatus(sem, t) : `<span class="rz-st rz-${sem}">${t}</span>`;
            const o = finOrd[aba];
            const cab = FIN_COLS[aba].map(([c, rot]) => `<button type="button" class="rz-ft-c rz-ft-${c}${o.col === c ? ' rz-on' : ''}" data-ft-ord="${c}">${rot}${o.col === c ? (o.dir > 0 ? ' ↑' : ' ↓') : ''}</button>`).join('');
            const todas = ids.size > 0 && [...ids].every(id => finSel[aba].has(id));
            const lin = ordenadas.map(l => {
                const on = finSel[aba].has(l.id);
                return `<div class="rz-ft-lin${on ? ' rz-on' : ''}" role="row" tabindex="0" data-ft-id="${finEsc(l.id)}">
                    <span class="rz-ft-chk">${l.sel ? `<input type="checkbox" data-ft-sel="${finEsc(l.id)}"${on ? ' checked' : ''} aria-label="Selecionar">` : ''}</span>
                    <span class="rz-ft-nome">${finEsc(l.nome)}</span><span class="rz-ft-local">${finEsc(l.local)}</span><span class="rz-ft-data">${finEsc(l.dataTxt)}</span>
                    <span class="rz-ft-valor${l.valor < 0 ? ' rz-out' : ''}">${l.valor < 0 ? '− ' : ''}${formatarMoedaBR(Math.abs(l.valor))}</span>
                    <span class="rz-ft-situ">${rs(l.sem, l.situ)}</span>
                    <button type="button" class="rz-ft-more" data-ft-abrir="${finEsc(l.id)}" aria-label="Ações"><svg data-lucide="ellipsis-vertical"></svg></button>
                </div>`;
            }).join('');
            container.innerHTML = `<div class="rz-ft" data-ft-aba="${aba}" role="table">
                <div class="rz-ft-cab" role="row"><span class="rz-ft-chk">${ids.size ? `<input type="checkbox" data-ft-tudo${todas ? ' checked' : ''} aria-label="Selecionar tudo">` : ''}</span>${cab}<span></span></div>
                ${lin}<div class="rz-ft-lote" hidden></div></div>`;
            finLigarTabela(aba, container);
            finAtualizarLote(aba, container);
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }
        function finLigarTabela(aba, container) {
            const raiz = container.querySelector('.rz-ft'); if (!raiz) return;
            const redesenha = () => (aba === 'rec' ? renderMensalidades() : renderSaidas());
            raiz.addEventListener('click', (ev) => {
                const ord = ev.target.closest('[data-ft-ord]');
                if (ord) { const c = ord.dataset.ftOrd; finOrd[aba] = { col: c, dir: finOrd[aba].col === c ? -finOrd[aba].dir : 1 }; redesenha(); return; }
                if (ev.target.closest('.rz-ft-chk, .rz-ft-lote')) return;
                const lin = ev.target.closest('[data-ft-id]');
                if (lin) { const f = finTab[aba].abrir.get(lin.dataset.ftId); if (f) f(); }
            });
            raiz.addEventListener('keydown', (ev) => {
                if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('[data-ft-id]')) { ev.preventDefault(); const f = finTab[aba].abrir.get(ev.target.dataset.ftId); if (f) f(); }
            });
            raiz.addEventListener('change', (ev) => {
                const cb = ev.target;
                if (cb.matches('[data-ft-tudo]')) {
                    finTab[aba].linhas.filter(l => l.sel).forEach(l => cb.checked ? finSel[aba].add(l.id) : finSel[aba].delete(l.id));
                    raiz.querySelectorAll('[data-ft-sel]').forEach(x => { x.checked = cb.checked; x.closest('.rz-ft-lin')?.classList.toggle('rz-on', cb.checked); });
                } else if (cb.matches('[data-ft-sel]')) {
                    cb.checked ? finSel[aba].add(cb.dataset.ftSel) : finSel[aba].delete(cb.dataset.ftSel);
                    cb.closest('.rz-ft-lin')?.classList.toggle('rz-on', cb.checked);
                    const tudo = raiz.querySelector('[data-ft-tudo]');
                    if (tudo) tudo.checked = finTab[aba].linhas.filter(l => l.sel).every(l => finSel[aba].has(l.id));
                } else return;
                finAtualizarLote(aba, container);
            });
        }
        function finAtualizarLote(aba, container) {
            const barra = container.querySelector('.rz-ft-lote'); if (!barra) return;
            const marcadas = finTab[aba].linhas.filter(l => finSel[aba].has(l.id));
            if (!marcadas.length) { barra.hidden = true; barra.innerHTML = ''; return; }
            const total = marcadas.reduce((s, l) => s + Math.abs(l.valor), 0);
            barra.hidden = false;
            barra.innerHTML = `<span class="rz-ft-lote-tx"><b>${marcadas.length} ${marcadas.length === 1 ? 'selecionado' : 'selecionados'}</b> · ${formatarMoedaBR(total)}</span>
                <button type="button" class="rz-btn rz-btn-1 rz-sm" data-ft-lote="baixar"><svg data-lucide="check"></svg> ${aba === 'rec' ? 'Dar baixa em lote' : 'Marcar como pagas'}</button>
                <button type="button" class="rz-btn rz-btn-2 rz-sm" data-ft-lote="csv"><svg data-lucide="download"></svg> Exportar</button>
                <button type="button" class="rz-btn rz-btn-3 rz-sm" data-ft-lote="limpar">Limpar</button>`;
            barra.querySelector('[data-ft-lote="baixar"]').onclick = () => (aba === 'rec' ? finBaixaLoteRec() : finPagarLoteSai());
            barra.querySelector('[data-ft-lote="csv"]').onclick = () => finExportarCsv(aba);
            barra.querySelector('[data-ft-lote="limpar"]').onclick = () => { finSel[aba].clear(); aba === 'rec' ? renderMensalidades() : renderSaidas(); };
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }
        async function finExportarCsv(aba) { // v1.78.0 — planilha .xlsx no padrão do Raiz (nome mantido: o botão chama por ele)
            const marcadas = finTab[aba].linhas.filter(l => finSel[aba].has(l.id)); if (!marcadas.length) return;
            const rec = aba === 'rec';
            const comp = String(financeiroCompetenciaAtual || financeiroCompetenciaHojeISO()).slice(0, 7);
            const compTxt = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][parseInt(comp.slice(5, 7), 10) - 1] + '/' + comp.slice(0, 4);
            const linhas = [...marcadas].sort((a, b) => String(a.data || '').localeCompare(String(b.data || '')) || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
            const total = finTab[aba].linhas.length;
            const colunas = [
                { cab: 'Data', larg: 12, fmt: 'data', ler: l => l.data },
                { cab: rec ? 'Locatário' : 'Descrição', larg: 34, ler: l => l.nome },
                { cab: rec ? 'Imóvel' : 'Ativo', larg: 34, ler: l => l.local },
                { cab: 'Valor (R$)', larg: 15, fmt: 'moeda', total: true, ler: l => Math.round(Math.abs(Number(l.valor || 0)) * 100) / 100 },
                { cab: 'Situação', larg: 13, ler: l => l.situ, alerta: v => v === 'Em atraso' },
            ];
            const { baixarPlanilhaLista } = await import('./relatorios-executivos.js');
            await baixarPlanilhaLista({
                titulo: rec ? 'Recebimentos' : 'Saídas', arquivo: rec ? 'recebimentos' : 'saidas', sufixo: comp, aba: rec ? 'Recebimentos' : 'Saídas',
                recorte: `Competência ${compTxt} · ${marcadas.length === total ? 'todas as linhas da tela' : marcadas.length + ' de ' + total + ' linhas selecionadas'}`,
                fonte: `Financeiro › ${rec ? 'Recebimentos' : 'Saídas'} · competência ${compTxt}`,
                colunas, linhas,
                kpis: [
                    { rot: rec ? 'Recebimentos' : 'Saídas', formula: f => `COUNTA(${f('Data')})`, fmt: 'int' },
                    { rot: 'Total (R$)', formula: f => `SUM(${f('Valor (R$)')})`, fmt: 'moeda' },
                    { rot: 'Pago (R$)', formula: f => `SUMIF(${f('Situação')},"Pago",${f('Valor (R$)')})`, fmt: 'moeda' },
                    { rot: 'Em atraso (R$)', formula: f => `SUMIF(${f('Situação')},"Em atraso",${f('Valor (R$)')})`, fmt: 'moeda' },
                ],
                sobre: [
                    ['Uma linha por ' + (rec ? 'recebimento' : 'saída'), rec ? 'Mensalidade do contrato na competência: locatário, imóvel, data de vencimento (ou de pagamento, quando pago), valor e situação.'
                        : 'Despesa ou fatura na competência: descrição, ativo, data de vencimento (ou de pagamento, quando pago), valor e situação.'],
                    ['Situação', rec ? 'Pago · A vencer · Em atraso (venceu e não foi pago).' : 'Pago · A pagar · Em atraso (venceu e não foi pago).'],
                ],
            });
        }
        function finCorpoLote(itens, formas, rotuloItem) {
            const hoje = new Date(); const iso = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
            return `<div class="rz-f2 rz-f2-curto"><div class="rz-f"><label>Data <i>*</i></label><input type="date" id="ft-lote-data" value="${iso}"></div>
                <div class="rz-f"><label>Forma</label><select id="ft-lote-forma">${formas.map(([v, r]) => `<option value="${v}">${r}</option>`).join('')}</select></div></div>
                <p class="rz-ft-lote-ajuda">Confira o valor de cada um. Multa, energia, taxa e divisão continuam na baixa individual.</p>
                <div class="rz-card rz-list">${itens.map(x => `<div class="rz-row"><div class="rz-tx"><b>${finEsc(rotuloItem(x).titulo)}</b><span>${finEsc(rotuloItem(x).sub)}</span></div>
                    <div class="rz-rt" style="width:132px"><input type="number" step="0.01" min="0" class="rz-ft-lote-v" data-ft-v="${finEsc(x.id)}" value="${Math.round(Math.abs(Number(rotuloItem(x).valor || 0)) * 100) / 100}" aria-label="Valor"></div></div>`).join('')}</div>`;
        }
        function finLerLote(corpoEl) {
            const data = corpoEl.querySelector('#ft-lote-data')?.value; const forma = corpoEl.querySelector('#ft-lote-forma')?.value || null;
            const valores = new Map([...corpoEl.querySelectorAll('[data-ft-v]')].map(i => [i.dataset.ftV, parseFloat(i.value)]));
            if (!data) { rzToast('Informe a data.', { tipo: 'danger' }); return null; }
            if ([...valores.values()].some(v => isNaN(v) || v < 0)) { rzToast('Confira os valores.', { tipo: 'danger' }); return null; }
            return { data, forma, valores };
        }
        function finAvisoLote(ignorados, rotulo) { return ignorados ? `<p class="rz-ft-lote-ajuda"><b>${ignorados}</b> ${ignorados === 1 ? rotulo[0] : rotulo[1]} fora do lote.</p>` : ''; }
        function finMesFechado() { if (window.RZ_FIN_COMPETENCIA_FECHADA === true) { rzToast('Mês fechado. Reabra para dar baixa.', { tipo: 'danger' }); return true; } return false; }

        function finBaixaLoteRec() {
            if (typeof rzMostrarBloqueio === 'function' && rzMostrarBloqueio('mensal.baixar')) return;
            if (finMesFechado()) return;
            const marc = [...finSel.rec].map(id => mensalidades.find(m => m.id === id)).filter(Boolean);
            const abertos = marc.filter(m => m.status !== 'Pago');
            if (!abertos.length) { rzToast('Os selecionados já estão pagos.', { tipo: 'info' }); return; }
            const rot = (m) => { const con = contratos.find(c => c.id === m.contratoId) || {}; return { titulo: con.locatario || 'Locatário', sub: m.referencia, valor: m.valorConfirmado }; };
            const formas = [['PIX', 'PIX'], ['Boleto', 'Boleto'], ['Transferência', 'Transferência'], ['Dinheiro', 'Dinheiro'], ['Cheque', 'Cheque']];
            abrirSheetForm({ titulo: 'Dar baixa em lote', sub: `${abertos.length} ${abertos.length === 1 ? 'recebimento' : 'recebimentos'}`,
                corpo: finAvisoLote(marc.length - abertos.length, ['já pago ficou', 'já pagos ficaram']) + finCorpoLote(abertos, formas, rot),
                rotuloSalvar: `Confirmar ${abertos.length} ${abertos.length === 1 ? 'recebimento' : 'recebimentos'}`,
                aoSalvar: async (corpoEl) => {
                    const l = finLerLote(corpoEl); if (!l) return false;
                    const feitos = []; let falhas = 0;
                    const dataBR = l.data.split('-').reverse().join('/');
                    for (let i = 0; i < abertos.length; i++) {
                        const m = abertos[i];
                        mostrarCarregamentoGlobal(`Dando baixa ${i + 1} de ${abertos.length}...`);
                        const antes = { status: m.status, banco: m.banco, dataPgto: m.dataPgto, valorConfirmado: m.valorConfirmado };
                        m.status = 'Pago'; m.banco = l.forma; m.dataPgto = dataBR;
                        const v = l.valores.get(m.id); if (!isNaN(v)) m.valorConfirmado = v;
                        try {
                            await sincronizarMensalidadeSupabase(m);
                            registrarLog('mensal.baixar', { mensalidadeId: m.id, referencia: m.referencia, valor: m.valorConfirmado, banco: l.forma, via: 'lote' });
                            emitirEscrita('mensalidade', { id: m.id, acao: 'baixar' });
                            feitos.push({ m, antes });
                        } catch (err) {
                            Object.assign(m, antes); falhas++;
                            logScreen('Erro na baixa em lote (mensalidade ' + m.id + '): ' + err.message, true);
                        }
                    }
                    esconderCarregamentoGlobal();
                    try { localStorage.setItem(chaveLocal('mensalidades'), JSON.stringify(mensalidades)); } catch (_) { /* cache é conveniência */ }
                    finSel.rec.clear();
                    finDepoisDaBaixaRec();
                    const desfazer = feitos.length ? async () => {
                        mostrarCarregamentoGlobal('Desfazendo...');
                        for (const { m, antes } of feitos) {
                            Object.assign(m, antes);
                            try { await sincronizarMensalidadeSupabase(m); registrarLog('mensal.estornar', { mensalidadeId: m.id, referencia: m.referencia, via: 'lote_desfazer' }); emitirEscrita('mensalidade', { id: m.id, acao: 'estornar' }); }
                            catch (err) { logScreen('Erro ao desfazer baixa em lote (mensalidade ' + m.id + '): ' + err.message, true); }
                        }
                        esconderCarregamentoGlobal();
                        try { localStorage.setItem(chaveLocal('mensalidades'), JSON.stringify(mensalidades)); } catch (_) { /* idem */ }
                        await atualizarConciliacaoSeAberta();
                        finDepoisDaBaixaRec();
                        rzToast('Baixas desfeitas');
                    } : null;
                    rzToast(`${feitos.length} ${feitos.length === 1 ? 'recebimento baixado' : 'recebimentos baixados'}${falhas ? ` · ${falhas} não salvo${falhas === 1 ? '' : 's'}` : ''}`, desfazer ? { desfazer } : { tipo: falhas ? 'danger' : 'success' });
                    return true;
                } });
        }
        function finDepoisDaBaixaRec() {
            renderMensalidades();
            [typeof renderInadimplencia === 'function' && renderInadimplencia, typeof renderSociosDistribricao === 'function' && renderSociosDistribricao,
             typeof renderRelatorios === 'function' && renderRelatorios].forEach(f => { if (f) try { f(); } catch (_) { /* tela fechada */ } });
            if (typeof financeiroAtualizarKpis === 'function') try { financeiroAtualizarKpis('mensal'); } catch (_) { /* idem */ }
        }
        function finPagarLoteSai() {
            if (finMesFechado()) return;
            const marc = [...finSel.sai].map(id => lancamentos.find(d => d.id === id)).filter(Boolean);
            const abertas = marc.filter(d => d.status !== 'realizado' && !d.faturaId);
            if (!abertas.length) { rzToast('As selecionadas já estão pagas.', { tipo: 'info' }); return; }
            const rot = (d) => ({ titulo: limparRotuloConciliacao(d.descricao) || 'Despesa', sub: d.vencimento ? formatarDataBR(d.vencimento) : '', valor: d.valor });
            const formas = [['pix', 'Pix'], ['boleto', 'Boleto'], ['transferencia', 'Transferência'], ['dinheiro', 'Dinheiro'], ['outro', 'Outro']];
            abrirSheetForm({ titulo: 'Marcar como pagas', sub: `${abertas.length} ${abertas.length === 1 ? 'despesa' : 'despesas'}`,
                corpo: finAvisoLote(marc.length - abertas.length, ['já paga ficou', 'já pagas ficaram']) + finCorpoLote(abertas, formas, rot),
                rotuloSalvar: `Confirmar ${abertas.length} ${abertas.length === 1 ? 'pagamento' : 'pagamentos'}`,
                aoSalvar: async (corpoEl) => {
                    const l = finLerLote(corpoEl); if (!l) return false;
                    const feitos = []; let falhas = 0;
                    for (let i = 0; i < abertas.length; i++) {
                        const d = abertas[i];
                        mostrarCarregamentoGlobal(`Salvando ${i + 1} de ${abertas.length}...`);
                        const antes = { status: d.status || 'previsto', data_pagamento: d.dataPagamento || null, forma_pagamento: d.formaPagamento || null, valor: Number(d.valor) };
                        const novo = { status: 'realizado', data_pagamento: l.data, forma_pagamento: l.forma };
                        const v = l.valores.get(d.id); if (!isNaN(v) && Math.abs(v - Math.abs(Number(d.valor))) > 0.004) novo.valor = v;
                        try {
                            const { error } = await dbAuth.from('lancamentos').update(novo).eq('cliente_id', CLIENTE_ID_SUPABASE).eq('id', d.id);
                            if (error) throw error;
                            emitirEscrita('despesa', { id: d.id, acao: 'confirmar_pagamento' });
                            feitos.push({ id: d.id, antes, mudouValor: 'valor' in novo });
                        } catch (err) { falhas++; logScreen('Erro ao pagar em lote (lançamento ' + d.id + '): ' + err.message, true); }
                    }
                    try { lancamentos = await carregarLancamentosSupabase(); } catch (_) { /* a lista recarrega na próxima entrada */ }
                    esconderCarregamentoGlobal();
                    finSel.sai.clear();
                    finDepoisDoPagamentoSai();
                    const desfazer = feitos.length ? async () => {
                        mostrarCarregamentoGlobal('Desfazendo...');
                        for (const { id, antes, mudouValor } of feitos) {
                            const volta = { status: antes.status, data_pagamento: antes.data_pagamento, forma_pagamento: antes.forma_pagamento };
                            if (mudouValor) volta.valor = antes.valor;
                            const { error } = await dbAuth.from('lancamentos').update(volta).eq('cliente_id', CLIENTE_ID_SUPABASE).eq('id', id);
                            if (error) logScreen('Erro ao desfazer pagamento em lote (lançamento ' + id + '): ' + error.message, true);
                            else emitirEscrita('despesa', { id, acao: 'estornar_pagamento' });
                        }
                        try { lancamentos = await carregarLancamentosSupabase(); } catch (_) { /* idem */ }
                        esconderCarregamentoGlobal();
                        await atualizarConciliacaoSeAberta();
                        finDepoisDoPagamentoSai();
                        rzToast('Pagamentos desfeitos');
                    } : null;
                    rzToast(`${feitos.length} ${feitos.length === 1 ? 'despesa paga' : 'despesas pagas'}${falhas ? ` · ${falhas} não salva${falhas === 1 ? '' : 's'}` : ''}`, desfazer ? { desfazer } : { tipo: falhas ? 'danger' : 'success' });
                    return true;
                } });
        }
        function finDepoisDoPagamentoSai() {
            renderSaidas();
            if (typeof renderSociosDistribricao === 'function') try { renderSociosDistribricao(); } catch (_) { /* tela fechada */ }
            if (typeof financeiroAtualizarKpis === 'function') try { financeiroAtualizarKpis('saidas'); } catch (_) { /* idem */ }
        }

        // Cobrança de 1 mensalidade — a mesma do ⋮ ("Cobrar pelo WhatsApp").
        function financeiroCobrarMensalidade(menId) {
            const men = mensalidades.find(m => m.id === menId); if (!men) return;
            if (men.contratoId) { abrirCobrarWhatsApp({ dbAuth, contratoId: men.contratoId, marcadas: [men.id], rzToast }); return; } // v1.113.0
            const con = contratos.find(c => c.id === men.contratoId) || {};
            const valorMen = Number(men.valorConfirmado ?? men.valor ?? 0);
            dispararCobrancaWhatsAppDirect(con.whatsapp, `Locatário: ${con.locatario || ''}`, `- Competência ${men.referencia}: R$ ${valorMen.toLocaleString('pt-BR')}`, valorMen, con.id); // v1.46.0 — + contrato (celular em Partes)
        }

        // v1.13.0 — alternarGrupoMensal() removida (Entrega F.3): a lista
        // deixou de agrupar por competência, não tem mais o que expandir/
        // recolher (ver nota grande no topo do arquivo).

        // v1.178.8 — rzAcoesGrupoMensal() e apagarInadimplentesDoGrupo()
        // removidas (achado do Nicola: "apagar lançamentos em atraso" no
        // menu da competência não faz sentido e atrapalha o padrão — era a
        // ÚNICA opção desse menu, então o ⋮ do grupo saiu junto).

        export function abrirModalOpcoesRecibo(menId, conId) {

            activeMenId = menId;

            activeConId = conId;

            const con = contratos.find(c => c.id === conId);

            const men = mensalidades.find(m => m.id === menId);

            if(!con || !men) return;

            const imo = imoveis.find(i => i.id === con.imovelId);

            const empName = imo ? imo.empreendimento : 'Patrimônio';

            // v1.121.0 — UI virou sheet da gramática (REGRAS §3/§16): faixa
            // de observações (mesmo id do campo, salvarObservacaoRecibo
            // intocada) + 4 ações. Toda a montagem do PDF abaixo continua
            // idêntica — o template oculto pdf-* não mudou.
            const sheetRecibo = abrirSheetAcoes({ titulo: 'Recibo de aluguel', sub: `${con.locatario} · ${men.referencia} (${empName})`, acoes: [
                { icone: 'eye', titulo: 'Visualizar na tela', aoTocar: () => dispararAcaoDoMenu('visualizar') },
                { icone: 'download', titulo: 'Gerar e baixar PDF', sub: 'Com numeração', aoTocar: () => dispararAcaoDoMenu('pdf') },
                { icone: 'message-circle', titulo: 'Enviar pelo WhatsApp', aoTocar: () => dispararAcaoDoMenu('zap') },
                { icone: 'mail', titulo: 'Enviar por e-mail', aoTocar: () => dispararAcaoDoMenu('email') },
            ] });
            const corpoRecibo = sheetRecibo.querySelector('.rz-sh-b');
            if (corpoRecibo) corpoRecibo.insertAdjacentHTML('afterbegin', `
                <div style="margin-bottom:10px">
                    <label class="block text-xs font-bold text-gray-600">Observações do recibo (opcional)</label>
                    <p class="text-[length:var(--fs-sec,12px)] text-slate-500 mb-1">Completa a frase: <em>"Vale ressaltar que …"</em> · salva ao sair do campo.</p>
                    <textarea id="modal-recibo-observacoes" rows="2" onblur="salvarObservacaoRecibo()" placeholder="Ex: não foi cobrada a taxa de limpeza este mês" class="w-full p-2 border rounded text-sm"></textarea>
                </div>`);

            document.getElementById('pdf-locatario').innerText = con.locatario;

            document.getElementById('pdf-cpf').innerText = con.cpf;

            document.getElementById('pdf-valor').innerText = men.valorConfirmado.toLocaleString('pt-BR', {minimumFractionDigits:2});

            document.getElementById('pdf-extenso').innerText = valorPorExtenso(men.valorConfirmado);

            document.getElementById('pdf-endereco').innerText = imo ? `${imo.enderecoRua || ''}, ${imo.enderecoNum || ''} ${imo.enderecoComp ? ' - ' + imo.enderecoComp : ''}, ${imo.enderecoBairro || ''}, ${imo.enderecoCidade || ''}` : '';

            document.getElementById('pdf-mes').innerText = men.referencia;

            document.getElementById('pdf-data').innerText = formatarDataBR(men.dataPgto);

            if (men.observacaoRecibo && men.observacaoRecibo.trim() !== '') {

                document.getElementById('pdf-obs-texto').innerHTML = ` Vale ressaltar que ${men.observacaoRecibo}.`;

            } else {

                document.getElementById('pdf-obs-texto').innerHTML = '';

            }

            document.getElementById('pdf-data-emissao').innerText = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
            rzReciboComEncargos(con, men); // v1.81.0 — encargos pagos junto entram no recibo

            const campoObsRecibo = document.getElementById('modal-recibo-observacoes');
            if (campoObsRecibo) campoObsRecibo.value = men.observacaoRecibo || '';

            // Cidade impressa no recibo: vem da empresa ou do imóvel, conforme
            // escolhido em Parametrizações.
            const cidadeEmissao = document.getElementById('pdf-cidade-emissao');
            if (cidadeEmissao) {
                cidadeEmissao.textContent = (CONFIG_CLIENTE.cidadeReciboFonte === 'imovel' && imo && imo.enderecoCidade)
                    ? imo.enderecoCidade
                    : (CONFIG_CLIENTE.cidade || '');
            }

        }

        // v1.81.0 — encargos da esteira (ressarcimento recebido "junto", mesma competência) somados ao recibo, com a composição.
        async function rzReciboComEncargos(con, men) {
            const obs = document.getElementById('pdf-obs-texto');
            let comp = document.getElementById('pdf-composicao');
            if (!comp && obs) { obs.insertAdjacentHTML('beforebegin', '<span id="pdf-composicao"></span>'); comp = document.getElementById('pdf-composicao'); }
            if (comp) comp.textContent = '';
            try {
                const { data: m } = await dbAuth.from('mensalidades').select('competencia').eq('id', men.id).maybeSingle();
                if (!m?.competencia || activeMenId !== men.id) return;
                const { data: ls } = await dbAuth.from('lancamentos').select('descricao, valor')
                    .eq('contrato_id', con.id).eq('direcao', 'entrada').eq('categoria', 'ressarcimento_recebido').eq('status', 'realizado')
                    .eq('competencia', m.competencia).like('observacao', '%modo:junto%');
                if (!ls?.length || activeMenId !== men.id) return;
                const aluguel = Number(men.valorConfirmado || 0);
                const total = Math.round((aluguel + ls.reduce((t, l) => t + Number(l.valor || 0), 0)) * 100) / 100;
                const fmt = (v) => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 });
                document.getElementById('pdf-valor').innerText = fmt(total);
                document.getElementById('pdf-extenso').innerText = valorPorExtenso(total);
                if (comp) comp.textContent = ` Valor composto por: aluguel R$ ${fmt(aluguel)}; ` +
                    ls.map(l => `${String(l.descricao || '').replace(/\s*—\s*reembolso do inquilino$/i, '')} R$ ${fmt(l.valor)}`).join('; ') + '. ';
            } catch (e) { console.warn('[recibo] encargos:', e?.message); }
        }

        // Salva a observação DO RECIBO direto na mensalidade (campo separado da
        // observação interna — observacaoRecibo é o que sai impresso no
        // "Vale ressaltar que..." do recibo; observacao nunca aparece pro
        // locatário) — chamado ao sair do campo (onblur), sem precisar de um
        // botão de salvar separado.
        export function salvarObservacaoRecibo() {
            const men = mensalidades.find(m => m.id === activeMenId);
            if (!men) return;
            const novoTexto = (document.getElementById('modal-recibo-observacoes').value || '').trim();
            if (novoTexto === (men.observacaoRecibo || '')) return; // nada mudou, não gasta uma gravação à toa
            men.observacaoRecibo = novoTexto;
            document.getElementById('pdf-obs-texto').innerHTML = novoTexto ? ` Vale ressaltar que ${novoTexto}.` : '';
            // v1.17.0 (Fase 1 do wrapper de escrita) — saveAll aqui é
            // fire-and-forget (já era antes desta mudança); emite só depois
            // de confirmado (dentro do .then), ver changelog do topo.
            saveAll(true, "Observação do recibo salva.", ['mensalidades'], { mensalidades: [men.id] }).then(() => { // v1.87.0 — só este aluguel
                emitirEscrita('recibo', { id: men.id, acao: 'observacao' });
            });
        }

        export function fecharModalOpcoes() { fecharSheet(); } // v1.121.0 — o modal virou sheet

        export function dispararAcaoDoMenu(opcao) {

            fecharModalOpcoes();

            if (opcao !== 'visualizar') {
                registrarLog('recibo.gerar', { mensalidadeId: activeMenId, contratoId: activeConId, canal: opcao });
            }

            if(opcao === 'visualizar') {

                document.getElementById('pdf-wrapper').classList.remove('hidden');

            } else if(opcao === 'pdf') {

                baixarArquivoPdfLocal();

            } else if(opcao === 'zap') {

                ejecutarCanalComunicação('zap');

            } else if(opcao === 'email') {

                ejecutarCanalComunicação('email');

            }

        }

        export function renderInadimplencia() {
            financeiroLigarBusca('inad'); // v1.43.0 — barra digitável
            const container = document.getElementById('lista-inadimplencia');
            if(!container) return;
            container.innerHTML = '';
            
            const tipoAgrupamento = document.getElementById('inad-tipo-agrupamento').value;
            const fMes = document.getElementById('inad-filtro-mes').value || 'todos';
            const fAlvo = document.getElementById('inad-filtro-alvo').value || 'todos';
            // v1.55.0 — NOVO: busca por texto livre, mesmo padrão de
            // Imóveis/Financeiro.
            const termoBuscaInad = (document.getElementById('inad-busca-texto')?.value || '').trim().toLowerCase();
            let totalInad = 0;
            let totalLancadoGeral = 0;
            let totalEnergiaRecebida = 0;
            let itensPendentes = [];
            // CORRIGIDO (v1.63.0 — pedido explícito, 25/08/2026): esta aba é
            // de COBRANÇA de verdade (o botão "Cobrar Grupo" abaixo dispara
            // WhatsApp de notificação de débito pro locatário) — um
            // lançamento futuro (vencimento ainda não chegou) não pode
            // aparecer aqui como pendência, senão o app manda cobrança de
            // aluguel que ainda nem venceu. Itens "a vencer" são só
            // contados (avisoAVencerQtd/Valor), pra um aviso informativo,
            // nunca listados/cobrados nesta tela.
            let avencerQtd = 0, avencerValor = 0;
            mensalidades.forEach(men => {
                const con = contratos.find(c => c.id === men.contratoId);
                if(!con) return;
                
                totalLancadoGeral += men.valorConfirmado;
                
                if(fMes !== 'todos' && men.referencia !== fMes) return;
                if(fAlvo !== 'todos' && con.id !== fAlvo) return;
                const imoDaBusca = imoveis.find(i => i.id === con.imovelId);
                if (termoBuscaInad) {
                    const campos = [con.locatario, imoDaBusca?.enderecoRua, imoDaBusca?.enderecoNum, imoDaBusca?.enderecoBairro, imoDaBusca?.enderecoCidade, imoDaBusca?.empreendimento];
                    if (!financeiroTextoBate(termoBuscaInad, campos, men.valorConfirmado)) return; // v1.43.0 — + valor
                }
                if(mensalidadeEmAtraso(men)) {
                    totalInad += men.valorConfirmado;
                    const imo = imoveis.find(i => i.id === con.imovelId);
                    itensPendentes.push({ men, con, imo });
                } else if (men.status === 'Inadimplente') {
                    // Não pago, mas ainda não venceu — "a vencer", nunca
                    // cobrança. Fica de fora da lista e do total desta aba.
                    avencerQtd++;
                    avencerValor += men.valorConfirmado;
                } else if (men.valorEnergia > 0) {
                    // Energia é controle interno, à parte do aluguel — nunca soma nos
                    // indicadores de inadimplência/ocupação, apenas informativo aqui.
                    totalEnergiaRecebida += men.valorEnergia;
                }
            });
            document.getElementById('inad-total-geral').innerText = "R$ " + totalInad.toLocaleString('pt-BR', {minimumFractionDigits:2});
            const taxa = totalLancadoGeral > 0 ? ((totalInad / totalLancadoGeral) * 100).toFixed(1) : 0;
            document.getElementById('inad-taxa').innerText = taxa + "%";
            // v1.179.3 — achado do Nicola: aviso de "lançamentos futuros que
            // não entram aqui" removido — avencerQtd/avencerValor continuam
            // calculados (usados só pra excluir esses itens da lista/total
            // desta aba, não pra exibição).
            const energiaBox = document.getElementById('inad-energia-recebida');
            if (energiaBox) {
                if (totalEnergiaRecebida > 0) {
                    energiaBox.classList.remove('hidden');
                    energiaBox.innerText = `⚡ Energia recebida no período (controle interno, à parte do aluguel): R$ ${totalEnergiaRecebida.toLocaleString('pt-BR', {minimumFractionDigits:2})}`;
                } else {
                    energiaBox.classList.add('hidden');
                }
            }
            if(itensPendentes.length === 0) {
                container.innerHTML = `<p class="text-xs text-center text-gray-400 py-4">Nenhum débito em aberto localizado.</p>`;
                return;
            }
            // Ordena por empreendimento e locatário — dentro de cada locatário,
            // mantém a competência mais recente primeiro.
            itensPendentes.sort((a, b) => {
                const empA = a.imo ? a.imo.empreendimento : '';
                const empB = b.imo ? b.imo.empreendimento : '';
                const porEmpreendimento = empA.localeCompare(empB);
                if (porEmpreendimento !== 0) return porEmpreendimento;
                const porLocatario = (a.con.locatario || '').localeCompare(b.con.locatario || '');
                if (porLocatario !== 0) return porLocatario;
                const [ma, aa] = a.men.referencia.split('/');
                const [mb, ab] = b.men.referencia.split('/');
                return (ab + mb).localeCompare(aa + ma);
            });
            let groups = {};
            itensPendentes.forEach(item => {
                let chaveGrupo = '';
                if(tipoAgrupamento === 'competencia') chaveGrupo = `Competência: ${item.men.referencia}`;
                else if(tipoAgrupamento === 'locatario') chaveGrupo = `Locatário: ${item.con.locatario}`;
                else if(tipoAgrupamento === 'imovel') chaveGrupo = `Imóvel: ${item.imo ? item.imo.empreendimento : 'Não Vinculado'}`;
                if(!groups[chaveGrupo]) groups[chaveGrupo] = [];
                groups[chaveGrupo].push(item);
            });
            // v1.179.1 — primeira vez que renderiza, abre só o 1º grupo por
            // padrão (mesmo comportamento de gruposMensalAbertos/gruposSaidasAbertos).
            if (gruposInadimplenciaAbertos === null) {
                const primeiraChave = Object.keys(groups)[0];
                gruposInadimplenciaAbertos = new Set(primeiraChave ? [primeiraChave] : []);
            }
            for(let nomeGrupo in groups) {
                let subItensHtml = '';
                let totalGrupo = 0;
                let listaCobrancaAgrupada = [];
                let locatarioCelular = "";
                let contratoDoGrupo = null; // v1.46.0 — para achar o celular em Partes quando o contrato não tem
                groups[nomeGrupo].forEach(item => {
                    totalGrupo += item.men.valorConfirmado;
                    listaCobrancaAgrupada.push(`- Competência ${item.men.referencia}: R$ ${item.men.valorConfirmado.toLocaleString('pt-BR')}`);
                    locatarioCelular = item.con.whatsapp || locatarioCelular;
                    contratoDoGrupo = contratoDoGrupo || item.con.id || null;
                    // CORRIGIDO — mesmo padrão de endereço (com pin, número e
                    // complemento) já usado na aba Mensal, em vez de só a rua com
                    // o rótulo "Endereço:".
                    const localImovelInad = item.imo
                        ? `${item.imo.empreendimento || ''} - ${item.imo.enderecoRua || ''}, ${item.imo.enderecoNum || ''}${item.imo.enderecoComp ? ' - ' + item.imo.enderecoComp : ''}`
                        : '-';
                    // v1.114.0 (fatia 5) — .rz-row; toque abre o sheet do lançamento
                    // (Dar baixa · Excluir), igual à aba Recebimentos.
                    // v1.179.3 — mesmo ícone de tipo (arrow-down-left) que
                    // Recebimentos agora usa, por consistência — cor
                    // (rz-bad) já basta pra sinalizar atraso, sem precisar
                    // mudar a forma.
                    subItensHtml += `
                        <div class="rz-row rz-link" onclick="rzAcoesMensalidade('${item.men.id}')">
                            <div class="rz-ic rz-bad"><svg data-lucide="arrow-down-left"></svg></div>
                            <div class="rz-tx"><b>${escapeHtmlSaidas(item.con.locatario || 'Locatário')} · ${item.men.referencia}</b><span>${escapeHtmlSaidas(localImovelInad)}${recSeloExtrato(item.men.id)}</span></div>
                            <div class="rz-rt"><b>${formatarMoedaBR(item.men.valorConfirmado)}</b>${(typeof renderStatus === 'function') ? renderStatus('bad', 'Em atraso') : ''}</div>
                            <svg data-lucide="ellipsis-vertical" class="rz-chev"></svg>
                        </div>`;
                });
                const descConsolidada = listaCobrancaAgrupada.join('\\n');
                // v1.41.0 (Fase 2) — "Cobrar Grupo" só faz sentido quando o
                // agrupamento é por Locatário (é o único caso em que o grupo
                // representa, de fato, tudo que uma mesma pessoa/empresa deve).
                // Nos demais agrupamentos (Mês/Competência, Empreendimento),
                // o cabeçalho do grupo fica só com o título, sem o botão —
                // formatação idêntica em qualquer agrupamento (sem variar
                // conforme o locatário).
                // v1.114.0 — "Cobrar pelo WhatsApp" (só no agrupamento por
                // locatário, como antes) vira o ⋮ do grupo → sheet. É a cobrança
                // via WhatsApp que já existia (dispararCobrancaWhatsAppDirect,
                // link wa.me), não o Robô.
                const rzIdGrupo = 'rz-inad-' + Math.random().toString(36).slice(2, 8);
                window.__rzCobrancaGrupo = window.__rzCobrancaGrupo || {};
                window.__rzCobrancaGrupo[rzIdGrupo] = { celular: locatarioCelular, titulo: nomeGrupo, itens: descConsolidada, total: totalGrupo, contratoId: contratoDoGrupo };
                // v1.179.1 — achado do Nicola: agrupamento virou cortina
                // colapsável de verdade (chevron + toque no cabeçalho),
                // mesmo padrão das outras 3 abas — antes era só texto fixo,
                // sempre aberto, sem alternarGrupoInadimplencia().
                const grupoIdInad = 'grupo-inad-' + rzIdGrupo;
                const abertoInad = gruposInadimplenciaAbertos.has(nomeGrupo);
                container.innerHTML += `
                    <div class="rz-group" style="display:flex;align-items:center;gap:8px;cursor:pointer" onclick="alternarGrupoInadimplencia('${grupoIdInad}', '${nomeGrupo.replace(/'/g, "\\'")}')">
                        <span style="flex:1">${escapeHtmlSaidas(nomeGrupo)} · ${formatarMoedaBR(totalGrupo)}</span>
                        ${tipoAgrupamento === 'locatario' ? `<button type="button" onclick="event.stopPropagation(); rzAcoesGrupoInadimplencia('${rzIdGrupo}')" class="rz-more" aria-label="Mais ações" style="margin:0"><svg data-lucide="ellipsis-vertical"></svg></button>` : ''}
                        <svg data-lucide="chevron-down" id="${grupoIdInad}-seta" style="width:16px;height:16px;transform:rotate(${abertoInad ? '180' : '0'}deg)"></svg>
                    </div>
                    <div id="${grupoIdInad}" class="rz-card rz-list rz-critico ${abertoInad ? '' : 'hidden'}">${subItensHtml}</div>`;
            }
            recGarantirExtrato(); // v1.108.0 — selo "extrato provável"
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }

        export function alternarGrupoInadimplencia(grupoId, nomeGrupo) {
            const el = document.getElementById(grupoId);
            const seta = document.getElementById(grupoId + '-seta');
            if (!el) return;
            el.classList.toggle('hidden');
            const aberto = !el.classList.contains('hidden');
            if (seta) seta.style.transform = `rotate(${aberto ? 180 : 0}deg)`;
            if (aberto) gruposInadimplenciaAbertos.add(nomeGrupo); else gruposInadimplenciaAbertos.delete(nomeGrupo);
        }

        export function rzAcoesGrupoInadimplencia(id) {
            const g = (window.__rzCobrancaGrupo || {})[id]; if (!g || typeof abrirSheetAcoes !== 'function') return;
            abrirSheetAcoes({ titulo: g.titulo, sub: `${formatarMoedaBR(g.total)} em aberto`, acoes: [
                { icone: 'message-circle', titulo: 'Cobrar pelo WhatsApp', codigo: 'cobrar.lembrete', sub: 'Com os meses em aberto', aoTocar: () => dispararCobrancaWhatsAppDirect(g.celular, g.titulo, g.itens, g.total, g.contratoId) },
            ] });
        }

        export async function dispararCobrancaWhatsAppDirect(celular, grupoTitle, itensText, valorTotal, contratoId = null) {
            if (contratoId) { abrirCobrarWhatsApp({ dbAuth, contratoId, marcadas: null, rzToast }); return; } // v1.113.0 — Aviso de cobrança, meses para marcar
            // v1.46.0 — o sheet abre NA HORA; Pix e celular (Partes) chegam depois e redesenham. Sem celular, o WhatsApp
            // abre para escolher o contato (antes: só um aviso "celular não cadastrado").
            let fone = cobrancaNumero(celular), pix = null, carregandoPix = true;
            if (typeof abrirSheetForm !== 'function') return enviarCobrancaWhatsApp(fone, grupoTitle, itensText, valorTotal, null);
            const esc = window.rzEsc || String;
            const incluirPix = () => !!pix && cobrancaPixLembrado();
            const sheetCob = abrirSheetForm({
                titulo: 'Cobrar pelo WhatsApp', sub: `${grupoTitle} · ${formatarMoedaBR(valorTotal)}`,
                rotuloSalvar: 'Abrir no WhatsApp', rotuloCancelar: 'Cancelar',
                corpo: '<div class="rz-cob-msg" id="fin-cob-msg"></div><div id="fin-cob-pix-linha"></div><p class="rz-desc" id="fin-cob-fone" hidden></p>',
                aoSalvar: (el) => {
                    const incluir = incluirPix();
                    enviarCobrancaWhatsApp(fone, grupoTitle, itensText, valorTotal, incluir ? pix : null);
                    if (!incluir || !pix.brcode) return true;
                    // 2º passo: o código sozinho, para o locatário copiar com um toque longo
                    el.innerHTML = `<p class="text-sm" style="margin:0 0 8px"><b>1. Cobrança enviada.</b> Volte aqui e mande o código em uma mensagem separada: assim o locatário copia só o Pix.</p>` +
                        `<button type="button" class="rz-btn rz-btn-1 rz-wide" id="fin-cob-code"><svg data-lucide="copy"></svg>2. Enviar o código Pix</button>`;
                    if (typeof rzIcones === 'function') rzIcones();
                    el.closest('.rz-sheet')?.querySelector('.rz-sh-f')?.classList.add('hidden');
                    el.querySelector('#fin-cob-code').addEventListener('click', () => {
                        rzDev('whatsapp', fone, pix.brcode); // v1.28.0 (UXR-41) — pelo adaptador
                        if (typeof fecharSheet === 'function') fecharSheet();
                    });
                    return false;
                },
            });
            const corpoCob = sheetCob && sheetCob.querySelector('#rz-sheet-corpo');
            if (!corpoCob) return;
            const desenhar = () => {
                const m = corpoCob.querySelector('#fin-cob-msg');
                if (m) m.textContent = textoCobrancaWhatsApp(grupoTitle, itensText, valorTotal, incluirPix() ? pix : null);
                const linha = corpoCob.querySelector('#fin-cob-pix-linha');
                if (linha && !linha.dataset.pronto) {
                    if (carregandoPix) linha.innerHTML = '<p class="rz-desc">Buscando o Pix da empresa…</p>';
                    else if (pix) {
                        linha.dataset.pronto = '1';
                        linha.innerHTML = `<div class="rz-row"><div class="rz-tx"><b>Incluir o Pix</b><span>Chave ${esc(pix.chave)} · lembrado para as próximas cobranças</span></div>`
                            + `<button type="button" role="switch" class="rz-switch" id="fin-cob-pix" aria-checked="${incluirPix() ? 'true' : 'false'}" aria-label="Incluir o Pix"></button></div>`;
                        cobrancaLigarInterruptor(linha, desenhar);
                    } else {
                        linha.dataset.pronto = '1';
                        linha.innerHTML = '<p class="rz-desc">A empresa ainda não tem chave Pix cadastrada; a cobrança sai sem Pix. Cadastre em Conta › Empresa › Minha empresa › Pix para cobrança de aluguel.</p>';
                    }
                }
                const avisoFone = corpoCob.querySelector('#fin-cob-fone');
                if (avisoFone) {
                    avisoFone.hidden = !!fone;
                    avisoFone.textContent = 'Celular do locatário não cadastrado: o WhatsApp abre para você escolher o contato. Cadastre o celular em Partes para a próxima.';
                }
            };
            desenhar();
            const [pixR, foneR] = await Promise.all([
                dbAuth.rpc('fn_pix_brcode_empresa', { p_cliente_id: CLIENTE_ID_SUPABASE, p_valor: Number(valorTotal) || 0 })
                    .then(r => r.data || null, e => { console.warn('[financeiro] Pix da empresa:', e && e.message); return null; }),
                fone || !contratoId ? Promise.resolve(fone) : cobrancaFoneDoLocatario(contratoId),
            ]);
            pix = pixR; fone = foneR || fone; carregandoPix = false;
            if (corpoCob.isConnected) desenhar();
        }

        // v1.46.0 — celular do locatário em Partes (o campo do contrato ficou vazio depois da migração para Partes).
        async function cobrancaFoneDoLocatario(contratoId) {
            try {
                const { data } = await dbAuth.from('partes_papeis').select('partes(whatsapp)')
                    .eq('entidade_tipo', 'contrato').eq('entidade_id', contratoId).eq('papel', 'locatario').eq('ativo', true).limit(1).maybeSingle();
                return cobrancaNumero(data && data.partes && data.partes.whatsapp);
            } catch (e) { console.warn('[financeiro] celular do locatário:', e && e.message); return ''; }
        }
        // Só dígitos; 10 ou 11 dígitos (DDD + número) ganham o 55. Menos de 10 dígitos = sem celular.
        function cobrancaNumero(v) {
            const d = String(v || '').replace(/\D/g, '');
            if (d.length < 10) return '';
            return d.length <= 11 ? '55' + d : d;
        }

        // v1.44.0 (etapa 6 · C) — preferência "Incluir o Pix" por empresa, neste aparelho (padrão: incluir).
        function cobrancaPixChave() { return 'raiz_pref_cob_pix_' + (CLIENTE_ID_SUPABASE || ''); }
        function cobrancaPixLembrado() { try { return localStorage.getItem(cobrancaPixChave()) !== '0'; } catch (_) { return true; } }
        function cobrancaPixGuardar(v) { try { localStorage.setItem(cobrancaPixChave(), v ? '1' : '0'); } catch (_) { /* sem armazenamento: vale só agora */ } }
        function cobrancaLigarInterruptor(el, aoMudar) {
            const sw = el && el.querySelector('#fin-cob-pix'); if (!sw) return;
            sw.addEventListener('click', () => {
                const novo = sw.getAttribute('aria-checked') !== 'true';
                sw.setAttribute('aria-checked', novo ? 'true' : 'false');
                cobrancaPixGuardar(novo); aoMudar();
            });
        }
        function textoCobrancaWhatsApp(grupoTitle, itensText, valorTotal, pix) {
            const formatText = String(itensText || '').replace(/\\n/g, '\n');
            return `⚠️ *${CONFIG_CLIENTE.nomeEmpresa.toUpperCase()} - NOTIFICAÇÃO DE CAIXA*\nRef: *${grupoTitle}*\n\nConstam em aberto os seguintes lançamentos pendentes:\n${formatText}\n\n*Total Consolidado: R$ ${Number(valorTotal || 0).toLocaleString('pt-BR')}*\n\nQualquer dúvida sobre a conciliação, estamos à disposição.`
                + (pix ? `\n\n💠 *Pague por Pix*\nChave: ${pix.chave}\nRecebedor: ${pix.nome}` + (pix.brcode ? `\n\nNa próxima mensagem envio o *Pix copia e cola* com o valor total — é só tocar e segurar para copiar.` : '') : '');
        }

        // v1.46.0 — `fone` já vem pronto (cobrancaNumero, com 55) ou vazio: vazio abre o WhatsApp para escolher o contato.
        function enviarCobrancaWhatsApp(fone, grupoTitle, itensText, valorTotal, pix) {
            const txt = textoCobrancaWhatsApp(grupoTitle, itensText, valorTotal, pix); // v1.44.0 — o mesmo texto da prévia
            rzDev('whatsapp', fone || '', txt); // v1.28.0 (UXR-41) — pelo adaptador
        }

// ============================================================================
// v1.29.0 (03/10/2026, demanda 4a369778 — P1b da ESP_FINANCEIRO v2.3.0)
// RECEITA AVULSA (RF-18.17, f2fffd26) e OUTRAS RECEITAS em Recebimentos.
// "Adicionar recebimento" pergunta antes: De um contrato (o fluxo de sempre,
// abrirNovoRecebimento) ou Sem contrato — que grava um lançamento de ENTRADA
// em `lancamentos` (categoria 'outro' até a migration de vocabulário da F5,
// D17; origem_tipo 'manual'). O card "Outras receitas" lista as entradas
// sem contrato da competência (inclui as licenças registradas pelo Gestão).
// v1.30.0 (P2 Ficha 5) — entram nos 4 KPIs de Recebimentos: a soma é feita
// no banco (fn_financeiro_totalizadores), nunca no cliente (REGRAS §11).
// ============================================================================
export async function abrirAdicionarRecebimento() {
    const v = await rzEscolher({ titulo: 'Nova entrada', sub: 'De onde vem', opcoes: [ // v1.101.0 (D4) — espelhada com a Nova saída
        { valor: 'contrato', icone: 'file-text', titulo: 'De contrato ou controle', sub: 'Aluguel ou outro valor do contrato' },
        { valor: 'avulso', icone: 'arrow-down-left', titulo: 'Avulsa', sub: 'Juros, venda, reembolso…' },
        { valor: 'socio', icone: 'users', titulo: 'De sócio', sub: 'Aporte (aquisição, caixa ou outro objetivo) ou empréstimo' },
    ] });
    if (v === 'contrato') abrirNovoRecebimento();
    else if (v === 'avulso') abrirReceitaAvulsa();
    else if (v === 'socio') abrirReceitaAvulsa({ categoria: 'aporte_socio' });
}

// v1.101.0 (D4) — Nova saída, espelhada com a Nova entrada: avulsa (o formulário de despesa de sempre) ou para sócio (a
// retirada, que vai para Pessoas). A saída de um controle do bem nasce no próprio bem (Patrimônio › bem › Controles).
export async function abrirAdicionarSaida(irPara) {
    const v = await rzEscolher({ titulo: 'Nova saída', sub: 'Para onde vai', opcoes: [
        { valor: 'avulso', icone: 'arrow-up-right', titulo: 'Avulsa', sub: 'Despesa, tributo, manutenção · com ou sem bem' },
        { valor: 'socio', icone: 'users', titulo: 'Para sócio', sub: 'Retirada (regular, adiantamento ou extraordinária)' },
    ] });
    if (v === 'avulso') { if (typeof irPara === 'function') irPara('tab-saidas'); abrirNovaDespesa(); }
    else if (v === 'socio') { if (typeof irPara === 'function') irPara('tab-socios'); abrirLancarDistribuicao(); }
}

// v1.89.0 — "Lançar entrada" da Conciliação: a linha do extrato que originou a receita (ligada ao salvar) e quem pagou.
let receitaOrigemFingerprintId = null, receitaOrigemParteId = null;
let receitaEditando = null; // v1.100.0 — { id, origem_tipo } quando o formulário edita uma receita que já existe
export async function abrirReceitaAvulsa(sugestoes) { // v1.67.0 — sugestoes da Raiz IA: { valor, descricao, data, categoria, ativoId }
    if (typeof abrirSheetForm !== 'function') return;
    // v1.100.0 — editar: { editarId } abre o mesmo formulário com a receita preenchida
    receitaEditando = null;
    if (sugestoes?.editarId) {
        const { data: l, error } = await dbAuth.from('lancamentos').select('id, descricao, valor, status, vencimento, data_pagamento, competencia, categoria, ativo_id, origem_tipo, incluir_contabilidade')
            .eq('cliente_id', CLIENTE_ID_SUPABASE).eq('id', sugestoes.editarId).eq('direcao', 'entrada').maybeSingle();
        if (error || !l) { rzToast('Não achei esta receita.', { tipo: 'danger' }); return; }
        receitaEditando = { id: l.id, origem_tipo: l.origem_tipo };
        sugestoes = { descricao: l.descricao, valor: l.valor, data: l.data_pagamento || l.vencimento, categoria: l.categoria, ativoId: l.ativo_id,
            competencia: l.competencia, recebido: l.status === 'realizado', contab: l.incluir_contabilidade !== false };
    }
    receitaOrigemFingerprintId = sugestoes?.fingerprintId || null; // v1.89.0
    receitaOrigemParteId = sugestoes?.parteId || null;
    let ativos = [];
    try { ativos = (typeof carregarAtivosParaSelectSupabase === 'function') ? await carregarAtivosParaSelectSupabase() : []; } catch (e) { ativos = []; }
    const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const hoje = new Date().toISOString().slice(0, 10);
    const optsAtivo = `<option value="">Empresa</option>` + ativos.map(a => `<option value="${a.id}">${esc(a.nome_exibicao)}</option>`).join('');
    // v1.34.0 — a entrada é classificada: Categoria (nível 1 de entrada) → Subcategoria
    const cat = (await carregarCatalogoCategorias()) || [];
    const gruposEnt = cat.filter(c => !c.categoria_pai && c.direcao === 'entrada' && cat.some(f => f.categoria_pai === c.codigo));
    const optsGrupoEnt = `<option value="">— escolha a categoria —</option>` + gruposEnt.map(g => `<option value="${g.codigo}">${esc(g.nome)}</option>`).join('');
    const corpo = `
        <div class="rz-f"><label>Vínculo</label><select id="rav-ativo">${optsAtivo}</select></div>
        <div class="rz-f"><label>Descrição <i>*</i></label><input type="text" id="rav-descricao" placeholder="Ex.: Juros da aplicação"></div>
        <div class="rz-f"><label for="rav-grupo">Categoria <i>*</i></label><select id="rav-grupo">${optsGrupoEnt}</select></div>
        <div class="rz-f"><label for="rav-categoria">Subcategoria <i>*</i></label><select id="rav-categoria"><option value="">— escolha a categoria primeiro —</option></select></div>
        <div class="rz-chips" id="rav-caminho"></div>
        <label class="rz-row rz-chk"><input type="checkbox" id="rav-contab" checked><div class="rz-tx"><b>Entra na contabilidade</b><span>Vai no pacote do contador; sugerido pela subcategoria</span></div></label>
        <div class="rz-f2 rz-f2-curto">
            <div class="rz-f"><label>Valor (R$) <i>*</i></label><input type="number" step="0.01" inputmode="decimal" id="rav-valor"></div>
            <div class="rz-f"><label>Data <i>*</i></label><input type="date" id="rav-data" value="${hoje}"></div>
        </div>
        <div class="rz-f"><label for="rav-competencia">Competência <i>*</i></label><select id="rav-competencia">${janelaCompetencias(dataParaCompetencia(hoje)).map(c => `<option value="${c}" ${c === dataParaCompetencia(hoje) ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="rz-f"><label>Situação</label>
            <input type="hidden" id="rav-situacao" value="recebido">
            <div class="rz-seg" id="rav-seg">
                <button type="button" class="rz-on" data-v="recebido">Já recebido</button>
                <button type="button" data-v="receber">A receber</button>
            </div>
        </div>`;
    const doExtrato = receitaEditando?.origem_tipo === 'extrato', daLicenca = receitaEditando?.origem_tipo === 'licenca';
    const sheet = abrirSheetForm({
        titulo: receitaEditando ? 'Editar receita' : (receitaOrigemFingerprintId ? 'Lançar entrada do extrato' : 'Receita sem contrato'), // v1.89.0; v1.100.0
        sub: receitaEditando ? (doExtrato ? 'Valor e data vêm da linha do extrato' : daLicenca ? 'Valor e data vêm da licença' : 'Lançada à mão')
            : (receitaOrigemFingerprintId ? 'Escolha a categoria — a linha do extrato fica ligada a esta receita' : 'Escolha a categoria e a competência'),
        corpo, rotuloSalvar: receitaEditando ? 'Salvar' : 'Registrar receita',
        aoSalvar: () => salvarReceitaAvulsa(),
    });
    // v1.34.0 — cascata, sugestão de contabilidade e chips do caminho
    const selG = sheet?.querySelector('#rav-grupo'), selC = sheet?.querySelector('#rav-categoria'), chkC = sheet?.querySelector('#rav-contab');
    const atualizarRav = () => {
        const caminho = sheet?.querySelector('#rav-caminho');
        if (!caminho) return;
        const folha = selC?.value ? categoriaDoCatalogo(selC.value) : null;
        const partes = ['Entrada', selG?.value ? selG.options[selG.selectedIndex]?.text : '', folha?.nome || '', ...chipsClassificacaoLanc(folha, chkC ? chkC.checked : null)].filter(Boolean);
        caminho.innerHTML = partes.map(p => `<span class="rz-chip">${esc(p)}</span>`).join('');
    };
    selG?.addEventListener('change', () => {
        const folhas = cat.filter(c => c.categoria_pai === selG.value);
        selC.innerHTML = `<option value="">${selG.value ? '— escolha a subcategoria —' : '— escolha a categoria primeiro —'}</option>` + folhas.map(f => `<option value="${f.codigo}">${esc(f.nome)}</option>`).join('');
        if (folhas.length === 1) { selC.value = folhas[0].codigo; if (chkC) chkC.checked = folhas[0].contabilidade_padrao !== false; }
        atualizarRav();
    });
    selC?.addEventListener('change', () => { const f = categoriaDoCatalogo(selC.value); if (chkC && f) chkC.checked = f.contabilidade_padrao !== false; atualizarRav(); });
    chkC?.addEventListener('change', atualizarRav);
    // v1.67.0 — veio da Raiz IA ("recebi 1.200 de juros"): já abre preenchido para conferir (nada grava sem Salvar)
    if (sugestoes && sheet) {
        const pv = (id, v) => { const el = sheet.querySelector(id); if (el && v != null && v !== '') el.value = v; };
        pv('#rav-descricao', sugestoes.descricao); pv('#rav-valor', sugestoes.valor); pv('#rav-data', sugestoes.data);
        if (sugestoes.ativoId && sheet.querySelector(`#rav-ativo option[value="${sugestoes.ativoId}"]`)) pv('#rav-ativo', sugestoes.ativoId);
        const folha = sugestoes.categoria ? cat.find(c => c.codigo === sugestoes.categoria && c.direcao === 'entrada' && c.categoria_pai) : null;
        if (folha && selG && selC) {
            selG.value = folha.categoria_pai; selG.dispatchEvent(new Event('change'));
            selC.value = folha.codigo; selC.dispatchEvent(new Event('change'));
        }
        if (receitaEditando) { // v1.100.0
            if (chkC) chkC.checked = sugestoes.contab !== false;
            const selComp0 = sheet.querySelector('#rav-competencia'), c0 = sugestoes.competencia ? dataParaCompetencia(sugestoes.competencia) : null;
            if (selComp0 && c0) { if (![...selComp0.options].some(o => o.value === c0)) selComp0.add(new Option(c0, c0)); selComp0.value = c0; selComp0.dataset.fixa = '1'; }
            const sit = sugestoes.recebido ? 'recebido' : 'receber';
            sheet.querySelector('#rav-situacao').value = sit;
            sheet.querySelectorAll('#rav-seg button').forEach(x => x.classList.toggle('rz-on', x.dataset.v === sit));
            if (receitaEditando.origem_tipo !== 'manual') {
                ['#rav-valor', '#rav-data'].forEach(s => { const el = sheet.querySelector(s); if (el) { el.readOnly = true; el.style.background = 'var(--tile)'; } });
                sheet.querySelectorAll('#rav-seg button').forEach(x => { x.disabled = true; });
            }
        }
    }
    atualizarRav();
    // v1.82.0 — a competência acompanha a Data até a pessoa escolher outra
    const selComp = sheet?.querySelector('#rav-competencia'), inData = sheet?.querySelector('#rav-data');
    let compTocada = !!selComp?.dataset.fixa; // v1.100.0 — na edição a competência gravada vale
    selComp?.addEventListener('change', () => { compTocada = true; });
    const seguirData = () => {
        if (compTocada || !selComp || !inData?.value) return;
        const c = dataParaCompetencia(inData.value);
        if (![...selComp.options].some(o => o.value === c)) selComp.add(new Option(c, c));
        selComp.value = c;
    };
    inData?.addEventListener('change', seguirData);
    seguirData();
    sheet?.querySelectorAll('#rav-seg button').forEach(b => b.addEventListener('click', () => {
        sheet.querySelectorAll('#rav-seg button').forEach(x => x.classList.toggle('rz-on', x === b));
        sheet.querySelector('#rav-situacao').value = b.dataset.v;
    }));
}

async function salvarReceitaAvulsa() {
    const descricao = (document.getElementById('rav-descricao')?.value || '').trim();
    const valor = parseFloat(document.getElementById('rav-valor')?.value);
    const data = document.getElementById('rav-data')?.value;
    const recebido = document.getElementById('rav-situacao')?.value !== 'receber';
    const ativoId = document.getElementById('rav-ativo')?.value || null;
    const categoria = document.getElementById('rav-categoria')?.value || ''; // v1.34.0
    const incluirContab = document.getElementById('rav-contab') ? document.getElementById('rav-contab').checked : true;
    if (!descricao) { rzToast('Informe a descrição.', { tipo: 'danger' }); return false; }
    if (!categoria) { rzToast('Escolha a categoria e a subcategoria.', { tipo: 'danger' }); return false; }
    if (!(valor > 0)) { rzToast('Informe um valor maior que zero.', { tipo: 'danger' }); return false; }
    if (!data) { rzToast('Informe a data.', { tipo: 'danger' }); return false; }
    const compSel = document.getElementById('rav-competencia')?.value; // v1.82.0
    const linha = {
        cliente_id: CLIENTE_ID_SUPABASE, direcao: 'entrada', categoria, incluir_contabilidade: incluirContab, descricao, valor, // v1.34.0
        competencia: compSel ? competenciaParaData(compSel) : data.slice(0, 8) + '01', vencimento: data, data_pagamento: recebido ? data : null,
        status: recebido ? 'realizado' : 'previsto', ativo_id: ativoId, origem_tipo: 'manual', reembolsavel: false,
    };
    if (receitaEditando) { // v1.100.0 — edição: só os campos do formulário; valor, data e situação só na lançada à mão
        const mud = { categoria, incluir_contabilidade: incluirContab, descricao, competencia: linha.competencia, ativo_id: ativoId };
        if (receitaEditando.origem_tipo === 'manual') Object.assign(mud, { valor, vencimento: data, data_pagamento: linha.data_pagamento, status: linha.status });
        const { error: eUp } = await dbAuth.from('lancamentos').update(mud).eq('cliente_id', CLIENTE_ID_SUPABASE).eq('id', receitaEditando.id).eq('direcao', 'entrada');
        if (eUp) { rzToast('Não consegui salvar: ' + eUp.message, { tipo: 'danger' }); return false; }
        if (typeof registrarLog === 'function') registrarLog('mensal.receita_avulsa', { lancamentoId: receitaEditando.id, acao: 'editar', categoria });
        emitirEscrita('receita', { id: receitaEditando.id, acao: 'editar' });
        receitaEditando = null;
        rzToast('Receita salva');
        if (document.getElementById('tab-mensal')?.classList.contains('active')) renderOutrasReceitas();
        return true;
    }
    if (receitaOrigemFingerprintId) { // v1.89.0 — veio da linha do extrato
        linha.origem_tipo = 'extrato'; linha.origem_id = receitaOrigemFingerprintId;
        if (receitaOrigemParteId) linha.parte_id = receitaOrigemParteId;
    }
    const { data: ins, error } = await dbAuth.from('lancamentos').insert(linha).select('id').single();
    if (error) { rzToast('Não consegui registrar: ' + error.message, { tipo: 'danger' }); return false; }
    if (receitaOrigemFingerprintId && ins?.id) { // v1.89.0 — fecha o laço com a linha do extrato (mesmo jeito da "Nova despesa")
        const { error: erroVinculo } = await dbAuth.from('extrato_fingerprints').update({
            status_conciliacao: 'conciliado', destino_tipo: 'lancamento', destino_id: ins.id, conciliado_em: new Date().toISOString(),
        }).eq('id', receitaOrigemFingerprintId);
        if (erroVinculo) devLog('ERRO_CONCILIACAO', 'Receita criada, mas não consegui ligar o extrato: ' + erroVinculo.message);
        receitaOrigemFingerprintId = null; receitaOrigemParteId = null;
        if (document.getElementById('conc-uni-lista')) await carregarConciliacaoUnificada();
    }
    if (typeof registrarLog === 'function') registrarLog('mensal.receita_avulsa', { lancamentoId: ins?.id, valor, recebido });
    emitirEscrita('receita', { id: ins?.id, acao: 'criar' });
    rzToast('Receita registrada');
    if (document.getElementById('tab-mensal')?.classList.contains('active')) renderOutrasReceitas();
    return true;
}

export async function renderOutrasReceitas() {
    const alvo = document.getElementById('fin-outras-receitas');
    if (!alvo) return;
    const comp = financeiroCompetenciaAtual || financeiroCompetenciaHojeISO();
    const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    let linhas = [];
    try {
        const [{ data, error }] = await Promise.all([dbAuth.from('lancamentos')
            .select('id, descricao, valor, status, vencimento, data_pagamento, origem_tipo, origem_id, conta_id, divisao_excecao, ativo_id, ciclo_id, ativo_fase_id, item_controle_id, ativo_programa_id, categoria, competencia, incluir_contabilidade, contrato_id, natureza_economica, conciliacao_forma') // v1.36.0; v1.83.0 destino; v1.100.0 edição; v1.120.0 natureza e baixa
            .eq('cliente_id', CLIENTE_ID_SUPABASE).eq('direcao', 'entrada').eq('competencia', comp)
            .match(financeiroContaFiltro ? { conta_id: financeiroContaFiltro } : {}) // v1.33.0
            .order('vencimento', { ascending: true }), garantirCatalogo(dbAuth)]);
        if (error) throw error;
        linhas = data || [];
    } catch (e) { console.warn('[financeiro] outras receitas:', e.message); alvo.innerHTML = ''; return; }
    // v1.120.0 — lente de ramos do topo (sem bem, só com todos os ramos) e chips de status também aqui
    const ramos = lenteRamos();
    linhas = linhas.filter(l => naLente(l.ativo_id, ramos));
    // v1.121.0 — holerite: UMA linha com o líquido no lugar dos itens (js/holerite.js)
    let holerites = [];
    try {
        const hm = await import('./holerite.js'); window.__rzHoleriteMod = hm;
        holerites = (await hm.listar(comp)).filter(h => (h.itens || []).some(i => linhas.some(l => l.id === i.id)) || !(h.itens || []).length);
        const idsHol = new Set(holerites.flatMap(h => (h.itens || []).filter(i => !hm.foraDoLiquido?.(i)).map(i => i.id))); // v1.124.0
        linhas = linhas.filter(l => !idsHol.has(l.id));
    } catch (e) { console.warn('[financeiro] holerite:', e?.message || e); }
    const hojeIso = new Date().toISOString().slice(0, 10);
    const statusDe = (l) => l.status === 'realizado' ? 'pago' : (l.vencimento && l.vencimento < hojeIso ? 'atrasado' : 'a_vencer');
    outrasReceitasStatus = [...linhas.map(statusDe), ...holerites.map(h => window.__rzHoleriteMod.statusDe(h))]; // v1.121.0 + holerites
    renderChipsMensal(mensalUltimasFiltradas);
    window.__rzOutrasReceitas = linhas;
    const visiveis = mensalChipStatus === 'todos' ? linhas : linhas.filter(l => statusDe(l) === mensalChipStatus);
    const holVisiveis = mensalChipStatus === 'todos' ? holerites : holerites.filter(h => window.__rzHoleriteMod.statusDe(h) === mensalChipStatus); // v1.121.0
    const temContratos = !!document.querySelector('#lista-mensalidades .rz-card');
    if (!visiveis.length && !holVisiveis.length) {
        alvo.innerHTML = temContratos ? '' : `<p class="text-xs text-center py-8" style="color:var(--sage)">Nenhum recebimento encontrado.</p>`;
        return;
    }
    const catRec = (await carregarCatalogoCategorias()) || [];
    const naturezaDe = (l) => l.natureza_economica || catRec.find(c => c.codigo === l.categoria)?.natureza_economica || 'operacao';
    const st = (cod, rot) => (typeof renderStatus === 'function') ? renderStatus(cod, rot) : esc(rot);
    const linhaHtml = (l) => {
            const s = statusDe(l);
            const origem = l.conciliacao_forma === 'automatica' ? 'Automática' : l.origem_tipo === 'licenca' ? 'Licença' : (l.origem_tipo === 'extrato' ? 'Extrato' : 'Manual'); // v1.120.0 — baixa automática
            return `<div class="rz-row rz-link" role="button" tabindex="0" onclick="rzAcoesReceitaAvulsa('${l.id}')">
                <div class="rz-ic${s === 'atrasado' ? ' rz-bad' : ''}"><svg data-lucide="arrow-down-left"></svg></div>
                <div class="rz-tx"><b>${esc(l.descricao || 'Receita')}</b><span>${formatarDataBR(l.data_pagamento || l.vencimento)} · ${origem}${l.divisao_excecao ? ' · divisão ajustada' : ''}</span></div>
                <div class="rz-rt"><b class="rz-in">+${formatarMoedaBR(Number(l.valor || 0))}</b>${s === 'pago' ? st('ok', 'Recebido') : s === 'atrasado' ? st('bad', 'Em atraso') : st('run', 'A receber')}</div>
                <svg data-lucide="ellipsis-vertical" class="rz-chev"></svg>
            </div>`;
    };
    // v1.120.0 (D2) — blocos Resultado e Movimentação, um cartão por categoria, por data (antes: Avulsas e De sócios)
    const itensHol = holVisiveis.map(h => ({ natureza: catRec.find(c => c.codigo === 'pes_salario')?.natureza_economica || 'pessoal', categoria: 'pes_salario', // v1.121.0
        categoriaNome: catRec.find(c => c.codigo === 'pes_salario')?.nome || 'Salário', data: h.data, valor: Number(h.liquido || 0), html: window.__rzHoleriteMod.linhaHtml(h) }));
    alvo.innerHTML = gruposHtml([...itensHol, ...visiveis.map(l => ({ natureza: naturezaDe(l), categoria: l.categoria, categoriaNome: catRec.find(c => c.codigo === l.categoria)?.nome,
        data: l.data_pagamento || l.vencimento, valor: Number(l.valor || 0), html: linhaHtml(l) }))], { moeda: formatarMoedaBR, semRotuloResultado: temContratos });
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

export async function rzAcoesReceitaAvulsa(id) {
    const l = (window.__rzOutrasReceitas || []).find(x => x.id === id);
    if (!l || typeof abrirSheetAcoes !== 'function') return;
    if (String(l.categoria || '').startsWith('inv_') && await (await import('./investimentos.js')).abrirLancamentoSeInvestimento(id)) return; // uma ficha só
    const acoes = [];
    const manual = l.origem_tipo === 'manual';
    acoes.push({ icone: 'pencil', titulo: 'Editar', sub: manual ? 'Descrição, categoria, bem, valor e data' : (l.origem_tipo === 'extrato' ? 'Descrição, categoria e bem · valor e data vêm do extrato' : 'Descrição, categoria e bem'), aoTocar: () => abrirReceitaAvulsa({ editarId: id }) }); // v1.100.0
    if (l.origem_tipo === 'extrato') acoes.push({ icone: 'undo-2', titulo: 'Devolver à conciliação', sub: 'A linha do extrato volta a pendente e esta receita sai', aoTocar: () => devolverReceitaAoExtrato(l) }); // v1.100.0
    if (manual) {
        if (l.status !== 'realizado') acoes.push({ icone: 'check', titulo: 'Marcar como recebida', sub: 'Usa a data de hoje', aoTocar: () => alterarReceitaAvulsa(id, 'receber') });
        else acoes.push({ icone: 'undo-2', titulo: 'Voltar para a receber', aoTocar: () => alterarReceitaAvulsa(id, 'estornar') });
    }
    // v1.83.0 — Destino também na receita (safra, fase, obra ou item do ativo)
    if (l.ativo_id) {
        const temDest = l.ciclo_id || l.ativo_fase_id || l.item_controle_id || l.ativo_programa_id;
        acoes.push({ icone: 'git-branch', titulo: 'Destino', sub: temDest ? 'Já tem destino · trocar' : 'Safra, fase, obra ou item',
            aoTocar: () => financeiroAbrirDestino({ id, ativoId: l.ativo_id, descricao: l.descricao || 'Receita', valor: Number(l.valor || 0), aposGravar: () => renderOutrasReceitas() }) });
    }
    acoes.push(...financeiroAcaoConta('lancamento', id, l.conta_id, (v) => { l.conta_id = v; renderOutrasReceitas(); })); // v1.36.0
    // v1.120.0 (D5) — Divisão só no resultado: aporte, empréstimo e movimentação de investimento não se dividem entre sócios por aqui
    const natL = l.natureza_economica || (catalogoCategoriasLanc || []).find(c => c.codigo === l.categoria)?.natureza_economica || 'operacao';
    if (natL === 'operacao') acoes.push(...financeiroAcaoDivisao('lancamento', id, Number(l.valor || 0), !!l.divisao_excecao, () => renderOutrasReceitas())); // v1.36.0 (D39)
    if (manual) acoes.push({ icone: 'trash-2', tipo: 'bad', titulo: 'Excluir receita', aoTocar: () => alterarReceitaAvulsa(id, 'excluir') });
    const origemTxt = l.conciliacao_forma === 'automatica' ? 'baixa automática' : l.origem_tipo === 'extrato' ? 'veio do extrato' : l.origem_tipo === 'licenca' ? 'licença' : 'lançada à mão'; // v1.120.0
    abrirSheetAcoes({ titulo: l.descricao || 'Receita', sub: `${formatarMoedaBR(Number(l.valor || 0))}${l.contrato_id ? '' : ' · sem contrato'} · ${origemTxt}`, acoes });
}

// v1.100.0 — a receita que veio do extrato volta para a Conciliação: a linha fica pendente de novo e a receita sai
// (fn_extrato_estornar_vinculo apaga o lançamento criado a partir da linha, como o Estornar da Conciliação).
async function devolverReceitaAoExtrato(l) {
    if (!l?.origem_id) { rzToast('Não achei a linha do extrato desta receita.', { tipo: 'danger' }); return; }
    if (!await rzConfirmar({ titulo: 'Devolver à conciliação', impacto: `A receita "${l.descricao || 'Receita'}" sai de Outras receitas e a linha do extrato volta para a Conciliação, para tratar de novo.`, rotuloConfirmar: 'Devolver' })) return;
    const { error } = await dbAuth.rpc('fn_extrato_estornar_vinculo', { p_fingerprint_id: l.origem_id });
    if (error) { rzToast('Não consegui devolver: ' + error.message, { tipo: 'danger' }); return; }
    if (typeof registrarLog === 'function') registrarLog('conciliacao.estornar_saida', { fingerprintId: l.origem_id, lancamentoId: l.id, origem: 'outras_receitas' });
    emitirEscrita('conciliacao', { id: l.origem_id, acao: 'estornar' });
    rzToast('A linha voltou para a Conciliação.');
    renderOutrasReceitas();
}

async function alterarReceitaAvulsa(id, acao) {
    let q;
    if (acao === 'excluir') {
        if (!await rzConfirmar({ titulo: 'Excluir receita', impacto: 'A receita sai de Outras receitas. Não dá para desfazer.', destrutivo: true, rotuloConfirmar: 'Excluir receita' })) return;
        q = dbAuth.from('lancamentos').delete();
    } else if (acao === 'receber') {
        q = dbAuth.from('lancamentos').update({ status: 'realizado', data_pagamento: new Date().toISOString().slice(0, 10) });
    } else {
        q = dbAuth.from('lancamentos').update({ status: 'previsto', data_pagamento: null });
    }
    const { error } = await q.eq('cliente_id', CLIENTE_ID_SUPABASE).eq('id', id).eq('origem_tipo', 'manual').eq('direcao', 'entrada');
    if (error) { rzToast('Não consegui salvar: ' + error.message, { tipo: 'danger' }); return; }
    if (typeof registrarLog === 'function') registrarLog('mensal.receita_avulsa', { lancamentoId: id, acao });
    emitirEscrita('receita', { id, acao });
    rzToast(acao === 'excluir' ? 'Receita excluída' : (acao === 'receber' ? 'Receita recebida' : 'Receita a receber'));
    renderOutrasReceitas();
}

// ============================================================================
// v1.29.0 (03/10/2026, demanda 4a369778 — P1b, RF-19.10 + RF-14/RF-19.8 sem
// Premium) — DISTRIBUIÇÃO (tab-socios), 4ª opção do segmento do Financeiro.
// O número vem do BANCO: fn_apurar_distribuicao(cliente, competência) — cota
// de cada sócio nos recebimentos pagos pela divisão do contrato
// (divisao_repasse_contrato; sem ela, a propriedade do ativo), menos a cota
// das despesas do imóvel, menos as retiradas da competência. Antes a tela
// somava no JS a partir da divisão do imóvel legado (calcularExtratoSocio),
// sem descontar despesas — por isso o "saldo" pode mudar: agora é líquido.
// Modo Ano soma as competências do ano (1 chamada por mês, em paralelo).
// Retirada grava em `repasses` por pessoa_id (beneficiário externo, sem
// pessoa cadastrada, não pode receber retirada — aparece com o motivo).
// Vocabulário de tela: "retirada", "saldo a retirar"; "repasse" não aparece.
// ============================================================================
let distribModo = 'mes';      // 'mes' | 'ano'
let distribBusca = '';
let distribDados = null;      // { linhas: [...], retiradas: [...], periodo }

function distribMeses() {
    const comp = financeiroCompetenciaAtual || financeiroCompetenciaHojeISO();
    if (distribModo === 'mes') return [comp];
    const ano = comp.slice(0, 4);
    const hoje = financeiroCompetenciaHojeISO();
    const out = [];
    for (let m = 1; m <= 12; m++) {
        const iso = `${ano}-${String(m).padStart(2, '0')}-01`;
        if (iso > hoje) break;
        out.push(iso);
    }
    return out.length ? out : [comp];
}

// REL-14/REL-16: negativo como "−R$ 1.234,56" e competência como "jul/2026".
function moedaSinal(v) { const n = Number(v || 0); return n < -0.004 ? '−' + formatarMoedaBR(-n) : formatarMoedaBR(Math.abs(n) < 0.005 ? 0 : n); }
function compCurta(iso) {
    const m = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][parseInt(String(iso).slice(5, 7), 10) - 1];
    return m ? `${m}/${String(iso).slice(0, 4)}` : String(iso || '');
}

function distribPeriodoRotulo() {
    const comp = financeiroCompetenciaAtual || financeiroCompetenciaHojeISO();
    if (distribModo === 'ano') return comp.slice(0, 4);
    const m = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][parseInt(comp.slice(5, 7), 10) - 1];
    return `${m}/${comp.slice(0, 4)}`; // REL-16
}

async function distribCarregar() {
    const meses = distribMeses();
    const respostas = await Promise.all(meses.map(m => dbAuth.rpc('fn_apurar_distribuicao', { p_cliente_id: CLIENTE_ID_SUPABASE, p_competencia: m })));
    const erro = respostas.find(r => r.error);
    if (erro) throw erro.error;
    const mapa = new Map();
    respostas.forEach(r => (r.data || []).forEach(x => {
        const chave = x.beneficiario_pessoa_id || ('ext:' + (x.beneficiario_nome_externo || x.nome_exibicao));
        const a = mapa.get(chave) || { chave, pessoaId: x.beneficiario_pessoa_id || null, nome: x.nome_exibicao, entradas: 0, saidas: 0, liquido: 0, reembolso: 0, retirado: 0, saldo: 0 };
        a.entradas += Number(x.entradas || 0); a.saidas += Number(x.saidas || 0); a.liquido += Number(x.liquido_apurado || 0);
        a.reembolso += Number(x.reembolso || 0); // v1.35.0 (B4) — despesa paga da própria conta volta ao sócio
        a.retirado += Number(x.ja_repassado || 0); a.saldo += Number(x.saldo_pendente || 0);
        mapa.set(chave, a);
    }));
    const { data: retTodas, error: errRet } = await dbAuth.from('repasses')
        .select('id, pessoa_id, competencia, valor, data_real, natureza, chave_transacao_origem, dividido_de, criado_em, observacao, pessoas(nome)') // v1.55.0 — F13.9: dividido_de e observação
        .eq('cliente_id', CLIENTE_ID_SUPABASE).gte('competencia', meses[0]).lte('competencia', meses[meses.length - 1])
        .eq('de_tipo', 'caixa').in('natureza', ['distribuicao', 'extraordinaria']) // v1.48.0 — F13.6: aqui só a retirada do sócio; v1.50.0 — F13.7: e a extraordinária
        .order('data_real', { ascending: false });
    if (errRet) throw errRet;
    const extras = (retTodas || []).filter(r => r.natureza === 'extraordinaria'); // v1.50.0 — fora do fluxo: quadro próprio
    const ret = (retTodas || []).filter(r => r.natureza !== 'extraordinaria');
    // retirada de quem não teve cota no período: a função não devolve a pessoa — entra com cota zero
    (ret || []).forEach(r => {
        if (mapa.has(r.pessoa_id)) return;
        const a = { chave: r.pessoa_id, pessoaId: r.pessoa_id, nome: r.pessoas?.nome || 'Sócio', entradas: 0, saidas: 0, liquido: 0, reembolso: 0, retirado: 0, saldo: 0, soRetirada: true };
        mapa.set(r.pessoa_id, a);
    });
    mapa.forEach(a => { if (a.soRetirada) { const v = (ret || []).filter(r => r.pessoa_id === a.pessoaId).reduce((t, r) => t + Number(r.valor || 0), 0); a.retirado = v; a.saldo = -v; } });
    const linhas = [...mapa.values()].sort((a, b) => b.saldo - a.saldo || a.nome.localeCompare(b.nome));
    distribDados = { linhas, retiradas: ret || [], extras, periodo: distribPeriodoRotulo(), meses };
}

export async function renderDistribuicao() {
    const corpo = document.getElementById('distrib-corpo');
    if (!corpo) return;
    if (!financeiroCompetenciaAtual) financeiroDefinirCompetencia(financeiroCompetenciaHojeISO());
    // v1.96.0 (dem 679b2700, Onda 1) — a aba é Pessoas: lista de saldos e extrato, pelo módulo pessoas-extrato.js
    return pessoasRender({
        cliente: CLIENTE_ID_SUPABASE, competencia: financeiroCompetenciaAtual, ate: balancoAte(),
        rotuloMes: financeiroCompetenciaLabel(financeiroCompetenciaAtual), busca: distribBusca,
        quitar: (p, l) => balancoQuitar(p, l),
        lancarRetirada: (pid) => abrirLancarRetirada(pid),
        acoesRetirada: async (id) => { // v1.96.1 — retirada aberta do extrato: as ações de hoje, com as retiradas do ano carregadas
            distribModo = 'ano';
            try { await distribCarregar(); } catch (e) { rzToast('Não consegui ler as retiradas: ' + (e?.message || e), { tipo: 'danger' }); return true; }
            if (!distribAcharRetirada(id)) return false;
            rzAcoesRetirada(id);
            return true;
        },
    });
    // eslint-disable-next-line no-unreachable
    if (balancoVistaAtual !== 'socios') return balancoRender(); // v1.48.0 — F13: Pessoas e Grupos
    const elLabel = document.getElementById('fin-competencia-label-socios');
    if (elLabel) elLabel.textContent = distribModo === 'ano' ? financeiroCompetenciaAtual.slice(0, 4) : financeiroCompetenciaLabel(financeiroCompetenciaAtual);
    corpo.innerHTML = `<p class="text-xs text-center py-3" style="color:var(--sage)">Carregando…</p>`;
    try { await distribCarregar(); }
    catch (e) {
        console.error('[financeiro] distribuição', e);
        corpo.innerHTML = balancoChipsVista() + `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="alert-circle"></svg></div><p>Não consegui calcular a distribuição agora.<br><small style="color:var(--muted)">${String(e?.message || e).replace(/</g, '&lt;')}</small></p></div></div>`;
        if (typeof lucide !== 'undefined') lucide.createIcons();
        return;
    }
    distribDesenhar();
}

function distribDesenhar() {
    const corpo = document.getElementById('distrib-corpo');
    if (!corpo || !distribDados) return;
    const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const st = (cod, rot) => (typeof renderStatus === 'function') ? renderStatus(cod, rot) : esc(rot);
    const { linhas, retiradas, periodo } = distribDados;
    const soma = (k) => linhas.reduce((t, l) => t + l[k], 0); // soma de linhas já calculadas pelo banco — só agrega o que a função devolveu
    const anoTxt = (financeiroCompetenciaAtual || '').slice(0, 4);
    const chips = balancoChipsVista() + `<div class="rz-chips">
        <button type="button" class="rz-chip${distribModo === 'mes' ? ' rz-on' : ''}" onclick="distribMudarModo('mes')">Mês</button>
        <button type="button" class="rz-chip${distribModo === 'ano' ? ' rz-on' : ''}" onclick="distribMudarModo('ano')">Ano ${esc(anoTxt)}</button>
    </div>`;
    const kpis = `<div class="rz-kpis">
        <div class="rz-kpi rz-in"><small>Cotas recebidas</small><b>${formatarMoedaBR(soma('entradas'))}</b></div>
        <div class="rz-kpi"><small>(−) Despesas</small><b>${formatarMoedaBR(soma('saidas'))}</b></div>
        <div class="rz-kpi"><small>Retirado</small><b>${formatarMoedaBR(soma('retirado'))}</b></div>
        <div class="rz-kpi"><small>Saldo a retirar</small><b>${moedaSinal(soma('saldo'))}</b></div>
    </div>`;
    const filtro = distribBusca.trim().toLowerCase();
    const visiveis = linhas.filter(l => !filtro || l.nome.toLowerCase().includes(filtro));
    const statusSaldo = (l) => l.saldo > 0.004 ? st('run', `${formatarMoedaBR(l.saldo)} a retirar`)
        : l.saldo < -0.004 ? st('warn', `${formatarMoedaBR(-l.saldo)} a mais`) : st('ok', 'Em dia');
    const lista = visiveis.length
        ? `<div class="rz-card rz-list"><div class="rz-card-h" style="padding-top:10px;margin-bottom:0"><h3>Por sócio</h3><span class="rz-sub">${esc(periodo)}</span></div>` +
          visiveis.map(l => `<div class="rz-row rz-link" role="button" tabindex="0" onclick="abrirFichaSocioDistribuicao('${esc(l.chave)}')">
                <div class="rz-ic${l.pessoaId ? '' : ' rz-neu'}"><svg data-lucide="user"></svg></div>
                <div class="rz-tx"><b>${esc(l.nome)}</b><span>Líquido ${moedaSinal(l.liquido)}${l.reembolso > 0.004 ? ' · reembolso ' + formatarMoedaBR(l.reembolso) : ''} · retirado ${formatarMoedaBR(l.retirado)}${l.pessoaId ? '' : ' · externo'}</span></div>
                <div class="rz-rt">${statusSaldo(l)}</div>
                <svg data-lucide="chevron-right" class="rz-chev"></svg>
            </div>`).join('') + '</div>'
        : `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="users"></svg></div><p>${filtro ? 'Nenhum sócio com esse nome.' : `Nenhuma cota apurada em ${esc(periodo)}. A cota nasce dos recebimentos pagos de contratos com divisão definida.`}</p></div></div>`;
    const nomePorId = Object.fromEntries(linhas.filter(l => l.pessoaId).map(l => [l.pessoaId, l.nome]));
    const ultimas = retiradas.length
        ? `<div class="rz-card rz-list"><div class="rz-card-h" style="padding-top:10px;margin-bottom:0"><h3>Retiradas</h3><span class="rz-sub">${esc(periodo)}</span></div>` +
          retiradas.slice(0, 20).map(r => `<div class="rz-row rz-link" role="button" tabindex="0" onclick="rzAcoesRetirada('${r.id}')">
                <div class="rz-ic"><svg data-lucide="arrow-up-right"></svg></div>
                <div class="rz-tx"><b>${esc(r.pessoas?.nome || nomePorId[r.pessoa_id] || 'Sócio')}</b><span>${formatarDataBR(r.data_real || r.competencia)} · ref. ${esc(compCurta(r.competencia))}${esc(retParteTxt(r))}</span></div>
                <div class="rz-rt"><b class="rz-out">−${formatarMoedaBR(Number(r.valor || 0))}</b></div>
                <svg data-lucide="ellipsis-vertical" class="rz-chev"></svg>
            </div>`).join('') + '</div>'
        : '';
    const extras = distribDados.extras || []; // v1.50.0 — F13.7
    const totExtra = extras.reduce((t, r) => t + Number(r.valor || 0), 0);
    const quadroExtra = extras.length
        ? `<div class="rz-card rz-list"><div class="rz-card-h" style="padding-top:10px;margin-bottom:0"><h3>Retiradas extraordinárias</h3><span class="rz-sub">${esc(periodo)} · ${formatarMoedaBR(totExtra)}</span></div>` +
          `<p style="margin:0 14px 6px;font-size:var(--fs-sec,12.5px);color:var(--muted)">Não abatem o saldo a retirar.</p>` +
          extras.slice(0, 20).map(r => `<div class="rz-row rz-link" role="button" tabindex="0" onclick="rzAcoesRetirada('${r.id}')">
                <div class="rz-ic rz-neu"><svg data-lucide="sparkles"></svg></div>
                <div class="rz-tx"><b>${esc(r.pessoas?.nome || nomePorId[r.pessoa_id] || 'Sócio')}</b><span>${formatarDataBR(r.data_real || r.competencia)} · ref. ${esc(compCurta(r.competencia))}${esc(retParteTxt(r))}</span></div>
                <div class="rz-rt"><b>${formatarMoedaBR(Number(r.valor || 0))}</b></div>
                <svg data-lucide="ellipsis-vertical" class="rz-chev"></svg>
            </div>`).join('') +
          `<div class="rz-row rz-link" role="button" tabindex="0" onclick="abrirRelatorioExecutivo('retiradas')"><div class="rz-ic"><svg data-lucide="file-text"></svg></div><div class="rz-tx"><b>Ver relatório</b><span>Por pessoa, por mês e por ano</span></div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>` + '</div>' // v1.54.0 — F13.8
        : '';
    corpo.innerHTML = chips + kpis + lista + ultimas + quadroExtra;
    if (typeof lucide !== 'undefined') lucide.createIcons();
}


// ============================================================================
// v1.48.0 — BALANÇO (F13, entrega 4c etapa 1). Os números vêm do banco: fn_balanco_pessoas (saldo por pessoa,
// contraparte e natureza; valor > 0 = a pessoa tem a receber) e fn_balanco_extrato (histórico). Quitar grava em
// repasses pela fn_acerto_registrar (tabela única, F13.6); Compensar pela fn_acerto_compensar (dois registros, D59).
// A tela só agrupa o que o banco devolveu, sem somar regra própria.
// ============================================================================
let balancoVistaAtual = 'pessoas';   // 'pessoas' | 'socios' | 'grupos'
let balancoDados = null;             // { pessoas: [{chave, pessoaId, nome, total, linhas}], ate }
const BAL_NATUREZA = { distribuicao: 'distribuição', reembolso: 'reembolso', adiantamento: 'adiantamento', rateio: 'rateio', extraordinaria: 'retirada extraordinária' }; // v1.50.0
const balEsc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const balSt = (cod, rot) => (typeof renderStatus === 'function') ? renderStatus(cod, rot) : balEsc(rot);
// v1.74.0 (Nicola 20/10 22:02, sugestão do Splitwise) — saldo partido: o rótulo pequeno em cima e o valor embaixo, na cor do
// status (classe .rz-saldo do index). A etiqueta larga apertava o nome; assim sobra espaço à esquerda e nada quebra.
export const balSaldo = (v) => v > 0.004 ? `<span class="rz-saldo rz-run"><small>a receber</small><b>${balEsc(formatarMoedaBR(v))}</b></span>`
    : v < -0.004 ? `<span class="rz-saldo rz-warn"><small>deve</small><b>${balEsc(formatarMoedaBR(-v))}</b></span>` : `<span class="rz-saldo rz-ok"><small>em dia</small></span>`;

function balancoAte() { // último dia do mês escolhido
    const c = financeiroCompetenciaAtual || financeiroCompetenciaHojeISO();
    const d = new Date(Number(c.slice(0, 4)), Number(c.slice(5, 7)), 0);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function balancoChipsVista() {
    const b = (v, rot) => `<button type="button" class="rz-chip${balancoVistaAtual === v ? ' rz-on' : ''}" onclick="balancoVista('${v}')">${rot}</button>`;
    return `<div class="rz-chips">${b('pessoas', 'Pessoas')}${b('socios', 'Sócios por mês')}${b('grupos', 'Grupos')}</div>`;
}
export function balancoVista(v) { balancoVistaAtual = ['pessoas', 'socios', 'grupos'].includes(v) ? v : 'pessoas'; renderDistribuicao(); }

async function balancoCarregar() {
    const { data, error } = await dbAuth.rpc('fn_balanco_pessoas', { p_cliente_id: CLIENTE_ID_SUPABASE, p_ate: balancoAte() });
    if (error) throw error;
    const mapa = new Map();
    (data || []).forEach(x => {
        const chave = x.pessoa_id || ('ext:' + (x.nome_externo || x.nome));
        const a = mapa.get(chave) || { chave, pessoaId: x.pessoa_id || null, nome: x.nome, total: 0, linhas: [] };
        a.total += Number(x.valor || 0);
        a.linhas.push({ contraparteTipo: x.contraparte_tipo, contraparteId: x.contraparte_id || null, contraparteNome: x.contraparte_nome || 'Empresa',
            natureza: x.natureza, valor: Number(x.valor || 0), ultimo: x.ultimo_movimento });
        mapa.set(chave, a);
    });
    const pessoas = [...mapa.values()].sort((a, b) => Math.abs(b.total) - Math.abs(a.total) || a.nome.localeCompare(b.nome));
    balancoDados = { pessoas, ate: balancoAte() };
}

async function balancoRender() {
    const corpo = document.getElementById('distrib-corpo');
    const elLabel = document.getElementById('fin-competencia-label-socios');
    if (elLabel) elLabel.textContent = financeiroCompetenciaLabel(financeiroCompetenciaAtual);
    corpo.innerHTML = balancoChipsVista() + `<p class="text-xs text-center py-3" style="color:var(--sage)">Carregando…</p>`;
    try { await balancoCarregar(); }
    catch (e) {
        console.error('[financeiro] balanço', e);
        corpo.innerHTML = balancoChipsVista() + `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="alert-circle"></svg></div><p>Não consegui calcular o balanço agora.<br><small style="color:var(--muted)">${balEsc(e?.message || e)}</small></p></div></div>`;
        if (typeof lucide !== 'undefined') lucide.createIcons();
        return;
    }
    if (balancoVistaAtual === 'grupos') return balancoRenderGrupos();
    const filtro = distribBusca.trim().toLowerCase();
    const lista = balancoDados.pessoas.filter(p => !filtro || p.nome.toLowerCase().includes(filtro));
    const todas = balancoDados.pessoas.flatMap(p => p.linhas);
    const aReceber = todas.reduce((t, l) => t + Math.max(l.valor, 0), 0);
    const aPagar = todas.reduce((t, l) => t + Math.max(-l.valor, 0), 0);
    const kpis = `<div class="rz-kpis">
        <div class="rz-kpi rz-in"><small>A receber</small><b>${formatarMoedaBR(aReceber)}</b></div>
        <div class="rz-kpi"><small>A pagar</small><b>${formatarMoedaBR(aPagar)}</b></div>
    </div>`;
    const resumo = (p) => p.linhas.map(l => `${BAL_NATUREZA[l.natureza] || l.natureza} ${moedaSinal(l.valor)}`).join(' · ');
    const status = (v) => balSaldo(v); // v1.74.0 — saldo partido
    const html = lista.length
        ? `<div class="rz-card rz-list"><div class="rz-card-h" style="padding-top:10px;margin-bottom:0"><h3>Quem deve a quem</h3><span class="rz-sub">até ${balEsc(formatarDataBR(balancoDados.ate))}</span></div>` +
          lista.map(p => `<div class="rz-row rz-link" role="button" tabindex="0" onclick="balancoAbrirPessoa('${balEsc(p.chave)}')">
                <div class="rz-ic${p.pessoaId ? '' : ' rz-neu'}"><svg data-lucide="user"></svg></div>
                <div class="rz-tx"><b>${balEsc(p.nome)}</b><span>${balEsc(resumo(p))}</span></div>
                <div class="rz-rt">${status(p.total)}</div>
                <svg data-lucide="chevron-right" class="rz-chev"></svg>
            </div>`).join('') + '</div>'
        : `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="handshake"></svg></div><p>${filtro ? 'Ninguém com esse nome.' : 'Ninguém deve nada a ninguém até aqui. O balanço nasce da distribuição dos sócios, dos reembolsos e das despesas divididas.'}</p></div></div>`;
    corpo.innerHTML = balancoChipsVista() + kpis + html;
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

async function balancoRenderGrupos() {
    const corpo = document.getElementById('distrib-corpo');
    let grupos = [];
    try {
        const { data, error } = await dbAuth.rpc('fn_balanco_extrato', { p_cliente_id: CLIENTE_ID_SUPABASE, p_limite: null, p_ate: balancoAte() });
        if (error) throw error;
        const porAtivo = new Map();
        (data || []).filter(e => e.natureza === 'rateio' && e.ativo_id).forEach(e => {
            const g = porAtivo.get(e.ativo_id) || { ativoId: e.ativo_id, gasto: new Map(), saldo: new Map() };
            if (e.origem_tipo === 'lancamento' && e.valor > 0) g.gasto.set(e.origem_id || Math.random(), Number(e.valor_movimento || 0));
            g.saldo.set(e.nome, (g.saldo.get(e.nome) || 0) + Number(e.valor || 0));
            porAtivo.set(e.ativo_id, g);
        });
        grupos = [...porAtivo.values()];
        if (grupos.length) {
            const { data: at } = await dbAuth.from('cofre_ativos').select('id, nome_exibicao').in('id', grupos.map(g => g.ativoId));
            const nomes = Object.fromEntries((at || []).map(a => [a.id, a.nome_exibicao]));
            grupos.forEach(g => { g.nome = nomes[g.ativoId] || 'Grupo'; });
        }
    } catch (e) { console.error('[financeiro] grupos', e); }
    const html = grupos.length
        ? grupos.map(g => `<div class="rz-card"><div class="rz-card-h"><h3>${balEsc(g.nome)}</h3><span class="rz-sub">gasto ${formatarMoedaBR([...g.gasto.values()].reduce((t, v) => t + v, 0))}</span></div>` +
            [...g.saldo.entries()].map(([nome, v]) => `<div class="rz-row"><div class="rz-ic"><svg data-lucide="user"></svg></div><div class="rz-tx"><b>${balEsc(nome)}</b></div><div class="rz-rt">${balSaldo(v)}</div></div>`).join('') + '</div>').join('')
        : `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="users"></svg></div><p>Nenhum grupo com despesa dividida.</p></div></div>`;
    corpo.innerHTML = balancoChipsVista() + (await balancoRateiosGrupoHtml()) + html; // v1.60.0 — F13.10
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

// v1.60.0 — F13.10: rateios em grupo (itens de controle com rateio). A conta de cada rateio vem da mesma função do card.
async function balancoRateiosGrupoHtml() {
    try {
        const { data: itens } = await dbAuth.from('cofre_itens_controle').select('id, titulo, grupo_status, ativo_id')
            .eq('cliente_id', CLIENTE_ID_SUPABASE).not('grupo_status', 'is', null).order('criado_em', { ascending: false }).limit(20);
        if (!itens || !itens.length) return '';
        const visoes = await Promise.all(itens.map(i => dbAuth.rpc('fn_grupo_visao', { p_item_id: i.id }).then(r => r.data?.dados || null, () => null)));
        return `<div class="rz-card rz-list"><div class="rz-card-h" style="padding-top:10px;margin-bottom:0"><h3>Rateios em grupo</h3><span class="rz-sub">${itens.filter(i => i.grupo_status === 'aberto').length} aberto(s)</span></div>` +
            itens.map((i, k) => { const v = visoes[k] || {}; const n = (v.participantes || []).length;
                return `<div class="rz-row rz-link" role="button" tabindex="0" onclick="if (typeof abrirAlertaItemControle === 'function') abrirAlertaItemControle('${i.id}', ${i.ativo_id ? `'${i.ativo_id}'` : 'null'})">
                    <div class="rz-ic${i.grupo_status === 'aberto' ? '' : ' rz-neu'}"><svg data-lucide="users-round"></svg></div>
                    <div class="rz-tx"><b>${balEsc(i.titulo)}</b><span>${n} pessoa${n === 1 ? '' : 's'} · total ${formatarMoedaBR(Number(v.total || 0))}</span></div>
                    <div class="rz-rt">${i.grupo_status === 'aberto' ? balSt('run', 'Aberto') : balSt('neu', 'Fechado')}</div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>`; }).join('') + '</div>';
    } catch (e) { console.warn('[financeiro] rateios em grupo', e); return ''; }
}

export function balancoAbrirPessoa(chave) {
    const p = balancoDados?.pessoas.find(x => x.chave === chave);
    if (!p || typeof abrirSheet !== 'function') return;
    const pode = (typeof podeUsar === 'function') ? podeUsar('repasses.registrar') : { ok: true };
    const linhas = p.linhas.map((l, i) => {
        const txt = l.valor > 0 ? `${balEsc(l.contraparteNome)} deve` : `deve a ${balEsc(l.contraparteNome)}`;
        const pq = p.pessoaId && pode.ok;
        return `<div class="rz-row${pq ? ' rz-link' : ''}"${pq ? ` role="button" tabindex="0" data-bal-quitar="${i}"` : ''}><div class="rz-ic${l.valor > 0 ? ' rz-ok' : ''}"><svg data-lucide="${l.valor > 0 ? 'arrow-down-left' : 'arrow-up-right'}"></svg></div>
            <div class="rz-tx"><b>${formatarMoedaBR(Math.abs(l.valor))}</b><span>${txt} · ${balEsc(BAL_NATUREZA[l.natureza] || l.natureza)}</span></div>
            ${pq ? `<div class="rz-rt"><b style="color:var(--accent,var(--pine));font-weight:600">Quitar</b></div><svg data-lucide="chevron-right" class="rz-chev"></svg>` : ''}</div>`;
    }).join('');
    // Compensar (D59): crédito e débito de naturezas diferentes com a mesma contraparte
    const pares = [];
    p.linhas.forEach(c => { if (c.valor > 0.004) p.linhas.forEach(d => { if (d.valor < -0.004 && d.natureza !== c.natureza && d.contraparteTipo === c.contraparteTipo && (d.contraparteId || null) === (c.contraparteId || null)) pares.push({ c, d }); }); });
    const comp = (p.pessoaId && pode.ok && pares.length) ? pares.map((x, i) => `<button type="button" class="rz-act" data-bal-comp="${i}"><div class="rz-ic"><svg data-lucide="arrow-left-right"></svg></div><div>Compensar ${formatarMoedaBR(Math.min(x.c.valor, -x.d.valor))} com ${balEsc(x.c.contraparteNome)}<small>abate ${balEsc(BAL_NATUREZA[x.c.natureza])} contra ${balEsc(BAL_NATUREZA[x.d.natureza])} · dois registros</small></div></button>`).join('') : '';
    const motivo = !p.pessoaId ? 'Pessoa sem cadastro: cadastre em Pessoas (nome e WhatsApp bastam) para quitar.' : (!pode.ok ? (pode.textoCurto || 'Sem permissão para quitar.') : '');
    const sheet = abrirSheet(rzSheetCabecalho(p.nome, `até ${formatarDataBR(balancoDados.ate)}`) + `<div class="rz-sh-b">
        <div class="rz-card rz-list">${linhas}</div>${comp}
        ${motivo ? `<p style="margin:8px 0 0;font-size:var(--fs-sec,12.5px);color:var(--muted)">${balEsc(motivo)}</p>` : ''}
        <button type="button" class="rz-act" data-bal-hist><div class="rz-ic"><svg data-lucide="list"></svg></div><div>Ver histórico<small>de onde vem cada valor, e as quitações</small></div></button>
        <div id="bal-hist"></div>
    </div>`);
    sheet.querySelectorAll('[data-bal-quitar]').forEach(b => b.addEventListener('click', () => { fecharSheet(); balancoQuitar(p, p.linhas[Number(b.dataset.balQuitar)]); }));
    sheet.querySelectorAll('[data-bal-comp]').forEach(b => b.addEventListener('click', () => { fecharSheet(); balancoCompensar(p, pares[Number(b.dataset.balComp)]); }));
    sheet.querySelector('[data-bal-hist]')?.addEventListener('click', () => balancoHistorico(p, sheet.querySelector('#bal-hist')));
}

export async function balancoHistorico(p, alvo) {
    if (!alvo || !p.pessoaId) { if (alvo) alvo.innerHTML = '<p style="font-size:var(--fs-sec,12.5px);color:var(--muted)">Sem histórico para pessoa sem cadastro.</p>'; return; }
    alvo.innerHTML = '<p class="text-xs text-center py-3" style="color:var(--sage)">Carregando…</p>';
    const { data, error } = await dbAuth.rpc('fn_balanco_extrato', { p_cliente_id: CLIENTE_ID_SUPABASE, p_pessoa_id: p.pessoaId, p_limite: 60, p_ate: balancoDados?.ate || balancoAte() });
    if (error) { alvo.innerHTML = '<p style="font-size:var(--fs-sec,12.5px);color:var(--danger)">Não consegui ler o histórico.</p>'; return; }
    alvo.innerHTML = (data || []).length ? `<div class="rz-group">Histórico</div><div class="rz-card rz-list">` + data.map(e => `<div class="rz-row">
            <div class="rz-ic"><svg data-lucide="${e.origem_tipo === 'repasse' ? 'handshake' : (e.valor > 0 ? 'arrow-down-left' : 'arrow-up-right')}"></svg></div>
            <div class="rz-tx"><b>${balEsc(e.descricao || '')}</b><span>${formatarDataBR(e.data)} · ${balEsc(BAL_NATUREZA[e.natureza] || e.natureza)} · ${balEsc(e.contraparte_nome || 'Empresa')}${e.pagador ? ' · pagou ' + balEsc(e.pagador) : ''}</span></div>
            <div class="rz-rt">${e.natureza === 'extraordinaria' // v1.50.0 — F13.7: fora do fluxo, não mexe no saldo
                ? `${balSt('neu', 'Extraordinária')}<small style="display:block;text-align:right">${formatarMoedaBR(Number(e.valor_movimento || 0))}</small>`
                : `<b class="${e.valor > 0 ? 'rz-in' : 'rz-out'}">${moedaSinal(e.valor)}</b>`}</div></div>`).join('') + '</div>'
        : '<p style="font-size:var(--fs-sec,12.5px);color:var(--muted)">Nada no histórico até esta data.</p>';
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

// Quitar (Splitwise "acertar"): não é despesa — baixa o pendente. valor > 0: a contraparte paga à pessoa; < 0: a pessoa paga.
export function balancoQuitar(p, l) {
    if (!p?.pessoaId || !l || typeof abrirSheetForm !== 'function') return;
    const recebe = l.valor > 0;
    const de = recebe ? (l.contraparteTipo === 'caixa' ? null : l.contraparteId) : p.pessoaId;
    const para = recebe ? p.pessoaId : (l.contraparteTipo === 'caixa' ? null : l.contraparteId);
    const quem = recebe ? `${l.contraparteNome} paga a ${p.nome}` : `${p.nome} paga a ${l.contraparteNome}`;
    const pend = Math.round(Math.abs(l.valor) * 100) / 100;
    const hoje = new Date().toISOString().slice(0, 10);
    abrirSheetForm({
        titulo: 'Quitar', sub: `${quem} · ${BAL_NATUREZA[l.natureza] || l.natureza}`, rotuloSalvar: 'Registrar quitação',
        corpo: `<p class="rz-desc" style="margin:0 0 10px">Pendente: <b>${formatarMoedaBR(pend)}</b>. Quitar não é despesa nova: é o registro do pagamento. Valor menor deixa o resto pendente.</p>
            <div class="rz-f2 rz-f2-curto">
                <div class="rz-f"><label>Valor (R$) <i>*</i></label><input type="number" step="0.01" inputmode="decimal" id="bal-valor" value="${pend}"></div>
                <div class="rz-f"><label>Data <i>*</i></label><input type="date" id="bal-data" value="${hoje}"></div>
            </div>
            <div class="rz-f"><label>Como foi pago</label><select id="bal-meio"><option value="pix">Pix</option><option value="transferencia">Transferência</option><option value="dinheiro">Dinheiro</option><option value="outro">Outro</option></select></div>
            <div class="rz-f"><label>Observação</label><input type="text" id="bal-obs" placeholder="Opcional"></div>`,
        aoSalvar: async () => {
            const valor = parseFloat(document.getElementById('bal-valor')?.value);
            if (!(valor > 0)) { rzToast('Informe o valor.', { tipo: 'danger' }); return false; }
            const { data, error } = await dbAuth.rpc('fn_acerto_registrar', { p_cliente_id: CLIENTE_ID_SUPABASE, p_de_pessoa_id: de, p_para_pessoa_id: para,
                p_valor: valor, p_data: document.getElementById('bal-data')?.value || hoje, p_natureza: l.natureza,
                p_meio: document.getElementById('bal-meio')?.value || 'pix', p_obs: document.getElementById('bal-obs')?.value || null });
            if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui registrar.', { tipo: 'danger' }); return false; }
            emitirEscrita('repasse', { id: data.id, acao: 'quitar' });
            rzToast(data.mensagem || 'Quitação registrada.');
            renderDistribuicao();
            return true;
        },
    });
}

export async function balancoCompensar(p, par) {
    if (!p?.pessoaId || !par) return;
    const valor = Math.round(Math.min(par.c.valor, -par.d.valor) * 100) / 100;
    if (typeof rzConfirmar === 'function' && !await rzConfirmar({ titulo: 'Compensar', impacto: `${formatarMoedaBR(valor)} de ${BAL_NATUREZA[par.c.natureza]} a receber abatem ${BAL_NATUREZA[par.d.natureza]} que ${p.nome} deve a ${par.c.contraparteNome}. Ficam dois registros ligados.`, rotuloConfirmar: 'Compensar' })) return;
    const { data, error } = await dbAuth.rpc('fn_acerto_compensar', { p_cliente_id: CLIENTE_ID_SUPABASE, p_pessoa_alvo: p.pessoaId,
        p_contraparte_pessoa_id: par.c.contraparteTipo === 'caixa' ? null : par.c.contraparteId, p_valor: valor,
        p_natureza_credito: par.c.natureza, p_natureza_debito: par.d.natureza, p_data: new Date().toISOString().slice(0, 10) });
    if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui compensar.', { tipo: 'danger' }); return; }
    emitirEscrita('repasse', { id: data.id, acao: 'compensar' });
    rzToast(data.mensagem || 'Compensação registrada.');
    renderDistribuicao();
}

async function balancoEscolherPessoaQuitar() {
    if (!balancoDados) { try { await balancoCarregar(); } catch (e) { rzToast('Não consegui ler o balanço.', { tipo: 'danger' }); return; } }
    const comSaldo = balancoDados.pessoas.filter(p => p.pessoaId && Math.abs(p.total) > 0.004 || p.linhas.some(l => Math.abs(l.valor) > 0.004));
    if (!comSaldo.length) { rzToast('Nenhum saldo pendente para quitar.', { tipo: 'info' }); return; }
    abrirSheetAcoes({ titulo: 'Quitar', sub: 'Escolha a pessoa', acoes: comSaldo.map(p => ({ icone: 'user', titulo: p.nome, sub: p.linhas.map(l => `${BAL_NATUREZA[l.natureza]} ${moedaSinal(l.valor)}`).join(' · '), aoTocar: () => balancoAbrirPessoa(p.chave) })) });
}

export function distribMudarModo(modo) { distribModo = modo === 'ano' ? 'ano' : 'mes'; renderDistribuicao(); }
export function distribFiltrar(texto) { distribBusca = String(texto || ''); if (balancoVistaAtual === 'socios') distribDesenhar(); else renderDistribuicao(); }

export function abrirLancarDistribuicao() {
    if (typeof abrirSheetAcoes !== 'function') return;
    abrirSheetAcoes({ titulo: 'Pessoas', sub: distribPeriodoRotulo(), acoes: [
        { icone: 'handshake', titulo: 'Quitar ou registrar', codigo: 'repasses.registrar', sub: 'Pessoa e saldo pago', aoTocar: () => balancoEscolherPessoaQuitar() },
        { icone: 'arrow-up-right', titulo: 'Lançar retirada', codigo: 'repasses.registrar', sub: 'O que um sócio retirou', aoTocar: () => abrirLancarRetirada() },
    ] });
}

export function abrirFichaSocioDistribuicao(chave) {
    const l = distribDados?.linhas.find(x => x.chave === chave);
    if (!l || typeof abrirSheet !== 'function') return;
    const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const ret = (distribDados.retiradas || []).filter(r => r.pessoa_id && r.pessoa_id === l.pessoaId);
    const kv = (rot, val, forte) => `<div class="rz-full" style="display:flex;justify-content:space-between;gap:12px"><small>${esc(rot)}</small><b style="${forte ? 'font-weight:700' : 'font-weight:500'}">${moedaSinal(val)}</b></div>`;
    const ext = (distribDados.extras || []).filter(r => r.pessoa_id && r.pessoa_id === l.pessoaId); // v1.50.0 — F13.7
    const totExt = ext.reduce((t, r) => t + Number(r.valor || 0), 0);
    const linhasExt = ext.length ? `<div class="rz-group">Retiradas extraordinárias · ${formatarMoedaBR(totExt)}</div><div class="rz-card rz-list">` + ext.map(r => `<div class="rz-row"><div class="rz-ic rz-neu"><svg data-lucide="sparkles"></svg></div><div class="rz-tx"><b>${formatarDataBR(r.data_real || r.competencia)}</b><span>ref. ${esc(compCurta(r.competencia))} · fora do saldo a retirar${esc(retParteTxt(r))}</span></div><div class="rz-rt"><b>${formatarMoedaBR(Number(r.valor || 0))}</b></div></div>`).join('') + '</div>' : '';
    const linhasRet = ret.length ? `<div class="rz-group">Retiradas</div><div class="rz-card rz-list">` + ret.map(r => `<div class="rz-row"><div class="rz-ic"><svg data-lucide="arrow-up-right"></svg></div><div class="rz-tx"><b>${formatarDataBR(r.data_real || r.competencia)}</b><span>ref. ${esc(compCurta(r.competencia))}</span></div><div class="rz-rt"><b class="rz-out">−${formatarMoedaBR(Number(r.valor || 0))}</b></div></div>`).join('') + '</div>' : '';
    const pode = (typeof podeUsar === 'function') ? podeUsar('repasses.registrar') : { ok: true };
    const motivo = !l.pessoaId ? 'Beneficiário externo — cadastre a pessoa em Pessoas para lançar retirada' : (!pode.ok ? (pode.textoCurto || 'Sem permissão') : '');
    const sheet = abrirSheet(rzSheetCabecalho(l.nome, `${distribDados.periodo} · visão competência`) + `<div class="rz-sh-b">
        <div class="rz-card"><div class="rz-kv" style="grid-template-columns:1fr">
            ${kv('Cotas recebidas', l.entradas)}${kv('(−) Despesas do imóvel', l.saidas)}${kv('(=) Líquido apurado', l.liquido, true)}${l.reembolso > 0.004 ? kv('(+) Reembolso · pago da própria conta', l.reembolso) : ''}${kv('(−) Retirado', l.retirado)}${kv('(=) Saldo a retirar', l.saldo, true)}
        </div></div>${linhasRet}${linhasExt}
        ${motivo ? `<p style="margin:8px 0 0;font-size:var(--fs-sec,12.5px);color:var(--muted)">${esc(motivo)}</p>` : ''}
        <button type="button" class="rz-act" data-rz-compartilhar><div class="rz-ic"><svg data-lucide="share"></svg></div><div>Compartilhar resumo<small>WhatsApp do sócio ou outro app</small></div></button>
    </div><div class="rz-sh-f"><button type="button" class="rz-btn rz-btn-1 rz-wide" data-rz-retirada ${motivo ? 'disabled' : ''}>Lançar retirada</button></div>`);
    sheet.querySelector('[data-rz-retirada]')?.addEventListener('click', () => { fecharSheet(); abrirLancarRetirada(l.pessoaId, l.saldo); });
    sheet.querySelector('[data-rz-compartilhar]')?.addEventListener('click', () => compartilharResumoSocio(l));
}

function compartilharResumoSocio(l) {
    const p = (typeof pessoas !== 'undefined' && Array.isArray(pessoas)) ? pessoas.find(x => x.id === l.pessoaId) : null;
    const txt = `Distribuição · ${l.nome} · ${distribDados.periodo}\n` +
        `Cotas recebidas: ${formatarMoedaBR(l.entradas)}\n(−) Despesas do imóvel: ${formatarMoedaBR(l.saidas)}\n` +
        `(=) Líquido apurado: ${moedaSinal(l.liquido)}\n` + (l.reembolso > 0.004 ? `(+) Reembolso: ${formatarMoedaBR(l.reembolso)}\n` : '') +
        `(−) Retirado: ${formatarMoedaBR(l.retirado)}\n(=) Saldo a retirar: ${moedaSinal(l.saldo)}`;
    const num = String(p?.whatsapp || '').replace(/\D/g, '');
    if (num.length >= 10) rzDev('whatsapp', num.length <= 11 ? '55' + num : num, txt);
    else rzDev('share', { titulo: `Distribuição · ${l.nome}`, texto: txt });
}

export function abrirLancarRetirada(pessoaIdPre, valorSugerido) {
    if (typeof podeUsar === 'function' && !podeUsar('repasses.registrar').ok) { if (typeof rzMostrarBloqueio === 'function') rzMostrarBloqueio('repasses.registrar'); return; }
    if (typeof abrirSheetForm !== 'function') return;
    const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const candidatos = new Map();
    (distribDados?.linhas || []).filter(l => l.pessoaId).forEach(l => candidatos.set(l.pessoaId, l.nome));
    if (typeof pessoas !== 'undefined' && Array.isArray(pessoas)) pessoas.filter(p => Number(p.percentualCotasEmpresa) > 0).forEach(p => { if (!candidatos.has(p.id)) candidatos.set(p.id, p.nome); });
    if (!candidatos.size) { rzToast('Cadastre os sócios em Pessoas.', { tipo: 'info' }); return; }
    const optsSocio = [...candidatos.entries()].sort((a, b) => a[1].localeCompare(b[1]))
        .map(([id, nome]) => `<option value="${id}" ${id === pessoaIdPre ? 'selected' : ''}>${esc(nome)}</option>`).join('');
    const base = financeiroCompetenciaAtual || financeiroCompetenciaHojeISO();
    const comps = [];
    for (let i = -12; i <= 1; i++) { const d = new Date(Number(base.slice(0, 4)), Number(base.slice(5, 7)) - 1 + i, 1); comps.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`); }
    const optsComp = comps.reverse().map(c => `<option value="${c}" ${c === base ? 'selected' : ''}>${financeiroCompetenciaLabel(c)}</option>`).join('');
    const hoje = new Date().toISOString().slice(0, 10);
    const sug = Number(valorSugerido) > 0 ? String(Math.round(Number(valorSugerido) * 100) / 100) : '';
    abrirSheetForm({
        titulo: 'Lançar retirada', sub: 'O que o sócio retirou',
        corpo: `
            <div class="rz-f"><label>Sócio <i>*</i></label><select id="ret-pessoa">${optsSocio}</select></div>
            <div class="rz-f"><label>Mês de referência <i>*</i></label><select id="ret-competencia">${optsComp}</select></div>
            <div class="rz-f"><label>Tipo <i>*</i></label><select id="ret-natureza"><option value="distribuicao" selected>Do fluxo · abate o saldo a retirar</option><option value="extraordinaria">Extraordinária · não abate o saldo a retirar</option></select></div>
            <div class="rz-f2 rz-f2-curto">
                <div class="rz-f"><label>Valor (R$) <i>*</i></label><input type="number" step="0.01" inputmode="decimal" id="ret-valor" value="${sug}"></div>
                <div class="rz-f"><label>Data da retirada <i>*</i></label><input type="date" id="ret-data" value="${hoje}"></div>
            </div>`,
        rotuloSalvar: 'Lançar retirada',
        aoSalvar: () => salvarRetirada(),
    });
}

async function salvarRetirada() {
    const pessoaId = document.getElementById('ret-pessoa')?.value;
    const competencia = document.getElementById('ret-competencia')?.value;
    const valor = parseFloat(document.getElementById('ret-valor')?.value);
    const dataReal = document.getElementById('ret-data')?.value;
    const natureza = document.getElementById('ret-natureza')?.value === 'extraordinaria' ? 'extraordinaria' : 'distribuicao'; // v1.50.0
    if (!pessoaId || !competencia) { rzToast('Escolha o sócio e o mês.', { tipo: 'danger' }); return false; }
    if (!(valor > 0)) { rzToast('Informe um valor maior que zero.', { tipo: 'danger' }); return false; }
    if (!dataReal) { rzToast('Informe a data da retirada.', { tipo: 'danger' }); return false; }
    const { data: ins, error } = await dbAuth.from('repasses')
        .insert({ cliente_id: CLIENTE_ID_SUPABASE, pessoa_id: pessoaId, competencia, valor, data_real: dataReal, natureza }).select('id').single();
    if (error) { rzToast('Não consegui lançar a retirada: ' + error.message, { tipo: 'danger' }); return false; }
    // mantém a lista em memória do app (Resultados, PDF por sócio) igual ao banco
    try {
        const nome = (typeof pessoas !== 'undefined' && Array.isArray(pessoas)) ? (pessoas.find(p => p.id === pessoaId)?.nome || '') : '';
        if (natureza === 'distribuicao' && typeof repasses !== 'undefined' && Array.isArray(repasses)) { // a lista em memória é só do fluxo
            repasses.push({ id: ins.id, socio: nome, mes: dataParaCompetencia(competencia), valor, dataReal: dataReal.split('-').reverse().join('/'), timestamp: Date.now() });
        }
    } catch (e) { /* lista em memória é conveniência */ }
    if (typeof registrarLog === 'function') registrarLog('repasses.registrar', { repasseId: ins.id, pessoaId, competencia, valor, natureza });
    emitirEscrita('repasse', { id: ins.id, acao: 'registrar' });
    rzToast(natureza === 'extraordinaria' ? 'Retirada extraordinária lançada' : 'Retirada lançada');
    renderDistribuicao();
    return true;
}

function distribAcharRetirada(id) { // v1.50.0 — F13.7: do fluxo ou extraordinária
    return (distribDados?.retiradas || []).find(x => x.id === id) || (distribDados?.extras || []).find(x => x.id === id) || null;
}

export function rzAcoesRetirada(id) {
    const r = distribAcharRetirada(id);
    if (!r || typeof abrirSheetAcoes !== 'function') return;
    const extra = r.natureza === 'extraordinaria';
    const grupo = retGrupo(r); // v1.55.0 — F13.9
    const dividida = grupo.length > 1, total = grupo.reduce((t, x) => t + Number(x.valor || 0), 0);
    abrirSheetAcoes({ titulo: `Retirada${extra ? ' extraordinária' : ''} · ${r.pessoas?.nome || 'Sócio'}`, sub: `${formatarMoedaBR(Number(r.valor || 0))} · ${formatarDataBR(r.data_real || r.competencia)}${dividida ? ` · ${retParteTxt(r).replace(' · ', '')} de ${formatarMoedaBR(total)}` : ''}`, acoes: [
        extra
            ? { icone: 'undo-2', titulo: 'Voltar para o fluxo', codigo: 'repasses.registrar', sub: 'Abate o saldo a retirar', aoTocar: () => retiradaClassificar(id, 'distribuicao') }
            : { icone: 'sparkles', titulo: 'Extraordinária', codigo: 'repasses.registrar', sub: 'Não abate o saldo a retirar', aoTocar: () => retiradaClassificar(id, 'extraordinaria') },
        { icone: 'split', titulo: dividida ? 'Refazer a divisão' : 'Dividir em partes', codigo: 'repasses.registrar',
          sub: dividida ? `${grupo.length} partes · ${formatarMoedaBR(total)}` : 'Fluxo e extraordinária', aoTocar: () => retiradaDividir(id) },
        ...(dividida ? [{ icone: 'merge', titulo: 'Unir partes', codigo: 'repasses.registrar', sub: `Volta a uma retirada de ${formatarMoedaBR(total)}`, aoTocar: () => retiradaUnir(id) }] : []),
        ...(r.dividido_de ? [] : [{ icone: 'trash-2', tipo: 'bad', titulo: 'Excluir retirada', codigo: 'repasses.excluir', sub: dividida ? (grupo.length === 2 ? 'Exclui também a outra parte' : `E as outras ${grupo.length - 1} partes`) : '', aoTocar: () => excluirRetirada(id) }]),
    ] });
}

// ----------------------------------------------------------------------------
// v1.55.0 — F13.9: dividir uma retirada em partes (do fluxo / extraordinária) e unir de novo. A linha original é a
// parte 1 e guarda o vínculo com o extrato; as demais apontam para ela (repasses.dividido_de).
// ----------------------------------------------------------------------------
function retGrupo(r) {
    if (!r) return [];
    const raiz = r.dividido_de || r.id;
    const todas = [...(distribDados?.retiradas || []), ...(distribDados?.extras || [])];
    return todas.filter(x => x.id === raiz || x.dividido_de === raiz)
        .sort((a, b) => (a.dividido_de ? 1 : 0) - (b.dividido_de ? 1 : 0) || String(a.criado_em || '').localeCompare(String(b.criado_em || '')) || String(a.id).localeCompare(String(b.id)));
}
function retParteTxt(r) {
    const g = retGrupo(r);
    return g.length > 1 ? ` · parte ${g.findIndex(x => x.id === r.id) + 1} de ${g.length}` : '';
}
async function retiradasRecarregarMemoria() { // a lista legada `repasses` do index acompanha valores e tipos
    try {
        if (typeof carregarRepassesSupabase === 'function' && typeof repasses !== 'undefined' && Array.isArray(repasses)) {
            const novos = await carregarRepassesSupabase();
            if (Array.isArray(novos)) { repasses.length = 0; repasses.push(...novos); }
        }
    } catch (e) { /* lista em memória é conveniência */ }
}

function retiradaDividir(id) {
    const r = distribAcharRetirada(id);
    if (!r || typeof abrirSheet !== 'function') return;
    const grupo = retGrupo(r);
    const total = Math.round(grupo.reduce((t, x) => t + Number(x.valor || 0), 0) * 100) / 100;
    const outra = n => (n === 'extraordinaria' ? 'distribuicao' : 'extraordinaria');
    const partes = grupo.length > 1
        ? grupo.map(x => ({ valor: Number(x.valor || 0), natureza: x.natureza, observacao: x.observacao || '' }))
        : [{ valor: total, natureza: r.natureza, observacao: '' }, { valor: 0, natureza: outra(r.natureza), observacao: '' }];
    const r2 = v => Math.round((Number(v) || 0) * 100) / 100;
    const resto = () => r2(total - partes.slice(1).reduce((t, p) => t + (Number(p.valor) || 0), 0));
    const esc = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const est = 'box-sizing:border-box;height:44px;padding:0 10px;border:1.5px solid var(--line);border-radius:var(--r-ctl);font:inherit;font-size:16px;background:var(--card);color:var(--ink)';
    const nome = r.pessoas?.nome || 'Sócio';
    const sheet = abrirSheet(rzSheetCabecalho(grupo.length > 1 ? 'Refazer a divisão' : 'Dividir em partes', `${nome} · ${formatarMoedaBR(total)} · ${formatarDataBR(r.data_real || r.competencia)}`) +
        `<div class="rz-sh-b" data-dv-corpo></div><div class="rz-sh-f"><button type="button" class="rz-btn rz-btn-2" data-dv-cancelar>Cancelar</button><button type="button" class="rz-btn rz-btn-1" data-dv-salvar>Salvar partes</button></div>`);
    const corpo = sheet.querySelector('[data-dv-corpo]'), salvar = sheet.querySelector('[data-dv-salvar]');
    const valido = () => partes.length >= 2 && partes.length <= 6 && resto() > 0 && partes.slice(1).every(p => Number(p.valor) > 0);
    const atualizar = () => {
        partes[0].valor = resto();
        const el0 = corpo.querySelector('[data-dv-resto]'); if (el0) { el0.textContent = formatarMoedaBR(partes[0].valor); el0.style.color = partes[0].valor > 0 ? 'var(--ink)' : 'var(--danger)'; }
        const msg = corpo.querySelector('[data-dv-msg]');
        if (msg) msg.textContent = partes[0].valor > 0 ? (partes.slice(1).every(p => Number(p.valor) > 0) ? '' : 'Informe o valor de cada parte.') : 'As outras partes passam do total da retirada.';
        salvar.disabled = !valido();
    };
    const chips = (p, k) => `<div class="rz-chips" style="margin:8px 0 0">${[['distribuicao', 'Do fluxo'], ['extraordinaria', 'Extraordinária']].map(([v, t]) =>
        `<button type="button" class="rz-chip${p.natureza === v ? ' rz-on' : ''}" data-dv-nat="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
    const desenhar = () => {
        corpo.innerHTML = `<p style="margin:0 0 10px;font-size:var(--fs-corpo,14px);color:var(--muted);line-height:1.4">A soma das partes é sempre ${esc(formatarMoedaBR(total))}: a parte 1 fica com o restante. A conciliação com o extrato continua valendo.</p>` +
            partes.map((p, k) => `<div class="rz-card" style="padding:12px 14px;margin-bottom:8px">
                <div style="display:flex;align-items:center;gap:10px"><b style="flex:1">Parte ${k + 1}</b>${k === 0
                    ? `<small style="color:var(--muted)">Restante</small><b data-dv-resto style="font-variant-numeric:tabular-nums">${esc(formatarMoedaBR(p.valor))}</b>`
                    : `<span style="color:var(--muted);font-size:var(--fs-corpo,14px)">R$</span><input type="number" inputmode="decimal" step="0.01" min="0" data-dv-valor="${k}" value="${p.valor || ''}" aria-label="Valor da parte ${k + 1}" style="${est};width:120px;text-align:right">` +
                      (partes.length > 2 ? `<button type="button" data-dv-tirar="${k}" aria-label="Tirar parte ${k + 1}" style="flex:none;width:40px;height:44px;border:0;background:none;color:var(--muted);display:grid;place-items:center;cursor:pointer"><svg data-lucide="trash-2" style="width:18px;height:18px"></svg></button>` : '')}</div>
                ${chips(p, k)}
                <input type="text" data-dv-obs="${k}" value="${esc(p.observacao)}" placeholder="Observação (opcional)" aria-label="Observação da parte ${k + 1}" style="${est};width:100%;margin-top:8px">
            </div>`).join('') +
            (partes.length < 6 ? `<button type="button" class="rz-act" data-dv-add><div class="rz-ic"><svg data-lucide="plus"></svg></div><div>Adicionar parte<small>Até 6 partes</small></div></button>` : '') +
            `<p data-dv-msg style="margin:8px 0 0;font-size:var(--fs-sec,12.5px);color:var(--danger)"></p>`;
        corpo.querySelectorAll('[data-dv-valor]').forEach(inp => inp.addEventListener('input', () => { partes[Number(inp.dataset.dvValor)].valor = r2(String(inp.value).replace(',', '.')); atualizar(); }));
        corpo.querySelectorAll('[data-dv-obs]').forEach(inp => inp.addEventListener('input', () => { partes[Number(inp.dataset.dvObs)].observacao = inp.value; }));
        corpo.querySelectorAll('[data-dv-nat]').forEach(b => b.addEventListener('click', () => { partes[Number(b.dataset.dvNat)].natureza = b.dataset.v; desenhar(); }));
        corpo.querySelectorAll('[data-dv-tirar]').forEach(b => b.addEventListener('click', () => { partes.splice(Number(b.dataset.dvTirar), 1); desenhar(); }));
        corpo.querySelector('[data-dv-add]')?.addEventListener('click', () => { partes.push({ valor: 0, natureza: outra(partes[partes.length - 1].natureza), observacao: '' }); desenhar(); corpo.querySelector(`[data-dv-valor="${partes.length - 1}"]`)?.focus(); });
        if (typeof lucide !== 'undefined') lucide.createIcons();
        atualizar();
    };
    desenhar();
    sheet.querySelector('[data-dv-cancelar]')?.addEventListener('click', () => fecharSheet());
    salvar.addEventListener('click', async () => {
        if (!valido()) return;
        salvar.disabled = true;
        const { data, error } = await dbAuth.rpc('fn_retirada_dividir', { p_repasse_id: r.dividido_de || r.id,
            p_partes: partes.map(p => ({ valor: r2(p.valor), natureza: p.natureza, observacao: String(p.observacao || '').trim() })) });
        if (error || !data?.ok) { rzToast(data?.mensagem || ('Não consegui dividir: ' + (error?.message || '')), { tipo: 'danger' }); salvar.disabled = false; return; }
        fecharSheet();
        await retiradasRecarregarMemoria();
        emitirEscrita('repasse', { id: r.dividido_de || r.id, acao: 'dividir' });
        rzToast(data.mensagem || 'Retirada dividida');
        renderDistribuicao();
    });
}

function retiradaUnir(id) {
    const r = distribAcharRetirada(id);
    if (!r || typeof abrirSheetAcoes !== 'function') return;
    const grupo = retGrupo(r), total = grupo.reduce((t, x) => t + Number(x.valor || 0), 0);
    const unir = async (natureza) => {
        const { data, error } = await dbAuth.rpc('fn_retirada_unir', { p_repasse_id: r.dividido_de || r.id, p_natureza: natureza });
        if (error || !data?.ok) { rzToast(data?.mensagem || ('Não consegui unir: ' + (error?.message || '')), { tipo: 'danger' }); return; }
        await retiradasRecarregarMemoria();
        emitirEscrita('repasse', { id: r.dividido_de || r.id, acao: 'unir' });
        rzToast(data.mensagem || 'Partes unidas');
        renderDistribuicao();
    };
    abrirSheetAcoes({ titulo: 'Unir partes', sub: `${r.pessoas?.nome || 'Sócio'} · ${grupo.length} partes · ${formatarMoedaBR(total)}`, acoes: [
        { icone: 'arrow-up-right', titulo: 'Unir como do fluxo', sub: 'Abate o saldo a retirar', aoTocar: () => unir('distribuicao') },
        { icone: 'sparkles', titulo: 'Unir como extraordinária', sub: 'Não abate o saldo a retirar', aoTocar: () => unir('extraordinaria') },
    ] });
}

async function retiradaClassificar(id, natureza) { // v1.50.0 — F13.7 (D86)
    const r = distribAcharRetirada(id);
    if (!r) return;
    const extra = natureza === 'extraordinaria';
    if (typeof rzConfirmar === 'function' && !await rzConfirmar({ titulo: extra ? 'Extraordinária' : 'Voltar para o fluxo',
        impacto: extra ? `${formatarMoedaBR(Number(r.valor || 0))} de ${r.pessoas?.nome || 'Sócio'} sai do saldo a retirar e não gera dívida no Balanço. Fica registrado quem mudou e quando.`
                       : `${formatarMoedaBR(Number(r.valor || 0))} de ${r.pessoas?.nome || 'Sócio'} volta a abater o saldo a retirar.`,
        rotuloConfirmar: extra ? 'Marcar' : 'Voltar' })) return;
    const { data, error } = await dbAuth.rpc('fn_retirada_classificar', { p_repasse_id: id, p_natureza: natureza });
    if (error || !data?.ok) { rzToast(data?.mensagem || ('Não consegui reclassificar: ' + (error?.message || '')), { tipo: 'danger' }); return; }
    try {
        if (typeof repasses !== 'undefined' && Array.isArray(repasses)) {
            const i = repasses.findIndex(x => x.id === id);
            if (extra && i !== -1) repasses.splice(i, 1);
            if (!extra && i === -1) repasses.push({ id, socio: r.pessoas?.nome || '', mes: dataParaCompetencia(r.competencia), valor: Number(r.valor || 0), dataReal: String(r.data_real || '').split('-').reverse().join('/'), timestamp: Date.now() });
        }
    } catch (e) { /* lista em memória é conveniência */ }
    emitirEscrita('repasse', { id, acao: 'classificar' });
    rzToast(data.mensagem || 'Retirada reclassificada');
    renderDistribuicao();
}

async function excluirRetirada(id) {
    const r = distribAcharRetirada(id);
    if (!r) return;
    const nPartes = retGrupo(r).length - 1; // v1.55.0 — F13.9: as partes vão junto (FK em cascata)
    if (!await rzConfirmar({ titulo: 'Excluir retirada', impacto: (nPartes > 0 ? (nPartes === 1 ? 'Exclui também a outra parte desta retirada. ' : `Exclui também as outras ${nPartes} partes desta retirada. `) : '') + (r.natureza === 'extraordinaria' ? `${formatarMoedaBR(Number(r.valor || 0))} de ${r.pessoas?.nome || 'Sócio'} deixa de constar como retirada extraordinária.` : `${formatarMoedaBR(Number(r.valor || 0))} de ${r.pessoas?.nome || 'Sócio'} volta para o saldo a retirar.`), destrutivo: true, rotuloConfirmar: 'Excluir retirada' })) return;
    const { error } = await dbAuth.from('repasses').delete().eq('cliente_id', CLIENTE_ID_SUPABASE).eq('id', id);
    if (error) { rzToast('Não consegui excluir: ' + error.message, { tipo: 'danger' }); return; }
    try { if (typeof repasses !== 'undefined' && Array.isArray(repasses)) { const i = repasses.findIndex(x => x.id === id); if (i !== -1) repasses.splice(i, 1); } } catch (e) { /* idem */ }
    if (nPartes > 0) await retiradasRecarregarMemoria();
    if (typeof registrarLog === 'function') registrarLog('repasses.excluir', { repasseId: id, valor: r.valor });
    emitirEscrita('repasse', { id, acao: 'excluir' });
    rzToast('Retirada excluída');
    renderDistribuicao();
}


// ============================================================================
// v1.52.0 — VISÃO FINANCEIRA POR COMPETÊNCIA (F13 4c etapa 4). Componente único para o ativo e o contrato.
// Só lê (RLS de contas visíveis vale); os números do mês são a soma do que a lista mostra.
// ============================================================================
const FC_MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fcEstado = {}; // por alvo: { escopo, ano, aberto: {mes, cat}, itens }
const fcEsc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
function fcHojeComp() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; }
function fcRotuloMes(iso) { return `${FC_MESES[Number(iso.slice(5, 7)) - 1]}/${iso.slice(0, 4)}`; }

export async function rzFinCompetencias(alvo, escopo = {}) {
    const el = typeof alvo === 'string' ? document.getElementById(alvo) : alvo;
    if (!el) return;
    if (!el.id) el.id = 'fc-comp-' + Math.random().toString(36).slice(2, 8);
    const ant = fcEstado[el.id];
    const mesmo = ant && JSON.stringify(ant.escopo) === JSON.stringify(escopo);
    const st = fcEstado[el.id] = { escopo, ano: mesmo && ant.ano !== 'todos' ? ant.ano : String(new Date().getFullYear()), aberto: mesmo ? ant.aberto : {}, sel: mesmo ? ant.sel : undefined, itens: [] };
    fcEnvolver(el, st, `<p class="text-xs text-center py-3" style="color:var(--sage)">Carregando…</p>`);
    fcLigar(el);
    try {
        st.itens = await fcCarregar(escopo, st.ano);
        if (fcEstado[el.id] !== st) return;
        fcDesenhar(el);
    } catch (e) {
        console.error('[financeiro] competências', e);
        fcEnvolver(el, st, `<div class="rz-empty"><div class="rz-ic"><svg data-lucide="alert-circle"></svg></div><p>Não consegui carregar o financeiro agora.<br><small style="color:var(--muted)">${fcEsc(e?.message || e)}</small></p></div>`);
        fcLigar(el);
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }
}

// v1.59.0 (Nicola 12/10 03:18: "veja que o seletor no Usos aparece dentro de um card Usos com o seletor à frente deste
// título. Ajuste isto nos 2 financeiros") — a visão por competência é UM card "Financeiro" com ‹ ano › à frente do título.
// Dentro de um card que já existe (ficha do contrato), só o cabeçalho; fora (ficha do ativo), o card inteiro.
function fcEnvolver(el, st, corpo) {
    const cab = `<div class="rz-card-h"><h3>Financeiro</h3><span class="rz-sub">${fcChipsAno(st)}</span></div>`;
    el.innerHTML = el.closest('.rz-card') ? cab + corpo : `<div class="rz-card">${cab}${corpo}</div>`;
}
function fcChipsAno(st) {
    // v1.58.0 (Nicola 12/10 02:50: "padronize os seletores de ano para o padrão das setinhas. No financeiro pode deixar
    // sem a opção todos") — ‹ ano › (classe .rz-ano do index), de 10 anos atrás até o ano atual.
    const a = new Date().getFullYear(), y = Number(st.ano) || a;
    return `<span class="rz-ano"><button type="button" data-fc-ano="${y - 1}" aria-label="Ano anterior"${y <= a - 10 ? ' disabled' : ''}><svg data-lucide="chevron-left"></svg></button><b>${y}</b><button type="button" data-fc-ano="${y + 1}" aria-label="Próximo ano"${y >= a ? ' disabled' : ''}><svg data-lucide="chevron-right"></svg></button></span>`;
}

async function fcCarregar(e, ano) {
    const cli = CLIENTE_ID_SUPABASE, hoje = fcHojeComp();
    const de = ano === 'todos' ? '2000-01-01' : `${ano}-01-01`;
    // v1.74.0 — no ativo o ano vem inteiro (o que está por vencer entra no gráfico e no A pagar); no contrato, até o mês atual
    const ate = ano === 'todos' ? hoje : `${ano}-12-01`; // v1.75.0 — ativo e contrato: o ano inteiro (o que está por vencer entra)
    const ok = (r, nome) => { if (r?.error) throw new Error(`${nome}: ${r.error.message || r.error}`); return r?.data || []; };
    let contas = [];
    if (e.pessoaId) contas = ok(await dbAuth.from('conta_controle').select('id, nome, final_identificador').eq('cliente_id', cli).eq('titular_tipo', 'pessoa').eq('pessoa_id', e.pessoaId), 'contas');
    let qL = dbAuth.from('lancamentos').select('id, descricao, categoria, valor, direcao, status, vencimento, data_pagamento, competencia, conta_id, fatura_id, conciliado_em, origem_id, contrato_id') // v1.105.0 + origem_id · v1.114.0 + contrato_id
        .eq('cliente_id', cli).gte('competencia', de).lte('competencia', ate);
    if (e.contratoId) qL = qL.eq('contrato_id', e.contratoId);
    else if (contas.length) qL = qL.or(`ativo_id.eq.${e.ativoId},conta_id.in.(${contas.map(c => c.id).join(',')})`);
    else qL = qL.eq('ativo_id', e.ativoId);
    let qM = null;
    if (e.contratoId) qM = dbAuth.from('mensalidades').select('id, competencia, status, valor_confirmado, data_pgto, contratos!inner(id, locatario, valor, vencimento_dia)').eq('contrato_id', e.contratoId);
    else if (!e.pessoaId) qM = dbAuth.from('mensalidades').select('id, competencia, status, valor_confirmado, data_pgto, contratos!inner(id, ativo_id, locatario, valor, vencimento_dia)').eq('contratos.ativo_id', e.ativoId);
    if (qM) qM = qM.eq('cliente_id', cli).gte('competencia', de).lte('competencia', ate);
    let qR = null;
    if (!e.contratoId) {
        qR = dbAuth.from('repasses').select('id, valor, data_real, competencia, natureza, de_tipo, de_pessoa_id, para_tipo, pessoa_id').eq('cliente_id', cli).gte('competencia', de).lte('competencia', ate);
        qR = e.pessoaId ? qR.or(`pessoa_id.eq.${e.pessoaId},de_pessoa_id.eq.${e.pessoaId}`) : qR.eq('ativo_id', e.ativoId);
    }
    const [rL, rM, rR, rC] = await Promise.all([qL, qM || Promise.resolve({ data: [] }), qR || Promise.resolve({ data: [] }),
        dbAuth.from('lancamento_categorias').select('codigo, nome')]);
    // a previdência da folha é lançada no contrato do plano: sem ela, o líquido do holerite neste contrato sai maior
    const oris = e.contratoId && !e.investimento ? [...new Set((rL?.data || []).filter(l => l.origem_id && ['pes_salario', 'pes_13_salario', 'pes_ferias'].includes(l.categoria)).map(l => l.origem_id))] : [];
    if (oris.length) {
        const extra = ok(await dbAuth.from('lancamentos').select('id, descricao, categoria, valor, direcao, status, vencimento, data_pagamento, competencia, conta_id, fatura_id, conciliado_em, origem_id, contrato_id')
            .eq('cliente_id', cli).in('origem_id', oris).eq('categoria', 'pes_previdencia_folha').neq('contrato_id', e.contratoId), 'previdência do holerite');
        rL.data = [...rL.data, ...extra];
    }
    const cat = Object.fromEntries((rC?.data || []).map(c => [c.codigo, c.nome]));
    const contaPor = Object.fromEntries(contas.map(c => [c.id, `${c.nome}${c.final_identificador ? ' ··' + c.final_identificador : ''}`]));
    const reps = ok(rR, 'quitações');
    const idsP = [...new Set(reps.flatMap(r => [r.pessoa_id, r.de_pessoa_id]).filter(Boolean))];
    const nomes = idsP.length ? Object.fromEntries(ok(await dbAuth.from('pessoas').select('id, nome').in('id', idsP), 'pessoas').map(p => [p.id, p.nome])) : {};
    const itens = [];
    ok(rL, 'lançamentos').forEach(l => {
        const entrada = l.direcao === 'entrada';
        itens.push({ k: 'lanc', id: l.id, faturaId: l.fatura_id, comp: l.competencia, grupo: entrada ? 'receita' : 'despesa',
            cat: cat[l.categoria] || l.categoria || 'Sem categoria', aClassificar: l.categoria === 'a_classificar',
            semConciliar: l.status === 'realizado' && !!l.conta_id && !l.conciliado_em && !l.fatura_id,
            titulo: l.descricao || cat[l.categoria] || 'Lançamento', data: l.data_pagamento || l.vencimento || l.competencia,
            sub: contaPor[l.conta_id] || '', valor: (entrada ? 1 : -1) * Number(l.valor || 0), status: l.status === 'realizado' ? (entrada ? 'Recebido' : 'Pago') : 'Previsto',
            codCat: l.categoria, origemId: l.origem_id, contratoId: l.contrato_id }); // v1.105.0 — olhar do investimento · v1.114.0 contrato
    });
    ok(rM, 'recebimentos').forEach(m => {
        const pago = m.status === 'pago';
        itens.push({ k: 'mens', id: m.id, comp: m.competencia, grupo: 'receita', cat: 'Aluguel', atraso: m.status === 'atrasado',
            titulo: `Aluguel · ${m.contratos?.locatario || 'contrato'}`, data: m.data_pgto || m.competencia,
            sub: pago ? `recebido em ${formatarDataBR(m.data_pgto)}` : `vence dia ${m.contratos?.vencimento_dia || '—'}`,
            valor: Number(m.valor_confirmado ?? m.contratos?.valor ?? 0), pago, isento: m.status === 'isento', // v1.107.0 — em aberto também vale o valor do mês (reajuste com vigência), não o valor atual do contrato
            status: pago ? 'Pago' : m.status === 'atrasado' ? 'Em atraso' : m.status === 'isento' ? 'Isento' : 'A receber' });
    });
    reps.forEach(r => {
        const nome = (id) => (id && id === e.pessoaId ? (e.nome || nomes[id]) : nomes[id]) || 'Pessoa';
        const sinal = e.pessoaId ? (r.pessoa_id === e.pessoaId ? 1 : -1) : (r.de_tipo === 'caixa' ? -1 : 1);
        itens.push({ k: 'rep', id: r.id, comp: r.competencia, grupo: 'quitacao', cat: 'Quitações',
            titulo: `${r.de_tipo === 'caixa' ? 'Empresa' : nome(r.de_pessoa_id)} pagou a ${r.para_tipo === 'caixa' ? 'Empresa' : nome(r.pessoa_id)}`,
            data: r.data_real || r.competencia, sub: BAL_NATUREZA[r.natureza] || r.natureza, valor: sinal * Number(r.valor || 0),
            status: r.natureza === 'extraordinaria' ? 'Extraordinária' : '' });
    });
    if (typeof e.previstos === 'function') itens.push(...await e.previstos(ano)); // v1.125.0 — { k: 'prev', …, abrir }
    return itens;
}

function fcDesenhar(el) {
    const st = fcEstado[el.id]; if (!st) return;
    return fcDesenharAtivo(el); // v1.74.0 ativo; v1.75.0 também o contrato — a vista por competência abaixo fica sem uso
    const it = st.itens;
    // v1.56.0 (UX onda 4) — sai o card "Pendências": o atraso vira um número do resumo (toque leva aos atrasados) e
    // "a classificar" / "sem conciliação" viram uma linha de atalhos curta, só quando existem.
    const aClass = it.filter(i => i.aClassificar), semConc = it.filter(i => i.semConciliar), atraso = it.filter(i => i.atraso);
    const atalho = (k, t) => `<button type="button" class="rz-fc-atalho" data-fc-atalho="${k}">${t}<svg data-lucide="chevron-right"></svg></button>`;
    const pend = (aClass.length || semConc.length) ? `<div class="rz-fc-atalhos">` +
        (aClass.length ? atalho('classificar', `${aClass.length} ${aClass.length === 1 ? 'a classificar' : 'a classificar'}`) : '') +
        (semConc.length ? atalho('conciliar', `${semConc.length} sem conciliação`) : '') + '</div>' : '';
    // competências
    const porMes = new Map();
    it.forEach(i => { const a = porMes.get(i.comp) || []; a.push(i); porMes.set(i.comp, a); });
    const meses = [...porMes.keys()].sort().reverse();
    const soma = (l, f) => l.filter(f).reduce((t, i) => t + i.valor, 0);
    const rs = (c, r) => (typeof renderStatus === 'function') ? renderStatus(c, r) : fcEsc(r);
    const situacao = (l) => l.some(i => i.atraso) ? rs('bad', 'Em atraso') : l.some(i => i.aClassificar) ? rs('warn', 'A classificar')
        : l.some(i => i.k === 'mens' && !i.pago && !i.isento) ? rs('run', 'A receber') : rs('ok', 'Em dia');
    const linhasCat = (l, mes) => {
        const cats = new Map();
        l.forEach(i => { const ch = i.grupo + '|' + i.cat; const a = cats.get(ch) || { grupo: i.grupo, cat: i.cat, itens: [] }; a.itens.push(i); cats.set(ch, a); });
        const ordem = { receita: 0, despesa: 1, quitacao: 2 };
        return [...cats.values()].sort((a, b) => ordem[a.grupo] - ordem[b.grupo] || Math.abs(soma(b.itens, () => true)) - Math.abs(soma(a.itens, () => true))).map(c => {
            const ch = mes + '|' + c.grupo + '|' + c.cat, aberta = st.aberto.cat === ch, tot = soma(c.itens, () => true);
            return `<div class="rz-row rz-link" role="button" tabindex="0" data-fc-cat="${fcEsc(ch)}" style="padding-left:12px">
                <div class="rz-ic${tot > 0 ? '' : ' rz-neu'}"><svg data-lucide="${c.grupo === 'quitacao' ? 'handshake' : (tot > 0 ? 'arrow-down-left' : 'arrow-up-right')}"></svg></div>
                <div class="rz-tx"><b>${fcEsc(c.cat)}</b><span>${c.itens.length} ${c.itens.length === 1 ? 'lançamento' : 'lançamentos'}</span></div>
                <div class="rz-rt"><b class="${tot > 0 ? 'rz-in' : ''}">${moedaSinal(tot)}</b></div>
                <svg data-lucide="${aberta ? 'chevron-up' : 'chevron-down'}" class="rz-chev"></svg></div>` +
                (aberta ? c.itens.sort((x, y) => String(y.data).localeCompare(String(x.data))).map(i => `<div class="rz-row rz-link" role="button" tabindex="0" data-fc-item="${it.indexOf(i)}" style="padding-left:28px">
                    <div class="rz-tx"><b>${fcEsc(i.titulo)}</b><span>${formatarDataBR(i.data)}${i.sub ? ' · ' + fcEsc(i.sub) : ''}</span></div>
                    <div class="rz-rt"><b class="${i.valor > 0 ? 'rz-in' : ''}">${moedaSinal(i.valor)}</b>${i.status ? `<small style="display:block;text-align:right;color:var(--muted)">${fcEsc(i.status)}</small>` : ''}</div>
                    <svg data-lucide="chevron-right" class="rz-chev"></svg></div>`).join('') : '');
        }).join('');
    };
    const recebido = soma(it, i => i.grupo === 'receita' && (i.k !== 'mens' || i.pago)), despesas = -soma(it, i => i.grupo === 'despesa');
    // v1.56.0 (UX onda 4) — resumo numa faixa só, sem caixas: Recebido · Despesas · Em atraso (este só quando há; toque
    // leva aos atrasados). Dentro de um card (ficha do contrato) a lista não ganha outra moldura; fora (ficha do ativo),
    // ganha um card só.
    const emAtraso = soma(atraso, () => true);
    const kpis = `<div class="rz-fc-resumo"><div><small>Recebido</small><b class="rz-in">${formatarMoedaBR(recebido)}</b></div><div><small>Despesas</small><b>${formatarMoedaBR(despesas)}</b></div>` +
        (atraso.length ? `<button type="button" class="rz-bad" data-fc-atalho="atraso"><small>Em atraso · ${atraso.length}</small><b>${formatarMoedaBR(emAtraso)}</b></button>` : '') + `</div>`;
    const dentroDeCard = !!el.closest('.rz-card');
    const linhasMes = meses.map(m => { const l = porMes.get(m), aberto = st.aberto.mes === m;
            const rec = soma(l, i => i.grupo === 'receita' && (i.k !== 'mens' || i.pago)), desp = -soma(l, i => i.grupo === 'despesa');
            // v1.56.0 — o que falta receber no mês (aluguel em aberto) vem à direita; sem nada em aberto, o resultado do mês
            const falta = soma(l, i => i.k === 'mens' && !i.pago && !i.isento);
            const aberta = l.find(i => i.k === 'mens' && !i.pago && !i.isento);
            const sub = falta > 0 ? `${aberta?.sub || 'em aberto'}${rec || desp ? ' · recebido ' + formatarMoedaBR(rec) : ''}` : `recebido ${formatarMoedaBR(rec)}${desp ? ' · despesas ' + formatarMoedaBR(desp) : ''}`;
            return `<div class="rz-row rz-link" role="button" tabindex="0" data-fc-mes="${m}">
                <div class="rz-tx"><b>${fcRotuloMes(m)}</b><span>${sub}</span></div>
                <div class="rz-rt"><b class="${falta > 0 ? '' : (rec - desp > 0 ? 'rz-in' : '')}">${falta > 0 ? formatarMoedaBR(falta) : moedaSinal(rec - desp)}</b>${situacao(l)}</div>
                <svg data-lucide="${aberto ? 'chevron-up' : 'chevron-down'}" class="rz-chev"></svg></div>` + (aberto ? linhasCat(l, m) : ''); }).join('');
    const lista = meses.length ? `<div class="rz-fc-meses">${linhasMes}</div>` // v1.59.0 — sempre dentro do card Financeiro
        : `<div class="rz-empty"><div class="rz-ic"><svg data-lucide="wallet"></svg></div><p>Nenhum movimento ${st.ano === 'todos' ? 'ainda' : 'em ' + st.ano}.</p></div>`;
    void dentroDeCard;
    fcEnvolver(el, st, kpis + pend + lista);
    fcLigar(el);
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

// ============================================================================
// v1.74.0 (20/10/2026, demanda 9359f50f; protótipo PROTOTIPO_FINANCEIRO_DO_ATIVO_RAIZ v1.1.0, de acordo do Nicola 22:02) —
// Financeiro da ficha do ATIVO no padrão da tela Financeiro: gráfico do Hoje mais baixo, com o valor em cima de cada coluna,
// que FILTRA o mês (toque de novo ou "Ano todo" volta ao ano); os quatro valores do recorte (Previsto · Pago · Vencido ·
// A pagar) e a lista com ícone, valor e etiqueta padrão (Pago, A vencer, Atrasado). Sem chips de atalho e sem a origem de
// cada lançamento; o grupo só vira título quando junta dois ou mais lançamentos. O contrato segue na vista por competência.
// ============================================================================
const FC_MESES_L = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
function fcDesenharAtivo(el) {
    const st = fcEstado[el.id]; if (!st) return;
    const agora = new Date(), anoN = Number(st.ano) || agora.getFullYear(), anoAtual = agora.getFullYear();
    const hojeIso = `${anoAtual}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;
    const mesHoje = anoN === anoAtual ? agora.getMonth() : (anoN < anoAtual ? 11 : -1); // último mês já vivido do ano
    if (st.sel === undefined) st.sel = anoN === anoAtual ? agora.getMonth() : null;
    const invF = st.escopo.investimento ? (window.__rzFinInvest?.[el.id]?.filtrar || null) : null; // v1.114.0 — tipos escolhidos
    const itBase = invF ? st.itens.filter(invF) : st.itens;
    // v1.123.0 — holerite: itens com a mesma ocorrência de origem (salário, 13º ou férias) viram uma linha com o líquido
    const HOL_CAT = ['pes_salario', 'pes_13_salario', 'pes_ferias'];
    const porOri = new Map();
    const FORA_HOL = ['pes_contrib_empregador', 'inv_aplicacao']; // v1.124.0 — contribuição e aporte da empresa ficam soltos
    itBase.forEach(i => { if (i.k === 'lanc' && i.origemId && !FORA_HOL.includes(i.codCat)) { const g = porOri.get(i.origemId) || []; g.push(i); porOri.set(i.origemId, g); } });
    const holGr = new Map([...porOri.entries()].filter(([, g]) => g.length > 1 && g.some(i => HOL_CAT.includes(i.codCat))));
    const it = !holGr.size ? itBase : [...itBase.filter(i => !(i.k === 'lanc' && holGr.has(i.origemId) && !FORA_HOL.includes(i.codCat))), ...[...holGr.entries()].map(([ori, g]) => {
        const emp = String(g[0].titulo || '').split(' · ')[1] || '';
        const nome = g.some(i => i.codCat === 'pes_ferias') ? 'Holerite de férias' : g.some(i => i.codCat === 'pes_13_salario') && !g.some(i => i.codCat === 'pes_salario') ? '13º salário' : 'Holerite';
        const prev = g.some(i => i.status === 'Previsto');
        return { ...g[0], hol: ori, titulo: nome + (emp ? ' · ' + emp : ''), valor: Math.round(g.reduce((t, i) => t + Number(i.valor || 0), 0) * 100) / 100,
            status: prev ? 'Previsto' : g[0].status, grupo: 'receita', cat: 'Holerite', sub: `${g.length} itens · líquido` };
    })];
    if (holGr.size && !window.rzAbrirHoleriteId) import('./holerite.js').catch(() => {});
    const mi = (i) => Number(String(i.comp).slice(5, 7)) - 1;
    const conta = (i) => i.grupo !== 'quitacao' && !i.isento; // quitação entre pessoas não é receita nem despesa do ativo
    const aberto = (i) => ((i.k === 'lanc' || i.k === 'prev') && i.status === 'Previsto') || (i.k === 'mens' && !i.pago && !i.isento);
    const vencido = (i) => aberto(i) && (i.k === 'mens' ? !!i.atraso : String(i.data || '') < hojeIso);
    const mov = it.filter(conta), temEntrada = mov.some(i => i.grupo === 'receita');
    // v1.105.0 (D) — olhar do investimento: a série vem do js/investimentos.js (ganho do mês); sem ela, zeros até chegar
    const inv = st.escopo.investimento ? (window.__rzFinInvest?.[el.id] || null) : null;
    const serie = st.escopo.investimento ? (inv?.serie?.(anoN) || FC_MESES.map(() => 0))
        : FC_MESES.map((_, m) => { const s = mov.filter(i => mi(i) === m).reduce((t, i) => t + i.valor, 0); return temEntrada ? s : -s; });
    const max = Math.max(1, ...serie.map(Math.abs));
    const kmil = (v) => { const a = Math.abs(v) / 1000; return (v < -0.004 ? '−' : '') + (a >= 10 ? Math.round(a).toLocaleString('pt-BR') : a.toLocaleString('pt-BR', { maximumFractionDigits: 1 })); };
    const vivido = serie.slice(0, mesHoje + 1), acum = vivido.reduce((t, v) => t + v, 0);
    const ateTxt = mesHoje >= 0 ? FC_MESES_L[mesHoje].toLowerCase() : '';
    let titulo;
    if (st.escopo.investimento) titulo = inv?.titulo?.(anoN, serie, mesHoje) || `Ganho por mês em ${anoN}`;
    else if (!mov.length) titulo = `Nenhum movimento em ${anoN}`;
    else if (mesHoje < 0) titulo = `R$ ${kmil(serie.reduce((t, v) => t + v, 0))} mil previstos em ${anoN}`;
    else if (temEntrada) { const melhor = vivido.indexOf(Math.max(...vivido)); titulo = `${FC_MESES_L[melhor]} foi o melhor mês; o ano soma R$ ${kmil(acum)} mil até ${ateTxt}`; }
    else titulo = `R$ ${kmil(acum)} mil em saídas até ${ateTxt}`;
    const barras = serie.map((v, m) => `<button type="button" data-fc-bar="${m}" class="${m > mesHoje ? 'fut' : ''}" aria-pressed="${st.sel === m}" aria-label="${FC_MESES_L[m]}: R$ ${kmil(v)} mil">
        <span class="v">${Math.abs(v) > 0.004 ? kmil(v) : ''}</span><i style="height:${Math.max(Math.abs(v) / max * 58, Math.abs(v) > 0.004 ? 2 : 0).toFixed(1)}px"></i></button>`).join('');
    const rotMes = FC_MESES.map((s, m) => `<span class="${st.sel === m ? 'on' : ''}">${s.charAt(0).toUpperCase() + s.slice(1)}</span>`).join('');
    const cardGraf = `<div class="rz-card"><div class="rz-card-h"><h3>Financeiro</h3><span class="rz-sub">${fcChipsAno(st)}</span></div>
        ${st.escopo.investimento && inv?.chipTipos ? inv.chipTipos() : ''}<p class="rz-fc-tit">${fcEsc(titulo)}</p><span class="rz-fc-sub">${st.escopo.investimento ? 'Ganho' : temEntrada ? 'Resultado' : 'Saídas'} por mês · R$ mil · ${anoN}</span>
        <div class="rz-fc-chart" role="group" aria-label="Meses de ${anoN}; toque para filtrar">${barras}</div><div class="rz-fc-mes">${rotMes}</div>
        <div class="rz-fc-pe"><span>Toque num mês para filtrar</span>${st.sel === null ? '' : '<button type="button" data-fc-anotodo>Ano todo</button>'}</div></div>`;
    const lista = st.sel === null ? it : it.filter(i => mi(i) === st.sel);
    const ab = (l) => l.reduce((t, i) => t + Math.abs(i.valor), 0);
    const base = lista.filter(conta);
    const previsto = ab(base), pago = ab(base.filter(i => !aberto(i))), venc = ab(base.filter(vencido)), falta = ab(base.filter(i => aberto(i) && !vencido(i)));
    const rot = st.sel === null ? `Ano de ${anoN}` : `${FC_MESES_L[st.sel]} de ${anoN}`;
    if (st.escopo.investimento) { fcDesenharInvestimento(el, st, { cardGraf, lista, rot, anoN, inv }); return; }
    const cardKpi = `<div class="rz-card"><div class="rz-card-h"><h3>${rot}</h3><span class="rz-sub">${lista.length} ${lista.length === 1 ? 'lançamento' : 'lançamentos'}</span></div>
        <div class="rz-kv"><div><small>Previsto</small><b>${formatarMoedaBR(previsto)}</b></div><div><small>${st.escopo.custo ? 'Pago' : st.escopo.contratoId ? 'Recebido' : temEntrada ? 'Realizado' : 'Pago'}</small><b>${formatarMoedaBR(pago)}</b></div>
        <div><small>Vencido</small><b style="color:${venc > 0.004 ? 'var(--danger)' : 'inherit'}">${formatarMoedaBR(venc)}</b></div><div><small>${temEntrada ? 'Em aberto' : 'A pagar'}</small><b>${formatarMoedaBR(falta)}</b></div></div></div>`;
    const rs = (c, r) => (typeof renderStatus === 'function') ? renderStatus(c, r) : fcEsc(r);
    const etiqueta = (i) => i.aClassificar ? rs('warn', 'A classificar') : i.isento ? rs('neu', 'Isento') : i.grupo === 'quitacao' ? (i.status ? rs('neu', i.status) : '')
        : vencido(i) ? rs('bad', 'Atrasado') : aberto(i) ? rs('run', i.valor > 0 ? 'A receber' : 'A vencer') : rs('ok', i.valor > 0 ? 'Recebido' : 'Pago');
    const icone = (i) => i.faturaId ? 'credit-card' : i.grupo === 'quitacao' ? 'handshake' : i.valor > 0 ? 'arrow-down-left' : 'arrow-up-right';
    const linha = (i) => `<div class="rz-row rz-link" role="button" tabindex="0" ${i.hol ? `onclick="window.rzAbrirHoleriteId && rzAbrirHoleriteId('${fcEsc(i.hol)}')"` : `data-fc-item="${st.itens.indexOf(i)}"`}>
        <div class="rz-ic${i.valor > 0 ? '' : ' rz-neu'}"><svg data-lucide="${i.hol ? 'receipt' : icone(i)}"></svg></div>
        <div class="rz-tx"><b>${fcEsc(i.titulo)}</b><span>${formatarDataBR(i.data)}${i.sub ? ' · ' + fcEsc(i.sub) : ''}</span></div>
        <div class="rz-rt"><b class="${i.valor > 0 ? 'rz-in' : ''}">${moedaSinal(i.valor)}</b>${etiqueta(i)}</div></div>`;
    const grupos = new Map();
    lista.forEach(i => { const ch = i.grupo + '|' + i.cat; const g = grupos.get(ch) || { grupo: i.grupo, cat: i.cat, itens: [] }; g.itens.push(i); grupos.set(ch, g); });
    const ordem = { receita: 0, despesa: 1, quitacao: 2 };
    const corpoLista = [...grupos.values()].sort((a, b) => ordem[a.grupo] - ordem[b.grupo] || ab(b.itens) - ab(a.itens)).map(g => {
        const xs = g.itens.sort((x, y) => String(y.data).localeCompare(String(x.data)));
        return (xs.length > 1 ? `<div class="rz-fc-gh">${fcEsc(g.cat)} · ${xs.length}</div>` : '') + xs.map(linha).join('');
    }).join('');
    const cardLista = `<div class="rz-card rz-list rz-fc-lista">${corpoLista || `<p class="rz-desc" style="margin:4px 0">Nada ${st.sel === null ? 'em ' + anoN : 'neste mês'}.</p>`}</div>`;
    // v1.75.0 — dentro de um card que já existe (ficha do contrato), as três partes viram blocos do mesmo card, sem moldura nova
    el.innerHTML = el.closest('.rz-card')
        ? [cardGraf, cardKpi, cardLista].map(h => h.replace(/^<div class="rz-card( rz-list rz-fc-lista)?">/, (m, l) => `<div class="rz-fc-bloco${l ? ' rz-fc-lista' : ''}">`)).join('')
        : cardGraf + cardKpi + cardLista;
    fcLigar(el);
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

// v1.105.0 (D, E) — olhar do investimento: resumo e lista no olhar da aplicação; resgate e provento numa linha só (origem_id)
const FC_INV_SINAL = { inv_aplicacao: 1, inv_rendimento: 1, inv_juros: 1, inv_dividendo: 1, inv_jcp: 1, inv_resgate: -1, inv_amortizacao: -1, inv_ir: -1, inv_iof: -1, inv_taxa: -1 };
const FC_INV_PRINCIPAL = ['inv_resgate', 'inv_amortizacao', 'inv_juros', 'inv_dividendo', 'inv_jcp', 'inv_rendimento', 'inv_aplicacao'];
const FC_INV_DESCONTO = { inv_ir: 'IR', inv_iof: 'IOF', inv_taxa: 'taxa' };
function fcDesenharInvestimento(el, st, { cardGraf, lista, rot, anoN, inv }) {
    const lanc = lista.filter(i => i.k === 'lanc');
    const soma = (cats) => lanc.filter(i => cats.includes(i.codCat) && i.status !== 'Previsto').reduce((t, i) => t + Math.abs(i.valor), 0); // previsto fica fora dos totais
    const kpi = `<div class="rz-card"><div class="rz-card-h"><h3>${fcEsc(rot)}</h3><span class="rz-sub">${lanc.length} ${lanc.length === 1 ? 'lançamento' : 'lançamentos'}</span></div>
        <div class="rz-kv"><div><small>Aplicado</small><b>${formatarMoedaBR(soma(['inv_aplicacao']))}</b></div><div><small>Resgatado (bruto)</small><b>${formatarMoedaBR(soma(['inv_resgate', 'inv_amortizacao']))}</b></div>
        <div><small>Rendimentos pagos</small><b>${formatarMoedaBR(soma(['inv_rendimento', 'inv_juros', 'inv_dividendo', 'inv_jcp']))}</b></div><div><small>Impostos e taxas</small><b>${formatarMoedaBR(soma(['inv_ir', 'inv_iof', 'inv_taxa']))}</b></div></div></div>`;
    // junta descontos ao movimento principal do mesmo origem_id
    const porOrigem = new Map(), soltos = [];
    lanc.forEach(i => { if (i.origemId) { const g = porOrigem.get(i.origemId) || []; g.push(i); porOrigem.set(i.origemId, g); } else soltos.push([i]); });
    const grupos = [...porOrigem.values(), ...soltos].map(g => {
        const p = g.find(i => FC_INV_PRINCIPAL.includes(i.codCat)) || g[0];
        const desc = g.filter(i => i !== p);
        return { p, desc, data: String(p.data || '') };
    }).sort((a, b) => b.data.localeCompare(a.data));
    const linha = ({ p, desc }) => {
        const sinal = FC_INV_SINAL[p.codCat] ?? (p.valor > 0 ? 1 : -1);
        const bruto = Math.abs(p.valor), tDesc = desc.reduce((t, i) => t + Math.abs(i.valor), 0);
        const pc = (v) => (bruto ? (v / bruto * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '');
        const extra = desc.length ? ` · líquido ${formatarMoedaBR(bruto - tDesc)} · ${desc.map(i => `${FC_INV_DESCONTO[i.codCat] || 'desconto'} ${formatarMoedaBR(Math.abs(i.valor))} (${pc(Math.abs(i.valor))})`).join(' · ')}` : '';
        return `<div class="rz-row rz-link" role="button" tabindex="0" ${String(p.codCat || '').startsWith('inv_') ? `data-fc-inv-lanc="${fcEsc(p.id)}"` : `data-fc-item="${st.itens.indexOf(p)}"`}>
            <div class="rz-ic${sinal > 0 ? '' : ' rz-neu'}"><svg data-lucide="${sinal > 0 ? 'arrow-up-right' : 'arrow-down-left'}"></svg></div>
            <div class="rz-tx"><b>${fcEsc(String(p.titulo || '').split(' · ')[0])}</b><span>${p.status === 'Previsto' ? 'Previsto · ' : ''}${formatarDataBR(p.data)}${fcEsc(extra)}</span></div>
            <div class="rz-rt"><b class="${sinal > 0 ? 'rz-in' : ''}">${sinal > 0 ? '+' : '−'}${formatarMoedaBR(bruto)}</b></div></div>`;
    };
    const cardLista = `<div class="rz-card rz-list rz-fc-lista">${grupos.length ? grupos.map(linha).join('') : `<p class="rz-desc">Nada ${st.sel === null ? 'em ' + anoN : 'neste mês'}.</p>`}</div>`;
    el.innerHTML = el.closest('.rz-card')
        ? [cardGraf, kpi, cardLista].map(h => h.replace(/^<div class="rz-card( rz-list rz-fc-lista)?">/, (m, l) => `<div class="rz-fc-bloco${l ? ' rz-fc-lista' : ''}">`)).join('')
        : cardGraf + kpi + cardLista;
    fcLigar(el);
    // v1.106.0 (I1.3) — o movimento da aplicação (categoria inv_*) abre a ficha do movimento (investimentos.js), não a despesa/receita avulsa
    el.querySelectorAll('[data-fc-inv-lanc]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); import('./investimentos.js').then(m => m.abrirMovimento(b.dataset.fcInvLanc, { origem: el.id })); }));
    el.querySelectorAll('[data-fc-inv-tipo]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); inv?.aoTipo?.(b.dataset.fcInvTipo); })); // v1.114.0
    if (typeof lucide !== 'undefined') lucide.createIcons();
    try { inv?.aoFiltrar?.(anoN, st.sel); } catch (e) { console.warn('[financeiro] indicadores:', e?.message || e); }
}
// v1.105.0 — redesenha o card (ex.: o investimentos.js registrou a série depois do primeiro desenho)
export function rzFinRedesenhar(alvo) {
    const el = typeof alvo === 'string' ? document.getElementById(alvo) : alvo;
    if (el && fcEstado[el.id] && fcEstado[el.id].itens) fcDesenhar(el);
}
// v1.105.0 (E) — botão único "Registrar movimento" de todo card Financeiro: recebimento e despesa; na aplicação, os movimentos dela
export function rzRegistrarMovimento({ contratoId = null, ativoId = null, modelo = null } = {}) {
    if (modelo === 'investimento' && contratoId) { import('./investimentos.js').then(m => m.abrirRegistrarMovimento(contratoId)); return; }
    if (typeof abrirSheetAcoes !== 'function') return;
    abrirSheetAcoes({ titulo: 'Registrar movimento', acoes: [
        ...(modelo === 'trabalho' ? [{ icone: 'receipt', tipo: 'ia', titulo: 'Importar holerite', sub: 'PDF, print ou foto', codigo: 'holerite.importar', aoTocar: () => import('./holerite.js').then(m => m.importarHolerite({ contratoId })) }] : []),
        { icone: 'arrow-down-left', titulo: 'Recebimento', sub: contratoId ? 'Avulso, deste contrato' : 'Algo que entrou', codigo: 'mensal.ver', aoTocar: () => abrirNovoRecebimento(contratoId || undefined) },
        { icone: 'arrow-up-right', titulo: 'Despesa', sub: 'Algo que foi pago', codigo: 'saidas.registrar', aoTocar: () => abrirNovaDespesa(ativoId || null) },
    ] });
}

function fcLigar(el) {
    const st = fcEstado[el.id]; if (!st) return;
    el.querySelectorAll('[data-fc-ano]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); st.ano = b.dataset.fcAno; st.aberto = {}; st.sel = undefined; rzFinCompetencias(el, st.escopo); }));
    el.querySelectorAll('[data-fc-mes]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); st.aberto = st.aberto.mes === b.dataset.fcMes ? {} : { mes: b.dataset.fcMes }; fcDesenhar(el); }));
    el.querySelectorAll('[data-fc-cat]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); st.aberto.cat = st.aberto.cat === b.dataset.fcCat ? null : b.dataset.fcCat; fcDesenhar(el); }));
    el.querySelectorAll('[data-fc-item]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); const i = st.itens[Number(b.dataset.fcItem)]; if (i?.abrir) return i.abrir(); if (st.escopo.aoTocar?.(i)) return; fcAbrirItem(i); })); // v1.125.0
    el.querySelectorAll('[data-fc-bar]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); const m = Number(b.dataset.fcBar); st.sel = st.sel === m ? null : m; fcDesenhar(el); })); // v1.74.0
    el.querySelector('[data-fc-anotodo]')?.addEventListener('click', (ev) => { ev.stopPropagation(); st.sel = null; fcDesenhar(el); });
    el.querySelectorAll('[data-fc-atalho]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); fcAtalho(st, b.dataset.fcAtalho); }));
}

function fcAbrirItem(i) {
    if (!i) return;
    if (i.faturaId) return financeiroAbrirFatura(i.faturaId);
    if (i.k === 'mens') return rzAcoesMensalidade(i.id);
    if (i.k === 'lanc' && i.grupo === 'despesa') return rzAcoesDespesa(i.id);
    if (i.k === 'lanc' && typeof window.rzAcoesReceitaAvulsa === 'function') return window.rzAcoesReceitaAvulsa(i.id);
    if (i.k === 'rep' && typeof switchTab === 'function') { switchTab('tab-socios'); balancoVista('pessoas'); }
}
function fcAtalho(st, k) {
    if (k === 'classificar') {
        const l = st.itens.filter(i => i.aClassificar);
        const fat = l.find(i => i.faturaId);
        if (fat && l.every(i => i.faturaId === fat.faturaId)) return financeiroAbrirFatura(fat.faturaId);
        if (l.length === 1) return fcAbrirItem(l[0]);
        if (typeof abrirSheetAcoes === 'function') abrirSheetAcoes({ titulo: 'A classificar', sub: `${l.length} lançamentos`, acoes: l.slice(0, 30).map(i => ({ icone: i.faturaId ? 'credit-card' : 'tag', titulo: i.titulo, sub: `${formatarDataBR(i.data)} · ${moedaSinal(i.valor)}`, aoTocar: () => fcAbrirItem(i) })) });
        return;
    }
    if (k === 'conciliar' && typeof switchTab === 'function') return switchTab('tab-conciliacao');
    if (k === 'atraso' && typeof switchTab === 'function') return switchTab('tab-inadimplencia');
}
