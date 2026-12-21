// ============================================================================
// js/ferias.js — Raiz Patrimônio · programa Férias (ficha da pessoa › Itens › Férias › ⋮ › Programar férias)
// Versão: 1.0.0 · 21/12/2026
//
// v1.0.0 (21/12/2026, sessão 20261221-0000-aposentadoria-p2b2, demanda 99d623d6; PLANO_EXECUCAO_P2B2_13O_FERIAS_RAIZ v1.1.0 §5–§6, de
// acordo do Nicola 20/12 23:54 "Pode seguir") — criação. Mostra o período aquisitivo aberto (ciclo do programa), o prazo para tirar e os
// dias que sobram; "Programar férias" (início, dias, venda de 10 e 1ª parcela do 13º) chama fn_ferias_programar, que cria o período e o
// holerite de férias (2 dias antes do início) e desconta os dias no holerite mensal. Tocar num período marcado: "Desmarcar"
// (fn_ferias_cancelar). Regra no banco: fn_ferias_situacao, fn_ferias_programar, fn_ferias_cancelar.
// ============================================================================
import { rzToast, rzConfirmar } from './raiz-ui.js';

export const VERSAO = '1.0.0';

const db = () => (typeof dbAuth !== 'undefined' ? dbAuth : window.dbAuth);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dataBR = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '');

function sobram(ci) {
    return 30 - (ci.periodos || []).reduce((t, p) => t + Number(p.dias || 0) + (p.vender ? 10 : 0), 0);
}
function aoMudar() {
    window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
    try { if (typeof window.recarregarControlesDoAtivo === 'function') window.recarregarControlesDoAtivo(); } catch (_) { /* a ficha relê ao abrir */ }
}

// Abre o programa: período aquisitivo, prazo, dias que sobram e os períodos marcados
export async function abrirFerias(apId) {
    const { data, error } = await db().rpc('fn_ferias_situacao', { p_ap: apId });
    if (error) { rzToast('Não consegui ler as férias: ' + error.message, { tipo: 'danger' }); return; }
    const ciclos = data?.ciclos || [];
    if (!ciclos.length) {
        rzToast('Ainda não há período aquisitivo completo. Ele aparece no aniversário da admissão do contrato CLT.');
        return;
    }
    const acoes = [];
    ciclos.forEach(ci => {
        const s = sobram(ci);
        (ci.periodos || []).forEach(p => acoes.push({
            icone: 'palmtree', titulo: `${dataBR(p.inicio)} a ${dataBR(p.fim)} · ${p.dias} dias`,
            sub: [p.vender ? 'vendeu 10 dias' : '', p.adiantar13 ? 'com a 1ª parcela do 13º' : '', 'tocar para desmarcar'].filter(Boolean).join(' · '),
            aoTocar: () => desmarcar(p, apId),
        }));
        if (s > 0) acoes.push({ icone: 'plus', titulo: 'Programar férias', sub: `${ci.nome} · sobram ${s} dias · prazo ${dataBR(ci.prazo)}`, aoTocar: () => programar(ci, s, apId) });
    });
    const ci0 = ciclos[0];
    abrirSheetAcoes({ titulo: 'Férias', sub: `${ci0.nome} · tirar até ${dataBR(ci0.prazo)} · sobram ${sobram(ci0)} dias`, acoes });
}

function programar(ci, s, apId) {
    const opcoesDias = [30, 20, 15, 10, 5].filter(d => d <= s);
    if (!opcoesDias.includes(s) && s >= 5) opcoesDias.unshift(s);
    abrirSheetForm({
        titulo: 'Programar férias', sub: `${ci.nome} · sobram ${s} dias`, rotuloSalvar: 'Programar', empilhar: true,
        corpo: `<div class="rz-f"><label for="fer-ini">Início</label><input type="date" id="fer-ini"></div>
            <div class="rz-f"><label for="fer-dias">Dias</label><select id="fer-dias">${opcoesDias.map(d => `<option value="${d}">${d} dias</option>`).join('')}</select></div>
            ${s >= 15 && !(ci.periodos || []).some(p => p.vender) ? `<label class="rz-row rz-chk"><input type="checkbox" id="fer-vender"><div class="rz-tx"><b>Vender 10 dias</b><span>Abono pecuniário com 1/3</span></div></label>` : ''}
            <label class="rz-row rz-chk"><input type="checkbox" id="fer-13" checked><div class="rz-tx"><b>Adiantar a 1ª parcela do 13º</b><span>Entra no holerite de férias</span></div></label>
            <p class="rz-desc">O holerite de férias entra 2 dias antes do início, com os dias, o 1/3${s >= 15 ? ', o abono se vender' : ''} e a 1ª parcela do 13º se marcada. INSS e IR você adiciona no holerite. O holerite do mês desconta os dias de férias.</p>`,
        aoSalvar: async () => {
            const ini = document.getElementById('fer-ini')?.value;
            const dias = Number(document.getElementById('fer-dias')?.value || 0);
            const vender = !!document.getElementById('fer-vender')?.checked;
            const adiantar = !!document.getElementById('fer-13')?.checked;
            if (!ini) { rzToast('Informe o início.', { tipo: 'danger' }); return false; }
            if (dias + (vender ? 10 : 0) > s) { rzToast(`Sobram ${s} dias: com a venda, escolha menos dias.`, { tipo: 'danger' }); return false; }
            const { data, error } = await db().rpc('fn_ferias_programar', { p_ciclo_id: ci.id, p_inicio: ini, p_dias: dias, p_vender: vender, p_adiantar13: adiantar });
            if (error) { rzToast(error.message || 'Não consegui programar.', { tipo: 'danger' }); return false; }
            rzToast(`Férias programadas · holerite em ${dataBR(data?.pagamento)}${data?.sobram > 0 ? ` · sobram ${data.sobram} dias` : ''}`);
            aoMudar();
            return true;
        },
    });
}

async function desmarcar(p, apId) {
    const ok = await rzConfirmar({ titulo: 'Desmarcar férias', rotuloConfirmar: 'Desmarcar', destrutivo: true,
        impacto: `Saem as férias de ${dataBR(p.inicio)} a ${dataBR(p.fim)} e o holerite delas; o holerite do mês volta com os dias normais.` });
    if (!ok) return;
    const { error } = await db().rpc('fn_ferias_cancelar', { p_gozo_id: p.id });
    if (error) { rzToast(error.message || 'Não consegui desmarcar.', { tipo: 'danger' }); return; }
    rzToast('Férias desmarcadas');
    if (typeof fecharSheet === 'function') fecharSheet();
    aoMudar();
    abrirFerias(apId);
}
