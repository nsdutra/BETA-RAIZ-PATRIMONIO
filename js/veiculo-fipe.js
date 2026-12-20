// ============================================================================
// veiculo-fipe.js — Raiz Patrimônio · Valor do veículo pela Tabela FIPE
// Versão: 1.0.0 · 19/12/2026
//
// v1.0.0 (19/12/2026, sessão 20261219-2250-veiculo-fipe, demanda e6e83aa1; de acordo do Nicola 19/12 22:47: atualização mensal, substitui
// o valor sozinho, históricos claros como nas demais rotinas) — criação. Aberto pelo ⋮ do card "Valor do bem" do veículo (cofre-ativos.js).
// Sem versão escolhida: busca na FIPE as versões parecidas com marca, modelo e ano da ficha (Edge fipe-valores, ação sugerir) e a pessoa
// escolhe uma; o valor do mês já entra no bem. Com versão: mostra a versão, o valor do mês, quando atualiza, o histórico de atualizações
// (cada consulta: data, tabela, valor, situação — atualizado, mesmo valor, sem mudança ou falhou) e os botões "Atualizar agora" e
// "Trocar versão". O módulo não grava em tabela: tudo passa pela Edge fipe-valores.
// ============================================================================
export const VERSAO = '1.0.0';

import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const moeda = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dataBR = (iso) => { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${a}`; };
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mesAno = (iso) => { const [a, m] = String(iso || '').split('-'); return m ? `${MESES[Number(m) - 1]}/${a}` : ''; };
const SITUACAO = { atualizado: 'Atualizado', mesmo_valor: 'Mesmo valor', sem_mudanca: 'Sem mudança (já aplicado)', falhou: 'Não consegui consultar' };

async function chamar(corpo) {
    const { data, error } = await api.dbAuth.functions.invoke('fipe-valores', { body: corpo });
    if (error) {
        let msg = error.message;
        try { const c = await error.context?.json?.(); if (c?.mensagem) msg = c.mensagem; } catch (_) { /* sem corpo */ }
        throw new Error(msg);
    }
    return data;
}
async function lerFipe(ativoId) {
    const { data, error } = await api.dbAuth.from('cofre_ativos').select('dados_especificos').eq('id', ativoId).maybeSingle();
    if (error) throw error;
    return data?.dados_especificos?.fipe || null;
}

/** a = { id, nome_exibicao }; ctx.aoMudar() redesenha o card Valor do bem */
export async function abrirFipe(a, ctx = {}) {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho');
    if (!a || !abrirSheet || !cab) return;
    const sheet = abrirSheet(cab('Tabela FIPE', a.nome_exibicao || '') + `<div class="rz-sh-b"><p class="rz-desc">Abrindo…</p></div>`, { empilhar: true });
    const st = { a, ctx, sheet, f: null, cands: null, escolhido: null };
    try { st.f = await lerFipe(a.id); } catch (e) { corpo(st).innerHTML = `<p class="rz-desc">${esc(e?.message || e)}</p>`; return; }
    if (st.f?.modelo_cod) desenharVinculado(st); else buscar(st);
}

const corpo = (st) => st.sheet.querySelector('.rz-sh-b');
function rodape(st, html) {
    st.sheet.querySelector('.rz-sh-f')?.remove();
    if (html) st.sheet.insertAdjacentHTML('beforeend', `<div class="rz-sh-f">${html}</div>`);
}

function desenharVinculado(st) {
    const f = st.f, u = f.ultima;
    const cons = Array.isArray(f.consultas) ? f.consultas : [];
    const linhas = cons.map(c => {
        const val = c.valor != null ? moeda(c.valor) : '';
        const ant = c.situacao === 'atualizado' && c.anterior != null ? ` · antes ${moeda(c.anterior)}` : '';
        const ic = c.situacao === 'falhou' ? 'alert-circle' : (c.situacao === 'atualizado' ? 'refresh-cw' : 'check');
        return `<div class="rz-row"><div class="rz-ic"><i data-lucide="${ic}"></i></div><div class="rz-tx">
            <b>${esc(dataBR(c.em))} · ${esc(SITUACAO[c.situacao] || c.situacao)}</b>
            <span>${esc([c.mes_ref ? 'tabela de ' + mesAno(c.mes_ref) : '', val + ant, c.canal === 'app' ? 'pedido no app' : 'rotina mensal'].filter(Boolean).join(' · '))}</span>
            ${c.erro ? `<span>${esc(c.erro)}</span>` : ''}</div></div>`; }).join('');
    corpo(st).innerHTML = `<div class="rz-card" style="padding:12px 16px">
            <div class="rz-sec-t" style="margin:0 0 6px">Versão na FIPE</div>
            <b>${esc(f.modelo || '')}</b>
            <p class="rz-desc" style="margin:4px 0 0">${esc([f.marca, f.ano_modelo, f.combustivel, f.codigo_fipe ? 'código ' + f.codigo_fipe : ''].filter(Boolean).join(' · '))}</p>
        </div>
        <div class="rz-card" style="padding:12px 16px">
            <div class="rz-kpis" style="margin:0"><div class="rz-kpi"><small>Valor pela FIPE</small><b>${u?.valor != null ? esc(moeda(u.valor)) : '—'}</b></div>
            <div class="rz-kpi"><small>Tabela</small><b>${u?.mes_ref ? esc(mesAno(u.mes_ref)) : '—'}</b></div></div>
            <p class="rz-desc" style="margin:8px 0 0">O valor do bem segue a FIPE e atualiza sozinho todo mês, no dia 3. Se a consulta falhar, o valor fica como estava e a falha aparece aqui.</p>
        </div>
        <div class="rz-sec-t" style="margin:14px 4px 6px">Histórico de atualizações</div>
        ${cons.length ? `<div class="rz-card" style="padding:4px 0">${linhas}</div>` : '<p class="rz-desc" style="margin:0 4px">Nenhuma consulta ainda.</p>'}
        <p class="rz-desc" style="margin:10px 4px">A Tabela FIPE é o preço médio de mercado, não o preço de venda. Fonte: veiculos.fipe.org.br.</p>`;
    rodape(st, `<button type="button" class="rz-btn rz-btn-2" data-fp-trocar>Trocar versão</button><button type="button" class="rz-btn rz-btn-1" data-fp-atualizar>Atualizar agora</button>`);
    st.sheet.querySelector('[data-fp-trocar]')?.addEventListener('click', () => buscar(st));
    st.sheet.querySelector('[data-fp-atualizar]')?.addEventListener('click', async (ev) => {
        const bt = ev.currentTarget; bt.disabled = true; bt.textContent = 'Consultando…';
        try {
            const r = await chamar({ acao: 'atualizar', ativo_id: st.a.id });
            aviso(r?.mensagem || 'Consulta feita.', r?.ok ? 'sucesso' : 'erro');
            st.f = await lerFipe(st.a.id);
            desenharVinculado(st);
            await st.ctx.aoMudar?.();
        } catch (e) { aviso(e?.message || String(e), 'erro'); bt.disabled = false; bt.textContent = 'Atualizar agora'; }
    });
    icones();
}

async function buscar(st) {
    rodape(st, '');
    corpo(st).innerHTML = `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><i data-lucide="search"></i></div>
        <p>Procurando na FIPE as versões parecidas com marca, modelo e ano da ficha… leva uns 15 segundos.</p></div></div>`;
    icones();
    let r;
    try { r = await chamar({ acao: 'sugerir', ativo_id: st.a.id }); }
    catch (e) { corpo(st).innerHTML = `<p class="rz-desc">${esc(e?.message || e)}</p>`; return; }
    if (r?.falta_dados || !r?.ok) { corpo(st).innerHTML = `<p class="rz-desc">${esc(r?.mensagem || 'Não consegui buscar agora.')}</p>`; return; }
    st.cands = r.candidatos || []; st.escolhido = null;
    if (!st.cands.length) {
        corpo(st).innerHTML = `<p class="rz-desc">${esc(r.mensagem || 'Não achei versões parecidas na FIPE. Confira marca, modelo e ano na ficha do veículo.')}</p>`;
        return;
    }
    const itens = st.cands.map((c, i) => `<label class="rz-row" style="cursor:pointer"><div class="rz-ic"><input type="radio" name="fp-cand" value="${i}" aria-label="${esc(c.modelo)}"></div>
        <div class="rz-tx"><b>${esc(c.modelo)}</b><span>${esc([c.ano_modelo, c.combustivel, 'código ' + c.codigo_fipe].join(' · '))}</span><span>${esc(moeda(c.valor))} em ${esc(c.mes_texto)}</span></div></label>`).join('');
    corpo(st).innerHTML = `<p class="rz-desc" style="margin:0 4px 8px">Na ficha: ${esc([r.procurado?.marca, r.procurado?.modelo, r.procurado?.ano].filter(Boolean).join(' · '))}. Escolha a versão do seu carro (confira o ano-modelo do documento):</p>
        <div class="rz-card" style="padding:4px 0">${itens}</div>
        <p class="rz-desc" style="margin:10px 4px">Ao confirmar, o valor do bem passa a ser o da FIPE e atualiza sozinho todo mês.</p>`;
    rodape(st, `${st.f?.modelo_cod ? '<button type="button" class="rz-btn rz-btn-2" data-fp-voltar>Voltar</button>' : ''}<button type="button" class="rz-btn rz-btn-1" data-fp-usar disabled>Usar esta versão</button>`);
    const usar = st.sheet.querySelector('[data-fp-usar]');
    corpo(st).querySelectorAll('input[name="fp-cand"]').forEach(inp => inp.addEventListener('change', () => { st.escolhido = st.cands[Number(inp.value)]; usar.disabled = false; }));
    st.sheet.querySelector('[data-fp-voltar]')?.addEventListener('click', () => desenharVinculado(st));
    usar?.addEventListener('click', async () => {
        if (!st.escolhido) return;
        usar.disabled = true; usar.textContent = 'Aplicando…';
        try {
            const r2 = await chamar({ acao: 'vincular', ativo_id: st.a.id, candidato: st.escolhido });
            if (!r2?.ok) throw new Error(r2?.mensagem || 'Não consegui usar esta versão.');
            aviso(r2.atualizacao?.mensagem || 'Versão da FIPE guardada.', r2.atualizacao?.ok ? 'sucesso' : 'info');
            st.f = await lerFipe(st.a.id);
            desenharVinculado(st);
            await st.ctx.aoMudar?.();
        } catch (e) { aviso(e?.message || String(e), 'erro'); usar.disabled = false; usar.textContent = 'Usar esta versão'; }
    });
    icones();
}
