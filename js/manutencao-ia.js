// ============================================================================
// manutencao-ia.js — Raiz Patrimônio · Plano de manutenção com a IA (casa) e Consultor do carro
// Versão: 1.2.0 · 19/12/2026
//
// v1.2.0 (19/12/2026, sessão 20261219-2325-rotina-casa, demanda e6e83aa1; de acordo do Nicola 19/12 23:24) — o "Km de hoje" do carro
// vira leitura de km (fn_veiculo_km_registrar, a mesma do card Quilometragem): entra no gráfico e no ritmo, fecha o lembrete de
// 6 meses aberto e só muda o km do bem se for a leitura mais nova. O campo abre com a última leitura e mostra o ritmo que a IA
// usa ("~6.886 km por ano, 3 leituras", do ritmo da Edge consultor-manutencao 1.3.0). A garantia continua no salvarDados do
// chamador, agora sobre os dados lidos na hora (não regrava km antigo). Versão anterior: 1.1.0.
//
// v1.1.0 (16/12/2026, sessão 20261216-2320-manutencao-ia, demanda e6e83aa1; pedido do Nicola 16/12 23:15) — ESPERA no padrão
// das leituras da Raiz IA (rzProgressoLeitura do raiz-ui.js, como o "Descobrir o que é"): passos, barra e relógio "12 s ·
// costuma levar até 30 s", em vez do texto parado "leva uns 30 segundos". Enquanto a IA trabalha, o rodapé some (não dá para
// pedir duas vezes). Ao terminar, o selo do plano mostra quanto levou ("pronto em 18 s"), com o tempo_ms da Edge 1.1.0.
// A falha também diz quanto tempo passou.
//
// v1.0.0 (10/12/2026, sessão 20261210-1940-manutencao-ia, demanda e6e83aa1; PLANO_EXECUCAO_MANUTENCAO_PREVENTIVA_IA_RAIZ v1.2.0, de acordo
// do Nicola 10/12 19:51 e 20:04) — criação. Aberto pelo "Plano com a IA" do programa Manutenção (casa) e Veículo (carro): lê o último
// plano na Edge consultor-manutencao, pede um novo, mostra mês a mês com a origem (apólice ou sugestão geral) e o "Pelo seguro",
// no carro o "Preparar a revisão" e os campos km e garantia; aprova os itens marcados (fn_manutencao_plano_aprovar pela Edge).
// Carro sem marca e modelo: só o aviso para preencher, sem chamar a IA (decisão do Nicola 10/12 19:51).
// O módulo não grava em tabela: km e garantia vão pelo salvarDados do chamador (api.atualizarAtivo). [v1.2.0: o km vai por fn_veiculo_km_registrar]
// ============================================================================
export const VERSAO = '1.2.0';

