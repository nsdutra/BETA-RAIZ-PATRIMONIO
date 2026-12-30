// ============================================================================
// veiculo-km.js — Raiz Patrimônio · Quilometragem do veículo (card no Resumo da ficha)
// Versão: 1.0.1 · 30/12/2026
//
// v1.0.1 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; Nicola 30/12 11:36, print da ficha do carro) — o gráfico usa a
// largura do cartão: no computador a linha ficava no meio, longe das datas de baixo. Versão anterior: 1.0.0.
//
// v1.0.0 (19/12/2026, sessão 20261219-2110-veiculo-km, demanda e6e83aa1; de acordo do Nicola 19/12 15:08 "Pode", lembrete a cada
// 6 meses em 15:17) — criação. O km vira medição, como a pesagem: cada leitura é uma ocorrência concluída do item "Quilometragem"
// (programa Veículo). O card mostra a última leitura, quanto o carro roda por mês e por ano, o km rodado no ano (estimado quando
// não há leitura em 1º de janeiro), a próxima revisão por km do plano do Consultor (com a data prevista pelo ritmo), o gráfico das
// leituras e o "Registrar km" (fn_veiculo_km_registrar 1.1.0, que aceita data passada entre as leituras vizinhas). As contas vêm
// prontas da fn_veiculo_km_resumo; o módulo só desenha.
// ============================================================================
export const VERSAO = '1.0.1';

