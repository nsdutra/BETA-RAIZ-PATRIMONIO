// ============================================================================
// js/holerite.js — Raiz Patrimônio · holerite do contrato de trabalho (Recebimentos)
// Versão: 1.6.2 · 31/12/2026
//
// v1.6.2 (31/12/2026, sessão 20261231-1339-holerite-corte, demanda 99d623d6; pedido do Nicola 31/12 13:39) — a imagem do reembolso termina acima de "Base de
// Cálculos": bases e benefícios não são enviados. Sem o título, termina logo depois dos totais. A tarja
// acompanha o número na foto torta, nada na coluna de valor escapa por parecer palavra, e a imagem é conferida também pelos pontos, não só pela
// leitura; foto ruim é recusada. Ícone da Raiz IA em importar. Versão anterior: 1.6.1
//
// v1.6.1 (31/12/2026, sessão 20261231-1253-holerite-ajustes, demanda 99d623d6; pedido do Nicola 31/12 12:53) — a imagem do reembolso cobre só os
// números, um a um, em tarjas discretas (antes eram faixas verdes de alto a baixo). Nas colunas de valor, o que a leitura não reconheceu também é
// coberto, achado pelo contraste. "Importar holerite" com a marca da Raiz IA, e a frase escrita ou falada na Raiz IA abre a importação (pedidoHolerite). Versão anterior: 1.6.0
//
// v1.6.0 (31/12/2026, sessão 20261231-1202-holerite-importar, demanda 99d623d6; PLANO_EXECUCAO_HOLERITE_IMPORTAR_RAIZ v1.0.0, de acordo do Nicola
// 31/12 12:14) — IMPORTAR HOLERITE de ponta a ponta (importarHolerite, funcionalidade holerite.importar): PDF, print ou foto, lidos no
// aparelho; todas as linhas de vencimentos e descontos; só grava quando fecham com o líquido; dá baixa na data e na conta do depósito
// (fn_holerite_importar), sem extrato; vale para mensal, 13º e férias. A imagem do reembolso cobre até o fim da página, é relida depois de
// coberta e não sai se sobrar valor que não é de saúde (antes o salário podia ficar à mostra em tela de celular). Versão anterior: 1.5.0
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
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
import { rzToast, rzConfirmar } from './raiz-ui.js';

export const VERSAO = '1.6.2';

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
    if (podeImportar(h)) acoes.push({ icone: 'sparkles', tipo: 'ia', titulo: aberto ? 'Importar holerite' : 'Importar de novo', codigo: 'holerite.importar', sub: aberto ? 'PDF, print ou foto' : 'Corrige ou desfaz a baixa', aoTocar: () => importarHolerite({ holeriteId: h.id }) });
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
// Leitura do holerite no aparelho: linhas, totais e máscara (só a saúde à mostra)
// ---------------------------------------------------------------------------
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const SAUDE_TXT = /ASSIST|MEDICA|SAUDE|COPART|ODONT|UNIMED|AMIL\b|SULAMER|HAPVIDA|PLANODES|PLANOMED/;
const DINHEIRO = /^\d{1,3}(\.?\d{3})*,\d{2}$/;
const numero = (t) => Number(t.replace(/\./g, '').replace(',', '.'));

// Tipo da linha pelo nome. A ordem importa: "ASSIST MEDICA COPART" é coparticipação e "BASE INSS" nunca chega aqui (fica fora da tabela).
export function tipoDaLinha(texto, direcao) {
    const t = norm(texto);
    if (direcao === 'saida') {
        if (/COPART/.test(t)) return 'copart';
        if (/(ADIANT|ANTECIP|1PARC).*13|13.*(ADIANT|ANTECIP|1PARC)/.test(t)) return 'adiantamento_decimo';
        if (/INSS|PREVIDENCIASOCIAL/.test(t)) return 'inss';
        if (/IMPOSTODERENDA|IRRF|IRFONTE|IMPRENDA/.test(t)) return 'irrf';
        if (/PREVID/.test(t)) return 'previdencia';
        if (/VALETRANSP|VTRANSP/.test(t)) return 'vt';
        if (SAUDE_TXT.test(t) && !/FARMAC/.test(t)) return 'plano';
        return 'outros';
    }
    if (/PECUNIARIO|ABONOFERIAS|FERIASVENDID/.test(t)) return 'abono';
    if (/13|DECIMO/.test(t)) return 'decimo';
    if (/TERCO|13FERIAS/.test(t)) return 'terco';
    if (/FERIAS/.test(t)) return 'ferias';
    if (/PLR|PPR|BONUS|PARTICIPACAONOSLUCROS|PARTICLUCROS/.test(t)) return 'bonus';
    if (/^(SALARIO(MENSAL|BASE|NORMAL|MES)?|ORDENADO|SALDODESALARIO|DIASNORMAIS|HORASNORMAIS)$/.test(t)) return 'salario';
    return 'outros';
}
const NOME_TIPO = { salario: 'Salário bruto', bonus: 'Bônus ou PLR', decimo: '13º salário', adiantamento_decimo: 'Adiantamento do 13º', ferias: 'Férias', terco: '1/3 de férias', abono: 'Abono de férias',
    inss: 'INSS', irrf: 'IR retido', plano: 'Plano de saúde', copart: 'Coparticipação', previdencia: 'Previdência', vt: 'Vale-transporte' };
function nomeDaLinha(tipo, texto) {
    const t = norm(texto);
    if (tipo === 'previdencia') return /ADIC/.test(t) ? 'Previdência adicional' : 'Previdência';
    if (NOME_TIPO[tipo]) return NOME_TIPO[tipo];
    if (/VALEREFEI|VALEALIM|REFEICAO|ALIMENTACAO/.test(t)) return 'Vale-refeição';
    if (/SEGURODEVIDA/.test(t)) return 'Seguro de vida';
    const s = String(texto || '').trim().toLowerCase();
    return s ? s.charAt(0).toUpperCase() + s.slice(1, 60) : 'Outro';
}

