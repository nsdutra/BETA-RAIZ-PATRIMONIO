// ============================================================================
// minhas-empresas.js — Raiz Patrimônio · Minhas Empresas (todas as empresas da pessoa somadas, só consulta)
// Versão: 1.2.0 · 30/12/2026
//
// v1.2.0 (30/12/2026, sessão 20261230-1330-trocar-empresa, demanda b990d486; Nicola 30/12 13:26) — Trocar, no menu das iniciais, abre aqui mesmo a lista das empresas da
// pessoa, com Minhas Empresas no topo (trocarEmpresa); a jornada de entrada não muda e o master segue na tela de escolha. Minhas Empresas
// abre por cima da empresa atual, sem recarregar. A troca fica no log da empresa em que se entrou (empresa.trocar). Versão anterior: 1.1.0.
//
// v1.1.0 (30/12/2026, sessão 20261230-0000-comunicacoes-empresas, demanda b990d486; FICHA_COMUNICACOES_MINHAS_EMPRESAS_RAIZ v1.1.0, de acordo
// do Nicola 30/12 00:19) — tela Comunicações do robô, no menu das iniciais: de quais empresas e de quais alertas o robô avisa. Vale para o
// login, soma com a configuração de cada empresa e não muda o app. Regra no banco (fn_minhas_empresas_avisos e _definir); o master não tem.
//
// v1.0.1 (26/12/2026, sessão 20261226-1916-lista-empresas, demanda b990d486; Nicola 26/12 19:16) — o card da entrada cabe numa linha e não
// depende mais da busca de empresas, que saiu da tela. Versão anterior: 1.0.0.
//
// v1.0.0 (25/12/2026, sessão 20261225-0826-conglomerado, demanda b990d486; FICHA_CONGLOMERADO_RAIZ v2.3.0 e
// PLANO_EXECUCAO_CONGLOMERADO_E1_RAIZ v1.1.0, de acordo do Nicola 25/12 23:03) — criação. Quem acessa mais de uma empresa ganha um card na
// escolha da empresa que abre os mesmos cinco botões do app somando todas. As contas são do banco (fn_minhas_empresas_resumo e
// fn_minhas_empresas_agenda); aqui só se desenha. Nada é gravado: tocar em algo entra na empresa, na mesma tela.
// Desde a 1.1.0 a única gravação é a escolha dos avisos do robô.
// Carregado pelo index.html em mostrarSelecaoEmpresa; se falhar, a escolha da empresa segue como sempre foi.
// ============================================================================
export const VERSAO = '1.2.0';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n) => `<svg data-lucide="${esc(n)}"></svg>`;
const db = () => dbAuth;
const num = (v) => Number(v || 0);
const inteiro = (v) => (num(v) < 0 ? '− ' : '') + formatarMoedaBR(Math.abs(num(v)), { semCentavos: true });
const curto = (v) => {
    const a = Math.abs(num(v)), s = num(v) < 0 ? '− ' : '';
    if (a >= 999500) return s + 'R$\u00a0' + (a / 1e6).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + '\u00a0mi';
    return s + (a >= 1000 ? 'R$\u00a0' + Math.round(a / 1000).toLocaleString('pt-BR') + '\u00a0mil' : 'R$\u00a0' + Math.round(a));
};
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const MES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const PERFIL = { master: 'Master', admin: 'Administrador', operador: 'Operador', consulta: 'Consulta' };
const CORES = ['--sprout', '--ramo-cor-imoveis', '--brass-deep', '--ramo-cor-familia', '--ramo-cor-investimentos', '--ramo-cor-pecuaria', '--ramo-cor-varejo', '--ramo-cor-outros', '--ramo-cor-agro', '--ramo-cor-comercial'];
const ABAS = [['hoje', 'layout-dashboard', 'Hoje', 'tab-geral'], ['patrimonio', 'boxes', 'Patrimônio', 'tab-ativos'], ['ia', 'sparkles', 'Raiz IA', null], ['agenda', 'calendar-days', 'Agenda', 'tab-alertas'], ['financeiro', 'wallet', 'Financeiro', 'tab-resumo']];
const VOLTA = 'raiz_me_volta', IR = 'raiz_ir', CHEGADA = 'raiz_ir_info';
const MIN = 2, MAX = 10;

let linhas = [], master = false, ramosCat = [];
let est = null;            // { tela, aba, visao, ramo, filtro, ids, alvo, hub, termo, marcadas }
let guarda = {}, usuarios = null;
let dentro = false;      // aberto por cima de uma empresa já carregada: entrar em outra recarrega o app

const nomeDe = (p) => p?.clientes?.nome_empresa || 'Empresa';
const linhaDe = (id) => linhas.find(p => p.cliente_id === id);
const sigla = (n) => String(n).split(/\s+/).filter(w => w.length > 2).slice(0, 2).map(w => w[0]).join('').toUpperCase() || String(n).slice(0, 2).toUpperCase();
const ramoDe = (c) => ramosCat.find(r => r.codigo === c) || { codigo: c, nome: c === 'geral' ? 'Geral' : c, icone: 'layers' };
const chave = () => RZ_CACHE_PREFIXO + 'minhas_empresas_' + (rzDonoCache() || 'x');
function lembradas() {
    try {
        const v = JSON.parse(localStorage.getItem(chave()) || 'null');
        const ok = Array.isArray(v) ? v.filter(linhaDe) : [];
        return ok.length >= MIN ? ok.slice(0, MAX) : null;
    } catch (_) { return null; }
}
function lembrar(ids) { try { ids ? localStorage.setItem(chave(), JSON.stringify(ids)) : localStorage.removeItem(chave()); } catch (_) { /* sem armazenamento: vale só agora */ } }

// ---------------------------------------------------------------- entrada: o card na escolha da empresa
export function montar(pessoaRows) {
    linhas = Array.isArray(pessoaRows) ? pessoaRows : [];
    if (new Set(linhas.map(p => p.cliente_id)).size < MIN) return;
    master = linhas.some(p => p.perfil === 'master');
    const antes = document.getElementById('aviso-erro-licencas-selecao');
    if (!antes) return;
    estilo();
    document.getElementById('me-entrada')?.remove();
    const d = document.createElement('div');
    d.id = 'me-entrada';
    d.innerHTML = `<div class="rz-esc-grupo">Todas juntas</div><button type="button" class="rz-row rz-link"><div class="rz-ic">${ic('layers')}</div>
        <div class="rz-tx"><b>${master ? 'Empresas juntas' : 'Minhas Empresas'}</b><span>${master ? 'Escolha as empresas ou um usuário' : `${plural(linhas.length, 'empresa somada', 'empresas somadas')} numa tela só`}</span></div>${ic('chevron-right')}</button>`;
    d.querySelector('button').addEventListener('click', () => abrir());
    antes.before(d);
    rzIcones();
    voltarDeUmaEmpresa();
}

// Quem entrou numa empresa por aqui e tocou em Trocar empresa volta para cá, não para a lista.
function voltarDeUmaEmpresa() {
    let v = null;
    try { v = JSON.parse(sessionStorage.getItem(VOLTA) || 'null'); sessionStorage.removeItem(VOLTA); } catch (_) { /* segue na lista */ }
    if (!v || new URLSearchParams(location.search).has('ir')) return;
    abrir(v);
}

