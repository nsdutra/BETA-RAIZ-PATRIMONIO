// ============================================================================
// pecuaria-vacinas.js — Raiz Patrimônio · Pecuária · Vacinas do rebanho (campanhas, quem falta, registrar)
// Versão: 1.0.0 · 24/12/2026
//
// v1.0.0 (24/12/2026, sessão 20261224-1816-vacinas-rebanho, demanda e32bdcaf; FICHA_LEITE_L2_L3_VACINAS_RAIZ v1.1.0, seção 4, de acordo
// do Nicola 24/12 18:16) — criação: tela do programa Vacinas do rebanho e o cartão Vacinas na ficha do animal. As regras (idade, sexo,
// dose única, prazo) vêm da fn_sanidade_ler; a gravação é da fn_sanidade_aplicar. Carregado por cofre-controles.js e cofre-membros.js.
// ============================================================================
export const VERSAO = '1.0.0';

import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const erroDe = (e) => aviso(g('rzMensagemDeErro') ? g('rzMensagemDeErro')(e?.message || '') : (e?.message || 'Não deu certo.'), 'erro');
const dataBR = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '');
const dm = (iso) => dataBR(iso).slice(0, 5);
const hojeISO = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const dias = (iso) => Math.round((Date.parse(String(iso).slice(0, 10)) - Date.parse(hojeISO())) / 864e5);
const st = (tom, txt) => (g('renderStatus') ? g('renderStatus')(tom, txt) : esc(txt));
const animais = (n, c) => `${n} ${c?.codigo === 'vacina_brucelose' ? (n === 1 ? 'bezerra' : 'bezerras') : (n === 1 ? 'animal' : 'animais')}`;

let tela = null; // { a, r, aberta codigo da campanha, sel Set, busca, todas, abrirItem, mudou, aoFechar }

const ler = async (args) => { const { data, error } = await api.dbAuth.rpc('fn_sanidade_ler', args); if (error) throw error; return data; };
const aplicar = async (args) => { const { data, error } = await api.dbAuth.rpc('fn_sanidade_aplicar', { p_ativo_id: tela.a.id, p_canal: 'app', ...args }); if (error) throw error; return data; };

