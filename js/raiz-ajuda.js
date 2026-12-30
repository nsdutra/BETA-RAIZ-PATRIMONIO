// ============================================================================
// raiz-ajuda.js — Raiz Patrimônio · dúvidas na barra da Raiz IA: resposta com atalho, vídeo e valores do plano, e contato com a equipe
// Versão: 1.6.0 · 30/12/2026
//
// v1.6.0 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; PLANO_EXECUCAO_I_DAS_TELAS_RAIZ v1.0.0, de acordo do Nicola 30/12 11:57)
// — o "i" dentro de formulário aberto por cima de outro não perde o que foi digitado; texto de apoio dos formulários de investimento vem do banco. Versão anterior: 1.5.0.
//
// v1.5.0 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; PLANO_EXECUCAO_I_DAS_TELAS_RAIZ v1.0.0, de acordo do Nicola 30/12
// 11:57) — o "i" das telas abre este painel (explicar, explicarTexto): texto do banco (faq.i_nn), número da tela com frase reserva, "Isso
// ajudou?" e, por cima de um formulário, sem fechá-lo. Na barra, "o que é…" também procura nas explicações. Versão anterior: 1.4.0 · 30/12/2026
//
// v1.4.0 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; Nicola 30/12 11:36) — preço do Raiz mostra o plano de hoje com o
// que está perto do limite (80%), o próximo passo (limites que aumentam e funções que libera) e, no maior plano, os ramos que dá para somar.
// O uso marca o que está perto ou no limite. Versão anterior: 1.3.0 · 30/12/2026
//
// v1.3.0 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; de acordo do Nicola 30/12 03:02) — BARRA ÚNICA: a dúvida é
// escrita na mesma barra das ações; saem a tela de assuntos e a segunda busca. "Falar com a equipe" vira porta própria. Frase que serve para
// fazer e para aprender ("recibo do apto 81") oferece as duas saídas. Bloco vivo nos passos ({v: precos | limites | uso | ramos}): plano,
// preço e limite vêm do cadastro na hora, nunca escritos no texto. Versão anterior: 1.2.0 · 30/12/2026
//
// v1.2.0 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; de acordo do Nicola 30/12 01:50) — atalhos das 20 respostas novas
// (o que dá para controlar, uso geral e Família). A busca abre direto a resposta que é a própria pergunta ("o que posso controlar?"),
// separa "controlar" de "contrato" e ignora "sistema" e "app".
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.6.0';

const VIDEO_OK = /^https:\/\/app\.raizpatrimonio\.com\.br\/ajuda-[a-z0-9-]+\.mp4$/;

let lista = null, listaDe = null, pilha = [], duvida = '';
let porCima = false, doI = null; // aberto pelo "i" de uma tela: não derruba o que está embaixo, e voltar fecha

const esc = (t) => rzEsc(t);
const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ic = (k) => `<svg data-lucide="${esc(k)}"></svg>`;
const limpo = (t) => String(t || '').replace(/\[[a-z0-9-]*\|([^\]]*)\]/g, '$1');
const achar1 = (c) => (lista || []).find(x => x.codigo === c);
const iniciais = () => String(document.querySelector('.rz-hdr .rz-avatar')?.textContent || '').trim().slice(0, 2) || 'EU';
const rico = (t) => esc(t).replace(/\[([a-z0-9-]*)\|([^\]]*)\]/g, (_, k, r) => '<span class="rz-aj-chip">' +
    (k === 'sol' ? `<i class="rz-aj-sol">${ic('sparkles')}</i>` : k === 'iniciais' ? `<i class="rz-aj-av">${esc(iniciais())}</i>` : k ? ic(k) : '') + r + '</span>');

async function carregar() {
    const cli = CLIENTE_ID_SUPABASE;
    if (lista && listaDe === cli) return lista;
    const { data, error } = await dbAuth.rpc('fn_ajuda_listar', { p_cliente_id: cli });
    if (error) throw error;
    lista = Array.isArray(data) ? data : []; listaDe = cli;
    return lista;
}

// Uso da Ajuda no registro de navegação: só código, nunca texto. Falha aqui não atrapalha a leitura.
function registrar(c, t, via) {
    const de = String(document.querySelector('.tab-content.active')?.id || '').replace(/^tab-/, '');
    const ev = { c, t, via, ha: 0 };
    if (/^[a-z][a-z0-9_.-]{1,59}$/.test(de)) ev.de = de;
    try { dbAuth.rpc('fn_log_navegar', { p_cliente_id: CLIENTE_ID_SUPABASE, p_eventos: [ev] }).then(() => {}, () => {}); } catch (_) { /* sem rede */ }
}

// ---------------------------------------------------------------- busca
const PARE = new Set(('como que qual quais para pra pelo pela com uma um dos das meu minha onde faco faz fazer quero posso preciso raiz por sem nao acho achar estou esta tem ver sao consigo ' +
    'de da do no na nos nas os as em ao aos ou me se eu ja la so te vc oq pq sistema app aplicativo vejo').split(' '));
