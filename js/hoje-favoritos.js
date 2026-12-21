// =====================================================================
// RAIZ PATRIMÔNIO — js/hoje-favoritos.js
// VERSÃO: Beta v1.3.0 (21/12/2026 — "Ver todos os ramos" também recolhe)
// LINHAS: (ver versoes.json)
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.3.0) (21/12/2026, sessão 20261221-0025-cards-e4d1, demanda e1736e90; pedido do Nicola 21/12 00:21 "nos cards que
//   permitirem ver mais e abrir a cortina no final, devem tb permitir recolher") — "Ver todos os ramos" fica no fim do que abriu e vira
//   "Recolher os ramos". Versão anterior: 1.2.0
// NOVIDADES (Beta v1.2.0) (10/12/2026, sessão 20261209-2155-performance, demanda eaeb34b6; PLANO_EXECUCAO_HOJE_LEVE_RAIOX v1.0.0, de
//   acordo do Nicola 10/12 08:20) — os favoritos são escolhidos no Raio-X e aparecem na Visão geral, abaixo do resumo: o app trava
//   em 10 (LIMITE) antes de ir ao banco, e a mensagem diz onde o card vai aparecer. A função do banco não mudou. Versão anterior: 1.1.0
// NOVIDADES (Beta v1.1.0) (09/12/2026, sessão 20261209-2235-familia-retrospectiva, demanda a707c5b7; achado no print do Nicola 22:30) —
//   vigiarEstrelas(raiz): card com código que se redesenha sozinho (Renda variável hoje, trocar período ou pessoa) perdia a estrela;
//   um MutationObserver no Hoje devolve a estrela a todo [data-rz-card] que ficar sem ela. Versão anterior: 1.0.0
// NOVIDADES (Beta v1.0.0) (09/12/2026, sessão 20261209-2155-hoje-favoritos, demandas a707c5b7 e bb8a8267;
//   FICHA_HOJE_FAVORITOS_E_VAZIOS_RAIZ v1.0.0, de acordo do Nicola 09/12 21:54) — favoritos do Hoje:
//   — marcarCard(codigo, html): dá ao card o código estável (data-rz-card) e a estrela no canto; guarda o html no
//     mapa da tela para a seção "Seus favoritos" achar o card pelo código.
//   — Favoritos por pessoa e por empresa em pessoas.hoje_favoritos (lidos da pessoa logada); gravação só pela
//     função fn_hoje_favorito_alternar. Ordem = ordem em que foram marcados.
//   — montarSecaoFavoritos: "Seus favoritos" no topo de Todo o patrimônio, com "Ver todos os ramos" para abrir o
//     Resultado por ramo. Favorito de ramo desligado ou sem dado não aparece e não é apagado.
// -----------------------------------------------------------------
export const VERSAO = '1.3.0';
export const LIMITE = 10; // favoritos na Visão geral do Hoje (v1.2.0)

const toast = (m, t) => { if (typeof mostrarToast === 'function') mostrarToast(m, t); };
const codOk = c => /^[a-z0-9_.]{3,60}$/.test(String(c || ''));

let favs = [];          // códigos favoritos da pessoa logada nesta empresa
let chave = null;       // empresa|pessoa da última leitura
let aoMudar = null;     // redesenho do Hoje (resultados.js), chamado depois de favoritar no Todo o patrimônio
const mapa = new Map(); // código → html do card desenhado neste desenho do Hoje

function pessoaAtual() { return typeof pessoaIdLogada !== 'undefined' ? pessoaIdLogada : null; }
function empresaAtual() { return typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : null; }

// Lê os favoritos da pessoa logada (uma vez por empresa/pessoa; depois vale o que a função devolveu).
export async function carregarFavoritos() {
    const p = pessoaAtual(), c = empresaAtual();
    if (!p || !c) { favs = []; chave = null; return favs; }
    const k = c + '|' + p;
    if (k === chave) return favs;
    try {
        const { data, error } = await dbAuth.from('pessoas').select('hoje_favoritos').eq('id', p).maybeSingle();
        if (error) throw error;
        favs = Array.isArray(data?.hoje_favoritos) ? data.hoje_favoritos.filter(codOk) : [];
        chave = k;
    } catch (e) {
        console.warn('[hoje-favoritos] leitura:', e?.message);
        favs = [];
    }
    return favs;
}
export function favoritos() { return favs.slice(); }
export function definirAoMudar(fn) { aoMudar = typeof fn === 'function' ? fn : null; }
export function limparMapa() { mapa.clear(); }
export function cardDoMapa(cod) { return mapa.get(cod) || ''; }

function estrelaHtml(cod) {
    const on = favs.includes(cod);
    const rot = on ? 'Tirar dos favoritos' : 'Favoritar';
    return `<button type="button" class="rz-hf-star${on ? ' rz-on' : ''}" data-rz-hf="${cod}" aria-pressed="${on}" aria-label="${rot}" title="${rot}" onclick="event.stopPropagation();rzHojeFavoritar('${cod}')"><svg data-lucide="star"></svg></button>`;
}

// Card vazio ('') continua vazio. O código vai no primeiro <div class="rz-card…"> e a estrela logo dentro dele.
export function marcarCard(cod, html) {
    if (!html || !codOk(cod)) return html || '';
    const i = html.indexOf('<div class="rz-card');
    if (i < 0) return html;
    const fim = html.indexOf('>', i);
    if (fim < 0) return html;
    const out = html.slice(0, i) + `<div data-rz-card="${cod}" ` + html.slice(i + 5, fim + 1) + estrelaHtml(cod) + html.slice(fim + 1);
    mapa.set(cod, out);
    return out;
}

// Card que se redesenha sozinho (innerHTML/outerHTML) perde a estrela: devolve.
export function reestrelar(el) {
    if (!el || !el.dataset || !codOk(el.dataset.rzCard) || el.querySelector(':scope > .rz-hf-star')) return;
    el.insertAdjacentHTML('afterbegin', estrelaHtml(el.dataset.rzCard));
    if (typeof rzIcones === 'function') rzIcones();
}

// v1.1.0 — vigia o Hoje: todo [data-rz-card] sem estrela ganha a estrela de volta (card que se redesenha sozinho).
const vigiados = new WeakSet();
export function vigiarEstrelas(raiz) {
    if (!raiz || vigiados.has(raiz) || typeof MutationObserver === 'undefined') return;
    vigiados.add(raiz);
    let pendente = false;
    new MutationObserver(() => {
        if (pendente) return;
        pendente = true;
        requestAnimationFrame(() => {
            pendente = false;
            raiz.querySelectorAll('[data-rz-card]').forEach(el => { if (!el.querySelector(':scope > .rz-hf-star')) reestrelar(el); });
        });
    }).observe(raiz, { childList: true, subtree: true });
}

// "Seus favoritos": cards na ordem marcada. porRamoHtml fica atrás de "Ver todos os ramos" (se não for ele mesmo favorito).
export function montarSecaoFavoritos(codigos, porRamoHtml) {
    const cards = codigos.map(c => mapa.get(c)).filter(Boolean);
    if (!cards.length) return '';
    const todos = porRamoHtml
        ? `<div hidden>${porRamoHtml}</div><button type="button" class="rz-btn rz-btn-2 rz-hf-todos" aria-expanded="false" onclick="const d=this.previousElementSibling;d.hidden=!d.hidden;this.textContent=d.hidden?'Ver todos os ramos':'Recolher os ramos';this.setAttribute('aria-expanded',String(!d.hidden));if(d.hidden)this.scrollIntoView({block:'nearest',behavior:'smooth'})">Ver todos os ramos</button>`
        : '';
    return `<h3 class="rz-plain-title rz-hf-titulo"><svg data-lucide="star"></svg> Seus favoritos</h3>${cards.join('')}${todos}`;
}

// Ramo de um código "ramo.<ramo>.<card>" (null para "hoje.*").
export function ramoDoCodigo(cod) { const m = /^ramo\.([a-z0-9_]+)\./.exec(cod || ''); return m ? m[1] : null; }

if (typeof window !== 'undefined') {
    window.rzHojeFavoritar = async function (cod) {
        if (!codOk(cod)) return;
        const c = empresaAtual();
        if (!c) return;
        if (!favs.includes(cod) && favs.length >= LIMITE) { toast(`Você já tem ${LIMITE} favoritos. Tire um para marcar outro.`, 'danger'); return; }
        const { data, error } = await dbAuth.rpc('fn_hoje_favorito_alternar', { p_cliente_id: c, p_card: cod });
        if (error || !data) { toast('Não deu para salvar o favorito agora.', 'danger'); return; }
        if (!data.ok) { toast(data.mensagem || 'Não deu para salvar o favorito.', 'danger'); return; }
        favs = Array.isArray(data.favoritos) ? data.favoritos.filter(codOk) : favs;
        const on = favs.includes(cod);
        document.querySelectorAll(`[data-rz-hf="${cod}"]`).forEach(b => {
            b.classList.toggle('rz-on', on);
            b.setAttribute('aria-pressed', String(on));
            b.setAttribute('aria-label', on ? 'Tirar dos favoritos' : 'Favoritar');
            b.title = on ? 'Tirar dos favoritos' : 'Favoritar';
        });
        toast(on ? 'Nos seus favoritos: aparece na Visão geral, abaixo do resumo.' : 'Saiu dos seus favoritos.');
        if (aoMudar) aoMudar(cod, on);
    };
}
