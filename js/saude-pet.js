// ============================================================================
// saude-pet.js — Raiz Patrimônio · Saúde da vida por ciclos de idade (ramo Família; piloto: Saúde do pet)
// Versão: 1.4.0 · 30/12/2026
//
// v1.4.0 (30/12/2026, sessão 20261230-1318-graficos-largura, demanda e1736e90; Nicola 30/12 13:18: "mais um card com letras grandes no computador")
// — a curva das medidas desenha na largura real do cartão e a letra usa --fs-graf. Versão anterior: 1.3.0.
//
// v1.3.0 (14/12/2026, sessão 20261214-2013-saude-c2; FICHA_SAUDE_C2 v1.2.0, F-C2-4b, de acordo do Nicola 14/12 20:13) — na Saúde da
// pessoa, a curva e os números do topo passam a vir do módulo saude-curva.js (curva da OMS com percentil na criança; faixas do IMC
// e da gordura no adulto e no idoso, com a fonte). O pet segue com a curva de antes. CORRIGIDO: na v1.2.0 um comentário engoliu o
// início do x0 da curva (erro de sintaxe) e a tela de Saúde não abria desde 12/12. Versão anterior: 1.2.0.
//
// v1.2.0 (12/12/2026, sessão 20261212-1110-compras, demanda e6e83aa1; de acordo do Nicola 12/12 10:33) — a curva deixa de desenhar a próxima
// medida prevista (bolinha vazia no pé do gráfico, que parecia um valor baixo) e de esticar o eixo até ela; o rodapé mostra a data da
// primeira e da última medida. A próxima data continua na linha do item (ex.: Pesagem · 19/12). Versão anterior: 1.1.0.
//
// v1.1.0 (06/12/2026, sessão 20261206-2256-saude-crianca; FICHA_SAUDE_CRIANCA_C1 v1.0.0, F-SAU-C6, de acordo do Nicola 06/12 22:56)
// — a tela serve também ao programa Saúde da pessoa: quando o programa é "saude", entra o bloco Vacinas (tomadas, atrasadas e
// a tomar, pelo Calendário Nacional) e o botão "Ler caderneta" (módulo saude-vacinas.js). Os itens de vacina ficam fora da
// lista do ciclo (são do programa, não da faixa de idade). Versão anterior: 1.0.1.
//
// v1.0.1 (06/12/2026, sessão 20261206-1445-saude-familia; pedido do Nicola 22:45) — tocar um item de medida abre a escolha entre
// Registrar e "Ver registros e dar baixa" (a ficha do item, com as ocorrências, a baixa e o valor de cada uma). Antes, o item de
// medida só abria o Registrar. Versão anterior: 1.0.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.4.0';
import * as api from './cofre-api.js';
import { blocoVacinas, ligarVacinas, abrirLerCaderneta, ehVacina } from './saude-vacinas.js'; // v1.1.0
import { montarCurva } from './saude-curva.js'; // v1.3.0
import { naLargura } from './nucleo/colunas.js'; // v1.4.0

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const db = () => api.dbAuth;

// datas como texto AAAA-MM-DD no fuso de Brasília; saída sempre no padrão Brasil
const hojeISO = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const paraData = (iso) => { const [a, m, d] = String(iso).slice(0, 10).split('-').map(Number); return new Date(a, m - 1, d); };
const dataBR = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '—');
const diaMes = (iso) => (iso ? dataBR(iso).slice(0, 5) : '—');
const diasEntre = (a, b) => Math.round((paraData(b) - paraData(a)) / 86400000);
const num = (v, casas = 2) => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: casas });
// "3,1" e "3.1" viram 3.1; "1.234,5" vira 1234.5
const lerNumero = (s) => { const t = String(s ?? '').trim().replace(/\s/g, ''); if (!t) return null;
    const n = Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); return Number.isFinite(n) ? n : null; };

function idadeTexto(nasc, ate = hojeISO()) {
    if (!nasc) return '';
    const d = diasEntre(nasc, ate);
    if (d < 120) return `${Math.floor(d / 7)} semanas`;
    const a = paraData(nasc), b = paraData(ate);
    let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--;
    return m < 24 ? `${m} meses` : `${Math.floor(m / 12)} anos`;
}

let ctx = null; // { apId, ativoId, clienteId, nome, nasc, cfg, podeGerir, abrirItem, verLista, recarregar }

