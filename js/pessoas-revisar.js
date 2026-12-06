// ============================================================================
// pessoas-revisar.js — Raiz Patrimônio · Financeiro › Pessoas: "Revisar o mês" e "Lançar por outra pessoa"
// Versão: 1.0.0 · 06/12/2026
//
// v1.0.0 (06/12/2026, sessão 20261205-2211-acerto-pessoas, demanda 284174a0; FICHA_ACERTO_PESSOAS_PARTES_RAIZ v1.4.0, onda 3b;
// de acordo do Nicola 06/12 13:01 "F9 ok · Q4 ok · Q5 ok. Pode incluir na 3b") — criação.
//   · Faixa "Revisar o mês" no topo de Financeiro › Pessoas (D4: o aviso só existe aqui), com quantos itens estão a decidir.
//   · Tela de revisão: os lançamentos de SAÍDA do mês que passaram por conta ou cartão de pessoa (titular e adicional),
//     vindos da fn_acerto_revisar_mes (F9). Em cada um: Eu · [pessoa principal] · Dividir · Outras. A pessoa principal é a de
//     maior saldo em aberto com quem revisa até o mês anterior (D5), nunca um nome fixo. Dividir = 50/50 com ela (D2).
//     Cada toque grava pela fn_divisao_excecao_definir com o motivo "Revisão do mês" (D1). "Outras" lista as pessoas da
//     empresa e as partes (proprietário externo) e "Outra divisão (%)", que abre o ajuste do item que já existe.
//   · "Lançar por outra pessoa" (Q5): "Paguei por ela" cria o lançamento de saída na sua conta (categoria Outra despesa
//     pessoal, fora da contabilidade) e grava a divisão para a pessoa ou parte; ela passa a dever a você (rateio direto).
//   · Fora desta versão: entradas ("Recebi por ela" e o "De quem é" do recebimento) — o motor de saldo ainda trata entrada
//     em conta de pessoa como caixa da empresa; depende de regra nova (F10, para de acordo). "Uma viagem" ficou para a
//     frente do programa Viagem (Q4).
// O módulo não guarda regra de dinheiro: lê a F9, grava pela função de divisão e o saldo vem do banco.
// ============================================================================
export const VERSAO = '1.0.0';

