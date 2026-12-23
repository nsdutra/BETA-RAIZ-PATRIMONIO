// ============================================================================
// relatorio-projecao-equilibrio.js — Raiz Patrimônio · relatório "Projeção de equilíbrio" (ramo Investimentos)
// Versão: 1.3.0 · 22/12/2026
//
// v1.3.0 (22/12/2026, sessão 20261222-2205-aposentadoria-p4b-4, demanda 99d623d6; pedido do Nicola 22/12 22:00: "mostrar qual valor mensal
//   poderia zerar o patrimônio… se este valor é bruto e o líquido pós custos… como seria um mês de custos previstos pós aposentadoria…
//   quanto sobraria pra outros gastos") — o número central passa a ser a MENSALIDADE BRUTA FIXA que zera o patrimônio no fim (rendaTotal:
//   tudo o que se tira por mês, já pagando as crianças); página "Virar mensalidade" abre com "Um mês depois da meta": bruta − IR estimado
//   sobre o rendimento = líquida − custo de vida previsto − crianças = sobra para outros gastos, em até 3 momentos (na meta, no pico das
//   crianças, depois das crianças), com barra visual de cada mês; parâmetro novo no Ajustar "IR sobre o rendimento dos investimentos (%)"
//   (padrão 15); KPI e manchete do Resumo usam a mensalidade bruta e a sobra. Versão anterior: 1.2.0
//
// v1.2.0 (22/12/2026, sessão 20261222-2150-aposentadoria-p4b-3, demanda 99d623d6; pedido do Nicola 22/12 21:46: "como é que eu vejo que o
//   FGTS, o meu patrimônio de investimento, mais as minhas aposentadorias, viram mensalidade?") — página nova "Virar mensalidade" logo após
//   o Resumo: (1) quanto cada parte (investimentos livres, cada previdência, FGTS) vale na meta já sem IR e quanto vira por mês se for gasta
//   até o fim; (2) gráfico com dois caminhos — gastando a renda-alvo (o patrimônio cresce, porque só se gasta parte do rendimento) e gastando
//   a renda possível (o patrimônio é consumido até zerar no fim); (3) colunas de cada ano após a meta mostrando quanto da mensalidade vem do
//   rendimento e quanto vem do patrimônio guardado; (4) tabela a cada 5 anos. Versão anterior: 1.1.0
//
// v1.1.0 (22/12/2026, sessão 20261222-2140-aposentadoria-p4b-2, demanda 99d623d6; pedido do Nicola 22/12 21:36: "nos 55 anos parece que eu
//   continuo recebendo salário… incluir um gráfico… o que continua entrando, o que continua saindo") — página nova "Entradas e saídas":
//   colunas ano a ano por tipo (salário e bônus, aluguéis, rendimento dos investimentos; custo de vida, crianças, gastos extras e aportes)
//   com a linha da meta, e o quadro "antes × depois da meta" (média por ano). Resumo diz quando o salário para e do que a família vive
//   depois; o Detalhe abre entradas e saídas por tipo. Versão anterior: 1.0.0
//
// v1.0.0 (22/12/2026, sessão 20261222-2105-aposentadoria-p4b, demanda 99d623d6; PLANO_EXECUCAO_P4B_PROJECAO_EQUILIBRIO_RAIZ v1.0.0, E1–E6 de
//   acordo do Nicola 22/12 21:01; protótipo PROTOTIPO_RELATORIO_PROJECAO_EQUILIBRIO_RAIZ v1.0.2, aprovado 18/12 23:32) — criação. Monta as
//   páginas a partir de fn_relatorio_projecao_equilibrio, dentro da moldura do relatorios-executivos.js, e o painel "Ajustar" (nada é
//   gravado). O motor ano a ano (do protótipo) mora aqui e só aqui: tela e PDF leem o mesmo resultado (REL-02).
// ============================================================================
export const VERSAO = '1.3.0';

const CORES = { c: '#9aa9a2', b: '#1e3a32', o: '#3f8163' };
const CSS = `
.rzrel .page .peq .tw{overflow-x:auto;-webkit-overflow-scrolling:touch}
.rzrel .page .peq td,.rzrel .page .peq th{white-space:nowrap}
.rzrel .page .peq td.w{white-space:normal;min-width:150px}
.rzrel .page .peq tr.meta td{background:#f3f6f4;font-weight:600}
.rzrel .page .peq .leg{display:flex;flex-wrap:wrap;gap:3px 12px;font-size:7.5pt;color:#6f7a76;margin-top:4px}
.rzrel .page .peq .leg i{display:inline-block;width:12px;height:3px;border-radius:2px;margin-right:4px;vertical-align:2px}
.rzrel .page .peq .falta{border:1px solid #ecd9ad;border-left:4px solid #b7791f;background:#fdf7ea;border-radius:8px;padding:9px 12px;margin:12px 0 4px;break-inside:avoid}
.rz-peq-aj .rz-group{margin:14px 0 6px}
.rz-peq-aj .g2{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}
.rz-peq-aj .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 8px}
.rz-peq-aj .rz-f{margin-bottom:10px;min-width:0}
.rz-peq-aj .rz-f label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rz-peq-aj .rz-f input,.rz-peq-aj .rz-f select{box-sizing:border-box;min-width:0;max-width:100%}
.rz-peq-aj .pl{border-top:1px solid var(--line);padding-top:8px;margin-top:4px}
.rz-peq-aj .pl b{display:block;font-size:var(--fs-corpo);margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rz-peq-prev{font-size:var(--fs-sec);color:var(--muted);flex:1;min-width:0;align-self:center}
`;
function garantirCss() {
    if (document.getElementById('rz-relpeq-css')) return;
    const s = document.createElement('style'); s.id = 'rz-relpeq-css'; s.textContent = CSS; document.head.appendChild(s);
}
const n0 = v => Number(v) || 0;
const vazio = v => v === null || v === undefined || v === '';
const primeiro = s => String(s || '').split(' ')[0];
function idadeEm(nasc, ref = new Date()) {
    if (!nasc) return null;
    const d = new Date(String(nasc).slice(0, 10) + 'T12:00:00');
    let a = ref.getFullYear() - d.getFullYear();
    if (ref.getMonth() < d.getMonth() || (ref.getMonth() === d.getMonth() && ref.getDate() < d.getDate())) a--;
    return a;
}