// words = [{ text, bbox:{x0,y0,x1,y1} }] em px da imagem. null = não achou a tabela de vencimentos e descontos.
// textoCompleto = o texto veio do próprio PDF (nada deixa de ser lido): a cobertura pode parar na última linha.
export function analisarHolerite(words, W, H, textoCompleto = false) {
    const ws = words.map(w => ({ t: norm(w.text), txt: String(w.text || '').trim(), raw: String(w.text || '').replace(/[^0-9.,]/g, ''), x0: w.bbox.x0, y0: w.bbox.y0, x1: w.bbox.x1, y1: w.bbox.y1 })).filter(w => w.t);
    if (!ws.length) return null;
    const alt = ws.map(w => w.y1 - w.y0).sort((a, b) => a - b)[Math.floor(ws.length / 2)] || 12;
    const cy = (w) => (w.y0 + w.y1) / 2;
    // cabeçalho = a primeira linha, de cima para baixo, com duas colunas VALOR (abaixo dela vêm outras tabelas com VALOR: bases e benefícios)
    const valores = ws.filter(w => w.t === 'VALOR').sort((a, b) => a.y0 - b.y0);
    const v0 = valores.find(v => valores.some(z => z !== v && Math.abs(cy(z) - cy(v)) < alt * 1.2));
    if (!v0) return null;
    const linhaCab = ws.filter(w => Math.abs(cy(w) - cy(v0)) < alt * 1.2);
    const vs = linhaCab.filter(w => w.t === 'VALOR').sort((a, b) => a.x0 - b.x0);
    const vVenc = vs[vs.length - 2], vDesc = vs[vs.length - 1];
    const verbas = linhaCab.filter(w => /^(VERBA|DESCRICAO|COD|CODIGO|EVENTO)/.test(w.t)).sort((a, b) => a.x0 - b.x0);
    const vb2 = verbas.filter(w => w.x0 > vVenc.x1).pop();
    const divisor = vb2 ? Math.max(vVenc.x1 + alt * 0.3, vb2.x0 - alt * 3) : (vVenc.x1 + vDesc.x0) / 2;
    const topo = Math.max(...linhaCab.map(w => w.y1)) + alt * 0.4;
    const razao = linhaCab.find(w => /^(RAZ|REF)/.test(w.t) && w.x0 < vVenc.x0);
    const colRef = linhaCab.filter(w => /^(QTD|QUANT|REF|RAZ)/.test(w.t) && w.x0 < vVenc.x0).sort((a, b) => a.x0 - b.x0)[0] || vVenc;
    const aCol = linhaCab.find(w => w.t === 'A' && w.x0 > divisor && w.x1 < vDesc.x0);
    const xIni = aCol ? aCol.x1 + alt * 0.6 : vDesc.x0 - alt * 3;

    // linhas de cada lado; o valor é o número mais à direita e o nome é o que vem antes das colunas de número
    const lado = (de, ate, xNome) => {
        const lin = [];
        ws.filter(w => w.y0 > topo && (w.x0 + w.x1) / 2 >= de && (w.x0 + w.x1) / 2 < ate).sort((a, b) => cy(a) - cy(b)).forEach(w => {
            let l = lin.find(x => Math.abs(x.c - cy(w)) < alt * 0.6);
            if (!l) { l = { c: cy(w), ws: [] }; lin.push(l); }
            l.ws.push(w);
        });
        return lin.map(l => {
            const o = l.ws.sort((a, b) => a.x0 - b.x0); const nums = o.filter(w => DINHEIRO.test(w.raw) && w.raw.length >= w.txt.replace(/[^0-9.,]/g, '').length);
            const v = nums[nums.length - 1] || null;
            const nome = o.filter(w => w.x0 < xNome && !DINHEIRO.test(w.raw)).filter((w, i) => !(i === 0 && (/^[A-Z]{0,2}[\dO]{2,5}$/.test(w.t) && /\d/.test(w.t) || /^T[VDL]FP$/.test(w.t))))
                .filter(w => !/^[N+=-]$/.test(w.txt)).map(w => w.txt).join(' ').trim();
            return { c: l.c, nome, v, valor: v ? numero(v.raw) : null };
        });
    };
    const venc = lado(0, divisor, colRef.x0 - alt * 0.2), desc = lado(divisor, W + 1, xIni);
    const ehTotal = (l) => /TOTAL|LIQUIDO/.test(norm(l.nome));
    const corte = Math.min(...[...venc, ...desc].filter(ehTotal).map(l => l.c), Infinity); // a tabela acaba no primeiro total
    const fimTab = corte === Infinity ? H : corte - alt * 0.4;
    const linhas = [...venc.map(l => ({ ...l, direcao: 'entrada' })), ...desc.map(l => ({ ...l, direcao: 'saida' }))]
        .filter(l => l.c < fimTab && l.valor > 0 && l.nome)
        .map(l => { const tipo = tipoDaLinha(l.nome, l.direcao); return { tipo, direcao: l.direcao, descricao: nomeDaLinha(tipo, l.nome), valor: l.valor, v: l.v }; });
    const liqL = [...desc, ...venc].find(l => /LIQUIDO/.test(norm(l.nome)) && l.valor != null);
    const totalDe = (ls) => (ls.find(l => /TOTAL/.test(norm(l.nome)) && !/LIQUIDO/.test(norm(l.nome)) && l.valor != null && l.c < fimTab + alt * 4) || {}).valor ?? null;
    const totVenc = totalDe(venc), totDesc = totalDe(desc);
    // o líquido costuma vir em letra branca no fundo preto e sair errado: entre ele e os totais, vale o que fecha com as linhas
    const soma = linhas.reduce((t, l) => t + (l.direcao === 'entrada' ? l.valor : -l.valor), 0);
    const opcoes = [liqL ? liqL.valor : null, totVenc != null && totDesc != null ? Math.round((totVenc - totDesc) * 100) / 100 : null].filter(v => v != null);
    const liquido = opcoes.find(v => Math.abs(v - soma) < 0.01) ?? opcoes[0] ?? null;

    // campo do cabeçalho: o que está logo abaixo do rótulo
    const abaixo = (re, larg = 6) => {
        const c = ws.find(w => re.test(w.t) && w.y1 < topo); if (!c) return '';
        return ws.filter(w => w.y0 > c.y1 - alt * 0.3 && w.y0 < c.y1 + alt * 2.4 && w.x0 > c.x0 - alt * 3 && w.x0 < c.x1 + alt * larg).sort((a, b) => a.x0 - b.x0).map(w => w.txt).join(' ');
    };
    const mC = abaixo(/^COMPET/).match(/(\d{1,2})\s*\/?\s*(20\d{2})/);
    const competencia = mC && Number(mC[1]) >= 1 && Number(mC[1]) <= 12 ? `${mC[2]}-${String(mC[1]).padStart(2, '0')}` : null;
    const rotDep = ws.find(w => /^DEPOSITO|^CREDITO|^PAGAMENTO$/.test(w.t) && w.y1 < topo && ws.some(z => /^DATA/.test(z.t) && Math.abs(cy(z) - cy(w)) < alt && z.x1 <= w.x0));
    const mD = rotDep ? ws.filter(w => w.y0 > rotDep.y1 - alt * 0.3 && w.y0 < rotDep.y1 + alt * 2.4 && w.x1 > rotDep.x0 - alt * 8).map(w => w.txt.match(/^(\d{2})\/(\d{2})\/(20\d{2})$/)).find(Boolean) : null;
    const tipoPg = norm(abaixo(/^TIPO/, 10));
    const tipoHol = /13|DECIMO/.test(tipoPg) ? 'holerite_13' : /FERIAS/.test(tipoPg) ? 'holerite_ferias'
        : linhas.some(l => l.tipo === 'salario') ? 'holerite_mensal' : linhas.some(l => l.tipo === 'decimo') ? 'holerite_13' : linhas.some(l => l.tipo === 'ferias') ? 'holerite_ferias' : 'holerite_mensal';

    // máscara: só os números. As zonas são as colunas de valor (até o fim da página) e o salário base: nelas cobrirValores procura também a
    // tinta que a leitura não reconheceu, porque número não lido não pode ficar à mostra
    const fim = textoCompleto ? Math.min(H, Math.max(...ws.map(w => w.y1)) + alt) : H;
    // corte: o que vem depois dos totais (bases de cálculo, benefícios) não vai na imagem; as linhas de saúde ficam todas antes do primeiro total
    const fimTotais = corte === Infinity ? null : Math.max(...[...venc, ...desc].filter(l => ehTotal(l) && l.c < corte + alt * 5).map(l => l.c)) + alt;
    const titulo = fimTotais == null ? null : ws.filter(w => w.y0 > fimTotais && (/^BASE(S)?(D[EO]S?)?CALC/.test(w.t) || (/^BASES?$/.test(w.t) && ws.some(z => /^CALCUL/.test(z.t) && z.x0 > w.x1 && z.x0 < w.x1 + alt * 8 && Math.abs(cy(z) - cy(w)) < alt * 1.2))
        || (/^BENEF/.test(w.t) && ws.some(z => /^DEMONSTRATIVO/.test(z.t) && z.x1 < w.x0 && Math.abs(cy(z) - cy(w)) < alt * 1.2)))).sort((a, b) => a.y0 - b.y0)[0];
    const recorte = fimTotais == null ? null : { de: titulo ? Math.max(fimTotais, titulo.y0 - alt * 4) : fimTotais, ate: titulo ? titulo.y0 : fimTotais + alt, alt };
    const zonas = [];
    const saude = linhas.filter(l => l.direcao === 'saida' && (l.tipo === 'plano' || l.tipo === 'copart') && l.v);
    const livre = saude.map(l => l.v);

    const sb = ws.find(w => w.t.startsWith('SALARIO') && w.y1 < topo);
    if (sb) {
        const prox = ws.filter(z => Math.abs(cy(z) - cy(sb)) < alt && z.x0 > sb.x1 + alt * 4).sort((a, b) => a.x0 - b.x0)[0];
        zonas.push([sb.x0 - alt * 0.5, sb.y1 + alt * 0.3, (prox ? prox.x0 : sb.x1 + alt * 12) - alt * 0.6, sb.y1 + alt * 2.6, H]);
    }
    // quantidade de dias (30,00) não é valor
    const qtd = linhaCab.find(w => /^(QTD|QUANT)/.test(w.t) && w.x0 < vVenc.x0);
    // título RAZÃO não lido: a zona começa logo depois da quantidade, senão o valor do dia (salário ÷ 30) escaparia
    zonas.unshift([razao ? razao.x0 - alt * 0.6 : qtd ? qtd.x1 + alt * 0.6 : vVenc.x0 - alt * 12, topo, divisor - alt * 0.3, fim, fimTotais || 0], [xIni, topo, W, fim, fimTotais || 0]); // 5º = até onde tudo na zona é valor, mesmo lido como letra
    const ehQtd = (w) => !!qtd && !!razao && w.y0 > topo && w.y1 < fimTab && w.x1 > qtd.x0 - alt && w.x1 < razao.x0 - alt * 0.5;
    const dias = ws.filter(w => DINHEIRO.test(w.raw) && ehQtd(w));
    const valoresNaPagina = ws.filter(w => DINHEIRO.test(w.raw) && !livre.includes(w) && !dias.includes(w)).map(w => [w.x0, w.y0, w.x1, w.y1]);
    // salário base sem número lido = foto ruim demais para confiar na máscara: a imagem é recusada
    const zSb = sb ? zonas[zonas.length - 1] : null;
    const confiavel = !zSb || ws.some(w => DINHEIRO.test(w.raw) && w.x1 > zSb[0] && w.x0 < zSb[2] && cy(w) > zSb[1] - alt && cy(w) < zSb[3] + alt);
    const mascara = { alt, confiavel, zonas, valores: valoresNaPagina, livres: livre.map(w => [w.x0, w.y0, w.x1, w.y1]), textos: ws.filter(w => /^[A-Z]{2,}$|[A-Z]{3}/.test(w.t) || /^\d{2}\/\d{2}\/\d{4}$/.test(w.txt)).map(w => [w.x0, w.y0, w.x1, w.y1]), letras: ws.filter(w => /^[A-Z]$/.test(w.t)).map(w => [w.x0, w.y0, w.x1, w.y1]) };
    return { linhas: linhas.map(({ v, ...l }) => l), liquido, totVenc, totDesc, competencia, data: mD ? `${mD[3]}-${mD[2]}-${mD[1]}` : null, tipoHol, conta: abaixo(/^CONTA/, 14).replace(/\D/g, ''),
        empresa: norm(abaixo(/^EMPRESA/, 20)), mascara, recorte, saude: saude.map(l => l.valor), aMostra: dias.map(w => numero(w.raw)), fim };
}