// ---------------------------------------------------------------- trocar de empresa, já dentro de uma (menu das iniciais)
export function trocarEmpresa(pessoaRows) {
    linhas = pessoaRows.slice().sort((a, b) => nomeDe(a).localeCompare(nomeDe(b), 'pt-BR'));
    master = false; dentro = true;
    estilo();
    const atual = CLIENTE_ID_SUPABASE;
    folha('Trocar', `Você está em ${nomeDe(linhaDe(atual))}`, `<div class="rz-card rz-list"><button type="button" class="rz-row rz-link" data-f="juntas"><div class="rz-ic">${ic('layers')}</div><div class="rz-tx"><b>Minhas Empresas</b><span>${plural(linhas.length, 'empresa somada', 'empresas somadas')} numa tela só</span></div>${ic('chevron-right')}</button></div>
        ${listaEmpresas(linhas.map(p => p.cliente_id), atual)}`, (f) => {
        fecharSheet();
        if (f === 'juntas') { registrarLog('minhas_empresas.abrir', { origem: 'trocar' }); abrir(); }
        else if (f !== atual) { try { sessionStorage.removeItem(VOLTA); } catch (_) { /* segue */ } recarregarEm(f, 'tab-geral', 'trocar'); }
    });
}
// O app guarda muita coisa da empresa em memória: trocar recarrega, e o index entra direto na escolhida (raiz_ir), sem a lista.
function recarregarEm(id, tab, origem, comIa) {
    try { sessionStorage.setItem(IR, id); sessionStorage.setItem(CHEGADA, JSON.stringify({ origem, ia: !!comIa })); } catch (_) { /* sem armazenamento: cai na escolha da empresa */ }
    location.replace(location.pathname + (tab === 'tab-geral' ? '' : '?ir=' + tab));
}
// Chamado pelo index ao entrar direto. O registro fica só na empresa de destino: a de origem não fica sabendo de qual outra se trata.
export function chegou() {
    let i = {};
    try { i = JSON.parse(sessionStorage.getItem(CHEGADA) || '{}'); sessionStorage.removeItem(CHEGADA); } catch (_) { /* sem detalhe */ }
    registrarLog('empresa.trocar', { origem: i.origem || 'trocar' });
    if (i.ia) window.addEventListener('raiz:hoje-pronto', () => setTimeout(() => abrirSheetRaizIA(), 300), { once: true });
}

function abrir(v = {}) {
    guarda = {};
    est = { tela: master && !v.alvo && !v.ids ? 'escolher' : 'grupo', aba: v.aba || 'hoje', visao: v.visao || 'total', ramo: v.ramo || null, filtro: null,
        ids: v.ids || (master ? null : lembradas()), alvo: v.alvo || null, hub: 'empresas', termo: '', marcadas: lembradas() || [] };
    if (!document.getElementById('me-tela')) {
        const o = document.createElement('div');
        o.id = 'me-tela';
        o.setAttribute('role', 'region');
        o.setAttribute('aria-label', 'Todas as empresas juntas');
        o.addEventListener('click', aoTocar);
        o.addEventListener('input', aoDigitar);
        o.addEventListener('change', aoMudar);
        document.body.appendChild(o);
        try { history.pushState({ rzMe: 1 }, ''); } catch (_) { /* sem histórico: só o botão da tela volta */ }
        window.addEventListener('popstate', aoVoltar, true);
    }
    carregarCatalogo();
    if (est.alvo) registrarVisita(est.alvo.pessoa_id); else pintar();
}

function fechar() {
    document.getElementById('me-tela')?.remove();
    window.removeEventListener('popstate', aoVoltar, true);
    est = null; guarda = {};
}

// O voltar do celular: fecha o sheet, depois volta ao Hoje, depois à escolha.
function aoVoltar(e) {
    if (!est) return;
    e.stopImmediatePropagation();
    const refaz = () => { try { history.pushState({ rzMe: 1 }, ''); } catch (_) { /* segue */ } };
    if (document.getElementById('rz-veil')?.classList.contains('rz-on')) { fecharSheet(); refaz(); return; }
    if (est.tela === 'avisos') { est.tela = 'grupo'; pintar(); refaz(); return; }
    if (est.tela === 'grupo' && est.aba !== 'hoje') { est.aba = 'hoje'; pintar(); refaz(); return; }
    if (est.tela === 'grupo' && master) { est.tela = 'escolher'; est.alvo = null; pintar(); refaz(); return; }
    fechar();
}

async function carregarCatalogo() {
    ramosCat = Array.isArray(RZ_RAMOS) ? RZ_RAMOS.slice() : [];
    try {
        const { data } = await db().from('ativo_ramos').select('codigo, nome, icone, ordem').order('ordem');
        if (Array.isArray(data) && data.length) { ramosCat = data; if (est?.tela === 'grupo') pintar(); }
    } catch (_) { /* fica o catálogo do app */ }
}

// ---------------------------------------------------------------- dados
const alvoArgs = () => ({ p_cliente_ids: est.alvo ? null : est.ids, p_usuario_pessoa_id: est.alvo?.pessoa_id || null, p_ramo: est.ramo });
const chaveDe = (qual) => [qual, qual === 'agenda' ? '' : est.visao, est.ramo || '', est.alvo?.pessoa_id || '', (est.ids || []).join()].join('|');
const dado = (qual) => guarda[chaveDe(qual)];

async function buscar(qual) {
    const k = chaveDe(qual);
    if (guarda[k]) return;
    const meu = est;
    guarda[k] = { carregando: true };
    let r;
    try {
        const args = qual === 'agenda' ? { ...alvoArgs(), p_dias: 30 } : { ...alvoArgs(), p_visao: est.visao };
        const { data, error } = await db().rpc(qual === 'agenda' ? 'fn_minhas_empresas_agenda' : 'fn_minhas_empresas_resumo', args);
        if (error) throw error;
        r = data;
    } catch (e) {
        console.warn('[minhas-empresas]', qual, e?.message);
        r = { ok: false, motivo: 'erro' };
    }
    if (est !== meu) return;      // a pessoa saiu ou reabriu enquanto carregava
    guarda[k] = r;
    if (qual === 'resumo' && r.ok && !est.ramo) est.ramos = [...new Set((r.empresas || []).flatMap(e => e.ramos || []))];
    if (est.tela === 'grupo') pintar();
}

// ---------------------------------------------------------------- desenho
const titulo = () => est.alvo ? `Empresas de ${est.alvo.nome.split(/\s+/)[0]}` : master ? 'Empresas escolhidas' : 'Minhas Empresas';
const parteDe = () => est.alvo ? `Parte de ${est.alvo.nome.split(/\s+/)[0]}` : 'Minha parte';
const temParte = () => !master || !!est.alvo;
const seta = () => ic('chevron-right');
const icEmpresa = (nome, cor) => `<div class="rz-ic me-sig"${cor ? ` style="--me-cor:var(${cor})"` : ''}>${esc(sigla(nome))}</div>`;
const vazio = (t) => `<div class="rz-card"><p class="rz-desc">${t}</p></div>`;

function pintar() {
    const o = document.getElementById('me-tela');
    if (!o || !est) return;
    const k = [est.tela, est.aba, est.hub].join(), y = o.dataset.k === k ? (o.querySelector('.me-corpo')?.scrollTop || 0) : 0;
    o.innerHTML = { escolher: telaEscolher, avisos: telaAvisos }[est.tela]?.() ?? telaGrupo();
    o.dataset.k = k;
    const c = o.querySelector('.me-corpo'); if (c && y) c.scrollTop = y;
    rzIcones();
}