// Parâmetros de partida a partir do banco (E2–E5). Tudo editável no Ajustar.
export function parametrosPadrao(d) {
    const tr = d.trabalho || [];
    const tit = tr.find(t => t.titular) || tr[0] || {};
    const anoT = n0(String(d.pessoa?.nasc || '').slice(0, 4)), anoC = n0(String(d.conjuge?.nasc || '').slice(0, 4));
    const planos = (d.planos || []).map(p => ({
        nome: p.nome + (p.titular === false ? ' · ' + primeiro(p.de) : ''),
        saldo: n0(p.saldo), contrib: n0(p.contrib_mensal), meses: n0(p.contrib_por_ano) || 12,
        caixa: ['fixa', 'livre'].includes(p.fonte_contrib), ir: n0(p.ir_pct), rend: '',
        lib: vazio(p.libera_idade) ? 60 : n0(p.libera_idade) + (p.titular === false && anoT && anoC ? anoC - anoT : 0) }));
    const libs = planos.filter(p => p.lib).map(p => p.lib);
    const kids = (d.filhos || []).filter(k => k.nasc).map(k => ({ nome: primeiro(k.nome), nasc: k.nasc, fim: 22, escola: n0(k.escola_mensal) }));
    const esc = kids.filter(k => k.escola > 0), escMed = esc.length ? esc.reduce((t, k) => t + k.escola, 0) / esc.length : 3500;
    const cv = Math.round(n0(d.custo_vida_mensal)) || 15000;
    return {
        nome: primeiro(d.pessoa?.nome), nasc: String(d.pessoa?.nasc || '').slice(0, 10), meta: libs.filter(x => x <= 70).length ? Math.max(...libs.filter(x => x <= 70)) : 60, fim: 95,
        salBruto: tr.reduce((t, x) => t + n0(x.sal_bruto), 0), salLiq: tr.reduce((t, x) => t + (n0(x.sal_liq) || n0(x.sal_bruto) * 0.7), 0), salCresc: 0,
        bonusSal: n0(tit.bonus_sal), bonusFator: vazio(tit.bonus_fator) ? 100 : n0(tit.bonus_fator), bonusDesc: 27.5,
        cv, alvo: cv, aluguel: Math.round(n0(d.aluguel_mensal)), livre: Math.round(n0(d.livre)),
        rCons: 2, rBase: 4, rOtim: 6, irRend: 15,
        criacao: Math.round(n0(d.filhos_extra_mensal) / Math.max(kids.length, 1)),
        infantil: Math.round(escMed), fundamental: Math.round(escMed), medio: Math.round(escMed * 1.2), faculdade: 6000, facIni: 18, escInfl: 2,
        kids, planos, extras: []
    };
}

function fase(P, ka) { if (ka <= 5) return 'infantil'; if (ka <= 14) return 'fundamental'; if (ka < +P.facIni) return 'medio'; return 'faculdade'; }

// Motor do protótipo v1.0.2: um ano por linha, do ano que vem até a idade final; R$ de hoje; taxas reais.
export function simular(P, r, alvoOverride) {
    if (!P.nasc) return [];
    const hoje = new Date(), by = +P.nasc.slice(0, 4), y0 = hoje.getFullYear() + 1;
    let pool = +P.livre;
    const pl = P.planos.map(p => ({ ...p, bal: +p.saldo, ok: false }));
    const rows = [];
    for (let y = y0; y - by <= +P.fim; y++) {
        const t = y - y0, age = y - by, work = age < +P.meta, fs = Math.pow(1 + P.salCresc / 100, t);
        const marcos = [];
        const salario = work ? P.salLiq * 13 * fs : 0;
        const bonus = work ? P.salBruto * fs * P.bonusSal * (P.bonusFator / 100) * (1 - P.bonusDesc / 100) : 0;
        const alug = P.aluguel * 12;
        let kids = 0;
        P.kids.forEach(k => {
            const ka = y - +String(k.nasc).slice(0, 4); if (ka < 0 || ka > +k.fim) return;
            kids += (+P.criacao + +P[fase(P, ka)]) * 12 * Math.pow(1 + P.escInfl / 100, t);
            if (ka === +P.facIni) marcos.push(k.nome + ' começa a faculdade');
            if (ka === +k.fim) marcos.push('último ano de custo de ' + k.nome);
        });
        // v1.3.0 — alvoOverride {total: W}: após a meta tira-se W por mês fixo, que paga também as crianças
        const vida = work ? +P.cv * 12 : (alvoOverride && typeof alvoOverride === 'object' ? alvoOverride.total * 12 - kids : (alvoOverride ?? +P.alvo) * 12);
        let ext = 0; P.extras.forEach(e => { if (+e.ano === y) { ext += +e.valor; marcos.push(e.desc || 'gasto extra'); } });
        let aportes = 0, liberado = 0, rendPrev = 0;
        pl.forEach(p => {
            if (p.ok) return;
            const rp = vazio(p.rend) ? r : p.rend / 100;
            const c = work ? p.contrib * p.meses * (p.caixa ? 1 : fs) : 0;
            rendPrev += p.bal * rp; p.bal = p.bal * (1 + rp) + c;
            if (work && p.caixa) aportes += c;
            if (age >= +p.lib) { liberado += p.bal * (1 - p.ir / 100); p.bal = 0; p.ok = true; marcos.push(p.nome + ' liberado'); }
        });
        if (age === +P.meta) marcos.unshift('Meta: sem salário a partir deste ano');
        const rendLivre = pool * r;
        const ent = salario + bonus + alug + rendLivre, sai = vida + kids + ext + aportes, saldo = ent - sai;
        pool = pool + saldo + liberado;
        const prev = pl.reduce((s, p) => s + p.bal, 0);
        rows.push({ sb: salario + bonus, outros: ext + aportes, y, age, work, salario, bonus, alug, rendLivre, rendPrev, vida, kids, ext, aportes, ent, sai, saldo, liberado, pool, prev, total: pool + prev, marcos, planBals: pl.map(p => p.bal) });
    }
    return rows;
}
const ruptura = rows => { const x = rows.find(z => z.pool < 0); return x ? x.age : null; };
function rendaTotal(P, r) { let lo = 0, hi = 400000; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; (ruptura(simular(P, r, { total: m })) === null) ? lo = m : hi = m; } return lo; }
const irRendPct = P => vazio(P.irRend) ? 15 : n0(P.irRend);
// v1.3.0 — um mês após a meta, retirando W fixo: bruto − IR estimado = líquido − custo de vida − crianças = sobra
function mesTipico(x, W, P) {
    const ir = Math.max(0, x.rendLivre) * irRendPct(P) / 100 / 12, liq = W - ir, vida = +P.alvo, kids = x.kids / 12;
    return { age: x.age, y: x.y, bruto: W, ir, liq, vida, kids, sobra: liq - vida - kids };
}
function svgMes(meses, H) {
    const W = 820, rowH = 56, L = 150, R = 20, Hh = meses.length * rowH + 30, max = Math.max(...meses.map(m => m.bruto), 1), K = v => (W - L - R) * Math.max(v, 0) / max;
    const PART = [['ir', 'IR estimado', '#9aa5a1'], ['vida', 'Custo de vida', '#c1463a'], ['kids', 'Crianças', '#e08a5a'], ['sobra', 'Sobra', '#3f8163']];
    let s = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Como a mensalidade bruta se divide em um mês">`;
    meses.forEach((m, i) => {
        const y = i * rowH + 8; let x = L;
        s += `<text x="${L - 10}" y="${y + 20}" font-size="12.5" text-anchor="end" fill="#17211e">${H.esc(m.rot)}</text><text x="${L - 10}" y="${y + 36}" font-size="11" text-anchor="end" fill="#6f7a76">${m.y} · ${m.age} anos</text>`;
        PART.forEach(([k, , cor]) => { const w = K(m[k]); if (w <= 0) return; s += `<rect x="${x}" y="${y + 6}" width="${w}" height="28" fill="${cor}"/>`; if (w > 54) s += `<text x="${x + w / 2}" y="${y + 25}" font-size="11" text-anchor="middle" fill="#fff">${H.esc(H.compacto(m[k]))}</text>`; x += w; });
        if (m.sobra < 0) s += `<text x="${x + 6}" y="${y + 25}" font-size="11" fill="#c1463a">falta ${H.esc(H.compacto(-m.sobra))}</text>`;
    });
    s += `<g transform="translate(${L},${Hh - 14})">${PART.map(([, n, c], i) => `<rect x="${i * 150}" y="-9" width="10" height="10" fill="${c}"/><text x="${i * 150 + 15}" y="0" font-size="11" fill="#6f7a76">${n}</text>`).join('')}</g>`;
    return s + '</svg>';
}
function rendaPossivel(P, r) { let lo = 0, hi = 300000; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; (ruptura(simular(P, r, m)) === null) ? lo = m : hi = m; } return lo; }

