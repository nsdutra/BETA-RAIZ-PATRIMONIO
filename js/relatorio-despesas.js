// ============================================================================
// relatorio-despesas.js — Raiz Patrimônio · relatório "Despesas e onde economizar" (ramo Família)
// Versão: 1.2.0 · 19/12/2026
//
// v1.2.0 (19/12/2026, sessão 20261219-0100-relatorio-despesas-fase2, demanda a8814c38; PLANO_EXECUCAO_RELATORIO_DESPESAS_RAIZ
//   v1.3.0, APV do Nicola 19/12) — lê fn_relatorio_despesas v4: lista "Pagamentos recorrentes fora do cartão" (Pix e débito sem
//   contrato) na página de assinaturas; nos ajustes, as regras 1, 2, 7 e 13 do estudo ganham o título em vermelho (regra
//   transversal: vermelho só nelas). Versão anterior: 1.1.0
//
// v1.1.0 (19/12/2026, sessão 20261219-0025-relatorio-despesas-fase11, demanda a8814c38; PLANO_EXECUCAO_RELATORIO_DESPESAS_RAIZ
//   v1.2.0, APV do Nicola 19/12 00:2x: variação contra a média do período, custo por dia) — matriz mês a mês única, com rolagem
//   lateral só dentro dela (a página não rola), grupo fixo com fundo sólido e, embaixo de cada valor, a variação contra a média do
//   grupo no período; faixa "A classificar" na capa (valor, %, compras, já sugeridas e as lojas que mais pesam); página nova
//   "Viagens e lazer" (cada viagem do programa com dias, custo por dia e abertura; viagem sem viagem vinculada; lazer por
//   categoria e loja). Lê fn_relatorio_despesas v3. Versão anterior: 1.0.1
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
export const VERSAO = '1.2.0';

// Cores do gráfico empilhado: tokens do DESIGN_SYSTEM (sprout, pine, sage e dois cinzas), wine para "Outros".
const CORES = ['#3f8163', '#1e3a32', '#6b857a', '#9aa9a2', '#c9d2cc', '#7d4b54'];

