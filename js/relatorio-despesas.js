// ============================================================================
// relatorio-despesas.js — Raiz Patrimônio · relatório "Despesas e onde economizar" (ramo Família)
// Versão: 1.0.1 · 19/12/2026
//
// v1.0.1 (19/12/2026, sessão 20261219-0005-relatorio-despesas-celular, demanda a8814c38; prints do Nicola 18/12 23:42–23:44 "Muitas
//   quebras e rolagens laterais") — no celular nada rola de lado e nenhum nome quebra: a página não rola mais na horizontal (a marca
//   PRÉVIA girada empurrava a largura); a tabela mês × grupo vira duas tabelas de 3 colunas (grupo no período e total por mês);
//   parcelas, previstos e sugestões viram cartões; nome longo fica numa linha só, com reticências, e o valor nunca quebra.
//   Versão anterior: 1.0.0
//
// v1.0.0 (18/12/2026, sessão 20261218-2245-relatorio-despesas, demanda a8814c38; PLANO_EXECUCAO_RELATORIO_DESPESAS_RAIZ v1.1.0,
//   protótipo PROTOTIPO_RELATORIO_DESPESAS_REDUCAO_RAIZ v1.1.0, de acordo do Nicola 18/12 22:45 e 23:17) — criação. Monta as
//   páginas do relatório a partir de fn_relatorio_despesas, dentro da moldura do relatorios-executivos.js (cabeçalho, rodapé,
//   PDF e Compartilhar vêm de lá). Tabelas sem quebra: número, data e mês nunca quebram; só o texto longo quebra entre
//   palavras; largura fixa por coluna; no celular a matriz mensal rola de lado com a 1ª coluna parada e a lista de
//   assinaturas vira cartões.
// ============================================================================
export const VERSAO = '1.0.1';

// Cores do gráfico empilhado: tokens do DESIGN_SYSTEM (sprout, pine, sage e dois cinzas), wine para "Outros".
const CORES = ['#3f8163', '#1e3a32', '#6b857a', '#9aa9a2', '#c9d2cc', '#7d4b54'];

const CSS = `
.rzrel .page .dsp{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.rzrel .page .dsp table{table-layout:fixed}
.rzrel .page .dsp td,.rzrel .page .dsp th{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rzrel .page .dsp td.w,.rzrel .page .dsp th.w{white-space:normal;overflow-wrap:break-word;word-break:normal;hyphens:none}
.rzrel .page .dsp .tw{overflow-x:auto;-webkit-overflow-scrolling:touch}
.rzrel .page .dsp .cards{display:none}
.rzrel .page .dsp .cd{border-bottom:1px solid #eeece6;padding:8px 0;break-inside:avoid}
.rzrel .page .dsp .cd .l1,.rzrel .page .dsp .cd .l2{display:flex;justify-content:space-between;gap:10px}
.rzrel .page .dsp .cd .l1{font-weight:600}.rzrel .page .dsp .cd .l2{color:#6f7a76;font-size:.92em}
.rzrel .page .dsp .cd .l1 span:last-child,.rzrel .page .dsp .cd .l2 span:last-child{white-space:nowrap;font-variant-numeric:tabular-nums}
.rzrel .page .dsp .leg{display:flex;flex-wrap:wrap;gap:3px 12px;font-size:var(--fs-mini);color:#6f7a76;margin-top:4px}
.rzrel .page .dsp .leg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.rzrel .page .dsp .eco{font-weight:700;color:#2f8b57}
.rzrel.m .page:has(.dsp){overflow:hidden}
.rzrel.m .page .dsp .tab-l{display:none}.rzrel.m .page .dsp .cards{display:block}
.rzrel.m .page .dsp .cd .l1 span:first-child,.rzrel.m .page .dsp .cd .l2 span:first-child{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rzrel.m .page .dsp .cd .tx{font-size:var(--fs-min);color:var(--muted,#6f7a76);margin-top:2px}
.rzrel.m .page .dsp .cd .eco{color:#2f8b57;white-space:nowrap}.rzrel.m .page .dsp .cd .ti{font-weight:600}
.rzrel.m .page .dsp td,.rzrel.m .page .dsp th{padding-left:4px;padding-right:4px}
.rzrel.m .page .dsp .hbar{font-size:var(--fs-min)}.rzrel.m .page .dsp .hbar span{width:176px!important}
.rzrel.m .page .dsp th.n{white-space:nowrap}
`;
function garantirCss() {
    if (document.getElementById('rz-reldesp-css')) return;
    const s = document.createElement('style'); s.id = 'rz-reldesp-css'; s.textContent = CSS; document.head.appendChild(s);
}

