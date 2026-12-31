// ============================================================================
// navegacao-log.js — Raiz Patrimônio · registro de navegação (telas, painéis e explicações abertas)
// Versão: 1.2.0 · 31/12/2026
//
// v1.2.0 (31/12/2026, sessão 20261231-1605-jornada-fase3, demanda f1f72c3b; PLANO_EXECUCAO_JORNADA_GESTAO_RAIZ v1.1.0, de acordo do
// Nicola 31/12 16:05) — registra todo painel de título fixo (Tabela FIPE, Histórico…), os outros como "outro", e o relatório aberto: nome,
// tempo, quais filtros foram trocados e se saiu PDF, planilha ou envio. Nunca o valor do filtro. Versão anterior: 1.1.0.
//
// v1.1.0 (31/12/2026, sessão 20261231-1530-jornada-fase2, demanda f1f72c3b; PLANO_EXECUCAO_JORNADA_GESTAO_RAIZ v1.0.0, de acordo do
// Nicola 31/12 15:09 e 15:29) — registra qual bem foi aberto (só o código), a aba da ficha, quanto durou cada painel, se o formulário
// foi gravado, abandonado ou deu erro, e o aparelho uma vez por visita.
// v1.0.0 (28/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; PLANO_EXECUCAO_ONDA1_NAVEGACAO_RAIZ v1.0.0, de acordo do
// Nicola 28/12 18:26) — criação. Mostra à Raiz, no Gestão, por onde as pessoas navegam. Grava só pela fn_log_navegar.
// ============================================================================
// Não há gancho dentro das telas: depois de cada toque (ou voltar) o módulo olha qual tela ficou aberta e compara com a anterior.
// Só sai CÓDIGO de tela. Título de painel pode trazer nome de pessoa ou de bem, por isso painel só entra pela lista PAINEIS.
import { estado } from './cofre-estado.js';

export const VERSAO = '1.2.0';

