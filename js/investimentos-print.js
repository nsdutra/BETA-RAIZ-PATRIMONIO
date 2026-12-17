// ============================================================================
// investimentos-print.js — Raiz Patrimônio · Ramo Investimentos · Ler print ou extrato
// Versão: 1.3.0 · 16/12/2026
//
// v1.3.0 (16/12/2026, sessão 20261216-2315-proventos-completar, demanda 885410f9; FICHA_COMPLETAR_PROVENTOS_APOS_COMPRA_RAIZ v1.0.0, de acordo
//   do Nicola 16/12 23:11) — depois de "Confirmar N" com compras de ações e FIIs, abre "Proventos já pagos" com os que faltam no Financeiro
//   (investimentos-rv.js conferirProventos); se não falta nada, não aparece. Versão anterior: 1.2.0
//
// v1.2.0 (09/12/2026, sessão 20261209-1330-rv-indicadores, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.19.0, ficha F73; Nicola
//   09/12 13:26 "deixe a parte dos ativos identificados e uma forma de marcar, ajustar o que precisa e confirmar a carga em lote" e 13:35
//   "F73 ok") — ações e FIIs lidos (ordem, nota ou posição) vêm numa lista própria, conferidos pelo código na carteira da conta: cada
//   um com caixa de marcar e operação, quantidade, preço e data editáveis; "Marcar todos"; um botão "Confirmar N" grava em lote as
//   operações (fn_investimentos_print_rv_gravar) e os saldos de renda fixa (fn_investimentos_print_conferir). Sai a lista "Não veio no
//   print". Operação que parece já lançada vem desmarcada. O "Criar" fica só para renda fixa nova.
// v1.1.0 (29/11/2026, sessão 20261129-2330-investimentos-print-galeria, demanda 885410f9; Nicola 29/11 23:27 "Tem como abrir galeria de
//   fotos pra ver os prints?") — dois botões: "Prints da galeria" (só imagens, abre a galeria de fotos do celular, várias de uma vez)
//   e "PDF do extrato" (só PDF, abre os arquivos). Antes um botão só, com imagem e PDF juntos, abria câmera e arquivos.
//
// v1.0.0 (29/11/2026, sessão 20261129-2215-investimentos-print, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.3.0, passo I,
//   fichas F44 e F45; de acordo do Nicola 29/11 19:03 e 22:15 "Pode fazer as 2") — NOVO. Na conta de investimento, "Ler print ou
//   extrato": a pessoa escolhe os prints da tela do banco (ou o PDF do extrato), a Raiz IA lê (edge investimentos-ler-print) e a
//   conferência mostra, antes de gravar: o que atualiza (valor de hoje → saldo do print), o que ficou em dúvida (a pessoa escolhe a
//   aplicação), o que é novo (abre a Nova aplicação já preenchida) e o que não veio no print. Gravar registra o saldo de cada
//   aplicação marcada pela F3 (origem Print), via fn_investimentos_print_conferir. O arquivo não fica guardado.
// ============================================================================
export const VERSAO = '1.3.0';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = (m, t) => (typeof mostrarToast === 'function' ? mostrarToast(m, t) : console.log(m));
const icones = () => { if (typeof refrescarIcones === 'function') refrescarIcones(); else if (window.lucide) window.lucide.createIcons(); };
const moeda = (v) => (typeof formatarMoedaBR === 'function' ? formatarMoedaBR(Number(v || 0)) : 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const dataBR = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '—');
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const db = () => (typeof dbAuth !== 'undefined' ? dbAuth : window.dbAuth);
const TIPO_CONTRATO = { cdb: 'inv_rf_cdb', lc: 'inv_rf_cdb', lf: 'inv_rf_cdb', lci: 'inv_rf_lci', lca: 'inv_rf_lci', tesouro: 'inv_rf_tesouro',
    debenture: 'inv_rf_credito', cri: 'inv_rf_credito', cra: 'inv_rf_credito', fundo: 'inv_fundo', acao: 'inv_rv_acao', fii: 'inv_rv_fii', poupanca: 'inv_poup', previdencia: 'inv_prev' };

