// ============================================================================
// alimentacao-casa.js — Raiz Patrimônio · Programa Alimentação da casa (ramo Família)
// Versão: 1.6.1 · 19/12/2026
//
// v1.6.1 (19/12/2026, sessão 20261219-2325-rotina-casa, demanda e6e83aa1; de acordo do Nicola 19/12 23:24) — a lista de compras
// não se perde mais: (1) alimentacao gravada sem "versao" (ex.: restauração pelo banco) é tratada como casa existente — completa
// só o que falta, em vez de trocar tudo pelo modelo de fábrica (foi o que apagou a lista da Casa RSVP em 19/12 14:51); (2) ao
// salvar, a lista de compras é relida do banco quando a tela não a mudou, para não regravar uma cópia antiga por cima do que o
// robô incluiu com a tela aberta. Versão anterior: 1.6.0.
//
// v1.6.0 (12/12/2026, sessão 20261212-1110-compras, demanda e6e83aa1; PLANO_EXECUCAO_LISTA_COMPRAS_RAIZ v1.0.0, de acordo do Nicola 12/12 11:06)
// — a lista da casa usa as seções da própria lista (a folha do Nicola: Hortifrúti, Carnes, Bebidas… — antes eram fixas); item desativado
// ou fora da época (sazonal, ex.: panetone só no Natal) sai da lista, e os desativados ficam embaixo para tocar e voltar; item com
// fornecedor próprio (um ou mais, gravado pelo robô) vai para ele no pedido; na regra por palavra vence a palavra mais longa
// ("pão de queijo" antes de "queijo"). Espelho: fn_compras_ler. Versão anterior: 1.5.0.
//
// v1.5.0 (06/12/2026, sessão 20261206-2300-alimentacao-usar, demanda e6e83aa1; pedido do Nicola 22:54) — "Sobras (esquentar)" e
// "Esquentar o que tem" passam a se chamar "Usar o que já tem" (na tela, na mensagem e no robô; os códigos internos continuam
// sobras/esquentar). Espelho: _shared_casa/cardapio.ts 1.2.0. Versão anterior: 1.4.0.
//
// v1.4.0 (06/12/2026, sessão 20261206-2245-alimentacao-esquentar, demanda e6e83aa1; pedido do Nicola 22:42) — (1) "Esquentar o que
// tem" em qualquer etapa da refeição (ex.: proteína), ao lado dos pratos; vale como item sem compra e aparece na mensagem; (2)
// fornecedor atende seções e também itens por palavra (ex.: Fazenda Goiá: queijo, manteiga — vence a seção) e pode ser "o resto"
// (fica com o que nenhum outro atende); sem WhatsApp, o pedido vira lista para copiar. Espelho no robô: _shared_casa/cardapio.ts
// 1.1.0. Versão anterior: 1.3.0.
//
// v1.3.0 (06/12/2026, mesma sessão; pedido do Nicola 17:32) — (1) prato ganha "Como fazer" (lembrete curto do método), mostrado
// na semana e num bloco "Lembretes" da mensagem; (2) Extras por dia da semana (ex.: sexta, "suco do que tiver"), que entram na
// primeira refeição do dia e na mensagem; (3) Quem confirma o cardápio: a pessoa escolhida recebe no WhatsApp, domingo às 19h, a
// semana seguinte já montada para aprovar ou montar de novo (diario-eventos 1.49 + fluxos_rotina_casa 1.1.0; liga e desliga em
// Minhas comunicações); (4) no máximo 1 prato completo (que não seja pedido) a cada 4 refeições, para não tomar a semana.
// A montagem tem espelho em ia-infra/supabase/functions/_shared_casa/cardapio.ts: mudança na regra vale para os dois.
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.6.1';
import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const db = () => api.dbAuth;
const hojeISO = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const paraData = (iso) => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
const paraISO = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
const somaDias = (iso, n) => { const dt = paraData(iso); dt.setDate(dt.getDate() + n); return paraISO(dt); };
const diaSemana = (iso) => paraData(iso).getDay();
const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const SEM_T = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const rotDia = (iso) => `${SEM_T[diaSemana(iso)]} ${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0];

const REFEICOES = [{ cod: 'cafe', nome: 'Café' }, { cod: 'almoco', nome: 'Almoço' }, { cod: 'lanche', nome: 'Lanche' }, { cod: 'jantar', nome: 'Jantar' }];
const ETAPAS = [
    { cod: 'proteina', nome: 'Proteína' }, { cod: 'carboidrato', nome: 'Carboidrato' }, { cod: 'leguminosa', nome: 'Leguminosa' },
    { cod: 'salada', nome: 'Salada' }, { cod: 'legume', nome: 'Legume' }, { cod: 'sobremesa', nome: 'Sobremesa' },
    { cod: 'fruta', nome: 'Fruta' }, { cod: 'lanche', nome: 'Lanche' },
    { cod: 'completo', nome: 'Prato completo ou pedido' },
];
const BASES = [{ cod: 'rotina', nome: 'Rotina' }, { cod: 'ferias', nome: 'Férias' }];
const FORA = { fora: 'Comer fora', sobras: 'Usar o que já tem' };
const SECOES = ['Hortifrúti', 'Açougue', 'Peixaria', 'Mercearia', 'Laticínios', 'Padaria', 'Limpeza', 'Higiene', 'Outros'];
const PISTAS = [
    ['Peixaria', /peixe|til[aá]pia|salm[aã]o|camar[aã]o|bacalhau|merluza/],
    ['Açougue', /frango|coxa|sobrecoxa|carne|patinho|ac[eé]m|contrafil[eé]|alcatra|maminha|picanha|lingui[cç]a|bife|costela|porco|lombo/],
    ['Laticínios', /leite|queijo|manteiga|iogurte|creme de leite|requeij[aã]o|ovos?\b/],
    ['Padaria', /p[aã]o|bolo|torrada/],
    ['Mercearia', /arroz|feij[aã]o|macarr[aã]o|lentilha|gr[aã]o|a[cç][uú]car|caf[eé]|[oó]leo|azeite|sal\b|farinha|molho|milho|aveia|champignon|conserva/],
    ['Hortifrúti', /alface|r[uú]cula|tomate|cebola|alho|lim[aã]o|batata|cenoura|vagem|abobrinha|br[oó]colis|repolho|pepino|fruta|banana|ma[cç][aã]|mandioca|piment|couve|espinafre/],
    ['Limpeza', /detergente|desinfetante|sab[aã]o|esponja|amaciante|[aá]gua sanit|multiuso|saco de lixo/],
    ['Higiene', /papel higi|sabonete|pasta de dente|escova|shampoo|desodorante/],
];
// v1.6.0 — seções da lista (as gravadas + as que os itens trazem), época e visibilidade (mesma regra da fn_compras_ler)
const secoesDaLista = (c) => [...(c?.secoes || []), ...[...new Set((c?.padrao || []).map(i => i.secao || 'Outros'))].filter(x => !(c?.secoes || []).includes(x))];
const hojeMD = () => { const d = new Date(); return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const naEpoca = (i) => { const z = i?.sazonal; if (!z || !z.de || !z.ate) return true; const h = hojeMD(); return z.de <= z.ate ? (h >= z.de && h <= z.ate) : (h >= z.de || h <= z.ate); };
const visivel = (i) => i.ativo !== false && naEpoca(i);
const secaoDe = (nome) => (PISTAS.find(([, re]) => re.test(String(nome).toLowerCase())) || ['Outros'])[0];
const LISTA_PADRAO = ['arroz', 'feijão', 'açúcar', 'café', 'óleo', 'azeite', 'sal', 'leite', 'manteiga', 'queijo', 'pão', 'ovos',
    'detergente', 'desinfetante', 'sabão em pó', 'esponja', 'saco de lixo', 'papel higiênico', 'sabonete', 'pasta de dente'];
const PROTEINAS = [{ cod: 'frango', nome: 'Frango' }, { cod: 'carne', nome: 'Carne vermelha' }, { cod: 'peixe', nome: 'Peixe' }, { cod: 'ovo', nome: 'Ovo ou sem carne' }];
const FREQS = [{ cod: 'sempre', nome: 'Sempre' }, { cod: 'semanal', nome: '1× por semana' }, { cod: 'quinzenal', nome: 'A cada 15 dias' }, { cod: 'mensal', nome: '1× por mês' }, { cod: 'livre', nome: 'Livre' }];
const DIAS_FREQ = { semanal: 7, quinzenal: 14, mensal: 28 };
const nomeEtapa = (c) => ETAPAS.find(e => e.cod === c)?.nome || c;

let seq = 0;
const novoId = () => 'p' + Date.now().toString(36) + (seq++).toString(36);
const P = (nome, etapa, extra = {}) => ({ id: novoId(), nome, etapa, freq: 'livre', fav: false, ...extra });
function padrao() {
    return {
        versao: 2,
        bases: { rotina: { cafe: {}, almoco: {}, lanche: {}, jantar: {} }, ferias: { cafe: {}, almoco: {}, lanche: {}, jantar: {} } },
        cozinhas: { rotina: { parte_id: null, nome: '', dias: [] }, ferias: { parte_id: null, nome: '', dias: [] } },
        etapas: {
            cafe: {}, lanche: { fruta: 'obr', lanche: 'opc' },
            almoco: { proteina: 'obr', carboidrato: 'obr', leguminosa: 'obr', salada: 'obr', legume: 'opc' },
            jantar: { proteina: 'obr', carboidrato: 'obr', salada: 'obr' },
        },
        proteinas: { frango: 2, carne: 2, peixe: 1, ovo: 0 },
        repeticao: { proteina_seguida: false },
        evitar: [],
        pratos: [
            P('Frango grelhado', 'proteina', { proteina: 'frango', ingredientes: 'peito de frango, limão, alho' }), P('Frango assado', 'proteina', { proteina: 'frango', ingredientes: 'coxa e sobrecoxa, batata, alho' }),
            P('Strogonoff de frango', 'proteina', { proteina: 'frango', ingredientes: 'peito de frango, creme de leite, molho de tomate, champignon' }), P('Carne moída', 'proteina', { proteina: 'carne', ingredientes: 'patinho moído, cebola, tomate' }),
            P('Bife acebolado', 'proteina', { proteina: 'carne', ingredientes: 'contrafilé, cebola' }), P('Carne de panela', 'proteina', { proteina: 'carne', ingredientes: 'acém, batata, cenoura' }),
            P('Peixe assado', 'proteina', { proteina: 'peixe', ingredientes: 'filé de tilápia, limão, tomate' }), P('Omelete de legumes', 'proteina', { proteina: 'ovo', ingredientes: 'ovos, tomate, cebola, queijo' }),
            P('Arroz branco', 'carboidrato', { freq: 'sempre', ingredientes: 'arroz' }), P('Purê de batata', 'carboidrato', { ingredientes: 'batata, leite, manteiga' }), P('Macarrão', 'carboidrato', { ingredientes: 'macarrão, molho de tomate' }),
            P('Batata-doce assada', 'carboidrato', { ingredientes: 'batata-doce' }), P('Feijão', 'leguminosa', { freq: 'sempre', ingredientes: 'feijão' }), P('Lentilha', 'leguminosa', { ingredientes: 'lentilha' }),
            P('Alface e tomate', 'salada', { ingredientes: 'alface, tomate' }), P('Salada verde', 'salada', { ingredientes: 'alface, rúcula, pepino' }), P('Rúcula', 'salada', { ingredientes: 'rúcula, tomate-cereja' }), P('Salada de repolho', 'salada', { ingredientes: 'repolho, cenoura' }),
            P('Abobrinha refogada', 'legume', { ingredientes: 'abobrinha' }), P('Cenoura e vagem', 'legume', { ingredientes: 'cenoura, vagem' }), P('Brócolis', 'legume', { ingredientes: 'brócolis' }),
            P('Fruta da época', 'fruta', { freq: 'sempre', ingredientes: 'frutas da época' }),
            P('Churrasco pedido', 'completo', { freq: 'mensal', pedido: true }),
        ],
        semanas: {},
        compras: { padrao: LISTA_PADRAO.map(n => ({ id: novoId(), nome: n, secao: secaoDe(n) })), faltando: [], fornecedores: [], tenho: {} },
    };
}

let ctx = null; // { apId, ativoId, clienteId, nomeCasa, podeGerir, al, aba, semana }

async function ler() {
    const { data, error } = await db().from('cofre_ativos').select('dados_especificos').eq('id', ctx.ativoId).maybeSingle();
    if (error) { aviso('Não consegui ler a alimentação: ' + error.message, 'erro'); return false; }
    const al = data?.dados_especificos?.alimentacao;
    const pd = padrao();
    // v1.6.1 — sem "versao" mas com conteúdo é casa existente: completa só o que falta (antes virava o modelo de fábrica)
    const tem = al && typeof al === 'object' && Object.keys(al).some(k => k !== 'atualizado_em');
    ctx.al = tem ? { ...pd, ...al, pratos: (al.pratos && al.pratos.length) ? al.pratos : pd.pratos } : pd;
    // v1.1.0 — versão 1 tinha uma base só: vira a base Rotina; Férias começa vazia
    if (!ctx.al.bases) ctx.al.bases = { rotina: ctx.al.base || pd.bases.rotina, ferias: pd.bases.ferias };
    if (!ctx.al.cozinhas) ctx.al.cozinhas = { rotina: ctx.al.cozinha || pd.cozinhas.rotina, ferias: { ...(ctx.al.cozinha || pd.cozinhas.ferias) } };
    delete ctx.al.base; delete ctx.al.cozinha;
    ctx.al.versao = 2;
    if (!ctx.al.compras) ctx.al.compras = pd.compras; // v1.2.0
    ctx.comprasLidas = JSON.stringify(ctx.al.compras); // v1.6.1
    return true;
}
async function salvar() {
    const { data } = await db().from('cofre_ativos').select('dados_especificos').eq('id', ctx.ativoId).maybeSingle();
    // v1.6.1 — a tela não mexeu na lista: vale a do banco (o robô pode ter incluído item com a tela aberta)
    const doBanco = data?.dados_especificos?.alimentacao?.compras;
    if (doBanco && JSON.stringify(ctx.al.compras) === ctx.comprasLidas) ctx.al.compras = doBanco;
    const sem = ctx.al.semanas || {}; // guarda só as últimas 10 semanas
    ctx.al.semanas = Object.fromEntries(Object.keys(sem).sort().slice(-10).map(k => [k, sem[k]]));
    const dados = { ...(data?.dados_especificos || {}), alimentacao: { ...ctx.al, atualizado_em: new Date().toISOString() } };
    const { error } = await db().from('cofre_ativos').update({ dados_especificos: dados }).eq('id', ctx.ativoId);
    if (error) { aviso('Não consegui salvar: ' + error.message, 'erro'); return false; }
    ctx.comprasLidas = JSON.stringify(ctx.al.compras);
    return true;
}

/** Segunda da semana a planejar: a corrente até quarta; de quinta em diante, a próxima. */
function semanaAlvo() {
    const h = hojeISO(), dow = diaSemana(h);
    const seg = somaDias(h, -((dow + 6) % 7));
    return (dow >= 4 || dow === 0) ? somaDias(seg, 7) : seg;
}

const evitado = (p) => (ctx.al.evitar || []).some(w => w && p.nome.toLowerCase().includes(String(w).toLowerCase()));
function ultimoUso(pid, antesDe) {
    let ult = null;
    for (const [seg, s] of Object.entries(ctx.al.semanas || {})) {
        if (seg >= antesDe || !s.aprovada_em) continue;
        for (const r of s.refeicoes || []) if (Object.values(r.itens || {}).includes(pid) && (!ult || r.dia > ult)) ult = r.dia;
    }
    return ult;
}
const diasEntre = (a, b) => Math.round((paraData(b) - paraData(a)) / 864e5);
const embaralhar = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Escolhe um prato da etapa. usados = ids já usados na semana; prot = tipo de proteína pedido. */
function escolher(etapa, dia, usados, prot, contagem) {
    let cands = ctx.al.pratos.filter(p => p.etapa === etapa && !evitado(p) && (!prot || p.proteina === prot));
    if (!cands.length && prot) cands = ctx.al.pratos.filter(p => p.etapa === etapa && !evitado(p));
    if (!cands.length) return null;
    const sempre = cands.filter(p => p.freq === 'sempre');
    if (sempre.length) return sempre[(contagem.get(etapa) || 0) % sempre.length];
    const nota = (p) => {
        let n = Math.random();
        if (usados.has(p.id)) n -= 100;
        const ult = ultimoUso(p.id, ctx.semana), lim = DIAS_FREQ[p.freq];
        if (lim && (!ult || diasEntre(ult, dia) >= lim)) n += 50 + (p.fav ? 10 : 0);
        else if (lim && ult) n -= 20;
        if (p.fav) n += 5;
        if (!ult) n += 2;
        return n;
    };
    return cands.map(p => [p, nota(p)]).sort((a, b) => b[1] - a[1])[0][0];
}

/** Monta a semana inteira por regra. op = { base: 'rotina'|'ferias', visitas: { n, dias: [0..6], quem }, fora: { 'd|ref': 'fora'|'sobras' } } */
function montarSemana(seg, op = {}) {
    const al = ctx.al, refeicoes = [], baseCod = op.base || 'rotina', base = al.bases?.[baseCod] || {};
    const vis = op.visitas || {}, fora = op.fora || {};
    for (const d of ORDEM_DIAS) for (const r of REFEICOES) {
        let n = Number(base?.[r.cod]?.[d] || 0);
        if (n > 0 && (vis.dias || []).includes(d)) n += Number(vis.n || 0);
        if (n > 0) refeicoes.push({ dia: somaDias(seg, (d + 6) % 7), ref: r.cod, pessoas: n, itens: {}, ...(fora[`${d}|${r.cod}`] ? { fora: fora[`${d}|${r.cod}`] } : {}) });
    }
    // extras do dia (ex.: sexta, suco) entram na primeira refeição do dia
    for (const [d, txt] of Object.entries(al.extras || {})) {
        const r = refeicoes.find(x => !x.fora && diaSemana(x.dia) === Number(d));
        if (r && String(txt || '').trim()) r.extra = String(txt).trim();
    }
    const ativas = refeicoes.filter(r => !r.fora);
    // prato completo/pedido vencido pela frequência: entra na refeição com mais gente (a mais tarde na semana, se empatar)
    const usados = new Set(), contagem = new Map();
    const completos = embaralhar(al.pratos.filter(p => p.etapa === 'completo' && !evitado(p) && DIAS_FREQ[p.freq])).sort((a, b) => (b.fav - a.fav));
    let cozidos = 0; const limCozidos = Math.max(1, Math.floor(ativas.length / 4));
    for (const p of completos) {
        const ult = ultimoUso(p.id, seg);
        if (ult && diasEntre(ult, seg) < DIAS_FREQ[p.freq]) continue;
        if (!p.pedido && cozidos >= limCozidos) continue;
        if (!p.pedido) cozidos++;
        const alvo = ativas.filter(r => !r.itens.completo && (al.etapas?.[r.ref] || {}).proteina === 'obr')
            .sort((a, b) => (b.pessoas - a.pessoas) || b.dia.localeCompare(a.dia))[0];
        if (alvo) { alvo.itens.completo = p.id; usados.add(p.id); }
    }
    // cota de proteína nas refeições que pedem proteína (as de prato completo já estão resolvidas)
    const comProt = ativas.filter(r => !r.itens.completo && (al.etapas?.[r.ref] || {}).proteina === 'obr');
    // a cota da tela vale para uma semana de rotina; com mais refeições (férias, visitas) ela cresce na mesma proporção
    const pesos = PROTEINAS.map(p => [p.cod, Number(al.proteinas?.[p.cod] || 0)]).filter(([, w]) => w > 0);
    if (!pesos.length) pesos.push(['frango', 1], ['carne', 1]);
    const W = pesos.reduce((s, [, w]) => s + w, 0), N = comProt.length;
    const partes = pesos.map(([c, w]) => ({ c, q: Math.floor(N * w / W), f: (N * w / W) % 1 }));
    let falta = N - partes.reduce((s, p) => s + p.q, 0);
    partes.sort((a, b) => b.f - a.f).forEach(p => { if (falta > 0) { p.q++; falta--; } });
    const cota = partes.flatMap(p => Array(p.q).fill(p.c));
    let melhor = null;
    for (let t = 0; t < 300 && !melhor; t++) {
        const tent = embaralhar(cota);
        const ok = al.repeticao?.proteina_seguida || tent.every((p, i) => i === 0 || p !== tent[i - 1]);
        if (ok) melhor = tent;
    }
    melhor = melhor || cota.slice(0, comProt.length);
    comProt.forEach((r, i) => { r._prot = melhor[i]; });
    for (const r of ativas) {
        if (r.itens.completo) continue;
        for (const e of ETAPAS.filter(x => x.cod !== 'completo')) {
            const modo = (al.etapas?.[r.ref] || {})[e.cod];
            if (modo !== 'obr' && modo !== 'opc') continue;
            const p = escolher(e.cod, r.dia, usados, e.cod === 'proteina' ? r._prot : null, contagem);
            if (!p) continue;
            if (modo === 'opc' && !p.fav && Math.random() < 0.5) continue;
            r.itens[e.cod] = p.id; usados.add(p.id); contagem.set(e.cod, (contagem.get(e.cod) || 0) + 1);
        }
        delete r._prot;
    }
    return { refeicoes, base: baseCod, visitas: vis.n ? vis : null, montada_em: new Date().toISOString(), aprovada_em: null };
}

/** Remonta uma refeição só (depois de "Voltar ao normal"), sem mexer no resto da semana. */
function montarRefeicao(s, r) {
    const usados = new Set(s.refeicoes.filter(x => x !== r).flatMap(x => Object.values(x.itens || {})));
    const contagem = new Map(); r.itens = {}; delete r.fora;
    const tiposUsados = s.refeicoes.filter(x => x !== r && x.itens?.proteina).map(x => ctx.al.pratos.find(p => p.id === x.itens.proteina)?.proteina);
    const prot = PROTEINAS.map(p => p.cod).filter(c => Number(ctx.al.proteinas?.[c] || 0) > tiposUsados.filter(t => t === c).length)[0] || null;
    for (const e of ETAPAS.filter(x => x.cod !== 'completo')) {
        const modo = (ctx.al.etapas?.[r.ref] || {})[e.cod];
        if (modo !== 'obr' && modo !== 'opc') continue;
        const p = escolher(e.cod, r.dia, usados, e.cod === 'proteina' ? prot : null, contagem);
        if (p && !(modo === 'opc' && !p.fav && Math.random() < 0.5)) r.itens[e.cod] = p.id;
    }
}

function conferencia(s) {
    const prato = (id) => ctx.al.pratos.find(p => p.id === id);
    const cont = {}; let seguida = false, ultimaProt = null, repetido = false; const vistos = new Set();
    for (const r of s.refeicoes) {
        const p = prato(r.itens.proteina);
        if (p) {
            cont[p.proteina || 'outra'] = (cont[p.proteina || 'outra'] || 0) + 1;
            if (ultimaProt && ultimaProt.tipo === p.proteina) seguida = true;
            ultimaProt = { tipo: p.proteina, dia: r.dia };
            if (vistos.has(p.id)) repetido = true; vistos.add(p.id);
        }
    }
    const evit = s.refeicoes.some(r => Object.values(r.itens).some(id => prato(id) && evitado(prato(id))));
    const favs = new Set(s.refeicoes.flatMap(r => Object.values(r.itens)).filter(id => prato(id)?.fav)).size;
    const nFora = s.refeicoes.filter(r => r.fora === 'fora').length, nSobras = s.refeicoes.filter(r => r.fora === 'sobras').length;
    const nComp = s.refeicoes.filter(r => r.itens?.completo).length;
    return [
        `${BASES.find(b => b.cod === (s.base || 'rotina'))?.nome}${s.visitas?.n ? ` · +${s.visitas.n} de visita${s.visitas.quem ? ' (' + s.visitas.quem + ')' : ''}` : ''}`
            + (nFora ? ` · ${nFora} fora` : '') + (nSobras ? ` · ${nSobras} com o que já tem` : '') + (nComp ? ` · ${nComp} prato completo` : ''),
        'Proteínas: ' + (PROTEINAS.filter(p => cont[p.cod]).map(p => `${p.nome.toLowerCase()} ${cont[p.cod]}`).join(', ') || 'nenhuma'),
        (seguida && !ctx.al.repeticao?.proteina_seguida ? '⚠ mesma proteína duas refeições seguidas' : '✓ proteína alternando'),
        repetido ? '⚠ prato principal repetido: cadastre mais pratos para variar' : '✓ sem repetir prato principal',
        `✓ ${favs} ${favs === 1 ? 'preferido' : 'preferidos'}`,
        evit ? '⚠ tem item da lista "evitar"' : '✓ nada da lista "evitar"',
    ];
}

const ESQUENTAR = 'esquentar';
const nomePrato = (id) => id === ESQUENTAR ? 'Usar o que já tem' : ctx.al.pratos.find(p => p.id === id)?.nome;
const linhaRef = (r) => ETAPAS.filter(e => r.itens[e.cod]).map(e => r.itens[e.cod] === ESQUENTAR ? `${e.nome.toLowerCase()}: usar o que já tem` : nomePrato(r.itens[e.cod])).filter(Boolean);

function mensagem(s) {
    const cz = ctx.al.cozinhas?.[s.base || 'rotina'] || {}, dias = cz.dias || [], nome = (cz.nome || '').split(' ')[0];
    const porDia = new Map();
    const prato = (id) => ctx.al.pratos.find(p => p.id === id);
    // fora, sobras e pedido não pedem cozinha: saem num rodapé
    const semCozinha = s.refeicoes.filter(r => r.fora || prato(r.itens?.completo)?.pedido);
    for (const r of s.refeicoes.filter(r => !semCozinha.includes(r))) { if (!porDia.has(r.dia)) porDia.set(r.dia, []); porDia.get(r.dia).push(r); }
    const txt = (r) => `${(REFEICOES.find(x => x.cod === r.ref)?.nome || '').toLowerCase()} para ${r.pessoas}: ${linhaRef(r).join(', ').toLowerCase()}${r.extra ? ' + ' + r.extra.toLowerCase() : ''}`;
    // dias sem cozinha vão para o dia de cozinha anterior ("deixar pronto"); antes do primeiro, para o primeiro
    const grupos = new Map(); let ultimo = null, pendentes = [];
    for (const d of [...porDia.keys()].sort()) {
        if (!dias.length || dias.includes(diaSemana(d))) {
            ultimo = d; grupos.set(d, { dia: d, faz: porDia.get(d), deixa: pendentes }); pendentes = [];
        } else if (ultimo) grupos.get(ultimo).deixa.push(...porDia.get(d).map(r => ({ ...r, _para: d })));
        else pendentes.push(...porDia.get(d).map(r => ({ ...r, _para: d })));
    }
    const linhas = [];
    for (const gr of grupos.values()) {
        linhas.push(`*${rotDia(gr.dia)}* – ` + gr.faz.map(txt).join('; '));
        for (const r of gr.deixa) linhas.push(`   e deixar pronto para *${rotDia(r._para).toLowerCase()}* – ${txt(r)}`);
    }
    const rodape = semCozinha.map(r => `*${rotDia(r.dia)}* – ${(REFEICOES.find(x => x.cod === r.ref)?.nome || '').toLowerCase()}: `
        + (r.fora === 'fora' ? 'vamos comer fora' : r.fora === 'sobras' ? 'vamos usar o que já tem' : `vamos pedir (${prato(r.itens.completo)?.nome.toLowerCase()})`));
    return `Oi${nome ? ', ' + nome : ''}! Cardápio da semana de ${rotDia(ctx.semana).slice(4)}:\n\n${linhas.join('\n')}`
        + (rodape.length ? `\n\nNão precisa cozinhar:\n${rodape.join('\n')}` : '') + lembretes(s) + `\n\nQualquer dúvida, é só me falar. Obrigado!`;
}
function lembretes(s) {
    const ids = new Set((s.refeicoes || []).filter(r => !r.fora).flatMap(r => Object.values(r.itens || {})));
    const ps = ctx.al.pratos.filter(p => ids.has(p.id) && p.obs && !p.pedido);
    return ps.length ? '\n\nLembretes:\n' + ps.map(p => `• ${p.nome}: ${p.obs}`).join('\n') : '';
}

/** Tela do programa. o = { d, apId, verLista } */
export async function abrirAlimentacao(o) {
    if (!ctx || ctx.apId !== o.apId) {
        const { data: ap, error } = await db().from('ativo_programas').select('id, ativo_id, cliente_id').eq('id', o.apId).maybeSingle();
        if (error || !ap) { aviso('Não consegui abrir o programa.', 'erro'); return; }
        const { data: at } = await db().from('cofre_ativos').select('nome_exibicao').eq('id', ap.ativo_id).maybeSingle();
        ctx = { apId: ap.id, ativoId: ap.ativo_id, clienteId: ap.cliente_id, nomeCasa: at?.nome_exibicao || '', aba: 'semana' };
    }
    ctx.podeGerir = o.d?.pode_gerir !== false; ctx.verLista = o.verLista;
    if (!(await ler())) return;
    ctx.semana = semanaAlvo();
    desenhar();
}

function desenhar() {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho'); if (!abrirSheet || !cab) return;
    const abas = [['semana', 'Semana'], ['compras', 'Compras'], ['base', 'Base'], ['etapas', 'Etapas'], ['pratos', 'Pratos']]
        .map(([c, n]) => `<button type="button" class="rz-chip ${ctx.aba === c ? 'rz-on' : ''}" data-al-aba="${c}">${n}</button>`).join('');
    const corpo = { semana: htmlSemana, compras: htmlCompras, base: htmlBase, etapas: htmlEtapas, pratos: htmlPratos }[ctx.aba]();
    const sheet = abrirSheet(cab('Alimentação', ctx.nomeCasa) + `<div class="rz-sh-b"><div class="rz-chips">${abas}</div>${corpo.html}</div>`
        + (corpo.rodape ? `<div class="rz-sh-f rz-exec-acoes">${corpo.rodape}</div>` : ''));
    icones();
    sheet.querySelectorAll('[data-al-aba]').forEach(b => b.addEventListener('click', () => { ctx.aba = b.dataset.alAba; desenhar(); }));
    corpo.ligar?.(sheet);
}

// ---------------- Semana ----------------
function htmlSemana() {
    const s = ctx.al.semanas?.[ctx.semana];
    const temBase = BASES.some(b => REFEICOES.some(r => Object.values(ctx.al.bases?.[b.cod]?.[r.cod] || {}).some(n => Number(n) > 0)));
    if (!temBase) return { html: '<p class="rz-hint">Comece pela aba <b>Base</b>: em que dias, quais refeições e para quantas pessoas.</p>' };
    const navSem = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <button type="button" class="rz-btn rz-btn-3" data-al-sem="-7" aria-label="Semana anterior"><i data-lucide="chevron-left"></i></button>
        <span><b>Semana de ${esc(rotDia(ctx.semana).slice(4))}</b>${s?.aprovada_em ? ' <span class="rz-st rz-ok">Aprovada</span>' : s ? ' <span class="rz-st rz-warn">Proposta</span>' : ''}</span>
        <button type="button" class="rz-btn rz-btn-3" data-al-sem="7" aria-label="Próxima semana"><i data-lucide="chevron-right"></i></button></div>`;
    if (!s) return { html: navSem + '<p class="rz-hint">Ainda não há cardápio para esta semana. O Raiz monta seguindo a base, as etapas e os pratos, sem usar IA.</p>',
        rodape: ctx.podeGerir ? '<button type="button" class="rz-btn rz-btn-1" data-al-montar>Montar semana</button>' : '', ligar: ligarSemana };
    const porDia = new Map();
    s.refeicoes.forEach((r, k) => { if (!porDia.has(r.dia)) porDia.set(r.dia, []); porDia.get(r.dia).push([r, k]); });
    const dias = [...porDia.keys()].sort().map(d => `<div class="rz-group rz-group-t"><span>${esc(rotDia(d))}</span></div>` + porDia.get(d).map(([r, k]) =>
        `<button type="button" class="rz-row" data-al-ref="${k}" style="width:100%;text-align:left;padding-top:4px;padding-bottom:2px">
            <div class="rz-tx"><b>${esc(REFEICOES.find(x => x.cod === r.ref)?.nome)}</b><span>${r.pessoas} ${r.pessoas > 1 ? 'pessoas' : 'pessoa'}</span></div>
            ${r.fora ? `<span class="rz-st rz-neu">${esc(FORA[r.fora])}</span>` : ''}<i data-lucide="more-horizontal" class="rz-chev"></i></button>
        <div class="rz-list" style="padding:0">${r.fora ? '' : ETAPAS.filter(e => r.itens[e.cod]).map(e => {
            const p = r.itens[e.cod] === ESQUENTAR ? { nome: 'Usar o que já tem' } : ctx.al.pratos.find(x => x.id === r.itens[e.cod]);
            return `<button type="button" class="rz-row" data-al-troca="${k}|${e.cod}" style="width:100%;text-align:left">
                <div class="rz-tx"><b>${esc(p?.nome || '—')}${p?.fav ? ' ★' : ''}</b><span>${esc(e.nome)}${p?.obs ? ' · ' + esc(p.obs) : ''}</span></div><i data-lucide="repeat" class="rz-chev"></i></button>`;
        }).join('')}${r.extra ? `<p class="rz-hint" style="margin:4px 0">+ ${esc(r.extra)}</p>` : ''}</div>`).join('')).join('');
    const conf = `<div class="rz-exec-custo" style="flex-direction:column;align-items:flex-start">${conferencia(s).map(l => `<span>${esc(l)}</span>`).join('')}</div>`;
    return { html: navSem + conf + dias, ligar: ligarSemana,
        rodape: (ctx.podeGerir ? '<button type="button" class="rz-btn rz-btn-3" data-al-montar>Montar de novo</button>' : '')
            + (s.aprovada_em ? '<button type="button" class="rz-btn rz-btn-1" data-al-msg>Mensagem</button>'
                : (ctx.podeGerir ? '<button type="button" class="rz-btn rz-btn-1" data-al-aprovar>Aprovar</button>' : '')) };
}