const PAINEIS = { 'Raiz IA': 'raiz_ia', 'Importar com IA': 'importar_ia', 'Suporte': 'suporte', 'Buscar': 'busca' };
// Outros painéis de título fixo no código. Fora desta lista sai "outro", sem o título.
const TITULOS = new Set(`
    A classificar | Acesso pelo celular | Acessos recentes | Adicionar ao holerite | Adicionar papel | Adicionar uso | Agenda | Agenda de um bem |
    Agrupar contratos | Agrupar por | Ainda não tenho essa resposta | Alimentação | Anexar documento | Anexos | Ano | Ano-calendário | Assinatura |
    Assunto | Bancos | Campos da minuta | Checklist fiscal | Cobranças | Comparar cotações | Compartilhar | Condições | Configuração inicial |
    Conta | Contas | Contrato de trabalho | Contrato encerrado | Dados do contrato | De quem | Descobrir o que é | Destino | Distribuição |
    Distribuição aos sócios | Divisão | Divisão societária | Documentos arquivados | Em qual tabela? | Empreendimento | Enviar documento |
    Escolher alertas | Espécie do documento | Excluir este movimento? | Exportar | Falar com a equipe | Faltam dados para a minuta | Fazenda |
    Faça sem a Raiz IA | Fechamento da competência | Fechar o rateio | Filtrar | Fiscal | Fotos | Funcionário | Funcionários | Férias |
    Gastos para alocar em viagem | Gerar minuta de um contrato real | Guia da casa | Histórico | Imagem pronta | Importar calendário |
    Importar holerite | Imóvel | Indicadores | Interessados | Itens de controle | Itens à venda | Lançamento | Leitura automática | Ler caderneta |
    Ligar | Link compartilhado | Links compartilhados | Locação | Logo | Lote | Minhas notificações | Modelos de contrato |
    Mover para qual adicional? | Mês | No roteiro | Nota da gestão | Nova aplicação | Novidade do Raiz | Novo compromisso | Novo contrato |
    Não entendi | O que você quer? | Ordenar | Pagos fora do Financeiro | Para quem é | Partes | Patrimônio | Pedidos | Período | Pessoa |
    Pessoa de fora | Pessoas | Plano com a IA | Ponto de venda | Preços | Proprietário | Quais ativos entram? | Qual contrato? | Qual destas ajuda? |
    Qual destes? | Qual mês? | Qual sócio? | Qual é o crédito do salário? | Quitar | Ramo | Reabrir o rateio | Reajuste | Recebimento |
    Recibo de aluguel | Registrar km | Registrar movimento | Regras usadas | Relatório do gestor | Relatórios de investimentos |
    Relatórios do Comercial | Remover qual fiador? | Resumo da conciliação | Revisar o mês | Roteiro | Salário mínimo | Saúde | Tabela FIPE |
    Tabelas de venda | Todos os FIIs | Unir partes | Valor | Ver e enviar | Ver o app de | Versões | Vincular a um recebimento | Visão |
    Voltar para previsto?
`.split('|').map((t) => t.trim()));
const RELATORIOS = new Set(`
    acerto_do_mes acompanhamento_do_mes ativos_e_contratos_por_pessoa balanco_entre_pessoas_analitico cadastro_da_carteira
    cadastro_de_partes_e_pessoas custos_dos_investimentos despesas_e_onde_economizar distribuicao_aos_socios entregas evolucao_da_carteira
    exposicao_ao_fgc faturamento_por_cliente ferias_dos_funcionarios ficha_financeira_do_imovel fluxo_de_caixa funil_de_interessados
    indices_liquidez_e_projecao informe_para_o_ir investimentos_no_patrimonio itens_mais_vendidos lista_do_financeiro margem_por_item_e_safra
    partos_e_inseminacao patrimonio_do_mes pedidos_do_mes precos_e_tabelas producao_de_leite projecao_de_equilibrio proventos_e_rendimentos
    recebiveis_das_vendas relatorio_de_viagem relatorio_executivo renda_na_aposentadoria renda_variavel resultados_analitico
    retiradas_extraordinarias vendas_por_ponto_de_venda viagens vida_da_vaca visao_gerencial
`.trim().split(/\s+/));
// botão do relatório → o que foi trocado
const FILTROS = {
    periodo: 'periodo', mes: 'periodo', ano: 'periodo', pessoa: 'pessoa', irpessoa: 'pessoa', apopessoa: 'pessoa', peqpessoa: 'pessoa', titular: 'pessoa', conta: 'conta',
    invconta: 'conta', ramo: 'ramo', ativo: 'bem', pecvaca: 'bem', peclote: 'lote', funcionario: 'funcionario', patvisao: 'visao', apoajustar: 'ajuste', peqajustar: 'ajuste',
    irdeps: 'dependentes', emp: 'empreendimento', filtro: 'situacao',
};
// Formulários de título fixo. Título montado na hora pode ter nome de pessoa ou de bem: fora desta lista, sai só "form.outro".
const FORMULARIOS = new Set(`
    abatimento abrir_a_obra abrir_ciclo adicionar_parte ajustar_preco_medio ajustar_valores alterar_status_do_contrato aplicacao ativar_em_um_ativo
    atualizar_o_contrato cadastrar_rotulo cancelar_ocorrencia carencia casamento chaves_recebidas cobranca_do_mes cobrar_pelo_whatsapp colar_da_planilha
    colar_precos como_chegamos_ao_preco_medio comunicacoes concluir_a_obra conferir_holerite confirmar_reserva corrigir_dados criar_empresa dar_baixa
    dar_baixa_em_lote descartar_rascunho desfazer desfazer_a_saida diagnostico_negativo disponibilidade dividir_recebimento documento_do_locatario
    editar_campos_do_ativo editar_nome_do_documento editar_parte empreendimentos encerrar_contrato enviar_ao_contador escolher_ativos estornar_ocorrencia
    evento_da_posicao excluir_ocorrencia fechar_a_competencia fiadores_do_contrato historico_do_plano historico_do_recebimento importar_fatura_do_cartao
    incluir_do_catalogo iniciar_revisao_anual itens_do_imovel itens_produzidos itens_sugeridos lancar_por_outra_pessoa lancar_retirada
    ler_print_ou_extrato link_de_convite marcar_como_pagas marcar_fatura_como_paga marcar_na_agenda mensagem_de_cobranca nao_controlar nao_gera_nota
    nova_ocorrencia nova_parcela_ou_serie novo_custo novo_interessado novo_recebimento observacao outra_data plano_de_pagamento posicao_que_ja_tenho
    prazo_dos_pedidos programar_ferias propor_reuniao proventos_ja_pagos quem_emite_a_nota quitar reabrir_a_competencia reabrir_ocorrencia reagendar
    reembolso_recebido registrar_cancelamento registrar_nota_emitida registrar_venda rendimento renovar_contrato renovar_ou_ampliar_o_plano revisar_valor
    simulacao_de_venda solicitar_acesso taxa_ou_custodia varias_compras_e_vendas vincular_ativo_existente vincular_login_existente
`.trim().split(/\s+/));
const PAUSA_MS = 30 * 60000; // sem uso por esse tempo, começa outra visita
const LOTE = 20, ESPERA_MS = 60000, MAX_FILA = 100;
const CODIGO = /^[a-z][a-z0-9_.-]{1,59}$/;

