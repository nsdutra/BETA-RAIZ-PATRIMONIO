// ============================================================================
// saude-vacinas.js — Raiz Patrimônio · Vacinas da pessoa e leitura da caderneta (ramo Família, programa Saúde)
// Versão: 1.0.0 · 06/12/2026
//
// v1.0.0 (06/12/2026, sessão 20261206-2256-saude-crianca; FICHA_SAUDE_CRIANCA_C1 v1.0.0, F-SAU-C6, de acordo do Nicola 06/12 22:56)
// — criação. Usado por saude-pet.js quando o programa é o Saúde da pessoa. (1) Bloco Vacinas: tomadas, atrasadas e próximas,
// pelos itens que a caderneta criou (origem_chave vacina:<vacina>, ocorrência por dose). (2) Ler caderneta: foto ou PDF → Edge
// caderneta-vacinal-ler (consentimento na primeira vez) → tela de conferência linha a linha, com a prévia contra o Calendário
// Nacional de Vacinação refeita a cada ajuste (fn_caderneta_vacinal_aplicar com p_simular) → Aplicar grava. Mesmo jeito do
// calendário escolar: nada entra sem a pessoa conferir.
// ============================================================================
export const VERSAO = '1.0.0';
import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const db = () => api.dbAuth;
const hojeISO = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const dataBR = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '—');
const FONTE = 'Calendário Nacional de Vacinação 2026 (Ministério da Saúde)';

/** É item de vacina criado pela caderneta? */
export const ehVacina = (it) => String(it?.origem_chave || '').startsWith('vacina:');

/** Bloco Vacinas da tela de saúde. r = leitura do saude-pet (itens com origem_chave e ocorrências). */
export function blocoVacinas(r) {
    const itens = r.itens.filter(i => ehVacina(i) && i.situacao === 'ativo');
    if (!itens.length) return `<div class="rz-group rz-group-t"><span>Vacinas</span></div>
        <p class="rz-hint" style="margin:0 0 8px">Leia a caderneta: o Raiz lança as doses tomadas e mostra o que falta pelo ${esc(FONTE)}.</p>`;
    const hoje = hojeISO();
    const doses = r.ocs.filter(o => itens.some(i => i.id === o.item_controle_id) && o.status_execucao !== 'cancelado')
        .map(o => ({ ...o, it: itens.find(i => i.id === o.item_controle_id) }));
    const tomadas = doses.filter(o => o.status_execucao === 'concluido');
    const atrasadas = doses.filter(o => o.status_execucao === 'aberto' && o.data_prevista_atual < hoje);
    const proximas = doses.filter(o => o.status_execucao === 'aberto' && o.data_prevista_atual >= hoje);
    const linha = (o, st) => `<button type="button" class="rz-row" data-sv-item="${o.item_controle_id}" style="width:100%;text-align:left">
        <div class="rz-tx"><b>${esc(o.it.titulo)}</b><span>${esc(o.descricao || '')}${o.descricao ? ' · ' : ''}${st === 'warn' ? 'era para ' : ''}${dataBR(o.data_prevista_atual)}</span></div>
        <span class="rz-st rz-${st}">${st === 'warn' ? 'Atrasada' : st === 'run' ? 'A tomar' : 'Tomada'}</span></button>`;
    return `<div class="rz-group rz-group-t"><span>Vacinas</span></div>
        <div class="rz-kpis">
          <div class="rz-kpi"><small>Tomadas</small><b>${tomadas.length}</b></div>
          <div class="rz-kpi"><small>Atrasadas</small><b>${atrasadas.length}</b></div>
          <div class="rz-kpi"><small>A tomar</small><b>${proximas.length}</b></div></div>
        <div class="rz-list" style="padding:0">${atrasadas.map(o => linha(o, 'warn')).join('')}${proximas.slice(0, 3).map(o => linha(o, 'run')).join('')}</div>
        ${tomadas.length ? `<button type="button" class="rz-btn rz-btn-3" data-sv-tomadas style="margin-top:6px">Ver as ${tomadas.length} tomadas</button>` : ''}
        <p class="rz-hint" style="margin:6px 0 8px">Pelo ${esc(FONTE)}. Toque na vacina para dar baixa, reagendar ou ver o valor.</p>`;
}

