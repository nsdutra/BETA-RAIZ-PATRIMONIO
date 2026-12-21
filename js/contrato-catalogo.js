// ============================================================================
// js/contrato-catalogo.js — Raiz Patrimônio · contrato por catálogo (formulário e Condições pelo tipo)
// Versão: 1.4.0 · 20/12/2026
//
// v1.4.0 (20/12/2026, sessão 20261220-2250-aposentadoria-patrocinador, demanda 99d623d6; de acordo do Nicola 20/12 22:45 "Sim") — formulário com mais de uma parte: partesDosCampos
// carrega a lista de cada campo "parte" (pelos papéis dele) e papeisDoContratoGravar grava todas (ex.: fundo de pensão com a entidade,
// papel emissor, e a empresa patrocinadora, papel pagador — a mesma parte do contrato de trabalho). Versão anterior: 1.3.0
//
// v1.3.0 (20/12/2026, sessão 20261220-2210-aposentadoria-p2a, demanda 99d623d6; PLANO_EXECUCAO_P2_TRABALHO_CLT_RAIZ v1.1.0, de acordo do
//   Nicola 20/12 22:09 "Pode") — abrirNovoContratoCatalogo(a, tipo): o mesmo formulário do Editar, agora para criar contrato de tipo
//   com formulário por catálogo fora de Investimentos (primeiro: contratos de trabalho da pessoa). Grava o contrato, o papel da parte
//   (empregador = "pagador"); o uso do modelo nasce do contrato, pelo banco. Versão anterior: 1.2.0
//
// v1.2.0 (29/11/2026, sessão 20261129-1920-investimentos-tesouro-titulo, demanda 885410f9; passo T, F41) — Editar de aplicação do Tesouro
// mostra o campo "Título" (lista dos títulos do Tesouro, pela investimentos.js); escolhido, Vencimento e Indexador vêm dele, travados.
//
// v1.1.0 (29/11/2026, sessão 20261129-0030-investimentos-valor-inicial, demanda 885410f9; Nicola 28/11 23:07 "ao editar um investimento
// não consigo corrigir o valor de início" e 29/11 00:17 "Não deixe como está") — Editar aplicação mostra "Valor aplicado" quando a
// aplicação só tem a aplicação inicial (nenhum outro aporte, resgate ou amortização). Ao salvar com valor ou data diferentes, o
// lançamento da aplicação inicial é corrigido no Financeiro e o histórico de valor é acertado pela F3 (fn_aplicacao_valor_registrar,
// origem movimento): na data nova e, quando não há valor informado depois, também na data antiga e no valor atual. Com outros
// movimentos, uma frase indica onde corrigir. Renda variável fica de fora (posição e custo médio têm tela própria).
//
// v1.0.0 (25/11/2026, sessão 20261125-1954-investimentos-i1-2, demanda 09dff31b; FICHA_F10_CATALOGO_CAMPOS_CONTRATO_RAIZ v1.0.0,
// fase 1, e PLANO_EXECUCAO_I1_2_APLICACAO_FINANCEIRO_RAIZ v1.1.0 item A; de acordo do Nicola 25/11 19:54 "F10 ok") — criação.
// Para os tipos de contrato com contrato_tipos.formulario = 'catalogo' (hoje os 7 de aplicação): o ⋮ › Editar abre o formulário
// montado por contrato_tipos_campos (js/nucleo/campos.js), e o card Condições mostra os mesmos campos, cada um com o "i" da
// ajuda. Os dados ficam onde já estavam (F10-a): coluna:<nome> em contratos, dados:<chave> em contratos.dados_modelo. O campo
// "parte" (ex.: emissor) escolhe da lista de partes da empresa ou cadastra, e grava o papel do contrato em partes_papeis.
// ============================================================================
import { mesclarCatalogo, camposHtml, ligarCampos, lerCampos, camposTexto } from './nucleo/campos.js';

export const VERSAO = '1.4.0';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = (m, t) => (typeof mostrarToast === 'function' ? mostrarToast(m, t) : console.log(m));
const db = () => (typeof dbAuth !== 'undefined' ? dbAuth : window.dbAuth);
const icones = () => { if (typeof refrescarIcones === 'function') refrescarIcones(); else if (window.lucide) window.lucide.createIcons(); };

