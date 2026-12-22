// ============================================================================
// card-saude.js — Raiz Patrimônio · Card Saúde (medições das vidas) no Raio-X da lente Família
// Versão: 1.1.0 · 22/12/2026
//
// v1.1.0 (22/12/2026, sessão 20261222-0850-cards-e4d3, demanda e1736e90; prints do Nicola 21/12 21:36) — molde novo: a medida
// principal vira o número do card com a faixa embaixo e não se repete na lista; variação zero diz "estável desde 06/12" (era "0 kg
// desde 06/12 · estável"); sem variação no mês, a linha dos 30 dias não aparece (era um traço solto). Versão anterior: 1.0.0
//
// v1.0.0 (14/12/2026, sessão 20261214-2110-saude-c3a; FICHA_SAUDE_C3A_RESUMO_E_CARD_RAIZ v1.0.0, de acordo do Nicola 14/12 21:09, com o
// ajuste "informar a variação da última medição registrada, qualquer que seja a medição") — criação. O card ramo.familia.medicoes
// lista as vidas com programa de saúde ativo e Medição/Pesagem (só as que a pessoa pode ver: pessoa exige familia.saude.ver; pet,
// não). Para a vida escolhida: a última medida de cada indicador com a variação em relação à anterior, a média dos 7 dias, a faixa
// para a idade (percentil na criança), melhorou/piorou, a sequência de medidas e a linha dos últimos 30 dias. Tocar abre a tela da
// vida: curva (saude-curva.js), histórico com a variação de cada medida, parâmetros com a fonte e o botão Registrar (formulário
// pelo catálogo de campos, gravação por fn_registro_lancar). Dados: fn_saude_resumo (a mesma do robô). Sem vida, o card não aparece.
// ============================================================================
export const VERSAO = '1.1.0';
import * as api from './cofre-api.js';
import { montarCurva } from './saude-curva.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const db = () => api.dbAuth;
const empresa = () => (typeof CLIENTE_ID_SUPABASE !== 'undefined' ? CLIENTE_ID_SUPABASE : null);
const num = (v, c = 2) => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: c });
const sinal = (v, c = 2) => `${Number(v) > 0 ? '+' : Number(v) < 0 ? '−' : ''}${num(Math.abs(Number(v)), c)}`;
const ddmm = (iso) => (iso ? String(iso).slice(8, 10) + '/' + String(iso).slice(5, 7) : '');
const dataBR = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '—');
const hojeISO = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const primeiro = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const lerNumero = (s) => { const t = String(s ?? '').trim().replace(/\s/g, ''); if (!t) return null;
    const n = Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); return Number.isFinite(n) ? n : null; };
const un = (i) => (i.unidade && i.unidade !== 'kg/m²' ? ' ' + i.unidade : '');
const SEQ = { dia: ['dia', 'dias'], semana: ['semana', 'semanas'], mes: ['mês', 'meses'], ano: ['ano', 'anos'] };
const COR = { normal: 'rz-ok', baixo: 'rz-warn', alto: 'rz-warn', muito_alto: 'rz-ruim' };
const CHAVE = 'rz-saude-vida';

let vidas = [];      // resumo de cada vida (fn_saude_resumo sem vida)
let escolhida = null;
try { escolhida = localStorage.getItem(CHAVE); } catch (_) { /* sem armazenamento */ }

function vidaAtual() { return vidas.find(v => v.id === escolhida) || vidas[0] || null; }

function variacaoTxt(i) {
    if (i.anterior == null) return 'primeira medida';
    if (!Number(i.variacao)) return `estável desde ${ddmm(i.data_anterior)}`; // v1.1.0 — era "0 kg desde 06/12 · estável"
    return `${sinal(i.variacao)}${un(i)} desde ${ddmm(i.data_anterior)}${i.variacao_estavel ? ' · estável' : ''}`;
}
function faixaTag(i) {
    if (!i.faixa?.rotulo) return '';
    const p = i.percentil != null ? `P${Math.round(Number(i.percentil))} · ` : '';
    const t = i.tendencia === 'melhorou' ? ' · melhorou' : i.tendencia === 'piorou' ? ' · piorou' : '';
    return `<span class="rz-st ${COR[i.faixa.nivel] || 'rz-neu'}">${esc(p + i.faixa.rotulo + t)}</span>`;
}
function linhaSerie(pts) {
    if (!pts || pts.length < 2) return '';
    const vs = pts.map(p => Number(p.valor)), mn = Math.min(...vs), mx = Math.max(...vs), w = 120, h = 30;
    if (mn === mx) return ''; // v1.1.0 — tudo igual virava um traço solto no card
    const xy = vs.map((y, k) => `${(k / (vs.length - 1) * w).toFixed(1)},${(h - 3 - (y - mn) / ((mx - mn) || 1) * (h - 6)).toFixed(1)}`).join(' ');
    return `<svg class="rz-fam-sp" viewBox="0 0 ${w} ${h}" aria-label="Peso nos últimos 30 dias" role="img"><polyline points="${xy}"/></svg>`;
}
function sequenciaTxt(v) {
    const n = Number(v.sequencia?.n) || 0, u = SEQ[v.sequencia?.unidade] || SEQ.dia;
    return n >= 2 ? `🔥 ${n} ${u[1]} seguidos medindo` : '';
}