async function ler() {
    const [cs, its, cat] = await Promise.all([
        db().from('ciclos').select('id, nome, situacao, inicio, fim_previsto, fim, variante, resultado').eq('ativo_programa_id', ctx.apId).order('inicio'),
        db().from('cofre_itens_controle').select('id, titulo, subtipo_id, ciclo_id, situacao, ativo, recorrente, frequencia_intervalo, frequencia_unidade, data_fim, origem_chave')
            .eq('ativo_programa_id', ctx.apId),
        db().from('ativo_tipos_campos').select('escopo_codigo, chave, label, tipo_dado, destino, unidade, casas, obrigatorio, opcoes, ajuda, ordem')
            .eq('entidade', 'ocorrencia').eq('ativo', true).order('ordem'),
    ]);
    if (cs.error || its.error) { aviso('Não consegui ler o programa: ' + (cs.error || its.error).message, 'erro'); return null; }
    const itens = its.data || [];
    const subIds = [...new Set(itens.map(i => i.subtipo_id).filter(Boolean))];
    const { data: subs } = subIds.length ? await db().from('cofre_controle_subtipos').select('id, codigo').in('id', subIds) : { data: [] };
    const codSub = new Map((subs || []).map(s => [s.id, s.codigo]));
    itens.forEach(i => { i._sub = codSub.get(i.subtipo_id) || null; });
    const campos = new Map();
    (cat.data || []).forEach(c => { if (!campos.has(c.escopo_codigo)) campos.set(c.escopo_codigo, []); campos.get(c.escopo_codigo).push(c); });
    let ocs = [];
    if (itens.length) {
        const { data, error } = await db().from('cofre_ocorrencias_controle')
            .select('id, item_controle_id, data_prevista_atual, status_execucao, quantidade, unidade, medidas, descricao')
            .in('item_controle_id', itens.map(i => i.id)).order('data_prevista_atual');
        if (error) { aviso('Não consegui ler os registros: ' + error.message, 'erro'); return null; }
        ocs = data || [];
    }
    const ciclos = cs.data || [];
    const atual = ciclos.find(c => !c.variante && c.situacao !== 'fechado') || null;
    const paralelos = ciclos.filter(c => c.variante && c.situacao !== 'fechado');
    return { ciclos, atual, paralelos, itens, ocs, campos };
}

// medidas da vida em todos os ciclos: ocorrências concluídas com quantidade, do item que tem medida principal no catálogo
function serie(r) {
    const comMedida = new Set(r.itens.filter(i => (r.campos.get(i._sub) || []).some(c => c.destino === 'coluna:quantidade')).map(i => i.id));
    return r.ocs.filter(o => comMedida.has(o.item_controle_id) && o.quantidade != null && o.status_execucao === 'concluido')
        .sort((a, b) => a.data_prevista_atual.localeCompare(b.data_prevista_atual));
}

function curvaSvg(pts, futuros, unidade) {
    if (!pts.length) return '<p class="rz-hint">Nenhuma medida ainda. Toque em Registrar.</p>';
    return naLargura((W) => {
    const H = 170, L = 34, R = 10, T = 16, B = 24;
    const xs = pts.map(p => p.d), x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 7); // v1.2.0 — sem as previstas no eixo · v1.3.0 — comentário que engolia o x0 corrigido
    const vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs), pad = Math.max((hi - lo) * 0.25, hi * 0.08, 0.1);
    const y0 = Math.max(0, lo - pad), y1 = hi + pad;
    const x = (d) => L + (d - x0) / (x1 - x0) * (W - L - R), y = (v) => H - B - (v - y0) / (y1 - y0) * (H - T - B);
    const ticks = [0, 1, 2, 3].map(k => y0 + (y1 - y0) * k / 3);
    let s = ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e4dfe7"/><text x="${L - 5}" y="${y(v) + 3}" style="font-size:var(--fs-graf,10.5px)" text-anchor="end" fill="#6b726e">${num(v, 1)}</text>`).join('');
    s += `<polyline points="${pts.map(p => `${x(p.d)},${y(p.v)}`).join(' ')}" fill="none" stroke="#4f3b5c" stroke-width="2.5"/>`;
    s += pts.map(p => `<circle cx="${x(p.d)}" cy="${y(p.v)}" r="4" fill="#4f3b5c"/>`).join('');
    const ult = pts[pts.length - 1];
    s += `<text x="${x(ult.d)}" y="${y(ult.v) - 8}" style="font-size:var(--fs-graf,10.5px)" text-anchor="middle" fill="#4f3b5c" font-weight="700">${num(ult.v)}</text>`;
    void futuros; // v1.2.0 — a próxima medida prevista não entra na curva
    s += `<text x="${L}" y="${H - 6}" style="font-size:var(--fs-graf,10.5px)" fill="#6b726e">${esc(pts[0].rot)}</text><text x="${W - R}" y="${H - 6}" style="font-size:var(--fs-graf,10.5px)" text-anchor="end" fill="#6b726e">${pts.length > 1 ? esc(ult.rot) + ' · ' : ''}${esc(unidade || '')}</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Curva das medidas">${s}</svg>`;
    }, 340);
}

