// ============================================================================
// pessoas-extrato.js — Raiz Patrimônio · Financeiro › Pessoas: saldo de cada pessoa e o extrato dela
// Versão: 1.5.0 · 06/12/2026
//
// v1.5.0 (06/12/2026, sessão 20261205-2211-acerto-pessoas, demanda 284174a0; FICHA_ACERTO_PESSOAS_PARTES_RAIZ v1.4.0, onda 3b;
// de acordo do Nicola 06/12 13:01) — liga o módulo novo pessoas-revisar.js: (1) faixa "Revisar o mês" no topo da aba, lida
// junto com os saldos; marcar um item redesenha os saldos. (2) No extrato de outra pessoa ou parte, a ação "Paguei por <nome>"
// abre o "Lançar por outra pessoa" já com ela escolhida.
//
// v1.4.0 (06/12/2026, sessão 20261205-2211-acerto-pessoas, demanda 284174a0; FICHA_ACERTO_PESSOAS_PARTES_RAIZ v1.2.0, onda 3a;
// "Pode seguir a onda 3" do Nicola 06/12 10:48) — (1) PARTE (pessoa de fora da empresa, ex.: proprietário externo) tem chave
// própria na lista ("parte:" + id) e o extrato vem do banco já filtrado (fn_balanco_extrato p_parte_id). (2) QUITAR com parte:
// quando uma das pontas é parte, o registro sai daqui pela fn_acerto_registrar com p_de_parte_id/p_para_parte_id (o Quitar do
// financeiro.js só conhece pessoa e empresa); pessoa com pessoa segue pelo de sempre. Lançar retirada continua só para pessoa.
// (3) Extrato com o segmento "Só o mês | Acumulado": Só o mês mostra o saldo que veio de antes e os itens do mês escolhido;
// Acumulado ganha o card "Mês a mês" (o que mexeu no mês e o saldo no fim de cada mês, últimos 6). Nenhuma regra de dinheiro
// nova: as linhas são as mesmas do banco, só agrupadas. (4) Aviso de retirada de outro ano encurtado (gramática D6).
//
// v1.3.0 (28/11/2026, sessão 20261128-1800-acerto-pessoas, demanda d8061e47; pedido do Nicola 28/11 17:58, "ao clicar na pessoa,
// entre pessoas, agrupe pra vermos os acertos") — os RATEIOS EM GRUPO voltam a aparecer no Financeiro (o chip Grupos do
// financeiro.js ficou sem caminho na revisão da aba Pessoas): (1) card "Rateios em grupo" embaixo dos saldos, um por rateio
// (o "Acerto · <viagem>" incluído), com aberto/fechado, pessoas e total; tocar abre o item. (2) No extrato da pessoa, em Tudo e
// Entre pessoas, o bloco "Acertos em grupo": cada rateio de que ela participa, com quanto pagou, a parte dela e o saldo (a receber
// ou deve) — a conta é a da fn_grupo_visao, a mesma do card do item. A pessoa do rateio é achada pelo nome (a visão não expõe o
// cadastro). Nada de regra nova de dinheiro: lê e mostra.
//
// v1.2.0 (23/11/2026, sessão 20261123-2310-cartao-descobrir, demanda 1e32c5a1; pedido do Nicola 23/11 23:09, "esta também, do
// extrato do Luiz") — pessoa SEM cadastro (o nome digitado numa divisão) passa a abrir o extrato: a mesma fn_balanco_extrato,
// lida para a empresa toda e filtrada pela mesma chave da lista ("ext:" + nome). Cadastro continua exigido só para Quitar e
// Lançar retirada, com o aviso embaixo do extrato. Retiradas continuam só para pessoa cadastrada.
//
// v1.1.0 (18/11/2026, sessão 20261118-0815-financeiro-relatorios, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0, Onda 4)
// — export pessoasAjustarItem(linha, aoGravar): o relatório "Balanço entre pessoas · analítico" (relatorios-executivos.js 1.16.0)
// abre o MESMO ajuste do item (motivo + divisão, fn_divisao_excecao_definir) a partir da linha; ao salvar, fecha o ajuste e
// chama aoGravar (o relatório se remonta), sem passar pela aba Pessoas.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.1 … v1.0.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.5.0';