function ligarSemana(sheet) {
    sheet.querySelectorAll('[data-al-sem]').forEach(b => b.addEventListener('click', () => { ctx.semana = somaDias(ctx.semana, Number(b.dataset.alSem)); desenhar(); }));
    sheet.querySelector('[data-al-montar]')?.addEventListener('click', () => folhaMontar());
    sheet.querySelectorAll('[data-al-ref]').forEach(b => b.addEventListener('click', () => acoesRefeicao(Number(b.dataset.alRef))));
    sheet.querySelector('[data-al-aprovar]')?.addEventListener('click', async () => {
        ctx.al.semanas[ctx.semana].aprovada_em = new Date().toISOString();
        if (await salvar()) { desenhar(); folhaMensagem(); }
    });
    sheet.querySelector('[data-al-msg]')?.addEventListener('click', () => folhaMensagem());
    sheet.querySelectorAll('[data-al-troca]').forEach(b => b.addEventListener('click', () => {
        if (!ctx.podeGerir) return;
        const [k, etapa] = b.dataset.alTroca.split('|');
        const r = ctx.al.semanas[ctx.semana].refeicoes[Number(k)];
        const atual = ctx.al.pratos.find(p => p.id === r.itens[etapa]);
        const opcoes = ctx.al.pratos.filter(p => p.etapa === etapa && p.id !== r.itens[etapa] && !evitado(p))
            .sort((a, b) => (etapa === 'proteina' && atual ? (b.proteina === atual.proteina) - (a.proteina === atual.proteina) : 0) || a.nome.localeCompare(b.nome));
        g('abrirSheetAcoes')?.({ titulo: 'Trocar ' + nomeEtapa(etapa).toLowerCase(), sub: rotDia(r.dia), empilhar: true, acoes: [
            { icone: 'microwave', titulo: 'Usar o que já tem', codigo: 'ciclos.ver', aoTocar: async () => { r.itens[etapa] = ESQUENTAR; if (await salvar()) setTimeout(desenhar, 0); } },
            ...opcoes.slice(0, 20).map(p => ({ icone: p.fav ? 'star' : 'utensils', titulo: p.nome.slice(0, 24), codigo: 'ciclos.ver',
                sub: p.proteina ? PROTEINAS.find(x => x.cod === p.proteina)?.nome : undefined,
                aoTocar: async () => { r.itens[etapa] = p.id; if (await salvar()) setTimeout(desenhar, 0); } })),
            { icone: 'x', titulo: 'Sem ' + nomeEtapa(etapa).toLowerCase(), codigo: 'ciclos.ver', aoTocar: async () => { delete r.itens[etapa]; if (await salvar()) setTimeout(desenhar, 0); } },
        ] });
    }));
}

