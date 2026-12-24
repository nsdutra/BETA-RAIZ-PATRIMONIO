// ============================================================================
// pecuaria-funcionario.js — Raiz Patrimônio · Pecuária · vínculo de Funcionário (quem lança e responde pelo celular)
// Versão: 1.0.0 · 24/12/2026
//
// v1.0.0 (24/12/2026, sessão 20261224-1935-vinculo-funcionario, demanda e32bdcaf; FICHA_LEITE_L2_L3_VACINAS_RAIZ v1.3.0, de acordo do
// Nicola 24/12 18:16 e 19:31) — criação. O funcionário é uma parte ligada à fazenda, como o inquilino ao contrato: o vínculo dá o acesso
// pelo celular, encerrar o vínculo corta na hora. Aqui ficam: gravar o vínculo (vincular), o card "Acesso pelo celular" na ficha da
// parte, o card "Funcionários" na ficha da fazenda e o grupo "Pelo celular" em Pessoas e acessos. Tudo passa pela fn_medicao_link_gerar.
// Carregado por partes.js, cofre-ativos.js, comum-pessoas.js e pecuaria-leite.js.
// ============================================================================
export const VERSAO = '1.0.0';

import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const erroDe = (m) => aviso(g('rzMensagemDeErro') ? g('rzMensagemDeErro')(m || '') : (m || 'Não deu certo.'), 'erro');
const db = () => api.dbAuth;
const empresa = () => (typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : null);
const tel = (t) => { const d = String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return d.length >= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}` : (t || 'sem WhatsApp'); };
const endereco = (tk) => `https://app.raizpatrimonio.com.br/leite.html#t=${tk}`;
const visto = (q) => (q ? 'entrou em ' + new Date(q).toLocaleDateString('pt-BR') : 'ainda não entrou');

async function gerar(p) {
    const { data, error } = await db().rpc('fn_medicao_link_gerar', { p_cliente_id: empresa(), p_canal: 'app', ...p });
    if (error) { erroDe(error.message); return null; }
    return data;
}
/** Tem lote de pecuária neste bem (ele mesmo ou dentro dele)? */
export async function temRebanho(ativoId) {
    const { data } = await db().from('cofre_ativos').select('id').or(`id.eq.${ativoId},ativo_principal_id.eq.${ativoId}`).eq('tipo_ativo', 'pecuaria').eq('status', 'ativo').limit(1);
    return !!data?.length;
}
/** Vínculo de Funcionário numa fazenda: cria o vínculo e o acesso. */
export async function vincular(parteId, ativoId) {
    const r = await gerar({ p_parte_id: parteId, p_ativos: [ativoId] });
    if (r) aviso('Vínculo criado. Mande o link.', 'sucesso');
    return r;
}
export async function encerrar(parteId, ativoId, nome, onde) {
    if (g('rzPerguntar') && !await g('rzPerguntar')({ titulo: 'Encerrar vínculo?', impacto: `${nome} deixa de lançar e de responder ${onde ? 'em ' + onde : 'por esta fazenda'} na hora. O que já foi lançado continua.`, rotuloConfirmar: 'Encerrar vínculo' })) return false;
    const r = await gerar({ p_parte_id: parteId, p_ativos: [ativoId], p_remover: true });
    if (r) aviso('Vínculo encerrado.', 'sucesso');
    return !!r;
}
const mandar = (nome, fone, tk) => window.open(`https://wa.me/${String(fone || '').replace(/\D/g, '').replace(/^(?=\d{10,11}$)/, '55')}?text=${encodeURIComponent(`${nome}, este é o seu link para lançar o leite e responder as tarefas da fazenda. Na primeira vez, confirme o seu celular.\n\n${endereco(tk)}`)}`, '_blank', 'noopener');
const copiar = (tk) => navigator.clipboard?.writeText(endereco(tk)).then(() => aviso('Link copiado.', 'sucesso'), () => aviso('Não consegui copiar.', 'erro'));