// imagem grande (print de celular) vira JPEG de até 1800 px: menos bytes, mesma leitura
async function lerArquivo(f) {
    const base64De = (blob) => new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => erro(r.error); r.readAsDataURL(blob); });
    if (f.type === 'application/pdf') return { mime: 'application/pdf', base64: await base64De(f) };
    if (!/^image\//.test(f.type)) throw new Error(`${f.name}: use imagem ou PDF.`);
    try {
        const bmp = await createImageBitmap(f);
        const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
        const cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
        cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
        const blob = await new Promise(ok => cv.toBlob(ok, 'image/jpeg', 0.88));
        if (blob) return { mime: 'image/jpeg', base64: await base64De(blob) };
    } catch (e) { /* sem canvas: manda o original */ }
    return { mime: f.type, base64: await base64De(f) };
}

function linhaLida(l) {
    const x = l || {};
    const idx = { cdi: '% do CDI', cdi_mais: 'CDI +', ipca: 'IPCA +', pre: 'pré', selic: 'Selic', igpm: 'IGP-M' }[x.indexador] || '';
    const taxa = x.taxa != null ? (x.indexador === 'cdi' ? `${x.taxa}${idx}` : `${idx} ${x.taxa}%`.trim()) : idx;
    return [x.nome || x.emissor || 'Aplicação', taxa, x.vencimento ? 'vence ' + dataBR(x.vencimento) : ''].filter(Boolean).join(' · ');
}

