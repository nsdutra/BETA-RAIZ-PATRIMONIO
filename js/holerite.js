// ============================================================================
// js/holerite.js — Raiz Patrimônio · holerite do contrato de trabalho (Recebimentos)
// Versão: 1.3.0 · 22/12/2026
//
// v1.3.0 (22/12/2026, sessão 20261222-1615-aposentadoria-p2b3, demanda 99d623d6; PLANO_EXECUCAO_P2B3_PREVIDENCIA_FOLHA_RAIZ v1.2.0, de acordo do
// Nicola 22/12 16:15) — P2b-3: a contribuição da empresa à previdência e o aporte no plano ficam fora da linha do holerite (foraDoLiquido):
// aparecem em Recebimentos e em Saídas por conta própria; no holerite não mudam o líquido. P2b-4 (saúde): "Coparticipação" em Adicionar;
// "Imagem para reembolso" (holerite só com os valores de saúde, o resto escondido, para compartilhar); "Lançar reembolso recebido"
// (fn_saude_reembolso_lancar) e o gasto de saúde do ano (fn_saude_resumo). Versão anterior: 1.2.0
//
// v1.2.0 (21/12/2026, sessão 20261221-0020-aposentadoria-inss-ir, demanda 99d623d6; PLANO_EXECUCAO_P2B2_13O_FERIAS_RAIZ v1.3.0 §7, de acordo
// do Nicola 21/12 00:18) — INSS e IR estimados pelo banco (tabelas de 2026): o item mostra "estimado"; ao mudar o valor ele vira manual e
// a estimativa não o sobrescreve mais. Versão anterior: 1.1.0
//
// v1.1.0 (21/12/2026, sessão 20261221-0000-aposentadoria-p2b2, demanda 99d623d6; PLANO_EXECUCAO_P2B2_13O_FERIAS_RAIZ v1.1.0, de acordo do Nicola 20/12 23:54) — holerite do 13º e de férias como o mensal (título e ícone pelo tipo); "+ Adicionar desconto" (INSS, IR, outros
// descontos e créditos: fn_holerite_item_incluir); abrirHoleriteId (ficha da pessoa abre o holerite pelo id). Versão anterior: 1.0.0
//
// v1.0.0 (20/12/2026, sessão 20261220-2320-aposentadoria-p2b1, demanda 99d623d6; PLANO_EXECUCAO_P2B_HOLERITE_RAIZ v1.0.0, de acordo do
// Nicola 20/12 23:16 "Va em frente") — criação. O contrato CLT gera todo mês o "Holerite de <mês>" (ocorrência do item Holerite, regra
// no banco: fn_holerite_garantir_cliente, fn_holerite_montar, fn_holerite_listar). Em Recebimentos ele é UMA linha com o líquido; os
// itens (salário bruto, PLR e cada desconto) são lançamentos previstos com a sua categoria. Os descontos não aparecem soltos em
// Saídas (H1). Tocar abre os itens (valor editável enquanto aberto: fn_holerite_item_valor) e "Conciliar com o extrato"
// (fn_holerite_conciliar; a diferença vira "Ajuste do holerite", H2). A Conciliação também sugere (regra HL01).
// ============================================================================
import { rzToast, rzConfirmar } from './raiz-ui.js';

export const VERSAO = '1.3.0';

const db = () => (typeof dbAuth !== 'undefined' ? dbAuth : window.dbAuth);
const cliente = () => (typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : window.CLIENTE_ID_SUPABASE);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const moeda = (v) => (typeof formatarMoedaBR === 'function' ? formatarMoedaBR(Number(v || 0)) : 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const dataBR = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '');
const hojeIso = () => new Date().toISOString().slice(0, 10);
const compIso = (c) => String(c || '').slice(0, 7) + '-01';

const cache = {};            // competência (aaaa-mm-01) → lista de holerites
let garantidoPara = null;    // cliente cujo mês atual e seguinte já foram garantidos nesta sessão
const carregando = {};