/** Liga os toques do bloco Vacinas. */
export function ligarVacinas(sheet, r, ctx) {
    sheet.querySelectorAll('[data-sv-item]').forEach(b => b.addEventListener('click', () => ctx.abrirItem?.(b.dataset.svItem)));
    sheet.querySelector('[data-sv-tomadas]')?.addEventListener('click', () => {
        const itens = r.itens.filter(i => ehVacina(i));
        const tom = r.ocs.filter(o => o.status_execucao === 'concluido' && itens.some(i => i.id === o.item_controle_id))
            .sort((a, b) => a.data_prevista_atual.localeCompare(b.data_prevista_atual));
        g('abrirSheetAcoes')?.({ titulo: 'Vacinas tomadas', sub: ctx.nome, empilhar: true, acoes: tom.map(o => {
            const it = itens.find(i => i.id === o.item_controle_id);
            return { icone: 'syringe', titulo: it?.titulo || 'Vacina', codigo: 'ciclos.ver', sub: [o.descricao, dataBR(o.data_prevista_atual)].filter(Boolean).join(' · '),
                aoTocar: () => ctx.abrirItem?.(o.item_controle_id) };
        }) });
    });
}

const paraBase64 = (f) => new Promise((ok, falha) => {
    const lr = new FileReader();
    lr.onload = () => ok(String(lr.result).split(',')[1] || '');
    lr.onerror = () => falha(new Error('Não consegui abrir o arquivo.'));
    lr.readAsDataURL(f);
});

async function chamarLeitura(ctx, body) {
    const { data, error } = await db().functions.invoke('caderneta-vacinal-ler', { body: { cliente_id: ctx.clienteId, ativo_id: ctx.ativoId, ...body } });
    if (!error && data?.ok) return data;
    let j = data;
    try { j = (await error?.context?.json?.()) || data; } catch (_) { /* mantém */ }
    if (j?.precisa_consentimento) return { consentimento: j.texto };
    throw new Error(j?.erro || 'Não consegui ler a caderneta.');
}

