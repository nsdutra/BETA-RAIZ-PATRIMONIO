// ============================================================================
// pecuaria-valor.js — Raiz Patrimônio · Pecuária · Valor do rebanho (ver, simular, configurar preços e atualizar em lote)
// Versão: 1.0.0 · 25/12/2026
//
// v1.0.0 (25/12/2026, sessão 20261225-0830-valor-rebanho, demanda 12787b01; FICHA_VALOR_DO_REBANHO_RAIZ v1.1.0, de acordo do Nicola
// 25/12 08:17) — criação. Abre pelo card "Valor do bem" do lote (cofre-ativos.js). Mostra o valor estimado do rebanho numa data, por
// categoria e por animal; três controles simulam na hora e "Ver todos os preços" abre a curva inteira. Simular não grava nada. "Guardar
// preços" vale para a empresa; "Atualizar valor" grava o total de um ou mais lotes na data escolhida. A conta mora no banco (CAN-02):
// fn_rebanho_valor_estimar, fn_rebanho_valor_salvar e fn_rebanho_valor_aplicar.
// ============================================================================
export const VERSAO = '1.0.0';

import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const erroDe = (e) => aviso(g('rzMensagemDeErro') ? g('rzMensagemDeErro')(e?.message || '') : (e?.message || 'Não deu certo.'), 'erro');
const reais = (v) => 'R$ ' + Math.round(Number(v || 0)).toLocaleString('pt-BR');
const nf = (n, c = 0) => Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: c });
const animais = (n) => `${nf(n)} ${n === 1 ? 'animal' : 'animais'}`;
const dataBR = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '');
const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hoje = () => isoLocal(new Date());
const fimMesPassado = () => { const d = new Date(); return isoLocal(new Date(d.getFullYear(), d.getMonth(), 0)); };
const lerNum = (t) => { const s = String(t || '').replace(/[^\d,.-]/g, ''); const n = Number(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/\.(?=\d{3}(\D|$))/g, '')); return s && Number.isFinite(n) ? n : null; };
const PLURAL = { vaca: 'Vacas', novilha: 'Novilhas', bezerra: 'Bezerras', bezerro: 'Bezerros', garrote: 'Garrotes', boi: 'Bois', touro: 'Touros' };
const SING = { vaca: 'Vaca', novilha: 'Novilha', bezerra: 'Bezerra', bezerro: 'Bezerro', garrote: 'Garrote', boi: 'Boi', touro: 'Touro' };
const nomeFaixa = (f) => SING[f.categoria] + (f.prenhe ? ' prenhe' : f.ate && f.de ? ` de ${f.de} a ${f.ate} meses` : f.ate ? ` até ${f.ate} meses` : f.de ? ` com mais de ${f.de} meses` : '');

let S = null; // { a, ctx, data, r, cfg preços na tela, base preços guardados, aberta, todos, precos, busca, seq, timer }

/** a = { id, cliente_id, nome_exibicao }; ctx.aoMudar(lotes) avisa os valores gravados */
export async function abrirValorDoRebanho(a, ctx = {}) {
    if (!a || !g('abrirSheet') || !g('rzSheetCabecalho')) return;
    S = { a, ctx, data: hoje(), r: null, cfg: null, base: null, aberta: null, todos: 10, precos: false, busca: '', seq: 0, timer: 0 };
    abrirFolha();
    await calcular(true);
}
function abrirFolha() {
    g('abrirSheet')(g('rzSheetCabecalho')('Valor do rebanho', S.a.nome_exibicao || '') + '<div class="rz-sh-b" id="vrb-corpo"><p class="rz-desc">Calculando…</p></div><div class="rz-sh-f hidden" id="vrb-pe"></div>', { classe: 'rz-cheio' });
}
const el = (id) => document.getElementById(id);
const mudou = () => JSON.stringify(S.cfg) !== JSON.stringify(S.base);
const soPrecos = (c) => { const { data_preco, fonte, da_empresa, ...p } = c; return p; };