function telaGrupo() {
    const r = dado('resumo'), a = dado('agenda');
    if (!r) buscar('resumo').catch(() => {});
    // A agenda é a parte mais demorada: entra depois dos números, sem segurar a tela.
    if (!a && r && !r.carregando && r.ok) buscar('agenda').catch(() => {});
    const n = r?.ok ? r.somadas : (est.ids || linhas).length, atr = a?.ok ? a.atrasados : 0;
    const eu = (linhas[0]?.nome || '').trim().split(/\s+/), ini = ((eu[0]?.[0] || '') + (eu.length > 1 ? eu[eu.length - 1][0] : '')).toUpperCase();
    const corpo = { hoje: abaHoje, patrimonio: abaPatrimonio, agenda: abaAgenda, financeiro: abaFinanceiro }[est.aba];
    return `<header class="rz-hdr">
        <button type="button" class="rz-brand me-nm" data-me="trocar" aria-label="${esc(titulo())}. Trocar"><h1><span>${esc(titulo())}</span>${ic('chevron-down')}</h1><small>${plural(n, 'empresa', 'empresas')} · ${master ? 'master, só consulta' : 'só consulta'}</small></button>
        <button type="button" class="rz-lente" data-me="ramo" aria-label="Ramo: ${esc(est.ramo ? ramoDe(est.ramo).nome : 'todo o patrimônio')}"${est.ramo ? ` style="--ramo-acc:var(--ramo-cor-${esc(est.ramo)},var(--sprout))"` : ''}>${ic(est.ramo ? ramoDe(est.ramo).icone : 'layers')}</button>
        <button type="button" class="rz-avatar" data-me="menu" aria-label="Menu">${esc(ini)}</button></header>
      <main class="me-corpo"><div class="me-larg">${r?.ok || !r || r.carregando ? corpo(r, a) : falhou(r)}</div></main>
      <nav class="rz-nav" aria-label="Navegação">${ABAS.map(([c, i, t]) => `<button type="button" data-me="aba" data-v="${c}" class="${c === est.aba ? 'rz-on' : ''}"${c === est.aba ? ' aria-current="page"' : ''}>${ic(i)}${t}${c === 'agenda' && atr ? `<span class="rz-b" aria-label="${atr} em atraso">${atr}</span>` : ''}</button>`).join('')}</nav>`;
}

function falhou(r) {
    const t = r.motivo === 'mais_de_dez' ? `Dá para somar até ${MAX} empresas por vez. Escolha quais entram.`
        : r.motivo === 'menos_de_duas' ? 'É preciso ter pelo menos duas empresas na soma.' : 'Não consegui carregar os números agora.';
    const esc2 = r.motivo === 'mais_de_dez' || r.motivo === 'menos_de_duas';
    return `<div class="rz-card"><p class="rz-desc">${t}</p><button type="button" class="rz-btn rz-btn-1 me-cheio" data-me="${esc2 ? 'quais' : 'denovo'}">${esc2 ? 'Escolher empresas' : 'Tentar de novo'}</button></div>`;
}

const seg = () => !temParte() ? '' : `<div class="rz-seg" role="tablist">${[['total', 'Total das empresas'], ['minha_parte', parteDe()]].map(([v, t]) =>
    `<button type="button" role="tab" data-me="visao" data-v="${v}" aria-selected="${est.visao === v}" class="${est.visao === v ? 'rz-on' : ''}">${esc(t)}</button>`).join('')}</div>`;
const esperando = (r) => !r || r.carregando;
const vistas = (r) => r.empresas.filter(e => e.pode_ver);
const semAcesso = (r) => r.empresas.filter(e => !e.pode_ver).map(e => `<p class="me-nota">${esc(e.nome)}: seu perfil não vê os números desta empresa.</p>`).join('');
const cor = (r, id) => CORES[Math.max(0, r.empresas.findIndex(e => e.cliente_id === id)) % CORES.length];
const doRamo = (e) => !est.ramo || (e.ramos || []).includes(est.ramo);

function abaHoje(r, a) {
    if (esperando(r)) return seg() + rzSkeleton('cards', 3);
    const t = r.total, es = vistas(r), tot = num(t.patrimonio), rs = Object.entries(t.ramos || {}).filter(([c, v]) => num(v) > 0 && (!est.ramo || c === est.ramo)).sort((x, y) => y[1] - x[1]);
    const mx = Math.max(1, ...es.map(e => Math.abs(num(e.numeros.resultado))));
    const dono = est.alvo ? `só o que é de ${esc(est.alvo.nome.split(/\s+/)[0])} em cada bem` : 'só o que é seu em cada bem';
    const parte = est.visao === 'minha_parte';
    return `${seg()}<section class="rz-card me-her"><small>Patrimônio${est.ramo ? ' · ' + esc(ramoDe(est.ramo).nome) : ''}</small><b>${inteiro(tot)}</b><small>${plural(es.length, 'empresa', 'empresas')} · ${parte ? dono : 'soma de 100% de cada uma'}</small>
        ${parte ? '<button type="button" data-me="conta">Como a parte é calculada</button>' : ''}</section>
      <section class="rz-card"><h3 class="me-h">Por empresa</h3>${tot > 0 ? `<div class="me-pil" aria-hidden="true">${es.filter(e => num(e.numeros.patrimonio) > 0).map(e => `<i style="flex:${num(e.numeros.patrimonio)};background:var(${cor(r, e.cliente_id)})"></i>`).join('')}</div>` : ''}
        ${es.map(e => `<button type="button" class="me-lg" data-me="entrar" data-v="${esc(e.cliente_id)}"><i style="background:var(${cor(r, e.cliente_id)})"></i><span>${esc(e.nome)}</span><b>${num(e.numeros.patrimonio) ? curto(e.numeros.patrimonio) : '–'}</b><small>${tot > 0 && num(e.numeros.patrimonio) ? Math.round(num(e.numeros.patrimonio) / tot * 100) + '%' : ''}</small></button>`).join('')}${semAcesso(r)}</section>
      ${!est.ramo && rs.length > 1 ? `<section class="rz-card"><h3 class="me-h">Por ramo</h3>${rs.map(([c, v]) => barra(ramoDe(c).nome, curto(v), num(v) / num(rs[0][1]), `--ramo-cor-${c}`)).join('')}</section>` : ''}
      <section class="rz-card"><h3 class="me-h">Resultado do ano <small>${esc(r.ano)}</small></h3>${tres(t.entrou, t.saiu, t.resultado)}
        <p class="me-nota">${esc(r.ano - 1)}, ano inteiro: ${curto(t.resultado_anterior)}</p>
        ${es.filter(doRamo).map(e => barra(e.nome, curto(e.numeros.resultado), Math.max(0, num(e.numeros.resultado)) / mx, cor(r, e.cliente_id))).join('')}</section>
      ${cardAgenda(a)}`;
}
const barra = (n, v, p, c) => `<div class="me-br"><div><span>${esc(n)}</span><b>${v}</b></div><div class="me-tri"><i style="width:${Math.round(Math.min(1, p) * 100)}%;background:var(${esc(c)},var(--sprout))"></i></div></div>`;
const tres = (e, s, r) => `<div class="me-k3"><div><small>Entrou</small><b>${curto(e)}</b></div><div><small>Saiu</small><b>${curto(s)}</b></div><div><small>Resultado</small><b class="${num(r) < 0 ? 'me-neg' : 'me-pos'}">${curto(r)}</b></div></div>`;

