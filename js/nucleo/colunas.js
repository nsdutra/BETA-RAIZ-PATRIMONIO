// ============================================================================
// nucleo/colunas.js — Raiz Patrimônio · Núcleo de plataforma · colunas no padrão executivo (REGRAS §18.1)
// Versão: 1.1.0 · 30/12/2026
//
// v1.1.0 (30/12/2026, sessão 20261230-1318-graficos-largura, demanda e1736e90; Nicola 30/12 13:18: "mais um card com letras grandes no computador")
// — naLargura: o gráfico desenha na largura real do cartão, e a letra fica do mesmo tamanho no celular e no computador. As colunas já usam;
// serve a qualquer gráfico em SVG com texto. Versão anterior: 1.0.0.
//
// v1.0.0 (25/11/2026, sessão 20261125-0000-investimentos-i0, demandas e5d269c2 e fd3898f7; PLANO_EXECUCAO_I0_CARD_VALOR_DO_BEM_RAIZ
// v1.0.0, de acordo do Nicola 24/11 23:59 "Pode fazer") — criação. O desenho de colunas que vivia preso dentro do resultados.js
// (colunasExecutivasSvg, v2.4.0, dem f0ab422d) passa a ser comum: o Resultado mês a mês e o card Valor do bem (cofre-ativos.js)
// desenham com a mesma função. Ganha rótulos livres (meses de anos diferentes, anos) e dois estados de coluna:
//   · estimado (rz-col-est): o período repete o último valor conhecido;
//   · projeção (rz-col-proj): contorno tracejado — usada a partir da I1 (aplicação com indexador); imóvel não tem (D5).
// O que NÃO muda: zero na base, sem eixo e sem grade, valor em cima na unidade da linha de baixo, cinza com um destaque só.
// ============================================================================
export const VERSAO = '1.1.0';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// computador (≥ 1024 px com o Hoje em colunas): o gráfico desenha mais largo; o texto fica na escala do app
export const rzDesk = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(min-width:1024px)').matches;

// v1.1.0 — gráfico na largura real. O SVG de largura fixa (viewBox 320 com width 100%) ampliava a letra junto no cartão largo.
// desenhar(W) devolve o <svg> para W px. O texto do HTML já traz o desenho na largura base; ao entrar na tela, <rz-graf> refaz na largura
// do cartão e acompanha quando ela muda. Só os atributos são trocados: os toques ligados nas barras continuam valendo.
// A estrutura do SVG não pode depender de W. Abaixo da largura base nada muda.
const desenhos = new Map();
const chaveDe = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return `${h.toString(36)}-${t.length}`; };
function copiarAtributos(de, para) {
    for (const a of de.attributes) if (para.getAttribute(a.name) !== a.value) para.setAttribute(a.name, a.value);
    for (let i = 0; i < de.children.length; i++) if (para.children[i]) copiarAtributos(de.children[i], para.children[i]);
}
if (typeof customElements !== 'undefined' && !customElements.get('rz-graf')) {
    customElements.define('rz-graf', class extends HTMLElement {
        connectedCallback() {
            this.ajustar();
            if (typeof ResizeObserver === 'function') { this.obs = this.obs || new ResizeObserver(() => this.ajustar()); this.obs.observe(this); }
        }
        disconnectedCallback() { this.obs?.disconnect(); }
        ajustar() {
            const d = desenhos.get(this.dataset.g), svg = this.querySelector('svg'), w = Math.round(this.clientWidth);
            if (!d || !svg || !w) return;
            const W = Math.max(w, d.base);
            if (W === svg.viewBox.baseVal.width) return;
            const t = document.createElement('template'); t.innerHTML = d.desenhar(W);
            copiarAtributos(t.content.querySelector('svg'), svg);
        }
    });
}
export function naLargura(desenhar, base = 320, estilo = '') {
    const svg = desenhar(base), k = chaveDe(svg);
    desenhos.set(k, { desenhar, base });
    return `<rz-graf data-g="${k}" style="display:block;${estilo}">${svg}</rz-graf>`;
}