/** Ações de um funcionário (ficha da fazenda, tela do leite). f: { token, parte_id, nome, telefone }. */
export function acoes(f, ativoId, onde, depois) {
    g('abrirSheetAcoes')?.({ titulo: f.nome, sub: tel(f.telefone), empilhar: true, acoes: [
        { icone: 'message-circle', titulo: 'Mandar o link', sub: 'Pelo WhatsApp', aoTocar: () => mandar(f.nome, f.telefone, f.token) },
        { icone: 'copy', titulo: 'Copiar o link', aoTocar: () => copiar(f.token) },
        { icone: 'contact', titulo: 'Abrir cadastro', sub: 'Avisos e vínculos', aoTocar: () => abrirParte(f.parte_id) },
        { icone: 'x', titulo: 'Encerrar vínculo', sub: 'Perde o acesso na hora', tipo: 'bad', aoTocar: async () => { if (await encerrar(f.parte_id, ativoId, f.nome, onde)) depois?.(); } },
    ] });
}
async function abrirParte(id) {
    g('fecharSheet')?.();
    if (g('carregarPartes')) await g('carregarPartes')(); // a ficha lê a lista em memória
    g('abrirFichaParte')?.(id, 'vinculos');
}
async function links(filtro) {
    let q = db().from('links_vitrine').select('token, escopo').eq('cliente_id', empresa()).eq('finalidade', 'pesagem');
    if (filtro) q = q.eq('escopo->>parte_id', filtro);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []).filter(l => !l.escopo?.removido);
}
/** Vínculos ativos de Funcionário: { parte_id, ativo_id, onde, nome, telefone, token, ultimo, pausado }. */
export async function funcionarios(ativoId) {
    const L = await links(); if (!L.length) return [];
    const ids = [...new Set(L.map(l => l.escopo?.parte_id).filter(Boolean))]; if (!ids.length) return [];
    let q = db().from('partes_papeis').select('parte_id, entidade_id').eq('papel', 'funcionario').eq('entidade_tipo', 'ativo').eq('ativo', true).in('parte_id', ids);
    if (ativoId) q = q.eq('entidade_id', ativoId);
    const { data: V, error } = await q; if (error) throw error; if (!V?.length) return [];
    const [{ data: P }, { data: A }] = await Promise.all([
        db().from('partes').select('id, nome, whatsapp').in('id', ids),
        db().from('cofre_ativos').select('id, nome_exibicao').in('id', [...new Set(V.map(v => v.entidade_id))])]);
    return V.map(v => { const l = L.find(x => x.escopo.parte_id === v.parte_id), p = (P || []).find(x => x.id === v.parte_id) || {};
        return { parte_id: v.parte_id, ativo_id: v.entidade_id, onde: (A || []).find(x => x.id === v.entidade_id)?.nome_exibicao || '', nome: p.nome || 'Funcionário', telefone: p.whatsapp, token: l.token, ultimo: l.escopo.ultimo_acesso, pausado: !!l.escopo.pausado }; });
}