import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const num = (n) => Number(n || 0).toLocaleString('pt-BR');
const dataBR = (iso) => { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${a}`; };
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mesAno = (iso) => { const [a, m] = String(iso || '').split('-'); return m ? `${MESES[Number(m) - 1]}/${a}` : ''; };
const hojeISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
export const TIPOS_VEICULO = ['carro', 'carro_blindado', 'moto', 'caminhao', 'onibus', 'reboque'];

let abertoLista = false;

/** Monta (ou some com) o card "Quilometragem" no Resumo da ficha. a = { id, nome_exibicao }. */
export async function montarCardKm(a) {
    const painel = document.getElementById('fa-painel-resumo'); if (!painel || !a) return;
    let r;
    try {
        const { data, error } = await api.dbAuth.rpc('fn_veiculo_km_resumo', { p_ativo_id: a.id });
        if (error) throw error;
        r = data;
    } catch (e) { console.warn('[veiculo-km] resumo:', e?.message || e); document.getElementById('fa-card-km')?.remove(); return; }
    if (!r?.pode_ver) { document.getElementById('fa-card-km')?.remove(); return; }
    let card = document.getElementById('fa-card-km');
    if (!card) {
        card = document.createElement('div'); card.id = 'fa-card-km'; card.className = 'rz-card'; card.style.marginTop = '12px';
        const primeiro = painel.querySelector('.rz-card');
        if (primeiro) primeiro.insertAdjacentElement('afterend', card); else painel.prepend(card);
    }
    desenhar(card, a, r);
}

function desenhar(card, a, r) {
    card.innerHTML = htmlCard(r);
    pintarGrafico(card.querySelector('[data-km-graf]'), r.leituras || []);
    card.querySelector('[data-km-lista]')?.addEventListener('click', () => { abertoLista = !abertoLista; desenhar(card, a, r); });
    card.querySelectorAll('[data-km-registrar]').forEach(b => b.addEventListener('click', () => abrirRegistrar(a, r)));
    icones();
}

function htmlCard(r) {
    const u = r.ultimo;
    const sub = u ? `${num(u.km)} km em ${dataBR(u.data)}` : 'Nenhuma leitura ainda';
    if (!u) {
        return `<div class="rz-card-h"><h3>Quilometragem</h3><span class="rz-sub">${sub}</span></div>
            <p class="rz-desc" style="margin:4px 0 8px">Anote o km do painel de tempos em tempos: com duas leituras o Raiz mostra quanto o carro roda por mês e por ano e quando chega a próxima revisão.</p>
            <button type="button" class="rz-add" data-km-registrar><i data-lucide="plus"></i>Registrar km</button>`;
    }
    const kpis = [];
    if (r.media_mes != null) kpis.push(['Por mês', `${num(r.media_mes)} km`]);
    if (r.media_ano != null) kpis.push(['Por ano', `${num(r.media_ano)} km`]);
    if (r.km_no_ano != null) kpis.push([`Em ${r.ano}${r.ano_estimado ? ' (estimado)' : ''}`, `${num(r.km_no_ano)} km`]);
    if (r.estimado_hoje != null && u.dias > 30) kpis.push(['Hoje, pelo ritmo', `~${num(r.estimado_hoje)} km`]);
    const rev = r.proxima_revisao;
    const revHtml = rev ? `<div class="rz-row"><div class="rz-ic"><i data-lucide="wrench"></i></div><div class="rz-tx">
            <b>Próxima revisão aos ${num(rev.km)} km</b><span>Faltam ${num(rev.km - u.km)} km${rev.prevista ? ` · pelo seu ritmo, por volta de ${mesAno(rev.prevista)}` : ''}</span>
            <span>Do plano com a IA; a revisão por tempo (12 meses) pode vencer antes.</span></div></div>` : '';
    const base = r.media_base ? `<p class="rz-desc" style="margin:0 0 8px">Média de ${dataBR(r.media_base.de)} a ${dataBR(r.media_base.ate)}${r.projecao_12m ? ` · em 12 meses, ~${num(r.projecao_12m)} km` : ''}.</p>` : '';
    const leituras = (r.leituras || []).slice().reverse();
    const lista = abertoLista ? `<div class="rz-list">${leituras.map((p, i) => {
        const ant = leituras[i + 1];
        const rodou = ant ? ` · +${num(p.km - ant.km)} km` : '';
        return `<div class="rz-row"><div class="rz-ic"><i data-lucide="gauge"></i></div><div class="rz-tx"><b>${num(p.km)} km</b><span>${dataBR(p.data)}${rodou}</span></div></div>`; }).join('')}</div>` : '';
    return `<div class="rz-card-h"><h3>Quilometragem</h3><span class="rz-sub">${esc(sub)}</span></div>
        ${kpis.length ? `<div class="rz-kpis">${kpis.map(([t, v]) => `<div class="rz-kpi"><small>${esc(t)}</small><b>${esc(v)}</b></div>`).join('')}</div>` : `<p class="rz-desc" style="margin:4px 0 8px">Com mais uma leitura o Raiz calcula quanto o carro roda por mês e por ano.</p>`}
        ${base}<div data-km-graf></div>${revHtml}
        <button type="button" class="rz-link" data-km-lista style="margin:6px 0">${abertoLista ? 'Fechar leituras' : `Ver leituras (${r.n})`}</button>
        ${lista}
        <button type="button" class="rz-add" data-km-registrar><i data-lucide="plus"></i>Registrar km</button>`;
}

// gráfico simples das leituras: eixo do tempo de verdade (datas espaçadas pelo calendário), pontos e linha
function grafico(pts, W) {
    const H = 90, P = 8;
    const t = pts.map(p => new Date(p.data + 'T12:00:00Z').getTime()), k = pts.map(p => p.km);
    const t0 = Math.min(...t), t1 = Math.max(...t), k0 = Math.min(...k), k1 = Math.max(...k);
    const x = (v) => P + ((v - t0) / Math.max(1, t1 - t0)) * (W - 2 * P);
    const y = (v) => H - P - ((v - k0) / Math.max(1, k1 - k0)) * (H - 2 * P);
    const linha = pts.map((p, i) => `${i ? 'L' : 'M'}${x(t[i]).toFixed(1)},${y(k[i]).toFixed(1)}`).join(' ');
    const bolas = pts.map((p, i) => `<circle cx="${x(t[i]).toFixed(1)}" cy="${y(k[i]).toFixed(1)}" r="3" fill="var(--pine)"><title>${num(p.km)} km · ${dataBR(p.data)}</title></circle>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="img" aria-label="Leituras de km ao longo do tempo" style="display:block;margin:2px 0 4px">
        <path d="${linha}" fill="none" stroke="var(--pine)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>${bolas}</svg>
        <div class="rz-desc" style="display:flex;justify-content:space-between;margin:0 0 8px"><span>${dataBR(pts[0].data)}</span><span>${dataBR(pts[pts.length - 1].data)}</span></div>`;
}

// desenha na largura real do cartão e refaz quando ela muda: a linha ocupa o espaço das datas embaixo
function pintarGrafico(alvo, pts) {
    if (!alvo || pts.length < 2) return;
    const pintar = () => { const w = Math.round(alvo.clientWidth) || (alvo.dataset.w ? 0 : 300); if (w && w !== Number(alvo.dataset.w)) { alvo.dataset.w = w; alvo.innerHTML = grafico(pts, w); } };
    pintar(); if (typeof ResizeObserver === 'function') new ResizeObserver(pintar).observe(alvo);
}

function abrirRegistrar(a, r) {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho');
    if (!abrirSheet || !cab) return;
    const u = r?.ultimo;
    const sheet = abrirSheet(cab('Registrar km', a.nome_exibicao || '') + `<div class="rz-sh-b">
        <label class="rz-desc" style="display:block">Km do painel<input class="rz-input" inputmode="numeric" data-km-valor placeholder="${u ? 'ex.: ' + num(u.km + (r.media_mes || 500)) : 'ex.: 26.400'}"></label>
        <label class="rz-desc" style="display:block;margin-top:10px">Data da leitura<input class="rz-input" type="date" data-km-data value="${hojeISO()}" max="${hojeISO()}"></label>
        <p class="rz-desc" style="margin:10px 0 0">${u ? `Última: ${num(u.km)} km em ${dataBR(u.data)}. ` : ''}Pode ser uma leitura antiga (de uma foto do painel, por exemplo): ela entra na ordem das datas.</p>
        </div><div class="rz-sh-f"><button type="button" class="rz-btn rz-btn-1" data-km-salvar>Registrar</button></div>`);
    const bt = sheet.querySelector('[data-km-salvar]');
    bt?.addEventListener('click', async () => {
        const kmTxt = sheet.querySelector('[data-km-valor]')?.value || '', data = sheet.querySelector('[data-km-data]')?.value || hojeISO();
        const km = Number(kmTxt.replace(/\D/g, ''));
        if (!km || km > 2000000) { aviso('Informe o km do painel.', 'erro'); return; }
        bt.disabled = true;
        try {
            const { data: res, error } = await api.dbAuth.rpc('fn_veiculo_km_registrar', { p_ativo_id: a.id, p_km: km, p_data: data, p_canal: 'app' });
            if (error) throw error;
            aviso(res?.mensagem || 'Km registrado.', 'sucesso');
            g('fecharSheet')?.();
            await montarCardKm(a);
        } catch (e) {
            bt.disabled = false;
            const msg = g('rzMensagemDeErro') ? g('rzMensagemDeErro')(e?.message || String(e)) : (e?.message || String(e));
            aviso(msg, 'erro');
        }
    });
    setTimeout(() => sheet.querySelector('[data-km-valor]')?.focus(), 80);
}