/** Ler caderneta: escolher arquivo, ler, conferir e aplicar. */
export async function abrirLerCaderneta(ctx) {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho'); if (!abrirSheet || !cab) return;
    const sh = abrirSheet(cab('Ler caderneta', ctx.nome + ' · você confere tudo antes de entrar') + '<div class="rz-sh-b" id="sv-corpo"><p class="rz-sub">Carregando…</p></div>', { classe: 'rz-cheio' });
    const corpo = sh.querySelector('#sv-corpo');
    let doCofre = [];
    try {
        const { data } = await db().from('cofre_documentos').select('id, nome_exibicao, criado_em')
            .eq('cliente_id', ctx.clienteId).eq('subtipo_codigo', 'caderneta_vacinacao').eq('status', 'ativo').is('arquivo_descartado_em', null)
            .order('criado_em', { ascending: false }).limit(5);
        doCofre = data || [];
    } catch (_) { /* só o botão */ }
    corpo.innerHTML = `<input type="file" id="sv-arq" accept="application/pdf,image/*" style="display:none">
        <button type="button" class="rz-act" id="sv-escolher"><div class="rz-ic rz-ia"><svg data-lucide="camera"></svg></div><div>Foto ou PDF da caderneta<small>Fotografe as páginas das vacinas, com boa luz</small></div></button>
        ${doCofre.length ? '<p class="rz-sub" style="margin:14px 0 6px">Já está no Cofre</p>' + doCofre.map(d => `
        <button type="button" class="rz-act" data-sv-doc="${d.id}"><div class="rz-ic"><svg data-lucide="book-open"></svg></div><div>${esc(d.nome_exibicao || 'Caderneta')}<small>${dataBR(String(d.criado_em).slice(0, 10))}</small></div></button>`).join('') : ''}
        <div id="sv-prog"></div>`;
    icones();
    const ler = async (body, arquivo) => {
        corpo.querySelectorAll('.rz-act').forEach(b => b.style.display = 'none');
        const prog = window.rzProgressoLeitura ? window.rzProgressoLeitura({ alvo: corpo.querySelector('#sv-prog'), arquivo, passoIa: 1, tempoTipicoS: 30,
            passos: ['Enviando a caderneta', 'Raiz IA lendo as doses', 'Conferindo com o calendário', 'Pronto'] }) : { passo() {}, fim() {} };
        try {
            prog.passo(1);
            const r = await chamarLeitura(ctx, body);
            if (r.consentimento) {
                prog.fim();
                g('abrirSheetForm')?.({ titulo: 'Dados de saúde', sub: 'Uma vez por empresa', empilhar: true, rotuloSalvar: 'Autorizo',
                    corpo: `<p style="margin:0 0 8px">${esc(r.consentimento)}</p>`,
                    aoSalvar: () => { setTimeout(() => ler({ ...body, consentir: true }, arquivo), 0); } });
                corpo.querySelectorAll('.rz-act').forEach(b => b.style.display = '');
                return;
            }
            prog.passo(2); prog.fim();
            conferir(sh, ctx, r);
        } catch (e) {
            prog.fim();
            corpo.querySelectorAll('.rz-act').forEach(b => b.style.display = '');
            aviso(e.message || 'Falha na leitura.', 'erro');
        }
    };
    corpo.querySelector('#sv-escolher').addEventListener('click', () => corpo.querySelector('#sv-arq').click());
    corpo.querySelector('#sv-arq').addEventListener('change', async (ev) => {
        const f = ev.target.files?.[0]; if (!f) return;
        try { ler({ arquivo_base64: await paraBase64(f), mime_type: f.type || 'application/pdf', nome_arquivo: f.name }, f); }
        catch (e) { aviso(e.message, 'erro'); }
    });
    corpo.querySelectorAll('[data-sv-doc]').forEach(b => b.addEventListener('click', () => ler({ documento_id: b.dataset.svDoc }, null)));
}

const ROT = { tomada: ['ok', 'Tomada'], atrasada: ['warn', 'Atrasada'], falta: ['run', 'A tomar'], fora_do_prazo: ['neu', 'Passou da idade'] };