// Gráfico de colunas empilhadas por grupo (SVG, rótulo do total em cima de cada coluna).
function svgEmpilhado(meses, grupos, H) {
    const W = 330, Hh = 190, top = 22, bot = 22, n = meses.length || 1;
    const max = Math.max(1, ...meses.map(m => H.num(m.total)));
    const band = (W - 8) / n, bw = Math.min(34, band * 0.6), sc = (Hh - top - bot) / max;
    let s = '';
    meses.forEach((m, i) => {
        const x = 4 + band * i + (band - bw) / 2; let y = Hh - bot;
        grupos.forEach((g, k) => {
            const v = H.num(g.chave === '__outros' ? m.outros : (m.grupos || {})[g.chave]); if (!v) return;
            const h = v * sc; y -= h;
            s += `<rect x="${x}" y="${y.toFixed(1)}" width="${bw}" height="${Math.max(h, 0.5).toFixed(1)}" fill="${CORES[k % CORES.length]}"><title>${H.esc(g.nome)}: ${H.esc(H.compacto(v))}</title></rect>`;
        });
        s += `<text x="${x + bw / 2}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="600" fill="#17211e" font-family="Inter,system-ui,sans-serif">${H.esc(H.mil(m.total))}</text>`;
        s += `<text x="${x + bw / 2}" y="${Hh - 7}" text-anchor="middle" font-size="8.5" class="mu" fill="#6f7a76" font-family="Inter,system-ui,sans-serif">${H.esc(H.comp(m.mes).replace('/20', '/'))}</text>`;
    });
    s += `<line class="zl" x1="0" x2="${W}" y1="${Hh - bot}" y2="${Hh - bot}" stroke="#17211e" stroke-width=".8"/>`;
    return `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Despesas por mês e grupo">${s}</svg>`;
}

// descrição de fatura vem colada ("ESCOLA*BILINGUE*PUERI"): um espaço invisível depois de * e / deixa a linha quebrar ali,
// em vez de cortar a palavra no meio.
const brk = (s, H) => H.esc(s).replace(/([*/])/g, '$1&#8203;');
function barras(comp, H) {
    const max = Math.max(1, ...comp.map(c => H.num(c.total)));
    return comp.map(c => `<div class="hbar"><span style="width:185px" title="${H.esc(c.grupo)}">${H.esc(c.grupo)}</span><i style="width:${Math.max(0.6, Math.round(H.num(c.total) / max * 520) / 10)}%"></i><b>${H.pct(c.pct)}</b></div>`).join('');
}