// Unidade da linha de baixo: R$ mi com 1 casa; R$ mil sem casa (com 1 casa abaixo de 10 mil)
export function unidadeColunas(valores) {
    const maxAbs = Math.max(0, ...valores.map(v => Math.abs(v)));
    if (maxAbs >= 1e6) return { div: 1e6, casas: 1, rotulo: 'R$ mi' };
    return { div: 1e3, casas: maxAbs >= 1e4 ? 0 : 1, rotulo: 'R$ mil' };
}
export function numeroNaUnidade(v, u) {
    const x = v / u.div;
    const casas = u.casas === 0 && Math.abs(x) < 1 ? 1 : u.casas; // −729 em R$ mil vira −0,7, nunca −1
    const s = Math.abs(x).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
    return (x < 0 ? '−' : '') + s;
}
// "R$ 748 mil" / "R$ 1,2 mi" — para a frase-conclusão
export function valorNaUnidade(v, u) {
    return `R$ ${numeroNaUnidade(v, u)} ${u.rotulo === 'R$ mi' ? 'mi' : 'mil'}`;
}

/**
 * Colunas no padrão executivo.
 * @param {number[]} valores
 * @param {object} o
 *   rotulos        texto embaixo de cada coluna (obrigatório)
 *   unidade        de unidadeColunas(valores)
 *   destaque       índice da coluna em --pine (uma só)
 *   alerta         índice da coluna em --warning
 *   estados        por coluna: 'real' (padrão) | 'est' | 'proj'
 *   futuroAPartir  rótulos deste índice em diante ficam apagados (mês que ainda não chegou)
 *   classeBarra    classe do <g> de cada coluna (toque)
 *   dados          (i) => atributos extras do <g> (padrão data-i="i")
 *   rotuloAria     texto para leitor de tela
 */
export function colunasSvg(valores, { rotulos = [], unidade, destaque = -1, alerta = -1, estados = null, futuroAPartir = Infinity,
    classeBarra = '', dados = null, rotuloAria = '' } = {}) {
    const n = valores.length || 1;
    return naLargura((W) => { // v1.1.0
    const TOPO = 16, AREA = 112, BAIXO = 14, MES = 14;
    const max = Math.max(0, ...valores), min = Math.min(0, ...valores);
    const faixa = (max - min) || 1;
    const yZero = TOPO + AREA * (max / faixa);
    const H = TOPO + AREA + BAIXO + MES;
    const passo = W / n, larg = Math.min(passo * 0.62, 36);
    const colunas = valores.map((v, i) => {
        const cx = i * passo + passo / 2;
        const h = Math.max(Math.abs(v) / faixa * AREA, v ? 1.5 : 0);
        const y = v >= 0 ? yZero - h : yZero;
        const est = estados ? estados[i] : 'real';
        const cls = v < 0 ? 'rz-col-neg' : i === alerta ? 'rz-col-warn' : i === destaque ? 'rz-col-hl'
            : est === 'proj' ? 'rz-col-proj' : est === 'est' ? 'rz-col-est' : 'rz-col';
        const barra = v ? `<rect class="${cls}" x="${(cx - larg / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${larg.toFixed(1)}" height="${h.toFixed(1)}" rx="2"/>` : '';
        const valor = v ? `<text class="rz-col-v${v < 0 ? ' rz-col-v-neg' : ''}" x="${cx.toFixed(1)}" y="${(v >= 0 ? y - 4 : y + h + 11).toFixed(1)}" text-anchor="middle">${numeroNaUnidade(v, unidade)}</text>` : '';
        const rot = `<text class="rz-col-m${i >= futuroAPartir || est === 'proj' ? ' rz-col-fut' : ''}" x="${cx.toFixed(1)}" y="${H - 3}" text-anchor="middle">${esc(rotulos[i] ?? '')}</text>`;
        const alvo = `<rect class="rz-col-alvo" x="${(i * passo).toFixed(1)}" y="0" width="${passo.toFixed(1)}" height="${H}"/>`;
        const attrs = dados ? dados(i) : `data-i="${i}"`;
        return `<g${classeBarra ? ` class="${classeBarra}"` : ''} ${attrs}>${barra}${valor}${rot}${alvo}</g>`;
    }).join('');
    return `<svg class="rz-cols" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(rotuloAria)}"><line class="rz-col-base" x1="0" x2="${W}" y1="${yZero.toFixed(1)}" y2="${yZero.toFixed(1)}"/>${colunas}</svg>`;
    });
}

// Legenda só com os estados que aparecem (REGRAS §18 regra 3: rótulo direto, cor nunca é a única pista)
export function legendaColunas(estados = []) {
    const temEst = estados.includes('est'), temProj = estados.includes('proj');
    if (!temEst && !temProj) return '';
    return `<div class="rz-cols-leg">${temEst ? '<span><i class="rz-cols-leg-est"></i>estimado (repete o último valor)</span>' : ''}${temProj ? '<span><i class="rz-cols-leg-proj"></i>projeção</span>' : ''}</div>`;
}