function corpoCard(v) {
    if (!v) return '';
    const chips = vidas.length > 1 ? `<div class="rz-chips" role="group" aria-label="Vida">${vidas.map(x =>
        `<button type="button" class="rz-chip${x.id === v.id ? ' rz-on' : ''}" onclick="event.stopPropagation();rzSaudeVida('${x.id}')">${esc(primeiro(x.nome))}</button>`).join('')}</div>` : '';
    const inds = (v.indicadores || []).filter(i => i.data === v.ultima_data);
    const principal = inds.find(i => i.indicador === 'peso') || inds[0];
    const outros = inds.filter(i => i !== principal);
    const man = principal
        ? `<p class="rz-res-num"><b>${num(principal.ultimo)}${esc(un(principal))}</b><span>${esc(principal.rotulo)} · ${esc(variacaoTxt(principal))}</span></p>${faixaTag(principal)}` // v1.1.0 — número no molde
          + `<p class="rz-desc">${[principal.media != null && Number(principal.n_media) >= 2 ? `média ${v.janela_dias} dias ${num(principal.media)}${esc(un(principal))}${principal.vs_media === 'na_media' ? ' · na média' : principal.vs_media === 'acima' ? ' · acima da média' : principal.vs_media === 'abaixo' ? ' · abaixo da média' : ''}` : '', `em ${dataBR(v.ultima_data)}`].filter(Boolean).map(esc).join(' · ')}</p>`
        : `<p class="rz-fam-man">Nenhuma medida ainda</p><p class="rz-desc">Toque em Registrar para a primeira.</p>`;
    // v1.1.0 — a principal já está no número
    const linhas = outros.map(i => `<div class="rz-row rz-ck-li"><div class="rz-tx"><b>${esc(i.rotulo)} ${num(i.ultimo)}${esc(un(i))}</b><span>${esc(variacaoTxt(i))}</span></div>${faixaTag(i)}</div>`).join('');
    const seq = sequenciaTxt(v);
    return `${chips}<div class="rz-cs-v" role="button" tabindex="0" onclick="rzSaudeAbrir('${v.id}')">${man}${linhaSerie(v.serie30)}${linhas}`
        + `${v.falta_altura ? '<p class="rz-desc">Registre a altura uma vez para ver o IMC.</p>' : ''}${seq ? `<p class="rz-desc">${esc(seq)}</p>` : ''}</div>`
        + `<div class="rz-cs-acoes" style="display:flex;gap:8px;margin-top:8px"><button type="button" class="rz-btn rz-btn-2" onclick="event.stopPropagation();rzSaudeAbrir('${v.id}')">Histórico</button>`
        + `<button type="button" class="rz-btn rz-btn-1" onclick="event.stopPropagation();rzSaudeRegistrar('${v.id}')">Registrar</button></div>`;
}

/** Card Saúde do Raio-X (código ramo.familia.medicoes). resumo = fn_saude_resumo sem vida. Sem vida: ''. */
export function montarCardSaude(resumo) {
    vidas = Array.isArray(resumo?.vidas) ? resumo.vidas : [];
    if (!vidas.length) return '';
    if (!vidas.some(v => v.id === escolhida)) escolhida = (resumo.eu && vidas.some(v => v.id === resumo.eu)) ? resumo.eu : vidas[0].id;
    return `<div class="rz-card rz-ck rz-fam rz-cs"><div class="rz-card-h"><h3>Saúde</h3><span class="rz-sub">medições</span></div>`
        + `<div data-rz-saude>${corpoCard(vidaAtual())}</div></div>`;
}