let tiposCache = null;
export async function tiposContrato() {
    if (tiposCache) return tiposCache;
    const { data, error } = await db().from('contrato_tipos').select('codigo, nome, modelo, formulario');
    if (error) throw error;
    tiposCache = data || [];
    return tiposCache;
}
const catalogoCache = new Map();
export async function camposDoTipo(codigo) {
    if (catalogoCache.has(codigo)) return catalogoCache.get(codigo);
    const tipos = await tiposContrato();
    const t = tipos.find(x => x.codigo === codigo);
    if (!t) return [];
    const { data, error } = await db().from('contrato_tipos_campos').select('*').eq('ativo', true)
        .or(`tipo_contrato.eq.${codigo},and(modelo.eq.${t.modelo},tipo_contrato.is.null)`);
    if (error) throw error;
    // a linha do tipo com ativo = false precisa entrar para esconder a do modelo: busca de novo sem o filtro de ativo
    const { data: desl } = await db().from('contrato_tipos_campos').select('*').eq('tipo_contrato', codigo).eq('ativo', false);
    const campos = mesclarCatalogo([...(data || []), ...(desl || [])], codigo);
    catalogoCache.set(codigo, campos);
    return campos;
}

// partes da empresa para o campo "parte": primeiro as que já têm um dos papéis da lista
export async function partesParaCampo(clienteId, papeis = []) {
    const [{ data: pts }, { data: pps }] = await Promise.all([
        db().from('partes').select('id, nome, documento').eq('cliente_id', clienteId).order('nome'),
        papeis.length ? db().from('partes_papeis').select('parte_id').in('papel', papeis).eq('ativo', true) : Promise.resolve({ data: [] }),
    ]);
    const usados = new Set((pps || []).map(x => x.parte_id));
    const l = (pts || []).map(p => ({ ...p, usado: usados.has(p.id) }));
    return { usados: l.filter(p => p.usado), outras: l.filter(p => !p.usado) };
}

// v1.4.0 — listas de todos os campos "parte" do formulário: { partes (a do primeiro campo), partesPorCampo: { chave: { usados, outras } } }
export async function partesDosCampos(clienteId, campos) {
    const cps = campos.filter(c => c.tipo_dado === 'parte');
    const listas = await Promise.all(cps.map(c => partesParaCampo(clienteId, c.opcoes?.papeis_lista || [])));
    const partesPorCampo = {}; cps.forEach((c, i) => { partesPorCampo[c.chave] = listas[i]; });
    return { partes: listas[0] || { usados: [], outras: [] }, partesPorCampo };
}

// v1.4.0 — grava os papéis de todas as partes lidas (cada campo com o seu papel)
export async function papeisDoContratoGravar(contratoId, clienteId, r) {
    for (const pt of (r?.partes?.length ? r.partes : (r?.parte ? [r.parte] : []))) {
        try { await papelDoContratoGravar(contratoId, clienteId, pt); } catch (e) { console.warn('[contrato-catalogo] papel:', pt?.papel, e?.message || e); }
    }
}

// acha a parte pelo documento (ou pelo nome) ou cria
export async function parteGarantir(clienteId, nome, doc) {
    const dig = String(doc || '').replace(/\D/g, '');
    const { data } = dig ? await db().from('partes').select('id, documento').eq('cliente_id', clienteId).not('documento', 'is', null)
        : await db().from('partes').select('id').eq('cliente_id', clienteId).ilike('nome', nome).limit(1);
    const achada = dig ? (data || []).find(p => String(p.documento || '').replace(/\D/g, '') === dig) : (data || [])[0];
    if (achada) return achada.id;
    const { data: nova, error } = await db().from('partes').insert({ cliente_id: clienteId, nome, doc_tipo: dig ? (dig.length > 11 ? 'CNPJ' : 'CPF') : null, documento: dig ? doc : null })
        .select('id').single();
    if (error) throw error;
    return nova.id;
}