/** Antes de montar: base (Rotina/Férias), visitas e refeições suspensas. */
function folhaMontar() {
    if (!ctx.podeGerir) return;
    const ant = ctx.al.semanas?.[ctx.semana];
    const baseAtual = ant?.base || ctx.al.base_ultima || 'rotina';
    const opBase = BASES.map(b => `<label class="rz-chip" style="cursor:pointer"><input type="radio" name="al-mb" value="${b.cod}" ${b.cod === baseAtual ? 'checked' : ''} style="margin-right:4px">${b.nome}</label>`).join('');
    const chipsDias = (nome, marcados = []) => ORDEM_DIAS.map(d => `<label class="rz-chip" style="cursor:pointer"><input type="checkbox" data-${nome}="${d}" ${marcados.includes(d) ? 'checked' : ''} style="margin-right:4px">${SEM[d]}</label>`).join('');
    g('abrirSheetForm')?.({ titulo: 'Montar semana', sub: 'Semana de ' + rotDia(ctx.semana).slice(4), empilhar: true, rotuloSalvar: 'Montar',
        corpo: `<div class="rz-f"><label>Base</label><div class="rz-chips">${opBase}</div></div>
            <div class="rz-group rz-group-t"><span>Visitas</span></div>
            <div class="rz-f"><label for="al-mv-n">Pessoas a mais</label><input type="number" id="al-mv-n" min="0" max="20" value="${ant?.visitas?.n || ''}" placeholder="0"></div>
            <div class="rz-f"><label for="al-mv-q">Quem (opcional)</label><input type="text" id="al-mv-q" maxlength="40" value="${esc(ant?.visitas?.quem || '')}" placeholder="ex.: meus pais"></div>
            <div class="rz-f"><label>Em que dias</label><div class="rz-chips">${chipsDias('al-mv-d', ant?.visitas?.dias || [])}</div></div>
            <div class="rz-group rz-group-t"><span>Comer fora (almoço e jantar do dia)</span></div>
            <div class="rz-f"><div class="rz-chips">${chipsDias('al-mf-d')}</div>
            <small class="rz-hint">Depois de montar, toque numa refeição para "Comer fora", "Usar o que já tem" ou "Prato completo ou pedido".</small></div>`,
        aoSalvar: async (el) => {
            const base = el.querySelector('input[name="al-mb"]:checked')?.value || 'rotina';
            const n = Number(el.querySelector('#al-mv-n').value || 0);
            const visitas = n > 0 ? { n, quem: el.querySelector('#al-mv-q').value.trim(), dias: [...el.querySelectorAll('[data-al-mv-d]:checked')].map(c => Number(c.dataset.alMvD)) } : null;
            if (visitas && !visitas.dias.length) { aviso('Marque os dias das visitas.', 'erro'); return false; }
            const fora = {};
            el.querySelectorAll('[data-al-mf-d]:checked').forEach(c => { fora[`${c.dataset.alMfD}|almoco`] = 'fora'; fora[`${c.dataset.alMfD}|jantar`] = 'fora'; });
            ctx.al.semanas = ctx.al.semanas || {};
            ctx.al.semanas[ctx.semana] = montarSemana(ctx.semana, { base, visitas, fora });
            ctx.al.base_ultima = base;
            if (!(await salvar())) return false;
            setTimeout(desenhar, 0);
        } });
}

