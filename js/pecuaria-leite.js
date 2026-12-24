// ============================================================================
// pecuaria-leite.js — Raiz Patrimônio · Pecuária · Leite por vaca (card na ficha do lote e relatório)
// Versão: 1.0.1 · 24/12/2026
//
// v1.0.1 (24/12/2026, mesma sessão e demanda) — título da ação de mandar o link dentro do limite de 24 letras (D6). Versão anterior: 1.0.0.
//
// v1.0.0 (24/12/2026, sessão 20261224-1426-pesagem-leite, demanda 8ffbac6a; PROPOSTA_PESAGEM_LEITE_RUYTER_RAIZ v1.4.0, de acordo do
// Nicola 24/12 14:26) — criação. No lote bovino com pesagem (ou de quem pode lançar), o card "Leite" mostra o total da última pesagem e
// abre "Vacas por produção": litros do dia, gráfico das pesagens, grupos por faixa (limites ajustáveis neste aparelho), quedas de 25% ou
// mais, partos e secagens desde a pesagem anterior, e o acesso do funcionário que lança (link confirmado pelo telefone dele).
// As contas do rebanho vêm da fn_membros_medicoes; aqui só se separa em faixas e se desenha. Carregado pelo cofre-membros.js.
// ============================================================================
export const VERSAO = '1.0.1';

import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const nf = (n, c = 1) => Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const dataBR = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '');
const vacas = (n) => `${n} vaca${n === 1 ? '' : 's'}`;
const CHAVE = 'rz-leite-faixas';
const faixas = () => { try { const v = JSON.parse(localStorage.getItem(CHAVE)); if (Array.isArray(v) && v.length === 3 && v[0] > v[1] && v[1] > v[2] && v[2] > 0) return v; } catch { /* aparelho sem armazenamento */ } return [30, 20, 10]; };
const telVisivel = (t) => { const d = String(t || '').replace(/^55/, ''); return d.length >= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}` : t; };

let atual = null; // { ativo, dados, aberto, todasQuedas }

async function ler(ativoId, data) {
    const { data: r, error } = await api.dbAuth.rpc('fn_membros_medicoes', { p_ativo_id: ativoId, p_data: data || null });
    if (error) throw error;
    return r;
}

/** Monta (ou some com) o card "Leite" no Resumo da ficha do lote. */
export async function montarCardLeite(a) {
    const painel = document.getElementById('fa-painel-resumo'); if (!painel || !a) return;
    let r;
    try { r = await ler(a.id); } catch (e) { console.warn('[pecuaria-leite]', e?.message || e); r = null; }
    if (!r?.pode_ver || (!r.datas.length && !r.em_leite && !r.links.length)) { document.getElementById('fa-card-leite')?.remove(); return; }
    let card = document.getElementById('fa-card-leite');
    if (!card) {
        card = document.createElement('div'); card.id = 'fa-card-leite'; card.className = 'rz-card';
        const ref = document.getElementById('fa-card-membros') || painel.querySelector('.rz-card');
        if (ref) ref.insertAdjacentElement('beforebegin', card); else painel.prepend(card);
    }
    const u = r.datas[r.datas.length - 1];
    card.innerHTML = `<div class="rz-card-h"><h3>Leite</h3><span class="rz-sub">${u ? 'Pesagem de ' + dataBR(u.data) : 'Nenhuma pesagem'}</span></div>
        <div class="rz-kpis"><div class="rz-kpi"><small>No dia</small><b>${u ? nf(u.litros, 0) + ' L' : '–'}</b></div>
        <div class="rz-kpi"><small>Por vaca</small><b>${u && u.vacas ? nf(u.litros / u.vacas) + ' L' : '–'}</b></div></div>
        <button type="button" class="rz-btn rz-btn-2 rz-wide" data-lt-abrir>Vacas por produção</button>`;
    card.querySelector('[data-lt-abrir]').addEventListener('click', () => abrirRelatorio(a, r));
}

export async function abrirRelatorio(a, dados) {
    const abrirSheet = g('abrirSheet'); if (!abrirSheet) return;
    try { atual = { ativo: a, dados: dados || await ler(a.id), aberto: null, todasQuedas: false }; } catch (e) { aviso(e?.message || 'Não consegui abrir.', 'erro'); return; }
    abrirSheet(g('rzSheetCabecalho')('Vacas por produção', a.nome_exibicao || atual.dados.lote) + '<div class="rz-sh-b" id="lt-corpo"></div>', { classe: 'rz-cheio' });
    desenhar();
}

function grafico(d, data) {
    const t = d.slice(-8), W = 340, H = 150, m = Math.max(...t.map(x => Number(x.litros))), bw = W / t.length;
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Litros por dia em cada pesagem" style="display:block;margin-top:8px">${t.map((x, i) => {
        const h = Number(x.litros) / m * 100, on = x.data === data, X = i * bw + bw / 2, ano = i === 0 || x.data.slice(0, 4) !== t[i - 1].data.slice(0, 4);
        return `<g data-lt-data="${x.data}" style="cursor:pointer"><rect x="${i * bw}" y="0" width="${bw}" height="${H}" fill="transparent"/><rect x="${i * bw + 4}" y="${118 - h}" width="${bw - 8}" height="${h}" rx="3" fill="var(--pine)" opacity="${on ? 1 : .3}"/>
            <text x="${X}" y="${113 - h}" text-anchor="middle" font-size="11" font-weight="${on ? 700 : 500}" fill="var(--ink)">${nf(x.litros, 0)}</text><text x="${X}" y="133" text-anchor="middle" font-size="11" fill="var(--muted)">${dataBR(x.data).slice(0, 5)}</text>${ano ? `<text x="${X}" y="146" text-anchor="middle" font-size="11" fill="var(--muted)">${x.data.slice(0, 4)}</text>` : ''}</g>`; }).join('')}</svg>`;
}
const cel = 'text-align:right;padding:8px 0;border-top:1px solid var(--line);white-space:nowrap';
const tabela = (L) => `<table style="width:100%;border-collapse:collapse;font-size:var(--fs-sec);font-variant-numeric:tabular-nums;margin-top:8px"><thead><tr style="color:var(--muted)">${['Brinco', 'Litros', 'Anterior', 'Variação', 'Dias de leite']
    .map((x, i) => `<th style="font-weight:500;padding:6px 0;text-align:${i ? 'right' : 'left'}">${x}</th>`).join('')}</tr></thead><tbody>${L.map(x => {
    const v = x.a ? x.l - x.a : null;
    return `<tr><td style="${cel};text-align:left;font-weight:600">${esc(x.b)}</td><td style="${cel}">${nf(x.l)}</td><td style="${cel}">${x.a ? nf(x.a) : '–'}</td>
        <td style="${cel};color:var(--${v === null ? 'muted' : v < 0 ? 'danger' : 'success'})">${v === null ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v))}</td><td style="${cel}">${x.d ?? '–'}</td></tr>`; }).join('')}</tbody></table>`;