function cardAgenda(a) {
    if (esperando(a)) return `<section class="rz-card"><h3 class="me-h">Agenda</h3>${rzSkeleton('linhas', 2)}</section>`;
    if (!a.ok) return '<section class="rz-card"><h3 class="me-h">Agenda</h3><p class="rz-desc">Não consegui carregar a agenda agora.</p><button type="button" class="rz-btn rz-btn-2 me-cheio" data-me="denovo">Tentar de novo</button></section>';
    if (!a.total) return '<section class="rz-card"><h3 class="me-h">Agenda</h3><p class="rz-desc">Nada atrasado nem para os próximos 30 dias.</p></section>';
    return `<section class="rz-card"><h3 class="me-h">Agenda <small>${plural(a.total, 'compromisso', 'compromissos')}</small></h3>${a.itens.slice(0, 3).map(compromisso).join('')}
        <button type="button" class="rz-btn rz-btn-2 me-cheio" data-me="aba" data-v="agenda">Ver a agenda${a.atrasados ? ` · ${a.atrasados} em atraso` : ''}</button></section>`;
}
const quando = (d) => d < 0 ? `há ${plural(-d, 'dia', 'dias')}` : d === 0 ? 'hoje' : d === 1 ? 'amanhã' : `em ${d} dias`;
const compromisso = (i) => `<button type="button" class="rz-row rz-link me-ev" data-me="entrar" data-v="${esc(i.cliente_id)}" data-aba="tab-alertas"><div class="me-dia${i.atrasado ? ' me-atr' : ''}">${esc(String(i.data).slice(8, 10) + '/' + String(i.data).slice(5, 7))}</div>
    <div class="rz-tx"><b>${esc(i.titulo)}</b><span><em class="${i.atrasado ? 'me-neg' : ''}">${quando(i.dias)}</em> · ${esc(i.empresa)}${i.bem && !String(i.titulo).includes(i.bem) ? ' · ' + esc(i.bem) : ''}</span></div>${seta()}</button>`;

function abaAgenda(r, a) {
    if (esperando(r) || esperando(a)) return rzSkeleton('lista', 6);
    if (!a.ok) return falhou(a);
    if (est.filtro && !a.por_empresa[est.filtro]) est.filtro = null;
    const itens = a.itens.filter(i => !est.filtro || i.cliente_id === est.filtro), atr = itens.filter(i => i.atrasado), prox = itens.filter(i => !i.atrasado);
    const grupo = (t, l) => l.length ? `<h3 class="me-g">${t} · ${l.length}</h3><div class="rz-card rz-list">${l.map(compromisso).join('')}</div>` : '';
    return `<div class="rz-chips">${[[null, 'Todas'], ...vistas(r).map(e => [e.cliente_id, e.nome])].map(([id, n]) => `<button type="button" class="rz-chip${est.filtro === id ? ' rz-on' : ''}" data-me="filtro" data-v="${esc(id || '')}" aria-pressed="${est.filtro === id}">${esc(n)}</button>`).join('')}</div>
      ${itens.length ? grupo('Em atraso', atr) + grupo('Próximos 30 dias', prox) : vazio('Nada atrasado nem para os próximos 30 dias.')}
      ${a.total > a.itens.length ? `<p class="me-nota">Mostrando os ${a.itens.length} mais próximos de ${a.total}.</p>` : ''}<p class="me-nota">Tocar abre a agenda da empresa. É lá que se paga, adia ou conclui.</p>`;
}

function abaPatrimonio(r) {
    if (esperando(r)) return seg() + rzSkeleton('cards', 3);
    const es = vistas(r).filter(doRamo);
    return seg() + (es.map(e => {
        const rs = Object.entries(e.numeros.ramos || {}).filter(([c, v]) => num(v) > 0 && (!est.ramo || c === est.ramo)).sort((x, y) => y[1] - x[1]);
        const sub = !e.bens ? 'sem bens cadastrados' : !temParte() ? plural(e.bens, 'bem', 'bens') : e.bens_meus ? `${est.alvo ? 'dono' : 'você é dono'} em ${e.bens_meus} de ${plural(e.bens, 'bem', 'bens')}` : `nenhum dos ${e.bens} bens no ${est.alvo ? 'nome dessa pessoa' : 'seu nome'}`;
        return `<section class="rz-card me-emp"><button type="button" class="rz-row rz-link" data-me="entrar" data-v="${esc(e.cliente_id)}">${icEmpresa(e.nome, cor(r, e.cliente_id))}<div class="rz-tx me-solto"><b>${esc(e.nome)}</b><span>${sub}</span></div><div class="rz-rt"><b>${num(e.numeros.patrimonio) ? curto(e.numeros.patrimonio) : '–'}</b></div>${seta()}</button>
            ${rs.length > 1 ? rs.map(([c, v]) => `<div class="me-lg"><i style="background:var(--ramo-cor-${esc(c)},var(--sage))"></i><span>${esc(ramoDe(c).nome)}</span><b>${curto(v)}</b><small></small></div>`).join('') : ''}</section>`;
    }).join('') || vazio('Nenhuma empresa da soma tem bens deste ramo.')) + semAcesso(r) + '<p class="me-nota">Tocar numa empresa abre os bens dela.</p>';
}

function abaFinanceiro(r, a) {
    if (esperando(r)) return seg() + rzSkeleton('cards', 2);
    const t = r.total, h = new Date(), es = vistas(r).filter(doRamo);
    return `${seg()}<section class="rz-card"><h3 class="me-h">${MES[h.getMonth()]} de ${h.getFullYear()}${est.ramo ? ' · ' + esc(ramoDe(est.ramo).nome) : ''} <small>mês atual</small></h3>${tres(t.mes_entrou, t.mes_saiu, num(t.mes_entrou) - num(t.mes_saiu))}</section>
      <div class="rz-card rz-list">${es.map(e => {
        const n = e.numeros, atr = a?.ok ? num(a.por_empresa[e.cliente_id]?.atrasados) : 0;
        return `<button type="button" class="rz-row rz-link" data-me="entrar" data-v="${esc(e.cliente_id)}">${icEmpresa(e.nome, cor(r, e.cliente_id))}<div class="rz-tx me-solto"><b>${esc(e.nome)}</b><span>entrou ${curto(n.mes_entrou)} · saiu ${curto(n.mes_saiu)}</span>${atr ? `<span class="me-neg">${atr} em atraso na agenda</span>` : ''}</div><div class="rz-rt"><b>${curto(num(n.mes_entrou) - num(n.mes_saiu))}</b></div>${seta()}</button>`;
    }).join('') || '<p class="rz-desc">Nenhuma empresa da soma tem este ramo.</p>'}</div>${semAcesso(r)}<p class="me-nota">Só o que já foi pago ou recebido. Tocar numa empresa abre o Financeiro dela: é lá que se lança, baixa e concilia.</p>`;
}