function redesenhar() {
    document.querySelectorAll('[data-rz-saude]').forEach(el => { el.innerHTML = corpoCard(vidaAtual()); });
    icones();
}
async function recarregar() {
    const { data, error } = await db().rpc('fn_saude_resumo', { p_cliente_id: empresa() });
    if (!error && data?.ok) { vidas = data.vidas || []; redesenhar(); }
}

// ---- tela da vida: curva, histórico, parâmetros e Registrar ----
async function abrir(id) {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho');
    if (!abrirSheet || !cab) return;
    const { data, error } = await db().rpc('fn_saude_resumo', { p_cliente_id: empresa(), p_ativo_id: id, p_dias: 7, p_historico: 120 });
    if (error || !data?.ok || !data.vida) { aviso(error?.message || 'Não consegui abrir as medições.', 'erro'); return; }
    const v = data.vida, inds = v.indicadores || [];
    const hist = v.historico || [];
    const ordem = ['peso', 'altura', 'imc', 'pc', 'gordura_pct', 'musculo_pct', 'musculo_esq_pct', 'agua_pct', 'visceral', 'osso_kg', 'proteina_pct', 'tmb_kcal', 'idade_metabolica', 'cintura'];
    const rot = Object.fromEntries(inds.map(i => [i.indicador, i]));
    const linhasHist = hist.map((h, k) => {
        const ant = hist.slice(k + 1);
        const partes = ordem.filter(c => h.valores[c] != null).map(c => {
            const prev = ant.find(x => x.valores[c] != null);
            const i = rot[c] || { rotulo: c, unidade: '' };
            const d = prev ? Number(h.valores[c]) - Number(prev.valores[c]) : null;
            return `${esc(i.rotulo)} ${num(h.valores[c])}${esc(un(i))}${d != null ? ` <small>(${esc(sinal(d))})</small>` : ''}`;
        });
        return `<div class="rz-row"><div class="rz-tx"><b>${dataBR(h.data)}</b><span>${partes.join(' · ')}</span></div></div>`;
    }).join('');
    const resumoInd = inds.map(i => `<div class="rz-row"><div class="rz-tx"><b>${esc(i.rotulo)} ${num(i.ultimo)}${esc(un(i))}</b><span>${esc(variacaoTxt(i))}${i.media != null && Number(i.n_media) >= 2 ? ' · média ' + v.janela_dias + ' dias ' + num(i.media) + esc(un(i)) : ''}</span></div>${faixaTag(i)}</div>`).join('');
    const params = inds.filter(i => i.parametro).map(i => {
        const fx = Array.isArray(i.parametro.faixas) ? i.parametro.faixas.map((f, k, a) => `${k === 0 ? 'até' : k === a.length - 1 ? 'acima de ' + num(a[k - 1].ate) : num(a[k - 1].ate) + ' a'} ${f.ate != null ? num(f.ate) : ''} ${esc(f.rotulo)}`.replace(/\s+/g, ' ')).join(' · ')
            : 'curva por idade (percentis P3 a P97)';
        return `<div class="rz-row"><div class="rz-tx"><b>${esc(i.parametro.nome || i.rotulo)}</b><span>${fx}</span><small class="rz-hint">${esc(i.parametro.fonte || '')}${i.parametro.url ? ` · <a href="${esc(i.parametro.url)}" target="_blank" rel="noopener">fonte</a>` : ''}</small></div></div>`;
    }).join('');
    const seq = sequenciaTxt(v);
    const corpo = `<div class="rz-sh-b">
        ${inds.length ? `<div class="rz-list" style="padding:0">${resumoInd}</div>` : '<p class="rz-hint">Nenhuma medida ainda.</p>'}
        ${seq ? `<p class="rz-desc">${esc(seq)}</p>` : ''}${v.fora_da_faixa_periodo ? '<p class="rz-desc">Fora da faixa nos últimos 7 dias. Vale comentar com o médico na próxima consulta.</p>' : ''}
        <div style="padding:8px 0 12px" data-cs-curva></div>
        <div class="rz-group rz-group-t"><span>Histórico</span></div><div class="rz-list" style="padding:0">${linhasHist || '<p class="rz-hint">Sem registros.</p>'}</div>
        ${params ? `<div class="rz-group rz-group-t"><span>Parâmetros</span></div><div class="rz-list" style="padding:0">${params}</div>` : ''}</div>`;
    const sheet = abrirSheet(cab('Saúde', v.nome) + corpo + `<div class="rz-sh-f rz-exec-acoes"><button type="button" class="rz-btn rz-btn-1" data-cs-reg>Registrar</button></div>`);
    icones();
    const nasc = (() => { const m = Number(v.idade_meses); if (!Number.isFinite(m)) return null; const d = new Date(); d.setMonth(d.getMonth() - m); return d.toISOString().slice(0, 10); })();
    montarCurva(sheet.querySelector('[data-cs-curva]'), { ativoId: v.id, nasc });
    sheet.querySelector('[data-cs-reg]')?.addEventListener('click', () => registrar(v.id, () => abrir(v.id)));
}