function desenhar() {
    const el = document.getElementById('lt-corpo'); if (!el || !atual) return;
    const d = atual.dados, F = faixas(), [a, b, c] = F, V = d.vacas, u = d.datas.find(x => x.data === d.data);
    if (!u) {
        el.innerHTML = `<div class="rz-card"><p class="rz-desc" style="margin:0">Nenhuma pesagem ainda. ${d.em_leite ? vacas(d.em_leite) + ' com leite neste lote.' : 'Os brincos entram com a lista ou o arquivo da fazenda.'}</p></div>${acesso(d)}`;
        ligar(el); return;
    }
    const tot = V.reduce((s, x) => s + Number(x.l), 0), n = V.length;
    const grupos = [[a, Infinity, `${nf(a, 0)} L ou mais`], [b, a, `De ${nf(b, 0)} a ${nf(a, 0)} L`], [c, b, `De ${nf(c, 0)} a ${nf(b, 0)} L`], [0, c, `Menos de ${nf(c, 0)} L`]]
        .map(([de, ate, nome], i) => ({ i, nome, L: V.filter(x => x.l >= de && x.l < ate) }));
    const quedas = V.filter(x => x.a && !x.seca && x.l <= x.a * 0.75).sort((x, y) => (x.l - x.a) - (y.l - y.a));
    // a pesagem antiga guarda o total do rebanho inteiro; as vacas que já saíram não aparecem uma a uma
    const fora = (u.vacas || n) - n;
    el.innerHTML = `<div class="rz-card"><div class="rz-card-h"><h3>Leite no dia</h3><span class="rz-sub">${dataBR(d.data)}</span></div>
            <b style="font:700 var(--fs-tela) var(--font-title)">${nf(u.litros, 0)} L</b> <span class="rz-desc">${vacas(u.vacas || n)} · ${nf(u.litros / (u.vacas || n || 1))} L por vaca</span>
            ${d.datas.length > 1 ? grafico(d.datas, d.data) : ''}</div>
        <div class="rz-card"><div class="rz-card-h"><h3>Grupos</h3>${fora > 0 ? `<span class="rz-sub">sem ${vacas(fora)} que já ${fora === 1 ? 'saiu' : 'saíram'}</span>` : ''}</div>${grupos.map(q => {
            const s = q.L.reduce((x, y) => x + Number(y.l), 0), on = atual.aberto === q.i;
            return `<div style="border-top:1px solid var(--line);padding:10px 0"><button type="button" data-lt-grupo="${q.i}" aria-expanded="${on}" style="width:100%;border:0;background:none;padding:0;text-align:left;font:inherit;color:inherit;min-height:44px">
                <span style="display:flex;justify-content:space-between;font-weight:600"><span>${q.nome}</span><span>${vacas(q.L.length)}</span></span>
                <span style="display:block;height:8px;border-radius:9px;background:var(--tile);overflow:hidden;margin:8px 0 4px"><span style="display:block;height:100%;width:${n ? q.L.length / n * 100 : 0}%;background:var(--pine)"></span></span>
                <span class="rz-desc" style="display:flex;justify-content:space-between;margin:0"><span>${nf(s, 0)} L · ${nf(tot ? s / tot * 100 : 0, 0)}% do leite</span><span>${q.L.length ? nf(s / q.L.length) + ' L por vaca' : ''}</span></span></button>${on && q.L.length ? tabela(q.L) : ''}</div>`; }).join('')}
            <div class="rz-card-h" style="margin-top:10px"><h3>Limites dos grupos (litros)</h3></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${['Alta', 'Média', 'Baixa'].map((r, i) => `<div class="rz-f" style="margin:0;min-width:0"><label for="lt-f${i}">${r}</label><input id="lt-f${i}" data-lt-faixa="${i}" inputmode="decimal" style="width:100%;min-width:0;box-sizing:border-box" value="${String(F[i]).replace('.', ',')}"></div>`).join('')}</div></div>
        ${quedas.length ? `<div class="rz-card"><div class="rz-card-h"><h3>Queda de 25% ou mais · ${quedas.length}</h3><span class="rz-sub">desde ${dataBR(d.anterior)}</span></div>${tabela(atual.todasQuedas ? quedas : quedas.slice(0, 8))}
            ${quedas.length > 8 && !atual.todasQuedas ? '<button type="button" class="rz-btn rz-btn-3 rz-wide" data-lt-quedas>Ver todas</button>' : ''}</div>` : ''}
        ${d.lactacao.length ? `<div class="rz-card"><div class="rz-card-h"><h3>Partos e secagens</h3><span class="rz-sub">desde ${dataBR(d.anterior || d.data)}</span></div><div class="rz-list">${d.lactacao.map(x => `<div class="rz-row"><div class="rz-tx"><b>${esc(x.b)}</b></div><div class="rz-rt">${esc(x.motivo)} ${dataBR(x.data)}</div></div>`).join('')}</div></div>` : ''}
        ${acesso(d)}`;
    ligar(el);
}

