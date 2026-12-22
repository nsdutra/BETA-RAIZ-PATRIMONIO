// ============================================================================
// js/holerite.js — Raiz Patrimônio · holerite do contrato de trabalho (Recebimentos)
// Versão: 1.5.0 · 22/12/2026
//
// v1.5.0 (22/12/2026, sessão 20261222-2015-aposentadoria-p2c2, demanda 99d623d6; PLANO_EXECUCAO_P2C_HOLERITE_REEMBOLSO_RAIZ v1.0.0, de acordo
// do Nicola 22/12 20:13, R1–R4) — a máscara da foto sai do holerite e vai para a Raiz IA (importarHoleriteIA, funcionalidade
// holerite.reembolso: ramo Família, plano Patrimônio ou acima). Só com o programa Reembolso de saúde ligado e do mês em que foi ligado em
// diante (fn_holerite_reembolso_pode); grava no Cofre SÓ a imagem mascarada do mês (fn_holerite_reembolso_gravar; o mesmo mês substitui).
// A mesma leitura preenche INSS, IR, plano de saúde e coparticipação do holerite do mês, com conferência antes de gravar. O holerite
// ganha "Imagem do reembolso do mês" quando ela existe. Versão anterior: 1.4.0
//
// v1.4.0 (22/12/2026, sessão 20261222-1750-aposentadoria-p2c, demanda 99d623d6; pedido do Nicola 22/12 17:46 com o exemplo mascarado) —
// "Esconder valores da foto": escolhe a foto do holerite, lê o texto no próprio aparelho (tesseract, nucleo/bibliotecas 1.1.0; a foto não
// sai do celular) e cobre salário base, razão e valores dos vencimentos, descontos que não são de saúde e totais. Ficam à mostra só as
// linhas de saúde (assistência médica, coparticipação, odontologia). Sem achar as colunas, avisa e não entrega. Versão anterior: 1.3.0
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
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
import { rzToast, rzConfirmar } from './raiz-ui.js';

export const VERSAO = '1.5.0';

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
    if (h.reembolso_doc) acoes.push({ icone: 'eye-off', titulo: 'Imagem do reembolso do mês', sub: 'Holerite com só a saúde à mostra, para mandar', aoTocar: () => compartilharReembolso(h) }); // v1.5.0
    if ((h.itens || []).some(i => SAUDE.includes(i.categoria))) acoes.push({ icone: 'image', titulo: 'Imagem para reembolso (montada pelo Raiz)', sub: 'Holerite só com os valores de saúde, para mandar', aoTocar: () => imagemReembolso(h) });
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

// ---------------------------------------------------------------------------
// v1.4.0 — foto do holerite com os valores escondidos (só a saúde à mostra)
// ---------------------------------------------------------------------------
const SAUDE_TXT = /ASSIST|MEDIC|SAUDE|COPART|ODONT|UNIMED|AMIL|SULAMER|HAPVIDA|PLANODES|CONVENIO/;