/** Toque na refeição: comer fora, sobras, prato completo/pedido, voltar ao normal. */
function acoesRefeicao(k) {
    if (!ctx.podeGerir) return;
    const s = ctx.al.semanas[ctx.semana], r = s.refeicoes[k];
    const grava = async (fn) => { fn(); if (s.aprovada_em) s.aprovada_em = null; if (await salvar()) setTimeout(desenhar, 0); };
    const completos = ctx.al.pratos.filter(p => p.etapa === 'completo' && !evitado(p));
    g('abrirSheetAcoes')?.({ titulo: (REFEICOES.find(x => x.cod === r.ref)?.nome || '') + ' · ' + rotDia(r.dia), sub: `${r.pessoas} pessoas`, empilhar: true, acoes: [
        { icone: 'utensils-crossed', titulo: 'Comer fora', codigo: 'ciclos.ver', aoTocar: () => grava(() => { r.fora = 'fora'; r.itens = {}; }) },
        { icone: 'microwave', titulo: 'Usar o que já tem', codigo: 'ciclos.ver', aoTocar: () => grava(() => { r.fora = 'sobras'; r.itens = {}; }) },
        ...completos.slice(0, 8).map(p => ({ icone: p.pedido ? 'bike' : 'chef-hat', titulo: p.nome.slice(0, 24), codigo: 'ciclos.ver', sub: p.pedido ? 'Pedido' : 'Prato completo',
            aoTocar: () => grava(() => { delete r.fora; r.itens = { completo: p.id }; }) })),
        { icone: 'rotate-ccw', titulo: 'Voltar ao normal', codigo: 'ciclos.ver', sub: 'Monta de novo', aoTocar: () => grava(() => montarRefeicao(s, r)) },
        { icone: 'users', titulo: 'Mudar pessoas', codigo: 'ciclos.ver', aoTocar: () => g('abrirSheetForm')?.({ titulo: 'Pessoas', sub: rotDia(r.dia), empilhar: true, rotuloSalvar: 'Salvar',
            corpo: `<div class="rz-f"><input type="number" id="al-rp" min="1" max="40" value="${r.pessoas}"></div>`,
            aoSalvar: async (el) => { const n = Number(el.querySelector('#al-rp').value || 0); if (!(n > 0)) return false; await grava(() => { r.pessoas = n; }); } }) },
    ] });
}