// ============================================================================ ficha da parte › Vínculos: "Acesso pelo celular"
const LIGA = [['acesso', 'Lançar e responder', 'Leite, parto e secagem'], ['geral', 'Avisos da manhã', 'WhatsApp, menos domingo'], ['pesagem', 'Pesagem', 'Dia de pesar e vacas que faltaram'], ['parto', 'Parto', 'A partir de 7 dias antes'], ['secar', 'Secar', 'A partir de 7 dias antes'], ['prenhez', 'Ver prenhez', 'No dia de conferir']];
export async function cardAcessoParte(sheet, pt) {
    const pane = sheet?.querySelector?.('[data-pf-pane="vinculos"]'); if (!pane) return;
    let l; try { l = (await links(pt.id))[0]; } catch (e) { console.warn('[pecuaria-funcionario]', e.message); return; }
    pane.querySelector('[data-pfu]')?.remove();
    if (!l) return;
    const { data: v } = await db().from('partes_papeis').select('id').eq('parte_id', pt.id).eq('papel', 'funcionario').eq('ativo', true).limit(1);
    pane.querySelector('[data-pfu]')?.remove();
    const el = document.createElement('div'); el.className = 'rz-card'; el.dataset.pfu = '1';
    if (!v?.length) { el.innerHTML = '<div class="rz-card-h"><h3>Acesso pelo celular</h3></div><p class="rz-desc" style="margin:0">Sem acesso: nenhum vínculo de Funcionário ativo.</p>'; pane.appendChild(el); return; }
    const av = l.escopo.avisos || {}, on = (k) => (k === 'acesso' ? !l.escopo.pausado : av[k] !== false), mestre = on('acesso'), geral = on('geral');
    el.innerHTML = `<div class="rz-card-h"><h3>Acesso pelo celular</h3><span class="rz-sub">${esc(visto(l.escopo.ultimo_acesso))}</span></div>
        <div class="rz-list">${LIGA.map(([k, t, s]) => { const fora = (k !== 'acesso' && !mestre) || (!['acesso', 'geral'].includes(k) && !geral);
            return `<div class="rz-row"${fora ? ' style="opacity:.45"' : ''}><div class="rz-tx"><b>${t}</b><span>${s}</span></div><input type="checkbox" data-pfu-k="${k}" aria-label="${t}" style="width:22px;height:22px;accent-color:var(--pine);flex:none"${on(k) ? ' checked' : ''}${fora ? ' disabled' : ''}></div>`; }).join('')}</div>
        <div style="display:flex;gap:8px;margin-top:10px"><button type="button" class="rz-btn rz-btn-2" style="flex:1" data-pfu-mandar>Mandar o link</button><button type="button" class="rz-btn rz-btn-3" style="flex:1" data-pfu-copiar>Copiar o link</button></div>`;
    pane.appendChild(el);
    el.querySelectorAll('[data-pfu-k]').forEach(c => c.addEventListener('change', async () => {
        const k = c.dataset.pfuK; c.disabled = true;
        const r = await gerar({ p_parte_id: pt.id, p_config: k === 'acesso' ? { acesso: c.checked } : { avisos: { [k]: c.checked } } });
        if (r) aviso('Salvo.', 'sucesso');
        cardAcessoParte(sheet, pt);
    }));
    el.querySelector('[data-pfu-mandar]').addEventListener('click', () => (pt.whatsapp ? mandar(pt.nome, pt.whatsapp, l.token) : aviso('Cadastre o WhatsApp.', 'erro')));
    el.querySelector('[data-pfu-copiar]').addEventListener('click', () => copiar(l.token));
}

