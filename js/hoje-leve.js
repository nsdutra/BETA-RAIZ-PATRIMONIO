// =====================================================================
// RAIZ PATRIMÔNIO — js/hoje-leve.js
// VERSÃO: Beta v1.5.0 (31/12/2026 — o patrimônio aparece antes da agenda)
// LINHAS: (ver versoes.json)
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.5.0) (31/12/2026, sessão 20261231-1200-app-lento, demanda 66aff76c; de acordo do Nicola 31/12 11:56) — a leitura sai em
//   duas levas: patrimônio e resultado primeiro (aoHeroi desenha o topo na hora) e só depois agenda e fluxo de caixa, as pesadas.
//   Versão anterior: 1.4.0
// NOVIDADES (Beta v1.4.0) (24/12/2026, sessão 20261224-2300-eventos-rebanho, demanda e32bdcaf; de acordo do Nicola 24/12 22:51) — "Próximos eventos" lê a
//   mesma lista da Agenda e do robô (fn_agenda_linhas: viagem só reservada, cartão numa linha) mais os animais perto da data
//   (fn_membros_agenda), que na Agenda viram alerta. Junta só o repetido do mesmo dia: animais do mesmo lote e "Atualizar valor".
//   Versão anterior: 1.3.0
// NOVIDADES (Beta v1.3.0) (24/12/2026, sessão 20261224-2225-hoje-pecuaria, demanda e32bdcaf; pedido do Nicola 24/12 22:23 com prints) — "Entradas e saídas" sai dos cards fixos da
//   Visão geral e vira opção de favorito (Raio-X, resultados.js 2.52.0); sem nenhum movimento no ano nem no anterior, não aparece.
//   Contagens no singular quando é um. Versão anterior: 1.2.1
// NOVIDADES (Beta v1.2.1) (23/12/2026, sessão 20261223-2100-e5d-patrimonio, demanda e1736e90) — a contagem de vidas segue a regra única
//   (dem df13dba3): o grupo "Família …" é agrupamento e não conta; antes o Hoje dizia uma vida a mais que o cabeçalho e o Patrimônio.
//   Versão anterior: 1.2.0
// NOVIDADES (Beta v1.2.0) (23/12/2026, sessão 20261223-2045-hoje-cards, demanda e1736e90; de acordo do Nicola 23/12 20:42) — "Entradas e
//   saídas": o número principal é o que entrou, com a comparação, e "saiu" menor ao lado; sai o Resultado (o herói já mostra) e as
//   colunas ganham o rótulo "Resultado por mês" com a unidade. "Caixa · 30 dias": o saldo é o principal, com entra e sai embaixo, em
//   valores curtos. Versão anterior: 1.1.0
// NOVIDADES (Beta v1.1.0) (21/12/2026, sessão 20261221-0000-cards-e4a, demanda e1736e90; PLANO_EXECUCAO_ESCALA_LETRAS_CARDS_RAIZ v1.1.0
//   etapa E4a e DE_PARA_CARDS_RAIZ v1.4.0) — MOLDE DOS CARDS DO HOJE: herói com a barra do patrimônio por ramo (legenda com o valor;
//   ramo sem valor pelas vidas) e o resultado do ano contra o anterior em duas barras com valor; "Entradas e saídas" com números
//   sem caixa, cada um com a comparação; "Caixa · 30 dias" com entra, sai, saldo e a barra; "Próximos eventos" com o ponto do ramo e
//   as contagens no pé. Leitura: valor_referencia dos ativos e saídas do ano anterior (já lidos). Versão anterior: 1.0.0
// NOVIDADES (Beta v1.0.0) (10/12/2026, sessão 20261209-2155-performance, demanda eaeb34b6; PLANO_EXECUCAO_HOJE_LEVE_RAIOX v1.0.0 e
//   PROTOTIPO_HOJE_LEVE_RAIZ v1.1.0, de acordo do Nicola 10/12 08:20) — os 4 cards da Visão geral do Hoje, que valem para
//   qualquer ramo: Patrimônio, Resultado do ano, Próximos 30 dias e Contratos e controles. Todas as leituras já existiam e
//   saem juntas (cerca de 0,3 s no banco, contra uns 3 s do Hoje antigo). Com ramo na lente, cada card mostra só o ramo; o
//   Próximos 30 dias vem do fluxo de caixa, que não separa por ramo, e mostra o total com a etiqueta "todo o patrimônio".
//   Quem desenha a página é js/resultados.js, que passa as peças de desenho comuns (kit) para não duplicar regra.
// -----------------------------------------------------------------
export const VERSAO = '1.5.0';