function folhaMensagem() {
    const s = ctx.al.semanas?.[ctx.semana]; if (!s) return;
    const texto = mensagem(s);
    g('abrirSheetForm')?.({ titulo: 'Mensagem do cardápio', sub: ctx.nomeCasa, empilhar: true, rotuloSalvar: 'Enviar',
        corpo: `<div class="rz-f"><textarea id="al-msg" rows="12">${esc(texto)}</textarea><small class="rz-hint">Pode ajustar antes de enviar.</small></div>`,
        aoSalvar: async (el) => {
            const t = el.querySelector('#al-msg').value;
            const r = await window.RaizDevice?.share?.({ titulo: 'Cardápio da semana', texto: t });
            if (!(r?.ok || r?.motivo === 'cancelado')) {
                const c = await window.RaizDevice?.clipboard?.escrever(t);
                aviso(c?.ok ? 'Mensagem copiada.' : 'Não consegui enviar.', c?.ok ? 'sucesso' : 'erro');
            }
        } });
}

// ---------------- Compras ----------------
const normaliza = (t) => String(t || '').trim().toLowerCase();

/** Ingredientes da semana: [{ nome, secao, porcoes, pratos: Set }] (sem fora, sobras e pedidos). */
function ingredientesDaSemana(s) {
    const mapa = new Map();
    for (const r of (s?.refeicoes || []).filter(r => !r.fora)) {
        for (const id of Object.values(r.itens || {})) {
            const p = ctx.al.pratos.find(x => x.id === id);
            if (!p || p.pedido) continue;
            for (const ing of String(p.ingredientes || '').split(',').map(normaliza).filter(Boolean)) {
                if (!mapa.has(ing)) mapa.set(ing, { nome: ing, secao: secaoDe(ing), porcoes: 0, pratos: new Set() });
                const m = mapa.get(ing); m.porcoes += Number(r.pessoas || 0); m.pratos.add(p.nome);
            }
        }
    }
    return [...mapa.values()].sort((a, b) => SECOES.indexOf(a.secao) - SECOES.indexOf(b.secao) || a.nome.localeCompare(b.nome));
}

/** O que comprar: do cardápio (menos "já tenho") + lista padrão marcada como "acabou". */
function listaDeCompras() {
    const c = ctx.al.compras, tenho = new Set(c.tenho?.[ctx.semana] || []);
    const doCardapio = ingredientesDaSemana(ctx.al.semanas?.[ctx.semana]).filter(i => !tenho.has(i.nome))
        .map(i => ({ nome: i.nome, secao: i.secao, det: `${i.porcoes} porções` }));
    const nomes = new Set(doCardapio.map(i => i.nome));
    const faltando = c.padrao.filter(i => visivel(i) && (c.faltando || []).includes(i.id) && !nomes.has(normaliza(i.nome)))
        .map(i => ({ nome: i.nome, secao: i.secao, det: '', fornecedores: Array.isArray(i.fornecedores) ? i.fornecedores : [] })); // v1.6.0
    return [...doCardapio, ...faltando];
}

/** Quem fornece o item: palavra específica vence a seção; quem é "o resto" fica com o que sobrar. */
function fornecedorDe(i) {
    const fs = ctx.al.compras?.fornecedores || [], n = normaliza(i.nome);
    if (i.fornecedores?.length) { const f = fs.find(x => i.fornecedores.includes(x.id)); if (f) return f; } // v1.6.0 — fornecedor do item
    const maior = (f) => Math.max(0, ...(f.palavras || []).filter(w => w && n.includes(normaliza(w))).map(w => w.length));
    return [...fs].filter(f => maior(f) > 0).sort((a, b) => maior(b) - maior(a))[0] // v1.6.0 — a palavra mais longa vence
        || fs.find(f => (f.secoes || []).includes(i.secao))
        || fs.find(f => f.resto) || null;
}

function textoPedido(itens, fornecedor) {
    const end = ctx.nomeCasa ? ` (${ctx.nomeCasa})` : '';
    return `Olá! Gostaria de fazer um pedido${end}:\n` + itens.map(i => `• ${i.nome}${i.det ? ' — para ' + i.det : ''}`).join('\n')
        + '\n\nPode me confirmar o valor e quando consegue entregar? Obrigado!';
}

