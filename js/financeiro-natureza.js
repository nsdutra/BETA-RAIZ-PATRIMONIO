// ============================================================================
// financeiro-natureza.js — Raiz Patrimônio · Financeiro por natureza: o quadro Resultado + Movimentação das 3 abas
//                          (Resumo, Recebimentos, Saídas), os grupos das listas e a lente de ramos nas listas
// Versão: 1.0.1 · 19/12/2026
//
// v1.0.1 (19/12/2026, sessão 20261219-2325-financeiro-natureza-fix, demanda 6ab1335a; achado do Nicola 23:22 "Texto minúsculo, dados
//   encavalados e quebra de a vencer") — no celular, com valores na casa dos milhões, as 4 colunas de 48 px não cabiam ao lado do nome.
//   Cada linha do quadro passa a ter o nome em cima (largura toda, --fs-corpo) e os 4 números embaixo em colunas iguais (--fs-sec);
//   cabeçalho das colunas sem quebra; de 1 milhão para cima o número vai curto ("2,14 mi"). Versão anterior: 1.0.0
//
// v1.0.0 (19/12/2026, sessão 20261219-2305-financeiro-natureza, demanda 6ab1335a; PLANO_EXECUCAO_FINANCEIRO_POR_NATUREZA_RAIZ v1.3.0,
//   de acordo do Nicola 19/12 23:04 "Pode executar", com os ajustes do mesmo recado: sem a linha de título do quadro, colunas
//   "Atraso" e "A vencer", sem "R$" no cabeçalho) — criação.
//   · familia(natureza): operação → Resultado; investimento, financiamento/sócios e pessoal → Movimentação (D1).
//   · quadroRender(ctx): a tabela das 3 abas, linhas Resultado e Movimentação, colunas Previsto · Recebido/Pago/Realizado ·
//     Atraso · A vencer (D4/D6). Números do banco: fn_financeiro_resumo_mes, visão competência (previsto e atraso) e visão
//     caixa (realizado); A vencer = previsto − realizado − atraso. Toque numa linha abre as categorias (raiz do catálogo).
//   · gruposHtml(itens, opcoes): blocos Resultado e Movimentação com um cartão por categoria raiz e os lançamentos por data (D2).
//   · lenteRamos() / naLente(ativoId): a lente do topo (um ou mais ramos) também nas listas; lançamento sem bem só aparece com
//     todos os ramos, a mesma regra da fn_financeiro_resumo_mes (D7).
//   · CSS do quadro e das linhas do Financeiro (3 tamanhos de letra, descrição em até 2 linhas) injetado uma vez (D8).
// ============================================================================
export const VERSAO = '1.0.1';

const num = (v) => Number(v) || 0;
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inteiro = (v) => {
    const a = Math.abs(v), sinal = v < -0.004 ? '−' : '';
    if (a >= 1e6) return sinal + (a / 1e6).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' mi'; // v1.0.1 — cabe na coluna
    return sinal + Math.round(a).toLocaleString('pt-BR');
};
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };

export const ROTULO_FAMILIA = { inv: 'Investimento', cap: 'Capital', pes: 'Pessoal' };

/** Família do lançamento pela natureza (do lançamento; se vazia, da categoria): res | inv | cap | pes. */
export function familia(natureza) {
    if (!natureza || natureza === 'operacao') return 'res';
    if (natureza === 'investimento') return 'inv';
    if (natureza === 'pessoal') return 'pes';
    return 'cap'; // financiamento e retiradas de sócios
}

// ---- lente de ramos (a do topo) -------------------------------------------------------------------------------
/** Ramos escolhidos na lente (null = todo o patrimônio). */
export function lenteRamos() {
    const varios = Array.isArray(window.RZ_RAMOS_LENTE) && window.RZ_RAMOS_LENTE.length > 1 ? window.RZ_RAMOS_LENTE : null;
    if (varios) return varios;
    const um = (typeof geralRamoFiltro !== 'undefined' && geralRamoFiltro) ? geralRamoFiltro : 'tudo';
    return um === 'tudo' ? null : [um];
}
/** O lançamento (pelo bem) entra na lente? Sem lente, tudo entra; com lente, só bem de um ramo escolhido. */
export function naLente(ativoId, ramos = lenteRamos()) {
    if (!ramos) return true;
    if (!ativoId) return false;
    const mapa = (typeof RZ_RAMO_ATIVO !== 'undefined' && RZ_RAMO_ATIVO) ? RZ_RAMO_ATIVO : {};
    return ramos.includes(mapa[ativoId]);
}