import { rzToast, rzConfirmar } from './raiz-ui.js';
import { revisarCarregar, revisarFaixaHtml, revisarLigarFaixa, revisarLancarPorOutra, revisarEu } from './pessoas-revisar.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => Number(v) || 0;
const moeda = (v) => 'R$ ' + num(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const sinal = (v) => { const n = num(v); return (n > 0.004 ? '+' : n < -0.004 ? '−' : '') + moeda(Math.abs(n)); };
const dataCurta = (iso) => { if (!iso) return ''; const [, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}`; };
const dataBR = (iso) => { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${a}`; };
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const pode = (codigo) => (typeof podeUsar === 'function') ? podeUsar(codigo) : { ok: true };

const NAT = { distribuicao: 'Distribuição', reembolso: 'Reembolso', adiantamento: 'Adiantamento', rateio: 'Rateio', extraordinaria: 'Retirada extraordinária' };
const GRUPOS = [['dist', 'Distribuição'], ['emp', 'Com a empresa'], ['pes', 'Entre pessoas']];
// grupo de uma linha (do saldo ou do extrato): a mesma regra nos dois lugares
const grupoDe = (natureza, contraparteTipo) => natureza === 'extraordinaria' ? null : natureza === 'distribuicao' ? 'dist' : (contraparteTipo === 'caixa' ? 'emp' : 'pes');

let CTX = null;        // { cliente, competencia, ate, rotuloMes, busca, quitar(p, l), lancarRetirada(pid), acoesRetirada(id) → Promise<boolean> }
let DADOS = null;      // { pessoas: [{ chave, pessoaId, parteId, nome, total, dist, emp, pes, linhas: [...] }] }
let FILTRO = 'tudo';
let PERIODO = 'acum'; // v1.4.0 — 'mes' (só o mês escolhido) | 'acum' (até o fim do mês)

const saldoPartido = (v) => v > 0.004 ? `<span class="rz-saldo rz-run"><small>a receber</small><b>${esc(moeda(v))}</b></span>`
    : v < -0.004 ? `<span class="rz-saldo rz-warn"><small>deve</small><b>${esc(moeda(-v))}</b></span>` : `<span class="rz-saldo rz-ok"><small>em dia</small></span>`;
const iniciais = (nome) => String(nome || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();

// v1.3.0 — rateios em grupo (itens com rateio); a conta de cada um é a fn_grupo_visao, a mesma do card do item
const semAcento = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
let GRUPOS_RT = null;  // [{ id, titulo, status, ativoId, total, participantes: [...] }]
async function lerGrupos() {
    try {
        const { data: itens } = await dbAuth.from('cofre_itens_controle').select('id, titulo, grupo_status, ativo_id')
            .eq('cliente_id', CTX.cliente).not('grupo_status', 'is', null).order('criado_em', { ascending: false }).limit(20);
        const visoes = await Promise.all((itens || []).map(i => dbAuth.rpc('fn_grupo_visao', { p_item_id: i.id }).then(r => r.data?.dados || null, () => null)));
        GRUPOS_RT = (itens || []).map((i, k) => ({ id: i.id, titulo: i.titulo, status: i.grupo_status, ativoId: i.ativo_id || null,
            total: num(visoes[k]?.total), participantes: visoes[k]?.participantes || [] }));
    } catch (e) { console.warn('[pessoas] rateios em grupo', e); GRUPOS_RT = []; }
}
const abrirGrupo = (id) => { const r = GRUPOS_RT?.find(x => x.id === id); if (!r) return; g('fecharSheet')?.(); g('abrirAlertaItemControle')?.(r.id, r.ativoId); };
const stGrupo = (st) => st === 'aberto' ? '<span class="rz-saldo rz-run"><small>aberto</small></span>' : '<span class="rz-saldo rz-ok"><small>fechado</small></span>';
function gruposHtml() {
    if (!GRUPOS_RT?.length) return '';
    return `<div class="rz-card rz-list" style="padding:0"><div class="rz-card-h" style="padding:10px 14px 0;margin-bottom:0"><h3>Rateios em grupo</h3><span class="rz-sub">${GRUPOS_RT.filter(r => r.status === 'aberto').length} aberto(s)</span></div>` +
        GRUPOS_RT.map(r => { const n = r.participantes.length;
            return `<div class="rz-row rz-link" role="button" tabindex="0" data-grp="${esc(r.id)}"><div class="rz-ic"><svg data-lucide="users-round"></svg></div>
            <div class="rz-tx"><b>${esc(r.titulo)}</b><span>${n} pessoa${n === 1 ? '' : 's'} · total ${esc(moeda(r.total))}</span></div>
            <div class="rz-rt">${stGrupo(r.status)}</div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>`; }).join('') + '</div>';
}
function acertosDaPessoaHtml(p) {
    const nome = semAcento(p.nome);
    const meus = (GRUPOS_RT || []).map(r => ({ r, x: r.participantes.find(x => semAcento(x.nome) === nome) })).filter(o => o.x);
    if (!meus.length) return '';
    return `<div class="rz-group">Acertos em grupo</div><div class="rz-card rz-list">` + meus.map(({ r, x }) =>
        `<div class="rz-row rz-link" role="button" tabindex="0" data-grp="${esc(r.id)}"><div class="rz-ic"><svg data-lucide="users-round"></svg></div>
        <div class="rz-tx"><b>${esc(r.titulo)}</b><span>pagou ${esc(moeda(x.pagou))} · parte ${esc(moeda(x.parte))}${r.status === 'aberto' ? '' : ' · fechado'}</span></div>
        <div class="rz-rt">${saldoPartido(num(x.saldo))}</div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>`).join('') + '</div>';
}
const ligarGrupos = (raiz) => raiz.querySelectorAll('[data-grp]').forEach(el => {
    el.addEventListener('click', () => abrirGrupo(el.dataset.grp));
    el.addEventListener('keydown', ev => { if (ev.key === 'Enter') abrirGrupo(el.dataset.grp); });
});

async function carregar() {
    const { data, error } = await dbAuth.rpc('fn_balanco_pessoas', { p_cliente_id: CTX.cliente, p_ate: CTX.ate });
    if (error) throw error;
    const mapa = new Map();
    (data || []).forEach(x => {
        // v1.4.0 — pessoa pelo cadastro, parte pelo id da parte; nome solto só para o que ainda não virou parte
        const chave = x.pessoa_id || (x.parte_id ? 'parte:' + x.parte_id : 'ext:' + (x.nome_externo || x.nome));
        const p = mapa.get(chave) || { chave, pessoaId: x.pessoa_id || null, parteId: x.pessoa_id ? null : (x.parte_id || null), nome: x.nome, total: 0, dist: 0, emp: 0, pes: 0, linhas: [] };
        const v = num(x.valor), gr = grupoDe(x.natureza, x.contraparte_tipo);
        p.total += v; if (gr) p[gr] += v;
        p.linhas.push({ contraparteTipo: x.contraparte_tipo, contraparteId: x.contraparte_id || null, contraparteNome: x.contraparte_nome || 'Empresa', natureza: x.natureza, valor: v });
        mapa.set(chave, p);
    });
    DADOS = { pessoas: [...mapa.values()].sort((a, b) => Math.abs(b.total) - Math.abs(a.total) || a.nome.localeCompare(b.nome)) };
}

/** Desenha a aba Pessoas em #distrib-corpo. Chamado pelo financeiro.js (renderDistribuicao). */
export async function pessoasRender(ctx) {
    CTX = ctx;
    const corpo = document.getElementById('distrib-corpo');
    if (!corpo) return;
    const elLabel = document.getElementById('fin-competencia-label-socios');
    if (elLabel) elLabel.textContent = ctx.rotuloMes;
    // o segmento desta aba é estático no index: o rótulo passa a ser "Pessoas" (os das outras abas vêm do financeiro.js)
    const ab = document.querySelector('#tab-socios .rz-fin-abas button:last-child');
    if (ab && ab.textContent.trim() === 'Balanço') ab.textContent = 'Pessoas';
    corpo.innerHTML = `<p class="text-xs text-center py-3" style="color:var(--sage)">Carregando…</p>`;
    // v1.5.0 — a revisão do mês vem junto; marcar um item lá redesenha esta aba (saldos do banco de novo)
    const ctxRev = { cliente: ctx.cliente, competencia: ctx.competencia, rotuloMes: ctx.rotuloMes, aoMudar: () => pessoasRender(CTX), ajustar: pessoasAjustarItem };
    try { await Promise.all([carregar(), lerGrupos(), revisarCarregar(ctxRev)]); }
    catch (e) {
        console.error('[pessoas] saldos', e);
        corpo.innerHTML = `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="alert-circle"></svg></div><p>Não consegui calcular os saldos agora.<br><small style="color:var(--muted)">${esc(e?.message || e)}</small></p></div></div>`;
        icones(); return;
    }
    const filtro = String(ctx.busca || '').trim().toLowerCase();
    const lista = DADOS.pessoas.filter(p => !filtro || p.nome.toLowerCase().includes(filtro));
    corpo.innerHTML = (filtro ? '' : revisarFaixaHtml()) + (lista.length
        ? `<div class="rz-card" style="padding:0"><div class="rz-card-h" style="padding:10px 14px 0;margin-bottom:0"><h3>Saldo de cada pessoa</h3><span class="rz-sub">até ${esc(dataBR(ctx.ate))}</span></div>` +
          lista.map(p => `<div class="rz-pes-lin" role="button" tabindex="0" data-pes="${esc(p.chave)}">
              <div class="rz-pes-h"><em class="rz-pes-av${p.pessoaId ? '' : ' rz-neu'}">${esc(iniciais(p.nome))}</em><b>${esc(p.nome)}</b>${saldoPartido(p.total)}<svg data-lucide="chevron-right" class="rz-chev"></svg></div>
              <div class="rz-pes-c">${GRUPOS.map(([k, n]) => `<span>${n}<b>${esc(sinal(p[k]))}</b></span>`).join('')}</div></div>`).join('') + '</div>'
        : `<div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="handshake"></svg></div><p>${filtro ? 'Ninguém com esse nome.' : 'Ninguém tem saldo até aqui. O saldo nasce da distribuição dos sócios, dos reembolsos e das despesas divididas.'}</p></div></div>`) + (filtro ? '' : gruposHtml());
    corpo.querySelectorAll('[data-pes]').forEach(el => {
        const abrir = () => { FILTRO = 'tudo'; abrirExtrato(el.dataset.pes); };
        el.addEventListener('click', abrir);
        el.addEventListener('keydown', ev => { if (ev.key === 'Enter') abrir(); });
    });
    ligarGrupos(corpo);
    revisarLigarFaixa(corpo);
    icones();
}

// ---------------------------------------------------------------- extrato da pessoa
async function lerExtrato(p) {
    const { data, error } = await dbAuth.rpc('fn_balanco_extrato', { p_cliente_id: CTX.cliente, p_pessoa_id: p.pessoaId || null, p_limite: 5000, p_ate: CTX.ate,
        p_parte_id: p.parteId || null });
    if (error) throw error;
    // pessoa e parte: o banco já filtra. Nome solto: a lista da empresa é filtrada pela MESMA chave da lista de saldos
    const linhas = p.pessoaId ? (data || []) : p.parteId ? (data || []).filter(e => !e.pessoa_id && e.parte_id === p.parteId)
        : (data || []).filter(e => !e.pessoa_id && !e.parte_id && ('ext:' + (e.nome_externo || e.nome)) === p.chave);
    // ordem da data, passado em cima (REL-28); a mesma linha do banco, sem regra nova
    return linhas.slice().sort((a, b) => String(a.data).localeCompare(String(b.data)) || String(a.origem_id).localeCompare(String(b.origem_id)));
}
async function lerRetiradas(p) {
    const ano = Number(String(CTX.competencia).slice(0, 4));
    const { data, error } = await dbAuth.rpc('fn_pessoa_retiradas_ano', { p_cliente_id: CTX.cliente, p_pessoa_id: p.pessoaId, p_ano: ano });
    if (error) throw error;
    return data || { ano, totais: {}, itens: [] };
}
function comoFoi(e) {
    const mov = num(e.valor_movimento), pct = num(e.cota);
    if (e.natureza === 'extraordinaria') return `Não abate o saldo · ${moeda(mov)}`;
    if (pct > 0 && pct < 100 && mov) return `${pct.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% de ${moeda(mov)}`;
    if (e.pagador) return `pagou ${e.pagador}`;
    return e.contraparte_nome ? `com ${e.contraparte_nome}` : '';
}

async function abrirExtrato(chave) {
    AJ_FORA = null; // v1.1.0 — aberto da aba Pessoas: ao salvar, volta ao extrato
    const p = DADOS?.pessoas.find(x => x.chave === chave);
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho');
    if (!p || !abrirSheet || !cab) return;
    const sheet = abrirSheet(cab(p.nome, `até ${dataBR(CTX.ate)}`) + `<div class="rz-sh-b"><p class="text-xs text-center py-3" style="color:var(--sage)">Carregando…</p></div>`);
    let corpo = '';
    try {
        const semCadastro = `<p class="rz-desc" style="margin-top:8px">Pessoa sem cadastro: para quitar ou lançar retirada, cadastre em Pessoas (nome e WhatsApp bastam).</p>`;
        if ((FILTRO === 'ret' || FILTRO === 'ext') && !p.pessoaId) corpo = `<p class="rz-desc">Retiradas aparecem para pessoa cadastrada.</p>` + (p.parteId ? '' : semCadastro);
        else if (FILTRO === 'ret' || FILTRO === 'ext') corpo = retiradasHtml(await lerRetiradas(p), FILTRO === 'ext' ? 'extraordinaria' : 'regular');
        else corpo = ((FILTRO === 'tudo' || FILTRO === 'pes') ? acertosDaPessoaHtml(p) : '') + extratoHtml(await lerExtrato(p)) + (p.pessoaId || p.parteId ? '' : semCadastro);
    } catch (e) {
        console.error('[pessoas] extrato', e);
        corpo = `<p class="rz-desc" style="color:var(--danger)">Não consegui ler o extrato: ${esc(e?.message || e)}</p>`;
    }
    const abertos = p.linhas.filter(l => Math.abs(l.valor) > 0.004);
    const podeRet = pode('repasses.registrar').ok;
    const b = sheet.querySelector('.rz-sh-b');
    b.innerHTML = `
        <div class="rz-pes-topo"><span>Saldo</span>${saldoPartido(p.total)}</div>
        <div class="rz-pes-tot">${GRUPOS.map(([k, n]) => `<button type="button" data-f="${k}" class="${FILTRO === k ? 'rz-on' : ''}"><small>${n}</small><b>${esc(sinal(p[k]))}</b></button>`).join('')}</div>
        <div class="rz-chips">${[['tudo', 'Tudo'], ...GRUPOS, ['ret', 'Retiradas'], ['ext', 'Extraordinárias']].map(([k, n]) => `<button type="button" class="rz-chip${FILTRO === k ? ' rz-on' : ''}" data-f="${k}">${n}</button>`).join('')}</div>
        ${FILTRO === 'ret' || FILTRO === 'ext' ? '' : `<div class="rz-seg" role="group" aria-label="Período do extrato">${[['mes', 'Só o mês'], ['acum', 'Acumulado']].map(([k, n]) => `<button type="button" data-per="${k}" class="${PERIODO === k ? 'rz-on' : ''}">${n}</button>`).join('')}</div>`}
        ${corpo}${FILTRO === 'ret' || FILTRO === 'ext' || !(p.parteId || (p.pessoaId && p.pessoaId !== revisarEu())) ? ''
        : `<button type="button" class="rz-act" data-porotra style="margin-top:10px"><div class="rz-ic"><svg data-lucide="hand-coins"></svg></div><div>Paguei por ${esc(String(p.nome).split(' ')[0])}<small>Lança e ela passa a dever a você</small></div></button>`}`;
    sheet.insertAdjacentHTML('beforeend', `<div class="rz-sh-f">
        <button type="button" class="rz-btn rz-btn-2" data-ret ${p.pessoaId && podeRet ? '' : 'disabled'}>Lançar retirada</button>
        <button type="button" class="rz-btn rz-btn-1" data-quitar ${(p.pessoaId || p.parteId) && podeRet && abertos.length ? '' : 'disabled'}>Quitar${abertos.length ? ` (${abertos.length})` : ''}</button></div>`);
    sheet.querySelectorAll('[data-f]').forEach(el => el.addEventListener('click', () => { FILTRO = el.dataset.f; abrirExtrato(chave); }));
    sheet.querySelector('[data-porotra]')?.addEventListener('click', () => { g('fecharSheet')?.(); revisarLancarPorOutra(p.parteId ? { tipo: 'parte', id: p.parteId, nome: p.nome } : { tipo: 'pessoa', id: p.pessoaId, nome: p.nome }); });
    sheet.querySelectorAll('[data-per]').forEach(el => el.addEventListener('click', () => { PERIODO = el.dataset.per; abrirExtrato(chave); }));
    sheet.querySelectorAll('[data-aj]').forEach(el => el.addEventListener('click', () => abrirAjuste(p, el.dataset.aj)));
    sheet.querySelector('[data-ret]')?.addEventListener('click', () => { g('fecharSheet')?.(); CTX.lancarRetirada?.(p.pessoaId); });
    sheet.querySelector('[data-quitar]')?.addEventListener('click', () => escolherQuitar(p, abertos));
    ligarGrupos(sheet);
    EXT_ATUAL = { p, chave };
    icones();
}
let EXT_ATUAL = null;
let EXT_LINHAS = [];

function extratoHtml(linhas) {
    EXT_LINHAS = linhas;
    const ok = (e) => FILTRO === 'tudo' || grupoDe(e.natureza, e.contraparte_tipo) === FILTRO;
    const mesIni = String(CTX.competencia || CTX.ate).slice(0, 7);
    const doMes = (e) => String(e.data).slice(0, 7) === mesIni;
    let run = 0, antes = null;
    const html = linhas.map((e, i) => {
        if (!ok(e)) return '';
        // v1.4.0 — Só o mês: o que veio antes vira uma linha só (saldo anterior); o corrido continua dele
        if (PERIODO === 'mes' && String(e.data).slice(0, 7) < mesIni) { if (grupoDe(e.natureza, e.contraparte_tipo)) run += num(e.valor); antes = run; return ''; }
        if (grupoDe(e.natureza, e.contraparte_tipo)) run += num(e.valor);
        const ajusta = e.origem_tipo === 'lancamento' || e.origem_tipo === 'mensalidade';
        return `<div class="rz-row rz-link" role="button" tabindex="0" data-aj="${i}"><span class="rz-pes-dt">${esc(dataCurta(e.data))}</span>
            <div class="rz-tx"><b>${esc(e.descricao || 'Movimento')}</b><span>${esc(comoFoi(e))}</span><em class="rz-pes-nat">${esc(NAT[e.natureza] || e.natureza)}</em></div>
            <div class="rz-rt">${e.natureza === 'extraordinaria' ? `<b>${esc(moeda(e.valor_movimento))}</b>` : `<b class="${num(e.valor) > 0 ? 'rz-in' : 'rz-out'}">${esc(sinal(e.valor))}</b>`}<small class="rz-pes-run">saldo ${esc(sinal(run))}</small></div></div>`;
    }).join('');
    if (PERIODO === 'mes') {
        const ant = `<div class="rz-row"><span class="rz-pes-dt"></span><div class="rz-tx"><b>Saldo que veio de antes</b><span>até o fim do mês anterior</span></div>
            <div class="rz-rt"><b>${esc(sinal(antes || 0))}</b></div></div>`;
        return html ? `<div class="rz-card rz-list rz-pes-ext">${ant}${html}</div>`
            : `<div class="rz-card rz-list rz-pes-ext">${ant}</div><div class="rz-card"><div class="rz-empty"><p>Nada neste filtro no mês.</p></div></div>`;
    }
    return html ? mesAMesHtml(linhas.filter(ok)) + `<div class="rz-card rz-list rz-pes-ext">${html}</div>` : `<div class="rz-card"><div class="rz-empty"><p>Nada neste filtro até ${esc(dataBR(CTX.ate))}.</p></div></div>`;
}
// v1.4.0 — Acumulado: o que mexeu em cada mês e o saldo no fim dele (últimos 6), das mesmas linhas do extrato
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function mesAMesHtml(linhas) {
    const meses = new Map(); let run = 0;
    linhas.forEach(e => { if (!grupoDe(e.natureza, e.contraparte_tipo)) return; const m = String(e.data).slice(0, 7); run += num(e.valor);
        const x = meses.get(m) || { mov: 0, fim: 0, n: 0 }; x.mov += num(e.valor); x.fim = run; x.n++; meses.set(m, x); });
    const ult = [...meses.entries()].slice(-6).reverse();
    if (ult.length < 2) return '';
    return `<div class="rz-group">Mês a mês</div><div class="rz-card rz-list">` + ult.map(([m, x]) => {
        const [a, mm] = m.split('-');
        return `<div class="rz-row"><span class="rz-pes-dt">${esc(MESES[Number(mm) - 1] + '/' + a.slice(2))}</span><div class="rz-tx"><b>${esc(sinal(x.mov))} no mês</b><span>${x.n} ite${x.n === 1 ? 'm' : 'ns'}</span></div>
            <div class="rz-rt">${saldoPartido(x.fim)}</div></div>`; }).join('') + '</div>';
}

function retiradasHtml(r, natureza) {
    const t = r.totais || {}, itens = (r.itens || []).filter(x => x.natureza === natureza);
    return `<div class="rz-kpis" style="grid-template-columns:repeat(3,1fr)"><div class="rz-kpi"><small>Regulares</small><b>${esc(moeda(t.regulares))}</b></div>
        <div class="rz-kpi"><small>Extraordinárias</small><b>${esc(moeda(t.extraordinarias))}</b></div><div class="rz-kpi"><small>Total ${esc(r.ano)}</small><b>${esc(moeda(t.total))}</b></div></div>` +
        (itens.length ? `<div class="rz-card rz-list">` + itens.map(x => `<div class="rz-row"><span class="rz-pes-dt">${esc(dataCurta(x.data))}</span>
            <div class="rz-tx"><b>${x.natureza === 'extraordinaria' ? 'Retirada extraordinária' : 'Retirada regular'}</b><span>${x.natureza === 'extraordinaria' ? 'não abate o saldo' : 'abate o saldo'}${x.meio ? ' · ' + esc(x.meio) : ''}${x.observacao ? ' · ' + esc(x.observacao) : ''}</span></div>
            <div class="rz-rt"><b>${esc(moeda(x.valor))}</b></div></div>`).join('') + '</div>'
        : `<div class="rz-card"><div class="rz-empty"><p>Nenhuma retirada ${natureza === 'extraordinaria' ? 'extraordinária' : 'regular'} em ${esc(r.ano)}.</p></div></div>`);
}

// ---------------------------------------------------------------- ajuste do item (por cima do extrato; fechar volta a ele)
let AJ_FORA = null;   // v1.1.0 — callback do relatório analítico (o ajuste foi aberto fora da aba Pessoas)
/** v1.1.0 — abre o ajuste de uma linha de fn_balanco_extrato vinda do relatório; só lançamento e recebimento se ajustam. */
export function pessoasAjustarItem(e, aoGravar) {
    if (!e || !(e.origem_tipo === 'lancamento' || e.origem_tipo === 'mensalidade')) return;
    EXT_LINHAS = [e];
    abrirAjuste(null, 0);
    AJ_FORA = typeof aoGravar === 'function' ? aoGravar : null;
}
let AJ = null;   // { e, linhas: [{ pessoa_id, nome, percentual }], tinhaExcecao }
function abrirItem(html) {
    const abrirSheet = g('abrirSheet');
    // nível 2: o X vira "‹ Voltar" e fecha só o item, com o extrato embaixo
    return abrirSheet ? abrirSheet(html, { empilhar: true }) : null;
}
function abrirAjuste(p, idx) {
    const e = EXT_LINHAS[Number(idx)], cab = g('rzSheetCabecalho');
    if (!e || !cab) return;
    const divisivel = e.origem_tipo === 'lancamento' || e.origem_tipo === 'mensalidade';
    const infos = `<div class="rz-card rz-list">
          <div class="rz-row"><div class="rz-ic"><svg data-lucide="list-checks"></svg></div><div class="rz-tx"><b>De onde veio</b><span>${esc(e.origem_tipo === 'mensalidade' ? 'Recebimento de contrato' : e.origem_tipo === 'lancamento' ? 'Lançamento' : (e.natureza === 'distribuicao' || e.natureza === 'extraordinaria' ? 'Retirada' : 'Acerto'))} · ${esc(dataBR(e.competencia || e.data))}${e.pagador ? ' · pagou ' + esc(e.pagador) : ''}</span></div></div>
          <div class="rz-row"><div class="rz-ic"><svg data-lucide="scale"></svg></div><div class="rz-tx"><b>Como foi calculado</b><span>${esc(comoFoi(e) || '—')} · ${esc(e.contraparte_nome || 'Empresa')}</span></div></div>
        </div>`;
    const titulo = cab(e.descricao || 'Movimento', `${dataBR(e.data)} · ${NAT[e.natureza] || e.natureza} · ${sinal(e.valor)}`);
    if (!divisivel) return abrirRegistro(p, e, titulo, infos);
    const perm = pode('financeiro.divisao.editar');
    if (!perm.ok) { abrirItem(titulo + `<div class="rz-sh-b">${infos}<p class="rz-desc" style="margin-top:10px">${esc(perm.textoCurto || 'Sem permissão para ajustar a divisão.')}</p></div>`); icones(); return; }
    const sheet = abrirItem(titulo + `<div class="rz-sh-b">${infos}<p class="text-xs text-center py-3" style="color:var(--sage)">Carregando a divisão…</p></div>`);
    if (!sheet) return;
    carregarDivisao(e).then(() => desenharAjuste(sheet, titulo, infos));
}
async function carregarDivisao(e) {
    AJ = { e, linhas: [], tinhaExcecao: false };
    try {
        const { data } = await dbAuth.rpc('fn_divisao_movimento', { p_origem_tipo: e.origem_tipo, p_origem_id: e.origem_id });
        AJ.linhas = (data || []).filter(d => d.pessoa_id).map(d => ({ pessoa_id: d.pessoa_id, nome: d.nome, percentual: num(d.percentual) }));
        AJ.tinhaExcecao = (data || []).some(d => d.origem === 'excecao');
    } catch (err) { console.warn('[pessoas] divisão', err); }
}
function desenharAjuste(sheet, titulo, infos) {
    const lista = (typeof pessoas !== 'undefined' && Array.isArray(pessoas)) ? pessoas : [];
    const fora = lista.filter(x => x.id && !AJ.linhas.some(l => l.pessoa_id === x.id)).sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    const soma = Math.round(AJ.linhas.reduce((t, l) => t + num(l.percentual), 0) * 100) / 100;
    const ok = AJ.linhas.length > 0 && Math.abs(soma - 100) < 0.01;
    const base = num(AJ.e.valor_movimento);
    const motivoAtual = sheet.querySelector('#pes-aj-motivo')?.value || '';
    sheet.innerHTML = '<div class="rz-grab"></div>' + titulo + `<div class="rz-sh-b">${infos}
        <div class="rz-group">Divisão deste item</div>
        <div class="rz-card rz-list">${AJ.linhas.map((l, i) => `<div class="rz-row rz-pes-div">
            <div class="rz-tx"><b>${esc(l.nome)}</b><span>${base ? esc(moeda(base * num(l.percentual) / 100)) : ''}</span></div>
            <input type="number" inputmode="decimal" step="0.01" min="0" max="100" data-pct="${i}" value="${num(l.percentual)}" aria-label="Percentual de ${esc(l.nome)}"><span class="rz-pes-pc">%</span>
            <button type="button" class="rz-pes-tirar" data-tirar="${i}" aria-label="Tirar ${esc(l.nome)}"><svg data-lucide="trash-2"></svg></button></div>`).join('')}
          ${fora.length ? `<div class="rz-row"><div class="rz-tx" style="flex:1"><select id="pes-aj-add" aria-label="Adicionar pessoa"><option value="">+ Adicionar pessoa</option>${fora.map(x => `<option value="${esc(x.id)}">${esc(x.nome)}</option>`).join('')}</select></div></div>` : ''}
        </div>
        <div class="rz-pes-soma${ok ? '' : ' rz-bad'}"><span>Soma</span><b>${soma.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%${ok ? '' : ' · precisa dar 100%'}</b></div>
        <div class="rz-f" style="margin-top:12px"><label>Motivo do ajuste <i>*</i></label><input type="text" id="pes-aj-motivo" maxlength="500" placeholder="Ex.: Paulo pagou a parte dele direto à Marina" value="${esc(motivoAtual)}"></div>
        <small class="rz-hint">Vale só para este item; a divisão do ativo e do contrato continua a mesma. Fica no registro: quem ajustou, quando e por quê.</small>
        </div><div class="rz-sh-f">${AJ.tinhaExcecao ? '<button type="button" class="rz-btn rz-btn-2" data-padrao>Voltar à divisão padrão</button>' : ''}<button type="button" class="rz-btn rz-btn-1${AJ.tinhaExcecao ? '' : ' rz-wide'}" data-salvar ${ok ? '' : 'disabled'}>Salvar ajuste</button></div>`;
    if (sheet.id === 'rz-sheet-2') { const x = sheet.querySelector('.rz-sh-h .rz-x'); if (x) { x.classList.add('rz-voltar'); x.setAttribute('aria-label', 'Voltar'); x.innerHTML = '<svg data-lucide="chevron-left"></svg>'; } }
    sheet.querySelectorAll('[data-pct]').forEach(el => el.addEventListener('change', () => { AJ.linhas[Number(el.dataset.pct)].percentual = num(String(el.value).replace(',', '.')); desenharAjuste(sheet, titulo, infos); }));
    sheet.querySelectorAll('[data-tirar]').forEach(el => el.addEventListener('click', () => { AJ.linhas.splice(Number(el.dataset.tirar), 1); desenharAjuste(sheet, titulo, infos); }));
    sheet.querySelector('#pes-aj-add')?.addEventListener('change', (ev) => {
        const x = lista.find(y => y.id === ev.target.value); if (!x) return;
        AJ.linhas.push({ pessoa_id: x.id, nome: x.nome, percentual: 0 }); desenharAjuste(sheet, titulo, infos);
    });
    sheet.querySelector('[data-salvar]')?.addEventListener('click', () => gravarAjuste(sheet, AJ.linhas.map(l => ({ pessoa_id: l.pessoa_id, percentual: num(l.percentual), modo: 'percentual' }))));
    sheet.querySelector('[data-padrao]')?.addEventListener('click', () => gravarAjuste(sheet, []));
    icones();
}
async function gravarAjuste(sheet, itens) {
    const motivo = String(sheet.querySelector('#pes-aj-motivo')?.value || '').trim();
    if (!motivo) { rzToast('Diga o motivo do ajuste.', { tipo: 'danger' }); sheet.querySelector('#pes-aj-motivo')?.focus(); return; }
    const { data, error } = await dbAuth.rpc('fn_divisao_excecao_definir', { p_origem_tipo: AJ.e.origem_tipo, p_origem_id: AJ.e.origem_id, p_motivo: motivo, p_itens: itens });
    if (error) { rzToast(error.message, { tipo: 'danger' }); return; }
    rzToast(data?.mensagem || 'Feito.', { tipo: data?.ok ? 'success' : 'danger' });
    if (!data?.ok) return;
    await recarregarExtrato();
}
async function recarregarExtrato() {
    if (AJ_FORA) { const f = AJ_FORA; AJ_FORA = null; g('fecharSheet')?.(); await f(); return; } // v1.1.0 — veio do relatório
    g('fecharSheet')?.();                                   // fecha o item (nível 2)
    const chave = EXT_ATUAL?.chave;
    await pessoasRender(CTX);                               // números da lista e do topo vêm do banco de novo
    if (chave) abrirExtrato(chave);
}
// retirada ou acerto (repasse): as ações de hoje, sem sair do extrato
function abrirRegistro(p, e, titulo, infos) {
    const retirada = e.natureza === 'distribuicao' || e.natureza === 'extraordinaria';
    const perm = pode(retirada ? 'repasses.registrar' : 'repasses.excluir');
    const sheet = abrirItem(titulo + `<div class="rz-sh-b">${infos}
        ${!perm.ok ? `<p class="rz-desc" style="margin-top:10px">${esc(perm.textoCurto || 'Sem permissão para mexer neste registro.')}</p>`
        : retirada ? `<button type="button" class="rz-act" data-ret><div class="rz-ic"><svg data-lucide="pencil"></svg></div><div>Editar a retirada<small>Extraordinária ou do fluxo, dividir em partes, excluir</small></div></button>`
        : `<button type="button" class="rz-act" data-desf><div class="rz-ic rz-bad"><svg data-lucide="undo-2"></svg></div><div>Desfazer este registro<small>O valor volta a ficar pendente entre as duas pontas</small></div></button>`}
        </div>`);
    if (!sheet) return;
    sheet.querySelector('[data-ret]')?.addEventListener('click', async () => {
        const achou = await CTX.acoesRetirada?.(e.origem_id);
        if (!achou) rzToast('Retirada de outro ano. Troque o mês.', { tipo: 'info' });
    });
    sheet.querySelector('[data-desf]')?.addEventListener('click', async () => {
        const sim = await rzConfirmar({ titulo: 'Desfazer este registro?', impacto: `${moeda(e.valor_movimento)} · ${dataBR(e.data)}. O valor volta a ficar pendente entre as duas pontas.`, rotuloConfirmar: 'Desfazer', destrutivo: true });
        if (!sim) return;
        const { data, error } = await dbAuth.rpc('fn_acerto_desfazer', { p_acerto_id: e.origem_id });
        if (error) { rzToast(error.message, { tipo: 'danger' }); return; }
        rzToast(data?.mensagem || 'Feito.', { tipo: data?.ok ? 'success' : 'danger' });
        if (data?.ok) await recarregarExtrato();
    });
    icones();
}

// ---------------------------------------------------------------- quitar
function escolherQuitar(p, abertos) {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho');
    if (!abrirSheet || !cab) return;
    if (abertos.length === 1) { g('fecharSheet')?.(); quitarLinha(p, abertos[0]); return; }
    const sheet = abrirSheet(cab('Quitar', `${p.nome} · escolha o que foi pago`) + `<div class="rz-sh-b"><div class="rz-card rz-list">` +
        abertos.map((l, i) => `<div class="rz-row rz-link" role="button" tabindex="0" data-q="${i}"><div class="rz-ic${l.valor > 0 ? ' rz-ok' : ''}"><svg data-lucide="${l.valor > 0 ? 'arrow-down-left' : 'arrow-up-right'}"></svg></div>
            <div class="rz-tx"><b>${l.valor > 0 ? `${esc(l.contraparteNome)} deve a ${esc(p.nome)}` : `${esc(p.nome)} deve a ${esc(l.contraparteNome)}`}</b><span>${esc(NAT[l.natureza] || l.natureza)}</span></div>
            <div class="rz-rt"><b>${esc(moeda(Math.abs(l.valor)))}</b></div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>`).join('') + '</div></div>');
    sheet.querySelectorAll('[data-q]').forEach(el => el.addEventListener('click', () => { g('fecharSheet')?.(); quitarLinha(p, abertos[Number(el.dataset.q)]); }));
    icones();
}
// v1.4.0 — pessoa com pessoa (ou com a empresa) segue pelo Quitar do financeiro.js; se uma das pontas é parte, registra daqui
function quitarLinha(p, l) {
    if (p.parteId || l.contraparteTipo === 'parte') return quitarComParte(p, l);
    CTX.quitar?.(p, l);
}
function quitarComParte(p, l) {
    const abrirSheetForm = g('abrirSheetForm');
    if (!abrirSheetForm) return;
    const recebe = l.valor > 0;
    const minha = { pessoa: p.pessoaId || null, parte: p.parteId || null };
    const outra = l.contraparteTipo === 'caixa' ? { pessoa: null, parte: null }
        : l.contraparteTipo === 'parte' ? { pessoa: null, parte: l.contraparteId } : { pessoa: l.contraparteId, parte: null };
    const de = recebe ? outra : minha, para = recebe ? minha : outra;
    const quem = recebe ? `${l.contraparteNome} paga a ${p.nome}` : `${p.nome} paga a ${l.contraparteNome}`;
    const pend = Math.round(Math.abs(l.valor) * 100) / 100;
    const hoje = new Date().toISOString().slice(0, 10);
    abrirSheetForm({
        titulo: 'Quitar', sub: `${quem} · ${NAT[l.natureza] || l.natureza}`, rotuloSalvar: 'Registrar quitação',
        corpo: `<p class="rz-desc" style="margin:0 0 10px">Pendente: <b>${esc(moeda(pend))}</b>. Quitar não é despesa nova: é o registro do pagamento. Valor menor deixa o resto pendente.</p>
            <div class="rz-f2 rz-f2-curto">
                <div class="rz-f"><label>Valor (R$) <i>*</i></label><input type="number" step="0.01" inputmode="decimal" id="pes-q-valor" value="${pend}"></div>
                <div class="rz-f"><label>Data <i>*</i></label><input type="date" id="pes-q-data" value="${hoje}"></div>
            </div>
            <div class="rz-f"><label>Como foi pago</label><select id="pes-q-meio"><option value="pix">Pix</option><option value="transferencia">Transferência</option><option value="dinheiro">Dinheiro</option><option value="outro">Outro</option></select></div>
            <div class="rz-f"><label>Observação</label><input type="text" id="pes-q-obs" placeholder="Opcional"></div>`,
        aoSalvar: async () => {
            const valor = parseFloat(document.getElementById('pes-q-valor')?.value);
            if (!(valor > 0)) { rzToast('Informe o valor.', { tipo: 'danger' }); return false; }
            const { data, error } = await dbAuth.rpc('fn_acerto_registrar', { p_cliente_id: CTX.cliente,
                p_de_pessoa_id: de.pessoa, p_para_pessoa_id: para.pessoa, p_de_parte_id: de.parte, p_para_parte_id: para.parte,
                p_valor: valor, p_data: document.getElementById('pes-q-data')?.value || hoje, p_natureza: l.natureza,
                p_meio: document.getElementById('pes-q-meio')?.value || 'pix', p_obs: document.getElementById('pes-q-obs')?.value || null });
            if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui registrar.', { tipo: 'danger' }); return false; }
            rzToast(data.mensagem || 'Quitação registrada.');
            pessoasRender(CTX);
            return true;
        },
    });
}