let relatorio = null, filtroAberto = null, emForm = null;
let fila = [], atual = null, bemAtual = null, pesagem = null, painelEm = 0, dePainel = null, ultimo = {}, desde = 0, escondidoMs = 0, escondidoEm = 0, painelAberto = null, via = 'abertura', timer = null, enviando = false;

// a empresa e o cliente do banco vivem no script clássico do index; fora dele (outra página) o módulo não faz nada
const empresa = () => { try { return CLIENTE_ID_SUPABASE; } catch (_) { return null; } };
const banco = () => { try { return dbAuth; } catch (_) { return null; } };
const codigoDe = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const tituloDoPainel = (s) => s?.querySelector('.rz-sh-h h3')?.textContent.trim() || '';
const visivel = (el) => !!el && !el.classList.contains('hidden');

function telaAberta() {
    const secao = document.querySelector('.tab-content.active')?.id; if (!secao) return null;
    let t = secao.replace(/^tab-/, '');
    if (t === 'geral') t = visivel(document.getElementById('hoje-raiox')) ? 'hoje.raio_x' : visivel(document.getElementById('hoje-jornal')) ? 'hoje.minha_gestao' : 'hoje';
    else if (t === 'ativos') { const s = document.querySelector('#tab-ativos [data-screen]:not(.hidden)')?.dataset.screen; t = s && s !== 'ativos' ? 'ativos.' + s : 'ativos'; }
    // a aba da ficha é parte do que a pessoa está vendo; a primeira (Resumo) é a própria ficha
    const aba = t === 'ativos.ficha-ativo' ? document.querySelector('#fa-chips .rz-on')?.dataset.faAba : t === 'contrato-ficha' ? document.querySelector('#fc-chips .rz-on')?.dataset.fcChip : null;
    if (aba && aba !== 'resumo') t += '.' + aba;
    return CODIGO.test(t) ? t : null;
}

function painelDaVez() {
    const veu = document.getElementById('rz-veil'); if (!veu?.classList.contains('rz-on')) return null;
    const s = document.getElementById('rz-sheet-2') || document.getElementById('rz-sheet'); if (!s) return null;
    if (s.classList.contains('rz-menu-conta')) return 'menu_conta';
    if (s.querySelector('#ltl-corpo')) return 'form.lancar_pesagem';
    if (s.querySelector('#ltp-corpo')) return 'leite.producao';
    if (s.querySelector('[data-mb-acao]')) return 'ficha_membro';
    const t = tituloDoPainel(s);
    if (emForm === t || document.getElementById('rz-relexec')) return null; // formulário e escolha de filtro têm registro próprio
    return PAINEIS[t] || (TITULOS.has(t) ? 'pnl.' + codigoDe(t) : 'outro');
}

// de onde saiu o toque
function caminho(alvo) {
    if (alvo.closest('#bottom-nav-bar')) return 'rodape';
    if (alvo.closest('.rz-voltar-global, .rz-back, .rz-voltar')) return 'voltar';
    if (alvo.closest('#rz-sheet, #rz-sheet-2')) {
        const p = painelDaVez();
        return p === 'menu_conta' ? 'menu' : p && /^[a-z][a-z_]{1,19}$/.test(p) && p !== 'outro' ? p : 'painel';
    }
    return 'tela';
}