const hojeIso = (d = 0) => { const h = new Date(); h.setDate(h.getDate() + d); return h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0'); };
const umDe = r => (Array.isArray(r?.data) ? r.data[0] : r?.data) || null;
const num = v => Number(v) || 0;
const diaMes = iso => { const m = /^\d{4}-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? `${m[2]}/${m[1]}` : ''; };
const seguro = p => Promise.resolve(p).then(r => r, error => ({ data: null, error }));

// Lê o que os cards precisam. aoHeroi(d): chamado com o que o topo usa, antes das leituras pesadas. ramos: null (todo o patrimônio) ou a lista de ramos da lente.
export async function lerVisaoLeve({ cliente, ano, ramos, aoHeroi = null }) {
    const lista = ramos && ramos.length ? ramos : [null];
    const porRamo = (fn, args) => Promise.all(lista.map(r => seguro(dbAuth.rpc(fn, { ...args, p_ramo: r }))));
    const ativosQ = seguro(dbAuth.from('cofre_ativos').select('id, ramo, tipo_ativo, modelo_repouso, valor_referencia, tipo_detalhe:ativo_tipos(ramo, codigo)').eq('cliente_id', cliente).eq('status', 'ativo'));
    const [perf, resumo, ant, mensal, ativosR] = await Promise.all([
        porRamo('fn_performance_carteira', { p_cliente_id: cliente, p_uso: null, p_ano: ano }),
        porRamo('fn_resumo_resultados', { p_cliente_id: cliente, p_uso: null, p_ano: ano }),
        porRamo('fn_resumo_resultados', { p_cliente_id: cliente, p_uso: null, p_ano: ano - 1 }),
        porRamo('fn_resultado_mensal', { p_cliente_id: cliente, p_ano: ano, p_nivel: 'carteira', p_id: null, p_uso: null }),
        ativosQ,
    ]);
    const ativos = ativosR.error ? [] : (ativosR.data || []);
    const ramoDe = typeof rzRamoDoAtivo === 'function' ? rzRamoDoAtivo : (x => x?.ramo || x?.tipo_detalhe?.ramo || 'outros');
    const semValor = new Set((typeof RZ_RAMOS !== 'undefined' && Array.isArray(RZ_RAMOS) ? RZ_RAMOS : []).filter(x => x.soma_valor === false).map(x => x.codigo));
    const ehVida = a => semValor.has(ramoDe(a));
    const ehGrupo = a => a.tipo_detalhe?.codigo === 'familia'; // v1.2.1 — agrupamento, não é vida
    const doRecorte = ramos && ramos.length ? ativos.filter(a => ramos.includes(ramoDe(a))) : ativos;
    const ids = doRecorte.map(a => a.id);
    const comRebanho = doRecorte.some(a => a.tipo_ativo === 'pecuaria');
    const soma = (rs, k) => rs.reduce((t, r) => t + num(umDe(r)?.[k]), 0);
    const meses = Array.from({ length: 12 }, (_, i) => mensal.reduce((t, r) => t + num(((r.data || []).find(m => Number(m.mes) === i + 1) || {}).resultado), 0));
    const qtdPorRamo = {}, valorPorRamo = {}, vidasPorRamo = {};
    ativos.filter(a => !ehGrupo(a)).forEach(a => { const k = ramoDe(a); qtdPorRamo[k] = (qtdPorRamo[k] || 0) + 1;
        if (ehVida(a)) vidasPorRamo[k] = (vidasPorRamo[k] || 0) + 1; else valorPorRamo[k] = (valorPorRamo[k] || 0) + num(a.valor_referencia); });
    const topo = {
        temResumo: resumo.some(r => !r.error && umDe(r)),
        // contagem pela regra única (dem df13dba3): arquivado não conta; pai e filhos contam; vidas (ramo que não soma valor) à parte
        patrimonio: soma(perf, 'patrimonio'), totalAtivos: doRecorte.filter(a => !ehVida(a)).length, vidas: doRecorte.filter(a => ehVida(a) && !ehGrupo(a)).length,
        resultado: soma(resumo, 'resultado_liquido_ano'), saidas: soma(resumo, 'saidas_ano'),
        resultadoAnt: ant.some(r => umDe(r)) ? soma(ant, 'resultado_liquido_ano') : null,
        saidasAnt: ant.some(r => umDe(r)) ? soma(ant, 'saidas_ano') : null,
        meses, qtdPorRamo, valorPorRamo, vidasPorRamo,
    };
    if (aoHeroi) aoHeroi(topo);
    const [agenda, fluxoR, contagem, rebanho] = await Promise.all([
        porRamo('fn_agenda_linhas', { p_cliente_id: cliente, p_de: hojeIso(), p_ate: hojeIso(30), p_ativos: null, p_pessoa_id: null }),
        seguro(dbAuth.rpc('fn_contas_fluxo_caixa', { p_cliente_id: cliente, p_de: hojeIso(), p_ate: hojeIso(30), p_conta_id: null, p_pessoa_id: null, p_canal: 'app' })),
        lerContagens(cliente, ramos && ramos.length ? ids : null),
        comRebanho ? seguro(dbAuth.rpc('fn_membros_agenda', { p_cliente_id: cliente, p_dias: 30 })) : null]); // v1.4.0
    const eventos = juntarRepetidos([...agenda.flatMap(r => r.error ? [] : (r.data || [])).filter(e => e.tipo !== 'feriado' && e.tipo !== 'membro'),
        ...animaisPrevistos(rebanho, new Set(ids))]).sort((a, b) => String(a.data).localeCompare(String(b.data)));
    const ramoPorAtivo = Object.fromEntries(ativos.map(a => [a.id, ramoDe(a)]));
    eventos.forEach(e => { if (e.ativo_id) e.ramo = ramoPorAtivo[e.ativo_id]; }); // v1.1.0 — ponto do ramo no evento
    const fluxo = !fluxoR.error && fluxoR.data?.ok !== false ? (fluxoR.data?.dados?.a_vencer || null) : null;
    return {
        ...topo, eventos, fluxo, contagem,
    };
}

// v1.4.0 — datas previstas dos animais, de hoje a 30 dias (inclui as que já estão no prazo de aviso)
function animaisPrevistos(r, ids) {
    return (Array.isArray(r?.data) ? r.data : []).filter(m => m.data >= hojeIso() && m.data <= hojeIso(30) && ids.has(m.ativo_id))
        .map(m => ({ data: m.data, tipo: 'membro', titulo: `${m.rotulo} · ${m.identificador}`, sub: m.ativo_nome, ativo_id: m.ativo_id, rotulo: m.rotulo }));
}
// v1.4.0 — uma linha para o que é igual no mesmo dia; viagem, cartão e o resto seguem um a um
export function juntarRepetidos(L) {
    const mapa = new Map(), out = [];
    L.forEach(e => {
        const k = e.tipo === 'membro' ? `m|${e.data}|${e.rotulo}|${e.ativo_id}` : e.titulo === 'Atualizar valor' ? `v|${e.data}` : null;
        if (!k) { out.push(e); return; }
        const g = mapa.get(k);
        if (g) g.n++; else { const n = { ...e, n: 1 }; mapa.set(k, n); out.push(n); }
    });
    return out.map(e => !(e.n > 1) ? e : e.tipo === 'membro' ? { ...e, titulo: `${e.rotulo} · ${e.n} ${e.rotulo === 'Secar' ? 'vacas' : 'animais'}` } : { ...e, titulo: `Atualizar valor · ${e.n} aplicações`, ativo_id: null });
}

// Contratos ativos, usos sem contrato, itens de controle ativos e documentos (os documentos só em todo o patrimônio).
async function lerContagens(cliente, ids) {
    if (ids && !ids.length) return { contratos: 0, usos: 0, controles: 0, documentos: null };
    const conta = q => seguro(q.limit(1)).then(r => (r.error ? null : r.count)); // GET com contagem (HEAD limparia o cache de leituras)
    const recorte = q => (ids ? q.in('ativo_id', ids) : q);
    const [contratos, usos, controles, documentos] = await Promise.all([
        conta(recorte(dbAuth.from('contratos').select('id', { count: 'exact' }).eq('cliente_id', cliente).eq('status', 'ativo'))),
        conta(recorte(dbAuth.from('ativo_usos').select('id', { count: 'exact' }).eq('cliente_id', cliente).is('contrato_id', null).or('fim.is.null,fim.gte.' + hojeIso()))),
        conta(recorte(dbAuth.from('cofre_itens_controle').select('id', { count: 'exact' }).eq('cliente_id', cliente).eq('ativo', true))),
        ids ? Promise.resolve(null) : conta(dbAuth.from('cofre_documentos').select('id', { count: 'exact' }).eq('cliente_id', cliente).is('excluido_em', null)),
    ]);
    return { contratos, usos, controles, documentos };
}

// ---------------------------------------------------------------------
// Desenho. kit (de resultados.js): { ano, anoAtual, nomeRecorte, ramoInfo, varios, comparar, colunas, compacto, moeda, esc }
// ---------------------------------------------------------------------
export function heroiLeve(d, kit) {
    const { ano, anoAtual, esc } = kit;
    const contagem = kit.ramoInfo && kit.ramoInfo.soma_valor === false;
    const un = q => (kit.ramoInfo && !kit.varios ? (q === 1 ? kit.ramoInfo.unidade_singular : kit.ramoInfo.unidade_plural) : (q === 1 ? 'ativo' : 'ativos')) || 'ativos';
    const q = d ? (contagem ? d.vidas : d.totalAtivos) : null;
    const nomes = typeof rzNomeRamo === 'function' ? rzNomeRamo : (c => c);
    const valor = !d ? '—' : contagem ? `${q} ${esc(un(q))}` : kit.compacto(d.patrimonio);
    const rotulo = esc(kit.nomeRecorte) + (d && !contagem ? ` · ${q} ${esc(un(q))}${d.vidas && !kit.ramoInfo ? ` e ${d.vidas} ${d.vidas === 1 ? 'vida' : 'vidas'}` : ''}` : '');
    // v1.1.0 (E4a) — de onde vem o patrimônio: barra por ramo (cor do ramo, UXR-60) e legenda com o valor; ramo sem valor pelas vidas
    let compo = '';
    if (d && !contagem && !kit.ramoInfo && !kit.varios) {
        const comValor = Object.entries(d.valorPorRamo || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
        const tot = comValor.reduce((t, [, v]) => t + v, 0);
        const cor = k => `var(--ramo-cor-${k}, var(--sage))`;
        const vidasRamos = Object.entries(d.vidasPorRamo || {}).filter(([, n]) => n > 0);
        if (comValor.length > 1 || vidasRamos.length) {
            const barra = tot > 0 ? `<div class="rz-hl-cmp">${comValor.map(([k, v]) => `<i style="width:${(v / tot * 100).toFixed(1)}%;background:${cor(k)}"></i>`).join('')}</div>` : '';
            const leg = comValor.map(([k, v]) => `<span><i style="background:${cor(k)}"></i>${esc(nomes(k))} ${esc(kit.compacto(v).replace(/^R\$\s?/, ''))}</span>`)
                .concat(vidasRamos.map(([k, n]) => `<span><i style="background:${cor(k)}"></i>${esc(nomes(k))} ${n} ${n === 1 ? 'vida' : 'vidas'}</span>`)).join('');
            compo = `${barra}<div class="rz-hl-leg">${leg}</div>`;
        }
    }
    // v1.1.0 (E4a) — o resultado do ano entra no herói, comparado com o ano anterior em duas barras com o valor (UXR-58 v1.7.0)
    let res = '';
    if (d && !contagem && (d.temResumo || d.resultado)) {
        const cmp = d.resultadoAnt == null ? '' : kit.comparar(d.resultado, d.resultadoAnt);
        const mil = v => esc(kit.compacto(v).replace(/^R\$\s?/, ''));
        const mx = Math.max(Math.abs(d.resultado), Math.abs(d.resultadoAnt || 0)) || 1;
        const barra = (a, v, cls) => `<div><span>${a}</span><i class="${cls}" style="width:${Math.max(4, Math.abs(v) / mx * 100).toFixed(0)}%"></i><b>${mil(v)}</b></div>`;
        const barras = d.resultadoAnt == null ? '' : `<div class="rz-hl-v25">${barra(ano - 1, d.resultadoAnt, 'rz-hl-ant')}${barra(ano, d.resultado, d.resultado < 0 ? 'rz-hl-neg' : '')}</div>`;
        res = `<div class="rz-heroi-res rz-hl-res"><div class="rz-tq" role="button" tabindex="0" data-rz-compo aria-label="Ver a composição do resultado"><small>Resultado do ano</small><b>${esc(kit.compacto(d.resultado))}</b>${cmp}</div>${barras}</div>`;
    }
    return `<div class="rz-heroi rz-hl-heroi"${d ? '' : ' aria-busy="true"'}>
        <div class="rz-heroi-top">
            <div class="rz-heroi-ano">
                <button type="button" onclick="escolherResultadosAno(-1)" aria-label="Ano anterior"${ano <= anoAtual - 2 ? ' disabled' : ''}><svg data-lucide="chevron-left"></svg></button>
                <b>${ano}</b>
                <button type="button" onclick="escolherResultadosAno(1)" aria-label="Próximo ano"${ano >= anoAtual ? ' disabled' : ''}><svg data-lucide="chevron-right"></svg></button>
            </div>
            <button type="button" class="rz-heroi-exp" onclick="abrirResultadosExportar()" aria-label="Exportar"><svg data-lucide="share"></svg></button>
        </div>
        <small>${rotulo}</small>
        <b class="rz-heroi-pat">${valor}</b>
        ${compo}
        ${res}
    </div>`;
}

export function cardsLeves(d, kit) {
    return [cardProximos(d, kit), cardContratos(d, kit)].filter(Boolean);
}

// v1.2.0 — um número principal (.rz-res-num) com a comparação; o segundo número fica menor, ao lado ou embaixo
const curto = (v, kit) => (num(v) < 0 ? '−' : '') + kit.esc(kit.compacto(Math.abs(num(v))));
export function cardEntradas(d, kit) { // v1.3.0 — favorito 'hoje.entradas'
    if (!d || !(d.resultado || d.saidas || d.resultadoAnt || d.saidasAnt || d.meses.some(Boolean))) return '';
    const c = v => curto(v, kit);
    const unid = Math.max(0, ...d.meses.map(v => Math.abs(num(v)))) >= 1e6 ? 'R$ mi' : 'R$ mil'; // a mesma regra de unidadeColunas
    const entrou = d.resultado + d.saidas;
    const entrouAnt = d.resultadoAnt == null || d.saidasAnt == null ? null : d.resultadoAnt + d.saidasAnt;
    return `<div class="rz-card rz-hl-card">
        <div class="rz-hl-h"><h3 class="rz-plain-title">Entradas e saídas</h3><span>${kit.ano}</span></div>
        <div class="rz-res-num rz-hl-num"><b>${c(entrou)}</b><span>entrou</span>${entrouAnt == null ? '' : kit.comparar(entrou, entrouAnt)}</div>
        <p class="rz-hl-sub">saiu <b>${c(d.saidas)}</b>${d.saidasAnt == null ? '' : ' ' + kit.comparar(d.saidas, d.saidasAnt, { bom: 'desce' })}</p>
        ${d.meses.some(Boolean) ? `<p class="rz-hl-graf">Resultado por mês · ${unid}</p>${kit.colunas(d.meses)}` : ''}
    </div>`;
}

function cardProximos(d, kit) {
    const f = d.fluxo;
    if (!f || (!num(f.a_receber) && !num(f.a_pagar) && !(f.itens || []).length)) return '';
    const { moeda, esc } = kit, c = v => curto(v, kit);
    const entra = num(f.a_receber), sai = num(f.a_pagar), saldo = entra - sai, tot = entra + sai;
    const itens = (f.itens || []).slice(0, 3).map(i => {
        const s = i.dir === 'saida';
        return `<div class="rz-hl-linha"><span>${esc(i.descricao || (s ? 'Pagamento' : 'Recebimento'))}<small>vence ${esc(diaMes(i.dia))}</small></span><b class="${s ? '' : 'rz-hl-pos'}">${s ? '−' : ''}${esc(moeda(i.valor))}</b></div>`;
    }).join('');
    const todo = kit.ramoInfo || kit.varios ? 'todo o patrimônio' : '';
    const barra = tot > 0 ? `<div class="rz-hl-bar"><i class="rz-hl-in" style="width:${(entra / tot * 100).toFixed(1)}%"></i><i class="rz-hl-out" style="width:${(sai / tot * 100).toFixed(1)}%"></i></div>` : '';
    return `<div class="rz-card rz-hl-card">
        <div class="rz-hl-h"><h3 class="rz-plain-title">Caixa · 30 dias</h3><span>${todo}</span></div>
        <div class="rz-res-num rz-hl-num"><b${saldo < 0 ? ' class="rz-neg"' : ''}>${c(saldo)}</b><span>de saldo</span></div>
        <p class="rz-hl-sub">entra <b class="rz-hl-pos">${c(entra)}</b> · sai <b class="rz-neg">${c(sai)}</b></p>
        ${barra}
        ${itens}
    </div>`;
}

function cardContratos(d, kit) {
    const c = d.contagem, { esc } = kit;
    const contratos = num(c.contratos) + num(c.usos);
    if (!contratos && !num(c.controles) && !num(c.documentos) && !d.eventos.length) return '';
    const pe = [contratos ? `${contratos} ${contratos === 1 ? 'contrato ou uso' : 'contratos e usos'}` : '', num(c.controles) ? `${c.controles} ${num(c.controles) === 1 ? 'controle' : 'controles'}` : '', c.documentos ? `${c.documentos} ${num(c.documentos) === 1 ? 'documento' : 'documentos'}` : ''].filter(Boolean).join(' · ');
    const cor = e => e.ramo ? `var(--ramo-cor-${e.ramo}, var(--sage))` : 'var(--sage)';
    const evs = d.eventos.slice(0, 3).map(e => `<div class="rz-hl-ev"><span class="rz-hl-dia">${esc(diaMes(e.data))}</span><i class="rz-hl-pt" style="background:${cor(e)}"></i><span>${esc(e.titulo_curto && !(e.n > 1) ? e.titulo_curto : e.titulo)}${e.sub ? `<small>${esc(e.sub)}</small>` : ''}</span></div>`).join('');
    return `<div class="rz-card rz-hl-card">
        <div class="rz-hl-h"><h3 class="rz-plain-title">Próximos eventos</h3><span>${d.eventos.length ? `${d.eventos.length} em 30 dias` : 'nada em 30 dias'}</span></div>
        ${evs}
        ${pe ? `<p class="rz-hl-pe">${esc(pe)}</p>` : ''}
    </div>`;
}