// ---- catálogo (raiz da categoria) --------------------------------------------------------------------------
let catalogo = null, catalogoPromessa = null;
function carregarCatalogo(dbAuth) {
    if (catalogo) return Promise.resolve(catalogo);
    if (!catalogoPromessa) catalogoPromessa = dbAuth.from('lancamento_categorias').select('codigo,nome,categoria_pai').then(({ data }) => {
        catalogo = new Map((data || []).map(c => [c.codigo, c]));
        return catalogo;
    }).catch(() => { catalogoPromessa = null; return new Map(); });
    return catalogoPromessa;
}
/** Categoria raiz { chave, nome } de um código (usa o catálogo já carregado; sem ele, a própria categoria). */
export function raizDe(codigo, nomeFolha, cat = catalogo) {
    const c = cat && codigo ? cat.get(codigo) : null;
    const r = c && c.categoria_pai && cat.get(c.categoria_pai) ? cat.get(c.categoria_pai) : c;
    return r ? { chave: r.codigo, nome: r.nome } : { chave: codigo || 'outras', nome: nomeFolha || 'Outras' };
}

// ---- CSS (uma vez) -----------------------------------------------------------------------------------------
function garantirCss() {
    if (document.getElementById('rz-fin-nat-css')) return;
    const s = document.createElement('style');
    s.id = 'rz-fin-nat-css';
    s.textContent = `
.rz-q{padding:4px 0 6px}
.rz-q-l{box-sizing:border-box;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:6px;row-gap:1px;align-items:baseline;width:100%;padding:7px 12px;border:0;background:none;font:inherit;color:var(--ink);text-align:left}
button.rz-q-l{cursor:pointer}
.rz-q-l>span{grid-column:1/-1;display:flex;align-items:center;gap:4px;min-width:0;font-size:var(--fs-corpo);font-weight:500;line-height:1.3}
.rz-q-l>span svg,.rz-q-l>span i{width:14px;height:14px;flex:none;color:var(--muted);transition:transform .15s}
.rz-q-l.rz-on>span svg{transform:rotate(90deg)}
.rz-q-l>b{font-size:var(--fs-sec);font-weight:500;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:clip}
.rz-q-l>b.rz-q-bad{color:var(--danger)}
.rz-q-cab{padding-top:8px;padding-bottom:4px;border-bottom:1px solid var(--line)}
.rz-q-cab>span{display:none}
.rz-q-cab>b{font-size:var(--fs-min);font-weight:600;color:var(--muted);white-space:nowrap}
.rz-q-bl{padding:10px 12px 0;font-size:var(--fs-min);font-weight:600;color:var(--sage);text-transform:uppercase;letter-spacing:.04em}
.rz-q-f{padding-top:3px;padding-bottom:5px}
.rz-q-f>span{padding-left:18px;font-size:var(--fs-sec);font-weight:400;color:var(--muted)}
.rz-q-f>b{color:var(--muted)}
.rz-q-sub{border-top:1px solid var(--line)}
.rz-q-sub>span{font-weight:600}
.rz-q-sub>b{font-weight:600}
.rz-q-fim{background:var(--tile)}
.rz-q-nota{font-size:var(--fs-sec);color:var(--muted);margin:6px 4px 0}
#tab-mensal .rz-group,#tab-saidas .rz-group{font-size:var(--fs-min)}
#tab-mensal .rz-card-h h3,#tab-saidas .rz-card-h h3{font-size:var(--fs-corpo);font-weight:600}
#tab-mensal .rz-card-h .rz-sub,#tab-saidas .rz-card-h .rz-sub{font-size:var(--fs-sec);white-space:nowrap}
#tab-mensal .rz-row .rz-tx b,#tab-saidas .rz-row .rz-tx b{font-size:var(--fs-corpo);font-weight:500;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.3}
#tab-mensal .rz-row .rz-tx span,#tab-saidas .rz-row .rz-tx span{font-size:var(--fs-sec)}
#tab-mensal .rz-row .rz-rt b,#tab-saidas .rz-row .rz-rt b{font-size:var(--fs-corpo);font-weight:600}
#tab-mensal .rz-row .rz-st,#tab-saidas .rz-row .rz-st{font-size:var(--fs-min)}`;
    document.head.appendChild(s);
}

// ---- quadro -----------------------------------------------------------------------------------------------
const abertos = new Set();
const pedidos = new Map();

/**
 * Desenha o quadro. ctx: { el, dbAuth, clienteId, competencia ('AAAA-MM-01'), ramos (lista ou null), contaId, tipo: 'resumo' | 'recebimento' | 'saida',
 *   aoTocarAtraso (opcional: o atraso do Total vira atalho, como era o KPI "Em atraso") }.
 */
