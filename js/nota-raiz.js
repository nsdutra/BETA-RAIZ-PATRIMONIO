// =====================================================================
// RAIZ PATRIMÔNIO — js/nota-raiz.js
// VERSÃO: Beta v1.0.1 (10/12/2026 — Nota da gestão por ramo, O que fazer e Uso do plano)
// LINHAS: (ver versoes.json)
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.0.1) (10/12/2026, mesma sessão) — ação que não muda a nota não mostra "+0".
// NOVIDADES (Beta v1.0.0) (10/12/2026, sessão 20261210-2010-nota-raiz, demanda 8e626ec7; FICHA_NOTA_RAIZ_RAMOS_RAIZ v1.1.0 e
//   PROTOTIPO_NOTA_RAIZ_RAMOS_RAIZ v1.0.0, de acordo do Nicola 10/12 20:43, D5–D8 até 22:21) — o card Norte da Minha gestão
//   sai do index.html e passa a mostrar a nota geral (média dos ramos com peso pelos ativos), a nota de cada ramo, as 3 ações
//   que mais sobem a nota e o resumo do Uso do plano. "Ver a nota completa" abre a nota em 3 abas: Ramos (áreas e marcos de
//   cada ramo), O que fazer (até 5 ações por ramo, com o caminho) e Uso do plano (cotas, uso das funcionalidades em 90 dias e
//   o que está no plano e ainda não foi usado). Tudo vem de uma chamada só: fn_saude_patrimonio v2.
// -----------------------------------------------------------------
export const VERSAO = '1.0.1';