// Holerites da competência (garante o do mês atual e o do seguinte uma vez por sessão)
export async function listar(competencia, forcar = false) {
    const cli = cliente(); const k = compIso(competencia);
    if (!cli) return [];
    if (!forcar && cache[cli + k]) return cache[cli + k];
    if (carregando[cli + k]) return carregando[cli + k];
    carregando[cli + k] = (async () => {
        try {
            if (garantidoPara !== cli) { garantidoPara = cli; const { error: eG } = await db().rpc('fn_holerite_garantir_cliente', { p_cliente_id: cli }); if (eG) console.warn('[holerite] garantir:', eG.message); }
            const { data, error } = await db().rpc('fn_holerite_listar', { p_cliente_id: cli, p_competencia: k });
            if (error) throw error;
            cache[cli + k] = Array.isArray(data) ? data : [];
        } catch (e) { console.warn('[holerite] listar:', e?.message || e); cache[cli + k] = []; }
        finally { delete carregando[cli + k]; }
        return cache[cli + k];
    })();
    return carregando[cli + k];
}

// v1.3.0 — contribuição da empresa e aporte no plano: não passam pela conta e aparecem por conta própria (Recebimentos e Saídas)
const FORA_LIQ = ['pes_contrib_empregador', 'inv_aplicacao'];
export function foraDoLiquido(i) { return FORA_LIQ.includes(i?.categoria || i?.codCat); }
const SAUDE = ['pes_plano_saude'];

// Ids dos itens dos holerites já carregados da competência (null = ainda não carregou)
export function idsItens(competencia) {
    const l = cache[(cliente() || '') + compIso(competencia)];
    return l ? new Set(l.flatMap(h => (h.itens || []).filter(i => !foraDoLiquido(i)).map(i => i.id))) : null;
}

export function statusDe(h) {
    return h.status === 'concluido' ? 'pago' : (h.data && h.data < hojeIso() ? 'atrasado' : 'a_vencer');
}

// v1.1.0 — título sem o empregador e ícone pelo tipo (mensal, 13º, férias)
export function tituloDe(h) {
    const d = String(h.descricao || 'Holerite'); const e = h.empregador ? ' · ' + h.empregador : '';
    return e && d.endsWith(e) ? d.slice(0, -e.length) : d;
}
const ICONE_TIPO = { holerite_13: 'gift', holerite_ferias: 'palmtree' };

// Linha agrupada (Recebimentos)
export function linhaHtml(h) {
    const s = statusDe(h);
    const st = (cod, rot) => (typeof renderStatus === 'function' ? renderStatus(cod, rot) : `<span class="rz-st rz-${cod}">${rot}</span>`);
    const n = (h.itens || []).length;
    return `<div class="rz-row rz-link" role="button" tabindex="0" onclick="rzAbrirHolerite('${h.id}')">
        <div class="rz-ic${s === 'atrasado' ? ' rz-bad' : ''}"><svg data-lucide="${ICONE_TIPO[h.tipo] || 'receipt'}"></svg></div>
        <div class="rz-tx"><b>${esc(tituloDe(h))}</b><span>${esc([h.empregador, dataBR(h.data), n + (n === 1 ? ' item' : ' itens')].filter(Boolean).join(' · '))}</span></div>
        <div class="rz-rt"><b class="rz-in">+${moeda(h.liquido)}</b>${s === 'pago' ? st('ok', 'Recebido') : s === 'atrasado' ? st('bad', 'Em atraso') : st('run', 'A receber')}</div>
        <svg data-lucide="ellipsis-vertical" class="rz-chev"></svg>
    </div>`;
}

function achar(id) {
    for (const k of Object.keys(cache)) { const h = (cache[k] || []).find(x => x.id === id); if (h) return h; }
    return null;
}
function recarregarTela() {
    Object.keys(cache).forEach(k => delete cache[k]);
    window.dispatchEvent(new CustomEvent('cofre:recarregar-eventos'));
    import('./financeiro.js').then(m => { // mesmo módulo do app (import map); redesenha as listas se estiverem na tela
        if (document.getElementById('fin-outras-receitas')) m.renderOutrasReceitas?.();
        if (document.getElementById('lista-saidas')) m.renderSaidas?.();
    }).catch(() => {});
}