// o "i" de explicação: o código sai do atributo que cada botão já tem, nunca do texto
function explicacao(alvo) {
    const b = alvo.closest('button'); if (!b) return null;
    const d = b.dataset;
    const c = d.rvInfo ? 'rv.' + d.rvInfo : d.invInfo ? 'inv.' + d.invInfo : d.indInfo ? 'ind.' + d.indInfo : d.ccInfo ? 'contrato.' + d.ccInfo
        : /^fa-info-/.test(d.action || '') ? 'ativo.' + d.action.slice(8) : d.cf === 'reaj-info' ? 'contrato.reajuste_funcionario'
        : (b.getAttribute('onclick') || '').match(/^\s*(?:abrirInfo([A-Z]\w+)|(explicarStatusConciliacao))\(/)?.slice(1).filter(Boolean)[0];
    if (!c) return null;
    const cod = 'i.' + c.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
    return CODIGO.test(cod) ? cod : null;
}

function guardar(ev) {
    const cli = empresa(); if (!cli || fila.length >= MAX_FILA) return;
    if (ev.c.startsWith('nav.')) {
        if (Date.now() - (ultimo[cli] || 0) > PAUSA_MS) ev.ap = true; // trocado pelo aparelho na hora de enviar
        ultimo[cli] = Date.now();
    }
    fila.push({ cli, em: Date.now(), ev });
    if (fila.length >= LOTE) enviar(); else if (!timer) timer = setTimeout(enviar, ESPERA_MS);
}

// uma ficha aberta a partir de outra tem o mesmo código de tela: o bem é que muda
const bemAberto = (t) => (/^ativos\.ficha-ativo/.test(t || '') && estado.ativoEmFoco?.id) || null;

function conferir() {
    if (!empresa()) { atual = null; return; }
    const t = telaAberta(), bem = bemAberto(t);
    if (t && (t !== atual || (bem && bem !== bemAtual))) {
        const ev = { c: 'nav.tela', t, via, ...(bem ? { bem } : {}) };
        if (atual) { ev.de = atual; ev.s = Math.max(0, Math.round((Date.now() - desde - escondidoMs) / 1000)); }
        guardar(ev); atual = t; bemAtual = bem; desde = Date.now(); escondidoMs = 0;
    }
    conferirRelatorio();
    const p = painelDaVez();
    if (p === 'form.lancar_pesagem') pesagem ??= { em: Date.now(), gravou: false };
    if (p !== painelAberto) { fimDoPainel(); painelEm = Date.now(); }
    if (pesagem && p !== 'form.lancar_pesagem') { fimDoFormulario('form.lancar_pesagem', pesagem.em, pesagem.gravou ? 'gravou' : 'desistiu'); pesagem = null; }
    painelAberto = p;
    dePainel = p ? dePainel || atual : null;
}

// o painel é registrado quando fecha, com o tempo que ficou aberto
function fimDoPainel() {
    if (painelAberto && painelAberto !== 'form.lancar_pesagem' && !(painelAberto === 'outro' && Date.now() - painelEm < 1000)) guardar({ c: 'nav.painel', t: painelAberto, s: Math.round((Date.now() - painelEm) / 1000), ...(dePainel ? { de: dePainel } : {}) });
    dePainel = null;
}

// ---------------------------------------------------------------- relatórios
// O relatório cobre a tela inteira (#rz-relexec) e diz o próprio nome no aria-label, que é texto fixo do código.
function conferirRelatorio() {
    const el = document.getElementById('rz-relexec'), nome = el ? codigoDe(el.getAttribute('aria-label')) : null;
    if (relatorio && relatorio.nome !== nome) fimDoRelatorio();
    if (nome && !relatorio) relatorio = { nome, em: Date.now(), usos: new Set(), de: atual };
}
function fimDoRelatorio(continua) {
    if (!relatorio) return;
    const { nome, em, usos, de } = relatorio;
    guardar({ c: 'nav.painel', t: 'rel.' + (RELATORIOS.has(nome) ? nome : 'outro'), s: Math.round((Date.now() - em) / 1000), usos: [...usos], ...(de ? { de } : {}) });
    relatorio = continua ? { nome, em: Date.now(), usos: new Set(['continua']), de } : null;
}
const saiuDireto = (nome, saida) => guardar({ c: 'nav.painel', t: 'rel.' + nome, usos: [saida], ...(atual ? { de: atual } : {}) });
function usoDoRelatorio(alvo) {
    const folha = alvo.closest('#rz-sheet, #rz-sheet-2');
    if (relatorio && folha) {
        const b = alvo.closest('button, .rz-row'); if (!b || b.classList.contains('rz-x')) return;
        const t = tituloDoPainel(folha), texto = b.textContent;
        if (t === 'Compartilhar') relatorio.usos.add(/planilha/i.test(texto) ? 'planilha' : 'compartilhar');
        else if (filtroAberto && (b.dataset.rzI || b.id === 'rz-sheet-salvar')) { relatorio.usos.add(filtroAberto); if (t !== 'Filtrar') filtroAberto = null; }
        return;
    }
    const b = alvo.closest('#rz-relexec [data-rx], #rz-relexec [data-ra], #rz-relexec [data-rf], #rz-relexec [data-cad]');
    if (relatorio && b) {
        const a = b.dataset.rx || b.dataset.ra || b.dataset.rf || b.dataset.cad;
        filtroAberto = FILTROS[a] || null;
        if (a === 'pdf' || a === 'planilha' || a === 'valores') relatorio.usos.add(a);
        // sem planilha, o Compartilhar envia direto; com ela, abre a escolha
        if (a === 'compartilhar') { const r = relatorio; setTimeout(() => { if (tituloDoPainel(document.getElementById('rz-sheet')) !== 'Compartilhar' || !visivelVeu()) r.usos.add(a); }, 300); }
        if (a === 'pessoa') relatorio.usos.add('pessoa'); // toque tira a pessoa escolhida, sem abrir lista
        return;
    }
    if (alvo.closest('#rz-relexec [data-cad-f], #rz-relexec [data-ra-f]')) { relatorio?.usos.add('situacao'); return; }
    // estes baixam o arquivo sem abrir tela
    const linha = alvo.closest('[data-rel]:not(.rz-off)') || (folha && tituloDoPainel(folha) === 'Exportar' && alvo.closest('[data-rz-i]'));
    if (linha && /^\s*Resultados analítico/.test(linha.textContent)) saiuDireto('resultados_analitico', 'pdf');
    else if (folha && tituloDoPainel(folha) === 'Distribuição aos sócios' && alvo.closest('[data-rz-i]')) saiuDireto('distribuicao_aos_socios', 'pdf');
    else if (alvo.closest('[data-ft-lote="csv"]')) saiuDireto('lista_do_financeiro', 'planilha');
}
const visivelVeu = () => document.getElementById('rz-veil')?.classList.contains('rz-on');

const fimDoFormulario = (t, em, resultado) => guardar({ c: 'nav.painel', t, resultado, s: Math.round((Date.now() - em) / 1000), ...(atual ? { de: atual } : {}) });

// Todo formulário do app abre por abrirSheetForm. O módulo entra no meio só para saber como terminou: não lê campo nenhum.
function acompanharFormularios() {
    const original = window.abrirSheetForm;
    if (typeof original !== 'function' || original.rzAcompanhado) return;
    const nova = function (opcoes = {}) {
        const slug = codigoDe(opcoes.titulo);
        const t = 'form.' + (FORMULARIOS.has(slug) ? slug : 'outro');
        if (opcoes.semRodape || typeof opcoes.aoSalvar !== 'function') {
            if (t !== 'form.outro') emForm = String(opcoes.titulo || '').trim();
            if (t !== 'form.outro') guardar({ c: 'nav.painel', t, ...(atual ? { de: atual } : {}) });
            return original.call(this, opcoes);
        }
        const em = Date.now(), anterior = emForm;
        emForm = String(opcoes.titulo || '').trim();
        let fim = 'desistiu', enviado = false;
        const terminar = () => { if (!enviado) { enviado = true; emForm = anterior; fimDoFormulario(t, em, fim); } };
        return original.call(this, {
            ...opcoes,
            aoSalvar: async (corpo) => {
                try {
                    const r = await opcoes.aoSalvar(corpo);
                    if (r !== false) { fim = 'gravou'; terminar(); }
                    return r;
                } catch (e) { fim = 'erro'; throw e; }
            },
            aoFechar: (...a) => { terminar(); return opcoes.aoFechar?.(...a); },
        });
    };
    nova.rzAcompanhado = true;
    window.abrirSheetForm = nova;
}

// Tipo, sistema, modelo e navegador. O iPhone não diz o modelo. Nada aqui identifica o aparelho sozinho.
const aparelho = (() => {
    const u = navigator.userAgent || '', d = navigator.userAgentData;
    const ipad = /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1), android = /Android/.test(u);
    const a = {
        tipo: ipad || (android && !/Mobile/.test(u)) ? 'tablet' : /iPhone|Android|Mobile/.test(u) ? 'celular' : 'computador',
        sistema: ipad ? 'iPadOS' : /iPhone|iPod/.test(u) ? 'iOS' : android ? 'Android' : /Windows/.test(u) ? 'Windows' : /Macintosh/.test(u) ? 'macOS' : /CrOS/.test(u) ? 'ChromeOS' : 'Linux',
        navegador: /Edg(iOS|A)?\//.test(u) ? 'Edge' : /SamsungBrowser/.test(u) ? 'Samsung Internet' : /OPR\//.test(u) ? 'Opera' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /Chrome|CriOS/.test(u) ? 'Chrome' : 'Safari',
        instalado: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
    };
    d?.getHighEntropyValues?.(['model', 'platformVersion']).then((h) => {
        const modelo = String(h.model || '').replace(/[^A-Za-z0-9 ()+/._-]/g, '').trim().slice(0, 32);
        if (modelo && modelo !== 'K') a.modelo = /^SM-/.test(modelo) ? 'Samsung ' + modelo : modelo;
        const v = parseInt(h.platformVersion, 10);
        if (a.sistema === 'Windows' && v > 0) a.sistema = v >= 13 ? 'Windows 11' : 'Windows 10';
    }).catch(() => {});
    return a;
})();

