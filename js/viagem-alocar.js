// ============================================================================
// viagem-alocar.js — Raiz Patrimônio · "Gastos para alocar em viagem" (Relatórios › Família)
// Versão: 1.1.0 · 29/12/2026
//
// v1.1.0 (29/12/2026, sessão 20261229-1406-viagem-alocar-ajustes, demanda fd83053a; de acordo do Nicola 29/12 14:06) — (1) PARCELAS: as
// parcelas da mesma compra (fatura a fatura) viram uma linha só ("4 parcelas · faturas out/26 a jan/27"); alocar a linha leva todas. Parcela
// solta mostra "parcela 2/4 · fatura nov/26". (2) GRAVAR: falha de rede tenta de novo sozinha uma vez; se ainda falhar, "Não foi gravado"
// e registro em log. (3) NOVA VIAGEM: "Nova viagem" no Alocar (nome, tipo, ida e volta; fn_execucao_abrir sem itens) e as despesas vão
// direto para ela. Versão anterior: 1.0.0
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

export const VERSAO = '1.1.0'; // v-check: lido por ⚙️ › Conta › Versões — manter igual ao header
import { rzToast, rzEscolher, rzConfirmar } from './raiz-ui.js';
import { emitirEscrita } from './raiz-eventos.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const moeda = (v) => 'R$ ' + Math.abs(Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dataBR = (iso) => { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${a}`; };
const dataCurta = (iso) => { if (!iso) return ''; const [, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}`; };
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };

let dados = null;
let mapaUnidades = new Map();
const sel = new Map(); // chave da linha → { ids, ciclo } (ciclo = viagem do grupo ou a sugerida)
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mesFatura = (iso) => iso ? `${MESES[Number(String(iso).slice(5, 7)) - 1]}/${String(iso).slice(2, 4)}` : '';
const semParcela = (d) => String(d || '').replace(/\s*\d{1,2}\/\d{1,2}\s*$/, '');

/** Junta as parcelas da mesma compra (chave "compra" do banco) numa linha só. */
function unidades(itens) {
    const out = [], por = new Map();
    for (const i of itens) {
        const k = i.compra || ('i:' + i.id);
        let u = por.get(k);
        if (!u) { u = { chave: k, ids: [], itens: [], valor: 0 }; por.set(k, u); out.push(u); }
        u.ids.push(i.id); u.itens.push(i); u.valor += Number(i.valor || 0);
    }
    return out;
}

/** Chamada ao banco com uma nova tentativa quando a rede falha antes de chegar ao servidor. */
async function chamar(fn, args) {
    const rede = (m) => /fetch|network|load failed|conex/i.test(String(m || ''));
    let ultimo = null;
    for (let t = 0; t < 2; t++) {
        try {
            const { data, error } = await dbAuth.rpc(fn, args); // eslint-disable-line no-undef
            if (!error) return { data };
            ultimo = error.message;
            if (!rede(ultimo)) return { erro: ultimo };
        } catch (e) { ultimo = e?.message; if (!rede(ultimo)) return { erro: ultimo }; }
        await new Promise(r => setTimeout(r, 1200));
    }
    const log = g('registrarLog'); if (log) log('viagem.alocar_falha_rede', { funcao: fn, erro: String(ultimo || '').slice(0, 200) });
    return { erro: 'Não foi gravado. Tente de novo.' };
}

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
    for (const [k, v] of [...sel.entries()]) if (!v.ids.every(existe)) sel.delete(k);
    desenhar(sheet);
}

const existe = (id) => (dados.parecem || []).some(i => i.id === id) || (dados.periodo || []).some(v => (v.itens || []).some(i => i.id === id));
const idsSel = () => [...sel.values()].flatMap(v => v.ids);

function linha(u, ciclo, extra = '') {
    const on = sel.has(u.chave), i = u.itens[0];
    const n = u.itens.length, tot = (i.parcela || '').split('/')[1];
    const faturas = u.itens.map(x => x.fatura).filter(Boolean).sort();
    const parc = n > 1 ? `${n} parcelas${tot ? ' de ' + Number(tot) : ''}${faturas.length ? ' · faturas ' + mesFatura(faturas[0]) + ' a ' + mesFatura(faturas[faturas.length - 1]) : ''}`
        : (i.parcela ? `parcela ${i.parcela.split('/').map(Number).join('/')}${i.fatura ? ' · fatura ' + mesFatura(i.fatura) : ''}` : '');
    const sub = [dataBR(i.data), i.categoria === 'a_classificar' ? 'A classificar' : (i.categoria_nome || ''), parc, extra, i.conta].filter(Boolean).join(' · ');
    return `<div class="rz-row rz-link" data-va-item="${esc(u.chave)}" data-va-ciclo="${esc(ciclo || '')}">
        <div data-va-chk style="flex:none;width:24px;height:24px;border-radius:7px;border:2px solid ${on ? 'var(--pine)' : 'var(--line)'};background:${on ? 'var(--pine)' : 'transparent'};display:grid;place-items:center;color:white;font-weight:700">${on ? '✓' : ''}</div>
        <div class="rz-tx"><b>${esc(n > 1 ? semParcela(i.descricao) : i.descricao)}</b><span>${esc(sub)}</span></div>
        <div class="rz-rt"><b class="rz-out">− ${moeda(u.valor)}</b></div>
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
    mapaUnidades = new Map([...per.flatMap(v => unidades(v.itens || [])), ...unidades(comSug), ...unidades(semSug)].map(u => [u.chave, u]));
    corpo.innerHTML = `
        ${per.length ? `<div class="rz-group">No período de uma viagem</div>
            ${per.map(v => `<div class="rz-card rz-list" style="margin-bottom:12px">
                <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline;padding:2px 0 6px"><b>${esc(v.nome)}</b><span class="rz-hint">${dataCurta(v.inicio)} a ${dataCurta(v.fim)} · ${moeda(soma(v.itens || []))}</span></div>
                ${unidades(v.itens || []).map(u => linha(u, v.id)).join('')}</div>`).join('')}` : ''}
        ${comSug.length ? `<div class="rz-group">Parecem da viagem sugerida · ${comSug.length}</div><div class="rz-card rz-list" style="margin-bottom:12px">
            ${unidades(comSug).map(u => linha(u, u.itens[0].sugestao, u.itens[0].sugestao_nome ? '→ ' + u.itens[0].sugestao_nome : '')).join('')}</div>` : ''}
        ${semSug.length ? `<div class="rz-group">Parecem de viagem · ${semSug.length} · ${moeda(soma(semSug))}</div>
            <span class="rz-hint" style="display:block;margin:-4px 0 8px">Sem viagem no período da data. Escolha a viagem ao alocar.</span>
            <div class="rz-card rz-list">${unidades(semSug).map(u => linha(u, '')).join('')}</div>` : ''}`;
    corpo.querySelectorAll('[data-va-item]').forEach(r => r.addEventListener('click', () => {
        const k = r.dataset.vaItem;
        if (sel.has(k)) sel.delete(k);
        else { const u = mapaUnidades.get(k); if (u) sel.set(k, { ids: u.ids, ciclo: r.dataset.vaCiclo || '', datas: u.itens.map(x => x.data) }); }
        const on = sel.has(k), chk = r.querySelector('[data-va-chk]');
        chk.style.borderColor = on ? 'var(--pine)' : 'var(--line)'; chk.style.background = on ? 'var(--pine)' : 'transparent'; chk.textContent = on ? '✓' : '';
        rodape(sheet);
    }));
    rodape(sheet);
    icones();
}

