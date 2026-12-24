// ============================================================================
// relatorio-informe-ir.js — Raiz Patrimônio · relatório "Informe para o IR" (Relatórios › Geral › Fiscal)
// Versão: 1.3.0 · 24/12/2026
//
// v1.3.0 (24/12/2026, sessão 20261224-1245-aposentadoria-p5-4, demanda 99d623d6; PLANO_EXECUCAO_P5_4_INFORME_EMPRESA_E_DEPENDENTES_RAIZ v1.0.0
//   F4 e F5, de acordo do Nicola 24/12 12:41) — página "Comparativo" (fn_ir_comparativo): imposto da família em três jeitos de declarar
//   (separadas com os filhos com um ou com o outro, e conjunta), cada um no melhor modelo, com o mais barato em destaque. Notas explicam os
//   dependentes marcados por ano (botão Dependentes) e a declaração conjunta. Versão anterior: 1.2.0
//
// v1.2.0 (24/12/2026, sessão 20261224-1245-aposentadoria-p5-4, demanda 99d623d6; PLANO_EXECUCAO_P5_4_INFORME_EMPRESA_E_DEPENDENTES_RAIZ v1.0.0
//   F1, de acordo do Nicola 24/12 12:41) — exporta fichaHtml e garantirCssIr para o Informe fiscal da empresa (relatorio-informe-empresa.js)
//   usar a mesma ficha; sem pessoa com ficha, a mensagem explica o que cadastrar e aponta o Informe da empresa (escolha "De quem").
//   Versão anterior: 1.1.0
//
// v1.1.0 (22/12/2026, sessão 20261222-2105-aposentadoria-p4b, demanda 99d623d6; PLANO_EXECUCAO_P5_3_REVISAO_IR_2027_RAIZ v1.0.0 F4, de acordo do
//   Nicola 22/12 21:01) — enquanto o mapa de códigos for de um exercício anterior ao da declaração, o Resumo avisa "códigos do programa de
//   <ano> — confira". Versão anterior: 1.0.0
//
// v1.0.0 (22/12/2026, sessão 20261222-2025-aposentadoria-p5-2, demanda 99d623d6; PLANO_EXECUCAO_P5_INFORME_IR_RAIZ v1.1.0, D1–D6 de acordo
//   do Nicola 20/12 23:08, "Pode fazer" 22/12 20:22) — criação. Monta as páginas a partir de fn_relatorio_informe_ir, dentro da moldura
//   do relatorios-executivos.js (cabeçalho, rodapé, PDF e Compartilhar vêm de lá). Uma seção por ficha do programa da Receita, na ordem
//   das fichas; cada linha com os campos para digitar e, em âmbar, o que falta cadastrar no Raiz. Não calcula imposto devido.
// ============================================================================
export const VERSAO = '1.3.0';

const CSS = `
.rzrel .page .irx .tw{overflow-x:auto;-webkit-overflow-scrolling:touch}
.rzrel .page .irx td,.rzrel .page .irx th{white-space:nowrap}
.rzrel .page .irx td.w{white-space:normal;overflow-wrap:break-word;min-width:140px}
.rzrel .page .irx tr.fl td{border-top:0;padding-top:0;color:#8a5a12;font-size:.86em;white-space:normal}
.rzrel .page .irx .falta{border:1px solid #ecd9ad;border-left:4px solid #b7791f;background:#fdf7ea;border-radius:8px;padding:9px 12px;margin:12px 0 4px;break-inside:avoid}
.rzrel .page .irx .falta b{color:#8a5a12}
.rzrel .page .irx .falta li{margin:2px 0}
.rzrel .page .irx .ficha{break-inside:avoid;margin-bottom:14px}
.rzrel .page .irx .vz{color:#6f7a76;font-size:.92em;padding:4px 0 8px}
`;
export function garantirCssIr() {
    if (document.getElementById('rz-relir-css')) return;
    const s = document.createElement('style'); s.id = 'rz-relir-css'; s.textContent = CSS; document.head.appendChild(s);
}
const n0 = v => Number(v) || 0;
const ehData = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

function celula(v, H, larga) {
    if (v === null || v === undefined || v === '') return `<td${larga ? ' class="w"' : ''}>—</td>`;
    if (typeof v === 'number') return `<td class="n">${H.tab(v)}</td>`;
    if (ehData(v)) return `<td>${H.dma(v)}</td>`;
    return `<td${larga ? ' class="w"' : ''}>${H.esc(v)}</td>`;
}

