// ============================================================================
// relatorio-informe-empresa.js — Raiz Patrimônio · "Informe fiscal da empresa" (Relatórios › Geral › Fiscal › Informe para o IR › De quem: A empresa)
// Versão: 1.0.0 · 24/12/2026
//
// v1.0.0 (24/12/2026, sessão 20261224-1245-aposentadoria-p5-4, demanda 99d623d6; PLANO_EXECUCAO_P5_4_INFORME_EMPRESA_E_DEPENDENTES_RAIZ v1.0.0
//   F2 e F3, de acordo do Nicola 24/12 12:41) — criação. Monta as páginas a partir de fn_relatorio_informe_empresa, dentro da moldura do
//   relatorios-executivos.js: Resumo (números do ano e o que falta), Receitas e despesas, Sócios e bens, Beneficiários (um informe de
//   rendimentos por beneficiário, mês a mês) e Notas. Usa a mesma ficha do Informe de pessoa física (fichaHtml). Não calcula IRPJ nem CSLL.
// ============================================================================
import { fichaHtml, garantirCssIr } from './relatorio-informe-ir.js';

export const VERSAO = '1.0.0';

const n0 = v => Number(v) || 0;

function beneficiarioHtml(b, d, H) {
    const emp = d.empresa_info || {};
    const meses = b.meses || [];
    const total = n0(b.lucros) + n0(b.aluguel) + n0(b.servicos);
    const linhas = [
        ['Lucros e dividendos distribuídos (isentos)', b.lucros],
        ['Aluguéis', b.aluguel],
        ['Serviços e outros rendimentos', b.servicos]
    ].filter(x => n0(x[1]) > 0);
    return `<div class="ficha">
      ${H.secao(H.esc(b.nome), `${b.documento ? (b.doc_tipo === 'cnpj' ? 'CNPJ ' : 'CPF ') + H.esc(b.documento) : 'CPF/CNPJ não cadastrado'} · fonte pagadora ${H.esc(emp.nome || '')}${emp.cnpj ? ' · CNPJ ' + H.esc(emp.cnpj) : ''}`)}
      ${b.falta ? `<div class="falta"><b>Falta:</b> ${H.esc(b.falta)}${b.pistas ? `<br><span class="mut">Lançamentos: ${H.esc(b.pistas)}</span>` : ''}</div>` : ''}
      <div class="tw"><table><thead><tr><th class="w">Rendimento no ano de ${d.ano}</th><th class="n">Valor bruto</th></tr></thead><tbody>
      ${linhas.map(x => `<tr><td class="w">${x[0]}</td><td class="n">${H.tab(x[1])}</td></tr>`).join('')}
      <tr class="meta"><td>Total</td><td class="n">${H.tab(total)}</td></tr>
      <tr><td class="w">IR retido na fonte</td><td class="n">${H.tab(b.ir)}</td></tr>
      </tbody></table></div>
      ${meses.length ? `<div class="tw"><table><thead><tr><th>Mês</th><th class="n">Rendimento bruto</th><th class="n">IR retido</th></tr></thead><tbody>
        ${meses.map(m => `<tr><td>${H.esc(m.mes)}</td><td class="n">${H.tab(m.rend)}</td><td class="n">${H.tab(m.ir)}</td></tr>`).join('')}</tbody></table></div>` : ''}
    </div>`;
}