// Regiões a cobrir, a partir das palavras lidas (bbox em px da imagem). null = não achou as colunas.
export function regioesMascara(words, W, H) {
    const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const ws = words.map(w => ({ t: norm(w.text), raw: String(w.text || '').replace(/[^0-9.,]/g, ''), x0: w.bbox.x0, y0: w.bbox.y0, x1: w.bbox.x1, y1: w.bbox.y1 })).filter(w => w.t);
    const alt = ws.length ? ws.map(w => w.y1 - w.y0).sort((a, b) => a - b)[Math.floor(ws.length / 2)] : 12;
    const valores = ws.filter(w => w.t === 'VALOR').sort((a, b) => a.x0 - b.x0);
    if (!valores.length) return null;
    const vDesc = valores[valores.length - 1];
    const linhaCab = ws.filter(w => Math.abs(w.y0 - vDesc.y0) < alt * 1.2);
    const verbas = linhaCab.filter(w => w.t === 'VERBA').sort((a, b) => a.x0 - b.x0);
    const vVenc = valores.length > 1 ? valores[valores.length - 2] : null;
    const razao = linhaCab.find(w => /^(RAZ|REF)/.test(w.t)) || vVenc;
    const divisor = verbas.length > 1 ? verbas[verbas.length - 1].x0 - alt * 3 : (vVenc ? (vVenc.x1 + vDesc.x0) / 2 : W / 2);
    const topo = Math.max(...linhaCab.map(w => w.y1)) + alt * 0.4;
    // fim: a linha do líquido (depois do último TOTAL) ou, sem ela, o fim da imagem
    const liq = ws.filter(w => w.y0 > topo && /^(TLFP|LIQUIDO)/.test(w.t)).sort((a, b) => b.y1 - a.y1)[0];
    const tot = ws.filter(w => w.y0 > topo && w.t === 'TOTAL').sort((a, b) => b.y1 - a.y1)[0];
    const fim = Math.min(H - 2, Math.max(liq ? liq.y1 + alt * 0.9 : 0, tot ? tot.y1 + alt * 3.2 : 0) || H - 2);
    const rects = [];
    if (razao && razao.x0 < divisor) rects.push([razao.x0 - alt * 0.6, topo, divisor - alt * 0.3, fim]); // vencimentos
    const aCol = linhaCab.find(w => w.t === 'A' && w.x0 > divisor && w.x1 < vDesc.x0);
    const xIni = aCol ? aCol.x1 + alt * 0.6 : vDesc.x0 - alt * 3;
    const lin = [];
    const VAL = /^\d{1,3}(\.?\d{3})*,\d{2}$/;
    ws.filter(w => w.y0 > topo && w.y1 < fim && w.x0 > divisor).forEach(w => {
        const c = (w.y0 + w.y1) / 2; let l = lin.find(x => Math.abs(x.c - c) < alt * 0.7);
        if (!l) { l = { c, y0: w.y0, y1: w.y1, t: '', v: null }; lin.push(l); }
        if (w.x1 < xIni) { l.t += w.t; l.y0 = Math.min(l.y0, w.y0); l.y1 = Math.max(l.y1, w.y1); }
        else if (w.x0 >= xIni - alt * 2 && VAL.test(w.raw)) l.v = Number(w.raw.replace(/\./g, '').replace(',', '.')); // v1.5.0
    });
    const livres = lin.filter(l => SAUDE_TXT.test(l.t)).map(l => [l.y0 - alt * 0.5, l.y1 + alt * 0.5]).sort((a, b) => a[0] - b[0]);
    let y = topo; // descontos: a coluna do valor inteira, menos as linhas de saúde
    livres.forEach(([a, b]) => { if (a > y) rects.push([xIni, y, W - alt, a]); y = Math.max(y, b); });
    if (y < fim) rects.push([xIni, y, W - alt, fim]);
    const sb = ws.find(w => w.t.startsWith('SALARIO') && w.y1 < topo && ws.some(z => Math.abs(z.y0 - w.y0) < alt && z.x0 > w.x1 && z.x0 < w.x1 + alt * 4 && /^BA/.test(z.t)));
    if (sb) { // salário base
        const prox = ws.filter(z => Math.abs(z.y0 - sb.y0) < alt && z.x0 > sb.x1 + alt * 4).sort((a, b) => a.x0 - b.x0)[0];
        rects.push([sb.x0 - alt * 0.5, sb.y1 + alt * 0.3, (prox ? prox.x0 : sb.x1 + alt * 12) - alt * 0.6, sb.y1 + alt * 2.6]);
    }
    // v1.5.0 — valores dos descontos (INSS, IR, plano, coparticipação) e a competência (mm/aaaa abaixo de "Competência")
    const valores2 = { inss: 0, irrf: 0, plano: 0, copart: 0 };
    lin.filter(l => l.v > 0 && l.t).forEach(l => {
        const k = /COPART/.test(l.t) ? 'copart' : /INSS/.test(l.t) ? 'inss' : /(IMPOSTODERENDA|IRRF)/.test(l.t) ? 'irrf' : SAUDE_TXT.test(l.t) ? 'plano' : null;
        if (k) valores2[k] = Math.round((valores2[k] + l.v) * 100) / 100;
    });
    let competencia = null;
    const cab = words.find(w => /^COMPET/.test(norm(w.text)));
    if (cab) {
        const abaixo = words.filter(w => w.bbox.y0 > cab.bbox.y1 && w.bbox.y0 < cab.bbox.y1 + alt * 3 && w.bbox.x0 > cab.bbox.x0 - alt * 3 && w.bbox.x0 < cab.bbox.x1 + alt * 6)
            .sort((a, b) => a.bbox.x0 - b.bbox.x0).map(w => w.text).join(' ');
        const m = abaixo.match(/(\d{1,2})\s*\/\s*(20\d{2})/);
        if (m && Number(m[1]) >= 1 && Number(m[1]) <= 12) competencia = `${m[2]}-${String(m[1]).padStart(2, '0')}`;
    }
    return { rects, saude: livres.length, valores: valores2, competencia };
}