async function calcular(tudo) {
    const n = ++S.seq;
    el('vrb-num')?.style.setProperty('opacity', '.45');
    const { data, error } = await api.dbAuth.rpc('fn_rebanho_valor_estimar', { p_ativo_id: S.a.id, p_data: S.data, p_config: S.cfg && mudou() ? S.cfg : null });
    if (!S || n !== S.seq) return;
    if (error) { erroDe(error); el('vrb-num')?.style.removeProperty('opacity'); if (!S.r && el('vrb-corpo')) el('vrb-corpo').innerHTML = '<p class="rz-desc">Não consegui calcular agora.</p>'; return; }
    if (!data?.pode_ver) { el('vrb-corpo').innerHTML = '<p class="rz-desc">Seu perfil não vê o rebanho.</p>'; return; }
    S.r = data;
    if (!S.cfg) { S.origem = data.config; S.base = soPrecos(data.config); S.cfg = soPrecos(data.config); }
    if (tudo) pintar(); else pintarResultado();
}
const daquiAPouco = () => { clearTimeout(S.timer); el('vrb-num')?.style.setProperty('opacity', '.45'); S.timer = setTimeout(() => calcular(false), 350); };

// ============================================================================ telas
function pintar() {
    const c = el('vrb-corpo'); if (!c) return;
    if (!S.r.animais && S.data === hoje()) { c.innerHTML = '<div class="rz-card"><p class="rz-desc" style="margin:0">Este lote ainda não tem animais cadastrados.</p></div>'; return; }
    const fm = fimMesPassado(), op = S.escolhe ? 'outra' : S.data === hoje() ? 'hoje' : S.data === fm ? 'fm' : 'outra';
    c.innerHTML = `<div class="rz-card"><div id="vrb-topo"></div>
            <div class="rz-seg" style="margin:12px 0 0">${[['hoje', 'Hoje'], ['fm', dataBR(fm).slice(0, 5)], ['outra', op === 'outra' && !S.escolhe ? dataBR(S.data) : 'Outra data']].map(([k, t]) => `<button type="button" data-vrb-dia="${k}" class="${k === op ? 'rz-on' : ''}" aria-pressed="${k === op}">${t}</button>`).join('')}</div>
            <div class="rz-f ${S.escolhe ? '' : 'hidden'}" style="margin:10px 0 0"><label for="vrb-data">Valor em</label><input type="date" id="vrb-data" max="${hoje()}" value="${S.data}"></div></div>
        <div class="rz-card"><div class="rz-card-h"><h3>Simular</h3><button type="button" class="rz-btn rz-btn-3 rz-sm hidden" id="vrb-desfazer">Desfazer</button></div>
            ${regua('ajuste_pct', 'Aumentar ou baixar tudo', -40, 40, 5)}${regua('desconto_pct', 'Desconto de venda', 0, 50, 5)}${regua('valor_por_litro', 'Cada litro a mais da vaca', 0, 600, 25)}
            <button type="button" class="rz-lt-falta" id="vrb-abre-precos" aria-expanded="${S.precos}"><b>Ver todos os preços</b><i data-lucide="${S.precos ? 'chevron-up' : 'chevron-down'}"></i></button>
            <div id="vrb-precos">${S.precos ? precosHtml() : ''}</div></div>
        <div id="vrb-res"></div>`;
    ligar(c); pintarResultado();
}
const textoRegua = (k) => (k === 'valor_por_litro' ? reais(S.cfg[k]) : (k === 'ajuste_pct' && S.cfg[k] > 0 ? '+' : '') + nf(S.cfg[k], 1).replace('-', '−') + '%');
function regua(k, nome, mi, ma, passo) {
    const v = Number(S.cfg[k]);
    return `<div style="margin:0 0 12px"><label for="vrb-${k}" class="rz-lt-l" style="display:flex;color:inherit;font-weight:500"><span>${nome}</span><b data-vrb-tx="${k}">${textoRegua(k)}</b></label>
        <input type="range" id="vrb-${k}" data-vrb-regua="${k}" min="${Math.min(mi, v)}" max="${Math.max(ma, v)}" step="${passo}" value="${v}" style="width:100%;height:32px;accent-color:var(--ramo-acc)"></div>`;
}
const campo = (id, nome, v, suf = 'R$') => `<label class="rz-lt-l" style="padding:6px 0;border-top:1px solid var(--line);align-items:center"><span>${esc(nome)}</span><span style="display:flex;align-items:center;gap:6px;flex:none"><small class="rz-sub">${suf}</small><input data-vrb-campo="${id}" inputmode="decimal" autocomplete="off" value="${nf(v, 1)}" style="width:92px;height:40px;text-align:right;border:1px solid var(--line);border-radius:10px;padding:0 10px;font:inherit;background:var(--card);color:inherit"></span></label>`;
function precosHtml() {
    const c = S.cfg;
    return `<div class="rz-sec-t" style="margin:10px 0 4px">Vaca</div>${campo('vaca_base', `Com ${nf(c.litros_base)} litros por dia`, c.vaca_base)}${campo('valor_por_litro', 'Cada litro a mais ou a menos', c.valor_por_litro)}${campo('vaca_piso', 'Valor mínimo', c.vaca_piso)}${campo('vaca_teto', 'Valor máximo', c.vaca_teto)}
        <div class="rz-sec-t" style="margin:14px 0 4px">Vaca, pelo número de partos</div>${c.fator_partos.map((f, i) => campo('p' + i, i < 5 ? `${i + 1}º parto` : '6 partos ou mais', f * 100, '%')).join('')}
        <div class="rz-sec-t" style="margin:14px 0 4px">Outros animais</div>${c.faixas.map((f, i) => [f.categoria === 'touro' ? 1 : 0, campo('f' + i, nomeFaixa(f), f.valor)]).sort((x, y) => x[0] - y[0]).map(x => x[1]).join('')}${campo('fator_corte', 'Fêmea jovem cruzada de corte (Nelore, Angus)', c.fator_corte * 100, '%')}`;
}
function pintarResultado() {
    const r = S.r, t = el('vrb-topo'), res = el('vrb-res'), pe = el('vrb-pe'); if (!t || !res) return;
    const at = r.atual || {}, dif = at.valor ? (r.total / at.valor - 1) * 100 : null;
    t.innerHTML = `<div class="rz-res-num" id="vrb-num"><b>${reais(r.total)}</b></div>
        <p class="rz-desc" style="margin:2px 0 0">${animais(r.animais)} · ${reais(r.animais ? r.total / r.animais : 0)} por animal</p>
        <p class="rz-desc" style="margin:2px 0 0">${at.valor ? `Registrado: ${reais(at.valor)} em ${dataBR(at.data)}${Math.abs(dif) >= 0.1 ? ` · ${dif > 0 ? '+' : '−'}${nf(Math.abs(dif), 1)}%` : ''}` : 'Nenhum valor registrado ainda'}</p>`;
    el('vrb-desfazer')?.classList.toggle('hidden', !mudou());
    const lista = r.lista.filter(x => !S.busca || String(x[1]).toLowerCase().includes(S.busca)), mostra = lista.slice(0, S.todos);
    res.innerHTML = `<div class="rz-card"><div class="rz-card-h"><h3>Por categoria</h3><span class="rz-sub">média por animal</span></div>${r.categorias.map(c => { const on = S.aberta === c.codigo; return `<div class="rz-lt-g"><button type="button" data-vrb-cat="${esc(c.codigo)}" aria-expanded="${on}">
            <span class="rz-lt-l"><b>${esc(PLURAL[c.codigo] || c.nome)} <small class="rz-sub">${nf(c.n)}</small></b><b class="rz-lt-n">${reais(c.total)}</b></span>
            <span class="rz-lt-bar"><i style="width:${r.total ? c.total / r.total * 100 : 0}%"></i></span><span class="rz-lt-l rz-desc"><span>${nf(r.total ? c.total / r.total * 100 : 0)}% do valor</span><span>${reais(c.total / c.n)}</span></span></button>
            ${on ? `<table class="rz-lt-tab"><thead><tr><th>Faixa</th><th>Qtde</th><th>Média</th></tr></thead><tbody>${c.faixas.map(f => `<tr><td>${esc(f.nome)}</td><td>${nf(f.n)}</td><td>${reais(f.total / f.n)}</td></tr>`).join('')}</tbody></table>` : ''}</div>`; }).join('')}</div>
        <div class="rz-card"><div class="rz-card-h"><h3>Por animal</h3></div><div class="rz-f" style="margin:0"><label for="vrb-busca">Brinco</label><input id="vrb-busca" autocomplete="off" autocapitalize="characters" value="${esc(S.busca.toUpperCase())}" placeholder="Digite o número"></div>
            <div id="vrb-lista">${listaHtml(lista, mostra)}</div></div>
        ${r.historico.length ? `<div class="rz-card"><div class="rz-card-h"><h3>Valores registrados</h3></div><table class="rz-lt-tab"><tbody>${r.historico.map(h => `<tr><td>${dataBR(h.data)}</td><td><b>${reais(h.valor)}</b></td></tr>`).join('')}</tbody></table></div>` : ''}
        <p class="rz-desc" style="margin:10px 4px">${S.origem.da_empresa ? `Preços da empresa, guardados em ${dataBR(S.origem.data_preco)}.` : `Referência do Raiz: ${esc(S.origem.fonte || '')}.`} Estimativa para gestão, não é laudo. Idade, partos e litros são os da data; o rebanho é o de hoje.</p>`;
    res.querySelectorAll('[data-vrb-cat]').forEach(b => b.addEventListener('click', () => { S.aberta = S.aberta === b.dataset.vrbCat ? null : b.dataset.vrbCat; pintarResultado(); }));
    ligarLista(res);
    res.querySelector('#vrb-busca')?.addEventListener('input', (ev) => { S.busca = ev.target.value.trim().toLowerCase(); S.todos = 10; const L = S.r.lista.filter(x => !S.busca || String(x[1]).toLowerCase().includes(S.busca)); el('vrb-lista').innerHTML = listaHtml(L, L.slice(0, S.todos)); ligarLista(res); });
    if (pe && r.pode_editar && r.animais) {
        pe.classList.remove('hidden');
        pe.innerHTML = `${mudou() ? '<button type="button" class="rz-btn rz-btn-2" id="vrb-guardar">Guardar preços</button>' : ''}<button type="button" class="rz-btn rz-btn-1" id="vrb-aplicar" style="flex:1">Atualizar valor</button>`;
        el('vrb-guardar')?.addEventListener('click', guardar); el('vrb-aplicar').addEventListener('click', aplicar);
    }
    icones();
}
function listaHtml(L, m) {
    if (!L.length) return '<p class="rz-desc" style="margin:8px 0 0">Nenhum animal com esse brinco.</p>';
    return `<table class="rz-lt-tab"><thead><tr><th>Brinco</th><th>Tipo</th><th>L/dia</th><th>Valor</th></tr></thead><tbody>${m.map(x => `<tr><td><button type="button" class="rz-lt-br" data-vrb-animal="${esc(x[0])}">${esc(x[1])}</button></td><td>${esc(SING[x[2]] || x[2])}</td><td>${x[5] != null ? nf(x[5], 1) : '–'}</td><td><b>${reais(x[6])}</b></td></tr>`).join('')}</tbody></table>
        ${L.length > m.length ? `<button type="button" class="rz-btn rz-btn-3 rz-wide" data-vrb-mais>Ver mais 50 de ${nf(L.length)}</button>` : ''}`;
}
function ligarLista(res) {
    res.querySelector('[data-vrb-mais]')?.addEventListener('click', () => { S.todos += 50; const L = S.r.lista.filter(x => !S.busca || String(x[1]).toLowerCase().includes(S.busca)); el('vrb-lista').innerHTML = listaHtml(L, L.slice(0, S.todos)); ligarLista(res); });
    res.querySelectorAll('[data-vrb-animal]').forEach(b => b.addEventListener('click', () => import('./cofre-membros.js').then(m => m.abrirFichaMembro(b.dataset.vrbAnimal, { voltar: () => { abrirFolha(); pintar(); } })).catch(() => aviso('Não consegui abrir o animal.', 'erro'))));
}
function ligar(c) {
    c.querySelectorAll('[data-vrb-dia]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.vrbDia; if (k === 'outra') { S.escolhe = true; pintar(); return; }
        S.escolhe = false; S.data = k === 'hoje' ? hoje() : fimMesPassado(); calcular(true);
    }));
    c.querySelector('#vrb-data')?.addEventListener('change', (ev) => { const v = ev.target.value; if (v && v <= hoje()) { S.data = v; S.escolhe = false; calcular(true); } });
    c.querySelectorAll('[data-vrb-regua]').forEach(i => i.addEventListener('input', () => { const k = i.dataset.vrbRegua; S.cfg[k] = Number(i.value); c.querySelector(`[data-vrb-tx="${k}"]`).textContent = textoRegua(k);
        const irmao = c.querySelector(`[data-vrb-campo="${k}"]`); if (irmao) irmao.value = nf(S.cfg[k], 1); daquiAPouco(); }));
    c.querySelector('#vrb-abre-precos').addEventListener('click', () => { S.precos = !S.precos; pintar(); });
    c.querySelector('#vrb-desfazer').addEventListener('click', () => { S.cfg = JSON.parse(JSON.stringify(S.base)); calcular(true); });
    c.querySelectorAll('[data-vrb-campo]').forEach(i => {
        i.addEventListener('focus', () => i.select());
        i.addEventListener('change', () => { const k = i.dataset.vrbCampo, n = lerNum(i.value), m = /^([pf])(\d+)$/.exec(k);
            const antes = m ? (m[1] === 'p' ? S.cfg.fator_partos[m[2]] * 100 : S.cfg.faixas[m[2]].valor) : k === 'fator_corte' ? S.cfg[k] * 100 : S.cfg[k];
            if (n == null || n < 0) { i.value = nf(antes, 1); return; }
            if (m?.[1] === 'p') S.cfg.fator_partos[m[2]] = n / 100; else if (m) S.cfg.faixas[m[2]].valor = n; else S.cfg[k] = k === 'fator_corte' ? n / 100 : n;
            i.value = nf(n, 1);
            const reg = c.querySelector(`[data-vrb-regua="${k}"]`); if (reg) { reg.max = Math.max(Number(reg.max), n); reg.value = n; c.querySelector(`[data-vrb-tx="${k}"]`).textContent = textoRegua(k); }
            daquiAPouco(); });
    });
}