function htmlCompras() {
    const c = ctx.al.compras, s = ctx.al.semanas?.[ctx.semana];
    const ings = ingredientesDaSemana(s), tenho = new Set(c.tenho?.[ctx.semana] || []);
    const blocoCardapio = !s ? '<p class="rz-hint">Monte a semana para ver os ingredientes do cardápio.</p>'
        : !ings.length ? '<p class="rz-hint">Os pratos desta semana não têm ingredientes cadastrados. Preencha na aba Pratos.</p>'
        : ings.map(i => `<label class="rz-row" style="width:100%;cursor:pointer"><div class="rz-tx"><b style="${tenho.has(i.nome) ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(i.nome)}</b>
            <span>${esc(i.secao)} · ${i.porcoes} porções</span></div><input type="checkbox" data-al-tenho="${esc(i.nome)}" ${tenho.has(i.nome) ? 'checked' : ''} aria-label="Já tenho"></label>`).join('');
    const falt = new Set(c.faltando || []);
    const padrao = secoesDaLista(c).map(sec => { // v1.6.0 — seções da lista; desativado e fora da época não aparecem
        const its = c.padrao.filter(i => (i.secao || 'Outros') === sec && visivel(i)); if (!its.length) return '';
        return `<p class="rz-hint" style="margin:8px 0 4px"><b>${esc(sec)}</b></p><div class="rz-chips" style="flex-wrap:wrap">${its.map(i =>
            `<button type="button" class="rz-chip ${falt.has(i.id) ? 'rz-on' : ''}" data-al-falta="${i.id}">${i.sazonal ? '🎄 ' : ''}${esc(i.nome)}</button>`).join('')}</div>`;
    }).join('') + ((d) => !d.length ? '' : `<p class="rz-hint" style="margin:12px 0 4px">Desativados · toque para voltar à lista</p><div class="rz-chips" style="flex-wrap:wrap">${
        d.map(i => `<button type="button" class="rz-chip" style="opacity:.6" data-al-ativar="${i.id}">${esc(i.nome)}</button>`).join('')}</div>`)(c.padrao.filter(i => i.ativo === false));
    const lista = listaDeCompras();
    const porForn = new Map(), semForn = [];
    for (const i of lista) {
        const f = fornecedorDe(i);
        if (f) { if (!porForn.has(f.id)) porForn.set(f.id, { f, itens: [] }); porForn.get(f.id).itens.push(i); } else semForn.push(i);
    }
    const pedidos = !lista.length ? '<p class="rz-hint">Nada para comprar por enquanto.</p>'
        : [...porForn.values()].map(({ f, itens }) => `<div class="rz-row" style="width:100%"><div class="rz-tx"><b>${esc(f.nome)}</b><span>${itens.length} ${itens.length > 1 ? 'itens' : 'item'} · ${esc(itens.map(i => i.nome).join(', ').slice(0, 60))}</span></div>
            <button type="button" class="rz-btn rz-btn-2" data-al-pedir="${f.id}">${f.whatsapp ? 'WhatsApp' : 'Lista'}</button></div>`).join('')
          + (semForn.length ? `<div class="rz-row" style="width:100%"><div class="rz-tx"><b>Sem fornecedor</b><span>${esc(semForn.map(i => i.nome).join(', ').slice(0, 70))}</span></div>
            <button type="button" class="rz-btn rz-btn-3" data-al-pedir="">Copiar</button></div>` : '');
    const forn = (c.fornecedores || []).map(f => `<button type="button" class="rz-row" data-al-forn="${f.id}" style="width:100%;text-align:left">
        <div class="rz-tx"><b>${esc(f.nome)}</b><span>${esc([...(f.palavras || []), ...(f.secoes || []), f.resto ? 'o resto' : ''].filter(Boolean).join(', '))}${f.whatsapp ? '' : ' · sem WhatsApp'}</span></div><i data-lucide="pencil" class="rz-chev"></i></button>`).join('');
    return {
        html: `<p class="rz-hint" style="margin-top:0">Semana de ${esc(rotDia(ctx.semana).slice(4))}. Mercados não recebem pedido por sistema; a lista vai pelo WhatsApp de cada fornecedor.</p>
            <div class="rz-group rz-group-t"><span>Do cardápio · marque o que já tem</span></div><div class="rz-list" style="padding:0">${blocoCardapio}</div>
            <div class="rz-group rz-group-t"><span>Lista da casa · toque no que acabou</span></div>${padrao}
            <div class="rz-group rz-group-t"><span>Pedidos</span></div><div class="rz-list" style="padding:0">${pedidos}</div>
            <div class="rz-group rz-group-t"><span>Fornecedores</span></div><div class="rz-list" style="padding:0">${forn || '<p class="rz-hint">Nenhum fornecedor ainda.</p>'}</div>`,
        rodape: ctx.podeGerir ? '<button type="button" class="rz-btn rz-btn-2" data-al-item>+ Item da lista</button><button type="button" class="rz-btn rz-btn-1" data-al-forn-novo>+ Fornecedor</button>' : '',
        ligar: (sheet) => {
            sheet.querySelectorAll('[data-al-tenho]').forEach(cb => cb.addEventListener('change', async () => {
                const set = new Set(c.tenho?.[ctx.semana] || []);
                cb.checked ? set.add(cb.dataset.alTenho) : set.delete(cb.dataset.alTenho);
                // guarda só a semana atual e as 3 anteriores
                c.tenho = Object.fromEntries(Object.entries({ ...(c.tenho || {}), [ctx.semana]: [...set] }).sort(([a], [b]) => a.localeCompare(b)).slice(-4));
                if (await salvar()) desenhar();
            }));
            sheet.querySelectorAll('[data-al-falta]').forEach(b => b.addEventListener('click', async () => {
                const set = new Set(c.faltando || []); set.has(b.dataset.alFalta) ? set.delete(b.dataset.alFalta) : set.add(b.dataset.alFalta);
                c.faltando = [...set]; if (await salvar()) desenhar();
            }));
            sheet.querySelectorAll('[data-al-pedir]').forEach(b => b.addEventListener('click', () => {
                const id = b.dataset.alPedir, f = (c.fornecedores || []).find(x => x.id === id);
                const itens = listaDeCompras().filter(i => (fornecedorDe(i)?.id || '') === (f?.id || ''));
                folhaPedido(f, itens);
            }));
            sheet.querySelectorAll('[data-al-ativar]').forEach(b => b.addEventListener('click', async () => { // v1.6.0
                const it = c.padrao.find(x => x.id === b.dataset.alAtivar); if (!it) return;
                it.ativo = true; if (await salvar()) desenhar();
            }));
            sheet.querySelectorAll('[data-al-forn]').forEach(b => b.addEventListener('click', () => editarFornecedor(b.dataset.alForn)));
            sheet.querySelector('[data-al-forn-novo]')?.addEventListener('click', () => editarFornecedor(null));
            sheet.querySelector('[data-al-item]')?.addEventListener('click', () => g('abrirSheetForm')?.({ titulo: 'Item da lista da casa', sub: ctx.nomeCasa, empilhar: true, rotuloSalvar: 'Salvar',
                corpo: `<div class="rz-f"><label for="al-it-n">Item</label><input type="text" id="al-it-n" maxlength="40"></div>
                    <div class="rz-f"><label for="al-it-s">Seção</label><select id="al-it-s"><option value="">Pelo nome</option>${secoesDaLista(c).map(x => `<option>${esc(x)}</option>`).join('')}</select></div>`,
                aoSalvar: async (el) => {
                    const nome = el.querySelector('#al-it-n').value.trim(); if (!nome) { aviso('Informe o item.', 'erro'); return false; }
                    c.padrao.push({ id: novoId(), nome, secao: el.querySelector('#al-it-s').value || secaoDe(nome) });
                    if (!(await salvar())) return false; setTimeout(desenhar, 0);
                } }));
        },
    };
}

function folhaPedido(f, itens) {
    if (!itens.length) { aviso('Nada para este fornecedor.', 'info'); return; }
    g('abrirSheetForm')?.({ titulo: f ? 'Pedido · ' + f.nome : 'Lista de compras', sub: ctx.nomeCasa, empilhar: true, rotuloSalvar: f?.whatsapp ? 'Abrir WhatsApp' : 'Copiar',
        corpo: `<div class="rz-f"><textarea id="al-ped" rows="12">${esc(f ? textoPedido(itens, f.nome) : itens.map(i => `• ${i.nome}${i.det ? ' — para ' + i.det : ''}`).join('\n'))}</textarea>
            <small class="rz-hint">Ajuste quantidades antes de enviar.</small></div>`,
        aoSalvar: async (el) => {
            const t = el.querySelector('#al-ped').value;
            if (f?.whatsapp) { window.RaizDevice?.whatsapp?.(f.whatsapp, t); return; }
            const r = await window.RaizDevice?.clipboard?.escrever(t);
            aviso(r?.ok ? 'Lista copiada.' : 'Não consegui copiar.', r?.ok ? 'sucesso' : 'erro');
        } });
}