// Pedaços de texto dentro de uma zona, achados pelo contraste (não pela leitura): borda de tabela e linha não entram.
export function tintaNaZona(img, [zx0, zy0, zx1, zy1], alt) {
    const { data, width: W, height: H } = img;
    const x0 = Math.max(0, Math.floor(zx0)), y0 = Math.max(0, Math.floor(zy0)), x1 = Math.min(W - 1, Math.ceil(zx1)), y1 = Math.min(H, Math.ceil(zy1)), w = x1 - x0, h = y1 - y0;
    if (w < 4 || h < 4) return [];
    const luz = (x, y) => { const i = (y * W + x) * 4; return data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11; };
    const e = new Uint8Array(w * h); // 1 = salto forte de claro para escuro na horizontal
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.abs(luz(x0 + x, y0 + y) - luz(x0 + x + 1, y0 + y)) > 45) e[y * w + x] = 1;
    // borda vertical de tabela: salto na mesma coluna por mais de duas alturas de letra
    const lim = Math.round(alt * 2.2);
    for (let x = 0; x < w; x++) for (let y = 0, ini = -1; y <= h; y++) {
        const on = y < h && e[y * w + x]; if (on && ini < 0) ini = y;
        if (!on && ini >= 0) { if (y - ini > lim) for (let k = ini; k < y; k++) e[k * w + x] = 0; ini = -1; }
    }
    const achados = [];
    for (let y = 0, ini = -1, vazio = 0; y <= h; y++) {
        let n = 0; if (y < h) for (let x = 0; x < w; x++) n += e[y * w + x];
        if (n >= 3) { if (ini < 0) ini = y; vazio = 0; continue; }
        if (ini < 0) continue;
        if (y < h && ++vazio <= 1) continue;
        const fimF = y - vazio + (y < h ? 1 : 0), alto = fimF - ini;
        if (alto >= alt * 0.35) { // faixa de texto: separa os pedaços pelos vãos
            const cols = []; for (let x = 0; x < w; x++) { let t = 0; for (let k = ini; k < fimF; k++) t += e[k * w + x]; if (t) cols.push(x); }
            let a = cols[0], ant = cols[0];
            cols.concat(Infinity).forEach(c => { if (c - ant > alt * 0.9) { if (ant - a >= alt * 0.9) achados.push([x0 + a, y0 + ini, x0 + ant + 1, y0 + fimF]); a = c; } ant = c; });
        }
        ini = -1; vazio = 0;
    }
    return achados;
}

