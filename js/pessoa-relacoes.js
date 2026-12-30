// ============================================================================
// js/pessoa-relacoes.js — Raiz Patrimônio · relações da pessoa (ficha da vida › cônjuge e filhos)
// Versão: 1.0.0 · 30/12/2026
//
// v1.0.0 (30/12/2026, sessão 20261230-1350-familia-a2, demanda a71aac2c; FICHA_A2_RELACOES_FAMILIA_RAIZ v1.1.0, de acordo do Nicola
// 30/12 13:39 "Estou de acordo com as decisões") — criação. Na ficha da pessoa, abaixo da pessoa do cadastro: casamento (estado civil,
// regime de bens, data, separação de fato), cônjuge e filhos. O que vem do parentesco da empresa aparece "pelo parentesco" e muda no
// próprio parentesco (R3); o que foi ligado aqui tem ⋮ (Mudar a data, Desligar). Ligar: a uma pessoa da empresa ou a uma pessoa de fora
// (vira parte, sem ocupar cota de ativos). Regras no banco: fn_relacoes_listar, fn_relacao_definir, fn_relacao_remover. Os quatro campos
// do casamento são campos de catálogo da pessoa (ativo_tipos_campos) e se gravam em dados_especificos, como a edição da ficha.
// ============================================================================
import { rzToast, rzConfirmar } from './raiz-ui.js';

export const VERSAO = '1.0.0';

const db = () => (typeof dbAuth !== 'undefined' ? dbAuth : window.dbAuth);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dataBR = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '');
const mesAno = (d) => { if (!d) return ''; const m = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']; return m[Number(String(d).slice(5, 7)) - 1] + '/' + String(d).slice(0, 4); };
const idade = (d) => {
    if (!/^\d{4}-\d{2}-\d{2}/.test(String(d || ''))) return '';
    const n = new Date(String(d).slice(0, 10) + 'T00:00:00'), h = new Date();
    let a = h.getFullYear() - n.getFullYear(); if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) a--;
    return a >= 0 ? `${a} ${a === 1 ? 'ano' : 'anos'}` : '';
};
const ESTADOS = ['Solteiro(a)', 'Casado(a)', 'União estável', 'Separado(a) de fato', 'Divorciado(a)', 'Viúvo(a)'];
const REGIMES = ['Comunhão parcial', 'Comunhão universal', 'Separação convencional', 'Separação obrigatória', 'Participação final nos aquestos'];
const icones = () => { try { if (typeof rzIcones === 'function') rzIcones(); else if (window.lucide) window.lucide.createIcons(); } catch (_) { /* ícones são enfeite */ } };