function editarFornecedor(id) {
    if (!ctx.podeGerir) return;
    const c = ctx.al.compras, f = id ? c.fornecedores.find(x => x.id === id) : { id: null, nome: '', whatsapp: '', secoes: [] };
    if (!f) return;
    const chips = SECOES.filter(x => x !== 'Outros').map(x => `<label class="rz-chip" style="cursor:pointer"><input type="checkbox" data-al-fs="${x}" ${(f.secoes || []).includes(x) ? 'checked' : ''} style="margin-right:4px">${x}</label>`).join('');
    g('abrirSheetForm')?.({ titulo: id ? f.nome : 'Novo fornecedor', sub: 'Recebe pedidos pelo WhatsApp', empilhar: true, rotuloSalvar: 'Salvar',
        corpo: (el) => {
            el.innerHTML = `<div class="rz-f"><label for="al-f-n">Nome</label><input type="text" id="al-f-n" maxlength="50" value="${esc(f.nome)}" placeholder="ex.: Açougue Boi Bom"></div>
                <div class="rz-f"><label for="al-f-w">WhatsApp</label><input type="tel" id="al-f-w" maxlength="20" value="${esc(f.whatsapp)}" placeholder="(11) 90000-0000"></div>
                <div class="rz-f"><label>Atende</label><div class="rz-chips" style="flex-wrap:wrap">${chips}</div></div>
                <div class="rz-f"><label for="al-f-p">Itens específicos (separados por vírgula)</label><input type="text" id="al-f-p" maxlength="200" value="${esc((f.palavras || []).join(', '))}" placeholder="ex.: queijo, manteiga"><small class="rz-hint">Vale mais que a seção.</small></div>
                <label class="rz-chip" style="cursor:pointer"><input type="checkbox" id="al-f-r" ${f.resto ? 'checked' : ''} style="margin-right:4px">Fica com o resto (o que ninguém atende)</label>
                ${id ? '<button type="button" class="rz-btn rz-btn-3" data-al-f-tirar>Tirar fornecedor</button>' : ''}`;
            el.querySelector('[data-al-f-tirar]')?.addEventListener('click', async () => {
                c.fornecedores = c.fornecedores.filter(x => x.id !== id); if (await salvar()) { g('fecharSheet')?.(); setTimeout(desenhar, 0); }
            });
        },
        aoSalvar: async (el) => {
            const nome = el.querySelector('#al-f-n').value.trim(), w = el.querySelector('#al-f-w').value.replace(/\D/g, '');
            const secoes = [...el.querySelectorAll('[data-al-fs]:checked')].map(x => x.dataset.alFs);
            if (!nome) { aviso('Informe o nome.', 'erro'); return false; }
            if (w && w.length < 10) { aviso('WhatsApp incompleto.', 'erro'); return false; }
            const palavras = el.querySelector('#al-f-p').value.split(',').map(x => x.trim()).filter(Boolean), resto = el.querySelector('#al-f-r').checked;
            if (!secoes.length && !palavras.length && !resto) { aviso('Diga o que ele atende.', 'erro'); return false; }
            const novo = { ...f, id: f.id || novoId(), nome, whatsapp: w ? (w.length <= 11 ? '55' + w : w) : '', secoes, palavras, resto };
            c.fornecedores = id ? c.fornecedores.map(x => x.id === id ? novo : x) : [...(c.fornecedores || []), novo];
            if (!(await salvar())) return false; setTimeout(desenhar, 0);
        } });
}

// ---------------- Base ----------------
function htmlBase() {
    const al = ctx.al, bc = ctx.baseEd || 'rotina', base = al.bases?.[bc] || {};
    const seletor = `<div class="rz-chips">${BASES.map(b => `<button type="button" class="rz-chip ${b.cod === bc ? 'rz-on' : ''}" data-al-bc="${b.cod}">${b.nome}</button>`).join('')}</div>`;
    const cab = '<tr><th></th>' + ORDEM_DIAS.map(d => `<th style="font-weight:600;padding:2px">${SEM[d]}</th>`).join('') + '</tr>';
    const linhas = REFEICOES.map(r => `<tr><td style="font-weight:600;padding:4px 4px 4px 0">${r.nome}</td>` + ORDEM_DIAS.map(d =>
        `<td style="padding:2px"><input type="number" min="0" max="30" inputmode="numeric" data-al-base="${r.cod}|${d}" value="${Number(base?.[r.cod]?.[d] || 0) || ''}" placeholder="–" style="width:100%;min-width:30px;text-align:center;padding:6px 2px" ${ctx.podeGerir ? '' : 'disabled'}></td>`).join('') + '</tr>').join('');
    const cz = al.cozinhas?.[bc] || {};
    const diasCz = ORDEM_DIAS.map(d => `<label class="rz-chip" style="cursor:pointer"><input type="checkbox" data-al-czdia="${d}" ${(cz.dias || []).includes(d) ? 'checked' : ''} style="margin-right:4px">${SEM[d]}</label>`).join('');
    return {
        html: `${seletor}<p class="rz-hint" style="margin-top:0">${bc === 'ferias' ? 'Base de <b>Férias</b>: usada nas semanas em que você escolher Férias ao montar.' : 'Base da <b>Rotina</b>.'} Pessoas em cada refeição; vazio = não tem.</p>
            <table style="width:100%;border-collapse:collapse">${cab}${linhas}</table>
            <div class="rz-group rz-group-t" style="margin-top:12px"><span>Quem cozinha</span></div>
            <div class="rz-f"><select id="al-cz"><option value="">—</option></select></div>
            <div class="rz-f"><label>Dias em que cozinha</label><div class="rz-chips">${diasCz}</div>
            <small class="rz-hint">Nos outros dias, a mensagem pede para deixar pronto no dia anterior.</small></div>
            <div class="rz-group rz-group-t" style="margin-top:12px"><span>Extras do dia (valem nas duas bases)</span></div>
            ${ORDEM_DIAS.slice(0, 5).concat([6, 0]).map(d => `<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span style="width:34px">${SEM[d]}</span>
                <input type="text" data-al-extra="${d}" maxlength="60" value="${esc(al.extras?.[d] || '')}" placeholder="${d === 5 ? 'ex.: suco do que tiver' : ''}" style="flex:1" ${ctx.podeGerir ? '' : 'disabled'}></div>`).join('')}
            <div class="rz-group rz-group-t" style="margin-top:12px"><span>Quem confirma o cardápio</span></div>
            <div class="rz-f"><select id="al-resp"><option value="">Ninguém (só no app)</option></select>
            <small class="rz-hint">Recebe no WhatsApp, domingo às 19h, a semana seguinte já montada para aprovar ou montar de novo.</small></div>`,
        rodape: ctx.podeGerir ? '<button type="button" class="rz-btn rz-btn-1" data-al-salvar-base>Salvar</button>' : '',
        ligar: async (sheet) => {
            sheet.querySelectorAll('[data-al-bc]').forEach(b => b.addEventListener('click', () => { ctx.baseEd = b.dataset.alBc; desenhar(); }));
            const sel = sheet.querySelector('#al-cz');
            const { data: aps } = await db().from('ativo_programas').select('id').eq('ativo_id', ctx.ativoId).eq('programa_codigo', 'funcionarios_casa');
            let partes = [];
            if (aps?.length) {
                const { data: its } = await db().from('cofre_itens_controle').select('parte_id').in('ativo_programa_id', aps.map(a => a.id)).eq('ativo', true);
                const ids = [...new Set((its || []).map(i => i.parte_id).filter(Boolean))];
                if (ids.length) { const { data } = await db().from('partes').select('id, nome').in('id', ids).order('nome'); partes = data || []; }
            }
            sel.innerHTML = '<option value="">—</option>' + partes.map(p => `<option value="${p.id}" ${p.id === cz.parte_id ? 'selected' : ''}>${esc(p.nome)}</option>`).join('');
            const selR = sheet.querySelector('#al-resp');
            const { data: pessoas } = await db().from('pessoas').select('id, nome, whatsapp').eq('cliente_id', ctx.clienteId).order('nome');
            const comZap = (pessoas || []).filter(x => x.whatsapp);
            selR.innerHTML = '<option value="">Ninguém (só no app)</option>' + comZap.map(x => `<option value="${x.id}" ${x.id === al.responsavel?.pessoa_id ? 'selected' : ''}>${esc(x.nome)}</option>`).join('');
            sheet.querySelector('[data-al-salvar-base]')?.addEventListener('click', async () => {
                const base = { cafe: {}, almoco: {}, lanche: {}, jantar: {} };
                sheet.querySelectorAll('[data-al-base]').forEach(i => { const [r, d] = i.dataset.alBase.split('|'); const n = Number(i.value || 0); if (n > 0) base[r][d] = n; });
                const pid = sel.value || null;
                ctx.al.bases = { ...(ctx.al.bases || {}), [bc]: base };
                ctx.al.cozinhas = { ...(ctx.al.cozinhas || {}), [bc]: { parte_id: pid, nome: partes.find(p => p.id === pid)?.nome || '', dias: [...sheet.querySelectorAll('[data-al-czdia]:checked')].map(c => Number(c.dataset.alCzdia)) } };
                ctx.al.extras = Object.fromEntries([...sheet.querySelectorAll('[data-al-extra]')].map(i => [i.dataset.alExtra, i.value.trim()]).filter(([, v]) => v));
                const rid = selR.value || null;
                ctx.al.responsavel = rid ? { pessoa_id: rid, nome: comZap.find(x => x.id === rid)?.nome || '' } : null;
                if (await salvar()) { aviso('Base salva.', 'sucesso'); desenhar(); }
            });
        },
    };
}