// Altura em que a imagem termina: logo acima da última linha de quadro antes do título, para não levar nem a borda do quadro de baixo.
export function alturaDoCorte(cv, { de, ate, alt }) {
    const y0 = Math.max(1, Math.floor(de)), y1 = Math.min(cv.height, Math.ceil(ate)); if (y1 - y0 < 2) return y1;
    const { data, width: W } = cv.getContext('2d').getImageData(0, y0, cv.width, y1 - y0); const traco = [];
    for (let y = 0; y < y1 - y0; y++) { let t = 0; for (let i = y * W * 4, f = i + W * 4; i < f; i += 4) if (data[i] + data[i + 1] + data[i + 2] < 540) t++; traco.push(t > W * 0.035); }
    let fimT = traco.lastIndexOf(true); if (fimT < 0) return y1;
    while (fimT >= 0 && traco[fimT]) fimT--; // topo da linha do quadro
    let ini = fimT; while (ini > 0 && !traco[ini - 1]) ini--;
    return y0 + Math.max(1, fimT + 1 - Math.round(Math.min((fimT + 1 - ini) / 2, alt * 0.35)));
}

// Cobre os números um a um, na mesma linha do texto. Devolve os retângulos usados.
export function cobrirValores(cv, m, extras = []) {
    const g = cv.getContext('2d'), { alt } = m;
    const toca = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    const alvos = [...m.valores, ...extras].map(r => [...r]);
    const img = g.getImageData(0, 0, cv.width, cv.height);
    m.zonas.forEach(z => tintaNaZona(img, z, alt).forEach(t => {
        const soValor = (t[1] + t[3]) / 2 < z[4];
        if (m.livres.some(l => toca(t, l)) || t[2] - t[0] > (z[2] - z[0]) * 0.9) return; // título que atravessa a coluna inteira não é valor
        const escrito = m.textos.filter(x => toca(x, t)).reduce((n, x) => n + Math.min(x[2], t[2]) - Math.max(x[0], t[0]), 0);
        if (!soValor && escrito > (t[2] - t[0]) * 0.6) return; // já lido como palavra ou data
        const junto = alvos.find(a => toca(a, t));
        if (junto) { junto[0] = Math.min(junto[0], t[0]); junto[1] = Math.min(junto[1], t[1]); junto[2] = Math.max(junto[2], t[2]); junto[3] = Math.max(junto[3], t[3]); } else alvos.push(t);
    }));
    // a leitura às vezes devolve a caixa fora do lugar (foto torta): a tarja cresce para cima e para baixo até acabar o número
    const saltos = (y, x0, x1) => { let n = 0; for (let x = Math.max(0, Math.floor(x0)); x < Math.min(cv.width - 1, x1); x++) { const i = (y * cv.width + x) * 4, d = img.data; if (Math.abs(d[i] + d[i + 1] + d[i + 2] - d[i + 4] - d[i + 5] - d[i + 6]) > 75) n++; } return n; };
    alvos.forEach(a => {
        let y = Math.floor(a[1]), k = 0; while (k++ < alt && y > 0 && y < cv.height && saltos(y - 1, a[0], a[2]) >= 4) y--; a[1] = Math.min(a[1], y);
        y = Math.ceil(a[3]); k = 0; while (k++ < alt && y > 0 && y < cv.height && saltos(y, a[0], a[2]) >= 4) y++; a[3] = Math.max(a[3], y);
    });
    // tarjas da mesma coluna com o mesmo começo: o tamanho do número também não aparece
    alvos.forEach(a => { const col = alvos.filter(b => Math.abs(b[2] - a[2]) < alt * 1.2); a[4] = Math.min(...col.map(b => b[0])); });
    const rects = alvos.map(a => {
        let x0 = a[4]; [...m.textos, ...m.letras].forEach(t => { if (t[2] <= a[0] + 1 && t[2] > x0 && t[1] < a[3] && t[3] > a[1]) x0 = t[2] + alt * 0.3; }); // não encosta no texto à esquerda
        const c = (a[1] + a[3]) / 2, meia = Math.max((a[3] - a[1]) / 2 + alt * 0.12, alt * 0.55);
        return [Math.min(x0, a[0]) - alt * 0.25, c - meia, a[2] + alt * 0.25, c + meia];
    });
    g.fillStyle = '#CDD5CF';
    rects.forEach(([x0, y0, x1, y1]) => { g.beginPath(); if (g.roundRect) g.roundRect(x0, y0, x1 - x0, y1 - y0, alt * 0.25); else g.rect(x0, y0, x1 - x0, y1 - y0); g.fill(); });
    return rects;
}