// grava o papel do contrato (ex.: emissor): encerra o anterior se mudou
export async function papelDoContratoGravar(contratoId, clienteId, parte) {
    if (!parte?.papel) return;
    const parteId = parte.id || await parteGarantir(clienteId, parte.nome, parte.doc);
    const { data: atuais } = await db().from('partes_papeis').select('id, parte_id').eq('entidade_tipo', 'contrato').eq('entidade_id', contratoId).eq('papel', parte.papel).eq('ativo', true);
    if ((atuais || []).some(x => x.parte_id === parteId)) return;
    for (const x of (atuais || [])) await db().from('partes_papeis').update({ ativo: false, encerrado_em: new Date().toISOString() }).eq('id', x.id);
    const { error } = await db().from('partes_papeis').insert({ parte_id: parteId, papel: parte.papel, entidade_tipo: 'contrato', entidade_id: contratoId, ativo: true });
    if (error) throw error;
}

// botão "i" de um campo (abre a ajuda)
export const infoBtn = (c) => `<button type="button" class="rz-i" data-cc-info="${esc(c.chave)}" aria-label="O que é ${esc(c.label)}?"><svg data-lucide="info"></svg></button>`;
export function ligarInfos(raiz, campos) {
    raiz.querySelectorAll('[data-cc-info]').forEach(b => {
        if (b.dataset.ccLigado) return; b.dataset.ccLigado = '1';
        b.addEventListener('click', (ev) => {
            ev.preventDefault(); ev.stopPropagation();
            const c = campos.find(x => x.chave === b.dataset.ccInfo); if (!c) return;
            if (typeof rzAviso === 'function') rzAviso({ titulo: c.label, linhas: [c.ajuda || ''] }); else toast(c.ajuda || '');
        });
    });
}

// Condições pelo catálogo: devolve o HTML das linhas .rz-kv
export function condicoesHtml(campos, row) {
    return camposTexto(campos, row).map(x => `<div${x.cheio ? ' class="rz-full"' : ''}><small>${esc(x.rotulo)}${x.ajuda ? ' ' + infoBtn({ chave: x.chave, label: x.rotulo }) : ''}</small><b>${esc(x.texto)}</b></div>`).join('');
}

// v1.1.0 — corrige a aplicação inicial: lançamento e histórico de valor (sem novo movimento, para não somar duas vezes)
async function corrigirInicial(row, inicial, valor, data) {
    if (!(valor > 0)) throw new Error('Informe o valor aplicado.');
    if (Math.abs(valor - inicial.valor) < 0.005 && data === inicial.data) return;
    const { error: e1 } = await db().from('lancamentos').update({ valor, data_pagamento: data, vencimento: data, competencia: data.slice(0, 7) + '-01' }).eq('id', inicial.id);
    if (e1) throw e1;
    const reg = (d, v, obs) => db().rpc('fn_aplicacao_valor_registrar', { p_contrato_id: row.id, p_data: d, p_valor: v, p_origem: 'movimento', p_observacao: obs });
    // houve valor informado depois da aplicação inicial (extrato, print, digitado, cotação, estimativa)?
    const { data: sub } = await db().from('cofre_controle_subtipos').select('id').eq('codigo', 'aplicacao_atualizar_valor').is('cliente_id', null).maybeSingle();
    const { data: itens } = await db().from('cofre_itens_controle').select('id').eq('contrato_id', row.id).eq('subtipo_id', sub?.id);
    let depois = [];
    if ((itens || []).length) {
        const { data: oc } = await db().from('cofre_ocorrencias_controle').select('data_prevista_atual, origem').in('item_controle_id', itens.map(i => i.id))
            .eq('status_execucao', 'concluido').not('valor_real', 'is', null);
        depois = (oc || []).filter(o => String(o.data_prevista_atual).slice(0, 7) !== inicial.data.slice(0, 7) && String(o.data_prevista_atual).slice(0, 7) !== data.slice(0, 7) && o.origem !== 'movimento');
    }
    const { error: e2 } = await reg(data, valor, 'Aplicação inicial (corrigida)'); if (e2) throw e2;
    if (!depois.length) {
        // sem valor informado depois: a data antiga e o valor atual também passam a ser o valor corrigido
        if (inicial.data.slice(0, 7) !== data.slice(0, 7)) { const { error } = await reg(inicial.data, valor, 'Aplicação inicial (corrigida)'); if (error) throw error; }
        const { data: oc2 } = await db().from('cofre_ocorrencias_controle').select('data_prevista_atual').in('item_controle_id', (itens || []).map(i => i.id))
            .eq('status_execucao', 'concluido').not('valor_real', 'is', null).order('data_prevista_atual', { ascending: false }).limit(1);
        const ult = oc2?.[0]?.data_prevista_atual;
        if (ult && ult > data && ult > inicial.data) { const { error } = await reg(String(ult).slice(0, 10), valor, 'Aplicação inicial (corrigida)'); if (error) throw error; }
    }
}