function linhaItem(r, it) {
    const ocs = r.ocs.filter(o => o.item_controle_id === it.id);
    const feita = [...ocs].reverse().find(o => o.status_execucao === 'concluido');
    const prox = ocs.find(o => o.status_execucao === 'aberto');
    const temCampos = (r.campos.get(it._sub) || []).length > 0;
    const hoje = hojeISO();
    const st = prox && prox.data_prevista_atual < hoje ? ['warn', 'Atrasado'] : prox ? ['run', diaMes(prox.data_prevista_atual)] : ['neu', 'Sem próxima'];
    const ultimo = feita ? (feita.quantidade != null ? `${num(feita.quantidade)} ${esc(feita.unidade || '')} em ${diaMes(feita.data_prevista_atual)}` : 'feito em ' + diaMes(feita.data_prevista_atual)) : 'nenhum registro';
    const freq = it.recorrente && it.frequencia_intervalo ? `a cada ${it.frequencia_intervalo} ${({ dia: 'dia(s)', semana: it.frequencia_intervalo > 1 ? 'semanas' : 'semana', mes: it.frequencia_intervalo > 1 ? 'meses' : 'mês', ano: 'ano' })[it.frequencia_unidade] || ''}` : '';
    return `<button type="button" class="rz-row" data-sp-item="${it.id}" data-sp-medida="${temCampos ? 1 : 0}" style="width:100%;text-align:left">
        <div class="rz-tx"><b>${esc(it.titulo)}</b><span>${esc([freq, 'último: ' + ultimo].filter(Boolean).join(' · '))}</span></div>
        <span class="rz-st rz-${st[0]}">${esc(st[1])}</span></button>`;
}

