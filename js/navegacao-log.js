// ============================================================================
// navegacao-log.js — Raiz Patrimônio · registro de navegação (telas, painéis e explicações abertas)
// Versão: 1.0.0 · 28/12/2026
//
// v1.0.0 (28/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; PLANO_EXECUCAO_ONDA1_NAVEGACAO_RAIZ v1.0.0, de acordo do
// Nicola 28/12 18:26) — criação. Mostra à Raiz, no Gestão, por onde as pessoas navegam. Grava só pela fn_log_navegar.
// ============================================================================
// Não há gancho dentro das telas: depois de cada toque (ou voltar) o módulo olha qual tela ficou aberta e compara com a anterior.
// Só sai CÓDIGO de tela. Título de painel pode trazer nome de pessoa ou de bem, por isso painel só entra pela lista PAINEIS.
export const VERSAO = '1.0.0';

const PAINEIS = { 'Raiz IA': 'raiz_ia', 'Importar com IA': 'importar_ia', 'Suporte': 'suporte', 'Buscar': 'busca' };
const LOTE = 20, ESPERA_MS = 60000, MAX_FILA = 100;
const CODIGO = /^[a-z][a-z0-9_.-]{1,59}$/;

let fila = [], atual = null, desde = 0, escondidoMs = 0, escondidoEm = 0, painelAberto = null, via = 'abertura', timer = null, enviando = false;

// a empresa e o cliente do banco vivem no script clássico do index; fora dele (outra página) o módulo não faz nada
const empresa = () => { try { return CLIENTE_ID_SUPABASE; } catch (_) { return null; } };
const banco = () => { try { return dbAuth; } catch (_) { return null; } };
const visivel = (el) => !!el && !el.classList.contains('hidden');

function telaAberta() {
    const aba = document.querySelector('.tab-content.active')?.id; if (!aba) return null;
    let t = aba.replace(/^tab-/, '');
    if (t === 'geral') t = visivel(document.getElementById('hoje-raiox')) ? 'hoje.raio_x' : visivel(document.getElementById('hoje-jornal')) ? 'hoje.minha_gestao' : 'hoje';
    else if (t === 'ativos') { const s = document.querySelector('#tab-ativos [data-screen]:not(.hidden)')?.dataset.screen; t = s && s !== 'ativos' ? 'ativos.' + s : 'ativos'; }
    return CODIGO.test(t) ? t : null;
}

function painelDaVez() {
    const veu = document.getElementById('rz-veil'); if (!veu?.classList.contains('rz-on')) return null;
    const s = document.getElementById('rz-sheet-2') || document.getElementById('rz-sheet'); if (!s) return null;
    if (s.classList.contains('rz-menu-conta')) return 'menu_conta';
    return PAINEIS[s.querySelector('.rz-sh-h h3')?.textContent.trim()] || 'outro';
}

// de onde saiu o toque
function caminho(alvo) {
    if (alvo.closest('#bottom-nav-bar')) return 'rodape';
    if (alvo.closest('.rz-voltar-global, .rz-back, .rz-voltar')) return 'voltar';
    if (alvo.closest('#rz-sheet, #rz-sheet-2')) {
        const p = painelDaVez();
        return p === 'menu_conta' ? 'menu' : p && p !== 'outro' ? p : 'painel';
    }
    return 'tela';
}

// o "i" de explicação: o código sai do atributo que cada botão já tem, nunca do texto
function explicacao(alvo) {
    const b = alvo.closest('button'); if (!b) return null;
    const d = b.dataset;
    const c = d.rvInfo ? 'rv.' + d.rvInfo : d.invInfo ? 'inv.' + d.invInfo : d.indInfo ? 'ind.' + d.indInfo : d.ccInfo ? 'contrato.' + d.ccInfo
        : /^fa-info-/.test(d.action || '') ? 'ativo.' + d.action.slice(8) : d.cf === 'reaj-info' ? 'contrato.reajuste_funcionario'
        : (b.getAttribute('onclick') || '').match(/^\s*(?:abrirInfo([A-Z]\w+)|(explicarStatusConciliacao))\(/)?.slice(1).filter(Boolean)[0];
    if (!c) return null;
    const cod = 'i.' + c.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
    return CODIGO.test(cod) ? cod : null;
}

function guardar(ev) {
    const cli = empresa(); if (!cli || fila.length >= MAX_FILA) return;
    fila.push({ cli, em: Date.now(), ev });
    if (fila.length >= LOTE) enviar(); else if (!timer) timer = setTimeout(enviar, ESPERA_MS);
}

function conferir() {
    if (!empresa()) { atual = null; return; }
    const t = telaAberta();
    if (t && t !== atual) {
        const ev = { c: 'nav.tela', t, via };
        if (atual) { ev.de = atual; ev.s = Math.max(0, Math.round((Date.now() - desde - escondidoMs) / 1000)); }
        guardar(ev); atual = t; desde = Date.now(); escondidoMs = 0;
    }
    const p = painelDaVez();
    if (p && p !== 'outro' && p !== painelAberto) guardar({ c: 'nav.painel', t: p, ...(atual ? { de: atual } : {}) });
    painelAberto = p;
}

async function enviar() {
    clearTimeout(timer); timer = null;
    if (enviando || !fila.length || !banco()) return;
    enviando = true;
    const lote = fila; fila = [];
    try {
        for (const cli of new Set(lote.map(x => x.cli))) {
            const p_eventos = lote.filter(x => x.cli === cli).map(x => ({ ...x.ev, ha: Math.round((Date.now() - x.em) / 1000) }));
            const { error } = await banco().rpc('fn_log_navegar', { p_cliente_id: cli, p_eventos });
            if (error) console.warn('[navegacao]', error.message); // lote perdido de propósito: registro não pode atrapalhar o uso
        }
    } catch (e) { console.warn('[navegacao]', e?.message || e); }
    enviando = false;
}

// a tela pode terminar de abrir depois do toque (ficha que busca dado): confere duas vezes
const depois = () => { setTimeout(conferir, 350); setTimeout(conferir, 1500); };

document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return;
    via = caminho(e.target);
    const i = explicacao(e.target);
    if (i) guardar({ c: 'ajuda.abrir', t: i, ...(atual ? { de: atual } : {}) });
    depois();
}, true);
window.addEventListener('popstate', () => { via = 'voltar'; depois(); });
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { escondidoEm = Date.now(); enviar(); }
    else if (escondidoEm) { escondidoMs += Date.now() - escondidoEm; escondidoEm = 0; }
});
conferir();