function rodape(sheet) {
    const el = sheet.querySelector('[data-va-rodape]');
    if (!dados.pode_alocar) { el.innerHTML = ''; return; }
    const n = idsSel().length;
    const ciclos = [...new Set([...sel.values()].map(v => v.ciclo).filter(Boolean))];
    const podeRecusar = n > 0 && ciclos.length === 1 && [...sel.values()].every(v => v.ciclo === ciclos[0]);
    el.innerHTML = `<button type="button" class="rz-btn rz-btn-2" data-va-recusar ${podeRecusar ? '' : 'disabled'}>Não é da viagem</button>
        <button type="button" class="rz-btn rz-btn-1" data-va-alocar ${n ? '' : 'disabled'}>Alocar ${n || ''}</button>`;
    el.querySelector('[data-va-alocar]')?.addEventListener('click', () => alocar(sheet));
    el.querySelector('[data-va-recusar]')?.addEventListener('click', () => recusar(sheet, ciclos[0]));
}

async function alocar(sheet) {
    const ids = idsSel();
    const sugeridos = [...new Set([...sel.values()].map(v => v.ciclo).filter(Boolean))];
    const viagens = (dados.viagens || []).slice().sort((a, b) => (sugeridos.includes(b.id) ? 1 : 0) - (sugeridos.includes(a.id) ? 1 : 0));
    const opcoes = viagens.map(v => ({ valor: v.id, titulo: v.nome, sub: `${dataBR(v.inicio)} a ${dataBR(v.fim)}${sugeridos.includes(v.id) ? ' · sugerida' : ''}`, icone: 'plane' }));
    if ((dados.programas || []).length) opcoes.push({ valor: '__nova__', titulo: 'Nova viagem', sub: 'Nome, tipo, ida e volta', icone: 'plus' });
    if (!opcoes.length) { rzToast('Cadastre a viagem antes.', { tipo: 'info' }); return; }
    let ciclo = await rzEscolher({ titulo: `Alocar ${ids.length} ${ids.length === 1 ? 'despesa' : 'despesas'}`, sub: 'Em qual viagem?', opcoes });
    if (!ciclo) return;
    if (ciclo === '__nova__') { ciclo = await novaViagem(); if (!ciclo) return; }
    const r = await chamar('fn_viagem_alocar', { p_lancamento_ids: ids, p_ciclo_id: ciclo });
    if (r.erro || !r.data?.ok) { rzToast(r.erro || r.data?.mensagem || 'Não consegui alocar.', { tipo: 'danger' }); return; }
    rzToast(r.data.mensagem, { tipo: 'success' });
    emitirEscrita('despesa', { acao: 'alocar_viagem' });
    sel.clear();
    await carregar(sheet);
}