export async function abrirSaudePet(o) {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho'); if (!abrirSheet || !cab) return;
    const P = o.d?.programa || {};
    if (!ctx || ctx.apId !== o.apId) {
        const { data: ap, error } = await db().from('ativo_programas').select('id, ativo_id, cliente_id').eq('id', o.apId).maybeSingle();
        if (error || !ap) { aviso('Não consegui abrir o programa.', 'erro'); return; }
        const { data: at } = await db().from('cofre_ativos').select('nome_exibicao, dados_especificos').eq('id', ap.ativo_id).maybeSingle();
        ctx = { apId: ap.id, ativoId: ap.ativo_id, clienteId: ap.cliente_id, nome: at?.nome_exibicao || '', nasc: at?.dados_especificos?.data_nascimento || null };
    }
    Object.assign(ctx, { cfg: P.ciclo_config || {}, nomePrograma: P.nome || 'Saúde', rotulo: P.ciclo_rotulo || 'Ciclo', pessoa: P.codigo === 'saude', // v1.1.0
        podeGerir: o.d?.pode_gerir !== false && P.situacao !== 'pausado', abrirItem: o.abrirItem, verLista: o.verLista, recarregar: () => abrirSaudePet(o) });
    const r = await ler(); if (!r) return;

    const s = serie(r), ult = s[s.length - 1], ant = s[s.length - 2];
    const unidade = ult?.unidade || '';
    const kpis = `<div class="rz-kpis">
        <div class="rz-kpi"><small>Última medida</small><b>${ult ? num(ult.quantidade) + ' ' + esc(unidade) : '—'}</b></div>
        <div class="rz-kpi"><small>Variação</small><b>${ult && ant ? (ult.quantidade - ant.quantidade >= 0 ? '+' : '') + num(ult.quantidade - ant.quantidade) + ' em ' + diasEntre(ant.data_prevista_atual, ult.data_prevista_atual) + ' dias' : '—'}</b></div>
        <div class="rz-kpi"><small>Idade</small><b>${esc(idadeTexto(ctx.nasc) || '—')}</b></div></div>`;

    const base = s.length ? paraData(s[0].data_prevista_atual) : new Date();
    const dia = (iso) => (paraData(iso) - base) / 86400000;
    const itensAtual = r.atual ? r.itens.filter(i => i.ciclo_id === r.atual.id && i.situacao === 'ativo' && !ehVacina(i)) : [];
    const futuros = r.ocs.filter(o => o.status_execucao === 'aberto' && itensAtual.some(i => i.id === o.item_controle_id && (r.campos.get(i._sub) || []).length))
        .slice(0, 3).map(o => dia(o.data_prevista_atual));
    const curva = curvaSvg(s.map(p => ({ d: dia(p.data_prevista_atual), v: Number(p.quantidade), rot: dataBR(p.data_prevista_atual) })), futuros, unidade);

    const cicloAtual = r.atual ? `<div class="rz-group rz-group-t"><span>${esc(r.atual.nome)}</span></div>
        <p class="rz-hint" style="margin:0 0 8px">${dataBR(r.atual.inicio)} → ${r.atual.fim_previsto ? dataBR(r.atual.fim_previsto) : 'sem fim'} · abre e fecha pela idade</p>
        <div class="rz-list" style="padding:0">${itensAtual.map(i => linhaItem(r, i)).join('') || '<p class="rz-hint">Nenhum item neste ciclo.</p>'}</div>`
        : `<p class="rz-hint">${ctx.nasc ? 'Nenhum ciclo aberto.' : 'Informe a data de nascimento na ficha para o Raiz abrir o ciclo certo pela idade.'}</p>`;

    const paralelos = r.paralelos.map(c => {
        const its = r.itens.filter(i => i.ciclo_id === c.id && i.situacao === 'ativo');
        return `<div class="rz-group rz-group-t"><span>${esc(c.nome)}</span></div>
            <p class="rz-hint" style="margin:0 0 8px">${dataBR(c.inicio)} → ${dataBR(c.fim_previsto)}</p>
            <div class="rz-list" style="padding:0">${its.map(i => linhaItem(r, i)).join('')}</div>`;
    }).join('');

    // ciclos: fechados (com resumo), o atual e os que vêm pela idade
    const faixas = ctx.cfg.ciclos_vida || [];
    const linhasCiclos = [];
    r.ciclos.filter(c => !c.variante && c.situacao === 'fechado').forEach(c => {
        const res = c.resultado || {};
        const resumo = res.medida_inicio != null ? `${num(res.medida_inicio)} → ${num(res.medida_fim)} ${esc(res.unidade || '')}` : 'fechado';
        linhasCiclos.push(`<div class="rz-row"><div class="rz-tx"><b>${esc(c.nome)}</b><span>${dataBR(c.inicio)} a ${dataBR(c.fim)} · ${resumo}</span></div><span class="rz-st rz-neu">Fechado</span></div>`);
    });
    if (r.atual) linhasCiclos.push(`<div class="rz-row"><div class="rz-tx"><b>${esc(r.atual.nome)}</b><span>${dataBR(r.atual.inicio)} → ${r.atual.fim_previsto ? dataBR(r.atual.fim_previsto) : 'sem fim'}</span></div><span class="rz-st rz-run">Atual</span></div>`);
    if (ctx.nasc) {
        let prev = 0; const iAtual = r.atual ? faixas.findIndex(f => f.nome === r.atual.nome) : -1;
        faixas.forEach((f, i) => {
            const ini = new Date(paraData(ctx.nasc)); ini.setMonth(ini.getMonth() + prev);
            if (i > iAtual && iAtual >= 0) linhasCiclos.push(`<div class="rz-row"><div class="rz-tx"><b>${esc(f.nome)}</b><span>abre em ${ini.toLocaleDateString('pt-BR')}</span></div><span class="rz-st rz-neu">Planejado</span></div>`);
            prev = f.ate_meses || prev;
        });
    }

    const variantes = (ctx.cfg.variantes || []).filter(v => !r.paralelos.some(c => c.variante === v.codigo));
    const corpo = `<div class="rz-sh-b">${ctx.pessoa ? '' : kpis}
        <div style="padding:8px 0 12px" data-sp-curva>${ctx.pessoa ? '' : curva}</div>
        ${cicloAtual}${paralelos}${ctx.pessoa ? blocoVacinas(r) : ''}
        <div class="rz-group rz-group-t"><span>Ciclos</span></div><div class="rz-list" style="padding:0">${linhasCiclos.join('')}</div></div>`;
    const sheet = abrirSheet(cab(ctx.nomePrograma, ctx.nome) + corpo
        + `<div class="rz-sh-f rz-exec-acoes">`
        + (ctx.podeGerir && r.atual ? '<button type="button" class="rz-btn rz-btn-1" data-sp-registrar>Registrar</button>' : '')
        + (ctx.podeGerir && ctx.pessoa ? '<button type="button" class="rz-btn rz-btn-2" data-sp-caderneta>Ler caderneta</button>' : '') // v1.1.0
        + (ctx.podeGerir && !r.atual && ctx.nasc ? `<button type="button" class="rz-btn rz-btn-1" data-sp-abrir>Abrir ${esc(ctx.rotulo)}</button>` : '')
        + (ctx.podeGerir ? variantes.map(v => `<button type="button" class="rz-btn rz-btn-2" data-sp-var="${esc(v.codigo)}">Iniciar ${esc(v.nome.toLowerCase())}</button>`).join('') : '')
        + '<button type="button" class="rz-btn rz-btn-3" data-sp-mais>Mais</button></div>');
    icones();
    if (ctx.pessoa) montarCurva(sheet.querySelector('[data-sp-curva]'), ctx); // v1.3.0
    if (ctx.pessoa) { ligarVacinas(sheet, r, ctx); sheet.querySelector('[data-sp-caderneta]')?.addEventListener('click', () => abrirLerCaderneta(ctx)); } // v1.1.0

    sheet.querySelectorAll('[data-sp-item]').forEach(b => b.addEventListener('click', () => {
        const it = r.itens.find(i => i.id === b.dataset.spItem);
        if (b.dataset.spMedida !== '1' || !ctx.podeGerir) { ctx.abrirItem?.(it.id); return; }
        g('abrirSheetAcoes')?.({ titulo: it.titulo, sub: ctx.nome, empilhar: true, acoes: [
            { icone: 'plus', titulo: 'Registrar', codigo: 'familia.saude.registrar', sub: 'Nova medida', aoTocar: () => folhaRegistrar(r, it) },
            { icone: 'list', titulo: 'Ver registros', codigo: 'ciclos.ver', sub: 'Baixa e valor de cada um', aoTocar: () => ctx.abrirItem?.(it.id) },
        ] });
    }));
    sheet.querySelector('[data-sp-registrar]')?.addEventListener('click', () => {
        const medida = itensAtual.find(i => (r.campos.get(i._sub) || []).length);
        if (!medida) { aviso('Este ciclo não tem item de medida.', 'info'); return; }
        folhaRegistrar(r, medida);
    });
    sheet.querySelector('[data-sp-abrir]')?.addEventListener('click', async () => {
        const { data, error } = await db().rpc('fn_execucao_abrir', { p_ativo_programa_id: ctx.apId, p_canal: 'app' });
        if (error) { aviso(error.message, 'erro'); return; }
        aviso(data?.mensagem || 'Ciclo aberto.', 'sucesso'); ctx.recarregar();
    });
    sheet.querySelectorAll('[data-sp-var]').forEach(b => b.addEventListener('click', () => folhaVariante(b.dataset.spVar)));
    sheet.querySelector('[data-sp-mais]')?.addEventListener('click', () => g('abrirSheetAcoes')?.({ titulo: ctx.nomePrograma, sub: ctx.nome, empilhar: true, acoes: [
        ...(ctx.verLista ? [{ icone: 'list', titulo: 'Ver itens do programa', codigo: 'ciclos.ver', sub: 'Todos os itens em lista', aoTocar: ctx.verLista }] : []),
    ] }));
}