async function enviar() {
    clearTimeout(timer); timer = null;
    if (enviando || !fila.length || !banco()) return;
    enviando = true;
    const lote = fila; fila = [];
    try {
        for (const cli of new Set(lote.map(x => x.cli))) {
            const p_eventos = lote.filter(x => x.cli === cli).map(x => ({ ...x.ev, ...(x.ev.ap ? { ap: aparelho } : {}), ha: Math.round((Date.now() - x.em) / 1000) }));
            const { error } = await banco().rpc('fn_log_navegar', { p_cliente_id: cli, p_eventos });
            if (error) console.warn('[navegacao]', error.message); // lote perdido de propósito: registro não pode atrapalhar o uso
        }
    } catch (e) { console.warn('[navegacao]', e?.message || e); }
    enviando = false;
}

// a tela pode terminar de abrir depois do toque (ficha que busca dado): confere duas vezes
const depois = () => { setTimeout(conferir, 350); setTimeout(conferir, 1500); };

document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    via = caminho(e.target);
    usoDoRelatorio(e.target);
    const i = explicacao(e.target);
    const grupo = e.target.closest('[data-mb-tipo]')?.dataset.mbTipo;
    if (grupo && CODIGO.test('grupo.' + grupo)) guardar({ c: 'nav.painel', t: 'grupo.' + grupo, ...(atual ? { de: atual } : {}) });
    if (i) guardar({ c: 'ajuda.abrir', t: i, ...(atual ? { de: atual } : {}) });
    depois();
}, true);
document.addEventListener('pointerup', () => { if (painelAberto) depois(); }, true); // painel fechado arrastando não gera toque
window.addEventListener('popstate', () => { via = 'voltar'; depois(); });
window.addEventListener('cofre:recarregar-eventos', () => { if (pesagem) pesagem.gravou = true; });
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { escondidoEm = Date.now(); fimDoPainel(); fimDoRelatorio(true); painelAberto = null; enviar(); }
    else if (escondidoEm) { conferir(); escondidoMs += Date.now() - escondidoEm; if (relatorio) relatorio.em = Date.now(); escondidoEm = 0; }
});
acompanharFormularios();
new MutationObserver(conferirRelatorio).observe(document.body, { childList: true }); // o relatório entra e sai direto no body
conferir();