export function fichaHtml(s, H, d) {
    const cab = s.cab || [];
    const larga = cab.findIndex(c => /^(Discrimina|Fonte|Prestador|Nome|Tipo)/.test(c));
    const linhas = s.linhas || [];
    let nota = s.nota || '';
    if (s.n === 8 && n0(s.reembolsado) > 0) nota += ` Reembolsos de saúde recebidos no ano: ${H.brl(s.reembolsado)} — informe como parcela não dedutível no pagamento reembolsado.`;
    const corpo = linhas.length
        ? `<div class="tw"><table><thead><tr>${cab.map((c, i) => `<th${i > 0 && linhas.some(l => typeof (l.c || [])[i] === 'number') ? ' class="n"' : ''}>${H.esc(c)}</th>`).join('')}</tr></thead><tbody>
            ${linhas.map(l => `<tr>${(l.c || []).map((v, i) => celula(v, H, i === larga)).join('')}</tr>${l.falta ? `<tr class="fl"><td colspan="${cab.length}">Falta: ${H.esc(l.falta)}</td></tr>` : ''}`).join('')}
           </tbody></table></div>`
        : `<div class="vz">Nada no Raiz em ${d.ano} para esta ficha.</div>`;
    return `<div class="ficha">${H.secao(`${s.n}. ${s.titulo}`, s.sub || '')}${corpo}${nota ? `<p class="mut">${H.esc(nota)}</p>` : ''}</div>`;
}

// v1.3.0 — Comparativo: separadas (filhos com um ou com o outro) × conjunta
function comparativoHtml(d, H) {
    const c = d.comparativo;
    if (!c || !c.aplicavel || !(c.declaracoes || []).length) return null;
    const nomeC = { A: `Separadas · filhos com ${c.titular}`, B: `Separadas · filhos com ${c.conjuge}`, C: `Conjunta · ${c.conjuge} como dependente de ${c.titular}` };
    const tot = c.totais || [];
    const melhor = tot.find(t => t.cenario === c.melhor) || tot[0];
    const pior = tot.reduce((a, t) => (n0(t.devido) > n0(a.devido) ? t : a), tot[0]);
    const dif = n0(pior.devido) - n0(melhor.devido);
    const meses = n0(c.meses_com_rendimento);
    const incompleto = meses < 12;
    const manchete = incompleto ? `Ano incompleto no Raiz: só ${H.qtdTxt(meses, 'mês', 'meses')} de holerite em ${d.ano}; o comparativo ainda não vale`
        : dif > 0.5 ? `${nomeC[melhor.cenario]}: ${H.compacto(dif)} a menos de imposto que o jeito mais caro` : 'Os três jeitos de declarar dão o mesmo imposto';
    const linha = x => {
        const ded = n0(x.inss) + n0(x.previdencia) + n0(x.deducao_dependentes) + n0(x.saude) + n0(x.instrucao);
        return `<tr><td class="w">${H.esc(x.quem)}</td><td class="n">${x.dependentes}</td><td class="n">${H.tab(x.rendimentos)}</td><td class="n">${H.tab(ded)}</td><td>${x.modelo === 'simplificado' ? 'Simplificado' : 'Completo'}</td><td class="n">${H.tab(x.devido)}</td><td class="n">${H.tab(x.retido)}</td><td class="n">${n0(x.saldo) > 0 ? 'pagar ' : n0(x.saldo) < 0 ? 'restituir ' : ''}${H.tab(Math.abs(n0(x.saldo)))}</td></tr>`;
    };
    const blocos = ['A', 'B', 'C'].map(k => {
        const ds = c.declaracoes.filter(x => x.cenario === k), t = tot.find(x => x.cenario === k) || {};
        return `<div class="ficha">${H.secao(`${k === c.melhor ? '★ ' : ''}${H.esc(nomeC[k])}`, `Imposto da família ${H.compacto(t.devido)} · ${n0(t.saldo) >= 0 ? 'a pagar' : 'a restituir'} ${H.compacto(Math.abs(n0(t.saldo)))}`)}
          <div class="tw"><table><thead><tr><th class="w">Declaração de</th><th class="n">Dependentes</th><th class="n">Rendimentos</th><th class="n">Deduções</th><th>Modelo</th><th class="n">Imposto devido</th><th class="n">IR retido</th><th class="n">Ajuste</th></tr></thead>
          <tbody>${ds.map(linha).join('')}</tbody></table></div></div>`;
    }).join('');
    const par = c.parametros || {};
    return [`<div class="irx">
      ${H.secao('Comparativo: separadas ou conjunta', `Estimativa do imposto da família em ${d.ano}, com o melhor modelo (completo ou simplificado) em cada declaração`)}
      <div class="acao">${H.esc(manchete)}</div>
      <div class="kpis">${tot.map(t => H.kpi(t.cenario === 'C' ? 'Conjunta' : t.cenario === 'A' ? `Separadas · filhos com ${String(c.titular).split(' ')[0]}` : `Separadas · filhos com ${String(c.conjuge).split(' ')[0]}`, H.compacto(t.devido), 'imposto da família', t.cenario === c.melhor ? 'pos' : '')).join('')}</div>
      ${incompleto ? `<div class="falta"><b>Rendimentos de ${H.qtdTxt(meses, 'mês', 'meses')} de ${d.ano}</b> — com o ano incompleto, o imposto sai baixo e o IR retido parece todo a restituir. Lance os holerites que faltam para o comparativo valer.</div>` : ''}
      ${c.conjuge_sem_rendimento ? `<div class="falta"><b>${H.esc(c.conjuge)} sem rendimentos no Raiz</b> — se houver renda fora do Raiz, o comparativo não vale até ela ser lançada.</div>` : ''}
      ${blocos}
      <p class="mut">Deduções: INSS, previdência complementar (até ${H.nf(n0(par.previdencia_pct) * 100, 0)}% da renda), dependentes (${H.tab(par.dependente)} cada), saúde (menos o reembolsado) e instrução (até ${H.tab(par.educacao)} por pessoa). Simplificado: 20% da renda, até ${H.tab(par.simplificado_limite)}. Inclui a redução da Lei 15.270/2025. 13º e PLR têm tributação própria e ficam fora. É estimativa: o valor final é o do programa da Receita.</p>
    </div>`, ['Comparativo']];
}

