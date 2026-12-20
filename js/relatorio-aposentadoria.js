// ============================================================================
// relatorio-aposentadoria.js — Raiz Patrimônio · relatório "Renda na aposentadoria" (ramo Investimentos)
// Versão: 1.0.0 · 20/12/2026
//
// v1.0.0 (20/12/2026, sessão 20261220-1600-aposentadoria-p4a, demanda 99d623d6; PLANO_EXECUCAO_P4A_RENDA_APOSENTADORIA_RAIZ v1.2.0,
//   protótipo PROTOTIPO_RELATORIO_SIMULADOR_APOSENTADORIA_RAIZ v1.0.2, de acordo do Nicola 20/12 15:52 e 15:56) — criação. Monta as
//   páginas do relatório a partir de fn_relatorio_aposentadoria, dentro da moldura do relatorios-executivos.js (cabeçalho, rodapé,
//   PDF e Compartilhar vêm de lá), e o painel "Ajustar" (parâmetros da simulação, que não são gravados — D3, D8 caminho A).
//   A conta (D7) mora aqui e só aqui: tela e PDF leem o mesmo resultado (REL-02).
// ============================================================================
export const VERSAO = '1.0.0';

// Cenários: rentabilidade REAL ao ano (acima da inflação), então tudo sai em reais de hoje (D5, D7).
const CENARIOS = [['rCons', 'Conservador'], ['rBase', 'Base'], ['rOtim', 'Otimista']];
const CORES = { rCons: '#9aa9a2', rBase: '#1e3a32', rOtim: '#3f8163' };

const CSS = `
.rzrel .page .apo td,.rzrel .page .apo th{white-space:nowrap}
.rzrel .page .apo td.w{white-space:normal;overflow-wrap:break-word}
.rzrel .page .apo .tw{overflow-x:auto;-webkit-overflow-scrolling:touch}
.rzrel .page .apo .leg{display:flex;flex-wrap:wrap;gap:3px 12px;font-size:7.5pt;color:#6f7a76;margin-top:4px}
.rzrel .page .apo .leg i{display:inline-block;width:12px;height:3px;border-radius:2px;margin-right:4px;vertical-align:2px}
.rzrel .page .apo .falta{border:1px solid #ecd9ad;border-left:4px solid #b7791f;background:#fdf7ea;border-radius:8px;padding:9px 12px;margin:12px 0 4px;break-inside:avoid}
.rzrel .page .apo .falta b{color:#8a5a12}
.rzrel .page .apo .cards{display:none}
.rzrel .page .apo .cd{border-bottom:1px solid #eeece6;padding:8px 0;break-inside:avoid}
.rzrel .page .apo .cd .l1,.rzrel .page .apo .cd .l2{display:flex;justify-content:space-between;gap:10px}
.rzrel .page .apo .cd .l1{font-weight:600}.rzrel .page .apo .cd .l2{color:#6f7a76;font-size:.92em}
.rzrel .page .apo .cd span:last-child{white-space:nowrap;font-variant-numeric:tabular-nums}
.rzrel.m .page .apo .tab-l{display:none}.rzrel.m .page .apo .cards{display:block}
.rzrel.m .page .apo .cd .l1 span:first-child,.rzrel.m .page .apo .cd .l2 span:first-child{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rz-apo-aj .rz-group{margin:14px 0 6px}
.rz-apo-aj .rz-apo-g2{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}
.rz-apo-aj .rz-apo-g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 8px}
.rz-apo-aj .rz-f{margin-bottom:10px;min-width:0}
.rz-apo-aj .rz-f label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rz-apo-aj .rz-f input,.rz-apo-aj .rz-f select{box-sizing:border-box;min-width:0;max-width:100%}
.rz-apo-aj .rz-apo-g3 .rz-f input{padding:0 8px}
.rz-apo-aj .rz-apo-pl{border-top:1px solid var(--line);padding-top:8px;margin-top:4px}
.rz-apo-aj .rz-apo-pl b{display:block;font-size:var(--fs-corpo);margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rz-apo-aj .rz-apo-sl{display:flex;align-items:center;gap:10px}
.rz-apo-aj .rz-apo-sl input[type=range]{flex:1;accent-color:var(--pine);height:auto}
.rz-apo-aj .rz-apo-sl b{font-variant-numeric:tabular-nums;white-space:nowrap;min-width:92px;text-align:right}
.rz-apo-prev{font-size:var(--fs-sec);color:var(--muted);flex:1;min-width:0;align-self:center}
.rz-apo-prev b{color:var(--ink);font-variant-numeric:tabular-nums}
`;
function garantirCss() {
    if (document.getElementById('rz-relapo-css')) return;
    const s = document.createElement('style'); s.id = 'rz-relapo-css'; s.textContent = CSS; document.head.appendChild(s);
}

