// ============================================================================
// nucleo/lista-agrupada.js — Raiz Patrimônio · Núcleo de plataforma · agrupar, ordenar e filtrar listas longas
// Versão: 1.1.0 · 04/12/2026
//
// v1.1.0 (04/12/2026, sessão 20261204-2345-lista-agrupada-2, demanda 885410f9; Nicola 04/12 23:42) — a barra aceita esconder
// "Agrupar" e "Ordenar" (comAgrupar, comOrdenar), para a tela usar só os Filtros. Versão anterior: 1.0.0
//
// v1.0.0 (04/12/2026, sessão 20261204-2330-lista-agrupada, demanda 885410f9; PROTOTIPO_LISTA_CONTRATOS_AGRUPAR v1.0.0, de acordo do
// Nicola 04/12 23:13 "De acordo") — criação. Barra única para listas de contratos e aplicações de qualquer ramo, a partir de 11 itens:
//   · "Agrupar por" (tipo, parte, status, vencimento em faixas, conta ou imóvel, indexador…: cada tela diz quais);
//   · "Ordenar" dentro do grupo (valor, vencimento, nome);
//   · "Filtros" com os valores de cada agrupamento, combináveis, que aparecem como etiquetas e saem no ✕.
// Cada grupo mostra quantos são, a soma e o peso no total; grupo recolhe e abre no toque. A escolha fica lembrada por lista
// neste aparelho (localStorage), sem nada novo no banco. Usado por js/investimentos.js e js/contratos.js.
// ============================================================================
export const VERSAO = '1.1.0';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const LIMITE = 10; // a barra aparece a partir de 11 itens

// ---------------------------------------------------------------------------------------------------- escolha lembrada
const memoria = new Map();
export function lerEscolha(chave, padrao) {
    if (memoria.has(chave)) return memoria.get(chave);
    let e = null;
    try { e = JSON.parse(localStorage.getItem('rz-lista-' + chave) || 'null'); } catch (_) { e = null; }
    const v = { g: e?.g || padrao.g, o: e?.o || padrao.o, f: e?.f && typeof e.f === 'object' ? e.f : {}, q: '' };
    memoria.set(chave, v);
    return v;
}
export function gravarEscolha(chave, v) {
    memoria.set(chave, v);
    try { localStorage.setItem('rz-lista-' + chave, JSON.stringify({ g: v.g, o: v.o, f: v.f })); } catch (_) { /* sem armazenamento: vale enquanto a tela está aberta */ }
}

// ---------------------------------------------------------------------------------------------------- vencimento em faixas
export const FAIXAS_VENC = ['Vencido', 'Até 90 dias', 'De 3 a 12 meses', 'De 1 a 2 anos', 'De 2 a 5 anos', 'Mais de 5 anos', 'Sem vencimento'];
export function faixaVencimento(fim) {
    if (!fim) return 'Sem vencimento';
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const d = Math.round((new Date(String(fim).slice(0, 10) + 'T00:00:00') - hoje) / 864e5);
    return d < 0 ? 'Vencido' : d <= 90 ? 'Até 90 dias' : d <= 365 ? 'De 3 a 12 meses' : d <= 730 ? 'De 1 a 2 anos' : d <= 1825 ? 'De 2 a 5 anos' : 'Mais de 5 anos';
}