export async function quadroRender(ctx) {
    const el = ctx.el;
    if (!el) return;
    garantirCss();
    const pedido = (pedidos.get(el) || 0) + 1; pedidos.set(el, pedido);
    if (!el.innerHTML) el.innerHTML = '<p class="rz-desc" style="text-align:center;padding:12px 0">Carregando…</p>';
    let comp = [], caixa = [];
    try {
        const args = (visao) => ({ p_cliente_id: ctx.clienteId, p_competencia: ctx.competencia, p_visao: visao, p_ramos: ctx.ramos || null, p_conta_id: ctx.contaId || null });
        const [rc, rx] = await Promise.all([
            ctx.dbAuth.rpc('fn_financeiro_resumo_mes', args('competencia')),
            ctx.dbAuth.rpc('fn_financeiro_resumo_mes', args('caixa')),
            carregarCatalogo(ctx.dbAuth),
        ]);
        if (rc.error) throw rc.error;
        if (rx.error) throw rx.error;
        comp = rc.data || []; caixa = rx.data || [];
    } catch (e) {
        if (pedidos.get(el) !== pedido) return;
        el.innerHTML = `<div class="rz-card"><p class="rz-desc">Não consegui montar o quadro: ${esc(e.message || e)}</p></div>`;
        return;
    }
    if (pedidos.get(el) !== pedido) return;
    desenhar(ctx, comp, caixa);
}

function desenhar(ctx, comp, caixa) {
    const tipo = ctx.tipo;
    const dir = tipo === 'recebimento' ? 'entrada' : tipo === 'saida' ? 'saida' : null;
    // linhas do banco → { fam, dir, raiz, nome, prev, real, atr }; em Saídas as retiradas de sócios ficam de fora (vivem em Pessoas)
    const vale = (l) => (!dir || l.direcao === dir) && !(dir === 'saida' && l.natureza === 'socios');
    const sinal = (l) => (dir ? 1 : (l.direcao === 'entrada' ? 1 : -1));
    const mapa = new Map();
    const pega = (l) => {
        const r = raizDe(l.categoria, l.categoria_nome);
        const fam = familia(l.natureza);
        const k = [fam, dir ? '' : l.direcao, r.chave].join('|');
        if (!mapa.has(k)) mapa.set(k, { fam, dir: l.direcao, raiz: r.chave, nome: r.nome, prev: 0, real: 0, atr: 0 });
        return mapa.get(k);
    };
    comp.filter(vale).forEach(l => { const x = pega(l); x.prev += sinal(l) * num(l.valor); x.atr += sinal(l) * num(l.em_atraso); });
    caixa.filter(vale).forEach(l => { const x = pega(l); x.real += sinal(l) * num(l.valor); });
    const linhas = [...mapa.values()];
    const cols = (ls) => { const p = ls.reduce((s, x) => s + x.prev, 0), r = ls.reduce((s, x) => s + x.real, 0), a = ls.reduce((s, x) => s + x.atr, 0);
        let v = p - r - a; if (Math.abs(v) < 0.5) v = 0; return [p, r, a, v]; };
    const cel = (vs) => vs.map((v, i) => `<b${i === 2 && Math.abs(v) > 0.004 ? ' class="rz-q-bad"' : ''}>${Math.abs(v) > 0.004 ? inteiro(v) : '–'}</b>`).join('');
    const linha = (k, rotulo, ls) => {
        if (!ls.length) return '';
        const cats = ls.slice().sort((a, b) => Math.abs(b.prev) - Math.abs(a.prev));
        const pode = cats.length > 1;
        const ab = pode && abertos.has(tipo + k);
        let h = pode
            ? `<button type="button" class="rz-q-l${ab ? ' rz-on' : ''}" data-q-g="${tipo + k}" aria-expanded="${ab}"><span><svg data-lucide="chevron-right"></svg>${esc(rotulo)}</span>${cel(cols(ls))}</button>`
            : `<div class="rz-q-l"><span><i></i>${esc(rotulo)}</span>${cel(cols(ls))}</div>`;
        if (ab) h += cats.map(c => `<div class="rz-q-l rz-q-f"><span>${esc(c.nome)}</span>${cel(cols([c]))}</div>`).join('');
        return h;
    };
    const sub = (rotulo, ls, fim) => {
        let c = cel(cols(ls));
        if (fim && ctx.aoTocarAtraso) { const v = cols(ls)[2]; if (Math.abs(v) > 0.004) c = c.replace('<b class="rz-q-bad">', '<b class="rz-q-bad" role="button" tabindex="0" data-q-atraso style="cursor:pointer;text-decoration:underline">'); }
        return `<div class="rz-q-l rz-q-sub${fim ? ' rz-q-fim' : ''}"><span>${esc(rotulo)}</span>${c}</div>`;
    };
    const res = linhas.filter(x => x.fam === 'res'), mov = linhas.filter(x => x.fam !== 'res');
    const rot2 = tipo === 'recebimento' ? 'Recebido' : tipo === 'saida' ? 'Pago' : 'Realizado';
    let corpo = `<div class="rz-q-l rz-q-cab"><span></span><b>Previsto</b><b>${rot2}</b><b>Atraso</b><b>A vencer</b></div>`;
    if (!linhas.length) {
        ctx.el.innerHTML = `<div class="rz-card rz-list rz-q">${corpo}<p class="rz-desc" style="padding:6px 12px 10px">Nada lançado neste mês.</p></div>`;
        return;
    }
    corpo += '<div class="rz-q-bl">Resultado</div>';
    if (dir) corpo += linha('r', dir === 'entrada' ? 'Receitas' : 'Despesas', res);
    else corpo += linha('rec', 'Receitas', res.filter(x => x.dir === 'entrada')) + linha('desp', 'Despesas', res.filter(x => x.dir === 'saida')) + sub('Resultado', res);
    if (mov.length) {
        corpo += '<div class="rz-q-bl">Movimentação</div>';
        corpo += ['inv', 'cap', 'pes'].map(f => linha('m' + f, ROTULO_FAMILIA[f], mov.filter(x => x.fam === f))).join('');
        if (!dir) corpo += sub('Movimentação', mov);
    }
    corpo += dir ? sub('Total', linhas, true) : sub('Ficou no caixa', linhas, true);
    const nota = dir ? '' : '<p class="rz-q-nota">Entradas somam e saídas subtraem. Movimentação não entra no resultado. Toque numa linha para ver as categorias.</p>';
    ctx.el.innerHTML = `<div class="rz-card rz-list rz-q">${corpo}</div>${nota}`;
    ctx.el.querySelectorAll('[data-q-g]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.qG;
        if (abertos.has(k)) abertos.delete(k); else abertos.add(k);
        desenhar(ctx, comp, caixa);
    }));
    ctx.el.querySelector('[data-q-atraso]')?.addEventListener('click', () => ctx.aoTocarAtraso());
    icones();
}