function eixoY(min, max) {
    const span = max - min || 1, st = Math.pow(10, Math.floor(Math.log10(span / 4)));
    const step = [1, 2, 5, 10].map(k => k * st).find(s => span / s <= 5);
    const a = Math.floor(min / step) * step, b = Math.ceil(max / step) * step, t = [];
    for (let v = a; v <= b + step / 2; v += step) t.push(v);
    return { a, b, t };
}
function svgLinhas(series, metaAge, H, R = 104) {
    const W = 820, Hh = 300, L = 64, T = 14, B = 30;
    const all = series.flatMap(s => s.rows.map(x => x.total));
    const ys = eixoY(Math.min(0, ...all), Math.max(...all));
    const ages = series[0].rows.map(x => x.age), a0 = ages[0], a1 = ages[ages.length - 1];
    const X = a => L + (a - a0) / ((a1 - a0) || 1) * (W - L - R), Y = v => T + (ys.b - v) / (ys.b - ys.a) * (Hh - T - B);
    let s = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Patrimônio financeiro por idade">`;
    ys.t.forEach(v => { s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === 0 ? '#17211e' : '#e6e3da'}" stroke-width="${v === 0 ? 1 : 0.6}"/><text x="${L - 6}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="#6f7a76">${H.esc(H.compacto(v))}</text>`; });
    for (let a = Math.ceil(a0 / 5) * 5; a <= a1; a += 5) s += `<text x="${X(a)}" y="${Hh - 10}" font-size="11" text-anchor="middle" fill="#6f7a76">${a}</text>`;
    s += `<line x1="${X(metaAge)}" x2="${X(metaAge)}" y1="${T}" y2="${Hh - B}" stroke="#6b857a" stroke-dasharray="3 3"/><text x="${X(metaAge) + 4}" y="${T + 10}" font-size="11" fill="#6b857a">meta · ${metaAge} anos</text>`;
    series.forEach(se => {
        const d = se.rows.map((x, i) => (i ? 'L' : 'M') + X(x.age).toFixed(1) + ' ' + Y(x.total).toFixed(1)).join(' ');
        s += `<path d="${d}" fill="none" stroke="${se.cor}" stroke-width="${se.w}" ${se.dash ? 'stroke-dasharray="5 4"' : ''}/>`;
        const last = se.rows[se.rows.length - 1];
        s += `<text x="${W - R + 6}" y="${Y(last.total) + 4}" font-size="11" fill="${se.cor}">${se.nome} ${H.esc(H.compacto(last.total))}</text>`;
    });
    return s + '</svg>';
}
function svgColunas(rows, H) {
    const W = 820, Hh = 240, L = 64, R = 10, T = 12, B = 30;
    const vals = rows.map(x => x.saldo), ys = eixoY(Math.min(0, ...vals), Math.max(0, ...vals));
    const bw = (W - L - R) / rows.length, Y = v => T + (ys.b - v) / (ys.b - ys.a) * (Hh - T - B);
    let s = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Saldo de cada ano">`;
    ys.t.forEach(v => { s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === 0 ? '#17211e' : '#e6e3da'}" stroke-width="${v === 0 ? 1 : 0.6}"/><text x="${L - 6}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="#6f7a76">${H.esc(H.compacto(v))}</text>`; });
    rows.forEach((x, i) => {
        const y1 = Y(Math.max(0, x.saldo)), y2 = Y(Math.min(0, x.saldo));
        s += `<rect x="${L + i * bw + bw * .15}" y="${y1}" width="${bw * .7}" height="${Math.max(0.5, y2 - y1)}" fill="${x.saldo < 0 ? '#c1463a' : '#3f8163'}"/>`;
        if (x.age % 5 === 0) s += `<text x="${L + i * bw + bw / 2}" y="${Hh - 10}" font-size="11" text-anchor="middle" fill="#6f7a76">${x.age}</text>`;
    });
    return s + '</svg>';
}
// v1.1.0 — entradas (para cima) e saídas (para baixo) de cada ano, empilhadas por tipo
const TIPOS_E = [['sb', 'Salário e bônus', '#1e3a32'], ['alug', 'Aluguéis', '#6b857a'], ['rendLivre', 'Rendimento dos investimentos', '#7fb89a']];
const TIPOS_S = [['vida', 'Custo de vida', '#c1463a'], ['kids', 'Crianças', '#e08a5a'], ['outros', 'Gastos extras e aportes', '#b7791f']];
function svgEntradasSaidas(rows, metaAge, H) {
    const W = 820, Hh = 320, L = 70, R = 10, T = 14, B = 30;
    const maxE = Math.max(1, ...rows.map(x => x.sb + x.alug + Math.max(x.rendLivre, 0)));
    const maxS = Math.max(1, ...rows.map(x => x.vida + x.kids + Math.max(x.outros, 0)));
    const ys = eixoY(-maxS, maxE), bw = (W - L - R) / rows.length, Y = v => T + (ys.b - v) / (ys.b - ys.a) * (Hh - T - B);
    let s = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Entradas e saídas de cada ano por tipo">`;
    ys.t.forEach(v => { s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === 0 ? '#17211e' : '#e6e3da'}" stroke-width="${v === 0 ? 1 : 0.6}"/><text x="${L - 6}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="#6f7a76">${H.esc(H.compacto(Math.abs(v)))}</text>`; });
    rows.forEach((x, i) => {
        const x0 = L + i * bw + bw * .12, w = bw * .76;
        let topo = 0;
        TIPOS_E.forEach(([k, , cor]) => { const v = Math.max(x[k], 0); if (v <= 0) return; s += `<rect x="${x0}" y="${Y(topo + v)}" width="${w}" height="${Math.max(0.3, Y(topo) - Y(topo + v))}" fill="${cor}"/>`; topo += v; });
        let fundo = 0;
        TIPOS_S.forEach(([k, , cor]) => { const v = Math.max(x[k], 0); if (v <= 0) return; s += `<rect x="${x0}" y="${Y(fundo)}" width="${w}" height="${Math.max(0.3, Y(fundo - v) - Y(fundo))}" fill="${cor}"/>`; fundo -= v; });
        if (x.liberado > 0) s += `<circle cx="${x0 + w / 2}" cy="${Y(topo) - 8}" r="4" fill="#1e3a32"/>`;
        if (x.age % 5 === 0) s += `<text x="${x0 + w / 2}" y="${Hh - 10}" font-size="11" text-anchor="middle" fill="#6f7a76">${x.age}</text>`;
    });
    const im = rows.findIndex(x => x.age === +metaAge);
    if (im >= 0) { const xm = L + im * bw; s += `<line x1="${xm}" x2="${xm}" y1="${T}" y2="${Hh - B}" stroke="#17211e" stroke-dasharray="4 3"/><text x="${xm + 4}" y="${T + 10}" font-size="11" fill="#17211e">meta · ${metaAge} anos: o salário para</text>`; }
    s += `<text x="${L + 4}" y="${Y(maxE * 0.92)}" font-size="11" fill="#6f7a76">entra ↑</text><text x="${L + 4}" y="${Y(-maxS * 0.92)}" font-size="11" fill="#6f7a76">sai ↓</text>`;
    return s + '</svg>';
}
const legES = () => `<div class="leg">${[...TIPOS_E, ...TIPOS_S].map(([, n, c]) => `<span><i style="background:${c};height:8px"></i>${n}</span>`).join('')}<span><i style="background:#1e3a32;height:8px;width:8px;border-radius:4px"></i>previdência ou FGTS liberado</span></div>`;

// v1.2.0 — anos após a meta gastando a renda possível: de onde vem o dinheiro gasto no ano
function svgMensalidade(rows, H) {
    const W = 820, Hh = 260, L = 70, R = 10, T = 12, B = 30;
    const g = rows.map(x => { const gasto = x.vida + x.kids + Math.max(x.ext, 0); const doAlug = Math.min(x.alug, gasto); const doRend = Math.min(Math.max(x.rendLivre, 0), gasto - doAlug); return { age: x.age, doAlug, doRend, doPat: Math.max(0, gasto - doAlug - doRend) }; });
    const ys = eixoY(0, Math.max(1, ...g.map(x => x.doAlug + x.doRend + x.doPat))), bw = (W - L - R) / g.length, Y = v => T + (ys.b - v) / (ys.b - ys.a) * (Hh - T - B);
    let s = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="De onde vem o dinheiro gasto em cada ano após a meta">`;
    ys.t.forEach(v => { s += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === 0 ? '#17211e' : '#e6e3da'}" stroke-width="${v === 0 ? 1 : 0.6}"/><text x="${L - 6}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="#6f7a76">${H.esc(H.compacto(v))}</text>`; });
    g.forEach((x, i) => {
        const x0 = L + i * bw + bw * .12, w = bw * .76; let base = 0;
        [[x.doAlug, '#6b857a'], [x.doRend, '#7fb89a'], [x.doPat, '#b7791f']].forEach(([v, cor]) => { if (v <= 0) return; s += `<rect x="${x0}" y="${Y(base + v)}" width="${w}" height="${Math.max(0.3, Y(base) - Y(base + v))}" fill="${cor}"/>`; base += v; });
        if (x.age % 5 === 0) s += `<text x="${x0 + w / 2}" y="${Hh - 10}" font-size="11" text-anchor="middle" fill="#6f7a76">${x.age}</text>`;
    });
    return s + '</svg>';
}

function svgBarras(itens, H) {
    const W = 820, rowH = 34, L = 260, R = 120, Hh = itens.length * rowH + 8, max = Math.max(...itens.map(i => i.v), 1);
    let s = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Composição do patrimônio">`;
    itens.forEach((it, i) => {
        const y = i * rowH + 6, w = (W - L - R) * Math.max(it.v, 0) / max;
        s += `<text x="${L - 10}" y="${y + 18}" font-size="12.5" text-anchor="end" fill="#17211e">${H.esc(it.nome)}</text><rect x="${L}" y="${y + 4}" width="${Math.max(1, w)}" height="20" rx="3" fill="${i === 0 ? '#1e3a32' : '#6b857a'}"/><text x="${L + Math.max(1, w) + 6}" y="${y + 18}" font-size="12" fill="#17211e">${H.esc(H.compacto(it.v))}</text>`;
    });
    return s + '</svg>';
}

export function montarProjecao(d, H) {
    garantirCss();
    const P = d.ajuste || parametrosPadrao(d);
    const nome = d.pessoa?.nome || 'Pessoa';
    const cfg = { nome: 'Projeção de equilíbrio', medida: `${nome}${d.conjuge ? ' e ' + primeiro(d.conjuge.nome) : ''} · patrimônio financeiro em R$ de hoje`,
        subtitulo: `situação em ${H.dma(d.situacao_em || new Date().toISOString())} · meta aos ${P.meta} · até os ${P.fim} anos · taxas reais` };
    const fonte = 'Raiz · fn_relatorio_projecao_equilibrio · projeção sobre premissas';
    if (!d.pessoa || !P.nasc) {
        const sem = `<div class="peq"><div class="acao">Falta a data de nascimento de ${H.esc(nome)}</div><p class="mut">Toque em <b>Ajustar</b> e informe o nascimento, ou cadastre na ficha da pessoa no ramo Família.</p></div>`;
        return { cfg, linhas3: [cfg.nome, nome, 'Falta a data de nascimento'], paginas: [[sem, ['Resumo']]] };
    }
    const B = simular(P, P.rBase / 100), C = simular(P, P.rCons / 100), O = simular(P, P.rOtim / 100);
    if (!B.length) return { cfg, linhas3: [cfg.nome, nome, ''], paginas: [['<div class="peq"><div class="acao">Sem anos para simular</div></div>', ['Resumo']]] };
    const rup = { c: ruptura(C), b: ruptura(B), o: ruptura(O) };
    const possivel = rendaPossivel(P, P.rBase / 100);
    // v1.3.0 — mensalidade bruta fixa que zera no fim, e a sobra de um mês típico sem crianças (ou na meta)
    const Wm = rendaTotal(P, P.rBase / 100);
    const M = simular(P, P.rBase / 100, { total: Wm });
    const mDepois = M.filter(x => !x.work);
    const mRef = mDepois.length ? mesTipico(mDepois.find(x => x.kids === 0) || mDepois[0], Wm, P) : null;
    const naMeta = B.find(x => x.age === +P.meta) || B[0];
    const ultTrab = [...B].reverse().find(x => x.work) || B[0];
    const pico = B.reduce((m, x) => x.kids > m.kids ? x : m, B[0]);
    const pior = B.reduce((m, x) => x.saldo < m.saldo ? x : m, B[0]);
    const manchete = rup.b === null
        ? (mRef && mRef.sobra >= 0 ? `No cenário base, dá para tirar ${H.compacto(Wm)}/mês (bruto) dos ${P.meta} aos ${P.fim}; pagos IR, custo de vida e crianças, sobram ${H.compacto(mRef.sobra)}/mês para outros gastos`
                    : `No cenário base, o patrimônio chega aos ${P.fim} anos, mas a folga é pequena`)
        : `No cenário base, o dinheiro acaba aos ${rup.b} anos; para chegar aos ${P.fim}, a renda cabe em ${H.compacto(possivel)}/mês`;
    const cenTxt = (rup.c === null && rup.o === null && rup.b === null) ? `Os três cenários chegam aos ${P.fim} anos.`
        : `Acaba aos: conservador ${rup.c ?? P.fim + '+'} · base ${rup.b ?? P.fim + '+'} · otimista ${rup.o ?? P.fim + '+'}.`;
    const pts = [
        { a: `Ao fim do último ano de trabalho (${ultTrab.age} anos), o patrimônio financeiro soma ${H.compacto(ultTrab.total)}`, b: `${H.compacto(ultTrab.pool)} em investimentos livres e ${H.compacto(ultTrab.prev)} em previdência e FGTS.` },
        { a: pico.kids > 0 ? `O pico de custo das crianças é ${pico.y} (${pico.age} anos), com ${H.compacto(pico.kids)} no ano` : 'Sem custo de crianças na simulação', b: `O pior saldo do ano é ${H.compacto(pior.saldo)}, aos ${pior.age} anos.` },
        { a: rup.b === null ? 'O resultado depende da rentabilidade real' : 'O risco está na rentabilidade e na renda-alvo', b: cenTxt }
    ];
    // v1.1.0 — antes × depois da meta (média por ano, cenário base)
    const antes = B.filter(x => x.work), depois = B.filter(x => !x.work);
    const media = (lst, k) => lst.length ? lst.reduce((t, x) => t + x[k], 0) / lst.length : 0;
    const libTot = B.reduce((t, x) => t + x.liberado, 0), anoLib = B.find(x => x.liberado > 0);
    pts.unshift({ a: `Até os ${+P.meta - 1} anos entra o salário; a partir dos ${P.meta}, ele para`,
        b: `Depois da meta, a família vive do rendimento dos investimentos (${H.compacto(media(depois, 'rendLivre'))}/ano em média)${n0(P.aluguel) ? ' e dos aluguéis' : ''}${libTot > 0 ? `; aos ${anoLib.age}, previdência e FGTS liberam ${H.compacto(libTot)} para os investimentos` : ''}.` });
    pts.length = 3;
    const linhaAD = (nome, k, sinal) => `<tr><td class="w">${nome}</td><td class="n">${sinal}${H.tab(media(antes, k))}</td><td class="n">${sinal}${H.tab(media(depois, k))}</td></tr>`;
    const pES = `<div class="peq">
      ${H.figura(`Aos ${P.meta}, o salário sai e o rendimento dos investimentos passa a sustentar a casa`, 'Cada coluna é um ano · para cima o que entra, para baixo o que sai · cenário base · R$ de hoje', svgEntradasSaidas(B, +P.meta, H), fonte).replace('</svg>', '</svg>' + legES())}
      ${H.secao('Antes e depois da meta', `Média por ano · cenário base · R$ de hoje · antes = até os ${+P.meta - 1}, depois = dos ${P.meta} aos ${P.fim}`)}
      <div class="tw"><table><thead><tr><th class="w">O que entra e o que sai</th><th class="n">Antes da meta</th><th class="n">Depois da meta</th></tr></thead><tbody>
      ${linhaAD('Salário e bônus', 'sb', '+')}${linhaAD('Aluguéis', 'alug', '+')}${linhaAD('Rendimento dos investimentos', 'rendLivre', '+')}
      <tr class="meta"><td>Total que entra</td><td class="n">+${H.tab(media(antes, 'ent'))}</td><td class="n">+${H.tab(media(depois, 'ent'))}</td></tr>
      ${linhaAD('Custo de vida', 'vida', '−')}${linhaAD('Crianças', 'kids', '−')}${linhaAD('Gastos extras e aportes', 'outros', '−')}
      <tr class="meta"><td>Total que sai</td><td class="n">−${H.tab(media(antes, 'sai'))}</td><td class="n">−${H.tab(media(depois, 'sai'))}</td></tr>
      <tr class="meta"><td>Sobra (ou falta) por ano</td><td class="n">${H.tab(media(antes, 'saldo'))}</td><td class="n">${H.tab(media(depois, 'saldo'))}</td></tr>
      </tbody></table></div>
      ${libTot > 0 ? `<p class="mut">Previdência e FGTS não entram como renda do ano: quando liberam (aos ${anoLib.age}), ${H.compacto(libTot)} já sem o IR estimado vão para os investimentos e passam a render.</p>` : ''}</div>`;
    // v1.2.0 — página "Virar mensalidade"; v1.3.0 — W = mensalidade bruta fixa que zera no fim
    const ultM = [...M].reverse().find(x => x.work) || M[0];
    const partes = [{ nome: 'Investimentos livres', v: Math.max(ultM.pool, 0) }, ...P.planos.map((p, i) => ({ nome: p.nome, v: (ultM.planBals[i] || 0) * (1 - n0(p.ir) / 100), lib: +p.lib }))].filter(x => x.v > 0);
    const totPartes = partes.reduce((t, x) => t + x.v, 0) || 1;
    const fimAlvo = B[B.length - 1];
    const seriesM = [{ nome: `${H.compacto(P.alvo)}/mês + crianças: termina com`, rows: B, cor: '#3f8163', w: 2.4 }, { nome: `${H.compacto(Wm)}/mês fixo: termina com`, rows: M, cor: '#b7791f', w: 2.4 }];
    const m0 = mDepois[0], pctRend = m0 ? Math.round(100 * Math.min(1, Math.max(0, m0.rendLivre) / Math.max(1, m0.vida + m0.kids + Math.max(m0.ext, 0)))) : 0, cada5 = mDepois.filter(x => x.age % 5 === 0 || x === mDepois[0] || x === mDepois[mDepois.length - 1]);
    const mm = [];
    if (mDepois.length) {
        mm.push({ ...mesTipico(mDepois[0], Wm, P), rot: 'Na meta' });
        const pk = mDepois.reduce((a, x) => x.kids > a.kids ? x : a, mDepois[0]);
        if (pk.kids > 0 && pk !== mDepois[0]) mm.push({ ...mesTipico(pk, Wm, P), rot: 'Pico das crianças' });
        const sk = mDepois.find(x => x.kids === 0 && x.age > pk.age) || (pk.kids === 0 ? null : null);
        if (sk && sk !== mDepois[0]) mm.push({ ...mesTipico(sk, Wm, P), rot: 'Sem crianças' });
    }
    const linMes = (rot, k, sinal, forte) => `<tr${forte ? ' class="meta"' : ''}><td class="w">${rot}</td>${mm.map(m => `<td class="n">${Math.abs(m[k]) < 0.5 ? '—' : sinal + H.tab(Math.abs(m[k]))}</td>`).join('')}</tr>`;
    const sobraRef = mm[mm.length - 1];
    const pMens = `<div class="peq">
      <div class="acao">Para zerar o patrimônio aos ${P.fim}, dá para tirar ${H.compacto(Wm)} por mês (bruto), todo mês, a partir dos ${P.meta}</div>
      <p class="mut">"Bruto" é tudo o que sai dos investimentos, da previdência e do FGTS${n0(P.aluguel) ? ' (mais os aluguéis)' : ''} no mês. Daí saem o IR estimado sobre o rendimento (${H.nf(irRendPct(P), 1)}%), o custo de vida previsto (${H.compacto(P.alvo)}/mês) e as crianças; o que fica é a sobra para outros gastos.</p>
      ${mm.length ? `${H.figura('Um mês depois da meta: para onde vai a mensalidade', 'Mensalidade bruta dividida em IR, custo de vida, crianças e sobra · cenário base · R$ de hoje', svgMes(mm, H), fonte)}
      <div class="tw"><table><thead><tr><th class="w">Um mês</th>${mm.map(m => `<th class="n">${H.esc(m.rot)}<br><span class="mut">${m.age} anos</span></th>`).join('')}</tr></thead><tbody>
      ${linMes('Mensalidade bruta', 'bruto', '')}${linMes('− IR estimado sobre o rendimento', 'ir', '−')}${linMes('= Mensalidade líquida', 'liq', '', true)}
      ${linMes('− Custo de vida previsto', 'vida', '−')}${linMes('− Crianças (escola, faculdade, criação)', 'kids', '−')}
      <tr class="meta"><td>= Sobra para outros gastos</td>${mm.map(m => `<td class="n">${m.sobra < 0 ? '−' : ''}${H.tab(Math.abs(m.sobra))}</td>`).join('')}</tr>
      </tbody></table></div>` : ''}
      ${H.secao(`De onde vêm os ${H.compacto(Wm)} por mês`, `Valor de cada parte aos ${ultM.age} anos (fim do último ano de trabalho), já sem o IR estimado, e quanto dela vira mensalidade se for gasta até os ${P.fim} · cenário base · R$ de hoje`)}
      <div class="tw"><table><thead><tr><th class="w">Parte do patrimônio</th><th class="n">Vale na meta</th><th class="n">Vira por mês</th></tr></thead><tbody>
      ${partes.map(x => `<tr><td class="w">${H.esc(x.nome)}${x.lib && x.lib > +P.meta ? ` <span class="mut">(libera aos ${x.lib})</span>` : ''}</td><td class="n">${H.tab(x.v)}</td><td class="n">${H.tab(Wm * x.v / totPartes)}</td></tr>`).join('')}
      <tr class="meta"><td>Total</td><td class="n">${H.tab(totPartes)}</td><td class="n">${H.tab(Wm)}</td></tr>
      </tbody></table></div>
      <p class="mut">A mensalidade de cada parte é proporcional ao que ela vale na meta e já inclui o rendimento que o dinheiro continua dando enquanto é gasto${n0(P.aluguel) ? '; os aluguéis somam por fora' : ''}.</p>
      ${H.figura(`Gastando só o custo de vida e as crianças, o patrimônio cresce; tirando ${H.compacto(Wm)}/mês, ele acaba aos ${P.fim}`, 'Patrimônio financeiro por idade nos dois jeitos de gastar · cenário base · R$ de hoje', svgLinhas(seriesM, +P.meta, H, 250), fonte).replace('</svg>', '</svg>' + `<div class="leg">${seriesM.map(x => `<span><i style="background:${x.cor}"></i>Gastando ${x.nome.replace(': termina com', '')}</span>`).join('')}</div>`)}
      <p class="mut">Gastando ${H.compacto(P.alvo)}/mês mais as crianças, você usa só parte do que os investimentos rendem; o resto volta a ser investido, e o patrimônio chega aos ${P.fim} com ${H.compacto(fimAlvo.total)}. A sobra mostrada acima é exatamente esse dinheiro que poderia ser gasto.</p>
      ${H.figura(`Tirando ${H.compacto(Wm)}/mês: no começo ${pctRend}% do gasto vem do rendimento; com o tempo, cada vez mais do patrimônio guardado`, 'Total tirado em cada ano após a meta e de onde ele sai · R$ de hoje', svgMensalidade(mDepois, H), fonte).replace('</svg>', '</svg>' + `<div class="leg"><span><i style="background:#7fb89a;height:8px"></i>Rendimento do ano</span><span><i style="background:#b7791f;height:8px"></i>Patrimônio guardado</span>${n0(P.aluguel) ? '<span><i style="background:#6b857a;height:8px"></i>Aluguéis</span>' : ''}</div>`)}
      ${H.secao(`Tirando ${H.compacto(Wm)}/mês`, 'A cada 5 anos · R$ de hoje')}
      <div class="tw"><table><thead><tr><th>Idade</th><th class="n">Tirado no ano</th><th class="n">Rendimento</th><th class="n">Tirado do patrimônio</th><th class="n">Patrimônio no fim do ano</th></tr></thead><tbody>
      ${cada5.map(x => { const gasto = x.vida + x.kids + Math.max(x.ext, 0); return `<tr><td>${x.age}</td><td class="n">${H.tab(gasto)}</td><td class="n">${H.tab(x.rendLivre)}</td><td class="n">${H.tab(Math.max(0, gasto - x.rendLivre - x.alug))}</td><td class="n">${H.tab(x.total)}</td></tr>`; }).join('')}
      </tbody></table></div></div>`;
    const series = [{ nome: 'Conservador', rows: C, cor: CORES.c, w: 1.4, dash: true }, { nome: 'Base', rows: B, cor: CORES.b, w: 2.4 }, { nome: 'Otimista', rows: O, cor: CORES.o, w: 1.4, dash: true }];
    const leg = `<div class="leg">${series.map(s => `<span><i style="background:${s.cor}"></i>${s.nome}</span>`).join('')}</div>`;
    const capa = `<div class="peq">
      <div class="acao-sub"><i>Leitura</i>projeção com os parâmetros desta tela; nada é gravado</div>
      <div class="acao">${H.esc(manchete)}</div>
      ${H.pontosHtml(pts)}
      <div class="kpis">
        ${H.kpi('Patrimônio na meta', H.compacto(naMeta.total), `aos ${P.meta}, cenário base`)}
        ${H.kpi('Sustenta até', rup.b === null ? P.fim + '+ anos' : rup.b + ' anos', `com renda de ${H.compacto(P.alvo)}/mês`, rup.b === null ? 'pos' : 'neg')}
        ${H.kpi(`Mensalidade que zera aos ${P.fim}`, H.compacto(Wm), mRef ? `bruta · sobram ${H.compacto(mRef.sobra)}/mês após custos` : 'bruta', mRef && mRef.sobra >= 0 ? 'pos' : 'neg')}
        ${H.kpi('Hoje', H.compacto(n0(P.livre) + P.planos.reduce((t, p) => t + n0(p.saldo), 0)), `${idadeEm(P.nasc)} anos · livres + previdência`)}
      </div>
      ${H.figura(manchete.split(';')[0], 'Patrimônio financeiro por idade · três cenários de rentabilidade real · R$ de hoje', svgLinhas(series, +P.meta, H), fonte).replace('</svg>', '</svg>' + leg)}
      ${n0(d.custo_vida_meses) < 6 ? `<div class="falta"><b>Custo de vida de ${H.compacto(P.cv)}/mês</b> vem de ${H.qtdTxt(n0(d.custo_vida_meses), 'mês', 'meses')} com dados no Raiz; confira em Ajustar.</div>` : ''}</div>`;

    const marcos5 = B.filter(x => x.age % 5 === 0 || x.age === +P.meta || x === B[0] || x === B[B.length - 1]);
    const p2 = `<div class="peq">
      ${H.figura(pior.saldo < 0 ? `O ano mais apertado é aos ${pior.age}, com ${H.compacto(pior.saldo)}` : 'Todos os anos fecham no positivo', 'Entradas menos saídas de cada ano · cenário base · R$ de hoje', svgColunas(B, H), fonte)}
      ${H.secao('Patrimônio por idade', 'Cenário base · livres + previdência e FGTS')}
      <div class="tw"><table><thead><tr><th>Idade</th><th>Ano</th><th class="n">Conservador</th><th class="n">Base</th><th class="n">Otimista</th></tr></thead><tbody>
      ${marcos5.map(x => { const i = B.indexOf(x); return `<tr${x.age === +P.meta ? ' class="meta"' : ''}><td>${x.age}</td><td>${x.y}</td><td class="n">${H.tab(C[i]?.total)}</td><td class="n">${H.tab(x.total)}</td><td class="n">${H.tab(O[i]?.total)}</td></tr>`; }).join('')}
      </tbody></table></div></div>`;

    const comp = [{ nome: 'Investimentos livres', v: naMeta.pool }, ...P.planos.map((p, i) => ({ nome: p.nome, v: naMeta.planBals[i] || 0 }))];
    const lib = P.planos.map(p => `<tr><td class="w">${H.esc(p.nome)}</td><td class="n">${H.tab(p.saldo)}</td><td class="n">${H.tab(p.contrib)}</td><td class="n">${p.meses}</td><td>${p.caixa ? 'sim' : 'não'}</td><td class="n">${p.lib}</td><td class="n">${H.nf(p.ir, 0)}%</td></tr>`).join('');
    const p3 = `<div class="peq">
      ${H.figura(`Aos ${P.meta}, ${comp.sort((a, b) => b.v - a.v)[0].nome} é a maior parte`, 'Composição do patrimônio na meta · cenário base · R$ de hoje', svgBarras(comp, H), fonte)}
      ${H.secao('Previdência e FGTS na simulação', 'Contribuição por mês, meses por ano, se sai do caixa e idade (do titular) em que libera')}
      <div class="tw"><table><thead><tr><th class="w">Plano</th><th class="n">Saldo hoje</th><th class="n">Contrib./mês</th><th class="n">Meses</th><th>Sai do caixa</th><th class="n">Libera</th><th class="n">IR</th></tr></thead><tbody>${lib}</tbody></table></div></div>`;

    const det = `<div class="peq">
      ${H.secao('Ano a ano', 'Cenário base · R$ de hoje · patrimônio = investimentos livres + previdência + FGTS')}
      <div class="tw"><table><thead><tr><th>Ano</th><th>Idade</th><th class="n">Salário e bônus</th><th class="n">Aluguéis</th><th class="n">Rendimento</th><th class="n">Custo de vida</th><th class="n">Crianças</th><th class="n">Extras e aportes</th><th class="n">Saldo do ano</th><th class="n">Liberado</th><th class="n">Patrimônio</th><th class="w">Marcos</th></tr></thead><tbody>
      ${B.map(x => `<tr${x.age === +P.meta ? ' class="meta"' : ''}><td>${x.y}</td><td>${x.age}</td><td class="n">${x.sb ? H.tab(x.sb) : '—'}</td><td class="n">${x.alug ? H.tab(x.alug) : '—'}</td><td class="n">${H.tab(x.rendLivre)}</td><td class="n">${H.tab(x.vida)}</td><td class="n">${x.kids ? H.tab(x.kids) : '—'}</td><td class="n">${x.outros ? H.tab(x.outros) : '—'}</td><td class="n">${H.tab(x.saldo)}</td><td class="n">${x.liberado ? H.tab(x.liberado) : ''}</td><td class="n">${H.tab(x.total)}</td><td class="w">${H.esc(x.marcos.join(' · '))}</td></tr>`).join('')}
      </tbody></table></div></div>`;

    const notas = `<div class="peq">
      ${H.secao('Notas e premissas', 'O que a projeção considera')}
      <div class="notes" style="border-top:0;margin-top:0;padding-top:0">
        <p><b>Reais de hoje</b>: rentabilidade e crescimento são reais (acima da inflação). O custo escolar tem inflação extra de ${H.nf(P.escInfl, 1)}% ao ano.</p>
        <p><b>Família</b>: rendas, previdência e investimentos ${d.conjuge ? `de ${H.esc(primeiro(nome))} e ${H.esc(primeiro(d.conjuge.nome))} ` : ''}num fluxo só; as idades são as do titular. O salário de todos para na meta do titular (ajuste em Ajustar).</p>
        <p><b>Salário</b>: líquido do último holerite × 13 por ano enquanto trabalha. <b>Bônus</b>: ${H.nf(P.bonusSal, 1)} salários × ${H.nf(P.bonusFator, 0)}% de resultado, menos ${H.nf(P.bonusDesc, 1)}% de desconto.</p>
        <p><b>Custo de vida</b>: até a meta, ${H.brl(P.cv)}/mês (média das saídas pessoais de ${H.qtdTxt(n0(d.custo_vida_meses), 'mês', 'meses')} com dados, sem escola, filhos e holerite); depois da meta, a renda-alvo de ${H.brl(P.alvo)}/mês.</p>
        <p><b>Mensalidade que zera</b>: valor fixo por mês, a partir da meta, que deixa o patrimônio em zero aos ${P.fim} no cenário base. É <b>bruta</b>: dela saem o IR estimado (${H.nf(irRendPct(P), 1)}% sobre o rendimento do ano dos investimentos, simplificado — o IR real incide sobre o ganho nominal e depende do produto), o custo de vida previsto e as crianças; o que fica é a sobra para outros gastos. Previdência e FGTS já entram sem o IR deles.</p>
        <p><b>Crianças</b>: por fase — infantil até 5 anos, fundamental de 6 a 14, médio de 15 a 17, faculdade dos ${P.facIni} até o fim do custo de cada uma — mais ${H.brl(P.criacao)}/mês de criação.</p>
        <p><b>Previdência e FGTS</b>: crescem com as contribuições enquanto há trabalho e são liberados na idade informada, já sem o IR estimado; a partir daí entram nos investimentos livres. Contribuição que "sai do caixa" conta como saída. FGTS depende de condição legal para o saque.</p>
        <p><b>Imóveis</b>: entram só pelos aluguéis (${H.brl(P.aluguel)}/mês); uma venda prevista entra como gasto extra negativo.</p>
        <p><b>Estimativa</b>: projeção sobre premissas, não é recomendação de investimento. Os parâmetros desta tela não ficam gravados.</p>
        <p><b>Origem</b>: fn_relatorio_projecao_equilibrio v${n0(d.versao) || 1} · relatorio-projecao-equilibrio.js ${VERSAO}.</p>
      </div></div>`;
    return {
        cfg,
        linhas3: [`${cfg.nome} · ${nome}`, `Meta aos ${P.meta}: ${H.compacto(naMeta.total)} · sustenta até ${rup.b === null ? P.fim + '+' : rup.b} anos (base)`, manchete],
        paginas: [[capa, ['Resumo']], [pMens, ['Virar mensalidade']], [pES, ['Entradas e saídas']], [p2, ['Evolução']], [p3, ['Composição']], [det, ['Detalhe']], [notas, ['Notas']]]
    };
}

// Painel "Ajustar": tudo editável; a prévia do cenário base muda na hora; Aplicar refaz o relatório. Nada é gravado.
export function abrirAjuste(d, atual, aoAplicar, H) {
    garantirCss();
    const abrir = window.abrirSheet, fechar = window.fecharSheet;
    if (typeof abrir !== 'function') return;
    const P = JSON.parse(JSON.stringify(atual || parametrosPadrao(d)));
    const f = (k, rot, tipo = 'number') => `<div class="rz-f"><label for="peq-${k}">${H.esc(rot)}</label><input id="peq-${k}" data-k="${k}" type="${tipo}" ${tipo === 'number' ? 'step="any" inputmode="decimal"' : ''} value="${H.esc(P[k] ?? '')}"></div>`;
    const planos = () => P.planos.map((pl, i) => `<div class="pl"><b>${H.esc(pl.nome)}</b><div class="g3">
        <div class="rz-f"><label>Saldo hoje</label><input data-l="planos" data-i="${i}" data-c="saldo" type="number" step="any" value="${pl.saldo}"></div>
        <div class="rz-f"><label>Contrib./mês</label><input data-l="planos" data-i="${i}" data-c="contrib" type="number" step="any" value="${pl.contrib}"></div>
        <div class="rz-f"><label>Libera aos</label><input data-l="planos" data-i="${i}" data-c="lib" type="number" step="1" value="${pl.lib}"></div>
        <div class="rz-f"><label>IR (%)</label><input data-l="planos" data-i="${i}" data-c="ir" type="number" step="any" value="${pl.ir}"></div>
        <div class="rz-f"><label>Rentab. própria</label><input data-l="planos" data-i="${i}" data-c="rend" type="number" step="any" placeholder="cenário" value="${pl.rend ?? ''}"></div>
        <div class="rz-f"><label>Sai do caixa</label><select data-l="planos" data-i="${i}" data-c="caixa"><option value="0"${pl.caixa ? '' : ' selected'}>Não</option><option value="1"${pl.caixa ? ' selected' : ''}>Sim</option></select></div>
      </div></div>`).join('');
    const extras = () => P.extras.map((e, i) => `<div class="g3">
        <div class="rz-f"><label>Ano</label><input data-l="extras" data-i="${i}" data-c="ano" type="number" step="1" value="${e.ano}"></div>
        <div class="rz-f"><label>Descrição</label><input data-l="extras" data-i="${i}" data-c="desc" type="text" value="${H.esc(e.desc)}"></div>
        <div class="rz-f"><label>Valor (− = entra)</label><input data-l="extras" data-i="${i}" data-c="valor" type="number" step="any" value="${e.valor}"></div></div>`).join('');
    const corpo = () => `
        <div class="rz-group">Pessoa e meta</div>
        <div class="g2">${f('nasc', 'Nascimento', 'date')}${f('meta', 'Idade da meta')}${f('fim', 'Simular até a idade')}${f('alvo', 'Custo de vida após a meta (R$/mês)')}</div>
        <div class="rz-group">Trabalho (família)</div>
        <div class="g2">${f('salLiq', 'Salário líquido (R$/mês)')}${f('salBruto', 'Salário bruto (R$/mês)')}${f('bonusSal', 'Bônus: salários por ano')}${f('bonusFator', 'Fator de resultado (%)')}${f('bonusDesc', 'Desconto do bônus (%)')}${f('salCresc', 'Crescimento real (% a.a.)')}</div>
        <div class="rz-group">Vida e investimentos</div>
        <div class="g2">${f('cv', 'Custo de vida até a meta (R$/mês)')}${f('aluguel', 'Aluguéis líquidos (R$/mês)')}${f('livre', 'Investimentos livres hoje (R$)')}${f('irRend', 'IR sobre o rendimento dos investimentos (%)')}</div>
        <div class="rz-group">Cenários · rentabilidade real % ao ano</div>
        <div class="g3">${f('rCons', 'Conservador')}${f('rBase', 'Base')}${f('rOtim', 'Otimista')}</div>
        <div class="rz-group">Crianças · custo mensal por fase (R$ de hoje)</div>
        <div class="g3">${f('criacao', 'Criação')}${f('infantil', 'Infantil (até 5)')}${f('fundamental', 'Fundamental')}${f('medio', 'Médio')}${f('faculdade', 'Faculdade')}${f('facIni', 'Faculdade a partir de')}${f('escInfl', 'Inflação escolar extra (%)')}</div>
        <div class="rz-group">Gastos extras <button type="button" class="rz-btn rz-btn-2" data-peq="addx" style="margin-left:8px">+ Gasto extra</button></div>
        ${extras()}
        <div class="rz-group">Previdência e FGTS · rentab. própria vazia usa o cenário</div>
        ${planos()}`;
    const html = `<div class="rz-sh-h"><div style="flex:1;min-width:0"><h3>Ajustar a projeção</h3><span class="rz-sub">Vale só para esta tela · nada é gravado</span></div>
        <button type="button" class="rz-x" aria-label="Fechar" data-peq="x"><svg data-lucide="x"></svg></button></div>
      <div class="rz-sh-b rz-peq-aj" data-peq="corpo">${corpo()}</div>
      <div class="rz-sh-f"><span class="rz-peq-prev" data-peq="prev"></span><button type="button" class="rz-btn rz-btn-2" data-peq="padrao">Padrão</button><button type="button" class="rz-btn rz-btn-1" data-peq="ok">Aplicar</button></div>`;
    const sheet = abrir(html, { empilhar: true });
    if (!sheet) return;
    const ler = () => {
        sheet.querySelectorAll('[data-k]').forEach(el => { P[el.dataset.k] = el.type === 'number' ? n0(el.value) : el.value; });
        sheet.querySelectorAll('[data-l]').forEach(el => {
            const it = P[el.dataset.l][Number(el.dataset.i)], c = el.dataset.c, v = el.value;
            it[c] = el.tagName === 'SELECT' ? v === '1' : el.type === 'number' ? (c === 'rend' && v === '' ? '' : n0(v)) : v;
        });
    };
    const prev = () => {
        ler();
        const B = simular(P, P.rBase / 100), r = ruptura(B);
        sheet.querySelector('[data-peq="prev"]').innerHTML = !B.length ? 'Informe o nascimento' : `Base: <b>${r === null ? 'chega aos ' + P.fim : 'acaba aos ' + r}</b>`;
    };
    const ligar = () => {
        sheet.querySelectorAll('input,select').forEach(el => el.addEventListener('input', prev));
        sheet.querySelector('[data-peq="addx"]')?.addEventListener('click', () => {
            ler(); P.extras.push({ ano: new Date().getFullYear() + 3, desc: 'Gasto extra', valor: 100000 });
            sheet.querySelector('[data-peq="corpo"]').innerHTML = corpo(); ligar(); prev();
        });
    };
    ligar();
    sheet.querySelector('[data-peq="x"]')?.addEventListener('click', () => fechar());
    sheet.querySelector('[data-peq="ok"]')?.addEventListener('click', () => { ler(); fechar(); aoAplicar(P); });
    sheet.querySelector('[data-peq="padrao"]')?.addEventListener('click', () => { fechar(); aoAplicar(null); });
    prev();
    if (typeof window.rzIcones === 'function') window.rzIcones();
}
