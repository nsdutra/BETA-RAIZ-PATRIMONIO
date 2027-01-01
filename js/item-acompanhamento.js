// ============================================================================
// js/item-acompanhamento.js — Raiz Patrimônio · Como acompanhar um item de controle
// Versão: 1.1.0 · 01/01/2027
//
// v1.1.0 (01/01/2027, sessão 20270101-1555-avisos-automaticos, demanda 885410f9; FICHA_AVISOS_E_FALHAS_AUTOMATICAS_RAIZ v1.1.0, de acordo do
// Nicola 01/01 15:55) — Automático também no valor do veículo pela FIPE e na leitura dos relatórios dos gestores. Versão anterior: 1.0.0
//
// v1.0.0 (31/12/2026, sessão 20261231-1555-acompanhamento, demanda 3f7b38aa; FICHA_ACOMPANHAMENTO_ITENS_RAIZ v1.0.0, de acordo do Nicola
// 31/12 15:54) — criação. Uma escolha por item: Avisar, Só na agenda ou Automático (só onde o Raiz consegue fazer). A regra e o efeito nas
// ocorrências ficam no banco (gatilho do item); aqui só a escolha. Usado na ficha do item e na ficha da aplicação.
// ============================================================================
import * as api from './cofre-api.js';
import { estado } from './cofre-estado.js';

export const VERSAO = '1.1.0';

const OPCOES = {
    avisar: { titulo: 'Avisar', sub: 'Aparece na agenda e avisa', icone: 'bell' },
    agenda: { titulo: 'Só na agenda', sub: 'Aparece na agenda, sem aviso', icone: 'calendar' },
    automatico: { titulo: 'Automático', sub: 'O Raiz faz e avisa se falhar', icone: 'refresh-cw' },
};
export const rotuloAcompanhamento = (item) => OPCOES[item?.acompanhamento]?.titulo || 'Sem aviso';

// O Raiz consegue fazer este item? Mesma regra do gatilho: o modelo do tipo de aplicação diz (raiz_faz); fundo precisa do CNPJ.
export async function podeAutomatico(item) {
    if (item.acompanhamento === 'automatico') return true;
    if (!item.subtipo_id) return false;
    if (!item.contrato_id) { // v1.1.0 — item do bem ou da empresa: o catálogo diz (raiz_faz.*); veículo só com a versão da FIPE escolhida
        let escopo = 'empresa';
        if (item.ativo_id) {
            const { data: a } = await api.dbAuth.from('cofre_ativos').select('tipo_ativo, dados_especificos').eq('id', item.ativo_id).maybeSingle();
            if (!a || (a.tipo_ativo === 'veiculo' && !a.dados_especificos?.fipe?.modelo_cod)) return false;
            escopo = a.tipo_ativo;
        }
        const { data: m } = await api.dbAuth.from('cofre_modelos_item_controle').select('id').is('cliente_id', null).eq('ativo', true).eq('raiz_faz', true)
            .eq('escopo_tipo', 'codigo').eq('escopo_valor', 'raiz_faz.' + escopo).eq('subtipo_id', item.subtipo_id).limit(1);
        return !!(m || []).length;
    }
    const { data: c } = await api.dbAuth.from('contratos').select('tipo_contrato, dados_modelo').eq('id', item.contrato_id).maybeSingle();
    if (!c?.tipo_contrato || (c.tipo_contrato === 'inv_fundo' && !String(c.dados_modelo?.emissor_documento || '').trim())) return false;
    const { data: m } = await api.dbAuth.from('cofre_modelos_item_controle').select('id').is('cliente_id', null).eq('ativo', true).eq('raiz_faz', true)
        .eq('escopo_tipo', 'contrato_tipo').eq('escopo_valor', c.tipo_contrato).eq('subtipo_id', item.subtipo_id).limit(1);
    return !!(m || []).length;
}

// Abre a escolha e grava. Devolve o novo valor, ou null se nada mudou. `item`: id, titulo, acompanhamento, contrato_id, ativo_id, subtipo_id.
export async function escolherAcompanhamento(item) {
    if (typeof window.rzMostrarBloqueio === 'function' && window.rzMostrarBloqueio('cofre.controles.editar')) return null;
    const avisa = (t, tipo) => { if (typeof window.mostrarToast === 'function') window.mostrarToast(t, tipo); };
    let auto = false;
    try { auto = await podeAutomatico(item); } catch (e) { console.warn('[item-acompanhamento]', e?.message || e); }
    const chaves = auto ? ['automatico', 'avisar', 'agenda'] : ['avisar', 'agenda'];
    const novo = await window.rzEscolher({ titulo: 'Como acompanhar', sub: item.titulo || '',
        opcoes: chaves.map(k => ({ valor: k, titulo: OPCOES[k].titulo + (k === item.acompanhamento ? ' · escolha atual' : ''), sub: OPCOES[k].sub, icone: OPCOES[k].icone })) });
    if (!novo || novo === item.acompanhamento) return null;
    try {
        await api.atualizarItemControle(item.id, { acompanhamento: novo }); // o mesmo caminho do Editar item (CAN-08); a regra é do gatilho do item
        const { data } = await api.dbAuth.from('cofre_itens_controle').select('acompanhamento').eq('id', item.id).maybeSingle();
        if (data?.acompanhamento !== novo) { avisa('Seu perfil não pode mudar este item.', 'danger'); return null; }
    } catch (e) { avisa('Não consegui mudar: ' + (e?.message || e), 'danger'); return null; }
    try {
        await api.registrarHistoricoItemControle({ item_id: item.id, acao: 'editar', antes: { acompanhamento: item.acompanhamento ?? null },
            depois: { acompanhamento: novo }, pessoa_id: estado?.pessoa?.id || null, origem: 'app' });
    } catch (e) { console.warn('[item-acompanhamento] histórico:', e?.message || e); }
    avisa('Agora: ' + OPCOES[novo].titulo, 'success');
    return novo;
}