// ---------------------------------------------------------------- master: escolher empresas ou um usuário
function telaEscolher() {
    const t = est.termo.toLowerCase(), l = linhas.slice().sort((a, b) => nomeDe(a).localeCompare(nomeDe(b), 'pt-BR')).filter(p => nomeDe(p).toLowerCase().includes(t)), m = est.marcadas;
    if (est.hub === 'usuarios' && !usuarios) carregarUsuarios();
    return `<header class="rz-hdr"><button type="button" class="me-volta" data-me="fechar" aria-label="Voltar">${ic('chevron-left')}</button><div class="rz-brand"><h1>Empresas juntas</h1><small>Só para master</small></div></header>
      <main class="me-corpo"><div class="me-larg"><div class="rz-seg" role="tablist">${[['empresas', 'Escolher empresas'], ['usuarios', 'De um usuário']].map(([v, n]) => `<button type="button" role="tab" data-me="hub" data-v="${v}" aria-selected="${est.hub === v}" class="${est.hub === v ? 'rz-on' : ''}">${n}</button>`).join('')}</div>
      ${est.hub === 'empresas' ? `<label class="rz-search rz-search-in">${ic('search')}<input type="search" id="me-busca" class="rz-raw" placeholder="Buscar empresa" aria-label="Buscar empresa" autocomplete="off" value="${esc(est.termo)}"></label>
        <div class="rz-card rz-list">${l.map(p => marcavel(p, m.includes(p.cliente_id))).join('') || '<p class="rz-desc">Nenhuma empresa com esse nome.</p>'}</div>`
        : !usuarios ? rzSkeleton('lista', 3) : usuarios.erro ? '<div class="rz-card"><p class="rz-desc">Não consegui carregar os usuários agora.</p><button type="button" class="rz-btn rz-btn-1 me-cheio" data-me="usuarios">Tentar de novo</button></div>'
        : `<div class="rz-card rz-list">${usuarios.map(u => `<button type="button" class="rz-row rz-link" data-me="usuario" data-v="${esc(u.pessoa_id)}">${icEmpresa(u.nome)}<div class="rz-tx me-solto"><b>${esc(u.nome)}</b><span>${esc(u.empresas.join(' · '))}</span></div>${seta()}</button>`).join('') || '<p class="rz-desc">Ninguém acessa mais de uma empresa.</p>'}</div>
          <p class="me-nota">Aparece quem acessa mais de uma empresa. Você entra com o seu master, só para consulta, e a visita fica registrada em cada empresa.</p>`}</div></main>
      ${est.hub === 'empresas' ? `<footer class="me-pe"><button type="button" class="rz-btn rz-btn-1 me-cheio" data-me="ver"${m.length < MIN || m.length > MAX ? ' disabled' : ''}>${m.length < MIN ? 'Escolha pelo menos 2' : m.length > MAX ? `Escolha até ${MAX}` : `Ver ${m.length} juntas`}</button></footer>` : ''}`;
}
const marcavel = (p, on) => `<button type="button" class="rz-row rz-link" role="checkbox" aria-checked="${on}" data-me="marcar" data-v="${esc(p.cliente_id)}"><span class="me-ck${on ? ' me-on' : ''}">${on ? ic('check') : ''}</span><div class="rz-tx"><b>${esc(nomeDe(p))}</b><span>${esc(PERFIL[p.perfil] || p.perfil || '')}</span></div></button>`;

async function carregarUsuarios() {
    try {
        const { data, error } = await db().rpc('fn_minhas_empresas_usuarios');
        if (error) throw error;
        usuarios = data.usuarios || [];
    } catch (e) { console.warn('[minhas-empresas] usuários', e?.message); usuarios = { erro: true }; }
    if (est?.tela === 'escolher') pintar();
}
async function registrarVisita(pessoaId) {
    try {
        const { data, error } = await db().rpc('fn_minhas_empresas_usuarios', { p_abrir: pessoaId });
        if (error) throw error;
        if (!est) return;
        Object.assign(est, { alvo: { pessoa_id: pessoaId, nome: data.nome }, ids: null, tela: 'grupo', ramo: null });
    } catch (e) {
        console.warn('[minhas-empresas] visita', e?.message);
        if (!est) return;
        Object.assign(est, { alvo: null, tela: 'escolher' });
        rzAvisar('Não consegui abrir as empresas dessa pessoa agora.', 'erro');
    }
    pintar();
}

// ---------------------------------------------------------------- comunicações do robô (v1.1.0)
const FREQ = [['diario', 'Todo dia', 'Às 8h'], ['semanal', 'Toda semana', 'Segunda, às 8h'], ['quinzenal', 'A cada 15 dias', 'Segunda sim, segunda não, às 8h'], ['mensal', 'Todo mês', 'Dia 5, às 8h']];
const junta = (l) => l.length < 2 ? l[0] || '' : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
const chaveSw = (acao, v, on, rot, trava) => `<button type="button" role="switch" class="rz-switch me-sw" ${acao}="${esc(v)}" aria-checked="${!!on}" aria-label="${esc(rot)}"${trava ? ' disabled' : ''}></button>`;
const empAv = (id) => est.av.empresas.find(e => e.id === id);
const valeEm = (x) => x.na_empresa || (x.aqui && !!empAv(x.id)?.ligada);
const alertaAv = (c) => est.av.temas.flatMap(t => t.alertas).find(a => a.codigo === c);
function resumoAv(a) {
    const l = a.empresas.filter(valeEm);
    if (!l.length) return 'Em nenhuma';
    return l.length > 1 && l.length === est.av.empresas.length ? `Em todas (${l.length})` : junta(l.map(x => empAv(x.id).nome));
}

function abrirAvisos() { Object.assign(est, { tela: 'avisos', av: null, avAberto: {}, avFreq: null }); pintar(); }
async function carregarAvisos() {
    const meu = est;
    let r;
    try {
        const { data, error } = await db().rpc('fn_minhas_empresas_avisos');
        if (error) throw error;
        r = data;
    } catch (e) { console.warn('[minhas-empresas] avisos', e?.message); r = { ok: false }; }
    if (est !== meu) return;
    est.av = r;
    if (est.tela === 'avisos') pintar();
}
// Grava uma mudança; a resposta já é a tela inteira de novo, então o que aparece é sempre o que ficou gravado.
async function definirAviso(args) {
    if (est.avOcupado) return null;
    est.avOcupado = true;
    const meu = est;
    let r;
    try {
        const { data, error } = await db().rpc('fn_minhas_empresas_avisos_definir', args);
        if (error) throw error;
        r = data;
    } catch (e) { console.warn('[minhas-empresas] definir aviso', e?.message); r = { ok: false, motivo: 'erro' }; }
    if (est !== meu) return null;
    est.avOcupado = false;
    if (r.ok) est.av = r;
    else if (r.motivo !== 'confirmar_whatsapp') rzAvisar({ sem_plano: 'O plano desta empresa não tem os avisos do robô.', sem_whatsapp: 'Cadastre o seu WhatsApp em Pessoas, em uma das empresas, e tente de novo.',
        whatsapp_em_uso: 'Este número já está em outro cadastro desta empresa. Fale com quem administra.', fora_do_aviso: 'Ligue a empresa neste aviso primeiro.' }[r.motivo] || 'Não consegui gravar agora. Tente de novo.', 'erro');
    if (est.tela === 'avisos') pintar();
    return r;
}