const n0 = v => Number(v) || 0;
const vazio = v => v === null || v === undefined || v === '';
function idadeEm(nasc, ref = new Date()) {
    if (!nasc) return null;
    const [a, m, d] = String(nasc).slice(0, 10).split('-').map(Number);
    const meses = (ref.getFullYear() - a) * 12 + (ref.getMonth() - (m - 1)) - (ref.getDate() < d ? 1 : 0);
    return meses / 12;
}

// Parâmetros padrão (D5): vêm da função; o painel muda e não grava.
export function parametrosPadrao(d) {
    const planos = d.planos || [];
    const libs = planos.map(p => n0(p.libera_idade)).filter(Boolean);
    return {
        nasc: d.pessoa?.nascimento || '', meta: libs.length ? Math.max(...libs) : 60, fim: 95, alvo: null,
        rCons: 2, rBase: 4, rOtim: 6, extra: 0, irExtra: 15, inclLivre: false, livre: n0(d.livres?.total),
        planos: planos.map(p => ({ id: p.id, nome: p.nome, saldo: n0(p.saldo), contrib: n0(p.contrib_mensal), meses: n0(p.contrib_por_ano) || 12,
            lib: n0(p.libera_idade) || null, ir: n0(p.ir_pct), rend: null }))
    };
}

// Conta (D7): juros compostos mês a mês pela taxa real; contribuição até a meta; depois da meta, o plano que só libera mais
// tarde cresce sem contribuição até liberar; renda mensal constante até a idade final (anuidade), IR descontado.
function taxaMes(aa) { return Math.pow(1 + n0(aa) / 100, 1 / 12) - 1; }
function cresce(saldo, contribMes, i, meses) {
    if (meses <= 0) return saldo;
    const f = Math.pow(1 + i, meses);
    return saldo * f + (i === 0 ? contribMes * meses : contribMes * (f - 1) / i);
}
function anuidade(valor, i, meses) {
    if (meses <= 0 || valor <= 0) return 0;
    return i === 0 ? valor / meses : valor * i / (1 - Math.pow(1 + i, -meses));
}
export function simular(p, cenario) {
    const idade = idadeEm(p.nasc);
    if (idade == null) return null;
    const meta = n0(p.meta), fim = Math.max(meta + 1, n0(p.fim) || 95);
    const nMeta = Math.max(0, Math.round((meta - idade) * 12));
    const rC = n0(p[cenario]);
    const linhas = [];
    const ponto = (nome, saldo, contribMes, aa, lib, ir, plano = false) => {
        const i = taxaMes(aa);
        const naMeta = cresce(saldo, contribMes, i, nMeta);
        const inicio = Math.max(meta, lib || meta);
        const valorInicio = cresce(naMeta, 0, i, Math.round((inicio - meta) * 12));
        const bruta = anuidade(valorInicio, i, Math.round((fim - inicio) * 12));
        linhas.push({ nome, saldo, contribMes, aa, lib: inicio, naMeta, valorInicio, bruta, liquida: bruta * (1 - n0(ir) / 100), ir, depois: inicio > meta, plano });
    };
    (p.planos || []).forEach(pl => ponto(pl.nome, n0(pl.saldo), n0(pl.contrib) * n0(pl.meses) / 12, vazio(pl.rend) ? rC : n0(pl.rend), pl.lib, pl.ir, true));
    if (p.inclLivre && n0(p.livre) > 0) ponto('Investimentos livres', n0(p.livre), 0, rC, null, p.irExtra);
    if (n0(p.extra) > 0) ponto('Aporte extra', 0, n0(p.extra), rC, null, p.irExtra);
    const naMeta = linhas.filter(l => !l.depois);
    const soma = (arr, k) => arr.reduce((t, l) => t + n0(l[k]), 0);
    // saldo ano a ano até a meta (para o gráfico e a tabela de evolução)
    const anos = [];
    for (let k = 0; k <= Math.ceil(nMeta / 12); k++) {
        const m = Math.min(nMeta, k * 12);
        anos.push({ idade: idade + m / 12, saldo: linhas.reduce((t, l) => t + cresce(l.saldo, l.contribMes, taxaMes(l.aa), m), 0) });
    }
    return { idade, meta, fim, nMeta, linhas, anos,
        saldoHoje: soma(linhas, 'saldo'), saldoMeta: soma(linhas, 'naMeta'),
        rendaMeta: soma(naMeta, 'liquida'), rendaDepois: soma(linhas, 'liquida'),
        contribMes: soma(linhas, 'contribMes') };
}
// Aporte por mês, ALÉM do aporte extra já informado, até a meta que leva a renda do cenário até a renda-alvo (linear no aporte).
export function aporteParaAlvo(p, cenario) {
    if (!(n0(p.alvo) > 0)) return null;
    const base = simular(p, cenario), um = simular({ ...p, extra: n0(p.extra) + 1000 }, cenario);
    if (!base || !um) return null;
    const falta = n0(p.alvo) - base.rendaMeta;
    if (falta <= 0) return 0;
    const k = (um.rendaMeta - base.rendaMeta) / 1000;
    return k > 0 ? falta / k : null;
}