export function montarDespesas(d, H) {
    garantirCss();
    const cab = d.cabecalho || {}, k = d.kpis || {}, q = d.qualidade || {}, L = d.leitura || {};
    const meses = d.mensal || [], comp = d.composicao || [], assin = d.assinaturas || [], sug = d.sugestoes || [];
    const rep = d.repetidas || [], par = d.parcelas || {}, cpr = d.compromissos || { itens: [], total: 0 };
    const periodo = cab.de === cab.ate ? H.comp(cab.de) : `${H.comp(cab.de)} a ${H.comp(cab.ate)}`;
    const cfg = { nome: 'Despesas e onde economizar', medida: 'Despesas da família em R$',
        subtitulo: [periodo, 'mês de pagamento (cartão no mês da fatura)', 'investimentos fora'].join(' · '), previa: !!cab.previa };
    const fonte = `Raiz · fn_relatorio_despesas · ${periodo}`;

    // grupos do gráfico: os 5 maiores do período e "Outros"
    const top = comp.slice(0, 5).map(c => ({ chave: c.grupo, nome: c.grupo }));
    const chaves = new Set(top.map(g => g.chave));
    const mesesG = meses.map(m => ({ ...m, outros: Object.entries(m.grupos || {}).filter(([g]) => !chaves.has(g)).reduce((t, [, v]) => t + H.num(v), 0) }));
    const grupos = comp.length > 5 ? [...top, { chave: '__outros', nome: 'Outros' }] : top;
    const leg = `<div class="leg">${grupos.map((g, i) => `<span><i style="background:${CORES[i % CORES.length]}"></i>${H.esc(g.nome)}</span>`).join('')}</div>`;

    // página 1 — capa
    const pts = (L.pontos || []).filter(Boolean).map(p => ({ a: p.a, b: p.b }));
    const capa = `<div class="dsp">
      <div class="acao-sub"><i>Leitura</i>montada com os números do período</div>
      <div class="acao">${H.esc(L.manchete || '')}</div>
      ${pts.length ? H.pontosHtml(pts) : ''}
      <div class="kpis">
        ${H.kpi('Despesas no período', H.compacto(k.total), H.qtdTxt(cab.meses, 'mês', 'meses'))}
        ${H.kpi('Média por mês sem viagens', H.compacto(k.media_sem_viagem), 'viagens: ' + H.pct(k.viagem_pct))}
        ${H.kpi('Assinaturas por mês', H.compacto(k.assinaturas_mes), H.qtdTxt(k.assinaturas_qtd, 'serviço', 'serviços'))}
        ${H.kpi('Economia possível', H.compacto(k.economia_ano), 'por ano, estimada', H.num(k.economia_ano) > 0 ? 'pos' : 'mut')}
      </div>
      <div class="g2">
        ${H.figura('Despesas por mês e grupo', 'R$ mil · mês de pagamento', svgEmpilhado(mesesG, grupos, H), fonte, '') .replace('</svg>', '</svg>' + leg)}
        ${H.figura('Participação de cada grupo', '% do total do período', '', fonte, barras(comp.slice(0, 8), H))}
      </div></div>`;

    // página 2 — evolução e composição. Até 6 meses: grupo nas linhas e mês nas colunas; mais que isso, a tabela vira de lado
    // (mês nas linhas, os 5 maiores grupos nas colunas) para nenhuma coluna ficar estreita demais.
    const linhasM = comp.slice(0, 10), restoM = comp.slice(10);
    const outrosTot = restoM.reduce((t, c) => t + H.num(c.total), 0);
    let matriz;
    if (meses.length <= 6) {
        const larg = Math.floor(45 / Math.max(1, meses.length));
        const cols = `<colgroup><col style="width:30%">${meses.map(() => `<col style="width:${larg}%">`).join('')}<col style="width:15%"><col style="width:10%"></colgroup>`;
        const linhaG = c => `<tr><td title="${H.esc(c.grupo)}">${H.esc(c.grupo)}</td>${meses.map(m => `<td class="n">${H.tab((m.grupos || {})[c.grupo] || 0)}</td>`).join('')}<td class="n">${H.tab(c.total)}</td><td class="n">${H.pct(c.pct)}</td></tr>`;
        const linhaOutros = restoM.length ? `<tr><td>Outros (${restoM.length})</td>${meses.map(m => `<td class="n">${H.tab(restoM.reduce((t, c) => t + H.num((m.grupos || {})[c.grupo]), 0))}</td>`).join('')}<td class="n">${H.tab(outrosTot)}</td><td class="n">${H.pct(H.num(k.total) ? outrosTot / H.num(k.total) * 100 : 0)}</td></tr>` : '';
        matriz = `<div class="tw"><table>${cols}<thead><tr><th>Grupo</th>${meses.map(m => `<th class="n">${H.comp(m.mes)}</th>`).join('')}<th class="n">Período</th><th class="n">%</th></tr></thead><tbody>
        ${linhasM.map(linhaG).join('')}${linhaOutros}
        <tr class="tot"><td>Total</td>${meses.map(m => `<td class="n">${H.tab(m.total)}</td>`).join('')}<td class="n">${H.tab(k.total)}</td><td class="n">100,0%</td></tr>
        <tr class="sub"><td>Total sem viagens</td>${meses.map(m => `<td class="n">${H.tab(m.sem_viagem)}</td>`).join('')}<td class="n">${H.tab(H.num(k.total) - H.num(k.viagem))}</td><td class="n"></td></tr>
      </tbody></table></div>`;
    } else {
        const gs = comp.slice(0, 5).map(c => c.grupo);
        const cols = `<colgroup><col style="width:13%">${gs.map(() => '<col style="width:13%">').join('')}<col style="width:11%"><col style="width:11%"></colgroup>`;
        const outrosMes = m => Object.entries(m.grupos || {}).filter(([g]) => !gs.includes(g)).reduce((t, [, v]) => t + H.num(v), 0);
        matriz = `<div class="tw"><table>${cols}<thead><tr><th>Mês</th>${gs.map(g => `<th class="n" title="${H.esc(g)}">${H.esc(g)}</th>`).join('')}<th class="n">Outros</th><th class="n">Total</th></tr></thead><tbody>
        ${meses.map(m => `<tr><td class="dt">${H.comp(m.mes)}</td>${gs.map(g => `<td class="n">${H.tab((m.grupos || {})[g] || 0)}</td>`).join('')}<td class="n">${H.tab(outrosMes(m))}</td><td class="n">${H.tab(m.total)}</td></tr>`).join('')}
        <tr class="tot"><td>Total</td>${gs.map(g => `<td class="n">${H.tab((comp.find(c => c.grupo === g) || {}).total)}</td>`).join('')}<td class="n">${H.tab(meses.reduce((t, m) => t + outrosMes(m), 0))}</td><td class="n">${H.tab(k.total)}</td></tr>
      </tbody></table></div>`;
    }
    // celular: duas tabelas de 3 colunas, sem rolagem lateral
    const matrizCel = `<div class="cards"><table><colgroup><col><col style="width:106px"></colgroup>
        <thead><tr><th>Grupo</th><th class="n">No período</th></tr></thead><tbody>
        ${comp.map(c => `<tr><td title="${H.esc(c.grupo)}">${H.esc(c.grupo)}</td><td class="n">${H.tab(c.total)}</td></tr>`).join('')}
        <tr class="tot"><td>Total</td><td class="n">${H.tab(k.total)}</td></tr></tbody></table>
      <table style="margin-top:12px"><colgroup><col style="width:84px"><col><col></colgroup>
        <thead><tr><th>Mês</th><th class="n">Total</th><th class="n">Sem viagens</th></tr></thead><tbody>
        ${meses.map(m => `<tr><td class="dt">${H.comp(m.mes)}</td><td class="n">${H.tab(m.total)}</td><td class="n">${H.tab(m.sem_viagem)}</td></tr>`).join('')}
        </tbody></table></div>`;
    const minSv = meses.length ? Math.min(...meses.map(m => H.num(m.sem_viagem))) : 0, maxSv = meses.length ? Math.max(...meses.map(m => H.num(m.sem_viagem))) : 0;
    const p2 = `<div class="dsp">
      ${H.secao(`Sem as viagens, o mês ficou entre ${H.compacto(minSv)} e ${H.compacto(maxSv)}`, 'Despesas por grupo e mês · R$ · cartão no mês da fatura, o resto no mês da competência')}
      <div class="tab-l">${matriz}</div>${matrizCel}
      ${H.secao('Já previsto para os próximos meses', `Lançamentos previstos · R$ · total ${H.brl(cpr.total)}`)}
      ${(cpr.itens || []).length ? `<div class="cards">${cpr.itens.map(c => `<div class="cd"><div class="l1"><span title="${H.esc(c.descricao)}">${H.esc(c.descricao)}</span><span>${H.brl(c.valor)}</span></div><div class="l2"><span>${H.comp(c.mes)}${c.anual ? ' · anual' : ''}</span><span></span></div></div>`).join('')}</div><table class="tab-l"><colgroup><col style="width:80px"><col><col style="width:110px"></colgroup><thead><tr><th>Mês</th><th class="w">Item</th><th class="n">Valor</th></tr></thead><tbody>
        ${cpr.itens.map(c => `<tr><td class="dt">${H.comp(c.mes)}</td><td class="w">${brk(c.descricao, H)}${c.anual ? ' <span class="tag">anual</span>' : ''}</td><td class="n">${H.tab(c.valor)}</td></tr>`).join('')}
      </tbody></table>` : '<p class="mut">Nada previsto nos próximos 3 meses.</p>'}</div>`;

    // página 3 — assinaturas e parcelas
    const somaA = assin.reduce((t, a) => t + H.num(a.valor), 0);
    const nomeA = a => brk(a.descricao, H) + (a.duplicada ? ' <span class="tag">2 cobranças</span>' : '') + (a.antes != null ? ' <span class="tag">subiu</span>' : '');
    const tabA = assin.length ? `<table class="tab-l"><colgroup><col style="width:34%"><col style="width:26%"><col style="width:14%"><col style="width:14%"><col style="width:12%"></colgroup>
        <thead><tr><th>Serviço</th><th>Categoria</th><th class="n">Por mês</th><th class="n">Por ano</th><th class="n">Meses</th></tr></thead><tbody>
        ${assin.map(a => `<tr><td title="${H.esc(a.descricao)}">${nomeA(a)}</td><td title="${H.esc(a.categoria)}">${H.esc(a.categoria)}${a.sugerida ? ' *' : ''}</td><td class="n">${H.tab(a.valor)}</td><td class="n">${H.tab(a.ano)}</td><td class="n">${H.num(a.meses)}</td></tr>`).join('')}
        <tr class="tot"><td>Total</td><td></td><td class="n">${H.tab(somaA)}</td><td class="n">${H.tab(somaA * 12)}</td><td></td></tr></tbody></table>
      <div class="cards">${assin.map(a => `<div class="cd"><div class="l1"><span>${nomeA(a)}</span><span>${H.brl(a.valor)}/mês</span></div><div class="l2"><span>${H.esc(a.categoria)}${a.sugerida ? ' *' : ''}</span><span>${H.brl(a.ano)}/ano</span></div></div>`).join('')}
        <div class="cd"><div class="l1"><span>Total</span><span>${H.brl(somaA)}/mês</span></div></div></div>` : '<p class="mut">Nenhuma assinatura encontrada no período.</p>';
    const repTop = rep.slice(0, 12);
    const p3 = `<div class="dsp">
      ${H.secao(`Assinaturas: ${H.brl(somaA)} por mês, ${H.compacto(somaA * 12)} por ano`, `Cobranças novas todo mês no cartão · valor mais recente · R$ · referência Brasil: ${H.brl(q.referencia_assinaturas || 118)} por mês`)}
      ${tabA}
      ${q.sugeridas ? `<p class="mut">* Categoria sugerida pelo Raiz: a compra ainda está "A classificar".</p>` : ''}
      ${H.secao(`${H.pct(par.pct)} do cartão de ${H.comp(cab.ate)} repete os meses anteriores`, `Parcelas e mensalidades que voltam todo mês · R$ · ${H.brl(par.valor)} de ${H.brl(par.cartao_mes)}`)}
      ${repTop.length ? `<div class="cards">${repTop.map(r => `<div class="cd"><div class="l1"><span title="${H.esc(r.descricao)}">${H.esc(r.descricao)}</span><span>${H.brl(r.valor)}</span></div><div class="l2"><span>${H.qtdTxt(r.meses, 'mês', 'meses')}</span><span></span></div></div>`).join('')}</div><table class="tab-l"><colgroup><col><col style="width:100px"><col style="width:60px"></colgroup><thead><tr><th class="w">Cobrança</th><th class="n">Valor</th><th class="n">Meses</th></tr></thead><tbody>
        ${repTop.map(r => `<tr><td class="w">${brk(r.descricao, H)}</td><td class="n">${H.tab(r.valor)}</td><td class="n">${H.num(r.meses)}</td></tr>`).join('')}</tbody></table>
        ${rep.length > repTop.length ? `<p class="mut">E mais ${H.qtdTxt(rep.length - repTop.length, 'cobrança', 'cobranças')} menores.</p>` : ''}` : '<p class="mut">Nenhuma parcela repetida no último mês.</p>'}</div>`;

    // página 4 — sugestões
    const comEco = sug.filter(s => H.num(s.economia_ano) > 0);
    const p4 = `<div class="dsp">
      ${H.secao(comEco.length ? `${H.qtdTxt(sug.length, 'ajuste', 'ajustes')}, ${H.compacto(k.economia_ano)} por ano com valor estimado` : 'Nenhuma economia com valor estimado no período',
        'Ordenados pelo valor · economia por ano em R$ · cada linha diz a base do cálculo')}
      ${sug.length ? `<div class="cards">${sug.map(x => `<div class="cd sg"><div class="ti">${H.esc(x.titulo)}</div>${H.num(x.economia_ano) > 0 ? `<div class="eco">${H.brl(x.economia_ano)} por ano</div>` : ''}<div class="tx">${brk(x.texto, H)}</div><div class="tx"><i>Base: ${H.esc(x.base)}</i></div></div>`).join('')}
        ${comEco.length ? `<div class="cd"><div class="l1"><span>Total estimado</span><span>${H.brl(k.economia_ano)}/ano</span></div></div>` : ''}</div><table class="tab-l"><colgroup><col style="width:30px"><col><col style="width:118px"></colgroup><thead><tr><th class="c">#</th><th class="w">O que fazer</th><th class="n">Economia/ano</th></tr></thead><tbody>
        ${sug.map((s, i) => `<tr><td class="c">${i + 1}</td><td class="w"><b>${H.esc(s.titulo)}</b><div class="mut">${brk(s.texto, H)}</div><div class="mut"><i>Base: ${H.esc(s.base)}</i></div></td><td class="n${H.num(s.economia_ano) > 0 ? ' eco' : ' mut'}">${H.num(s.economia_ano) > 0 ? H.tab(s.economia_ano) : '—'}</td></tr>`).join('')}
        ${comEco.length ? `<tr class="tot"><td></td><td class="w">Total com valor estimado</td><td class="n">${H.tab(k.economia_ano)}</td></tr>` : ''}</tbody></table>` : '<p class="mut">Nada a sugerir com os dados do período.</p>'}
      <p class="mut">Escola, condomínio, IPTU, saúde e seguros não entram como corte: são contratos ou cuidado.</p></div>`;

    // página 5 — notas e qualidade do dado (REL-09)
    const p5 = `<div class="dsp">
      ${H.secao('Notas e qualidade dos dados', 'O que limita esta leitura e o que melhora a próxima')}
      <div class="notes" style="border-top:0;margin-top:0;padding-top:0">
        <p><b>Mês de pagamento</b>: compra no cartão conta no mês da fatura; o resto, no mês da competência. ${cab.previa ? '<b>PRÉVIA</b>: há fatura em aberto ou mês corrente no período.' : ''}</p>
        <p><b>Fora do relatório</b>: aplicações, compra de bens e parcelas de imóvel (natureza investimento) e financiamento.</p>
        <p><b>Viagens</b>: o que está num programa de viagem ou numa categoria de viagem.</p>
        <p><b>Assinatura</b>: mesma loja e mesmo valor em 2 faturas ou mais, com compra nova a cada mês. Parcela é a que repete a data da compra.</p>
        <p><b>A classificar</b>: ${H.qtdTxt(q.a_classificar_qtd, 'compra', 'compras')} do cartão (${H.brl(q.a_classificar_valor)}, ${H.pct(q.a_classificar_pct)} do valor) estão sem categoria. Classificar no Financeiro melhora os grupos e as sugestões.</p>
        ${H.num(q.data_fora_qtd) ? `<p><b>Data da compra</b>: ${H.qtdTxt(q.data_fora_qtd, 'compra', 'compras')} (${H.brl(q.data_fora_valor)}) estão com data muito distante da fatura; o relatório usa o mês da fatura e não é afetado.</p>` : ''}
        <p><b>Parcelas sem número</b>: ${H.qtdTxt(q.parcelas_sem_numero, 'cobrança repetida chega', 'cobranças repetidas chegam')} sem "parcela X de Y", então o relatório não sabe quando cada uma termina.</p>
        <p><b>Economia</b>: estimativa pela base escrita em cada sugestão. Nada aqui é lançado no app.</p>
        <p><b>Origem</b>: fn_relatorio_despesas v${H.num(d.versao) || 1}.</p>
      </div></div>`;

    return {
        cfg,
        linhas3: [`${cfg.nome} · ${periodo}`, `Total ${H.compacto(k.total)} · assinaturas ${H.compacto(k.assinaturas_mes)}/mês · economia possível ${H.compacto(k.economia_ano)}/ano`, L.manchete || ''],
        paginas: [[capa, ['Resumo']], [p2, ['Evolução', 'Composição']], [p3, ['Detalhe']], [p4, ['Detalhe']], [p5, ['Notas']]]
    };
}