// Desenha a seção na ficha. `alvo` é o contêiner; `a` é o ativo vida (id, cliente_id, tipo_detalhe_id).
export async function desenharRelacoes(a, alvo) {
    if (!alvo || !a?.id) return;
    const { data, error } = await db().rpc('fn_relacoes_listar', { p_ativo: a.id });
    if (error) { alvo.innerHTML = ''; return; } // sem acesso: a ficha segue sem a seção
    const p = data?.pessoa || {}, rel = data?.relacoes || [], pode = !!data?.pode_editar;
    const conj = rel.filter(r => r.papel === 'conjuge'), filhos = rel.filter(r => r.papel === 'filho');
    const casSub = [p.regime_bens, p.data_casamento ? 'desde ' + dataBR(p.data_casamento) : '', p.separado_desde ? 'separados de fato desde ' + mesAno(p.separado_desde) : '']
        .filter(Boolean).join(' · ');
    const linha = (r, i) => {
        const sub = [r.papel === 'conjuge' ? 'Cônjuge' : 'Filho(a)', r.nascimento ? idade(r.nascimento) : '', r.casamento ? 'casamento ' + dataBR(r.casamento) : '',
            r.origem === 'parentesco' ? 'pelo parentesco' : (r.origem === 'vinculo_outro' ? 'ligado na ficha da outra pessoa' : (r.parte_id ? 'pessoa de fora' : '')),
            r.tem_cpf ? '' : 'sem CPF'].filter(Boolean).join(' · ');
        const menu = pode && r.origem === 'vinculo';
        return `<div class="rz-row" data-i="${i}"><div class="rz-ic rz-neu"><i data-lucide="${r.papel === 'conjuge' ? 'heart' : 'user'}"></i></div>
            <div class="rz-tx"><b>${esc(r.nome || 'Pessoa')}</b><span>${esc(sub)}</span></div>
            ${menu ? `<button type="button" class="rz-more" data-menu="${i}" aria-label="Ações da relação"><i data-lucide="ellipsis-vertical"></i></button>` : ''}</div>`;
    };
    const todas = [...conj, ...filhos];
    alvo.innerHTML = `<div class="rz-list" style="border-top:1px solid var(--line);margin-top:10px">
        <div class="rz-row${pode ? ' rz-link' : ''}" ${pode ? 'role="button" tabindex="0" data-acao="casamento"' : ''}>
            <div class="rz-ic rz-neu"><i data-lucide="users"></i></div>
            <div class="rz-tx"><b>${esc(p.estado_civil || 'Estado civil não informado')}</b><span>${esc(casSub || 'Regime de bens e data do casamento')}</span></div>
            ${pode ? '<i data-lucide="chevron-right" class="rz-chev"></i>' : ''}</div>
        ${todas.map(linha).join('')}
        ${pode ? `<div class="rz-row rz-link" role="button" tabindex="0" data-acao="ligar"><div class="rz-ic rz-neu"><i data-lucide="user-plus"></i></div>
            <div class="rz-tx"><b>Ligar cônjuge ou filho</b><span>Uma pessoa desta empresa ou de fora</span></div><i data-lucide="chevron-right" class="rz-chev"></i></div>` : ''}
    </div>`;
    icones();
    const redesenhar = () => desenharRelacoes(a, alvo);
    alvo.querySelector('[data-acao="casamento"]')?.addEventListener('click', () => editarCasamento(a, p, redesenhar));
    alvo.querySelector('[data-acao="ligar"]')?.addEventListener('click', () => ligar(a, rel, redesenhar));
    alvo.querySelectorAll('[data-menu]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); acoesRelacao(a, todas[Number(b.dataset.menu)], redesenhar); }));
}

function editarCasamento(a, p, depois) {
    const opc = (lista, v) => `<option value=""></option>` + lista.map(x => `<option${x === v ? ' selected' : ''}>${esc(x)}</option>`).join('');
    abrirSheetForm({
        titulo: 'Casamento', sub: p.nome || '', rotuloSalvar: 'Salvar', empilhar: true,
        corpo: `<div class="rz-f"><label for="rel-ec">Estado civil</label><select id="rel-ec">${opc(ESTADOS, p.estado_civil)}</select></div>
            <div class="rz-f"><label for="rel-rb">Regime de bens</label><select id="rel-rb">${opc(REGIMES, p.regime_bens)}</select></div>
            <div class="rz-f"><label for="rel-dc">Data do casamento ou da união</label><input type="date" id="rel-dc" value="${esc(p.data_casamento || '')}"></div>
            <div class="rz-f"><label for="rel-sd">Separado(a) de fato desde</label><input type="date" id="rel-sd" value="${esc(p.separado_desde || '')}"></div>
            <p class="rz-desc">Sem regime informado, a união estável conta como comunhão parcial. Quem está separado de fato não entra como cônjuge na divisão estimada.</p>`,
        aoSalvar: async () => {
            const novo = { estado_civil: document.getElementById('rel-ec')?.value || null, regime_bens: document.getElementById('rel-rb')?.value || null,
                data_casamento: document.getElementById('rel-dc')?.value || null, separado_desde: document.getElementById('rel-sd')?.value || null };
            const { data: atual, error: e1 } = await db().from('cofre_ativos').select('dados_especificos').eq('id', a.id).maybeSingle();
            if (e1) { rzToast('Não consegui ler a ficha: ' + e1.message, { tipo: 'danger' }); return false; }
            const dados = { ...(atual?.dados_especificos || {}) };
            Object.entries(novo).forEach(([k, v]) => { if (v) dados[k] = v; else delete dados[k]; });
            // EXCECAO-CAN08: os 4 campos são campos de catálogo da ficha da pessoa; grava como a edição da ficha (cofre-ativos.js, Editar), sob RLS
            const { error } = await db().from('cofre_ativos').update({ dados_especificos: dados }).eq('id', a.id);
            if (error) { rzToast(error.message || 'Não consegui salvar.', { tipo: 'danger' }); return false; }
            a.dados_especificos = dados;
            rzToast('Casamento salvo');
            depois();
            return true;
        },
    });
}

function ligar(a, rel, depois) {
    abrirSheetAcoes({ titulo: 'Ligar', sub: 'Qual relação?', acoes: [
        { icone: 'heart', titulo: 'Cônjuge', sub: 'Um só por pessoa; um novo substitui o anterior', aoTocar: () => escolherPessoa(a, 'conjuge', rel, depois) },
        { icone: 'user', titulo: 'Filho(a)', sub: 'Quantos precisar', aoTocar: () => escolherPessoa(a, 'filho', rel, depois) },
    ] });
}

async function escolherPessoa(a, papel, rel, depois) {
    const ja = new Set(rel.filter(r => r.papel === papel).map(r => r.ativo_id).filter(Boolean));
    const { data: vidas, error } = await db().from('cofre_ativos').select('id, nome_exibicao, dados_especificos')
        .eq('cliente_id', a.cliente_id).eq('tipo_ativo', 'vida').eq('tipo_detalhe_id', a.tipo_detalhe_id).neq('status', 'arquivado').order('nome_exibicao');
    if (error) { rzToast('Não consegui ler as pessoas: ' + error.message, { tipo: 'danger' }); return; }
    const acoes = (vidas || []).filter(v => v.id !== a.id && !ja.has(v.id)).map(v => ({
        icone: 'user-check', titulo: v.nome_exibicao, sub: [v.dados_especificos?.grau_parentesco, idade(v.dados_especificos?.data_nascimento)].filter(Boolean).join(' · ') || 'Pessoa desta empresa',
        aoTocar: () => formulario(a, papel, { ativo: v }, depois),
    }));
    acoes.push({ icone: 'user-plus', titulo: 'Pessoa de fora', sub: 'Não ocupa cota de ativos', aoTocar: () => formulario(a, papel, {}, depois) });
    abrirSheetAcoes({ titulo: papel === 'conjuge' ? 'Cônjuge' : 'Filho(a)', sub: 'Escolha a pessoa', acoes });
}

function formulario(a, papel, { ativo = null, rel = null } = {}, depois) {
    const ehConj = papel === 'conjuge', fora = !ativo && !rel;
    const rotData = ehConj ? 'Data do casamento ou da união' : 'Data de nascimento';
    const dataAtual = rel ? (ehConj ? rel.casamento : rel.nascimento) : '';
    abrirSheetForm({
        titulo: ehConj ? 'Cônjuge' : 'Filho(a)', sub: ativo?.nome_exibicao || rel?.nome || 'Pessoa de fora', rotuloSalvar: rel ? 'Salvar' : 'Ligar', empilhar: true,
        corpo: `${fora ? `<div class="rz-f"><label for="rel-nome">Nome completo</label><input type="text" id="rel-nome" autocomplete="off"></div>
            <div class="rz-f"><label for="rel-cpf">CPF (opcional)</label><input type="text" id="rel-cpf" inputmode="numeric" autocomplete="off"></div>` : ''}
            ${ativo && !ehConj ? '' : `<div class="rz-f"><label for="rel-data">${rotData} (opcional)</label><input type="date" id="rel-data" value="${esc(dataAtual || '')}"></div>`}
            <p class="rz-desc">${fora ? 'Com o CPF, o Raiz reconhece a mesma pessoa nas outras empresas. Sem ele, usa o nome completo.' : 'A relação vale só nesta empresa.'}</p>`,
        aoSalvar: async () => {
            const nome = document.getElementById('rel-nome')?.value?.trim();
            if (fora && !nome) { rzToast('Informe o nome completo.', { tipo: 'danger' }); return false; }
            const { error } = await db().rpc('fn_relacao_definir', {
                p_ativo: a.id, p_papel: papel, p_alvo_ativo: ativo?.id || rel?.ativo_id || null, p_parte: rel?.parte_id || null,
                p_nome: nome || null, p_cpf: document.getElementById('rel-cpf')?.value || null, p_data: document.getElementById('rel-data')?.value || null,
            });
            if (error) { rzToast(error.message || 'Não consegui ligar.', { tipo: 'danger' }); return false; }
            rzToast(rel ? 'Relação salva' : 'Relação ligada');
            depois();
            return true;
        },
    });
}

function acoesRelacao(a, r, depois) {
    if (!r) return;
    abrirSheetAcoes({ titulo: r.nome || 'Pessoa', sub: r.papel === 'conjuge' ? 'Cônjuge' : 'Filho(a)', acoes: [
        { icone: 'calendar', titulo: r.papel === 'conjuge' ? 'Mudar a data do casamento' : 'Mudar a data de nascimento', sub: 'Usada na divisão estimada',
          aoTocar: () => formulario(a, r.papel, { rel: r }, depois) },
        { icone: 'unlink', tipo: 'bad', titulo: 'Desligar', sub: 'A pessoa continua cadastrada', aoTocar: () => desligar(r, depois) },
    ] });
}

async function desligar(r, depois) {
    const ok = await rzConfirmar({ titulo: 'Desligar relação', rotuloConfirmar: 'Desligar', destrutivo: true,
        impacto: `${r.nome || 'A pessoa'} deixa de aparecer como ${r.papel === 'conjuge' ? 'cônjuge' : 'filho(a)'} nesta ficha. O cadastro dela continua.` });
    if (!ok) return;
    const { error } = await db().rpc('fn_relacao_remover', { p_vinculo: r.vinculo_id });
    if (error) { rzToast(error.message || 'Não consegui desligar.', { tipo: 'danger' }); return; }
    rzToast('Relação desligada');
    depois();
}