// Gráfico 1: saldo até a meta, uma linha por cenário (SVG).
function svgLinhas(sims, H) {
    const W = 330, Hh = 190, l = 8, r = 44, top = 14, bot = 22;
    const all = sims.flatMap(s => s.sim.anos.map(a => a.saldo));
    const max = Math.max(1, ...all), n = Math.max(1, sims[0].sim.anos.length - 1);
    const x = k => l + (W - l - r) * k / n, y = v => Hh - bot - (Hh - top - bot) * v / max;
    let s = '';
    sims.forEach(({ c, sim }) => {
        const pts = sim.anos.map((a, k) => `${x(k).toFixed(1)},${y(a.saldo).toFixed(1)}`).join(' ');
        s += `<polyline points="${pts}" fill="none" stroke="${CORES[c]}" stroke-width="${c === 'rBase' ? 2.4 : 1.6}"/>`;
        const ult = sim.anos[sim.anos.length - 1];
        s += `<text x="${(x(n) + 4).toFixed(1)}" y="${(y(ult.saldo) + 3).toFixed(1)}" font-size="8" font-weight="${c === 'rBase' ? 700 : 500}" fill="${CORES[c]}" font-family="Inter,system-ui,sans-serif">${H.esc(H.compacto(ult.saldo).replace('R$\u00a0', ''))}</text>`;
    });
    const anos = sims[0].sim.anos, passo = Math.max(1, Math.ceil(anos.length / 7));
    anos.forEach((a, k) => { if (k % passo === 0 || k === anos.length - 1) s += `<text x="${x(k).toFixed(1)}" y="${Hh - 7}" text-anchor="middle" font-size="8" fill="#6f7a76" font-family="Inter,system-ui,sans-serif">${Math.floor(a.idade + 1e-6)}</text>`; });
    s += `<line x1="${l}" x2="${W - r}" y1="${Hh - bot}" y2="${Hh - bot}" stroke="#17211e" stroke-width=".8"/>`;
    return `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Saldo até a meta por cenário">${s}</svg>`;
}
// Gráfico 2: renda líquida por mês de cada cenário, com a renda-alvo tracejada.
function svgRenda(sims, alvo, H) {
    const W = 330, Hh = 190, top = 22, bot = 22;
    const max = Math.max(1, alvo || 0, ...sims.map(s => s.sim.rendaMeta)) * 1.08;
    const band = (W - 20) / sims.length, bw = Math.min(56, band * 0.55), y = v => Hh - bot - (Hh - top - bot) * v / max;
    let s = '';
    sims.forEach(({ c, nome, sim }, k) => {
        const x0 = 10 + band * k + (band - bw) / 2, v = sim.rendaMeta;
        s += `<rect x="${x0.toFixed(1)}" y="${y(v).toFixed(1)}" width="${bw}" height="${Math.max(0.5, Hh - bot - y(v)).toFixed(1)}" fill="${CORES[c]}"/>`;
        s += `<text x="${(x0 + bw / 2).toFixed(1)}" y="${(y(v) - 4).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="600" fill="#17211e" font-family="Inter,system-ui,sans-serif">${H.esc(H.compacto(v).replace('R$\u00a0', ''))}</text>`;
        s += `<text x="${(x0 + bw / 2).toFixed(1)}" y="${Hh - 7}" text-anchor="middle" font-size="8.5" fill="#6f7a76" font-family="Inter,system-ui,sans-serif">${H.esc(nome)}</text>`;
    });
    if (alvo > 0) {
        s += `<line x1="6" x2="${W - 6}" y1="${y(alvo).toFixed(1)}" y2="${y(alvo).toFixed(1)}" stroke="#b7791f" stroke-width="1.2" stroke-dasharray="4 3"/>`;
        s += `<text x="6" y="${(y(alvo) - 4).toFixed(1)}" text-anchor="start" font-size="8" font-weight="600" fill="#8a5a12" font-family="Inter,system-ui,sans-serif">meta ${H.esc(H.compacto(alvo).replace('R$\u00a0', ''))}</text>`;
    }
    s += `<line x1="0" x2="${W}" y1="${Hh - bot}" y2="${Hh - bot}" stroke="#17211e" stroke-width=".8"/>`;
    return `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Renda por mês em cada cenário">${s}</svg>`;
}

