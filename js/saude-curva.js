// ============================================================================
// saude-curva.js — Raiz Patrimônio · Curva e faixas de referência da saúde da pessoa (ramo Família, programa Saúde)
// Versão: 1.2.0 · 30/12/2026
//
// v1.2.0 (30/12/2026, sessão 20261230-1318-graficos-largura, demanda e1736e90; Nicola 30/12 13:18: "mais um card com letras grandes no computador")
// — a curva desenha na largura real do cartão e a letra usa --fs-graf. Versão anterior: 1.1.0.
//
// v1.1.0 (20/12/2026, sessão 20261220-2344-escala-e3a, demanda e1736e90; PLANO_EXECUCAO_ESCALA_LETRAS_CARDS_RAIZ v1.1.0, etapa E3) — ESCALA DE
// LETRAS: 3 tamanhos em px soltos (text-[10–13px], font-size em px) trocados pelos tokens --fs-sec (12) e --fs-corpo (12,5).
// Campo de formulário fica em 16. Versão anterior: 1.0.0
//
// v1.0.0 (14/12/2026, sessão 20261214-2013-saude-c2; FICHA_SAUDE_C2_CURVA_OMS_E_LACUNAS v1.2.0, F-C2-4b, de acordo do Nicola 14/12 20:13)
// — criação. Usado por saude-pet.js quando o programa é o Saúde da pessoa. Lê fn_saude_curva (padrões em padroes_referencia):
// criança → curva da OMS por idade com as faixas P3–P97 sombreadas, a P50 e o percentil de cada medida; adulto e idoso → as
// medidas no tempo com as faixas do padrão da idade (IMC da OMS ou do idoso pelo Ministério da Saúde, gordura por Gallagher).
// Seletor de indicador; fonte do padrão no rodapé; fora da faixa só "converse com o médico", nunca diagnóstico.
// ============================================================================
export const VERSAO = '1.2.0';
import * as api from './cofre-api.js';
import { naLargura } from './nucleo/colunas.js'; // v1.2.0

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const db = () => api.dbAuth;
const num = (v, c = 1) => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: c });
const dataBR = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '—');
const idadeTxt = (m) => m == null ? '' : m < 24 ? `${m} meses` : `${Math.floor(m / 12)} anos`;
const INDICADORES = [
    { c: 'peso', n: 'Peso', u: 'kg' }, { c: 'altura', n: 'Altura', u: 'cm' }, { c: 'imc', n: 'IMC', u: '' },
    { c: 'pc', n: 'Perímetro da cabeça', u: 'cm', ate: 36 }, { c: 'gordura_pct', n: 'Gordura', u: '%' },
];
const COR = { baixo: '#fbefdc', normal: '#e6f2ea', alto: '#fbefdc', muito_alto: '#f8e3e1' };

/** Monta a curva dentro de `alvo`. ctx: { ativoId, nasc }. */
export async function montarCurva(alvo, ctx) {
    if (!alvo) return;
    let atual = 'peso';
    const idadeM = (() => { if (!ctx.nasc) return null; const a = new Date(ctx.nasc + 'T12:00:00'), b = new Date();
        return (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0); })();
    const lista = INDICADORES.filter(i => !i.ate || (idadeM != null && idadeM <= i.ate));
    const desenhar = async () => {
        alvo.innerHTML = `<div class="rz-chips" style="display:flex;gap:6px;overflow-x:auto;margin:4px 0 8px">${lista.map(i =>
            `<button type="button" class="rz-chip${i.c === atual ? ' on' : ''}" data-sc="${i.c}" style="flex:0 0 auto;border-radius:999px;padding:6px 10px;font-size:var(--fs-sec,12px);border:1px solid #e4dfe7;background:${i.c === atual ? '#7e6596' : '#fff'};color:${i.c === atual ? '#fff' : 'inherit'}">${esc(i.n)}</button>`).join('')}</div>
            <div data-sc-g><p class="rz-hint">Carregando…</p></div>`;
        alvo.querySelectorAll('[data-sc]').forEach(b => b.addEventListener('click', () => { atual = b.dataset.sc; desenhar(); }));
        const { data, error } = await db().rpc('fn_saude_curva', { p_ativo_id: ctx.ativoId, p_indicador: atual });
        const g = alvo.querySelector('[data-sc-g]');
        if (error) { g.innerHTML = `<p class="rz-hint">${esc(error.message)}</p>`; return; }
        g.innerHTML = grafico(data, lista.find(i => i.c === atual));
    };
    await desenhar();
}