/** o: { ativo, abrirItem(id), aoFechar(mudou) }. */
export async function abrirVacinas(o) {
    if (!g('abrirSheet') || !o?.ativo?.id) return;
    let r;
    try { r = await ler({ p_ativo_id: o.ativo.id }); } catch (e) { erroDe(e); return; }
    if (!r?.pode_ver) { aviso('Seu perfil não vê as vacinas.', 'erro'); return; }
    const c = r.campanhas.find(x => x.ligada && !x.declaracao);
    tela = { a: o.ativo, r, aberta: c?.codigo || null, sel: new Set(), busca: '', todas: false, mudou: false, ...o };
    pintar();
}
function pintar() {
    const t = tela;
    g('abrirSheet')(g('rzSheetCabecalho')('Vacinas do rebanho', t.a.nome_exibicao || t.r.lote) + '<div class="rz-sh-b" id="vac-corpo"></div><div class="rz-sh-f hidden" id="vac-pe"></div>',
        { classe: 'rz-cheio', aoFechar: () => { if (t.mudou) { t.mudou = false; t.aoFechar?.(true); } } });
    desenhar();
}
async function reler() {
    try { tela.r = await ler({ p_ativo_id: tela.a.id }); } catch (e) { erroDe(e); }
    tela.sel = new Set(); desenhar();
}
const campanha = () => tela.r.campanhas.find(c => c.codigo === tela.aberta);
function etiqueta(c) {
    if (!c.ligada) return st('neu', 'Sem data');
    if (!c.prazo) return st('ok', 'Em dia');
    const n = dias(c.prazo);
    if (!c.declaracao && !c.faltam && c.feitos) return st('ok', 'Todas vacinadas');
    return st(n < 0 ? 'bad' : n <= 30 ? 'warn' : 'run', (n < 0 ? 'Venceu ' : 'até ') + dm(c.prazo));
}
function alertaHtml() {
    const c = tela.r.campanhas.find(x => x.ligada && !x.declaracao && x.prazo && x.faltam && dias(x.prazo) <= 30), d = tela.r.campanhas.find(x => x.declaracao && x.ligada && x.prazo);
    if (!c) return '';
    return `<div class="rz-card"><div class="rz-card-h"><h3>${esc(c.nome)}: vacinar até ${dm(c.prazo)}</h3></div><p class="rz-desc" style="margin:0">${c.faltam === 1 ? 'Falta' : 'Faltam'} ${animais(c.faltam, c)}.${d ? ` Declarar até ${dataBR(d.prazo)}.` : ''}</p></div>`;
}
function desenhar() {
    const el = document.getElementById('vac-corpo'); if (!el) return;
    const { r } = tela, c = campanha();
    el.innerHTML = alertaHtml() + `<div class="rz-card"><div class="rz-card-h"><h3>Campanhas</h3></div><div class="rz-list">${r.campanhas.map(x => `<div class="rz-row rz-link" role="button" tabindex="0" data-vac-camp="${esc(x.codigo)}">
            <div class="rz-tx"><b>${esc(x.nome)}</b><span>${esc(x.regra)}</span></div><div class="rz-rt">${etiqueta(x)}</div></div>`).join('')}</div></div>` + (c ? campanhaHtml(c) : '');
    ligar(el); pintarPe(); icones();
}
function campanhaHtml(c) {
    const q = tela.busca.toLowerCase().replace(/\s/g, ''), L = c.faltam_lista.filter(x => !q || x.b.toLowerCase().replace(/\s/g, '').includes(q)), V = tela.todas || q ? L : L.slice(0, 12), pode = tela.r.pode_registrar;
    const linha = (x) => `<label class="rz-row rz-chk">${pode ? `<input type="checkbox" data-vac-sel="${esc(x.id)}" ${tela.sel.has(x.id) ? 'checked' : ''}>` : ''}<div class="rz-tx"><b>${esc(x.b)}</b><span>${x.nasc ? 'nasceu ' + dataBR(x.nasc) : 'sem nascimento'}</span></div>
        ${x.ate && dias(x.ate) <= 15 ? `<div class="rz-rt">${st(dias(x.ate) <= 7 ? 'bad' : 'warn', 'até ' + dm(x.ate))}</div>` : ''}</label>`;
    return `<div class="rz-card"><div class="rz-card-h"><h3>${esc(c.nome)}</h3><span class="rz-sub">${c.prazo ? 'até ' + dataBR(c.prazo) : ''}</span></div>
            <div class="rz-kpis" style="margin-bottom:8px"><div class="rz-kpi"><small>Vacinados</small><b>${c.feitos}</b></div><div class="rz-kpi"><small>Faltam</small><b>${c.faltam}</b></div></div>
            ${c.codigo === 'vacina_brucelose' ? '<p class="rz-desc" style="margin:0 0 8px">Quem aplica é o veterinário cadastrado no órgão de defesa. Aqui você registra.</p>' : ''}
            ${c.faltam > 12 ? `<div class="rz-f" style="margin:0 0 8px"><label for="vac-busca">Brinco</label><input id="vac-busca" autocomplete="off" placeholder="Digite o número" value="${esc(tela.busca)}"></div>` : ''}
            ${pode && L.length > 1 ? `<button type="button" class="rz-btn rz-btn-3 rz-wide" data-vac-todas>${L.every(x => tela.sel.has(x.id)) ? 'Desmarcar' : 'Marcar'} ${q ? 'estes' : 'todos'} ${L.length}</button>` : ''}
            <div class="rz-list">${V.map(linha).join('') || `<p class="rz-desc">${q ? 'Nenhum animal com esse brinco.' : 'Ninguém falta nesta etapa.'}</p>`}</div>
            ${V.length < L.length ? `<button type="button" class="rz-btn rz-btn-3 rz-wide" data-vac-mais>Ver os ${L.length}</button>` : ''}
            ${pode && c.feitos ? `<button type="button" class="rz-btn rz-btn-2 rz-wide" data-vac-concluir style="margin-top:8px">Concluir a etapa</button>` : ''}</div>
        ${c.feitos ? `<div class="rz-card"><div class="rz-card-h"><h3>Vacinados · ${c.feitos}</h3></div><div class="rz-list">${c.feitos_lista.slice(0, tela.todosF ? 9999 : 6).map(x => `<div class="rz-row ${pode ? 'rz-link' : ''}" ${pode ? `role="button" tabindex="0" data-vac-feito="${esc(x.id)}"` : ''}><div class="rz-tx"><b>${esc(x.b)}</b><span>${esc([x.vacina, x.veterinario].filter(Boolean).join(' · '))}</span></div><div class="rz-rt"><span class="rz-sub">${dataBR(x.data)}</span></div></div>`).join('')}</div>
            ${c.feitos > 6 && !tela.todosF ? `<button type="button" class="rz-btn rz-btn-3 rz-wide" data-vac-maisf>Ver os ${c.feitos}</button>` : ''}</div>` : ''}
        ${c.passaram ? `<div class="rz-card"><button type="button" class="rz-lt-falta" data-vac-passou aria-expanded="${!!tela.verP}"><b>Passaram da idade sem registro · ${c.passaram}</b><i data-lucide="${tela.verP ? 'chevron-up' : 'chevron-down'}"></i></button>
            <p class="rz-desc" style="margin:0">Completaram 8 meses neste semestre. Se já foram vacinadas, toque no brinco e registre a data certa.</p>${tela.verP ? `<div class="rz-lt-brs">${c.passaram_lista.map(x => pode ? `<button type="button" class="rz-chip" data-vac-um="${esc(x.id)}">${esc(x.b)}</button>` : `<span class="rz-chip">${esc(x.b)}</span>`).join('')}</div>` : ''}</div>` : ''}`;
}
function pintarPe() {
    const pe = document.getElementById('vac-pe'); if (!pe) return;
    const n = tela.sel.size; pe.classList.toggle('hidden', !n);
    pe.innerHTML = n ? `<button type="button" class="rz-btn rz-btn-1 rz-wide" data-vac-registrar>Registrar vacina · ${n}</button>` : '';
    pe.querySelector('[data-vac-registrar]')?.addEventListener('click', () => registrar([...tela.sel]));
}
function ligar(el) {
    const toque = (sel, fn) => el.querySelectorAll(sel).forEach(x => x.addEventListener('click', () => fn(x)));
    toque('[data-vac-camp]', x => {
        const c = tela.r.campanhas.find(k => k.codigo === x.dataset.vacCamp);
        if (!c.ligada) { if (tela.r.pode_registrar) ligarCampanha(c); return; }
        if (c.declaracao) { tela.abrirItem?.(c.item_id); return; }
        Object.assign(tela, { aberta: c.codigo, sel: new Set(), busca: '', todas: false, todosF: false, verP: false }); desenhar();
    });
    el.querySelectorAll('[data-vac-sel]').forEach(x => x.addEventListener('change', () => { x.checked ? tela.sel.add(x.dataset.vacSel) : tela.sel.delete(x.dataset.vacSel); pintarPe(); }));
    toque('[data-vac-todas]', () => {
        const q = tela.busca.toLowerCase().replace(/\s/g, ''), L = campanha().faltam_lista.filter(x => !q || x.b.toLowerCase().replace(/\s/g, '').includes(q)), tudo = L.every(x => tela.sel.has(x.id));
        L.forEach(x => (tudo ? tela.sel.delete(x.id) : tela.sel.add(x.id))); desenhar();
    });
    toque('[data-vac-mais]', () => { tela.todas = true; desenhar(); });
    toque('[data-vac-maisf]', () => { tela.todosF = true; desenhar(); });
    toque('[data-vac-passou]', () => { tela.verP = !tela.verP; desenhar(); });
    toque('[data-vac-um]', x => registrar([x.dataset.vacUm]));
    toque('[data-vac-concluir]', concluir);
    toque('[data-vac-feito]', x => desfazer(x.dataset.vacFeito));
    el.querySelector('#vac-busca')?.addEventListener('input', (ev) => { tela.busca = ev.target.value; desenhar(); const b = document.getElementById('vac-busca'); if (b) { b.focus(); b.setSelectionRange(b.value.length, b.value.length); } });
}
/** Grava e relê; a função do banco confere idade, sexo, data e dose repetida e diz o motivo. */
async function gravar(args) {
    try { const d = await aplicar({ p_campanha: tela.aberta, ...args }); tela.mudou = true; aviso(d.aviso || d.mensagem, d.aviso ? 'aviso' : 'success'); await reler(); return true; } catch (e) { erroDe(e); return false; }
}
function registrar(ids) {
    const c = campanha(), V = c.vacinas || [];
    g('abrirSheetForm')({ titulo: 'Registrar vacina', sub: `${c.nome} · ${ids.length === 1 ? 'brinco ' + ([...c.faltam_lista, ...c.passaram_lista].find(x => x.id === ids[0])?.b || '') : animais(ids.length, c)}`, rotuloSalvar: 'Salvar', empilhar: true,
        corpo: (el) => { el.innerHTML = `<div class="rz-f"><label for="vac-data">Dia da vacina</label><input type="date" id="vac-data" max="${hojeISO()}" value="${hojeISO()}"></div>
            ${V.length > 1 ? `<div class="rz-f"><label>Vacina</label><div class="rz-seg">${V.map(v => `<button type="button" data-vac-tipo="${esc(v)}" aria-pressed="false">${esc(v)}</button>`).join('')}</div></div>` : ''}
            <div class="rz-f"><label for="vac-vet">Veterinário</label><input id="vac-vet" autocomplete="off" placeholder="Nome e CRMV" value="${esc(tela.vet || '')}"></div>`;
            el.querySelectorAll('[data-vac-tipo]').forEach(b => b.addEventListener('click', () => el.querySelectorAll('[data-vac-tipo]').forEach(x => { x.classList.toggle('rz-on', x === b); x.setAttribute('aria-pressed', String(x === b)); }))); },
        aoSalvar: async (el) => {
            const vac = V.length > 1 ? el.querySelector('[data-vac-tipo].rz-on')?.dataset.vacTipo : V[0];
            if (!vac) { aviso('Escolha a vacina: ' + V.join(' ou ') + '.', 'erro'); return false; }
            tela.vet = el.querySelector('#vac-vet').value.trim();
            return gravar({ p_membros: ids, p_data: el.querySelector('#vac-data').value || null, p_vacina: vac, p_veterinario: tela.vet || null });
        } });
}
async function desfazer(id) {
    const x = campanha().feitos_lista.find(f => f.id === id);
    if (await g('rzPerguntar')({ titulo: 'Tirar a vacina?', impacto: `${x.b} volta para a lista de quem falta.`, rotuloConfirmar: 'Tirar' })) gravar({ p_membros: [id], p_acao: 'desfazer' });
}
async function concluir() {
    const c = campanha(), d = tela.r.campanhas.find(x => x.declaracao && x.ligada && x.prazo);
    if (await g('rzPerguntar')({ titulo: 'Concluir a etapa?', impacto: `${animais(c.feitos, c)} com vacina.${c.faltam ? ` Sem vacina: ${c.faltam}.` : ''}${d ? ` Falta declarar até ${dataBR(d.prazo)}.` : ''}`, rotuloConfirmar: 'Concluir' })) gravar({ p_acao: 'concluir' });
}
function ligarCampanha(c) {
    g('abrirSheetForm')({ titulo: c.declaracao ? 'Ligar a declaração' : 'Ligar a vacina', sub: c.nome, rotuloSalvar: 'Ligar', empilhar: true,
        corpo: (el) => { el.innerHTML = `<div class="rz-f"><label for="vac-prazo">Fazer até</label><input type="date" id="vac-prazo" min="${hojeISO()}"></div>${c.declaracao ? '' : '<p class="rz-desc">Use a data que o veterinário definiu.</p>'}`; },
        aoSalvar: async (el) => {
            const v = el.querySelector('#vac-prazo').value; if (!v) { aviso('Diga a data.', 'erro'); return false; }
            const ok = await gravar({ p_campanha: c.codigo, p_acao: 'ligar', p_data: v }); if (ok && !c.declaracao) { tela.aberta = c.codigo; desenhar(); } return ok;
        } });
}