const g = n => (typeof window[n] === 'function' ? window[n] : null);
const esc = v => (g('rzEsc') ? window.rzEsc(v) : String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const icones = () => { if (g('rzIcones')) window.rzIcones(); else if (window.lucide) window.lucide.createIcons(); };
const corDe = p => ({ 'Boa': 'var(--success)', 'Atenção': 'var(--warning)', 'Crítica': 'var(--danger)' }[p] || 'var(--sage)');
const palavraDe = v => (v == null ? 'Comece' : v >= 80 ? 'Boa' : v >= 50 ? 'Atenção' : 'Crítica');
const barra = v => (v >= 80 ? '' : v >= 50 ? 'rz-warn' : 'rz-bad');
const AREA_ROTULO = { financeiro: 'Financeiro', mensal: 'Recebimentos', contratos: 'Contratos', cofre: 'Ativos e Cofre', cofre_documentos: 'Documentos',
    relatorios: 'Relatórios', fiscal: 'Fiscal', comercial: 'Comercial', agenda: 'Agenda', conciliacao: 'Conciliação', partes: 'Partes',
    pessoas: 'Pessoas', imoveis: 'Imóveis', investimentos: 'Investimentos', repasses: 'Repasses', saidas: 'Despesas', entradas: 'Entradas',
    minutas: 'Minutas', vitrine: 'Vitrine', empresa: 'Empresa', cadastro: 'Cadastro', tributos_custos: 'Tributos e custos', ia_whatsapp: 'Robô' };

let _sd = null;      // último retorno da fn_saude_patrimonio
let _lente = 'tudo'; // ramo da lente do Hoje

// Anel da nota (mesmas classes do Norte de antes: .rz-anel, .rz-anel-f, .rz-anel-v)
function anel(nota, palavra) {
    const C = 2 * Math.PI * 34;
    const off = nota == null ? C : C * (1 - Math.max(0, Math.min(100, nota)) / 100);
    return `<svg class="rz-anel" viewBox="0 0 84 84" role="img" aria-label="${nota == null ? 'Sem nota ainda' : 'Nota ' + nota + ' de 100'}">
        <circle class="rz-anel-f" cx="42" cy="42" r="34"></circle>
        <circle class="rz-anel-v" cx="42" cy="42" r="34" style="stroke:${corDe(palavra)};stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${off.toFixed(1)}"></circle>
        <text x="42" y="49" text-anchor="middle">${nota == null ? '—' : nota}</text></svg>`;
}

const ramosComBase = sd => (Array.isArray(sd?.ramos) ? sd.ramos : []).filter(r => r.peso > 0 && r.nota != null);
const tagHtml = t => (t ? ` <span class="rz-tag">${esc(t)}</span>` : '');
const pesoTotal = sd => ramosComBase(sd).reduce((s, r) => s + r.peso, 0) || 1;

function linhaRamo(r, sd) {
    const pct = Math.round(r.peso / pesoTotal(sd) * 100);
    return `<button type="button" class="rz-rr" data-nra-ramo="${esc(r.codigo)}">
        <span class="rz-rr-pt" style="background:var(--ramo-cor-${esc(r.codigo)}, var(--sage))"></span>
        <span class="rz-rr-nm">${esc(r.nome)}${tagHtml(r.tag)}<small>${r.peso} ${esc(r.unidade)} · peso ${pct}%</small></span>
        <span class="rz-rr-vl" style="color:${corDe(r.palavra)}">${r.nota}</span>
        <span class="rz-rr-bars"><span><i style="width:${r.nota}%;background:${corDe(r.palavra)}"></i></span></span>
    </button>`;
}

function linhaAcao(a, sd, comRamo) {
    const r = (sd.ramos || []).find(x => x.codigo === a.ramo);
    const ic = a.severidade === 'critico' ? 'bad' : a.severidade === 'atencao' ? 'warn' : 'neu';
    const icone = a.severidade === 'critico' ? 'alarm-clock' : a.severidade === 'atencao' ? 'clock' : 'circle-dot';
    return `<div class="rz-row rz-link" role="button" tabindex="0" data-nra-acao="${esc(a.ramo)}|${esc(a.tipo_alerta)}">
        <div class="rz-ic ${ic}"><svg data-lucide="${icone}"></svg></div>
        <div class="rz-tx"><b>${esc(a.titulo)} · ${a.n}</b><span>${esc(a.acao)}</span>${a.ganho ? `<span>Ganha: ${esc(a.ganho)}</span>` : ''}${comRamo && r ? `<span>${esc(r.nome)}</span>` : ''}</div>
        ${a.pontos_ramo > 0 ? `<span class="rz-st rz-ok">+${a.pontos_ramo}</span>` : ''}
        <svg data-lucide="chevron-right" class="rz-chev"></svg>
    </div>`;
}

function linhaCota(c) {
    const pct = c.pct == null ? 0 : c.pct;
    const cls = pct >= 100 ? 'rz-bad' : (c.aviso || pct >= 80) ? 'rz-warn' : '';
    const fmt = v => (c.tipo === 'bytes' ? (v >= 1024 ? (v / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' GB' : v + ' MB') : Number(v).toLocaleString('pt-BR'));
    const quando = c.tipo === 'mensal' ? ' no mês' : '';
    return `<div class="rz-row rz-uso"><div class="rz-tx"><b>${esc(c.rotulo)}</b><span>${fmt(c.usado)} de ${fmt(c.limite)}${quando} · ${pct}%</span>
        <div class="rz-uso-bar"><i class="${cls}" style="width:${Math.max(2, Math.min(100, pct))}%"></i></div>
        ${cls && c.tipo === 'mensal' ? '<span>Perto do limite: ao chegar no fim, para até o mês que vem.</span>' : ''}</div></div>`;
}

// ---------- card da Minha gestão ----------
export function desenharNota(el, sd, opcoes = {}) {
    if (!el) return;
    _sd = sd || _sd; _lente = opcoes.ramo || 'tudo';
    try { g('rzCacheGravar')?.('nota_raiz', _sd); } catch (_) { /* sem armazenamento */ }
    if (!_sd) { el.innerHTML = ''; return; }
    const ramos = ramosComBase(_sd);
    const naLente = _lente !== 'tudo' ? ramos.find(r => r.codigo === _lente) : null;
    if (_lente !== 'tudo' && !naLente) { el.innerHTML = ''; return; } // ramo sem base na lente: sem nota
    const nota = naLente ? naLente.nota : _sd.nota;
    const palavra = naLente ? naLente.palavra : (_sd.palavra || palavraDe(nota));
    const acoes = (_sd.acoes || []).filter(a => !naLente || a.ramo === naLente.codigo);
    const top = acoes.slice().sort((a, b) => b.pontos_geral - a.pontos_geral || b.pontos_ramo - a.pontos_ramo).slice(0, 3);
    const sub = nota == null ? 'Cadastre o primeiro ativo para ver a nota.'
        : naLente ? `Nota de ${esc(naLente.nome)} · média das áreas do ramo`
        : ramos.length > 1 ? `Média dos ${ramos.length} ramos, com peso pelo número de ativos` : 'Nota da gestão da carteira';
    const prim = top[0];
    const custo = prim && prim.severidade !== 'informativo' ? `<p class="rz-desc">Resolva primeiro: ${esc(prim.titulo.toLowerCase())} (${prim.n}).${prim.ganho ? ' ' + esc(prim.ganho) + '.' : ''}</p>` : '';
    const vol = _sd.volumetria || {};
    const cotaTopo = (vol.cotas || []).slice().sort((a, b) => (b.pct || 0) - (a.pct || 0))[0];
    const ad = vol.adocao || {};
    const uso = (cotaTopo || ad.liberadas) ? `<h3 class="rz-plain-title">Uso do plano</h3><div class="rz-card rz-list">
        ${cotaTopo ? linhaCota(cotaTopo) : ''}
        ${ad.liberadas ? `<div class="rz-row rz-uso"><div class="rz-tx"><b>Funcionalidades em uso</b><span>${ad.usadas_90d} de ${ad.liberadas} nos últimos 90 dias</span>
            <div class="rz-uso-bar"><i style="width:${Math.max(2, Math.round(ad.usadas_90d / ad.liberadas * 100))}%"></i></div></div></div>` : ''}
        <div class="rz-row rz-link" role="button" tabindex="0" data-nra-abrir="uso"><div class="rz-tx"><b>Ver uso do plano</b></div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>
        </div>` : '';
    el.innerHTML = `<h3 class="rz-plain-title">Nota da gestão</h3>
        <div class="rz-card">
            <div class="rz-norte rz-link" role="button" tabindex="0" data-nra-abrir="ramos">${anel(nota, palavra)}
                <div class="rz-norte-tx"><b style="color:${corDe(palavra)}">${esc(palavra)}${nota == null ? '' : ` · ${nota} de 100`}</b><small>${sub}</small></div>
            </div>
            ${custo}
            ${!naLente && ramos.length > 1 ? `<div class="rz-ck">${ramos.map(r => linhaRamo(r, _sd)).join('')}</div>` : ''}
        </div>
        ${top.length ? `<h3 class="rz-plain-title">O que fazer primeiro</h3><div class="rz-card rz-list">${top.map(a => linhaAcao(a, _sd, !naLente && ramos.length > 1)).join('')}
            <div class="rz-row rz-link" role="button" tabindex="0" data-nra-abrir="fazer"><div class="rz-tx"><b>Ver as ${acoes.length} ações</b></div><svg data-lucide="chevron-right" class="rz-chev"></svg></div></div>` : ''}
        ${_lente === 'tudo' ? uso : ''}`;
    ligar(el, null);
    icones();
}

// ---------- tela completa (sheet) ----------
let _aba = 'ramos', _filtro = 'todos';

export function abrirNota(aba = 'ramos', ramo = 'todos') {
    if (!_sd) return;
    _aba = aba; _filtro = ramo || 'todos';
    const sheet = g('abrirSheet')?.(corpoSheet(), { classe: 'rz-cheio' });
    if (sheet) { ligar(sheet, sheet); icones(); }
}

function corpoSheet() {
    const sd = _sd, ramos = ramosComBase(sd);
    const nAcoes = (sd.acoes || []).length;
    const cab = g('rzSheetCabecalho') ? window.rzSheetCabecalho('Nota da gestão', sd.nota == null ? '' : `${sd.nota} de 100 · ${sd.palavra}`)
        : `<div class="rz-sh-h"><h3>Nota da gestão</h3></div>`;
    const abas = [['ramos', 'Ramos'], ['fazer', `O que fazer${nAcoes ? ` <span class="rz-n rz-warn">${nAcoes}</span>` : ''}`], ['uso', 'Uso do plano']];
    const chips = `<div class="rz-chips" role="tablist">${abas.map(([k, t]) => `<button type="button" role="tab" class="rz-chip${_aba === k ? ' rz-on' : ''}" aria-selected="${_aba === k}" data-nra-aba="${k}">${t}</button>`).join('')}</div>`;
    const filtro = _aba === 'uso' || ramos.length < 2 ? '' : `<div class="rz-chips">${[{ codigo: 'todos', nome: 'Todos' }].concat(ramos).map(r =>
        `<button type="button" class="rz-chip${_filtro === r.codigo ? ' rz-on' : ''}" data-nra-filtro="${esc(r.codigo)}">${esc(r.nome)}</button>`).join('')}</div>`;
    const corpo = _aba === 'ramos' ? painelRamos() : _aba === 'fazer' ? painelFazer() : painelUso();
    return `${cab}<div class="rz-sh-b" data-nra-corpo>${chips}${filtro}${corpo}</div>`;
}

function painelRamos() {
    const sd = _sd, ramos = ramosComBase(sd).filter(r => _filtro === 'todos' || r.codigo === _filtro);
    if (!ramos.length) return `<p class="rz-desc">Cadastre o primeiro ativo para ver a nota.</p>`;
    let h = '';
    if (_filtro === 'todos' && ramosComBase(sd).length > 1) {
        const formula = ramosComBase(sd).map(r => `${esc(r.nome)} ${r.nota} × ${r.peso}`).join(' + ');
        h += `<div class="rz-card"><div class="rz-norte">${anel(sd.nota, sd.palavra)}<div class="rz-norte-tx"><b style="color:${corDe(sd.palavra)}">${esc(sd.palavra)}</b><small>${formula} ÷ ${pesoTotal(sd)} ativos</small></div></div></div>`;
    }
    h += ramos.map(r => `<div class="rz-group rz-group-t"><span>${esc(r.nome)}${tagHtml(r.tag)}</span><span style="color:${corDe(r.palavra)}">${r.nota}</span></div>
        <div class="rz-card rz-list">
            ${(r.areas || []).map(a => `<div class="rz-row rz-uso"><div class="rz-tx"><b>${esc(a.rotulo)}</b>
                <span>${a.pendencias ? `${a.pendencias} ${a.pendencias === 1 ? 'pendência' : 'pendências'}` : 'Em dia'} · ${a.nota}</span>
                <div class="rz-uso-bar"><i class="${barra(a.nota)}" style="width:${Math.max(2, a.nota)}%"></i></div></div></div>`).join('')}
        </div>
        <div class="rz-card"><div class="rz-marcos">${(r.marcos || []).map(m => `<div class="${m.feito ? 'rz-feito' : ''}"><svg data-lucide="${m.feito ? 'check-circle-2' : 'circle'}"></svg><span>${esc(m.rotulo)}</span></div>`).join('')}</div></div>`).join('');
    h += `<p class="rz-desc">Ramos em teste ou cortesia entram na nota. Cada área cai pela proporção de itens com pendência, não pela quantidade.</p>`;
    return h;
}

function painelFazer() {
    const sd = _sd;
    const lst = (sd.acoes || []).filter(a => _filtro === 'todos' || a.ramo === _filtro);
    if (!lst.length) return `<p class="rz-desc">Nada pedindo ação agora. O Raiz confere de novo todo dia.</p>`;
    const tot = lst.reduce((s, a) => s + (a.pontos_ramo || 0), 0);
    let h = `<div class="rz-card"><div class="rz-ck-kpis"><div><small>Ações</small><b>${lst.length}</b></div><div><small>Pontos a recuperar</small><b>+${tot}</b></div></div>
        <p class="rz-desc">Em ordem do que mais sobe a nota do ramo. Toque para ver o caminho.</p></div>`;
    ramosComBase(sd).filter(r => lst.some(a => a.ramo === r.codigo)).forEach(r => {
        h += `<div class="rz-group rz-group-t"><span>${esc(r.nome)}</span><span>nota ${r.nota}</span></div>
            <div class="rz-card rz-list">${lst.filter(a => a.ramo === r.codigo).map(a => linhaAcao(a, sd, false)).join('')}</div>`;
    });
    return h;
}

function painelUso() {
    const v = _sd.volumetria || {}, ad = v.adocao || {};
    let h = '';
    if ((v.cotas || []).length) h += `<div class="rz-group"><span>Cotas do plano</span></div><div class="rz-card rz-list">${v.cotas.map(linhaCota).join('')}</div>`;
    if ((ad.por_area || []).length) {
        h += `<div class="rz-group rz-group-t"><span>Funcionalidades em uso · 90 dias</span><span>${ad.usadas_90d} de ${ad.liberadas}</span></div><div class="rz-card rz-list">`
            + ad.por_area.map(a => `<div class="rz-row rz-uso"><div class="rz-tx"><b>${esc(AREA_ROTULO[a.area] || (a.area.charAt(0).toUpperCase() + a.area.slice(1)).replace(/_/g, ' '))}</b>
                <span>${a.usadas} de ${a.liberadas}</span><div class="rz-uso-bar"><i style="width:${Math.max(2, Math.round(a.usadas / Math.max(a.liberadas, 1) * 100))}%"></i></div></div></div>`).join('')
            + `</div><p class="rz-desc">Uso e adoção não entram na nota: estão aqui para você ver o que já está no plano.</p>`;
    }
    if ((v.nao_usadas || []).length) {
        h += `<div class="rz-group"><span>Está no seu plano e você ainda não usou</span></div><div class="rz-card rz-list">`
            + v.nao_usadas.map(n => `<div class="rz-row rz-link" role="button" tabindex="0" data-nra-guia="${esc(n.codigo)}"><div class="rz-ic"><svg data-lucide="sparkles"></svg></div>
                <div class="rz-tx"><b>${esc(n.rotulo)}</b>${n.ganho ? `<span>${esc(n.ganho)}</span>` : ''}</div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>`).join('')
            + `</div>`;
    }
    return h || `<p class="rz-desc">Sem dados de uso do plano agora.</p>`;
}

function redesenhar(sheet) {
    const novo = document.createElement('div'); novo.innerHTML = corpoSheet();
    const velho = sheet.querySelector('[data-nra-corpo]'), corpo = novo.querySelector('[data-nra-corpo]');
    if (velho && corpo) { velho.replaceWith(corpo); ligar(corpo, sheet); icones(); }
}

// ---------- ação: caminho até onde se resolve ----------
function abrirAcao(chave) {
    const [ramo, tipo] = chave.split('|');
    const a = (_sd.acoes || []).find(x => x.ramo === ramo && x.tipo_alerta === tipo); if (!a) return;
    const r = (_sd.ramos || []).find(x => x.codigo === ramo);
    const nova = r ? Math.min(100, r.nota + (a.pontos_ramo || 0)) : null;
    const html = `${g('rzSheetCabecalho') ? window.rzSheetCabecalho(a.titulo, `${a.n} ${a.n === 1 ? 'pendência' : 'pendências'}`) : `<div class="rz-sh-h"><h3>${esc(a.titulo)}</h3></div>`}
        <div class="rz-sh-b"><p class="rz-desc">${esc(a.acao)}</p>
            <div class="rz-kv">
                ${a.ganho ? `<div class="rz-full"><small>Ganha</small><b>${esc(a.ganho)}</b></div>` : ''}
                ${r ? `<div><small>Nota de ${esc(r.nome)}</small><b>${r.nota} → ${nova}</b></div>` : ''}
                ${_sd.nota != null ? `<div><small>Nota geral</small><b>${_sd.nota} → ${Math.min(100, _sd.nota + (a.pontos_geral || 0))}</b></div>` : ''}
            </div></div>
        <div class="rz-sh-f rz-sh-f-1"><button type="button" class="rz-btn rz-btn-1" data-nra-ir>Resolver agora</button></div>`;
    const s = g('abrirSheet')?.(html, { empilhar: true });
    s?.querySelector('[data-nra-ir]')?.addEventListener('click', () => irPara(a));
    icones();
}

// Rotas sem entidade vão direto; as que pedem um registro abrem Alertas no assunto, onde cada um se trata.
function irPara(a) {
    const fechar = g('fecharSheet'); if (fechar) { fechar(); fechar(); }
    const tab = id => g('switchTab')?.(id);
    const rolar = id => setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
    switch (a.destino_rota) {
        case 'financeiro/atrasados': return tab('tab-inadimplencia');
        case 'financeiro/conciliacao': return tab('tab-conciliacao');
        case 'financeiro/importar-fatura': tab('tab-mensal'); return setTimeout(() => g('financeiroImportarFatura')?.(), 300);
        case 'relatorios/resultados': return tab('tab-relatorios');
        case 'empresa/fiscal': return tab('tab-fiscal');
        case 'financeiro/fiscal': return g('abrirFiscalCompetencia')?.(null);
        case 'ativos/configuracao-inicial': return g('abrirConfiguracaoInicial')?.();
        case 'empresa/pix': tab('tab-minha-empresa'); return rolar('cme-pix-card');
        case 'empresa/rotinas': tab('tab-minha-empresa'); return rolar('cme-rotinas-card');
        default: {
            (g('irParaAbaRodape') || g('switchTab'))?.('tab-alertas');
            const dom = (a.tipo_alerta || '').startsWith('cartao_') ? 'financeiro' : null;
            setTimeout(() => g('filtrarAlertas')?.(a.dominio || dom || 'todos'), 250);
        }
    }
}

function ligar(raiz, sheet) {
    raiz.querySelectorAll('[data-nra-abrir]').forEach(b => b.addEventListener('click', () => abrirNota(b.dataset.nraAbrir)));
    raiz.querySelectorAll('[data-nra-ramo]').forEach(b => b.addEventListener('click', () => abrirNota('ramos', b.dataset.nraRamo)));
    raiz.querySelectorAll('[data-nra-acao]').forEach(b => b.addEventListener('click', () => abrirAcao(b.dataset.nraAcao)));
    raiz.querySelectorAll('[data-nra-guia]').forEach(b => b.addEventListener('click', () => g('rzAbrirGuiaFuncionalidade')?.(b.dataset.nraGuia)));
    raiz.querySelectorAll('[role="button"][tabindex]').forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } }));
    if (!sheet) return;
    raiz.querySelectorAll('[data-nra-aba]').forEach(b => b.addEventListener('click', () => { _aba = b.dataset.nraAba; redesenhar(sheet); }));
    raiz.querySelectorAll('[data-nra-filtro]').forEach(b => b.addEventListener('click', () => { _filtro = b.dataset.nraFiltro; redesenhar(sheet); }));
}