// Formulário de edição pelo catálogo (⋮ › Editar)
export async function abrirEditarContratoCatalogo(contratoId, { aoSalvar } = {}) {
    if (typeof abrirSheetForm !== 'function') { toast('Abra pelo app principal.', 'erro'); return; }
    if (typeof rzMostrarBloqueio === 'function' && rzMostrarBloqueio('contratos.editar')) return;
    const { data: row, error } = await db().from('contratos').select('id, cliente_id, ativo_id, tipo_contrato, modelo, descricao, inicio, fim, valor, status, dados_modelo').eq('id', contratoId).maybeSingle();
    if (error || !row) { toast(error?.message || 'Contrato não encontrado.', 'erro'); return; }
    let campos = [];
    try { campos = await camposDoTipo(row.tipo_contrato); } catch (e) { toast(e?.message || 'Não consegui ler os campos do tipo.', 'erro'); return; }
    let partes = { usados: [], outras: [] }, partesPorCampo = {};
    try { ({ partes, partesPorCampo } = await partesDosCampos(row.cliente_id, campos)); } catch (e) { console.warn('[contrato-catalogo] partes:', e?.message || e); } // v1.4.0
    const tipoNome = (tiposCache || []).find(t => t.codigo === row.tipo_contrato)?.nome || 'Contrato';
    // v1.1.0 — aplicação com só a aplicação inicial: o valor aplicado pode ser corrigido aqui
    let inicial = null, notaInicial = '';
    if (row.modelo === 'investimento' && !String(row.tipo_contrato || '').startsWith('inv_rv_') && campos.some(c => c.chave === 'aplicado_inicial')) {
        const { data: movs } = await db().from('lancamentos').select('id, categoria, valor, data_pagamento, vencimento')
            .eq('contrato_id', row.id).in('categoria', ['inv_aplicacao', 'inv_resgate', 'inv_amortizacao']).eq('status', 'realizado');
        if ((movs || []).length === 1 && movs[0].categoria === 'inv_aplicacao') {
            inicial = { id: movs[0].id, valor: Number(movs[0].valor), data: String(movs[0].data_pagamento || movs[0].vencimento || row.inicio).slice(0, 10) };
            campos = campos.map(c => (c.chave === 'aplicado_inicial'
                ? { ...c, opcoes: { ...(c.opcoes || {}), so_criacao: false }, ajuda: 'Corrige a aplicação inicial: o lançamento no Financeiro e o histórico de valor, na data da aplicação.' } : c));
            row.dados_modelo = { ...(row.dados_modelo || {}), aplicado_inicial: inicial.valor };
        } else if ((movs || []).length > 1) {
            notaInicial = '<p class="rz-desc">O valor aplicado já tem outros movimentos: corrija no Financeiro da aplicação, tocando no lançamento.</p>';
        }
    }
    const ctx = { novo: false, prefixo: 'cce-', row, partes, partesPorCampo, infoBtn };
    // v1.2.0 — T: Tesouro pelo título
    let inv = null, titulos = null;
    if (campos.some(c => c.chave === 'titulo')) { try { inv = await import('./investimentos.js'); titulos = await inv.prepararTitulo(campos, ctx); } catch (e) { console.warn('[contrato-catalogo] títulos:', e?.message || e); } }
    abrirSheetForm({
        titulo: row.modelo === 'investimento' ? 'Editar aplicação' : 'Editar contrato', sub: tipoNome,
        corpo: camposHtml(campos, ctx) + notaInicial, rotuloSalvar: 'Salvar',
        aoSalvar: async () => {
            const r = lerCampos(document, campos, ctx);
            if (!r.ok) { toast(r.erro, 'erro'); return false; }
            const dados = { ...(row.dados_modelo || {}), ...r.dados };
            Object.keys(dados).forEach(k => { if (dados[k] === null) delete dados[k]; });
            const { error: e1 } = await db().from('contratos').update({ ...r.colunas, dados_modelo: dados }).eq('id', row.id);
            if (e1) { toast(e1.message || 'Não consegui salvar.', 'erro'); return false; }
            await papeisDoContratoGravar(row.id, row.cliente_id, r); // v1.4.0 — todas as partes
            if (inicial) {
                try { await corrigirInicial(row, inicial, Number(dados.aplicado_inicial || 0), String(r.colunas.inicio || row.inicio || inicial.data).slice(0, 10)); }
                catch (e) { toast(e?.message || 'Dados salvos, mas o valor aplicado não foi corrigido.', 'erro'); return false; }
            }
            toast('Salvo', 'sucesso');
            try { if (typeof window.carregarContratosSupabase === 'function' && typeof contratos !== 'undefined') contratos = await window.carregarContratosSupabase(); } catch (_) { /* a ficha relê do banco */ } // eslint-disable-line no-global-assign
            if (aoSalvar) aoSalvar(); else if (typeof window.abrirFichaContrato === 'function') window.abrirFichaContrato(row.id);
            return true;
        },
    });
    setTimeout(() => { ligarCampos(document, campos, ctx); if (inv && titulos) inv.ligarTitulo(document, titulos, 'cce-'); ligarInfos(document, campos); icones(); }, 0);
}