// ---------------- Etapas ----------------
function htmlEtapas() {
    const al = ctx.al, MODOS = [['obr', 'Sempre'], ['opc', 'Às vezes'], ['', 'Não']];
    const usadas = REFEICOES.filter(r => BASES.some(b => Object.values(al.bases?.[b.cod]?.[r.cod] || {}).some(n => Number(n) > 0)));
    const blocos = (usadas.length ? usadas : REFEICOES).map(r => `<div class="rz-group rz-group-t"><span>${r.nome}</span></div>` + ETAPAS.filter(e => e.cod !== 'completo').map(e =>
        `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:4px 0"><span>${e.nome}</span>
        <select data-al-et="${r.cod}|${e.cod}" ${ctx.podeGerir ? '' : 'disabled'}>${MODOS.map(([v, n]) => `<option value="${v}" ${((al.etapas?.[r.cod] || {})[e.cod] || '') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`).join('')).join('');
    const prot = PROTEINAS.map(p => `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:4px 0"><span>${p.nome}</span>
        <input type="number" min="0" max="14" data-al-prot="${p.cod}" value="${Number(al.proteinas?.[p.cod] || 0)}" style="width:70px;text-align:center" ${ctx.podeGerir ? '' : 'disabled'}></div>`).join('');
    return {
        html: blocos + `<div class="rz-group rz-group-t" style="margin-top:12px"><span>Proteína numa semana de rotina (vezes)</span></div>${prot}
            <label class="rz-chip" style="cursor:pointer;margin-top:8px"><input type="checkbox" id="al-seguida" ${al.repeticao?.proteina_seguida ? 'checked' : ''} style="margin-right:4px">Pode repetir em refeições seguidas</label>`,
        rodape: ctx.podeGerir ? '<button type="button" class="rz-btn rz-btn-1" data-al-salvar-et>Salvar</button>' : '',
        ligar: (sheet) => sheet.querySelector('[data-al-salvar-et]')?.addEventListener('click', async () => {
            const et = { cafe: {}, almoco: {}, lanche: {}, jantar: {} };
            sheet.querySelectorAll('[data-al-et]').forEach(s => { const [r, e] = s.dataset.alEt.split('|'); if (s.value) et[r][e] = s.value; });
            // refeições não exibidas mantêm o que tinham
            for (const r of REFEICOES) if (!sheet.querySelector(`[data-al-et^="${r.cod}|"]`)) et[r.cod] = { ...(ctx.al.etapas?.[r.cod] || {}) };
            ctx.al.etapas = et;
            ctx.al.proteinas = Object.fromEntries(PROTEINAS.map(p => [p.cod, Number(sheet.querySelector(`[data-al-prot="${p.cod}"]`).value || 0)]));
            ctx.al.repeticao = { ...(ctx.al.repeticao || {}), proteina_seguida: sheet.querySelector('#al-seguida').checked };
            if (await salvar()) { aviso('Etapas salvas.', 'sucesso'); desenhar(); }
        }),
    };
}

// ---------------- Pratos ----------------
function htmlPratos() {
    const al = ctx.al;
    const grupos = ETAPAS.map(e => {
        const ps = al.pratos.filter(p => p.etapa === e.cod).sort((a, b) => (b.fav - a.fav) || a.nome.localeCompare(b.nome));
        if (!ps.length) return '';
        return `<div class="rz-group rz-group-t"><span>${e.nome}</span></div><div class="rz-list" style="padding:0">` + ps.map(p => {
            const sub = [p.proteina ? PROTEINAS.find(x => x.cod === p.proteina)?.nome : '', p.pedido ? 'Pedido' : '', FREQS.find(f => f.cod === p.freq)?.nome || '', p.obs || ''].filter(Boolean).join(' · ');
            return `<button type="button" class="rz-row" data-al-prato="${p.id}" style="width:100%;text-align:left">
                <div class="rz-tx"><b>${esc(p.nome)}${p.fav ? ' ★' : ''}</b><span>${esc(sub)}${evitado(p) ? ' · evitado' : ''}</span></div></button>`;
        }).join('') + '</div>';
    }).join('');
    return {
        html: `<p class="rz-hint" style="margin-top:0">★ = preferido. "Sempre" entra todo dia (arroz, feijão). A frequência diz de quanto em quanto tempo o prato deve voltar.</p>
            <div class="rz-f"><label for="al-evitar">Evitar (ingredientes ou pratos, separados por vírgula)</label>
            <input type="text" id="al-evitar" value="${esc((al.evitar || []).join(', '))}" ${ctx.podeGerir ? '' : 'disabled'}></div>${grupos}`,
        rodape: ctx.podeGerir ? '<button type="button" class="rz-btn rz-btn-2" data-al-evitar-salvar>Salvar "evitar"</button><button type="button" class="rz-btn rz-btn-1" data-al-novo>+ Prato</button>' : '',
        ligar: (sheet) => {
            sheet.querySelectorAll('[data-al-prato]').forEach(b => b.addEventListener('click', () => editarPrato(b.dataset.alPrato)));
            sheet.querySelector('[data-al-novo]')?.addEventListener('click', () => editarPrato(null));
            sheet.querySelector('[data-al-evitar-salvar]')?.addEventListener('click', async () => {
                ctx.al.evitar = sheet.querySelector('#al-evitar').value.split(',').map(s => s.trim()).filter(Boolean);
                if (await salvar()) { aviso('Lista "evitar" salva.', 'sucesso'); desenhar(); }
            });
        },
    };
}

function editarPrato(id) {
    if (!ctx.podeGerir) return;
    const p = id ? ctx.al.pratos.find(x => x.id === id) : { id: null, nome: '', etapa: 'proteina', proteina: 'frango', freq: 'livre', fav: false };
    if (!p) return;
    const opt = (lista, v) => lista.map(x => `<option value="${x.cod}" ${x.cod === v ? 'selected' : ''}>${esc(x.nome)}</option>`).join('');
    g('abrirSheetForm')?.({ titulo: id ? p.nome : 'Novo prato', sub: ctx.nomeCasa, empilhar: true, rotuloSalvar: 'Salvar',
        corpo: (el) => {
            el.innerHTML = `<div class="rz-f"><label for="al-p-nome">Nome</label><input type="text" id="al-p-nome" maxlength="60" value="${esc(p.nome)}"></div>
                <div class="rz-f"><label for="al-p-etapa">Etapa</label><select id="al-p-etapa">${opt(ETAPAS, p.etapa)}</select></div>
                <div class="rz-f" id="al-p-prot-f"><label for="al-p-prot">Proteína</label><select id="al-p-prot">${opt(PROTEINAS, p.proteina || 'frango')}</select></div>
                <div class="rz-f"><label for="al-p-ing">Ingredientes principais (separados por vírgula)</label><input type="text" id="al-p-ing" maxlength="200" value="${esc(p.ingredientes || '')}" placeholder="ex.: peito de frango, limão"></div>
                <div class="rz-f"><label for="al-p-obs">Como fazer (lembrete curto)</label><input type="text" id="al-p-obs" maxlength="140" value="${esc(p.obs || '')}" placeholder="ex.: molho de manteiga e suco de 2 laranjas"></div>
                <div class="rz-f"><label for="al-p-freq">Frequência</label><select id="al-p-freq">${opt(FREQS, p.freq || 'livre')}</select></div>
                <label class="rz-chip" style="cursor:pointer"><input type="checkbox" id="al-p-fav" ${p.fav ? 'checked' : ''} style="margin-right:4px">Preferido ★</label>
                <label class="rz-chip" id="al-p-ped-f" style="cursor:pointer"><input type="checkbox" id="al-p-ped" ${p.pedido ? 'checked' : ''} style="margin-right:4px">É pedido (não precisa cozinhar)</label>
                ${id ? '<div style="margin-top:12px"><button type="button" class="rz-btn rz-btn-3" data-al-p-tirar>Tirar da lista</button></div>' : ''}`;
            const sync = () => {
                const et = el.querySelector('#al-p-etapa').value;
                el.querySelector('#al-p-prot-f').style.display = et === 'proteina' ? '' : 'none';
                el.querySelector('#al-p-ped-f').style.display = et === 'completo' ? '' : 'none';
            };
            el.querySelector('#al-p-etapa').addEventListener('change', sync); sync();
            el.querySelector('[data-al-p-tirar]')?.addEventListener('click', async () => {
                ctx.al.pratos = ctx.al.pratos.filter(x => x.id !== id);
                if (await salvar()) { g('fecharSheet')?.(); setTimeout(desenhar, 0); }
            });
        },
        aoSalvar: async (el) => {
            const nome = el.querySelector('#al-p-nome').value.trim();
            if (!nome) { aviso('Informe o nome.', 'erro'); return false; }
            const etapa = el.querySelector('#al-p-etapa').value;
            const novo = { ...p, id: p.id || novoId(), nome, etapa, proteina: etapa === 'proteina' ? el.querySelector('#al-p-prot').value : undefined,
                freq: el.querySelector('#al-p-freq').value, fav: el.querySelector('#al-p-fav').checked,
                pedido: etapa === 'completo' ? el.querySelector('#al-p-ped').checked : undefined,
                ingredientes: el.querySelector('#al-p-ing').value.trim(), obs: el.querySelector('#al-p-obs').value.trim() };
            if (id) ctx.al.pratos = ctx.al.pratos.map(x => x.id === id ? novo : x); else ctx.al.pratos.push(novo);
            if (!(await salvar())) return false;
            setTimeout(desenhar, 0);
        } });
}

// para teste fora do app
export const _teste = { padrao, montarSemana, mensagem, conferencia, listaDeCompras, ingredientesDaSemana, textoPedido, setCtx: (c) => { ctx = c; } };