export function montarInformeIr(d, H) {
    garantirCssIr();
    const nome = d.pessoa?.nome || 'Pessoa';
    const cfg = { nome: 'Informe para o IR', medida: `${nome} · ano-calendário ${d.ano} · declaração ${d.exercicio}`,
        subtitulo: `roteiro de digitação na ordem das fichas do programa · regime de caixa` };
    const secoes = d.secoes || [];
    if (!d.pessoa) {
        const vaz = `<div class="irx"><div class="acao">O Informe para o IR de pessoa física precisa de uma pessoa com ficha no ramo Família</div>
          <p class="mut">Cadastre a pessoa como vida no ramo Família, ligada ao cadastro da pessoa, e abra o relatório de novo. Para a empresa, toque em <b>De quem › A empresa</b>: o Informe fiscal da empresa aparece quando o cadastro tem CNPJ.</p></div>`;
        return { cfg, linhas3: [cfg.nome, 'Sem pessoa', ''], paginas: [[vaz, ['Resumo']]] };
    }
    const S = n => secoes.find(s => s.n === n) || { linhas: [] };
    const col = (n, i) => (S(n).linhas || []).reduce((t, l) => t + n0((l.c || [])[i]), 0);
    const rendPj = col(3, 2), irrf = col(3, 4) + col(3, 6);
    const pagos = col(8, 4), bensAno = col(10, 4);
    const faltas = secoes.flatMap(s => (s.linhas || []).filter(l => l.falta).map(l => ({ s: `${s.n}. ${s.titulo}`, t: l.falta, c: (l.c || []).filter(x => typeof x === 'string' && x.length > 3)[0] || '' })));
    const manchete = faltas.length
        ? `${H.qtdTxt(faltas.length, 'dado falta', 'dados faltam')} para a declaração de ${d.exercicio} sair completa`
        : `Tudo o que o Raiz conhece para a declaração de ${d.exercicio} está aqui`;
    const pts = [
        { a: `${H.compacto(rendPj)} de rendimentos de pessoa jurídica, com ${H.compacto(irrf)} de IR retido`, b: 'Inclui o IR do 13º. Confira com o informe de rendimentos de cada fonte pagadora.' },
        { a: `${H.compacto(pagos)} em pagamentos que podem ser dedutíveis`, b: 'Saúde, instrução e previdência complementar, do titular e dos dependentes.' },
        { a: `${H.compacto(bensAno)} em bens e direitos em 31/12/${d.ano}`, b: 'Na sua parte; bens pelo valor de compra, aplicações pelo custo ou saldo (veja Notas).' }
    ];
    const listaFaltas = faltas.length ? `<div class="falta"><b>O que falta cadastrar</b><ul>${faltas.slice(0, 14).map(f => `<li>${H.esc(f.s)}${f.c ? ' · ' + H.esc(f.c) : ''}: ${H.esc(f.t)}</li>`).join('')}${faltas.length > 14 ? `<li>e mais ${faltas.length - 14}</li>` : ''}</ul></div>` : '';
    const capa = `<div class="irx">
      <div class="acao-sub"><i>Leitura</i>roteiro para digitar; o informe da fonte pagadora e o da instituição prevalecem</div>
      <div class="acao">${H.esc(manchete)}</div>
      ${H.pontosHtml(pts)}
      <div class="kpis">
        ${H.kpi('Rendimentos de PJ', H.compacto(rendPj), `IR retido ${H.compacto(irrf)}`)}
        ${H.kpi('Pagamentos efetuados', H.compacto(pagos), H.qtdTxt((S(8).linhas || []).length, 'linha', 'linhas'))}
        ${H.kpi(`Bens em 31/12/${d.ano}`, H.compacto(bensAno), H.qtdTxt((S(10).linhas || []).length, 'item', 'itens'))}
        ${H.kpi('Dados faltando', String(faltas.length), faltas.length ? 'veja a lista abaixo' : 'nenhum', faltas.length ? 'neg' : 'pos')}
      </div>${n0(d.mapa_exercicio) && n0(d.mapa_exercicio) < n0(d.exercicio) ? `<div class="falta"><b>Códigos do programa de ${H.esc(d.mapa_exercicio)}</b> — confira no programa de ${H.esc(d.exercicio)}; a revisão dos códigos sai quando a Receita publicar o programa (março).</div>` : ''}${listaFaltas}
      ${n0(d.previstos) ? `<p class="mut">${H.qtdTxt(n0(d.previstos), 'lançamento ainda previsto entra', 'lançamentos ainda previstos entram')} pelo vencimento; refaça o relatório depois de 31/12.</p>` : ''}</div>`;
    const grupo = (ns, nomeSec) => [`<div class="irx">${ns.map(n => S(n)).filter(s => s.titulo).map(s => fichaHtml(s, H, d)).join('')}</div>`, [nomeSec]];
    const notas = `<div class="irx">
      ${H.secao('Notas', 'Como o relatório monta cada ficha')}
      <div class="notes" style="border-top:0;margin-top:0;padding-top:0">
        <p><b>Regime de caixa</b>: cada valor entra pela data em que foi pago ou recebido (sem ela, pelo vencimento), de 01/01 a 31/12/${d.ano}.</p>
        <p><b>Titular e dependentes</b>: os dependentes do ano são os marcados no botão Dependentes (programa Declaração do IR); sem marcação, entram os filhos e enteados cadastrados no ramo Família. Rendimentos, pagamentos e bens dos dependentes aparecem com o nome.</p>
        <p><b>Declaração conjunta</b>: é marcar o cônjuge como dependente (código 11); os rendimentos e bens dele passam a entrar nesta declaração. A página Comparativo estima qual jeito de declarar sai mais barato.</p>
        <p><b>Rendimentos de PJ</b>: salário, férias e gratificação pelo holerite; o abono pecuniário é isento; PLR vai para a tributação exclusiva (código 11).</p>
        <p><b>Previdência</b>: fundo de pensão e PGBL entram só em Pagamentos (código 36), com a sua contribuição; VGBL e FGTS entram em Bens.</p>
        <p><b>Bens e direitos</b>: imóveis e veículos pelo valor de compra mais benfeitorias; renda fixa e ações pelo valor aplicado; fundos, VGBL e FGTS pelo último saldo registrado até 31/12.</p>
        <p><b>Códigos</b>: mapa do exercício ${H.esc(d.mapa_exercicio || '')} (fiscal_parametros, irpf_mapa_codigos), revisado quando sair o programa de ${d.exercicio}.</p>
        <p><b>Não é declaração</b>: o Raiz não envia nada à Receita nem calcula imposto devido; os informes das fontes pagadoras e das instituições prevalecem.</p>
        <p><b>Origem</b>: fn_relatorio_informe_ir v${n0(d.versao) || 1} · relatorio-informe-ir.js ${VERSAO}.</p>
      </div></div>`;
    const pComp = comparativoHtml(d, H);
    return {
        cfg,
        linhas3: [`${cfg.nome} · ${nome} · ${d.ano}`, `Rendimentos de PJ ${H.compacto(rendPj)} · pagamentos ${H.compacto(pagos)} · bens ${H.compacto(bensAno)}`, manchete],
        paginas: [[capa, ['Resumo']], grupo([1, 2, 3, 4], 'Rendimentos'), grupo([5, 6, 8, 9], 'Isentos e pagamentos'), grupo([10, 11], 'Bens e dívidas'), ...(pComp ? [pComp] : []), [notas, ['Notas']]]
    };
}