// Itens do holerite (tocar no item aberto muda o valor)
export async function abrirHolerite(id) { // v1.3.0: async (resumo de saúde)
    const h = achar(id);
    if (!h || typeof abrirSheetAcoes !== 'function') return;
    const aberto = h.status === 'aberto';
    const entradas = (h.itens || []).filter(i => i.direcao === 'entrada'), saidas = (h.itens || []).filter(i => i.direcao === 'saida');
    const estimados = new Set((h.medidas && h.medidas.estimado) || []); // v1.2.0
    const item = (i) => ({
        icone: i.direcao === 'entrada' ? 'arrow-down-left' : 'minus',
        titulo: String(i.descricao || '').split(' · ')[0],
        sub: `${i.direcao === 'entrada' ? '+' : '−'} ${moeda(i.valor)}${estimados.has(String(i.descricao || '').split(' · ')[0]) ? ' · estimado' : ''}${aberto ? ' · tocar para mudar o valor' : ''}`,
        aoTocar: aberto ? () => editarItem(h, i) : () => {},
    });
    const acoes = [...entradas.map(item), ...saidas.map(item)];
    if (aberto) acoes.push({ icone: 'plus', titulo: 'Adicionar desconto', sub: 'INSS, IR, coparticipação ou outro valor do holerite', aoTocar: () => adicionarItem(h) }); // v1.1.0
    if (aberto) acoes.push({ icone: 'link', titulo: 'Conciliar com o extrato', sub: 'Opcional: escolha o crédito do salário e os itens ficam recebidos', aoTocar: () => conciliarPeloExtrato(h) });
    // v1.3.0 (P2b-4) — saúde
    if ((h.itens || []).some(i => SAUDE.includes(i.categoria))) acoes.push({ icone: 'image', titulo: 'Imagem para reembolso', sub: 'Holerite só com os valores de saúde, para mandar', aoTocar: () => imagemReembolso(h) });
    acoes.push({ icone: 'heart-pulse', titulo: 'Lançar reembolso recebido', sub: await resumoSaudeTexto(), aoTocar: () => lancarReembolso(h) });
    abrirSheetAcoes({
        titulo: tituloDe(h),
        sub: `${h.empregador ? h.empregador + ' · ' : ''}líquido ${moeda(h.liquido)} · ${aberto ? 'previsto para ' + dataBR(h.data) : 'recebido'}`,
        acoes,
    });
}

// v1.1.0 — "+ Adicionar desconto": escolhe o tipo e o valor (mesmo nome já no holerite troca o valor)
function adicionarItem(h) {
    const tipos = [['inss', 'INSS', 'minus'], ['irrf', 'IR retido', 'minus'], ['copart', 'Coparticipação do plano de saúde', 'heart-pulse'], ['outros_desc', 'Outro desconto', 'minus'], ['outros_cred', 'Outro crédito', 'plus']]; // v1.3.0 copart
    abrirSheetAcoes({ titulo: 'Adicionar ao holerite', sub: tituloDe(h), acoes: tipos.map(([k, nome, ic]) => ({ icone: ic, titulo: nome,
        aoTocar: () => abrirSheetForm({ titulo: nome, sub: tituloDe(h), rotuloSalvar: 'Adicionar', empilhar: true,
            corpo: `<div class="rz-f"><label for="hol-add">Valor (R$)</label><input type="number" id="hol-add" step="0.01" min="0.01" inputmode="decimal"></div>`,
            aoSalvar: async () => {
                const v = Number(String(document.getElementById('hol-add')?.value || '').replace(',', '.'));
                if (!(v > 0)) { rzToast('Informe um valor maior que zero.', { tipo: 'danger' }); return false; }
                const { error } = await db().rpc('fn_holerite_item_incluir', { p_ocorrencia_id: h.id, p_tipo: k, p_valor: v });
                if (error) { rzToast('Não consegui adicionar: ' + error.message, { tipo: 'danger' }); return false; }
                rzToast(nome + ' adicionado'); recarregarTela(); if (typeof fecharSheet === 'function') fecharSheet(); return true;
            } }) })) });
}

// v1.1.0 — abre pelo id (ficha da pessoa), lendo todos os holerites do cliente
export async function abrirHoleriteId(id) {
    if (!achar(id)) {
        const { data } = await db().rpc('fn_holerite_listar', { p_cliente_id: cliente(), p_competencia: null });
        (data || []).forEach(h => { const k = (cliente() || '') + compIso(h.competencia); cache[k] = cache[k] || []; if (!cache[k].some(x => x.id === h.id)) cache[k].push(h); });
    }
    return abrirHolerite(id);
}

