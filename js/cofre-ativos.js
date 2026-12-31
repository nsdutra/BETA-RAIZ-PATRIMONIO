// ============================================================================
// cofre-ativos.js — Raiz Patrimônio · Cofre de Documentos
// Versão: 1.204.0 · 31/12/2026
//
// v1.204.0 (31/12/2026, sessão 20261231-1605-jornada-fase3, demanda f1f72c3b; de acordo do Nicola 31/12 16:05) — a edição da ficha registra
// quais campos mudaram, só o nome do campo, nunca o valor; campo de saúde sai como "saude". Versão anterior: 1.203.0.
//
// v1.203.0 (31/12/2026, sessão 20261231-1200-app-lento, demanda 66aff76c; de acordo do Nicola 31/12 11:56) — tocar várias vezes no mesmo bem
// abre a ficha uma vez só. Os toques ficavam presos esperando o catálogo de tipos e saíam juntos: 7 fichas iguais no mesmo segundo, que
// ocuparam todas as conexões com o banco. O catálogo também é buscado uma vez só, e a linha tocada fica esmaecida até a ficha abrir.
// Versão anterior: 1.202.0.
//
// v1.202.0 (31/12/2026, sessão 20261231-1150-compartilhar, demanda 8cf999ac; PLANO_EXECUCAO_COMPARTILHAR_BENS_RAIZ v1.1.0, de acordo do Nicola 31/12 11:50)
// — Compartilhar aparece na ficha de imóvel, terreno, veículo e máquina, em qualquer uso ou situação; cada foto ganha ⋮ com Mostrar ao compartilhar e Remover foto
// (tirar a foto tira também a cópia aberta). Versão anterior: 1.201.0.
//
// v1.201.0 (31/12/2026, sessão 20261231-0050-sucessao-rollback, demanda a71aac2c; pedido do Nicola 31/12 00:07: suspender a sucessão e
// desfazer vínculos e regimes) — sai da ficha da pessoa a seção de casamento, cônjuge e filhos da 1.200.0. Versão anterior: 1.200.0.
//
// v1.200.0 (30/12/2026, sessão 20261230-1350-familia-a2, demanda a71aac2c; FICHA_A2_RELACOES_FAMILIA_RAIZ v1.1.0, de acordo do Nicola 30/12 13:39)
// — a ficha da pessoa mostra casamento, cônjuge e filhos, abaixo da pessoa do cadastro (módulo js/pessoa-relacoes.js). Versão anterior: 1.199.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.199.0 … v1.199.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.204.0'; // v-check: lido por ⚙️ › Conta › Versões — manter igual ao header
import { estado } from './cofre-estado.js';
import { rzCalendario, rzCalItemDaAgenda } from './nucleo/calendario.js'; // v1.152.0 — calendário único (DS §6.3)
import { carregarBiblioteca } from './nucleo/bibliotecas.js'; // bibliotecas pesadas, sob demanda (dem 6b11c602)
import * as api from './cofre-api.js';
import { mostrarToast, erroInline, refrescarIcones, alternarToggle, abrirModal, fecharModal, modalGenerico, perguntar, avisarComDesfazer, escolher } from './cofre-ui.js';
import { mudarTela } from './cofre-navegacao.js';
import {
    escapeHtml, formatarDataBR, diasAte, chipVencimento, mascarar,
    rotuloTipoAtivo, iconeAtivo, validarCamposAtivo,
    obterCamposPorTipo, listarTiposPorCategoria, inicializarCatalogoTiposAtivo, tipoDoCatalogo, categoriasDoRamo, blocosDoFormulario,
    tiposDoCatalogo as _catalogoAtivoTiposLista, iconeDoAtivo, iconeHtmlDoAtivo } from './cofre-validacoes.js';
import { montarControlesAtivo, aplicarMotorNoChipControles, reiniciarChipControlesDoMotor } from './cofre-controles.js';
import { montarPagamentoNoCard, abrirFormaPagamento, formaPagamentoLiberada, CODIGO_FORMA } from './ativo-forma-pagamento.js'; // dem fd3898f7
// E6.2 — retorno usado de forma síncrona em salvarAtivo/salvarEdicaoAtivo
// (lerBlocoEndereco), por isso import estático (ver nota em technical-
// learnings: bridge window[nome] só serve fire-and-forget).
import { renderizarBlocoEndereco, lerBlocoEndereco } from './comum-endereco.js';
// v1.59.0 (Fase 1 do wrapper de escrita, demanda de arquitetura discutida
// em sessão anterior) — emitirEscrita() é o evento padrão pra "algo mudou
// que módulos DE FORA do Cofre podem precisar saber" (cofre:recarregar-
// ativos continua existindo do jeito que está, só serve o Cofre por
// dentro). Piloto único desta entrega: salvarEdicaoAtivo() (ver
// changelog do topo do arquivo).
import { emitirEscrita, aoEscrever } from './raiz-eventos.js';
import { rzEditarDivisao, rzAviso } from './raiz-ui.js'; // v1.76.0 — editor único de divisão; v1.170.0 — rzAviso (card Valor do bem)
import { colunasSvg, legendaColunas, unidadeColunas, valorNaUnidade } from './nucleo/colunas.js'; // v1.170.0 — colunas comuns (REGRAS §18.1)
import { rzMostrarBloqueio, recarregarFuncionalidadesLiberadas } from './comum-licenca.js'; // v1.62.0 — porta de licença

// E6.2 — único critério usado em todo o arquivo pra decidir se um ativo
// "imóvel" é avulso (sem tabela imoveis por trás) ou vinculado. Função só
// pra não repetir a mesma condição em 4 lugares (criar/editar/salvar/ficha).
// v2.0.0-front (E5) — 'imovel' virou 'imovel_predial' na migração da
// E4.2 fatia B.
// E15.2 (15/09/2026) — CORRIGIDO: o comentário antigo aqui dizia que
// "terreno/fazenda (imovel_territorial) nunca passaram pela tabela
// imoveis" — falso, achado ao investigar a DE_PARA_IMOVEIS_ATIVOS: 6 dos
// 104 ativos vinculados são imovel_territorial (foram cadastrados como
// "imóvel" genérico e a fatia A da E4.2 os reclassificou certo). As duas
// categorias entram na checagem agora.
// v1.130.0 (item 61) — coluna da direita da linha da lista: o valor (na coluna da soma da faixa do ramo) e, embaixo, o chip
// v1.133.0 (demanda ce8b1820, Nicola 20/10 09:07 e 11:06: "padrão diferente e desalinhado… o máximo possível no padrão e à
// direita"; "deixe no formato reduzido"; "o valor alinhado na altura do nome") — o valor sai no MESMO formato compacto da faixa
// do ramo e do total do grupo (R$ 5,0 mi · R$ 420 mil), com o exato no title; o aluguel (/mês) sobe para esta coluna, abaixo do
// valor, inteiro; sem valor cadastrado (e o ativo não é vida), "Sem valor" em cinza no lugar, para o vazio não parecer falha da tela.
// A coluna fica no alto da linha, na altura do nome (CSS #ativos-lista .rz-rt, index).
function valorCompactoLinha(v) {
    const n = Number(v || 0);
    if (Math.abs(n) >= 1000 && typeof window.formatarValorCompacto === 'function') return window.formatarValorCompacto(n);
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0 });
}
function colunaDireitaLinha(valorFmt, chip, extra) {
    if (!valorFmt && !chip && !extra) return '';
    const vb = !valorFmt ? ''
        : valorFmt.vazio ? `<small class="rz-rt-vazio">${escapeHtml(valorFmt.curto)}</small>`
        : `<b class="rz-rt-v" title="${escapeHtml(valorFmt.exato || '')}">${escapeHtml(valorFmt.curto)}</b>`;
    const ex = extra ? `<small class="rz-rt-x rz-rt-al" title="${escapeHtml(extra.exato || '')}">${escapeHtml(extra.curto)}</small>` : '';
    return `<div class="rz-rt">${vb}${ex}${chip ? chip.html : ''}</div>`;
}
// Nome do item de controle para a linha do alerta: sem " — <nome do ativo>" no fim e sem o que vem depois de " — "
// (o título gravado costuma ser "IPTU — Av. Faria Lima, 3000"). Só na tela.
function nomeCurtoDoItem(item, ativo) {
    let t = String(item?.titulo || '').trim();
    const fim = ativo?.nome_exibicao ? ' — ' + ativo.nome_exibicao : '';
    if (fim && t.endsWith(fim) && t.length > fim.length) t = t.slice(0, -fim.length);
    const k = t.indexOf(' — ');
    return k > 0 ? t.slice(0, k) : t;
}
function ehCategoriaImovel(tipo) {
    return tipo === 'imovel_predial' || tipo === 'imovel_territorial';
}

// v1.128.0 (item 52) — tipos de ativo que recebem contrato pelo catálogo (além dos imóveis): os ligados a um modelo com
// acordo 'contrato' (ex.: gleba e talhão → Arrendamento rural). Lido uma vez; falha = só imóvel, como antes.
let _tiposComContrato = null;
async function carregarTiposComContrato() {
    if (_tiposComContrato) return _tiposComContrato;
    try {
        const { data: mods } = await api.dbAuth.from('operacao_modelos').select('codigo').eq('acordo', 'contrato');
        const cods = (mods || []).map(m => m.codigo);
        const { data: omt } = cods.length ? await api.dbAuth.from('operacao_modelo_tipos').select('tipo').in('modelo', cods).eq('permite_uso', true) : { data: [] };
        _tiposComContrato = new Set((omt || []).map(x => x.tipo));
    } catch (e) { console.warn('[cofre-ativos] tipos com contrato:', e?.message || e); return new Set(); }
    return _tiposComContrato;
}
function aceitaContrato(a) {
    if (!a) return false;
    if (ehCategoriaImovel(a.tipo_ativo)) return true;
    const cod = tipoDoCatalogo(a.tipo_detalhe_id)?.codigo;
    return !!(cod && _tiposComContrato && _tiposComContrato.has(cod));
}

// Vinculado a uma linha real de `imoveis` — write-target dos blocos de
// endereço/imóvel vira `imoveis` (api.atualizarImovel), não cofre_ativos
// direto: a vitrine pública lê `imoveis` sem login (RLS ativa), tem que
// continuar a fonte de verdade até a E15.3 migrar isso.
function ehImovelVinculado(entidadeOrigemTipo) {
    return entidadeOrigemTipo === 'imovel';
}

function ehImovelAvulso(tipo, entidadeOrigemTipo) {
    return ehCategoriaImovel(tipo) && !ehImovelVinculado(entidadeOrigemTipo);
}

let ativoAtualId = null;
let _catalogoTiposAtivoCarregado = false;
let _empreendimentosCache = null; // E15.2 — lista pro seletor, invalidada ao criar um novo
// Entrega R.4 — última sugestão de revisão de valor carregada pelo card
// (montarFinanceiroAtivo); as 3 ações do card (abrirRevisarValor,
// manterValorRevisao, adiarRevisaoValor) leem daqui, sem 2ª consulta.
let revisaoValorAtual = null;

// E5 — busca o catálogo (ativo_tipos + ativo_tipos_campos) uma vez por
// sessão. Falha não trava nada: obterCamposPorTipo/listarTiposPorCategoria
// já degradam sozinhas (fallback hardcoded / seletor de tipo específico
// vazio) — só loga e tenta de novo na próxima chamada.
let _catalogoEmCurso = null; // v1.203.0 — quem chega durante a busca espera a mesma
function garantirCatalogoTiposAtivo() {
    if (_catalogoTiposAtivoCarregado) return Promise.resolve();
    if (!_catalogoEmCurso) _catalogoEmCurso = buscarCatalogoTiposAtivo().finally(() => { _catalogoEmCurso = null; });
    return _catalogoEmCurso;
}
async function buscarCatalogoTiposAtivo() {
    if (!estado.clienteId) return; // empresa ainda não escolhida: a próxima chamada busca
    try {
        const catalogo = await api.listarTiposAtivo(estado.clienteId);
        inicializarCatalogoTiposAtivo(catalogo);
        _catalogoTiposAtivoCarregado = true;
    } catch (e) {
        console.error('Catálogo de tipos de ativo indisponível — usando os campos padrão.', e);
    }
}

// E15.2 — mesma ideia, pro seletor de empreendimento. Falha = lista
// vazia (só "— nenhum —" / "+ Novo"), não trava o form.
async function garantirEmpreendimentos() {
    if (_empreendimentosCache !== null) return _empreendimentosCache;
    try {
        _empreendimentosCache = await api.listarEmpreendimentos(estado.clienteId);
    } catch (e) {
        console.error('Lista de empreendimentos indisponível.', e);
        _empreendimentosCache = [];
    }
    return _empreendimentosCache;
}

// ============================================================================
// LISTA (tela Ativos)
// ============================================================================
// F2.4 — as 8 categorias do formulário de ativo (fonte única: seletor #at-tipo e chips de convite).
const CATEGORIAS_ATIVO = ['imovel_predial', 'imovel_territorial', 'agro', 'pecuaria', 'maquina', 'veiculo', 'embarcacao', 'aeronave', 'vida', 'bem_valor', 'outro']; // v1.115.0: agro e pecuaria; v1.199.0: maquina
// Valores antigos de tipo_ativo → categoria atual (mesma ponte de rotuloTipoAtivo).
const CATEGORIA_POR_TIPO = { imovel: 'imovel_predial', terreno: 'imovel_territorial', veiculo_blindado: 'veiculo', vida_protecao: 'vida', obra_arte: 'bem_valor', colecao_bem_valor: 'bem_valor' };
// Rótulo curto do chip de convite (sem "Outro": convite genérico não convida a nada).
const ROTULO_CONVITE = { imovel_predial: 'Imóvel', imovel_territorial: 'Terreno', veiculo: 'Veículo', embarcacao: 'Embarcação', aeronave: 'Aeronave', vida: 'Vida e proteção', bem_valor: 'Obra e bem de valor' };
function categoriaDoAtivo(tipo) { return CATEGORIA_POR_TIPO[tipo] || tipo; }

// F2.4 — convite: abre "Novo ativo" já com a categoria escolhida.
export async function abrirFormAtivoComCategoria(categoria) {
    await abrirFormAtivo();
    const sel = document.getElementById('at-tipo');
    if (sel && CATEGORIAS_ATIVO.includes(categoria)) { sel.value = categoria; aoMudarTipoAtivo(); }
}
// Convite de categoria vazia: a mesma escolha do vazio — Raiz IA primeiro, formulário depois.
// Sem as folhas do app (cofre.html avulso) vai direto ao formulário. (dem b8602a3a)
function abrirConviteCategoria(cat) {
    const rot = ROTULO_CONVITE[cat] || 'bem';
    if (typeof window.abrirSheetAcoes !== 'function') { abrirFormAtivoComCategoria(cat); return; }
    window.abrirSheetAcoes({ titulo: `Cadastrar ${rot.toLowerCase()}`, sub: 'Como você quer cadastrar?', acoes: [
        { icone: 'sparkles', tipo: 'ia', titulo: 'Enviar documento', codigo: 'cofre.analisar_ia', sub: 'Foto ou arquivo', aoTocar: () => window.dispatchEvent(new CustomEvent('cofre:abrir-upload-home')) },
        { icone: 'plus', titulo: 'Preencher na mão', codigo: 'cofre.ativos.criar', sub: `Formulário já em ${rot}`, aoTocar: () => abrirFormAtivoComCategoria(cat) },
    ]});
}
if (typeof window !== 'undefined') window.__rzConviteAtivo = (cat) => abrirConviteCategoria(cat);

// F2.4 — pior severidade entre os alertas do Motor ligados a ativos (ponto do chip "Com alerta").
function piorSeveridadeAtivos() {
    try {
        const fonte = (typeof alertasVisiveisTodos !== 'undefined' && alertasVisiveisTodos && alertasVisiveisTodos.length) ? alertasVisiveisTodos
            : ((typeof geralVisiveisTodos !== 'undefined' && geralVisiveisTodos) || []);
        const deAtivo = fonte.filter(r => r.detalhe?.ativo_id || r.entidade_tipo === 'ativo');
        if (deAtivo.some(r => r.severidade === 'critico')) return 'rz-bad';
    } catch (_) { /* sem Motor (cofre.html) */ }
    return 'rz-warn';
}

export function popularSelectTipoAtivo() {
    const sel = document.getElementById('at-tipo');
    if (!sel) return;
    // v1.85.0 (F21) — refeito a cada abertura: só as categorias com tipo no ramo da lente (todas em Todo o patrimônio)
    const doRamo = categoriasDoRamo(ramoDaLente());
    let lista = doRamo ? CATEGORIAS_ATIVO.filter(c => doRamo.includes(c)) : CATEGORIAS_ATIVO;
    // v1.102.0 (usos fatia 3) — subativo: só as categorias que têm tipo que pode ser subativo (catálogo, pode_ser_subativo)
    // v1.107.0 (fatia 3b, D3b-1) — e do ramo do principal; o seletor de categoria some (um seletor só, o do tipo)
    if (subativoDe) lista = [...new Set(tiposSubativoPermitidos().map(t => t.categoria))];
    sel.closest('.rz-f')?.classList.toggle('hidden', !!subativoDe);
    const atual = sel.value;
    sel.innerHTML = (lista.length ? lista : CATEGORIAS_ATIVO).map(t => `<option value="${t}">${rotuloTipoAtivo(t)}</option>`).join('');
    if (atual && lista.includes(atual)) sel.value = atual;
    return;
    // v2.0.0-front (E5) — as 8 categorias macro (E4.1), não mais os 10
    // valores específicos antigos. O tipo específico (Apartamento, Carro
    // blindado...) vira o 2º seletor, #at-tipo-detalhe, populado por
    // categoria via atualizarSelectTipoDetalhe().
    sel.innerHTML = CATEGORIAS_ATIVO // F2.4 — mesma lista dos chips de convite
        .map(t => `<option value="${t}">${rotuloTipoAtivo(t)}</option>`).join('');
}

// E5 — popula o 2º seletor (tipo específico dentro da categoria
// escolhida) a partir do catálogo. Sem catálogo carregado ainda, ou
// categoria sem tipo cadastrado: esconde o seletor — form funciona igual
// a antes da E5, sem esse nível de detalhe.
function atualizarSelectTipoDetalhe(categoria, prefixoId, valorAtualId = null) {
    const sel = document.getElementById(`${prefixoId}tipo-detalhe`);
    const wrap = document.getElementById(`${prefixoId}tipo-detalhe-wrapper`);
    if (!sel || !wrap) return;
    // v1.85.0 (F21) — no novo ativo (sem valor atual), só os tipos do ramo da lente e de ramo já ativo
    if (prefixoId === 'at-' && subativoDe) { // v1.107.0 (fatia 3b) — todos os tipos permitidos num seletor só
        const atual = sel.value;
        const tipos = tiposSubativoPermitidos();
        wrap.classList.remove('hidden');
        const rot = wrap.querySelector('label'); if (rot) rot.textContent = 'Tipo';
        // v1.199.0 — separados pelo segmento do catálogo (Áreas, Rebanhos, Máquinas e equipamentos…) quando há mais de um
        const grupos = new Map();
        tipos.forEach(t => { const g = tipoDoCatalogo(t.id)?.segmento || 'Outros'; if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push(t); });
        const opcao = (t) => `<option value="${t.id}" data-categoria="${t.categoria}">${escapeHtml(t.nome)}</option>`;
        sel.innerHTML = grupos.size > 1 ? [...grupos].map(([g, l]) => `<optgroup label="${escapeHtml(g)}">${l.map(opcao).join('')}</optgroup>`).join('') : tipos.map(opcao).join('');
        if (atual && tipos.some(t => t.id === atual)) sel.value = atual;
        const selCat = document.getElementById('at-tipo');
        const cat = sel.selectedOptions[0]?.dataset.categoria;
        if (selCat && cat && selCat.value !== cat) selCat.value = cat;
        return;
    }
    const rotDet = wrap.querySelector('label'); if (rotDet && prefixoId === 'at-') rotDet.textContent = 'Tipo específico';
    const tipos = listarTiposPorCategoria(categoria, valorAtualId ? null : { ramo: ramoDaLente() });
    wrap.classList.toggle('hidden', tipos.length === 0);
    sel.innerHTML = tipos.map(t => `<option value="${t.id}"${t.id === valorAtualId ? ' selected' : ''}>${escapeHtml(t.nome)}</option>`).join('');
}

// v1.102.0 (usos fatia 3) — Unidade e Área pedem "nova/cadastrada"; Integrante e o genérico, "novo/cadastrado"
const femSubativo = (singular) => /^(unidade|área|area)$/i.test(String(singular || '').trim());
// v1.107.0 (fatia 3b, D3b-1) — tipos que podem ser unidade, área ou integrante DESTE principal: pode_ser_subativo e do
// mesmo ramo (Agro e Pecuária juntos). O banco confere a mesma regra (fn_trg_ativo_principal).
const grupoRamo = (r) => (r === 'agro' || r === 'pecuaria') ? 'agro' : (r || '');
// v1.168.0 (ficha tipo em mais de um ramo) — vale se algum ramo do tipo do subativo (principal ou extra) é um dos ramos do principal
// (o ramo do bem e os do tipo dele): Talhão e Casa dentro de um Sítio; Trator numa Kitnet não. Mesma regra de fn_trg_ativo_principal.
const ramosDoTipo = (t) => (t ? [t.ramo, ...(t.ramos_extra || [])].filter(Boolean) : []);
function podeSerSubativoDe(tipoId, ramoPrincipal, tipoPrincipalId) {
    const t = tipoDoCatalogo(tipoId);
    if (!(t && t.pode_ser_subativo)) return false;
    const alvo = new Set([ramoPrincipal, ...ramosDoTipo(tipoDoCatalogo(tipoPrincipalId))].filter(Boolean).map(grupoRamo));
    return ramosDoTipo(t).some(r => alvo.has(grupoRamo(r)));
}
// v1.199.0 — fazenda, sítio e afins recebem áreas, máquinas e rebanhos: o nome na tela diz os três
const ehRural = (a) => grupoRamo(a?.ramo) === 'agro';
const nomeDoSub = (a, e) => a.tipo_ativo === 'maquina' ? 'Máquina' : (ehRural(a) && ehLoteDeAnimais(a)) ? 'Lote' : (e.singular || 'Subativo');
const ehLoteDeAnimais = (a) => a.tipo_ativo === 'pecuaria' && (tipoDoCatalogo(a.tipo_detalhe_id)?.modo_membro || 'nenhum') !== 'nenhum';
// máquina e rebanho têm valor próprio, fora do preço da terra: dentro da fazenda o valor fica e soma (mesma regra de fn_trg_ativo_principal)
const temValorProprio = (a) => a.tipo_ativo === 'maquina' || ehLoteDeAnimais(a);
function tiposSubativoPermitidos() {
    const ramo = subativoDe?.ramo;
    const tipoPrincipal = subativoDe ? (estado.ativos.find(x => x.id === subativoDe.id) || {}).tipo_detalhe_id : null;
    return CATEGORIAS_ATIVO.flatMap(c => listarTiposPorCategoria(c).map(t => ({ ...t, categoria: c })))
        .filter(t => podeSerSubativoDe(t.id, ramo, tipoPrincipal));
}

// E15.2 ("A2") — campos que a DE_PARA_IMOVEIS_ATIVOS Fase 1/2 promoveu
// pra coluna própria de cofre_ativos + empreendimento_id — NÃO são campo
// de dados_especificos, por isso não passam por obterCamposPorTipo; têm
// renderização própria, mesmo espírito do bloco de endereço.
//
// Achado no teste real do Nicola (16/09/2026): empreendimento e valor de
// referência valem pra QUALQUER ativo (Fase 1 sempre foi desenhada
// assim), não só imóvel — viraram bloco PRÓPRIO, universal, separado do
// resto (área/finalidade/situação/observação — esses sim continuam só
// categoria imóvel, não fazem sentido pra um carro).
const FINALIDADES_USO_ATIVO = [
    { v: 'uso_proprio', l: 'Uso próprio', comercial: false },
    { v: 'long_stay', l: 'Locação longa (long stay)', comercial: true },
    { v: 'short_stay', l: 'Locação curta (short stay)', comercial: true },
    { v: 'comodato', l: 'Comodato', comercial: false },
    { v: 'arrendamento', l: 'Arrendamento', comercial: true },
    { v: 'revenda', l: 'Revenda', comercial: true },
    { v: 'ocioso', l: 'Ocioso', comercial: false },
];
const SITUACOES_USO_ATIVO = [
    { v: 'disponivel', l: 'Disponível' }, { v: 'alugado', l: 'Alugado' }, { v: 'em_uso', l: 'Em uso' },
    { v: 'reservado', l: 'Reservado' }, { v: 'assinando', l: 'Assinando' }, { v: 'manutencao', l: 'Manutenção' }, { v: 'em_breve', l: 'Em breve' },
];

// v1.64.0 (demanda 43448a36) — finalidade de uso vale para TODO ativo.
function renderizarCampoFinalidadeUso(prefixo, v = {}) {
    const optSel = (val) => val === (v.finalidade_uso || '') ? ' selected' : '';
    return `
        <div class="rz-f">
            <label>Finalidade de uso</label>
            <select id="${prefixo}finalidade-uso" onchange="window.__ativoMudarFinalidadeUso('${prefixo}')">
                <option value=""${optSel('')}>— não informado —</option>
                ${FINALIDADES_USO_ATIVO.map(f => `<option value="${f.v}"${optSel(f.v)}>${f.l}</option>`).join('')}
            </select>
            <span class="rz-hint">Aluguel (long ou short stay), arrendamento e revenda contam como Renda; o resto, e o vazio, como Uso próprio.</span>
        </div>`;
}

// Universal — qualquer tipo de ativo.
function renderizarBlocoEmpreendimentoValor(prefixo, v = {}, empreendimentos = [], { comFinalidade = false, valorDasAplicacoes = false, semEmpreendimento = false } = {}) {
    return `
        <div class="rz-f${semEmpreendimento ? ' hidden' : ''}">
            <label>Empreendimento</label>
            <select id="${prefixo}empreendimento-id" onchange="window.__ativoMudarEmpreendimento('${prefixo}')">
                <option value="">— nenhum —</option>
                ${empreendimentos.map(e => `<option value="${e.id}"${e.id === v.empreendimento_id ? ' selected' : ''}>${escapeHtml(e.nome)}</option>`).join('')}
                <option value="__novo__">+ Novo empreendimento</option>
            </select>
            <input type="text" id="${prefixo}empreendimento-novo-nome" placeholder="Nome do empreendimento" class="hidden" style="margin-top:6px">
        </div>
        ${valorDasAplicacoes ? `<div class="rz-f">
            <label>Valor de referência (R$)</label>
            <input type="text" value="${v.valor_referencia != null ? fmtMoedaValor(v.valor_referencia) : '—'}" disabled>
            <small class="rz-desc">Soma das aplicações: muda sozinho a cada movimento ou valor atualizado.</small>
        </div>` /* v1.179.0 — conta de investimento: sem id, a leitura não grava o valor */ : `<div class="rz-f">
            <label>Valor de referência (R$)</label>
            <input type="number" step="0.01" id="${prefixo}valor-referencia" value="${v.valor_referencia ?? ''}">
        </div>`}
        ${renderizarCamposCompra(prefixo, v)}
        ${''/* Finalidade de uso vem do uso vigente (dem 091b87d4, 9404081c): fora do formulário */}
    `;
}

window.__ativoMudarEmpreendimento = function (prefixo) {
    const sel = document.getElementById(prefixo + 'empreendimento-id');
    const input = document.getElementById(prefixo + 'empreendimento-novo-nome');
    if (input) input.classList.toggle('hidden', sel?.value !== '__novo__');
};

// find-or-create do empreendimento "novo" (se escolhido) + leitura do
// valor. Async por causa do criarEmpreendimentoRapido.
async function lerBlocoEmpreendimentoValor(prefixo, clienteId) {
    const selEmp = document.getElementById(prefixo + 'empreendimento-id');
    let empreendimentoId = selEmp ? selEmp.value : '';
    if (empreendimentoId === '__novo__') {
        const nomeNovo = document.getElementById(prefixo + 'empreendimento-novo-nome')?.value.trim();
        empreendimentoId = nomeNovo ? (await api.criarEmpreendimentoRapido(clienteId, nomeNovo)).id : '';
        if (empreendimentoId) _empreendimentosCache = null; // a lista guardada não tem o novo: relê na próxima abertura (dem a4935151)
    }
    const valorEl = document.getElementById(prefixo + 'valor-referencia');
    const valorReferencia = valorEl?.value?.trim() ? parseFloat(valorEl.value.trim()) : null;
    const lido = { empreendimento_id: empreendimentoId || null };
    if (valorEl) { // v1.179.0 — sem o campo (conta de investimento), o valor não é lido nem gravado
        lido.valor_referencia = valorReferencia;
        lido.valor_referencia_em = valorReferencia !== null ? new Date().toISOString().slice(0, 10) : null;
    }
    // v1.64.0 — só existe aqui quando o ativo não é imóvel (imóvel lê em lerBlocoImovel).
    const selFinalidade = document.getElementById(prefixo + 'finalidade-uso');
    if (selFinalidade) lido.finalidade_uso = selFinalidade.value || null;
    return lido;
}

// ---- Compra e valor do bem (série ativo_valores, dem fd3898f7) ----------------------------------------------
// A compra é um fato único por bem; o valor de mercado é a série. Os dois moram em ativo_valores: a compra entra
// por fn_ativo_valor_registrar; cada mudança de valor de referência entra pelo gatilho do banco.
const FONTE_VALOR_ROTULO = { cadastro: 'Cadastro', edicao: 'Edição', revisao: 'Revisão anual', migracao: 'Valor inicial', importacao: 'Importação', ia: 'Raiz IA', aplicacoes: 'Soma das aplicações', fipe: 'Tabela FIPE', curva: 'Valor do rebanho' }; // v1.181.0 — fipe // v1.171.0 — aplicacoes (conta)
const fmtMoedaValor = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function renderizarCamposCompra(prefixo, v = {}) {
    // na edição (v.id), os campos são preenchidos depois de entrarem na tela
    if (v && v.id) preencherCamposCompra(prefixo, v.id);
    return `
        <div class="rz-f">
            <label for="${prefixo}compra-valor">Valor de compra (R$)</label>
            <input type="number" step="0.01" min="0" inputmode="decimal" id="${prefixo}compra-valor">
        </div>
        <div class="rz-f">
            <label for="${prefixo}compra-data">Data da compra</label>
            <input type="date" id="${prefixo}compra-data">
            <span class="rz-hint">Opcional. Vale para o valor do bem e o IR.</span>
        </div>`;
}

// Armadilha: o formulário pode entrar no DOM um pouco depois do HTML ser montado (sheet); tenta por até 1,5 s.
async function preencherCamposCompra(prefixo, ativoId) {
    let compra = null;
    try {
        const { data } = await api.dbAuth.from('ativo_valores').select('valor, data_base').eq('ativo_id', ativoId).eq('tipo', 'aquisicao').maybeSingle();
        compra = data || null;
    } catch (_) { return; }
    if (!compra) return;
    for (let i = 0; i < 15; i++) {
        const v = document.getElementById(prefixo + 'compra-valor');
        const d = document.getElementById(prefixo + 'compra-data');
        if (v && d) {
            if (!v.value) v.value = compra.valor;
            if (!d.value) d.value = compra.data_base;
            v.dataset.original = String(Number(compra.valor));
            d.dataset.original = compra.data_base;
            return;
        }
        await new Promise(r => setTimeout(r, 100));
    }
}

// null = campos não estão na tela; { erro } = preenchido pela metade ou data futura
function lerCamposCompra(prefixo) {
    const v = document.getElementById(prefixo + 'compra-valor');
    const d = document.getElementById(prefixo + 'compra-data');
    if (!v || !d) return null;
    const valor = v.value.trim() ? parseFloat(v.value.trim()) : null;
    const data = d.value || null;
    const lida = { valor, data, valorOriginal: v.dataset.original || '', dataOriginal: d.dataset.original || '' };
    if ((valor === null) !== (data === null)) lida.erro = 'Informe o valor e a data da compra, ou deixe os dois em branco.';
    else if (valor !== null && !(valor > 0)) lida.erro = 'O valor da compra precisa ser maior que zero.';
    else if (data && data > hojeLocalUso()) lida.erro = 'A data da compra não pode ser futura.';
    return lida;
}

// Grava a compra quando foi informada ou mudou. Não desfaz o cadastro se falhar. Compra nova oferece o lançamento.
async function gravarCompraSeInformada(a, lida) {
    if (!lida || lida.erro || lida.valor === null) return;
    const mudou = String(Number(lida.valor)) !== lida.valorOriginal || lida.data !== lida.dataOriginal;
    if (!mudou) return;
    const { data: r, error } = await api.dbAuth.rpc('fn_ativo_valor_registrar', {
        p_ativo_id: a.id, p_tipo: 'aquisicao', p_data_base: lida.data, p_valor: lida.valor,
        p_lancamento_id: null, p_observacao: null, p_canal: 'app',
    });
    if (error) { mostrarToast('Salvo, mas a compra não foi registrada: ' + (error.message || 'erro'), 'aviso'); return; }
    if (r?.acao === 'registrada') setTimeout(() => (formaPagamentoLiberada()
        ? abrirFormaPagamento(a, { aoConcluir: () => montarValorDoBem(a).catch(() => {}) })
        : oferecerLancamentoCompra(a, lida.valor, lida.data)), 400);
}

async function oferecerLancamentoCompra(a, valor, data) {
    if (typeof window.switchTab !== 'function' || typeof window.abrirNovaDespesa !== 'function') return;
    const ok = await perguntar({
        titulo: 'Lançar a compra no financeiro?',
        impacto: `Abre uma saída de ${fmtMoedaValor(valor)}, já como investimento, para entrar no relatório de investimentos. Bem comprado há muito tempo pode ficar sem lançamento.`,
        rotuloConfirmar: 'Lançar a compra', rotuloCancelar: 'Agora não', icone: 'arrow-up-right',
    });
    if (!ok) return;
    window.switchTab('tab-saidas');
    window.abrirNovaDespesa(a.id, {
        descricao: `Compra — ${a.nome_exibicao || ''}`.trim(),
        categoria: ehCategoriaImovel(a.tipo_ativo) ? undefined : 'invest_compra_bem',
        valor, vencimento: data,
    });
}

// Card "Valor do bem" no Resumo da ficha, logo abaixo de Dados do ativo
// v1.170.0 (I0, dem e5d269c2/fd3898f7) — colunas por mês ou por ano no padrão executivo (REGRAS §18.1, js/nucleo/colunas.js):
// valor no fim de cada período = último valor da série (compra ou mercado) com data até o fim dele; coluna sem valor novo no
// período é "estimado"; o valor atual é o destaque. Menos de 2 colunas com valor gravado: o card fica como antes, sem gráfico.
// O histórico (antes 6 linhas no card) vai para o ⋮ "Ver todos os valores". Sem projeção na I0 (imóvel não tem, D5).
const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const vbModoPorAtivo = new Map(); // escolha Mês | Ano da sessão, por ativo
function vbPeriodos(modo, hoje = new Date()) {
    const out = [];
    if (modo === 'ano') {
        for (let k = 4; k >= 0; k--) { const y = hoje.getFullYear() - k; out.push({ ini: `${y}-01-01`, fim: `${y}-12-31`, rotulo: String(y), longo: String(y) }); }
    } else {
        for (let k = 11; k >= 0; k--) {
            const d = new Date(hoje.getFullYear(), hoje.getMonth() - k, 1);
            const y = d.getFullYear(), m = d.getMonth();
            const ult = new Date(y, m + 1, 0).getDate();
            const mm = String(m + 1).padStart(2, '0');
            out.push({ ini: `${y}-${mm}-01`, fim: `${y}-${mm}-${String(ult).padStart(2, '0')}`, rotulo: MESES_CURTOS[m], longo: `${MESES_CURTOS[m]}/${y}` });
        }
    }
    return out;
}
// série em ordem de data → colunas do modo; descarta períodos antes do primeiro valor
export function vbSerie(linhas, modo) {
    const asc = [...linhas].sort((x, y) => String(x.data_base).localeCompare(String(y.data_base)) || String(x.criado_em).localeCompare(String(y.criado_em)));
    if (!asc.length) return [];
    const cols = [];
    for (const p of vbPeriodos(modo)) {
        let ultimo = null, gravado = false;
        for (const x of asc) { if (x.data_base <= p.fim) { ultimo = x; if (x.data_base >= p.ini) gravado = true; } }
        if (!ultimo) continue; // antes do primeiro valor do bem
        cols.push({ ...p, valor: Number(ultimo.valor), linha: ultimo, estado: gravado ? 'real' : 'est' });
    }
    return cols;
}
const vbGravados = (cols) => cols.filter(c => c.estado === 'real').length;
export function vbModoInicial(linhas) {
    const corte = vbPeriodos('mes')[0].ini;
    const recentes = linhas.filter(x => x.data_base >= corte).length;
    const pref = recentes >= 3 ? 'mes' : 'ano', outro = pref === 'mes' ? 'ano' : 'mes';
    if (vbGravados(vbSerie(linhas, pref)) >= 2) return pref;
    if (vbGravados(vbSerie(linhas, outro)) >= 2) return outro;
    return null; // sem gráfico
}
export function vbGraficoHtml(linhas, modo, rot, opcoes = {}) { // v1.172.0 — opcoes.semVariacao: sem a frase de % (conta e aplicação)
    const cols = vbSerie(linhas, modo);
    if (vbGravados(cols) < 2) return `<p class="rz-vb-sub">Ainda não há dois valores ${modo === 'mes' ? 'nos últimos 12 meses' : 'nos últimos 5 anos'} para comparar.</p>`;
    const valores = cols.map(c => c.valor), estados = cols.map(c => c.estado);
    const unidade = unidadeColunas(valores);
    const atual = cols[cols.length - 1], prim = cols[0];
    const varPct = prim.valor ? (atual.valor / prim.valor - 1) * 100 : null;
    const varTxt = (opcoes.semVariacao || varPct === null) ? '' : `; ${varPct >= 0 ? '+' : '−'}${Math.abs(varPct).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% desde ${modo === 'mes' ? prim.longo : prim.rotulo}`;
    const conclusao = `${valorNaUnidade(atual.valor, unidade)} em ${modo === 'mes' ? atual.longo : atual.rotulo}${cols.length > 1 ? varTxt : ''}`;
    const ult = atual.linha;
    return `<p class="rz-vb-conc">${escapeHtml(conclusao)}</p>
        <p class="rz-vb-sub">Valor no fim de cada ${modo === 'mes' ? 'mês' : 'ano'} · ${escapeHtml(unidade.rotulo)}</p>
        ${colunasSvg(valores, { rotulos: cols.map(c => c.rotulo), unidade, estados, destaque: cols.length - 1, classeBarra: 'rz-vb-col', rotuloAria: conclusao })}
        ${legendaColunas(estados)}
        <p class="rz-vb-fonte">Último valor: ${escapeHtml(formatarDataBR(ult.data_base))} · ${escapeHtml(rot(ult))}</p>`;
}
function vbDetalheColuna(a, c, rot) {
    const linhas = c.estado === 'est'
        ? [`${fmtMoedaValor(c.valor)} em ${c.longo}.`, `Sem valor novo neste período: repete o valor de ${formatarDataBR(c.linha.data_base)} (${rot(c.linha)}).`]
        : [`${fmtMoedaValor(c.valor)} em ${c.longo}.`, `Valor de ${formatarDataBR(c.linha.data_base)} · ${rot(c.linha)}.`];
    rzAviso({ titulo: `Valor do bem · ${c.longo}`, linhas: [a.nome_exibicao, ...linhas] });
}
function vbVerTodos(a, linhas, rot) {
    const ord = [...linhas].sort((x, y) => String(y.data_base).localeCompare(String(x.data_base)) || String(y.criado_em).localeCompare(String(x.criado_em)));
    rzAviso({ titulo: 'Todos os valores', linhas: ord.length ? ord.map(x => `${formatarDataBR(x.data_base)} · ${fmtMoedaValor(x.valor)} · ${rot(x)}`) : ['Nenhum valor registrado.'] });
}
// v1.186.0 (E5a) — card único do Valor do bem: a mesma leitura para avaliação ano a ano e valor mês a mês (FIPE).
// "12 meses": o valor no fim de cada um dos últimos 12 meses (vbSerie 'mes'); "Desde a compra": os valores gravados, em ordem
// (com mais de 14, o primeiro, o último de cada ano e o atual). A compra é sempre a linha tracejada com valor e data.
const vbMesAno = (d) => `${MESES_CURTOS[Number(String(d).slice(5, 7)) - 1]}/${String(d).slice(2, 4)}`;
const vbMil = (v) => { const n = Number(v || 0), a = Math.abs(n);
    if (a >= 1e6) return `${(n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`;
    if (a >= 1e3) return `${Math.round(n / 1e3).toLocaleString('pt-BR')} mil`;
    return n.toLocaleString('pt-BR', { maximumFractionDigits: 0 }); };
function vbPontos(linhas, modo) {
    if (modo === '12m') return vbSerie(linhas, 'mes').map(c => ({ valor: c.valor, rot: c.rotulo, linha: c.linha, col: c }));
    const asc = [...linhas].sort((x, y) => String(x.data_base).localeCompare(String(y.data_base)) || String(x.criado_em).localeCompare(String(y.criado_em)));
    const porData = new Map(); asc.forEach(x => porData.set(String(x.data_base), x));
    let pts = [...porData.values()];
    if (pts.length > 14) {
        const ult = pts[pts.length - 1], anos = new Map();
        pts.forEach(x => anos.set(String(x.data_base).slice(0, 4), x));
        pts = [pts[0], ...[...anos.values()].filter(x => x !== pts[0] && x !== ult), ult];
    }
    return pts.map(x => ({ valor: Number(x.valor), rot: vbMesAno(x.data_base), linha: x }));
}
// W: largura real do lugar, para a letra e o ponto não esticarem no computador
function vbLinhaSvg(pts, compra, cor, W = 300) {
    const H = W > 480 ? 132 : 112, n = pts.length;
    const vs = pts.map(p => p.valor).concat(compra ? [Number(compra.valor)] : []);
    let mn = Math.min(...vs), mx = Math.max(...vs);
    if (mx === mn) { mn -= Math.abs(mn) * 0.05 || 1; mx += Math.abs(mx) * 0.05 || 1; } else { const f = (mx - mn) * 0.12; mn -= f; mx += f; }
    const y = (v) => H - 16 - (v - mn) / (mx - mn) * (H - 38), x = (i) => n === 1 ? W / 2 : 8 + i / (n - 1) * (W - 16);
    const poly = pts.map((p, i) => `${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`).join(' ');
    const id = 'vbg' + Math.random().toString(36).slice(2, 8), txt = 'font:500 var(--fs-graf) var(--font-body);fill:var(--muted)';
    let s = `<svg class="rz-vb-linha" viewBox="0 0 ${W} ${H + 16}" role="img" aria-label="Valor do bem ao longo do tempo"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${cor};stop-opacity:.22"/><stop offset="1" style="stop-color:${cor};stop-opacity:0"/></linearGradient></defs>`;
    if (compra) {
        const yc = y(Number(compra.valor)).toFixed(1);
        s += `<line x1="0" x2="${W}" y1="${yc}" y2="${yc}" stroke="#b08a4a" stroke-dasharray="4 3"/><text x="${W - 2}" y="${(yc - 4).toFixed(1)}" text-anchor="end" style="font:600 var(--fs-graf) var(--font-body);fill:#8e6a2f">compra ${escapeHtml(vbMil(compra.valor))} · ${escapeHtml(vbMesAno(compra.data_base))}</text>`;
    }
    if (n > 1) s += `<polygon points="${x(0).toFixed(1)},${H} ${poly} ${x(n - 1).toFixed(1)},${H}" fill="url(#${id})"/><polyline points="${poly}" fill="none" style="stroke:${cor}" stroke-width="2" stroke-linejoin="round"/>`;
    const passo = n <= 6 ? 1 : Math.ceil((n - 1) / 4);
    pts.forEach((p, i) => {
        const ult = i === n - 1, pri = i === 0, cx = x(i).toFixed(1), cy = y(p.valor).toFixed(1);
        if (pri || ult) s += `<circle cx="${cx}" cy="${cy}" r="${ult ? 4 : 3}" style="fill:${cor}"/><text x="${cx}" y="${(cy - 8).toFixed(1)}" text-anchor="${ult && n > 1 ? 'end' : 'start'}" style="font:${ult ? 600 : 500} var(--fs-graf) var(--font-body);fill:${ult ? 'var(--ink)' : 'var(--muted)'}">${escapeHtml(vbMil(p.valor))}</text>`;
        if (pri || ult || (i % passo === 0 && i < n - passo / 2)) s += `<text x="${cx}" y="${H + 12}" text-anchor="${pri ? 'start' : ult ? 'end' : 'middle'}" style="${txt}">${escapeHtml(p.rot)}</text>`;
        s += `<circle class="rz-vb-pt" data-i="${i}" cx="${cx}" cy="${cy}" r="12" fill="transparent"><title>${escapeHtml(p.rot)}: ${escapeHtml(fmtMoedaValor(p.valor))}</title></circle>`;
    });
    return s + '</svg>';
}
async function montarValorDoBem(a) {
    const dados = document.getElementById('fa-dados-imovel-grid')?.closest('.rz-card');
    let card = document.getElementById('fa-card-valor-bem');
    if (a.tipo_ativo === 'vida') { card?.remove(); return; }
    // v1.171.0 — conta de investimento: a série é a soma das aplicações (js/investimentos.js)
    if (ehContaInvestimento(a)) return montarValorDaConta(a, card, dados);
    const { data, error } = await api.dbAuth.from('ativo_valores').select('id, tipo, data_base, valor, fonte, criado_em')
        .eq('ativo_id', a.id).order('data_base', { ascending: false }).order('criado_em', { ascending: false }).limit(400);
    if (error) throw error;
    if (ativoAtualId && ativoAtualId !== a.id) return;
    if (!card) {
        if (!dados) return;
        card = document.createElement('div'); card.className = 'rz-card'; card.id = 'fa-card-valor-bem';
        dados.insertAdjacentElement('afterend', card);
    }
    const linhas = data || [];
    const compra = linhas.find(x => x.tipo === 'aquisicao') || null;
    const mercado = linhas.filter(x => x.tipo === 'mercado');
    const atual = mercado[0] || null;
    const variacao = compra && atual ? (Number(atual.valor) / Number(compra.valor) - 1) : null;
    const rot = (x) => x.tipo === 'aquisicao' ? 'Compra' : (FONTE_VALOR_ROTULO[x.fonte] || x.fonte);
    // v1.186.0 (E5a) — card único: número, etiqueta desde a compra, fonte no canto e a linha com a compra tracejada
    const minusc = (t) => /^[A-ZÀ-Ú][a-zà-ú]/.test(String(t)) ? String(t).charAt(0).toLowerCase() + String(t).slice(1) : String(t); // FIPE fica em maiúsculas
    const corte12 = vbPeriodos('mes')[0].ini;
    const mensal = linhas.filter(x => x.data_base >= corte12).length >= 3;
    const fonteTxt = atual ? `${minusc(rot(atual))} · ${mensal ? 'mês a mês' : 'ano a ano'}` : '';
    const ptsCompra = vbPontos(linhas, 'compra');
    const comLinha = ptsCompra.length >= 2;
    let modo = vbModoPorAtivo.get(a.id);
    if (modo !== '12m' && modo !== 'compra') modo = mensal ? '12m' : 'compra';
    const corLinha = `var(--ramo-cor-${String(a.ramo || 'outros').replace(/[^a-z_]/g, '')}, var(--sage))`;
    const principal = atual || compra;
    const varHtml = variacao === null ? '' : `<span class="rz-vb-var rz-${variacao >= 0 ? 'ok' : 'bad'}">${variacao >= 0 ? '▲' : '▼'} ${escapeHtml(Math.abs(variacao * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }))}% desde a compra</span>`;
    const subTxt = [atual ? `${minusc(rot(atual))} de ${formatarDataBR(atual.data_base)}` : '', compra ? `comprado em ${formatarDataBR(compra.data_base)}` : 'compra não informada'].filter(Boolean).join(' · ');
    card.innerHTML = `<div class="rz-card-h"><h3>Valor do bem</h3>${fonteTxt ? `<span class="rz-sub">${escapeHtml(fonteTxt)}</span>` : ''}<button type="button" class="rz-more" data-valor-bem-menu aria-label="Ações do valor do bem"><i data-lucide="ellipsis-vertical"></i></button></div>
        <div class="rz-res-num"><b>${principal ? escapeHtml(fmtMoedaValor(principal.valor)) : 'Sem valor'}</b>${varHtml}</div>
        <p class="rz-vb-sub">${escapeHtml(subTxt)}</p>
        ${comLinha ? `<div class="rz-seg rz-vb-seg" role="group" aria-label="Período da linha"><button type="button" data-vb-modo="12m" class="${modo === '12m' ? 'rz-on' : ''}">12 meses</button><button type="button" data-vb-modo="compra" class="${modo === 'compra' ? 'rz-on' : ''}">Desde a compra</button></div>
        <div data-vb-grafico></div>` : ''}`;
    const desenhar = (m) => {
        const alvo = card.querySelector('[data-vb-grafico]'); if (!alvo) return;
        const pts = m === '12m' ? vbPontos(linhas, '12m') : ptsCompra;
        const w = Math.round(alvo.clientWidth) || 300; alvo.dataset.w = w;
        alvo.innerHTML = pts.length ? vbLinhaSvg(pts, compra, corLinha, w) : '<p class="rz-vb-sub">Sem valores nos últimos 12 meses.</p>';
        alvo.querySelectorAll('.rz-vb-pt').forEach(g => g.addEventListener('click', () => {
            const p = pts[Number(g.getAttribute('data-i'))]; if (!p) return;
            if (p.col) return vbDetalheColuna(a, p.col, rot);
            rzAviso({ titulo: `Valor do bem · ${p.rot}`, linhas: [a.nome_exibicao, `${fmtMoedaValor(p.valor)} em ${formatarDataBR(p.linha.data_base)} · ${rot(p.linha)}.`] });
        }));
    };
    if (comLinha) {
        desenhar(modo);
        const alvo = card.querySelector('[data-vb-grafico]');
        if (typeof ResizeObserver === 'function') new ResizeObserver(() => { const w = Math.round(alvo.clientWidth); if (w > 0 && w !== Number(alvo.dataset.w)) desenhar(modo); }).observe(alvo);
        card.querySelectorAll('[data-vb-modo]').forEach(b => b.addEventListener('click', () => {
            const m = modo = b.getAttribute('data-vb-modo');
            vbModoPorAtivo.set(a.id, m);
            card.querySelectorAll('[data-vb-modo]').forEach(x => x.classList.toggle('rz-on', x === b));
            desenhar(m);
        }));
    }
    if (a.tipo_ativo === 'pecuaria') { // v1.193.0 — ver, simular e atualizar o valor do rebanho
        card.insertAdjacentHTML('beforeend', '<div class="rz-list" style="margin-top:8px"><div class="rz-row rz-link" role="button" tabindex="0" data-valor-rebanho><div class="rz-ic"><i data-lucide="calculator"></i></div><div class="rz-tx"><b>Valor do rebanho</b><span>Ver, simular e atualizar</span></div><i data-lucide="chevron-right" class="rz-chev"></i></div></div>');
        card.querySelector('[data-valor-rebanho]').addEventListener('click', () => import('./pecuaria-valor.js').then(m => m.abrirValorDoRebanho(a, { aoMudar: (L) => {
            L.forEach(x => { const at = estado.ativos.find(y => y.id === x.id); if (at) { at.valor_referencia = x.valor; at.valor_revisado_em = x.data; } });
            redesenharComFiltros(); return montarValorDoBem(a).catch(() => {});
        } })).catch(e => mostrarToast(e?.message || 'Não consegui abrir o valor do rebanho.', 'erro')));
    }
    card.querySelector('[data-valor-bem-menu]')?.addEventListener('click', () => sheetOuAviso({
        titulo: 'Valor do bem', sub: a.nome_exibicao,
        acoes: [{ icone: 'receipt', titulo: compra ? 'Corrigir compra' : 'Informar compra', codigo: 'cofre.editar', sub: 'Valor e data da compra',
            aoTocar: () => abrirFormCompra(a, compra) },
            { icone: 'list-ordered', titulo: 'Forma de pagamento', codigo: CODIGO_FORMA, sub: 'Como foi pago e por quem',
            aoTocar: () => abrirFormaPagamento(a, { aoConcluir: () => montarValorDoBem(a).catch(() => {}) }) },
            ...(['carro', 'carro_blindado', 'moto', 'caminhao', 'onibus', 'reboque'].includes(tipoDoCatalogo(a.tipo_detalhe_id)?.codigo) ? [{ // v1.181.0
                icone: 'car', titulo: 'Tabela FIPE', codigo: 'cofre.editar', sub: 'Valor do mês, atualização automática e histórico',
                aoTocar: () => import('./veiculo-fipe.js').then(m => m.abrirFipe(a, { aoMudar: () => montarValorDoBem(a).catch(() => {}) }))
                    .catch(e => mostrarToast(e?.message || 'Não consegui abrir a Tabela FIPE.', 'erro')) }] : []),
            { icone: 'history', titulo: 'Ver todos os valores', sub: `${linhas.length} ${linhas.length === 1 ? 'valor' : 'valores'}, com data e fonte`,
            aoTocar: () => vbVerTodos(a, linhas, rot) },
            { icone: 'pencil', titulo: 'Editar dados', codigo: 'cofre.editar', sub: 'Valor de referência e mais',
            aoTocar: () => { faTrocarAba('resumo'); alternarEditarAtivo(); } }],
    }));
    refrescarIcones?.();
    montarPagamentoNoCard(a, card).catch(() => {}); // resumo da compra no total e por pessoa (dem fd3898f7)
}

// v1.171.0 — conta de investimento (tipo conta_investimento)
function ehContaInvestimento(a) { return tipoDoCatalogo(a?.tipo_detalhe_id)?.codigo === 'conta_investimento'; }
async function montarValorDaConta(a, card, dados) {
    const inv = await import('./investimentos.js');
    const r = await inv.linhasValorConta(a.id);
    if (ativoAtualId && ativoAtualId !== a.id) return;
    if (!card) {
        if (!dados) return;
        card = document.createElement('div'); card.className = 'rz-card'; card.id = 'fa-card-valor-bem';
        dados.insertAdjacentElement('afterend', card);
    }
    const linhas = r.linhas;
    const rot = (x) => FONTE_VALOR_ROTULO[x.fonte] || x.fonte;
    const modoIni = vbModoInicial(linhas);
    const modo = modoIni ? (vbModoPorAtivo.get(a.id) || modoIni) : null;
    card.innerHTML = `<div class="rz-card-h"><h3>Valor do bem</h3><span class="rz-sub">soma das aplicações</span></div>
        <div class="rz-kv">
            <div><small>Valor atual</small><b>${escapeHtml(fmtMoedaValor(r.atual))}</b></div>
            <div><small>Aplicações</small><b>${r.ativas}</b>${r.total > r.ativas ? `<small>${r.total - r.ativas} encerrada${r.total - r.ativas === 1 ? '' : 's'}</small>` : ''}</div>
        </div>
        ${modo ? `<div class="rz-seg rz-vb-seg" role="group" aria-label="Período das colunas"><button type="button" data-vb-modo="mes" class="${modo === 'mes' ? 'rz-on' : ''}">Mês</button><button type="button" data-vb-modo="ano" class="${modo === 'ano' ? 'rz-on' : ''}">Ano</button></div>
        <div data-vb-grafico>${vbGraficoHtml(linhas, modo, rot, { semVariacao: true })}</div>` : (r.total ? '<p class="rz-vb-sub">As colunas aparecem quando houver valores em dois meses.</p>' : '')}`;
    const ligar = (m) => {
        const cols = vbSerie(linhas, m);
        card.querySelectorAll('[data-vb-grafico] .rz-vb-col').forEach(g => g.addEventListener('click', () => {
            const c = cols[Number(g.getAttribute('data-i'))];
            if (c) rzAviso({ titulo: `Valor da conta · ${c.longo}`, linhas: [a.nome_exibicao, `${fmtMoedaValor(c.valor)} em ${c.longo}: soma do último valor de cada aplicação no fim do período.`] });
        }));
    };
    if (modo) {
        ligar(modo);
        card.querySelectorAll('[data-vb-modo]').forEach(b => b.addEventListener('click', () => {
            const m = b.getAttribute('data-vb-modo');
            vbModoPorAtivo.set(a.id, m);
            card.querySelectorAll('[data-vb-modo]').forEach(x => x.classList.toggle('rz-on', x === b));
            const alvo = card.querySelector('[data-vb-grafico]');
            if (alvo) alvo.innerHTML = vbGraficoHtml(linhas, m, rot, { semVariacao: true });
            ligar(m);
        }));
    }
    refrescarIcones?.();
}

function abrirFormCompra(a, compra) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    const hoje = hojeLocalUso();
    window.abrirSheetForm({
        titulo: compra ? 'Corrigir compra' : 'Informar compra', sub: a.nome_exibicao, rotuloSalvar: 'Salvar',
        corpo: `<div class="rz-f"><label for="fa-compra-valor">Valor de compra (R$)</label><input type="number" step="0.01" min="0" inputmode="decimal" id="fa-compra-valor" value="${compra ? Number(compra.valor) : ''}"></div>
            <div class="rz-f" style="margin-bottom:0"><label for="fa-compra-data">Data da compra</label><input type="date" id="fa-compra-data" max="${hoje}" value="${compra ? compra.data_base : ''}"></div>`,
        aoSalvar: async () => {
            const lida = lerCamposCompra('fa-');
            if (!lida || lida.valor === null) { mostrarToast('Informe o valor e a data da compra.', 'erro'); return false; }
            if (lida.erro) { mostrarToast(lida.erro, 'erro'); return false; }
            lida.valorOriginal = compra ? String(Number(compra.valor)) : '';
            lida.dataOriginal = compra ? compra.data_base : '';
            await gravarCompraSeInformada(a, lida);
            montarValorDoBem(a).catch(() => {});
            return true;
        },
    });
}

// Só categoria imóvel. Aluguel esperado (achado no teste real: pergunta
// direta do Nicola — "qual campo é o aluguel esperado?" — resposta:
// nenhum, ele não existia) só aparece quando a finalidade de uso é
// comercial (documento DE_PARA §5: valor de aluguel é
// dados_especificos.aluguel_desejado, NUNCA imoveis.valor_mercado/
// cofre_ativos.valor_referencia — são conceitos diferentes: um é o que
// se pede pra alugar, o outro é quanto o bem vale).
function renderizarBlocoImovel(prefixo, v = {}, opcoes = {}) {
    const optSel = (val, campo) => val === (v[campo] || '') ? ' selected' : '';
    const finalidadeInfo = FINALIDADES_USO_ATIVO.find(f => f.v === (v.finalidade_uso || ''));
    // v1.107.0 (fatia 3b, F3b-5) — no cadastro, Finalidade e Situação de uso saem (vêm do uso; demanda 091b87d4) e o
    // aluguel esperado fica sempre à vista
    const cadastro = !!opcoes.cadastro;
    // v1.117.0 (L4-6, dem 9404081c) — só aparece em tipo que aceita uso de renda no catálogo (tem_uso_renda); tipo sem catálogo
    // carregado segue como antes. Valor já gravado continua à vista na edição (nunca esconder dado preenchido).
    const tipoBloco = tipoDoCatalogo(opcoes.tipoDetalheId ?? v.tipo_detalhe_id);
    const rendaOk = !tipoBloco || tipoBloco.tem_uso_renda !== false || v.dados_especificos?.aluguel_desejado != null;
    const aluguelVisivel = (cadastro || finalidadeInfo?.comercial) && rendaOk ? '' : ' hidden';
    // v1.66.0 — editando um ativo que já tem situação de uso, destinação
    // ou CIB preenchidos, o bloco "mais campos" nasce ABERTO (nunca
    // esconde dado que a pessoa já preencheu antes). Só nasce escondido
    // quando os 3 estão vazios (criação, ou edição de imóvel que nunca
    // preencheu nada ali).
    const temCamposAvancados = !!(v.cib || v.destinacao);
    const maisCamposClasse = temCamposAvancados ? '' : ' hidden';
    const maisCamposTexto = temCamposAvancados ? '− Ocultar campos avançados' : '+ Mostrar mais campos';
    return `
        <div class="rz-f">
            <label>Área (m²)</label>
            <input type="number" step="0.01" id="${prefixo}area-m2" value="${v.area_m2 ?? ''}">
        </div>
        <div id="${prefixo}aluguel-wrapper" class="rz-f${aluguelVisivel}">
            <label>Aluguel esperado (R$)</label>
            <input type="number" step="0.01" id="${prefixo}aluguel-desejado" value="${v.dados_especificos?.aluguel_desejado ?? ''}">
        </div>
        <button type="button" id="${prefixo}toggle-mais-campos" data-action="ativo-toggle-mais-campos" data-prefixo="${prefixo}" class="sm:col-span-2 text-xs font-semibold" style="color:var(--sprout);text-align:left;background:none;border:none;padding:4px 0;cursor:pointer">${maisCamposTexto}</button>
        <div id="${prefixo}mais-campos" class="${maisCamposClasse.trim()} sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${v.id ? renderizarCampoDestinacao(prefixo, v) : ''}
            <div class="rz-f">
                <label>CIB (NFS-e) <button type="button" data-action="fa-info-cib" class="text-slate-400" title="O que é isso?" aria-label="O que é isso?" style="line-height:0;display:inline-flex;vertical-align:middle;margin-left:4px"><svg data-lucide="info" style="width:13px;height:13px"></svg></button></label>
                <input type="text" id="${prefixo}cib" value="${escapeHtml(v.cib || '')}" placeholder="Cadastro do imóvel na NFS-e nacional">
            </div>
        </div>
        <div class="rz-f sm:col-span-2">
            <label>Observação</label>
            <textarea id="${prefixo}observacao" rows="2">${escapeHtml(v.observacao || '')}</textarea>
        </div>
    `;
}

// v1.63.0 — destinação (residencial × não residencial) para a NFS-e.
// Valor '' = "pelo tipo" (o banco deriva de ativo_tipos.destinacao_padrao).
const DESTINACOES_ATIVO = [
    { v: 'residencial', l: 'Residencial' },
    { v: 'nao_residencial', l: 'Não residencial' },
];
function renderizarCampoDestinacao(prefixo, v) {
    const manual = v.destinacao_origem === 'manual';
    const atualPeloTipo = !manual && v.destinacao ? DESTINACOES_ATIVO.find(d => d.v === v.destinacao)?.l : null;
    const rotuloTipo = atualPeloTipo ? `Pelo tipo do imóvel (hoje: ${atualPeloTipo.toLowerCase()})` : 'Pelo tipo do imóvel (sem padrão — escolha)';
    const sel = (val) => (manual ? v.destinacao === val : val === '') ? ' selected' : '';
    return `
        <div class="rz-f">
            <label>Destinação (NFS-e) <button type="button" data-action="fa-info-destinacao" class="text-slate-400" title="O que é isso?" aria-label="O que é isso?" style="line-height:0;display:inline-flex;vertical-align:middle;margin-left:4px"><svg data-lucide="info" style="width:13px;height:13px"></svg></button></label>
            <select id="${prefixo}destinacao">
                <option value=""${sel('')}>${escapeHtml(rotuloTipo)}</option>
                ${DESTINACOES_ATIVO.map(d => `<option value="${d.v}"${sel(d.v)}>${d.l}</option>`).join('')}
            </select>
        </div>`;
}

window.__ativoMudarFinalidadeUso = function (prefixo) {
    const sel = document.getElementById(prefixo + 'finalidade-uso');
    const wrap = document.getElementById(prefixo + 'aluguel-wrapper');
    if (!wrap) return;
    const f = FINALIDADES_USO_ATIVO.find(x => x.v === sel?.value);
    wrap.classList.toggle('hidden', !f?.comercial);
};

// Só categoria imóvel. Devolve { camposImovel, aluguelDesejado } —
// camposImovel segue o destino de sempre (imoveis × cofre_ativos, ver
// salvarEdicaoAtivo/salvarAtivo); aluguelDesejado é SEMPRE
// dados_especificos, nos 2 casos (não precisa do sincronismo com
// `imoveis` que o resto do bloco tem — decisão do documento DE_PARA).
// Síncrona agora (empreendimento saiu pra lerBlocoEmpreendimentoValor).
function lerBlocoImovel(prefixo) {
    const num = (id) => { const v = document.getElementById(prefixo + id)?.value?.trim(); return v ? parseFloat(v) : null; };
    const txt = (id) => { const v = document.getElementById(prefixo + id)?.value?.trim(); return v || null; };
    return {
        camposImovel: {
            area_m2: num('area-m2'),
            // Situação e Finalidade saem do formulário (vêm do uso, no banco): campo ausente = undefined, que o update ignora.
            // Armadilha: mandar null apagaria o que fn_ativo_derivar_uso_campos gravou.
            finalidade_uso: document.getElementById(prefixo + 'finalidade-uso') ? txt('finalidade-uso') : undefined,
            situacao_uso: document.getElementById(prefixo + 'situacao-uso') ? txt('situacao-uso') : undefined,
            observacao: txt('observacao'),
            cib: txt('cib'),
        },
        // v1.63.0 — undefined quando o campo não está na tela (criação)
        destinacao: document.getElementById(prefixo + 'destinacao') ? (txt('destinacao') || null) : undefined,
        aluguelDesejado: num('aluguel-desejado'),
    };
}

// v1.118.0 (L5-3, dem 9404081c, D3) — "Novo …" pelo ramo da lente (ativo_ramos.unidade_singular): Novo imóvel, Novo bem rural,
// Nova obra, Novo lote… Em Todo o patrimônio, "Novo ativo". Também o "o que cadastrar" do + (segmentos do ramo).
export function rotuloNovoAtivo() {
    const r = ramoDaLente();
    const un = r !== 'tudo' && typeof rzRamoInfo === 'function' ? rzRamoInfo(r)?.unidade_singular : null;
    if (!un) return 'Novo ativo';
    const fem = /(a|ção|ão)$/i.test(un.split(' ')[0]) && !/^(dia|mapa|sistema)$/i.test(un);
    return `${fem ? 'Nova' : 'Novo'} ${un}`;
}
export function exemplosNovoAtivo() {
    const r = ramoDaLente();
    if (r === 'tudo' && _catalogoAtivoTiposLista().length && typeof rzRamoLiberado === 'function') { // v1.173.0 — ramos contratados
        const segs = [];
        [..._catalogoAtivoTiposLista()].filter(t => t.ramo && rzRamoLiberado(t.ramo))
            .sort((x, y) => ((rzRamoInfo(x.ramo)?.ordem ?? 999) - (rzRamoInfo(y.ramo)?.ordem ?? 999)) || ((x.ordem ?? 999) - (y.ordem ?? 999)))
            .forEach(t => { if (t.segmento && !segs.includes(t.segmento)) segs.push(t.segmento); });
        if (rzRamoLiberado('agro') || rzRamoLiberado('pecuaria')) return comMaquinas(segs); // v1.199.0
        if (segs.length) return segs.slice(0, 3).join(', ') + (segs.length > 3 ? '…' : '');
    }
    if (r === 'tudo' || !_catalogoAtivoTiposLista().length) return 'Imóvel, veículo, arte…';
    const segs = [];
    _catalogoAtivoTiposLista().filter(t => t.ramo === r).sort((x, y) => (x.ordem ?? 999) - (y.ordem ?? 999))
        .forEach(t => { if (t.segmento && !segs.includes(t.segmento)) segs.push(t.segmento); });
    if (grupoRamo(r) === 'agro') return comMaquinas(segs); // v1.199.0
    return segs.length ? segs.slice(0, 3).join(', ') + (segs.length > 3 ? '…' : '') : 'Imóvel, veículo, arte…';
}
const comMaquinas = (segs) => ['Máquinas', ...segs.filter(s => !/^máquinas/i.test(s)).slice(0, 2)].join(', ') + '…';
if (typeof window !== 'undefined') { window.rzRotuloNovoAtivo = rotuloNovoAtivo; window.rzExemplosNovoAtivo = exemplosNovoAtivo; }

export function renderAtivosLista(filtroTipo = '', filtroTexto = '') {
    const termo = filtroTexto.toLowerCase().trim();
    // v1.5.0 — filtroTipo agora aceita string (comportamento de sempre,
    // usado pelo dropdown fino do modal "Buscar/Filtrar") OU array
    // (usado pelos chips novos, que agrupam mais de um tipo — ex.:
    // "Veículos" = veiculo + veiculo_blindado). null/'' continuam
    // significando "sem filtro de tipo", igual sempre foi.
    const tiposFiltro = Array.isArray(filtroTipo) ? filtroTipo : (filtroTipo ? [filtroTipo] : null);

    // Sincroniza qual chip aparece "aceso": se este filtro veio do
    // dropdown fino (string específica, não array) e não é vazio,
    // nenhum dos 4 chips corresponde 1:1 — apaga o destaque (-1) pra não
    // mentir. Filtro vazio ('') volta pro mesmo estado do chip "Todos"
    // (cobre o botão "Limpar filtros" do modal também, sem precisar
    // tocar nele). Array (veio de um clique em chip) não mexe aqui —
    // aplicarFiltroChipAtivos() já setou o índice certo antes de chamar.
    if (!Array.isArray(filtroTipo)) {
        chipAtivoAtual = filtroTipo ? -1 : 0;
        segmentoChip = null;
    }
    // v1.85.0 (F21) — sem o catálogo de tipos não dá para saber ramo e segmento: carrega uma vez e redesenha
    // v1.123.0 (item 39) — também em Todo o patrimônio: o ícone pelo tipo depende do catálogo; sem isto a 1ª pintura saía com o
    // ícone da categoria (trator com broto) até a pessoa entrar num ativo e voltar
    if (!_catalogoTiposAtivoCarregado) {
        garantirCatalogoTiposAtivo().then(() => { if (_catalogoTiposAtivoCarregado) redesenharComFiltros(); });
    }
    recalcularGruposChip();
    // v1.162.0 — chip "Itens" da lente Comercial: a lista mostra o catálogo (módulo próprio), não os ativos
    //   Lente Comercial sem nenhum ativo: abre direto no chip Itens (o catálogo é o que importa ali)
    if (chipAtivoAtual === 0 && ramoDaLente() === 'comercial' && !ativosDoRamo().length) {
        const iItens = GRUPOS_CHIP_TIPO.findIndex(g => g.comercial === 'itens');
        if (iItens > 0) chipAtivoAtual = iItens;
    }
    const chipComercial = GRUPOS_CHIP_TIPO[chipAtivoAtual]?.comercial;
    if (chipComercial) {
        document.getElementById('ativos-estado-vazio')?.classList.add('hidden');
        document.getElementById('ativos-chips-tipo')?.classList.remove('hidden');
        const alvo = document.getElementById('ativos-lista');
        alvo?.classList.remove('hidden');
        montarTopoPat(false);
        renderChipsAtivos();
        if (alvo && GRUPOS_CHIP_TIPO[chipAtivoAtual]?.bloqueado) { // v1.164.0 — sem Comercial: convite + oferta do ramo
            alvo.innerHTML = `<div class="rz-card"><div class="rz-card-h"><h3><svg data-lucide="lock" style="width:14px;height:14px;vertical-align:-2px"></svg> Itens à venda</h3><span class="rz-sub">Raiz Comercial</span></div>
                <p class="rz-desc" style="margin:0 0 10px">Cadastre o que você produz e vende, com grupos, fotos e tabelas de preço por ponto de venda, e acompanhe interessados e pedidos.</p>
                <button type="button" class="rz-btn rz-btn-1" data-ci-oferta>Quero conhecer</button></div>`;
            alvo.querySelector('[data-ci-oferta]')?.addEventListener('click', () => abrirOfertaRamo('comercial'));
            refrescarIcones();
            return;
        }
        if (alvo && chipComercial === 'tabelas') { import('./comercial-tabelas.js').then(m => m.renderTabelas(alvo)).catch(e => { alvo.innerHTML = `<p class="rz-desc">${escapeHtml(e?.message || 'Não consegui abrir as tabelas.')}</p>`; }); return; } // v1.165.0
        if (alvo) import('./comercial-itens.js').then(m => m.renderItens(alvo)).catch(e => { alvo.innerHTML = `<p class="rz-desc">${escapeHtml(e?.message || 'Não consegui abrir o catálogo.')}</p>`; });
        return;
    }
    const ramoLente = ramoDaLente();

    // v1.8.0 (pedido explícito, 01/09/2026: "ajustar o modal de
    // consultas para consultar nos campos chaves de ativo, contrato e
    // itens de controle. ajuste para filtrar por status, por alerta")
    // — filtroStatus/filtroAlerta são lidos DIRETO do DOM aqui dentro
    // (não viram parâmetro da função) de propósito: são "sticky" — só o
    // próprio modal os define, então qualquer chamada existente
    // (chips, digitação no campo de busca, ir-ativos) continua
    // funcionando sem precisar passar 2 argumentos novos — os filtros
    // de status/alerta simplesmente se somam ao que já estava rodando.
    const filtroStatus = document.getElementById('filtro-ativo-status')?.value || '';
    const filtroAlerta = document.getElementById('filtro-ativo-alerta')?.value || '';

    // Busca por texto agora cobre 3 campos-chave, não só o nome do
    // ativo: locatário do contrato principal (quando o ativo referencia
    // um imóvel) e título de qualquer item de controle vinculado —
    // "consultar nos campos chaves de ativo, contrato e itens de
    // controle". ocorrenciasPorAtivo é montado 1x por render (não por
    // item da lista) — mesmo cuidado de desempenho já usado no
    // agrupamento por empreendimento.
    const ocorrenciasPorAtivo = {};
    estado.ocorrenciasAbertas.forEach(oc => {
        const idAtivo = oc.cofre_itens_controle?.ativo_id;
        if (!idAtivo) return;
        (ocorrenciasPorAtivo[idAtivo] = ocorrenciasPorAtivo[idAtivo] || []).push(oc);
    });

    const ativoBateComBusca = (a, resumo) => !termo || ativoBateComTexto(a, resumo, termo, ocorrenciasPorAtivo); // F2.3b

    const ativoBateComStatus = (a, resumo) => {
        if (!filtroStatus) return true;
        // "prop:<status>" checa o status do IMÓVEL (Vago/Alugado/
        // Assinando); "ativo:<status>" checa cofre_ativos.status
        // (ativo/vendido/arquivado) — 2 vocabulários diferentes, o
        // prefixo diz qual campo olhar. Ver modal-busca-ativos.
        const [tipoFiltro, valor] = filtroStatus.split(':');
        if (tipoFiltro === 'prop') return resumo?.status === valor;
        if (tipoFiltro === 'ativo') return (a.status || 'ativo') === valor;
        return true;
    };

    const ativoBateComAlerta = (a) => {
        if (!filtroAlerta) return true;
        const temAlerta = (ocorrenciasPorAtivo[a.id] || []).length > 0;
        return filtroAlerta === 'com' ? temAlerta : !temAlerta;
    };

    const sitChip = GRUPOS_CHIP_TIPO[chipAtivoAtual]?.situacao || null; // v1.188.0
    const soComAlerta = !!GRUPOS_CHIP_TIPO[chipAtivoAtual]?.alerta; // v1.75.0 (F2.2)
    const comAlerta = soComAlerta ? ativosComAlerta(ocorrenciasPorAtivo) : null;
    // v1.120.0 (L5-5) — chip Arquivados: a lista vira a dos arquivados da lente (tocar abre a ficha; Reativar no ⋮)
    const soArquivados = modoArquivados; // v1.124.0 — pelo ⋮
    const lista = (soArquivados ? arquivadosDaLente() : principais()).filter(a => {
        if (soArquivados) return ativoBateComBusca(a, null);
        if (!naLente(a, ramoLente)) return false; // v1.85.0 (F21) · v1.168.0 prioritário ou vigente · v1.169.0 2+ ramos
        if (segmentoChip && segmentoDoAtivo(a) !== segmentoChip) return false; // v1.85.0 (F22)
        if (tiposFiltro && tiposFiltro.length && !tiposFiltro.includes(a.tipo_ativo)) return false;
        if (comAlerta && !comAlerta.has(a.id)) return false;
        if (sitChip && !bateSituacao(a, sitChip)) return false; // v1.188.0
        // v1.41.0 (16/09/2026, achado no teste real — "Casa de Campo cai
        // em Outros ativos") — ehCategoriaImovel(a.tipo_ativo) no lugar
        // de entidade_origem_tipo==='imovel': cobre imóvel nativo (Onda
        // 12) também, não só os 104 legados. resumoImoveisPorId agora é
        // chaveado por a.id (buscarResumoImoveisParaCards, cofre-api.js).
        const resumo = ehCategoriaImovel(a.tipo_ativo) ? resumoImoveisPorId.get(a.id) : null;
        if (!ativoBateComBusca(a, resumo)) return false;
        if (!ativoBateComStatus(a, resumo)) return false;
        if (!ativoBateComAlerta(a)) return false;
        return true;
    });

    const container = document.getElementById('ativos-lista');
    esperarAlertasDoMotor(); // v1.145.0

    // v1.7.0 (pedido explícito, 01/09/2026: "a lista de ativos está bem
    // diferente da lista antiga de imóveis... prefiro o padrão da lista
    // antiga, favor ajustar") — agrupamento por empreendimento. Ativos
    // que não são imóvel (sem empreendimento) caem em "(Outros ativos)",
    // sempre por último.
    // CORRIGIDO v1.47.0 (pedido explícito — "agrupe os itens na tela pelo
    // tipo empreendimento") — o agrupamento só ligava com mais de 10
    // imóveis no total da carteira; carteira pequena (ex.: 8 imóveis, 1
    // único empreendimento "Capital", + 3 outros ativos) ficava sempre em
    // lista plana, sem agrupar nunca. Grupo sempre ativo agora — com 1
    // empreendimento só, vira 1 cabeçalho ("Capital (8)"), o que já é
    // informação (mostra que a carteira toda está concentrada ali).
    // v1.119.0 (L5-1 revisto, Nicola 19/10 09:17: "ficou muito grupo") — sem grupo por ramo. Empreendimento (de qualquer ativo,
    // empreendimento_id) só agrupa em carteira com mais de 10 ativos; até 10, lista única sem cabeçalho. "Sem empreendimento" no fim.
    if (_empreendimentosCache === null) garantirEmpreendimentos().then(() => redesenharComFiltros()).catch(() => {});
    const nomeEmp = (a) => {
        const resumo = ehCategoriaImovel(a.tipo_ativo) ? resumoImoveisPorId.get(a.id) : null;
        return resumo?.empreendimento || (a.empreendimento_id && (_empreendimentosCache || []).find(e => e.id === a.empreendimento_id)?.nome) || '';
    };
    const SEM_EMP = 'Sem empreendimento';
    const agrupar = principais().length > 10 && !soArquivados;
    const porEmp = (l) => {
        if (!agrupar) return [{ nome: null, itens: l }];
        const g = {};
        l.forEach(a => { const k = nomeEmp(a) || SEM_EMP; (g[k] = g[k] || []).push(a); });
        const ks = Object.keys(g).sort((x, y) => x === SEM_EMP ? 1 : y === SEM_EMP ? -1 : x.localeCompare(y, 'pt-BR'));
        return ks.map(k => ({ nome: k === SEM_EMP ? null : k, itens: g[k] })); // v1.183.1 — sem empreendimento: direto no ramo, sem cabeçalho
    };
    // v1.124.0 (item 44, opção A do PROTOTIPO_PATRIMONIO_RAMOS_RAIZ v1.0.0, Nicola 19/10 12:44) — em Todo o patrimônio, um grupo
    // por ramo com o card que estava no Hoje: ícone do ramo, nome, "Ver só ›" e Valor (ou Vidas) · quantidade · Alertas; logo
    // abaixo, a lista do ramo (sem moldura nova). Com "Ver só", o mesmo cabeçalho sem o botão. Numa lente do app, só a lista.
    // v1.127.0 (item 50, Nicola 19/10 17:17) — a faixa do ramo fica também com chip, busca ou numa lente de ramo; quantidade e
    // soma acompanham o que o filtro deixou. Só os arquivados não têm faixa.
    const comCards = !soArquivados;
    const blocos = [];
    if (comCards) {
        const ordemRamos = typeof RZ_RAMOS !== 'undefined' ? RZ_RAMOS.map(r => r.codigo) : [];
        const g = {};
        lista.forEach(a => { const r = ramoDoAtivoLista(a) || 'outros'; (g[r] = g[r] || []).push(a); });
        Object.keys(g).sort((x, y) => (ordemRamos.indexOf(x) + 1 || 99) - (ordemRamos.indexOf(y) + 1 || 99))
            .forEach(r => blocos.push({ ramo: r, itens: g[r] }));
    } else blocos.push({ ramo: null, itens: lista });
    const comAlertaTodos = ativosComAlerta(ocorrenciasPorAtivo);
    // Cabeçalho do ramo: ícone na cor do ramo com a quantidade no canto, o nome e, à direita, a soma do patrimônio do ramo,
    // alinhada com a coluna de valores dos ativos (dem 15146a34).
    const cardRamo = (r, itens) => {
        const info = (typeof rzRamoInfo === 'function' && rzRamoInfo(r)) || { nome: r, unidade_singular: 'ativo', unidade_plural: 'ativos' };
        const soma = info.soma_valor !== false;
        const ramoDe = (x) => ramoDoAtivoLista(x.ativo_principal_id ? (estado.ativos.find(p => p.id === x.ativo_principal_id) || x) : x);
        const todosDoRamo = estado.ativos.filter(x => (x.status || 'ativo') === 'ativo' && ramoDe(x) === r);
        const valor = itens.reduce((t, x) => t + valorComRebanho(x), 0), nAn = r === 'pecuaria' ? animaisDe(itens) : 0; // v1.196.0
        // vidas: os grupos que o filtro deixou mais os integrantes deles
        const nVidas = contarItens(itens).vidas; // df13dba3 — só pessoas (o grupo "Família …" não conta)
        const direita = soma ? [nAn && animaisTxt(nAn), valor && compactoRamo(valor)].filter(Boolean).join(' · ') : `${nVidas} ${nVidas === 1 ? (info.unidade_singular || 'vida') : (info.unidade_plural || 'vidas')}`;
        const cod = r.replace(/[^a-z_]/g, '');
        // v1.126.0 (item 48, Nicola 19/10 17:10) — o ícone do ramo e a setinha ao lado do total recolhem/abrem a lista do ramo
        const fechado = ramosRecolhidos.has(cod);
        const tg = `onclick="window.__rzAlternarRamo && window.__rzAlternarRamo('${cod}')"`;
        return `<div class="rz-ramo-faixa${fechado ? ' rz-ramo-fechado' : ''}" id="rz-ramo-faixa-${cod}" style="--ramo-grupo:var(--ramo-cor-${cod}, var(--sage))">` +
            `<span class="rz-ramo-faixa-ic" role="button" tabindex="0" aria-expanded="${!fechado}" aria-label="${fechado ? 'Mostrar' : 'Recolher'} ${escapeHtml(info.nome)}" ${tg}><svg data-lucide="${escapeHtml(info.icone || 'circle')}"></svg><span class="rz-ramo-faixa-n">${contarItens(itens).total}</span></span>` +
            `<h3>${escapeHtml(info.nome)}</h3>${direita ? `<b>${escapeHtml(direita)}</b>` : ''}` +
            `<button type="button" class="rz-ramo-faixa-tg" aria-expanded="${!fechado}" aria-label="${fechado ? 'Mostrar' : 'Recolher'} ${escapeHtml(info.nome)}" ${tg}><svg data-lucide="${fechado ? 'chevron-down' : 'chevron-up'}"></svg></button></div>`;
    };
    // F2.4 (UXR-15) — carteira só com imóveis: um card de convite no FIM da lista (nunca no topo).
    const soImoveis = principais().length > 0 && principais().every(a => ehCategoriaImovel(categoriaDoAtivo(a.tipo_ativo)));
    const cardConvite = soImoveis && chipAtivoAtual === 0 && !termo ? `
        <div class="rz-card rz-convite-card">
            <b>Seu patrimônio vai além dos imóveis</b>
            <p class="rz-desc">Cadastre também veículos, obras de arte, seguros de vida e outros bens — tudo no mesmo lugar, com os vencimentos sob controle.</p>
            <button type="button" class="rz-btn rz-btn-2" data-action="abrir-acoes-ativos" style="margin-top:10px">Cadastrar outro bem</button>
        </div>` : '';
    ultimaContagemAtivos = lista.length;
    atualizarRotuloBuscaAtivos();
    // v1.96.0 (UX onda 4, D9) — agrupador com total: a soma do valor de referência dos ativos do grupo, à direita
    const compacto = (v) => (typeof window.formatarValorCompacto === 'function' ? window.formatarValorCompacto(v) : Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }));
    const compactoRamo = (v) => compacto(v);
    const totalGrupo = (l) => { const c = l.filter(a => a.valor_referencia != null); return c.length ? compacto(c.reduce((t, a) => t + Number(a.valor_referencia || 0), 0)) : ''; };
    // v1.182.0 (dem 6380d824) — empreendimento abre e fecha no toque; acima de 13 bens mostra 12 e "Ver os outros N"
    const linhaDe = soArquivados ? ativoCardArquivadoHtml : ativoComSubativosHtml;
    const listaHtml = (itens, ramo) => porEmp(itens).map(e => {
        if (!e.nome) return `<div class="rz-card rz-list">${e.itens.map(linhaDe).join('')}</div>`;
        const k = (ramo || '') + '|' + e.nome;
        const aberto = !empsRecolhidos.has(k);
        const kq = escapeHtml(k).replace(/'/g, '&#39;');
        const lim = empsVerTodos.has(k) || e.itens.length <= 13 ? e.itens.length : 12;
        return `<div class="rz-group rz-group-t rz-emp-tog" role="button" tabindex="0" aria-expanded="${aberto}" onclick="window.__rzAlternarEmp && window.__rzAlternarEmp('${kq}')"><span><svg data-lucide="${aberto ? 'chevron-down' : 'chevron-right'}"></svg>${escapeHtml(e.nome)} <i class="rz-gn">${contarItens(e.itens).total}</i></span>${totalGrupo(e.itens) ? `<b>${totalGrupo(e.itens)}</b>` : ''}</div>`
            + (aberto ? `<div class="rz-card rz-list">${e.itens.slice(0, lim).map(linhaDe).join('')}${e.itens.length > lim ? `<button type="button" class="rz-ver-mais" onclick="window.__rzVerTodosEmp && window.__rzVerTodosEmp('${kq}')">Ver os outros ${e.itens.length - lim}</button>` : ''}</div>` : '');
    }).join('');
    const visualNovo = patNovo() && comCards; // v1.188.0 (E5d)
    garantirAnimais(); // v1.192.0
    if (visualNovo) container.innerHTML = lista.length ? listaPatHtml(blocos, porEmp, compacto, !!(termo || chipAtivoAtual > 0 || filtroStatus || filtroAlerta)) + cardConvite : '';
    else container.innerHTML = blocos.map(bl => (bl.ramo ? cardRamo(bl.ramo, bl.itens) + (ramosRecolhidos.has(bl.ramo.replace(/[^a-z_]/g, '')) ? '' : listaHtml(bl.itens, bl.ramo)) : listaHtml(bl.itens, ''))).join('') + (soArquivados ? '' : cardConvite);

    // v1.121.0 (item 33, Nicola 19/10 11:19) — lente de um ramo sem nenhum ativo mostra o card de cadastro daquele ramo (antes:
    // "Todos 0" e um card vazio). Com ativo mas sem resultado na busca/chip, uma linha de texto, nunca um card em branco.
    const semNadaNaLente = principais().length === 0 || (ramoLente !== 'tudo' && !ativosDoRamo().length && !soArquivados);
    if (!semNadaNaLente && !lista.length) container.innerHTML = '<p class="rz-desc" style="padding:12px 4px">Nenhum ativo com esse filtro.</p>';
    const vazio = document.getElementById('ativos-estado-vazio');
    vazio.classList.toggle('hidden', !semNadaNaLente);
    container.classList.toggle('hidden', semNadaNaLente);
    document.getElementById('ativos-chips-tipo')?.classList.toggle('hidden', semNadaNaLente && !(ativosArquivados || []).length);
    if (semNadaNaLente) desenharVazioAtivos(vazio);
    montarTopoPat(visualNovo && !semNadaNaLente, compacto);
    renderChipsAtivos();
    refrescarIcones();
}

// Carteira vazia. O texto é o do passo "Comece pelo primeiro imóvel" da campanha de onboarding,
// palavra por palavra: a pessoa lê o mesmo convite no modal e aqui. Sem rzVazio (cofre.html
// avulso) fica o vazio que veio no markup. (dem b8602a3a)
const TEXTO_PRIMEIRO_IMOVEL = 'Cadastre um imóvel — ou envie uma foto, documento, contrato aluguel ou Guia IPTU e a Raiz IA preenche por você. Depois você adiciona contrato e acompanha os recebimentos.'; // sem contexto
// v1.173.0 (dem 0b6e3196) — o texto vem do contexto da campanha (fn_comunicacao_contexto_servidor v3): convite e exemplos
// dos ramos da empresa, as mesmas palavras do passo "Comece pelo primeiro cadastro". Sem contexto, frase de antes.
let _ctxConvite = null; // { cliente, em, ctx } — 60 s, como o "Comece por aqui"
async function contextoConvite() {
    if (!estado.clienteId || !estado.pessoa?.id) return null;
    if (_ctxConvite && _ctxConvite.cliente === estado.clienteId && Date.now() - _ctxConvite.em < 60000) return _ctxConvite.ctx;
    try {
        const { data, error } = await api.dbAuth.rpc('fn_comunicacao_contexto_servidor', { p_pessoa_id: estado.pessoa.id, p_cliente_id: estado.clienteId });
        if (error) throw error;
        _ctxConvite = { cliente: estado.clienteId, em: Date.now(), ctx: data || null };
        return _ctxConvite.ctx;
    } catch (e) { console.warn('[vazio] contexto:', e.message); return null; }
}
const pelo = s => s.replace(/^o /, 'pelo ').replace(/^a /, 'pela ').replace(/^os /, 'pelos ').replace(/^as /, 'pelas ');
async function desenharVazioAtivos(el) {
    const gate = window.podeUsar ? window.podeUsar('cofre.ver') : { ok: true };
    if (!gate.ok) { explicarListaVazia(el); return; }
    if (typeof window.rzVazio !== 'function') return;
    const ctx = await contextoConvite();
    const r = ramoDaLente();
    const ia = { rotulo: 'Enviar documento', codigo: 'cofre.analisar_ia', aoTocar: () => window.dispatchEvent(new CustomEvent('cofre:abrir-upload-home')) };
    const fr = r !== 'tudo' ? ctx?.frasesRamo?.[r] : null;
    if (fr?.convite) { // lente de um ramo com frase: "Comece pela primeira pessoa da família"
        el.innerHTML = window.rzVazio({
            dominio: 'ativos', id: 'ativos-lista',
            titulo: `Comece ${pelo(fr.convite)}`,
            beneficio: `Cadastre ${fr.convite} — ou envie uma foto ou um documento${fr.exemplo ? `, como ${fr.exemplo},` : ''} e a Raiz IA preenche por você. Depois você acompanha tudo por aqui.`,
            acaoIA: ia,
            acaoManual: { rotulo: 'Fazer o primeiro cadastro', codigo: 'cofre.ativos.criar', aoTocar: () => abrirFormAtivo() },
        });
        refrescarIcones();
        return;
    }
    if (r === 'tudo' && ctx?.convitePrimeiro) { // a mesma frase e a mesma porta do passo da campanha
        el.innerHTML = window.rzVazio({
            dominio: 'ativos', id: 'ativos-lista',
            titulo: 'Comece pelo primeiro cadastro',
            beneficio: `Cadastre ${ctx.convitePrimeiro} — ou envie uma foto ou um documento${ctx.exemplosDocumento ? `, como ${ctx.exemplosDocumento},` : ''} e a Raiz IA preenche por você. Depois você acompanha tudo por aqui.`,
            acaoIA: ia,
            acaoManual: { rotulo: 'Fazer o primeiro cadastro', codigo: 'cofre.ativos.criar', aoTocar: () => (typeof window.rzAbrirMaisAtivos === 'function' ? window.rzAbrirMaisAtivos() : abrirFormAtivo()) },
        });
        refrescarIcones();
        return;
    }
    // v1.121.0 (item 33) — numa lente de ramo sem frase própria, o convite fala da unidade do ramo e o cadastro abre
    // com as categorias do ramo
    const un = r !== 'tudo' && typeof rzRamoInfo === 'function' ? rzRamoInfo(r)?.unidade_singular : null;
    if (un && r !== 'imoveis') {
        const fem = /^Nova/.test(rotuloNovoAtivo());
        el.innerHTML = window.rzVazio({
            dominio: 'ativos', id: 'ativos-lista',
            titulo: `Comece pel${fem ? 'a primeira' : 'o primeiro'} ${un}`,
            beneficio: `Cadastre ${fem ? 'a primeira' : 'o primeiro'} ${un} — ou envie um documento e a Raiz IA preenche por você. Depois você acompanha usos, itens de controle e resultado.`,
            acaoIA: { rotulo: 'Enviar documento', codigo: 'cofre.analisar_ia', aoTocar: () => window.dispatchEvent(new CustomEvent('cofre:abrir-upload-home')) },
            acaoManual: { rotulo: `Cadastrar ${un}`, codigo: 'cofre.ativos.criar', aoTocar: () => abrirFormAtivo() },
        });
        refrescarIcones();
        return;
    }
    el.innerHTML = window.rzVazio({
        dominio: 'ativos', id: 'ativos-lista',
        titulo: 'Comece pelo primeiro imóvel',
        beneficio: TEXTO_PRIMEIRO_IMOVEL,
        acaoIA: { rotulo: 'Enviar documento', codigo: 'cofre.analisar_ia', aoTocar: () => window.dispatchEvent(new CustomEvent('cofre:abrir-upload-home')) },
        acaoManual: { rotulo: 'Cadastrar primeiro imóvel', codigo: 'cofre.ativos.criar', aoTocar: () => abrirFormAtivoComCategoria('imovel_predial') },
    });
    refrescarIcones();
}

// Lista vazia: distingue "não tem ativo" de "não pode ver" (licença/plano).
function explicarListaVazia(el) {
    const gate = window.podeUsar ? window.podeUsar('cofre.ver') : { ok: true };
    if (gate.ok) return; // estado vazio normal, já está no markup
    // 09/09: confirmado com o Nicola que licença vencida NÃO corta acesso hoje
    // (o padrão é seguir alertando — suspensão/expiração é a frente A.22). Este
    // estado cobre só falta de permissão de perfil, que é o que a RLS checa.
    const porLicenca = ['sem_licenca', 'licenca_expirada', 'suspenso'].includes(gate.motivo);
    el.innerHTML = `
        <i data-lucide="${porLicenca ? 'lock' : 'eye-off'}" style="width:40px;height:40px;color:var(--sage)" class="mx-auto mb-2"></i>
        <p class="text-sm font-semibold">${porLicenca ? 'Acesso bloqueado nesta empresa' : 'Sem acesso aos ativos'}</p>
        <p class="text-xs mb-3" style="color:var(--sage)">${porLicenca
            ? 'Os ativos continuam guardados — o bloqueio é da licença desta empresa, não dos dados.'
            : 'Seu perfil não tem permissão para ver os ativos desta empresa.'}</p>
        ${porLicenca ? `<button data-action="ir-licenca" class="px-4 py-2 rounded-xl text-sm font-semibold text-white" style="background:var(--pine)">Ver licença</button>` : ''}`;
    refrescarIcones();
}

// ============================================================================
// CHIPS DE TIPO — "Fase A" da fusão Ativos/Imóveis (v1.5.0, 31/08/2026,
// pedido explícito). Agrupa os 10 tipos granulares (usados no dropdown
// fino do modal "Buscar/Filtrar", que continua existindo do lado disso)
// em 4 chips largos, batendo com o protótipo (PROTOTIPO_MODULO_UNICO_
// RAIZ_v1_0.html): Todos/Imóveis/Veículos/Outros, cada um com contador
// ao vivo. Chamada de dentro de renderAtivosLista() — nunca precisa ser
// chamada separadamente, os contadores ficam sempre sincronizados com a
// lista atual sem eu ter que caçar todos os outros call-sites de
// renderAtivosLista() espalhados pelo app.
// ============================================================================
// v1.85.0 (F21/F22) — a lista de chips passa a ser recalculada pela lente (recalcularGruposChip): em Todo o
// patrimônio, um chip por ramo (tocar troca a lente); num ramo, um chip por segmento. Esta é a lista de antes,
// que ainda vale enquanto o catálogo de ramos não carregou.
let GRUPOS_CHIP_TIPO = [
    { rotulo: 'Todos', tipos: null },
    // v1.75.0 (F2.2) — chip de ação: tipos [] = sem filtro de tipo; filtra pelos ativos com alerta
    { rotulo: 'Com alerta', tipos: [], alerta: true },
    // v1.32.1 (E4.2 fatia B) — cada grupo aceita valor antigo E novo
    { rotulo: 'Imóveis', tipos: ['imovel', 'terreno', 'imovel_predial', 'imovel_territorial'] },
    { rotulo: 'Veículos', tipos: ['veiculo', 'veiculo_blindado'] },
    // pessoa é ativo de gestão, não de patrimônio: recorte próprio, fora de "Outros" (dem f3e6cd27)
    { rotulo: 'Pessoas', tipos: ['vida'] },
    { rotulo: 'Outros', tipos: ['vida_protecao', 'obra_arte', 'aeronave', 'embarcacao', 'colecao_bem_valor', 'outro', 'bem_valor'] },
];

// Índice do chip ativo — 0 ("Todos") é o estado inicial. Só muda quando
// a própria pessoa clica num chip (aplicarFiltroChipAtivos); escolher um
// subtipo fino pelo dropdown do modal não mexe aqui de propósito (são 2
// filtros independentes, o dropdown fino não tem chip correspondente 1:1).
let chipAtivoAtual = 0;
let segmentoChip = null; // v1.85.0 (F22) — segmento do chip aceso, num ramo
// v1.120.0 (L5-5, dem 9404081c) — ativos arquivados: lidos uma vez (chip "Arquivados" no fim da fileira) e relidos quando
// um ativo é arquivado, reativado ou excluído. null = ainda não lidos.
let ativosArquivados = null;
let lendoArquivados = false;
function garantirArquivados() {
    if (ativosArquivados !== null || lendoArquivados || !estado.clienteId) return;
    lendoArquivados = true;
    api.listarAtivosArquivados(estado.clienteId).then(l => { ativosArquivados = l; })
        .catch(e => { console.warn('[cofre-ativos] arquivados:', e?.message || e); ativosArquivados = []; })
        .finally(() => { lendoArquivados = false; if (document.getElementById('ativos-lista')) renderChipsAtivos(); });
}
if (typeof window !== 'undefined') window.addEventListener('cofre:recarregar-ativos', () => { ativosArquivados = null; });
const arquivadosDaLente = () => (ativosArquivados || []).filter(a => naLente(a, ramoDaLente()));

// ---- Ramo da lente (F21) -------------------------------------------------------------------------
// v1.124.0 (item 44, Nicola 19/10 12:44: "Ver só" filtra só a tela de Patrimônio) — a lente do app (cabeçalho) e o "Ver só"
// desta tela: ramoDaLente() é o ramo EFETIVO da tela (lente do app; em Todo o patrimônio, o "Ver só" escolhido); a lente do
// app pura é ramoDaLenteApp(). Trocar a lente do app desfaz o "Ver só".
const ramoDaLenteApp = () => (typeof window !== 'undefined' && typeof window.rzRamoAtual === 'function') ? window.rzRamoAtual() : 'tudo';
let verSoRamo = null;
// v1.126.0 (item 48) — ramos recolhidos na lista (só nesta sessão do app)
const ramosRecolhidos = new Set();
// v1.182.0 (dem 6380d824) — empreendimentos fechados e os que já mostram todos os bens, enquanto o app está aberto
const empsRecolhidos = new Set(); const empsVerTodos = new Set();
if (typeof window !== 'undefined') {
    window.__rzAlternarEmp = (k) => { empsRecolhidos.has(k) ? empsRecolhidos.delete(k) : empsRecolhidos.add(k); redesenharComFiltros(); };
    window.__rzVerTodosEmp = (k) => { empsVerTodos.add(k); redesenharComFiltros(); };
}
if (typeof window !== 'undefined') window.__rzAlternarRamo = (cod) => { ramosRecolhidos.has(cod) ? ramosRecolhidos.delete(cod) : ramosRecolhidos.add(cod); redesenharComFiltros(); };
let modoArquivados = false; // v1.124.0 — Arquivados abre pelo ⋮ (sai dos chips)
const ramoDaLente = () => { const l = ramoDaLenteApp(); return l !== 'tudo' ? l : (verSoRamo || 'tudo'); };
// v1.125.0 (item 45, Nicola 19/10 17:02) — sem "Ver só"/"Ver todos": quem chega do Hoje (árvore) cai em Todo o patrimônio na
// faixa daquele ramo (rola até ela). verSoRamo fica sempre null.
export function verSoRamoPatrimonio(r) {
    verSoRamo = null; modoArquivados = false; chipAtivoAtual = 0; segmentoChip = null; redesenharComFiltros();
    if (r) setTimeout(() => document.getElementById('rz-ramo-faixa-' + String(r).replace(/[^a-z_]/g, ''))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
}
export function verArquivados() { modoArquivados = true; chipAtivoAtual = 0; segmentoChip = null; garantirArquivados(); redesenharComFiltros(); }
if (typeof window !== 'undefined') { window.rzPatrimonioVerSo = verSoRamoPatrimonio; window.rzPatrimonioArquivados = verArquivados; }
// v1.168.0 (ficha tipo em mais de um ramo, D4/D5) — o ramo vigente na data (uso/contrato; fn_entidade_status.ramo_vigente) e o
// teste da lente: o bem aparece na lente do ramo prioritário (o dele) e na do ramo vigente
const ramoVigenteLista = (a) => (typeof window !== 'undefined' && typeof window.rzStatusDoAtivo === 'function' ? window.rzStatusDoAtivo(a.id)?.ramo_vigente : null) || null;
// v1.169.0 (Onda 5a, dem 679b2700) — 2+ ramos na lente do app (window.RZ_RAMOS_LENTE): em "Todo" mostra só os ramos marcados
const ramosDaLenteApp = () => (typeof window !== 'undefined' && Array.isArray(window.RZ_RAMOS_LENTE) && window.RZ_RAMOS_LENTE.length > 1) ? window.RZ_RAMOS_LENTE : null;
const naUmRamo = (a, r) => ramoDoAtivoLista(a) === r || ramoVigenteLista(a) === r;
const naLente = (a, r) => r === 'tudo' ? (!ramosDaLenteApp() || ramosDaLenteApp().some(x => naUmRamo(a, x))) : naUmRamo(a, r);
function ramoDoAtivoLista(a) {
    const det = tipoDoCatalogo(a.tipo_detalhe_id);
    if (typeof rzRamoDoAtivo === 'function') return rzRamoDoAtivo({ id: a.id, ramo: a.ramo, modelo_repouso: a.modelo_repouso, tipo_ativo: a.tipo_ativo, tipo_detalhe: det }); // F25: modelo vigente
    return det?.ramo || 'outros';
}
// v1.162.0 — chip Itens só com comercial.itens liberado no plano (porta de licença, comum-licenca.js)
// v1.164.0 — Configurações › Comercial (conta.js) abre o Patrimônio na lente Comercial já no chip Itens
let pedirChipItens = false;
if (typeof window !== 'undefined') window.rzAbrirItensComercial = () => { pedirChipItens = true; redesenharComFiltros(); };
const comercialItensLiberado = () => typeof window !== 'undefined' && typeof window.podeUsar === 'function' && window.podeUsar('comercial.itens').ok === true;
const segmentoDoAtivo = (a) => tipoDoCatalogo(a.tipo_detalhe_id)?.segmento || 'Outros';
// v1.102.0 (usos fatia 3, D3-2) — a lista e os contadores mostram só os principais; unidade, área e integrante aparecem
// dentro do principal (card no Resumo). estado.ativos continua com todos (a ficha do subativo abre por ele; a busca acha).
const principais = () => estado.ativos.filter(a => !a.ativo_principal_id);
const ativosDoRamo = () => { const r = ramoDaLente(); return r === 'tudo' && !ramosDaLenteApp() ? principais() : principais().filter(a => naLente(a, r)); };
function recalcularGruposChip() {
    if (typeof rzRamoInfo !== 'function' || typeof RZ_RAMOS === 'undefined') return; // cofre.html avulso: chips de sempre
    const r = ramoDaLente();
    // v1.188.0 (E5d) — filtros de situação; só aparecem com bem naquela situação
    const sit = [...(r === 'tudo' ? [['Vidas', 'vida']] : []), ...(r === 'tudo' || r === 'imoveis' ? [['Alugados', 'alugado'], ['Livres', 'livre']] : []), ...(r === 'familia' ? [] : [['Sem valor', 'semvalor']])]
        .map(([rotulo, situacao]) => ({ rotulo, tipos: [], situacao }));
    const base = [{ rotulo: 'Todos', tipos: null }, ...sit, { rotulo: 'Com alerta', tipos: [], alerta: true }];
    if (r === 'tudo') {
        // v1.121.0 (item 31, Nicola 19/10 11:19: "não quero que os chips filtrem os ramos") — em Todo o patrimônio, sem chip
        // de ramo (o ramo se escolhe na lente do cabeçalho): Todos, Com alerta e Arquivados
        GRUPOS_CHIP_TIPO = base;
    } else {
        // v1.118.0 (L5-2, D3) — segmentos na ordem do catálogo (menor ativo_tipos.ordem do segmento), não alfabética:
        // Agro = Propriedades rurais · Lavouras · Máquinas agrícolas · Estruturas
        const ordem = new Map();
        ativosDoRamo().forEach(a => { const sg = segmentoDoAtivo(a); const o = tipoDoCatalogo(a.tipo_detalhe_id)?.ordem ?? 999; if (!ordem.has(sg) || o < ordem.get(sg)) ordem.set(sg, o); });
        GRUPOS_CHIP_TIPO = base.concat([...ordem.keys()].sort((x, y) => (ordem.get(x) - ordem.get(y)) || x.localeCompare(y, 'pt-BR')).map(sg => ({ rotulo: sg, tipos: [], segmento: sg })));
        // v1.162.0 — lente Comercial: o catálogo do que a empresa vende, ao lado dos ativos (FICHA_RECEITA §11)
        if (r === 'comercial') GRUPOS_CHIP_TIPO = GRUPOS_CHIP_TIPO.concat([{ rotulo: 'Itens', comercial: 'itens', bloqueado: !comercialItensLiberado() }, { rotulo: 'Tabelas', comercial: 'tabelas', bloqueado: !comercialItensLiberado() }]); // v1.165.0 Tabelas // v1.164.0 — sempre; sem plano, com cadeado
    }
    // v1.124.0 — "Ver só" (item 44): na frente, o chip "Ver todos" que desfaz; Arquivados (pelo ⋮): um chip só, que fecha
    if (verSoRamo && ramoDaLenteApp() === 'tudo') GRUPOS_CHIP_TIPO = [{ rotulo: 'Ver todos', tipos: null, sair: 'ramo' }].concat(GRUPOS_CHIP_TIPO.map(g => g.rotulo === 'Todos' ? { ...g, rotulo: (typeof rzRamoInfo === 'function' && rzRamoInfo(verSoRamo)?.nome) || 'Todos' } : g));
    if (modoArquivados) GRUPOS_CHIP_TIPO = [{ rotulo: 'Arquivados', tipos: [], arquivados: true, sair: 'arquivados' }];
    if (verSoRamo && ramoDaLenteApp() === 'tudo' && !modoArquivados && chipAtivoAtual === 0) chipAtivoAtual = 1;
    if (chipAtivoAtual >= GRUPOS_CHIP_TIPO.length) { chipAtivoAtual = 0; segmentoChip = null; }
    if (pedirChipItens) { const iItens = GRUPOS_CHIP_TIPO.findIndex(g => g.comercial === 'itens'); if (iItens > 0) { chipAtivoAtual = iItens; pedirChipItens = false; } } // v1.164.0
}
if (typeof window !== 'undefined') {
    window.addEventListener('raiz:ramo', () => {
        chipAtivoAtual = 0; segmentoChip = null; verSoRamo = null; modoArquivados = false;
        if (document.getElementById('ativos-lista')) renderAtivosLista('', document.getElementById('filtro-ativo-busca')?.value || '');
    });
}

// Ativos que passam pela busca (texto, tipo fino, situação, alerta) — sem o recorte do chip. É sobre eles
// que os chips contam: com a busca ligada, o número do chip é o que aparece ao tocar nele. (dem 1f98c359)
function ativosDaBusca() {
    const termo = (campoFiltro('filtro-ativo-busca')?.value || '').toLowerCase().trim();
    const tipoFino = campoFiltro('filtro-ativo-tipo')?.value || '';
    const filtroStatus = campoFiltro('filtro-ativo-status')?.value || '';
    const filtroAlerta = campoFiltro('filtro-ativo-alerta')?.value || '';
    if (!termo && !tipoFino && !filtroStatus && !filtroAlerta) return ativosDoRamo();
    const ocorrenciasPorAtivo = {};
    estado.ocorrenciasAbertas.forEach(oc => {
        const idAtivo = oc.cofre_itens_controle?.ativo_id;
        if (idAtivo) (ocorrenciasPorAtivo[idAtivo] = ocorrenciasPorAtivo[idAtivo] || []).push(oc);
    });
    return ativosDoRamo().filter(a => {
        if (tipoFino && a.tipo_ativo !== tipoFino) return false;
        const resumo = ehCategoriaImovel(a.tipo_ativo) ? resumoImoveisPorId.get(a.id) : null;
        if (termo && !ativoBateComTexto(a, resumo, termo, ocorrenciasPorAtivo)) return false;
        if (filtroStatus) {
            const [campo, valor] = filtroStatus.split(':');
            if (campo === 'prop' && resumo?.status !== valor) return false;
            if (campo === 'ativo' && (a.status || 'ativo') !== valor) return false;
        }
        if (filtroAlerta) {
            const tem = (ocorrenciasPorAtivo[a.id] || []).length > 0;
            if (filtroAlerta === 'com' ? !tem : tem) return false;
        }
        return true;
    });
}

// v1.166.0 (demanda df13dba3, FICHA_CONTAGEM_ATIVOS_E_VIDAS_RAIZ v1.1.0, de acordo do Nicola 16/11 23:41) — contagem única:
// ativo = pai e filhos não arquivados que não são vida; vida = pessoa (o grupo "Família …" é agrupamento e não conta). A mesma
// regra vale no cabeçalho do app (window.rzContagemAtivos), na faixa do ramo, no título do grupo e nos chips; o banco usa a
// mesma no Hoje, no relatório executivo e na cota (migration contagem_ativos_v1).
function ehVidaPessoa(a) {
    if (a.tipo_ativo !== 'vida') return false;
    const cod = tipoDoCatalogo(a.tipo_detalhe_id)?.codigo;
    return cod ? cod !== 'familia' : !(estado.ativos || []).some(f => f.ativo_principal_id === a.id);
}
// v1.192.0 — animais por lote (indivíduos que não saíram), lidos uma vez por minuto; a lista se redesenha quando chegam
let animaisLote = { cliente: null, em: 0, n: new Map(), lendo: false };
function garantirAnimais() {
    const lotes = (estado.ativos || []).filter(a => a.tipo_ativo === 'pecuaria' && (a.status || 'ativo') === 'ativo'), cli = estado.clienteId;
    if (animaisLote.cliente !== cli) animaisLote = { cliente: cli, em: 0, n: new Map(), lendo: false };
    if (!lotes.length || !cli || animaisLote.lendo || Date.now() - animaisLote.em < 60000) return;
    const eu = animaisLote; eu.lendo = true;
    Promise.all(lotes.map(l => api.dbAuth.from('ativo_membros').select('id', { count: 'exact', head: true }).eq('ativo_id', l.id).eq('modo', 'individuo').neq('situacao', 'saiu')
        .then(r => (r.error ? null : [l.id, r.count || 0]), () => null))).then(L => {
        eu.lendo = false; eu.em = Date.now();
        const novo = new Map(L.filter(Boolean)), mudou = [...novo].some(([k, v]) => eu.n.get(k) !== v);
        eu.n = novo;
        if (mudou && animaisLote === eu) redesenharComFiltros();
    });
}
const animaisDe = (lista) => (lista || []).reduce((t, a) => t + (animaisLote.n.get(a.id) || 0) + (a.ativo_principal_id ? 0 : filhosDe(a).reduce((s, f) => s + (animaisLote.n.get(f.id) || 0), 0)), 0);
// valor do bem com o dos lotes de animais dentro dele: a terra e o rebanho são patrimônios distintos, então somam
const valorComRebanho = (a) => Number(a.valor_referencia || 0) + (a.ativo_principal_id ? 0 : filhosDe(a).reduce((s, f) => s + (f.tipo_ativo === 'pecuaria' || f.tipo_ativo === 'maquina' ? Number(f.valor_referencia || 0) : 0), 0)); // v1.199.0: e o das máquinas
const animaisTxt = (n) => `${Number(n).toLocaleString('pt-BR')} ${n === 1 ? 'animal' : 'animais'}`;
function contarItens(lista) {
    let ativos = 0, vidas = 0;
    const filhos = (estado.ativos || []).filter(f => f.ativo_principal_id && (f.status || 'ativo') !== 'arquivado');
    (lista || []).forEach(p => [p, ...(p.ativo_principal_id ? [] : filhos.filter(f => f.ativo_principal_id === p.id))].forEach(x => {
        if ((x.status || 'ativo') === 'arquivado') return;
        if (x.tipo_ativo === 'vida') { if (ehVidaPessoa(x)) vidas++; } else ativos++;
    }));
    return { ativos, vidas, total: ativos + vidas };
}
window.rzContagemAtivos = () => contarItens((estado.ativos || []).filter(a => !a.ativo_principal_id));
window.rzContagemAtivosTexto = () => { // cabeçalho do app: "5 ativos · 6 vidas"
    const c = window.rzContagemAtivos();
    return [c.ativos && `${c.ativos} ${c.ativos === 1 ? 'ativo' : 'ativos'}`, c.vidas && `${c.vidas} ${c.vidas === 1 ? 'vida' : 'vidas'}`].filter(Boolean).join(' · ');
};

function renderChipsAtivos() {
    const wrap = document.getElementById('ativos-chips-tipo');
    if (!wrap) return; // cofre.html standalone não tem este container ainda — no-op seguro
    const comAlerta = ativosComAlerta(); // v1.75.0 (F2.2)
    garantirArquivados();
    const base = ativosDaBusca(); // dem 1f98c359 — o contador conta o que a busca deixou
    // F2.4 (UXR-13/14/15) — Todos → ação (com ponto) → recorte (só grupos com ativo) → convite.
    const pt = piorSeveridadeAtivos();
    const chips = GRUPOS_CHIP_TIPO.map((g, i) => {
        if (g.comercial) return `<button type="button" data-action="filtrar-ativos-chip" data-chip-indice="${i}" class="rz-chip${i === chipAtivoAtual ? ' rz-on' : ''}${g.bloqueado ? ' rz-off' : ''}">${escapeHtml(g.rotulo)}</button>`; // v1.162.0 · v1.164.0 cadeado
        const qtd = g.arquivados ? arquivadosDaLente().length // v1.120.0 (L5-5) — só aparece com arquivado
            : g.alerta ? base.filter(a => comAlerta.has(a.id)).length
            : g.situacao ? (g.situacao === 'vida' ? contarItens(base.filter(a => bateSituacao(a, 'vida'))).vidas : base.filter(a => bateSituacao(a, g.situacao)).length) // v1.188.0
            : g.ramo ? contarItens(principais().filter(a => ramoDoAtivoLista(a) === g.ramo)).total // v1.85.0 (F21) — chip de ramo · df13dba3: pais e filhos
            : g.segmento ? contarItens(base.filter(a => segmentoDoAtivo(a) === g.segmento)).total // v1.85.0 (F22) — chip de segmento
            : contarItens(g.tipos ? base.filter(a => g.tipos.includes(a.tipo_ativo)) : base).total; // df13dba3 — pais e filhos; vida só pessoa
        const ativo = i === chipAtivoAtual;
        if (g.sair) return `<button type="button" data-action="filtrar-ativos-chip" data-chip-indice="${i}" class="rz-chip${g.sair === 'arquivados' ? ' rz-on' : ''}" aria-label="${g.sair === 'ramo' ? 'Ver todos os ramos' : 'Fechar arquivados'}"><svg data-lucide="x" style="width:13px;height:13px;vertical-align:-2px"></svg> ${escapeHtml(g.rotulo)}${g.sair === 'arquivados' ? ` <span class="rz-n">${qtd}</span>` : ''}</button>`;
        if ((g.alerta || g.arquivados) && !qtd && !ativo) return ''; // chip de ação só aparece com contador > 0 (UXR-15)
        if (g.tipos && g.tipos.length && !qtd && !ativo) return ''; // recorte vazio vira convite (abaixo)
        if ((g.ramo || g.segmento || g.situacao) && !qtd && !ativo) return ''; // v1.85.0 — ramo/segmento vazio não aparece
        const ponto = g.alerta && qtd ? `<span class="rz-pt ${pt}" aria-hidden="true"></span>` : '';
        return `<button type="button" data-action="filtrar-ativos-chip" data-chip-indice="${i}" class="rz-chip${ativo ? ' rz-on' : ''}">${ponto}${escapeHtml(g.rotulo)} <span class="rz-n">${qtd}</span></button>`;
    }).join('');
    const temCategoria = new Set(principais().map(a => categoriaDoAtivo(a.tipo_ativo)));
    const convites = principais().length && ramoDaLente() === 'tudo' ? CATEGORIAS_ATIVO.filter(c => ROTULO_CONVITE[c] && !temCategoria.has(c))
        .map(c => `<button type="button" class="rz-chip rz-chip-convite" onclick="window.__rzConviteAtivo && window.__rzConviteAtivo('${c}')" aria-label="Cadastrar ${escapeHtml(ROTULO_CONVITE[c])}">+ ${escapeHtml(ROTULO_CONVITE[c])} <span class="rz-n">0</span></button>`).join('') : '';
    wrap.innerHTML = chips + convites;
    // v1.9.0 (02/09/2026, pedido explícito: "os chips devem correr na
    // horizontal mas sem deixar a mostra a rolagem") — a barra em si já
    // estava escondida (.raiz-sem-scrollbar, ver ativos-markup.js), mas
    // nada garantia que a fileira sempre DESCANSA encostada à esquerda:
    // se a pessoa arrastasse pra ver "Outros" e depois trocasse de chip,
    // o innerHTML era reconstruído no MESMO elemento, e sobrar scroll
    // residual fazia o 1º chip ("Todos") aparecer cortado mesmo sem
    // ninguém estar arrastando — o efeito que o Nicola reportou. Reset
    // explícito, incondicional, depois de toda renderização.
    wrap.scrollLeft = 0;
}

// ---- Busca da lista (F2.3, dem fcd3008d) -------------------------------------------------------
let ultimaContagemAtivos = 0;
const campoFiltro = (id) => document.getElementById(id);

// v1.89.0 (dem 28aa5ce1) — barra digitável (v1.90.0: sem ícone de filtros; os chips já filtram).
function atualizarRotuloBuscaAtivos() {
    if (typeof window === 'undefined') return;
    const oculto = campoFiltro('filtro-ativo-busca');
    if (typeof window.rzBuscaInline === 'function') {
        const el = window.rzBuscaInline('ativos-busca-q', (v) => { if (oculto) oculto.value = v; redesenharComFiltros(); });
        // vindo de fora (busca universal, limpar): a barra mostra o termo; nunca reescreve enquanto a pessoa digita
        if (el && oculto && document.activeElement !== el && el.value.trim() !== oculto.value) { el.value = oculto.value; el._rzMarcar && el._rzMarcar(); }
    }
}

// × da barra (dem 1f98c359): limpa texto, tipo fino, situação e alerta; o chip escolhido continua.
function limparBuscaAtivos() {
    ['filtro-ativo-busca', 'filtro-ativo-tipo', 'filtro-ativo-status', 'filtro-ativo-alerta'].forEach(id => { if (campoFiltro(id)) campoFiltro(id).value = ''; });
    redesenharComFiltros();
}

function redesenharComFiltros() {
    const tipo = campoFiltro('filtro-ativo-tipo')?.value || '';
    // tipo fino escolhido na busca vale sobre o chip; sem ele, o chip aceso continua valendo
    const tipos = tipo || (chipAtivoAtual > 0 ? GRUPOS_CHIP_TIPO[chipAtivoAtual]?.tipos : '');
    renderAtivosLista(tipos, campoFiltro('filtro-ativo-busca')?.value || '');
}

// Critério de texto da lista de Ativos, usado também pela busca universal do Hoje (F2.3b): o número
// que o Hoje mostra é o mesmo que a lista mostra depois de "Ver todos". termo já em minúsculas.
function ativoBateComTexto(a, resumo, termo, ocorrenciasPorAtivo) {
    if ((a.nome_exibicao || '').toLowerCase().includes(termo)) return true;
    if (resumo?.contratoPrincipal?.locatario && resumo.contratoPrincipal.locatario.toLowerCase().includes(termo)) return true;
    if ((window.__rzRelacionadosPorAtivo?.get(a.id) || '').includes(termo)) return true; // v1.151.0 — administradora, fiador, proprietário…
    if ([a, resumo || {}].some(o => [o.endereco_rua, o.endereco_num, o.endereco_bairro, o.endereco_cidade].filter(Boolean).join(' ').toLowerCase().includes(termo))) return true; // v1.174.0 — endereço
    const ocorrencias = ocorrenciasPorAtivo[a.id] || [];
    return ocorrencias.some(oc => (oc.cofre_itens_controle?.titulo || '').toLowerCase().includes(termo));
}

// Busca universal do Hoje (F2.3b): ativos que batem com o texto, já no formato de linha do resultado.
export function buscarAtivosTexto(termoBruto) {
    const termo = String(termoBruto || '').toLowerCase().trim();
    if (!termo) return [];
    const ocorrenciasPorAtivo = {};
    estado.ocorrenciasAbertas.forEach(oc => {
        const idAtivo = oc.cofre_itens_controle?.ativo_id;
        if (idAtivo) (ocorrenciasPorAtivo[idAtivo] = ocorrenciasPorAtivo[idAtivo] || []).push(oc);
    });
    return estado.ativos.filter(a => {
        const resumo = ehCategoriaImovel(a.tipo_ativo) ? resumoImoveisPorId.get(a.id) : null;
        return ativoBateComTexto(a, resumo, termo, ocorrenciasPorAtivo);
    }).map(a => {
        const resumo = ehCategoriaImovel(a.tipo_ativo) ? resumoImoveisPorId.get(a.id) : null;
        const sub = [resumo?.empreendimento, resumo?.contratoPrincipal?.locatario].filter(Boolean).join(' · ') || rotuloTipoAtivo(a.tipo_ativo);
        return { id: a.id, nome: a.nome_exibicao || 'Ativo', sub, icone: (n => n.startsWith('rz-') ? 'user' : n)(iconeDoAtivo(a)) };
    });
}

// "Ver todos" da busca universal: a lista de Ativos com o termo na barra e os demais filtros limpos.
export function verAtivosComTexto(termoBruto) {
    ['filtro-ativo-tipo', 'filtro-ativo-status', 'filtro-ativo-alerta'].forEach(id => { if (campoFiltro(id)) campoFiltro(id).value = ''; });
    if (campoFiltro('filtro-ativo-busca')) campoFiltro('filtro-ativo-busca').value = String(termoBruto || '').trim();
    renderAtivosLista('', campoFiltro('filtro-ativo-busca')?.value || '');
}

// Sheet de busca da lista de Ativos (no app). No cofre.html avulso, o dispatch abre o popup de sempre.
export function abrirBuscaAtivos() {
    if (typeof window.rzAbrirBuscaTela !== 'function') return;
    const opcoes = (id) => Array.from(campoFiltro(id)?.options || []).map(o => ({ valor: o.value, rotulo: o.textContent.trim() }));
    const grupo = (titulo, id) => ({ titulo, opcoes: opcoes(id), valor: () => campoFiltro(id)?.value || '',
        aoEscolher: (v) => { if (campoFiltro(id)) campoFiltro(id).value = v; redesenharComFiltros(); } });
    window.rzAbrirBuscaTela({
        titulo: 'Filtros', semTexto: true, // v1.89.0 — o texto é digitado na barra da tela
        grupos: [grupo('Tipo', 'filtro-ativo-tipo'), grupo('Situação', 'filtro-ativo-status'), grupo('Alerta', 'filtro-ativo-alerta')],
        contar: () => ultimaContagemAtivos, nomes: ['ativo', 'ativos'],
        aoLimpar: () => { ['filtro-ativo-tipo', 'filtro-ativo-status', 'filtro-ativo-alerta'].forEach(id => { if (campoFiltro(id)) campoFiltro(id).value = ''; }); redesenharComFiltros(); }, // v1.89.0 — o texto da barra fica
    });
}

// Chamada pelo dispatch central (cofre-app.js, case 'filtrar-ativos-chip').
// Limpa o dropdown fino do modal de propósito — os 2 filtros de tipo não
// deveriam ficar "brigando" (um mostrando subtipo, outro mostrando
// grupo); clicar um chip sempre volta o dropdown fino pra "Todos os tipos".
export function aplicarFiltroChipAtivos(indice) {
    if (indice < 0 || indice >= GRUPOS_CHIP_TIPO.length) return;
    const g = GRUPOS_CHIP_TIPO[indice];
    if (g.sair === 'ramo') { verSoRamoPatrimonio(null); return; } // v1.124.0 — "Ver todos"
    if (g.sair === 'arquivados') { modoArquivados = false; chipAtivoAtual = 0; redesenharComFiltros(); return; }
    if (g.ramo && typeof window.escolherGeralRamo === 'function') { window.escolherGeralRamo(g.ramo); return; } // v1.85.0 — troca a lente
    chipAtivoAtual = indice;
    if (g.comercial) { renderAtivosLista([], document.getElementById('filtro-ativo-busca')?.value || ''); return; } // v1.162.0 — Itens
    segmentoChip = g.segmento || null;
    const selTipo = document.getElementById('filtro-ativo-tipo');
    if (selTipo) selTipo.value = '';
    const termoAtual = document.getElementById('filtro-ativo-busca')?.value || '';
    renderAtivosLista(g.segmento ? [] : g.tipos, termoAtual);
}

// v1.7.0 (31/08/2026, pedido explícito, "perdeu a formatação... como
// referência a lista de imóveis antiga") — resumoImoveisPorId é um Map
// carregado 1x (carregarResumoImoveisParaCards(), disparada em
// 'cofre:dados-carregados', mesmo padrão de popularSelectTipoAtivo())
// com empreendimento/tipo/finalidade/status/foto/contrato principal de
// TODOS os imóveis do cliente, numa tacada só — nunca 1 busca por card
// (isso sim deixaria a lista lenta de verdade).
let resumoImoveisPorId = new Map();

export async function carregarResumoImoveisParaCards() {
    try {
        resumoImoveisPorId = await api.buscarResumoImoveisParaCards(estado.clienteId);
    } catch (e) {
        console.warn('[cofre-ativos] Falha ao carregar resumo de imóveis pra cards:', e.message);
        return;
    }
    // Só re-renderiza se a lista já estiver montada em tela — sem
    // forçar a tela abrir, e preservando o filtro/chip que a pessoa já
    // tiver escolhido (nunca reseta pra "Todos" por baixo dos panos).
    const listaEl = document.getElementById('ativos-lista');
    if (!listaEl) return;
    const tiposFiltroAtual = chipAtivoAtual >= 0 ? GRUPOS_CHIP_TIPO[chipAtivoAtual]?.tipos : (document.getElementById('filtro-ativo-tipo')?.value || '');
    const termoAtual = document.getElementById('filtro-ativo-busca')?.value || '';
    renderAtivosLista(tiposFiltroAtual, termoAtual);
}

// NOVO v1.47.0 (pedido explícito — "para itens diferentes de imóvel,
// inclua informação do documento como placa, pra identificar o bem",
// depois de retirar o texto de categoria do card) — 1 campo estruturado
// por tipo (dados_especificos, ver CAMPOS_POR_TIPO_ATIVO_FALLBACK em
// cofre-validacoes.js) escolhido como "o" identificador oficial do bem:
// o mesmo que já é obrigatório no cadastro pra esse tipo, quando existe
// um. Tipo sem documento oficial (obra de arte, coleção, "outro") não
// tem chave aqui — o card cai só no valor, sem inventar rótulo vazio.
const CAMPO_IDENTIFICADOR_POR_TIPO = {
    veiculo: 'placa', veiculo_blindado: 'placa',
    aeronave: 'matricula_aeronave',
    embarcacao: 'registro_capitania',
    terreno: 'matricula', imovel: 'matricula', imovel_predial: 'matricula', imovel_territorial: 'matricula',
};
function identificadorDocumentoAtivo(a) {
    const campo = CAMPO_IDENTIFICADOR_POR_TIPO[a.tipo_ativo];
    if (!campo) return null;
    return a.dados_especificos?.[campo] || null;
}

// v1.108.0 (fatia 3c, Nicola 14/10 23:22: "os ativos queria que abrissem como as despesas no financeiro ou os alertas
// agrupados") — o principal com unidades, áreas ou integrantes ganha "N integrantes" na 2ª linha e, no lugar da seta, o
// chevron para baixo que abre os subativos logo abaixo, recuados (mesma gramática dos meses do Financeiro). Tocar no resto
// da linha continua abrindo a ficha.
const subativosAbertos = new Set();
function ativoComSubativosHtml(a) {
    const subs = estado.ativos.filter(x => x.ativo_principal_id === a.id && (x.status || 'ativo') === 'ativo')
        .sort((x, y) => String(x.nome_exibicao).localeCompare(String(y.nome_exibicao), 'pt-BR'));
    if (!subs.length) return ativoCardHtml(a);
    const info = typeof rzRamoInfo === 'function' ? rzRamoInfo(a.ramo) : null;
    const nomeSub = (subs.length === 1 ? info?.nome_subativo_singular : info?.nome_subativo_plural) || (subs.length === 1 ? 'subativo' : 'subativos');
    const aberto = subativosAbertos.has(a.id);
    let html = ativoCardHtml(a);
    // O grupo aparece no ícone: borda na cor do ramo e a quantidade no canto; o selo fica só com a classe
    // ("Disponível"), sem o resumo "0 de 1…" (dem 15146a34).
    const corRamo = `var(--ramo-cor-${(a.ramo || 'outros').replace(/[^a-z_]/g, '')})`;
    html = html.replace('<div class="rz-row rz-link"', `<div class="rz-row rz-link" style="--ramo-grupo:${corRamo}"`);
    html = html.replace(/<div class="rz-ic"([^>]*)>/, (m0, at) => `<div class="rz-ic rz-ic-grupo"${at.replace(' style="overflow:hidden"', '')} title="${subs.length} ${escapeHtml(nomeSub.toLowerCase())}">`);
    html = html.replace(/(<div class="rz-ic rz-ic-grupo"[^>]*>[\s\S]*?)(<\/div>)/, `$1<span class="rz-ic-n">${subs.length}</span>$2`);
    const st = typeof window.rzStatusDoAtivo === 'function' ? window.rzStatusDoAtivo(a.id) : null;
    if (st && st.rotulo && st.classe && st.rotulo !== st.classe) html = html.replace(escapeHtml(st.rotulo), escapeHtml(st.classe)).replace(st.rotulo, st.classe);
    // v1.121.0 (item 32, Nicola 19/10 11:19: "o que é 0 de 4? já tem 4 no ícone") — o resumo "N de M integrantes/áreas" sai da
    // etiqueta: fica a classe do uso (Vida, Disponível, Em produção…); a quantidade já está no ícone
    if (st && st.subativos && st.nome && st.classe && st.nome !== st.classe) html = html.replace(escapeHtml(st.nome), escapeHtml(st.classe));
    // v1.119.0 (item 30, Nicola 19/10 09:17: a faixa "▾ N áreas" aumentou demais a altura) — abre e fecha pela seta (▾ no lugar
    // da ›) e também pelo ícone com a quantidade; o resto da linha entra na ficha.
    const toggle = `onclick="event.stopPropagation(); window.__rzAlternarSubativos && window.__rzAlternarSubativos('${a.id}')"`;
    html = html.replace(/<div class="rz-ic rz-ic-grupo"/, `<div class="rz-ic rz-ic-grupo" role="button" tabindex="0" aria-label="${aberto ? 'Fechar' : 'Mostrar'} ${escapeHtml(nomeSub.toLowerCase())}" style="cursor:pointer" ${toggle}`);
    const k = html.lastIndexOf('<svg data-lucide="chevron-right" class="rz-chev"></svg>');
    const botao = `<button type="button" class="rz-subs-toggle" data-subs-toggle="${a.id}" aria-expanded="${aberto}" aria-label="${aberto ? 'Fechar' : 'Mostrar'} ${escapeHtml(nomeSub.toLowerCase())}" ${toggle}
        style="background:none;border:0;padding:10px 4px 10px 10px;margin:-10px -4px -10px -10px;color:inherit;cursor:pointer;display:flex"><svg data-lucide="${aberto ? 'chevron-up' : 'chevron-down'}" class="rz-chev"></svg></button>`;
    if (k >= 0) html = html.slice(0, k) + botao + html.slice(k + '<svg data-lucide="chevron-right" class="rz-chev"></svg>'.length);
    const filhos = subs.map(x => ativoCardHtml(x).replace('<div class="rz-row rz-link"', '<div class="rz-row rz-link rz-sub-row"')).join('');
    // v1.124.0 (item 40) — a linha sai do ícone do principal e chega ao ícone de cada sub-ativo (CSS .rz-subs, index)
    return html + `<div class="rz-subs${aberto ? '' : ' hidden'}" data-subs-de="${a.id}" style="--ramo-grupo:${corRamo}">${filhos}</div>`;
}
// v1.120.0 (L5-5) — linha do arquivado: o card de sempre com a etiqueta "Arquivado" no lugar do uso
function ativoCardArquivadoHtml(a) {
    const etq = typeof window.renderStatus === 'function' ? window.renderStatus('neu', 'Arquivado') : '<span class="rz-st rz-neu">Arquivado</span>';
    return ativoCardHtml(a).replace(/<div class="rz-tx-st">[\s\S]*?<\/div>/, '').replace(/(<b [^>]*>[\s\S]*?<\/b>)/, `$1<div class="rz-tx-st">${etq}</div>`);
}
window.__rzAlternarSubativos = (id, btn) => {
    const lista = document.querySelector(`[data-subs-de="${id}"]`);
    if (!lista) return;
    const abrir = lista.classList.contains('hidden');
    lista.classList.toggle('hidden', !abrir);
    if (abrir) subativosAbertos.add(id); else subativosAbertos.delete(id);
    const btnSeta = btn || document.querySelector(`[data-subs-toggle="${id}"]`); // a seta muda também quando o toque foi no ícone
    if (btnSeta) { btnSeta.setAttribute('aria-expanded', String(abrir)); btnSeta.innerHTML = `<svg data-lucide="${abrir ? 'chevron-up' : 'chevron-down'}" class="rz-chev"></svg>`; }
    refrescarIcones();
};

// v1.145.0 — dias (negativos) dos recebimentos em atraso do ativo, do mais antigo ao mais novo. Fonte: alertas do Motor já
// carregados pelo index (atraso_pagamento: mensalidade de contrato vencida e não recebida; detalhe.ativo_id = ativo do contrato).
function atrasosDeRecebimento(id) {
    try {
        return alertasDoMotorAgora().filter(r => r.tipo_alerta === 'atraso_pagamento' && r.detalhe?.ativo_id === id && r.dias != null && r.dias < 0)
            .map(r => r.dias).sort((x, y) => x - y);
    } catch (_) { return []; } // sem Motor (cofre.html)
}
// v1.145.0 — os alertas do Motor podem chegar DEPOIS da lista (entrada no app, troca de empresa). Desenhada sem eles, a lista
// fica sem o chip "Com alerta" certo e sem a linha do aluguel. Sem evento do index para isso, a lista confere a cada 1,5 s,
// por até 30 s, e se redesenha uma vez quando eles chegam (preservando chip e busca). Só arma quando desenhou sem alertas.
// v1.145.1 — mesma fonte do chip "Com alerta" (window.rzAtivosComAlerta, index): a lista da Agenda se tiver, senão a do Hoje
function alertasDoMotorAgora() {
    const a = (typeof alertasVisiveisTodos !== 'undefined' && alertasVisiveisTodos) || [];
    return a.length ? a : ((typeof geralVisiveisTodos !== 'undefined' && geralVisiveisTodos) || []);
}
let esperaAlertasMotor = null;
function esperarAlertasDoMotor() {
    if (esperaAlertasMotor || typeof window === 'undefined' || typeof alertasVisiveisTodos === 'undefined') return;
    if (alertasDoMotorAgora().length) return;
    let n = 0;
    esperaAlertasMotor = setInterval(() => {
        const chegou = alertasDoMotorAgora().length;
        if (chegou || ++n >= 20) { clearInterval(esperaAlertasMotor); esperaAlertasMotor = null; }
        if (chegou && document.getElementById('ativos-lista')?.offsetParent) redesenharComFiltros();
    }, 1500);
}

// v1.188.0 — extraídas do card do ativo, sem mudar a regra: o alerta da linha e a situação do imóvel
function alertaDaLinha(a) {
    // v1.189.0 — aviso desligado não alerta; evento que já passou não é pendência (a mesma regra dos Itens de controle)
    const ocorrenciasDoAtivo = estado.ocorrenciasAbertas.filter(oc => { const i = oc.cofre_itens_controle;
        return i?.ativo_id === a.id && i.alerta_ativo !== false && !(i.tipo === 'evento' && diasAte(oc.data_prevista_atual) < 0); });
    const proximo = ocorrenciasDoAtivo.map(oc => diasAte(oc.data_prevista_atual)).filter(d => d !== null).sort((x, y) => x - y)[0];
    // v1.21.0 — alerta de vencimento na MESMA linguagem do status (Nicola:
    // "tags diferentes ficou ruim"): ponto + rótulo via renderStatus.
    const rsA = (sem, t) => (typeof window.renderStatus === 'function') ? window.renderStatus(sem, t) : `<span class="rz-st rz-${sem}">${t}</span>`;
    // v1.44.0 (pedido explícito, 16/09) — "reduza o componente que mostra
    // o alarme": "Em dia" saiu (não é alarme, é ausência de um — repetia
    // o card inteiro sem alerta nenhum); só ocupa a extrema direita quando
    // há de fato algo a tratar (vencido ou vencendo em ≤30d), curto, como
    // o sinal de quantidade do Outlook.
    // CORRIGIDO v1.47.0 (padrão "há/em xx d", achado pelo Nicola —
    // print mostrando "29 dias" no card do ativo em vez de "Em 29d"):
    // só o dia exato do vencimento é 'warn' (marrom, "vai virar
    // problema"); o resto do prazo ainda não vencido é 'run' (azul,
    // REGRAS_EXPERIENCIA §9 — mesma semântica de "A vencer"/"A pagar").
    // Vencido e vence hoje viram a linha .rz-al, por extenso e com o nome do item (dem 15146a34); o resto da janela de 30 dias
    // fica no selo curto da direita, para não aumentar a altura de toda linha que só tem vencimento futuro.
    const chip = proximo === undefined || proximo === null || proximo > 30 || proximo <= 0 ? null
        : { html: rsA('run', `Em ${proximo}d`) };
    const urgentes = ocorrenciasDoAtivo.map(oc => ({ oc, d: diasAte(oc.data_prevista_atual) }))
        .filter(x => x.d !== null && x.d <= 0).sort((x, y) => x.d - y.d);
    // v1.145.0 — aluguel em atraso vem primeiro (é o que mais pesa); o "+N" soma os outros atrasos e os itens vencidos
    const atrasos = atrasosDeRecebimento(a.id);
    const alertaLinha = (() => {
        if (!urgentes.length && !atrasos.length) return '';
        const total = atrasos.length + urgentes.length;
        const mais = total > 1 ? ` · +${total - 1}` : '';
        if (atrasos.length) {
            const d = atrasos[0];
            const rot = resumoImoveisPorId.has(a.id) ? 'Aluguel' : 'Mensalidade';
            return `<span class="rz-al rz-al-bad">${escapeHtml(`${rot} · venceu há ${-d} dia${d === -1 ? '' : 's'}${mais}`)}</span>`;
        }
        const x = urgentes[0];
        const quando = x.d < 0 ? `venceu há ${-x.d} dia${x.d === -1 ? '' : 's'}` : 'vence hoje';
        const nome = nomeCurtoDoItem(x.oc.cofre_itens_controle, a);
        const texto = nome ? `${nome} · ${quando}` : quando.charAt(0).toUpperCase() + quando.slice(1);
        return `<span class="rz-al rz-al-${x.d < 0 ? 'bad' : 'warn'}">${escapeHtml(texto + mais)}</span>`;
    })();
    // v1.189.0 — versão curta, para a coluna da direita do Patrimônio
    const venc = urgentes.filter(x => x.d < 0).length, futuro = ocorrenciasDoAtivo.map(oc => diasAte(oc.data_prevista_atual)).filter(d => d > 0 && d <= 30).sort((x, y) => x - y)[0];
    const curto = atrasos.length ? ['bad', `${resumoImoveisPorId.has(a.id) ? 'aluguel' : 'mensalidade'} há ${-atrasos[0]}d`]
        : venc ? ['bad', `${venc} ${venc === 1 ? 'vencido' : 'vencidos'}`] : urgentes.length ? ['warn', 'vence hoje']
        : futuro ? ['prox', `vence em ${futuro}d`] : null;
    return { chip, alertaLinha, curto };
}
function situacaoDoImovel(a, resumoImovel) {
        const principal = resumoImovel.contratoPrincipal;
        const usoProprio = resumoImovel.finalidadeUso === 'uso_proprio';
        // v1.21.0 — BUG: o status do contrato no resumo vem MINÚSCULO do banco
        // ('ativo'); a comparação com 'Ativo' deixava tudo "Vago".
        const stPrincipal = String(principal?.status || '').toLowerCase();
        // v1.97.0 (usos fatia 0) — sem contrato vigente, a etiqueta vem do uso de hoje (fn_entidade_status, ativo_usos):
        // "Vago" passa a "Disponível"; Uso próprio e Uso férias aparecem pelo nome, em cinza.
        const stHoje = typeof window.rzStatusDoAtivo === 'function' ? window.rzStatusDoAtivo(a.id) : null;
        const usoHoje = stHoje && !stHoje.contrato_id && stHoje.modelo && stHoje.modelo !== 'vago' ? stHoje.nome : null;
        // sem status carregado, cai na Situação gravada (derivada do uso no banco), nunca em "Disponível" por omissão
        const semStatus = { disponivel: 'Disponível', em_uso: 'Em uso', alugado: 'Alugado', assinando: 'Assinando' }[a.situacao_uso] || '';
        const situacao = (stPrincipal === 'ativo') ? 'Alugado'
            : (stPrincipal === 'assinando') ? 'Assinando'
            : usoHoje ? usoHoje
            : stHoje ? 'Disponível'
            : semStatus || (usoProprio ? 'Em uso' : '');
        return situacao;
}
// ============================================================================
// PATRIMÔNIO NO VISUAL NOVO (v1.188.0, E5d) — só no celular; o computador segue com a lista em colunas
// ============================================================================
const mqDesk = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(min-width:1024px)') : null;
const patNovo = () => !!mqDesk && !mqDesk.matches && typeof rzRamoInfo === 'function';
if (mqDesk && mqDesk.addEventListener) mqDesk.addEventListener('change', () => { if (document.getElementById('ativos-lista')?.innerHTML) redesenharComFiltros(); });
const patAbertos = new Map(); // grupo (empreendimento ou principal com integrantes) → aberto, enquanto o app está aberto
if (typeof window !== 'undefined') window.__rzPatAlternar = (el) => { patAbertos.set(el.dataset.pat, el.getAttribute('aria-expanded') !== 'true'); redesenharComFiltros(); };
const filhosDe = (a) => estado.ativos.filter(x => x.ativo_principal_id === a.id && (x.status || 'ativo') === 'ativo')
    .sort((x, y) => String(x.nome_exibicao).localeCompare(String(y.nome_exibicao), 'pt-BR'));
const corDoRamo = (r) => `var(--ramo-cor-${String(r || 'outros').replace(/[^a-z_]/g, '')}, var(--sage))`;
// situação de hoje para a linha e os filtros: { txt, livre, alugado }
function situacaoPat(a) {
    if (a.tipo_ativo === 'vida') return { txt: '', livre: false, alugado: false };
    const resumo = ehCategoriaImovel(a.tipo_ativo) ? resumoImoveisPorId.get(a.id) : null;
    let txt;
    if (resumo) txt = situacaoDoImovel(a, resumo);
    else {
        const st = typeof window.rzStatusDoAtivo === 'function' ? window.rzStatusDoAtivo(a.id) : null;
        txt = st ? (st.contrato_status === 'assinando' ? 'Assinando' : st.modelo === 'vago' ? 'Disponível' : st.nome)
            : ({ disponivel: 'Disponível', em_uso: 'Em uso', alugado: 'Alugado', assinando: 'Assinando' }[a.situacao_uso] || '');
    }
    return { txt, livre: txt === 'Disponível', alugado: txt === 'Alugado' };
}
const ehImoveisPat = (a) => ramoDoAtivoLista(a) === 'imoveis';
const bateSituacao = (a, sit) => sit === 'vida' ? a.tipo_ativo === 'vida' : sit === 'semvalor' ? a.tipo_ativo !== 'vida' && a.valor_referencia == null
    : ehImoveisPat(a) && (sit === 'livre' ? situacaoPat(a).livre : situacaoPat(a).alugado);
// v1.190.0 — ocupação é assunto de bem de aluguel: classe do uso (operacao_modelos.classe_status) Ocupado ou Locado
const CLASSES_ALUGUEL = new Set(['Ocupado', 'Locado']);
const paraAlugar = (a) => !['revenda', 'uso_proprio'].includes(a.finalidade_uso);
// 'ocupado' = alugado hoje; 'livre' = disponível, sem ser de revenda ou uso próprio; '' = não se mede ocupação
function ocupacaoDoBem(a) {
    const sit = situacaoPat(a);
    if (sit.alugado) return 'ocupado';
    if (sit.livre) return paraAlugar(a) ? 'livre' : '';
    const st = typeof window.rzStatusDoAtivo === 'function' ? window.rzStatusDoAtivo(a.id) : null;
    return st && CLASSES_ALUGUEL.has(st.classe) ? 'ocupado' : '';
}
let classePorModelo = null; // código do modelo → classe do uso, lido uma vez (anel da ficha)
async function garantirClassesUso() {
    if (classePorModelo) return;
    const { data, error } = await api.dbAuth.from('operacao_modelos').select('codigo, classe_status');
    if (!error && data) classePorModelo = new Map(data.map(m => [m.codigo, m.classe_status]));
}
const usoAluguel = (u) => classePorModelo ? CLASSES_ALUGUEL.has(classePorModelo.get(u.modelo)) : !!u.contrato_id;
// conta as unidades (o principal com unidades vale pelas unidades dele); null = nada alugado aqui, não se fala de ocupação
function ocupacaoPat(itens) {
    const un = itens.flatMap(a => { const f = filhosDe(a); return f.length ? f : [a]; }).map(ocupacaoDoBem).filter(Boolean);
    const oc = un.filter(x => x === 'ocupado').length;
    return oc ? { oc, n: un.length, pct: Math.round(oc / un.length * 100) } : null;
}
function idadePat(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); if (!m) return '';
    const h = new Date(); let meses = (h.getFullYear() - m[1]) * 12 + (h.getMonth() + 1 - m[2]); if (h.getDate() < Number(m[3])) meses--;
    if (meses < 0) return '';
    if (meses < 12) return `${meses} ${meses === 1 ? 'mês' : 'meses'}`;
    const an = Math.floor(meses / 12); return `${an} ${an === 1 ? 'ano' : 'anos'}`;
}
const iniciaisPat = (n) => { const w = String(n || '').trim().split(/\s+/).filter(x => x.length > 2); return ((w[0] || '?')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
function linhaPat(a, { filhos = null, aberto = false, chave = '' } = {}) {
    const d = a.dados_especificos || {}, tipo = tipoDoCatalogo(a.tipo_detalhe_id), vida = a.tipo_ativo === 'vida';
    const pessoa = vida && tipo?.codigo !== 'pet' && !filhos && ehVidaPessoa(a);
    const ramo = ramoDoAtivoLista(a), sit = situacaoPat(a), livre = sit.livre && ramo === 'imoveis';
    const resumo = ehCategoriaImovel(a.tipo_ativo) ? resumoImoveisPorId.get(a.id) : null, con = resumo?.contratoPrincipal;
    const { curto, alertaLinha } = alertaDaLinha(a);
    let sub = [], dir = '', dir2 = '';
    if (vida && filhos) { sub = ['núcleo']; dir = `${filhos.length} ${filhos.length === 1 ? 'pessoa' : 'pessoas'}`; }
    else if (vida) {
        const par = String(d.grau_parentesco || '').toLowerCase().replace('(a)', /^f/i.test(d.sexo || '') ? 'X' : /^m/i.test(d.sexo || '') ? '' : '(a)').replace('filhoX', 'filha');
        sub = tipo?.codigo === 'pet' ? ['pet', d.raca || d.especie] : [par, d.serie];
        dir = idadePat(d.data_nascimento);
    } else {
        const alug = sit.alugado && con, inv = ramo === 'investimentos';
        const st = inv || (ramo === 'obras' && sit.livre) ? '' : sit.txt ? (livre ? '<em class="rz-pat-livre">livre</em>' : escapeHtml(sit.txt.toLowerCase())) : '';
        const id = identificadorDocumentoAtivo(a);
        sub = [{ h: st }, alug ? (con.locatario || 'locatário não informado') : (d.modelo || (tipo?.nome || '').toLowerCase()), !resumo && id && !String(a.nome_exibicao).includes(id) ? id : ''];
        const v = filhos ? valorComRebanho(a) || a.valor_referencia : a.valor_referencia; // v1.199.0
        dir = v != null ? `<span title="${escapeHtml(Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))}">${escapeHtml(valorCompactoLinha(v))}</span>` : `<i class="rz-pat-sv">${inv ? 'sem saldo' : 'sem valor'}</i>`;
        if (alug && con.valor != null) dir2 = `${Number(con.valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })}/mês`;
        if (filhos && filhos.some(f => f.tipo_ativo === 'maquina')) sub.push(`${filhos.length} ${filhos.length === 1 ? 'máquina' : 'itens'}`);
        else if (filhos) { const info = rzRamoInfo(a.ramo); sub.push(`${filhos.length} ${(filhos.length === 1 ? info?.nome_subativo_singular : info?.nome_subativo_plural)?.toLowerCase() || (filhos.length === 1 ? 'subativo' : 'subativos')}`); }
        const nAn = ramo === 'pecuaria' ? animaisDe([a]) : 0; // v1.193.0 — a quantidade embaixo do nome, no lugar do tipo
        if (nAn) sub = [animaisTxt(nAn), filhos ? sub[sub.length - 1] : sub[0]];
    }
    const lente = ramoDaLente(), vig = ramoVigenteLista(a);
    if (lente !== 'tudo' && vig && vig !== lente && ramo === lente) sub.push('hoje em ' + (window.rzNomeRamo ? window.rzNomeRamo(vig) : vig));
    const subHtml = sub.map(x => x && typeof x === 'object' ? x.h : escapeHtml(x || '')).filter(Boolean).join(' · ');
    // v1.189.0 — duas linhas por bem: embaixo do valor, o que está vencido; senão o aluguel; senão o próximo vencimento
    const aviso = curto && (curto[0] !== 'prox' || !dir2) ? `<small class="rz-pat-${curto[0]}" title="${escapeHtml(alertaLinha.replace(/<[^>]+>/g, ''))}">${escapeHtml(curto[1])}</small>` : '';
    const baixo = aviso || (dir2 ? `<small>${escapeHtml(dir2)}</small>` : '');
    const placa = pessoa ? `<span class="rz-pat-av">${escapeHtml(iniciaisPat(a.nome_exibicao))}</span>`
        : `<div class="rz-ic rz-ic-ramo${livre ? ' rz-pat-warn' : ''}">${resumo?.foto ? `<img src="${resumo.foto}" alt="">` : tipo?.codigo === 'conta_investimento' ? '<svg data-lucide="landmark"></svg>' : iconeHtmlDoAtivo(a)}</div>`;
    const seta = filhos ? `<button type="button" class="rz-pat-tg" data-pat="${escapeHtml(chave)}" aria-expanded="${aberto}" aria-label="${aberto ? 'Fechar' : 'Mostrar'} ${escapeHtml(a.nome_exibicao)}" onclick="event.stopPropagation(); window.__rzPatAlternar(this)"><svg data-lucide="${aberto ? 'chevron-up' : 'chevron-down'}"></svg></button>` : '';
    return `<div class="rz-row rz-link rz-pat-l${filhos ? ' rz-pat-g' : ''}" style="--c:${corDoRamo(ramo)}" role="button" tabindex="0" data-action="abrir-ativo" data-id="${a.id}" onkeydown="if(event.target===this&&(event.key==='Enter'||event.key===' ')){event.preventDefault(); this.click();}">
        ${placa}<div class="rz-tx"><b>${escapeHtml(a.nome_exibicao)}</b>${subHtml ? `<span>${subHtml}</span>` : ''}</div>
        ${dir || baixo ? `<div class="rz-rt">${dir ? `<b>${dir}</b>` : ''}${baixo}</div>` : ''}${seta}</div>`;
}
// lista: um card, uma seção por ramo; empreendimento e principal com integrantes abrem e fecham
function listaPatHtml(blocos, porEmp, compacto, filtrando) {
    const muitos = contarItens(blocos.flatMap(b => b.itens)).total > 20;
    const estaAberto = (k) => patAbertos.has(k) ? patAbertos.get(k) : (filtrando || !muitos);
    const item = (a) => {
        const f = filhosDe(a); if (!f.length) return linhaPat(a);
        const k = 'a|' + a.id, ab = estaAberto(k);
        return linhaPat(a, { filhos: f, aberto: ab, chave: k }) + (ab ? `<div class="rz-pat-f" style="--c:${corDoRamo(ramoDoAtivoLista(a))}">${f.map(x => linhaPat(x)).join('')}</div>` : '');
    };
    const comLimite = (its, k) => {
        const lim = empsVerTodos.has(k) || its.length <= 13 ? its.length : 12;
        return its.slice(0, lim).map(item).join('') + (its.length > lim ? `<button type="button" class="rz-ver-mais" onclick="window.__rzVerTodosEmp && window.__rzVerTodosEmp('${escapeHtml(k).replace(/'/g, '&#39;')}')">Ver os outros ${its.length - lim}</button>` : '');
    };
    return `<div class="rz-card rz-pat">` + blocos.map(({ ramo, itens }) => {
        const info = rzRamoInfo(ramo) || { nome: ramo }, cod = ramo.replace(/[^a-z_]/g, ''), fechado = ramosRecolhidos.has(cod);
        const nAn = animaisDe(itens), c = contarItens(itens), valor = itens.reduce((t, x) => t + valorComRebanho(x), 0), soVidas = info.soma_valor === false;
        const topo = `<div class="rz-pat-sec" id="rz-ramo-faixa-${cod}" style="--c:${corDoRamo(ramo)}" role="button" tabindex="0" aria-expanded="${!fechado}" onclick="window.__rzAlternarRamo && window.__rzAlternarRamo('${cod}')"><i></i><h3>${escapeHtml(info.nome)} <span>· ${soVidas ? `${c.vidas} ${c.vidas === 1 ? 'vida' : 'vidas'}` : nAn ? animaisTxt(nAn) : c.total}</span></h3>${!soVidas && valor ? `<b>${escapeHtml(compacto(valor))}</b>` : ''}<svg data-lucide="${fechado ? 'chevron-down' : 'chevron-up'}"></svg></div>`;
        if (fechado) return topo;
        let grupos = porEmp(itens);
        if (ramo !== 'imoveis') { // fora de Imóveis, empreendimento com um bem só não vira grupo
            const soltos = grupos.filter(g => !g.nome || g.itens.length < 2).flatMap(g => g.itens);
            grupos = grupos.filter(g => g.nome && g.itens.length >= 2); if (soltos.length) grupos.push({ nome: null, itens: soltos });
        }
        return topo + grupos.map(g => {
            if (!g.nome) return comLimite([...g.itens].sort((x, y) => (filhosDe(y).length > 0) - (filhosDe(x).length > 0)), ramo + '|'); // com integrantes primeiro
            const k = ramo + '|' + g.nome, ab = estaAberto(k), n = contarItens(g.itens).total, v = g.itens.reduce((t, x) => t + Number(x.valor_referencia || 0), 0);
            const oc = ramo === 'imoveis' && !filtrando ? ocupacaoPat(g.itens) : null, terra = g.itens.every(x => x.tipo_ativo === 'imovel_territorial' || x.tipo_ativo === 'terreno');
            return `<div class="rz-row rz-link rz-pat-l rz-pat-g rz-pat-e" style="--c:${corDoRamo(ramo)}" role="button" tabindex="0" data-pat="${escapeHtml(k)}" aria-expanded="${ab}" onclick="window.__rzPatAlternar(this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault(); this.click();}">
                <div class="rz-ic rz-ic-ramo"><svg data-lucide="${terra ? 'map' : 'building'}"></svg></div><div class="rz-tx"><b>${escapeHtml(g.nome)}</b><span>${n} ${n === 1 ? 'ativo' : 'ativos'}</span></div>
                <div class="rz-rt"><b>${v ? escapeHtml(compacto(v)) : '<i class="rz-pat-sv">sem valor</i>'}</b>${oc ? `<small>${oc.pct}% ocupado</small>` : ''}</div><span class="rz-pat-tg"><svg data-lucide="${ab ? 'chevron-up' : 'chevron-down'}"></svg></span>
                ${oc ? `<span class="rz-pat-bar">${oc.oc ? `<i style="flex:${oc.oc}"></i>` : ''}${oc.n - oc.oc ? `<i class="rz-pat-v" style="flex:${oc.n - oc.oc}"></i>` : ''}</span>` : ''}</div>`
                + (ab ? `<div class="rz-pat-f" style="--c:${corDoRamo(ramo)}">${comLimite(g.itens, k)}</div>` : '');
        }).join('');
    }).join('') + `</div>`;
}
// card do topo: valor, contagem, barra por ramo e os filtros (a fileira de chips muda para dentro dele)
function montarTopoPat(ligado, compacto) {
    const linha = document.getElementById('ativos-chips-tipo')?.parentElement; if (!linha) return;
    let topo = document.getElementById('ativos-topo');
    if (!ligado) { if (topo) { topo.before(linha); topo.remove(); } return; }
    if (!topo) {
        topo = document.createElement('div'); topo.id = 'ativos-topo'; topo.className = 'rz-card';
        linha.before(topo); topo.innerHTML = '<div></div>'; topo.appendChild(linha);
    }
    const base = ativosDoRamo(), c = contarItens(base), r = ramoDaLente(), porRamo = {};
    base.forEach(a => { if (a.tipo_ativo !== 'vida') { const k = ramoDoAtivoLista(a) || 'outros'; porRamo[k] = (porRamo[k] || 0) + valorComRebanho(a); } });
    const ordem = typeof RZ_RAMOS !== 'undefined' ? RZ_RAMOS.map(x => x.codigo) : [];
    const total = Object.values(porRamo).reduce((t, v) => t + v, 0);
    const partes = Object.entries(porRamo).filter(([, v]) => v > 0).sort((x, y) => (ordem.indexOf(x[0]) + 1 || 99) - (ordem.indexOf(y[0]) + 1 || 99));
    const nomeR = (k) => rzRamoInfo(k)?.nome || k, pct = (v) => { const p = v / total * 100; return p < 1 ? '<1' : Math.round(p); };
    const nAn = animaisDe(base), qtd = [c.ativos && `${c.ativos} ${c.ativos === 1 ? 'ativo' : 'ativos'}`, c.vidas && `${c.vidas} ${c.vidas === 1 ? 'vida' : 'vidas'}`, nAn && animaisTxt(nAn)].filter(Boolean).join(' · ');
    const soImoveis = base.length && base.every(ehImoveisPat), oc = soImoveis ? ocupacaoPat(base) : null;
    topo.firstElementChild.innerHTML = `<div class="rz-card-h"><h3>${escapeHtml(r === 'tudo' ? (ramosDaLenteApp() ? ramosDaLenteApp().map(nomeR).join(' + ') : 'Todo o patrimônio') : nomeR(r))}</h3><span class="rz-sub">${escapeHtml(qtd)}</span></div>
        ${total ? `<div class="rz-res-num"><b>${escapeHtml(compacto(total))}</b>${oc ? `<span class="rz-pat-oc">${oc.oc} ${oc.oc === 1 ? 'ocupado' : 'ocupados'} · ${oc.pct}%</span>` : ''}</div>
        <div class="rz-pat-comp">${partes.map(([k, v]) => `<i style="flex:${v / total * 100};background:${corDoRamo(k)}"></i>`).join('')}</div>` : ''}
        ${total || c.vidas ? `<div class="rz-pat-leg">${partes.map(([k, v]) => `<span><i style="background:${corDoRamo(k)}"></i>${escapeHtml(nomeR(k))} ${pct(v)}%</span>`).join('')}${c.vidas && r !== 'familia' ? `<span><i style="background:${corDoRamo('familia')}"></i>Família ${c.vidas} ${c.vidas === 1 ? 'vida' : 'vidas'}</span>` : ''}</div>` : ''}`;
}

function ativoCardHtml(a) {
    // v1.168.0 (D5) — na lente do ramo prioritário, bem que hoje está em outro ramo (pelo uso/contrato) ganha o selo "hoje no <ramo>"
    const html = ativoCardHtmlBase(a), lente = ramoDaLente(), vig = ramoVigenteLista(a);
    if (lente === 'tudo' || !vig || vig === lente || ramoDoAtivoLista(a) !== lente) return html;
    const nome = typeof window !== 'undefined' && typeof window.rzNomeRamo === 'function' ? window.rzNomeRamo(vig) : vig;
    const selo = `<span class="rz-st rz-neu" title="Pelo uso ou contrato de hoje">hoje em ${escapeHtml(nome)}</span> `;
    return html.includes('<div class="rz-tx-st">') ? html.replace('<div class="rz-tx-st">', '<div class="rz-tx-st">' + selo) : html;
}
function ativoCardHtmlBase(a) {
    const { chip, alertaLinha } = alertaDaLinha(a); // v1.188.0
    // CORRIGIDO v1.47.0 (pedido explícito, achado no print — valores com
    // casa decimal poluindo a lista) — sem decimais aqui (lista); o valor
    // exato com centavos continua em toda tela que precisa dele (ficha
    // do ativo, financeiro), formatarMoedaBR()/fmtMoeda locais de sempre,
    // intocados.
    const fmtMoeda = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const identificadorDocumento = identificadorDocumentoAtivo(a);
    // v1.52.0 — valor de mercado (a.valor_referencia) movido pro escopo
    // compartilhado da função: agora usado tanto no ramo de imóvel quanto
    // no card genérico (ver notas abaixo).
    // v1.133.0 (demanda ce8b1820) — compacto, como a faixa do ramo e o total do grupo; o exato vai no title
    // v1.196.0 — Pecuária: a quantidade de animais embaixo da situação, e a fazenda com o valor do rebanho (como no celular). <small>, e
    // não <span>: na grade do computador os <span> são o locatário e o alerta. Linha 4 da grade, abaixo de tudo.
    const pec = ramoDoAtivoLista(a) === 'pecuaria', nAn = pec ? animaisDe([a]) : 0, valorRef = valorComRebanho(a) || a.valor_referencia;
    const linhaAnimais = nAn ? `<small style="display:block;grid-column:2;grid-row:4;font-size:var(--fs-sec);color:var(--muted)">${escapeHtml(animaisTxt(nAn))}</small>` : '';
    const valorFmt = valorRef != null ? { curto: valorCompactoLinha(valorRef), exato: fmtMoeda(valorRef) }
        : (a.tipo_ativo !== 'vida' ? { curto: 'Sem valor', vazio: true } : null);

    // v1.7.0 — ativo do tipo imóvel COM resumo carregado: mesma "cara"
    // exata da lista antiga de Imóveis (montarCabecalhoImovelHtml, no
    // index.html) — avatar com foto real (ou casinha), título
    // "Empreendimento · Tipo · Finalidade", endereço, situação
    // (locatário/status à esquerda, aluguel à direita) e selo de status
    // colorido (Vago=âmbar/Assinando=azul/Alugado=verde/demais=cinza).
    // Sem resumo ainda carregado (1ª renderização, antes do bulk fetch
    // resolver) ou ativo de outro tipo: cai no card genérico de sempre.
    const resumoImovel = ehCategoriaImovel(a.tipo_ativo) ? resumoImoveisPorId.get(a.id) : null;

    if (resumoImovel) {
        const principal = resumoImovel.contratoPrincipal;
        // v1.20.0 (Nicola 03/09): "sem contrato mostrando Alugado" — o status
        // do imóvel legado (imoveis.status) fica desatualizado; a TAG passa a
        // ser derivada do contrato principal: vigente → Alugado, assinando →
        // Assinando, uso próprio → Em uso, senão Vago. E "Uso Pessoal / Long
        // Stay" sai do título (redundante com a tag).
        const situacao = situacaoDoImovel(a, resumoImovel); // v1.188.0 — a mesma regra na lista nova
        const alugado = situacao === 'Alugado';
        // "Disponível" em vinho só onde vago custa (imóvel predial de renda); fazenda, terreno e área ficam em cinza, como no
        // card genérico — a mesma situação não pode ter duas cores na mesma lista (dem 9404081c, pedido de 18/10)
        const predial = a.tipo_ativo === 'imovel_predial' || a.tipo_ativo === 'imovel';
        const rsSem = { Alugado: 'ok', Assinando: 'run', 'Disponível': predial ? 'warn' : 'neu' }[situacao] || 'neu';
        const badgeHtml = !situacao ? '' : (typeof window.renderStatus === 'function') ? window.renderStatus(rsSem, situacao) : `<span class="rz-st rz-${rsSem}">${situacao}</span>`;

        // v1.45.0 (17/09/2026, pedido explícito) — a linha "Empreendimento ·
        // Tipo" (titulo) SAIU de dentro da caixa: o agrupador da lista
        // (.rz-group, "CANAÃ (6)") já mostra o empreendimento, e o Nicola
        // pediu explicitamente pra tirar essa redundância. O endereço
        // (a.nome_exibicao) vira a linha de título do card (única linha
        // que identifica QUAL imóvel é, agora que "Canaã · Casa" saiu).
        // CORRIGIDO v1.52.0 (19/09/2026, rodada 10, pedido explícito —
        // "a descrição do card de ativos na lista de ativos ainda não está
        // legal... na 2a linha, o valor de mercado, sem casa decimal. na 3a
        // linha o nome locatario. na quarta linha, o valor do aluguel...
        // Em itens nao alugados, no lugar do aluguel coloque sem contrato e
        // no lugar do valor do aluguel, deixe em branco") — a v1.51.0
        // (comentário removido, histórico) ainda juntava "tipo de uso +
        // valor de mercado" na linha 2 e usava 3 textos de status
        // diferentes (Assinando/Uso próprio/Sem contrato cadastrado) na
        // linha 3; pedido de hoje simplifica pra 4 linhas ainda mais
        // diretas: (1) nome [já era o <h3>], (2) só valor de mercado,
        // (3) locatário OU "Sem contrato" (o selo colorido à direita já
        // diferencia Assinando/Em uso/Vago — não precisa repetir o texto
        // aqui), (4) aluguel — que só aparece quando alugado (senão fica
        // em branco, ou seja, a linha nem é renderizada).
        // "Sem contrato" só no imóvel predial; fazenda, gleba e terreno sem contrato não ganham linha (dem 9404081c, 18/10)
        const linhaLocatario = alugado ? (principal.locatario || 'Locatário não informado') : (predial ? 'Sem contrato' : '');
        // v1.133.0 (demanda ce8b1820) — o aluguel vai para a coluna da direita, abaixo do valor; fica inteiro (R$ 2.500/mês): no
        // compacto um aluguel de 2.500 viraria "R$ 3 mil", o que não é o valor do contrato
        const aluguelFmt = alugado && principal.valor != null ? { curto: `${fmtMoeda(principal.valor)}/mês` } : null;

        // v1.51.0 — ícone/avatar centralizado na ALTURA da caixa. Imóvel com
        // resumo agora tem até 4 linhas de texto (nome + valor + locatário
        // + aluguel) — mais alto que o card genérico (nome + 1 linha) de
        // propósito, ver nota acima.
        // v1.134.0 (Nicola 20/10 11:25: "coloque o valor do aluguel à frente do locatário, alinhado à direita como está") — a
        // linha do imóvel vira grade (data-grade, CSS no index): nome ↔ valor, etiqueta ↔ chip, locatário ↔ aluguel/mês
        return `<div class="rz-row rz-link" data-grade="1" role="button" tabindex="0" data-action="abrir-ativo" data-id="${a.id}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault(); this.click();}">
            <div class="rz-ic"${resumoImovel.foto ? ' style="overflow:hidden"' : ''}>
                ${resumoImovel.foto ? `<img src="${resumoImovel.foto}" class="w-full h-full object-cover">` : iconeHtmlDoAtivo(a)}
            </div>
            <div class="rz-tx">
                <b style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal;word-break:break-word">${escapeHtml(a.nome_exibicao)}</b>
                ${badgeHtml ? `<div class="rz-tx-st">${badgeHtml}</div>` : ''}
                ${linhaLocatario ? `<span>${escapeHtml(linhaLocatario)}</span>` : ''}${linhaAnimais}
                ${alertaLinha}
            </div>
            ${colunaDireitaLinha(valorFmt, chip, aluguelFmt)}
            <svg data-lucide="chevron-right" class="rz-chev"></svg>
        </div>`;
    }

    // Card genérico (ativos que não são imóvel, ou imóvel sem resumo
    // ainda carregado). CORRIGIDO v1.52.0 (19/09/2026, rodada 10, pedido
    // explícito — "para os demais ativos, na 1 linha coloque o nome do
    // ativo, na 2a linha o valor de mercado sem casa decimal, na 3a linha
    // modelo e a 4a linha um identificador como placa ou identificacao ou
    // registro") — a v1.47.0 (comentário removido, histórico) juntava
    // identificador + valor numa linha só, separados por "·". Agora 4
    // linhas fixas, 1 informação por linha, mesmo espírito do card de
    // imóvel acima: (1) nome, (2) valor de mercado, (3) modelo
    // (dados_especificos.modelo — só existe pra veículo/veículo
    // blindado/aeronave/embarcação; tipo sem esse campo simplesmente não
    // mostra a linha), (4) identificador oficial do bem (placa/matrícula/
    // registro — identificadorDocumentoAtivo(), calculado acima, já por
    // tipo). Linha ausente (sem valor/modelo/identificador) não deixa
    // "·" solto nem linha em branco — some inteira, como já era o padrão
    // no resto da lista.
    const modeloAtivo = a.dados_especificos?.modelo || null;
    // v1.97.0 (usos fatia 0) — selo do status de hoje (classe · modelo), o mesmo da ficha e do bot
    const stGen = typeof window.rzStatusDoAtivo === 'function' ? window.rzStatusDoAtivo(a.id) : null;
    const rotSit = { disponivel: ['warn', 'Disponível'], em_uso: ['neu', 'Em uso'], alugado: ['ok', 'Alugado'], assinando: ['run', 'Assinando'] }[a.situacao_uso];
    // na lista vai só o nome do uso (Lavoura, Disponível, Moradia); "Em produção · Lavoura" fica no topo da ficha (dem 9404081c, 18/10)
    const seloGen = typeof window.renderStatus !== 'function' ? ''
        : stGen ? window.renderStatus(stGen.sem, stGen.contrato_status === 'assinando' ? stGen.rotulo : stGen.nome)
        : rotSit ? window.renderStatus(rotSit[0], rotSit[1]) : ''; // sem status carregado: a Situação gravada (derivada do uso)
    return `<div class="rz-row rz-link" role="button" tabindex="0" data-action="abrir-ativo" data-id="${a.id}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault(); this.click();}">
        <div class="rz-ic">${iconeHtmlDoAtivo(a)}</div>
        <div class="rz-tx">
            <b style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal;word-break:break-word">${escapeHtml(a.nome_exibicao)}</b>
            ${seloGen ? `<div class="rz-tx-st">${seloGen}</div>` : ''}${linhaAnimais}
            ${modeloAtivo ? `<span>${escapeHtml(modeloAtivo)}</span>` : ''}
            ${identificadorDocumento ? `<span>${escapeHtml(identificadorDocumento)}</span>` : ''}
            ${alertaLinha}
        </div>
        ${colunaDireitaLinha(valorFmt, chip)}
        <svg data-lucide="chevron-right" class="rz-chev"></svg>
    </div>`;
}

// ============================================================================
// FORMULÁRIO — NOVO ATIVO (campos estruturados por tipo, §10)
// ============================================================================
// C-4 (revisão DS §9) — "Novo ativo" era um painel inline (alternarToggle,
// mesmo padrão que Imóvel/Controles já tinham abandonado). Convertido pra
// Tipo A (bottom-sheet modal, estático no DOM, z-65) — ver cofre.html
// v1.7.1, #form-ativo-wrapper. abrirFormAtivo()/fecharFormAtivo() reaproveitam
// abrirModal()/fecharModal() genéricos (mesmo par de funções usado por
// todo popup do módulo), em vez do alternarToggle() (exclusivo de painel
// inline, ex.: formulário de Contrato/Síndico no App).
// v1.102.0 (usos fatia 3) — opcoes.principal = { id, nome, singular }: o formulário cadastra uma unidade, área ou
// integrante dentro desse ativo (cota cofre.subativos.criar, só tipos que podem ser subativo, sem valor de referência).
let subativoDe = null;
export async function abrirFormAtivo(opcoes = {}) {
    const principal = opcoes && opcoes.principal && opcoes.principal.id ? opcoes.principal : null;
    // v1.62.0 (8b2d37d7) — cota/plano/perfil ANTES do formulário (ACE-04).
    if (rzMostrarBloqueio(principal ? 'cofre.subativos.criar' : 'cofre.ativos.criar')) return;
    subativoDe = principal;
    document.getElementById('at-status').textContent = '';
    await garantirCatalogoTiposAtivo();
    await garantirEmpreendimentos(); // E15.2 — pro seletor no bloco imóvel
    popularSelectTipoAtivo(); // v1.85.0 (F21) — categorias do ramo da lente
    const tituloForm = document.querySelector('#form-ativo-wrapper h3');
    if (tituloForm) tituloForm.textContent = subativoDe ? `${femSubativo(subativoDe.singular) ? 'Nova' : 'Novo'} ${subativoDe.singular.toLowerCase()} · ${subativoDe.nome}` : rotuloNovoAtivo();
    abrirModal('form-ativo-wrapper');
    aoMudarTipoAtivo();

    // v1.11.0 (NOVO, 02/09/2026) — divisão societária embutida, mesmo
    // editor do chip Propriedade (ver comentário em ativos-markup.js).
    // Default: sócio de maior % de cotas em 100%, mesmo comportamento
    // que o formulário antigo de imóvel já tinha (ver index.html,
    // cancelarEdicaoImovel) — replicado aqui pra "seguir a mesma regra".
    propriedadeEditorAlvo = { linhas: 'naf-pe-linhas', soma: 'naf-pe-soma' };
    if (propriedadePessoasCache === null) {
        propriedadePessoasCache = await api.listarPessoasInternas(estado.clienteId);
    }
    const socioMaiorCota = [...(propriedadePessoasCache || [])]
        .filter(p => (p.percentual_cotas_empresa || 0) > 0)
        .sort((a, b) => (b.percentual_cotas_empresa || 0) - (a.percentual_cotas_empresa || 0))[0];
    propriedadeLinhasEmEdicao = socioMaiorCota
        ? [{ tipo_proprietario: 'socio_interno', pessoa_id: socioMaiorCota.id, nome_externo: null, percentual: 100 }]
        : [{ tipo_proprietario: 'socio_interno', pessoa_id: null, nome_externo: null, percentual: 100 }];
    renderPropriedadeEditor();
}

export function fecharFormAtivo() {
    fecharModal('form-ativo-wrapper');
    subativoDe = null; // v1.102.0 — o próximo Novo ativo volta ao normal
}

export async function aoMudarTipoAtivo() {
    const tipo = document.getElementById('at-tipo').value;
    // v1.41.0 (16/09/2026, pedido explícito do Nicola, achado no teste
    // real) — seletor "Qual imóvel?" (vincular a um imóvel já existente)
    // removido do form de CRIAR ativo. Desde o único caminho de escrita
    // da Onda 12, criar sempre nasce ativo nativo em cofre_ativos direto
    // — não existe mais ganho em "vincular" a um dos 104 legados em vez
    // de só criar; a opção só confundia (e tinha um texto de rodapé,
    // "vinculado a um imóvel existente: não duplica dados", que não
    // fazia mais sentido nenhum). Ver atualizarCamposEstruturadosAtivo()
    // e salvarAtivo() logo abaixo — os 2 perderam o branch "vinculado".
    // E5 — 2º seletor (tipo específico) troca de opções a cada mudança
    // de categoria; sem valor pré-selecionado (form de criar sempre
    // parte zerado).
    atualizarSelectTipoDetalhe(tipo, 'at-');
    atualizarCamposEstruturadosAtivo();
}

// v1.96.2 (01/09/2026, pedido explícito, achado real com screenshot:
// "no modal bottom sheet, ao escolher tipo de ativo = imovel, ele nao
// traz os campos... nao todos os campos de imovel que tinhamos antes")
// — separada de aoMudarTipoAtivo() de propósito: precisa rodar TAMBÉM
// quando "Qual imóvel?" muda, não só quando o TIPO muda (por isso
// ganhou data-action-change própria — ver ativos-markup.js/
// cofre-app.js).
//
// O que estava confuso: CAMPOS_POR_TIPO_ATIVO.imovel (matrícula/
// endereço/área/valor estimado) existe pro caso de um imóvel AVULSO no
// Cofre — um bem que nunca foi cadastrado no App de verdade (ver
// comentário original em cofre-validacoes.js, 25/08/2026). Antes desta
// correção, esses 4 campos apareciam SEMPRE que tipo=Imóvel, mesmo
// quando a pessoa já tinha escolhido um imóvel EXISTENTE em "Qual
// imóvel?" — nesse caso eles são pura redundância (o endereço/valor já
// existem na tabela imoveis, cadastrar nome ali de novo não faz
// sentido) e pareciam "os campos errados" por estarem sobrando na
// tela errada. Agora só aparecem quando NÃO há imóvel selecionado.
export function atualizarCamposEstruturadosAtivo() {
    const tipo = document.getElementById('at-tipo').value;
    // v1.41.0 (16/09/2026) — sem branch "vinculado a existente" mais: o
    // form de criar sempre gera ativo nativo (ver aoMudarTipoAtivo()).
    // E5 — tipo_detalhe_id (uuid) do 2º seletor, quando existir; some
    // pra undefined se o seletor não existir ou estiver escondido (sem
    // tipo específico cadastrado pra essa categoria) — obterCamposPorTipo
    // trata null igual a "só os campos de categoria", comportamento de
    // antes da E5.
    const selDetalhe = document.getElementById('at-tipo-detalhe');
    const tipoDetalheId = selDetalhe && selDetalhe.value ? selDetalhe.value : null;
    const contexto = subativoDe ? 'subativo' : 'ativo';
    document.getElementById('at-campos-estruturados').innerHTML = renderizarCamposEstruturados(tipo, {}, 'at-campo-', tipoDetalheId, contexto);
    // v1.107.0 (fatia 3b) — exemplo do nome pelo tipo (ativo_tipos.exemplo_nome)
    const inNome = document.getElementById('at-nome');
    if (inNome) inNome.placeholder = tipoDoCatalogo(tipoDetalheId)?.exemplo_nome ? 'ex.: ' + tipoDoCatalogo(tipoDetalheId).exemplo_nome : '';

    // v1.107.0 (fatia 3b, F3b-1) — os blocos fixos vêm do catálogo (ativo_tipos_campos, tipo_dado 'bloco', por contexto).
    // Sem catálogo de blocos, o formulário de antes: empreendimento/valor para todos, endereço e dados do imóvel para imóvel.
    const blocos = blocosDoFormulario(tipo, tipoDetalheId, contexto);
    const tem = (b) => blocos ? blocos.has(b) : (b === 'empreendimento' || b === 'valor_referencia' || b === 'divisao_societaria'
        || ((b === 'endereco' || b === 'dados_imovel') && ehCategoriaImovel(tipo)));
    blocosFormAtual = { tem };

    // E15.2 (achado no teste real, 16/09/2026) — empreendimento/valor de referência valem pra QUALQUER tipo de ativo.
    // v1.107.0 (fatia 3b, F3b-5) — a finalidade sai do cadastro: vem do uso (demanda 091b87d4).
    const wrapEmpVal = document.getElementById('at-empreendimento-valor-wrapper');
    if (wrapEmpVal) {
        const mostraEmpVal = tem('empreendimento') || tem('valor_referencia');
        wrapEmpVal.classList.toggle('hidden', !mostraEmpVal);
        wrapEmpVal.innerHTML = mostraEmpVal ? renderizarBlocoEmpreendimentoValor('at-empval-', {}, _empreendimentosCache || [], { comFinalidade: false }) : '';
        if (mostraEmpVal && !tem('empreendimento')) document.getElementById('at-empval-empreendimento-id')?.closest('.rz-f')?.classList.add('hidden');
        if (mostraEmpVal && !tem('valor_referencia')) document.getElementById('at-empval-valor-referencia')?.closest('.rz-f')?.classList.add('hidden');
    }

    // v1.32.0 (E6.2) — endereço estruturado. v1.107.0 — no subativo, só o complemento: o resto vem do principal.
    const wrapEndereco = document.getElementById('at-endereco-wrapper');
    if (wrapEndereco) {
        const soComplemento = !tem('endereco') && tem('endereco_complemento');
        const mostraEnd = tem('endereco') || soComplemento;
        wrapEndereco.classList.toggle('hidden', !mostraEnd);
        if (mostraEnd) {
            const pr = soComplemento && subativoDe ? (estado.ativos.find(x => x.id === subativoDe.id) || {}) : {};
            wrapEndereco.innerHTML = renderizarBlocoEndereco('at-endereco', soComplemento ? { ...pr, endereco_comp: '' } : {}, { mostrarBotaoCopiar: false });
            if (soComplemento) {
                const comp = document.getElementById('at-endereco-comp');
                wrapEndereco.querySelectorAll('.rz-f').forEach(f => { if (!f.contains(comp)) f.classList.add('hidden'); });
                const rotComp = comp?.closest('.rz-f')?.querySelector('label'); if (rotComp) rotComp.textContent = 'Complemento (o resto do endereço vem de ' + subativoDe.nome + ')';
            }
        } else wrapEndereco.innerHTML = '';
    }

    // E15.2 ("A2") — dados do imóvel (área, aluguel esperado, CIB, observação). v1.107.0 — sem Finalidade e Situação.
    const wrapImovel = document.getElementById('at-imovel-wrapper');
    if (wrapImovel) {
        wrapImovel.classList.toggle('hidden', !tem('dados_imovel'));
        wrapImovel.innerHTML = tem('dados_imovel') ? renderizarBlocoImovel('at-imovel-', {}, { cadastro: true, tipoDetalheId }) : '';
    }
    // divisão societária (wrapper no markup)
    document.getElementById('naf-pe-wrapper')?.classList.toggle('hidden', !tem('divisao_societaria'));
}
let blocosFormAtual = null; // v1.107.0 — o salvarAtivo lê daqui o que o formulário mostrou

// E5 — chamado pelo data-action-change do #at-tipo-detalhe: só precisa
// re-renderizar os campos (o tipo/categoria não mudou), não o resto do
// form inteiro.
export function aoMudarTipoDetalheAtivo() {
    // v1.107.0 (fatia 3b) — subativo: o seletor único traz a categoria do tipo escolhido
    if (subativoDe) {
        const cat = document.getElementById('at-tipo-detalhe')?.selectedOptions[0]?.dataset.categoria;
        const selCat = document.getElementById('at-tipo');
        if (cat && selCat) selCat.value = cat;
    }
    atualizarCamposEstruturadosAtivo();
}

// v1.117.0 (L4-B, dem 9404081c) — tipo_dado 'tamanho' (número + unidade, gravado "186 ha") e 'coordenadas' (latitude e
// longitude, gravado "-21.2500, -45.0000"). A área em ha/alqueire também vira m² na coluna area_m2 (areaM2DoTamanho), para o
// Resultado e os relatórios continuarem lendo um número só. Alqueire mineiro = 4,84 ha; paulista = 2,42 ha.
const M2_POR_UNIDADE = { 'ha': 10000, 'alqueire mineiro': 48400, 'alqueire paulista': 24200, 'm²': 1 };
function separarTamanho(v, unidades) {
    const m = String(v ?? '').trim().match(/^(-?[\d.,]+)\s*(.*)$/);
    if (!m) return { valor: '', unidade: unidades[0] || '' };
    const un = unidades.includes(m[2]) ? m[2] : (unidades[0] || m[2]);
    return { valor: m[1].replace(',', '.'), unidade: un };
}
export function areaM2DoTamanho(texto) {
    const m = String(texto ?? '').trim().match(/^(-?[\d.]+)\s*(.*)$/);
    if (!m || !(m[2] in M2_POR_UNIDADE)) return null;
    return Math.round(parseFloat(m[1]) * M2_POR_UNIDADE[m[2]] * 100) / 100;
}
function renderizarCamposEstruturados(tipo, valores, prefixoId = 'at-campo-', tipoDetalheId = null, contexto = 'ativo') {
    const campos = obterCamposPorTipo(tipo, tipoDetalheId, contexto);
    // v1.107.0 (fatia 3b) — campo em lista (catálogo, opcoes); valor antigo fora da lista continua aparecendo
    const controle = (c) => {
        const v = valores[c.chave] || '';
        if (c.tipo === 'lista' && Array.isArray(c.opcoes)) {
            const ops = v && !c.opcoes.includes(v) ? [...c.opcoes, v] : c.opcoes;
            return `<select id="${prefixoId}${c.chave}"><option value="">—</option>${ops.map(o => `<option${o === v ? ' selected' : ''}>${escapeHtml(o)}</option>`).join('')}</select>`;
        }
        if (c.tipo === 'tamanho') {
            const uns = Array.isArray(c.opcoes) && c.opcoes.length ? c.opcoes : ['m²'];
            const t = separarTamanho(v, uns);
            return `<div style="display:flex;gap:8px"><input type="number" step="any" min="0" inputmode="decimal" id="${prefixoId}${c.chave}" value="${escapeHtml(t.valor)}" style="flex:1;min-width:0">` +
                `<select id="${prefixoId}${c.chave}-un" aria-label="Unidade" style="flex:0 0 auto;width:auto">${uns.map(u => `<option${u === t.unidade ? ' selected' : ''}>${escapeHtml(u)}</option>`).join('')}</select></div>`;
        }
        if (c.tipo === 'coordenadas') {
            const [la, ln] = String(v).split(',').map(x => (x || '').trim());
            return `<div style="display:flex;gap:8px"><input type="text" inputmode="decimal" id="${prefixoId}${c.chave}-lat" value="${escapeHtml(la || '')}" placeholder="Latitude (ex.: -21.2510)" style="flex:1;min-width:0">` +
                `<input type="text" inputmode="decimal" id="${prefixoId}${c.chave}-lng" value="${escapeHtml(ln || '')}" placeholder="Longitude (ex.: -45.0012)" style="flex:1;min-width:0"></div>`;
        }
        return `<input type="${c.tipo === 'number' ? 'number' : c.tipo === 'date' ? 'date' : 'text'}" id="${prefixoId}${c.chave}" value="${escapeHtml(v)}">`;
    };
    return campos.map(c => `
        <div class="rz-f">
            <label>${escapeHtml(c.label)} ${c.obrigatorio ? '<i>*</i>' : ''}</label>
            ${controle(c)}
        </div>`).join('');
}

function lerCamposEstruturados(tipo, prefixoId = 'at-campo-', tipoDetalheId = null, contexto = 'ativo') {
    const campos = obterCamposPorTipo(tipo, tipoDetalheId, contexto);
    const dados = {};
    for (const c of campos) {
        if (c.tipo === 'tamanho') {
            const n = (document.getElementById(`${prefixoId}${c.chave}`)?.value || '').trim().replace(',', '.');
            const un = document.getElementById(`${prefixoId}${c.chave}-un`)?.value || '';
            if (n) dados[c.chave] = `${n} ${un}`.trim();
            continue;
        }
        if (c.tipo === 'coordenadas') {
            const la = (document.getElementById(`${prefixoId}${c.chave}-lat`)?.value || '').trim().replace(',', '.');
            const ln = (document.getElementById(`${prefixoId}${c.chave}-lng`)?.value || '').trim().replace(',', '.');
            if (la || ln) dados[c.chave] = `${la}, ${ln}`;
            continue;
        }
        const el = document.getElementById(`${prefixoId}${c.chave}`);
        if (el && el.value.trim()) dados[c.chave] = el.value.trim();
    }
    return dados;
}
// v1.117.0 (L4-B) — imóvel rural sem o bloco de endereço: município, UF e CEP da sede vão também para as colunas de endereço
// (lista, relatórios e busca por cidade seguem funcionando); a área total vai para area_m2.
function enderecoDaSedeRural(dados) {
    if (!dados || !(dados.municipio_sede || dados.uf_sede || dados.cep)) return null;
    return { endereco_cidade: dados.municipio_sede || null, uf: (dados.uf_sede || '').toUpperCase() || null,
             cep: (dados.cep || '').replace(/\D/g, '') || null };
}

export async function salvarAtivo() {
    const tipo = document.getElementById('at-tipo').value;
    const nome = document.getElementById('at-nome').value.trim();
    const statusEl = document.getElementById('at-status');
    // E5 — tipo_detalhe_id (uuid do tipo específico, ex. "Carro blindado")
    // vem do 2º seletor quando ele existir; completa o que a fatia B da
    // E4.2 só conseguiu fazer retroativamente pros 131 ativos que já
    // existiam — ativo novo já nasce com o dado certo.
    const selDetalhe = document.getElementById('at-tipo-detalhe');
    const tipoDetalheId = selDetalhe && selDetalhe.value ? selDetalhe.value : null;
    const contextoForm = subativoDe ? 'subativo' : 'ativo'; // v1.107.0 (fatia 3b)
    const dadosEspecificos = lerCamposEstruturados(tipo, 'at-campo-', tipoDetalheId, contextoForm);

    const erros = validarCamposAtivo(tipo, nome, dadosEspecificos, tipoDetalheId, contextoForm);
    if (erros.length) { erroInline(statusEl, '⚠️ ' + erros[0]); return; }
    const compraCad = lerCamposCompra('at-empval-'); // dem fd3898f7
    if (compraCad?.erro) { erroInline(statusEl, '⚠️ ' + compraCad.erro); return; }

    // v1.107.0 (fatia 3b) — divisão societária só quando o formulário mostrou o bloco; o subativo herda a do principal
    const comDivisao = blocosFormAtual ? blocosFormAtual.tem('divisao_societaria') : true;
    // v1.11.0 (NOVO, 02/09/2026) — mesma validação de soma=100% que o
    // chip Propriedade usa, agora também na criação (DB também valida
    // via trigger — dupla checagem, nunca confia só no cliente).
    const somaPropriedade = comDivisao ? propriedadeSomaAtual() : 100;
    // proprietário é opcional (Nicola 16/10, dem 9404081c item 17a): sem nenhuma linha passa; com linhas, a soma tem de dar 100%
    // linha sem pessoa e sem nome (a que o formulário traz pronta) conta como "sem proprietário", não como erro
    propriedadeLinhasEmEdicao = (propriedadeLinhasEmEdicao || []).filter(l => l.pessoa_id || (l.nome_externo || '').trim());
    const temLinhasDono = comDivisao && propriedadeLinhasEmEdicao.length > 0;
    if (temLinhasDono && Math.round(propriedadeSomaAtual() * 100) / 100 !== 100) {
        erroInline(statusEl, `⚠️ A soma da divisão societária precisa ser 100% (está em ${propriedadeSomaAtual()}%).`);
        return;
    }
    for (const l of (comDivisao ? propriedadeLinhasEmEdicao : [])) {
        const temNome = l.tipo_proprietario === 'socio_interno' ? !!l.pessoa_id : !!(l.nome_externo && l.nome_externo.trim());
        if (!temNome) { erroInline(statusEl, '⚠️ Preencha o sócio/nome de todas as linhas da divisão societária.'); return; }
    }

    // v1.41.0 (16/09/2026, pedido explícito) — sem "Qual imóvel?" mais:
    // categoria imóvel sempre cria nativo, direto em cofre_ativos, via
    // criarImovelEAtivo(). Não existe mais o modo "vinculado a um
    // existente" no form de CRIAR (a ficha de EDITAR de um imóvel legado
    // continua funcionando igual, isto é só o formulário de criação).
    const ehImovel = ehCategoriaImovel(tipo);
    const principal = subativoDe; // v1.102.0 (usos fatia 3) — unidade, área ou integrante nasce dentro do principal

    const payload = { cliente_id: estado.clienteId, tipo_ativo: tipo, tipo_detalhe_id: tipoDetalheId, nome_exibicao: nome, status: 'ativo', dados_especificos: dadosEspecificos, criado_por: estado.pessoa.id };
    if (principal) payload.ativo_principal_id = principal.id;

    // E15.2 (achado no teste real, 16/09/2026) — empreendimento/valor de
    // referência valem pra QUALQUER tipo de ativo; área/finalidade/
    // situação/aluguel/observação só categoria imóvel.
    const empvalLido = await lerBlocoEmpreendimentoValor('at-empval-', estado.clienteId);
    let enderecoLido = null, camposImovelLido = null, aluguelDesejado = null;
    if (ehImovel) {
        // v1.117.0 (L4-B) — tipo rural esconde o endereço urbano e os dados do imóvel (catálogo, linha 'oculto'): lê da sede
        const temEnd = blocosFormAtual ? blocosFormAtual.tem('endereco') || blocosFormAtual.tem('endereco_complemento') : true;
        const temImovel = blocosFormAtual ? blocosFormAtual.tem('dados_imovel') : true;
        enderecoLido = temEnd ? lerBlocoEndereco('at-endereco') : enderecoDaSedeRural(dadosEspecificos);
        const lidoImovel = temImovel ? lerBlocoImovel('at-imovel-') : { camposImovel: { area_m2: areaM2DoTamanho(dadosEspecificos.area) }, aluguelDesejado: null };
        camposImovelLido = lidoImovel.camposImovel;
        aluguelDesejado = lidoImovel.aluguelDesejado;
        if (aluguelDesejado !== null) payload.dados_especificos.aluguel_desejado = aluguelDesejado;
    }

    try {
        let novoAtivo;
        if (ehImovel) {
            const imovelDados = {
                ...(enderecoLido || {}),
                empreendimento_id: empvalLido?.empreendimento_id ?? null,
                valor_mercado: empvalLido?.valor_referencia ?? null,
                valor: aluguelDesejado,
                tamanho: camposImovelLido?.area_m2 ?? null,
                finalidade_uso: camposImovelLido?.finalidade_uso || null,
                status: camposImovelLido?.situacao_uso || null,
                descricao: camposImovelLido?.observacao || null,
                cib: camposImovelLido?.cib || null,
                ativo_principal_id: principal?.id || null,
            };
            novoAtivo = await api.criarImovelEAtivo(estado.clienteId, nome, tipo, imovelDados, tipoDetalheId, payload.dados_especificos);
        } else {
            Object.assign(payload, empvalLido);
            if (principal && tipo !== 'maquina') { payload.valor_referencia = null; payload.valor_referencia_em = null; }
            novoAtivo = await api.criarAtivo(payload);
        }
        // Divisão societária gravada logo em seguida, já com o id do
        // ativo recém-criado — mesma RPC do chip Propriedade, nenhuma
        // lógica duplicada. criarImovelEAtivo devolve {ativo_id,
        // imovel_id}; criarAtivo devolve a linha inteira (.id) — os dois
        // formatos coexistem aqui de propósito.
        const paraApi = (ls) => ls.map(l => ({
            tipo_proprietario: l.tipo_proprietario,
            pessoa_id: l.pessoa_id || '',
            nome_externo: l.nome_externo || '',
            percentual: parseFloat(l.percentual) || 0
        }));
        // v1.107.0 (fatia 3b) — sem o bloco: subativo copia a divisão do principal; vida não tem divisão
        if (comDivisao) await api.salvarPropriedadeAtivo(novoAtivo.ativo_id || novoAtivo.id, paraApi(propriedadeLinhasEmEdicao));
        else if (principal) {
            const doPrincipal = await api.buscarPropriedadeDoAtivo(principal.id).catch(() => []);
            if (doPrincipal && doPrincipal.length) await api.salvarPropriedadeAtivo(novoAtivo.ativo_id || novoAtivo.id, paraApi(doPrincipal));
        }

        // v1.117.0 (L4-C, decisão D2) — cadastrado pela lente de outro ramo (Casa na lente Família): o ativo fica no ramo do tipo
        // e já nasce com o uso daquele ramo (Moradia, hoje); é o uso que o mostra na lente. Falha no uso não desfaz o cadastro.
        let usoLente = null;
        const lenteCad = ramoDaLente();
        const detCad = tipoDoCatalogo(tipoDetalheId);
        if (!principal && lenteCad !== 'tudo' && detCad && detCad.ramo !== lenteCad && detCad.usos_por_ramo?.[lenteCad]) {
            usoLente = detCad.usos_por_ramo[lenteCad];
            const hoje = new Date(); const iso = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
            const { error: eUso } = await api.dbAuth.rpc('fn_ativo_uso_iniciar', { p_ativo_id: novoAtivo.ativo_id || novoAtivo.id, p_modelo: usoLente,
                p_inicio: iso, p_fim: null, p_observacao: null, p_canal: 'app' });
            if (eUso) { console.warn('[cofre-ativos] uso da lente:', eUso.message); mostrarToast('Cadastrado, mas o uso não foi iniciado: ' + eUso.message, 'aviso'); usoLente = false; }
        }
        if (usoLente !== false) mostrarToast(principal ? `${principal.singular} cadastrad${femSubativo(principal.singular) ? 'a' : 'o'} em ${principal.nome} ✅` : ehImovel ? 'Imóvel cadastrado ✅' : 'Ativo cadastrado ✅');
        document.getElementById('at-nome').value = '';
        fecharFormAtivo();
        // o ativo nasce com uso (repouso do tipo): relê o status antes de repintar, senão a lista mostra o ativo novo sem
        // etiqueta e o cache antigo segura "Disponível" (dem 9404081c, itens 25 e 26)
        try { if (typeof window.rzRecarregarUsosRamo === 'function') await window.rzRecarregarUsosRamo(); } catch (e) { console.warn('[cofre-ativos] status:', e?.message || e); }
        window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos'));
        recarregarFuncionalidadesLiberadas().catch(() => {}); // v1.62.0 — cota mudou
        gravarCompraSeInformada({ id: novoAtivo.ativo_id || novoAtivo.id, nome_exibicao: nome, tipo_ativo: tipo }, compraCad).catch(() => {});
        // v1.102.0 — volta para a ficha do principal com o card atualizado
        if (principal && ativoAtualId === principal.id && estado.ativoEmFoco) montarSubativosAtivo(estado.ativoEmFoco).catch(() => {});
    } catch (err) {
        // v1.62.0 — porta do banco (c3_porta_amigos_v1): texto já vem no
        // padrão do design system; mostra como aviso e atualiza a porta.
        if (String(err?.details || '').startsWith('rz_porta:')) {
            statusEl.textContent = err.message; statusEl.style.color = 'var(--warning)';
            recarregarFuncionalidadesLiberadas().catch(() => {});
            return;
        }
        erroInline(statusEl, '❌ ' + err.message);
    }
}

// ============================================================================
// FICHA DO ATIVO — abre SEMPRE em Resumo (Adendo §7.1)
// ============================================================================
let fichaAbrindo = null; // v1.203.0 — { id } até a ficha aparecer na tela
export async function abrirFichaAtivo(id, chipInicial = 'resumo') {
    if (fichaAbrindo?.id === id) return; // toque repetido
    const minha = fichaAbrindo = { id };
    const linhas = [...document.querySelectorAll(`[data-action="abrir-ativo"][data-id="${CSS.escape(String(id))}"]`)];
    linhas.forEach(l => { l.style.opacity = '.55'; l.setAttribute('aria-busy', 'true'); });
    const soltar = () => { if (fichaAbrindo === minha) fichaAbrindo = null; linhas.forEach(l => { l.style.opacity = ''; l.removeAttribute('aria-busy'); }); };
    let a;
    try { a = estado.ativos.find(x => x.id === id) || await api.buscarAtivoPorId(id); } catch (e) { soltar(); throw e; }
    if (fichaAbrindo !== minha) { soltar(); return; } // outro bem foi tocado no meio
    if (!a) { soltar(); mostrarToast('Ativo não encontrado.', 'erro'); return; }
    // a ficha lê o tipo do catálogo (cabeçalho, usos permitidos, campos): sem esperar o catálogo, quem abre a ficha direto
    // via "Terreno" e só os usos do ramo, sem Arrendamento (dem 9404081c, 18/10)
    await garantirCatalogoTiposAtivo();
    const ultima = fichaAbrindo === minha;
    soltar();
    if (!ultima) return;
    ativoAtualId = id;
    estado.ativoEmFoco = a;
    // traço da aba ativa na cor do ramo deste ativo; sem ramo, o CSS cai na cor da lente (dem a05ad2ee)
    const chipsFicha = document.getElementById('fa-chips');
    if (chipsFicha) { if (a.ramo) chipsFicha.style.setProperty('--fa-ramo', `var(--ramo-cor-${String(a.ramo).replace(/[^a-z_]/g, '')})`); else chipsFicha.style.removeProperty('--fa-ramo'); }

    // v1.93.0 (pedido explícito, "evoluir a exemplo do protótipo") —
    // fa-cabecalho deixou de viver DENTRO do box "Dados do ativo" e virou
    // o cabeçalho da ficha inteira, acima das abas (mesma posição do
    // .ficha-head do protótipo) — por isso o texto cresceu um pouco
    // (text-xs -> text-sm no nome) pra não ficar pequeno demais como
    // título de página. Mesmo id, mesmo innerHTML, só o tamanho mudou.
    // v1.17.0 (fatia 3, REGRAS §11) — cabeçalho de entidade único
    // (.rz-entity): ícone 52 · título · contexto · status à direita. O
    // status do ativo (Ativo/Vendido/Arquivado) vem pra cá, via
    // renderStatus() (index.html v1.106.0) — antes ficava dentro do box
    // Dados, longe do nome.
    document.getElementById('fa-cabecalho').innerHTML = `
        <div class="rz-ic">${iconeHtmlDoAtivo(a, 'i')}</div>
        <div class="rz-tx">
            <b>${escapeHtml(a.nome_exibicao)}</b>
            <span>${escapeHtml(tipoDoCatalogo(a.tipo_detalhe_id)?.nome || rotuloTipoAtivo(a.tipo_ativo))}</span>
        </div>
        <span id="fa-status-selo">${statusAtivoHtml(a)}</span>
        <button type="button" data-action="abrir-acoes-ativo" class="rz-more rz-more-topo" aria-label="Ações do ativo"><i data-lucide="ellipsis-vertical"></i></button>
    `; // o ⋮ do topo traz só Raiz IA, Compartilhar e a Situação (UXR-49)
    document.getElementById('fa-editar-wrapper').classList.add('hidden');

    fotosAtivoCache = [];
    // v1.26.0 (Nicola, 05/09: "ao clicar num ativo parece pesado e nem
    // sempre abre de primeira") — a tela trocava SÓ no fim, depois de 6
    // consultas em fila (2–4 s no 4G). Agora: troca de tela primeiro (cada
    // painel já mostra "Carregando..."), ficha abre em Resumo (regra desde
    // a v1.93.0), e os 6 montar* rodam em PARALELO, cada um com seu catch
    // (um painel falhar não derruba os outros). Se o usuário tocar em
    // outro ativo no meio, o repaint final é do ativo mais recente.
    faTrocarAba(chipInicial);
    faTrocarSegArquivos('documentos');
    mudarTela('ficha-ativo');
    montarDocumentosAtivo(a);
    reiniciarChipControlesDoMotor(); // v1.31.2 (E11) — ficha nova, decisão do Motor ainda não chegou
    const seguro = (fn, nome) => fn(a).catch(err => console.warn(`[cofre-ativos] ${nome} falhou:`, err?.message || err));
    await Promise.all([
        seguro(montarDadosAtivo, 'montarDadosAtivo'),
        seguro(montarValorDoBem, 'montarValorDoBem'), // dem fd3898f7
        seguro(montarControlesAtivo, 'montarControlesAtivo'),
        seguro(montarContratosAtivo, 'montarContratosAtivo'),
        seguro(montarUsosAtivo, 'montarUsosAtivo'), // v1.86.0 (F25)
        seguro(montarOcupacaoAtivo, 'montarOcupacaoAtivo'), // v1.92.0
        seguro(montarFotosAtivo, 'montarFotosAtivo'),
        seguro(montarFinanceiroAtivo, 'montarFinanceiroAtivo'),
        seguro(montarPropriedadeAtivo, 'montarPropriedadeAtivo'),
        seguro(montarSubativosAtivo, 'montarSubativosAtivo'), // v1.102.0 (usos fatia 3)
        seguro(montarMembrosAtivo, 'montarMembrosAtivo'), // v1.113.0 (usos fatia 7)
        seguro(montarKmAtivo, 'montarKmAtivo'), // v1.180.0 — Quilometragem do veículo
        seguro(aplicarAlertaMotorNoChipControles, 'aplicarAlertaMotorNoChipControles'),
    ]);
    if (ativoAtualId !== id) return; // outro ativo foi aberto no meio — o dele repinta
}

// v1.31.2 (E11) — esta funcao agora so BUSCA; quem pinta e
// aplicarMotorNoChipControles (cofre-controles.js v1.21.0), que e a fonte
// unica de cor e texto do chip "Controles". Antes ela acendia o vermelho
// direto e nunca apagava, e a conta local escrevia "Em dia" por cima —
// dai a bolinha vermelha sem alerta visivel na ficha.
// v1.31.3 (FIX, achado do Nicola em teste real) — fn_alertas_do_ativo(a.id)
// devolve TODO alerta ligado a este ativo_id, e desde a E2.3 isso inclui
// alerta de CONTRATO (reajuste, encerramento, aguardando assinatura,
// vendido/arquivado) e de FINANCEIRO (atraso) — não só item de controle.
// aplicarMotorNoChipControles() pinta o chip "Controles", que mostra só
// cofre_itens_controle; pintar por alerta de contrato produzia exatamente
// o sintoma relatado: bolinha vermelha com contador 0 (Rua Funchal, sem
// nenhum item de controle, tinha 1 contrato vencido) e "1 reajuste
// pendente" no cabeçalho de Controles de um ativo cujo item (IPTU) estava
// Em dia (Av. Faria Lima — o reajuste era do CONTRATO, não do IPTU).
// Filtro por tipo_alerta antes de pintar: só os 2 tipos que são de fato
// item de controle. Alerta de contrato/financeiro do ativo continua
// aparecendo — na tela de Alertas e na Visão Geral, que são o lugar certo.
const TIPOS_ALERTA_CHIP_CONTROLES = new Set(['anexo_apolice_pendente', 'cofre_item_vencendo']);

async function aplicarAlertaMotorNoChipControles(a) {
    try {
        const alertas = await api.buscarAlertasDoAtivo(a.id);
        if (ativoAtualId !== a.id) return; // trocou de ativo enquanto buscava
        const doControle = (alertas || []).filter(x => TIPOS_ALERTA_CHIP_CONTROLES.has(x.tipo_alerta));
        aplicarMotorNoChipControles(doControle);
    } catch (err) {
        // Motor indisponível: o chip fica com o estado provisório da conta
        // local (só o número), sem vermelho inventado.
        console.warn('[cofre-ativos] aplicarAlertaMotorNoChipControles falhou:', err?.message || err);
    }
}


// v1.93.0 (pedido explícito, 31/08/2026, "evoluir a exemplo do
// protótipo") — troca de aba dentro da ficha do ativo (Dados/
// Documentos/Controles/Contratos/Fotos). Todo o CONTEÚDO de cada aba já
// é montado de uma vez em abrirFichaAtivo() (nenhuma busca nova
// acontece ao trocar de aba) — esta função só troca visibilidade +
// destaque visual, mesmo espírito leve do trocarSub() do protótipo.
// v1.27.0 — chip → código *.ver que o gateia (Resumo é sempre livre)
const CHIP_CODIGO = { contratos: 'contratos.ver', controles: 'cofre.controles.ver', financeiro: 'mensal.ver', movimento: 'mensal.ver', arquivos: 'cofre.ver' };
export function faTrocarAba(nomeAba) {
    // v1.17.0 — chips .rz-chip: destaque é só a classe .rz-on (sem style
    // inline). Compatibilidade: 'dados' → 'resumo', 'propriedade' → 'resumo',
    // 'documentos'/'fotos' → 'arquivos' (quem chamava com os nomes antigos
    // continua caindo no lugar certo).
    const mapa = { dados: 'resumo', propriedade: 'resumo', documentos: 'arquivos', fotos: 'arquivos', financeiro: 'movimento' }; // v1.92.0 — Performance virou parte do Financeiro
    const alvo = mapa[nomeAba] || nomeAba;
    // v1.27.0 — chip com código bloqueado: cadeado e não troca (porta única).
    const cod = CHIP_CODIGO[alvo];
    if (cod && typeof window.podeUsar === 'function' && !window.podeUsar(cod).ok) {
        if (typeof window.rzMostrarBloqueio === 'function') window.rzMostrarBloqueio(cod);
        return;
    }
    document.querySelectorAll('.fa-subtab').forEach(btn => {
        btn.classList.toggle('rz-on', btn.dataset.faAba === alvo);
        const c = CHIP_CODIGO[btn.dataset.faAba];
        btn.classList.toggle('rz-off', !!(c && typeof window.podeUsar === 'function' && !window.podeUsar(c).ok));
    });
    document.querySelectorAll('.fa-painel').forEach(painel => {
        painel.classList.toggle('hidden', painel.id !== 'fa-painel-' + alvo);
    });
    if (nomeAba === 'fotos') faTrocarSegArquivos('fotos');
    if (nomeAba === 'documentos') faTrocarSegArquivos('documentos');
    if (alvo === 'movimento' && estado.ativoEmFoco) montarMovimentoAtivo(estado.ativoEmFoco); // v1.91.0 — carrega ao abrir
    refrescarIcones();
}

// v1.17.0 — segmento Documentos · Fotos dentro do chip Arquivos (REGRAS §8).
export function faTrocarSegArquivos(nome) {
    // v1.20.0 — chips de Anexos ('todos' | 'fotos' | <categoria_id>);
    // 'documentos' (nome antigo) cai em 'todos'.
    filtroAnexoAtual = (nome === 'documentos' || !nome) ? 'todos' : nome;
    document.querySelectorAll('#fa-anexos-chips .rz-chip').forEach(b => b.classList.toggle('rz-on', b.dataset.faSeg === filtroAnexoAtual));
    aplicarFiltroAnexos();
}

// v1.17.0 — contador dos chips da ficha (.rz-n). warn=true pinta o
// contador de vinho (há algo pra olhar naquele chip).
export function faAtualizarContador(chip, n, warn = false) {
    // exposto em window pra cofre-controles.js (evita import circular)

    const el = document.getElementById('fa-chip-n-' + chip);
    if (!el) return;
    el.textContent = String(n);
    el.closest('.rz-chip')?.classList.toggle('rz-warn', !!warn);
}

// v1.17.0 — status do ativo nas 5 semânticas (REGRAS §10), via
// renderStatus() global; fallback simples se a ficha rodar fora do App.
window.faAtualizarContadorFicha = faAtualizarContador;
window.faTrocarAbaFicha = faTrocarAba;
window.abrirFichaAtivoNoChip = (id, chip) => abrirFichaAtivo(id, chip);

function statusAtivoHtml(a) {
    const r = typeof window.renderStatus === 'function' ? window.renderStatus : (c, t) => `<span class="rz-st rz-neu">${escapeHtml(t || c)}</span>`;
    if (a.status === 'arquivado') return r('bad', 'Arquivado');
    if (a.status === 'vendido') return r('neu', 'Vendido');
    if (a.status === 'baixado') return r('neu', 'Baixado'); // v1.99.0 (fatia 1, D-P19)
    // v1.97.0 (usos fatia 0, D-P18/D-P26) — o selo é o status de hoje: classe · modelo do uso vigente (fn_entidade_status)
    const st = typeof window.rzStatusDoAtivo === 'function' ? window.rzStatusDoAtivo(a.id) : null;
    if (st) return r(st.sem, st.rotulo);
    return r('ok', 'Ativo');
}

// v1.17.0 — "Mais ações" abre SHEET (REGRAS §6): dados, não HTML; a
// destrutiva vai por último em vermelho sozinha (abrirSheetAcoes ordena).
function sheetOuAviso(config) {
    if (typeof window.abrirSheetAcoes === 'function') { window.abrirSheetAcoes(config); return true; }
    mostrarToast('Abra pelo app principal.', 'erro');
    return false;
}

export function fecharFichaAtivo() {
    mudarTela('ativos');
    window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos'));
}

export async function abrirAcoesAtivo() {
    const a = estado.ativoEmFoco;
    if (!a) return;
    // v1.99.0 (fatia 1, máquina de status) — o grupo Situação vem do catálogo de transições (fn_entidade_status → acoes):
    // Registrar venda, Registrar baixa, Arquivar (antes "Excluir ativo"), Reativar e Desfazer venda/baixa, conforme o
    // status do ativo. Sem a máquina (falha de rede), fica o caminho de antes.
    let maquina = null;
    try {
        const { data, error } = await api.dbAuth.rpc('fn_entidade_status', { p_entidade: 'ativo', p_id: a.id, p_cliente_id: null });
        if (!error && Array.isArray(data?.[a.id]?.acoes)) maquina = data[a.id].acoes;
    } catch (e) { console.warn('[cofre-ativos] ações do ativo:', e?.message || e); }
    const acoes = [];
    // Compartilhar: WhatsApp já com os dados e o link deste bem. Imóvel, terreno, veículo e máquina, em qualquer uso e
    // situação, inclusive vendido, baixado e arquivado (dem 8cf999ac)
    const compartilhar = (ehCategoriaImovel(a.tipo_ativo) || ['veiculo', 'maquina'].includes(a.tipo_ativo)) && typeof window.compartilharImovelDoAtivo === 'function'
        ? [{ icone: 'share-2', titulo: 'Compartilhar', codigo: 'vitrine.gerar', sub: 'Pelo WhatsApp', aoTocar: () => window.compartilharImovelDoAtivo(a.id, { ...a, tipoNome: tipoDoCatalogo(a.tipo_detalhe_id)?.nome || '' }) }] : [];
    acoes.push(...compartilhar);
    // Fase R / Entrega R.3 (20/09/2026) — esqueleto sem IA. O botão aparece
    // sempre (nenhuma consulta nova só pra decidir se esconde); duplicidade
    // é recusada no banco por fn_revisao_valor_ativo_iniciar, com toast de
    // erro claro — evita uma 2ª chamada de rede só pra pré-checar aqui.
    // v1.110.0 (fatia 4, D4-4) — "Iniciar revisão anual" saiu daqui: a revisão de valor é item dos programas (Controles ›
    // Programas). abrirIniciarRevisaoAnual() fica sem chamador, guardada só para rollback.
    if (!maquina && a.status !== 'vendido') acoes.push({ icone: 'tag', titulo: 'Marcar como vendido', codigo: 'cofre.editar', sub: 'Desliga os alertas', aoTocar: () => marcarAtivoVendidoAtual() });
    if (!maquina) acoes.push({ icone: 'trash-2', titulo: 'Excluir ativo', codigo: 'cofre.excluir', tipo: 'bad', aoTocar: () => excluirAtivoAtual() });
    const situacaoAntiga = acoes.filter(x => x.titulo === 'Marcar como vendido' || x.titulo === 'Excluir ativo');
    const situacao = maquina ? maquina.map(m => acaoDaMaquinaAtivo(a, m)) : situacaoAntiga;
    // v1.120.0 (L5-4, F2) — Excluir de verdade, no fim da Situação: só passa sem nada ligado; senão a tela oferece Arquivar
    if (maquina && (a.status || 'ativo') === 'ativo')
        situacao.push({ icone: 'trash-2', titulo: 'Excluir', codigo: 'cofre.excluir', tipo: 'bad', sub: 'Cadastro errado, sem vínculo',
            aoTocar: () => excluirAtivoAtual(maquina.find(m => m.acao === 'arquivar') || null) });
    if (a.status && a.status !== 'ativo') { // vendido, baixado, arquivado: compartilhar e a situação (desfazer, reativar)
        sheetOuAviso({ titulo: a.nome_exibicao, sub: tipoDoCatalogo(a.tipo_detalhe_id)?.nome || rotuloTipoAtivo(a.tipo_ativo), grupos: [{ titulo: 'Ativo', acoes: compartilhar }, { titulo: 'Situação', acoes: situacao }].filter(g => g.acoes.length) });
        return;
    }
    // UXR-49 v1.5.0 — no topo só o que vale para o ativo inteiro; a ação de um assunto mora no ⋮ do card dele
    const grupos = [
        { titulo: 'Ativo', acoes: [
            { icone: 'sparkles', tipo: 'ia', titulo: 'Raiz IA', sub: 'Pergunte ou registre', aoTocar: () => abrirRaizIaDoAtivo(a) },
            ...(ehContaInvestimento(a) ? [{ icone: 'file-up', tipo: 'ia', titulo: 'Ler print ou extrato', codigo: 'cofre.editar', sub: 'Saldos pela tela do banco',
                aoTocar: () => import('./investimentos.js').then(m => m.abrirLerPrintDaConta(a)) }] : []), // v1.176.0
            ...(ehContaInvestimento(a) ? [{ icone: 'search-check', titulo: 'Conferir proventos da carteira', codigo: 'cofre.editar', sub: 'Já pagos e fora do Financeiro',
                aoTocar: () => import('./investimentos-rv.js').then(m => m.conferirProventos({ clienteId: a.cliente_id, ativoId: a.id, sub: a.nome_exibicao })) }] : []), // v1.178.0
            ...acoes.filter(x => !situacaoAntiga.includes(x)),
            { icone: 'calendar-days', titulo: calendarioLigado(a) ? 'Ocultar calendário' : 'Exibir calendário', codigo: 'cofre.editar', sub: 'Card no chip Usos e contratos', aoTocar: () => alternarCalendarioAtivo(a) }, // v1.154.0
        ] },
        { titulo: 'Situação', acoes: situacao },
    ].filter(g => g.acoes.length);
    sheetOuAviso({ titulo: a.nome_exibicao, sub: tipoDoCatalogo(a.tipo_detalhe_id)?.nome || rotuloTipoAtivo(a.tipo_ativo), grupos });
}

// ============================================================================
// MÁQUINA DE STATUS (fatia 1) — v1.99.0. Toda mudança de situação do ativo, do uso e do item passa pela porta única
// fn_status_transicionar (a mesma do bot), que confere o catálogo status_transicoes, o código da ação e o motivo, e grava
// status_historico + log_acessos. Desfazer é transição nova (fn_status_desfazer), nunca apaga.
// ============================================================================
// v1.101.0 — Raiz IA a partir do ativo: abre a mesma Raiz IA do botão em destaque, com o nome do ativo no campo
function abrirRaizIaDoAtivo(a) {
    if (typeof window.abrirSheetRaizIA !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    window.abrirSheetRaizIA();
    setTimeout(() => { const q = document.getElementById('rz-ia-q'); if (q && !q.value) { q.value = a.nome_exibicao + ': '; q.focus(); q.dispatchEvent(new Event('input')); } }, 80);
}
// v1.101.0 (Nicola 14/10 00:40: "Venda só pelo uso Revenda") — Registrar venda no ⋮ do uso Revenda, pela porta única
function abrirVendaPelaRevenda(a, u) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    const hoje = hojeLocalUso();
    window.abrirSheetForm({
        titulo: 'Registrar venda', sub: a.nome_exibicao, rotuloSalvar: 'Registrar venda',
        corpo: `<p class="rz-desc" style="margin:0 0 8px">A Revenda termina na data, os itens de controle são concluídos e o ativo sai das listas. Dá para desfazer pelo Histórico.</p>
            <div class="rz-f" style="margin-bottom:0"><label for="fa-venda-data">Data da venda</label><input type="date" id="fa-venda-data" value="${hoje}" min="${u.inicio}" max="${hoje}"></div>`,
        aoSalvar: async () => {
            const data = document.getElementById('fa-venda-data')?.value || hoje;
            const { data: r, error } = await api.dbAuth.rpc('fn_status_transicionar', { p_entidade: 'uso', p_id: u.uso_id, p_acao: 'vender', p_dados: { data }, p_canal: 'app' });
            if (error) { mostrarToast(error.message || 'Não foi possível registrar a venda.', 'erro'); return false; }
            mostrarToast(r?.mensagem || 'Venda registrada.', 'sucesso');
            a.status = r?.para || 'vendido';
            await aposMudarUso(a);
            window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
            return true;
        },
    });
}
const MOTIVOS_BAIXA = ['Perda total', 'Sinistro', 'Doação', 'Óbito', 'Descarte', 'Outro'];
function acaoDaMaquinaAtivo(a, m) {
    const ICONE = { vender: 'tag', baixar: 'file-minus', arquivar: 'archive', reativar: 'rotate-ccw', desfazer_venda: 'undo-2', desfazer_baixa: 'undo-2' };
    const SUB = { vender: 'Encerra o uso e os itens', baixar: 'Perda, sinistro, doação',
        arquivar: 'Itens pausados até reativar', reativar: 'Volta e retoma os itens',
        desfazer_venda: 'Volta com os usos de antes', desfazer_baixa: 'Volta com os usos de antes' };
    return { icone: ICONE[m.acao] || 'circle-dot', titulo: m.rotulo, codigo: m.codigo, sub: SUB[m.acao] || '', tipo: m.tipo === 'perigo' ? 'bad' : undefined,
        aoTocar: () => abrirTransicaoAtivo(a, m) };
}
async function abrirTransicaoAtivo(a, m) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    const hoje = hojeLocalUso();
    const comData = ['vender', 'baixar', 'arquivar'].includes(m.acao);
    // v1.102.0 (usos fatia 3, D3-5) — principal com unidades/áreas/integrantes: elas seguem (mesma ação em cada uma)
    // ou ficam (viram ativos soltos). O banco recusa sem a escolha.
    let est = null;
    if (comData) { try { est = await carregarEstruturaAtivo(a); } catch (_) { /* sem estrutura, o banco avisa */ } }
    const subs = Array.isArray(est?.subativos) ? est.subativos : [];
    const verbo = { vender: 'vendid', baixar: 'baixad', arquivar: 'arquivad' }[m.acao] || 'feit';
    const fem = femSubativo(est?.singular);
    const campoSubs = subs.length ? `<div class="rz-f"><label>${escapeHtml(est.plural)} (${subs.length})</label>
        <label style="display:flex;gap:8px;align-items:flex-start;font-weight:normal;margin:4px 0"><input type="radio" name="fa-tr-subs" value="seguir" checked> <span>Seguem: ${fem ? 'todas são' : 'todos são'} ${verbo}${fem ? 'as' : 'os'} junto, cada ${fem ? 'uma' : 'um'} com seu histórico</span></label>
        <label style="display:flex;gap:8px;align-items:flex-start;font-weight:normal;margin:4px 0"><input type="radio" name="fa-tr-subs" value="ficar"> <span>Ficam: viram ativos soltos na lista (contam no limite de ativos)</span></label></div>` : '';
    const campoData = comData ? `<div class="rz-f"><label for="fa-tr-data">${m.acao === 'vender' ? 'Data da venda' : m.acao === 'baixar' ? 'Data da baixa' : 'A partir de'}</label><input type="date" id="fa-tr-data" value="${hoje}" max="${hoje}"></div>` : '';
    const campoMotivo = m.acao === 'baixar'
        ? `<div class="rz-f"><label for="fa-tr-tipo">Motivo</label><select id="fa-tr-tipo">${MOTIVOS_BAIXA.map(x => `<option>${x}</option>`).join('')}</select></div>
           <div class="rz-f" style="margin-bottom:0"><label for="fa-tr-motivo">Detalhe <small>(opcional)</small></label><input type="text" id="fa-tr-motivo" maxlength="200"></div>`
        : m.exige_motivo ? `<div class="rz-f" style="margin-bottom:0"><label for="fa-tr-motivo">Motivo</label><input type="text" id="fa-tr-motivo" maxlength="200" placeholder="Ex.: registrado por engano"></div>` : '';
    const aviso = m.acao === 'arquivar' ? '<p class="rz-desc" style="margin:0 0 8px">O ativo sai das listas e os itens de controle ficam pausados. Dá para reativar pelo ⋮.</p>'
        : (m.acao === 'vender' || m.acao === 'baixar') ? '<p class="rz-desc" style="margin:0 0 8px">O uso de hoje termina na data e os itens de controle são concluídos. Com contrato vigente, encerre o contrato antes.</p>' : '';
    window.abrirSheetForm({
        titulo: m.rotulo, sub: a.nome_exibicao, corpo: aviso + campoSubs + campoData + campoMotivo, rotuloSalvar: m.rotulo,
        aoSalvar: async () => {
            const dados = {};
            if (comData) { dados.data = document.getElementById('fa-tr-data')?.value || hoje; }
            if (subs.length) dados.subativos = document.querySelector('input[name="fa-tr-subs"]:checked')?.value || 'seguir';
            const det = (document.getElementById('fa-tr-motivo')?.value || '').trim();
            if (m.acao === 'baixar') dados.motivo = (document.getElementById('fa-tr-tipo')?.value || 'Outro') + (det ? ': ' + det : '');
            else if (det) dados.motivo = det;
            if (m.exige_motivo && !dados.motivo) { mostrarToast('Diga o motivo.', 'erro'); return false; }
            const { data, error } = await api.dbAuth.rpc('fn_status_transicionar', { p_entidade: 'ativo', p_id: a.id, p_acao: m.acao, p_dados: dados, p_canal: 'app' });
            if (error) { mostrarToast(error.message || 'Não foi possível.', 'erro'); return false; }
            mostrarToast(data?.mensagem || 'Feito.', 'sucesso');
            a.status = data?.para || a.status;
            estruturaAtual = null; // v1.102.0 — os subativos podem ter mudado junto
            if (dados.subativos || m.acao === 'arquivar' || m.acao === 'reativar') window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos')); // v1.120.0 (L5-5)
            await aposMudarUso(a);
            window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
            return true;
        },
    });
}
// ⋮ de um uso: Concluir e Excluir, como a máquina deixa (fn_ativo_usos → acoes)
// v1.156.0 — card "Pedidos e interessados" (F3), módulo carregado sob demanda
function montarInteressadosAtivo(a, usos) {
    import('./ativo-interessados.js').then(m => { if (!ativoAtualId || ativoAtualId === a.id) m.montarCardInteressados(a, usos); })
        .catch(e => console.warn('[cofre-ativos] interessados:', e?.message || e));
    // v1.165.0 — card "Tabelas de venda" (Raiz Comercial), só com tabela ativa no ativo
    import('./comercial-tabelas.js').then(m => { if (!ativoAtualId || ativoAtualId === a.id) m.montarCardTabelas(a); })
        .catch(e => console.warn('[cofre-ativos] tabelas:', e?.message || e));
    // v1.167.0 — card "Pedidos" (Raiz Comercial), depois das tabelas
    import('./comercial-pedidos.js').then(m => { if (!ativoAtualId || ativoAtualId === a.id) m.montarCardPedidos(a); })
        .catch(e => console.warn('[cofre-ativos] pedidos:', e?.message || e));
}
const MODELOS_AGENDA_USO = ['temporada', 'short_stay', 'cowork', 'atendimento']; // v1.155.0 — iguais a ativo-disponibilidade.js
const usoTemAgenda = (u) => !u.repouso && MODELOS_AGENDA_USO.includes(u.modelo);
function acoesDoUso(a, u) {
    const disp = usoTemAgenda(u) ? [{ icone: 'sliders-horizontal', titulo: 'Disponibilidade', codigo: 'ativo.disponibilidade', sub: 'Noites, horários, preços e bloqueios',
        aoTocar: () => import('./ativo-disponibilidade.js').then(m => m.abrirDisponibilidadeUso({ usoId: u.uso_id, modelo: u.modelo, nomeUso: u.nome, nomeBem: a.nome_exibicao }))
            .catch(e => mostrarToast('Não consegui abrir: ' + (e?.message || e), 'erro')) }] : [];
    return disp.concat((u.acoes || []).map(m => m.acao === 'vender'
        ? { icone: 'tag', titulo: 'Registrar venda', codigo: m.codigo, sub: 'Encerra a revenda', aoTocar: () => abrirVendaPelaRevenda(a, u) }
        : m.acao === 'concluir'
        ? { icone: 'flag', titulo: 'Concluir ' + u.nome.toLowerCase(), codigo: m.codigo, sub: 'O ativo volta ao repouso', aoTocar: () => abrirConcluirUsoAtivo(a, u) }
        : { icone: 'trash-2', titulo: 'Excluir ' + u.nome.toLowerCase(), codigo: m.codigo, tipo: 'bad', sub: 'Lançado por engano', aoTocar: () => abrirExcluirUsoAtivo(a, u) }));
}
function abrirExcluirUsoAtivo(a, u) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    window.abrirSheetForm({
        titulo: 'Excluir ' + u.nome.toLowerCase(), sub: `${a.nome_exibicao} · ${formatarDataBR(u.inicio)} → ${u.fim ? formatarDataBR(u.fim) : 'sem fim'}`, rotuloSalvar: 'Excluir',
        corpo: `<p class="rz-desc" style="margin:0 0 8px">O uso some da linha do tempo e o repouso cobre o período. O histórico guarda o que era, e dá para desfazer.</p>
            <div class="rz-f" style="margin-bottom:0"><label for="fa-uso-exc">Motivo</label><input type="text" id="fa-uso-exc" maxlength="200" placeholder="Ex.: lançado por engano"></div>`,
        aoSalvar: async () => {
            const motivo = (document.getElementById('fa-uso-exc')?.value || '').trim();
            if (!motivo) { mostrarToast('Diga o motivo.', 'erro'); return false; }
            const { data, error } = await api.dbAuth.rpc('fn_status_transicionar', { p_entidade: 'uso', p_id: u.uso_id, p_acao: 'excluir', p_dados: { motivo }, p_canal: 'app' });
            if (error) { mostrarToast(error.message || 'Não foi possível excluir.', 'erro'); return false; }
            mostrarToast(data?.mensagem || 'Uso excluído.', 'sucesso');
            await aposMudarUso(a);
            return true;
        },
    });
}
// ============================================================================
// SUBATIVOS (usos fatia 3) — v1.102.0. Um ativo principal (fazenda, galpão, conjunto, terreno, família, pessoa provedora)
// tem unidades, áreas ou integrantes: ativos de verdade, com uso, contrato, itens e status próprios, que apontam para ele
// (cofre_ativos.ativo_principal_id). O nome na tela vem do ramo do principal (ativo_ramos.nome_subativo_*), lido por
// fn_ativo_estrutura — a mesma leitura que o bot vai usar. Um nível só; as regras moram no banco (trg_ativo_principal).
// ============================================================================
let estruturaAtual = null; // { id, e } da ficha aberta — o ⋮ e a pergunta seguir/ficar leem daqui
async function carregarEstruturaAtivo(a) {
    if (estruturaAtual && estruturaAtual.id === a.id) return estruturaAtual.e;
    const { data, error } = await api.dbAuth.rpc('fn_ativo_estrutura', { p_ativo_id: a.id });
    if (error) throw error;
    estruturaAtual = { id: a.id, e: data || {} };
    return estruturaAtual.e;
}
function rotuloStatusSubativo(st) {
    if (!st) return { sem: 'neu', rotulo: 'Sem uso' };
    const classe = st.classe || 'Sem uso', nome = st.nome || classe;
    const semFn = typeof window.rzSemantica === 'function' ? window.rzSemantica : (typeof rzSemantica === 'function' ? rzSemantica : null);
    // card de áreas mostra só o nome do uso (Lavoura, Disponível), como a lista; classe + nome não cabe ao lado do nome (dem 9404081c, 18/10)
    return { sem: semFn ? semFn(classe) : 'neu', rotulo: nome };
}
// v1.113.0 (usos fatia 7, D7-3/D7-14) — card "Rebanho · N" ou "Garrafas · N" quando o tipo tem membros
// (ativo_tipos.modo_membro); o card, a ficha do membro e as folhas moram em cofre-membros.js (carregado só aqui).
// v1.180.0 — card "Quilometragem" (js/veiculo-km.js) só em veículo; nos outros bens some
async function montarKmAtivo(a) {
    const cod = tipoDoCatalogo(a.tipo_detalhe_id)?.codigo;
    if (!['carro', 'carro_blindado', 'moto', 'caminhao', 'onibus', 'reboque'].includes(cod)) { document.getElementById('fa-card-km')?.remove(); return; }
    const mod = await import('./veiculo-km.js');
    if (ativoAtualId !== a.id) return;
    await mod.montarCardKm(a);
}
async function montarMembrosAtivo(a) {
    const t = tipoDoCatalogo(a.tipo_detalhe_id);
    if (!t || !t.modo_membro || t.modo_membro === 'nenhum') {
        const c = document.getElementById('fa-card-membros'); if (c) { c.classList.add('hidden'); c.innerHTML = ''; }
        return;
    }
    const mod = await import('./cofre-membros.js');
    if (ativoAtualId !== a.id) return;
    await mod.montarCardMembros(a);
}

async function montarSubativosAtivo(a) {
    const painel = document.getElementById('fa-painel-resumo'); if (!painel) return;
    let card = document.getElementById('fa-card-subativos');
    if (!card) {
        card = document.createElement('div'); card.className = 'rz-card hidden'; card.id = 'fa-card-subativos';
        const primeiro = painel.querySelector('.rz-card');
        if (primeiro) primeiro.insertAdjacentElement('afterend', card); else painel.prepend(card);
    }
    estruturaAtual = null;
    let e;
    try { e = await carregarEstruturaAtivo(a); } catch (err) { card.classList.add('hidden'); throw err; }
    if (ativoAtualId !== a.id) return;
    const r = typeof window.renderStatus === 'function' ? window.renderStatus : (c, t) => `<span class="rz-st rz-neu">${escapeHtml(t || c)}</span>`;
    const rural = !e.principal && ehRural(a); // v1.199.0
    const sing = e.principal ? nomeDoSub(a, e) : (e.singular || 'Subativo'), plur = rural ? 'Áreas, máquinas e rebanhos' : (e.plural || 'Subativos');
    const rotAdd = rural ? 'área, máquina ou rebanho' : sing.toLowerCase();
    // subativo: contexto no cabeçalho e o caminho de volta ao principal
    if (e.principal) {
        const ctx = document.querySelector('#fa-cabecalho .rz-tx span');
        if (ctx) ctx.textContent = `${tipoDoCatalogo(a.tipo_detalhe_id)?.nome || rotuloTipoAtivo(a.tipo_ativo)} · ${sing} de ${e.principal.nome}`;
        card.innerHTML = `<div class="rz-card-h"><h3>${escapeHtml(sing)} de</h3><button type="button" class="rz-more" data-sub-card-menu aria-label="Ações de ${escapeHtml(sing.toLowerCase())}"><i data-lucide="ellipsis-vertical"></i></button></div>
            <div class="rz-row rz-link" role="button" tabindex="0" data-sub-abrir="${e.principal.id}"><div class="rz-ic"><i data-lucide="corner-left-up"></i></div>
                <div class="rz-tx"><b>${escapeHtml(e.principal.nome)}</b><span>Ativo principal · toque para abrir</span></div></div>`;
        card.classList.remove('hidden');
    } else if (e.aceita) {
        const subs = Array.isArray(e.subativos) ? e.subativos : [];
        const emUso = subs.filter(x => x.status && x.status.repouso === false).length;
        const linhas = subs.map(x => {
            const st = rotuloStatusSubativo(x.status);
            return `<div class="rz-row rz-link" role="button" tabindex="0" data-sub-abrir="${x.id}"><div class="rz-ic">${iconeHtmlDoAtivo(estado.ativos.find(y => y.id === x.id) || a, 'i')}</div>
                <div class="rz-tx"><b>${escapeHtml(x.nome)}</b><span>${escapeHtml(x.tipo || '')}</span></div><div class="rz-rt">${r(st.sem, st.rotulo)}</div>
                <button type="button" class="rz-more" data-sub-menu="${x.id}" aria-label="Ações de ${escapeHtml(x.nome)}"><i data-lucide="ellipsis-vertical"></i></button></div>`; // v1.108.0 (3c) — ⋮ como nas outras linhas
        }).join('');
        const vazio = rural ? '<p class="rz-desc" style="margin:4px 0 8px">Nada cadastrado aqui dentro ainda. Cada área, máquina ou rebanho tem uso, contratos e itens próprios.</p>'
            : `<p class="rz-desc" style="margin:4px 0 8px">${femSubativo(sing) ? 'Nenhuma' : 'Nenhum'} ${escapeHtml(sing.toLowerCase())} ainda. Cada ${femSubativo(sing) ? 'uma' : 'um'} tem uso, contratos e itens próprios, e este ativo mostra o resumo.</p>`;
        card.innerHTML = `<div class="rz-card-h"><h3>${escapeHtml(plur)}</h3><span class="rz-sub">${subs.length ? `${emUso} de ${subs.length} em uso` : ''}</span>${e.pode_criar ? `<button type="button" class="rz-more" data-sub-card-menu aria-label="Ações de ${escapeHtml(plur.toLowerCase())}"><i data-lucide="ellipsis-vertical"></i></button>` : ''}</div>
            ${subs.length ? `<div class="rz-list">${linhas}</div>` : vazio}
            ${e.pode_criar ? `<button type="button" class="rz-add" data-sub-novo="1"><i data-lucide="plus"></i>Adicionar ${escapeHtml(rotAdd)}</button>` : ''}`; // v1.108.0 (3c) — mesmo "+ Adicionar" dos outros cards
        card.classList.remove('hidden');
    } else {
        card.classList.add('hidden'); card.innerHTML = '';
    }
    card.querySelectorAll('[data-sub-abrir]').forEach(el => {
        const ir = () => abrirFichaAtivo(el.dataset.subAbrir);
        el.addEventListener('click', ir);
        el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ir(); } });
    });
    card.querySelector('[data-sub-novo]')?.addEventListener('click', () => abrirNovoSubativo(a, e));
    // ⋮ do card (UXR-49): o que não é o "+ Adicionar" nem o toque na linha
    card.querySelector('[data-sub-card-menu]')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const g = acoesSubativos(a, e); if (!g) return;
        const acoes = g.acoes.filter(x => x.icone !== 'plus' && x.icone !== 'corner-left-up');
        if (acoes.length) sheetOuAviso({ titulo: g.titulo, sub: a.nome_exibicao, acoes });
    });
    // v1.108.0 (fatia 3c) — ⋮ do subativo na ficha do principal: Abrir e Tirar de <principal>
    card.querySelectorAll('[data-sub-menu]').forEach(b => b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const sub = estado.ativos.find(x => x.id === b.dataset.subMenu); if (!sub) return;
        sheetOuAviso({ titulo: sub.nome_exibicao, sub: `${nomeDoSub(sub, e)} de ${a.nome_exibicao}`, acoes: [
            { icone: 'arrow-up-right', titulo: 'Abrir', aoTocar: () => abrirFichaAtivo(sub.id) },
            { icone: 'unlink', titulo: `Tirar de ${a.nome_exibicao}`, codigo: 'cofre.editar', sub: 'Vira um ativo solto na lista',
              aoTocar: () => abrirTirarDoPrincipal(sub, { principal: { id: a.id, nome: a.nome_exibicao } }, () => { estruturaAtual = null; montarSubativosAtivo(a); }) },
        ] });
    }));
    refrescarIcones();
}
function abrirNovoSubativo(a, e) {
    abrirFormAtivo({ principal: { id: a.id, nome: a.nome_exibicao, singular: ehRural(a) ? 'Item' : (e.singular || 'Subativo'), ramo: a.ramo } });
}
// Vincular um ativo já cadastrado (solto) como unidade, área ou integrante deste principal
async function abrirVincularSubativo(a, e) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    await garantirCatalogoTiposAtivo();
    const temSubs = new Set(estado.ativos.filter(x => x.ativo_principal_id).map(x => x.ativo_principal_id));
    const candidatos = estado.ativos.filter(x => x.id !== a.id && !x.ativo_principal_id && !temSubs.has(x.id)
        && (x.status || 'ativo') === 'ativo' && podeSerSubativoDe(x.tipo_detalhe_id, a.ramo, a.tipo_detalhe_id)) // v1.107.0 — só do ramo do principal
        .sort((x, y) => String(x.nome_exibicao).localeCompare(String(y.nome_exibicao), 'pt-BR'));
    const sing = ehRural(a) ? 'área, máquina ou rebanho' : (e.singular || 'subativo').toLowerCase();
    if (!candidatos.length) { mostrarToast(`Nenhum ativo livre. Use "Adicionar ${sing}".`, 'erro'); return; }
    window.abrirSheetForm({
        titulo: 'Vincular ativo existente', sub: a.nome_exibicao, rotuloSalvar: 'Vincular',
        corpo: `<p class="rz-desc" style="margin:0 0 8px">O ativo passa a aparecer dentro de ${escapeHtml(a.nome_exibicao)}, com uso, contratos e itens que já tem. ${ehRural(a) ? 'Máquina e rebanho mantêm o valor, que soma no total. Área, pasto e instalação ficam sem valor próprio: já estão no da propriedade.' : 'O valor de referência dele deixa de contar: o valor do principal é o total.'}</p>
            <div class="rz-f" style="margin-bottom:0"><label for="fa-sub-vinc">Ativo</label><select id="fa-sub-vinc">${candidatos.map(x => `<option value="${x.id}">${escapeHtml(x.nome_exibicao)} · ${escapeHtml(tipoDoCatalogo(x.tipo_detalhe_id)?.nome || rotuloTipoAtivo(x.tipo_ativo))}</option>`).join('')}</select></div>`,
        aoSalvar: async () => {
            const id = document.getElementById('fa-sub-vinc')?.value; if (!id) return false;
            const { error } = await api.dbAuth.rpc('fn_ativo_principal_definir', { p_ativo_id: id, p_principal_id: a.id, p_canal: 'app' });
            if (error) { mostrarToast(error.message || 'Não foi possível vincular.', 'erro'); return false; }
            mostrarToast(`Vinculado a ${a.nome_exibicao}.`, 'sucesso');
            const x = estado.ativos.find(y => y.id === id); if (x) { x.ativo_principal_id = a.id; if (!temValorProprio(x)) x.valor_referencia = null; }
            window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos'));
            recarregarFuncionalidadesLiberadas().catch(() => {});
            estruturaAtual = null; await montarSubativosAtivo(a);
            return true;
        },
    });
}
// Tirar do principal: o subativo vira ativo solto (passa a contar no limite de ativos)
function abrirTirarDoPrincipal(a, e, depois = null) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    window.abrirSheetForm({
        titulo: `Tirar de ${e.principal.nome}`, sub: a.nome_exibicao, rotuloSalvar: 'Tirar',
        corpo: `<p class="rz-desc" style="margin:0">${escapeHtml(a.nome_exibicao)} vira um ativo solto na lista, com o uso, os contratos e os itens que já tem. Conta no limite de ativos do plano. Dá para vincular de novo pelo ⋮ de ${escapeHtml(e.principal.nome)}.</p>`,
        aoSalvar: async () => {
            const { error } = await api.dbAuth.rpc('fn_ativo_principal_definir', { p_ativo_id: a.id, p_principal_id: null, p_canal: 'app' });
            if (error) { mostrarToast(error.message || 'Não foi possível.', 'erro'); return false; }
            mostrarToast(`${a.nome_exibicao} agora é um ativo solto.`, 'sucesso');
            a.ativo_principal_id = null;
            window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos'));
            recarregarFuncionalidadesLiberadas().catch(() => {});
            estruturaAtual = null;
            if (depois) depois(); else await montarSubativosAtivo(a);
            return true;
        },
    });
}
// ⋮ da ficha: o grupo do subativo (Adicionar / Vincular no principal; Tirar no subativo)
function acoesSubativos(a, e) {
    if (!e) return null;
    const sing = (e.singular || 'Subativo').toLowerCase();
    if (e.principal) return { titulo: nomeDoSub(a, e), acoes: [
        { icone: 'corner-left-up', titulo: `Abrir ${e.principal.nome}`, sub: 'O ativo principal', aoTocar: () => abrirFichaAtivo(e.principal.id) },
        { icone: 'unlink', titulo: `Tirar de ${e.principal.nome}`, codigo: 'cofre.editar', sub: 'Vira um ativo solto na lista', aoTocar: () => abrirTirarDoPrincipal(a, e) },
    ] };
    if (!e.aceita) return null;
    return { titulo: ehRural(a) ? 'Áreas, máquinas e rebanhos' : (e.plural || 'Subativos'), acoes: [
        { icone: 'plus', titulo: `Adicionar ${ehRural(a) ? 'área, máquina ou rebanho' : sing}`, codigo: 'cofre.subativos.criar', sub: 'Cadastro novo', aoTocar: () => abrirNovoSubativo(a, e) },
        { icone: 'link', titulo: 'Vincular ativo existente', codigo: 'cofre.subativos.criar', sub: 'Um ativo já cadastrado', aoTocar: () => abrirVincularSubativo(a, e) },
    ] };
}

// v1.185.0 — Histórico sai do chip Usos e contratos e vai para o ⋮ do uso (pedido do Nicola 22/12 17:51): abre num sheet
function abrirHistoricoAtivo(a) {
    if (typeof window.abrirSheet !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    const cab = typeof window.rzSheetCabecalho === 'function' ? window.rzSheetCabecalho('Histórico', a.nome_exibicao || '') : '<div class="rz-sh-h"><b>Histórico</b></div>';
    const sh = window.abrirSheet(cab + `<div class="rz-sh-b"><div class="rz-card rz-list"><div data-hist-lista>${typeof window.rzSkeleton === 'function' ? window.rzSkeleton('linhas', 3) : ''}</div></div></div>`, { empilhar: true });
    montarHistoricoStatusAtivo(a, (sh || document).querySelector('[data-hist-lista]'));
}
// Lista do Histórico: o que mudou no ativo, com Desfazer quando a mudança permite
async function montarHistoricoStatusAtivo(a, lista) {
    if (!lista) return;
    try {
        const { data, error } = await api.dbAuth.from('status_historico').select('id, de, para, gatilho, motivo, pessoa_id, canal, criado_em, desfaz_id, dados')
            .eq('entidade', 'ativo').eq('entidade_id', a.id).order('criado_em', { ascending: false }).limit(20);
        if (error) throw error;
        if (ativoAtualId && ativoAtualId !== a.id) return;
        const linhas = data || [];
        if (!linhas.length) { lista.innerHTML = '<div class="rz-row"><div class="rz-tx"><span>Nenhuma mudança registrada.</span></div></div>'; return; }
        const desfeitas = new Set(linhas.map(h => h.desfaz_id).filter(Boolean));
        const ids = [...new Set(linhas.map(h => h.pessoa_id).filter(Boolean))];
        const nomes = {};
        if (ids.length) {
            const { data: ps } = await api.dbAuth.from('pessoas').select('id, nome').in('id', ids);
            (ps || []).forEach(p => { nomes[p.id] = (p.nome || '').split(' ')[0]; });
        }
        const quando = (t) => { const d = new Date(t); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
        lista.innerHTML = linhas.map((h, i) => {
            // exclusão de uso é definitiva: não oferece Desfazer, mesmo nas linhas antigas gravadas como desfazíveis (dem 9404081c, item 20)
            const exclusao = h.dados?.acao === 'excluir_uso';
            const pode = h.dados?.desfazivel && !exclusao && !desfeitas.has(h.id) && !h.desfaz_id;
            const quem = h.gatilho === 'acao' ? (nomes[h.pessoa_id] || 'você') : 'automático · rotina diária';
            const dataBr = (d) => d ? d.split('-').reverse().join('/') : '';
            const uE = exclusao ? h.dados?.uso : null;
            const periodo = uE ? `${dataBr(uE.inicio)} → ${uE.fim ? dataBr(uE.fim) : 'sem fim'}` : '';
            const det = [periodo, h.motivo ? 'Motivo: ' + h.motivo : '', quem, quando(h.criado_em)].filter(Boolean).join(' · ');
            const titulo = exclusao ? `Uso excluído: ${h.de || 'uso'}`
                : !h.de ? `Uso iniciado: ${h.para || '—'}`
                : `${h.de} → ${h.para || '—'}`;
            return `<div class="rz-row"><div class="rz-ic${desfeitas.has(h.id) ? ' rz-neu' : ''}"><i data-lucide="${h.desfaz_id ? 'undo-2' : exclusao ? 'trash-2' : 'arrow-right-left'}"></i></div>
                <div class="rz-tx"><b>${escapeHtml(titulo)}${desfeitas.has(h.id) ? ' <small>(desfeito)</small>' : ''}</b><span>${escapeHtml(det)}</span></div>
                ${pode ? `<button type="button" class="rz-more" data-hist-i="${i}" aria-label="Ações da mudança"><i data-lucide="ellipsis-vertical"></i></button>` : ''}</div>`;
        }).join('');
        lista.querySelectorAll('[data-hist-i]').forEach(b => b.addEventListener('click', (ev) => {
            ev.stopPropagation(); const h = linhas[Number(b.dataset.histI)];
            sheetOuAviso({ titulo: `${h.de} → ${h.para}`, sub: quando(h.criado_em), acoes: [
                { icone: 'undo-2', titulo: 'Desfazer', codigo: 'status.desfazer', sub: 'O motivo fica no histórico', aoTocar: () => abrirDesfazerHistorico(a, h) },
            ] });
        }));
        refrescarIcones();
    } catch (e) { console.warn('[cofre-ativos] histórico:', e?.message || e); }
}
function abrirDesfazerHistorico(a, h) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    window.abrirSheetForm({
        titulo: 'Desfazer', sub: `${h.de} → ${h.para}`, rotuloSalvar: 'Desfazer',
        corpo: `<div class="rz-f" style="margin-bottom:0"><label for="fa-desf-mot">Motivo</label><input type="text" id="fa-desf-mot" maxlength="200" placeholder="Ex.: registrado no ativo errado"></div>`,
        aoSalvar: async () => {
            const motivo = (document.getElementById('fa-desf-mot')?.value || '').trim();
            if (!motivo) { mostrarToast('Diga o motivo.', 'erro'); return false; }
            const { data, error } = await api.dbAuth.rpc('fn_status_desfazer', { p_historico_id: h.id, p_motivo: motivo, p_canal: 'app' });
            if (error) { mostrarToast(error.message || 'Não foi possível desfazer.', 'erro'); return false; }
            mostrarToast(data?.mensagem || 'Desfeito.', 'sucesso');
            if (data?.para) a.status = data.para;
            await aposMudarUso(a);
            window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
            return true;
        },
    });
}

// Fase R / Entrega R.3 (20/09/2026) — "Iniciar revisão anual" (esqueleto
// sem IA): pede a data da última revisão de valor (o usuário sabe quando
// avaliou por último; sem isso não dá pra calcular o próximo ciclo) e
// chama fn_revisao_valor_ativo_iniciar via api.iniciarRevisaoValorAtivo().
// A sugestão da IA com memória de cálculo (REGRAS §10, card "Performance")
// só chega em R.4, depois de indicador_valores nascer na Fase B1.1.
function abrirIniciarRevisaoAnual(a) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    const hoje = new Date().toISOString().slice(0, 10);
    const corpo = `<div class="rz-f" style="margin-bottom:0"><label>Data da última revisão de valor</label>
        <input type="date" id="fa-revisao-data" max="${hoje}" value="${hoje}">
        <span class="rz-hint">O próximo aviso nasce 1 ano depois desta data, com 30 dias de antecedência.</span>
    </div>`;
    window.abrirSheetForm({
        titulo: 'Iniciar revisão anual', sub: a.nome_exibicao, corpo, rotuloSalvar: 'Iniciar',
        aoSalvar: async () => {
            const data = document.getElementById('fa-revisao-data')?.value;
            if (!data) { mostrarToast('Informe a data da última revisão.', 'erro'); return false; }
            try {
                await api.iniciarRevisaoValorAtivo(a.id, data);
                mostrarToast('Revisão anual iniciada.', 'sucesso');
                window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos'));
                return true;
            } catch (err) {
                mostrarToast('Falha ao iniciar: ' + err.message, 'erro');
                return false;
            }
        }
    });
}

// v1.93.0 (NOVO, pedido explícito, "evoluir a exemplo do protótipo") —
// aba Contratos: só existe conteúdo de verdade quando o ativo referencia
// um imóvel do App (entidade_origem_tipo='imovel') — outros tipos de
// ativo (veículo, obra de arte etc.) não têm contrato de locação neste
// sistema. "Relação, não fusão" (mesmo princípio do protótipo): lê
// direto a tabela contratos via cofre-api.js (mesma conexão redundante
// já aceita, ver ativos-boot.js) — NENHUMA lógica de negócio de
// contrato (reajuste, minuta, rescisão) foi duplicada aqui, é só leitura.
async function montarContratosAtivo(a) {
    const painel = document.getElementById('fa-contratos-lista');
    if (!painel) return;

    const sub = document.getElementById('fa-contratos-sub');
    if (usosAtivoId !== a.id) faAtualizarContador('contratos', 0);
    if (sub) sub.textContent = '';

    // v1.41.0 (16/09/2026, BUG REAL do teste real — print "Casa de Campo,
    // tipo Imóvel, Ativo" mostrando a msg vermelha) — ehCategoriaImovel()
    // no lugar de entidade_origem_tipo==='imovel': a checagem antiga só
    // reconhecia os 104 imóveis legados vinculados; um imóvel NATIVO
    // (criado após a Onda 12, sem esse vínculo) caía sempre aqui, mesmo
    // sendo genuinamente do tipo imóvel.
    // v1.86.0 (F25) — fora de imóvel o card Contratos some; o chip mostra só os Usos.
    if (!ehCategoriaImovel(a.tipo_ativo)) { await garantirCatalogoTiposAtivo(); await carregarTiposComContrato(); } // v1.128.0 (item 52)
    // v1.171.0 — conta de investimento: o card "Aplicações" (js/investimentos.js) no lugar da lista de contratos
    if (ehContaInvestimento(a)) {
        try {
            const inv = await import('./investimentos.js');
            await inv.montarCardAplicacoes(a, { abrirContrato: abrirContratoNoApp,
                aoContar: (n) => faAtualizarContador('contratos', Math.max(n, usosAtivoId === a.id ? usosContagemFicha : 0)) });
        } catch (e) { console.warn('[cofre-ativos] aplicações:', e?.message || e); }
        return;
    }
    document.getElementById('fa-card-aplicacoes')?.remove();
    document.getElementById('fa-card-contratos')?.classList.toggle('hidden', !aceitaContrato(a));
    if (!aceitaContrato(a)) return;

    try {
        // v1.17.2 — BUG (print 03/09 12:32): "0 vigentes · 1 encerrado" com
        // a linha "Ativo". contratos.status é MINÚSCULO no banco ('ativo',
        // 'assinando', 'finalizado'); a comparação com 'Ativo' (capitalizado,
        // herdada do texto do v1.5.0) nunca batia. Normalizado uma vez aqui.
        // v1.41.0 — buscarContratosDoAtivo(a.id) no lugar de
        // buscarContratosDoImovel(a.entidade_origem_id): filtra por
        // ativo_id agora, não imovel_id — sem isto, contrato NOVO de
        // imóvel LEGADO também sumiria daqui (achado no mesmo teste).
        const lista = (await api.buscarContratosDoAtivo(a.id)).map(c => ({ ...c, st: String(c.status || '').toLowerCase() }));
        // v1.88.0 (F25c) — o modelo de cada contrato (Aluguel, Temporada…)
        try {
            const [mc, mm] = await Promise.all([
                api.dbAuth.from('contratos').select('id, modelo, tipo_contrato, descricao, dados_modelo').eq('ativo_id', a.id),
                api.dbAuth.from('operacao_modelos').select('codigo, nome'),
            ]);
            const nomeM = Object.fromEntries((mm.data || []).map(x => [x.codigo, x.nome]));
            const modC = Object.fromEntries((mc.data || []).map(x => [x.id, nomeM[x.modelo] || x.modelo]));
            lista.forEach(c => { c.modeloNome = modC[c.id] || ''; });
            // v1.184.0 — contrato de trabalho: cargo e empregador no lugar de "Locatário não informado"
            const trab = Object.fromEntries((mc.data || []).filter(x => String(x.tipo_contrato || '').startsWith('trab_')).map(x => [x.id, x]));
            (mc.data || []).filter(x => x.modelo === 'funcionario').forEach(x => { const c = lista.find(y => y.id === x.id); if (c) c.trabTitulo = (x.dados_modelo || {}).funcionario_nome || 'Funcionário'; }); // v1.195.0
            lista.forEach(c => { const x = trab[c.id]; if (x) c.trabTitulo = [x.descricao, (x.dados_modelo || {}).empregador_nome].filter(Boolean).join(' · ') || 'Contrato de trabalho'; });
        } catch (e) { /* sem o nome do modelo a lista segue igual */ }
        const vigentes = lista.filter(c => c.st === 'ativo' || c.st === 'assinando');
        faAtualizarContador('contratos', Math.max(vigentes.length, usosAtivoId === a.id ? usosContagemFicha : 0));
        if (sub) sub.textContent = lista.length ? `${vigentes.length} vigente${vigentes.length === 1 ? '' : 's'} · ${lista.length - vigentes.length} encerrado${lista.length - vigentes.length === 1 ? '' : 's'}` : '';
        if (!lista.length) {
            // v1.17.0 — único card vazio que RENDERIZA sem ação própria
            // (exceção documentada, REGRAS §6): a contratação nasce na aba
            // Contratos do App, não daqui.
            // v1.68.0 (demanda 11afd25f) — vazio com ação própria, mesmo
            // padrão do vazio de Ativos ("+ Novo ativo").
            // v1.186.0 (E5a) — placa + frase + "+ Adicionar contrato" (DE_PARA_TELAS v1.5.0)
            painel.innerHTML = `<div class="rz-row rz-con-vazio"><div class="rz-ic"><i data-lucide="file-signature"></i></div><div class="rz-tx"><b>Nenhum contrato ainda</b><span>${ehCategoriaImovel(a.tipo_ativo) ? 'Com um contrato, o aluguel entra sozinho no Financeiro.' : 'Com um contrato, os valores entram sozinhos no Financeiro.'}</span></div></div><button type="button" class="rz-add" onclick="window.__rzAdicionarModeloAtivo && window.__rzAdicionarModeloAtivo()"><i data-lucide="plus"></i>Adicionar contrato</button>`;
            refrescarIcones();
            return;
        }
        // v1.17.0 — item de lista único (.rz-row, REGRAS §9) + status nas
        // 5 semânticas; toque abre o contrato na aba Contratos do App
        // (abrirContratoNoApp), lógica de contrato continua só lá.
        const r = typeof window.renderStatus === 'function' ? window.renderStatus : (c, t) => `<span class="rz-st rz-neu">${escapeHtml(t || c)}</span>`;
        const statusDe = { ativo: r('ok', 'Vigente'), assinando: r('run', 'Assinando'), suspenso: r('neu', 'Suspenso'), finalizado: r('neu', 'Encerrado'), cancelado: r('neu', 'Cancelado') };
        painel.innerHTML = lista.map(c => `
            <div class="rz-row rz-link" data-action="fa-abrir-contrato-app" data-contrato-id="${c.id}">
                <div class="rz-ic${(c.st === 'ativo' || c.st === 'assinando') ? '' : ' rz-neu'}"><i data-lucide="${c.st === 'assinando' ? 'file-signature' : (c.st === 'ativo' ? 'file-text' : 'archive')}"></i></div>
                <div class="rz-tx">
                    <b>${escapeHtml(c.trabTitulo || c.locatario || 'Locatário não informado')}</b>
                    <span>${c.modeloNome ? escapeHtml(c.modeloNome) + ' · ' : ''}${c.inicio ? formatarDataBR(c.inicio) : ''}${c.fim ? ' → ' + formatarDataBR(c.fim) : ''}</span>
                </div>
                <div class="rz-rt">
                    <b>R$ ${Number(c.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>
                    ${statusDe[c.st] || r(c.st || 'neu')}
                </div>
                <i data-lucide="chevron-right" class="rz-chev"></i>
            </div>`).join('');
        // v1.21.0 — sem rodapé (Nicola: "o toque já resolve"): a linha abre
        // o contrato; contratação/novo vivem no ⋮ do cabeçalho.
        refrescarIcones();
    } catch (err) {
        painel.innerHTML = `<p class="rz-desc" style="color:var(--danger)">Não foi possível carregar os contratos agora.</p>`;
        console.warn('[cofre-ativos] montarContratosAtivo falhou:', err.message);
    }
}


// ============================================================================
// USOS DO ATIVO (F25) — v1.87.0 (Nicola 10/10 20:33): só a barra consolidada. Os usos nascem do contrato e
// dos itens de uso (não há cadastro manual na tela); o catálogo de modelos diz o que aparece em "adicionar"; o repouso
// é configuração por tipo de ativo e não aparece ao usuário. Lê fn_ativo_usos (usos + trechos sem uso).
// ============================================================================
const nomeRamoUso = (c) => (typeof window.rzNomeRamo === 'function' ? window.rzNomeRamo(c) : c);

// v1.95.0 (Nicola 12/10 02:31: "juntar os dois cards ocupação e uso, e trazer tudo num só. A própria barra deveria ser
// filtrada por ano … ver os meses do ano com as letras iniciais. Apenas o % ocupação basta") — um card só, "Usos": no
// cabeçalho ‹ ano ›; a barra mostra 1/jan a 31/dez do ano escolhido, com os usos na cor do ramo, a marca de hoje e as
// iniciais dos meses embaixo (o mês atual em destaque); no pé, só a ocupação do ano em %. O card de Ocupação some.
// O card aparece mesmo sem uso (convite + "+ Adicionar uso").
let usosAtivoId = null, usosAno = null, usosLinhas = [];
let usosLinhasTodas = []; // v1.98.0 — usos com registro, inclusive repouso (para tirar o modelo de hoje das opções)
let usoVigenteFicha = null; // v1.97.0 — uso de hoje (não repouso) da ficha aberta, para o "Concluir" do ⋮
// v1.97.0 — "hoje" no fuso do aparelho (o toISOString é UTC e virava o dia depois das 21h em Brasília)
const hojeLocalUso = () => new Date().toLocaleDateString('sv-SE');
const USOS_MESES = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
let usosContagemFicha = 0;
export async function montarUsosAtivo(a) {
    const card = document.getElementById('fa-card-usos');
    const painel = document.getElementById('fa-usos-lista');
    if (!painel) return;
    const sub = document.getElementById('fa-usos-sub');
    try {
        const { data, error } = await api.dbAuth.rpc('fn_ativo_usos', { p_ativo_id: a.id });
        if (error) throw error;
        if (ativoAtualId && ativoAtualId !== a.id) return;
        usosLinhas = (data || []).filter(u => u.uso_id); usosLinhasTodas = usosLinhas; // v1.97.0 — trechos sem registro (buracos) ficam de fora; o repouso entra
        const usos = usosLinhas.filter(u => !u.repouso);
        if (usosAtivoId !== a.id) { usosAtivoId = a.id; usosAno = new Date().getFullYear(); }
        card?.classList.remove('hidden');
        // o chip conta usos (contrato espelhado também é uso): imóvel em Lavoura, Moradia etc. não pode mostrar 0 (dem 9404081c, 26b)
        usosContagemFicha = usos.length;
        faAtualizarContador('contratos', usos.length);
        const hoje = hojeLocalUso();
        const vig = usos.find(u => u.inicio <= hoje && (!u.fim || u.fim >= hoje))
            || usosLinhas.find(u => u.inicio <= hoje && (!u.fim || u.fim >= hoje)); // v1.97.0 — sem uso, o repouso de hoje
        usoVigenteFicha = usos.find(u => u.inicio <= hoje && (!u.fim || u.fim >= hoje)) || null;
        if (sub) sub.textContent = '';
        if (!usosLinhas.length) {
            painel.innerHTML = `<p class="rz-desc" style="margin:2px 0 6px">Nenhum uso ainda.</p>`;
            montarCardCalendarioAtivo(a); // v1.154.0 — card próprio, só com o parâmetro ligado
            montarInteressadosAtivo(a, []); // v1.156.0
            return;
        }
        await garantirClassesUso(); // v1.190.0 — quais usos são de aluguel
        if (usosAtivoId !== a.id) return;
        await desenharUsosAno(a, vig);
        montarCardCalendarioAtivo(a); // v1.154.0 — card próprio, só com o parâmetro ligado
        montarInteressadosAtivo(a, usosLinhasTodas); // v1.156.0
    } catch (err) {
        console.warn('[cofre-ativos] montarUsosAtivo falhou:', err?.message || err);
    } finally {
        document.getElementById('fa-card-historico')?.remove(); // v1.185.0 — o Histórico agora abre pelo ⋮ do uso
        if (!ativoAtualId || ativoAtualId === a.id) montarPlanoPagamentoAtivo(a).catch(e => console.warn('[cofre-ativos] plano:', e?.message || e)); // dem 83968339
    }
}

// v1.154.0 (Nicola 13/11 19:06) — o calendário sai de dentro do card Usos e vira um CARD PRÓPRIO no chip Usos e contratos,
// ligado por bem no parâmetro dados_especificos.exibir_calendario_usos (⋮ do ativo › Exibir calendário). Mesma leitura da
// Agenda: mês pelo componente único, a lista do dia logo abaixo com as linhas da Agenda e o toque abrindo o compromisso.
// Sem arrastar com o dedo (atrapalhava rolar a lista); troca de mês só pelas setas. Topo sem fundo, como era antes.
const USOS_CAL_MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
let usosCal = null; // { ativo, ano, mes, dia, dados, carregado }
const isoLocalUso = (d) => d.toLocaleDateString('sv-SE');
const calendarioLigado = (a) => !!(a && a.dados_especificos && a.dados_especificos.exibir_calendario_usos);
async function montarCardCalendarioAtivo(a) {
    let card = document.getElementById('fa-card-calendario');
    if (!calendarioLigado(a)) { card?.remove(); return; }
    const usos = document.getElementById('fa-card-usos'); if (!usos) return;
    if (!card) { card = document.createElement('div'); card.id = 'fa-card-calendario'; card.className = 'rz-card'; usos.after(card); }
    if (!usosCal || usosCal.ativo !== a.id) { const h = new Date(); usosCal = { ativo: a.id, ano: h.getFullYear(), mes: h.getMonth(), dia: isoLocalUso(h), dados: [], carregado: false }; }
    const { ano, mes } = usosCal;
    desenharCardCalendario(a);
    try {
        const { data, error } = await api.dbAuth.rpc('fn_agenda_periodo_v2', { p_cliente_id: estado.clienteId, p_de: isoLocalUso(new Date(ano, mes, 1)), p_ate: isoLocalUso(new Date(ano, mes + 1, 0)), p_ativos: [a.id] });
        if (error) throw error;
        if ((ativoAtualId && ativoAtualId !== a.id) || usosCal.ativo !== a.id || usosCal.ano !== ano || usosCal.mes !== mes) return;
        usosCal.dados = data || []; usosCal.carregado = true;
    } catch (err) {
        console.warn('[cofre-ativos] calendário do ativo:', err?.message || err);
        usosCal.erro = true;
    }
    desenharCardCalendario(a);
}
async function desenharCardCalendario(a) {
    const card = document.getElementById('fa-card-calendario'); if (!card || !usosCal) return;
    const { ano, mes, dia, dados, carregado } = usosCal;
    const topo = `<div class="rz-card-h"><h3>Calendário</h3><span class="rz-sub">Usos e compromissos</span></div>
        <div class="rz-usos-cal-topo">
            <button type="button" class="rz-ico-btn" data-uso-cal-nav="-1" aria-label="Mês anterior"><i data-lucide="chevron-left"></i></button>
            <b>${USOS_CAL_MESES[mes]} ${ano}</b>
            <button type="button" class="rz-ico-btn" data-uso-cal-nav="1" aria-label="Próximo mês"><i data-lucide="chevron-right"></i></button>
        </div>`;
    if (!carregado) {
        card.innerHTML = topo + (usosCal.erro ? '<p class="rz-desc">Não consegui carregar o calendário agora.</p>' : '<p class="rz-desc">Carregando…</p>');
    } else {
        let ag = null;
        try { ag = await import('./agenda.js'); } catch (e) { /* sem as linhas da Agenda, desenha simples */ }
        const fimLocal = (r) => r.fim_em ? isoLocalUso(new Date(r.fim_em)) : r.data;
        const doDia = dados.map((r, i) => ({ r, i })).filter(({ r }) => r.data === dia || (r.fim_em && r.data <= dia && fimLocal(r) >= dia));
        const [, m, d] = dia.split('-').map(Number);
        const linha = ({ r, i }) => ag && ag.linhaCompromissoHtml ? ag.linhaCompromissoHtml(r, i)
            : `<button type="button" class="rz-row rz-link" data-ag-i="${i}"><div class="rz-tx"><b>${escapeHtml(r.titulo || '')}</b><span>${escapeHtml(r.sub || '')}</span></div></button>`;
        card.innerHTML = `${topo}${rzCalendario({ ano, mes, itens: dados.map(r => rzCalItemDaAgenda(r, r.severidade)), sel: dia })}
            <div class="rz-group" style="margin-top:10px">${d} de ${USOS_CAL_MESES[m - 1]}<span>${doDia.length || '—'}</span></div>
            ${doDia.length ? `<div class="rz-list">${doDia.map(linha).join('')}</div>` : '<p class="rz-desc" style="margin:4px 0 0">Nada neste dia.</p>'}`;
        card.querySelectorAll('[data-cal-dia]').forEach(b => b.addEventListener('click', () => { usosCal.dia = b.dataset.calDia; desenharCardCalendario(a); }));
        card.querySelectorAll('[data-ag-i]').forEach(b => b.addEventListener('click', () => {
            const r = dados[Number(b.dataset.agI)];
            if (r && ag && ag.abrirCompromissoAgenda) ag.abrirCompromissoAgenda(r);
        }));
    }
    card.querySelectorAll('[data-uso-cal-nav]').forEach(b => b.addEventListener('click', () => {
        const novo = new Date(usosCal.ano, usosCal.mes + Number(b.dataset.usoCalNav), 1);
        usosCal.ano = novo.getFullYear(); usosCal.mes = novo.getMonth(); usosCal.carregado = false; usosCal.erro = false;
        const h = new Date(); usosCal.dia = (novo.getFullYear() === h.getFullYear() && novo.getMonth() === h.getMonth()) ? isoLocalUso(h) : isoLocalUso(novo);
        montarCardCalendarioAtivo(a);
    }));
    refrescarIcones();
}
// ⋮ do ativo › Exibir/Ocultar calendário — grava só a chave no dados_especificos (de acordo do Nicola 13/11 19:06)
async function alternarCalendarioAtivo(a) {
    const ligar = !calendarioLigado(a);
    const dados = { ...(a.dados_especificos || {}) };
    if (ligar) dados.exibir_calendario_usos = true; else delete dados.exibir_calendario_usos;
    const { error } = await api.dbAuth.from('cofre_ativos').update({ dados_especificos: dados }).eq('id', a.id);
    if (error) { mostrarToast('Não consegui salvar: ' + error.message, 'erro'); return; }
    a.dados_especificos = dados;
    mostrarToast(ligar ? 'Calendário ligado neste bem (chip Usos e contratos).' : 'Calendário desligado neste bem.');
    montarCardCalendarioAtivo(a);
}

async function desenharUsosAno(a, vig) {
    const painel = document.getElementById('fa-usos-lista'); if (!painel) return;
    const sub = document.getElementById('fa-usos-sub');
    const hojeD = new Date(), hoje = hojeLocalUso(), anoHoje = hojeD.getFullYear();
    const usos = usosLinhas.filter(u => !u.repouso);
    const anoMin = Number(String(usosLinhas[0]?.inicio || anoHoje).slice(0, 4));
    const anoMax = Math.max(anoHoje, ...usos.map(u => u.fim ? Number(u.fim.slice(0, 4)) : anoHoje + 1));
    const Y = usosAno = Math.min(anoMax, Math.max(anoMin, usosAno));
    if (sub) sub.innerHTML = `<span class="rz-uso-ano"><button type="button" data-uso-ano="-1" aria-label="Ano anterior"${Y <= anoMin ? ' disabled' : ''}><i data-lucide="chevron-left"></i></button><b>${Y}</b><button type="button" data-uso-ano="1" aria-label="Próximo ano"${Y >= anoMax ? ' disabled' : ''}><i data-lucide="chevron-right"></i></button></span>`;
    const t0 = Date.UTC(Y, 0, 1), t1 = Date.UTC(Y + 1, 0, 1), dia = 864e5;
    const pos = (d) => Math.max(0, Math.min(100, ((new Date(d + 'T00:00:00Z').getTime() - t0) / (t1 - t0)) * 100));
    const fimTxt = (u) => u.fim ? formatarDataBR(u.fim) : 'sem fim';
    // v1.97.0 (usos fatia 0) — o repouso (Disponível, Guardado…) entra esmaecido, em cinza; os usos na cor do ramo
    const segs = usosLinhas.filter(u => u.inicio < `${Y + 1}-01-01` && (!u.fim || u.fim >= `${Y}-01-01`)).map(u => {
        const l = pos(u.inicio), r = u.fim ? pos(u.fim) + 100 / 365 : 100, w = Math.max(1, Math.min(100, r) - l);
        const cor = u.repouso ? 'var(--muted);opacity:.35' : `var(--ramo-cor-${u.ramo}, var(--sage))`;
        return `<i class="rz-uso-seg${u.repouso ? ' rz-uso-rep' : ''}" title="${escapeHtml(`${u.nome}: ${formatarDataBR(u.inicio)} → ${fimTxt(u)}`)}" style="left:${l}%;width:${w}%;background:${cor}"></i>`; }).join('');
    const marcaHoje = Y === anoHoje ? `<i class="rz-uso-hoje" title="Hoje" style="left:${pos(hoje)}%"></i>` : '';
    const meses = USOS_MESES.map((m, i) => `<span${Y === anoHoje && i === hojeD.getMonth() ? ' class="rz-on"' : ''}>${m}</span>`).join('');
    // v1.186.0 (E5a) — o anel de ocupação sobe para o alto, com a frase do ano e o uso de hoje; a barra fica mais fina
    const noAno = (u) => u.inicio < `${Y + 1}-01-01` && (!u.fim || u.fim >= `${Y}-01-01`);
    const comOcup = usos.some(u => noAno(u) && usoAluguel(u)) || (a.finalidade_uso === 'long_stay' && usosLinhas.some(u => noAno(u) && u.modelo === 'vago')); // v1.190.0 — só bem de aluguel
    const ramoAnel = (vig && !vig.repouso && vig.ramo) || a.ramo || 'outros'; // v1.187.0 — cor do uso de hoje (coerente com a barra)
    const corAtivo = `var(--ramo-cor-${String(ramoAnel).replace(/[^a-z_]/g, '')}, var(--sage))`;
    const hojeTxt = vig && Y === anoHoje ? `hoje em ${vig.nome}${vig.repouso ? '' : ' · ' + nomeRamoUso(vig.ramo)}` : `${usos.length} uso${usos.length === 1 ? '' : 's'} no total`;
    const anel = `<svg class="rz-uso-anel" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="23" fill="none" style="stroke:var(--tile)" stroke-width="7"/><circle id="fa-uso-arco" cx="28" cy="28" r="23" fill="none" style="stroke:${corAtivo}" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 144.5" transform="rotate(-90 28 28)"/><text id="fa-uso-ocup" x="28" y="32" text-anchor="middle" style="font:700 var(--fs-sec) var(--font-body);fill:var(--ink)">…</text></svg>`;
    painel.innerHTML = (comOcup ? `<div class="rz-uso-topo">${anel}<div><b id="fa-uso-tit">Ocupação de ${Y}</b><span>${escapeHtml(hojeTxt)}</span></div></div>` : '')
        + `<div class="rz-uso-barra">${segs}${marcaHoje}</div><div class="rz-uso-meses">${meses}</div>`
        + (comOcup ? '' : `<p class="rz-uso-hj">${escapeHtml(hojeTxt.charAt(0).toUpperCase() + hojeTxt.slice(1))}</p>`);
    // v1.98.0 (teste do Nicola 13/10 23:27: "cadastrei uso próprio mas não aparece pra eu excluir nem encerrar") — os usos
    // do ano viram linhas abaixo da barra; o uso sem contrato vigente tem ⋮ com "Concluir" (UXR-49); o de contrato abre o
    // contrato. O repouso não vira linha (é o que sobra entre os usos).
    const doAno = usos.filter(u => u.inicio < `${Y + 1}-01-01` && (!u.fim || u.fim >= `${Y}-01-01`)).sort((x, y) => y.inicio.localeCompare(x.inicio));
    if (doAno.length) {
        const vigenteHoje = (u) => u.inicio <= hoje && (!u.fim || u.fim >= hoje);
        const linhas = doAno.map((u, i) => {
            const per = u.fim ? `${formatarDataBR(u.inicio)} → ${formatarDataBR(u.fim)}` : `desde ${formatarDataBR(u.inicio)} · sem fim`;
            const tag = vigenteHoje(u) ? 'hoje' : (u.inicio > hoje ? 'a começar' : '');
            return `<div class="rz-row" data-uso-i="${i}" style="--c:var(--ramo-cor-${String(u.ramo || 'outros').replace(/[^a-z_]/g, '')}, var(--sage))">
                <div class="rz-ic rz-ic-ramo"><i data-lucide="${u.contrato_id ? 'file-text' : 'user-check'}"></i></div>
                <div class="rz-tx"><b>${escapeHtml(u.nome)}</b><span>${escapeHtml(per)}</span>${u.observacao && !u.contrato_id ? `<span>${escapeHtml(u.observacao)}</span>` : ''}</div>
                ${tag ? `<span class="rz-uso-tag">${tag}</span>` : ''}
                <button type="button" class="rz-more" data-uso-mais="${i}" aria-label="Ações do uso"><i data-lucide="ellipsis-vertical"></i></button>
            </div>`; }).join('');
        painel.insertAdjacentHTML('beforeend', `<div class="rz-list" style="margin-top:8px">${linhas}</div>`);
        painel.querySelectorAll('[data-uso-i]').forEach(el => {
            const u = doAno[Number(el.dataset.usoI)];
            // v1.160.0 — a linha do uso não abre mais o contrato (o contrato abre pela lista de contratos; Nicola 15/11 18:16)
        });
        painel.querySelectorAll('[data-uso-mais]').forEach(b => b.addEventListener('click', (ev) => {
            ev.stopPropagation(); const u = doAno[Number(b.dataset.usoMais)];
            sheetOuAviso({ titulo: u.nome, sub: `${formatarDataBR(u.inicio)} → ${fimTxt(u)}`, acoes: (u.contrato_id ? [] : acoesDoUso(a, u))
                .concat([{ icone: 'history', titulo: 'Histórico', sub: 'O que mudou nos usos do ativo', aoTocar: () => abrirHistoricoAtivo(a) }]) }); // v1.185.0
        }));
    }
    painel.closest('.rz-card')?.querySelectorAll('[data-uso-ano]').forEach(b => b.addEventListener('click', (ev) => {
        ev.stopPropagation(); usosAno = Y + Number(b.dataset.usoAno); desenharUsosAno(a, vig); }));
    refrescarIcones();
    // ocupação do ano: fn_performance_ativo (dias alugado × vago); sem dado, a conta pelos usos do próprio ano
    let taxa = null, diasOc = null;
    if (!document.getElementById('fa-uso-ocup')) return; // v1.186.0 — sem anel (bem que não mede ocupação)
    const p = await api.buscarPerformanceAtivo(a.id, Y);
    if (usosAno !== Y || usosAtivoId !== a.id) return;
    if (p && p.dias_alugado != null) { const al = Number(p.dias_alugado || 0), va = Number(p.dias_vago || 0); if (al + va > 0) { taxa = Math.round(al * 1000 / (al + va)) / 10; diasOc = al; } }
    if (taxa == null) {
        const fimAno = Y === anoHoje ? Date.parse(hoje + 'T00:00:00Z') + dia : t1, base = (fimAno - t0) / dia;
        let ocup = 0;
        usos.filter(usoAluguel).forEach(u => { const i = Math.max(t0, Date.parse(u.inicio + 'T00:00:00Z')), f = Math.min(fimAno, u.fim ? Date.parse(u.fim + 'T00:00:00Z') + dia : fimAno); if (f > i) ocup += (f - i) / dia; });
        if (base > 0) { taxa = Math.round(Math.min(1, ocup / base) * 1000) / 10; diasOc = Math.round(Math.min(ocup, base)); }
    }
    const el = document.getElementById('fa-uso-ocup'); if (el) el.textContent = taxa == null ? '—' : String(Math.round(taxa)) + '%';
    const arco = document.getElementById('fa-uso-arco'); if (arco && taxa != null) arco.setAttribute('stroke-dasharray', `${(Math.min(100, taxa) / 100 * 144.5).toFixed(1)} 144.5`);
    const tit = document.getElementById('fa-uso-tit');
    if (tit && taxa != null) tit.textContent = taxa >= 99.5 ? (Y === anoHoje ? 'Ocupado o ano todo' : `Ocupado todo o ${Y}`)
        : taxa <= 0 ? (usos.length ? `Sem ocupação em ${Y}` : `Livre em ${Y}`) : `${diasOc != null ? `${diasOc} dia${diasOc === 1 ? '' : 's'} ocupado` : `Ocupação de ${Y}`}${Y === anoHoje ? ' até hoje' : ` em ${Y}`}`;
}

// ============================================================================
// PERFORMANCE (Entrega A.7, PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL
// v2.0.0 / ESP v1.3.0 §8) — chip "Financeiro" (nome interno inalterado,
// data-fa-aba="financeiro") virou "Performance": 2 KPIs do ano, gráfico de
// recebimento mês a mês e o grid de 10 campos com a mediana da carteira
// pra comparar (C4). O grid de Movimentações que existia aqui saiu (C5) —
// é operação, mora no Financeiro por competência (ESP §10.1); o botão
// "Mais ações" deste chip (abrirAcoesFinanceiroAtivo) continua igual,
// levando pra lá. Card "Revisão anual de valor" (C6) fica fora — critério
// de pronto próprio, Entrega R.4, depende de indicador_valores (Fase B1.1)
// que ainda não existe (mesma razão da R.3 já ter deixado só o esqueleto
// sem sugestão de IA).
// ============================================================================
async function montarFinanceiroAtivo(a) {
    const painelResumo = document.getElementById('fa-financeiro-resumo');
    const painelGrafico = document.getElementById('fa-financeiro-grafico');
    const painelGrid = document.getElementById('fa-financeiro-grid');
    const painelRevisao = document.getElementById('fa-financeiro-revisao');
    if (!painelResumo || !painelGrafico || !painelGrid) return;

    painelResumo.innerHTML = `<div style="grid-column:1/-1">${rzSk('texto', 2)}</div>`;
    painelGrafico.innerHTML = '';
    painelGrid.innerHTML = '';
    if (painelRevisao) painelRevisao.innerHTML = '';
    revisaoValorAtual = null;

    const ano = new Date().getFullYear();
    // Entrega R.4 — sugestão de revisão de valor busca junto (mesmo Promise.
    // all), sempre; não muda o carregamento de perf/mensal se falhar (ver
    // buscarSugestaoRevisaoValor, devolve null em qualquer erro).
    const [perf, mensal, revisao] = await Promise.all([
        api.buscarPerformanceAtivo(a.id, ano),
        api.buscarResultadoMensalAtivo(a.id, estado.clienteId, ano),
        api.buscarSugestaoRevisaoValor(a.id),
    ]);

    if (!perf) {
        painelResumo.innerHTML = `<p class="rz-desc" style="grid-column:1/-1;color:var(--danger)">Não foi possível carregar a performance agora.</p>`;
        return;
    }

    painelResumo.innerHTML = montarKpisPerformanceAtivo(perf);
    painelGrafico.innerHTML = montarGraficoRecebimentoAtivo(mensal);
    painelGrid.innerHTML = ehContaInvestimento(a) ? '' : montarGridPerformanceAtivo(perf); // v1.175.0 — P4: conta de investimento tem o card Indicadores próprio
    if (painelRevisao) {
        revisaoValorAtual = revisao || null;
        painelRevisao.innerHTML = revisao ? montarCardRevisaoValor(revisao) : '';
    }
    refrescarIcones();
}

function fmtMoedaAtivo(v) { return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
function fmtPctAtivo(v) { return v == null ? '—' : `${v}%`; }

// 2 KPIs do ano (ESP §8, ponto 1) — mesmo formato único .rz-kpi (REGRAS
// §9) já usado no resto da ficha; troca o recorte de 6 meses que existia
// aqui (fn_fluxo_financeiro_ativo) pelo ano corrente, direto de
// fn_performance_ativo — mesma chamada que já alimenta o gráfico e o grid,
// nenhuma 2ª fonte de dado pro mesmo período.
function montarKpisPerformanceAtivo(perf) {
    return `
        <div class="rz-kpi rz-in"><small>Recebido no ano</small><b>${fmtMoedaAtivo(perf.receita_ano)}</b></div>
        <div class="rz-kpi"><small>Saídas no ano</small><b>${fmtMoedaAtivo(perf.saidas_ano)}</b></div>`;
}

// Gráfico "Recebimento mês a mês" (ESP §8, ponto 2 — novo). Mesmo desenho
// de barras de montarGraficoMensal() (resultados.js), simplificado: aqui
// é sempre recebimento (nunca negativo), então 1 cor só, sem linha de
// média nem rótulo de pico/vale.
function montarGraficoRecebimentoAtivo(mensal) {
    const NOMES_MES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    if (!mensal || !mensal.length || !mensal.some(m => Number(m.recebido) > 0)) {
        return `<div class="rz-card"><div class="rz-card-h"><h3>Recebimento mês a mês</h3></div><p class="rz-desc" style="margin-top:8px">Sem recebimento neste ano.</p></div>`;
    }
    const valores = mensal.map(m => Number(m.recebido) || 0);
    const max = Math.max(...valores, 0) || 1;
    const barras = mensal.map((m, i) => {
        const alturaPct = Math.max(2, (valores[i] / max) * 100);
        return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%">
            <div title="${NOMES_MES[m.mes - 1]}: ${fmtMoedaAtivo(valores[i])}" style="width:70%;height:${alturaPct}%;border-radius:3px 3px 0 0;background:var(--sprout)"></div>
            <small style="font-size:var(--fs-mini,11px);color:var(--muted);margin-top:3px">${NOMES_MES[m.mes - 1]}</small>
        </div>`;
    }).join('');
    return `<div class="rz-card">
        <div class="rz-card-h"><h3>Recebimento mês a mês</h3></div>
        <div style="height:120px;display:flex;align-items:flex-end;gap:3px;margin-top:14px">${barras}</div>
    </div>`;
}

// Grid de 10 campos (ESP §8, ponto 3 / C4-C5). Mesma anatomia .rz-kv de
// montarPerformanceGrid() (resultados.js) — a "Rentabilidade" carrega a
// mediana da carteira JUNTO na mesma linha (não é um 11º campo: é o
// mesmo campo com o número de comparação ao lado, que é o que "pra
// comparar" pede), honestamente omitida quando o ativo é não-comercial
// (fn_performance_ativo já devolve null nesse caso, mesma regra da
// ESP §4.3 aplicada em Resultados). "Dias alugado/vago" saem null pra
// ativo de finalidade diferente de long_stay — mesma honestidade, "—" em
// vez de inventar.
function montarGridPerformanceAtivo(perf) {
    const kv = (r, v) => `<div><small>${r}</small><b>${v}</b></div>`;
    const rentabilidadeTxt = perf.rentabilidade_pct == null ? '—'
        : `${fmtPctAtivo(perf.rentabilidade_pct)}${perf.rentabilidade_mediana_carteira_pct != null ? ` · carteira ${fmtPctAtivo(perf.rentabilidade_mediana_carteira_pct)}` : ''}`;
    const linhas = [
        kv('Resultado líquido', fmtMoedaAtivo(perf.resultado_liquido)),
        kv('Rentabilidade', rentabilidadeTxt),
        kv('Receita do ano', fmtMoedaAtivo(perf.receita_ano)),
        kv('Patrimônio', fmtMoedaAtivo(perf.patrimonio) + (perf.patrimonio_revisado_em ? ` <small style="font-weight:400">· revisado ${formatarDataBR(perf.patrimonio_revisado_em)}</small>` : '')),
        kv('Tributos', fmtMoedaAtivo(perf.tributos)),
        kv('Manutenção', fmtMoedaAtivo(perf.manutencao)),
        kv('Seguros', fmtMoedaAtivo(perf.seguros)),
        kv('Inadimplência', fmtMoedaAtivo(perf.inadimplencia_valor)),
    ];
    // v1.60.0 (demanda 44f30857, item 2) — ícone (i) explicando as 10
    // métricas do card, mesmo padrão já usado em Resultados (resultados.js,
    // botaoInfoCard) — só que aqui abre modalGenerico (cofre-ui.js), a UI
    // nativa do Cofre, em vez do abrirSheet do app principal (os 2
    // convivem — cada módulo usa a UI que já tinha).
    return `<div class="rz-card">
        <div class="rz-card-h" style="justify-content:space-between"><h3>Indicadores do ano</h3><button type="button" data-action="fa-info-performance" class="text-slate-400" title="O que é isso?" aria-label="O que é isso?" style="line-height:0"><svg data-lucide="info" style="width:14px;height:14px"></svg></button></div>
        <div class="rz-kv">${linhas.join('')}</div>
    </div>`;
}

// v1.60.0 (demanda 44f30857, item 2 — achado do Nicola: "chip Performance
// (tela do ativo)... incluir um botão/ícone 'i' explicando as métricas
// exibidas") — 1 explicação por campo do grid acima, mesmo texto/tom das
// info-sheets já escritas em resultados.js.
// "i": painel da Ajuda no app; na página do Cofre avulso (sem o painel), o mesmo texto numa janela simples
async function explicaI(codigo) {
    if (typeof rzAjuda === 'function') return rzAjuda('explicar', codigo);
    try {
        const { data, error } = await api.dbAuth.rpc('fn_ajuda_listar', { p_cliente_id: estado.clienteId }); if (error) throw error;
        const x = (data || []).find(y => y.codigo === codigo); if (!x) throw new Error('sem texto');
        modalGenerico(escapeHtml(x.pergunta), `<div class="rz-card"><div class="rz-kv">${x.passos.map(p => p.h ? `<div class="rz-full"><small>${escapeHtml(p.h)}</small>` : `<b style="font-weight:500">${escapeHtml(p.o)}</b></div>`).join('')}</div></div>`);
    } catch (e) { mostrarToast('Não consegui carregar a explicação agora.', 'erro'); }
}
export function abrirInfoPerformanceAtivo() { explicaI('faq.i_12'); }

// v1.65.0 (demanda 2bb6705e, item 6) — mesmo padrão de
// abrirInfoPerformanceAtivo() acima: 1 explicação curta pro campo técnico
// "CIB (NFS-e)" do formulário de imóvel/ativo.
export function abrirInfoCib() { explicaI('faq.i_14'); }

// v1.67.0 (demanda 1163097a) — mesmo padrão de abrirInfoCib() acima, pro
// campo "Situação de uso" do mesmo bloco "+ Mostrar mais campos".
export function abrirInfoSituacaoUso() { explicaI('faq.i_13'); }

// v1.67.0 (demanda 1163097a) — mesmo padrão, pro campo "Destinação
// (NFS-e)" (renderizarCampoDestinacao()).
export function abrirInfoDestinacao() { explicaI('faq.i_15'); }

// v1.66.0 (demanda ec7d8a9f, item 5) — "+ Mostrar mais campos" do bloco
// imóvel (renderizarBlocoImovel). prefixo chega pelo data-prefixo do
// próprio botão — funciona em criação e edição sem distinguir os 2 casos.
export function alternarCamposAvancadosImovel(prefixo) {
    const bloco = document.getElementById(prefixo + 'mais-campos');
    const btn = document.getElementById(prefixo + 'toggle-mais-campos');
    if (!bloco || !btn) return;
    const vaiAbrir = bloco.classList.contains('hidden');
    bloco.classList.toggle('hidden', !vaiAbrir);
    btn.textContent = vaiAbrir ? '− Ocultar campos avançados' : '+ Mostrar mais campos';
}

function fmtSinalPctAtivo(v) {
    if (v == null) return '';
    const n = Number(v);
    const sinal = n > 0 ? '+' : '';
    return `${sinal}${n.toFixed(1).replace('.', ',')}%`;
}

// ============================================================================
// REVISÃO ANUAL DE VALOR (Entrega R.4, ESP §8.1/C6) — card no chip
// Performance, só aparece quando o ativo tem uma revisão em andamento
// (`rev` vem null de fn_revisao_valor_sugerir quando não tem, e
// montarFinanceiroAtivo nem chama esta função). Sugestão da IA + memória
// de cálculo já ABERTA (mesma mecânica do reajuste/renovação, ESP §7 —
// nunca "quanto vale?", sempre um número proposto pronto pra confirmar,
// corrigir ou adiar). Vocabulário (RV7): "valor cadastrado"/"sugestão",
// nunca "avaliação"/"laudo"/"valor de mercado" — a própria função no banco
// já devolve os textos da memória de cálculo nesse vocabulário; aqui só
// formata valor/data/selo de prazo.
// ============================================================================
function montarCardRevisaoValor(rev) {
    const r = typeof window.renderStatus === 'function' ? window.renderStatus : (c, t) => `<span class="rz-st rz-${c}">${escapeHtml(t)}</span>`;
    const dias = diasAte(rev.data_prevista_atual);
    const pill = dias == null ? '' : dias < 0 ? r('bad', `há ${Math.abs(dias)}d`) : dias === 0 ? r('warn', 'Vence hoje') : r('run', `Em ${dias}d`);
    const valorAtualTxt = rev.valor_atual != null ? fmtMoedaAtivo(rev.valor_atual) : '—';
    const revisadoTxt = rev.valor_revisado_em ? ` <small style="font-weight:400">· revisado ${formatarDataBR(rev.valor_revisado_em)}</small>` : '';
    const temSugestao = rev.valor_sugerido != null && Number(rev.sugestao_pct) !== 0;
    const sugestaoLinha = temSugestao
        ? `<div><small>Sugestão da IA ✨</small><b>${fmtMoedaAtivo(rev.valor_sugerido)}</b> <small style="font-weight:600">${fmtSinalPctAtivo(rev.sugestao_pct)}</small></div>`
        : '';
    const memoria = (rev.memoria_calculo || []).map(m => `<li>${escapeHtml(m)}</li>`).join('');
    return `<div class="rz-card">
        <div class="rz-card-h" style="justify-content:space-between"><h3>Revisão anual de valor</h3>${pill}</div>
        <p class="rz-desc" style="margin-top:2px">Item de controle do ativo · anual · a IA já prepara a sugestão</p>
        <div class="rz-kv" style="margin-top:10px">
            <div><small>Valor cadastrado</small><b>${valorAtualTxt}</b>${revisadoTxt}</div>
            ${sugestaoLinha}
        </div>
        ${memoria ? `<div class="rz-desc" style="margin-top:10px"><b style="display:block;margin-bottom:4px;color:var(--ink)">Como a IA chegou aí</b><ul style="margin:0;padding-left:18px">${memoria}</ul></div>` : ''}
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center">
            <button class="rz-btn rz-btn-1 rz-sm" data-action="fa-revisar-valor">Revisar valor</button>
            <button class="rz-btn rz-btn-3 rz-sm" data-action="fa-revisao-adiar">Adiar 30 dias</button>
            <button class="rz-btn rz-btn-3 rz-sm" data-action="fa-revisao-manter">Manter o valor</button>
        </div>
    </div>`;
}

// "Revisar valor" (RV4 — ação abre o sheet direto, com a sugestão já
// calculada). Campo editável pré-preenchido com a sugestão (ou o valor
// cadastrado, quando não há sugestão — IVG-R ainda sem histórico); origem
// gravada em fn_revisao_valor_aplicar diferencia se o usuário aceitou o
// número da IA ou editou (auditoria, não afeta o resultado).
export function abrirRevisarValor() {
    const rev = revisaoValorAtual;
    if (!rev) return;
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    const valorInicial = rev.valor_sugerido ?? rev.valor_atual ?? '';
    const memoria = (rev.memoria_calculo || []).map(m => `<li>${escapeHtml(m)}</li>`).join('');
    const corpo = `
        <div class="rz-f">
            <label>Valor</label>
            <input type="number" step="0.01" id="fa-revisao-valor" value="${valorInicial}">
            <span class="rz-hint">Valor cadastrado hoje: ${rev.valor_atual != null ? fmtMoedaAtivo(rev.valor_atual) : '—'}</span>
        </div>
        ${memoria ? `<div class="rz-desc" style="margin-top:4px"><b style="display:block;margin-bottom:4px;color:var(--ink)">Como a IA chegou aí</b><ul style="margin:0;padding-left:18px">${memoria}</ul></div>` : ''}
    `;
    window.abrirSheetForm({
        titulo: 'Revisar valor', sub: estado.ativoEmFoco?.nome_exibicao, corpo, rotuloSalvar: 'Confirmar',
        aoSalvar: async () => {
            const valor = Number(document.getElementById('fa-revisao-valor')?.value);
            if (!valor || valor <= 0) { mostrarToast('Informe um valor válido.', 'erro'); return false; }
            const origem = rev.valor_sugerido != null && valor === Number(rev.valor_sugerido) ? 'sugestao_ia' : 'editado_manual';
            try {
                await api.aplicarRevisaoValor(rev.ocorrencia_id, valor, origem);
                mostrarToast('Revisão aplicada.', 'sucesso');
                await montarFinanceiroAtivo(estado.ativoEmFoco);
                return true;
            } catch (err) {
                mostrarToast('Falha ao aplicar: ' + err.message, 'erro');
                return false;
            }
        }
    });
}

// "Manter o valor" (ação terciária, um toque — RV6: mesmo assim grava a
// data de revisão e dá baixa na ocorrência, senão o alerta voltaria amanhã
// como se nada tivesse sido revisado).
export async function manterValorRevisao() {
    const rev = revisaoValorAtual;
    if (!rev) return;
    if (rev.valor_atual == null) { mostrarToast('Cadastre o valor do ativo antes.', 'erro'); return; }
    try {
        await api.aplicarRevisaoValor(rev.ocorrencia_id, rev.valor_atual, 'manter_valor');
        mostrarToast('Valor mantido — revisão confirmada.', 'sucesso');
        await montarFinanceiroAtivo(estado.ativoEmFoco);
    } catch (err) {
        mostrarToast('Falha ao confirmar: ' + err.message, 'erro');
    }
}

// "Adiar 30 dias" (ação terciária, um toque — reusa api.reagendarOcorrencia,
// já existente pra qualquer ocorrência do Cofre, cofre-controles.js v1.x —
// não duplica lógica, só empurra data_prevista_atual; não toca no valor).
export async function adiarRevisaoValor() {
    const rev = revisaoValorAtual;
    if (!rev) return;
    const base = rev.data_prevista_atual ? new Date(rev.data_prevista_atual + 'T00:00:00') : new Date();
    base.setDate(base.getDate() + 30);
    const novaData = base.toISOString().slice(0, 10);
    try {
        await api.reagendarOcorrencia(rev.ocorrencia_id, novaData);
        mostrarToast('Revisão adiada em 30 dias.', 'sucesso');
        await montarFinanceiroAtivo(estado.ativoEmFoco);
    } catch (err) {
        mostrarToast('Falha ao adiar: ' + err.message, 'erro');
    }
}

// Ponte pro App — mesmo princípio de abrirGestaoImovel() logo abaixo:
// nenhuma lógica de formulário duplicada aqui, só troca de aba + chamada
// da função que já existe no index.html, com o ativo já pré-selecionado.
// v1.17.0 — ponte pro App: abre o contrato na aba Contratos (mesmo
// princípio de abrirGestaoImovel: nada de contrato duplicado aqui).
export function abrirContratoNoApp(contratoId) {
    if (!contratoId) return;
    // v1.20.0 — BUG (Nicola): abrirDetalhesContrato é o MODAL de edição; a
    // ficha é abrirFichaContrato (toque = entrar, nunca editar).
    if (typeof window.switchTab === 'function' && typeof window.abrirFichaContrato === 'function') {
        // v1.19.0 — o App usa isto pra "Voltar" cair na ficha do ativo, não
        // na lista de contratos (Nicola 03/09).
        window.fichaContratoOrigem = { tipo: 'ativo', id: estado.ativoEmFoco?.id || null };
        window.switchTab('tab-contratos');
        window.abrirFichaContrato(contratoId);
    } else {
        mostrarToast('Abra pelo app principal.', 'erro');
    }
}

// v1.19.0 — contratação e sheet de ações do chip Contratos (ponte pro App:
export function abrirNovoContratoDoAtivo() {
    const a = estado.ativoEmFoco;
    // v1.41.0 — ehCategoriaImovel() no lugar de entidade_origem_tipo,
    // mesma correção do resto desta rodada (consistência; ver nota em
    // montarContratosAtivo acima).
    if (!aceitaContrato(a)) { mostrarToast('Este bem não recebe contrato.', 'erro'); return; } // v1.128.0 (item 52)
    if (typeof window.switchTab === 'function' && typeof window.criarContratoParaImovel === 'function') {
        window.fichaContratoOrigem = { tipo: 'ativo', id: a.id };
        // v1.31.1 (E0.1 / A6) — switchTab('tab-contratos') saiu: o formulario
        // de contrato agora vive no <body> e abre por cima da ficha do ativo.
        // v1.41.0 (16/09/2026, BUG REAL) — a.id no lugar de
        // a.entidade_origem_id: criarContratoParaImovel() faz
        // imoveis.find(i => i.id === imovelId), e o array `imoveis` usa o
        // id do próprio ativo desde o único caminho de escrita (Onda 12) —
        // pra imóvel nativo, entidade_origem_id é sempre undefined, o find
        // sempre falhava (if (!imo) return — sem toast, sem erro, nada
        // acontecia). A ponte em si sempre existiu (lazy-load em
        // index.html); só o parâmetro estava errado.
        window.criarContratoParaImovel(a.id);
    } else mostrarToast('Abra pelo app principal.', 'erro');
}
// v1.20.0 (Nicola: "faltaram gerar minuta, compartilhar link e as outras
// opções que tinham pra iniciar um novo contrato") — iniciarProcessoContratacao
// do App cria o processo e abre o menu completo (dados do locatário por
// link, WhatsApp, minuta padrão, gerar minuta). O menu em si ainda é o
// Tipo B antigo — vira sheet na fatia 9.
export function iniciarContratacaoDoAtivo() {
    const a = estado.ativoEmFoco;
    if (!aceitaContrato(a)) { mostrarToast('Este bem não recebe contrato.', 'erro'); return; } // v1.128.0 (item 52)
    if (typeof window.iniciarProcessoContratacao !== 'function') { abrirNovoContratoDoAtivo(); return; }
    window.fichaContratoOrigem = { tipo: 'ativo', id: a.id };
    // v1.41.0 — mesma correção acima: a.id, não a.entidade_origem_id.
    window.iniciarProcessoContratacao(a.id);
}
// v1.68.0 (demanda 11afd25f) — escolha de "Novo contrato" a partir do ativo:
// os 3 caminhos lado a lado, um passo antes de qualquer formulário.
export function abrirEscolhaNovoContratoDoAtivo() {
    const a = estado.ativoEmFoco;
    if (!aceitaContrato(a)) { mostrarToast('Este bem não recebe contrato.', 'erro'); return; } // v1.128.0 (item 52)
    const escM = window.rzContratoModeloNovo && window.rzContratoModeloNovo.ativo_id === a.id ? window.rzContratoModeloNovo.nome : ''; // F25c
    sheetOuAviso({ titulo: escM ? 'Contrato de ' + escM.toLowerCase() : 'Novo contrato', sub: a.nome_exibicao, acoes: [
        { icone: 'sparkles', tipo: 'ia', titulo: 'Carregar documento', codigo: 'cofre.analisar_ia', sub: 'A IA lê o contrato', aoTocar: () => window.__rzUploadAtivo?.(true) },
        { icone: 'plus', titulo: 'Novo contrato', codigo: 'contratos.criar', sub: ehCategoriaImovel(a.tipo_ativo) ? 'Já com este imóvel' : 'Já com esta área', aoTocar: () => abrirNovoContratoDoAtivo() },
        { icone: 'link', titulo: 'Pedir dados do locatário', codigo: 'contratos.criar', sub: 'Link, WhatsApp e minuta', aoTocar: () => iniciarContratacaoDoAtivo() },
    ] });
}
if (typeof window !== 'undefined') window.__rzNovoContratoAtivo = abrirEscolhaNovoContratoDoAtivo;

// v1.88.0 (F25c, Nicola 10/10 20:56) — "Adicionar": os modelos disponíveis para este ativo. O modelo é só a escolha;
// quem é cadastrado é o contrato, que grava o modelo (nucleo/porta.js lê window.rzContratoModeloNovo).
export async function abrirAdicionarModeloAtivo() {
    const a = estado.ativoEmFoco; if (!a) return;
    await garantirCatalogoTiposAtivo();
    await carregarTiposComContrato(); // v1.128.0 (item 52): o contrato pela gleba (Arrendamento rural) passa pela guarda
    // sem o tipo, a lista caía só no Aluguel (sem Arrendamento): se o catálogo falhou, lê o código do tipo direto
    const tipo = tipoDoCatalogo(a.tipo_detalhe_id)?.codigo
        || (a.tipo_detalhe_id ? (await api.dbAuth.from('ativo_tipos').select('codigo').eq('id', a.tipo_detalhe_id).maybeSingle()).data?.codigo : null);
    const ramoAtivo = ramoDoAtivoLista(a);
    let lista = [], tiposContrato = [];
    // v1.112.0 (fatia 6a) — Lavoura (acordo safra) inicia como uso sem contrato; o ciclo da safra vem na fatia 6b
    const semContrato = m => m.acordo === 'nenhum' || m.acordo === 'safra' || m.acordo === 'lote'; // v1.113.0: lote (Leite, Corte) sem contrato (D7-2)
    try {
        const db = api.dbAuth;
        // v1.97.0 (usos fatia 0) — além dos acordos (contrato, reserva), os usos sem acordo: Uso próprio (universal) e os do
        // ramo do ativo permitidos pelo tipo (Uso férias, Moradia, Guardado…). D-P10: só modelos do ramo do ativo — vínculo
        // e cadastro, não acesso. "Disponível" é o repouso e não se escolhe: ele volta sozinho quando o uso termina.
        const [mt, mods, lic, tps] = await Promise.all([
            tipo ? db.from('operacao_modelo_tipos').select('modelo').eq('tipo', tipo).eq('permite_uso', true) : Promise.resolve({ data: [] }),
            db.from('operacao_modelos').select('codigo, ramo, nome, descricao, acordo, status, ordem, universal').in('acordo', ['contrato', 'reserva', 'nenhum', 'safra', 'lote']).order('ordem'), // v1.112.0: safra (Lavoura) é uso sem contrato
            db.rpc('fn_cliente_ramos', { p_cliente_id: estado.clienteId }),
            db.from('contrato_tipos').select('codigo, nome, descricao, modelo, status, ordem, formulario').order('ordem'), // v1.101.0 (fatia 2) · v1.183.0 formulario
        ]);
        tiposContrato = tps.data || [];
        const permite = new Set((mt.data || []).map(x => x.modelo));
        const licenciados = (lic.data || []).map(x => typeof x === 'string' ? x : Object.values(x)[0]);
        // v1.98.0 (Nicola 13/10 23:27: "um item em uso próprio não pode trazer uso próprio como opção") — o modelo em que
        // o ativo está hoje (uso ou repouso) sai da lista dos usos sem contrato
        const hoje = hojeLocalUso();
        const modelosHoje = new Set((usosAtivoId === a.id ? usosLinhasTodas : [])
            .filter(u => u.inicio <= hoje && (!u.fim || u.fim >= hoje)).map(u => u.modelo));
        const stHoje = typeof window.rzStatusDoAtivo === 'function' ? window.rzStatusDoAtivo(a.id) : null;
        if (stHoje?.modelo) modelosHoje.add(stHoje.modelo);
        lista = (mods.data || []).filter(m => {
            if (m.codigo === 'vago') return false;
            if (semContrato(m) && modelosHoje.has(m.codigo)) return false;
            // Usos sem contrato seguem a lente "Ver o app de" (Nicola 16/10 00:48, dem 9404081c): com ramo escolhido, os do ramo
            // da lente ligados ao tipo; sem filtro, os ligados ao tipo em qualquer ramo liberado. Universais sempre.
            // Armadilha: filtrar pelo ramo do ATIVO escondia Moradia (ramo Família) da Casa (ramo Imóveis).
            if (semContrato(m)) {
                if (m.universal) return true;
                const ligado = permite.has(m.codigo) || (!tipo && m.ramo === ramoAtivo);
                const lente = ramoDaLente();
                return ligado && (lente === 'tudo' ? (licenciados.includes(m.ramo) || m.ramo === ramoAtivo) : m.ramo === lente);
            }
            // v1.160.0 — o Comercial segue o catálogo como os outros ramos (operacao_modelo_tipos; Nicola 15/11 16:55).
            return permite.has(m.codigo) || (!tipo && m.codigo === 'aluguel');
        });
        lista = lista.map(m => ({ ...m, livre: m.status === 'ativo' && (m.universal || licenciados.includes(m.ramo)) }));
    } catch (e) { console.warn('[cofre-ativos] modelos:', e?.message || e); }
    if (!lista.length) { abrirEscolhaNovoContratoDoAtivo(); return; } // sem catálogo: o caminho de sempre (aluguel)
    const nomeRamo = (c) => (typeof window.rzNomeRamo === 'function' ? window.rzNomeRamo(c) : c);
    const acordos = lista.filter(m => !semContrato(m)), livres = lista.filter(m => semContrato(m));
    // v1.101.0 (fatia 2, D-P30) — um contrato por TIPO (contrato_tipos): o modelo diz o uso, o tipo diz o acordo
    // (típico simples, típico longo, atípico…). Modelo sem tipo no catálogo segue como antes.
    const porTipo = [];
    acordos.forEach(m => {
        const tps = tiposContrato.filter(t => t.modelo === m.codigo);
        if (!tps.length) { porTipo.push({ m, t: null }); return; }
        tps.forEach(t => porTipo.push({ m, t }));
    });
    // Tipos de contrato agrupados por ramo. Ramo ativo e não contratado = cadeado e oferta do ramo (ACE-04: nunca some);
    // "em breve" continua com o aviso de sempre. Armadilha: o cadeado não vem do catálogo de funcionalidades (o código é
    // contratos.criar, que está liberado), por isso o rz-off é posto depois de abrir, pelo índice data-rz-i.
    const emBreve = (m, t) => m.status !== 'ativo' || (t && t.status !== 'ativo');
    const travado = (m, t) => !m.livre && !emBreve(m, t);
    const itemContrato = (m, t) => {
        const livre = m.livre && !emBreve(m, t);
        const nome = t ? t.nome : 'Contrato de ' + m.nome.toLowerCase();
        if (travado(m, t)) return { icone: 'lock', codigo: 'contratos.criar', titulo: nome, sub: `Faz parte do Raiz ${nomeRamo(m.ramo)}`, travado: true,
            aoTocar: () => abrirOfertaRamo(m.ramo) };
        return { icone: m.acordo === 'reserva' ? 'calendar-days' : 'file-text', codigo: 'contratos.criar',
            titulo: nome + (livre ? '' : ' · em breve'),
            sub: livre ? ((t && t.descricao) || m.descricao || m.nome) : 'Chega em breve',
            aoTocar: () => {
                if (!livre) { mostrarToast(t ? 'Este tipo de contrato chega em breve.' : 'Este modelo chega em breve.', 'aviso'); return; }
                if (t && t.formulario === 'catalogo' && m.codigo !== 'investimento') { // v1.183.0 — contrato de trabalho e outros pelo catálogo
                    import('./contrato-catalogo.js').then(cc => cc.abrirNovoContratoCatalogo(a, t))
                        .catch(e => mostrarToast(e?.message || 'Não consegui abrir o formulário.', 'erro'));
                    return;
                }
                window.rzContratoModeloNovo = t
                    ? { ativo_id: a.id, modelo: m.codigo, nome: t.nome, tipo_contrato: t.codigo, ate: Date.now() + 30 * 60 * 1000 }
                    : { ativo_id: a.id, modelo: m.codigo, nome: m.nome, ate: Date.now() + 30 * 60 * 1000 };
                abrirEscolhaNovoContratoDoAtivo();
            } };
    };
    const comFunc = new Set(porTipo.filter(x => x.m.codigo === 'funcionario' && x.m.livre).map(x => x.m.ramo)); // v1.195.0 — o que dá para usar vem antes
    const ordemRamo = r => (comFunc.has(r) ? -1 : r === ramoAtivo ? 0 : r === 'comercial' ? 1 : 2);
    const ramosDosContratos = [...new Set(porTipo.map(x => x.m.ramo))].sort((x, y) => ordemRamo(x) - ordemRamo(y));
    const grupos = ramosDosContratos.map(r => ({ titulo: `Contratos · ${nomeRamo(r)}`,
        acoes: porTipo.filter(x => x.m.ramo === r).map(({ m, t }) => itemContrato(m, t)) }));
    if (livres.length) grupos.push({ titulo: 'Sem contrato', acoes: livres.map(m => ({
        icone: m.codigo === 'revenda' ? 'tag' : m.acordo === 'safra' ? 'sprout' : m.acordo === 'lote' ? (m.codigo === 'corte' ? 'beef' : 'raiz-vaca') : m.ramo === 'obras' ? 'hard-hat' : 'user-check', codigo: 'ativos.usos.iniciar',
        titulo: m.nome + (m.livre ? '' : ' · em breve'),
        sub: m.livre ? (m.descricao || 'Sem contrato: só o período de uso') : 'Chega em breve',
        aoTocar: () => {
            if (!m.livre) { mostrarToast('Este modelo chega em breve.', 'aviso'); return; }
            if (PLANO_MODELOS[m.codigo]) { abrirPlanoPagamentoNovo(a, m); return; } // dem 83968339 — tela única do plano
            abrirIniciarUsoAtivo(a, m);
        },
    })) });
    if (typeof window.abrirSheetAcoes !== 'function') { sheetOuAviso({ titulo: 'Adicionar uso', acoes: [] }); return; }
    const sh = window.abrirSheetAcoes({ titulo: 'Adicionar uso', sub: a.nome_exibicao, grupos });
    const planas = grupos.flatMap(g => g.acoes);
    planas.forEach((x, i) => { if (x.travado) sh?.querySelector(`[data-rz-i="${i}"]`)?.classList.add('rz-off'); });
}

// Oferta do ramo não contratado: o que o ramo faz (ativo_ramos.descricao) e o caminho para falar com a Raiz. Sem preço:
// o preço por ramo ainda não existe no catálogo de planos.
async function abrirOfertaRamo(ramo) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    let info = null;
    try { info = (await api.dbAuth.from('ativo_ramos').select('nome, descricao').eq('codigo', ramo).maybeSingle()).data; } catch (e) { info = null; }
    const nome = info?.nome || (typeof window.rzNomeRamo === 'function' ? window.rzNomeRamo(ramo) : ramo);
    const texto = `Olá! Quero conhecer o Raiz ${nome}.`;
    window.abrirSheetForm({ titulo: `Raiz ${nome}`, sub: 'Ramo fora do seu plano', semRodape: true, empilhar: true,
        corpo: `<p class="text-sm" style="margin:0">${escapeHtml(info?.descricao || '')}</p>
            <p class="rz-sub" style="margin:10px 0 0">O valor e a forma de incluir no seu plano a gente combina com você.</p>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:16px">
                <button type="button" class="rz-btn rz-btn-1" id="fa-oferta-ramo-falar">Falar com a Raiz</button>
                <button type="button" class="rz-btn rz-btn-3" onclick="fecharSheet()">Agora não</button></div>` });
    document.getElementById('fa-oferta-ramo-falar')?.addEventListener('click', () => {
        if (typeof window.rzDev === 'function') window.rzDev('whatsapp', '5511947461828', texto);
        else window.open('https://wa.me/5511947461828?text=' + encodeURIComponent(texto), '_blank', 'noopener');
        if (typeof window.fecharSheet === 'function') window.fecharSheet();
    });
}

// v1.97.0 (usos fatia 0) — uso sem contrato (Uso próprio, Uso férias, Guardado…): período e observação. A regra mora no
// banco (fn_ativo_uso_iniciar, a mesma do bot): recusa modelo de contrato, cruzamento com outro uso, e faz o repouso
// ceder; grava status_historico e log_acessos ativos.usos.iniciar.
function abrirIniciarUsoAtivo(a, m) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    const hoje = hojeLocalUso();
    const corpo = `<div class="rz-f"><label for="fa-uso-ini">Começa em</label><input type="date" id="fa-uso-ini" value="${hoje}"></div>
        <div class="rz-f"><label for="fa-uso-fim">Termina em <small>(opcional)</small></label><input type="date" id="fa-uso-fim" min="${hoje}">
        <span class="rz-hint">Sem data, o uso fica aberto até você concluir pelo ⋮ do uso. Ao terminar, o ativo volta ao repouso (Disponível, Guardado…).</span></div>
        <div class="rz-f" style="margin-bottom:0"><label for="fa-uso-obs">Observação <small>(opcional)</small></label><input type="text" id="fa-uso-obs" maxlength="200" placeholder="Ex.: férias da família"></div>`;
    window.abrirSheetForm({
        titulo: m.nome, sub: a.nome_exibicao, corpo, rotuloSalvar: 'Iniciar uso',
        aoSalvar: async () => {
            const ini = document.getElementById('fa-uso-ini')?.value, fim = document.getElementById('fa-uso-fim')?.value || null;
            const obs = (document.getElementById('fa-uso-obs')?.value || '').trim() || null;
            if (!ini) { mostrarToast('Informe quando o uso começa.', 'erro'); return false; }
            if (fim && fim < ini) { mostrarToast('O fim não pode ser antes do início.', 'erro'); return false; }
            const { error } = await api.dbAuth.rpc('fn_ativo_uso_iniciar', { p_ativo_id: a.id, p_modelo: m.codigo, p_inicio: ini, p_fim: fim, p_observacao: obs, p_canal: 'app' });
            if (error) { mostrarToast(error.message || 'Não foi possível iniciar o uso.', 'erro'); return false; }
            mostrarToast(`${m.nome} registrado.`, 'sucesso');
            await aposMudarUso(a);
            return true;
        },
    });
}

function abrirConcluirUsoAtivo(a, u) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    const hoje = hojeLocalUso();
    const corpo = `<div class="rz-f"><label for="fa-uso-fim2">Último dia do uso</label><input type="date" id="fa-uso-fim2" min="${u.inicio}" value="${hoje < u.inicio ? u.inicio : hoje}">
        <span class="rz-hint">No dia seguinte o ativo volta ao repouso (Disponível, Guardado…).</span></div>
        <div class="rz-f" style="margin-bottom:0"><label for="fa-uso-mot">Motivo <small>(opcional)</small></label><input type="text" id="fa-uso-mot" maxlength="200"></div>`;
    window.abrirSheetForm({
        titulo: 'Concluir ' + u.nome.toLowerCase(), sub: a.nome_exibicao, corpo, rotuloSalvar: 'Concluir',
        aoSalvar: async () => {
            const fim = document.getElementById('fa-uso-fim2')?.value;
            const mot = (document.getElementById('fa-uso-mot')?.value || '').trim() || null;
            if (!fim) { mostrarToast('Informe o último dia do uso.', 'erro'); return false; }
            const { error } = await api.dbAuth.rpc('fn_ativo_uso_concluir', { p_uso_id: u.uso_id, p_fim: fim, p_motivo: mot, p_canal: 'app' });
            if (error) { mostrarToast(error.message || 'Não foi possível concluir o uso.', 'erro'); return false; }
            mostrarToast(`${u.nome} concluído.`, 'sucesso');
            await aposMudarUso(a);
            return true;
        },
    });
}
// depois de iniciar ou concluir: relê o status (lente, selo, lista) e repinta o card Usos e o topo da ficha
async function aposMudarUso(a) {
    try { if (typeof window.rzRecarregarUsosRamo === 'function') await window.rzRecarregarUsosRamo(); } catch (e) { console.warn('[cofre-ativos] status:', e?.message || e); }
    const selo = document.getElementById('fa-status-selo');
    if (selo) selo.innerHTML = statusAtivoHtml(a);
    await montarUsosAtivo(a); // v1.99.0 — remonta também o card Histórico
    window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos'));
}

// ============================================================================
// PLANO DE PAGAMENTO DO IMÓVEL EM CONSTRUÇÃO (dem 83968339) — Construção coletiva e Compra na planta usam a MESMA tela de
// dados; o tipo só muda o preenchimento. A regra mora no banco (fn_plano_pagamento_criar/abater/resumo, CAN-01): aqui só se
// monta o pedido e se mostra o resumo. Parcela que venceu antes de "Pagas até" entra como paga, com lançamento realizado.
// v1.132.0 (Nicola 20/10 09:00) — o card do Usos vira o resumo do contrato, como o de aluguel (sem pago, falta pagar,
// próximas nem cronograma); a situação das parcelas vai para o chip Financeiro do ativo, junto da lista de lançamentos.
// Abatimento, nova parcela, custo, histórico e Simular venda ficam no ⋮ do card. Datas em campo de data padrão (o dia do
// 1º vencimento é o dia de vencimento da série) e checks no padrão .rz-row.rz-chk.
// ============================================================================
const PLANO_MODELOS = { construcao_coletiva: 'construcao_coletiva', na_planta: 'compra_planta' };
const PLANO_PROGRAMAS = ['construcao_coletiva', 'compra_planta'];
const PLANO_MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
// Soma meses a uma data AAAA-MM-DD mantendo o dia (limitado ao fim do mês)
const planoSomaMeses = (iso, n) => {
    const [y, m, d] = String(iso).split('-').map(Number);
    const ult = new Date(Date.UTC(y, m + n, 0)).getUTCDate();
    return new Date(Date.UTC(y, m - 1 + n, Math.min(d || 1, ult))).toISOString().slice(0, 10);
};
const planoDia10 = () => hojeLocalUso().slice(0, 8) + '10';
const planoMoeda = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const planoMes = (iso) => { if (!iso) return '—'; const [y, m] = String(iso).slice(0, 7).split('-'); return `${PLANO_MESES[Number(m) - 1]}/${y.slice(2)}`; };
const planoPct = (v) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
const planoNum = (v) => { const s = String(v ?? '').trim(); const n = Number(/,/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s); return Number.isFinite(n) ? n : 0; };
const planoDiaDe = (iso) => Number(String(iso || '').slice(8, 10)) || 10;
const PLANO_INDICES = [['nenhum', 'Sem reajuste'], ['inccdi', 'INCC-DI'], ['ipca', 'IPCA'], ['igpm', 'IGP-M']];
const PLANO_CADA = [[0, 'Única'], [1, 'Todo mês'], [3, 'A cada 3 meses'], [6, 'A cada 6 meses'], [12, 'A cada 12 meses']];
const planoNomeTipo = (t) => (t === 'construcao_coletiva' ? 'Construção coletiva' : 'Compra na planta');
// Check no padrão do app (o mesmo da importação): linha com caixa, título e explicação
const planoChk = (attrs, marcado, titulo, sub) => `<label class="rz-row rz-chk"><input type="checkbox" ${attrs}${marcado ? ' checked' : ''}><div class="rz-tx"><b>${titulo}</b>${sub ? `<span>${sub}</span>` : ''}</div></label>`;

function planoPreenchimento(tipo) {
    const d0 = planoDia10(), base = hojeLocalUso().slice(0, 8) + '01';
    if (tipo === 'construcao_coletiva') return { tipo, parte_nome: '', preco: '', data_base: base, indice: 'nenhum', defasagem: 0, entrega: planoSomaMeses(base, 48),
        tolerancia_dias: 0, comissao: 0, comissao_sai_entrada: false, pagas_ate: hojeLocalUso(),
        series: [{ nome: 'Mensalidade da obra', quantidade: 60, valor: '', inicio: d0, cada: 1, corrige: false, papel: 'parcela' }],
        custos: [{ nome: 'ITBI da fração do terreno', valor: '', mes: d0, pago: true }, { nome: 'Escritura e registro da fração', valor: '', mes: d0, pago: true }] };
    return { tipo, parte_nome: '', preco: '', data_base: base, indice: 'inccdi', defasagem: 2, entrega: planoSomaMeses(base, 36), tolerancia_dias: 180,
        comissao: '', comissao_sai_entrada: true, pagas_ate: hojeLocalUso(),
        series: [{ nome: 'Entrada', quantidade: 1, valor: '', inicio: d0, cada: 1, corrige: true, papel: 'entrada' },
                 { nome: 'Mensais', quantidade: 36, valor: '', inicio: planoSomaMeses(d0, 1), cada: 1, corrige: true, papel: 'parcela' },
                 { nome: 'Anuais', quantidade: 3, valor: '', inicio: planoSomaMeses(d0, 12), cada: 12, corrige: true, papel: 'parcela' },
                 { nome: 'Chaves', quantidade: 1, valor: '', inicio: planoSomaMeses(d0, 36), cada: 0, corrige: true, papel: 'chaves' }],
        custos: [{ nome: 'ITBI', valor: '', mes: planoSomaMeses(d0, 36), pago: false }, { nome: 'Escritura, registro e certidões', valor: '', mes: planoSomaMeses(d0, 36), pago: false }] };
}

// Uma linha de série de parcelas (usada no cadastro e em "Nova parcela ou série")
function planoSerieHtml(s, i, removivel) {
    const op = (lista, v) => lista.map(([c, t]) => `<option value="${c}"${String(c) === String(v) ? ' selected' : ''}>${t}</option>`).join('');
    return `<div class="rz-card" style="padding:10px;margin:0 0 8px;background:var(--paper)">
        <div class="rz-card-h" style="justify-content:space-between;margin-bottom:6px"><h3 style="font-size:var(--fs-corpo,14px)">Série ${i + 1}</h3>${removivel ? `<button type="button" class="rz-btn rz-btn-2 rz-sm" data-pl-del-serie="${i}">Remover</button>` : ''}</div>
        <div class="rz-f"><label for="pl-s${i}-nome">Nome</label><input type="text" id="pl-s${i}-nome" maxlength="80" data-pl-s="${i}.nome" value="${escapeHtml(s.nome)}"></div>
        <div class="rz-kv" style="margin-top:0">
          <div class="rz-f"><label for="pl-s${i}-q">Quantas</label><input type="number" inputmode="numeric" min="1" max="600" id="pl-s${i}-q" data-pl-s="${i}.quantidade" value="${s.quantidade}"></div>
          <div class="rz-f"><label for="pl-s${i}-v">Valor de cada (R$)</label><input type="number" inputmode="decimal" min="0" step="0.01" id="pl-s${i}-v" data-pl-s="${i}.valor" value="${s.valor}"></div>
          <div class="rz-f"><label for="pl-s${i}-i">1º vencimento</label><input type="date" id="pl-s${i}-i" data-pl-s="${i}.inicio" value="${s.inicio}"></div>
          <div class="rz-f"><label for="pl-s${i}-c">Repete</label><select id="pl-s${i}-c" data-pl-s="${i}.cada">${op(PLANO_CADA, s.cada)}</select></div>
        </div>
        <div class="rz-list">${planoChk(`data-pl-s="${i}.corrige"`, s.corrige, 'Corrige pelo índice', 'Do contrato, até as chaves')}</div>
    </div>`;
}

const planoSomaSeries = (P) => P.series.reduce((t, s) => t + (Number(s.cada) === 0 ? 1 : planoNum(s.quantidade)) * planoNum(s.valor), 0);
const planoAvisoSoma = (P) => { const soma = planoSomaSeries(P), preco = planoNum(P.preco);
    return preco && Math.abs(soma - preco) > 1 ? `As séries somam ${planoMoeda(soma)} e o preço é ${planoMoeda(preco)}. Confira o contrato.` : `As séries somam ${planoMoeda(soma)}.`; };

// v1.133.0 — "Como é pago" (dem 83968339, Nicola 20/10 14:06): a conta que paga as parcelas e o acerto entre as pessoas.
// "Pela empresa": a divisão segue a propriedade do imóvel e o acerto passa pelo caixa (reembolso/distribuição). "Rateio
// direto": a divisão vai no lançamento (divisao_excecao, o mesmo formato do rateio do aluguel e do cartão) e quem não pagou
// fica devendo direto a quem pagou — no Balanço, o rateio entre as duas pessoas. A regra mora no banco
// (fn_plano_pagamento_criar e a ação forma_pagamento de fn_plano_pagamento_abater).
async function planoPagamentoOpcoes(a) {
    const cli = a.cliente_id || estado.clienteId;
    const [rc, rp, rpe] = await Promise.all([
        api.dbAuth.from('conta_controle').select('id, nome, tipo, titular_tipo, final_identificador').eq('cliente_id', cli).eq('situacao', 'ativa').order('nome'),
        api.dbAuth.rpc('fn_propriedade_do_ativo', { p_ativo_id: a.id }),
        api.dbAuth.from('pessoas').select('id, nome').eq('cliente_id', cli).order('nome'),
    ]);
    const contas = (rc.data || []).sort((x, y) => (x.titular_tipo === 'empresa' ? 0 : 1) - (y.titular_tipo === 'empresa' ? 0 : 1));
    const donos = (rp.data || []).filter(x => x.pessoa_id).map(x => ({ pessoa_id: x.pessoa_id, percentual: Number(x.percentual) || 0 }));
    return { contas, donos, pessoas: rpe.data || [] };
}
function planoPagamentoInicial(op, atual) {
    const pg = atual || {};
    const div = Array.isArray(pg.divisao) && pg.divisao.length ? pg.divisao.map(d => ({ pessoa_id: d.pessoa_id, percentual: Number(d.percentual) || 0 })) : null;
    const contaEmp = (op.contas.find(c => c.titular_tipo === 'empresa') || op.contas[0] || {}).id || '';
    return { conta_id: pg.conta_id || contaEmp, modo: div ? 'rateio' : 'empresa', divisao: div || op.donos.map(d => ({ ...d })) };
}
const planoContaNome = (c) => c ? `${c.nome}${c.final_identificador ? ' ··' + c.final_identificador : ''}` : '—';
// v1.137.0 — "Quem paga" só escolhe a conta. O acerto entre os donos sai sozinho da natureza do imóvel (Balanço, A7 da
// ARQUITETURA_USOS_E_ACORDOS): fora da contabilidade, quem não pagou acerta direto com quem pagou; da empresa, pelo caixa.
function planoPagamentoHtml(G, op) {
    const contas = op.contas.map(c => `<option value="${c.id}"${c.id === G.conta_id ? ' selected' : ''}>${escapeHtml(planoContaNome(c))}${c.titular_tipo === 'empresa' ? ' (empresa)' : ''}</option>`).join('');
    return `<div class="rz-f"><label for="pg-conta">Quem paga</label><select id="pg-conta" data-pg-conta>${contas}</select>
        <span class="rz-hint">A divisão segue a propriedade do imóvel. Se o imóvel está fora da contabilidade, quem não pagou acerta direto com quem pagou.</span></div>`;
}
// Trata os eventos do bloco; devolve true quando precisa redesenhar
function planoPagamentoEvento(ev, G) {
    if (ev.type !== 'click' && ev.target.dataset.pgConta != null) G.conta_id = ev.target.value;
    return false;
}
// Monta o pedido do banco; null quando falta a conta (o toast já foi dado)
function planoPagamentoPedido(G) {
    if (!G.conta_id) { mostrarToast('Escolha quem paga.', 'erro'); return null; }
    return { conta_id: G.conta_id, divisao: null };
}
// Texto do card: "Claudia Itau" (ou o rateio gravado antes da v1.137.0)
function planoPagamentoTexto(pg, op) {
    if (!pg?.conta_id) return 'Conta padrão da empresa';
    const conta = planoContaNome(op.contas.find(c => c.id === pg.conta_id));
    if (!Array.isArray(pg.divisao) || !pg.divisao.length) return conta;
    const nome = (id) => String((op.pessoas.find(p => p.id === id) || {}).nome || 'Pessoa').split(' ')[0];
    return `${conta} · rateio ${pg.divisao.map(d => `${nome(d.pessoa_id)} ${Number(d.percentual).toLocaleString('pt-BR')}%`).join(', ')}`;
}

// v1.131.0 — tela única de dados do plano (Construção coletiva ou Na planta); v1.133.0 — bloco "Como é pago"
async function abrirPlanoPagamentoNovo(a, m) {
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    let P = planoPreenchimento(PLANO_MODELOS[m.codigo]);
    let op = { contas: [], donos: [], pessoas: [] };
    try { op = await planoPagamentoOpcoes(a); } catch (e) { console.warn('[cofre-ativos] contas do plano:', e?.message || e); }
    const G = planoPagamentoInicial(op, null);
    const desenhar = (el) => {
        const op = (lista, v) => lista.map(([c, t]) => `<option value="${c}"${String(c) === String(v) ? ' selected' : ''}>${t}</option>`).join('');
        el.innerHTML = `
        <p class="rz-desc" style="margin:0 0 10px">A mesma tela serve aos dois contratos. Escolher o tipo só troca o preenchimento; depois, tudo pode ser editado.</p>
        <div class="rz-seg" role="group" aria-label="Preencher como">
          <button type="button" data-pl-tipo="construcao_coletiva" class="${P.tipo === 'construcao_coletiva' ? 'rz-on' : ''}" aria-pressed="${P.tipo === 'construcao_coletiva'}">Construção coletiva</button>
          <button type="button" data-pl-tipo="compra_planta" class="${P.tipo === 'compra_planta' ? 'rz-on' : ''}" aria-pressed="${P.tipo === 'compra_planta'}">Compra na planta</button>
        </div>
        <div class="rz-f"><label for="pl-parte">Construtora ou incorporadora</label><input type="text" id="pl-parte" maxlength="120" data-pl="parte_nome" value="${escapeHtml(P.parte_nome)}"></div>
        <div class="rz-kv" style="margin-top:0">
          <div class="rz-f"><label for="pl-preco">Preço total (R$)</label><input type="number" inputmode="decimal" min="0" step="0.01" id="pl-preco" data-pl="preco" value="${P.preco}"></div>
          <div class="rz-f"><label for="pl-base">Data-base dos valores</label><input type="date" id="pl-base" data-pl="data_base" value="${P.data_base}"></div>
          <div class="rz-f"><label for="pl-ind">Índice do contrato</label><select id="pl-ind" data-pl="indice">${op(PLANO_INDICES, P.indice)}</select></div>
          <div class="rz-f"><label for="pl-def">Defasagem do índice (meses)</label><input type="number" inputmode="numeric" min="0" max="6" id="pl-def" data-pl="defasagem" value="${P.defasagem}"></div>
          <div class="rz-f"><label for="pl-ent">Previsão de entrega</label><input type="date" id="pl-ent" data-pl="entrega" value="${P.entrega}"></div>
          <div class="rz-f"><label for="pl-tol">Tolerância (dias)</label><input type="number" inputmode="numeric" min="0" id="pl-tol" data-pl="tolerancia_dias" value="${P.tolerancia_dias}"></div>
          <div class="rz-f"><label for="pl-com">Comissão de corretagem (R$)</label><input type="number" inputmode="decimal" min="0" step="0.01" id="pl-com" data-pl="comissao" value="${P.comissao}"></div>
          <div class="rz-f"><label for="pl-pagas">Pagas até</label><input type="date" id="pl-pagas" data-pl="pagas_ate" value="${P.pagas_ate}"></div>
        </div>
        <p class="rz-hint" style="margin:0 0 6px">Parcelas e custos que venceram antes de "Pagas até" entram como pagos, com o lançamento no Financeiro.</p>
        <div class="rz-list">${planoChk('data-pl="comissao_sai_entrada"', P.comissao_sai_entrada, 'A comissão sai da entrada', 'Abate da 1ª série')}</div>
        ${op.contas.length ? `<div class="rz-card-h" style="margin:14px 0 6px"><h3>Como é pago</h3></div>${planoPagamentoHtml(G, op)}` : ''}
        <div class="rz-card-h" style="justify-content:space-between;margin:14px 0 6px"><h3>Séries de parcelas</h3><button type="button" class="rz-btn rz-btn-2 rz-sm" data-pl-add="serie">+ Nova série</button></div>
        ${P.series.map((s, i) => planoSerieHtml(s, i, P.series.length > 1)).join('')}
        <p class="rz-desc" id="pl-soma" style="margin:0 0 6px">${planoAvisoSoma(P)}</p>
        <div class="rz-card-h" style="justify-content:space-between;margin:14px 0 6px"><h3>Custos à parte</h3><button type="button" class="rz-btn rz-btn-2 rz-sm" data-pl-add="custo">+ Novo custo</button></div>
        ${P.custos.map((c, i) => `<div class="rz-card" style="padding:10px;margin:0 0 8px;background:var(--paper)">
            <div class="rz-f"><label for="pl-c${i}-n">Custo</label><input type="text" id="pl-c${i}-n" maxlength="80" data-pl-c="${i}.nome" value="${escapeHtml(c.nome)}"></div>
            <div class="rz-kv" style="margin-top:0">
              <div class="rz-f"><label for="pl-c${i}-v">Valor (R$)</label><input type="number" inputmode="decimal" min="0" step="0.01" id="pl-c${i}-v" data-pl-c="${i}.valor" value="${c.valor}"></div>
              <div class="rz-f"><label for="pl-c${i}-m">Vencimento</label><input type="date" id="pl-c${i}-m" data-pl-c="${i}.mes" value="${c.mes}"></div>
            </div>
            <div class="rz-list">${planoChk(`data-pl-c="${i}.pago"`, c.pago, 'Já pago', 'Entra com o lançamento realizado')}</div>
            <div style="display:flex;justify-content:flex-end;margin-top:6px"><button type="button" class="rz-btn rz-btn-2 rz-sm" data-pl-del-custo="${i}">Remover</button></div></div>`).join('') || '<p class="rz-desc">Nenhum custo.</p>'}
        <p class="rz-desc" style="margin-top:10px">Depois de salvo, novas parcelas, custos e abatimentos entram pelo ⋮ do card Plano de pagamento.</p>`;
        refrescarIcones();
    };
    window.abrirSheetForm({
        titulo: 'Plano de pagamento', sub: a.nome_exibicao, rotuloSalvar: 'Salvar',
        corpo: (el) => {
            desenhar(el);
            el.addEventListener('input', (ev) => {
                const t = ev.target, v = t.type === 'checkbox' ? t.checked : t.value;
                if (t.dataset.pgConta != null) { planoPagamentoEvento(ev, G); return; }
                if (t.dataset.pl) P[t.dataset.pl] = v;
                else if (t.dataset.plS) { const [i, c] = t.dataset.plS.split('.'); P.series[Number(i)][c] = v; }
                else if (t.dataset.plC) { const [i, c] = t.dataset.plC.split('.'); P.custos[Number(i)][c] = v; }
            });
            // v1.132.0 — o aviso da soma confere ao sair do campo (enquanto digita, "229" ainda não é o preço)
            el.addEventListener('change', () => { const aviso = el.querySelector('#pl-soma'); if (aviso) aviso.textContent = planoAvisoSoma(P); });
            el.addEventListener('click', (ev) => {
                const b = ev.target.closest('button'); if (!b) return;
                if (b.dataset.plTipo) { const pre = planoPreenchimento(b.dataset.plTipo); P = { ...pre, parte_nome: P.parte_nome || pre.parte_nome }; desenhar(el); }
                else if (b.dataset.plAdd === 'serie') { P.series.push({ nome: 'Nova parcela', quantidade: 1, valor: '', inicio: planoDia10(), cada: 0, corrige: P.indice !== 'nenhum', papel: 'parcela' }); desenhar(el); }
                else if (b.dataset.plAdd === 'custo') { P.custos.push({ nome: 'Novo custo', valor: '', mes: planoDia10(), pago: false }); desenhar(el); }
                else if (b.dataset.plDelSerie != null) { P.series.splice(Number(b.dataset.plDelSerie), 1); desenhar(el); }
                else if (b.dataset.plDelCusto != null) { P.custos.splice(Number(b.dataset.plDelCusto), 1); desenhar(el); }
            });
        },
        aoSalvar: async () => {
            const series = P.series.filter(s => planoNum(s.valor) > 0).map((s, i) => ({ nome: s.nome, quantidade: Number(s.cada) === 0 ? 1 : planoNum(s.quantidade),
                valor: planoNum(s.valor), inicio: s.inicio, dia: planoDiaDe(s.inicio), cada: Number(s.cada), corrige: !!s.corrige,
                papel: /chave/i.test(s.nome) ? 'chaves' : (i === 0 && P.tipo === 'compra_planta' ? 'entrada' : (s.papel === 'entrada' && i > 0 ? 'parcela' : s.papel || 'parcela')) }));
            if (!series.length) { mostrarToast('Informe o valor de uma série.', 'erro'); return false; }
            if (series.some(s => !s.inicio)) { mostrarToast('Informe o 1º vencimento das séries.', 'erro'); return false; }
            const pagamento = op.contas.length ? planoPagamentoPedido(G) : null;
            if (op.contas.length && !pagamento) return false;
            const dados = { parte_nome: (P.parte_nome || '').trim() || null, preco: planoNum(P.preco) || null, data_base: P.data_base, indice: P.indice,
                defasagem: planoNum(P.defasagem), entrega: P.entrega || null, tolerancia_dias: planoNum(P.tolerancia_dias), comissao: planoNum(P.comissao),
                comissao_sai_entrada: !!P.comissao_sai_entrada, dia_vencimento: series[0].dia, pagas_ate: P.pagas_ate || hojeLocalUso(), series,
                custos: P.custos.filter(c => planoNum(c.valor) > 0).map(c => ({ nome: c.nome, valor: planoNum(c.valor), mes: c.mes, pago: !!c.pago })), pagamento };
            const { data, error } = await api.dbAuth.rpc('fn_plano_pagamento_criar', { p_ativo_id: a.id, p_tipo: P.tipo, p_dados: dados, p_canal: 'app' });
            if (error) { mostrarToast(error.message || 'Não foi possível salvar o plano.', 'erro'); return false; }
            mostrarToast(`Plano salvo: ${data?.ocorrencias || 0} lançamentos.`, 'sucesso');
            await aposMudarUso(a);
            return true;
        },
    });
}

// Lê o plano vigente do ativo (o mais recente ativo ou pausado) e o resumo do banco
async function planoLer(a) {
    const { data, error } = await api.dbAuth.from('ativo_programas').select('id, programa_codigo').eq('ativo_id', a.id)
        .in('programa_codigo', PLANO_PROGRAMAS).in('situacao', ['ativo', 'pausado']).order('criado_em', { ascending: false }).limit(1);
    if (error) throw error;
    const ap = (data || [])[0] || null;
    if (!ap) return null;
    const { data: r, error: e2 } = await api.dbAuth.rpc('fn_plano_pagamento_resumo', { p_ativo_programa_id: ap.id });
    if (e2) throw e2;
    return { ap, r };
}

// Card "Plano de pagamento" no chip Usos: só o resumo do contrato, como o de aluguel (sem situação de pagamento)
async function montarPlanoPagamentoAtivo(a) {
    const usos = document.getElementById('fa-card-usos'); if (!usos) return;
    let card = document.getElementById('fa-card-plano');
    let lido = null, falhou = false;
    try { lido = await planoLer(a); } catch (e) { falhou = true; console.warn('[cofre-ativos] plano:', e?.message || e); }
    if (ativoAtualId && ativoAtualId !== a.id) return;
    if (!lido && !falhou) { card?.remove(); return; }
    if (!card) { card = document.createElement('div'); card.className = 'rz-card'; card.id = 'fa-card-plano'; usos.insertAdjacentElement('afterend', card); }
    if (falhou) { card.innerHTML = '<div class="rz-card-h"><h3>Plano de pagamento</h3></div><p class="rz-desc">Não foi possível carregar o plano agora.</p>'; return; }
    const { ap, r } = lido, c = r.campos || {};
    const parc = (r.series || []).filter(s => !s.custo), custos = (r.series || []).filter(s => s.custo);
    const ini = parc.map(s => s.primeira).filter(Boolean).sort()[0], fim = parc.map(s => s.ultima).filter(Boolean).sort().slice(-1)[0];
    const totalSeries = parc.reduce((t, s) => t + Number(s.valor_base || 0) * Number(s.quantidade || 0), 0);
    const total = Number(c.preco) > 0 ? Number(c.preco) : totalSeries;
    const corrige = (c.indice || 'nenhum') !== 'nenhum';
    const indTxt = corrige ? `${(PLANO_INDICES.find(x => x[0] === c.indice) || [, c.indice])[1]}${Number(c.defasagem_meses) ? ` · defasagem de ${c.defasagem_meses} meses` : ''} · base ${planoMes(c.data_base)}` : 'Sem reajuste';
    const ent = r.entrega;
    let opPg = null;
    try { opPg = await planoPagamentoOpcoes(a); } catch (e) { console.warn('[cofre-ativos] contas do plano:', e?.message || e); }
    if (ativoAtualId && ativoAtualId !== a.id) return;
    const linha = (s) => `<div class="rz-row"><div class="rz-ic"><i data-lucide="${s.custo ? 'receipt' : 'calendar-range'}"></i></div>
        <div class="rz-tx"><b>${escapeHtml(s.titulo)}</b><span>${s.quantidade > 1 ? `${s.quantidade} × ${planoMoeda(s.valor_base)} · ${planoMes(s.primeira)} a ${planoMes(s.ultima)}` : formatarDataBR(s.primeira)}${s.corrige ? ' · corrige pelo índice' : ''}</span></div>
        <b style="white-space:nowrap">${planoMoeda(Number(s.valor_base || 0) * Number(s.quantidade || 0))}</b></div>`;
    card.innerHTML = `<div class="rz-card-h" style="justify-content:space-between"><h3>Plano de pagamento</h3>
        <button type="button" class="rz-more" data-plano-mais aria-label="Ações do plano"><i data-lucide="ellipsis-vertical"></i></button></div>
        <p class="rz-desc" style="margin:0 0 6px">${escapeHtml(planoNomeTipo(r.tipo))}${r.parte_nome ? ' · ' + escapeHtml(r.parte_nome) : ''}</p>
        <div class="rz-kv">
          <div><small>Início</small><b>${ini ? formatarDataBR(ini) : '—'}</b></div>
          <div><small>Fim</small><b>${fim ? formatarDataBR(fim) : '—'}</b></div>
          <div><small>Entrega prevista</small><b>${ent?.prevista ? planoMes(ent.prevista) : '—'}</b></div>
          <div><small>Tolerância</small><b>${ent?.tolerancia_dias ? `${ent.tolerancia_dias} dias` : '—'}</b></div>
          <div><small>Valor total</small><b>${planoMoeda(total)}</b></div>
          <div><small>Índice</small><b>${escapeHtml(indTxt)}</b></div>
          ${opPg ? `<div class="rz-full"><small>Como é pago</small><b>${escapeHtml(planoPagamentoTexto(c.pagamento, opPg))}</b></div>` : ''}
        </div>
        <h3 style="font-size:var(--fs-corpo,14px);margin:12px 0 2px">Parcelas</h3><div class="rz-list">${parc.map(linha).join('') || '<p class="rz-desc">Nenhuma série.</p>'}</div>
        ${custos.length ? `<h3 style="font-size:var(--fs-corpo,14px);margin:12px 0 2px">Custos à parte</h3><div class="rz-list">${custos.map(linha).join('')}</div>` : ''}`;
    card.querySelector('[data-plano-mais]')?.addEventListener('click', () => sheetOuAviso({ titulo: 'Plano de pagamento', sub: a.nome_exibicao, acoes: [
        { icone: 'plus', titulo: 'Nova parcela ou série', codigo: 'planta.plano', sub: 'Chamada extra, renegociação', aoTocar: () => abrirPlanoNovaSerie(a, ap.id, corrige) },
        { icone: 'piggy-bank', titulo: 'Abatimento', codigo: 'planta.plano', sub: 'Antecipar, amortizar…', aoTocar: () => abrirPlanoAbatimento(a, ap.id, corrige, r.series || []) },
        { icone: 'receipt', titulo: 'Novo custo', codigo: 'planta.plano', sub: 'ITBI, cartório, certidões', aoTocar: () => abrirPlanoNovoCusto(a, ap.id) },
        { icone: 'calculator', titulo: 'Simular venda', codigo: 'planta.simulacao', sub: 'Preço mínimo e Excel', aoTocar: () => abrirSimulacaoVendaAtivo(a) },
        { icone: 'history', titulo: 'Histórico do plano', codigo: 'planta.plano', sub: 'O que foi lançado e quando', aoTocar: () => abrirPlanoHistorico(a, ap.id) },
        { icone: 'key-round', titulo: 'Chaves recebidas', codigo: 'ativos.usos.concluir', sub: 'Conclui a obra', aoTocar: () => abrirPlanoChaves(a, r) },
    ] }));
    refrescarIcones();
}

// v1.132.0 — situação do plano no chip Financeiro do ativo (acima dos lançamentos, que já são o cronograma)
async function montarPlanoFinanceiroAtivo(a) {
    const alvo = document.getElementById('fa-mov-plano'); if (!alvo) return;
    let lido = null;
    try { lido = await planoLer(a); } catch (e) { console.warn('[cofre-ativos] plano no financeiro:', e?.message || e); }
    if (movAtivoId !== a.id) return;
    if (!lido) { alvo.innerHTML = ''; return; }
    const { r } = lido, corrige = (r.campos?.indice || 'nenhum') !== 'nenhum';
    const base = Number(r.pago_parcelas) + Number(r.saldo), pc = base > 0 ? Number(r.pago_parcelas) / base : 0;
    const ent = r.entrega;
    const entSt = ent ? (ent.situacao === 'atrasada' ? renderStatusPlano('bad', 'Entrega atrasada') : ent.situacao === 'tolerancia' ? renderStatusPlano('warn', 'Na tolerância') : renderStatusPlano('ok', 'Entrega no prazo')) : '';
    // v1.139.0 (protótipo PROTOTIPO_FINANCEIRO_DO_ATIVO_RAIZ v1.1.0, de acordo do Nicola 20/10 22:02) — card resumido:
    // Falta pagar e Pago (custo de aquisição até hoje), a barra e as parcelas; o custo total previsto vai para a linha de baixo.
    alvo.innerHTML = `<div class="rz-card"><div class="rz-card-h" style="justify-content:space-between"><h3>Plano de pagamento</h3>${entSt}</div>
        <div class="rz-kv">
          <div><small>Falta pagar${corrige && r.ultimo_indice ? ` (corrigido até ${planoMes(r.ultimo_indice)})` : ''}</small><b style="font-size:var(--fs-titulo)">${planoMoeda(r.saldo)}</b></div>
          <div><small>Pago</small><b style="font-size:var(--fs-titulo)">${planoMoeda(r.pago)}</b></div>
        </div>
        <div style="height:8px;border-radius:4px;background:var(--line);overflow:hidden;margin:10px 0 4px"><i style="display:block;height:100%;width:${(pc * 100).toFixed(1)}%;background:var(--sprout)"></i></div>
        <p class="rz-desc" style="margin:0">${r.parcelas_pagas} de ${r.parcelas_total} parcelas pagas${corrige ? ` · correção paga ${planoMoeda(r.correcao_paga)}` : ''} · custo total previsto ${planoMoeda(r.custo_total_previsto)}</p></div>`;
    refrescarIcones();
}
const renderStatusPlano = (sem, rot) => (typeof window.renderStatus === 'function' ? window.renderStatus(sem, rot) : `<span>${escapeHtml(rot)}</span>`);

function abrirPlanoNovaSerie(a, apId, corrige) {
    if (typeof window.abrirSheetForm !== 'function') return;
    const s = { nome: 'Chamada extra', quantidade: 1, valor: '', inicio: planoSomaMeses(planoDia10(), 1), cada: 0, corrige };
    window.abrirSheetForm({ titulo: 'Nova parcela ou série', sub: a.nome_exibicao, rotuloSalvar: 'Lançar', corpo: planoSerieHtml(s, 0, false)
        + '<div class="rz-f"><label for="pl-mot">Motivo <small>(opcional)</small></label><input type="text" id="pl-mot" maxlength="200"></div>',
        aoSalvar: async (el) => {
            const g = (k) => el.querySelector(`[data-pl-s="0.${k}"]`);
            const dados = { nome: g('nome').value, quantidade: planoNum(g('quantidade').value), valor: planoNum(g('valor').value), inicio: g('inicio').value,
                dia: planoDiaDe(g('inicio').value), cada: Number(g('cada').value), corrige: g('corrige').checked, motivo: el.querySelector('#pl-mot')?.value || null };
            if (dados.valor <= 0 || !dados.inicio) { mostrarToast('Informe valor e 1º vencimento.', 'erro'); return false; }
            return planoAbaterChamar(a, apId, 'nova_serie', dados);
        } });
}

function abrirPlanoNovoCusto(a, apId) {
    if (typeof window.abrirSheetForm !== 'function') return;
    window.abrirSheetForm({ titulo: 'Novo custo', sub: a.nome_exibicao, rotuloSalvar: 'Lançar',
        corpo: `<div class="rz-f"><label for="pl-nc-n">Custo</label><input type="text" id="pl-nc-n" maxlength="80" value="Certidões"></div>
          <div class="rz-kv" style="margin-top:0"><div class="rz-f"><label for="pl-nc-v">Valor (R$)</label><input type="number" inputmode="decimal" min="0" step="0.01" id="pl-nc-v"></div>
          <div class="rz-f"><label for="pl-nc-m">Vencimento</label><input type="date" id="pl-nc-m" value="${hojeLocalUso()}"></div></div>
          <div class="rz-list">${planoChk('id="pl-nc-p"', false, 'Já pago', 'Entra com o lançamento realizado')}</div>`,
        aoSalvar: async (el) => {
            const venc = el.querySelector('#pl-nc-m').value;
            const dados = { nome: el.querySelector('#pl-nc-n').value, valor: planoNum(el.querySelector('#pl-nc-v').value), inicio: venc, dia: planoDiaDe(venc), pago: el.querySelector('#pl-nc-p').checked };
            if (dados.valor <= 0 || !venc) { mostrarToast('Informe valor e vencimento.', 'erro'); return false; }
            return planoAbaterChamar(a, apId, 'novo_custo', dados);
        } });
}

// v1.132.0 — Abatimento numa tela só: Antecipar, Amortizar ou Desconto numa série (regras do contrato, histórico gravado no banco)
function abrirPlanoAbatimento(a, apId, corrige, series) {
    if (typeof window.abrirSheetForm !== 'function') return;
    const parc = series.filter(s => !s.custo && s.pagas < s.quantidade);
    let modo = 'amortizar';
    const desenhar = (el) => {
        const seg = [['antecipar', 'Antecipar'], ['amortizar', 'Amortizar'], ['desconto', 'Desconto']].map(([k, t]) =>
            `<button type="button" data-ab-modo="${k}" class="${modo === k ? 'rz-on' : ''}" aria-pressed="${modo === k}">${t}</button>`).join('');
        let campos;
        if (modo === 'antecipar') campos = `<div class="rz-f"><label for="pl-ab-d">Data do pagamento</label><input type="date" id="pl-ab-d" value="${hojeLocalUso()}"></div>
            <div class="rz-kv" style="margin-top:0"><div class="rz-f"><label for="pl-ab-q">Quantas (as últimas)</label><input type="number" inputmode="numeric" min="1" max="120" id="pl-ab-q" value="1"></div>
            <div class="rz-f"><label for="pl-ab-x">Desconto total (R$)</label><input type="number" inputmode="decimal" min="0" step="0.01" id="pl-ab-x" value="0"></div></div>
            <p class="rz-hint">As parcelas mais distantes, sem as chaves, viram pagas nesta data${corrige ? ', pelo valor corrigido até ela,' : ''} menos o desconto.</p>`;
        else if (modo === 'amortizar') campos = `<div class="rz-f"><label for="pl-ab-d">Data do pagamento</label><input type="date" id="pl-ab-d" value="${hojeLocalUso()}"></div>
            <div class="rz-kv" style="margin-top:0"><div class="rz-f"><label for="pl-ab-v">Valor (R$)</label><input type="number" inputmode="decimal" min="0" step="0.01" id="pl-ab-v"></div>
            <div class="rz-f"><label for="pl-ab-a">Abater de</label><select id="pl-ab-a"><option value="ultimas">Últimas parcelas</option><option value="chaves">Chaves</option></select></div></div>
            <p class="rz-hint">Quita as parcelas a partir da última; a que sobrar em parte fica com o valor reduzido.</p>`;
        else campos = parc.length ? `<div class="rz-f"><label for="pl-ds-s">Série</label><select id="pl-ds-s">${parc.map(s => `<option value="${s.item_id}">${escapeHtml(s.titulo)} · ${planoMoeda(s.valor_base)}</option>`).join('')}</select></div>
            <div class="rz-kv" style="margin-top:0"><div class="rz-f"><label for="pl-ab-v">Novo valor de cada (R$)</label><input type="number" inputmode="decimal" min="0" step="0.01" id="pl-ab-v"></div>
            <div class="rz-f"><label for="pl-ab-d">A partir de</label><input type="date" id="pl-ab-d" value="${hojeLocalUso()}"></div></div>
            <p class="rz-hint">Valor sem correção; a correção do contrato continua valendo em cima dele.</p>` : '<p class="rz-desc">Nenhuma série com parcela aberta.</p>';
        el.innerHTML = `<div class="rz-seg" role="group" aria-label="Tipo de abatimento">${seg}</div>${campos}
            <div class="rz-f"><label for="pl-ab-m">Motivo${modo === 'desconto' ? '' : ' <small>(opcional)</small>'}</label><input type="text" id="pl-ab-m" maxlength="200"></div>`;
    };
    window.abrirSheetForm({ titulo: 'Abatimento', sub: a.nome_exibicao, rotuloSalvar: 'Lançar',
        corpo: (el) => {
            desenhar(el);
            el.addEventListener('click', (ev) => { const b = ev.target.closest('[data-ab-modo]'); if (b) { modo = b.dataset.abModo; desenhar(el); } });
        },
        aoSalvar: async (el) => {
            const q = (s) => el.querySelector(s);
            const dados = { data: q('#pl-ab-d')?.value || hojeLocalUso(), motivo: (q('#pl-ab-m')?.value || '').trim() || null };
            if (modo === 'antecipar') { dados.quantidade = planoNum(q('#pl-ab-q').value) || 1; dados.desconto = planoNum(q('#pl-ab-x').value); }
            else if (modo === 'amortizar') { dados.valor = planoNum(q('#pl-ab-v').value); dados.alvo = q('#pl-ab-a').value; if (dados.valor <= 0) { mostrarToast('Informe o valor.', 'erro'); return false; } }
            else {
                if (!parc.length) return false;
                dados.item_id = q('#pl-ds-s').value; dados.valor = planoNum(q('#pl-ab-v').value);
                if (!dados.motivo) { mostrarToast('Informe o motivo do desconto.', 'erro'); return false; }
            }
            return planoAbaterChamar(a, apId, modo, dados);
        } });
}

async function planoAbaterChamar(a, apId, acao, dados) {
    const { error } = await api.dbAuth.rpc('fn_plano_pagamento_abater', { p_ativo_programa_id: apId, p_acao: acao, p_dados: dados, p_canal: 'app' });
    if (error) { mostrarToast(error.message || 'Não foi possível lançar.', 'erro'); return false; }
    const txt = { nova_serie: 'Parcelas lançadas.', novo_custo: 'Custo lançado.', antecipar: 'Parcelas antecipadas.', amortizar: 'Amortização lançada.', desconto: 'Novo valor aplicado.' };
    mostrarToast(txt[acao] || 'Lançado.', 'sucesso');
    emitirEscrita?.('despesa', { ativo_id: a.id });
    await montarPlanoPagamentoAtivo(a);
    return true;
}

// v1.132.0 — Histórico do plano: o que foi lançado (log_acessos 'planta.plano', gravado pelo banco em cada ação)
async function abrirPlanoHistorico(a, apId) {
    if (typeof window.abrirSheetForm !== 'function') return;
    const { data, error } = await api.dbAuth.from('log_acessos').select('criado_em, detalhe').eq('acao', 'planta.plano')
        .eq('detalhe->>ativo_programa_id', apId).order('criado_em', { ascending: false }).limit(100);
    if (error) { mostrarToast('Não foi possível ler o histórico.', 'erro'); return; }
    const nome = { criar: 'Plano criado', nova_serie: 'Nova parcela ou série', novo_custo: 'Novo custo', antecipar: 'Antecipação', amortizar: 'Amortização', desconto: 'Desconto numa série', forma_pagamento: 'Forma de pagamento' };
    const linhas = (data || []).map(l => { const d = l.detalhe || {};
        const sub = d.acao === 'criar' ? `${d.ocorrencias || 0} lançamentos` : [d.parcelas ? `${d.parcelas} parcela${Number(d.parcelas) === 1 ? '' : 's'}` : '', Number(d.valor) ? planoMoeda(d.valor) : ''].filter(Boolean).join(' · ');
        return `<div class="rz-row"><div class="rz-ic"><i data-lucide="history"></i></div><div class="rz-tx"><b>${escapeHtml(nome[d.acao] || d.acao || 'Ação')}</b><span>${new Date(l.criado_em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}${sub ? ' · ' + escapeHtml(sub) : ''}</span></div></div>`; }).join('');
    window.abrirSheetForm({ titulo: 'Histórico do plano', sub: a.nome_exibicao, semRodape: true, corpo: `<div class="rz-list">${linhas || '<p class="rz-desc">Nada lançado ainda.</p>'}</div>` });
    refrescarIcones();
}

// Chaves recebidas: conclui o uso da obra hoje e abre "Adicionar uso" para escolher o próximo (Revenda, Aluguel…)
function abrirPlanoChaves(a, r) {
    if (typeof window.abrirSheetForm !== 'function' || !r.uso_id) return;
    window.abrirSheetForm({ titulo: 'Chaves recebidas', sub: a.nome_exibicao, rotuloSalvar: 'Concluir a obra',
        corpo: `<div class="rz-f"><label for="pl-ch-d">Data das chaves</label><input type="date" id="pl-ch-d" value="${hojeLocalUso()}"></div>
          <span class="rz-hint">O uso ${escapeHtml(planoNomeTipo(r.tipo))} termina nesta data. As parcelas e custos que faltam continuam no plano. Em seguida, escolha o próximo uso.</span>`,
        aoSalvar: async (el) => {
            const fim = el.querySelector('#pl-ch-d').value;
            const { error } = await api.dbAuth.rpc('fn_ativo_uso_concluir', { p_uso_id: r.uso_id, p_fim: fim, p_motivo: 'Chaves recebidas', p_canal: 'app' });
            if (error) { mostrarToast(error.message || 'Não foi possível concluir.', 'erro'); return false; }
            mostrarToast('Obra concluída. Escolha o próximo uso.', 'sucesso');
            await aposMudarUso(a);
            setTimeout(() => abrirAdicionarModeloAtivo(), 300);
            return true;
        } });
}

// ============================================================================
// SIMULAÇÃO DE VENDA (dem 83968339) — v1.132.0: sai do Financeiro geral e vira ação do ⋮ do plano no ativo. Por quanto
// vender para o dinheiro pago render pelo menos o índice escolhido, já tirando a comissão e o IR sobre o lucro. A conta
// mora no banco (fn_simulacao_venda_imovel, CAN-01); aqui só os campos, o resultado e a exportação para Excel.
// ============================================================================
const SIM_REF = [['ipca', 'IPCA'], ['igpm', 'IGP-M'], ['selic', 'Selic'], ['fixo', '% fixo']];
let simVenda = { referencia: 'ipca', spread_am: 0, taxa_fixa_am: 1, mes_venda: '', comissao_pct: 6, ir_pct: 15, preco: '' };
const simPct = (v, casas = 2) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + '%';
// Texto da referência no formato brasileiro (o rótulo do banco usa ponto decimal)
function simRefTexto(d) {
    const n = (v) => Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (d.referencia === 'fixo') return { nome: `${n(d.taxa_fixa_am)}% ao mês`, por: `a ${n(d.taxa_fixa_am)}% ao mês`, de: `da taxa de ${n(d.taxa_fixa_am)}% ao mês` };
    const base = { ipca: 'IPCA', igpm: 'IGP-M', selic: 'Selic' }[d.referencia] || 'IPCA', fem = d.referencia === 'selic';
    const nome = base + (Number(d.spread_am) ? ` + ${n(d.spread_am)}% a.m.` : '');
    return { nome, por: `pel${fem ? 'a' : 'o'} ${nome}`, de: `d${fem ? 'a' : 'o'} ${nome}` };
}
function simDados() {
    const d = { referencia: simVenda.referencia, spread_am: planoNum(simVenda.spread_am), taxa_fixa_am: planoNum(simVenda.taxa_fixa_am),
        comissao_pct: planoNum(simVenda.comissao_pct), ir_pct: planoNum(simVenda.ir_pct) };
    if (simVenda.mes_venda) d.mes_venda = simVenda.mes_venda;
    if (planoNum(simVenda.preco) > 0) d.preco = planoNum(simVenda.preco);
    return d;
}
async function simBuscar(a) {
    const { data, error } = await api.dbAuth.rpc('fn_simulacao_venda_imovel', { p_cliente_id: a.cliente_id || estado.clienteId, p_ativo_id: a.id, p_dados: simDados() });
    if (error) throw error;
    return data;
}
function simResultadoHtml(r) {
    const s = r?.simulacao; if (!s) return '<p class="rz-desc">Sem plano de pagamento para simular.</p>';
    const ref = simRefTexto(simDados()), p = s.preco;
    const linha = (t, v, sub) => `<div class="rz-row"><div class="rz-tx"><b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div><b style="white-space:nowrap">${v}</b></div>`;
    return `<div class="rz-kv">
          <div class="rz-full"><small>Preço mínimo de venda em ${planoMes(s.mes_venda)}</small><b style="font-size:var(--fs-tela)">${planoMoeda(s.preco_minimo)}</b></div>
          <div><small>Pago até a venda</small><b>${planoMoeda(s.pago)}</b></div>
          <div><small>Reajustado ${escapeHtml(ref.por)}</small><b>${planoMoeda(s.pago_reajustado)}</b></div>
        </div>
        <div class="rz-list" style="margin-top:8px">
          ${linha('Venda', planoMoeda(s.preco_minimo))}
          ${linha(`Comissão (${simPct(s.comissao_pct, 1)})`, '− ' + planoMoeda(s.comissao))}
          ${linha('Lucro antes do IR', planoMoeda(s.lucro), 'venda − comissão − pago até a venda')}
          ${linha(`IR (${simPct(s.ir_pct, 1)} do lucro)`, '− ' + planoMoeda(s.ir))}
          ${linha('Fica com você', planoMoeda(s.liquido), 'igual ao pago reajustado')}
        </div>
        ${s.pagamentos_previstos ? `<p class="rz-desc">Inclui ${s.pagamentos_previstos} pagamento${s.pagamentos_previstos === 1 ? '' : 's'} ainda previsto${s.pagamentos_previstos === 1 ? '' : 's'} até ${planoMes(s.mes_venda)}${s.referencia !== 'fixo' && s.ultimo_indice ? ` e o índice projetado depois de ${planoMes(s.ultimo_indice)} (média de 12 meses)` : ''}.</p>` : ''}
        ${p ? `<h3 style="font-size:var(--fs-corpo,14px);margin:12px 0 2px">Se vender por ${planoMoeda(p.valor)}</h3><div class="rz-list">
          ${linha('Fica com você', planoMoeda(p.liquido), `venda − comissão − IR de ${planoMoeda(p.ir)}`)}
          ${linha('Lucro líquido sobre o pago', planoMoeda(p.lucro_liquido))}
          ${linha('Rentabilidade equivalente', simPct(p.rentabilidade_am_pct, 2) + ' ao mês')}
          ${linha(p.acima_referencia >= 0 ? `Acima ${escapeHtml(ref.de)}` : `Abaixo ${escapeHtml(ref.de)}`, planoMoeda(Math.abs(p.acima_referencia)))}
        </div>` : ''}
        <p class="rz-desc">Estimativa: IR sobre venda − comissão − pago, sem fatores de redução nem isenções de pessoa física.</p>`;
}
async function abrirSimulacaoVendaAtivo(a) {
    if (typeof window.abrirSheetForm !== 'function') return;
    let r;
    try { r = await simBuscar(a); } catch (e) { mostrarToast(e?.message || 'Não foi possível simular.', 'erro'); return; }
    if (!r?.simulacao) { mostrarToast('Sem plano para simular.', 'aviso'); return; }
    if (!simVenda.mes_venda && r.simulacao.mes_venda) simVenda.mes_venda = String(r.simulacao.mes_venda).slice(0, 10);
    const op = (lista, v) => lista.map(([c, t]) => `<option value="${c}"${String(c) === String(v) ? ' selected' : ''}>${escapeHtml(t)}</option>`).join('');
    window.abrirSheetForm({ titulo: 'Simulação de venda', sub: a.nome_exibicao, semRodape: true,
        corpo: (el) => {
            el.innerHTML = `
              <div class="rz-f"><label for="sim-ref">Reajustar o valor pago por</label><select id="sim-ref" data-sim="referencia">${op(SIM_REF, simVenda.referencia)}</select></div>
              <div class="rz-kv" style="margin-top:0">
                <div class="rz-f" id="sim-c-spread"><label for="sim-spread">Somar ao índice (% ao mês)</label><input type="number" inputmode="decimal" step="0.05" id="sim-spread" data-sim="spread_am" value="${simVenda.spread_am}"></div>
                <div class="rz-f" id="sim-c-fixo"><label for="sim-fixo">Taxa fixa (% ao mês)</label><input type="number" inputmode="decimal" step="0.05" id="sim-fixo" data-sim="taxa_fixa_am" value="${simVenda.taxa_fixa_am}"></div>
                <div class="rz-f"><label for="sim-mes">Data da venda</label><input type="date" id="sim-mes" data-sim="mes_venda" value="${simVenda.mes_venda}"></div>
                <div class="rz-f"><label for="sim-com">Comissão na venda (%)</label><input type="number" inputmode="decimal" step="0.5" min="0" max="99" id="sim-com" data-sim="comissao_pct" value="${simVenda.comissao_pct}"></div>
                <div class="rz-f"><label for="sim-ir">IR sobre o lucro (%)</label><input type="number" inputmode="decimal" step="0.5" min="0" max="99" id="sim-ir" data-sim="ir_pct" value="${simVenda.ir_pct}"></div>
                <div class="rz-f"><label for="sim-preco">E se vender por (R$)</label><input type="number" inputmode="decimal" step="1000" min="0" id="sim-preco" data-sim="preco" value="${simVenda.preco}"></div>
              </div>
              <div id="sim-res">${simResultadoHtml(r)}</div>
              <button type="button" class="rz-btn rz-btn-2 rz-wide" data-sim-xlsx style="margin-top:10px"><i data-lucide="download"></i> Exportar para Excel (mês a mês)</button>`;
            const campos = () => { el.querySelector('#sim-c-spread').style.display = simVenda.referencia === 'fixo' ? 'none' : ''; el.querySelector('#sim-c-fixo').style.display = simVenda.referencia !== 'fixo' ? 'none' : ''; };
            campos();
            let tmr = null;
            el.addEventListener('input', (ev) => {
                const k = ev.target.dataset.sim; if (!k) return;
                simVenda[k] = ev.target.value;
                campos();
                clearTimeout(tmr);
                tmr = setTimeout(async () => {
                    try { el.querySelector('#sim-res').innerHTML = simResultadoHtml(await simBuscar(a)); }
                    catch (e) { el.querySelector('#sim-res').innerHTML = `<p class="rz-desc">${escapeHtml(e?.message || 'Não foi possível simular.')}</p>`; }
                }, 450);
            });
            el.querySelector('[data-sim-xlsx]').onclick = () => exportarSimulacaoVendaAtivo(a);
            refrescarIcones();
        } });
}
// Excel: Resumo, Mês a mês (saída, pago acumulado, taxa e saldo reajustado) e Premissas
async function exportarSimulacaoVendaAtivo(a) {
    try { await carregarBiblioteca('xlsx'); } catch (e) { mostrarToast(e.message, 'erro'); return; }
    let r;
    try { r = await simBuscar(a); } catch (e) { mostrarToast(e?.message || 'Não foi possível simular.', 'erro'); return; }
    const s = r?.simulacao; if (!s) { mostrarToast('Sem plano para exportar.', 'aviso'); return; }
    const ref = simRefTexto(simDados());
    const resumo = [
        ['Simulação de venda', s.ativo_nome], [],
        ['Mês da venda', planoMes(s.mes_venda)], ['Reajuste do valor pago', ref.nome],
        ['Comissão na venda (%)', Number(s.comissao_pct)], ['IR sobre o lucro (%)', Number(s.ir_pct)], [],
        ['Pago até a venda (R$)', Number(s.pago)], ['Pago reajustado (R$)', Number(s.pago_reajustado)],
        ['Preço mínimo de venda (R$)', Number(s.preco_minimo)], ['Comissão (R$)', Number(s.comissao)], ['Lucro antes do IR (R$)', Number(s.lucro)],
        ['IR (R$)', Number(s.ir)], ['Fica com você (R$)', Number(s.liquido)],
    ];
    if (s.preco) resumo.push([], ['Se vender por (R$)', Number(s.preco.valor)], ['Fica com você (R$)', Number(s.preco.liquido)], ['Lucro líquido sobre o pago (R$)', Number(s.preco.lucro_liquido)],
        ['Rentabilidade equivalente (% ao mês)', Number(s.preco.rentabilidade_am_pct)], [`Diferença para ${ref.nome} (R$)`, Number(s.preco.acima_referencia)]);
    const meses = [['Mês', 'Saída no mês (R$)', 'Pago acumulado (R$)', 'Taxa do mês (%)', 'Saldo reajustado (R$)', 'Índice']]
        .concat((s.meses || []).map(m => { const [y, mm] = String(m.mes).split('-').map(Number); return [new Date(Date.UTC(y, mm - 1, 1)), Number(m.saida), Number(m.pago_acumulado), Number(m.taxa_pct), Number(m.saldo_reajustado), s.referencia === 'fixo' ? 'taxa fixa' : (m.projecao ? 'projetado' : 'publicado')]; }));
    const premissas = [['Premissas'], ['Cada pagamento é reajustado do mês seguinte ao pagamento até o mês da venda.'],
        ['Pagamentos ainda previstos entram pelo valor do plano no mês do vencimento.'],
        ['Meses sem índice publicado usam a média dos últimos 12 meses (marcados como "projetado").'],
        ['Preço mínimo: venda − comissão − IR = pago reajustado; IR = % do lucro (venda − comissão − pago), sem fatores de redução nem isenções.'],
        [], ['Gerado em', new Date().toLocaleString('pt-BR')], ['Raiz Patrimônio']];
    const wb = XLSX.utils.book_new();
    const w1 = XLSX.utils.aoa_to_sheet(resumo); w1['!cols'] = [{ wch: 38 }, { wch: 22 }];
    Object.keys(w1).forEach(c => { if (c[0] === 'B' && typeof w1[c]?.v === 'number' && !/%/.test(w1['A' + c.slice(1)]?.v || '')) w1[c].z = '#,##0.00'; });
    const w2 = XLSX.utils.aoa_to_sheet(meses, { cellDates: true }); w2['!cols'] = [{ wch: 10 }, { wch: 18 }, { wch: 20 }, { wch: 15 }, { wch: 22 }, { wch: 11 }];
    Object.keys(w2).forEach(c => { const col = c.replace(/\d+/g, ''), lin = Number(c.replace(/\D/g, '')); if (!lin || lin === 1) return;
        if (col === 'A') w2[c].z = 'mm/yyyy'; else if (['B', 'C', 'E'].includes(col)) w2[c].z = '#,##0.00'; else if (col === 'D') w2[c].z = '0.0000'; });
    const w3 = XLSX.utils.aoa_to_sheet(premissas); w3['!cols'] = [{ wch: 110 }];
    XLSX.utils.book_append_sheet(wb, w1, 'Resumo'); XLSX.utils.book_append_sheet(wb, w2, 'Mês a mês'); XLSX.utils.book_append_sheet(wb, w3, 'Premissas');
    const nome = 'Simulacao_venda_' + String(s.ativo_nome || 'imovel').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').slice(0, 40)
        + '_' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '.xlsx';
    XLSX.writeFile(wb, nome);
    mostrarToast('Planilha gerada.', 'sucesso');
}
if (typeof window !== 'undefined') window.__rzAdicionarModeloAtivo = abrirAdicionarModeloAtivo;

export function abrirAcoesPropriedade() {
    const a = estado.ativoEmFoco; if (!a) return;
    const fora = a.registro_contabil === 'fora';
    sheetOuAviso({ titulo: 'Propriedade', sub: a.nome_exibicao, acoes: [
        { icone: 'pencil', titulo: 'Editar divisão', codigo: 'imoveis.divisao', sub: 'Sócios e percentuais', aoTocar: () => abrirEditarPropriedadeAtivo() },
        // v1.72.0 (P2 Ficha 3, demanda cad6ec67) — eixo contábil do ativo (cofre_ativos.registro_contabil)
        { icone: fora ? 'plus-circle' : 'ban', titulo: fora ? 'Incluir na contabilidade' : 'Tirar da contabilidade', codigo: 'imoveis.divisao',
          sub: fora ? 'Volta ao pacote do contador' : 'Não vai ao contador',
          aoTocar: () => alternarRegistroContabilAtivo() },
    ] });
}

// v1.72.0 (P2 Ficha 3, demanda cad6ec67) — alterna o eixo contábil do ativo.
// "fora" = patrimônio fora da PJ (pessoa física, sócio externo): continua no
// Raiz para controle e distribuição, mas fn_fechamento_calcular_contabil
// deixa de levar recebimentos e lançamentos dele ao pacote do contador.
// Pacotes já gerados não mudam (snapshot imutável).
async function alternarRegistroContabilAtivo() {
    const a = estado.ativoEmFoco; if (!a) return;
    const novo = a.registro_contabil === 'fora' ? 'empresa' : 'fora';
    try {
        await api.atualizarAtivo(a.id, { registro_contabil: novo });
        a.registro_contabil = novo;
        emitirEscrita('ativo', { id: a.id, acao: 'registro_contabil' });
        mostrarToast(novo === 'fora' ? 'Ativo fora da contabilidade da empresa' : 'Ativo de volta à contabilidade da empresa', 'sucesso');
        // v1.111.0 (demanda 4a28ad50, D5) — incluiu com o "Envio ao contador" desligado: permite, mas avisa que não vai ao pacote
        if (novo === 'empresa') {
            try {
                const { data: rot } = await api.dbAuth.rpc('fn_rotinas_empresa_listar', { p_cliente_id: estado.clienteId });
                const envio = (rot || []).find(r => r.codigo === 'envio_contador');
                if (envio && !envio.ligada) setTimeout(() => mostrarToast('Ligue o Envio ao contador em Rotinas', 'info'), 1800);
            } catch (_) { /* aviso é só ajuda */ }
        }
        await montarPropriedadeAtivo(a);
    } catch (err) {
        mostrarToast('Não consegui alterar: ' + (err.message || err), 'erro');
    }
}

// v1.72.0 — linha de leitura no fim do card Propriedade; incluir ou tirar da contabilidade fica no ⋮ do card (UXR-49)
function registroContabilLinhaHtml(a) {
    const fora = a.registro_contabil === 'fora';
    return `<div class="rz-row">
            <div class="rz-ic${fora ? ' rz-neu' : ''}"><i data-lucide="${fora ? 'ban' : 'landmark'}"></i></div>
            <div class="rz-tx"><b>Contabilidade da empresa</b><span>${fora ? 'Fora — não vai ao pacote do contador' : 'Entra no pacote do contador'}</span></div>
            <div class="rz-rt"><span class="rz-st rz-${fora ? 'neu' : 'ok'}">${fora ? 'Fora' : 'Entra'}</span></div>
        </div>`;
}
if (typeof window !== 'undefined') window.__rzAcoesPropriedade = () => abrirAcoesPropriedade();

// ⋮ do card "Dados do ativo" (UXR-49): editar endereço, valores e os campos do tipo
export function abrirAcoesDadosAtivo() {
    const a = estado.ativoEmFoco; if (!a) return;
    const imovel = ehCategoriaImovel(a.tipo_ativo);
    sheetOuAviso({ titulo: imovel ? 'Dados do imóvel' : 'Dados do ativo', sub: a.nome_exibicao, acoes: [
        { icone: 'pencil', titulo: 'Editar dados', codigo: 'cofre.editar', sub: imovel ? 'Endereço, valores e uso' : 'Campos deste tipo',
          aoTocar: () => { faTrocarAba('resumo'); alternarEditarAtivo(); } },
    ] });
}
if (typeof window !== 'undefined') window.__rzAcoesDadosAtivo = () => abrirAcoesDadosAtivo();
// v1.67.0 (demanda c0d255e3, retorno do piloto — "no botão de cadastro
// novo... deixe claro que ele pode adicionar um documento-IA ou cadastrar
// via tela") — "Carregar documento" entra como 1ª opção, igual ao "+" da
// aba Ativos (case 'abrir-acoes-ativos', cofre-app.js) e ao chip Anexos
// deste mesmo ativo (abrirAcoesAnexos() abaixo): documento com IA já
// preenche os itens de controle sozinho (mesma chamada,
// window.__rzUploadAtivo?.(true)) — antes, essa opção só existia no chip
// Anexos, sem nenhuma pista aqui em Itens de controle.
export function abrirAcoesControlesAtivo() {
    const a = estado.ativoEmFoco; if (!a) return;
    sheetOuAviso({ titulo: 'Itens de controle', sub: a.nome_exibicao, acoes: [
        { icone: 'sparkles', tipo: 'ia', titulo: 'Carregar documento', codigo: 'cofre.analisar_ia', sub: 'A IA preenche os itens', aoTocar: () => window.__rzUploadAtivo?.(true) },
        { icone: 'plus', titulo: 'Novo item de controle', codigo: 'cofre.controles.criar', sub: 'Seguro, tributo, vistoria', aoTocar: () => window.__rzAbrirFormControle?.() },
        { icone: 'package', titulo: 'Programas', codigo: 'programas.ver', sub: 'Pacotes prontos de itens', aoTocar: () => abrirProgramasDoAtivo() }, // v1.110.0
    ] });
}
// v1.110.0 (fatia 4) — a lista de programas mora em cofre-controles.js (window.__rzAbrirProgramas); abre no chip Controles
function abrirProgramasDoAtivo() {
    if (typeof window.__rzAbrirProgramas !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    if (typeof faTrocarAba === 'function') faTrocarAba('controles');
    window.__rzAbrirProgramas();
}

// ============================================================================
// v1.92.0 — CHIP FINANCEIRO DO ATIVO (F13 4c etapas 3 e 4). Balanço pendente no topo (⋮ com o balanço completo),
// contas e extraordinárias do ativo pessoa, a visão por competência (rzFinCompetencias, a mesma do contrato) e os
// indicadores do ano no fim. Lê fn_balanco_pessoas e fn_retiradas_extraordinarias; o resto vem do Financeiro.
// ============================================================================
let movAtivoId = null;
const MOV_NATUREZA = { distribuicao: 'distribuição', reembolso: 'reembolso', adiantamento: 'adiantamento', rateio: 'rateio', extraordinaria: 'retirada extraordinária' };
const movEsc = (t) => escapeHtml(String(t ?? ''));

export async function montarMovimentoAtivo(a) {
    const corpo = document.getElementById('fa-movimento-corpo');
    if (!corpo || !a) return;
    movAtivoId = a.id;
    const pessoaId = a.entidade_origem_tipo === 'pessoa' ? a.entidade_origem_id : null;
    // v1.172.0 (E) — o card Financeiro do ativo ganha o botão "Registrar movimento"; (D) conta de investimento: olhar do investimento
    const contaInv = ehContaInvestimento(a);
    corpo.innerHTML = `<div id="fa-mov-plano"></div><div id="fa-mov-topo">${rzSk('linhas', 2)}</div>
        <div class="rz-card" id="fa-mov-card"><div id="fa-mov-comp"></div><button type="button" class="rz-add" data-fa-mov-registrar><svg data-lucide="plus"></svg>Registrar movimento</button></div>
        ${contaInv ? '<div class="rz-card" id="fa-card-indicadores"></div>' : ''}`;
    corpo.querySelector('[data-fa-mov-registrar]')?.addEventListener('click', () => import('./financeiro.js').then(m => m.rzRegistrarMovimento({ ativoId: a.id })));
    refrescarIcones();
    montarPlanoFinanceiroAtivo(a); // v1.132.0 — situação do plano de pagamento do imóvel em construção (dem 83968339)
    if (contaInv) import('./investimentos.js').then(m => m.montarIndicadoresConta(a, 'fa-mov-comp', 'fa-card-indicadores')).catch(e => console.warn('[cofre-ativos] indicadores:', e?.message || e));
    if (typeof window.rzFinCompetencias === 'function') window.rzFinCompetencias('fa-mov-comp', contaInv ? { ativoId: a.id, pessoaId, nome: a.nome_exibicao, investimento: true } : { ativoId: a.id, pessoaId, nome: a.nome_exibicao });
    else document.getElementById('fa-mov-comp').innerHTML = `<p class="rz-desc">O financeiro do ativo abre só dentro do app principal.</p>`;
    try {
        const db = api.dbAuth, cli = estado.clienteId, hoje = new Date().toISOString().slice(0, 10);
        const ok = (r, nome) => { if (r?.error) throw new Error(`${nome}: ${r.error.message || r.error}`); return r?.data || []; };
        const [rB, rX, rC] = await Promise.all([
            db.rpc('fn_balanco_pessoas', { p_cliente_id: cli, p_ate: hoje, p_ativo_id: pessoaId ? null : a.id }),
            pessoaId ? db.rpc('fn_retiradas_extraordinarias', { p_cliente_id: cli, p_pessoa_id: pessoaId, p_de: `${hoje.slice(0, 4)}-01-01`, p_ate: hoje }) : Promise.resolve({ data: [] }),
            pessoaId ? db.from('conta_controle').select('id, nome, tipo, final_identificador, situacao, dia_vencimento, cartao_principal_id').eq('cliente_id', cli).eq('titular_tipo', 'pessoa').eq('pessoa_id', pessoaId) : Promise.resolve({ data: [] }),
        ]);
        if (movAtivoId !== a.id) return;
        const bal = ok(rB, 'balanço').filter(l => Math.abs(Number(l.valor || 0)) > 0.004 && (!pessoaId || l.pessoa_id === pessoaId));
        const contas = ok(rC, 'contas');
        // v1.103.0 — cartão adicional: total das compras dele na última fatura do principal
        const resumoAd = {};
        if (contas.some(c => c.cartao_principal_id)) {
            try {
                const { data } = await db.rpc('fn_fatura_listar', { p_cliente_id: cli });
                for (const f of (data?.dados || [])) for (const ad of (f.adicionais || []))
                    if (!resumoAd[ad.id]) resumoAd[ad.id] = { principal: f.cartao_nome, competencia: f.competencia, soma: Number(ad.soma || 0), qtd: Number(ad.qtd || 0) };
            } catch (e) { console.warn('[cofre-ativos] faturas do adicional:', e?.message || e); }
            if (movAtivoId !== a.id) return;
        }
        movDesenharTopo(a, pessoaId, bal, ok(rX, 'extraordinárias'), contas, resumoAd);
    } catch (err) {
        console.warn('[cofre-ativos] financeiro do ativo falhou:', err?.message || err);
        const t = document.getElementById('fa-mov-topo');
        if (t) t.innerHTML = `<div class="rz-card"><p class="rz-desc" style="color:var(--danger)">Não consegui ler o balanço agora.<br><small>${movEsc(err?.message || err)}</small></p></div>`;
    }
}

function movDesenharTopo(a, pessoaId, bal, ex, contas, resumoAd = {}) {
    const t = document.getElementById('fa-mov-topo'); if (!t) return;
    const fmt = fmtMoedaAtivo, nomeAtivo = a.nome_exibicao || 'Pessoa';
    const pn = (x) => String(x || '').split(' ')[0]; // primeiro nome: a frase cabe na linha
    // v1.136.0 — no ativo (não pessoa), o rateio entre duas pessoas vem do banco nos dois lados (+ quem tem a receber, − quem
    // deve). Mostra como o Balanço › Grupos: uma linha por pessoa com "a receber" ou "deve"; o total em aberto soma o rateio
    // uma vez (o lado a receber). As linhas com a empresa seguem na frase "X deve à Empresa".
    const ehRateio = (l) => !pessoaId && l.contraparte_tipo === 'pessoa';
    const total = bal.reduce((s, l) => s + (ehRateio(l) ? Math.max(Number(l.valor || 0), 0) : Math.abs(Number(l.valor || 0))), 0);
    // v1.139.0 (Nicola 20/10 22:02, sugestão do Splitwise) — saldo partido: rótulo pequeno em cima, valor embaixo (.rz-saldo)
    const saldoPartido = (v) => v > 0 ? `<span class="rz-saldo rz-run"><small>a receber</small><b>${movEsc(fmt(v))}</b></span>` : `<span class="rz-saldo rz-warn"><small>deve</small><b>${movEsc(fmt(-v))}</b></span>`;
    const linhaRateio = (l, i) => {
        const v = Number(l.valor || 0);
        return `<div class="rz-row rz-link" role="button" tabindex="0" data-mov-bal="${i}">
            <div class="rz-ic"><i data-lucide="user"></i></div>
            <div class="rz-tx"><b>${movEsc(l.nome || nomeAtivo)}</b><span>rateio com ${movEsc(pn(l.contraparte_nome))}</span></div>
            <div class="rz-rt">${saldoPartido(v)}</div></div>`; // v1.139.0 — saldo partido, igual ao Balanço do Financeiro
    };
    const linha = (l, i) => {
        if (ehRateio(l)) return linhaRateio(l, i);
        const v = Number(l.valor || 0), quem = pn(l.nome || nomeAtivo), contra = l.contraparte_tipo === 'caixa' ? 'Empresa' : pn(l.contraparte_nome);
        const frase = v > 0 ? `${contra} deve a ${quem}` : `${quem} deve ${l.contraparte_tipo === 'caixa' ? 'à' : 'a'} ${contra}`;
        return `<div class="rz-row rz-link" role="button" tabindex="0" data-mov-bal="${i}">
            <div class="rz-ic${v > 0 ? '' : ' rz-neu'}"><i data-lucide="${v > 0 ? 'arrow-down-left' : 'arrow-up-right'}"></i></div>
            <div class="rz-tx"><b>${movEsc(frase)}</b><span>${movEsc(MOV_NATUREZA[l.natureza] || l.natureza)}</span></div>
            <div class="rz-rt"><b>${fmt(Math.abs(v))}</b><small style="display:block;text-align:right;color:var(--pine)">Quitar ›</small></div></div>`;
    };
    const cardBal = `<div class="rz-card rz-list"><div class="rz-card-h" style="padding-top:10px;margin-bottom:0"><h3>Balanço pendente</h3><span class="rz-sub">${bal.length ? fmt(total) + ' em aberto' : 'nada em aberto'}</span><button type="button" class="rz-more" data-action="fa-acoes-financeiro" aria-label="Ações do financeiro"><i data-lucide="ellipsis-vertical"></i></button></div>` +
        (bal.length ? bal.map(linha).join('') : `<p class="rz-desc" style="margin:4px 14px 10px">${pessoaId ? 'Nada em aberto com ' + movEsc(nomeAtivo) : 'Nada em aberto ligado a este ativo'}.</p>`) + '</div>';
    const cardContas = contas.length ? `<div class="rz-card rz-list"><div class="rz-card-h" style="padding-top:10px;margin-bottom:0"><h3>Contas e cartões</h3><span class="rz-sub">${contas.length}</span></div>` +
        contas.map(c => { const cartao = c.tipo === 'cartao_credito'; const r = c.cartao_principal_id ? resumoAd[c.id] : null;
            const mes = r?.competencia ? new Date(r.competencia + 'T00:00:00').toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }).replace('.', '') : '';
            const sub = c.cartao_principal_id ? `Adicional${r?.principal ? ' do ' + r.principal : ''}${c.dia_vencimento ? ' · vence dia ' + c.dia_vencimento : ''}` // v1.103.0
                : cartao ? `Cartão de crédito${c.dia_vencimento ? ' · vence dia ' + c.dia_vencimento : ''}` : 'Conta';
            return `<div class="rz-row"><div class="rz-ic"><i data-lucide="${cartao ? 'credit-card' : 'landmark'}"></i></div>
                <div class="rz-tx"><b>${movEsc(c.nome)}${c.final_identificador ? ' ··' + movEsc(c.final_identificador) : ''}</b><span>${movEsc(sub)}${c.situacao !== 'ativa' ? ' · encerrada' : ''}</span></div>${r ? `<div class="rz-rt"><b>${fmt(r.soma)}</b><small style="display:block;text-align:right;color:var(--muted)">fatura ${movEsc(mes)}</small></div>` : ''}</div>`; }).join('') + '</div>' : '';
    const cardExtra = ex.length ? `<div class="rz-card"><div class="rz-card-h"><h3>Retiradas extraordinárias</h3><span class="rz-sub">não abatem o saldo a retirar</span></div>
        <div class="rz-kv"><div><small>No ano</small><b>${fmt(ex[0].total_ano)}</b></div><div><small>Acumulado</small><b>${fmt(ex[0].total_acumulado)}</b></div><div><small>Retiradas no ano</small><b>${ex.length}</b></div></div>
        <div class="rz-list" style="margin-top:8px"><div class="rz-row rz-link" role="button" tabindex="0" data-mov-relret><div class="rz-ic"><i data-lucide="file-text"></i></div><div class="rz-tx"><b>Ver relatório</b><span>Retiradas extraordinárias de ${movEsc(nomeAtivo)}</span></div><i data-lucide="chevron-right" class="rz-chev"></i></div></div></div>` : ''; // v1.93.0 — F13.8
    t.innerHTML = cardBal + cardContas + cardExtra;
    t.querySelectorAll('[data-mov-bal]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); movQuitar(a, bal[Number(b.dataset.movBal)]); }));
    t.querySelector('[data-mov-relret]')?.addEventListener('click', () => { if (typeof window.abrirRelatorioExecutivo === 'function') window.abrirRelatorioExecutivo('retiradas', { pessoaId, pessoaNome: nomeAtivo }); });
    refrescarIcones();
}

function movQuitar(a, l) {
    if (!l) return;
    if (typeof window.balancoQuitar !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    window.balancoQuitar({ pessoaId: l.pessoa_id, nome: l.nome || a.nome_exibicao, chave: l.pessoa_id },
        { contraparteTipo: l.contraparte_tipo, contraparteId: l.contraparte_id || null, contraparteNome: l.contraparte_nome || 'Empresa', natureza: l.natureza, valor: Number(l.valor || 0), ultimo: l.ultimo_movimento });
}
function movAbrirBalanco() {
    if (typeof window.switchTab !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    window.switchTab('tab-socios');
    if (typeof window.balancoVista === 'function') setTimeout(() => window.balancoVista('pessoas'), 60);
}

// v1.92.0 — Ocupação (antes no grid da Performance): dias alugado e vago e a taxa, por ano ou somando todos os anos
// desde o primeiro contrato. Só aparece para ativo que tem a medida (fn_performance_ativo devolve nulo nos outros).
async function montarOcupacaoAtivo(a) { // v1.95.0 — a ocupação foi para o card Usos (desenharUsosAno); este card fica escondido
    document.getElementById('fa-card-ocupacao')?.classList.add('hidden');
}

export function abrirAcoesFinanceiroAtivo() {
    const a = estado.ativoEmFoco; if (!a) return;
    sheetOuAviso({ titulo: 'Financeiro', sub: a.nome_exibicao, acoes: [
        { icone: 'scale', titulo: 'Ver o balanço completo', codigo: 'repasses.ver', sub: 'Pessoas e quitações', aoTocar: () => movAbrirBalanco() }, // v1.92.0
        { icone: 'plus', titulo: 'Novo lançamento', codigo: 'saidas.registrar', sub: 'Saída ligada a este ativo', aoTocar: () => abrirNovoLancamentoDoAtivo() },
        { icone: 'wallet', titulo: 'Ver no Financeiro', codigo: 'mensal.ver', sub: 'Todas as saídas deste ativo', aoTocar: () => abrirSaidasDoAtivo() },
    ] });
}
export function abrirAcoesAnexos() {
    const a = estado.ativoEmFoco; if (!a) return;
    sheetOuAviso({ titulo: 'Anexos', sub: a.nome_exibicao, acoes: [
        { icone: 'sparkles', titulo: 'Documento com IA', codigo: 'cofre.analisar_ia', sub: 'Matrícula, IPTU, apólice', tipo: 'ia', aoTocar: () => window.__rzUploadAtivo?.(true) },
        { icone: 'upload', titulo: 'Upload simples', codigo: 'cofre.upload', sub: 'Só guarda o arquivo', aoTocar: () => window.__rzUploadAtivo?.(false) },
        { icone: 'camera', titulo: 'Adicionar fotos', codigo: 'cofre.editar', aoTocar: () => { faTrocarSegArquivos('fotos'); document.getElementById('fa-foto-input')?.click(); } },
    ] });
}
export function abrirAcoesContratosAtivo() {
    const a = estado.ativoEmFoco; if (!a) return;
    sheetOuAviso({ titulo: 'Contratos', sub: a.nome_exibicao, acoes: [
        { icone: 'plus', titulo: 'Adicionar uso', codigo: 'ativos.usos.iniciar', sub: 'Aluguel, temporada…', aoTocar: () => abrirAdicionarModeloAtivo() }, // v1.88.0 (F25c); v1.97.0 usos sem contrato
        { icone: 'tags', titulo: 'Ativar tabela de venda', codigo: 'comercial.precos', sub: 'Raiz Comercial', aoTocar: () => import('./comercial-tabelas.js').then(m => m.abrirAtivarTabelas(a)) }, // v1.165.0
    ] });
}

export function abrirNovoLancamentoDoAtivo() {
    const a = estado.ativoEmFoco;
    if (!a) return;
    if (typeof window.switchTab === 'function' && typeof window.abrirNovaDespesa === 'function') {
        window.switchTab('tab-saidas');
        window.abrirNovaDespesa(a.id);
    } else {
        mostrarToast('Abra pelo app principal.', 'erro');
    }
}

export function abrirSaidasDoAtivo() {
    const a = estado.ativoEmFoco;
    if (!a) return;
    if (typeof window.switchTab === 'function' && typeof window.abrirSaidasFiltradasPorAtivo === 'function') {
        window.switchTab('tab-saidas');
        window.abrirSaidasFiltradasPorAtivo(a.id, a.nome_exibicao);
    } else {
        mostrarToast('Abra pelo app principal.', 'erro');
    }
}

// ============================================================================
// PROPRIEDADE ("todos os ativos devem ter a definição da propriedade
// com % de sócio na tabela correspondente"). propriedade_ativo é a
// ÚNICA fonte (leitura via fn_propriedade_do_ativo, escrita via
// substituir_propriedade_ativo) — desde v1.13.0, dado de
// propriedade_imovel já migrado e centralizado, chip nunca mais toca
// na tabela antiga. Editor é um modal dinâmico (modalGenerico,
// cofre-ui.js), estado das linhas em memória só enquanto está aberto
// (mesmo espírito do sociosAdicionais do formulário de imóvel).
// ============================================================================
let propriedadeLinhasEmEdicao = [];
let propriedadePessoasCache = null; // null = ainda não carregado
// Pessoa criada, editada ou excluída em outra tela muda a lista de sócios: descarta a guardada (dem a4935151).
// A guarda evita registrar o ouvinte duas vezes se o módulo for avaliado de novo.
if (!window.__rzOuvintePessoaAtivos) {
    window.__rzOuvintePessoaAtivos = true;
    aoEscrever('pessoa', () => { propriedadePessoasCache = null; });
}
// v1.13.0 (02/09/2026) — o MESMO editor (linhas + soma) agora é usado em
// 2 lugares: o popup de "Editar divisão" do chip Propriedade (ids
// pe-linhas/pe-soma, dentro do modal-generico) E embutido no formulário
// de Novo Ativo (ids naf-pe-linhas/naf-pe-soma, pedido explícito:
// "durante a criação de um novo ativo, seguir a mesma regra e
// funcionalidade de um novo imóvel antigamente"). Como o formulário de
// Novo Ativo é Tipo A (estático no DOM, sempre presente) e o
// modal-generico também fica no DOM mesmo escondido, os 2 containers
// #pe-linhas/#naf-pe-linhas coexistem — por isso o alvo é uma variável,
// nunca um id fixo, pra não colidir.
let propriedadeEditorAlvo = { linhas: 'pe-linhas', soma: 'pe-soma' };

async function montarPropriedadeAtivo(a) {
    const lista = document.getElementById('fa-propriedade-lista');
    if (!lista) return;
    lista.innerHTML = rzSk('linhas', 2);

    const linhas = await api.buscarPropriedadeDoAtivo(a.id);

    if (!linhas.length) {
        lista.innerHTML = `<div class="rz-empty"><div class="rz-ic"><i data-lucide="users"></i></div><p>Sem divisão de propriedade ainda.</p></div>` + registroContabilLinhaHtml(a);
        refrescarIcones();
        return;
    }

    // v1.16.0 (02/09/2026, pedido explícito: "as partes devem ser
    // vários chips... este padrão pode ser o do chip do sistema das
    // demais telas") — visual de pill/chip igual ao Partes do item de
    // controle (cofre-controles.js), não mais bloco de linha. Só o
    // DISPLAY mudou — o editor continua com % (aqui é rateio de
    // propriedade, diferente de item de controle que não tem %).
    // v1.17.0 (fatia 3, REGRAS §9/§11) — de pills pra .rz-row (sócio à
    // esquerda, % em destaque à direita), mesmo item de lista do resto da
    // ficha. Pills ficam só pra filtro/sub-navegação (REGRAS §8).
    // v1.108.0 (fatia 3c, Nicola 14/10 23:22: "o sócio não permite clicar e editar") — sócio tocável, com ⋮ (Editar divisão)
    lista.innerHTML = linhas.map(l => `
        <div class="rz-row rz-link" role="button" tabindex="0" data-prop-editar>
            <div class="rz-ic"><i data-lucide="${l.nome_pessoa ? 'user' : 'user-round'}"></i></div>
            <div class="rz-tx"><b>${escapeHtml(l.nome_pessoa || l.nome_externo || 'Sem nome')}</b><span>${l.nome_pessoa ? 'Sócio' : 'Parte · proprietário externo'}</span></div>
            <div class="rz-rt"><b style="color:var(--sprout)">${Number(l.percentual)}%</b></div>
        </div>`).join('') + registroContabilLinhaHtml(a); // v1.72.0 (P2 Ficha 3)
    // a linha do sócio leva direto ao editor da divisão; as ações do card ficam no ⋮ do cabeçalho (UXR-49)
    lista.querySelectorAll('[data-prop-editar]').forEach(el => {
        el.addEventListener('click', () => abrirEditarPropriedadeAtivo());
        el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrirEditarPropriedadeAtivo(); } });
    });
    refrescarIcones();
}

function propriedadeSomaAtual() {
    return propriedadeLinhasEmEdicao.reduce((s, l) => s + (parseFloat(l.percentual) || 0), 0);
}

function propriedadeLinhaHtml(l, idx) {
    const ehInterno = l.tipo_proprietario === 'socio_interno';
    const optsPessoas = (propriedadePessoasCache || []).map(p =>
        `<option value="${p.id}" ${ehInterno && l.pessoa_id === p.id ? 'selected' : ''}>${escapeHtml(p.nome)}</option>`).join('');
    // v1.42.0 (16/09/2026) — hex solto em style="" (#cbd5e1, #f8fafc)
    // trocado por tokens (var(--line), var(--r-ctl)) — achado no mesmo
    // teste real que pediu a conversão pra .rz-f do resto do form
    // (DS §6: "nunca hex em style=''"). Layout continua em LINHA
    // horizontal (3 controles + botão remover) — não cabe na gramática
    // .rz-f (vertical, label acima do campo), por isso o estilo é
    // replicado nos tokens em vez de usar a classe.
    const estiloCampo = 'width:100%;height:38px;padding:0 8px;border:1.5px solid var(--line);border-radius:var(--r-ctl);font-size:var(--fs-sec,12.5px);background:#fff;color:var(--ink)';
    return `
        <div class="flex gap-2 items-start" data-propriedade-linha="${idx}">
            <div class="flex-1 space-y-1">
                <select onchange="window.__peMudarTipo(${idx}, this.value)" style="${estiloCampo}">
                    <option value="socio_interno" ${ehInterno ? 'selected' : ''}>Sócio interno</option>
                    <option value="terceiro_externo" ${!ehInterno ? 'selected' : ''}>Outro (nome livre)</option>
                </select>
                ${ehInterno
                    ? `<select onchange="window.__peMudarPessoa(${idx}, this.value)" style="${estiloCampo}"><option value="">— selecionar —</option>${optsPessoas}</select>`
                    : `<input type="text" value="${escapeHtml(l.nome_externo || '')}" oninput="window.__peMudarNomeExterno(${idx}, this.value)" placeholder="Nome" style="${estiloCampo}">`}
            </div>
            <input type="number" step="0.01" value="${l.percentual ?? ''}" oninput="window.__peMudarPercentual(${idx}, this.value)" style="${estiloCampo};width:70px" placeholder="%">
            <button onclick="window.__peRemoverLinha(${idx})" style="background:transparent;border:none;color:var(--danger);flex:none;padding:6px 0;"><i data-lucide="x" style="width:16px;height:16px"></i></button>
        </div>`;
}

function renderPropriedadeEditor() {
    const container = document.getElementById(propriedadeEditorAlvo.linhas);
    if (!container) return;
    container.innerHTML = propriedadeLinhasEmEdicao.map((l, i) => propriedadeLinhaHtml(l, i)).join('');
    const soma = propriedadeSomaAtual();
    const somaEl = document.getElementById(propriedadeEditorAlvo.soma);
    if (somaEl) {
        somaEl.textContent = soma + '%';
        somaEl.style.color = soma === 100 ? 'var(--success)' : 'var(--danger)';
    }
    refrescarIcones();
}

// Funções ponte pro editor (chamadas via onchange/oninput inline, já que
// o container é reconstruído via innerHTML — mesmo padrão já usado nos
// popups Tipo B do App). Expostas em window de propósito.
window.__peMudarTipo = (idx, valor) => {
    propriedadeLinhasEmEdicao[idx].tipo_proprietario = valor;
    if (valor === 'socio_interno') { propriedadeLinhasEmEdicao[idx].nome_externo = null; }
    else { propriedadeLinhasEmEdicao[idx].pessoa_id = null; }
    renderPropriedadeEditor();
};
window.__peMudarPessoa = (idx, pessoaId) => {
    propriedadeLinhasEmEdicao[idx].pessoa_id = pessoaId || null;
};
window.__peMudarNomeExterno = (idx, valor) => {
    propriedadeLinhasEmEdicao[idx].nome_externo = valor;
};
window.__peMudarPercentual = (idx, valor) => {
    propriedadeLinhasEmEdicao[idx].percentual = valor;
    const soma = propriedadeSomaAtual();
    const somaEl = document.getElementById(propriedadeEditorAlvo.soma);
    if (somaEl) { somaEl.textContent = soma + '%'; somaEl.style.color = soma === 100 ? 'var(--success)' : 'var(--danger)'; }
};
window.__peRemoverLinha = (idx) => {
    propriedadeLinhasEmEdicao.splice(idx, 1);
    renderPropriedadeEditor();
};
window.__peAdicionarLinha = () => {
    propriedadeLinhasEmEdicao.push({ tipo_proprietario: 'socio_interno', pessoa_id: null, nome_externo: null, percentual: '' });
    renderPropriedadeEditor();
};

// Partes que já são proprietário externo em algum ativo ou contrato da empresa: são as opções do editor de divisão.
// Falha de leitura não trava o editor — "Outra parte" pelo nome continua funcionando.
async function partesProprietariasExternas() {
    try {
        const { data, error } = await api.dbAuth.from('partes_papeis').select('parte_id, partes!inner(id, nome, cliente_id)')
            .eq('papel', 'proprietario_externo').eq('partes.cliente_id', estado.clienteId);
        if (error) throw error;
        const vistos = new Map();
        (data || []).forEach(r => { if (r.partes && !vistos.has(r.partes.id)) vistos.set(r.partes.id, { id: r.partes.id, nome: r.partes.nome, sub: 'Parte · proprietário externo' }); });
        return [...vistos.values()].sort((x, y) => x.nome.localeCompare(y.nome, 'pt-BR'));
    } catch (e) {
        console.warn('[cofre-ativos] partesProprietariasExternas', e);
        return [];
    }
}

export async function abrirEditarPropriedadeAtivo() {
    const a = estado.ativoEmFoco;
    if (!a) return;

    propriedadeEditorAlvo = { linhas: 'pe-linhas', soma: 'pe-soma' };

    if (propriedadePessoasCache === null) {
        propriedadePessoasCache = await api.listarPessoasInternas(estado.clienteId);
    }

    const linhasAtuais = await api.buscarPropriedadeDoAtivo(a.id);
    // v1.76.0 — no app, o editor único de divisão; o formulário abaixo fica só para o cofre.html avulso
    if (typeof window !== 'undefined' && typeof window.abrirSheet === 'function') {
        rzEditarDivisao({
            titulo: 'Divisão de propriedade', sub: a.nome_exibicao || a.nome || '',
            itens: linhasAtuais.map(l => ({ pessoa_id: l.tipo_proprietario === 'socio_interno' ? l.pessoa_id : null,
                parte_id: l.tipo_proprietario === 'socio_interno' ? null : (l.parte_id || null),
                nome_externo: l.tipo_proprietario === 'socio_interno' ? null : l.nome_externo,
                nome: l.nome_pessoa || l.nome_externo || '', percentual: l.percentual })),
            candidatos: (propriedadePessoasCache || []).map(p => ({ id: p.id, nome: p.nome, sub: 'Sócio' })),
            partes: await partesProprietariasExternas(),
            permitirExterno: true, rotuloAdicionar: 'Adicionar dono',
            aoSalvar: async (itens) => {
                await api.salvarPropriedadeAtivo(a.id, itens.map(i => ({
                    tipo_proprietario: i.pessoa_id ? 'socio_interno' : 'terceiro_externo',
                    pessoa_id: i.pessoa_id || '', parte_id: i.pessoa_id ? '' : (i.parte_id || ''),
                    nome_externo: i.pessoa_id ? '' : (i.nome_externo || ''), percentual: i.percentual })));
                mostrarToast('Divisão de propriedade salva.', 'sucesso');
                await montarPropriedadeAtivo(a);
                return true;
            }
        });
        return;
    }
    propriedadeLinhasEmEdicao = linhasAtuais.length
        ? linhasAtuais.map(l => ({ tipo_proprietario: l.tipo_proprietario, pessoa_id: l.pessoa_id, nome_externo: l.nome_externo, percentual: l.percentual }))
        : [{ tipo_proprietario: 'socio_interno', pessoa_id: null, nome_externo: null, percentual: 100 }];

    modalGenerico('Editar divisão de propriedade', `
        <div id="pe-linhas" class="space-y-2 mb-2"></div>
        <button onclick="window.__peAdicionarLinha()" class="text-xs font-bold px-2.5 py-1.5 rounded-full flex items-center gap-1 mb-3" style="background:var(--tile);color:var(--ink);border:1px solid var(--line)">
            <i data-lucide="plus" style="width:11px;height:11px"></i> Adicionar sócio
        </button>
        <div class="flex items-center justify-between text-xs font-bold border-t border-slate-100 pt-2 mb-3">
            <span>Soma</span>
            <span id="pe-soma">100%</span>
        </div>
        <div class="flex gap-2">
            <button data-action="fechar-modal-generico" class="flex-1" style="background:#f1f5f9;color:#475569;font-weight:bold;font-size:var(--fs-sec,12.5px);padding:10px;border:none;border-radius:8px;">Cancelar</button>
            <button data-action="fa-salvar-propriedade" class="flex-1" style="background:var(--pine);color:#fff;font-weight:bold;font-size:var(--fs-sec,12.5px);padding:10px;border:none;border-radius:8px;">Salvar</button>
        </div>
    `);
    renderPropriedadeEditor();
}

export async function salvarPropriedadeAtivoAtual() {
    const a = estado.ativoEmFoco;
    if (!a) return;

    propriedadeLinhasEmEdicao = (propriedadeLinhasEmEdicao || []).filter(l => l.pessoa_id || (l.nome_externo || '').trim());
    const soma = propriedadeSomaAtual();
    const temLinhas = propriedadeLinhasEmEdicao.length > 0;
    if (temLinhas && Math.round(soma * 100) / 100 !== 100) {
        mostrarToast(`A soma precisa dar 100% (está em ${soma}%).`, 'erro');
        return;
    }
    for (const l of propriedadeLinhasEmEdicao) {
        const temNome = l.tipo_proprietario === 'socio_interno' ? !!l.pessoa_id : !!(l.nome_externo && l.nome_externo.trim());
        if (!temNome) { mostrarToast('Preencha o nome em todas as linhas.', 'erro'); return; }
    }

    const linhasParaApi = propriedadeLinhasEmEdicao.map(l => ({
        tipo_proprietario: l.tipo_proprietario,
        pessoa_id: l.pessoa_id || '',
        nome_externo: l.nome_externo || '',
        percentual: parseFloat(l.percentual) || 0
    }));

    try {
        // Pedido explícito (02/09/2026): "no chip de propriedade, só
        // apresente o dos ativos" — sempre grava em propriedade_ativo,
        // mesmo quando o ativo referencia um imóvel (dado já migrado
        // de propriedade_imovel nesta sessão, ver migration). Não
        // chama mais substituir_propriedade_imovel a partir daqui.
        await api.salvarPropriedadeAtivo(a.id, linhasParaApi);
        mostrarToast('Divisão de propriedade salva.', 'sucesso');
        fecharModal('modal-generico');
        await montarPropriedadeAtivo(a);
    } catch (err) {
        mostrarToast('Erro ao salvar: ' + (err.message || String(err)), 'erro');
    }
}


// ---- Dados do ativo (box 1 — campos estruturados por tipo, incl. valor estimado)
// v1.85 — virou async: quando o ativo referencia um imóvel do App
// (entidade_origem_tipo='imovel'), busca IPTU/valor de mercado/uso/tipo
// de locação e mostra ali dentro, além do botão "Abrir gestão do imóvel"
// que já existia (mantido — navegar pra edição completa continua útil,
// isto aqui é só o resumo rápido pra não precisar sair da ficha só pra
// ver o valor). Pra ativo NÃO vinculado (imóvel solto no Cofre, ou
// qualquer outro tipo), comportamento idêntico ao de antes.
async function montarDadosAtivo(a) {
    const gridWrapper = document.getElementById('fa-dados-imovel-grid');
    const ehImovelVinculado = a.entidade_origem_tipo === 'imovel';
    // v1.32.0 (E6.2) — imóvel avulso com endereço preenchido (colunas da
    // E6.1) reaproveita a MESMA grade de leitura do imóvel vinculado, só
    // que sem chamar api.buscarResumoImovelOrigem (não existe tabela
    // imoveis por trás deste ativo).
    const ehAvulsoComEndereco = ehImovelAvulso(a.tipo_ativo, a.entidade_origem_tipo) && (a.endereco_rua || a.endereco_cidade);
    gridWrapper.classList.toggle('hidden', !ehImovelVinculado && !ehAvulsoComEndereco);

    if (ehAvulsoComEndereco) {
        const enderecoPartes = [a.endereco_rua, a.endereco_num].filter(Boolean).join(', ');
        const enderecoCompleto = [enderecoPartes, a.endereco_bairro, [a.endereco_cidade, a.uf].filter(Boolean).join('/')].filter(Boolean).join(' — ');
        // E15.2 — mesma grade, ganha os campos da Fase 1/2 quando
        // preenchidos (rótulo amigável pra finalidade/situação de uso,
        // reaproveitando as listas do formulário — não duplica tradução).
        const kvExtra = [
            a.valor_referencia != null ? `<div><small>Valor de referência</small><b>${Number(a.valor_referencia).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</b></div>` : '',
            a.area_m2 != null ? `<div><small>Área</small><b>${a.area_m2} m²</b></div>` : '',
            a.finalidade_uso ? `<div><small>Finalidade de uso</small><b>${escapeHtml(FINALIDADES_USO_ATIVO.find(f => f.v === a.finalidade_uso)?.l || a.finalidade_uso)}</b></div>` : '',
            a.situacao_uso ? `<div><small>Situação de uso</small><b>${escapeHtml(SITUACOES_USO_ATIVO.find(s => s.v === a.situacao_uso)?.l || a.situacao_uso)}</b></div>` : '',
            a.cib ? `<div><small>CIB (NFS-e)</small><b>${escapeHtml(a.cib)}</b></div>` : '',
            a.observacao ? `<div class="rz-full"><small>Observação</small><b>${escapeHtml(a.observacao)}</b></div>` : '',
        ].join('');
        gridWrapper.innerHTML = `<div class="rz-kv"><div class="rz-full"><small>Endereço completo</small><b>${escapeHtml(enderecoCompleto)}</b></div>${kvExtra}</div>`;
    }
    if (ehImovelVinculado) {
        // v1.93.0 (pedido explícito, "evoluir a exemplo do protótipo") —
        // grade completa 2 colunas (Inscrição imobiliária/UF-Município/
        // Uso/Tipo de locação/Valor de mercado/IPTU/Endereço completo),
        // igual ao mockup — antes era só um resumo em texto corrido
        // (uso/valor/IPTU numa linha só). Isto é LEITURA, direto de
        // `imoveis` (sempre fresco, sem depender de cache).
        //
        // E15.2 (15/09/2026) — o comentário antigo aqui dizia que fundir
        // os 2 formulários de escrita (cofre_ativos.dados_especificos ×
        // imoveis) era "decisão maior, fora desta entrega" — não é mais:
        // alternarEditarAtivo() agora escreve em `imoveis` quando o
        // ativo é vinculado (ver salvarEdicaoAtivo), então o botão
        // "Editar dados" (rodapé desta grade) aponta pra lá também,
        // não mais pro formulário legado.
        //
        // v1.95.0 (pedido explícito, 01/09/2026, achado com screenshot
        // real) — BUG REAL corrigido: a grade entrava como 3º filho
        // dentro de um <div flex justify-between> que já tinha 2 filhos
        // (frase + botão) — o layout inteiro quebrava (grade flutuando
        // ao lado do texto em vez de embaixo). Corrigido: gridWrapper
        // agora é um container PRÓPRIO (#fa-dados-imovel-grid), fora de
        // qualquer flex row. Também "não temos mais dois módulos...
        // elimine qq menção que seja por módulo": a frase "Este ativo
        // referencia um imóvel já cadastrado" SAIU — o link de editar
        // virou parte do cabeçalho da própria grade.
        const resumoImovel = await api.buscarResumoImovelOrigem(a.entidade_origem_id);
        const campo = (rotulo, valor) => valor
            ? `<div><small>${escapeHtml(rotulo)}</small><b>${valor}</b></div>`
            : '';
        const enderecoPartes = [resumoImovel?.endereco_rua, resumoImovel?.endereco_num].filter(Boolean).join(', ');
        const enderecoCompleto = [enderecoPartes, resumoImovel?.endereco_bairro, [resumoImovel?.endereco_cidade, resumoImovel?.uf].filter(Boolean).join('/')].filter(Boolean).join(' — ');

        // Onda 12 (16/09/2026) — "Inscrição imobiliária"/"Uso"/"Tipo de
        // locação" saíram: buscarResumoImovelOrigem (cofre-api.js 1.33.0+)
        // não devolve mais esses 3 campos — conferido no banco antes de
        // tirar, 0 dos 104 imóveis (qualquer tenant) tinham QUALQUER um
        // dos 3 preenchido, e nenhum formulário do app jamais teve campo
        // pra editá-los. Não mudava nada visível pra ninguém — já não
        // apareciam (campo() só renderiza com valor).
        const campos = [
            campo('UF / Município', (resumoImovel?.uf && resumoImovel?.endereco_cidade) ? escapeHtml(resumoImovel.uf) + ' · ' + escapeHtml(resumoImovel.endereco_cidade) : ''),
            campo('Valor de mercado', resumoImovel?.valor_mercado ? 'R$ ' + Number(resumoImovel.valor_mercado).toLocaleString('pt-BR') : ''),
            campo('IPTU (anual)', resumoImovel?.iptu ? 'R$ ' + Number(resumoImovel.iptu).toLocaleString('pt-BR') : ''),
            // CIB vive em cofre_ativos (não em `imoveis`, tabela isolada
            // desde a Onda 12) — por isso lê de `a.cib` direto, não de
            // resumoImovel, mesmo neste ramo "vinculado".
            campo('CIB (NFS-e)', a.cib ? escapeHtml(a.cib) : ''),
        ].filter(Boolean);
        const campoEndereco = enderecoCompleto
            ? `<div class="rz-full"><small>Endereço completo</small><b>${escapeHtml(enderecoCompleto)}</b></div>`
            : '';

        // v1.17.0 (fatia 3, REGRAS §6/§17) — grade .rz-kv; título em
        // sentence case no cabeçalho do card (era "DADOS DO IMÓVEL" em
        // caixa alta) e o link "Editar →" saiu: o botão "Editar dados" do
        // rodapé passa a apontar pro formulário do imóvel (abaixo).
        gridWrapper.innerHTML = (campos.length || campoEndereco)
            ? `<div class="rz-kv">${campos.join('')}${campoEndereco}</div>`
            : `<p class="rz-desc">Sem endereço, IPTU ou valor ainda.</p>`;
    }
    const titulo = document.getElementById('fa-dados-titulo');
    if (titulo) titulo.textContent = ehImovelVinculado ? 'Dados do imóvel' : 'Dados do ativo';
    const btnEditar = document.getElementById('fa-btn-editar-dados');
    // E15.2 (15/09/2026) — sempre 'alternar-editar-ativo' agora, os 2
    // caminhos (vinculado/avulso) convergem pra lá (ver nota acima).
    // 'abrir-gestao-imovel' fica sem chamador neste botão a partir de
    // agora — action + abrirGestaoImovel() não removidos, só sem uso.
    if (btnEditar) btnEditar.dataset.action = 'alternar-editar-ativo';

    // v1.95.0 — pra ativo vinculado a imóvel, a grade acima JÁ é o dado
    // de verdade — mostrar "Sem dados estruturados cadastrados ainda."
    // aqui embaixo (que se refere só a cofre_ativos.dados_especificos,
    // um conceito interno que não devia aparecer pro usuário) ficava
    // confuso: parecia que faltava informação quando na verdade a
    // grade acima já tinha tudo (achado direto, pedido explícito: "veja
    // como aparece, ruim, precisa já aparecer os dados do imóvel").
    // Pra ativo SEM imóvel vinculado, comportamento intacto.
    // v1.34.0 (E15.1 / "A3", 15/09/2026) — achado ao reler a tela: os
    // campos específicos apareciam como uma STRING de valores separados
    // por "·" ("ABC1D23 · Honda · Civic · 2022"), sem rótulo nenhum —
    // dava pra ver O QUE tinha, não O QUE CADA VALOR ERA. Vira .rz-kv
    // (rótulo + valor), mesmo componente já usado 2x nesta função pro
    // imóvel vinculado e pro endereço do avulso (E6.2) — não é padrão
    // novo, só o 3º lugar que usa o mesmo.
    const camposDefinidos = obterCamposPorTipo(a.tipo_ativo, a.tipo_detalhe_id);
    const dados = a.dados_especificos || {};
    const camposPreenchidos = camposDefinidos.filter(c => dados[c.chave]);

    const resumo = document.getElementById('fa-resumo-dados');
    if (ehImovelVinculado && camposPreenchidos.length === 0) {
        resumo.innerHTML = '';
    } else if (camposPreenchidos.length === 0) {
        resumo.innerHTML = `<p class="rz-desc${ehImovelVinculado ? ' mt-2' : ''}">Nenhum campo específico ainda.</p>`;
    } else {
        // v1.129.0 (item 59) — data no padrão do app (dd/mm/aaaa)
        const dataBR = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v).slice(8, 10) + '/' + String(v).slice(5, 7) + '/' + String(v).slice(0, 4) : v;
        // v1.130.0 (item 62) — idade junto da data de nascimento: anos; abaixo de 1 ano, meses
        const idade = (v) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v))) return '';
            const n = new Date(String(v) + 'T00:00:00'), h = new Date();
            let m = (h.getFullYear() - n.getFullYear()) * 12 + (h.getMonth() - n.getMonth()) - (h.getDate() < n.getDate() ? 1 : 0);
            if (m < 0) return '';
            return m < 12 ? ` (${m} ${m === 1 ? 'mês' : 'meses'})` : ` (${Math.floor(m / 12)} ${Math.floor(m / 12) === 1 ? 'ano' : 'anos'})`;
        };
        const ehNasc = (c) => /nasc/i.test(c.chave || '') || /nascimento/i.test(c.label || '');
        const kv = camposPreenchidos.map(c => `<div><small>${escapeHtml(c.label)}</small><b>${c.mascarar ? mascarar(dados[c.chave]) : escapeHtml(dataBR(dados[c.chave]) + (ehNasc(c) ? idade(dados[c.chave]) : ''))}</b></div>`).join('');
        resumo.innerHTML = `<div class="rz-kv${ehImovelVinculado ? ' mt-2' : ''}">${kv}</div>`;
    }
    if (a.tipo_ativo === 'vida') { resumo.insertAdjacentHTML('beforeend', '<div id="fa-pessoa-cad" class="mt-2"></div>'); desenharPessoaDoAtivo(a); } // v1.100.0 (d6a6f577)

    refrescarIcones();
}

// ============================================================================
// v1.100.0 (14/10/2026, demanda d6a6f577; de acordo do Nicola 14/10 00:08: "opção 1, 2 e 3 (...) não quero que crie
// pessoa automaticamente") — vínculo do ativo vida com a pessoa do cadastro (cofre_ativos.entidade_origem_tipo/_id,
// F16). Ligar, trocar e desligar pela fn_ativo_pessoa_vincular, que recusa pessoa já ligada a outro ativo. A pessoa do
// cadastro não dá acesso ao app (acesso é login + perfil, em Pessoas); ela é o titular das contas e o lado do Balanço.
// Nenhuma pessoa nasce sozinha: só se liga quem já está em Pessoas.
// ============================================================================
function desenharPessoaDoAtivo(a) {
    const alvo = document.getElementById('fa-pessoa-cad');
    if (!alvo) return;
    const ligada = a.entidade_origem_tipo === 'pessoa' && a.entidade_origem_id;
    // v1.108.0 (fatia 3c, Nicola 14/10 23:22: "a pessoa vinculada está diferente do integrante") — linha comum da ficha,
    // sem caixa própria: ícone, nome e ⋮ (Trocar, Desligar), como o integrante e o sócio
    alvo.innerHTML = `<div class="rz-list" style="border-top:1px solid var(--line);margin-top:10px"><div class="rz-row rz-link" role="button" tabindex="0" data-acao="pessoa-cad">
        <div class="rz-ic${ligada ? '' : ' rz-neu'}"><i data-lucide="${ligada ? 'user-check' : 'user-plus'}"></i></div>
        <div class="rz-tx"><b id="fa-pessoa-cad-nome">${ligada ? 'carregando…' : 'Ligar a uma pessoa do cadastro'}</b><span>${ligada ? 'Pessoa do cadastro · titular das contas' : 'Titular de contas e cartões'}</span></div>
        ${ligada ? '<button type="button" class="rz-more" data-acao="pessoa-cad-menu" aria-label="Ações da pessoa do cadastro"><i data-lucide="ellipsis-vertical"></i></button>' : '<i data-lucide="chevron-right" class="rz-chev"></i>'}</div></div>`;
    refrescarIcones();
    if (ligada) {
        api.dbAuth.from('pessoas').select('nome').eq('id', a.entidade_origem_id).maybeSingle().then(({ data }) => {
            const el = document.getElementById('fa-pessoa-cad-nome'); if (el) el.textContent = data?.nome || 'Pessoa ligada';
        });
    }
    alvo.querySelector('[data-acao="pessoa-cad"]')?.addEventListener('click', () => acoesPessoaDoAtivo(a));
    alvo.querySelector('[data-acao="pessoa-cad-menu"]')?.addEventListener('click', (ev) => { ev.stopPropagation(); acoesPessoaDoAtivo(a); });
}
async function acoesPessoaDoAtivo(a) {
    const ligada = a.entidade_origem_tipo === 'pessoa' && a.entidade_origem_id;
    if (!ligada) { await ligarPessoaAoAtivo(a); return; }
    const v = await escolher({ titulo: 'Pessoa do cadastro', sub: 'Titular das contas do ativo', opcoes: [
        { valor: 'trocar', titulo: 'Trocar a pessoa', sub: 'Outra pessoa de Pessoas', icone: 'repeat' },
        { valor: 'desligar', titulo: 'Desligar', sub: 'As contas mantêm o titular', icone: 'unlink' },
    ] });
    if (v === 'trocar') await ligarPessoaAoAtivo(a);
    else if (v === 'desligar') {
        if (!await perguntar({ titulo: 'Desligar a pessoa deste ativo?', impacto: 'Contas e cartões novos não poderão nascer aqui até ligar de novo. Os já criados não mudam.', rotuloConfirmar: 'Desligar' })) return;
        await gravarPessoaDoAtivo(a, null);
    }
}
/** Escolhe uma pessoa de Pessoas (sem outro ativo ligado) e liga ao ativo vida. Devolve o id da pessoa ou null. */
export async function ligarPessoaAoAtivo(a) {
    if (!a?.id) return null;
    const db = api.dbAuth, cli = estado.clienteId;
    const [rP, rA] = await Promise.all([
        db.from('pessoas').select('id, nome, user_id').eq('cliente_id', cli).order('nome'),
        db.from('cofre_ativos').select('id, entidade_origem_id').eq('cliente_id', cli).eq('entidade_origem_tipo', 'pessoa').neq('status', 'arquivado'),
    ]);
    if (rP.error) { mostrarToast('Erro: ' + rP.error.message, 'erro'); return null; }
    const ocupadas = new Set((rA.data || []).filter(x => x.id !== a.id).map(x => x.entidade_origem_id));
    const livres = (rP.data || []).filter(p => !ocupadas.has(p.id));
    if (!livres.length) {
        mostrarToast('Cadastre a pessoa em Pessoas antes.', 'aviso');
        return null;
    }
    const id = await escolher({ titulo: `Ligar ${a.nome_exibicao || 'este ativo'} a`, sub: 'Não dá acesso ao app', opcoes:
        livres.map(p => ({ valor: p.id, titulo: p.nome, sub: p.user_id ? 'Tem acesso ao app' : 'Sem acesso ao app', icone: 'user' })) });
    if (!id) return null;
    return await gravarPessoaDoAtivo(a, id) ? id : null;
}
async function gravarPessoaDoAtivo(a, pessoaId) {
    const { data, error } = await api.dbAuth.rpc('fn_ativo_pessoa_vincular', { p_cliente_id: estado.clienteId, p_ativo_id: a.id, p_titular_pessoa_id: pessoaId });
    if (error || !data?.ok) { mostrarToast(error?.message || data?.mensagem || 'Não foi possível ligar.', 'erro'); return false; }
    a.entidade_origem_tipo = pessoaId ? 'pessoa' : null;
    a.entidade_origem_id = pessoaId;
    if (estado.ativoEmFoco?.id === a.id) { estado.ativoEmFoco.entidade_origem_tipo = a.entidade_origem_tipo; estado.ativoEmFoco.entidade_origem_id = pessoaId; }
    mostrarToast(pessoaId ? 'Pessoa ligada ao ativo.' : 'Pessoa desligada do ativo.');
    desenharPessoaDoAtivo(a);
    emitirEscrita('ativo', { id: a.id, acao: pessoaId ? 'pessoa_ligar' : 'pessoa_desligar' });
    return true;
}

function documentosDoAtivo(ativoId) {
    return estado.documentos.filter(d => (d.cofre_documento_vinculos || []).some(v => v.entidade_tipo === 'ativo' && v.entidade_id === ativoId));
}

// v1.120.0 (L5-4, ficha F2 do Nicola 18/10) — excluir é apagar de verdade (fn_ativo_excluir): só o ativo cadastrado por
// engano, sem uso, contrato, item, lançamento, documento, foto, sub-ativo ou parte (o repouso e os proprietários vão junto).
// Com vínculo, o banco recusa e diz o quê; a tela oferece Arquivar (que mantém o histórico). Antes "Excluir" arquivava.
export async function excluirAtivoAtual(mArquivar = null) {
    const a = estado.ativoEmFoco;
    if (!a) return;
    if (typeof window.abrirSheetForm !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    window.abrirSheetForm({
        titulo: 'Excluir ' + a.nome_exibicao, sub: 'Apaga de vez; sem desfazer', rotuloSalvar: 'Excluir',
        corpo: `<p class="rz-desc" style="margin:0 0 8px">Use para cadastro feito por engano. Com histórico (uso, contrato, item, lançamento, documento), arquive.</p>
            <div class="rz-f" style="margin-bottom:0"><label for="fa-exc-motivo">Motivo</label><input type="text" id="fa-exc-motivo" maxlength="200" placeholder="Ex.: cadastrado em duplicidade"></div>`,
        aoSalvar: async () => {
            const motivo = (document.getElementById('fa-exc-motivo')?.value || '').trim();
            if (!motivo) { mostrarToast('Diga o motivo.', 'erro'); return false; }
            try {
                const r = await api.excluirAtivoDeVerdade(a.id, motivo);
                mostrarToast(r?.mensagem || 'Ativo excluído.', 'sucesso');
                fecharFichaAtivo();
                estado.ativos = (estado.ativos || []).filter(x => x.id !== a.id);
                window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos'));
                window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
                recarregarFuncionalidadesLiberadas().catch(() => {}); // cota de ativos mudou
                return true;
            } catch (err) {
                const msg = err?.message || 'Não foi possível excluir.';
                if (err?.hint === 'arquivar' && mArquivar) {
                    setTimeout(async () => {
                        if (await perguntar({ titulo: 'Arquivar em vez de excluir?', impacto: msg, rotuloConfirmar: 'Arquivar' })) abrirTransicaoAtivo(a, mArquivar);
                    }, 50);
                    return true;
                }
                mostrarToast(msg, 'erro');
                return false;
            }
        },
    });
}

// NOVO (29/08/2026, pedido explícito) — "Marcar como vendido": diferente
// de Excluir (soft-delete, esconde da listagem principal), aqui o ativo
// muda de status pra 'vendido' e os itens de controle vinculados têm o
// alerta desligado em cascata (api.marcarAtivoVendido) — param de gerar
// aviso proativo (WhatsApp) e de acender badge de urgência na ficha, mas
// documentos/histórico continuam intactos. Mesma tela some da listagem
// principal (query já filtra status='ativo', igual arquivado) — se no
// futuro fizer sentido um filtro "ver vendidos/arquivados" na lista, é
// mudança separada, não pedida agora.
export async function marcarAtivoVendidoAtual() {
    const a = estado.ativoEmFoco;
    if (!a) return;
    if (!await perguntar({ titulo: `Marcar ${a.nome_exibicao} como vendido?`, impacto: 'Os itens de controle vinculados (seguro, manutenção, tributo) param de gerar alerta e o ativo sai da lista principal. Histórico e documentos ficam guardados.', rotuloConfirmar: 'Marcar como vendido' })) return;
    try {
        await api.marcarAtivoVendido(a.id);
        await api.registrarLogAcessos(estado.clienteId, estado.pessoa.id, 'cofre.editar', { ativoId: a.id, nome: a.nome_exibicao, acao: 'marcar_vendido' });
        mostrarToast('Ativo vendido. Alertas desligados.');
        fecharFichaAtivo();
        window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos')); // mesmo motivo do excluirAtivoAtual — itens desativados não devem continuar nos alertas da Visão Geral
    } catch (err) { mostrarToast('Erro: ' + err.message, 'erro'); }
}

// ---- Editar (secundário, dentro do Resumo — Adendo §7.2/§9.2)
export async function alternarEditarAtivo() {
    const a = estado.ativoEmFoco;
    // E5 — garante o catálogo antes de montar o 2º seletor (tipo
    // específico); se já carregou (abriu o form de criar antes, na mesma
    // sessão), não busca de novo.
    await garantirCatalogoTiposAtivo();
    await garantirEmpreendimentos(); // E15.2
    // v1.18.0 (fatia 3b-iii, pedido do Nicola 03/09: "está abrindo
    // formulário dentro da tela e não bottom sheet como os demais") —
    // abre em abrirSheetForm com os MESMOS ids de campo (fa-editar-nome,
    // fa-editar-campo-*), então salvarEdicaoAtivo não mudou. O wrapper
    // inline continua no markup só como fallback sem o App.
    // v1.32.0 (E6.2) — imóvel avulso ganha o bloco de endereço estruturado
    // no fim do form de edição, nos dois caminhos (sheet do App e o
    // fallback inline). Prefixo 'fa-editar-endereco', lido de volta em
    // salvarEdicaoAtivo(). Continua sem o botão "usar endereço de outro
    // ativo" nesta entrega (mesmo corte de escopo do formulário de criar).
    // E15.2 (15/09/2026, "vamos desligar o form de imóveis") — os 2
    // blocos agora aparecem pra QUALQUER ativo de categoria imóvel,
    // vinculado ou avulso — não só avulso como antes. salvarEdicaoAtivo()
    // decide pra onde escrever (imoveis × cofre_ativos) por baixo; aqui
    // só decide SE mostra.
    // Achado no teste real, 16/09/2026: empreendimento/valor de
    // referência viraram bloco PRÓPRIO, universal (qualquer tipo de
    // ativo, não só imóvel) — ver renderizarBlocoEmpreendimentoValor.
    // sub-ativo (talhão, área, unidade) herda empreendimento e valor do principal: a edição esconde o bloco, como o cadastro
    // (contexto do catálogo). Sem o bloco, a leitura grava null nos dois — que é o certo para sub-ativo (dem 9404081c, L4-4)
    const ctxEdicao = a.ativo_principal_id ? 'subativo' : 'ativo';
    const blocosEdicao = blocosDoFormulario(a.tipo_ativo, a.tipo_detalhe_id, ctxEdicao);
    const mostraEmpVal = !blocosEdicao || blocosEdicao.has('empreendimento') || blocosEdicao.has('valor_referencia');
    const blocoEmpreendimentoValor = !mostraEmpVal ? '' : `<div class="rz-campos-imovel grid grid-cols-1 sm:grid-cols-2 gap-3">${renderizarBlocoEmpreendimentoValor('fa-editar-empval-', a, _empreendimentosCache || [], { comFinalidade: !ehCategoriaImovel(a.tipo_ativo), valorDasAplicacoes: ehContaInvestimento(a), semEmpreendimento: !!blocosEdicao && !blocosEdicao.has('empreendimento') })}</div>`;
    // v1.117.0 (L4-B) — o catálogo decide os blocos também na edição (imóvel rural sem rua e número, sem "dados do imóvel")
    const edTemEnd = !blocosEdicao || blocosEdicao.has('endereco');
    const edTemImovel = !blocosEdicao || blocosEdicao.has('dados_imovel');
    // ativo rural cadastrado antes do L4-B: a sede e a área vêm das colunas até a pessoa salvar
    const de0 = a.dados_especificos || {};
    const valoresEdicao = (!edTemEnd && ehCategoriaImovel(a.tipo_ativo))
        ? { ...de0, municipio_sede: de0.municipio_sede || a.endereco_cidade || '', uf_sede: de0.uf_sede || a.uf || '', cep: de0.cep || a.cep || '',
            area: de0.area || (a.area_m2 ? `${Math.round(a.area_m2 / 100) / 100} ha` : '') }
        : de0;
    const blocoEndereco = ehCategoriaImovel(a.tipo_ativo)
        ? `<div class="rz-campos-endereco${edTemEnd ? '' : ' hidden'}">${renderizarBlocoEndereco('fa-editar-endereco', a, { mostrarBotaoCopiar: false })}</div>`
        : '';
    const blocoImovel = ehCategoriaImovel(a.tipo_ativo)
        ? `<div class="rz-campos-imovel${edTemImovel ? '' : ' hidden'} grid grid-cols-1 sm:grid-cols-2 gap-2">${renderizarBlocoImovel('fa-editar-imovel-', a)}</div>`
        : '';
    // E5 — tipo específico (dentro da categoria, que continua somente-
    // leitura — ver nota abaixo) é editável: corrige um ativo classificado
    // errado, ou completa um que nunca teve tipo_detalhe_id (criado antes
    // da E5). Categoria sem tipo cadastrado no catálogo: tiposDetalhe fica
    // [], o bloco não aparece — comportamento de antes.
    // E15.3 (demanda abd1a73f, 18/09/2026) — destravado pra VINCULADO
    // também: o receio de E15.2 (mudar só o tipo_detalhe_id descasaria de
    // `imoveis.tipo_id`, que "outras partes do sistema legado" liam) não
    // se aplica mais — Onda 12 (16/09/2026, comentário logo abaixo em
    // salvarEdicaoAtivo) já tinha parado de escrever em `imoveis` daqui, e
    // levantamento confirmou 0 função/tela ativa lendo imoveis.tipo_id
    // hoje (fica só como histórico congelado). vinculado e avulso
    // convergem: mesmo <select>, mesmo salvarEdicaoAtivo() de sempre.
    const tiposDetalhe = listarTiposPorCategoria(a.tipo_ativo);
    const blocoTipoDetalhe = tiposDetalhe.length
        ? `<div class="rz-f"><label>Tipo específico</label><select id="fa-editar-tipo-detalhe" data-action-change="ativo-tipo-detalhe-editar-mudou">${tiposDetalhe.map(t => `<option value="${t.id}"${t.id === a.tipo_detalhe_id ? ' selected' : ''}>${escapeHtml(t.nome)}</option>`).join('')}</select></div>`
        : '';
    if (typeof window.abrirSheetForm === 'function') {
        const campos =
            // categoria crua ("agro") não é texto de tela: mostra o ramo pelo nome do catálogo (dem 9404081c, item 16d)
            `<div class="rz-f"><label>Ramo</label><input type="text" value="${escapeHtml(typeof window.rzNomeRamo === 'function' && a.ramo ? window.rzNomeRamo(a.ramo) : rotuloTipoAtivo(a.tipo_ativo))}" disabled></div>` +
            blocoTipoDetalhe + blocoEmpreendimentoValor +
            `<div class="rz-f"><label>Nome de exibição <i>*</i></label><input type="text" id="fa-editar-nome" value="${escapeHtml(a.nome_exibicao)}"></div>` +
            `<div class="rz-campos-estruturados" id="fa-editar-campos-estruturados">${renderizarCamposEstruturados(a.tipo_ativo, valoresEdicao, 'fa-editar-campo-', a.tipo_detalhe_id, ctxEdicao)}</div>` +
            blocoEndereco + blocoImovel;
        window.abrirSheetForm({ titulo: 'Editar campos do ativo', sub: a.nome_exibicao, corpo: campos, rotuloSalvar: 'Salvar',
            aoSalvar: async () => { const ok = await salvarEdicaoAtivo(); return ok !== false; } });
        return;
    }
    const aberto = !document.getElementById('fa-editar-wrapper').classList.contains('hidden');
    if (aberto) { document.getElementById('fa-editar-wrapper').classList.add('hidden'); return; }
    // Tipo (categoria) exibido como somente-leitura (pedido explícito,
    // 25/08/2026) — não é um <select> editável de propósito: mudar a
    // categoria depois de criado trocaria todo o conjunto de campos
    // estruturados (obterCamposPorTipo), o que exigiria decidir o que
    // fazer com dados_especificos já preenchidos no formato antigo —
    // fora de escopo por ora. O TIPO ESPECÍFICO (dentro da categoria) já
    // não tem esse problema — ver blocoTipoDetalhe acima, a E5 liberou
    // esse nível pra todo mundo (vinculado incluso desde a E15.3).
    document.getElementById('fa-editar-campos').innerHTML =
        `<div class="sm:col-span-2"><label class="text-xs font-semibold block mb-1" style="color:var(--sage)">Tipo</label><input type="text" value="${escapeHtml(rotuloTipoAtivo(a.tipo_ativo))}" disabled class="w-full border-2 border-slate-200 rounded-xl p-2 text-sm bg-slate-50 text-slate-500"></div>` +
        (tiposDetalhe.length ? `<div class="sm:col-span-2"><label class="text-xs font-semibold block mb-1">Tipo específico</label><select id="fa-editar-tipo-detalhe" data-action-change="ativo-tipo-detalhe-editar-mudou" class="w-full border-2 border-slate-300 rounded-xl p-2 text-sm">${tiposDetalhe.map(t => `<option value="${t.id}"${t.id === a.tipo_detalhe_id ? ' selected' : ''}>${escapeHtml(t.nome)}</option>`).join('')}</select></div>` : '') +
        blocoEmpreendimentoValor +
        `<div class="sm:col-span-2"><label class="text-xs font-semibold block mb-1">Nome de exibição</label><input type="text" id="fa-editar-nome" value="${escapeHtml(a.nome_exibicao)}" class="w-full border-2 border-slate-300 rounded-xl p-2 text-sm"></div>` +
        `<div id="fa-editar-campos-estruturados" class="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">${renderizarCamposEstruturados(a.tipo_ativo, valoresEdicao, 'fa-editar-campo-', a.tipo_detalhe_id, ctxEdicao)}</div>` +
        blocoEndereco + blocoImovel;
    document.getElementById('fa-editar-wrapper').classList.remove('hidden');
}

// E5 — troca do 2º seletor no form de EDITAR: só precisa re-renderizar
// os campos estruturados com o novo tipo_detalhe (mesmo padrão de
// aoMudarTipoDetalheAtivo, mas contra o wrapper de edição).
export function aoMudarTipoDetalheEditarAtivo() {
    const a = estado.ativoEmFoco;
    const sel = document.getElementById('fa-editar-tipo-detalhe');
    const tipoDetalheId = sel && sel.value ? sel.value : null;
    const wrap = document.getElementById('fa-editar-campos-estruturados');
    if (wrap) wrap.innerHTML = renderizarCamposEstruturados(a.tipo_ativo, a.dados_especificos || {}, 'fa-editar-campo-', tipoDetalheId, a.ativo_principal_id ? 'subativo' : 'ativo');
    // v1.118.0 — trocar o tipo também troca os blocos (Terreno urbano → Fazenda esconde rua e número, e o contrário)
    const bl = blocosDoFormulario(a.tipo_ativo, tipoDetalheId, a.ativo_principal_id ? 'subativo' : 'ativo');
    document.querySelector('.rz-campos-endereco')?.classList.toggle('hidden', !!bl && !bl.has('endereco'));
    document.querySelector('.rz-campos-imovel')?.classList.toggle('hidden', !!bl && !bl.has('dados_imovel'));
}

// Nome dos campos que mudaram, para o registro de uso. O valor nunca sai daqui.
function camposAlterados(antes, patch) {
    const igual = (x, y) => JSON.stringify(x ?? '') === JSON.stringify(y ?? '') || String(x ?? '') === String(y ?? '');
    const doTipo = antes.dados_especificos || {}, novos = patch.dados_especificos || {};
    const l = [
        ...Object.keys(patch).filter(k => k !== 'dados_especificos' && k !== 'destinacao_origem' && !igual(antes[k], patch[k])),
        ...[...new Set([...Object.keys(doTipo), ...Object.keys(novos)])].filter(k => !igual(doTipo[k], novos[k])),
    ].map(k => (/saude|alerg|sangu|medic|convenio|deficien|vacina|exame|peso|altura/.test(k) ? 'saude' : k));
    return [...new Set(l)].filter(k => /^[a-z][a-z0-9_]{0,39}$/.test(k)).slice(0, 40);
}

export async function salvarEdicaoAtivo() {
    const a = estado.ativoEmFoco;
    const nome = document.getElementById('fa-editar-nome').value.trim();
    if (!nome) { mostrarToast('Nome não pode ficar vazio.', 'erro'); return false; }
    const selDetalhe = document.getElementById('fa-editar-tipo-detalhe');
    // Sem seletor no DOM (categoria sem tipo específico cadastrado no
    // catálogo — ver alternarEditarAtivo, blocoTipoDetalhe fica vazio):
    // mantém o tipo_detalhe_id que o ativo já tinha, não apaga.
    const tipoDetalheId = selDetalhe ? (selDetalhe.value || null) : a.tipo_detalhe_id;
    const ctxForm = a.ativo_principal_id ? 'subativo' : 'ativo';
    const lidos = lerCamposEstruturados(a.tipo_ativo, 'fa-editar-campo-', tipoDetalheId, ctxForm);
    const errosEd = validarCamposAtivo(a.tipo_ativo, nome, lidos, tipoDetalheId, ctxForm).filter(e => !/obrigatório/.test(e));
    if (errosEd.length) { mostrarToast(errosEd[0], 'erro'); return false; }
    const compraEd = lerCamposCompra('fa-editar-empval-'); // dem fd3898f7
    if (compraEd?.erro) { mostrarToast(compraEd.erro, 'erro'); return false; } // v1.117.0 — coordenadas e tamanho também na edição
    // v1.179.1 — parte do que o bem já tem (programas, compras, cardápio, km, saúde…) e troca só as chaves do formulário
    const doForm = new Set(obterCamposPorTipo(a.tipo_ativo, tipoDetalheId, ctxForm).map(c => c.chave));
    const dados = Object.fromEntries(Object.entries(a.dados_especificos || {}).filter(([k]) => !doForm.has(k)));
    Object.assign(dados, lidos);
    if (calendarioLigado(a)) dados.exibir_calendario_usos = true; // v1.154.0 — o formulário não tem este parâmetro; não perder
    const patch = { nome_exibicao: nome, tipo_detalhe_id: tipoDetalheId, dados_especificos: dados };
    // Onda 12 (16/09/2026) — empreendimento/valor de referência são
    // universais (qualquer tipo de ativo); entram no mesmo `patch` pra
    // TODOS os casos agora — cofre_ativos é o único destino de escrita.
    const empValLido = await lerBlocoEmpreendimentoValor('fa-editar-empval-', estado.clienteId);
    // v1.32.0 (E6.2) — só lê os blocos de endereço/imóvel se foram
    // renderizados (categoria imóvel); nos demais tipos os campos não
    // existem no DOM.
    // Onda 12 (16/09/2026, pedido explícito: "único caminho de escrita,
    // na tabela de ativos... imoveis totalmente isolada") — vinculado
    // PAROU de escrever em `imoveis` (api.atualizarImovel retirada
    // daqui). trg_imovel_atualiza_ativo (banco) só espelhava imoveis→
    // cofre_ativos; sem escrita em imoveis, ele nunca mais dispara —
    // fica dormente, não precisa ser removido. Aluguel esperado é
    // SEMPRE dados_especificos.
    // v1.117.0 (L4-B) — só lê o que a edição mostrou: tipo rural grava a sede nas colunas de endereço e a área em area_m2
    const blocosSalvar = blocosDoFormulario(a.tipo_ativo, tipoDetalheId, a.ativo_principal_id ? 'subativo' : 'ativo');
    if (ehCategoriaImovel(a.tipo_ativo) && blocosSalvar && !blocosSalvar.has('endereco') && !blocosSalvar.has('dados_imovel')) {
        const area = areaM2DoTamanho(dados.area);
        Object.assign(patch, enderecoDaSedeRural(dados) || {}, empValLido, area !== null ? { area_m2: area } : {});
    } else if (ehCategoriaImovel(a.tipo_ativo)) {
        const enderecoLido = lerBlocoEndereco('fa-editar-endereco');
        const { camposImovel, aluguelDesejado, destinacao } = lerBlocoImovel('fa-editar-imovel-');
        delete dados.aluguel_desejado; // v1.179.1 — o bloco do imóvel apareceu: vale o que ele mostra
        if (aluguelDesejado !== null) dados.aluguel_desejado = aluguelDesejado;
        // Onda 12 (16/09/2026, pedido explícito: "único caminho de
        // escrita, na tabela de ativos") — vinculado e avulso convergem:
        // os dois gravam em cofre_ativos direto agora, no mesmo `patch`
        // que desce pra api.atualizarAtivo() logo abaixo.
        // api.atualizarImovel() (escrevia em `imoveis`, retirada) não é
        // mais chamada daqui — imóvel vinculado ou não, edição de ativo
        // só toca cofre_ativos. `imoveis` fica intocada, isolada.
        Object.assign(patch, enderecoLido, empValLido, {
            area_m2: camposImovel.area_m2,
            finalidade_uso: camposImovel.finalidade_uso,
            situacao_uso: camposImovel.situacao_uso,
            observacao: camposImovel.observacao,
            cib: camposImovel.cib,
        });
        // v1.63.0 — destinação: escolha explícita vira 'manual'; "pelo tipo"
        // manda null/null e o banco deriva de novo (trg_cofre_ativos_destinacao).
        if (destinacao !== undefined) {
            patch.destinacao = destinacao;
            patch.destinacao_origem = destinacao ? 'manual' : null;
        }
    } else {
        // não-imóvel: só empreendimento/valor, direto em cofre_ativos
        Object.assign(patch, empValLido);
    }
    const campos = camposAlterados(a, patch);
    if (compraEd && compraEd.valor !== null && (String(Number(compraEd.valor)) !== compraEd.valorOriginal || compraEd.data !== compraEd.dataOriginal)) campos.push('compra');
    try {
        await api.atualizarAtivo(a.id, patch);
        // v1.61.0 — BUG REAL achado pelo Nicola testando o wrapper: editar um
        // ativo, salvar, reabrir a MESMA edição sem fazer mais nada e o form
        // mostrava o valor ANTIGO. Causa: `a` aqui é a MESMA referência que
        // vive dentro de `estado.ativos` (abrirFichaAtivo monta `a` via
        // `estado.ativos.find(...)`, ver linha ~1655, e só cai pro fetch de
        // rede se não achar no array local) — só o banco era atualizado, o
        // objeto local nunca era. `cofre:recarregar-ativos` (linha abaixo) é
        // fire-and-forget: o listener recarrega `estado.ativos` de forma
        // assíncrona, mas o `await abrirFichaAtivo(a.id)` logo depois roda
        // ANTES desse recarregamento terminar — então ele lia o array ainda
        // velho. A ficha em si não mostrava o sintoma porque os painéis
        // (montarDadosAtivo etc.) buscam alguns dados direto do banco; o
        // FORM de edição (alternarEditarAtivo) não — ele confia direto nos
        // campos de `a`. Fix: aplica o mesmo `patch` já confirmado no banco
        // também no objeto local, na hora — não depende mais de esperar o
        // recarregamento assíncrono pra ficar consistente.
        Object.assign(a, patch);
        // v1.63.0 — "pelo tipo": o banco preencheu a destinação; traz o valor real.
        if ('destinacao' in patch && patch.destinacao === null) {
            const fresco = await api.buscarAtivoPorId(a.id).catch(() => null);
            if (fresco) { a.destinacao = fresco.destinacao; a.destinacao_origem = fresco.destinacao_origem; }
        }
        await api.registrarLogAcessos(estado.clienteId, estado.pessoa.id, 'cofre.editar', { ativoId: a.id, acao: 'editar_ativo', campos });
        await gravarCompraSeInformada(a, compraEd);
        mostrarToast('Ativo atualizado');
        window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos'));
        // v1.59.0 (Fase 1 do wrapper de escrita, piloto) — index.html escuta
        // isto pra saber que precisa refazer `imoveis` (array legado, só
        // atualizado no boot) e redesenhar a Visão Geral se ela estiver
        // aberta agora — ver aoEscrever('ativo', ...) em index.html.
        emitirEscrita('ativo', { id: a.id, acao: 'editar' });
        await abrirFichaAtivo(a.id); // "Salvar edição → voltar para a ficha atualizada" (§9.2)
        return true;
    } catch (err) { mostrarToast('Erro: ' + err.message, 'erro'); return false; }
}

// v1.18.0 — pontes App → Ativos que substituem as entradas nas telas
// antigas de Imóveis (index.html v1.108.0):
//   rzAbrirAtivosComFiltro('prop:Vago')  → lista de ativos já filtrada
//   rzAbrirAtivoDoImovel(imovelId)       → ficha do ativo dono do imóvel
window.rzAbrirAtivosComFiltro = function (status = '', alerta = '') {
    const selS = document.getElementById('filtro-ativo-status');
    const selA = document.getElementById('filtro-ativo-alerta');
    if (selS) selS.value = status;
    if (selA) selA.value = alerta;
    if (typeof window.switchTab === 'function') window.switchTab('tab-ativos');
    mudarTela('ativos');
    renderAtivosLista('', document.getElementById('filtro-ativo-busca')?.value || '');
};
// v1.41.0 (16/09/2026) — o único chamador (contratos.js, "Abrir o
// imóvel" na ficha do contrato) passa con.imovelId, que desde o único
// caminho de escrita da Onda 12 É o id do próprio ativo (cofre_ativos.id
// — carregarContratosSupabase lê row.ativo_id → imovelId), não mais
// entidade_origem_id. Busca direta por x.id resolve os 2 mundos (legado
// e nativo) com a mesma linha — nem precisa mais checar entidade_origem_tipo.
window.rzAbrirAtivoDoImovel = function (imovelId) {
    const a = (estado.ativos || []).find(x => x.id === imovelId);
    if (typeof window.switchTab === 'function') window.switchTab('tab-ativos');
    if (a) abrirFichaAtivo(a.id); else { mudarTela('ativos'); mostrarToast('Ativo deste imóvel não encontrado.', 'erro'); }
};

// v1.96.2 (01/09/2026, pedido explícito, achado real: "ao clicar no
// editar de um imóvel está indo para a tela inicial do app") — BUG
// REAL corrigido: window.location.href = './?abrir=imovel&ref=...'
// fazia um RELOAD COMPLETO da página (destrói todo o estado do app,
// refaz login) — e index.html nunca soube tratar esse parâmetro de
// URL (?abrir=imovel), então o boot só caía no padrão de sempre
// (tab-geral, "Visão Geral" = a tela inicial que o Nicola viu). Isso é
// resquício de um padrão pensado pra outro contexto (cofre.html
// standalone tem seu próprio ?contexto=/&ref=, não isto).
// Corrigido com a MESMA ponte já usada em cadastrar-imovel-app/ir-
// vitrine-app: switchTab('tab-imoveis') primeiro (o formulário de
// edição, como o de cadastro, é position:fixed só que preso dentro de
// uma <section> que fica display:none quando não é a aba ativa — sem
// trocar de aba antes, o formulário abriria "invisível") + chamar
// editarImovel(id) direto, sem sair da página, sem perder estado.
export function abrirGestaoImovel() {
    const a = estado.ativoEmFoco;
    if (a?.entidade_origem_tipo !== 'imovel' || !a.entidade_origem_id) return;
    if (typeof window.editarImovel !== 'function') { mostrarToast('Abra pelo app principal.', 'erro'); return; }
    // v1.18.0 — SEM switchTab('tab-imoveis'): o modal (#form-imovel-wrapper)
    // agora vive no <body> (index.html v1.108.0, rzMoverFormImovelParaBody)
    // e abre de qualquer aba. A ficha do ativo fica atrás do modal; ao
    // fechar/salvar, o App chama este hook e a ficha recarrega com os
    // dados novos. Nunca mais cai na lista antiga de imóveis.
    window.fichaOrigemAoEditarImovel = null;
    const ativoId = a.id;
    window.__rzAposFecharImovel = () => {
        window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos'));
        if (estado.ativoEmFoco?.id === ativoId) abrirFichaAtivo(ativoId);
    };
    // v1.29.0 — INSTRUMENTAÇÃO (10/09/2026): window.editarImovel é uma
    // PONTE ASSÍNCRONA (import dinâmico do módulo imoveis.js, R8/A.8).
    // Antes a promise era ignorada — se o import ou a função falhassem, o
    // erro virava "unhandled rejection" no console e o usuário via só um
    // clique que não fazia nada. Agora o erro real aparece na tela.
    Promise.resolve(window.editarImovel(a.entidade_origem_id)).catch(err => {
        console.error('[ativos] Falha ao abrir o formulário do imóvel:', err);
        mostrarToast('Não consegui abrir o formulário: ' + (err?.message || err), 'erro');
    });
    // v1.18.1 (fatia 3b-ii) — síndico/manutencista/sócios/fotos já vivem na
    // ficha (Partes, Propriedade, Arquivos): escondidos no formulário
    // quando aberto daqui. cancelarEdicaoImovel() reexibe ao fechar.
    document.getElementById('imo-blocos-ficha')?.classList.add('hidden');
}

// ---- Documentos
function montarDocumentosAtivo(a) {
    const docs = documentosDoAtivo(a.id);
    // BUG FIX (26/08/2026, achado pelo usuário) — clicar num documento
    // aqui dentro (modal-documentos-ativo, legado, nunca redesenhado
    // junto do resto) dava erro e mostrava algo "como se estivesse
    // editando". Pedido explícito: retirar a opção de clique — vira só
    // listagem informativa (sem data-action) até esta tela ganhar o
    // mesmo tratamento completo que o box "Documento" do item de
    // controle já tem (abrir/remover/carregar novo).
    // v1.17.0 (fatia 3) — lista em .rz-row; vazio no formato único
    // (#fa-documentos-vazio, IA primária) e rodapé com as 2 ações só
    // quando há lista. Contador do chip Arquivos = documentos + fotos
    // (atualizarContadorArquivos).
    // v1.19.0 — BUG (Nicola 03/09): linha sem toque. Agora abre o documento
    // (abrir-documento → abrirFichaDocumento), com chevron (= navega, §9).
    document.getElementById('fa-tab-documentos').innerHTML = docs.map(d => `
        <div class="rz-row rz-link" data-action="abrir-documento" data-id="${d.id}">
            <div class="rz-ic${d.origem === 'bot_whatsapp' ? ' rz-ia' : ''}"><i data-lucide="${d.origem === 'bot_whatsapp' ? 'bot' : 'file-text'}"></i></div>
            <div class="rz-tx"><b>${escapeHtml(d.nome_exibicao)}</b><span>${escapeHtml((estado.categorias || []).find(c => c.id === d.categoria_id)?.nome || 'Documento')}${d.origem === 'bot_whatsapp' ? ' · pela Raiz IA' : ''}${d.criado_em ? ' · ' + formatarDataBR(String(d.criado_em).slice(0, 10)) : ''}</span></div>
            <i data-lucide="chevron-right" class="rz-chev"></i>
        </div>`).join('');
    docsAtivoCache = docs;
    docsAtivoCount = docs.length;
    atualizarContadorArquivos();
    montarAnexosChips();
    aplicarFiltroAnexos();
}

// v1.20.0 — ANEXOS (Nicola 03/09): chips Todos · Fotos · <categorias>;
// documentos filtrados pela categoria escolhida; card de fotos no chip
// Fotos. IA + Upload sempre no rodapé (REGRAS §11 v3.10).
let docsAtivoCache = [];
let filtroAnexoAtual = 'todos';
function montarAnexosChips() {
    const wrap = document.getElementById('fa-anexos-chips');
    if (!wrap) return;
    const cats = new Map();
    docsAtivoCache.forEach(d => { const k = d.categoria_id || 'sem'; cats.set(k, (cats.get(k) || 0) + 1); });
    const nomeCat = id => id === 'sem' ? 'Sem categoria' : ((estado.categorias || []).find(c => c.id === id)?.nome || 'Documento');
    const chips = [
        { chave: 'todos', rotulo: 'Todos', n: docsAtivoCache.length + (fotosAtivoCache?.length || 0) },
        { chave: 'fotos', rotulo: 'Fotos', n: fotosAtivoCache?.length || 0 },
        ...[...cats.entries()].sort((x, y) => nomeCat(x[0]).localeCompare(nomeCat(y[0]))).map(([id, n]) => ({ chave: id, rotulo: nomeCat(id), n })),
    ];
    if (!chips.some(c => c.chave === filtroAnexoAtual)) filtroAnexoAtual = 'todos';
    wrap.innerHTML = chips.map(c => `<button type="button" data-action="fa-seg-arquivos" data-fa-seg="${c.chave}" class="rz-chip ${filtroAnexoAtual === c.chave ? 'rz-on' : ''}">${escapeHtml(c.rotulo)} <span class="rz-n">${c.n}</span></button>`).join('');
}
function aplicarFiltroAnexos() {
    const lista = document.getElementById('fa-tab-documentos');
    const vazio = document.getElementById('fa-documentos-vazio');
    const vazioTx = document.getElementById('fa-documentos-vazio-texto');
    const titulo = document.getElementById('fa-anexos-titulo');
    const sub = document.getElementById('fa-anexos-sub');
    const cardDocs = document.getElementById('fa-arq-documentos');
    const cardFotos = document.getElementById('fa-arq-fotos');
    const mostrarFotos = filtroAnexoAtual === 'fotos';
    cardFotos?.classList.toggle('hidden', !mostrarFotos);
    cardDocs?.classList.toggle('hidden', mostrarFotos);
    if (mostrarFotos) { refrescarIcones(); return; }
    const filtrados = filtroAnexoAtual === 'todos' ? docsAtivoCache : docsAtivoCache.filter(d => (d.categoria_id || 'sem') === filtroAnexoAtual);
    if (titulo) titulo.textContent = filtroAnexoAtual === 'todos' ? 'Anexos' : ((estado.categorias || []).find(c => c.id === filtroAnexoAtual)?.nome || 'Anexos');
    if (sub) sub.textContent = filtrados.length ? `${filtrados.length} documento${filtrados.length === 1 ? '' : 's'}` : '';
    lista.querySelectorAll('.rz-row').forEach(r => { r.classList.toggle('hidden', !filtrados.some(d => d.id === r.dataset.id)); });
    if (vazio) {
        vazio.classList.toggle('hidden', filtrados.length > 0);
        if (vazioTx) vazioTx.textContent = filtroAnexoAtual === 'todos'
            ? 'Envie escritura, IPTU ou apólice e a Raiz IA lê os dados e cria os vencimentos. Toque no ⋮ › Adicionar documento com IA.'
            : 'Nenhum documento nesta categoria.';
    }
    refrescarIcones();
}

let docsAtivoCount = 0;
function atualizarContadorArquivos() {
    faAtualizarContador('arquivos', docsAtivoCount + (fotosAtivoCache?.length || 0));
}

// ---- Documentos: upload agora é via modal-documentos-ativo (2 ações: IA/
// upload simples — cofre-documentos.js abrirUploadNoAtivoComIA/SemIA).
// A antiga abrirUploadNoAtivo() (fechava a ficha e ia pro upload global)
// foi removida — não fazia sentido depois que Documentos virou modal
// próprio dentro da ficha, sem precisar sair dela.

// ---- Alertas: box REMOVIDO da ficha do ativo (v6, pedido explícito) —
// alertas agora são 100% derivados de Itens de Controle (ver box
// "Controles" e a ficha própria de cada item, cofre-controles.js). Não
// existe mais cadastro de alerta avulso por ativo.

// ---- Contatos: REMOVIDO desta ficha (pedido explícito) — contatos agora
// vinculam a um Item de Controle, não ao Ativo direto. Ver
// js/cofre-controles.js (abrirFichaItemControle, box "Contatos vinculados").

// ---- Fotos (privado por padrão; "selecionada p/ Vitrine" ≠ publicado — Adendo §16/§17)
//
// Revisão DS (25/08/2026, pedido explícito) — box visível na ficha (só
// aparece quando há foto vinculada), não mais escondido atrás de um
// modal só alcançável pelo Mais ações. Miniaturas de verdade agora (o
// grid antigo só desenhava um ícone genérico cinza, nunca a foto real —
// resolvido via signed URL, mesmo mecanismo já usado pra abrir
// documento). Clicar abre lightbox com navegação entre as fotos (mesma
// referência do box de fotos dos Imóveis — abrirLightboxGeral no App).
// Remover foto e "Adicionar fotos" (Mais ações) inclusos.
let fotosAtivoCache = [];
let fotosAtivoUrlsCache = [];
let lightboxFotosIndex = 0;

async function montarFotosAtivo(a) {
    const fotos = await api.listarFotosAtivo(a.id);
    fotosAtivoCache = fotos;
    const box = document.getElementById('fa-box-fotos');
    // v1.93.0 (pedido explícito, "evoluir a exemplo do protótipo") — a
    // aba Fotos agora existe mesmo sem foto nenhuma (antes, o box inteiro
    // só existia como parte de uma lista de boxes empilhados — sem foto,
    // ele simplesmente não aparecia, e não tinha problema porque outros
    // boxes preenchiam a tela). Dentro de uma ABA própria, ficar em
    // branco pareceria tela quebrada — #fa-fotos-vazio (estado vazio com
    // call-to-action) alterna sempre no sentido OPOSTO de fa-box-fotos.
    const vazio = document.getElementById('fa-fotos-vazio');
    // BUG FIX (25/08/2026, achado pelo usuário) — o onchange do input só
    // era religado DEPOIS do return antecipado (sem foto nenhuma), então
    // pra um ativo zerado o clique em "Fotos"/"Adicionar fotos" abria o
    // seletor de arquivo, mas escolher uma foto não disparava nada —
    // sem listener nenhum plugado. Movido pra ANTES do return, sempre
    // religa independente de já existir foto ou não.
    const inputFoto = document.getElementById('fa-foto-input');
    inputFoto.value = '';
    inputFoto.onchange = () => enviarFotosAtivo(a.id);
    const rodape = document.getElementById('fa-fotos-rodape');
    const sub = document.getElementById('fa-fotos-sub');
    if (sub) sub.textContent = fotos.length ? `${fotos.length} foto${fotos.length === 1 ? '' : 's'}` : '';
    atualizarContadorArquivos();
    montarAnexosChips();
    if (!fotos.length) {
        // v1.19.0 — BUG (Nicola 03/09: "imóvel com fotos anexadas não
        // apresenta as fotos"): as fotos do cadastro antigo vivem em
        // imoveis.fotos (URLs), não em cofre_ativo_fotos. Enquanto não há
        // migração, mostra-as aqui em modo leitura (sem remover/vitrine).
        // v1.20.0 — MIGRAÇÃO das fotos base64 do cadastro antigo (as URLs já
        // foram migradas por SQL em 03/09): ao abrir a ficha, sobe pro Cofre
        // uma vez e recarrega. Depois disso imoveis.fotos não é mais lido aqui.
        const legado = fotosLegadasDoImovel(a);
        if (legado.length && !a.__migrandoFotos) {
            a.__migrandoFotos = true;
            try {
                await migrarFotosBase64(a, legado);
                mostrarToast(`${legado.length} foto${legado.length === 1 ? '' : 's'} do cadastro migrada${legado.length === 1 ? '' : 's'} pro Cofre`);
                return montarFotosAtivo(a);
            } catch (e) { console.error('[fotos] migração base64 falhou', e); }
        }
        box.classList.add('hidden');
        if (vazio) vazio.classList.remove('hidden');
        rodape?.classList.add('hidden');
        fotosAtivoUrlsCache = [];
        refrescarIcones();
        return;
    }
    if (vazio) vazio.classList.add('hidden');
    rodape?.classList.remove('hidden');
    box.classList.remove('hidden');
    fotosAtivoUrlsCache = await Promise.all(fotos.map(f => api.gerarSignedUrl(f.bucket, f.storage_path, 600).catch(() => null)));
    renderizarGridFotos();
}

function fotosLegadasDoImovel(a) {
    // v1.41.0 (16/09/2026) — window.imoveis (array ponte do App,
    // carregarImoveisSupabase em cofre-api.js) tem .id = id do próprio
    // ativo desde o único caminho de escrita da Onda 12, não mais
    // entidade_origem_id — o lookup antigo nunca mais batia, nem pra
    // imóvel legado. entidade_origem_tipo continua o gate certo aqui
    // (só imóvel legado pode ter foto base64 velha; nativo nunca teve).
    if (a?.entidade_origem_tipo !== 'imovel' || !Array.isArray(window.imoveis)) return [];
    const imo = window.imoveis.find(i => i.id === a.id);
    return (imo?.fotos || []).filter(u => typeof u === 'string' && u.startsWith('data:image/'));
}
async function migrarFotosBase64(a, dataUris) {
    let ordem = 0;
    for (const uri of dataUris) {
        const resp = await fetch(uri); const blob = await resp.blob();
        const ext = (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
        const fotoId = crypto.randomUUID();
        const path = `${estado.clienteId}/ativos/${a.id}/fotos/${fotoId}_migrada.${ext}`;
        await api.uploadArquivoDocumento(path, new File([blob], `migrada.${ext}`, { type: blob.type }));
        await api.inserirFotoAtivo({ id: fotoId, cliente_id: estado.clienteId, ativo_id: a.id, bucket: 'cofre-documentos', storage_path: path, nome_arquivo: `migrada.${ext}`, ordem: ordem++, capa: ordem === 1, publicar_vitrine: false, legenda: 'Migrada do cadastro do imóvel', status: 'ativo', criado_por: estado.pessoa?.id || null });
    }
    const imo = window.imoveis.find(i => i.id === a.entidade_origem_id);
    if (imo) imo.fotos = [];
}

function renderizarGridFotos() {
    const grid = document.getElementById('fa-fotos-grid');
    grid.innerHTML = fotosAtivoCache.map((f, i) => `
        <div class="relative flex-none">
            <img src="${fotosAtivoUrlsCache[i] || ''}" data-action="abrir-lightbox-foto-ativo" data-indice="${i}" class="w-16 h-16 object-cover rounded-lg border border-slate-200 cursor-pointer">
            ${f.publicar_vitrine ? '<span title="Aparece ao compartilhar" class="absolute bottom-1 left-1 bg-white rounded-full w-5 h-5 flex items-center justify-center shadow-sm"><i data-lucide="share-2" style="width:11px;height:11px;color:var(--sage)"></i></span>' : ''}
            <button data-action="acoes-foto-ativo" data-foto-id="${f.id}" aria-label="Ações da foto" class="absolute -top-1.5 -right-1.5 bg-white border border-slate-300 rounded-full w-6 h-6 flex items-center justify-center shadow-sm"><i data-lucide="ellipsis-vertical" style="width:13px;height:13px;color:var(--muted)"></i></button>
        </div>`).join('');
    refrescarIcones();
}

async function enviarFotosAtivo(ativoId) {
    const arquivos = document.getElementById('fa-foto-input').files;
    const statusEl = document.getElementById('fa-status');
    if (!arquivos.length) return;
    statusEl.textContent = 'Enviando fotos…'; statusEl.style.color = 'var(--sage)';
    let ordem = fotosAtivoCache.length;
    for (const arquivo of arquivos) {
        const fotoId = crypto.randomUUID();
        const path = `${estado.clienteId}/ativos/${ativoId}/fotos/${fotoId}_${arquivo.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        try {
            await api.uploadArquivoDocumento(path, arquivo); // mesmo bucket/serviço de upload que documentos
            await api.inserirFotoAtivo({ id: fotoId, cliente_id: estado.clienteId, ativo_id: ativoId, bucket: 'cofre-documentos', storage_path: path, nome_arquivo: arquivo.name, ordem: ordem++, criado_por: estado.pessoa.id });
        } catch (err) {
            erroInline(statusEl, '❌ ' + err.message);
        }
    }
    statusEl.textContent = '';
    mostrarToast(arquivos.length === 1 ? 'Foto adicionada' : `${arquivos.length} fotos adicionadas`);
    document.getElementById('fa-box-fotos').classList.remove('hidden');
    await montarFotosAtivo(estado.ativoEmFoco);
}

// v1.17.0 — o painel inline #fa-fotos-acoes saiu (REGRAS §6); "Adicionar
// fotos" é a ação nomeada do rodapé. Mantida por compatibilidade com o
// dispatcher: agora só abre o seletor.
export function abrirSeletorFotosAtivo() {
    document.getElementById('fa-foto-input')?.click();
}

// ⋮ da foto: a foto nasce privada; "Mostrar ao compartilhar" a libera nos links do bem. (dem 8cf999ac)
export function abrirAcoesFotoAtivo(fotoId) {
    const f = fotosAtivoCache.find(x => x.id === fotoId), a = estado.ativoEmFoco;
    if (!f || !a) return;
    const vai = !!f.publicar_vitrine, pode = ehCategoriaImovel(a.tipo_ativo) || ['veiculo', 'maquina'].includes(a.tipo_ativo);
    sheetOuAviso({ titulo: 'Foto', sub: vai ? 'Aparece ao compartilhar' : 'Só você e a empresa veem', acoes: [
        ...(pode ? [{ icone: vai ? 'lock' : 'share-2', titulo: vai ? 'Não mostrar no link' : 'Mostrar ao compartilhar', codigo: 'cofre.editar', aoTocar: () => alternarVitrineFoto(fotoId, !vai) }] : []),
        { icone: 'trash-2', titulo: 'Remover foto', codigo: 'cofre.editar', tipo: 'bad', aoTocar: () => removerFotoAtivo(fotoId) },
    ] });
}

export async function removerFotoAtivo(fotoId) {
    // F0.2b — a remoção só arquiva a foto: sem pergunta, com "Desfazer".
    const eraPublica = !!fotosAtivoCache.find(x => x.id === fotoId)?.publicar_vitrine;
    try {
        if (eraPublica) await api.alternarPublicarVitrineFoto(fotoId, false, estado.clienteId); // tira também a cópia aberta
        await api.excluirFotoAtivo(fotoId);
        const ativoDaFoto = estado.ativoEmFoco;
        await montarFotosAtivo(ativoDaFoto);
        avisarComDesfazer('Foto removida.', async () => {
            try { await api.restaurarFotoAtivo(fotoId); if (eraPublica) await api.alternarPublicarVitrineFoto(fotoId, true, estado.clienteId); await montarFotosAtivo(ativoDaFoto); mostrarToast('Foto de volta.'); }
            catch (e) { mostrarToast('Não consegui desfazer: ' + e.message, 'erro'); }
        });
    } catch (err) { mostrarToast('Erro: ' + err.message, 'erro'); }
}

export function abrirLightboxFotoAtivo(indice) {
    lightboxFotosIndex = indice;
    document.getElementById('lightbox-fotos-img').src = fotosAtivoUrlsCache[lightboxFotosIndex] || '';
    document.getElementById('lightbox-fotos-contador').textContent = `${lightboxFotosIndex + 1} / ${fotosAtivoUrlsCache.length}`;
    abrirModal('modal-lightbox-fotos');
}

export function fecharLightboxFotoAtivo() {
    fecharModal('modal-lightbox-fotos');
}

export function navegarLightboxFotoAtivo(direcao) {
    const n = fotosAtivoUrlsCache.length;
    lightboxFotosIndex = (lightboxFotosIndex + direcao + n) % n;
    document.getElementById('lightbox-fotos-img').src = fotosAtivoUrlsCache[lightboxFotosIndex] || '';
    document.getElementById('lightbox-fotos-contador').textContent = `${lightboxFotosIndex + 1} / ${n}`;
}

// v1.28.0 — A.9: a publicação na vitrine agora é real (cofre-api.js 1.23.0
// copia o arquivo pro bucket público e sincroniza imoveis.fotos) — toast
// atualizado, tirado o aviso de "ainda não implementada".
export async function alternarVitrineFoto(fotoId, valor) {
    try {
        await api.alternarPublicarVitrineFoto(fotoId, valor, estado.clienteId);
        mostrarToast(valor ? 'A foto aparece nos links.' : 'A foto saiu dos links.');
        await montarFotosAtivo(estado.ativoEmFoco);
    } catch (err) { mostrarToast('Erro: ' + err.message, 'erro'); }
}

// Histórico do Ativo removido (revisão DS, 25/08/2026) — pedido explícito:
// não deve ter opção "Histórico" no Mais ações do box do Ativo.
// api.listarHistoricoAtivo() (cofre-api.js) foi mantida — infraestrutura
// de log genérica, pode servir outro consumidor no futuro.


// v1.74.0 (UX F1.4a, demanda c71f617c) — esqueleto no lugar de "Carregando…" (UXR, REGRAS §8).
// window.rzSkeleton vive no index.html; no cofre.html avulso cai no texto de antes.
function rzSk(tipo, n) {
    return (typeof window !== 'undefined' && typeof window.rzSkeleton === 'function')
        ? window.rzSkeleton(tipo, n)
        : '<p class="rz-desc">Carregando…</p>';
}

// v1.75.0 (UX F2.2) — ativos com alerta: Motor de Alertas (index.html, window.rzAtivosComAlerta)
// + ocorrências de item de controle em aberto. Set de ids de cofre_ativos.
function ativosComAlerta(ocorrenciasPorAtivo) {
    const ids = new Set();
    try { if (typeof window !== 'undefined' && typeof window.rzAtivosComAlerta === 'function') window.rzAtivosComAlerta().forEach(id => ids.add(id)); } catch (_) { /* sem Motor (cofre.html) */ }
    if (ocorrenciasPorAtivo) Object.keys(ocorrenciasPorAtivo).forEach(id => ids.add(id));
    else (estado.ocorrenciasAbertas || []).forEach(oc => { const id = oc.cofre_itens_controle?.ativo_id; if (id) ids.add(id); });
    return ids;
}