// ---- grupos das listas ---------------------------------------------------------------------------------------
/**
 * Blocos Resultado e Movimentação com um cartão por categoria raiz, lançamentos por data.
 * itens: [{ natureza, categoria, categoriaNome, data ('AAAA-MM-DD'), valor, html }]
 * opcoes: { moeda(v), semRotuloResultado (o bloco Resultado já foi aberto acima), cartoesAntes: { res: html, mov: html }, depois: { mov: html } }
 */
export function gruposHtml(itens, opcoes = {}) {
    garantirCss();
    const moeda = opcoes.moeda || ((v) => 'R$ ' + num(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    const blocos = [['res', 'Resultado'], ['mov', 'Movimentação']];
    return blocos.map(([b, rotulo]) => {
        const doBloco = itens.filter(i => (familia(i.natureza) === 'res') === (b === 'res'));
        const extraAntes = opcoes.cartoesAntes?.[b] || '', extraDepois = opcoes.depois?.[b] || '';
        if (!doBloco.length && !extraAntes && !extraDepois) return '';
        const cartoes = new Map();
        doBloco.slice().sort((x, y) => String(x.data || '').localeCompare(String(y.data || ''))).forEach(i => {
            const r = i.cartao || raizDe(i.categoria, i.categoriaNome);
            const fam = familia(i.natureza);
            const k = (b === 'mov' ? fam + '|' : '') + r.chave;
            if (!cartoes.has(k)) cartoes.set(k, { nome: r.nome, fam, itens: [] });
            cartoes.get(k).itens.push(i);
        });
        const rot = (b === 'res' && opcoes.semRotuloResultado) ? '' : `<div class="rz-group">${rotulo}</div>`; // o total está no quadro
        return rot + extraAntes + [...cartoes.values()].map(c => `<div class="rz-card rz-list"><div class="rz-card-h"><h3>${esc(c.nome)}</h3><span class="rz-sub">${b === 'mov' ? ROTULO_FAMILIA[c.fam] + ' · ' : ''}${moeda(c.itens.reduce((s, i) => s + num(i.valor), 0))}</span></div>${c.itens.map(i => i.html).join('')}</div>`).join('') + extraDepois;
    }).join('');
}
/** Garante o catálogo carregado (para raizDe) — chamado pelas listas antes de agrupar. */
export function garantirCatalogo(dbAuth) { return carregarCatalogo(dbAuth); }
export function catalogoPronto() { return !!catalogo; }