const CSS = `
.rzrel .page .dsp{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.rzrel .page .dsp table{table-layout:fixed}
.rzrel .page .dsp td,.rzrel .page .dsp th{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rzrel .page .dsp td.w,.rzrel .page .dsp th.w{white-space:normal;overflow-wrap:break-word;word-break:normal;hyphens:none}
.rzrel .page .dsp .tw{overflow-x:auto;-webkit-overflow-scrolling:touch}
.rzrel .page .dsp .cards{display:none}
.rzrel .page .dsp .cards.sempre{display:block}
.rzrel .page .dsp .mx{overflow-x:auto;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;margin:0 0 4px}
.rzrel .page .dsp .mx table{min-width:100%}
.rzrel .page .dsp .mx td,.rzrel .page .dsp .mx th{vertical-align:top}
.rzrel .page .dsp .mx tr>:first-child{position:sticky;left:0;z-index:1;background:#fff!important;box-shadow:6px 0 6px -6px rgba(23,33,30,.25)}
.rzrel .page .dsp .mx tr.tot>:first-child,.rzrel .page .dsp .mx tr.sub>:first-child{background:#fff!important}
.rzrel .page .dsp .mx .vr{display:block;font-size:.78em;font-weight:500;line-height:1.2}
.rzrel .page .dsp .mx .vr.up{color:#c1463a}.rzrel .page .dsp .mx .vr.dn{color:#2f8b57}.rzrel .page .dsp .mx .vr.eq{color:#6f7a76}
.rzrel .page .dsp .mx td.md{color:#6f7a76}
.rzrel .page .dsp .arr{display:none;font-size:var(--fs-mini);color:#6f7a76;margin:0 0 4px}
.rzrel .page .dsp .mx-pr{display:none}
.rzrel .page .dsp .gap{border:1px solid #ecd9ad;border-left:4px solid #b7791f;background:#fdf7ea;border-radius:8px;padding:9px 12px;margin:12px 0 4px;break-inside:avoid}
.rzrel .page .dsp .gap .gt{font-weight:700;color:#8a5a12}.rzrel .page .dsp .gap .gx{color:#4b5552;margin-top:3px}
.rzrel .page .dsp .vg .tx{color:#6f7a76;font-size:.92em;margin-top:2px}
@media print{.rzrel .page .dsp .mx{overflow:visible}.rzrel .page .dsp .mx tr>:first-child{position:static;box-shadow:none}
 .rzrel .page .dsp .arr{display:none!important}.rzrel .page .dsp .mx.largo{display:none}.rzrel .page .dsp .mx-pr.largo{display:block}}
.rzrel .page .dsp .cd{border-bottom:1px solid #eeece6;padding:8px 0;break-inside:avoid}
.rzrel .page .dsp .cd .l1,.rzrel .page .dsp .cd .l2{display:flex;justify-content:space-between;gap:10px}
.rzrel .page .dsp .cd .l1{font-weight:600}.rzrel .page .dsp .cd .l2{color:#6f7a76;font-size:.92em}
.rzrel .page .dsp .cd .l1 span:last-child,.rzrel .page .dsp .cd .l2 span:last-child{white-space:nowrap;font-variant-numeric:tabular-nums}
.rzrel .page .dsp .leg{display:flex;flex-wrap:wrap;gap:3px 12px;font-size:var(--fs-mini);color:#6f7a76;margin-top:4px}
.rzrel .page .dsp .leg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.rzrel .page .dsp .eco{font-weight:700;color:#2f8b57}
.rzrel.m .page:has(.dsp){overflow:hidden}
.rzrel.m .page .dsp .tab-l{display:none}.rzrel.m .page .dsp .cards{display:block}.rzrel.m .page .dsp .arr{display:block}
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

    // faixa "A classificar": o que falta classificar limita grupos e sugestões
    const gp = d.gap || {};
    const gapHtml = H.num(gp.valor) > 0 ? `<div class="gap"><div class="gt">${H.compacto(gp.valor)} ainda a classificar · ${H.pct(gp.pct)} do gasto · ${H.qtdTxt(gp.qtd, 'compra', 'compras')}</div>
      <div class="gx">Sem categoria, esse valor não entra nos grupos nem nas sugestões de economia.${H.num(gp.sugerida_qtd) ? ` O Raiz já sugeriu categoria para ${H.qtdTxt(gp.sugerida_qtd, 'compra', 'compras')} (${H.compacto(gp.sugerida_valor)}): é só confirmar.` : ''}</div>
      ${(gp.lojas || []).length ? `<div class="gx">Onde classificar rende mais: ${gp.lojas.map(l => `${brk(l.descricao, H)} ${H.compacto(l.total)}`).join(' · ')}.</div>` : ''}
      <div class="gx"><b>Financeiro › A classificar</b></div></div>` : '';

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
      ${gapHtml}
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
    // matriz mês a mês (tela e celular): grupo fixo à esquerda, só a tabela rola de lado. Embaixo de cada valor, a variação
    // contra a média do grupo no período (decisão do Nicola 19/12: média, não mês anterior). Vermelho = acima da média.
    const nM = meses.length || 1;
    const vr = (v, media) => {
        if (nM < 2) return '';
        if (!(media > 0)) return '<span class="vr eq">—</span>';
        const p = (H.num(v) - media) / media * 100;
        if (Math.abs(p) < 0.5) return '<span class="vr eq">= média</span>';
        return `<span class="vr ${p > 0 ? 'up' : 'dn'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p).toLocaleString('pt-BR', { maximumFractionDigits: Math.abs(p) < 10 ? 1 : 0 })}%</span>`;
    };
    const celM = (v, media) => `<td class="n">${H.tab(v || 0)}${vr(v, media)}</td>`;
    const linhaMx = (nome, valores, total, cls = '') => {
        const media = H.num(total) / nM;
        return `<tr${cls ? ` class="${cls}"` : ''}><td title="${H.esc(nome)}">${H.esc(nome)}</td>${valores.map(v => celM(v, media)).join('')}${nM > 1 ? `<td class="n md">${H.tab(media)}</td>` : ''}<td class="n">${H.tab(total)}</td></tr>`;
    };
    const outrosMesM = m => restoM.reduce((t, c) => t + H.num((m.grupos || {})[c.grupo]), 0);
    const largo = meses.length > 6 ? ' largo' : '';
    const matrizMx = `<div class="arr">Arraste a tabela para o lado para ver todos os meses.</div>
      <div class="mx${largo}"><table style="width:${196 + meses.length * 88 + (nM > 1 ? 84 : 0) + 100}px"><colgroup><col style="width:196px">${meses.map(() => '<col style="width:88px">').join('')}${nM > 1 ? '<col style="width:84px">' : ''}<col style="width:100px"></colgroup>
      <thead><tr><th>Grupo</th>${meses.map(m => `<th class="n">${H.comp(m.mes)}</th>`).join('')}${nM > 1 ? '<th class="n">Média</th>' : ''}<th class="n">Período</th></tr></thead><tbody>
      ${linhasM.map(c => linhaMx(c.grupo, meses.map(m => (m.grupos || {})[c.grupo]), c.total)).join('')}
      ${restoM.length ? linhaMx(`Outros (${restoM.length})`, meses.map(outrosMesM), outrosTot) : ''}
      ${linhaMx('Total', meses.map(m => m.total), k.total, 'tot')}
      ${linhaMx('Total sem viagens', meses.map(m => m.sem_viagem), H.num(k.total) - H.num(k.viagem), 'sub')}
      </tbody></table></div>
      ${largo ? `<div class="mx-pr largo">${matriz}</div>` : ''}
`;
    const minSv = meses.length ? Math.min(...meses.map(m => H.num(m.sem_viagem))) : 0, maxSv = meses.length ? Math.max(...meses.map(m => H.num(m.sem_viagem))) : 0;
    const p2 = `<div class="dsp">
      ${H.secao(`Sem as viagens, o mês ficou entre ${H.compacto(minSv)} e ${H.compacto(maxSv)}`, `Despesas por grupo e mês · R$ · cartão no mês da fatura${nM > 1 ? ' · ▲▼ contra a média do grupo no período' : ''}`)}
      ${matrizMx}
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
    const fora = d.recorrencias_fora || [];
    const foraHtml = fora.length ? `${H.secao(`${H.qtdTxt(fora.length, 'pagamento recorrente', 'pagamentos recorrentes')} fora do cartão`, 'Mesmo favorecido no extrato em 3 meses ou mais, sem contrato no Raiz · valor mais recente · R$')}
      <div class="cards sempre">${fora.map(r => `<div class="cd"><div class="l1"><span title="${H.esc(r.descricao)}">${brk(r.descricao, H)}</span><span>${H.brl(r.valor)}</span></div><div class="l2"><span>${H.qtdTxt(r.meses, 'mês', 'meses')}</span><span></span></div></div>`).join('')}</div>` : '';
    const p3 = `<div class="dsp">
      ${H.secao(`Assinaturas: ${H.brl(somaA)} por mês, ${H.compacto(somaA * 12)} por ano`, `Cobranças novas todo mês no cartão · valor mais recente · R$ · referência Brasil: ${H.brl(q.referencia_assinaturas || 118)} por mês`)}
      ${tabA}
      ${q.sugeridas ? `<p class="mut">* Categoria sugerida pelo Raiz: a compra ainda está "A classificar".</p>` : ''}
      ${H.secao(`${H.pct(par.pct)} do cartão de ${H.comp(cab.ate)} repete os meses anteriores`, `Parcelas e mensalidades que voltam todo mês · R$ · ${H.brl(par.valor)} de ${H.brl(par.cartao_mes)}`)}
      ${repTop.length ? `<div class="cards">${repTop.map(r => `<div class="cd"><div class="l1"><span title="${H.esc(r.descricao)}">${H.esc(r.descricao)}</span><span>${H.brl(r.valor)}</span></div><div class="l2"><span>${H.qtdTxt(r.meses, 'mês', 'meses')}</span><span></span></div></div>`).join('')}</div><table class="tab-l"><colgroup><col><col style="width:100px"><col style="width:60px"></colgroup><thead><tr><th class="w">Cobrança</th><th class="n">Valor</th><th class="n">Meses</th></tr></thead><tbody>
        ${repTop.map(r => `<tr><td class="w">${brk(r.descricao, H)}</td><td class="n">${H.tab(r.valor)}</td><td class="n">${H.num(r.meses)}</td></tr>`).join('')}</tbody></table>
        ${rep.length > repTop.length ? `<p class="mut">E mais ${H.qtdTxt(rep.length - repTop.length, 'cobrança', 'cobranças')} menores.</p>` : ''}` : '<p class="mut">Nenhuma parcela repetida no último mês.</p>'}
      ${foraHtml}</div>`;

    // página Viagens e lazer — onde o gasto é escolha e dá para otimizar
    const vgs = d.viagens || [], vsem = d.viagem_sem_vinculo || {}, lz = d.lazer || {};
    const abre = a => (a || []).map(x => `${H.esc(x.categoria)} ${H.compacto(x.valor)}`).join(' · ');
    const datas = v => v.inicio ? `${H.dma(v.inicio).slice(0, 5)} a ${H.dma(v.fim)}` : '';
    const cardV = v => `<div class="cd vg"><div class="l1"><span title="${H.esc(v.nome)}">${H.esc(v.nome)}</span><span>${H.brl(v.total)}</span></div>
      <div class="l2"><span>${datas(v)}</span><span>${v.por_dia != null ? `<b>${H.brl(v.por_dia)}/dia</b>` : ''}</span></div>
      <div class="tx">${[v.dias ? H.qtdTxt(v.dias, 'dia', 'dias') : '', v.parcial ? 'parcial' : '', abre(v.abertura)].filter(Boolean).join(' · ')}</div></div>`;
    const lzLojas = lz.lojas || [];
    const pV = `<div class="dsp">
      ${H.secao(`Viagens: ${H.compacto(k.viagem)} no período, ${H.pct(k.viagem_pct)} das despesas`, 'Por viagem do programa Viagem · custo total da viagem, de todos os meses · R$')}
      ${vgs.length || H.num(vsem.total) ? `<div class="cards sempre">${vgs.map(cardV).join('')}
        ${H.num(vsem.total) ? `<div class="cd vg"><div class="l1"><span>Sem viagem vinculada</span><span>${H.brl(vsem.total)}</span></div>
          <div class="l2"><span>no período · sem custo por dia</span><span></span></div>${(vsem.abertura || []).length ? `<div class="tx">${abre(vsem.abertura)}</div>` : ''}
          <div class="tx">Ligue esses lançamentos à viagem no app para ver quanto ela custou por dia.</div></div>` : ''}</div>` : '<p class="mut">Nenhuma viagem no período.</p>'}
      <p class="mut">Custo por dia = total da viagem ÷ dias do início ao fim. Parcial: a viagem ainda não acabou e o valor pode subir.</p>
      ${H.secao(`Lazer: ${H.compacto(lz.total)} no período`, 'Por categoria e pelas lojas que mais pesam · R$')}
      ${H.num(lz.total) ? `<div class="cards sempre">${(lz.abertura || []).length ? `<div class="cd vg"><div class="tx">${abre(lz.abertura)}</div></div>` : ''}
        ${lzLojas.map(l => `<div class="cd"><div class="l1"><span title="${H.esc(l.descricao)}">${brk(l.descricao, H)}</span><span>${H.brl(l.total)}</span></div><div class="l2"><span>${H.qtdTxt(l.qtd, 'compra', 'compras')}${l.assinatura ? ' · assinatura' : ''}</span><span></span></div></div>`).join('')}</div>` : '<p class="mut">Nenhum gasto de lazer no período.</p>'}
    </div>`;

    // página 4 — sugestões
    const comEco = sug.filter(s => H.num(s.economia_ano) > 0);
    const VERMELHO = [1, 2, 7, 13]; // estudo, regra transversal: vermelho só nestas
    const tit = x => `<span class="${VERMELHO.includes(H.num(x.regra)) ? 'neg' : ''}">${H.esc(x.titulo)}</span>`;
    const p4 = `<div class="dsp">
      ${H.secao(comEco.length ? `${H.qtdTxt(sug.length, 'ajuste', 'ajustes')}, ${H.compacto(k.economia_ano)} por ano com valor estimado` : 'Nenhuma economia com valor estimado no período',
        'Ordenados pelo valor · economia por ano em R$ · cada linha diz a base do cálculo')}
      ${sug.length ? `<div class="cards">${sug.map(x => `<div class="cd sg"><div class="ti">${tit(x)}</div>${H.num(x.economia_ano) > 0 ? `<div class="eco">${H.brl(x.economia_ano)} por ano</div>` : ''}<div class="tx">${brk(x.texto, H)}</div><div class="tx"><i>Base: ${H.esc(x.base)}</i></div></div>`).join('')}
        ${comEco.length ? `<div class="cd"><div class="l1"><span>Total estimado</span><span>${H.brl(k.economia_ano)}/ano</span></div></div>` : ''}</div><table class="tab-l"><colgroup><col style="width:30px"><col><col style="width:118px"></colgroup><thead><tr><th class="c">#</th><th class="w">O que fazer</th><th class="n">Economia/ano</th></tr></thead><tbody>
        ${sug.map((s, i) => `<tr><td class="c">${i + 1}</td><td class="w"><b>${tit(s)}</b><div class="mut">${brk(s.texto, H)}</div><div class="mut"><i>Base: ${H.esc(s.base)}</i></div></td><td class="n${H.num(s.economia_ano) > 0 ? ' eco' : ' mut'}">${H.num(s.economia_ano) > 0 ? H.tab(s.economia_ano) : '—'}</td></tr>`).join('')}
        ${comEco.length ? `<tr class="tot"><td></td><td class="w">Total com valor estimado</td><td class="n">${H.tab(k.economia_ano)}</td></tr>` : ''}</tbody></table>` : '<p class="mut">Nada a sugerir com os dados do período.</p>'}
      <p class="mut">Escola, condomínio, IPTU, saúde e seguros não entram como corte: são contratos ou cuidado.</p></div>`;

    // página 5 — notas e qualidade do dado (REL-09)
    const p5 = `<div class="dsp">
      ${H.secao('Notas e qualidade dos dados', 'O que limita esta leitura e o que melhora a próxima')}
      <div class="notes" style="border-top:0;margin-top:0;padding-top:0">
        <p><b>Mês de pagamento</b>: compra no cartão conta no mês da fatura; o resto, no mês da competência. ${cab.previa ? '<b>PRÉVIA</b>: há fatura em aberto ou mês corrente no período.' : ''}</p>
        <p><b>Fora do relatório</b>: aplicações, compra de bens e parcelas de imóvel (natureza investimento) e financiamento.</p>
        <p><b>Viagens</b>: o que está num programa de viagem ou numa categoria de viagem. Custo por dia usa todos os lançamentos da viagem, inclusive os de fora do período.</p>
        <p><b>Variação</b>: ▲▼ embaixo de cada mês compara o valor com a média do grupo no período; vermelho é acima da média.</p>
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
        paginas: [[capa, ['Resumo']], [p2, ['Evolução', 'Composição']], [p3, ['Detalhe']], [pV, ['Detalhe']], [p4, ['Detalhe']], [p5, ['Notas']]]
    };
}