// ============================================================================ ficha da fazenda: "Funcionários"
export async function montarCardFuncionarios(a) {
    const painel = document.getElementById('fa-painel-resumo'); if (!painel || !a) return;
    const tira = () => document.getElementById('fa-card-funcionarios')?.remove();
    let F; try { if (!await temRebanho(a.id)) { tira(); return; } F = await funcionarios(a.id); } catch (e) { console.warn('[pecuaria-funcionario]', e.message); tira(); return; }
    if (document.getElementById('fa-painel-resumo') !== painel) return;
    tira();
    const card = document.createElement('div'); card.id = 'fa-card-funcionarios'; card.className = 'rz-card';
    card.innerHTML = `<div class="rz-card-h"><h3>Funcionários</h3></div>${F.length ? `<div class="rz-list">${F.map((f, i) => `<div class="rz-row rz-link" role="button" tabindex="0" data-pfu-f="${i}"><div class="rz-ic"><i data-lucide="user-cog"></i></div>
        <div class="rz-tx"><b>${esc(f.nome)}</b><span>${esc(visto(f.ultimo))}</span></div><span class="rz-st rz-${f.pausado ? 'neu">Desligado' : 'ok">Acessa'}</span></div>`).join('')}</div>` : '<p class="rz-desc" style="margin:0 0 8px">Quem tem o vínculo lança o leite e responde as tarefas pelo celular.</p>'}
        <button type="button" class="rz-add" data-pfu-novo><i data-lucide="plus"></i>Vincular funcionário</button>`;
    const ref = document.getElementById('fa-card-subativos'); // depois dos lotes da fazenda
    if (ref && !ref.classList.contains('hidden')) ref.insertAdjacentElement('afterend', card); else painel.appendChild(card);
    card.querySelectorAll('[data-pfu-f]').forEach(x => x.addEventListener('click', () => { const f = F[Number(x.dataset.pfuF)]; acoes(f, a.id, a.nome_exibicao, () => montarCardFuncionarios(a)); }));
    card.querySelector('[data-pfu-novo]').addEventListener('click', () => escolherParte(a.id, F.map(f => f.parte_id), () => montarCardFuncionarios(a)));
    icones();
}
/** Escolhe uma parte já cadastrada ou cadastra na hora (nome e celular). */
export async function escolherParte(ativoId, jaTem, depois) {
    const { data } = await db().from('partes').select('id, nome, whatsapp, doc_tipo').eq('cliente_id', empresa()).not('whatsapp', 'is', null).order('nome').limit(200);
    const P = (data || []).filter(p => p.whatsapp && p.doc_tipo !== 'CNPJ' && !(jaTem || []).includes(p.id));
    const novo = () => g('abrirSheetForm')?.({
        titulo: 'Novo funcionário', sub: 'Cadastra e vincula', rotuloSalvar: 'Vincular', empilhar: true,
        corpo: '<div class="rz-f"><label for="pfu-nome">Nome</label><input id="pfu-nome" autocomplete="off"></div><div class="rz-f"><label for="pfu-tel">Celular com DDD</label><input id="pfu-tel" type="tel" inputmode="tel" autocomplete="off"></div>',
        aoSalvar: async (s) => { const r = await gerar({ p_ativos: [ativoId], p_nome: s.querySelector('#pfu-nome').value, p_telefone: s.querySelector('#pfu-tel').value }); if (!r) return false; aviso('Vínculo criado. Mande o link.', 'sucesso'); depois?.(); },
    });
    if (!P.length || !g('abrirSheetAcoes')) { novo(); return; }
    g('abrirSheetAcoes')({ titulo: 'Vincular funcionário', sub: 'Quem já está em Partes', empilhar: true, acoes: [
        { icone: 'user-plus', titulo: 'Cadastrar outra pessoa', aoTocar: () => setTimeout(novo, 60) },
        ...P.slice(0, 40).map(p => ({ icone: 'user', titulo: p.nome, sub: tel(p.whatsapp), aoTocar: async () => { if (await vincular(p.id, ativoId)) depois?.(); } }))] });
}

// ============================================================================ Pessoas e acessos: grupo "Pelo celular"
export async function grupoPessoas(lista) {
    if (!lista || !g('abrirFichaParte')) return;
    let F; try { F = await funcionarios(); } catch (e) { console.warn('[pecuaria-funcionario]', e.message); return; }
    document.getElementById('cp-celular')?.remove();
    if (!F.length || !lista.isConnected) return;
    const por = new Map(); F.forEach(f => { const x = por.get(f.parte_id) || { ...f, ondes: [] }; x.ondes.push(f.onde); por.set(f.parte_id, x); });
    const el = document.createElement('div'); el.id = 'cp-celular'; el.className = 'rz-card rz-list';
    el.innerHTML = `<div class="rz-card-h"><h3>Pelo celular</h3><span class="rz-sub">Funcionários de fazenda</span></div>${[...por.values()].map(f => `<div class="rz-row rz-link" role="button" tabindex="0" data-pfu-p="${esc(f.parte_id)}"><div class="rz-ic"><svg data-lucide="smartphone"></svg></div>
        <div class="rz-tx"><b>${esc(f.nome)}</b><span>Funcionário · ${esc(f.ondes.join(', '))}</span></div><span class="rz-st rz-${f.pausado ? 'neu">Desligado' : 'ok">Acessa'}</span></div>`).join('')}`;
    lista.insertAdjacentElement('afterend', el);
    el.querySelectorAll('[data-pfu-p]').forEach(x => x.addEventListener('click', () => abrirParte(x.dataset.pfuP)));
    icones();
}