export function abrirLerPrint(a, { aoConcluir, abrirNova } = {}) {
    if (typeof abrirSheetForm !== 'function') { toast('Abra pelo app principal.', 'erro'); return; }
    if (typeof rzMostrarBloqueio === 'function' && rzMostrarBloqueio('cofre.editar')) return;
    let conf = null, arquivos = [];
    const botao = (t) => { const b = document.getElementById('rz-sheet-salvar'); if (b) b.textContent = t; };
    const marcados = () => {
        if (!conf) return [];
        const data = document.getElementById('ip-data')?.value || hoje();
        const out = [];
        (conf.itens || []).forEach(it => {
            if (!(Number(it.saldo) >= 0) || it.saldo == null) return;
            if (it.status === 'atualiza' && document.querySelector(`[data-ip-ok="${it.n}"]`)?.checked) out.push({ contrato_id: it.contrato_id, valor: Number(it.saldo), data });
            if (it.status === 'duvida') { const v = document.querySelector(`[data-ip-esc="${it.n}"]`)?.value; if (v) out.push({ contrato_id: v, valor: Number(it.saldo), data }); }
        });
        // a mesma aplicação escolhida duas vezes fica com a última linha
        return [...new Map(out.map(o => [o.contrato_id, o])).values()];
    };
    const num = (v) => { const t = String(v ?? '').trim().replace(/\s/g, ''); const n = Number(/,/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t); return Number.isFinite(n) ? n : null; };
    const marcadosRv = () => (conf?.rv || []).filter(x => document.querySelector(`[data-rv-ok="${x.n}"]`)?.checked).map(x => ({
        codigo: x.codigo, tipo: x.tipo,
        operacao: document.querySelector(`[data-rv-op="${x.n}"]`)?.value || x.operacao,
        quantidade: num(document.querySelector(`[data-rv-q="${x.n}"]`)?.value),
        preco: num(document.querySelector(`[data-rv-p="${x.n}"]`)?.value),
        data: document.querySelector(`[data-rv-d="${x.n}"]`)?.value || x.data }));
    const atualizarBotao = () => {
        const n = marcados().length + marcadosRv().length;
        botao(n ? `Confirmar ${n} ${n === 1 ? 'item' : 'itens'}` : 'Ler de novo');
        (conf?.rv || []).forEach(x => {
            const q = num(document.querySelector(`[data-rv-q="${x.n}"]`)?.value), p = num(document.querySelector(`[data-rv-p="${x.n}"]`)?.value);
            const op = document.querySelector(`[data-rv-op="${x.n}"]`)?.value || x.operacao, el = document.querySelector(`[data-rv-tot="${x.n}"]`);
            if (!el || q == null) return;
            const depois = op === 'compra' ? Number(x.qtd_atual || 0) + q : op === 'venda' ? Number(x.qtd_atual || 0) - q : q;
            el.textContent = `${p != null ? moeda(q * p) + ' · ' : ''}posição ${Number(x.qtd_atual || 0).toLocaleString('pt-BR')} → ${depois.toLocaleString('pt-BR')}`;
        });
    };
    const mostrar = () => {
        const box = document.getElementById('ip-conf'); if (!box) return;
        const it = conf.itens || [], grupo = (s) => it.filter(x => x.status === s);
        const atu = grupo('atualiza'), duv = grupo('duvida'), nov = grupo('nova'), rv = conf.rv || [];
        const dif = (x) => { const d = Number(x.saldo || 0) - Number(x.valor_atual || 0); return `${d >= 0 ? '+' : '−'}${moeda(Math.abs(d))}`; };
        const ROT = { na_carteira: 'já na carteira', novo: 'novo na carteira', ja_lancada: 'parece já lançada', confere: 'posição confere', diverge: 'posição diferente', erro: 'não dá para gravar' };
        const marca = (x) => ['na_carteira', 'novo'].includes(x.status);
        const num2 = (v) => (v == null ? '' : String(v).replace('.', ','));
        box.innerHTML = `
            <div class="rz-f"><label for="ip-data">Data dos saldos</label><input type="date" id="ip-data" value="${esc(conf.data_posicao || hoje())}" max="${hoje()}"></div>
            <p class="rz-desc">${conf.lidas} ${conf.lidas === 1 ? 'item lido' : 'itens lidos'}${rv.length ? ` · ${rv.length} de ações e FIIs` : ''}${atu.length ? ` · ${atu.length} para atualizar` : ''}${duv.length ? ` · ${duv.length} em dúvida` : ''}${nov.length ? ` · ${nov.length} ${nov.length === 1 ? 'aplicação nova' : 'aplicações novas'}` : ''}. Marque, ajuste e confirme.</p>
            <label class="rz-row"><input type="checkbox" id="ip-todos" style="margin-right:10px"><div class="rz-tx"><b>Marcar todos</b></div></label>
            ${rv.length ? `<div class="rz-group">Ações e FIIs · ${rv.length}</div>` + rv.map(x => `<div class="rz-row" style="display:block">
                <label style="display:flex;align-items:center;gap:10px"><input type="checkbox" data-rv-ok="${x.n}" ${marca(x) ? 'checked' : ''}${x.status === 'erro' || x.status === 'confere' || (x.operacao === 'posicao' && x.status !== 'novo') ? ' disabled' : ''}>
                    <div class="rz-tx"><b>${esc(x.codigo)}${x.nome ? ' · ' + esc(x.nome) : ''}</b><span>${esc(ROT[x.status] || x.status)}${x.mensagem ? ' · ' + esc(x.mensagem) : ''}</span></div></label>
                <div style="display:grid;grid-template-columns:1.1fr .9fr .9fr 1.2fr;gap:6px;margin-top:8px">
                    <select data-rv-op="${x.n}"><option value="compra"${x.operacao === 'compra' ? ' selected' : ''}>Compra</option><option value="venda"${x.operacao === 'venda' ? ' selected' : ''}>Venda</option>${x.operacao === 'posicao' ? '<option value="posicao" selected>Posição</option>' : ''}</select>
                    <input inputmode="decimal" aria-label="Quantidade" data-rv-q="${x.n}" value="${esc(num2(x.quantidade))}">
                    <input inputmode="decimal" aria-label="Preço" data-rv-p="${x.n}" value="${esc(num2(x.preco))}">
                    <input type="date" aria-label="Data" data-rv-d="${x.n}" value="${esc(x.data || conf.data_posicao || hoje())}" max="${hoje()}">
                </div>
                <span class="rz-sub" data-rv-tot="${x.n}"></span></div>`).join('') : ''}
            ${atu.length ? `<div class="rz-group">Atualiza · ${atu.length}</div>` + atu.map(x => `<label class="rz-row"><input type="checkbox" data-ip-ok="${x.n}" ${x.saldo != null ? 'checked' : 'disabled'} style="margin-right:10px">
                <div class="rz-tx"><b>${esc(x.descricao || 'Aplicação')}</b><span>${esc(linhaLida(x.lido))}</span></div>
                <div class="rz-rt">${x.saldo != null ? `<b>${esc(moeda(x.saldo))}</b><span class="rz-sub">hoje ${esc(moeda(x.valor_atual))} · ${esc(dif(x))}</span>` : '<span class="rz-sub">sem saldo no print</span>'}</div></label>`).join('') : ''}
            ${duv.length ? `<div class="rz-group">Em dúvida · escolha a aplicação</div>` + duv.map(x => `<div class="rz-row"><div class="rz-tx"><b>${esc(linhaLida(x.lido))}</b><span>${x.saldo != null ? 'saldo ' + esc(moeda(x.saldo)) : 'sem saldo no print'}</span>
                <select data-ip-esc="${x.n}" style="margin-top:6px;width:100%"${x.saldo == null ? ' disabled' : ''}><option value="">Não gravar</option>${(x.candidatos || []).map(c => `<option value="${esc(c.contrato_id)}">${esc(c.descricao || 'Aplicação')} · hoje ${esc(moeda(c.valor))}</option>`).join('')}</select></div></div>`).join('') : ''}
            ${nov.length ? `<div class="rz-group">Renda fixa nova · não está no Raiz</div>` + nov.map(x => `<div class="rz-row"><div class="rz-tx"><b>${esc(linhaLida(x.lido))}</b><span>${x.saldo != null ? 'saldo ' + esc(moeda(x.saldo)) : ''}${x.lido?.valor_aplicado ? ' · aplicado ' + esc(moeda(x.lido.valor_aplicado)) : ''}</span></div>
                <div class="rz-rt">${abrirNova ? `<button type="button" class="rz-btn-sec" data-ip-nova="${x.n}">Criar</button>` : ''}</div></div>`).join('') : ''}`;
        const todos = document.getElementById('ip-todos');
        const caixas = () => [...box.querySelectorAll('[data-rv-ok]:not(:disabled),[data-ip-ok]:not(:disabled)')];
        if (todos) { todos.checked = caixas().length > 0 && caixas().every(c => c.checked); todos.addEventListener('change', () => { caixas().forEach(c => { c.checked = todos.checked; }); atualizarBotao(); }); }
        box.querySelectorAll('[data-rv-ok],[data-rv-op],[data-rv-q],[data-rv-p],[data-rv-d]').forEach(el => el.addEventListener('input', atualizarBotao));
        box.querySelectorAll('[data-rv-ok],[data-rv-op]').forEach(el => el.addEventListener('change', atualizarBotao));
        box.querySelectorAll('[data-ip-ok],[data-ip-esc]').forEach(el => el.addEventListener('change', atualizarBotao));
        box.querySelectorAll('[data-ip-nova]').forEach(b => b.addEventListener('click', () => {
            const x = it.find(y => String(y.n) === b.dataset.ipNova); if (!x) return;
            const l = x.lido || {};
            abrirNova(TIPO_CONTRATO[l.tipo] || null, { descricao: l.nome || '', inicio: l.aplicado_em || null, fim: l.vencimento || null,
                dados_modelo: { taxa: l.taxa ?? null, indexador: l.indexador || null, emissor_nome: l.emissor || null, aplicado_inicial: l.valor_aplicado ?? null } });
        }));
        atualizarBotao(); icones();
    };
    abrirSheetForm({ titulo: 'Ler print ou extrato', sub: a.nome_exibicao, rotuloSalvar: 'Ler com a Raiz IA', empilhar: true,
        corpo: `<p class="rz-desc">Escolha os prints da tela de investimentos do banco (até 10) ou o PDF do extrato. A Raiz IA lê as aplicações e você confere antes de gravar. O arquivo não fica guardado.</p>
            <input type="file" id="ip-img" accept="image/*" multiple style="display:none">
            <input type="file" id="ip-pdf" accept="application/pdf" style="display:none">
            <button type="button" class="rz-act" id="ip-galeria"><div class="rz-ic rz-ia"><svg data-lucide="image"></svg></div><div>Prints da galeria<small>Escolha um ou mais prints da tela do banco</small></div></button>
            <button type="button" class="rz-act" id="ip-extrato"><div class="rz-ic rz-ia"><svg data-lucide="file-text"></svg></div><div>PDF do extrato<small>O extrato de investimentos do banco</small></div></button>
            <p class="rz-desc" id="ip-qtd">Nenhum arquivo escolhido</p>
            <div id="ip-prog"></div><div id="ip-conf"></div>`,
        aoSalvar: async () => {
            const gravar = marcados(), ops = marcadosRv();
            if (conf && (gravar.length || ops.length)) {
                if (ops.some(o => o.quantidade == null || o.quantidade <= 0 || o.preco == null || o.preco < 0)) { toast('Confira quantidade e preço.', 'erro'); return false; }
                let ok = 0, erros = 0; const falhas = [];
                if (ops.length) {
                    const { data, error } = await db().rpc('fn_investimentos_print_rv_gravar', { p_ativo_id: a.id, p_itens: ops, p_simular: false });
                    if (error) { toast(error.message || 'Não consegui gravar.', 'erro'); return false; }
                    ok += data.ok; erros += data.erros; (data.itens || []).filter(i => i.status === 'erro').forEach(i => falhas.push(`${i.codigo}: ${i.mensagem}`));
                }
                if (gravar.length) {
                    const { data, error } = await db().rpc('fn_investimentos_print_conferir', { p_ativo_id: a.id, p_itens: gravar, p_simular: false });
                    if (error) { toast(error.message || 'Não consegui gravar.', 'erro'); return false; }
                    ok += data.ok; erros += data.erros;
                }
                if (falhas.length) console.warn('Print em lote:', falhas.join(' | '));
                toast(`${ok} ${ok === 1 ? 'item gravado' : 'itens gravados'}${erros ? ` · ${erros} com erro` : ''}`, erros ? 'aviso' : 'sucesso');
                aoConcluir?.();
                if (ops.some(o => o.operacao !== 'venda')) setTimeout(() => import('./investimentos-rv.js').then(m => m.conferirProventos({ clienteId: a.cliente_id, ativoId: a.id, sub: a.nome_exibicao, silencioso: true, aoConcluir })), 400); // v1.3.0
                return true;
            }
            if (!arquivos.length) { toast('Escolha ao menos um print ou o PDF.', 'erro'); return false; }
            const prog = window.rzProgressoLeitura ? window.rzProgressoLeitura({ alvo: document.getElementById('ip-prog'), passoIa: 1, tempoTipicoS: 30,
                passos: ['Enviando as telas', 'Raiz IA lendo as aplicações', 'Conferindo com as aplicações da conta', 'Pronto'] }) : { passo() {}, fim() {} };
            try {
                prog.passo(0);
                const lidos = await Promise.all(arquivos.map(lerArquivo));
                prog.passo(1);
                const { data, error } = await db().functions.invoke('investimentos-ler-print', { body: { cliente_id: a.cliente_id, ativo_id: a.id, arquivos: lidos } });
                if (error || !data?.ok) {
                    let msg = data?.erro || 'Não consegui ler essas telas.';
                    try { const j = await error?.context?.json?.(); if (j?.erro) msg = j.erro; } catch (_) { /* mantém */ }
                    throw new Error(msg);
                }
                prog.passo(3); prog.fim();
                conf = data; mostrar();
            } catch (e) { prog.fim(); toast(e?.message || 'Não consegui ler essas telas.', 'erro'); }
            return false;
        } });
    setTimeout(() => {
        const img = document.getElementById('ip-img'), pdf = document.getElementById('ip-pdf');
        document.getElementById('ip-galeria')?.addEventListener('click', () => img?.click());
        document.getElementById('ip-extrato')?.addEventListener('click', () => pdf?.click());
        const escolheu = (inp) => {
            arquivos = [...(inp.files || [])].slice(0, 10); conf = null;
            const q = document.getElementById('ip-qtd'); if (q) q.textContent = arquivos.length ? `${arquivos.length} ${arquivos.length === 1 ? 'arquivo' : 'arquivos'}: ${arquivos.map(f => f.name).join(', ')}` : 'Nenhum arquivo escolhido';
            const box = document.getElementById('ip-conf'); if (box) box.innerHTML = '';
            botao('Ler com a Raiz IA');
        };
        img?.addEventListener('change', () => escolheu(img));
        pdf?.addEventListener('change', () => escolheu(pdf));
        icones();
    }, 0);
}