import { rzProgressoLeitura } from './raiz-ui.js';
import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mesAno = (iso) => { const [a, m] = String(iso || '').split('-'); return m ? `${MESES[Number(m) - 1]} de ${a}` : 'sem data'; };
const dataBR = (iso) => { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${a}`; };
const km = (n) => n ? Number(n).toLocaleString('pt-BR') + ' km' : '';
const hojeISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const kmAtual = () => { const r = st?.dados?.ritmo, de = st?.ativo?.dados_especificos || {}; // v1.2.0 — última leitura primeiro
    return Number(r?.km) || Number(String(de.km ?? '').replace(/\D/g, '')) || 0; };
const FREQ = { dia: ['dia', 'dias'], semana: ['semana', 'semanas'], mes: ['mês', 'meses'], ano: ['ano', 'anos'] };
const freqTxt = (i) => i.frequencia_intervalo && FREQ[i.frequencia_unidade] ? `a cada ${i.frequencia_intervalo === 1 ? '' : i.frequencia_intervalo + ' '}${FREQ[i.frequencia_unidade][i.frequencia_intervalo === 1 ? 0 : 1]}` : 'uma vez';

let st = null; // { ativo, ctx, sheet, dados, marcados:Set, abertos:Set }

/**
 * @param {object} ativo  { id, nome_exibicao, dados_especificos }
 * @param {object} ctx    { aoAprovar(), salvarDados(patch) → Promise, abrirFicha() }
 */
export async function abrirPlanoManutencao(ativo, ctx = {}) {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho');
    if (!ativo || !abrirSheet || !cab) return;
    const sheet = abrirSheet(cab('Plano com a IA', ativo.nome_exibicao || '') +
        `<div class="rz-sh-b">${carregandoHtml('Abrindo o plano…')}</div>`, { aoFechar: () => { st = null; } });
    st = { ativo, ctx, sheet, dados: null, marcados: new Set(), abertos: new Set() };
    icones();
    await carregar('ler');
}

function carregandoHtml(texto) {
    return `<div class="rz-card"><div class="rz-empty"><div class="rz-ic rz-ia"><svg data-lucide="sparkles"></svg></div><p>${esc(texto)}</p></div></div>`;
}
function vazioHtml(icone, texto, extra = '') {
    return `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="${icone}"></svg></div><p>${esc(texto)}</p>${extra}</div></div>`;
}

async function chamar(corpo) {
    const { data, error } = await dbAuth.functions.invoke('consultor-manutencao', { body: corpo });
    if (error) {
        let msg = error.message;
        try { const c = await error.context?.json?.(); if (c?.mensagem) msg = c.mensagem; } catch (_) { /* resposta sem corpo */ }
        throw new Error(msg);
    }
    return data;
}

async function carregar(acao) {
    if (!st) return;
    const b = st.sheet.querySelector('.rz-sh-b');
    let prog = null, t = null;
    const inicio = Date.now();
    if (acao === 'gerar' && b) {
        // v1.1.0 — espera no padrão das leituras da Raiz IA: passos, barra e relógio; rodapé fora para não pedir duas vezes
        st.sheet.querySelector('.rz-sh-f')?.remove();
        b.innerHTML = '<div data-mi-espera></div>';
        const carro = st.dados?.tipo === 'carro';
        prog = rzProgressoLeitura({ alvo: b.querySelector('[data-mi-espera]'), passos: [carro ? 'Lendo modelo, ano, km e garantia' : 'Lendo a casa, a apólice e os itens',
            'Raiz IA montando o plano dos próximos 12 meses', 'Conferindo datas e itens'], passoIa: 1, tempoTipicoS: 30 });
        prog.passo(0);
        t = setTimeout(() => prog.passo(1), 600);
    }
    try {
        const d = await chamar({ acao, ativo_id: st.ativo.id });
        if (acao === 'gerar' && d && !d.ok && !d.falta_dados) throw new Error(d.mensagem || 'Não consegui montar o plano agora.');
        if (prog) { clearTimeout(t); prog.passo(2); prog.fim(); }
        st.dados = { ...(st.dados || {}), ...d };
        if (acao === 'gerar') st.dados.levou_s = Math.max(1, Math.round((d?.tempo_ms ?? (Date.now() - inicio)) / 1000));
        if (acao === 'gerar' && d?.aviso) aviso(d.aviso, 'info');
    } catch (e) {
        if (prog) { clearTimeout(t); prog.fim(); }
        const s = Math.round((Date.now() - inicio) / 1000);
        if (b) b.innerHTML = vazioHtml('alert-circle', (e?.message || String(e)) + (prog ? ` (depois de ${s} s)` : ''));
        rodape(); icones();
        return;
    }
    const p = st.dados.plano;
    st.marcados = new Set((p?.itens || []).map((it, i) => (!it.ja_existe && !aprovado(i)) ? i : -1).filter(i => i >= 0));
    desenhar();
}
const aprovado = (i) => (st?.dados?.plano?.aprovados || []).some(a => a.indice === i);

function desenhar() {
    const b = st?.sheet.querySelector('.rz-sh-b'); if (!b) return;
    const d = st.dados || {}, p = d.plano;
    let h = '';
    if (d.falta) { // carro sem marca e modelo: não chama a IA
        h = vazioHtml('car', d.falta, `<button type="button" class="rz-btn rz-btn-1" data-mi-ficha style="margin-top:12px">Preencher marca e modelo</button>`);
        b.innerHTML = h; ligar(); rodape(); icones(); return;
    }
    if (d.tipo === 'carro') h += dadosCarroHtml();
    if (!d.programa_ligado) h += `<div class="rz-card" style="padding:12px 16px"><p class="rz-desc" style="margin:0">Ligue o programa ${d.tipo === 'carro' ? 'Veículo' : 'Manutenção'} neste bem para aprovar os itens do plano.</p></div>`;
    if (!p) {
        const txt = d.tipo === 'carro'
            ? 'A IA monta o plano de revisões dos próximos 12 meses pelo modelo, ano e km, e prepara cada revisão: o que pedir, o que perguntar e o que é opcional.'
            : (d.tem_apolice ? 'A IA lê os serviços da sua apólice residencial e monta o plano do ano, marcando o que sai pelo seguro.'
                : 'Não achei apólice residencial vigente ligada a esta casa: o plano sai com sugestões gerais. Ligue a apólice para usar os serviços do seguro.');
        h += vazioHtml('sparkles', txt);
    } else {
        h += `<div class="rz-card rz-ia" style="padding:14px 16px"><span class="rz-ia-tag"><svg data-lucide="sparkles"></svg>${p.situacao === 'aprovado' ? 'Plano aprovado' : 'Plano proposto'} · ${esc(dataBR(p.gerado_em))}${d.levou_s ? ' · pronto em ' + d.levou_s + ' s' : ''}</span>
            ${p.resumo ? `<p class="rz-desc" style="margin:8px 0 0">${esc(p.resumo)}</p>` : ''}</div>`;
        let mes = '';
        const linhas = (p.itens || []).map((it, i) => {
            const m = mesAno(it.data), cab = m !== mes ? `<div class="rz-sec-t" style="margin:14px 4px 6px;text-transform:capitalize">${esc(m)}</div>` : '';
            mes = m;
            return cab + itemHtml(it, i, d.tipo === 'carro');
        }).join('');
        h += `<div class="rz-card" style="padding:4px 0">${linhas}</div>
            <p class="rz-desc" style="margin:10px 4px">"Sugestão geral" é o costume para esse tipo de bem: confira no manual ou com o técnico.</p>`;
    }
    b.innerHTML = h; ligar(); rodape(); icones();
}

function dadosCarroHtml() {
    const de = st.ativo.dados_especificos || {}, r = st.dados?.ritmo, k = kmAtual();
    // v1.2.0 — a última leitura e o ritmo que a IA usa para datar as revisões por km
    const ritmo = r?.km ? `Última leitura: ${km(r.km)}${r.data ? ' em ' + dataBR(r.data) : ''}` +
        (r.km_ano ? ` · ~${Number(r.km_ano).toLocaleString('pt-BR')} km por ano${r.leituras ? ` (${r.leituras} leituras)` : ''}` : ' · registre outra leitura para a IA saber o ritmo') : '';
    return `<div class="rz-card" style="padding:12px 16px"><div class="rz-sec-t" style="margin:0 0 8px">Para a IA acertar a revisão</div>
        <label class="rz-desc" style="display:block">Km de hoje<input class="rz-input" inputmode="numeric" data-mi-km value="${esc(k ? k.toLocaleString('pt-BR') : '')}" placeholder="ex.: 18.300"></label>
        ${ritmo ? `<p class="rz-desc" style="margin:4px 0 0">${esc(ritmo)}</p>` : ''}
        <label class="rz-desc" style="display:block;margin-top:8px">Garantia até<input class="rz-input" type="date" data-mi-gar value="${esc(de.garantia_ate || '')}"></label>
        <button type="button" class="rz-btn rz-btn-2" data-mi-salvar style="margin-top:10px">Salvar km e garantia</button></div>`;
}

function itemHtml(it, i, carro) {
    const feito = aprovado(i) || it.ja_existe;
    const tags = [it.pelo_seguro ? '<span class="rz-chip rz-ok">Pelo seguro</span>' : '',
        `<span class="rz-chip">${it.origem === 'apolice' ? 'Da apólice' : it.origem === 'manual' ? 'Do manual' : 'Sugestão geral'}</span>`,
        feito ? '<span class="rz-chip rz-ok">No programa</span>' : ''].join(' ');
    const sub = [freqTxt(it), it.km ? 'aos ' + km(it.km) : ''].filter(Boolean).join(' · ');
    const pr = it.preparar, temPr = carro && pr && (pr.incluir?.length || pr.perguntar?.length || pr.opcional?.length);
    const prHtml = !temPr || !st.abertos.has(i) ? '' : `<div style="padding:0 16px 12px 52px">${[['Incluir no pedido', pr.incluir], ['Perguntar à oficina', pr.perguntar], ['Opcional (pode recusar)', pr.opcional]]
        .filter(([, l]) => l?.length).map(([t, l]) => `<p class="rz-desc" style="margin:6px 0 2px"><b>${t}</b></p><ul style="margin:0;padding-left:18px">${l.map(x => `<li class="rz-desc">${esc(x)}</li>`).join('')}</ul>`).join('')}</div>`;
    return `<div class="rz-row"><div class="rz-ic">${feito ? '<svg data-lucide="check"></svg>'
            : `<input type="checkbox" data-mi-item="${i}" ${st.marcados.has(i) ? 'checked' : ''} ${st.dados.programa_ligado ? '' : 'disabled'} aria-label="Aprovar ${esc(it.titulo)}">`}</div>
        <div class="rz-tx"><b>${esc(it.titulo)}</b><span>${esc(sub)}</span>${it.descricao ? `<span>${esc(it.descricao)}</span>` : ''}<span>${tags}</span>
        ${temPr ? `<button type="button" class="rz-link" data-mi-prep="${i}" style="margin-top:4px">${st.abertos.has(i) ? 'Fechar' : 'Preparar a revisão'}</button>` : ''}</div></div>${prHtml}`;
}

function ligar() {
    const sh = st?.sheet; if (!sh) return;
    sh.querySelectorAll('[data-mi-item]').forEach(c => c.addEventListener('change', () => {
        const i = Number(c.dataset.miItem); c.checked ? st.marcados.add(i) : st.marcados.delete(i); rodape();
    }));
    sh.querySelectorAll('[data-mi-prep]').forEach(bt => bt.addEventListener('click', () => {
        const i = Number(bt.dataset.miPrep); st.abertos.has(i) ? st.abertos.delete(i) : st.abertos.add(i); desenhar();
    }));
    sh.querySelector('[data-mi-ficha]')?.addEventListener('click', () => { g('fecharSheet')?.(); setTimeout(() => st?.ctx?.abrirFicha?.() ?? window.__rzAcoesDadosAtivo?.(), 30); });
    sh.querySelector('[data-mi-salvar]')?.addEventListener('click', salvarDadosCarro);
}

async function salvarDadosCarro() {
    const sh = st?.sheet; if (!sh || !st.ctx.salvarDados) return;
    const kmTxt = sh.querySelector('[data-mi-km]')?.value || '', gar = sh.querySelector('[data-mi-gar]')?.value || '';
    const n = Number(kmTxt.replace(/\D/g, ''));
    if (kmTxt && (!n || n > 2000000)) { aviso('Km inválido.', 'erro'); return; }
    const bt = sh.querySelector('[data-mi-salvar]'); if (bt) bt.disabled = true;
    const msgs = [];
    try {
        // v1.2.0 — km novo vira leitura (gráfico, ritmo e lembrete de 6 meses), não mais um campo solto na ficha
        if (n && n !== kmAtual()) {
            const { data: res, error } = await api.dbAuth.rpc('fn_veiculo_km_registrar', { p_ativo_id: st.ativo.id, p_km: n, p_data: hojeISO(), p_canal: 'app' });
            if (error) throw error;
            msgs.push(res?.mensagem || 'Km registrado.');
        }
        const garAntes = (st.ativo.dados_especificos || {}).garantia_ate || '';
        if (gar !== garAntes) {
            // lê os dados na hora: a leitura acima pode ter mudado o km do bem
            const { data: fr, error: e2 } = await api.dbAuth.from('cofre_ativos').select('dados_especificos').eq('id', st.ativo.id).maybeSingle();
            if (e2) throw e2;
            const de = { ...(fr?.dados_especificos || st.ativo.dados_especificos || {}) };
            if (gar) de.garantia_ate = gar; else delete de.garantia_ate;
            await st.ctx.salvarDados({ dados_especificos: de });
            msgs.push('Garantia salva.');
        }
        if (!msgs.length) { aviso('Nada mudou.', 'info'); if (bt) bt.disabled = false; return; }
        const { data: fr2 } = await api.dbAuth.from('cofre_ativos').select('dados_especificos').eq('id', st.ativo.id).maybeSingle();
        if (fr2?.dados_especificos) st.ativo.dados_especificos = fr2.dados_especificos;
        aviso(msgs.join(' ') + ' Gere o plano de novo para usar.', 'sucesso');
        await carregar('ler'); // traz o ritmo novo
    } catch (e) {
        if (bt) bt.disabled = false;
        const msg = g('rzMensagemDeErro') ? g('rzMensagemDeErro')(e?.message || String(e)) : (e?.message || String(e));
        aviso('Não consegui salvar: ' + msg, 'erro');
    }
}

function rodape() {
    const sh = st?.sheet; if (!sh) return;
    sh.querySelector('.rz-sh-f')?.remove();
    const d = st.dados || {};
    if (d.falta) return;
    const tem = !!d.plano, n = st.marcados.size;
    sh.insertAdjacentHTML('beforeend', `<div class="rz-sh-f">
        <button type="button" class="${tem ? 'rz-btn rz-btn-2' : 'rz-btn rz-btn-1'} rz-btn-ia" data-mi-gerar>${tem ? 'Gerar de novo' : 'Preparar com a IA'}</button>
        ${tem && d.programa_ligado ? `<button type="button" class="rz-btn rz-btn-1" data-mi-aprovar ${n ? '' : 'disabled'}>Aprovar ${n || ''} ${n === 1 ? 'item' : 'itens'}</button>` : ''}</div>`);
    sh.querySelector('[data-mi-gerar]')?.addEventListener('click', () => carregar('gerar'));
    sh.querySelector('[data-mi-aprovar]')?.addEventListener('click', aprovar);
}

async function aprovar(ev) {
    if (!st?.marcados.size) return;
    const bt = ev?.currentTarget; if (bt) bt.disabled = true;
    try {
        const r = await chamar({ acao: 'aprovar', plano_id: st.dados.plano.plano_id, itens: [...st.marcados] });
        if (!r?.ok) throw new Error(r?.mensagem || 'Não consegui aprovar.');
        aviso(r.mensagem, 'sucesso');
        await st.ctx.aoAprovar?.();
        await carregar('ler');
    } catch (e) { aviso(e?.message || String(e), 'erro'); if (bt) bt.disabled = false; }
}
