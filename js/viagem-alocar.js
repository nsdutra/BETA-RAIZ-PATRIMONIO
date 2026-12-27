// ============================================================================
// viagem-alocar.js — Raiz Patrimônio · "Gastos para alocar em viagem" (Relatórios › Família)
// Versão: 1.0.0 · 27/12/2026
//
// v1.0.0 (27/12/2026, sessão 20261227-1758-viagem-alocar, demanda fd83053a; de acordo do Nicola 27/12 17:30 e 17:58) — CRIAÇÃO.
// Dois blocos, lidos de fn_viagem_alocar_listar:
//   • "No período de uma viagem": despesas de 2026 sem viagem cuja data cai no período de uma viagem (±1 dia), por viagem.
//   • "Parecem de viagem": passagem, hospedagem, transporte na viagem e passeio de 2026 sem viagem (com a viagem sugerida
//     quando a data bate com o período de uma).
// Ações sobre as selecionadas: "Alocar em viagem" (fn_viagem_alocar) e "Não é desta viagem" (fn_viagem_recusar, grava
// lancamentos.ciclo_recusado_id e a despesa não volta para aquela viagem). Data usada: a da compra no cartão; nas outras,
// a do pagamento ou do vencimento.
// ============================================================================

export const VERSAO = '1.0.0'; // v-check: lido por ⚙️ › Conta › Versões — manter igual ao header
import { rzToast, rzEscolher, rzConfirmar } from './raiz-ui.js';
import { emitirEscrita } from './raiz-eventos.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const moeda = (v) => 'R$ ' + Math.abs(Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dataBR = (iso) => { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${a}`; };
const dataCurta = (iso) => { if (!iso) return ''; const [, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}`; };
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };

let dados = null;
const sel = new Map(); // id → ciclo de contexto (viagem do grupo ou a sugerida)

/** Abre a tela. Chamada pelo catálogo de Relatórios. */
export async function abrirAlocarViagem() {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho');
    if (!abrirSheet || !cab) return;
    sel.clear();
    const sheet = abrirSheet(cab('Gastos para alocar em viagem', '2026 · período da viagem com 1 dia antes e depois') +
        '<div class="rz-sh-b" data-va-corpo><p class="rz-hint">Lendo as despesas…</p></div><div class="rz-sh-f" data-va-rodape></div>', { classe: 'rz-cheio' });
    await carregar(sheet);
}

async function carregar(sheet) {
    const corpo = sheet.querySelector('[data-va-corpo]');
    const { data, error } = await dbAuth.rpc('fn_viagem_alocar_listar', { p_cliente_id: CLIENTE_ID_SUPABASE }); // eslint-disable-line no-undef
    if (error || !data?.ok) { corpo.innerHTML = `<p class="rz-hint" style="color:var(--danger)">${esc(error?.message || data?.mensagem || 'Não consegui ler as despesas.')}</p>`; return; }
    dados = data;
    for (const id of [...sel.keys()]) if (!existe(id)) sel.delete(id);
    desenhar(sheet);
}

const existe = (id) => (dados.parecem || []).some(i => i.id === id) || (dados.periodo || []).some(v => (v.itens || []).some(i => i.id === id));

function linha(i, ciclo) {
    const on = sel.has(i.id);
    const sub = [dataBR(i.data), i.categoria === 'a_classificar' ? 'A classificar' : (i.categoria_nome || ''), i.conta].filter(Boolean).join(' · ');
    return `<div class="rz-row rz-link" data-va-item="${esc(i.id)}" data-va-ciclo="${esc(ciclo || '')}">
        <div data-va-chk style="flex:none;width:24px;height:24px;border-radius:7px;border:2px solid ${on ? 'var(--pine)' : 'var(--line)'};background:${on ? 'var(--pine)' : 'transparent'};display:grid;place-items:center;color:white;font-weight:700">${on ? '✓' : ''}</div>
        <div class="rz-tx"><b>${esc(i.descricao)}</b><span>${esc(sub)}</span></div>
        <div class="rz-rt"><b class="rz-out">− ${moeda(i.valor)}</b></div>
    </div>`;
}

function desenhar(sheet) {
    const corpo = sheet.querySelector('[data-va-corpo]');
    const per = dados.periodo || [], par = dados.parecem || [];
    const soma = (l) => l.reduce((t, i) => t + Number(i.valor || 0), 0);
    if (!per.length && !par.length) {
        corpo.innerHTML = '<p class="rz-hint">Nada para alocar: as despesas de 2026 com cara de viagem e as dos períodos das viagens já estão nas viagens.</p>';
        sheet.querySelector('[data-va-rodape]').innerHTML = '';
        return;
    }
    const comSug = par.filter(i => i.sugestao), semSug = par.filter(i => !i.sugestao);
    corpo.innerHTML = `
        ${per.length ? `<div class="rz-group">No período de uma viagem</div>
            ${per.map(v => `<div class="rz-card rz-list" style="margin-bottom:12px">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline;padding:2px 0 6px"><b>${esc(v.nome)}</b><span class="rz-hint">${dataCurta(v.inicio)} a ${dataCurta(v.fim)} · ${moeda(soma(v.itens || []))}</span></div>
                ${(v.itens || []).map(i => linha(i, v.id)).join('')}</div>`).join('')}` : ''}
        ${comSug.length ? `<div class="rz-group">Parecem da viagem sugerida · ${comSug.length}</div><div class="rz-card rz-list" style="margin-bottom:12px">
            ${comSug.map(i => linha({ ...i, conta: [i.sugestao_nome && '→ ' + i.sugestao_nome, i.conta].filter(Boolean).join(' · ') }, i.sugestao)).join('')}</div>` : ''}
        ${semSug.length ? `<div class="rz-group">Parecem de viagem · ${semSug.length} · ${moeda(soma(semSug))}</div>
            <span class="rz-hint" style="display:block;margin:-4px 0 8px">Sem viagem no período da data. Escolha a viagem ao alocar.</span>
            <div class="rz-card rz-list">${semSug.map(i => linha(i, '')).join('')}</div>` : ''}`;
    corpo.querySelectorAll('[data-va-item]').forEach(r => r.addEventListener('click', () => {
        const id = r.dataset.vaItem;
        if (sel.has(id)) sel.delete(id); else sel.set(id, r.dataset.vaCiclo || '');
        const on = sel.has(id), chk = r.querySelector('[data-va-chk]');
        chk.style.borderColor = on ? 'var(--pine)' : 'var(--line)'; chk.style.background = on ? 'var(--pine)' : 'transparent'; chk.textContent = on ? '✓' : '';
        rodape(sheet);
    }));
    rodape(sheet);
    icones();
}

function rodape(sheet) {
    const el = sheet.querySelector('[data-va-rodape]');
    if (!dados.pode_alocar) { el.innerHTML = ''; return; }
    const n = sel.size;
    const ciclos = [...new Set([...sel.values()].filter(Boolean))];
    const podeRecusar = n > 0 && ciclos.length === 1 && [...sel.values()].every(c => c === ciclos[0]);
    el.innerHTML = `<button type="button" class="rz-btn rz-btn-2" data-va-recusar ${podeRecusar ? '' : 'disabled'}>Não é da viagem</button>
        <button type="button" class="rz-btn rz-btn-1" data-va-alocar ${n ? '' : 'disabled'}>Alocar ${n || ''}</button>`;
    el.querySelector('[data-va-alocar]')?.addEventListener('click', () => alocar(sheet));
    el.querySelector('[data-va-recusar]')?.addEventListener('click', () => recusar(sheet, ciclos[0]));
}

async function alocar(sheet) {
    const ids = [...sel.keys()];
    const sugeridos = [...new Set([...sel.values()].filter(Boolean))];
    const viagens = (dados.viagens || []).slice().sort((a, b) => (sugeridos.includes(b.id) ? 1 : 0) - (sugeridos.includes(a.id) ? 1 : 0));
    if (!viagens.length) { rzToast('Cadastre a viagem antes.', { tipo: 'info' }); return; }
    const ciclo = await rzEscolher({ titulo: `Alocar ${ids.length} ${ids.length === 1 ? 'despesa' : 'despesas'}`, sub: 'Em qual viagem?',
        opcoes: viagens.map(v => ({ valor: v.id, titulo: v.nome, sub: `${dataBR(v.inicio)} a ${dataBR(v.fim)}${sugeridos.includes(v.id) ? ' · sugerida' : ''}`, icone: 'plane' })) });
    if (!ciclo) return;
    const { data, error } = await dbAuth.rpc('fn_viagem_alocar', { p_lancamento_ids: ids, p_ciclo_id: ciclo }); // eslint-disable-line no-undef
    if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui alocar.', { tipo: 'danger' }); return; }
    rzToast(data.mensagem, { tipo: 'success' });
    emitirEscrita('despesa', { acao: 'alocar_viagem' });
    sel.clear();
    await carregar(sheet);
}

async function recusar(sheet, ciclo) {
    const ids = [...sel.keys()];
    const v = (dados.viagens || []).find(x => x.id === ciclo);
    if (!await rzConfirmar({ titulo: `${ids.length === 1 ? 'Não é' : 'Não são'} de ${v?.nome || 'esta viagem'}?`,
        impacto: `${ids.length === 1 ? 'A despesa sai' : 'As despesas saem'} desta lista e não ${ids.length === 1 ? 'volta' : 'voltam'} para esta viagem.`, rotuloConfirmar: 'Confirmar' })) return;
    const { data, error } = await dbAuth.rpc('fn_viagem_recusar', { p_lancamento_ids: ids, p_ciclo_id: ciclo }); // eslint-disable-line no-undef
    if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui registrar.', { tipo: 'danger' }); return; }
    rzToast(data.mensagem, { tipo: 'success' });
    sel.clear();
    await carregar(sheet);
}