function editarItem(h, i) {
    if (typeof abrirSheetForm !== 'function') return;
    const nome = String(i.descricao || '').split(' · ')[0];
    abrirSheetForm({
        titulo: nome, sub: tituloDe(h), rotuloSalvar: 'Salvar', empilhar: true,
        corpo: `<div class="rz-f"><label for="hol-valor">Valor (R$)</label><input type="number" id="hol-valor" step="0.01" min="0.01" inputmode="decimal" value="${Number(i.valor || 0)}"></div>
                <p class="rz-desc">Vale só para este holerite. Para os próximos meses, mude no contrato (Condições › Editar contrato).</p>`,
        aoSalvar: async () => {
            const v = Number(String(document.getElementById('hol-valor')?.value || '').replace(',', '.'));
            if (!(v > 0)) { rzToast('Informe um valor maior que zero.', { tipo: 'danger' }); return false; }
            const { error } = await db().rpc('fn_holerite_item_valor', { p_lancamento_id: i.id, p_valor: v });
            if (error) { rzToast('Não consegui salvar: ' + error.message, { tipo: 'danger' }); return false; }
            rzToast('Valor salvo');
            recarregarTela();
            if (typeof fecharSheet === 'function') fecharSheet();
            return true;
        },
    });
}

async function conciliarPeloExtrato(h) {
    const ini = new Date(h.data + 'T12:00:00'); ini.setDate(ini.getDate() - 10);
    const fim = new Date(h.data + 'T12:00:00'); fim.setDate(fim.getDate() + 10);
    const { data, error } = await db().from('extrato_fingerprints').select('id, data, valor, razao_social, descricao_original')
        .eq('cliente_id', cliente()).eq('status_conciliacao', 'pendente').eq('direcao', 'entrada')
        .gte('data', ini.toISOString().slice(0, 10)).lte('data', fim.toISOString().slice(0, 10)).order('data');
    if (error) { rzToast('Não consegui ler o extrato: ' + error.message, { tipo: 'danger' }); return; }
    if (!(data || []).length) { rzToast('Nenhuma entrada pendente no extrato perto de ' + dataBR(h.data) + '. Importe o extrato e tente de novo.'); return; }
    abrirSheetAcoes({
        titulo: 'Qual é o crédito do salário?', sub: `${tituloDe(h)} · líquido previsto ${moeda(h.liquido)}`,
        acoes: data.map(f => ({
            icone: 'arrow-down-left', titulo: `+ ${moeda(Math.abs(f.valor))} · ${dataBR(f.data)}`, sub: f.razao_social || f.descricao_original || 'Entrada',
            aoTocar: () => conciliar(f.id, h.id),
        })),
    });
}

// Concilia (também chamado pela Conciliação, sugestão HL01)
export async function conciliar(fingerprintId, ocorrenciaId) {
    const h = achar(ocorrenciaId);
    const ok = await rzConfirmar({ titulo: 'Conciliar holerite', rotuloConfirmar: 'Conciliar',
        impacto: 'Todos os itens do holerite ficam recebidos na data e na conta do crédito. Se o crédito for diferente do líquido previsto, a diferença entra como "Ajuste do holerite".' });
    if (!ok) return false;
    const { data, error } = await db().rpc('fn_holerite_conciliar', { p_fingerprint_id: fingerprintId, p_ocorrencia_id: ocorrenciaId });
    if (error) { rzToast('Não consegui conciliar: ' + error.message, { tipo: 'danger' }); return false; }
    const aj = Number(data?.ajuste || 0);
    rzToast(Math.abs(aj) >= 0.01 ? `Holerite conciliado · ajuste de ${moeda(Math.abs(aj))} (${aj > 0 ? 'a mais' : 'a menos'})` : 'Holerite conciliado');
    if (typeof fecharSheet === 'function') fecharSheet();
    if (h) recarregarTela(); else Object.keys(cache).forEach(k => delete cache[k]);
    return true;
}

// ---------------------------------------------------------------------------
// v1.3.0 (P2b-4) — saúde: imagem para reembolso, reembolso recebido e gasto do ano
// ---------------------------------------------------------------------------
async function resumoSaudeTexto() {
    try {
        const { data, error } = await db().rpc('fn_saude_resumo', { p_cliente_id: cliente(), p_ano: new Date().getFullYear() });
        if (error || !data) return 'Valor repassado do reembolso de saúde';
        return `Saúde em ${data.ano}: pago ${moeda(data.pago)} · reembolsado ${moeda(data.reembolsado)} · custo ${moeda(data.custo)}`;
    } catch (_) { return 'Reembolso que caiu na conta'; }
}