/** Formulário da medida montado pelo catálogo único (destino coluna:/medidas:). */
function folhaRegistrar(r, it) {
    const campos = r.campos.get(it._sub) || [];
    const hoje = hojeISO();
    const input = (c) => {
        const id = 'sp-' + c.chave, op = c.opcoes || {}, req = c.obrigatorio ? ' *' : '';
        const rot = esc(c.label) + (c.unidade ? ` (${esc(c.unidade)})` : '') + req;
        if (c.tipo_dado === 'date') return `<div class="rz-f"><label for="${id}">${rot}</label><input type="date" id="${id}" value="${hoje}" max="${op.max === 'hoje' ? hoje : ''}"></div>`;
        if (c.tipo_dado === 'number') return `<div class="rz-f"><label for="${id}">${rot}</label><input type="text" inputmode="decimal" id="${id}" autocomplete="off">${c.ajuda ? `<small class="rz-hint">${esc(c.ajuda)}</small>` : ''}</div>`;
        return `<div class="rz-f"><label for="${id}">${rot}</label><input type="text" id="${id}" maxlength="200"></div>`;
    };
    g('abrirSheetForm')?.({ titulo: 'Registrar · ' + it.titulo, sub: ctx.nome, empilhar: true, rotuloSalvar: 'Salvar',
        corpo: campos.map(input).join(''),
        aoSalvar: async (el) => {
            const args = { p_item_id: it.id, p_data: null, p_quantidade: null, p_medidas: {}, p_descricao: null, p_canal: 'app' };
            for (const c of campos) {
                const v = el.querySelector('#sp-' + c.chave)?.value ?? '';
                const [onde, nome] = String(c.destino || '').split(':');
                if (c.tipo_dado === 'number') {
                    const n = lerNumero(v);
                    if (v.trim() && n === null) { aviso(`${c.label}: use só números (ex.: 3,1).`, 'erro'); return false; }
                    if (onde === 'coluna' && nome === 'quantidade') args.p_quantidade = n; else if (onde === 'medidas' && n !== null) args.p_medidas[nome] = n;
                } else if (onde === 'coluna' && nome === 'data_prevista_atual') args.p_data = v || null;
                else if (onde === 'coluna' && nome === 'descricao') args.p_descricao = v.trim() || null;
            }
            if (!Object.keys(args.p_medidas).length) args.p_medidas = null;
            const { data, error } = await db().rpc('fn_registro_lancar', args);
            if (error) { aviso(error.message, 'erro'); return false; }
            const varTxt = data?.variacao != null ? ` (${data.variacao >= 0 ? '+' : ''}${num(data.variacao)} ${data.unidade || ''})` : '';
            aviso((data?.mensagem || 'Registrado.') + varTxt, 'sucesso');
            setTimeout(() => ctx.recarregar(), 0); // depois que o formulário fecha
        } });
}