// Conferência que não depende da leitura: tinta que ainda aparece onde só há valor. true = não pode mandar.
export function tintaSobrando(cv, m) {
    const img = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height);
    return m.zonas.some(z => tintaNaZona(img, [z[0], z[1], z[2], Math.min(z[3], z[4])], m.alt).some(t => t[2] - t[0] > m.alt * 1.9 && !m.livres.some(l => t[0] < l[2] && t[2] > l[0] && t[1] < l[3] && t[3] > l[1])));
}

// Depois de cobrir: onde ainda dá para ler número que não é de saúde nem de dias. Vazio = pode mandar.
export function sobrasDaMascara(words, aMostra) {
    const ok = [...aMostra]; const sobra = [];
    words.forEach(w => {
        const raw = String(w.text || '').replace(/[^0-9.,]/g, ''); if (!/\d[.,]\d{2}$/.test(raw) || /\d\/\d/.test(w.text)) return;
        const n = Number(raw.replace(/[.,](?=\d{3})/g, '').replace(',', '.')); const i = ok.findIndex(v => Math.abs(v - n) < 0.005);
        if (i >= 0) ok.splice(i, 1); else sobra.push([w.bbox.x0, w.bbox.y0, w.bbox.x1, w.bbox.y1]);
    });
    return sobra;
}

const novoCanvas = (W, H) => { const c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H); return c; };

// Texto do PDF na posição da página desenhada. ARMADILHA: o pdf.js devolve frases inteiras; a largura de cada palavra é proporcional às letras.
async function palavrasDoPdf(pagina, vp, escala) {
    const tc = await pagina.getTextContent(); const words = [];
    tc.items.forEach(i => {
        const s = i.str || ''; if (!s.trim()) return;
        const [x, y] = vp.convertToViewportPoint(i.transform[4], i.transform[5]);
        const h = Math.hypot(i.transform[2], i.transform[3]) * escala, cw = i.width * escala / s.length;
        for (const m of s.matchAll(/\S+/g)) words.push({ text: m[0], bbox: { x0: x + m.index * cw, x1: x + (m.index + m[0].length) * cw, y0: y - h * 0.8, y1: y + h * 0.2 } });
    });
    return words;
}
async function palavrasDaImagem(worker, cv) {
    const { data } = await worker.recognize(cv, {}, { blocks: true }); const words = [];
    (data.blocks || []).forEach(b => (b.paragraphs || []).forEach(p => (p.lines || []).forEach(l => (l.words || []).forEach(w => words.push(w)))));
    return words;
}