// v1.3.0 — Novo contrato pelo catálogo (tipos com formulario = 'catalogo' fora de Investimentos, que tem formulário próprio)
// a: ativo da ficha (id, cliente_id, nome_exibicao); tipo: { codigo, nome, modelo }
export async function abrirNovoContratoCatalogo(a, tipo, { aoConcluir } = {}) {
    if (typeof abrirSheetForm !== 'function') { toast('Abra pelo app principal.', 'erro'); return; }
    if (typeof rzMostrarBloqueio === 'function' && rzMostrarBloqueio('contratos.criar')) return;
    let campos = [], partes = { usados: [], outras: [] }, partesPorCampo = {};
    try {
        campos = await camposDoTipo(tipo.codigo);
        ({ partes, partesPorCampo } = await partesDosCampos(a.cliente_id, campos)); // v1.4.0
    } catch (e) { toast(e?.message || 'Não consegui ler os campos do tipo.', 'erro'); return; }
    if (!campos.length) { toast('Este tipo ainda não tem campos no catálogo.', 'erro'); return; }
    const ctx = { novo: true, prefixo: 'ccn-', row: {}, partes, partesPorCampo, infoBtn };
    abrirSheetForm({
        titulo: tipo.nome, sub: a.nome_exibicao || '', rotuloSalvar: 'Salvar contrato',
        corpo: camposHtml(campos, ctx),
        aoSalvar: async () => {
            const r = lerCampos(document, campos, ctx);
            if (!r.ok) { toast(r.erro, 'erro'); return false; }
            const dados = { ...r.dados }; Object.keys(dados).forEach(k => { if (dados[k] === null) delete dados[k]; });
            if (r.parte?.nome && !dados.empregador_nome && campos.some(c => c.destino === 'dados:empregador_nome')) dados.empregador_nome = r.parte.nome;
            try {
                // o uso do modelo nasce do próprio contrato (gatilho do banco), como no aluguel
                // EXCECAO-CAN08: não existe fn_* de criar contrato; é o mesmo caminho da aplicação (investimentos.js criarAplicacao), sob RLS
                const { data: con, error } = await db().from('contratos').insert({
                    cliente_id: a.cliente_id, ativo_id: a.id, modelo: tipo.modelo, tipo_contrato: tipo.codigo, status: 'ativo', ...r.colunas, dados_modelo: dados,
                }).select('id').single();
                if (error) throw error;
                await papeisDoContratoGravar(con.id, a.cliente_id, r); // v1.4.0
                toast('Contrato salvo', 'sucesso');
                try { if (typeof window.carregarContratosSupabase === 'function' && typeof contratos !== 'undefined') contratos = await window.carregarContratosSupabase(); } catch (_) { /* a ficha relê do banco */ } // eslint-disable-line no-global-assign
                window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
                if (aoConcluir) aoConcluir(con.id); else if (typeof window.abrirFichaContrato === 'function') window.abrirFichaContrato(con.id);
                return true;
            } catch (e) { toast(e?.message || 'Não consegui salvar o contrato.', 'erro'); return false; }
        },
    });
    setTimeout(() => { ligarCampos(document, campos, ctx); ligarInfos(document, campos); icones(); }, 0);
}
