// ============================================================================
// comum-endereco.js — Raiz Patrimônio · Componente de endereço
// Versão: 1.3.1 · 30/12/2026
//
// v1.3.1 (30/12/2026, sessão 20261230-1145-compra-cep, demanda 6affad0a) — em avenida grande o ViaCEP mistura CEP de prédio com o da rua e
// corta em 50: CEP de prédio só entra com o número igual, e rua cortada pede o CEP digitado. Versão anterior: 1.3.0
//
// v1.3.0 (30/12/2026, sessão 20261230-1145-compra-cep, demanda 6affad0a; PLANO_EXECUCAO_COMPRA_E_CEP_RAIZ v1.0.0, de acordo do Nicola 30/12 11:50) — CEP nas duas vias:
// com rua, cidade e UF preenchidas e o CEP vazio, procura o CEP; com vários, usa número e bairro ou mostra a lista. O botão Buscar
// serve aos dois sentidos. ligarEndereco() dá a mesma busca a telas com campos próprios. Versão anterior: 1.2.1
//
// v1.2.1 (25/11/2026, sessão 20261125-0918-cadastro-locatario, pedido do Nicola) — a linha do CEP passa de 180 para 340 px:
// com o botão Buscar ao lado, o campo cortava o número (ativo, partes e endereço do locatário). Versão anterior: 1.2.0
//
// v1.2.0 (F0.5, UXR-31a, sessão 20261003-1707-ux-base): o botão "Buscar" do CEP
// vira .rz-btn (48 px, a altura do campo ao lado) — antes era um
// botão Tailwind de 2 classes soltas, mais baixo que o campo ao lado.
//
// v1.1.0 (pedido do Nicola, 23/09/2026 — frente fiscal): o código IBGE do
// município deixa de ser campo oculto e aparece no bloco, com a nota "Vem do
// CEP · usado na nota fiscal (NFS-e)". A busca do CEP passa a rodar sozinha
// quando o CEP fica com 8 dígitos (antes só pelo botão Buscar) e SEMPRE
// atualiza o IBGE (antes só gravava se viesse valor). Leitura guarda só
// dígitos no IBGE. Campo e nota com classes .rz-f/.rz-hint (sem estilo solto).
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

export const VERSAO = '1.3.1'; // v-check: lido por Dev › Versões — manter igual ao header

