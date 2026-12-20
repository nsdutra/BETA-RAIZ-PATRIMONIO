// ============================================================================
// financeiro-resumo.js — Raiz Patrimônio · Financeiro › Resumo: o mês em linhas, com o % de cada linha
// Versão: 1.2.0 · 19/12/2026
//
// v1.2.0 (19/12/2026, sessão 20261219-2305-financeiro-natureza, demanda 6ab1335a; PLANO_EXECUCAO_FINANCEIRO_POR_NATUREZA_RAIZ v1.3.0, de
//   acordo do Nicola 19/12 23:04) — o Resumo passa a ser o mesmo quadro de Recebimentos e Saídas (financeiro-natureza.js quadroRender):
//   linhas Resultado (Receitas, Despesas, Resultado) e Movimentação (Investimento, Capital, Pessoal, Movimentação), fecho "Ficou no
//   caixa", colunas Previsto · Realizado · Atraso · A vencer. As colunas Previsto e Realizado substituem os chips Caixa/Competência
//   (D6); a coluna de % sai. Toque numa linha abre as categorias. Sem lançamentos na tela. Versão anterior: 1.1.0
//
// v1.1.0 (18/11/2026, sessão 20261118-1440-financeiro-lente, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0 Onda 5 · fatia 5a, LEVANTAMENTO_LENTE_MULTI_RAMO_RAIZ v1.0.0, de acordo do Nicola 18/11 14:36) — p_ramos com a lista de ramos marcados na lente (fn_financeiro_resumo_mes já aceita a lista;
//   lançamento sem ativo só entra com todos os ramos). Versão anterior: 1.0.0
//
// v1.0.0 (17/11/2026, sessão 20261117-1540-financeiro-resumo, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0, Onda 3,
// decisão D2; de acordo do Nicola 16/11 23:44 e "vamos em frente" 17/11 15:33; protótipo PROTOTIPO_FINANCEIRO_REVISAO_RAIZ
// v1.4.0, aba Resumo) — criação. A primeira aba do Financeiro:
//   · Caixa (o que entrou e saiu) · Competência (o que era do mês, com o em atraso);
//   · as linhas, em ordem: Receitas, Despesas, Resultado da operação, Investimento, Financiamento, Resultado do mês, Sócios e
//     Ficou no caixa (Caixa) ou Resultado retido (Competência). Sócios = retiradas (regulares e extraordinárias) e as despesas
//     de natureza pessoal;
//   · uma coluna de %: sobre as receitas (sem receita no recorte, sobre o que entrou); nas linhas abertas, a parte no grupo;
//   · cada linha abre as categorias. Sem frases repetindo os números (D2).
// Os números vêm do banco (fn_financeiro_resumo_mes, F3), com a mesma base de Recebimentos e Saídas; o módulo só soma as
// linhas que o banco devolve para desenhar os grupos. A lente de ramos de hoje (um ramo ou todos) é respeitada.
// ============================================================================
export const VERSAO = '1.2.0';

import { quadroRender } from './financeiro-natureza.js';

/**
 * Desenha a aba Resumo. ctx: { el, dbAuth, clienteId, competencia ('AAAA-MM-01'), ramo ('tudo' ou código), ramos (2+ códigos ou null), nomeRamo, contaId }.
 */
export async function resumoRender(ctx) {
    if (!ctx || !ctx.el) return;
    return quadroRender({ el: ctx.el, dbAuth: ctx.dbAuth, clienteId: ctx.clienteId, competencia: ctx.competencia,
        ramos: ctx.ramos || (ctx.ramo && ctx.ramo !== 'tudo' ? [ctx.ramo] : null), contaId: ctx.contaId || null, tipo: 'resumo' });
}