export function montarAposentadoria(d, H) {
    garantirCss();
    const p = d.ajuste || parametrosPadrao(d);
    const nome = d.pessoa?.nome || 'Pessoa';
    const sims = CENARIOS.map(([c, nm]) => ({ c, nome: nm, sim: simular(p, c) }));
    const B = sims[1].sim;
    const cfg = { nome: 'Renda na aposentadoria', medida: `${nome} · previdência e FGTS em R$ de hoje`,
        subtitulo: `situação em ${H.dma(d.situacao_em || new Date().toISOString())} · simulação até os ${p.fim} anos · taxas reais (acima da inflação)` };
    const fonte = `Raiz · fn_relatorio_aposentadoria · simulação no relatório`;
    const fmtIdade = v => `${Math.floor(v + 1e-6)} anos`;

    if (!(d.planos || []).length) {
        const vaz = `<div class="apo"><div class="acao">Nenhum plano de previdência ou FGTS cadastrado</div>
          <p class="mut">Cadastre o plano em Investimentos › conta › nova aplicação (Previdência PGBL/VGBL, Fundo de pensão ou FGTS) e abra o relatório de novo.</p></div>`;
        return { cfg, linhas3: [cfg.nome, 'Nenhum plano cadastrado', ''], paginas: [[vaz, ['Resumo']]] };
    }
    if (!B) {
        const sem = `<div class="apo"><div class="acao">Falta a data de nascimento de ${H.esc(nome)}</div>
          <p class="mut">Toque em <b>Ajustar</b> e informe o nascimento para simular. Para não pedir de novo, cadastre a data na ficha da pessoa no ramo Família.</p>
          <div class="kpis">${H.kpi('Saldo hoje', H.compacto((d.planos || []).reduce((t, x) => t + n0(x.saldo), 0)), H.qtdTxt((d.planos || []).length, 'plano', 'planos'))}</div></div>`;
        return { cfg, linhas3: [cfg.nome, nome, 'Falta a data de nascimento'], paginas: [[sem, ['Resumo']]] };
    }

    const alvo = n0(p.alvo), cobre = alvo > 0 ? B.rendaMeta / alvo * 100 : null;
    const aporte = aporteParaAlvo(p, 'rBase');
    const anosAte = Math.max(0, p.meta - B.idade);
    const manchete = `Aos ${p.meta}, previdência e FGTS pagam ${H.compacto(B.rendaMeta)} por mês no cenário base`
        + (cobre != null ? `, ${H.pct(cobre).replace(',0%', '%')} da renda que você quer` : '');
    const depois = B.linhas.filter(l => l.depois);
    const maior = [...B.linhas].sort((a, b) => b.naMeta - a.naMeta)[0];
    const pts = [
        { a: `Entre ${H.compacto(sims[0].sim.rendaMeta)} e ${H.compacto(sims[2].sim.rendaMeta)} por mês, conforme o rendimento`,
          b: `Conservador ${p.rCons}%, base ${p.rBase}% e otimista ${p.rOtim}% ao ano acima da inflação, até os ${p.fim}.` },
        alvo > 0
            ? (aporte > 0 ? { a: `Faltam ${H.compacto(aporte)} por mês de aporte para chegar a ${H.compacto(alvo)}`, b: `Aplicados até os ${p.meta}, no cenário base${n0(p.extra) ? `, além do aporte extra de ${H.compacto(p.extra)}/mês já simulado` : ''}.` }
                          : { a: `A renda do cenário base cobre a meta de ${H.compacto(alvo)}`, b: `Sobram ${H.compacto(B.rendaMeta - alvo)} por mês no cenário base.` })
            : { a: 'Sem renda-alvo, o relatório não mede o que falta', b: 'Toque em Ajustar e informe a renda mensal que você quer.' },
        depois.length
            ? { a: `${depois.map(l => l.nome).join(', ')} só libera${depois.length > 1 ? 'm' : ''} depois dos ${p.meta}`, b: `Somando, a renda vai a ${H.compacto(B.rendaDepois)} por mês a partir dos ${Math.max(...depois.map(l => l.lib))}.` }
            : { a: `${maior.nome} responde por ${H.pct(maior.naMeta / (B.saldoMeta || 1) * 100)} do saldo na meta`, b: `Contribuição total de hoje: ${H.compacto(B.contribMes)} por mês, em média.` }
    ];
    const leg = `<div class="leg">${sims.map(s => `<span><i style="background:${CORES[s.c]}"></i>${s.nome}</span>`).join('')}</div>`;
    const capa = `<div class="apo">
      <div class="acao-sub"><i>Leitura</i>simulação com os parâmetros desta tela; nada é gravado</div>
      <div class="acao">${H.esc(manchete)}</div>
      ${H.pontosHtml(pts)}
      <div class="kpis">
        ${H.kpi('Saldo hoje', H.compacto(B.saldoHoje), `${H.qtdTxt(B.linhas.filter(l => l.plano).length, 'plano', 'planos')} · ${fmtIdade(B.idade)}`)}
        ${H.kpi(`Saldo aos ${p.meta}`, H.compacto(B.saldoMeta), `cenário base · em ${H.nf(anosAte, 1)} anos`)}
        ${H.kpi('Renda líquida por mês', H.compacto(B.rendaMeta), `dos ${p.meta} aos ${p.fim} · base`)}
        ${alvo > 0 ? H.kpi(B.rendaMeta >= alvo ? 'Sobra para a meta' : 'Falta para a meta', H.compacto(Math.abs(B.rendaMeta - alvo)), `meta ${H.compacto(alvo)}/mês`, B.rendaMeta >= alvo ? 'pos' : 'neg')
                   : H.kpi('Renda-alvo', '—', 'informe em Ajustar')}
      </div>
      <div class="g2">
        ${H.figura(`Aos ${p.meta}, o saldo vai de ${H.compacto(sims[0].sim.saldoMeta)} a ${H.compacto(sims[2].sim.saldoMeta)}`, 'R$ de hoje · saldo por idade · 3 cenários', svgLinhas(sims, H), fonte).replace('</svg>', '</svg>' + leg)}
        ${H.figura(alvo > 0 ? (sims[0].sim.rendaMeta >= alvo ? 'Os 3 cenários cobrem a meta' : sims[2].sim.rendaMeta < alvo ? 'Nenhum cenário chega à meta' : 'A meta depende do rendimento')
                            : 'A renda muda com o rendimento', `R$ de hoje · renda líquida por mês a partir dos ${p.meta}`, svgRenda(sims, alvo, H), fonte)}
      </div></div>`;

    // página 2 — evolução: saldo ano a ano nos 3 cenários
    const anos = sims[1].sim.anos;
    const p2 = `<div class="apo">
      ${H.secao(`O saldo ${B.saldoMeta >= B.saldoHoje ? 'cresce' : 'muda'} ${H.compacto(B.saldoMeta - B.saldoHoje)} até os ${p.meta} no cenário base`, 'R$ de hoje · saldo no aniversário de cada idade · contribuições e rendimento')}
      <div class="tw"><table><thead><tr><th>Idade</th>${sims.map(s => `<th class="n">${s.nome}</th>`).join('')}</tr></thead><tbody>
      ${anos.map((a, k) => `<tr${k === anos.length - 1 ? ' class="tot"' : ''}><td>${k === 0 ? 'Hoje' : fmtIdade(a.idade)}</td>${sims.map(s => `<td class="n">${H.tab(s.sim.anos[k]?.saldo)}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>
      ${H.secao('Renda por mês em cada cenário', `R$ de hoje · líquida de IR · dos ${p.meta} aos ${p.fim}`)}
      <div class="tw"><table><thead><tr><th>Cenário</th><th class="n">Taxa real</th><th class="n">Saldo aos ${p.meta}</th><th class="n">Renda/mês</th>${alvo > 0 ? '<th class="n">% da meta</th>' : ''}</tr></thead><tbody>
      ${sims.map(s => `<tr><td>${s.nome}</td><td class="n">${H.nf(p[s.c], 1)}%</td><td class="n">${H.tab(s.sim.saldoMeta)}</td><td class="n">${H.tab(s.sim.rendaMeta)}</td>${alvo > 0 ? `<td class="n">${H.pct(s.sim.rendaMeta / alvo * 100)}</td>` : ''}</tr>`).join('')}
      </tbody></table></div>
      ${alvo > 0 && aporte > 0 ? `<div class="falta"><b>Para chegar a ${H.compacto(alvo)} por mês no cenário base</b>, aplique ${H.brl(aporte)} por mês até os ${p.meta}, além das contribuições de hoje${n0(p.extra) ? ' e do aporte extra já simulado' : ''}.</div>` : ''}</div>`;

    // página 3 — detalhe por plano (cenário base)
    const linhaPl = l => `<tr><td class="w">${H.esc(l.nome)}</td><td class="n">${H.tab(l.saldo)}</td><td class="n">${H.tab(l.contribMes)}</td><td class="n">${H.nf(l.aa, 1)}%</td><td class="n">${l.lib}</td><td class="n">${H.nf(l.ir, 0)}%</td><td class="n">${H.tab(l.naMeta)}</td><td class="n">${H.tab(l.liquida)}</td></tr>`;
    const p3 = `<div class="apo">
      ${H.secao(`${maior.nome} é o maior plano na meta`, 'Cenário base · R$ de hoje · contribuição média por mês (13º e meses do ano já incluídos)')}
      <table class="tab-l"><colgroup><col><col style="width:13%"><col style="width:11%"><col style="width:8%"><col style="width:8%"><col style="width:6%"><col style="width:14%"><col style="width:12%"></colgroup>
      <thead><tr><th class="w">Plano</th><th class="n">Saldo hoje</th><th class="n">Contrib./mês</th><th class="n">Taxa</th><th class="n">Libera</th><th class="n">IR</th><th class="n">Saldo aos ${p.meta}</th><th class="n">Renda/mês</th></tr></thead><tbody>
      ${B.linhas.map(linhaPl).join('')}
      <tr class="tot"><td>Total</td><td class="n">${H.tab(B.saldoHoje)}</td><td class="n">${H.tab(B.contribMes)}</td><td></td><td></td><td></td><td class="n">${H.tab(B.saldoMeta)}</td><td class="n">${H.tab(B.rendaDepois)}</td></tr>
      </tbody></table>
      <div class="cards">${B.linhas.map(l => `<div class="cd"><div class="l1"><span>${H.esc(l.nome)}</span><span>${H.compacto(l.liquida)}/mês</span></div>
        <div class="l2"><span>hoje ${H.compacto(l.saldo)} · + ${H.compacto(l.contribMes)}/mês</span><span>aos ${p.meta}: ${H.compacto(l.naMeta)}</span></div>
        <div class="l2"><span>taxa ${H.nf(l.aa, 1)}% · IR ${H.nf(l.ir, 0)}%</span><span>libera aos ${l.lib}</span></div></div>`).join('')}
        <div class="cd"><div class="l1"><span>Total</span><span>${H.compacto(B.rendaDepois)}/mês</span></div></div></div>
      ${depois.length ? `<p class="mut">Plano que libera depois dos ${p.meta} cresce sem contribuição até liberar e só entra na renda a partir daí.</p>` : ''}</div>`;

    // página 4 — notas (REL-09)
    const own = (p.planos || []).filter(x => !vazio(x.rend));
    const p4 = `<div class="apo">
      ${H.secao('Notas e premissas', 'O que a simulação considera')}
      <div class="notes" style="border-top:0;margin-top:0;padding-top:0">
        <p><b>Reais de hoje</b>: as taxas são reais (acima da inflação), então saldos e rendas estão no poder de compra de hoje.</p>
        <p><b>Rendimento</b>: cenários de ${p.rCons}%, ${p.rBase}% e ${p.rOtim}% ao ano. ${own.length ? `Com rentabilidade própria informada no Ajustar: ${own.map(x => `${H.esc(x.nome)} ${H.nf(x.rend, 1)}%`).join(', ')} (vale nos 3 cenários).` : 'Nenhum plano com rentabilidade própria informada.'}</p>
        <p><b>Contribuição</b>: fundo de pensão pelo salário = salário de participação × (sua % + adicional + empresa), com o 13º quando marcado; valor fixo = contribuição × meses do ano; FGTS = salário × % da empresa × 13. Contribui até a meta, sem reajuste real.</p>
        <p><b>Renda</b>: valor constante por mês até os ${p.fim}, que zera o saldo nessa idade. IR descontado: regressiva 10%, progressiva 15% (aproximação), a definir 10%, FGTS isento.</p>
        ${n0(p.extra) ? `<p><b>Aporte extra</b>: ${H.brl(p.extra)} por mês até a meta, IR de ${H.nf(p.irExtra, 0)}% na renda.</p>` : ''}
        ${p.inclLivre ? `<p><b>Investimentos livres</b>: ${H.brl(p.livre)} somados, sem novos aportes, IR de ${H.nf(p.irExtra, 0)}%.</p>` : '<p><b>Investimentos livres</b>: fora da conta (ligar em Ajustar).</p>'}
        <p><b>Saldo de hoje</b>: o último valor registrado de cada plano; atualize no lembrete anual "Atualizar valor".</p>
        <p><b>Estimativa</b>: simulação para planejamento, não é promessa de rendimento nem orientação de investimento. Os parâmetros desta tela não ficam gravados.</p>
        <p><b>Origem</b>: fn_relatorio_aposentadoria v${n0(d.versao) || 1} · relatorio-aposentadoria.js ${VERSAO}.</p>
      </div></div>`;

    return {
        cfg,
        linhas3: [`${cfg.nome} · ${nome}`, `Aos ${p.meta}: saldo ${H.compacto(B.saldoMeta)} · renda ${H.compacto(B.rendaMeta)}/mês (base)${alvo > 0 ? ` · meta ${H.compacto(alvo)}` : ''}`, manchete],
        paginas: [[capa, ['Resumo']], [p2, ['Evolução']], [p3, ['Detalhe']], [p4, ['Notas']]]
    };
}

// Painel "Ajustar" (D3, D8 caminho A): tudo editável, a prévia do cenário base muda na hora; Aplicar refaz o relatório.
export function abrirAjuste(d, atual, aoAplicar, H) {
    garantirCss();
    const abrir = window.abrirSheet, fechar = window.fecharSheet;
    if (typeof abrir !== 'function') return;
    const p = JSON.parse(JSON.stringify(atual || parametrosPadrao(d)));
    const padrao = parametrosPadrao(d);
    const f = (k, rot, tipo, val, extra = '') => `<div class="rz-f"><label for="apo-${k}">${H.esc(rot)}</label><input id="apo-${k}" data-k="${k}" type="${tipo}" ${tipo === 'number' ? 'step="any" inputmode="decimal"' : ''} value="${H.esc(val ?? '')}" ${extra}></div>`;
    const planos = p.planos.map((pl, i) => `<div class="rz-apo-pl"><b>${H.esc(pl.nome)}</b><div class="rz-apo-g3">
        <div class="rz-f"><label>Saldo hoje</label><input data-i="${i}" data-c="saldo" type="number" step="any" inputmode="decimal" value="${pl.saldo}"></div>
        <div class="rz-f"><label>Contrib./mês</label><input data-i="${i}" data-c="contrib" type="number" step="any" inputmode="decimal" value="${pl.contrib}"></div>
        <div class="rz-f"><label>Meses/ano</label><input data-i="${i}" data-c="meses" type="number" step="1" inputmode="numeric" value="${pl.meses}"></div>
        <div class="rz-f"><label>Libera aos</label><input data-i="${i}" data-c="lib" type="number" step="1" inputmode="numeric" value="${pl.lib ?? ''}"></div>
        <div class="rz-f"><label>IR (%)</label><input data-i="${i}" data-c="ir" type="number" step="any" inputmode="decimal" value="${pl.ir}"></div>
        <div class="rz-f"><label>Rentab. própria</label><input data-i="${i}" data-c="rend" type="number" step="any" inputmode="decimal" placeholder="cenário" value="${pl.rend ?? ''}"></div>
      </div></div>`).join('');
    const html = `<div class="rz-sh-h"><div style="flex:1;min-width:0"><h3>Ajustar a simulação</h3><span class="rz-sub">Vale só para esta tela · nada é gravado</span></div>
        <button type="button" class="rz-x" aria-label="Fechar" data-apo="x"><svg data-lucide="x"></svg></button></div>
      <div class="rz-sh-b rz-apo-aj">
        <div class="rz-group">Aporte extra por mês até a meta</div>
        <div class="rz-apo-sl"><input type="range" min="0" max="20000" step="250" data-k="extra" value="${n0(p.extra)}"><b data-apo="extraTx"></b></div>
        <div class="rz-group">Pessoa e meta</div>
        <div class="rz-apo-g2">${f('nasc', 'Nascimento', 'date', p.nasc)}${f('meta', 'Idade da meta', 'number', p.meta)}${f('fim', 'Renda até a idade', 'number', p.fim)}${f('alvo', 'Renda-alvo por mês (R$)', 'number', p.alvo ?? '', 'placeholder="ex.: 20000"')}</div>
        <div class="rz-group">Cenários · rentabilidade real % ao ano</div>
        <div class="rz-apo-g3">${f('rCons', 'Conservador', 'number', p.rCons)}${f('rBase', 'Base', 'number', p.rBase)}${f('rOtim', 'Otimista', 'number', p.rOtim)}</div>
        <div class="rz-group">Investimentos livres</div>
        <div class="rz-apo-g2"><div class="rz-f"><label for="apo-inclLivre">Somar na renda</label><select id="apo-inclLivre" data-k="inclLivre"><option value="0"${p.inclLivre ? '' : ' selected'}>Não</option><option value="1"${p.inclLivre ? ' selected' : ''}>Sim</option></select></div>
          ${f('livre', 'Valor hoje (R$)', 'number', p.livre)}${f('irExtra', 'IR do extra e livres (%)', 'number', p.irExtra)}</div>
        <div class="rz-group">Previdência e FGTS · rentab. própria vazia usa o cenário</div>
        ${planos}
      </div>
      <div class="rz-sh-f"><span class="rz-apo-prev" data-apo="prev"></span><button type="button" class="rz-btn rz-btn-2" data-apo="padrao">Padrão</button><button type="button" class="rz-btn rz-btn-1" data-apo="ok">Aplicar</button></div>`;
    const sheet = abrir(html, { empilhar: true });
    if (!sheet) return;
    const ler = () => {
        sheet.querySelectorAll('[data-k]').forEach(el => {
            const k = el.dataset.k, v = el.value;
            if (k === 'nasc') p.nasc = v;
            else if (k === 'inclLivre') p.inclLivre = v === '1';
            else if (k === 'alvo') p.alvo = v === '' ? null : n0(v);
            else p[k] = n0(v);
        });
        sheet.querySelectorAll('[data-i]').forEach(el => {
            const pl = p.planos[Number(el.dataset.i)], c = el.dataset.c, v = el.value;
            pl[c] = c === 'rend' || c === 'lib' ? (v === '' ? null : n0(v)) : n0(v);
        });
    };
    const prev = () => {
        ler();
        sheet.querySelector('[data-apo="extraTx"]').textContent = H.brl(p.extra);
        const s = simular(p, 'rBase');
        sheet.querySelector('[data-apo="prev"]').innerHTML = s ? `Base: <b>${H.esc(H.compacto(s.rendaMeta))}</b>/mês aos ${p.meta}` : 'Informe o nascimento';
    };
    sheet.querySelectorAll('input,select').forEach(el => el.addEventListener('input', prev));
    sheet.querySelector('[data-apo="x"]')?.addEventListener('click', () => fechar());
    sheet.querySelector('[data-apo="ok"]')?.addEventListener('click', () => { ler(); fechar(); aoAplicar(p); });
    sheet.querySelector('[data-apo="padrao"]')?.addEventListener('click', () => { fechar(); aoAplicar(null); });
    prev();
    if (typeof window.rzIcones === 'function') window.rzIcones();
}