/** Ciclo opcional em paralelo (ex.: Adestramento): nome e fim do pacote. */
function folhaVariante(codigo) {
    const v = (ctx.cfg.variantes || []).find(x => x.codigo === codigo); if (!v) return;
    const hoje = hojeISO(), fim = (() => { const d = paraData(hoje); d.setDate(d.getDate() + 60); return d.toISOString().slice(0, 10); })();
    g('abrirSheetForm')?.({ titulo: 'Iniciar ' + v.nome.toLowerCase(), sub: ctx.nome, empilhar: true, rotuloSalvar: 'Iniciar',
        corpo: `<div class="rz-f"><label for="sp-ini">Começa em</label><input type="date" id="sp-ini" value="${hoje}"></div>
            <div class="rz-f"><label for="sp-fim">Termina em</label><input type="date" id="sp-fim" value="${fim}"></div>
            ${v.descricao ? `<p class="rz-hint">${esc(v.descricao)}</p>` : ''}`,
        aoSalvar: async (el) => {
            const ini = el.querySelector('#sp-ini').value, ate = el.querySelector('#sp-fim').value;
            if (!ini || !ate) { aviso('Informe as datas.', 'erro'); return false; }
            const { data, error } = await db().rpc('fn_execucao_abrir', { p_ativo_programa_id: ctx.apId, p_variante: codigo, p_nome: v.nome,
                p_inicio: ini, p_fim_previsto: ate, p_canal: 'app' });
            if (error) { aviso(error.message, 'erro'); return false; }
            aviso(data?.mensagem || v.nome + ' iniciado.', 'sucesso');
            setTimeout(() => ctx.recarregar(), 0);
        } });
}