// ---------------------------------------------------------------------------------------------------- dados
// dims: { codigo: { rotulo, sub, valor: (item) => texto, ordem?: [textos na ordem] } }
// ordens: { codigo: { rotulo, cmp: (a, b) => número } }
export function aplicar(itens, est, { dims, ordens, texto }) {
    const q = String(est.q || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const passa = itens.filter(x => (!q || String(texto(x)).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(q))
        && Object.entries(est.f || {}).every(([k, vs]) => !vs?.length || !dims[k] || vs.includes(dims[k].valor(x))));
    const cmp = (ordens[est.o] || Object.values(ordens)[0]).cmp;
    if (est.g === 'nenhum' || !dims[est.g]) return { itens: passa, grupos: [{ chave: '', itens: passa.slice().sort(cmp) }] };
    const d = dims[est.g], m = new Map();
    passa.forEach(x => { const k = d.valor(x) || '—'; if (!m.has(k)) m.set(k, []); m.get(k).push(x); });
    const grupos = [...m.entries()].map(([chave, l]) => ({ chave, itens: l.sort(cmp) }));
    return { itens: passa, grupos };
}
export function ordenarGrupos(grupos, dim, soma) {
    if (dim?.ordem) return grupos.sort((a, b) => (dim.ordem.indexOf(a.chave) + 1 || 99) - (dim.ordem.indexOf(b.chave) + 1 || 99));
    return grupos.sort((a, b) => soma(b.itens) - soma(a.itens) || a.chave.localeCompare(b.chave, 'pt-BR'));
}

// ---------------------------------------------------------------------------------------------------- barra
export function barraHtml(chave, est, { dims, ordens, busca = 'Buscar…', comFiltros = true, comBusca = true, comAgrupar = true, comOrdenar = true }) {
    const nf = Object.values(est.f || {}).reduce((t, v) => t + (v?.length || 0), 0);
    const etiquetas = Object.entries(est.f || {}).flatMap(([k, vs]) => (vs || []).map(v => `<button type="button" class="rz-la-fx" data-la-tira="${esc(k)}" data-la-v="${esc(v)}">${esc(v)} ✕</button>`)).join('');
    return `<div class="rz-la" data-la="${esc(chave)}">
        ${comBusca ? `<div class="rz-la-busca rz-busca-campo"><svg data-lucide="search"></svg><input type="search" data-la-q placeholder="${esc(busca)}" value="${esc(est.q || '')}" aria-label="Buscar na lista"></div>` : ''}
        <div class="rz-la-bar">
            ${comAgrupar ? `<button type="button" class="rz-chip rz-la-chip rz-on" data-la-agrupar>Agrupar: <b>${esc(est.g === 'nenhum' ? 'nenhum' : dims[est.g]?.rotulo || '')}</b> ▾</button>` : ''}
            ${comOrdenar ? `<button type="button" class="rz-chip rz-la-chip" data-la-ordenar>Ordenar: <b>${esc(ordens[est.o]?.rotulo || '')}</b> ▾</button>` : ''}
            ${comFiltros ? `<button type="button" class="rz-chip rz-la-chip${nf ? ' rz-on' : ''}" data-la-filtrar>Filtros${nf ? ` (${nf})` : ''} ▾</button>` : ''}
        </div>
        ${etiquetas ? `<div class="rz-la-fxs">${etiquetas}</div>` : ''}</div>`;
}
// liga a barra; aoMudar(est, {soBusca}) redesenha a lista
export function ligarBarra(raiz, chave, est, { dims, ordens, itens, aoMudar }) {
    const bar = raiz.querySelector(`[data-la="${CSS.escape(chave)}"]`); if (!bar) return;
    const muda = (extra = {}) => { gravarEscolha(chave, est); aoMudar(est, extra); };
    const q = bar.querySelector('[data-la-q]');
    q?.addEventListener('input', () => { est.q = q.value; memoria.set(chave, est); aoMudar(est, { soBusca: true }); });
    bar.querySelector('[data-la-agrupar]')?.addEventListener('click', () => window.abrirSheetAcoes?.({ titulo: 'Agrupar por', sub: 'Com a soma de cada grupo',
        acoes: [...Object.entries(dims).map(([k, d]) => ({ icone: est.g === k ? 'check' : 'layers', titulo: d.rotulo, sub: d.sub || '', aoTocar: () => { est.g = k; muda(); } })),
            { icone: est.g === 'nenhum' ? 'check' : 'list', titulo: 'Sem grupos', sub: 'Lista corrida', aoTocar: () => { est.g = 'nenhum'; muda(); } }] }));
    bar.querySelector('[data-la-ordenar]')?.addEventListener('click', () => window.abrirSheetAcoes?.({ titulo: 'Ordenar', sub: 'Dentro de cada grupo',
        acoes: Object.entries(ordens).map(([k, o]) => ({ icone: est.o === k ? 'check' : 'arrow-down-up', titulo: o.rotulo, aoTocar: () => { est.o = k; muda(); } })) }));
    bar.querySelector('[data-la-filtrar]')?.addEventListener('click', () => abrirFiltros(est, dims, itens, muda));
    bar.querySelectorAll('[data-la-tira]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.laTira; est.f[k] = (est.f[k] || []).filter(v => v !== b.dataset.laV); if (!est.f[k].length) delete est.f[k]; muda();
    }));
}
function abrirFiltros(est, dims, itens, muda) {
    const sel = JSON.parse(JSON.stringify(est.f || {}));
    const blocos = Object.entries(dims).map(([k, d]) => {
        let vs = [...new Set(itens.map(x => d.valor(x) || '—'))];
        if (vs.length < 2) return '';
        vs = d.ordem ? vs.sort((a, b) => (d.ordem.indexOf(a) + 1 || 99) - (d.ordem.indexOf(b) + 1 || 99)) : vs.sort((a, b) => a.localeCompare(b, 'pt-BR'));
        return `<div class="rz-group">${esc(d.rotulo)}</div><div class="rz-la-opts">${vs.map(v => `<button type="button" class="rz-chip rz-la-chip${(sel[k] || []).includes(v) ? ' rz-on' : ''}" data-la-f="${esc(k)}" data-la-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>`;
    }).join('');
    window.abrirSheetForm?.({ titulo: 'Filtros', sub: 'Marque o que quer ver', rotuloSalvar: 'Ver', empilhar: true,
        corpo: blocos || '<p class="rz-desc">Nada para filtrar nesta lista.</p>',
        aoSalvar: () => { est.f = Object.fromEntries(Object.entries(sel).filter(([, v]) => v.length)); muda(); return true; } });
    setTimeout(() => document.querySelectorAll('[data-la-f]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.laF, v = b.dataset.laV; sel[k] = sel[k] || [];
        const i = sel[k].indexOf(v); if (i < 0) sel[k].push(v); else sel[k].splice(i, 1);
        b.classList.toggle('rz-on');
    })), 0);
}

// ---------------------------------------------------------------------------------------------------- grupo
const abertos = new Map();
// cabeçalho do grupo: nome · quantos · soma (e o peso no total); toque recolhe ou abre
export function grupoHtml(chave, g, { soma, total, somaTxt, aberto }) {
    const id = chave + '|' + g.chave;
    const ab = abertos.has(id) ? abertos.get(id) : aberto;
    const pct = total > 0 ? ` · ${(soma / total * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%` : '';
    return { aberto: ab, html: `<button type="button" class="rz-group rz-group-t rz-la-g" data-la-g="${esc(id)}" aria-expanded="${ab}"><span>${esc(g.chave)} · ${g.itens.length}${esc(pct)}</span><b>${esc(somaTxt)} <i>${ab ? '▴' : '▾'}</i></b></button>` };
}
export function ligarGrupos(raiz, redesenhar) {
    raiz.querySelectorAll('[data-la-g]').forEach(b => b.addEventListener('click', () => { abertos.set(b.dataset.laG, b.getAttribute('aria-expanded') !== 'true'); redesenhar(); }));
}