function lancarReembolso(h) {
    if (typeof abrirSheetForm !== 'function') return;
    abrirSheetForm({ titulo: 'Reembolso recebido', sub: 'Entra como recebido em Recebimentos e abate o gasto de saúde do ano', rotuloSalvar: 'Lançar', empilhar: true,
        corpo: `<div class="rz-f"><label for="hol-re-v">Valor (R$)</label><input type="number" id="hol-re-v" step="0.01" min="0.01" inputmode="decimal"></div>
                <div class="rz-f"><label for="hol-re-d">Data em que caiu</label><input type="date" id="hol-re-d" value="${hojeIso()}" max="${hojeIso()}"></div>
                <div class="rz-f"><label for="hol-re-o">De onde veio (opcional)</label><input type="text" id="hol-re-o" maxlength="80" placeholder="Ex.: reembolso do convênio"></div>`,
        aoSalvar: async () => {
            const v = Number(String(document.getElementById('hol-re-v')?.value || '').replace(',', '.'));
            const d = document.getElementById('hol-re-d')?.value || hojeIso();
            if (!(v > 0)) { rzToast('Informe um valor maior que zero.', { tipo: 'danger' }); return false; }
            const { error } = await db().rpc('fn_saude_reembolso_lancar', { p_cliente_id: cliente(), p_ativo_id: h.ativo_id || null, p_valor: v, p_data: d,
                p_obs: document.getElementById('hol-re-o')?.value || null });
            if (error) { rzToast('Não consegui lançar: ' + error.message, { tipo: 'danger' }); return false; }
            rzToast('Reembolso lançado'); recarregarTela(); if (typeof fecharSheet === 'function') fecharSheet(); return true;
        } });
}

// Desenha o holerite com os rótulos de todos os itens, mas só os valores de saúde à mostra
async function imagemReembolso(h) {
    const itens = (h.itens || []).filter(i => !foraDoLiquido(i));
    const W = 1080, pad = 64, lh = 64, n = itens.length;
    const H = pad * 2 + 260 + n * lh + 140;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const cs = getComputedStyle(document.documentElement);
    const cor = (v, alt) => (cs.getPropertyValue(v) || '').trim() || alt;
    const tinta = cor('--ink', '#1f2a24'), suave = cor('--sage', '#6b7b70'), linha = '#d9dfd9';
    const fonte = (peso, px) => `${peso} ${px}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    let y = pad + 40;
    g.fillStyle = tinta; g.font = fonte(700, 40); g.fillText('Demonstrativo de pagamento', pad, y);
    y += 52; g.font = fonte(400, 30); g.fillStyle = suave;
    g.fillText([h.empregador, tituloDe(h).replace(/^Holerite de /, '')].filter(Boolean).join(' · '), pad, y);
    y += 44; g.fillText('Funcionário: ' + (h.funcionario || ''), pad, y);
    y += 40; g.fillText('Data de pagamento: ' + dataBR(h.data), pad, y);
    y += 36; g.strokeStyle = linha; g.lineWidth = 2; g.beginPath(); g.moveTo(pad, y); g.lineTo(W - pad, y); g.stroke();
    y += 24;
    let totalSaude = 0;
    itens.forEach(i => {
        y += lh;
        const ehSaude = SAUDE.includes(i.categoria);
        if (ehSaude) totalSaude += Number(i.valor || 0);
        g.font = fonte(ehSaude ? 700 : 400, 32); g.fillStyle = ehSaude ? tinta : suave; g.textAlign = 'left';
        g.fillText(String(i.descricao || '').split(' · ')[0], pad, y);
        g.textAlign = 'right';
        g.fillText(ehSaude ? (i.direcao === 'entrada' ? '+' : '−') + ' ' + moeda(i.valor) : '••••••', W - pad, y);
    });
    y += 40; g.textAlign = 'left'; g.beginPath(); g.moveTo(pad, y); g.lineTo(W - pad, y); g.stroke();
    y += 64; g.font = fonte(700, 34); g.fillStyle = tinta; g.fillText('Total descontado de saúde', pad, y);
    g.textAlign = 'right'; g.fillText(moeda(totalSaude), W - pad, y); g.textAlign = 'left';
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    if (!blob) { rzToast('Não consegui gerar a imagem.', { tipo: 'danger' }); return; }
    const nome = `holerite-saude-${String(h.competencia || h.data || '').slice(0, 7)}.png`;
    const arq = new File([blob], nome, { type: 'image/png' });
    const dev = window.RaizDevice;
    const r = dev ? await dev.share({ titulo: 'Holerite para reembolso', arquivos: [arq] }) : { ok: false };
    if (r.ok || r.motivo === 'cancelado') return;
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = nome;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    rzToast('Imagem salva: ' + nome);
}

window.rzAbrirHolerite = (id) => abrirHolerite(id);
window.rzAbrirHoleriteId = (id) => abrirHoleriteId(id); // v1.1.0