const UF_OPCOES = ['', 'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
    'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

function escapeHtml(s) {
    return (s ?? '').toString().replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function val(v) { return escapeHtml(v ?? ''); }

const DICA_CEP = 'Não sabe o CEP? Preencha rua, cidade e UF.';
const MUDOU = (prefixo) => `window.rzEnderecoMudou && window.rzEnderecoMudou('${prefixo}')`;

// ============================================================================
// RENDER — bloco de endereço, gramática .rz-f (mesmo catálogo do resto do
// app, ver comum-minha-empresa.js v1.4.0). `valores` no formato das colunas
// de cofre_ativos: { endereco_rua, endereco_num, endereco_comp,
// endereco_bairro, endereco_cidade, uf, codigo_ibge_municipio, cep }.
// `opcoes.mostrarBotaoCopiar` (default true) controla se o botão "usar
// endereço de outro ativo" aparece — quem chama decide (não faz sentido no
// PRIMEIRO ativo de uma empresa nova, por exemplo).
// ============================================================================
export function renderizarBlocoEndereco(prefixo, valores = {}, opcoes = {}) {
    const v = valores || {};
    const mostrarCopiar = opcoes.mostrarBotaoCopiar !== false;
    const opcoesUF = UF_OPCOES.map(uf => `<option value="${uf}" ${uf === (v.uf || '') ? 'selected' : ''}>${uf || '—'}</option>`).join('');

    return `
        <div class="rz-f" style="max-width:340px">
            <label>CEP</label>
            <div style="display:flex;gap:8px">
                <input type="text" id="${prefixo}-cep" inputmode="numeric" maxlength="9" placeholder="00000-000" value="${val(v.cep)}" style="flex:1"
                    onfocus="${MUDOU(prefixo)}" oninput="window.rzCepDigitado && window.rzCepDigitado('${prefixo}')">
                <button type="button" id="${prefixo}-btn-cep" onclick="window.rzConsultarCepBloco && window.rzConsultarCepBloco('${prefixo}')"
                    class="rz-btn" style="background:var(--tile);color:var(--pine);border:0;padding:0 14px">Buscar</button>
            </div>
            <span class="rz-hint" id="${prefixo}-cep-status">${v.cep ? '' : DICA_CEP}</span>
        </div>
        <div class="rz-f"><label>Rua</label><input type="text" id="${prefixo}-rua" value="${val(v.endereco_rua)}" onchange="${MUDOU(prefixo)}"></div>
        <div style="display:flex;gap:8px">
            <div class="rz-f" style="max-width:110px"><label>Número</label><input type="text" id="${prefixo}-num" value="${val(v.endereco_num)}" onchange="${MUDOU(prefixo)}"></div>
            <div class="rz-f" style="flex:1"><label>Complemento</label><input type="text" id="${prefixo}-comp" value="${val(v.endereco_comp)}"></div>
        </div>
        <div class="rz-f"><label>Bairro</label><input type="text" id="${prefixo}-bairro" value="${val(v.endereco_bairro)}" onchange="${MUDOU(prefixo)}"></div>
        <div style="display:flex;gap:8px">
            <div class="rz-f" style="flex:1"><label>Cidade</label><input type="text" id="${prefixo}-cidade" value="${val(v.endereco_cidade)}" onchange="${MUDOU(prefixo)}"></div>
            <div class="rz-f" style="max-width:90px"><label>UF</label><select id="${prefixo}-uf" onchange="${MUDOU(prefixo)}">${opcoesUF}</select></div>
        </div>
        <div class="rz-f">
            <label for="${prefixo}-ibge">Código do município (IBGE)</label>
            <input type="text" id="${prefixo}-ibge" inputmode="numeric" maxlength="7" placeholder="7 dígitos" value="${val(v.codigo_ibge_municipio)}">
            <span class="rz-hint">Vem do CEP ao buscar. Usado na nota fiscal (NFS-e) — confira se o CEP estiver vazio.</span>
        </div>
        ${mostrarCopiar ? `<button type="button" onclick="window.rzAbrirCopiarEndereco && window.rzAbrirCopiarEndereco('${prefixo}')"
            class="text-xs font-bold flex items-center gap-1" style="color:var(--sage)">
            <svg data-lucide="copy" style="width:13px;height:13px"></svg> Usar endereço de outro ativo
        </button>` : ''}
    `;
    // Contrato do botão acima: quem for usar este componente num form real
    // precisa definir window.rzAbrirCopiarEndereco(prefixo) — normalmente
    // algo como: pega a lista de ativos da empresa, chama
    // botaoCopiarDeAtivo(prefixo, lista) pra obter o HTML da escolha, e
    // mostra esse HTML do jeito que a tela já usa (modalGenerico, sheet).
    // Este componente não sabe buscar ativo nenhum sozinho — de propósito,
    // zero dependência (mesma filosofia de comum-pessoas.js/comum-minha-
    // empresa.js: nenhum import de outro módulo).
}

// ============================================================================
// LER — devolve exatamente o formato das colunas de cofre_ativos (E6.1).
// CEP sempre só dígitos (o `.replace` tira a máscara na leitura, igual ao
// padrão já usado em comum-minha-empresa.js).
// ============================================================================
export function lerBlocoEndereco(prefixo) {
    const g = id => (document.getElementById(`${prefixo}-${id}`)?.value || '').trim();
    return {
        cep: g('cep').replace(/\D/g, '') || null,
        endereco_rua: g('rua') || null,
        endereco_num: g('num') || null,
        endereco_comp: g('comp') || null,
        endereco_bairro: g('bairro') || null,
        endereco_cidade: g('cidade') || null,
        uf: g('uf').toUpperCase() || null,
        codigo_ibge_municipio: g('ibge').replace(/\D/g, '') || null,
    };
}

// ============================================================================
// CONSULTAR CEP — ViaCEP, direto do navegador. Nunca lança: quem chama
// sempre recebe um objeto ({ok:true,...} ou {ok:false}), nunca uma exceção
// — é assim que "falha de rede não pode travar o formulário" vira código,
// não só intenção. Só o CEP é enviado.
// ============================================================================
export async function consultarCep(cep) {
    const limpo = (cep || '').replace(/\D/g, '');
    if (limpo.length !== 8) return { ok: false, motivo: 'cep_invalido' };

    try {
        const resp = await fetch(`https://viacep.com.br/ws/${limpo}/json/`);
        if (!resp.ok) return { ok: false, motivo: 'rede' };
        const dados = await resp.json();
        if (dados.erro) return { ok: false, motivo: 'nao_encontrado' };
        return {
            ok: true,
            endereco_rua: dados.logradouro || null,
            endereco_bairro: dados.bairro || null,
            endereco_cidade: dados.localidade || null,
            uf: dados.uf || null,
            codigo_ibge_municipio: dados.ibge || null,
        };
    } catch (err) {
        // Falha de rede/CORS — degrada em silêncio, digitação manual segue
        // disponível. Log só pra quem for investigar depois, não é erro do
        // usuário.
        console.warn('[comum-endereco] consultarCep falhou:', err?.message || err);
        return { ok: false, motivo: 'excecao' };
    }
}

// ============================================================================
// PROCURAR CEP — o caminho inverso: UF + cidade + rua. Só esses três saem do aparelho; número e bairro
// escolhem aqui, entre os CEPs devolvidos. Nunca lança.
// ============================================================================
const semAcento = (t) => (t || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const TIPOS_RUA = {
    r: 'Rua', rua: 'Rua', av: 'Avenida', aven: 'Avenida', avenida: 'Avenida', al: 'Alameda', alameda: 'Alameda', tv: 'Travessa', trav: 'Travessa',
    travessa: 'Travessa', pc: 'Praça', pca: 'Praça', praca: 'Praça', rod: 'Rodovia', rodovia: 'Rodovia', est: 'Estrada', estr: 'Estrada',
    estrada: 'Estrada', lgo: 'Largo', largo: 'Largo', vl: 'Vila', vila: 'Vila', vd: 'Viaduto', viaduto: 'Viaduto',
};

// "Av. Paulista, 1578" → { tipo: 'Avenida', nome: 'Paulista', completo: 'Avenida Paulista' }
function partirRua(texto) {
    const limpa = (texto || '').split(',')[0].replace(/\s+/g, ' ').trim();
    const m = limpa.match(/^(\S+?)\.?\s+(.+)$/);
    const tipo = m ? TIPOS_RUA[semAcento(m[1])] : null;
    return tipo ? { tipo, nome: m[2].trim(), completo: `${tipo} ${m[2].trim()}` } : { tipo: null, nome: limpa, completo: limpa };
}

// Faixa dos Correios no complemento: "de 612 a 1510 - lado par", "até 999/1000", "de 1867 ao fim - lado ímpar", "lado par".
// true = o número cabe; false = não cabe; null = o complemento não fala de número.
export function numeroNaFaixa(complemento, numero) {
    const n = parseInt(String(numero || '').replace(/\D/g, ''), 10);
    const c = semAcento((complemento || '').replace(/(\d)\/(\d)/g, '$1x$2'));
    if (!n || !c) return null;
    const lado = /lado impar/.test(c) ? 1 : (/lado par/.test(c) ? 0 : null);
    // "2134/2135": o primeiro vale para um lado da rua e o segundo para o outro
    const limite = (t) => { const v = t.split('x').map(Number); return v.length === 1 ? v[0] : (v.find(x => x % 2 === n % 2) ?? v[0]); };
    const de = c.match(/\bde (\d+(?:x\d+)?)/), a = c.match(/\b(?:a|ate) (\d+(?:x\d+)?)/);
    if (lado === null && !de && !a) return null;
    if (lado !== null && n % 2 !== lado) return false;
    if (de && n < limite(de[1])) return false;
    if (a && n > limite(a[1])) return false;
    return true;
}

const cacheRua = new Map(); // a mesma rua é consultada uma vez só: o ViaCEP bloqueia uso repetido
async function consultarRua(uf, cidade, rua) {
    const chave = [uf, semAcento(cidade), semAcento(rua)].join('|');
    if (!cacheRua.has(chave)) {
        const p = (async () => {
            const resp = await fetch(`https://viacep.com.br/ws/${encodeURIComponent(uf)}/${encodeURIComponent(cidade)}/${encodeURIComponent(rua)}/json/`);
            if (!resp.ok) throw new Error('HTTP ' + resp.status);
            const dados = await resp.json();
            return Array.isArray(dados) ? dados : [];
        })();
        cacheRua.set(chave, p);
        p.catch(() => cacheRua.delete(chave)); // falha não fica guardada
    }
    return cacheRua.get(chave);
}

const MAX_VIACEP = 50; // a consulta por rua devolve no máximo 50, sem avisar que cortou
// CEP de um prédio ou empresa (vem com o nome em `unidade` ou o número no começo do complemento), não da rua
const ehPredio = (x) => !!(x.unidade || '').trim() || /^\s*(\d|s\/n)/i.test(x.complemento || '');

// { ok:true, certo:{...}|null, opcoes:[...] } — `certo` só quando sobra um CEP e a rua é exatamente a digitada.
export async function procurarCep({ uf, cidade, rua, num, bairro } = {}) {
    const r = partirRua(rua), cid = (cidade || '').trim();
    if (!/^[A-Z]{2}$/.test(uf || '') || cid.length < 3 || r.nome.length < 3) return { ok: false, motivo: 'incompleto' };
    try {
        const daCidade = (l) => l.filter(x => x.cep && semAcento(x.localidade) === semAcento(cid));
        let lista = daCidade(await consultarRua(uf, cid, r.completo));
        if (!lista.length && r.tipo) lista = daCidade(await consultarRua(uf, cid, r.nome));
        if (!lista.length) return { ok: false, motivo: 'nao_encontrado' };

        const exatas = lista.filter(x => semAcento(x.logradouro) === semAcento(r.completo)
            || (!r.tipo && semAcento(partirRua(x.logradouro).nome) === semAcento(r.nome)));
        const base = exatas.length ? exatas : lista;
        const cortada = base.length >= MAX_VIACEP;
        const ruas = base.filter(x => !ehPredio(x)), n = parseInt(String(num || '').replace(/\D/g, ''), 10);
        const filtrar = (l, f) => { const r2 = l.filter(f); return r2.length ? r2 : l; };
        let cand = ruas.length ? ruas : base;
        if (n) {
            const cabe = ruas.filter(x => numeroNaFaixa(x.complemento, n) === true);
            const semFaixa = ruas.filter(x => numeroNaFaixa(x.complemento, n) === null);
            const predios = base.filter(x => ehPredio(x) && parseInt(x.complemento, 10) === n);
            const achou = [...(cabe.length ? cabe : semFaixa), ...predios];
            if (!achou.length && cortada) return { ok: false, motivo: 'rua_grande' };
            // nenhuma faixa aceita o número: a lista fica para a pessoa, nada é escolhido
            if (!achou.length) return { ok: true, certo: null, opcoes: cand.map(paraEndereco) };
            // rua cortada só com o CEP do prédio: pode faltar o da rua, então a pessoa confirma
            if (cortada && !cabe.length) return { ok: true, certo: null, opcoes: achou.map(paraEndereco) };
            cand = achou;
        }
        if (bairro) cand = filtrar(cand, x => semAcento(x.bairro) === semAcento(bairro));
        const opcoes = [...new Map(cand.map(x => [x.cep, x])).values()].map(paraEndereco);
        return { ok: true, certo: opcoes.length === 1 && exatas.length ? opcoes[0] : null, opcoes };
    } catch (err) {
        console.warn('[comum-endereco] procurarCep falhou:', err?.message || err);
        return { ok: false, motivo: 'excecao' };
    }
}

function paraEndereco(x) {
    return { cep: x.cep, endereco_rua: x.logradouro || null, endereco_bairro: x.bairro || null, endereco_cidade: x.localidade || null,
        uf: x.uf || null, codigo_ibge_municipio: x.ibge || null, faixa: [x.complemento, x.unidade].filter(Boolean).join(' ') };
}

// ============================================================================
// TELA — o bloco padrão usa `${prefixo}-<campo>`. Tela com campos próprios registra os ids em ligarEndereco():
// { cep, rua, num, bairro, cidade, uf, ibge, status }; ruaComNumero = "Rua X, 100" num campo só; cidadeComUf = "Cidade/UF".
// ============================================================================
const TELAS = new Map();
const VEZ = new Map(); // só a última consulta de cada tela escreve

const idDe = (chave, campo) => { const t = TELAS.get(chave); return t ? t.ids[campo] : `${chave}-${campo === 'status' ? 'cep-status' : campo}`; };
const elDe = (chave, campo) => { const id = idDe(chave, campo); return id ? document.getElementById(id) : null; };
const soDigitos = (t) => (t || '').replace(/\D/g, '');

function lerTela(chave) {
    const t = TELAS.get(chave) || {}, g = (c) => (elDe(chave, c)?.value || '').trim();
    const v = { cep: soDigitos(g('cep')), rua: g('rua'), num: g('num'), bairro: g('bairro'), cidade: g('cidade'), uf: g('uf').toUpperCase() };
    if (t.ruaComNumero) { const [r, ...resto] = v.rua.split(','); v.rua = r.trim(); v.num = resto.join(',').trim(); }
    if (t.cidadeComUf) { const [c, u] = v.cidade.split('/'); v.cidade = (c || '').trim(); v.uf = (u || '').trim().toUpperCase(); }
    return v;
}

function escreverTela(chave, r, { soVazios = false } = {}) {
    const t = TELAS.get(chave) || {}, atual = lerTela(chave);
    const set = (campo, valor) => { const el = elDe(chave, campo); if (el && valor && !(soVazios && el.value.trim())) el.value = valor; };
    if (!soVazios) {
        set('rua', r.endereco_rua && t.ruaComNumero && atual.num ? `${r.endereco_rua}, ${atual.num}` : r.endereco_rua);
        if (t.cidadeComUf) set('cidade', [r.endereco_cidade, r.uf].filter(Boolean).join('/'));
        else { set('cidade', r.endereco_cidade); set('uf', r.uf); }
    }
    set('bairro', r.endereco_bairro);
    // o IBGE sempre acompanha o CEP (é o município da nota fiscal)
    const elIbge = elDe(chave, 'ibge');
    if (elIbge) elIbge.value = r.codigo_ibge_municipio || '';
}

function avisar(chave, texto) { const el = elDe(chave, 'status'); if (el) el.textContent = texto || ''; }
function tirarLista(chave) { document.getElementById(`${chave}-cep-lista`)?.remove(); }

function escolherCep(chave, op) {
    const el = elDe(chave, 'cep'); if (!el) return;
    const dig = soDigitos(op.cep);
    el.value = op.cep;
    el.dataset.rzCepBuscado = dig; // o CEP que veio do endereço não dispara a busca de volta
    el.dataset.rzCepAuto = dig;
    el.dispatchEvent(new Event('input', { bubbles: true })); // máscara e validação da própria tela
    escreverTela(chave, op, { soVazios: true });
}

function mostrarLista(chave, opcoes) {
    tirarLista(chave);
    const alvo = elDe(chave, 'status') || elDe(chave, 'cep'); if (!alvo) return;
    const sel = document.createElement('select');
    sel.id = `${chave}-cep-lista`;
    sel.className = elDe(chave, 'cep')?.className || '';
    sel.style.marginTop = '6px';
    sel.setAttribute('aria-label', 'Escolha o CEP');
    sel.innerHTML = '<option value="">Escolha o CEP</option>' + opcoes.map((o, i) =>
        `<option value="${i}">${escapeHtml([o.cep, o.endereco_rua, o.endereco_bairro, o.faixa].filter(Boolean).join(' · '))}</option>`).join('');
    sel.addEventListener('change', () => {
        const op = opcoes[Number(sel.value)]; if (sel.value === '' || !op) return;
        escolherCep(chave, op); avisar(chave, 'CEP escolhido.'); tirarLista(chave);
    });
    alvo.insertAdjacentElement('afterend', sel);
}

async function cepPeloEndereco(chave, pedido) {
    const v = lerTela(chave), el = elDe(chave, 'cep'); if (!el) return;
    // CEP digitado pela pessoa nunca muda; o que o app achou é revisto quando o endereço muda
    const auto = !!v.cep && el.dataset.rzCepAuto === v.cep;
    if (v.cep && !auto) return;
    const vez = (VEZ.get(chave) || 0) + 1; VEZ.set(chave, vez);
    const antes = el.value;
    if (pedido) avisar(chave, 'Buscando...');
    const r = await procurarCep(v);
    if (VEZ.get(chave) !== vez || el.value !== antes) return;
    if (!r.ok && r.motivo === 'incompleto') { if (pedido) avisar(chave, 'Preencha rua, cidade e UF para achar o CEP.'); return; }
    tirarLista(chave);
    if (r.ok && r.certo) { escolherCep(chave, r.certo); avisar(chave, 'CEP encontrado pelo endereço.'); return; }
    if (auto) { el.value = ''; delete el.dataset.rzCepAuto; }
    if (!r.ok) { avisar(chave, { nao_encontrado: 'CEP não encontrado. Confira a rua ou digite o CEP.', rua_grande: 'Rua com muitos CEPs. Digite o CEP.' }[r.motivo] || 'Busca fora do ar. Digite o CEP.'); return; }
    avisar(chave, r.opcoes.length === 1 ? 'Confira a rua e escolha o CEP.' : (v.num ? 'Há mais de um CEP. Escolha o certo.' : 'Informe o número ou escolha o CEP.'));
    mostrarLista(chave, r.opcoes);
}

// Botão "Buscar": com CEP, traz o endereço; sem CEP, procura pelo endereço.
window.rzConsultarCepBloco = async function (chave) {
    const el = elDe(chave, 'cep'), elBtn = document.getElementById(`${chave}-btn-cep`);
    if (!el) return;
    if (elBtn) elBtn.disabled = true;
    try {
        if (!soDigitos(el.value)) { await cepPeloEndereco(chave, true); return; }
        const vez = (VEZ.get(chave) || 0) + 1; VEZ.set(chave, vez);
        tirarLista(chave);
        avisar(chave, 'Buscando...');
        const r = await consultarCep(el.value);
        if (VEZ.get(chave) !== vez) return;
        if (!r.ok) { avisar(chave, r.motivo === 'cep_invalido' ? 'CEP incompleto. Complete ou preencha o endereço.' : 'Não encontrado. Preencha o endereço.'); return; }
        escreverTela(chave, r);
        avisar(chave, r.codigo_ibge_municipio ? `Município: ${r.endereco_cidade || ''}${r.uf ? '/' + r.uf : ''} · IBGE ${r.codigo_ibge_municipio}` : '');
    } finally { if (elBtn) elBtn.disabled = false; }
};

// Busca sozinha quando o CEP completa 8 dígitos (1 vez por CEP)
window.rzCepDigitado = function (chave) {
    const el = elDe(chave, 'cep');
    const dig = soDigitos(el?.value);
    if (dig.length !== 8 || el.dataset.rzCepBuscado === dig) return;
    el.dataset.rzCepBuscado = dig;
    window.rzConsultarCepBloco(chave);
};

// Rua, número, bairro, cidade ou UF mudou (ou o CEP vazio ganhou foco): procura o CEP se já dá
window.rzEnderecoMudou = function (chave) { cepPeloEndereco(chave, false); };

export function ligarEndereco(chave, ids, opcoes = {}) {
    const cep = document.getElementById(ids.cep); if (!cep) return;
    const campos = { ...ids };
    if (!campos.status) {
        campos.status = `${chave}-cep-status`;
        if (!document.getElementById(campos.status)) {
            const st = document.createElement('span');
            st.id = campos.status; st.className = 'rz-hint'; st.style.display = 'block';
            if (!cep.value.trim()) st.textContent = opcoes.dica || DICA_CEP;
            cep.parentElement.appendChild(st);
        }
    }
    TELAS.set(chave, { ids: campos, ruaComNumero: !!opcoes.ruaComNumero, cidadeComUf: !!opcoes.cidadeComUf });
    if (cep.dataset.rzEndLigado) return;
    cep.dataset.rzEndLigado = '1';
    cep.addEventListener('input', () => window.rzCepDigitado(chave));
    cep.addEventListener('focus', () => window.rzEnderecoMudou(chave));
    ['rua', 'num', 'bairro', 'cidade', 'uf'].forEach(c => { if (ids[c]) document.getElementById(ids[c])?.addEventListener('change', () => window.rzEnderecoMudou(chave)); });
}

// ============================================================================
// COPIAR DE OUTRO ATIVO — COPIA os campos pro bloco de destino, não vincula
// (decisão do Nicola: editar depois não pode afetar a origem). `listaAtivos`
// é responsabilidade de quem chama (normalmente os ativos da mesma empresa
// com endereço preenchido) — este módulo não sabe buscar ativo nenhum
// sozinho, só orquestra a cópia depois de escolhido.
//
// Devolve o HTML da lista de escolha (nunca null — string vazia quando não
// há candidato), pra quem chamar decidir COMO mostrar (modalGenerico,
// bottom sheet, o que já usa na tela de origem) — mesma filosofia "zero
// dependência" dos outros módulos comum-*.js (comum-pessoas.js,
// comum-minha-empresa.js: nenhum deles importa de cofre-ui.js; quem monta
// a UI ao redor é sempre quem chama).
// ============================================================================
export function botaoCopiarDeAtivo(prefixo, listaAtivos) {
    const comEndereco = (listaAtivos || []).filter(a => a.endereco_rua || a.endereco_cidade);
    if (comEndereco.length === 0) return '';

    return `<div class="space-y-1">` + comEndereco.map(a => `
        <button type="button" onclick="window.rzCopiarEnderecoDeAtivo && window.rzCopiarEnderecoDeAtivo('${prefixo}', ${JSON.stringify(a).replace(/"/g, '&quot;')})"
            class="w-full text-left p-3 rounded-xl border" style="border-color:var(--line)">
            <div class="text-sm font-bold">${escapeHtml(a.nome_exibicao || 'Ativo sem nome')}</div>
            <div class="text-xs" style="color:var(--muted)">${escapeHtml([a.endereco_rua, a.endereco_num, a.endereco_bairro, a.endereco_cidade].filter(Boolean).join(', '))}</div>
        </button>
    `).join('') + `</div>`;
}

// Bridge pro onclick do item da lista — cópia de verdade, campo a campo.
// É um `window.rz*` (mesmo padrão de window.abrirFichaAtivoNoChip etc.),
// não um import — mantém este módulo sem dependência de nenhum outro.
window.rzCopiarEnderecoDeAtivo = function (prefixo, ativo) {
    const set = (id, valor) => { const el = document.getElementById(`${prefixo}-${id}`); if (el) el.value = valor || ''; };
    set('cep', ativo.cep);
    set('rua', ativo.endereco_rua);
    set('num', ''); // número NÃO copia — é específico da unidade, não do endereço-base
    set('comp', '');
    set('bairro', ativo.endereco_bairro);
    set('cidade', ativo.endereco_cidade);
    set('uf', ativo.uf);
    set('ibge', ativo.codigo_ibge_municipio);
    // Fecha o modal se foi aberto via modalGenerico (cofre-ui.js) — mesmo
    // efeito de fecharModal('modal-generico'), sem precisar importar.
    document.getElementById('modal-generico')?.classList.add('hidden');
    window.dispatchEvent(new CustomEvent('rz:endereco-copiado', { detail: { prefixo } }));
};