function telaAvisos() {
    const a = est.av, topo = `<header class="rz-hdr"><button type="button" class="me-volta" data-me="grupo" aria-label="Voltar">${ic('chevron-left')}</button><div class="rz-brand"><h1>Comunicações do robô</h1><small>Minhas Empresas · WhatsApp</small></div></header>`;
    if (!a) { carregarAvisos(); return `${topo}<main class="me-corpo"><div class="me-larg">${rzSkeleton('lista', 6)}</div></main>`; }
    if (!a.ok) return `${topo}<main class="me-corpo"><div class="me-larg"><div class="rz-card"><p class="rz-desc">Não consegui carregar os avisos agora.</p><button type="button" class="rz-btn rz-btn-1 me-cheio" data-me="avisos">Tentar de novo</button></div></div></main>`;
    const f = est.avFreq || a.frequencia;
    const sub = (e) => !e.no_plano ? 'Fora do plano desta empresa' : e.pela_empresa ? 'Já avisa pela própria empresa' : PERFIL[e.perfil] || e.perfil;
    return `${topo}<main class="me-corpo"><div class="me-larg">
      <h3 class="me-g">Aviso da manhã</h3><div class="rz-card rz-list"><div class="rz-row rz-pref"><div class="rz-tx"><b>Frequência</b><span>${FREQ.find(x => x[0] === f)?.[2] || ''}</span></div>
        <select id="me-freq" aria-label="Frequência do aviso">${FREQ.map(([v, t]) => `<option value="${v}"${v === f ? ' selected' : ''}>${t}</option>`).join('')}</select></div></div>
      <h3 class="me-g">Empresas neste aviso</h3><div class="rz-card rz-list">${a.empresas.map(e => `<div class="rz-row rz-pref"><div class="rz-tx"><b>${esc(e.nome)}</b><span>${esc(sub(e))}</span></div>${chaveSw('data-me="avemp" data-v', e.id, e.ligada, e.nome, !e.no_plano)}</div>`).join('')}</div>
      <h3 class="me-g">Alertas</h3><div class="rz-card rz-list">${a.temas.map(t => {
        const on = !!est.avAberto[t.codigo], n = t.alertas.filter(x => x.empresas.some(valeEm)).length;
        return `<button type="button" class="rz-row rz-link" data-me="avtema" data-v="${esc(t.codigo)}" aria-expanded="${on}"><div class="rz-tx"><b>${esc(t.nome)}</b><span>${n} de ${t.alertas.length} ligados</span></div>${ic(on ? 'chevron-up' : 'chevron-down')}</button>${on ? t.alertas.map(x =>
            `<button type="button" class="rz-row rz-link me-sub" data-me="avalerta" data-v="${esc(x.codigo)}"><div class="rz-tx me-solto"><b>${esc(x.nome)}</b><span>${esc(resumoAv(x))}</span></div>${seta()}</button>`).join('') : ''}`;
    }).join('')}</div>
      <p class="me-nota">Aqui só aparece o que o robô manda sozinho. Vale para o seu login e se soma ao que já está ligado em cada empresa. O mesmo aviso nunca chega duas vezes.</p></div></main>`;
}

async function ligarEmpresa(id, on) {
    const e = empAv(id), args = { p_acao: 'empresa', p_cliente_id: id, p_ligado: on, p_frequencia: on ? est.avFreq || est.av.frequencia : null };
    const r = await definirAviso(args);
    if (r?.motivo !== 'confirmar_whatsapp') return;
    const n = String(r.whatsapp).replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
    folha(e.nome, 'Seu WhatsApp nesta empresa', `<p class="rz-desc">O seu cadastro aqui está sem WhatsApp. Sem o número, o robô não reconhece você nesta empresa.</p><button type="button" class="rz-btn rz-btn-1 me-cheio" data-f="sim">Usar ${esc(n)}</button><button type="button" class="rz-btn rz-btn-2 me-cheio" data-f="nao">Agora não</button>`,
        (f) => { fecharSheet(); if (f === 'sim') definirAviso({ ...args, p_confirmar_whatsapp: true }); });
}
function folhaAlerta(codigo) {
    const corpo = () => {
        const a = alertaAv(codigo), livres = a.empresas.filter(x => !x.na_empresa && empAv(x.id).ligada);
        return `<div class="rz-card rz-list"><div class="rz-row rz-pref"><div class="rz-tx"><b>Todas as empresas</b></div>${chaveSw('data-f', 'todas', livres.length ? livres.every(x => x.aqui) : a.empresas.every(valeEm), 'Todas as empresas', !livres.length)}</div>${a.empresas.map(x => {
            const e = empAv(x.id), s = x.na_empresa ? 'Já ligado na própria empresa. Para desligar, abra a empresa.' : !e.ligada ? 'Fora deste aviso' : '';
            return `<div class="rz-row rz-pref"><div class="rz-tx me-solto"><b>${esc(e.nome)}</b>${s ? `<span>${s}</span>` : ''}</div>${chaveSw('data-f', x.id, valeEm(x), e.nome, x.na_empresa || !e.ligada)}</div>`;
        }).join('')}</div>${a.empresas.length < est.av.empresas.length ? '<p class="me-nota">As outras empresas não têm este alerta no plano ou no seu perfil.</p>' : ''}`;
    };
    const s = folha(alertaAv(codigo).nome, 'De quais empresas o robô avisa', corpo(), async (f, b) => {
        if (b.disabled) return;
        await definirAviso({ p_acao: 'alerta', p_codigo: codigo, p_cliente_id: f === 'todas' ? null : f, p_ligado: b.getAttribute('aria-checked') !== 'true' });
        const c = s.querySelector('.me-folha');
        if (c && est?.av?.ok) { c.innerHTML = corpo(); rzIcones(); c.querySelector(`[data-f="${f}"]`)?.focus(); }
    });
}
function aoMudar(e) {
    if (e.target.id !== 'me-freq') return;
    est.avFreq = e.target.value;
    // Sem empresa ligada ainda não há onde guardar: a frequência vai junto quando a primeira for ligada.
    if (est.av.empresas.some(x => x.ligada)) definirAviso({ p_acao: 'frequencia', p_frequencia: est.avFreq }).then(r => { if (est && !r?.ok) { est.avFreq = null; pintar(); } });
    else pintar();
}

// ---------------------------------------------------------------- toques
function aoDigitar(e) {
    if (e.target.id !== 'me-busca') return;
    est.termo = e.target.value;
    const p = e.target.selectionStart;
    pintar();
    const b = document.getElementById('me-busca');
    b?.focus();
    try { b?.setSelectionRange(p, p); } catch (_) { /* cursor no fim */ }
}
function aoTocar(e) {
    const b = e.target.closest('[data-me]');
    if (!b || !est || b.disabled) return;
    const v = b.dataset.v;
    const acoes = {
        aba: () => { if (v === 'ia') return folhaIa(); est.aba = v; pintar(); },
        visao: () => { est.visao = v; pintar(); },
        filtro: () => { est.filtro = v || null; pintar(); },
        hub: () => { est.hub = v; pintar(); },
        usuarios: () => { usuarios = null; pintar(); },
        usuario: () => registrarVisita(v),
        marcar: () => { est.marcadas = est.marcadas.includes(v) ? est.marcadas.filter(x => x !== v) : [...est.marcadas, v]; pintar(); },
        ver: () => { lembrar(est.marcadas); Object.assign(est, { ids: est.marcadas.slice(), alvo: null, visao: 'total', ramo: null, tela: 'grupo', aba: 'hoje' }); pintar(); },
        denovo: () => { Object.keys(guarda).forEach(k => { if (!guarda[k].ok) delete guarda[k]; }); pintar(); },
        entrar: () => entrar(v, b.dataset.aba),
        grupo: () => { est.tela = 'grupo'; pintar(); }, avisos: abrirAvisos,
        avemp: () => ligarEmpresa(v, b.getAttribute('aria-checked') !== 'true'),
        avtema: () => { est.avAberto[v] = !est.avAberto[v]; pintar(); }, avalerta: () => folhaAlerta(v),
        fechar, trocar: folhaTrocar, ramo: folhaRamo, menu: folhaMenu, quais: folhaQuais, conta: folhaConta,
    };
    acoes[b.dataset.me]?.();
}