function grafico(d, ind) {
    const pts = d.pontos || [], u = ind.u, pad = d.padrao;
    const avisos = [];
    if (d.precisa_nascimento) avisos.push('Informe a data de nascimento na ficha da pessoa.');
    if (d.precisa_sexo) avisos.push('Informe o sexo na ficha da pessoa para comparar com a referência.');
    if (!pts.length) return `<p class="rz-hint">Nenhuma medida de ${esc(ind.n.toLowerCase())} ainda. Toque em Registrar.</p>${avisos.map(a => `<p class="rz-hint">${esc(a)}</p>`).join('')}`;
    const ult = pts[pts.length - 1];
    const resumo = ult.percentil != null ? `P${Math.round(ult.percentil)} · ${esc(ult.faixa?.rotulo || '')}`
        : ult.faixa ? esc(ult.faixa.rotulo) : '';
    const fora = ult.faixa && ult.faixa.nivel && ult.faixa.nivel !== 'normal';
    const svg = naLargura((W) => {
    const H = 180, L = 34, R = 10, T = 14, B = 24;
    let s = '';
    if (d.bandas?.length) { // criança: eixo = idade em meses, faixas P3–P97 da OMS
        const xs = [...d.bandas.map(b => b.meses), ...pts.map(p => p.idade_meses)], x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1);
        const vs = [...d.bandas.flatMap(b => [b.p3, b.p97]), ...pts.map(p => Number(p.valor))], y0 = Math.min(...vs) * 0.97, y1 = Math.max(...vs) * 1.03;
        const x = (m) => L + (m - x0) / (x1 - x0) * (W - L - R), y = (v) => H - B - (v - y0) / (y1 - y0) * (H - T - B);
        const area = (a, b, cor) => `<path d="M${d.bandas.map(k => `${x(k.meses)},${y(k[a])}`).join(' L')} L${[...d.bandas].reverse().map(k => `${x(k.meses)},${y(k[b])}`).join(' L')} Z" fill="${cor}"/>`;
        s += area('p3', 'p97', '#eef6f1') + area('p15', 'p85', '#dcefe3');
        s += `<polyline points="${d.bandas.map(k => `${x(k.meses)},${y(k.p50)}`).join(' ')}" fill="none" stroke="#2f7d4f" stroke-width="1" stroke-dasharray="4 3"/>`;
        s += eixoY(y0, y1, y, L, W, R);
        s += `<polyline points="${pts.map(p => `${x(p.idade_meses)},${y(p.valor)}`).join(' ')}" fill="none" stroke="#4f3b5c" stroke-width="2"/>`;
        s += pts.map(p => `<circle cx="${x(p.idade_meses)}" cy="${y(p.valor)}" r="4" fill="#4f3b5c"/>`).join('');
        s += `<text x="${L}" y="${H - 6}" style="font-size:var(--fs-graf,10.5px)" fill="#6b726e">${esc(idadeTxt(x0))}</text><text x="${W - R}" y="${H - 6}" style="font-size:var(--fs-graf,10.5px)" text-anchor="end" fill="#6b726e">${esc(idadeTxt(x1))}</text>`;
    } else { // adulto: eixo = data, faixas do padrão sombreadas
        const ts = pts.map(p => new Date(p.data + 'T12:00:00').getTime()), t0 = Math.min(...ts), t1 = Math.max(...ts, t0 + 86400000);
        const lim = (pad?.faixas || []).map(f => f.ate).filter(v => v != null).map(Number);
        const vs = pts.map(p => Number(p.valor)), lo = Math.min(...vs), hi = Math.max(...vs), m = Math.max((hi - lo) * 0.3, hi * 0.05, 0.5);
        const y0 = Math.max(0, lo - m), y1 = hi + m;
        const x = (t) => L + (t - t0) / (t1 - t0) * (W - L - R), y = (v) => H - B - (Math.min(Math.max(v, y0), y1) - y0) / (y1 - y0) * (H - T - B);
        let ant = y0;
        (pad?.faixas || []).forEach(f => { const top = f.ate == null ? y1 : Math.min(Number(f.ate), y1); if (top > ant) s += `<rect x="${L}" y="${y(top)}" width="${W - L - R}" height="${y(ant) - y(top)}" fill="${COR[f.nivel] || '#f1eef3'}"/>`; ant = Math.max(ant, top); });
        s += eixoY(y0, y1, y, L, W, R);
        s += `<polyline points="${pts.map((p, i) => `${x(ts[i])},${y(p.valor)}`).join(' ')}" fill="none" stroke="#4f3b5c" stroke-width="2"/>`;
        s += pts.map((p, i) => `<circle cx="${x(ts[i])}" cy="${y(p.valor)}" r="3.5" fill="#4f3b5c"/>`).join('');
        s += `<text x="${L}" y="${H - 6}" style="font-size:var(--fs-graf,10.5px)" fill="#6b726e">${dataBR(pts[0].data)}</text><text x="${W - R}" y="${H - 6}" style="font-size:var(--fs-graf,10.5px)" text-anchor="end" fill="#6b726e">${dataBR(ult.data)}</text>`;
        void lim;
    }
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Curva de ${esc(ind.n)}">${s}</svg>`;
    }, 340);
    return `<div class="rz-kpis"><div class="rz-kpi"><small>${esc(ind.n)}</small><b>${num(ult.valor, 2)}${u ? ' ' + u : ''}</b></div>
        <div class="rz-kpi"><small>Referência</small><b>${resumo || '—'}</b></div></div>
        ${svg}
        ${fora ? '<p class="rz-hint">Fora da faixa de referência: vale conversar com o médico. O Raiz só acompanha, não diagnostica.</p>' : ''}
        ${avisos.map(a => `<p class="rz-hint">${esc(a)}</p>`).join('')}
        ${pad ? `<p class="rz-hint" style="font-size:var(--fs-sec,12px)">Referência: ${esc(pad.nome)} — ${esc(pad.fonte)}</p>` : '<p class="rz-hint" style="font-size:var(--fs-sec,12px)">Sem padrão de referência para esta medida e idade.</p>'}`;
}

function eixoY(y0, y1, y, L, W, R) {
    return [0, 1, 2, 3].map(k => { const v = y0 + (y1 - y0) * k / 3;
        return `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e4dfe7" stroke-opacity=".7"/><text x="${L - 4}" y="${y(v) + 3}" style="font-size:var(--fs-graf,10.5px)" text-anchor="end" fill="#6b726e">${num(v, 1)}</text>`; }).join('');
}