/** Tela de conferência: cada dose lida com marcar e data; a prévia contra o calendário é refeita a cada ajuste. */
function conferir(sh, ctx, r) {
    const corpo = sh.querySelector('#sv-corpo');
    const linhas = (r.linhas || []).map(l => ({ ...l, marcado: !!l.data }));
    let previa = r.previa || {}; let pedido = 0; let temporizador = null;
    const enviar = () => linhas.filter(l => l.marcado).map(({ idx, vacina, dose, data, lote, local }) => ({ idx, vacina, dose, data, lote, local }));
    const destino = (l) => {
        const ds = (previa.doses || []).filter(d => d.idx === l.idx);
        if (ds.length) return ds.map(d => `${d.vacina_nome} · ${d.dose_rotulo}`).join(' + ');
        if ((previa.fora || []).some(f => f.idx === l.idx)) return 'fora do calendário (entra em Outras vacinas)';
        if ((previa.ignoradas || []).some(f => f.idx === l.idx)) return 'corrija a data';
        return l.marcado ? '…' : 'não entra';
    };
    const desenhar = () => {
        const pend = (previa.doses || []).filter(d => d.situacao === 'atrasada' || d.situacao === 'falta');
        const prazo = (previa.doses || []).filter(d => d.situacao === 'fora_do_prazo');
        corpo.innerHTML = `
          <div class="rz-kpis">
            <div class="rz-kpi"><small>Tomadas</small><b>${previa.tomadas ?? 0}</b></div>
            <div class="rz-kpi"><small>Atrasadas</small><b>${previa.atrasadas ?? 0}</b></div>
            <div class="rz-kpi"><small>A tomar</small><b>${previa.faltam ?? 0}</b></div></div>
          ${r.nome_lido ? `<p class="rz-hint" style="margin:4px 0 8px">Nome na caderneta: ${esc(r.nome_lido)}${r.nascimento_lido ? ' · nascimento ' + dataBR(r.nascimento_lido) : ''}</p>` : ''}
          <div class="rz-group rz-group-t"><span>Doses lidas (${linhas.length})</span></div>
          <div class="rz-list" style="padding:0">${linhas.map(l => `
            <div class="rz-row" style="align-items:flex-start">
              <input type="checkbox" data-sv-m="${l.idx}" ${l.marcado ? 'checked' : ''} aria-label="Incluir ${esc(l.vacina)}" style="margin:6px 10px 0 0">
              <div class="rz-tx" style="flex:1"><b>${esc(l.vacina)}${l.dose ? ' · ' + esc(l.dose) : ''}${l.segura === false ? ' <span class="rz-st rz-warn">confira</span>' : ''}</b>
                <span>→ ${esc(destino(l))}${l.lote ? ' · lote ' + esc(l.lote) : ''}</span></div>
              <input type="date" data-sv-d="${l.idx}" value="${esc(l.data || '')}" max="${hojeISO()}" style="max-width:150px">
            </div>`).join('')}</div>
          ${pend.length ? `<div class="rz-group rz-group-t"><span>Vai ficar pendente (${pend.length})</span></div>
          <div class="rz-list" style="padding:0">${pend.map(d => `<div class="rz-row"><div class="rz-tx"><b>${esc(d.vacina_nome)} · ${esc(d.dose_rotulo)}</b><span>idade recomendada: ${dataBR(d.data_recomendada)} · até ${dataBR(d.limite)}</span></div><span class="rz-st rz-${ROT[d.situacao][0]}">${ROT[d.situacao][1]}</span></div>`).join('')}</div>` : ''}
          ${prazo.length ? `<p class="rz-hint" style="margin:8px 0">${prazo.length} dose(s) não aparecem na caderneta e já passaram da idade de reposição no SUS (${esc(prazo.map(d => d.vacina_nome + ' · ' + d.dose_rotulo).join('; '))}). Não viram pendência; confira com o pediatra.</p>` : ''}
          <p class="rz-hint" style="margin:8px 0">Pelo ${esc(previa.fonte || FONTE)}.</p>
          <div class="rz-sh-f rz-exec-acoes"><button type="button" class="rz-btn rz-btn-1" data-sv-aplicar>Aplicar</button></div>`;
        corpo.querySelectorAll('[data-sv-m]').forEach(c => c.addEventListener('change', () => { linhas.find(l => l.idx === Number(c.dataset.svM)).marcado = c.checked; refazer(); }));
        corpo.querySelectorAll('[data-sv-d]').forEach(c => c.addEventListener('change', () => { const l = linhas.find(x => x.idx === Number(c.dataset.svD)); l.data = c.value || null; if (l.data) l.marcado = true; refazer(); }));
        corpo.querySelector('[data-sv-aplicar]').addEventListener('click', aplicar);
    };
    const refazer = () => {
        clearTimeout(temporizador);
        temporizador = setTimeout(async () => {
            const meu = ++pedido;
            const { data, error } = await db().rpc('fn_caderneta_vacinal_aplicar', { p_ativo_id: ctx.ativoId, p_documento_id: r.documento_id,
                p_doses: enviar(), p_canal: 'app', p_simular: true });
            if (meu !== pedido) return;
            if (error) { aviso(error.message, 'erro'); return; }
            previa = data || {}; desenhar();
        }, 350);
    };
    const aplicar = async (ev) => {
        const bt = ev.currentTarget; bt.disabled = true;
        const { data, error } = await db().rpc('fn_caderneta_vacinal_aplicar', { p_ativo_id: ctx.ativoId, p_documento_id: r.documento_id,
            p_doses: enviar(), p_canal: 'app', p_simular: false });
        if (error) { bt.disabled = false; aviso(error.message, 'erro'); return; }
        aviso(data?.mensagem || 'Caderneta aplicada.', 'sucesso');
        g('fecharSheet')?.();
        setTimeout(() => ctx.recarregar?.(), 0);
    };
    desenhar();
}