// verbo sozinho não diz o assunto: "como lanço um CDB" não é "como lanço uma despesa"
const VERBO = /^(lanc|cadas|regis|coloc|adici|inclu|inser|cria|crio|vejo|abro|abrir|mand|envi|impor|uso|usar|usa$|mud|troc|salv|edit|apag|exclu|acess|entr|funci|serve|ligo|ligar)/;
const palavras = (t) => norm(t).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !PARE.has(w)).map(w => w.length > 5 ? w.slice(0, w.startsWith('contr') ? 6 : 5) : w);
const textoDe = (x) => norm([x.pergunta, ...(x.formas || [])].join(' '));
const corpoDe = (x) => norm(limpo([x.resposta, ...(x.passos || []).map(s => s.t || s.o || s.h || s.d)].join(' ')));
// palavra curta (IR, CDB, mês) só vale inteira; as outras, pelo começo
const tem = (texto, w) => w.length > 3 ? texto.includes(w) : new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`).test(texto);
const temAssunto = (t) => { const p = palavras(t); return !p.length || p.some(w => !VERBO.test(w)); };
const frase = (t) => norm(t).replace(/[^a-z0-9]+/g, ' ').trim();
// explicação de cartão ou campo (o "i" das telas) só concorre em "o que é…": não disputa com os passos
const EXPLICA = /^o que (e|sao|significa|significam|quer dizer|mede)\b/;
const ehI = (c) => String(c).startsWith('faq.i_');
const paraBusca = (t) => EXPLICA.test(norm(t).trim()) ? lista : lista.filter(x => !ehI(x.codigo));
// respostas que cobrem a frase INTEIRA, com o assunto no título ou nas formas de perguntar; a melhor primeiro
function buscar(t) {
    // a frase inteira é o título ou uma das formas: é essa (vale também para frase só de palavras comuns, "o que posso fazer")
    const base = paraBusca(t), k = frase(t), e = k ? base.filter(x => [x.pergunta, ...(x.formas || [])].some(f => frase(f) === k)) : [];
    if (e.length) return e;
    // "o que é TIR": o nome é o de uma explicação (ou de uma parte dela)
    if (base === lista) {
        const n = frase(norm(t).trim().replace(EXPLICA, '')).replace(/^(o|a|os|as|um|uma) /, ''), I = lista.filter(x => ehI(x.codigo));
        const f = I.filter(x => (x.formas || []).some(y => frase(y) === n)), h = f.length ? f : I.filter(x => (x.passos || []).some(p => p.h && frase(p.h) === n));
        if (n && h.length) return h;
    }
    if (!palavras(t).length) return e;
    return base.map(x => [pontos(t, x), x]).filter(y => y[0]).sort((a, b) => b[0] - a[0]).map(y => y[1]);
}
function pontos(t, x) {
    const p = palavras(t), chave = p.filter(w => !VERBO.test(w)), a = textoDe(x), b = corpoDe(x), titulo = norm(x.pergunta);
    const cobre = p.every(w => tem(a, w) || tem(b, w)) && (chave.length ? chave : p).some(w => tem(a, w));
    return cobre ? p.reduce((s, w) => s + (tem(titulo, w) ? 3 : tem(a, w) ? 2 : 1), 0) : 0;
}
// a pergunta escrita é a própria resposta (título ou uma das formas), em qualquer ordem: abre essa, mesmo que outras também casem
function igual(t, l) {
    const chave = (x) => [...new Set(palavras(x))].sort().join(' '), k = chave(t);
    const e = k ? l.filter(x => [x.pergunta, ...(x.formas || [])].some(f => chave(f) === k)) : [];
    return e.length === 1 ? e : l;
}
// Só responde sozinha a pergunta de uso ("como mando o recibo?") em que TODAS as palavras casam com um assunto. Nome de pessoa, de bem
// ou qualquer palavra de fora ("como está o aluguel da Maria?") segue o caminho de sempre da Raiz IA.
const PERGUNTA = /^(como|onde|o que o (raiz|app|sistema) faz|o que (e|sao|significa|significam|quer dizer|mede|(posso|da para) (controlar|cadastrar|acompanhar|fazer))|quais (sao )?(os )?(tipos|planos|limites|ramos|precos|relatorios)|qual (e )?(o )?(preco|limite)|(posso|da para|consigo|tem como) [a-z]+r|quant[oa]s [a-z ]+ posso|para que|pra que|por onde|quanto custa|esqueci|nao consigo entrar)\b(?! (esta|estao|anda|andam|foi|foram|vai|vao|ficou)\b)/;
function certeira(t) {
    if (!PERGUNTA.test(norm(t).trim())) return null;
    const l = igual(t, buscar(t));
    if (l.length !== 1 && !temAssunto(t)) return null;
    if (l.length > 1 && pontos(t, l[0]) > pontos(t, l[1])) return [l[0]]; // uma é claramente a melhor
    return l.length && l.length <= 3 ? l : null; // muitas: a Raiz IA escolhe
}
const achados = new Map(); // pergunta → respostas que servem

// ---------------------------------------------------------------- telas
function cabecalho(titulo, linha) {
    return rzSheetCabecalho(titulo, linha).replace('<div class="rz-sh-h">', `<div class="rz-sh-h"><button type="button" class="rz-x" data-aj="voltar" aria-label="Voltar">${ic('chevron-left')}</button>`);
}
const linha = (x) => `<button type="button" class="rz-aj-l" data-aj-ir="${esc(x.codigo)}"><span>${esc(x.pergunta)}</span>${ic('chevron-right')}</button>`;

const CONTATO = () => `<div class="rz-aj-lista">
    <a class="rz-aj-a" href="https://wa.me/5511947461828" target="_blank" rel="noopener"><i class="rz-aj-ic">${ic('message-circle')}</i><b>WhatsApp<small>Equipe da Raiz</small></b>${ic('chevron-right')}</a>
    <a class="rz-aj-a" href="mailto:contato@raizpatrimonio.com.br" target="_blank" rel="noopener"><i class="rz-aj-ic">${ic('mail')}</i><b>E-mail<small>contato@raizpatrimonio.com.br</small></b>${ic('chevron-right')}</a>
    <button type="button" class="rz-aj-a" data-aj-ir="chamado"><i class="rz-aj-ic">${ic('life-buoy')}</i><b>Contar um problema ou sugestão</b>${ic('chevron-right')}</button></div>
    <p class="rz-aj-pe">Raiz Patrimônio · ${esc(APP_VERSAO)}</p>`;

const telaContato = () => [cabecalho('Falar com a equipe', 'A equipe da Raiz responde'), CONTATO()];
function telaBusca(t) {
    const l = achados.get(t) || [];
    return [cabecalho('Qual destas ajuda?', `“${t.slice(0, 80)}”`), `<div class="rz-aj-lista rz-aj-solta">${l.slice(0, 3).map(linha).join('')}</div>`];
}
function passosHtml(x) {
    let h = '', n = 0, tipo = '';
    const um = (x.passos || []).filter(p => p.t).length === 1; // passo único não leva número
    const fecha = () => { if (tipo) h += `</${tipo}>`; tipo = ''; };
    const atalho = (p) => p.a ? ` <button type="button" class="rz-aj-at" data-aj-at="${esc(p.a.k)}">${esc(p.a.r)}${ic('chevron-right')}</button>` : '';
    for (const p of x.passos || []) {
        if (p.d) continue;
        if (p.v) { fecha(); h += `<div class="rz-card rz-list" style="margin-bottom:12px" data-aj-vivo="${esc(p.v)}">${rzSkeletonSeguro('linhas', 3)}</div>`; continue; }
        if (p.h) { fecha(); h += `<h4 class="rz-aj-h">${esc(p.h)}${atalho(p)}</h4>`; n = 0; continue; }
        const solto = p.o || um, alvo = solto ? 'ul' : 'ol';
        if (tipo !== alvo) { fecha(); h += `<${alvo} class="rz-aj-ps">`; tipo = alvo; }
        h += `<li><i>${solto ? '' : ++n}</i><div>${rico(p.o || p.t)}${atalho(p)}</div></li>`;
    }
    fecha();
    return h;
}
function telaResposta(x) {
    const d = (x.passos || []).find(p => p.d)?.d;
    const video = x.video && VIDEO_OK.test(x.video) ? ` <button type="button" class="rz-aj-vd" data-aj="video" aria-label="Ver o vídeo, ${Number(x.video_s) || 0} segundos"><i class="rz-aj-sol">${ic('play')}</i>${Number(x.video_s) || ''} s</button>` : '';
    const veja = (x.veja || []).map(achar1).filter(Boolean).slice(0, 2);
    return [cabecalho(x.pergunta), `<p class="rz-aj-r">${esc(limpo(x.resposta))}${video}</p>${passosHtml(x)}${d ? `<p class="rz-aj-d">${esc(limpo(d))}</p>` : ''}` +
        (veja.length ? `<div class="rz-aj-vj"><span>Veja também</span>${veja.map(v => `<button type="button" data-aj-ir="${esc(v.codigo)}">${esc(v.pergunta)}</button>`).join('')}</div>` : '') +
        ajudouHtml];
}
const contexto = () => { if (doI?.texto != null) return { t: doI.titulo }; const v = pilha.slice(0, -1).reverse().find(p => p.startsWith('faq.') || p.startsWith('?')); return v ? { x: achar1(v), t: v[0] === '?' ? v.slice(1) : '' } : { t: duvida }; };
function telaChamado() {
    const { x, t } = contexto();
    const assunto = x ? x.pergunta : t || 'Problema ou sugestão';
    return [cabecalho('Mandar para a equipe', 'Confira e envie'), `<p class="rz-aj-p"><b>Assunto</b><br>${esc(assunto)}</p>
        <div class="rz-f"><label for="rz-aj-tx">O que aconteceu</label><textarea id="rz-aj-tx" rows="4" placeholder="Conte com as suas palavras"></textarea></div>
        <p class="rz-aj-d">Vai junto: ${x ? 'a resposta que você leu, ' : ''}a tela em que você está e a versão do app.</p>
        <button type="button" class="rz-btn rz-btn-1 rz-wide" data-aj="enviar">Enviar</button>`];
}

// o "i" das telas: passos em pares { h: nome, k: item } + { o: texto com {valor}, r: reserva sem o valor }
function explicaHtml(x, { item, valores = {}, extra = [] } = {}) {
    const L = [...extra]; let nome = '', usa = true;
    for (const p of x.passos || []) {
        if (p.h) { nome = p.h; usa = !item || p.k === item; continue; }
        if (!usa || !p.o) continue;
        const falta = [...p.o.matchAll(/\{([a-z_]+)\}/g)].some(m => valores[m[1]] == null || valores[m[1]] === '');
        const v = falta ? p.r : p.o.replace(/\{([a-z_]+)\}/g, (_, k) => valores[k]);
        if (v) L.push([nome, v]);
    }
    return L.length ? `<div class="rz-card"><div class="rz-kv">${L.map(([r, v]) => `<div class="rz-full">${r && !(item && L.length === 1) ? `<small>${esc(r)}</small>` : ''}<b style="font-weight:500;font-size:var(--fs-sec,12.5px)">${esc(limpo(v))}</b></div>`).join('')}</div></div>` : '';
}
const ajudouHtml = '<p class="rz-aj-aj">Isso ajudou? <button type="button" data-aj="sim">Sim</button><button type="button" data-aj="nao">Não</button></p>';
// pergunta da barra sobre uma parte ("o que é TIR"): mostra só ela
const parteDe = (x) => { const n = palavras(duvida.replace(/significam?|quer dizer|mede/i, '')).sort().join(' '); return n && (x.passos || []).find(p => p.k && palavras(p.h).sort().join(' ') === n)?.k; };
function telaExplica(x) {
    const o = doI?.codigo === x.codigo ? doI : { item: parteDe(x) }, nome = o.item && (x.passos || []).find(p => p.k === o.item)?.h;
    const t = o.titulo || nome || x.pergunta;
    return [doI ? rzSheetCabecalho(t) : cabecalho(t), explicaHtml(x, o) + ajudouHtml];
}
const montar = (html, classe) => {
    const s2 = porCima && document.getElementById('rz-sheet-2');
    if (!s2) return abrirSheet(html, { classe, empilhar: porCima });
    s2.className = `rz-sheet rz-n2 rz-n2-on ${classe}`; s2.innerHTML = '<div class="rz-grab"></div>' + html; rzIcones();
    return s2;
};
// o que está embaixo fica de pé. Se já é o segundo nível, os campos saem para o lado (os mesmos elementos, com o que foi digitado) e voltam ao fechar
function porCimaDaTela() {
    porCima = !!document.getElementById('rz-veil')?.classList.contains('rz-on');
    const s2 = porCima && document.getElementById('rz-sheet-2');
    if (!s2 || s2.classList.contains('rz-ajuda')) return;
    const nos = document.createDocumentFragment(), classe = s2.className, aoFechar = s2._aoFechar, toque = s2.onclick;
    nos.append(...s2.childNodes);
    s2._aoFechar = () => {
        const n = abrirSheet('', { empilhar: true });
        if (n.id !== 'rz-sheet-2') return;
        n.className = classe; n.replaceChildren(nos); n._aoFechar = aoFechar; n.onclick = toque;
    };
    s2.classList.add('rz-ajuda');
}
/** Texto de apoio de um formulário que é o mesmo do "i": <p data-i-txt="faq.i_24:aplicacao">. */
export async function preencher() {
    try { await carregar(); } catch (e) { console.warn('[ajuda] texto:', e?.message || e); lista = null; return false; }
    document.querySelectorAll('[data-i-txt]').forEach(el => {
        const [c, k] = el.dataset.iTxt.split(':'), P = achar1(c)?.passos || [], i = P.findIndex(p => p.h && p.k === k);
        const t = i >= 0 ? limpo(P[i + 1]?.o || '') : ''; const alvo = el.querySelector('span') || el; if (alvo.textContent !== t) alvo.textContent = t;
    });
    return true;
}
/** "i" de uma tela. o: { item: só uma parte, valores: { nome: texto }, extra: [[nome, texto]] antes, titulo }. */
export async function explicar(codigo, o = {}) {
    porCimaDaTela(); pilha = [codigo]; doI = { ...o, codigo };
    if (!lista || listaDe !== CLIENTE_ID_SUPABASE) {
        const s = montar(rzSheetCabecalho(o.titulo || 'Explicação') + `<div class="rz-sh-b">${rzSkeletonSeguro('linhas', 3)}</div>`, 'rz-ajuda');
        try { await carregar(); } catch (e) { console.warn('[ajuda] i:', e?.message || e); lista = null; }
        if (!s.isConnected || !document.getElementById('rz-veil')?.classList.contains('rz-on') || pilha[0] !== codigo) return true; // fechou antes de chegar
    }
    if (achar1(codigo)) { pintar(); return true; }
    const s = montar(rzSheetCabecalho(o.titulo || 'Explicação') + `<div class="rz-sh-b">${explicaHtml({}, o)}<p class="rz-aj-d">Não consegui carregar a explicação agora.</p><button type="button" class="rz-btn rz-btn-2 rz-wide" data-aj="de-novo">Tentar de novo</button></div>`, 'rz-ajuda');
    s.onclick = tocar;
    return true;
}
/** "i" de um campo cujo texto já veio com a tela (cadastro de campos): mesmo painel. */
export function explicarTexto(titulo, texto, codigo) {
    porCimaDaTela(); pilha = [codigo]; doI = { codigo, titulo, texto };
    pintar(); return true;
}

function pintar(manter) {
    const v = pilha[pilha.length - 1];
    const antes = manter ? document.querySelector('.rz-ajuda .rz-sh-b')?.scrollTop : 0;
    const x = v.startsWith('faq.') ? achar1(v) : null;
    const i = doI?.texto != null && v === doI.codigo;
    const [cab, corpo] = i ? [rzSheetCabecalho(doI.titulo), explicaHtml({}, { extra: [['', doI.texto]] }) + ajudouHtml] : v === 'chamado' ? telaChamado() : x && ehI(x.codigo) ? telaExplica(x) : v[0] === '?' ? telaBusca(v.slice(1)) : x ? telaResposta(x) : telaContato();
    const sheet = montar(cab + `<div class="rz-sh-b">${corpo}</div>`, doI && v !== 'chamado' ? 'rz-ajuda' : 'rz-cheio rz-ajuda');
    if (antes) sheet.querySelector('.rz-sh-b').scrollTop = antes;
    sheet.onclick = tocar;
    sheet.querySelectorAll('[data-aj-vivo]').forEach(encherVivo);
}
const sairDoI = () => { porCima = false; doI = null; };
function ir(v, via = 'lista') {
    if (v.startsWith('faq.') && !achar1(v)) return;
    pilha.push(v); pintar();
    if (v.startsWith('faq.')) registrar('ajuda.abrir', v, via);
}

async function tocar(ev) {
    const b = ev.target.closest('button'); if (!b || !b.closest('.rz-ajuda')) return;
    const d = b.dataset, atual = pilha[pilha.length - 1];
    if (d.ajIr) return ir(d.ajIr, atual.startsWith('faq.') ? 'veja' : 'lista');
    if (d.ajAt) { registrar('ajuda.atalho', atual, 'atalho'); return executar(d.ajAt); }
    if (d.aj === 'voltar') { pilha.pop(); return pilha.length ? pintar() : doI ? fecharSheet() : abrirSheetRaizIA(); }
    if (d.aj === 'de-novo') { const { codigo, ...o } = doI; fecharSheet(); return explicar(codigo, o); }
    if (d.aj === 'sim') { registrar('ajuda.atalho', atual, 'ajudou'); b.closest('.rz-aj-aj').textContent = 'Obrigado!'; return; }
    if (d.aj === 'nao') { registrar('ajuda.atalho', atual, 'nao_ajudou'); return ir('chamado'); }
    if (d.aj === 'video') return tocarVideo(b, achar1(atual));
    if (d.aj === 'video-x') { const c = b.closest('.rz-aj-tv'); document.querySelector('.rz-aj-vd').hidden = false; c.remove(); return; }
    if (d.aj === 'enviar') return enviar(b);
}

// o vídeo só é baixado aqui, depois do toque
function tocarVideo(b, x) {
    const c = document.createElement('div'); c.className = 'rz-aj-tv';
    c.innerHTML = `<button type="button" data-aj="video-x" aria-label="Fechar o vídeo">${ic('x')}</button><video controls playsinline src="${esc(x.video)}"></video>`;
    c.querySelector('video').addEventListener('error', () => { c.remove(); b.hidden = false; rzAvisar('O vídeo não abriu agora. Os passos estão logo abaixo.', 'aviso'); });
    b.hidden = true; b.closest('p').after(c); rzIcones();
    const v = c.querySelector('video'); v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    registrar('ajuda.atalho', x.codigo, 'video');
}
async function enviar(b) {
    const texto = document.querySelector('#rz-aj-tx').value.trim();
    if (texto.length < 3) { rzAvisar('Conte em poucas palavras o que aconteceu.', 'aviso'); return; }
    const { x, t } = contexto(), tela = String(document.querySelector('.tab-content.active')?.id || '').replace(/^tab-/, '');
    b.disabled = true;
    try {
        const { enviarSugestao } = await import('./comum-sobre.js');
        await enviarSugestao({ dbAuth, clienteId: CLIENTE_ID_SUPABASE, pessoaId: pessoaIdLogada },
            `${x ? x.pergunta + ' ' : t ? t + ': ' : ''}${texto}\n\n${x ? `Resposta lida: ${x.codigo} (versão ${x.versao}). ` : ''}Tela: ${tela}. App: ${APP_VERSAO}.`);
        fecharSheet(); rzAvisar('Enviado. A equipe da Raiz vai ler.', 'sucesso');
    } catch (e) { b.disabled = false; console.warn('[ajuda] chamado:', e?.message || e); rzAvisar('Não deu para enviar agora. O texto continua aqui.', 'erro'); }
}

// ---------------------------------------------------------------- bloco vivo: plano, preço, limite e uso lidos na hora
const ESCADA = ['essencial', 'essencial_ampliado', 'patrimonio', 'patrimonio_ampliado', 'plus', 'plus_ampliado', 'Premium', 'premium_ampliado'];
const COTAS = [['cofre.ativos.criar', 'ativos'], ['contratos.criar', 'contratos'], ['cofre.controles.criar', 'itens de controle'], ['pessoas.criar', 'pessoas'],
    ['ia.usar', 'usos da Raiz IA por mês'], ['storage.usar', 'no Cofre']];
const reais = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: Number(n) % 1 ? 2 : 0 });
const cota = (c, n) => c === 'storage.usar' ? `${(Number(n) / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} GB` : Number(n).toLocaleString('pt-BR');
const linhaV = (a, b, c = '') => `<div class="rz-row"><div class="rz-tx"><b>${esc(a)}</b>${b ? `<span style="white-space:pre-line">${esc(b)}</span>` : ''}</div>${c ? `<div class="rz-rt"><b>${esc(c)}</b></div>` : ''}</div>`;
const ler = async (p) => { const { data, error } = await p; if (error) throw error; return data; };
const SEM_PRECO = '<p class="rz-aj-d">Quem administra a empresa vê os preços em Licença e plano.</p>';
const PERTO = 0.8; // 80% do limite
const grupoV = (t) => `<h4 class="rz-aj-h" style="margin:12px 0 2px">${esc(t)}</h4>`;
/** Uso de cada cota da empresa: [{ f, nome, usado, limite, pct, texto }]. Cota sem limite fica fora. */
async function lerUso() {
    const r = await Promise.all(COTAS.map(([f]) => ler(dbAuth.rpc('fn_verificar_limite', { p_cliente_id: CLIENTE_ID_SUPABASE, p_modulo: 'imoveis', p_funcionalidade: f }))));
    return COTAS.map(([f, n], i) => { const u = Array.isArray(r[i]) ? r[i][0] : r[i]; if (!u || !u.limite) return null;
        const usado = Number(u.usado || 0); return { f, nome: f === 'storage.usar' ? 'espaço no Cofre' : n, usado, limite: u.limite, pct: usado / u.limite, texto: `${cota(f, usado)} de ${cota(f, u.limite)}` }; }).filter(Boolean);
}
// funções que valem ser citadas ao subir de plano; o nome vem do cadastro
const DESTAQUES = ['conciliacao.ver', 'minutas.gerar', 'vitrine.gerar', 'repasses.ver', 'relatorios.informe_ir', 'familia.saude.ver', 'familia.funcionarios', 'holerite.reembolso',
    'relatorios.contador', 'fiscal.documentos', 'relatorios.retiradas_extraordinarias', 'cartao.importar', 'relatorios.fluxo_caixa', 'relatorios.executivo', 'relatorios.gerencial', 'resultados.metas', 'relatorios.analise_despesas', 'financeiro.contas.ver'];
/** O que muda do plano "de" para o "para": limites (com o de hoje) e funções que passam a existir, só dos ramos da empresa. */
async function ganhos(de, para, usos) {
    const [pf, fs] = await Promise.all([
        ler(dbAuth.from('plano_funcionalidade').select('plano_codigo, funcionalidade_codigo, limite').in('plano_codigo', [de, para]).in('funcionalidade_codigo', [...DESTAQUES, ...COTAS.map(c => c[0])])),
        ler(dbAuth.from('funcionalidades').select('codigo, nome_comercial, ramo_exigido').in('codigo', DESTAQUES))]);
    const no = (p, f) => pf.find(x => x.plano_codigo === p && x.funcionalidade_codigo === f);
    // ramo contratado pode somar limite: parte do que vale hoje e aplica a diferença entre os planos
    const limites = COTAS.map(([f, n]) => { const a = no(de, f)?.limite, b = no(para, f)?.limite, hoje = usos.find(u => u.f === f)?.limite;
        return a == null || b == null || a === b || !hoje ? '' : `${cota(f, hoje + b - a)} ${n} (hoje ${cota(f, hoje)})`; }).filter(Boolean).join(' · ');
    const nomes = DESTAQUES.filter(f => no(para, f) && !no(de, f)).map(f => fs.find(x => x.codigo === f)).filter(x => x && (!x.ramo_exigido || x.ramo_exigido.some(r => rzRamoLiberado(r)))).map(x => x.nome_comercial);
    return { limites, funcoes: nomes.slice(0, 6).join(', ') + (nomes.length > 6 ? ' e mais' : '') };
}
const VIVO = {
    // o plano de hoje com o que está perto do limite, o próximo passo (o que aumenta e o que libera) e os outros
    async precos() {
        const usos = (await lerUso()).sort((a, b) => b.pct - a.pct), cheios = usos.filter(u => u.pct >= PERTO), maior = usos[0];
        const frase = cheios.length ? cheios.map(u => `${u.pct >= 1 ? 'No limite' : 'Perto do limite'}: ${u.nome} (${u.texto})`).join('\n')
            : maior && maior.usado ? `Nenhum limite perto. O mais usado: ${maior.nome} (${maior.texto})` : '';
        if (!podeUsar('licenca.contratar').ok) return (frase ? linhaV('Seu plano hoje', frase) : '') + SEM_PRECO;
        const o = await ler(dbAuth.rpc('fn_ofertas_renovacao', { p_cliente_id: CLIENTE_ID_SUPABASE })) || [];
        const cods = ESCADA.filter(c => o.some(x => x.plano_codigo === c));
        if (!cods.length) throw new Error('sem ofertas');
        const linhaP = (c, sub) => {
            const de = (p) => o.find(x => x.plano_codigo === c && x.periodo === p), m = de('mensal'), t = de('trimestral'), a = de('anual');
            const [v, un, resto] = m ? [m.preco, '/mês', [t && `trimestre ${reais(t.preco)}`, a && `ano ${reais(a.preco)}`]] : t ? [t.preco, '/trimestre', [a && `ano ${reais(a.preco)}`]] : [a.preco, '/ano', []];
            return linhaV(o.find(x => x.plano_codigo === c).plano_nome, [resto.filter(Boolean).join(' · '), ...sub].filter(Boolean).join('\n'), reais(v) + un);
        };
        const linhaG = (c, g) => linhaP(c, []) + (g.limites ? linhaV('Como ficam os limites', g.limites) : '') + (g.funcoes ? linhaV('O que libera', g.funcoes) : '');
        const atual = o[0].plano_atual, i = ESCADA.indexOf(atual), acima = cods.filter(c => ESCADA.indexOf(c) > i), prox = acima[0], usados = [atual];
        let h = grupoV('Seu plano hoje') + (cods.includes(atual) ? linhaP(atual, [frase]) : linhaV('Plano atual', frase));
        if (prox) {
            const g = await ganhos(atual, prox, usos);
            h += grupoV('Próximo passo') + linhaG(prox, g); usados.push(prox);
            // o Ampliado só aumenta o espaço: mostra também o primeiro que traz função nova
            if (!g.funcoes) for (const c of acima.slice(1)) { const f = await ganhos(atual, c, usos); if (f.funcoes) { h += grupoV('Para liberar funções') + linhaG(c, f); usados.push(c); break; } }
        } else {
            let mais = [];
            try { mais = ((await ler(dbAuth.rpc('fn_ramos_ofertas', { p_cliente_id: CLIENTE_ID_SUPABASE })))?.ramos || []).filter(x => !x.contratado && !x.em_breve && x.preco != null); } catch (_) { /* sem os ramos, fica o plano */ }
            h += grupoV('Próximo passo') + linhaV('Você já está no maior plano', mais.length ? 'Dá para somar ramos:' : 'Precisa de mais espaço? Fale com a equipe.') + mais.map(x => linhaV(x.nome, x.descricao, reais(x.preco) + '/mês')).join('');
        }
        const outros = cods.filter(c => !usados.includes(c));
        return h + (outros.length ? grupoV('Outros planos') + outros.map(c => linhaP(c, [])).join('') : '') + '<p class="rz-aj-d">Ramo a mais soma à parte.</p>';
    },
    async limites() {
        const [pf, pl] = await Promise.all([ler(dbAuth.from('plano_funcionalidade').select('plano_codigo, funcionalidade_codigo, limite').in('plano_codigo', ESCADA).in('funcionalidade_codigo', COTAS.map(c => c[0]))),
            ler(dbAuth.from('planos').select('codigo, descricao').in('codigo', ESCADA).eq('ativo', true))]);
        const h = ESCADA.filter(c => pl.some(p => p.codigo === c)).map(c => linhaV(pl.find(p => p.codigo === c).descricao, COTAS.map(([f, n]) => {
            const x = pf.find(y => y.plano_codigo === c && y.funcionalidade_codigo === f); return x && x.limite != null ? `${cota(f, x.limite)} ${n}` : ''; }).filter(Boolean).join(' · '))).join('');
        if (!h) throw new Error('sem limites');
        return h;
    },
    async uso() {
        const h = (await lerUso()).map(u => linhaV(u.nome.charAt(0).toUpperCase() + u.nome.slice(1), u.pct >= 1 ? 'No limite' : u.pct >= PERTO ? 'Perto do limite' : '', u.texto)).join('');
        return h || '<p class="rz-aj-d">O seu plano não tem limite configurado.</p>';
    },
    async ramos() {
        if (!podeUsar('licenca.contratar').ok) return SEM_PRECO;
        const r = await ler(dbAuth.rpc('fn_ramos_ofertas', { p_cliente_id: CLIENTE_ID_SUPABASE }));
        if (!r?.ok || !r.ramos?.length) throw new Error(r?.mensagem || 'sem ramos');
        return r.ramos.map(x => linhaV(x.nome, x.descricao, x.contratado ? 'Você já tem' : x.em_breve || x.preco == null ? 'Em breve' : reais(x.preco) + '/mês')).join('');
    },
};
async function encherVivo(el) {
    const k = el.dataset.ajVivo;
    try { if (!VIVO[k]) throw new Error('bloco desconhecido'); el.innerHTML = await VIVO[k](); }
    catch (e) { console.warn('[ajuda] vivo', k, e?.message || e); el.innerHTML = '<p class="rz-aj-d">Não consegui ler os valores agora. Eles estão em Licença e plano, no menu das suas iniciais.</p>'; }
}

// ---------------------------------------------------------------- atalhos: abrem a tela que já existe; nada é gravado aqui
const bens = (filtro) => (window.__cofreAtivos || []).filter(a => (a.status || '').toLowerCase() !== 'arquivado' && filtro(a))
    .map(a => ({ id: a.id, titulo: a.nome_exibicao || 'Bem', icone: rzRamoInfo(rzRamoDoAtivo(a))?.icone || 'boxes' })).sort((a, b) => a.titulo.localeCompare(b.titulo));
// os bens podem ainda estar chegando logo depois de abrir o app
const comBens = (f) => { if (Array.isArray(window.__cofreAtivos)) return f(); rzAvisar('Carregando os seus bens…', 'info'); window.addEventListener('cofre:dados-carregados', () => setTimeout(f, 0), { once: true }); };
const fichaDoBem = (chip) => (id) => { switchTab('tab-ativos'); window.abrirFichaAtivoNoChip?.(id, chip); };
// de um ramo só: abre a ficha já na parte certa
const doRamo = (titulo, ramo, chip) => () => comBens(() => escolher(titulo, bens(a => rzRamoDoAtivo(a) === ramo), fichaDoBem(chip)));
const contasInv = () => bens(a => rzRamoDoAtivo(a) === 'investimentos');
const ATALHOS = {
    config: () => abrirConfiguracaoInicial(),
    novo_bem: () => rzAbrirMaisAtivos(),
    importar: () => abrirImportarComIA(),
    ramos: () => rzAbrirLenteRamo(),
    agenda: () => irParaAbaRodape('tab-alertas'),
    notificacoes: () => abrirPreferenciasComunicacao(),
    rotinas: () => { switchTab('tab-minha-empresa'); setTimeout(() => document.getElementById('cme-rotinas-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300); },
    bem_controles: () => comBens(() => escolher('Qual bem?', bens(() => true), fichaDoBem('controles'))),
    bem_contratos: () => comBens(() => escolher('Qual bem?', bens(a => a.tipo_ativo !== 'vida'), fichaDoBem('contratos'))),
    bem_resumo: () => comBens(() => escolher('Qual bem?', bens(() => true), fichaDoBem('resumo'))),
    bem_anexos: () => comBens(() => escolher('Qual bem?', bens(() => true), fichaDoBem('arquivos'))),
    imovel_contratos: doRamo('Qual imóvel?', 'imoveis', 'contratos'),
    imovel_controles: doRamo('Qual imóvel?', 'imoveis', 'controles'),
    vida_controles: doRamo('De quem?', 'familia', 'controles'),
    vida_anexos: doRamo('De quem?', 'familia', 'arquivos'),
    outro_controles: doRamo('Qual bem?', 'outros', 'controles'),
    agro_controles: doRamo('Qual bem?', 'agro', 'controles'),
    pecuaria_controles: doRamo('Qual lote?', 'pecuaria', 'controles'),
    buscar: () => window.rzHdrBusca?.(),
    saidas: () => switchTab('tab-saidas'),
    whatsapp: () => abrirBotWhatsapp(),
    outro_resumo: doRamo('Qual bem?', 'outros', 'resumo'),
    pecuaria_resumo: doRamo('Qual lote?', 'pecuaria', 'resumo'),
    empresa: () => switchTab('tab-minha-empresa'),
    partes: () => switchTab('tab-partes'),
    minutas: () => switchTab('tab-minutas'),
    vitrine: () => switchTab('tab-vitrine'),
    fiscal: () => switchTab('tab-fiscal'),
    conciliacao: () => switchTab('tab-conciliacao'),
    regras: () => switchTab('tab-regras-conciliacao'),
    pessoas_fin: () => switchTab('tab-socios'),
    comercial: () => { if (rzRamoAtual() !== 'comercial') escolherGeralRamo('comercial'); switchTab('tab-ativos'); setTimeout(() => window.rzAbrirItensComercial?.(), 60); },
    equipe: () => setTimeout(contato, 60),
    contrato: () => escolher('Qual contrato?', (contratos || []).filter(c => c.imovelId && c.status === 'Ativo').map(c => ({ id: c.id, icone: 'file-text', ...rzIaRotuloContrato(c) }))
        .sort((a, b) => a.titulo.localeCompare(b.titulo)), (id) => window.abrirFichaContrato?.(id)),
    recebimentos: () => irParaAbaRodape('tab-mensal'),
    atrasados: () => abrirTelaAtrasados(),
    lancar: () => rzAbrirDespesaPreenchida(null, null),
    extrato: () => rzIaExecutar({ intencao: 'extrato' }, ''),
    fatura: () => rzIaExecutar({ intencao: 'fatura_cartao' }, ''),
    fechar_mes: () => { irParaAbaRodape('tab-mensal'); setTimeout(() => abrirLancarFinanceiro('mensal'), 350); },
    conta_inv: () => comBens(() => escolher('Qual conta?', contasInv(), fichaDoBem('contratos'))),
    ler_print: () => comBens(() => escolher('De qual conta?', contasInv(), (id) => import('./investimentos.js')
        .then(m => m.abrirLerPrintDaConta(window.__cofreAtivos.find(a => a.id === id))).catch(() => rzAvisar('Não consegui abrir a leitura.', 'erro')))),
    relatorios: () => switchTab('tab-relatorios-catalogo'),
    pessoas: () => switchTab('tab-pessoas'),
    licenca: () => switchTab('tab-licenca'),
    trocar: () => rzTrocarEmpresa(),
};
function executar(k) {
    const f = ATALHOS[k]; if (!f) return;
    fecharSheet();
    try { f(); } catch (e) { console.warn('[ajuda] atalho', k, e?.message || e); rzAvisar('Não consegui abrir essa tela. Siga os passos da resposta.', 'erro'); }
}
// lista com filtro por nome; um só → abre direto
function escolher(titulo, itens, fazer) {
    if (!itens.length) { rzAvisar('Ainda não há nada cadastrado para escolher.', 'info'); return; }
    if (itens.length === 1) { fazer(itens[0].id); return; }
    const html = (l) => l.slice(0, 60).map(i => `<button type="button" class="rz-act" data-id="${esc(i.id)}"><div class="rz-ic">${ic(i.icone)}</div><div>${esc(i.titulo)}${i.sub ? `<small>${esc(i.sub)}</small>` : ''}</div></button>`).join('') || '<p class="rz-desc">Nada com esse nome.</p>';
    const s = abrirSheet(rzSheetCabecalho(titulo) + `<div class="rz-sh-b">${itens.length > 8 ? '<div class="rz-ia-campo rz-aj-busca"><input type="search" class="rz-raw" data-f placeholder="Buscar pelo nome" aria-label="Buscar pelo nome" autocomplete="off"></div>' : ''}<div data-l>${html(itens)}</div></div>`, { classe: itens.length > 8 ? 'rz-cheio' : '' });
    const l = s.querySelector('[data-l]');
    s.querySelector('[data-f]')?.addEventListener('input', (ev) => { const t = norm(ev.target.value); l.innerHTML = html(itens.filter(i => norm(i.titulo + ' ' + (i.sub || '')).includes(t))); rzIcones(); });
    l.addEventListener('click', (ev) => { const b = ev.target.closest('[data-id]'); if (!b) return; const alvo = itens.find(i => String(i.id) === b.dataset.id); fecharSheet(); fazer(alvo.id); });
}

// ---------------------------------------------------------------- portas usadas pelo index
/** "Falar com a equipe": WhatsApp, e-mail e contar um problema. */
export function contato() { sairDoI(); duvida = ''; pilha = ['contato']; pintar(); return true; }

/** Frase escrita ou falada na Raiz IA: se for pergunta de uso com resposta na Ajuda, abre aqui e devolve true (não gasta IA). */
export async function responder(texto) {
    if (!PERGUNTA.test(norm(texto).trim())) return false;
    try { await carregar(); } catch (e) { console.warn('[ajuda]', e?.message || e); lista = null; return false; }
    const l = certeira(texto); if (!l) return false;
    sairDoI(); duvida = texto; pilha = [];
    if (l.length === 1) ir(l[0].codigo, 'pergunta'); else { achados.set(texto, l); pilha.push('?' + texto); pintar(); }
    return true;
}

/** Resposta escolhida pela Raiz IA na leitura da frase (r.ajuda = códigos). true = abriu aqui. */
export async function mostrar(r, texto) {
    try { await carregar(); } catch (e) { console.warn('[ajuda]', e?.message || e); lista = null; return false; }
    const l = (r.ajuda || []).map(achar1).filter(Boolean); if (!l.length) return false;
    if (r.aviso_limite) rzAvisar(r.aviso_limite, 'aviso');
    sairDoI(); duvida = texto; pilha = [];
    if (l.length === 1) { ir(l[0].codigo, 'ia'); return true; }
    achados.set(texto, l); pilha.push('?' + texto); pintar();
    return true;
}

// ação reconhecida → a resposta que ensina a fazer
const COMO = { recibo: 'faq.a_12', cobrar: 'faq.a_11', dar_baixa: 'faq.a_10', extrato: 'faq.a_15', fatura_cartao: 'faq.a_16', relatorio: 'faq.a_39', cofre_upload: 'faq.a_38', comprovante: 'faq.a_10' };
const SO_ASSUNTO = /^((o|a|os|as|um|uma) )?(recibo|cobranca|baixa|extrato|fatura|relatorio|documento|comprovante|boleto)s?\b/;
// dúvida sem resposta pronta: não inventa; busca nos dados ou manda para a equipe
function semResposta(texto) {
    abrirSheetAcoes({ titulo: 'Ainda não tenho essa resposta', sub: `“${texto.slice(0, 60)}”`, acoes: [
        { icone: 'life-buoy', titulo: 'Perguntar à equipe', sub: 'Vai com a sua pergunta', aoTocar: () => setTimeout(() => { sairDoI(); duvida = texto; pilha = ['chamado']; pintar(); }, 60) },
        { icone: 'search', titulo: 'Buscar nos meus dados', sub: 'Bens, contratos e pessoas', aoTocar: () => rzIaBuscar(texto) },
        { icone: 'sparkles', titulo: 'O que posso perguntar', aoTocar: () => setTimeout(() => { sairDoI(); pilha = []; ir('faq.a_26', 'pergunta'); }, 60) },
    ] });
}
/** "recibo do apto 81" não diz se é para fazer ou para aprender: oferece as duas saídas. true = perguntou aqui. */
export async function escolha(ac, texto) {
    if ((!ac || ac.intencao === 'pergunta') && PERGUNTA.test(norm(texto).trim())) { semResposta(texto); return true; }
    if (!COMO[ac?.intencao] || !SO_ASSUNTO.test(norm(texto).trim())) return false;
    try { await carregar(); } catch (_) { return false; }
    const x = achar1(COMO[ac.intencao]); if (!x) return false;
    abrirSheetAcoes({ titulo: 'O que você quer?', sub: `“${texto.slice(0, 60)}”`, acoes: [
        { icone: 'zap', titulo: 'Fazer agora', sub: 'Abre preenchido para conferir', aoTocar: () => { rzIaVoltarAoFechar(); rzIaExecutar(ac, texto); } },
        { icone: 'circle-help', titulo: 'Ver como se faz', sub: x.pergunta, aoTocar: () => setTimeout(() => { sairDoI(); pilha = []; ir(x.codigo, 'pergunta'); }, 60) },
    ] });
    return true;
}

/** IA fora do ar ou no limite do plano: os caminhos à mão continuam. */
export function semIA(texto, motivo) {
    const b = podeUsar('ia.usar');
    abrirSheetAcoes({ titulo: 'Faça sem a Raiz IA', sub: b.ok ? String(motivo || 'Ela não leu a frase agora').slice(0, 90) : b.textoCurto || 'Indisponível agora', acoes: [
        { icone: 'wrench', titulo: 'Ocorrência', sub: 'Aconteceu com um bem', aoTocar: () => rzNovaOcorrencia({ descricao: texto }) },
        { icone: 'wallet', titulo: 'Lançamento', sub: 'Pagamento ou recebimento', aoTocar: () => rzEscolherLancamento({ descricao: texto }) },
        { icone: 'search', titulo: 'Buscar no Raiz', sub: 'Bens, contratos e pessoas', aoTocar: () => rzIaBuscar(texto) },
        { icone: 'life-buoy', titulo: 'Falar com a equipe', sub: 'WhatsApp, e-mail ou chamado', aoTocar: () => setTimeout(contato, 60) },
        ...(b.ok ? [] : [{ icone: 'badge-check', titulo: 'Por que está bloqueada', aoTocar: () => rzMostrarBloqueio('ia.usar') }]),
    ] });
    return true;
}