export function montarInformeEmpresa(d, H) {
    garantirCssIr();
    const emp = d.empresa_info || {};
    const nome = emp.nome || 'Empresa';
    const cfg = { nome: 'Informe fiscal da empresa', medida: `${nome} · ano-calendário ${d.ano}`,
        subtitulo: 'resumo anual para o contador · regime de caixa' };
    if (!d.aplicavel) {
        const vaz = `<div class="irx"><div class="acao">O Informe fiscal da empresa precisa do CNPJ no cadastro da empresa</div>
          <p class="mut">Este cadastro está como pessoa física. Para o IR de uma pessoa, toque em <b>De quem</b> e escolha a pessoa (ela precisa ter ficha no ramo Família).</p></div>`;
        return { cfg, linhas3: [cfg.nome, nome, 'Sem CNPJ no cadastro'], paginas: [[vaz, ['Resumo']]] };
    }
    // bem sem valor de compra: mostra "—" em vez de 0,00
    const secoes = (d.secoes || []).map(sec => sec.n !== 7 ? sec : { ...sec, linhas: (sec.linhas || []).map(l => l.falta && /valor de compra/.test(l.falta) ? { ...l, c: [l.c[0], l.c[1], null, null] } : l) });
    const S = n => secoes.find(s => s.n === n) || { linhas: [] };
    const soma = (n, i) => (S(n).linhas || []).reduce((t, l) => t + n0((l.c || [])[i]), 0);
    const receitas = soma(2, 3), retido = soma(3, 2), despesas = soma(4, 3);
    const bens = soma(7, 3);
    const ben = d.beneficiarios || [];
    const faltasTodas = secoes.flatMap(s => (s.linhas || []).filter(l => l.falta).map(l => ({ s: `${s.n}. ${s.titulo}`, t: l.falta, c: s.n === 7 ? String(l.c[1] || '') : ((l.c || []).filter(x => typeof x === 'string' && x.length > 3)[0] || '') })));
    // a mesma falta em muitos itens vira uma linha só ("51 itens")
    const grupos = {}; faltasTodas.forEach(f => { (grupos[f.s + '|' + f.t] = grupos[f.s + '|' + f.t] || []).push(f); });
    const faltas = Object.values(grupos).flatMap(g => g.length > 3 ? [{ s: g[0].s, t: g[0].t, c: H.qtdTxt(g.length, 'item', 'itens') }] : g);
    const nFaltas = faltasTodas.length;
    const manchete = nFaltas
        ? `${H.qtdTxt(nFaltas, 'dado falta', 'dados faltam')} para o contador fechar ${d.ano}`
        : `Tudo o que o Raiz conhece de ${d.ano} para o contador está aqui`;
    const pts = [
        { a: `${H.compacto(receitas)} recebidos e ${H.compacto(despesas)} pagos no ano`, b: 'Receitas e despesas operacionais, sem aportes, repasses, compras de bens e aplicações.' },
        { a: ben.length ? `${H.qtdTxt(ben.length, 'informe de rendimentos a entregar', 'informes de rendimentos a entregar')} até o fim de fevereiro` : 'Nenhum informe de rendimentos a entregar', b: 'Quem recebeu lucros, aluguel ou pagamento com IR retido pela empresa.' },
        { a: `${H.compacto(bens)} em bens e aplicações em 31/12/${d.ano}`, b: 'Bens pelo valor de compra mais benfeitorias; aplicações pelo custo ou saldo.' }
    ];
    const listaFaltas = faltas.length ? `<div class="falta"><b>O que falta cadastrar</b><ul>${faltas.slice(0, 14).map(f => `<li>${H.esc(f.s)}${f.c ? ' · ' + H.esc(f.c) : ''}: ${H.esc(f.t)}</li>`).join('')}${faltas.length > 14 ? `<li>e mais ${faltas.length - 14}</li>` : ''}</ul></div>` : '';
    const capa = `<div class="irx">
      <div class="acao-sub"><i>Leitura</i>roteiro para o contador; a contabilidade e as escriturações oficiais prevalecem</div>
      <div class="acao">${H.esc(manchete)}</div>
      ${H.pontosHtml(pts)}
      <div class="kpis">
        ${H.kpi('Receitas', H.compacto(receitas), retido ? `IR retido ${H.compacto(retido)}` : 'regime de caixa')}
        ${H.kpi('Despesas', H.compacto(despesas), 'operacionais')}
        ${H.kpi('Informes a entregar', String(ben.length), 'até o fim de fevereiro')}
        ${H.kpi('Dados faltando', String(nFaltas), nFaltas ? 'veja a lista abaixo' : 'nenhum', nFaltas ? 'neg' : 'pos')}
      </div>${listaFaltas}
      ${n0(d.previstos) ? `<p class="mut">${H.qtdTxt(n0(d.previstos), 'lançamento ainda previsto fica fora', 'lançamentos ainda previstos ficam fora')}; refaça o relatório depois de 31/12.</p>` : ''}</div>`;
    const grupo = (ns, nomeSec) => [`<div class="irx">${ns.map(n => S(n)).filter(s => s.titulo).map(s => fichaHtml(s, H, d)).join('')}</div>`, [nomeSec]];
    const pBen = ben.length
        ? [`<div class="irx">${H.secao('Informes de rendimentos por beneficiário', `Ano-calendário ${d.ano} · entregue até o último dia útil de fevereiro`)}${ben.map(b => beneficiarioHtml(b, d, H)).join('')}</div>`, ['Beneficiários']]
        : null;
    const notas = `<div class="irx">
      ${H.secao('Notas', 'Como o relatório monta cada seção')}
      <div class="notes" style="border-top:0;margin-top:0;padding-top:0">
        <p><b>Regime de caixa</b>: cada valor entra pela data em que foi pago ou recebido (sem ela, pelo vencimento), de 01/01 a 31/12/${d.ano}. Lançamentos de natureza pessoal ficam fora.</p>
        <p><b>Aluguéis</b>: pelas mensalidades pagas dos contratos, no valor recebido.</p>
        <p><b>IR retido pelo pagador</b>: quando um inquilino empresa desconta IR do aluguel, lance o aluguel pelo valor cheio e a retenção na categoria "IR retido pelo pagador", na mesma data e com o pagador como parte.</p>
        <p><b>IR que a empresa retém</b>: ao pagar alguém com retenção, lance o pagamento líquido à pessoa e o imposto recolhido na categoria "IR retido de terceiro e recolhido", com a mesma pessoa como parte. O informe soma os dois como rendimento bruto.</p>
        <p><b>Informes de rendimentos</b>: saem para quem recebeu lucros (repasse a sócio), aluguel repassado ou pagamento com IR retido. Sem a parte no lançamento, o beneficiário não aparece: informe a parte. Desde 2025 não há DIRF: o informe continua obrigatório e a Receita usa o eSocial e a EFD-Reinf.</p>
        <p><b>Não é escrituração</b>: o Raiz não calcula IRPJ, CSLL, PIS ou COFINS nem envia nada à Receita; serve de roteiro para o contador.</p>
        <p><b>Origem</b>: fn_relatorio_informe_empresa v${n0(d.versao) || 1} · relatorio-informe-empresa.js ${VERSAO}.</p>
      </div></div>`;
    return {
        cfg,
        linhas3: [`${cfg.nome} · ${nome} · ${d.ano}`, `Receitas ${H.compacto(receitas)} · despesas ${H.compacto(despesas)} · ${H.qtdTxt(ben.length, 'informe', 'informes')}`, manchete],
        paginas: [[capa, ['Resumo']], grupo([1, 2, 3, 4], 'Receitas e despesas'), grupo([5, 6, 7], 'Sócios e bens'), ...(pBen ? [pBen] : []), [notas, ['Notas']]]
    };
}