// Lê o arquivo no aparelho. Devolve { r, mascarada } (mascarada = blob ou null quando a conferência achou valor à mostra); null = não achou a tabela.
async function lerArquivo(arq, comMascara) {
    const { carregarBiblioteca } = await import('./nucleo/bibliotecas.js');
    let worker = null;
    const leitor = async () => {
        if (!worker) { const T = await carregarBiblioteca('tesseract'); worker = await T.createWorker('por'); await worker.setParameters({ tessedit_pageseg_mode: '11' }); }
        return worker;
    };
    try {
        let cv = null, r = null, porTexto = false;
        if (arq.type === 'application/pdf' || /\.pdf$/i.test(arq.name || '')) {
            const lib = await carregarBiblioteca('pdfjs');
            let doc; try { doc = await lib.getDocument({ data: new Uint8Array(await arq.arrayBuffer()) }).promise; }
            catch (e) { if (e?.name === 'PasswordException') throw new Error('Esse PDF tem senha. Abra e mande um print da tela.'); throw e; }
            for (let n = 1; n <= Math.min(doc.numPages, 3) && !r; n++) {
                const pagina = await doc.getPage(n); const escala = 1654 / pagina.getViewport({ scale: 1 }).width; const vp = pagina.getViewport({ scale: escala });
                cv = novoCanvas(vp.width, vp.height);
                await pagina.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
                const words = await palavrasDoPdf(pagina, vp, escala);
                porTexto = words.length > 20;
                r = analisarHolerite(porTexto ? words : await palavrasDaImagem(await leitor(), cv), cv.width, cv.height, porTexto);
            }
        } else {
            const img = new Image(); const url = URL.createObjectURL(arq); img.src = url; await img.decode(); URL.revokeObjectURL(url);
            // print pequeno é ampliado antes de ler: letra miúda faz a leitura pular linha
            const e = Math.min(2.5, 2200 / Math.max(img.naturalWidth, img.naturalHeight));
            cv = novoCanvas(img.naturalWidth * e, img.naturalHeight * e);
            const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, cv.width, cv.height); // redesenhar tira os metadados da foto (local, data)
            r = analisarHolerite(await palavrasDaImagem(await leitor(), cv), cv.width, cv.height);
        }
        if (!r) return null;
        if (!comMascara || !r.saude.length) return { r, mascarada: null };
        if (!r.mascara.confiavel) return { r, mascarada: null, recusada: true };
        const alto = r.recorte ? alturaDoCorte(cv, r.recorte) : porTexto ? Math.round(r.fim) : cv.height;
        const saida = novoCanvas(cv.width, alto); const g = saida.getContext('2d');
        g.drawImage(cv, 0, 0);
        cobrirValores(saida, r.mascara);
        // relê a imagem já coberta: o que sobrou é coberto e conferido de novo; se ainda sobrar, a imagem não sai
        const conferir = async () => sobrasDaMascara(await palavrasDaImagem(await leitor(), saida), [...r.saude, ...r.aMostra]);
        const sobra = await conferir();
        if (sobra.length) {
            cobrirValores(saida, { ...r.mascara, valores: [], zonas: [] }, sobra);
            if ((await conferir()).length) return { r, mascarada: null, recusada: true };
        }
        if (tintaSobrando(saida, r.mascara)) return { r, mascarada: null, recusada: true };
        const blob = await new Promise(ok => saida.toBlob(ok, 'image/jpeg', 0.9));
        return { r, mascarada: blob || null };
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

const mesBR = (c) => String(c || '').slice(0, 7).split('-').reverse().join('/');
const recebidoPorImportacao = (h) => h.status === 'concluido' && !!h.medidas?.importado?.recebido;
const podeImportar = (h) => h.status === 'aberto' || recebidoPorImportacao(h);

// Importar holerite: Raiz IA, Registrar movimento do contrato, holerite aberto e Documentos (que já traz o arquivo)
export async function importarHolerite({ contratoId = null, holeriteId = null, arquivo = null } = {}) {
    if (typeof window.rzMostrarBloqueio === 'function' && window.rzMostrarBloqueio('holerite.importar')) return;
    let arq = arquivo; // o seletor abre antes de qualquer consulta: o navegador só deixa dentro do toque
    if (!arq) {
        const dev = window.RaizDevice;
        const esc1 = dev ? await dev.escolherArquivo({ aceitar: 'image/*,application/pdf' }) : { ok: false };
        arq = esc1.ok && esc1.arquivos && esc1.arquivos[0];
    }
    if (!arq) return;
    rzToast('Lendo no aparelho, aguarde…');
    const cli = cliente(); let lista = [], pode = null;
    try {
        await db().rpc('fn_holerite_garantir_cliente', { p_cliente_id: cli });
        const [l, p] = await Promise.all([db().rpc('fn_holerite_listar', { p_cliente_id: cli, p_competencia: null }), db().rpc('fn_holerite_reembolso_pode', { p_cliente_id: cli, p_competencia: null })]);
        if (l.error) throw l.error;
        lista = (l.data || []).filter(h => !(h.itens || []).some(i => /^pes_aposentadoria/.test(i.categoria))); // contracheque de aposentado tem outras linhas
        pode = p.data;
    } catch (e) { rzToast('Não consegui abrir os holerites: ' + (e?.message || e), { tipo: 'danger' }); return; }
    if (contratoId) lista = lista.filter(h => h.contrato_id === contratoId);
    if (holeriteId) lista = lista.filter(h => h.id === holeriteId);
    if (!lista.length) { rzToast('Cadastre antes o contrato CLT da pessoa', { tipo: 'danger' }); return; }
    const comPrograma = (pode?.pessoas || []).filter(p => lista.some(h => h.ativo_id === p.ativo_id));
    let res = null;
    try { res = await lerArquivo(arq, comPrograma.length > 0); } catch (e) { rzToast('Não consegui ler: ' + (e?.message || e), { tipo: 'danger' }); return; }
    if (!res || !res.r.linhas.length) { rzToast('Não achei os valores. Mande o PDF.', { tipo: 'danger' }); return; }
    const { r } = res;
    let cand = lista;
    if (!holeriteId) {
        if (r.competencia) cand = cand.filter(h => String(h.competencia).slice(0, 7) === r.competencia);
        const doTipo = cand.filter(h => h.tipo === r.tipoHol); if (doTipo.length) cand = doTipo;
        const daEmpresa = cand.filter(h => { const e = norm(String(h.empregador || '').split(' ')[0]); return e.length >= 3 && r.empresa.includes(e); }); if (daEmpresa.length) cand = daEmpresa;
        if (!cand.length) { rzToast(`Sem holerite de ${mesBR(r.competencia)} no Raiz`, { tipo: 'danger' }); return; }
    } else if (r.competencia && String(cand[0].competencia).slice(0, 7) !== r.competencia) {
        rzToast(`O arquivo é de ${mesBR(r.competencia)}: outro mês`, { tipo: 'danger' }); return;
    }
    const livres = cand.filter(podeImportar);
    if (!livres.length) { rzToast('Holerite já conciliado com o extrato', { tipo: 'danger' }); return; }
    let contas = [];
    try { contas = (await db().from('conta_controle').select('id, nome, final_identificador').eq('cliente_id', cli).eq('tipo', 'conta').eq('situacao', 'ativa').order('nome')).data || []; } catch (_) { /* sem conta: a baixa sai sem conta */ }
    conferir(livres, res, contas, comPrograma);
}

function conferir(livres, res, contas, comPrograma) {
    const { r, mascarada, recusada } = res;
    const linhas = [...r.linhas, { tipo: 'outros', direcao: 'saida', descricao: 'Outro desconto (se faltou)', valor: 0, extra: 'Outros descontos' }, { tipo: 'outros', direcao: 'entrada', descricao: 'Outro crédito (se faltou)', valor: 0, extra: 'Outros créditos' }];
    const contaPadrao = contas.find(c => c.final_identificador && r.conta.startsWith(c.final_identificador)) || null;
    const dataPadrao = r.data && r.data <= hojeIso() ? r.data : '';
    const comImagem = mascarada && comPrograma.find(p => livres.some(h => h.ativo_id === p.ativo_id));
    const prev = comImagem ? URL.createObjectURL(mascarada) : null;
    const campo = (l, i) => `<div class="rz-f"><label for="hi-v-${i}">${esc(l.descricao)}</label><input type="number" id="hi-v-${i}" data-hi="${i}" step="0.01" min="0" inputmode="decimal" value="${l.valor > 0 ? l.valor : ''}"></div>`;
    const grupo = (dir) => linhas.map((l, i) => (l.direcao === dir ? campo(l, i) : '')).join('');
    const img = comImagem ? `<p class="rz-desc">Imagem do reembolso: só a saúde deve estar à mostra. Confira antes de gravar.</p><img src="${prev}" alt="Holerite com os valores escondidos" style="width:100%;border-radius:8px;border:1px solid var(--line)">`
        : comPrograma.length && r.tipoHol === 'holerite_mensal' ? `<p class="rz-desc">${recusada ? 'A imagem do reembolso não foi gerada: a foto não deixa esconder tudo com segurança. Mande o PDF ou um print.' : 'Sem imagem do reembolso: não achei linha de saúde neste holerite.'}</p>` : '';
    abrirSheetForm({
        titulo: 'Conferir holerite', sub: `${livres[0].empregador ? livres[0].empregador + ' · ' : ''}${mesBR(livres[0].competencia)}`, rotuloSalvar: 'Gravar', empilhar: true,
        aoFechar: () => { if (prev) URL.revokeObjectURL(prev); },
        corpo: `${livres.length > 1 ? `<div class="rz-f"><label for="hi-hol">Holerite</label><select id="hi-hol">${livres.map(h => `<option value="${esc(h.id)}">${esc(tituloDe(h))}</option>`).join('')}</select></div>` : ''}
            <div class="rz-f"><label for="hi-sit">Situação</label><select id="hi-sit"><option value="sim"${dataPadrao ? ' selected' : ''}>Já caiu na conta</option><option value="nao"${dataPadrao ? '' : ' selected'}>Ainda não caiu</option></select></div>
            <div id="hi-rec"><div class="rz-f"><label for="hi-data">Data em que caiu</label><input type="date" id="hi-data" max="${hojeIso()}" value="${dataPadrao}"></div>
            ${contas.length ? `<div class="rz-f"><label for="hi-conta">Conta</label><select id="hi-conta"><option value="">Não informar</option>${contas.map(c => `<option value="${esc(c.id)}"${c === contaPadrao ? ' selected' : ''}>${esc(c.nome)}${c.final_identificador ? ' ··' + esc(c.final_identificador) : ''}</option>`).join('')}</select></div>` : ''}</div>
            <div class="rz-f"><label for="hi-liq">Líquido do holerite</label><input type="number" id="hi-liq" step="0.01" min="0" inputmode="decimal" value="${r.liquido ?? ''}"><span class="rz-hint" id="hi-fecha" aria-live="polite"></span></div>
            <p class="rz-desc" style="margin:14px 0 8px"><b>Vencimentos</b></p>${grupo('entrada')}<p class="rz-desc" style="margin:14px 0 8px"><b>Descontos</b></p>${grupo('saida')}${img}
            <p class="rz-desc">O arquivo foi lido no aparelho e não é guardado.</p>`,
        aoSalvar: async (el) => gravarImportado(el, livres, linhas, comImagem ? mascarada : null, comPrograma),
    });
    const corpo = document.getElementById('hi-liq')?.closest('.rz-sh-b'); if (!corpo) return;
    const ver = () => {
        const { soma, liq } = somar(corpo, linhas), dif = Math.round((soma - liq) * 100) / 100, h = corpo.querySelector('#hi-fecha');
        h.textContent = Math.abs(dif) < 0.01 ? `Fecha: vencimentos menos descontos = ${moeda(soma)}` : `Não fecha: as linhas somam ${moeda(soma)}, diferença de ${moeda(Math.abs(dif))}. Confira ou preencha o que faltou.`;
        h.style.color = Math.abs(dif) < 0.01 ? 'var(--success)' : 'var(--danger)';
        corpo.querySelector('#hi-rec').hidden = corpo.querySelector('#hi-sit').value !== 'sim';
    };
    corpo.addEventListener('input', ver); corpo.addEventListener('change', ver); ver();
}
const lerNum = (el) => { const v = Number(String(el?.value || '').replace(',', '.')); return v > 0 ? Math.round(v * 100) / 100 : 0; };
function somar(corpo, linhas) {
    let s = 0; linhas.forEach((l, i) => { const v = lerNum(corpo.querySelector(`[data-hi="${i}"]`)); s += l.direcao === 'entrada' ? v : -v; });
    return { soma: Math.round(s * 100) / 100, liq: lerNum(corpo.querySelector('#hi-liq')) };
}

async function gravarImportado(corpo, livres, linhas, imagem, comPrograma) {
    const h = livres.find(x => x.id === corpo.querySelector('#hi-hol')?.value) || livres[0];
    const { soma, liq } = somar(corpo, linhas);
    if (!(liq > 0) || Math.abs(soma - liq) >= 0.01) { rzToast('As linhas não fecham com o líquido', { tipo: 'danger' }); return false; }
    const recebido = corpo.querySelector('#hi-sit').value === 'sim', data = corpo.querySelector('#hi-data')?.value || null;
    if (recebido && !data) { rzToast('Informe a data em que caiu.', { tipo: 'danger' }); return false; }
    const itens = linhas.map((l, i) => ({ tipo: l.tipo, direcao: l.direcao, descricao: l.extra || l.descricao, valor: lerNum(corpo.querySelector(`[data-hi="${i}"]`)) })).filter(i => i.valor > 0);
    const { error } = await db().rpc('fn_holerite_importar', { p_ocorrencia_id: h.id, p_itens: itens, p_liquido: liq, p_data: recebido ? data : null,
        p_conta_id: recebido ? (corpo.querySelector('#hi-conta')?.value || null) : null, p_receber: recebido });
    if (error) { rzToast('Não consegui gravar: ' + error.message, { tipo: 'danger' }); return false; }
    const comp = String(h.competencia).slice(0, 7);
    const p = imagem && h.tipo === 'holerite_mensal' ? comPrograma.find(x => x.ativo_id === h.ativo_id && comp >= x.desde) : null;
    let erroImg = null; if (p) erroImg = await gravarImagem(imagem, p, comp);
    recarregarTela();
    if (h.contrato_id) import('./contratos.js').then(m => m.reabrirFichaSeFor?.(h.contrato_id)).catch(() => {});
    if (erroImg) { rzToast('Holerite gravado, mas a imagem não: ' + erroImg, { tipo: 'danger' }); return true; }
    rzToast(recebido ? `Holerite recebido · ${moeda(liq)}` : `Holerite gravado · ${moeda(liq)}`);
    if (p) setTimeout(() => abrirSheetAcoes({ titulo: 'Imagem pronta', sub: 'Guardada no Cofre', acoes: [
        { icone: 'share-2', titulo: 'Compartilhar', sub: 'WhatsApp ou outro app', aoTocar: () => compartilharArquivo(imagem, `holerite-reembolso-${comp}.jpg`) }] }), 350);
    return true;
}

// Guarda no Cofre só a imagem coberta (o mesmo mês substitui). Devolve o texto do erro ou null.
async function gravarImagem(blob, p, comp) {
    const api = await import('./cofre-api.js'); const cli = cliente(), docId = crypto.randomUUID();
    const path = `${cli}/${comp.slice(0, 4)}/${comp.slice(5, 7)}/${docId}/holerite_reembolso_${comp.replace('-', '_')}.jpg`;
    const arqM = new File([blob], `holerite_reembolso_${comp}.jpg`, { type: 'image/jpeg' });
    try { await api.uploadArquivoDocumento(path, arqM); } catch (e) { return e?.message || String(e); }
    let hash = null; try { hash = await api.calcularHashSha256(arqM); } catch (_) { /* segue */ }
    const { data: g, error } = await db().rpc('fn_holerite_reembolso_gravar', { p_cliente_id: cli, p_ativo_id: p.ativo_id, p_competencia: comp + '-01',
        p_documento_id: docId, p_storage_path: path, p_tamanho: blob.size, p_hash: hash });
    if (error) { api.removerArquivoDocumento(path).catch(() => {}); return error.message; }
    if (g?.apagar_arquivo) api.removerArquivoDocumento(g.apagar_arquivo).catch(() => {});
    return null;
}

// Pedido escrito ou falado na Raiz IA ("importar holerite", "onde mando o comprovante de pagamento do CLT"). Abre um toque, e não o seletor
// direto: depois da voz o navegador não deixa abrir arquivo sem um toque novo. Devolve false quando a frase é outra coisa.
export function pedidoHolerite(texto) {
    if (!/(import|mand|envi|encaminh|anex|coloc|subir|\bler\b|leia|lan[cç])[^.]*(holerite|contra-?cheque|comprovante[^.]*(\bclt\b|sal[aá]rio))/i.test(texto)) return false;
    if (typeof fecharSheet === 'function') fecharSheet(); // sai da folha da Raiz IA, como nos outros pedidos
    abrirSheetAcoes({ titulo: 'Importar holerite', sub: 'Lido no próprio aparelho', acoes: [
        { icone: 'sparkles', tipo: 'ia', titulo: 'Escolher o holerite', sub: 'PDF, print ou foto', codigo: 'holerite.importar', aoTocar: () => importarHolerite() }] });
    return true;
}

window.rzAbrirHolerite = (id) => abrirHolerite(id);
window.rzAbrirHoleriteId = (id) => abrirHoleriteId(id); // v1.1.0