// v1.5.0 — lê a foto no aparelho e devolve { blob, r } com a máscara aplicada (null = não achou as colunas)
async function lerEMascarar(arq) {
    let worker = null;
    try {
        const img = new Image(); const url = URL.createObjectURL(arq); img.src = url; await img.decode(); URL.revokeObjectURL(url);
        const esc = Math.min(1, 2000 / Math.max(img.naturalWidth, img.naturalHeight));
        const W = Math.round(img.naturalWidth * esc), H = Math.round(img.naturalHeight * esc);
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const g = cv.getContext('2d'); g.drawImage(img, 0, 0, W, H); // redesenhar tira os metadados da foto (local, data)
        const { carregarBiblioteca } = await import('./nucleo/bibliotecas.js');
        const T = await carregarBiblioteca('tesseract');
        worker = await T.createWorker('por');
        await worker.setParameters({ tessedit_pageseg_mode: '11' });
        const { data } = await worker.recognize(cv, {}, { blocks: true });
        const words = [];
        (data.blocks || []).forEach(b => (b.paragraphs || []).forEach(p => (p.lines || []).forEach(l => (l.words || []).forEach(w => words.push(w)))));
        const r = regioesMascara(words, W, H);
        if (!r || !r.rects.length) return null;
        g.fillStyle = '#2EE59D';
        r.rects.forEach(([x0, y0, x1, y1]) => { g.beginPath(); (g.roundRect ? g.roundRect(x0, y0, x1 - x0, y1 - y0, 8) : g.rect(x0, y0, x1 - x0, y1 - y0)); g.fill(); });
        const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.9));
        return blob ? { blob, r } : null;
    } finally { if (worker) worker.terminate().catch(() => {}); }
}

async function compartilharArquivo(blob, nome) {
    const dev = window.RaizDevice;
    const f = new File([blob], nome, { type: 'image/jpeg' });
    const s = dev ? await dev.share({ titulo: 'Holerite para reembolso', arquivos: [f] }) : { ok: false };
    if (s.ok || s.motivo === 'cancelado') return;
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = nome;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    rzToast('Imagem salva: ' + nome);
}

async function compartilharReembolso(h) {
    try {
        const api = await import('./cofre-api.js');
        const blob = await api.baixarArquivoDocumento(h.reembolso_doc.path);
        await compartilharArquivo(blob, `holerite-reembolso-${String(h.competencia || '').slice(0, 7)}.jpg`);
    } catch (e) { rzToast('Não consegui abrir a imagem: ' + (e?.message || e), { tipo: 'danger' }); }
}

// v1.5.0 — Raiz IA › Importar com IA › Holerite (programa Reembolso de saúde)
export async function importarHoleriteIA() {
    const cli = cliente();
    const { data: pode, error } = await db().rpc('fn_holerite_reembolso_pode', { p_cliente_id: cli, p_competencia: null });
    if (error) { rzToast('Não consegui abrir: ' + error.message, { tipo: 'danger' }); return; }
    if (!pode?.acesso) { rzToast('Disponível no ramo Família, no plano Patrimônio ou acima.'); return; }
    const pessoas = pode.pessoas || [];
    if (!pessoas.length) {
        abrirSheetAcoes({ titulo: 'Holerite para reembolso', sub: 'Primeiro ligue o programa', acoes: [
            { icone: 'heart-pulse', titulo: 'Ligue o programa Reembolso de saúde', sub: 'Na ficha da pessoa › Programas. Vale do mês em que ligar em diante.', aoTocar: () => {} }] });
        return;
    }
    if (pessoas.length > 1) {
        abrirSheetAcoes({ titulo: 'De quem é o holerite?', acoes: pessoas.map(p => ({ icone: 'user', titulo: p.nome, sub: 'Programa desde ' + p.desde.split('-').reverse().join('/'), aoTocar: () => importarPara(p) })) });
        return;
    }
    return importarPara(pessoas[0]);
}

