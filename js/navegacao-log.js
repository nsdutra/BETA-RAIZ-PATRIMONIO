// ============================================================================
// navegacao-log.js — Raiz Patrimônio · registro de navegação (telas, painéis e explicações abertas)
// Versão: 1.1.0 · 31/12/2026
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

export const VERSAO = '1.1.0';

const PAINEIS = { 'Raiz IA': 'raiz_ia', 'Importar com IA': 'importar_ia', 'Suporte': 'suporte', 'Buscar': 'busca' };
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

let fila = [], atual = null, bemAtual = null, pesagem = null, painelEm = 0, dePainel = null, ultimo = {}, desde = 0, escondidoMs = 0, escondidoEm = 0, painelAberto = null, via = 'abertura', timer = null, enviando = false;

// a empresa e o cliente do banco vivem no script clássico do index; fora dele (outra página) o módulo não faz nada
const empresa = () => { try { return CLIENTE_ID_SUPABASE; } catch (_) { return null; } };
const banco = () => { try { return dbAuth; } catch (_) { return null; } };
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
    return PAINEIS[s.querySelector('.rz-sh-h h3')?.textContent.trim()] || 'outro';
}

// de onde saiu o toque
function caminho(alvo) {
    if (alvo.closest('#bottom-nav-bar')) return 'rodape';
    if (alvo.closest('.rz-voltar-global, .rz-back, .rz-voltar')) return 'voltar';
    if (alvo.closest('#rz-sheet, #rz-sheet-2')) {
        const p = painelDaVez();
        return p === 'menu_conta' ? 'menu' : p && p !== 'outro' ? p : 'painel';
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
    const p = painelDaVez();
    if (p === 'form.lancar_pesagem') pesagem ??= { em: Date.now(), gravou: false };
    if (p !== painelAberto) { fimDoPainel(); painelEm = Date.now(); }
    if (pesagem && p !== 'form.lancar_pesagem') { fimDoFormulario('form.lancar_pesagem', pesagem.em, pesagem.gravou ? 'gravou' : 'desistiu'); pesagem = null; }
    painelAberto = p;
    dePainel = p ? dePainel || atual : null;
}

// o painel é registrado quando fecha, com o tempo que ficou aberto
function fimDoPainel() {
    if (painelAberto && painelAberto !== 'outro' && painelAberto !== 'form.lancar_pesagem') guardar({ c: 'nav.painel', t: painelAberto, s: Math.round((Date.now() - painelEm) / 1000), ...(dePainel ? { de: dePainel } : {}) });
    dePainel = null;
}

const fimDoFormulario = (t, em, resultado) => guardar({ c: 'nav.painel', t, resultado, s: Math.round((Date.now() - em) / 1000), ...(atual ? { de: atual } : {}) });

// Todo formulário do app abre por abrirSheetForm. O módulo entra no meio só para saber como terminou: não lê campo nenhum.
function acompanharFormularios() {
    const original = window.abrirSheetForm;
    if (typeof original !== 'function' || original.rzAcompanhado) return;
    const nova = function (opcoes = {}) {
        const slug = String(opcoes.titulo || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
        const t = 'form.' + (FORMULARIOS.has(slug) ? slug : 'outro');
        if (opcoes.semRodape || typeof opcoes.aoSalvar !== 'function') {
            if (t !== 'form.outro') guardar({ c: 'nav.painel', t, ...(atual ? { de: atual } : {}) });
            return original.call(this, opcoes);
        }
        const em = Date.now();
        let fim = 'desistiu', enviado = false;
        const terminar = () => { if (!enviado) { enviado = true; fimDoFormulario(t, em, fim); } };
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
    if (document.visibilityState === 'hidden') { escondidoEm = Date.now(); fimDoPainel(); painelAberto = null; enviar(); }
    else if (escondidoEm) { conferir(); escondidoMs += Date.now() - escondidoEm; escondidoEm = 0; }
});
acompanharFormularios();
conferir();