// ============================================================================ gravar
const clienteDe = () => S.a.cliente_id || (typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : null);
async function guardar(ev) {
    const b = ev.currentTarget; b.disabled = true;
    const { data, error } = await api.dbAuth.rpc('fn_rebanho_valor_salvar', { p_cliente_id: clienteDe(), p_config: S.cfg });
    if (error) { erroDe(error); b.disabled = false; return; }
    aviso('Preços guardados.', 'sucesso');
    S.origem = data.config; S.base = soPrecos(data.config); S.cfg = soPrecos(data.config); await calcular(true);
}
async function aplicar() {
    const L = S.r.lotes, varios = L.length > 1, passado = L.some(l => l.data && l.data > S.data);
    const folha = g('abrirSheet')(g('rzSheetCabecalho')('Atualizar valor', `Em ${dataBR(S.data)}`) + `<div class="rz-sh-b"><div class="rz-card rz-list">${L.map(l => `<label class="rz-row" style="cursor:pointer"><input type="checkbox" value="${esc(l.id)}" checked ${varios ? '' : 'disabled'} style="width:20px;height:20px;accent-color:var(--ramo-acc)">
            <div class="rz-tx"><b>${esc(l.nome)}</b><span>${animais(l.n)}${l.valor ? ` · hoje ${reais(l.valor)}` : ''}</span></div>${l.id === S.a.id ? `<div class="rz-rt"><b>${reais(S.r.total)}</b></div>` : ''}</label>`).join('')}</div>
            <p class="rz-desc" style="margin:0 4px">${passado ? 'Já existe valor mais novo: este entra só no histórico.' : 'O total passa a ser o valor do lote no patrimônio.'}${mudou() ? ' Os preços da simulação ficam guardados para a empresa.' : ''}</p></div>
            <div class="rz-sh-f"><button type="button" class="rz-btn rz-btn-1 rz-wide" data-vrb-ok>Atualizar em ${dataBR(S.data)}</button></div>`, { empilhar: true });
    folha.querySelector('[data-vrb-ok]').addEventListener('click', async (ev) => {
        const b = ev.currentTarget, ids = [...folha.querySelectorAll('input:checked')].map(i => i.value);
        if (!ids.length) { aviso('Escolha pelo menos um lote.', 'erro'); return; }
        b.disabled = true; b.textContent = 'Atualizando…';
        const { data, error } = await api.dbAuth.rpc('fn_rebanho_valor_aplicar', { p_cliente_id: clienteDe(), p_ativo_ids: ids, p_data: S.data, p_config: mudou() ? S.cfg : null });
        if (error) { erroDe(error); b.disabled = false; b.textContent = `Atualizar em ${dataBR(S.data)}`; return; }
        const n = data.lotes.filter(l => l.situacao === 'atualizado' || l.situacao === 'historico').length;
        aviso(n ? (n === 1 ? 'Valor do rebanho atualizado.' : `${n} lotes atualizados.`) : 'O valor já era esse nesta data.', 'sucesso');
        (g('fecharSheet') || (() => {}))();
        S.cfg = null; await calcular(true); await S.ctx.aoMudar?.(data.lotes.filter(l => l.situacao === 'atualizado').map(l => ({ id: l.id, valor: l.valor, data: data.data })));
    });
}