/** "Nova viagem": cria a viagem (sem itens de checklist) e devolve o id. As datas vêm das despesas marcadas. */
function novaViagem() {
    return new Promise((resolve) => {
        const form = g('abrirSheetForm'); if (!form) { resolve(null); return; }
        const datas = [...sel.values()].flatMap(v => v.datas || []).filter(Boolean).sort();
        const progs = dados.programas || [];
        let feito = false;
        form({
            titulo: 'Nova viagem', sub: 'Complete depois em Família', rotuloSalvar: 'Criar e alocar', empilhar: true,
            corpo: `<div class="rz-f"><label>Nome</label><input type="text" id="va-nome" maxlength="60" placeholder="Ex.: Férias Nordeste out/26"></div>
                ${progs.length > 1 ? `<div class="rz-f"><label>De quem</label><select id="va-prog">${progs.map(p => `<option value="${esc(p.id)}">${esc(p.ativo)}</option>`).join('')}</select></div>` : ''}
                <div class="rz-f"><label>Tipo</label><select id="va-tipo"><option value="terrestre">Terrestre</option><option value="aerea">Aérea nacional</option><option value="internacional">Internacional</option></select></div>
                <div class="rz-f2"><div class="rz-f"><label>Ida</label><input type="date" id="va-ida" value="${esc(datas[0] || '')}"></div>
                <div class="rz-f"><label>Volta</label><input type="date" id="va-volta" value="${esc(datas[datas.length - 1] || '')}"></div></div>`,
            aoSalvar: async (el) => {
                const nome = el.querySelector('#va-nome').value.trim(), ida = el.querySelector('#va-ida').value, volta = el.querySelector('#va-volta').value;
                if (!nome) { rzToast('Dê um nome à viagem.', { tipo: 'danger' }); return false; }
                if (!ida) { rzToast('Informe a data de ida.', { tipo: 'danger' }); return false; }
                if (volta && volta < ida) { rzToast('A volta é antes da ida.', { tipo: 'danger' }); return false; }
                const r = await chamar('fn_execucao_abrir', { p_ativo_programa_id: el.querySelector('#va-prog')?.value || progs[0].id, p_itens: [], p_nome: nome,
                    p_inicio: ida, p_fim_previsto: volta || ida, p_variante: el.querySelector('#va-tipo').value, p_canal: 'app' });
                if (r.erro || !r.data?.ok || !r.data?.ciclo_id) { rzToast(r.erro || r.data?.mensagem || 'Não consegui criar.', { tipo: 'danger' }); return false; }
                feito = true; resolve(r.data.ciclo_id);
                return true;
            },
            aoFechar: () => { if (!feito) resolve(null); },
        });
    });
}

async function recusar(sheet, ciclo) {
    const ids = idsSel();
    const v = (dados.viagens || []).find(x => x.id === ciclo);
    if (!await rzConfirmar({ titulo: `${ids.length === 1 ? 'Não é' : 'Não são'} de ${v?.nome || 'esta viagem'}?`,
        impacto: `${ids.length === 1 ? 'A despesa sai' : 'As despesas saem'} desta lista e não ${ids.length === 1 ? 'volta' : 'voltam'} para esta viagem.`, rotuloConfirmar: 'Confirmar' })) return;
    const r = await chamar('fn_viagem_recusar', { p_lancamento_ids: ids, p_ciclo_id: ciclo });
    if (r.erro || !r.data?.ok) { rzToast(r.erro || r.data?.mensagem || 'Não consegui registrar.', { tipo: 'danger' }); return; }
    rzToast(r.data.mensagem, { tipo: 'success' });
    sel.clear();
    await carregar(sheet);
}