async function importarPara(p) {
    const dev = window.RaizDevice;
    const esc1 = dev ? await dev.escolherArquivo({ aceitar: 'image/*' }) : { ok: false };
    const arq = esc1.ok && esc1.arquivos && esc1.arquivos[0];
    if (!arq) return;
    rzToast('Lendo a foto no aparelho… pode levar alguns segundos');
    let res = null;
    try { res = await lerEMascarar(arq); } catch (e) { rzToast('Não consegui ler a foto: ' + (e?.message || e), { tipo: 'danger' }); return; }
    if (!res) { rzToast('Não achei as colunas de valores do holerite. Tente uma foto reta, inteira e nítida.', { tipo: 'danger' }); return; }
    const { blob, r } = res;
    const prev = URL.createObjectURL(blob);
    const hoje = new Date(); const compPadrao = r.competencia || `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`;
    const v = r.valores || {};
    const ROT = [['inss', 'INSS'], ['irrf', 'IR retido'], ['plano', 'Plano de saúde'], ['copart', 'Coparticipação']];
    const linhasVal = ROT.map(([k, nome]) => `<label class="rz-row rz-chk"><input type="checkbox" id="hrb-c-${k}" ${v[k] > 0 ? 'checked' : ''}>
        <span style="flex:1">${nome}</span><input type="number" id="hrb-v-${k}" step="0.01" min="0" inputmode="decimal" value="${v[k] > 0 ? v[k] : ''}" style="max-width:9rem"></label>`).join('');
    abrirSheetForm({ titulo: 'Holerite para reembolso', sub: p.nome + (r.saude ? ` · ${r.saude} linha(s) de saúde à mostra` : ' · nenhuma linha de saúde achada: confira'),
        rotuloSalvar: 'Gravar no Cofre', empilhar: true,
        corpo: `<img src="${prev}" alt="Holerite com valores escondidos" style="width:100%;border-radius:8px;border:1px solid var(--line, #e3e7e3)">
            <div class="rz-f"><label for="hrb-comp">Mês do holerite</label><input type="month" id="hrb-comp" value="${compPadrao}" min="${p.desde}"></div>
            <p class="rz-desc">Valores lidos para o holerite do mês (marque o que confere; os marcados trocam a estimativa):</p>${linhasVal}
            <p class="rz-desc">Confira a imagem: só a saúde deve estar à mostra. A foto original foi lida no aparelho e não é gravada.</p>`,
        aoSalvar: async () => {
            const comp = document.getElementById('hrb-comp')?.value;
            if (!comp) { rzToast('Informe o mês do holerite.', { tipo: 'danger' }); return false; }
            if (comp < p.desde) { rzToast(`O programa vale de ${p.desde.split('-').reverse().join('/')} em diante: holerite anterior não é aceito.`, { tipo: 'danger' }); return false; }
            const api = await import('./cofre-api.js');
            const cli = cliente(); const docId = crypto.randomUUID();
            const path = `${cli}/${comp.slice(0, 4)}/${comp.slice(5, 7)}/${docId}/holerite_reembolso_${comp.replace('-', '_')}.jpg`;
            const arqM = new File([blob], `holerite_reembolso_${comp}.jpg`, { type: 'image/jpeg' });
            try { await api.uploadArquivoDocumento(path, arqM); } catch (e) { rzToast('Não consegui enviar a imagem: ' + (e?.message || e), { tipo: 'danger' }); return false; }
            let hash = null; try { hash = await api.calcularHashSha256(arqM); } catch (_) { /* segue */ }
            const { data: g, error } = await db().rpc('fn_holerite_reembolso_gravar', { p_cliente_id: cli, p_ativo_id: p.ativo_id, p_competencia: comp + '-01',
                p_documento_id: docId, p_storage_path: path, p_tamanho: blob.size, p_hash: hash });
            if (error) { api.removerArquivoDocumento(path).catch(() => {}); rzToast(error.message, { tipo: 'danger' }); return false; }
            if (g?.apagar_arquivo) api.removerArquivoDocumento(g.apagar_arquivo).catch(() => {});
            // valores reais no holerite do mês (só os marcados; holerite já conciliado não muda)
            let n = 0;
            if (g?.holerite_id) {
                for (const [k] of ROT) {
                    if (!document.getElementById('hrb-c-' + k)?.checked) continue;
                    const val = Number(String(document.getElementById('hrb-v-' + k)?.value || '').replace(',', '.'));
                    if (!(val > 0)) continue;
                    const { error: eI } = await db().rpc('fn_holerite_item_incluir', { p_ocorrencia_id: g.holerite_id, p_tipo: k, p_valor: val });
                    if (!eI) n++;
                }
            }
            recarregarTela();
            rzToast('Imagem gravada no Cofre' + (n ? ` · ${n} valor(es) no holerite` : ''));
            setTimeout(() => abrirSheetAcoes({ titulo: 'Imagem pronta', sub: 'Holerite com só a saúde à mostra', acoes: [
                { icone: 'share-2', titulo: 'Compartilhar', sub: 'WhatsApp, e-mail ou outro app', aoTocar: () => compartilharArquivo(blob, `holerite-reembolso-${comp}.jpg`) }] }), 300);
            return true;
        } });
}

window.rzAbrirHolerite = (id) => abrirHolerite(id);
window.rzAbrirHoleriteId = (id) => abrirHoleriteId(id); // v1.1.0