// Entra na empresa, já na mesma tela em que a pessoa tocou (?ir= é o atalho que o app já entende).
function entrar(id, aba, comIa) {
    const i = linhas.findIndex(p => p.cliente_id === id);
    if (i < 0) return;
    const tab = aba || ABAS.find(a => a[0] === est.aba)?.[3] || 'tab-geral';
    if (dentro) { recarregarEm(id, tab, 'minhas_empresas', comIa); return; }
    try { sessionStorage.setItem(VOLTA, JSON.stringify({ aba: est.aba, visao: est.visao, ramo: est.ramo, ids: est.alvo ? null : est.ids, alvo: est.alvo })); } catch (_) { /* Trocar empresa volta para a lista */ }
    fechar();
    try { history.replaceState(null, '', location.pathname + (tab === 'tab-geral' ? '' : '?ir=' + tab)); } catch (_) { /* abre no Hoje */ }
    if (comIa) window.addEventListener('raiz:hoje-pronto', () => setTimeout(() => abrirSheetRaizIA(), 300), { once: true });
    escolherEmpresa(i);
}

// ---------------------------------------------------------------- sheets
function folha(tit, sub, corpo, aoClicar) {
    const s = abrirSheet(rzSheetCabecalho(tit, sub) + `<div class="rz-sh-b me-folha">${corpo}</div>`);
    s.querySelector('.me-folha').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) aoClicar(b.dataset.f, b); });
    return s;
}
const naSoma = () => { const r = dado('resumo'); return r?.ok ? r.empresas.map(e => e.cliente_id) : est.ids || linhas.map(p => p.cliente_id); };
const listaEmpresas = (ids, atual) => `<div class="rz-card rz-list">${ids.map(linhaDe).filter(Boolean).map(p => `<button type="button" class="rz-row rz-link" data-f="${esc(p.cliente_id)}"${p.cliente_id === atual ? ' aria-current="true"' : ''}>${icEmpresa(nomeDe(p))}<div class="rz-tx"><b>${esc(nomeDe(p))}</b><span>${esc(PERFIL[p.perfil] || p.perfil || '')}</span></div>${p.cliente_id === atual ? ic('check') : seta()}</button>`).join('')}</div>`;

function folhaTrocar() {
    const fora = linhas.map(p => p.cliente_id).filter(id => !naSoma().includes(id));
    folha('Trocar', 'Abrir uma empresa só', listaEmpresas([...naSoma(), ...fora]) + `<button type="button" class="rz-btn rz-btn-2 me-cheio" data-f="lista">Ver a lista de empresas</button>`, (f) => { fecharSheet(); if (f === 'lista') { if (dentro) location.replace(location.pathname); else fechar(); } else entrar(f); });
}
function folhaIa() {
    folha('Raiz IA', 'Escolha a empresa', `<p class="rz-desc">Para perguntar, lançar ou cadastrar, a Raiz IA trabalha numa empresa por vez.</p>${listaEmpresas(naSoma())}`, (f) => { fecharSheet(); entrar(f, 'tab-geral', true); });
}
function folhaRamo() {
    const cs = (est.ramos || []).slice().sort((a, b) => num(ramoDe(a).ordem) - num(ramoDe(b).ordem));
    folha('Ver só um ramo', '', `<div class="rz-card rz-list">${[null, ...cs].map(c => `<button type="button" class="rz-row rz-link" data-f="${esc(c || 'tudo')}" aria-pressed="${est.ramo === c}"><div class="rz-ic" style="${c ? `background:var(--ramo-cor-${esc(c)},var(--sage));color:var(--card)` : ''}">${ic(c ? ramoDe(c).icone || 'layers' : 'layers')}</div><div class="rz-tx"><b>${esc(c ? ramoDe(c).nome : 'Todo o patrimônio')}</b></div>${est.ramo === c ? ic('check') : ''}</button>`).join('')}</div>`,
        (f) => { fecharSheet(); est.ramo = f === 'tudo' ? null : f; pintar(); });
}
function folhaMenu() {
    const acao = (f, i, t, sub, bad) => `<button type="button" class="rz-act${bad ? ' rz-bad' : ''}" data-f="${f}"><div class="rz-ic${bad ? ' rz-bad' : ''}">${ic(i)}</div><div>${t}${sub ? `<small>${sub}</small>` : ''}</div></button>`;
    folha((linhas[0]?.nome || 'Conta').trim(), titulo(), acao('trocar', 'repeat', 'Trocar', 'Abrir uma empresa só') + acao('quais', 'layers', 'Quais empresas somar', `${naSoma().length} na soma`) + (master ? '' : acao('avisos', 'bell', 'Comunicações do robô', 'O que chega no WhatsApp e de quais empresas')) + acao('suporte', 'life-buoy', 'Suporte') + acao('sair', 'log-out', 'Sair', '', true)
        + '<p class="me-nota">Dados da empresa, pessoas, licença e cadastros ficam no menu de cada empresa.</p>', (f) => { fecharSheet(); ({ trocar: folhaTrocar, quais: folhaQuais, avisos: abrirAvisos, suporte, sair: () => fazerLogoutSupabase() })[f](); });
}
async function suporte() {
    const p = linhaDe(naSoma()[0]) || linhas[0];
    try {
        const { abrirSuporte: abrirS } = await import('./comum-sobre.js');
        abrirS({ abrirSheet, cabecalho: rzSheetCabecalho, dbAuth, clienteId: p.cliente_id, pessoaId: p.id, appVersao: APP_VERSAO, onToast: mostrarToast });
    } catch (e) { console.warn('[minhas-empresas] suporte', e?.message); rzAvisar('O suporte não abriu agora. Tente de novo.', 'erro'); }
}
function folhaQuais() {
    if (master) { Object.assign(est, { tela: 'escolher', hub: est.alvo ? 'usuarios' : 'empresas', alvo: null }); pintar(); return; }
    let m = naSoma().slice();
    const corpo = () => `<div class="rz-card rz-list">${linhas.map(p => marcavel(p, m.includes(p.cliente_id)).replace('data-me="marcar" data-v=', 'data-f=')).join('')}</div>
        <button type="button" class="rz-btn rz-btn-1 me-cheio" data-f="pronto"${m.length < MIN || m.length > MAX ? ' disabled' : ''}>${m.length < MIN ? 'Escolha pelo menos 2' : m.length > MAX ? `Escolha até ${MAX}` : 'Pronto'}</button>`;
    const s = folha('Quais empresas somar', 'Todas entram sozinhas; desmarque para tirar', corpo(), (f) => {
        if (f !== 'pronto') { m = m.includes(f) ? m.filter(x => x !== f) : [...m, f]; s.querySelector('.me-folha').innerHTML = corpo(); rzIcones(); return; }
        // Com todas marcadas nada fica guardado: empresa nova entra na soma sozinha.
        est.ids = m.length === linhas.length ? null : m;
        lembrar(est.ids); fecharSheet(); est.ramo = null; pintar();
    });
}
function folhaConta() {
    const l = (t, s) => `<div class="rz-row"><div class="rz-tx me-solto"><b>${t}</b><span>${s}</span></div></div>`;
    folha('Como a parte é calculada', '', `<div class="rz-card rz-list">${l('Bens', 'O percentual da pessoa no cadastro de cada bem. Bem de outra pessoa não entra. Bem sem dono cadastrado segue as cotas da empresa.')}${l('Aluguéis e despesas de um bem', 'A divisão do contrato; sem ela, os donos do bem.')}${l('Compras no cartão, sem bem', 'Quem é o titular do cartão.')}${l('Despesas gerais da empresa', 'O percentual de cotas da pessoa na empresa.')}</div>`, () => {});
}

