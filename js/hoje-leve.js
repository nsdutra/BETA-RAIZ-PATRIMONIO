// =====================================================================
// RAIZ PATRIMÔNIO — js/hoje-leve.js
// VERSÃO: Beta v1.0.0 (10/12/2026 — Visão geral leve do Hoje)
// LINHAS: (ver versoes.json)
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.0.0) (10/12/2026, sessão 20261209-2155-performance, demanda eaeb34b6; PLANO_EXECUCAO_HOJE_LEVE_RAIOX v1.0.0 e
//   PROTOTIPO_HOJE_LEVE_RAIZ v1.1.0, de acordo do Nicola 10/12 08:20) — os 4 cards da Visão geral do Hoje, que valem para
//   qualquer ramo: Patrimônio, Resultado do ano, Próximos 30 dias e Contratos e controles. Todas as leituras já existiam e
//   saem juntas (cerca de 0,3 s no banco, contra uns 3 s do Hoje antigo). Com ramo na lente, cada card mostra só o ramo; o
//   Próximos 30 dias vem do fluxo de caixa, que não separa por ramo, e mostra o total com a etiqueta "todo o patrimônio".
//   Quem desenha a página é js/resultados.js, que passa as peças de desenho comuns (kit) para não duplicar regra.
// -----------------------------------------------------------------
export const VERSAO = '1.0.0';

const hojeIso = (d = 0) => { const h = new Date(); h.setDate(h.getDate() + d); return h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0'); };
const umDe = r => (Array.isArray(r?.data) ? r.data[0] : r?.data) || null;
const num = v => Number(v) || 0;
const diaMes = iso => { const m = /^\d{4}-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? `${m[2]}/${m[1]}` : ''; };
const seguro = p => Promise.resolve(p).then(r => r, error => ({ data: null, error }));

// Lê tudo o que os 4 cards precisam, de uma vez. ramos: null (todo o patrimônio) ou a lista de ramos da lente.
export async function lerVisaoLeve({ cliente, ano, ramos }) {
    const lista = ramos && ramos.length ? ramos : [null];
    const porRamo = (fn, args) => Promise.all(lista.map(r => seguro(dbAuth.rpc(fn, { ...args, p_ramo: r }))));
    const ativosQ = seguro(dbAuth.from('cofre_ativos').select('id, ramo, tipo_ativo, modelo_repouso, tipo_detalhe:ativo_tipos(ramo)').eq('cliente_id', cliente).eq('status', 'ativo'));
    const [perf, resumo, ant, mensal, agenda, ativosR, fluxoR] = await Promise.all([
        porRamo('fn_performance_carteira', { p_cliente_id: cliente, p_uso: null, p_ano: ano }),
        porRamo('fn_resumo_resultados', { p_cliente_id: cliente, p_uso: null, p_ano: ano }),
        porRamo('fn_resumo_resultados', { p_cliente_id: cliente, p_uso: null, p_ano: ano - 1 }),
        porRamo('fn_resultado_mensal', { p_cliente_id: cliente, p_ano: ano, p_nivel: 'carteira', p_id: null, p_uso: null }),
        porRamo('fn_agenda_periodo_v2', { p_cliente_id: cliente, p_de: hojeIso(), p_ate: hojeIso(30), p_ativos: null, p_pessoa_id: null }),
        ativosQ,
        seguro(dbAuth.rpc('fn_contas_fluxo_caixa', { p_cliente_id: cliente, p_de: hojeIso(), p_ate: hojeIso(30), p_conta_id: null, p_pessoa_id: null, p_canal: 'app' })),
    ]);
    const ativos = ativosR.error ? [] : (ativosR.data || []);
    const ramoDe = typeof rzRamoDoAtivo === 'function' ? rzRamoDoAtivo : (x => x?.ramo || x?.tipo_detalhe?.ramo || 'outros');
    const semValor = new Set((typeof RZ_RAMOS !== 'undefined' && Array.isArray(RZ_RAMOS) ? RZ_RAMOS : []).filter(x => x.soma_valor === false).map(x => x.codigo));
    const ehVida = a => semValor.has(ramoDe(a));
    const doRecorte = ramos && ramos.length ? ativos.filter(a => ramos.includes(ramoDe(a))) : ativos;
    const ids = doRecorte.map(a => a.id);
    const contagem = await lerContagens(cliente, ramos && ramos.length ? ids : null);
    const soma = (rs, k) => rs.reduce((t, r) => t + num(umDe(r)?.[k]), 0);
    const meses = Array.from({ length: 12 }, (_, i) => mensal.reduce((t, r) => t + num(((r.data || []).find(m => Number(m.mes) === i + 1) || {}).resultado), 0));
    const qtdPorRamo = {};
    ativos.forEach(a => { const k = ramoDe(a); qtdPorRamo[k] = (qtdPorRamo[k] || 0) + 1; });
    const eventos = agenda.flatMap(r => r.error ? [] : (r.data || [])).filter(e => e.tipo !== 'feriado')
        .sort((a, b) => String(a.data).localeCompare(String(b.data)));
    const fluxo = !fluxoR.error && fluxoR.data?.ok !== false ? (fluxoR.data?.dados?.a_vencer || null) : null;
    return {
        temResumo: resumo.some(r => !r.error && umDe(r)),
        // contagem pela regra única (dem df13dba3): arquivado não conta; pai e filhos contam; vidas (ramo que não soma valor) à parte
        patrimonio: soma(perf, 'patrimonio'), totalAtivos: doRecorte.filter(a => !ehVida(a)).length, vidas: doRecorte.filter(ehVida).length,
        resultado: soma(resumo, 'resultado_liquido_ano'), saidas: soma(resumo, 'saidas_ano'),
        resultadoAnt: ant.some(r => umDe(r)) ? soma(ant, 'resultado_liquido_ano') : null,
        meses, qtdPorRamo, eventos, fluxo, contagem,
    };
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
    const pilulas = d && !kit.ramoInfo && !kit.varios ? Object.entries(d.qtdPorRamo).sort((a, b) => b[1] - a[1])
        .map(([k, n]) => `<span>${esc(nomes(k))} ${n}</span>`).join('') : '';
    const valor = !d ? '—' : contagem ? `${q} ${esc(un(q))}` : kit.compacto(d.patrimonio);
    return `<div class="rz-heroi rz-hl-heroi"${d ? '' : ' aria-busy="true"'}>
        <div class="rz-heroi-top">
            <div class="rz-heroi-ano">
                <button type="button" onclick="escolherResultadosAno(-1)" aria-label="Ano anterior"${ano <= anoAtual - 2 ? ' disabled' : ''}><svg data-lucide="chevron-left"></svg></button>
                <b>${ano}</b>
                <button type="button" onclick="escolherResultadosAno(1)" aria-label="Próximo ano"${ano >= anoAtual ? ' disabled' : ''}><svg data-lucide="chevron-right"></svg></button>
            </div>
            <button type="button" class="rz-heroi-exp" onclick="abrirResultadosExportar()" aria-label="Exportar"><svg data-lucide="share"></svg></button>
        </div>
        <small>${esc(kit.nomeRecorte)}</small>
        <b class="rz-heroi-pat">${valor}</b>
        ${d && !contagem ? `<small>${q} ${esc(un(q))}${d.vidas && !kit.ramoInfo ? ` e ${d.vidas} ${d.vidas === 1 ? 'vida' : 'vidas'}` : ''}${pilulas ? ` em ${Object.keys(d.qtdPorRamo).length} ${Object.keys(d.qtdPorRamo).length === 1 ? 'ramo' : 'ramos'}` : ''}</small>` : ''}
        ${pilulas ? `<div class="rz-hl-pilulas">${pilulas}</div>` : ''}
    </div>`;
}

export function cardsLeves(d, kit) {
    return [cardResultado(d, kit), cardProximos(d, kit), cardContratos(d, kit)].filter(Boolean);
}

function cardResultado(d, kit) {
    if (!d.temResumo && !d.meses.some(Boolean)) return '';
    const { moeda, esc } = kit;
    const entrou = d.resultado + d.saidas;
    const cmp = d.resultadoAnt == null ? '' : kit.comparar(d.resultado, d.resultadoAnt);
    return `<div class="rz-card rz-hl-card">
        <h3 class="rz-plain-title">Resultado do ano · ${kit.ano}</h3>
        <div class="rz-hl-3">
            <div><small>Entrou</small><b>${esc(moeda(entrou))}</b></div>
            <div><small>Saiu</small><b class="rz-neg">${esc(moeda(d.saidas))}</b></div>
            <div class="rz-tq" role="button" tabindex="0" data-rz-compo aria-label="Ver a composição do resultado"><small>Resultado</small><b${d.resultado < 0 ? ' class="rz-neg"' : ''}>${esc(moeda(d.resultado))}</b></div>
        </div>
        ${cmp}
        ${d.meses.some(Boolean) ? kit.colunas(d.meses) : ''}
    </div>`;
}

function cardProximos(d, kit) {
    const f = d.fluxo;
    if (!f || (!num(f.a_receber) && !num(f.a_pagar) && !(f.itens || []).length)) return '';
    const { moeda, esc } = kit;
    const itens = (f.itens || []).slice(0, 3).map(i => {
        const sai = i.dir === 'saida';
        return `<div class="rz-hl-linha"><span>${esc(i.descricao || (sai ? 'Pagamento' : 'Recebimento'))}<small>vence ${esc(diaMes(i.dia))}</small></span><b class="${sai ? 'rz-neg' : 'rz-hl-pos'}">${sai ? '− ' : ''}${esc(moeda(i.valor))}</b></div>`;
    }).join('');
    const todo = kit.ramoInfo || kit.varios ? ' <small class="rz-hl-etq">todo o patrimônio</small>' : '';
    return `<div class="rz-card rz-hl-card">
        <h3 class="rz-plain-title">Próximos 30 dias${todo}</h3>
        <div class="rz-hl-2">
            <div><small>A receber</small><b class="rz-hl-pos">${esc(moeda(f.a_receber))}</b></div>
            <div><small>A pagar</small><b class="rz-neg">${esc(moeda(f.a_pagar))}</b></div>
        </div>
        ${itens}
    </div>`;
}

function cardContratos(d, kit) {
    const c = d.contagem, { esc } = kit;
    const contratos = num(c.contratos) + num(c.usos);
    if (!contratos && !num(c.controles) && !num(c.documentos) && !d.eventos.length) return '';
    const caixa = (n, rot) => n == null ? '' : `<div><b>${n}</b><small>${rot}</small></div>`;
    const evs = d.eventos.slice(0, 3).map(e => `<div class="rz-hl-ev"><span class="rz-hl-dia">${esc(diaMes(e.data))}</span><span>${esc(e.titulo)}${e.sub ? `<small>${esc(e.sub)}</small>` : ''}</span></div>`).join('');
    return `<div class="rz-card rz-hl-card">
        <h3 class="rz-plain-title">Contratos e controles</h3>
        <div class="${c.documentos == null ? 'rz-hl-2' : 'rz-hl-3'} rz-hl-caixas">${caixa(contratos, 'contratos e usos ativos')}${caixa(c.controles, 'itens de controle')}${caixa(c.documentos, 'documentos no cofre')}</div>
        ${d.eventos.length ? `<p class="rz-desc">Próximos eventos · ${d.eventos.length} nos próximos 30 dias</p>${evs}` : ''}
    </div>`;
}
