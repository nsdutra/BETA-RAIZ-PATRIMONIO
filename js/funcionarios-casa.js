// ============================================================================
// funcionarios-casa.js — Raiz Patrimônio · Programa Funcionários da casa (ramo Família)
// Versão: 1.3.0 · 24/12/2026
//
// v1.3.0 (24/12/2026, sessão 20261224-1935-vinculo-funcionario, demanda e32bdcaf; FICHA_LEITE_L2_L3_VACINAS_RAIZ v1.3.0, de acordo do Nicola
// 24/12 19:31) — diarista com o vínculo encerrado na casa deixa de ter
// diária prevista; o que já foi lançado continua (mesma regra do inquilino e do funcionário da fazenda). Versão anterior: 1.2.0.
//
// v1.2.0 (08/12/2026, sessão 20261208-1830-diarias-ferramentas, demanda e6e83aa1; PLANO_EXECUCAO_DIARIAS_FERRAMENTAS v1.0.0, de acordo
// do Nicola 08/12 18:36) — Veio, Faltou e Paguei gravam pela fn_diarias_tratar e o "a pagar" do Paguei vem da fn_diarias_em_aberto: a
// mesma regra do robô e do aviso de sábado (CAN-01/CAN-04/CAN-08). Muda uma coisa para quem usa: diária passada ainda sem marca
// conta como a pagar (como no robô) e, ao pagar, sai paga. Versão anterior: 1.1.0.
//
// v1.1.0 (06/12/2026, sessão 20261206-1523-rotina-casa, demanda e6e83aa1; PROPOSTA_ROTINA_DA_CASA_RAIZ v1.2.0, de acordo do Nicola
// 06/12 15:23) — botão "Guia da casa" no rodapé (abre guia-casa.js 1.0.0: blocos por destinatário, envio pelo WhatsApp).
// Versão anterior: 1.0.0.
//
// v1.0.0 (05/12/2026, sessão 20261205-2310-rotina-casa, demanda e6e83aa1; PLANO_EXECUCAO_ROTINA_CASA_F1 v1.5.0, de acordo do Nicola
// 05/12 22:54 e 23:10 "Ok. Siga") — criação. Aberto pelo programa "Funcionários" da casa (cofre-controles.js › abrirExecucao).
// Diarista = parte (papel prestador, com quem acompanha); combinado = item de controle sem alerta (um por dia fixo da semana,
// recorrente semanal, + "Diárias extras" para sábado, férias e avulsas); cada diária = ocorrência prevista com o valor.
// O Financeiro anda sozinho pelos gatilhos que já existem: a ocorrência prevista com valor gera o lançamento previsto
// (fn_ocorrencia_nasce_despesa); "Faltou" cancela e o previsto some; "Paguei" conclui as diárias que vieram, da mais antiga
// para a mais nova, e o lançamento vira realizado na data do pagamento (fn_ocorrencia_espelha_despesa).
// Sob demanda: só a semana corrente é prevista, ao abrir a tela; nada para meses à frente; nenhum alerta.
// ============================================================================
export const VERSAO = '1.3.0';
import { estado } from './cofre-estado.js';
import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const moeda = (v) => { const f = g('formatarMoedaBR'); return f ? f(Number(v || 0)) : 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
const db = () => api.dbAuth;

const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// datas sempre como texto AAAA-MM-DD no fuso de Brasília (padrão Brasil)
const hojeISO = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const paraData = (iso) => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
const paraISO = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
const somaDias = (iso, n) => { const dt = paraData(iso); dt.setDate(dt.getDate() + n); return paraISO(dt); };
const diaSemana = (iso) => paraData(iso).getDay();
const rotDia = (iso) => { const [, m, d] = iso.split('-'); return `${SEM[diaSemana(iso)]} ${d}/${m}`; };
const segundaDaSemana = (iso) => somaDias(iso, -((diaSemana(iso) + 6) % 7));
const inicioMes = (iso) => iso.slice(0, 8) + '01';
const EXTRA = 'Diárias extras';

let ctx = null; // { apId, ativoId, clienteId, nomeCasa, recarregar }

/** Situação da diária para a tela (sem coluna nova: status + tratamento_descricao). */
function situacao(o) {
    if (o.status_execucao === 'cancelado') return { cod: 'faltou', rot: 'Faltou', st: 'neu' };
    if (o.status_execucao === 'concluido') return { cod: 'paga', rot: 'Paga', st: 'ok' };
    if (o.tratamento_descricao === 'Veio') return { cod: 'veio', rot: 'Veio · a pagar', st: 'warn' };
    if (o.data_prevista_atual < hojeISO()) return { cod: 'confirmar', rot: 'Confirmar', st: 'run' };
    return { cod: 'prevista', rot: 'Prevista', st: 'neu' };
}

async function ler() {
    const { data: itens, error: e1 } = await db().from('cofre_itens_controle')
        .select('id, titulo, parte_id, valor_previsto, data_base, recorrente, frequencia_unidade')
        .eq('ativo_programa_id', ctx.apId).eq('ativo', true).order('data_base');
    if (e1) { aviso('Não consegui ler as diaristas: ' + e1.message, 'erro'); return null; }
    const ids = (itens || []).map(i => i.id);
    const pids = [...new Set((itens || []).map(i => i.parte_id).filter(Boolean))];
    const nomes = new Map();
    if (pids.length) { const { data: ps } = await db().from('partes').select('id, nome').in('id', pids); (ps || []).forEach(x => nomes.set(x.id, x.nome)); }
    let ocs = [];
    if (ids.length) {
        const { data, error } = await db().from('cofre_ocorrencias_controle')
            .select('id, item_controle_id, data_prevista_atual, status_execucao, tratado_em, tratamento_descricao, valor_previsto, valor_real, parte_id')
            .in('item_controle_id', ids).gte('data_prevista_atual', somaDias(inicioMes(hojeISO()), -62)).order('data_prevista_atual');
        if (error) { aviso('Não consegui ler as diárias: ' + error.message, 'erro'); return null; }
        ocs = data || [];
    }
    // agrupa por diarista (parte)
    const porParte = new Map();
    for (const i of itens || []) {
        if (!i.parte_id) continue;
        if (!porParte.has(i.parte_id)) porParte.set(i.parte_id, { parteId: i.parte_id, nome: nomes.get(i.parte_id) || 'Diarista', fixos: [], extra: null, valor: Number(i.valor_previsto || 0) });
        const p = porParte.get(i.parte_id);
        if (i.recorrente && i.frequencia_unidade === 'semana') p.fixos.push(i); else if (i.titulo.startsWith(EXTRA)) p.extra = i;
    }
    const itemParte = new Map((itens || []).map(i => [i.id, i.parte_id]));
    for (const o of ocs) o._parte = o.parte_id || itemParte.get(o.item_controle_id);
    return { diaristas: [...porParte.values()], ocs, itens: itens || [] };
}

/** Prevê a semana corrente dos dias fixos (só o que falta; a unicidade item+data do banco segura repetição). */
async function preverSemana(r) {
    const seg = segundaDaSemana(hojeISO());
    const payloads = [];
    // v1.3.0 — só quem tem vínculo ativo com a casa
    const { data: vinc, error: eV } = await db().from('partes_papeis').select('parte_id').eq('entidade_tipo', 'ativo').eq('entidade_id', ctx.ativoId).eq('ativo', true).in('parte_id', r.diaristas.map(p => p.parteId));
    if (eV) return false;
    const comVinculo = new Set((vinc || []).map(v => v.parte_id));
    for (const p of r.diaristas.filter(x => comVinculo.has(x.parteId))) for (const it of p.fixos) {
        const dia = somaDias(seg, (diaSemana(it.data_base) + 6) % 7);
        if (dia < it.data_base) continue;
        if (r.ocs.some(o => o.item_controle_id === it.id && o.data_prevista_atual === dia)) continue;
        payloads.push({ cliente_id: ctx.clienteId, item_controle_id: it.id, competencia: inicioMes(dia), data_prevista_original: dia,
            data_prevista_atual: dia, valor_previsto: Number(it.valor_previsto || 0) || null, parte_id: p.parteId });
    }
    if (!payloads.length) return false;
    try { await api.criarOcorrenciasControleBatch(payloads); return true; }
    catch (e) { aviso('Não consegui prever a semana: ' + (e.message || e), 'erro'); return false; }
}

function totais(r, parteId) {
    const hoje = hojeISO(), mes = inicioMes(hoje), seg = segundaDaSemana(hoje), dom = somaDias(seg, 6);
    const ocs = r.ocs.filter(o => !parteId || o._parte === parteId);
    const val = (o) => Number(o.valor_real ?? o.valor_previsto ?? 0);
    const veio = ocs.filter(o => situacao(o).cod === 'veio');
    return {
        aPagar: veio.reduce((s, o) => s + val(o), 0), nAPagar: veio.length,
        confirmar: ocs.filter(o => situacao(o).cod === 'confirmar').length,
        semana: ocs.filter(o => o.data_prevista_atual >= seg && o.data_prevista_atual <= dom && o.status_execucao !== 'cancelado').length,
        pagoMes: ocs.filter(o => o.status_execucao === 'concluido' && String(o.tratado_em || '').slice(0, 10) >= mes).reduce((s, o) => s + val(o), 0),
        diariasMes: ocs.filter(o => o.data_prevista_atual >= mes && ['veio', 'paga'].includes(situacao(o).cod)).length,
        faltasMes: ocs.filter(o => o.data_prevista_atual >= mes && o.status_execucao === 'cancelado').length,
    };
}

function linhaDiaria(o) {
    const s = situacao(o);
    return `<button type="button" class="rz-row" data-fc-oc="${o.id}" style="width:100%;text-align:left">
        <div class="rz-tx"><b>${esc(rotDia(o.data_prevista_atual))}</b><span>${esc(moeda(o.valor_real ?? o.valor_previsto))}</span></div>
        <span class="rz-st rz-${s.st}">${esc(s.rot)}</span></button>`;
}

function blocoDiarista(r, p) {
    const t = totais(r, p.parteId), hoje = hojeISO(), seg = segundaDaSemana(hoje);
    const dias = p.fixos.map(i => SEM[diaSemana(i.data_base)]).join(', ');
    const sub = [dias ? 'Fixos: ' + dias : 'Sem dias fixos', moeda(p.valor) + ' a diária'].join(' · ');
    const lista = r.ocs.filter(o => o._parte === p.parteId && (o.data_prevista_atual >= seg || situacao(o).cod === 'veio' || situacao(o).cod === 'confirmar'))
        .sort((a, b) => a.data_prevista_atual.localeCompare(b.data_prevista_atual));
    const mesNome = MESES[Number(hoje.slice(5, 7)) - 1];
    return `<div class="rz-group rz-group-t"><span>${esc(p.nome)}</span></div>
        <p class="rz-hint" style="margin:0 0 8px">${esc(sub)}</p>
        <div class="rz-exec-custo"><span><b>${moeda(t.aPagar)}</b> a pagar (${t.nAPagar})</span><span><b>${moeda(t.pagoMes)}</b> pago em ${esc(mesNome)}</span>
            <span><b>${t.diariasMes}</b> diárias em ${esc(mesNome)}${t.faltasMes ? ' · ' + t.faltasMes + (t.faltasMes > 1 ? ' faltas' : ' falta') : ''}</span></div>
        <div class="rz-list" style="padding:0">${lista.length ? lista.map(linhaDiaria).join('') : '<p class="rz-hint">Nenhuma diária nesta semana.</p>'}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 16px">
            <button type="button" class="rz-btn rz-btn-2" data-fc-extra="${p.parteId}">+ Diária extra</button>
            ${t.aPagar > 0 ? `<button type="button" class="rz-btn rz-btn-1" data-fc-pagar="${p.parteId}">Paguei</button>` : ''}
            <button type="button" class="rz-btn rz-btn-3" data-fc-mes="${p.parteId}">Ver o mês</button></div>`;
}

/** Tela do programa Funcionários. o = { d (fn_execucao_detalhe), apId, recarregar, verLista } */
export async function abrirFuncionarios(o) {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho'); if (!abrirSheet || !cab) return;
    if (!ctx || ctx.apId !== o.apId) {
        const { data: ap, error } = await db().from('ativo_programas').select('id, ativo_id, cliente_id').eq('id', o.apId).maybeSingle();
        if (error || !ap) { aviso('Não consegui abrir o programa.', 'erro'); return; }
        const { data: at } = await db().from('cofre_ativos').select('nome_exibicao').eq('id', ap.ativo_id).maybeSingle();
        ctx = { apId: ap.id, ativoId: ap.ativo_id, clienteId: ap.cliente_id, nomeCasa: at?.nome_exibicao || '' };
    }
    ctx.recarregar = () => abrirFuncionarios(o); ctx.verLista = o.verLista; ctx.podeGerir = o.d?.pode_gerir !== false;
    let r = await ler(); if (!r) return;
    if (ctx.podeGerir && await preverSemana(r)) { r = await ler(); if (!r) return; }
    const tg = totais(r, null);
    const resumo = r.diaristas.length ? `<div class="rz-kpis"><div class="rz-kpi"><small>A pagar</small><b>${moeda(tg.aPagar)}</b></div>
        <div class="rz-kpi"><small>Para confirmar</small><b>${tg.confirmar}</b></div></div>` : '';
    const vazio = `<p class="rz-hint">Cadastre a diarista com os dias fixos e o valor da diária. O Raiz prevê a semana,
        você marca se ela veio e, ao pagar, o Financeiro baixa as diárias.</p>`;
    const sheet = abrirSheet(cab('Funcionários', ctx.nomeCasa) + `<div class="rz-sh-b">${resumo}${r.diaristas.map(p => blocoDiarista(r, p)).join('') || vazio}</div>`
        + `<div class="rz-sh-f rz-exec-acoes">${ctx.podeGerir ? '<button type="button" class="rz-btn rz-btn-1" data-fc-nova>+ Diarista</button>' : ''}`
        + '<button type="button" class="rz-btn rz-btn-2" data-fc-guia>Guia da casa</button>'
        + '<button type="button" class="rz-btn rz-btn-3" data-fc-mais>Mais</button></div>');
    icones();
    sheet.querySelectorAll('[data-fc-oc]').forEach(b => b.addEventListener('click', () => acoesDiaria(r, r.ocs.find(x => x.id === b.dataset.fcOc))));
    sheet.querySelectorAll('[data-fc-extra]').forEach(b => b.addEventListener('click', () => folhaExtra(r, b.dataset.fcExtra)));
    sheet.querySelectorAll('[data-fc-pagar]').forEach(b => b.addEventListener('click', () => folhaPagar(r, b.dataset.fcPagar)));
    sheet.querySelectorAll('[data-fc-mes]').forEach(b => b.addEventListener('click', () => folhaMes(r, b.dataset.fcMes)));
    sheet.querySelector('[data-fc-nova]')?.addEventListener('click', () => folhaNovaDiarista());
    sheet.querySelector('[data-fc-guia]')?.addEventListener('click', () => import('./guia-casa.js')
        .then(m => m.abrirGuia({ ativoId: ctx.ativoId, clienteId: ctx.clienteId, nomeCasa: ctx.nomeCasa, podeGerir: ctx.podeGerir }))
        .catch(() => aviso('Não consegui abrir o Guia da casa.', 'erro')));
    sheet.querySelector('[data-fc-mais]')?.addEventListener('click', () => g('abrirSheetAcoes')?.({ titulo: 'Funcionários', sub: ctx.nomeCasa, empilhar: true, acoes: [
        ...(ctx.verLista ? [{ icone: 'list', titulo: 'Ver itens do programa', codigo: 'ciclos.ver', sub: 'Combinados em lista', aoTocar: ctx.verLista }] : []),
    ] }));
}

function acoesDiaria(r, o) {
    if (!o || !ctx.podeGerir) return;
    const s = situacao(o), acoes = [];
    if (s.cod === 'prevista' || s.cod === 'confirmar') {
        acoes.push({ icone: 'check', titulo: 'Veio', codigo: 'cofre.controles.criar', aoTocar: () => tratar('veio', { p_ocorrencia_ids: [o.id] }) });
        acoes.push({ icone: 'x', titulo: 'Faltou', codigo: 'cofre.controles.criar', sub: 'A diária sai do previsto', aoTocar: () => tratar('falta', { p_ocorrencia_ids: [o.id] }) });
        acoes.push({ icone: 'calendar', titulo: 'Trocou de dia', codigo: 'cofre.controles.criar', aoTocar: () => folhaTrocarDia(o) });
    }
    if (s.cod === 'veio') acoes.push({ icone: 'undo-2', titulo: 'Desfazer "veio"', codigo: 'cofre.controles.criar', aoTocar: () => marcar(o, { tratado_em: null, tratado_por: null, tratamento_descricao: null }) });
    if (s.cod === 'faltou') acoes.push({ icone: 'undo-2', titulo: 'Desfazer "faltou"', codigo: 'cofre.controles.criar', sub: 'Volta a ser prevista', aoTocar: () => desfazerFalta(o) });
    if (s.cod === 'paga') { aviso('Diária paga. Para corrigir, use o lançamento no Financeiro.', 'info'); return; }
    g('abrirSheetAcoes')?.({ titulo: rotDia(o.data_prevista_atual), sub: s.rot, empilhar: true, acoes });
}

/** v1.2.0 — gravação pela regra única do banco (fn_diarias_tratar). Devolve o resultado ou null. */
async function tratar(acao, extra = {}, recarregar = true) {
    const { data, error } = await db().rpc('fn_diarias_tratar', { p_cliente_id: ctx.clienteId, p_acao: acao, ...extra });
    if (error) { aviso('Não consegui salvar: ' + error.message, 'erro'); return null; }
    if (recarregar) ctx.recarregar(); // abrirSheet comum substitui a tela e descarta o nível 2
    return data;
}

async function marcar(o, patch) {
    const { error } = await db().from('cofre_ocorrencias_controle').update(patch).eq('id', o.id);
    if (error) { aviso('Não consegui salvar: ' + error.message, 'erro'); return; }
    ctx.recarregar(); // abrirSheet comum substitui a tela e descarta o nível 2
}

// cancelada → aberta não recria o lançamento previsto (o gatilho só nasce no insert): apaga a cancelada e prevê de novo
async function desfazerFalta(o) {
    const { error: e1 } = await db().from('cofre_ocorrencias_controle').delete().eq('id', o.id);
    if (e1) { aviso('Não consegui desfazer: ' + e1.message, 'erro'); return; }
    try {
        await api.criarOcorrenciaControle({ cliente_id: ctx.clienteId, item_controle_id: o.item_controle_id, competencia: inicioMes(o.data_prevista_atual),
            data_prevista_original: o.data_prevista_atual, data_prevista_atual: o.data_prevista_atual, valor_previsto: o.valor_previsto, parte_id: o._parte });
    } catch (e) { aviso('Não consegui prever de novo: ' + (e.message || e), 'erro'); }
    ctx.recarregar(); // abrirSheet comum substitui a tela e descarta o nível 2
}

function folhaTrocarDia(o) {
    g('abrirSheetForm')?.({ titulo: 'Trocou de dia', sub: rotDia(o.data_prevista_atual), empilhar: true, rotuloSalvar: 'Salvar',
        corpo: `<div class="rz-f"><label for="fc-dia">Novo dia</label><input type="date" id="fc-dia" value="${esc(o.data_prevista_atual)}"></div>`,
        aoSalvar: async (el) => {
            const dia = el.querySelector('#fc-dia').value; if (!dia) { aviso('Escolha o dia.', 'erro'); return false; }
            try { await api.reagendarOcorrencia(o.id, dia); } catch (e) { aviso('Não consegui trocar: ' + (e.message || e), 'erro'); return false; }
            setTimeout(() => ctx.recarregar(), 0); // depois que o formulário fecha
        } });
}

async function folhaExtra(r, parteId) {
    const p = r.diaristas.find(x => x.parteId === parteId); if (!p) return;
    g('abrirSheetForm')?.({ titulo: 'Diária extra', sub: p.nome, empilhar: true, rotuloSalvar: 'Agendar',
        corpo: `<div class="rz-f"><label for="fc-dia">Dia</label><input type="date" id="fc-dia" value="${esc(hojeISO())}"></div>
            <div class="rz-f"><label for="fc-valor">Valor</label><input type="number" step="0.01" min="0" id="fc-valor" value="${esc(p.valor || '')}"></div>
            <p class="rz-hint">Sábado, férias ou uma vinda avulsa.</p>`,
        aoSalvar: async (el) => {
            const dia = el.querySelector('#fc-dia').value, valor = Number(el.querySelector('#fc-valor').value || 0);
            if (!dia) { aviso('Escolha o dia.', 'erro'); return false; }
            try {
                let extra = p.extra;
                if (!extra) extra = await api.criarItemControle(itemPayload({ titulo: `${EXTRA} · ${p.nome}`, dataBase: dia, valor, parteId, recorrente: false }));
                await api.criarOcorrenciaControle({ cliente_id: ctx.clienteId, item_controle_id: extra.id, competencia: inicioMes(dia),
                    data_prevista_original: dia, data_prevista_atual: dia, valor_previsto: valor || null, parte_id: parteId });
            } catch (e) { aviso('Não consegui agendar: ' + (e.message || e), 'erro'); return false; }
            setTimeout(() => ctx.recarregar(), 0); // depois que o formulário fecha
        } });
}

/** Paguei: baixa as diárias que vieram, da mais antiga para a mais nova, até o valor. */
async function folhaPagar(r, parteId) {
    const p = r.diaristas.find(x => x.parteId === parteId); if (!p) return;
    // v1.2.0 — o "a pagar" é o da regra única (veio + passadas sem marca), o mesmo do robô
    const { data: ab, error: eAb } = await db().rpc('fn_diarias_em_aberto', { p_cliente_id: ctx.clienteId, p_parte_id: parteId, p_ativo_id: ctx.ativoId });
    if (eAb) { aviso('Não consegui ler o que está a pagar: ' + eAb.message, 'erro'); return; }
    const total = Number(ab?.total_a_pagar || 0);
    g('abrirSheetForm')?.({ titulo: 'Paguei', sub: `${p.nome} · a pagar ${moeda(total)}`, empilhar: true, rotuloSalvar: 'Lançar pagamento',
        corpo: `<div class="rz-f"><label for="fc-valor">Valor pago</label><input type="number" step="0.01" min="0" id="fc-valor" value="${esc(String(Math.round(total * 100) / 100))}"></div>
            <div class="rz-f"><label for="fc-data">Data do pagamento</label><input type="date" id="fc-data" value="${esc(hojeISO())}"></div>
            <p class="rz-hint">Baixa as diárias da mais antiga para a mais nova. Cada diária paga vira lançamento realizado no Financeiro.</p>`,
        aoSalvar: async (el) => {
            const valor = Number(el.querySelector('#fc-valor').value || 0), data = el.querySelector('#fc-data').value;
            if (!(valor > 0) || !data) { aviso('Informe o valor e a data.', 'erro'); return false; }
            const b = await tratar('pagar_valor', { p_parte_id: parteId, p_valor: valor, p_data: data }, false);
            if (!b) return false;
            if (!b.n) { aviso('O valor não cobre uma diária inteira.', 'erro'); return false; }
            const sobra = Number(b.sobra || 0);
            aviso(`${b.n} ${b.n > 1 ? 'diárias pagas' : 'diária paga'} (${moeda(b.soma)})` + (sobra > 0 ? `. ${moeda(sobra)} não cobriu uma diária inteira e ficou de fora.` : '.'), sobra > 0 ? 'aviso' : 'sucesso');
            setTimeout(() => ctx.recarregar(), 0); // depois que o formulário fecha
        } });
}

function folhaMes(r, parteId) {
    const p = r.diaristas.find(x => x.parteId === parteId); if (!p) return;
    const mes = inicioMes(hojeISO());
    const ocs = r.ocs.filter(o => o._parte === parteId && o.data_prevista_atual >= mes).sort((a, b) => a.data_prevista_atual.localeCompare(b.data_prevista_atual));
    const t = totais(r, parteId);
    g('abrirSheet')?.(g('rzSheetCabecalho')(p.nome, MESES[Number(mes.slice(5, 7)) - 1] + ' de ' + mes.slice(0, 4))
        + `<div class="rz-sh-b"><div class="rz-exec-custo"><span><b>${t.diariasMes}</b> diárias</span><span><b>${t.faltasMes}</b> faltas</span>
           <span><b>${moeda(t.pagoMes)}</b> pago</span><span><b>${moeda(t.aPagar)}</b> a pagar</span></div>
           <div class="rz-list" style="padding:0">${ocs.map(linhaDiaria).join('') || '<p class="rz-hint">Nada neste mês.</p>'}</div></div>`, { empilhar: true });
    icones();
}

function itemPayload({ titulo, dataBase, valor, parteId, recorrente }) {
    return { cliente_id: ctx.clienteId, ativo_id: ctx.ativoId, ativo_programa_id: ctx.apId, tipo: 'servico', titulo, data_base: dataBase,
        valor_previsto: valor || null, parte_id: parteId, alerta_ativo: false, recorrente: !!recorrente,
        frequencia_intervalo: recorrente ? 1 : null, frequencia_unidade: recorrente ? 'semana' : null, origem: 'manual' };
}

async function folhaNovaDiarista() {
    const { data: pessoas } = await db().from('pessoas').select('id, nome').eq('cliente_id', ctx.clienteId).order('nome');
    const opcPessoas = (pessoas || []).map(x => `<option value="${x.id}" ${x.id === estado.pessoa?.id ? 'selected' : ''}>${esc(x.nome)}</option>`).join('');
    const dias = [1, 2, 3, 4, 5, 6].map(n => `<label class="rz-chip" style="cursor:pointer"><input type="checkbox" data-fc-dia="${n}" style="margin-right:4px">${SEM[n]}</label>`).join('');
    g('abrirSheetForm')?.({ titulo: 'Nova diarista', sub: ctx.nomeCasa, empilhar: true, rotuloSalvar: 'Salvar',
        corpo: `<div class="rz-f"><label for="fc-nome">Nome</label><input type="text" id="fc-nome" maxlength="80"></div>
            <div class="rz-f"><label for="fc-valor">Valor da diária</label><input type="number" step="0.01" min="0" id="fc-valor"></div>
            <div class="rz-f"><label>Dias fixos</label><div class="rz-chips">${dias}</div><small class="rz-hint">Deixe sem marcar se ela vem só quando chamada.</small></div>
            <div class="rz-f"><label for="fc-dono">Quem acompanha</label><select id="fc-dono">${opcPessoas}</select></div>`,
        aoSalvar: async (el) => {
            const nome = el.querySelector('#fc-nome').value.trim(), valor = Number(el.querySelector('#fc-valor').value || 0);
            const diasMarcados = [...el.querySelectorAll('[data-fc-dia]:checked')].map(c => Number(c.dataset.fcDia));
            const dono = el.querySelector('#fc-dono').value || null;
            if (!nome) { aviso('Informe o nome.', 'erro'); return false; }
            if (!(valor > 0)) { aviso('Informe o valor da diária.', 'erro'); return false; }
            try {
                const { data: parte, error } = await api.criarParteRapida(ctx.clienteId, nome);
                if (error) throw error;
                const { error: e2 } = await db().from('partes_papeis').insert({ parte_id: parte.id, papel: 'prestador', entidade_tipo: 'ativo', entidade_id: ctx.ativoId, dono_pessoa_id: dono });
                if (e2) throw e2;
                const seg = segundaDaSemana(hojeISO());
                for (const n of diasMarcados) {
                    const dia = somaDias(seg, (n + 6) % 7);
                    await api.criarItemControle(itemPayload({ titulo: `Diária · ${nome} · ${SEM[n]}`, dataBase: dia, valor, parteId: parte.id, recorrente: true }));
                }
                if (!diasMarcados.length) await api.criarItemControle(itemPayload({ titulo: `${EXTRA} · ${nome}`, dataBase: hojeISO(), valor, parteId: parte.id, recorrente: false }));
            } catch (e) { aviso('Não consegui cadastrar: ' + (e.message || e), 'erro'); return false; }
            setTimeout(() => ctx.recarregar(), 0); // depois que o formulário fecha
        } });
}
