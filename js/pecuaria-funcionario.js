// ============================================================================
// pecuaria-funcionario.js — Raiz Patrimônio · Pecuária · vínculo de Funcionário (quem lança e responde pelo celular)
// Versão: 1.2.0 · 25/12/2026
//
// v1.2.0 (25/12/2026, sessão 20261225-2305-evolucao-salario, demanda 4caaaa07; Nicola 25/12 22:59)
// — no card "Acesso pelo celular" da parte, a situação é selo e se ativa ou desativa pelo ⋮, com os links; os avisos usam o interruptor
// do design system. desativar() pausa o acesso inteiro, sem desfazer o contrato. Versão anterior: 1.1.1.
//
// v1.1.1 (25/12/2026, sessão 20261225-2245-ajustes-contrato-funcionario, demanda 4caaaa07; Nicola 25/12 22:39)
// — o acesso vale só na fazenda do contrato: vincular em outra fazenda abre o contrato novo. Versão anterior: 1.1.0.
//
// v1.1.0 (25/12/2026, sessão 20261225-1430-contrato-funcionario, demanda 4caaaa07; FICHA_MEDICOES_CICLOS_E_TRABALHO_RAIZ v1.3.0, seção 3, de acordo do Nicola 25/12 14:05)
// — o acesso nasce do contrato de trabalho: sem contrato, vincular abre o cadastro dele; sai o card "Funcionários" da fazenda. Versão anterior: 1.0.0.
//
// v1.0.0 (24/12/2026, sessão 20261224-1935-vinculo-funcionario, demanda e32bdcaf; FICHA_LEITE_L2_L3_VACINAS_RAIZ v1.3.0, de acordo do
// Nicola 24/12 18:16 e 19:31) — criação. O funcionário é uma parte ligada à fazenda, como o inquilino ao contrato: o vínculo dá o acesso
// pelo celular, encerrar o vínculo corta na hora. Aqui ficam: gravar o vínculo (vincular), o card "Acesso pelo celular" na ficha da
// parte e o grupo "Pelo celular" em Pessoas e acessos. Tudo passa pela fn_medicao_link_gerar.
// Carregado por partes.js, cofre-ativos.js, comum-pessoas.js e pecuaria-leite.js.
// ============================================================================
export const VERSAO = '1.2.0';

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
export async function vincular(parteId, ativoId, msg = 'Vínculo criado. Mande o link.') {
    const m = await import('./contrato-funcionario.js');
    if (!(await m.partesComContrato(ativoId)).some(p => p.id === parteId)) { aviso('Cadastre antes o contrato de trabalho.', 'info'); m.novoContrato({ ativoId, parteId }); return null; } // v1.1.0
    const r = await gerar({ p_parte_id: parteId, p_ativos: [ativoId] });
    if (r) aviso(msg, 'sucesso');
    return r;
}
export async function encerrar(parteId, ativoId, nome, onde) {
    if (g('rzPerguntar') && !await g('rzPerguntar')({ titulo: 'Encerrar vínculo?', impacto: `${nome} deixa de lançar e de responder ${onde ? 'em ' + onde : 'por esta fazenda'} na hora. O que já foi lançado continua.`, rotuloConfirmar: 'Encerrar vínculo' })) return false;
    const r = await gerar({ p_parte_id: parteId, p_ativos: [ativoId], p_remover: true });
    if (r) aviso('Vínculo encerrado.', 'sucesso');
    return !!r;
}
/** Desativa o acesso pelo celular (v1.2.0): o contrato e o vínculo ficam; ativar de novo devolve o mesmo link. */
export async function desativar(parteId, nome) {
    if (g('rzPerguntar') && !await g('rzPerguntar')({ titulo: 'Desativar acesso?', impacto: `${nome} deixa de lançar e de responder pelo celular na hora. O que já foi lançado continua.`, rotuloConfirmar: 'Desativar acesso' })) return false;
    const r = await gerar({ p_parte_id: parteId, p_config: { acesso: false } });
    if (r) aviso('Acesso desativado.', 'sucesso');
    return !!r;
}
export const mandarLink = (nome, fone, tk) => mandar(nome, fone, tk); // v1.1.0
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
const LIGA = [['geral', 'Avisos da manhã', 'WhatsApp, menos domingo'], ['pesagem', 'Pesagem', 'Dia de pesar e vacas que faltaram'], ['parto', 'Parto', 'A partir de 7 dias antes'], ['secar', 'Secar', 'A partir de 7 dias antes'], ['prenhez', 'Ver prenhez', 'No dia de conferir']];
export async function cardAcessoParte(sheet, pt) {
    const pane = sheet?.querySelector?.('[data-pf-pane="vinculos"]'); if (!pane) return;
    let l; try { l = (await links(pt.id))[0]; } catch (e) { console.warn('[pecuaria-funcionario]', e.message); return; }
    pane.querySelector('[data-pfu]')?.remove();
    if (!l) return;
    const { data: v } = await db().from('partes_papeis').select('id').eq('parte_id', pt.id).eq('papel', 'funcionario').eq('ativo', true).limit(1);
    pane.querySelector('[data-pfu]')?.remove();
    const el = document.createElement('div'); el.className = 'rz-card'; el.dataset.pfu = '1';
    if (!v?.length) { el.innerHTML = '<div class="rz-card-h"><h3>Acesso pelo celular</h3></div><p class="rz-desc" style="margin:0">Sem acesso: nenhum vínculo de Funcionário ativo.</p>'; pane.appendChild(el); return; }
    const av = l.escopo.avisos || {}, on = (k) => av[k] !== false, mestre = !l.escopo.pausado, geral = on('geral');
    el.innerHTML = `<div class="rz-card-h"><h3>Acesso pelo celular</h3><button type="button" class="rz-more" data-pfu-mais aria-label="Ações do acesso"><svg data-lucide="ellipsis-vertical"></svg></button></div>
        <div class="rz-list"><div class="rz-row"><div class="rz-ic"><svg data-lucide="smartphone"></svg></div><div class="rz-tx"><b>Lançar e responder</b><span>${esc(visto(l.escopo.ultimo_acesso).replace(/^./, x => x.toUpperCase()))}</span></div><span class="rz-st rz-${mestre ? 'ok' : 'neu'}">${mestre ? 'Ativo' : 'Desativado'}</span></div>
        ${LIGA.map(([k, t, s]) => { const fora = !mestre || (k !== 'geral' && !geral);
            return `<div class="rz-row rz-pref"><div class="rz-tx"><b>${t}</b><span>${s}</span></div><button type="button" role="switch" class="rz-switch" data-pfu-k="${k}" aria-checked="${on(k)}" aria-label="${t}"${fora ? ' disabled' : ''}></button></div>`; }).join('')}</div>`;
    pane.appendChild(el); icones();
    el.querySelectorAll('[data-pfu-k]').forEach(c => c.addEventListener('click', async () => {
        c.disabled = true;
        if (await gerar({ p_parte_id: pt.id, p_config: { avisos: { [c.dataset.pfuK]: c.getAttribute('aria-checked') !== 'true' } } })) aviso('Salvo.', 'sucesso');
        cardAcessoParte(sheet, pt);
    }));
    const depois = () => cardAcessoParte(sheet, pt);
    el.querySelector('[data-pfu-mais]').addEventListener('click', () => g('abrirSheetAcoes')?.({ titulo: 'Acesso pelo celular', sub: pt.nome, empilhar: true, acoes: mestre ? [
        { icone: 'message-circle', titulo: 'Mandar o link', sub: 'Pelo WhatsApp', aoTocar: () => (pt.whatsapp ? mandar(pt.nome, pt.whatsapp, l.token) : aviso('Cadastre o WhatsApp.', 'erro')) },
        { icone: 'copy', titulo: 'Copiar o link', aoTocar: () => copiar(l.token) },
        { icone: 'pause-circle', titulo: 'Desativar acesso', sub: 'Deixa de lançar na hora', tipo: 'bad', aoTocar: async () => { if (await desativar(pt.id, pt.nome)) depois(); } },
    ] : [{ icone: 'play-circle', titulo: 'Ativar acesso', sub: 'Lança pelo celular', aoTocar: async () => { if (await gerar({ p_parte_id: pt.id, p_config: { acesso: true } })) { aviso('Acesso ativado.', 'sucesso'); depois(); } } }] }));
}

/** Quem tem contrato de trabalho e ainda não acessa esta fazenda; ou o contrato novo. */
export async function escolherParte(ativoId, jaTem, depois) {
    const m = await import('./contrato-funcionario.js'), P = (await m.partesComContrato(ativoId)).filter(p => !(jaTem || []).includes(p.id));
    const novo = () => m.novoContrato({ ativoId });
    if (!P.length || !g('abrirSheetAcoes')) { novo(); return; }
    g('abrirSheetAcoes')({ titulo: 'Vincular funcionário', sub: 'Quem tem contrato de trabalho', empilhar: true, acoes: [
        { icone: 'user-plus', titulo: 'Novo contrato de trabalho', aoTocar: () => setTimeout(novo, 60) },
        ...P.map(p => ({ icone: 'user', titulo: p.nome, sub: tel(p.whatsapp), aoTocar: async () => { if (await vincular(p.id, ativoId)) depois?.(); } }))] });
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