/** Cartão "Vacinas" na ficha do animal: o que tomou e o que falta. Sem vacina e sem falta, não aparece. */
export async function cartaoDoAnimal(alvo, membroId) {
    let r; try { r = await ler({ p_membro_id: membroId }); } catch (e) { console.warn('[pecuaria-vacinas]', e?.message || e); return; }
    if (!alvo?.isConnected || !r?.pode_ver || !(r.vacinas?.length || r.falta?.length)) return;
    alvo.innerHTML = `<div class="rz-group rz-group-t"><span>Vacinas</span></div><div class="rz-card rz-list">${(r.falta || []).map(x => `<div class="rz-row"><div class="rz-ic"><i data-lucide="syringe"></i></div><div class="rz-tx"><b>${esc(x.nome)}</b><span>Falta</span></div><div class="rz-rt">${x.prazo ? st(dias(x.prazo) < 0 ? 'bad' : 'warn', 'até ' + dm(x.prazo)) : ''}</div></div>`).join('')}
        ${(r.vacinas || []).map(x => `<div class="rz-row"><div class="rz-ic"><i data-lucide="syringe"></i></div><div class="rz-tx"><b>${esc(x.nome)}</b><span>${esc([x.vacina, x.veterinario].filter(Boolean).join(' · '))}</span></div><div class="rz-rt"><span class="rz-sub">${dataBR(x.data)}</span></div></div>`).join('')}</div>`;
    icones();
}