import { rzToast } from './raiz-ui.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => Number(v) || 0;
const moeda = (v) => 'R$ ' + num(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dataCurta = (iso) => { if (!iso) return ''; const [, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}`; };
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const pode = (codigo) => (typeof podeUsar === 'function') ? podeUsar(codigo) : { ok: true };
const primeiro = (nome) => String(nome || '').trim().split(/\s+/)[0] || '';
const MOTIVO = 'Revisão do mês';

let CTX = null;    // { cliente, competencia, rotuloMes, aoMudar(), ajustar(linha, aoGravar) }
let R = null;      // resposta da fn_acerto_revisar_mes
let VISTA = 'decidir';

const compDe = (c) => String(c || '').slice(0, 7) + '-01';
const saidas = () => (R?.itens || []).filter(i => i.direcao === 'saida');
const aDecidir = () => saidas().filter(i => i.situacao === 'a_decidir');

/** Lê a revisão do mês (uma chamada). Falha não derruba a aba Pessoas: a faixa só não aparece. */
export async function revisarCarregar(ctx) {
    CTX = ctx;
    try {
        const { data, error } = await dbAuth.rpc('fn_acerto_revisar_mes', { p_cliente_id: ctx.cliente, p_competencia: compDe(ctx.competencia) });
        if (error) throw error;
        R = data?.ok ? data : null;
    } catch (e) { console.warn('[revisar] leitura', e); R = null; }
    return R;
}

/** Faixa do topo de Pessoas. Vazia quando o mês não tem saída em conta ou cartão de pessoa. */
export function revisarFaixaHtml() {
    if (!saidas().length) return '';
    const n = aDecidir().length;
    return `<div class="rz-card rz-list" style="padding:0"><div class="rz-row rz-link" role="button" tabindex="0" data-revisar>
        <div class="rz-ic${n ? '' : ' rz-ok'}"><svg data-lucide="${n ? 'list-checks' : 'check-check'}"></svg></div>
        <div class="rz-tx"><b>Revisar o mês</b><span>${n ? `${n} a decidir` : 'Tudo decidido'} · cartões e despesas</span></div>
        <svg data-lucide="chevron-right" class="rz-chev"></svg></div></div>`;
}
/** Quem revisa (a pessoa do usuário nesta empresa), para o extrato saber quando oferecer "Paguei por". */
export const revisarEu = () => R?.revisor?.pessoa_id || null;
export function revisarLigarFaixa(raiz) {
    raiz.querySelectorAll('[data-revisar]').forEach(el => {
        el.addEventListener('click', () => revisarAbrir());
        el.addEventListener('keydown', ev => { if (ev.key === 'Enter') revisarAbrir(); });
    });
}

// ---------------------------------------------------------------- tela de revisão
const quemDe = (o) => o.tipo === 'parte' ? { parte_id: o.id } : { pessoa_id: o.id };
const paraQuemTexto = (i) => (i.para_quem || []).map(p => `${primeiro(p.nome)} ${num(p.percentual).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`).join(' · ') || 'Empresa';
const ehSo = (i, alvo) => i.situacao === 'decidido' && i.origem === 'excecao' && i.para_quem?.length === 1 &&
    (alvo.tipo === 'parte' ? i.para_quem[0].parte_id === alvo.id : i.para_quem[0].pessoa_id === alvo.id);
const ehDividir = (i) => i.situacao === 'decidido' && i.origem === 'excecao' && i.para_quem?.length === 2 && i.para_quem.every(p => Math.abs(num(p.percentual) - 50) < 0.01);

function contaTexto(i) {
    const c = i.conta || {}, partes = [c.nome + (c.final ? ' ' + c.final : '')];
    if (c.adicional && c.titular_nome) partes.push('adicional de ' + primeiro(c.titular_nome));
    if (i.outra_pessoa_pagou && i.pagador?.nome) partes.push('pago por ' + primeiro(i.pagador.nome));
    return partes.join(' · ');
}

export function revisarAbrir() {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho');
    if (!abrirSheet || !cab || !R) return;
    const sheet = abrirSheet(cab('Revisar o mês', `${CTX.rotuloMes || ''} · cartões e despesas`) + '<div class="rz-sh-b"></div>');
    if (sheet) desenhar(sheet);
}

function desenhar(sheet) {
    const eu = { tipo: 'pessoa', id: R.revisor?.pessoa_id, nome: R.revisor?.nome };
    const pr = R.principal;
    const perm = pode('financeiro.divisao.editar');
    const todos = saidas(), dec = aDecidir();
    const lista = VISTA === 'decidir' ? dec : VISTA === 'decididos' ? todos.filter(i => i.situacao === 'decidido') : todos;
    const b = sheet.querySelector('.rz-sh-b');
    b.innerHTML = `
        <p class="rz-desc" style="margin:0 0 10px">${pr ? `Pessoa principal: <b>${esc(pr.nome)}</b>, o maior saldo em aberto com você.` : 'Sem saldo em aberto com outra pessoa: use Outras para escolher.'}
            Cada toque vale só para o item, com o motivo "${MOTIVO}".</p>
        <div class="rz-chips">${[['decidir', `A decidir · ${dec.length}`], ['decididos', `Decididos · ${todos.length - dec.length}`], ['todos', 'Todos']]
            .map(([k, n]) => `<button type="button" class="rz-chip${VISTA === k ? ' rz-on' : ''}" data-vista="${k}">${n}</button>`).join('')}</div>
        ${!perm.ok ? `<p class="rz-desc">${esc(perm.textoCurto || 'Sem permissão para mudar a divisão.')}</p>` : ''}
        ${lista.length ? `<div class="rz-card rz-list">` + lista.map(i => {
            const k = todos.indexOf(i);
            const bt = (acao, rot, on) => `<button type="button" class="rz-chip${on ? ' rz-on' : ''}" data-k="${k}" data-acao="${acao}" ${perm.ok ? '' : 'disabled'}>${esc(rot)}</button>`;
            return `<div class="rz-row" style="flex-wrap:wrap"><span class="rz-pes-dt">${esc(dataCurta(i.data))}</span>
                <div class="rz-tx"><b>${esc(i.descricao || 'Lançamento')}</b><span>${esc(contaTexto(i))}</span><span>Hoje: ${esc(paraQuemTexto(i))}</span></div>
                <div class="rz-rt"><b>${esc(moeda(i.valor))}</b></div>
                <div class="rz-chips" style="flex-basis:100%;margin:6px 0 0">${bt('eu', 'Eu', ehSo(i, eu))}${pr ? bt('principal', primeiro(pr.nome), ehSo(i, pr)) + bt('dividir', 'Dividir', ehDividir(i)) : ''}${bt('outras', 'Outras', false)}</div></div>`;
        }).join('') + '</div>'
        : `<div class="rz-card"><div class="rz-empty"><p>${VISTA === 'decidir' ? 'Nada a decidir neste mês.' : 'Nada neste filtro.'}</p></div></div>`}`;
    if (!sheet.querySelector('.rz-sh-f')) sheet.insertAdjacentHTML('beforeend', `<div class="rz-sh-f"><button type="button" class="rz-btn rz-btn-2 rz-wide" data-porotra>Lançar por outra pessoa</button></div>`);
    sheet.querySelector('[data-porotra]').onclick = () => revisarLancarPorOutra();
    b.querySelectorAll('[data-vista]').forEach(el => el.addEventListener('click', () => { VISTA = el.dataset.vista; desenhar(sheet); }));
    b.querySelectorAll('[data-acao]').forEach(el => el.addEventListener('click', () => tocar(sheet, todos[Number(el.dataset.k)], el.dataset.acao)));
    icones();
}

async function tocar(sheet, i, acao) {
    const eu = { tipo: 'pessoa', id: R.revisor?.pessoa_id }, pr = R.principal;
    if (acao === 'outras') return escolherOutra(sheet, i);
    const itens = acao === 'eu' ? [{ ...quemDe(eu), percentual: 100, modo: 'percentual' }]
        : acao === 'principal' ? [{ ...quemDe(pr), percentual: 100, modo: 'percentual' }]
        : [{ ...quemDe(eu), percentual: 50, modo: 'percentual' }, { ...quemDe(pr), percentual: 50, modo: 'percentual' }];
    await gravar(sheet, i, itens);
}

async function gravar(sheet, i, itens) {
    const { data, error } = await dbAuth.rpc('fn_divisao_excecao_definir', { p_origem_tipo: i.origem_tipo, p_origem_id: i.origem_id, p_motivo: MOTIVO, p_itens: itens });
    if (error || !data?.ok) { rzToast(error?.message || data?.mensagem || 'Não consegui marcar.', { tipo: 'danger' }); return; }
    // o item muda na hora; o saldo da lista embaixo vem do banco de novo
    i.para_quem = (data.dados || []).map(d => ({ pessoa_id: d.pessoa_id, parte_id: d.parte_id, nome: d.nome, percentual: d.percentual, origem: d.origem }));
    i.origem = 'excecao'; i.situacao = 'decidido';
    rzToast('Marcado.');
    desenhar(sheet);
    CTX.aoMudar?.();
}

function escolherOutra(sheet, i) {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho');
    if (!abrirSheet || !cab) return;
    const ops = R.opcoes || [];
    const s2 = abrirSheet(cab('Para quem é', i.descricao || 'Lançamento') + `<div class="rz-sh-b"><div class="rz-card rz-list">` +
        ops.map((o, k) => `<div class="rz-row rz-link" role="button" tabindex="0" data-op="${k}"><div class="rz-ic"><svg data-lucide="${o.tipo === 'parte' ? 'user-round' : 'user'}"></svg></div>
            <div class="rz-tx"><b>${esc(o.nome)}</b><span>${o.tipo === 'parte' ? 'Parte · 100%' : '100%'}</span></div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>`).join('') +
        (CTX.ajustar ? `<div class="rz-row rz-link" role="button" tabindex="0" data-livre><div class="rz-ic"><svg data-lucide="percent"></svg></div>
            <div class="rz-tx"><b>Outra divisão</b><span>Percentual por pessoa</span></div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>` : '') +
        '</div></div>', { empilhar: true });
    if (!s2) return;
    s2.querySelectorAll('[data-op]').forEach(el => el.addEventListener('click', async () => {
        g('fecharSheet')?.();
        await gravar(sheet, i, [{ ...quemDe(ops[Number(el.dataset.op)]), percentual: 100, modo: 'percentual' }]);
    }));
    s2.querySelector('[data-livre]')?.addEventListener('click', () => {
        g('fecharSheet')?.(); g('fecharSheet')?.();
        CTX.ajustar({ origem_tipo: i.origem_tipo, origem_id: i.origem_id, descricao: i.descricao, data: i.data, competencia: i.competencia,
            natureza: 'rateio', valor: -num(i.valor), valor_movimento: num(i.valor), contraparte_nome: '' },
            async () => { await revisarCarregar(CTX); CTX.aoMudar?.(); revisarAbrir(); });
    });
    icones();
}

// ---------------------------------------------------------------- lançar por outra pessoa (Paguei por ela)
/** Abre o formulário. alvo opcional: { tipo: 'pessoa'|'parte', id } já escolhido (vindo do extrato). */
export async function revisarLancarPorOutra(alvo = null) {
    const abrirSheetForm = g('abrirSheetForm');
    if (!abrirSheetForm || !CTX) return;
    if (!R) await revisarCarregar(CTX);
    const ops = (R?.opcoes || []).slice();
    if (alvo && !ops.some(o => o.id === alvo.id)) ops.unshift({ tipo: alvo.tipo, id: alvo.id, nome: alvo.nome || 'Pessoa' });
    if (!ops.length) { rzToast('Ninguém para escolher.', { tipo: 'info' }); return; }
    const eu = R?.revisor?.pessoa_id;
    const { data: contas } = await dbAuth.from('conta_controle').select('id, nome, final_identificador')
        .eq('cliente_id', CTX.cliente).eq('titular_tipo', 'pessoa').eq('pessoa_id', eu).eq('tipo', 'conta');
    if (!contas?.length) { rzToast('Você não tem conta pessoal.', { tipo: 'info' }); return; }
    const pr = R?.principal;
    const hoje = new Date().toISOString().slice(0, 10);
    const sel = alvo ? `${alvo.tipo}:${alvo.id}` : '';
    abrirSheetForm({
        titulo: 'Lançar por outra pessoa', sub: 'Paguei por ela', rotuloSalvar: 'Lançar',
        corpo: `<div class="rz-f"><label>Para quem foi <i>*</i></label><select id="rv-para">${ops.map(o => `<option value="${esc(o.tipo + ':' + o.id)}"${sel === o.tipo + ':' + o.id ? ' selected' : ''}>${esc(o.nome)}${o.tipo === 'parte' ? ' (parte)' : ''}</option>`).join('')}
                ${pr ? `<option value="dividir">Dividir com ${esc(primeiro(pr.nome))} (50/50)</option>` : ''}</select></div>
            <div class="rz-f2 rz-f2-curto">
                <div class="rz-f"><label>Valor (R$) <i>*</i></label><input type="number" step="0.01" inputmode="decimal" id="rv-valor"></div>
                <div class="rz-f"><label>Data <i>*</i></label><input type="date" id="rv-data" value="${hoje}"></div>
            </div>
            <div class="rz-f"><label>O que foi <i>*</i></label><input type="text" id="rv-desc" maxlength="120" placeholder="Ex.: consulta, presente, conta paga"></div>
            <div class="rz-f"><label>De onde saiu</label><select id="rv-conta">${contas.map(c => `<option value="${esc(c.id)}">${esc(c.nome)}${c.final_identificador ? ' ' + esc(c.final_identificador) : ''}</option>`).join('')}</select></div>
            <small class="rz-hint">Já está no extrato ou na fatura? Marque em Revisar o mês para não lançar duas vezes.</small>`,
        aoSalvar: async () => {
            const valor = parseFloat(document.getElementById('rv-valor')?.value);
            const data = document.getElementById('rv-data')?.value || hoje;
            const descricao = String(document.getElementById('rv-desc')?.value || '').trim();
            const para = document.getElementById('rv-para')?.value || '';
            if (!(valor > 0)) { rzToast('Informe o valor.', { tipo: 'danger' }); return false; }
            if (!descricao) { rzToast('Diga o que foi.', { tipo: 'danger' }); return false; }
            let itens, nome;
            if (para === 'dividir') { itens = [{ pessoa_id: eu, percentual: 50, modo: 'percentual' }, { ...quemDe(pr), percentual: 50, modo: 'percentual' }]; nome = pr.nome; }
            else { const o = ops.find(x => `${x.tipo}:${x.id}` === para); if (!o) return false; itens = [{ ...quemDe(o), percentual: 100, modo: 'percentual' }]; nome = o.nome; }
            const { data: ins, error } = await dbAuth.from('lancamentos').insert({
                cliente_id: CTX.cliente, direcao: 'saida', categoria: 'pes_outras', incluir_contabilidade: false, descricao, valor,
                competencia: data.slice(0, 8) + '01', vencimento: data, data_pagamento: data, status: 'realizado',
                conta_id: document.getElementById('rv-conta')?.value || null, origem_tipo: 'manual', reembolsavel: false,
            }).select('id').single();
            if (error || !ins?.id) { rzToast(error?.message || 'Não consegui lançar.', { tipo: 'danger' }); return false; }
            const { data: dv, error: e2 } = await dbAuth.rpc('fn_divisao_excecao_definir', { p_origem_tipo: 'lancamento', p_origem_id: ins.id, p_motivo: `Paguei por ${nome}`, p_itens: itens });
            if (e2 || !dv?.ok) { // sem a divisão o lançamento ficaria só seu: desfaz
                await dbAuth.from('lancamentos').delete().eq('id', ins.id).eq('cliente_id', CTX.cliente);
                rzToast(e2?.message || dv?.mensagem || 'Não consegui lançar.', { tipo: 'danger' }); return false;
            }
            rzToast('Lançado.');
            await revisarCarregar(CTX);
            CTX.aoMudar?.();
            return true;
        },
    });
}