// ---- Registrar: campos do catálogo do subtipo (Medição da pessoa, Pesagem do pet) e gravação por fn_registro_lancar ----
async function registrar(id, depois) {
    const v = vidas.find(x => x.id === id) || (await db().rpc('fn_saude_resumo', { p_cliente_id: empresa(), p_ativo_id: id })).data?.vida;
    if (!v?.item_id) { aviso('Esta vida não tem Medição aberta. Abra o programa de saúde na ficha.', 'info'); return; }
    const sub = v.publico === 'pet' ? 'pesagem_pet' : 'medida_crianca';
    const { data: campos, error } = await db().from('ativo_tipos_campos').select('chave, label, tipo_dado, destino, unidade, obrigatorio, opcoes, ajuda, ordem')
        .eq('entidade', 'ocorrencia').eq('escopo_codigo', sub).eq('ativo', true).order('ordem');
    if (error || !campos?.length) { aviso('Não consegui abrir o formulário da medida.', 'erro'); return; }
    const hoje = hojeISO();
    const input = (c) => {
        const idc = 'cs-' + c.chave, op = c.opcoes || {}, rotulo = esc(c.label) + (c.unidade ? ` (${esc(c.unidade)})` : '') + (c.obrigatorio ? ' *' : '');
        if (c.tipo_dado === 'date') return `<div class="rz-f"><label for="${idc}">${rotulo}</label><input type="date" id="${idc}" value="${hoje}" max="${op.max === 'hoje' ? hoje : ''}"></div>`;
        if (c.tipo_dado === 'number') return `<div class="rz-f"><label for="${idc}">${rotulo}</label><input type="text" inputmode="decimal" id="${idc}" autocomplete="off">${c.ajuda ? `<small class="rz-hint">${esc(c.ajuda)}</small>` : ''}</div>`;
        return `<div class="rz-f"><label for="${idc}">${rotulo}</label><input type="text" id="${idc}" maxlength="200"></div>`;
    };
    g('abrirSheetForm')?.({ titulo: 'Registrar · ' + (v.item_titulo || 'Medição'), sub: v.nome, empilhar: true, rotuloSalvar: 'Salvar',
        corpo: campos.map(input).join(''),
        aoSalvar: async (el) => {
            const args = { p_item_id: v.item_id, p_data: null, p_quantidade: null, p_medidas: {}, p_descricao: null, p_canal: 'app' };
            for (const c of campos) {
                const val = el.querySelector('#cs-' + c.chave)?.value ?? '';
                const [onde, nome] = String(c.destino || '').split(':');
                if (c.tipo_dado === 'number') {
                    const n = lerNumero(val);
                    if (val.trim() && n === null) { aviso(`${c.label}: use só números (ex.: 72,5).`, 'erro'); return false; }
                    if (onde === 'coluna' && nome === 'quantidade') args.p_quantidade = n; else if (onde === 'medidas' && n !== null) args.p_medidas[nome] = n;
                } else if (onde === 'coluna' && nome === 'data_prevista_atual') args.p_data = val || null;
                else if (onde === 'coluna' && nome === 'descricao') args.p_descricao = val.trim() || null;
            }
            if (!Object.keys(args.p_medidas).length) args.p_medidas = null;
            const { data, error: e } = await db().rpc('fn_registro_lancar', args);
            if (e) { aviso(e.message, 'erro'); return false; }
            aviso(data?.mensagem || 'Registrado.', 'sucesso');
            setTimeout(async () => { await recarregar(); depois?.(); }, 0);
        } });
}

if (typeof window !== 'undefined') {
    window.rzSaudeVida = (id) => { escolhida = id; try { localStorage.setItem(CHAVE, id); } catch (_) { /* sem armazenamento */ } redesenhar(); };
    window.rzSaudeAbrir = (id) => { abrir(id).catch(e => aviso(e?.message || 'Erro ao abrir.', 'erro')); };
    window.rzSaudeRegistrar = (id) => { registrar(id).catch(e => aviso(e?.message || 'Erro ao registrar.', 'erro')); };
}