// ---------------------------------------------------------------- estilo
function estilo() {
    if (document.getElementById('me-css')) return;
    const s = document.createElement('style');
    s.id = 'me-css';
    s.textContent = `
#me-entrada{flex:none}
#me-entrada .rz-row{display:flex;align-items:center;gap:12px;width:100%;min-height:66px;padding:10px 12px;margin-bottom:8px;border:0;border-radius:16px;background:#f7f1e4;color:#17211e;text-align:left;font:inherit;box-shadow:0 2px 0 rgba(0,0,0,.14);cursor:pointer}
#me-entrada .rz-ic{background:var(--pine);color:#fff;width:40px;height:40px}#me-entrada .rz-tx span{color:#6d675b}#me-entrada>button>svg{width:18px;height:18px;flex:none}
#me-tela{position:fixed;inset:0;z-index:60;background:var(--paper);color:var(--ink);display:flex;flex-direction:column;font-size:var(--fs-corpo)}
#me-tela .rz-hdr{flex:none}#me-tela .me-nm{background:none;color:inherit;text-align:left;min-height:44px}
#me-tela .me-nm h1{display:flex;align-items:center;gap:4px}#me-tela .me-nm h1 span{overflow:hidden;text-overflow:ellipsis}#me-tela .me-nm h1 svg{width:16px;height:16px;flex:none}
#me-tela .rz-hdr .rz-lente,#me-tela .rz-hdr .rz-avatar,#me-tela .me-volta{width:44px;height:44px}#me-tela .me-volta{background:none;color:inherit;display:grid;place-items:center;margin-left:-10px}
#me-tela .me-corpo{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}#me-tela .me-larg{max-width:680px;margin:0 auto;padding:8px 16px 20px}
#me-tela .rz-nav{position:static;flex:none;background:var(--card)}#me-tela .rz-nav button{min-height:52px;cursor:pointer;justify-content:center}
#me-tela .rz-seg button{min-height:40px;cursor:pointer}#me-tela .rz-seg{background:var(--tile)}#me-tela .rz-seg button.rz-on{background:var(--card);color:var(--ink)}
#me-tela .rz-chip{min-height:40px;cursor:pointer}#me-tela .rz-search{margin-bottom:10px}
#me-tela .me-her{background:var(--pine);color:#fff;border:0}#me-tela .me-her small{display:block;font-size:var(--fs-sec);color:#c9d8d0}#me-tela .me-her b{display:block;font:700 var(--fs-heroi)/1.35 var(--font-title);font-variant-numeric:tabular-nums}
#me-tela .me-her button{min-height:44px;margin-bottom:-10px;padding:0;border:0;background:none;color:#fff;font:inherit;text-decoration:underline;cursor:pointer}
#me-tela .me-h{display:flex;align-items:baseline;gap:8px;font:600 var(--fs-card)/1.3 var(--font-title);margin:0 0 6px}#me-tela .me-h small{margin-left:auto;font:400 var(--fs-min) var(--font-body);color:var(--muted)}
#me-tela .me-g{font:600 var(--fs-sec) var(--font-body);color:var(--muted);margin:4px 2px 6px}
#me-tela .me-pil{display:flex;gap:2px;height:10px;border-radius:5px;overflow:hidden;margin:8px 0 6px}#me-tela .me-pil i{min-width:3px}
#me-tela .me-lg{display:grid;grid-template-columns:10px minmax(0,1fr) auto 34px;gap:8px;align-items:center;width:100%;padding:5px 0;border:0;background:none;color:inherit;font:inherit;text-align:left}#me-tela button.me-lg{min-height:44px;cursor:pointer}
#me-tela .me-lg i{width:9px;height:9px;border-radius:3px}#me-tela .me-lg span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#me-tela .me-lg b,#me-tela .me-br b,#me-tela .me-k3 b,#me-tela .rz-rt b{font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}#me-tela .me-lg small{font-size:var(--fs-min);color:var(--muted);text-align:right}
#me-tela .me-br{padding:6px 0}#me-tela .me-br>div:first-child{display:flex;justify-content:space-between;gap:8px}#me-tela .me-tri{height:8px;border-radius:4px;background:var(--tile);margin-top:4px;overflow:hidden}#me-tela .me-tri i{display:block;height:100%;border-radius:4px}
#me-tela .me-k3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:2px 0 4px}#me-tela .me-k3 small{display:block;font-size:var(--fs-min);color:var(--muted)}#me-tela .me-k3 b{font-size:var(--fs-card)}
#me-tela .me-pos{color:var(--success)}#me-tela .me-neg,#me-tela .rz-row .rz-tx .me-neg{color:var(--danger);font-style:normal}#me-tela em{font-style:normal}
.me-nota{font-size:var(--fs-sec);line-height:1.45;color:var(--muted);margin:6px 2px}.me-cheio{width:100%;margin-top:10px}.me-cheio[disabled]{opacity:.45}
#me-tela .rz-row,.me-folha .rz-row{border-left:0;border-right:0;border-bottom:0}#me-tela .rz-row>svg,.me-folha .rz-row>svg{width:18px;height:18px;flex:none;color:var(--muted)}
#me-tela .me-emp .rz-row{padding-top:2px;border-top:0}#me-tela .me-ev{align-items:center}#me-tela .me-ev .rz-tx b,.me-solto b,.me-solto span{white-space:normal!important}
.rz-row .rz-ic.me-sig{width:38px;height:38px;font:700 var(--fs-sec) var(--font-body);background:var(--tile);color:var(--ink);border-bottom:3px solid var(--me-cor,transparent)}
.me-dia{flex:none;width:48px;padding:8px 0;border-radius:9px;background:var(--tile);text-align:center;font-size:var(--fs-sec);font-weight:600}.me-dia.me-atr{background:var(--danger-bg);color:var(--danger)}
.me-ck{flex:none;width:24px;height:24px;border:2px solid var(--sage);border-radius:7px;display:grid;place-items:center;color:#fff}.me-ck.me-on{background:var(--sprout);border-color:var(--sprout)}#me-tela .rz-row .me-ck svg,.me-folha .rz-row .me-ck svg{width:16px;height:16px;color:#fff}
#me-tela .me-sw,.me-folha .me-sw{height:44px}.me-sw::before{top:10px!important}.me-sw::after{top:12px!important}
#me-tela .me-sub{padding-left:16px}#me-tela .me-sub .rz-tx b{font-weight:500}#me-tela .rz-pref select{width:auto;max-width:56%;min-height:44px}
#me-tela .me-pe{flex:none;padding:0 16px calc(12px + env(safe-area-inset-bottom));background:var(--paper)}#me-tela .me-pe button{max-width:680px;margin:8px auto 0;display:flex}
#me-tela button:focus-visible,.me-folha button:focus-visible,#me-entrada button:focus-visible{outline:2px solid var(--brass);outline-offset:2px}`;
    document.head.appendChild(s);
}