const endereco = (tk) => `https://app.raizpatrimonio.com.br/leite.html#t=${tk}`;
function acesso(d) {
    if (!d.pode_link) return '';
    return `<div class="rz-card"><div class="rz-card-h"><h3>Quem lança a pesagem</h3></div>${d.links.length ? `<div class="rz-list">${d.links.map((l, i) => `<div class="rz-row rz-link" role="button" tabindex="0" data-lt-link="${i}"><div class="rz-ic"><i data-lucide="user"></i></div>
        <div class="rz-tx"><b>${esc(l.nome)}</b><span>${esc(telVisivel(l.telefone))} · ${l.ultimo_acesso ? 'entrou em ' + new Date(l.ultimo_acesso).toLocaleDateString('pt-BR') : 'ainda não entrou'}</span></div></div>`).join('')}</div>` : '<p class="rz-desc" style="margin:0 0 8px">O funcionário lança pelo celular dele e só vê a pesagem.</p>'}
        <button type="button" class="rz-add" data-lt-novo><i data-lucide="plus"></i>Dar acesso a um funcionário</button></div>`;
}

async function recarregar(data) {
    try { atual.dados = await ler(atual.ativo.id, data); atual.aberto = null; desenhar(); } catch (e) { aviso(g('rzMensagemDeErro') ? g('rzMensagemDeErro')(e?.message || '') : e?.message, 'erro'); }
}
async function gravarAcesso(p) {
    const { data, error } = await api.dbAuth.rpc('fn_medicao_link_gerar', { p_cliente_id: atual.ativo.cliente_id, p_ativos: [atual.ativo.id], p_canal: 'app', ...p });
    if (error) { aviso(g('rzMensagemDeErro') ? g('rzMensagemDeErro')(error.message) : error.message, 'erro'); return null; }
    return data;
}
function ligar(el) {
    icones();
    const toque = (sel, fn) => el.querySelectorAll(sel).forEach(x => x.addEventListener('click', () => fn(x)));
    toque('[data-lt-data]', x => recarregar(x.dataset.ltData));
    toque('[data-lt-grupo]', x => { const i = Number(x.dataset.ltGrupo); atual.aberto = atual.aberto === i ? null : i; desenhar(); });
    toque('[data-lt-quedas]', () => { atual.todasQuedas = true; desenhar(); });
    toque('[data-lt-novo]', () => g('abrirSheetForm')?.({
        titulo: 'Dar acesso', sub: 'Quem lança a pesagem', rotuloSalvar: 'Criar acesso', empilhar: true,
        corpo: '<div class="rz-f"><label for="lt-nome">Nome</label><input id="lt-nome" autocomplete="off"></div><div class="rz-f"><label for="lt-tel">Celular com DDD</label><input id="lt-tel" type="tel" inputmode="tel" autocomplete="off"></div>',
        aoSalvar: async (s) => {
            const r = await gravarAcesso({ p_nome: s.querySelector('#lt-nome').value, p_telefone: s.querySelector('#lt-tel').value });
            if (!r) return false;
            aviso('Acesso criado. Toque no nome para mandar o link.', 'sucesso'); recarregar(atual.dados.data);
        },
    }));
    toque('[data-lt-link]', x => {
        const l = atual.dados.links[Number(x.dataset.ltLink)], url = endereco(l.token);
        g('abrirSheetAcoes')?.({ titulo: l.nome, sub: telVisivel(l.telefone), empilhar: true, acoes: [
            { icone: 'message-circle', titulo: 'Mandar pelo WhatsApp', aoTocar: () => window.open(`https://wa.me/${l.telefone}?text=${encodeURIComponent(`${l.nome}, este é o seu link para lançar o leite das vacas. Na primeira vez, confirme o seu celular.\n\n${url}`)}`, '_blank', 'noopener') },
            { icone: 'copy', titulo: 'Copiar o link', aoTocar: () => navigator.clipboard?.writeText(url).then(() => aviso('Link copiado.', 'sucesso'), () => aviso('Não consegui copiar.', 'erro')) },
            { icone: 'x', titulo: 'Tirar o acesso', sub: 'O link para de abrir na hora', aoTocar: async () => { if (await gravarAcesso({ p_nome: l.nome, p_telefone: l.telefone, p_remover: true })) { aviso('Acesso desligado.', 'sucesso'); recarregar(atual.dados.data); } } },
        ] });
    });
    el.querySelectorAll('[data-lt-faixa]').forEach(i => i.addEventListener('change', () => {
        const n = faixas(); n[i.dataset.ltFaixa] = parseFloat(i.value.replace(',', '.'));
        if (n[0] > n[1] && n[1] > n[2] && n[2] > 0) { try { localStorage.setItem(CHAVE, JSON.stringify(n)); } catch { /* fica só nesta tela */ } } else aviso('Os limites vão do maior para o menor.', 'erro');
        desenhar();
    }));
}
