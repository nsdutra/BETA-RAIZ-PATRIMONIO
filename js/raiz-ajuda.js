// ============================================================================
// raiz-ajuda.js — Raiz Patrimônio · Ajuda dentro da Raiz IA: assuntos, busca, resposta com atalho e vídeo, chamado
// Versão: 1.2.0 · 30/12/2026
//
// v1.2.0 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; de acordo do Nicola 30/12 01:50) — atalhos das 20 respostas novas
// (o que dá para controlar, uso geral e Família). A busca abre direto a resposta que é a própria pergunta ("o que posso controlar?"),
// separa "controlar" de "contrato" e ignora "sistema" e "app". Versão anterior: 1.1.0 · 30/12/2026
//
// v1.1.0 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; de acordo do Nicola 30/12 01:32) — a busca não abre mais uma
// resposta que só casa com parte da pergunta ("como lanço um CDB" abria a de despesa). Sem resposta que cubra a frase toda, a Raiz IA
// (raiz-ia-registrar 1.7.0) escolhe entre as respostas prontas ou diz que nenhuma serve; ela nunca escreve passos. Atalhos de Investimentos.
//
// v1.0.0 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; PLANO_EXECUCAO_FAQ_RAIZ_IA_RAIZ v1.0.0, de acordo do Nicola
// 29/12 23:00, e PROTOTIPO_FAQ_RAIZ_IA_RAIZ v1.6.0, 30/12 00:17) — criação. O texto vem do banco (fn_ajuda_listar): já filtrado por
// ramo, plano e perfil. Os seis assuntos têm o nome dos menus do app; o ramo divide o assunto, nunca cria outro.
// ============================================================================
// Carregado só quando a pessoa abre a Ajuda, o Suporte ou manda uma frase para a Raiz IA. Os nomes soltos (abrirSheet, contratos…)
// vivem no script clássico do index, como no navegacao-log.js.
// Marcação dos textos: [icone|nome] = ícone do app + nome; "sol" = Raiz IA; "iniciais" = as iniciais da pessoa.
export const VERSAO = '1.2.0';

const ASSUNTOS = [['Patrimônio', 'boxes'], ['Contratos', 'file-signature'], ['Agenda', 'calendar-days'], ['Financeiro', 'wallet'],
    ['Raiz IA', 'sol'], ['Minha empresa e conta', 'building']];
const VIDEO_OK = /^https:\/\/app\.raizpatrimonio\.com\.br\/ajuda-[a-z0-9-]+\.mp4$/;

let lista = null, listaDe = null, pilha = [], aberto = '', sub = '';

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
const PARE = new Set(('como que qual quais para pra pelo pela com uma um dos das meu minha onde faco faz fazer quero posso preciso raiz por sem nao acho achar estou esta tem ver ' +
    'de da do no na nos nas os as em ao aos ou me se eu ja la so te vc oq pq sistema app aplicativo vejo').split(' '));
// verbo sozinho não diz o assunto: "como lanço um CDB" não é "como lanço uma despesa"
const VERBO = /^(lanc|cadas|regis|coloc|adici|inclu|inser|cria|crio|vejo|abro|abrir|mand|envi|impor|uso|usar|usa$|mud|troc|salv|edit|apag|exclu|acess|entr|funci|serve|ligo|ligar)/;
const palavras = (t) => norm(t).split(/[^a-z0-9]+/).filter(w => w.length > 1 && !PARE.has(w)).map(w => w.length > 5 ? w.slice(0, w.startsWith('contr') ? 6 : 5) : w);
const textoDe = (x) => norm([x.pergunta, ...(x.formas || [])].join(' '));
const corpoDe = (x) => norm(limpo([x.resposta, ...(x.passos || []).map(s => s.t || s.o || s.h || s.d)].join(' ')));
// palavra curta (IR, CDB, mês) só vale inteira; as outras, pelo começo
const tem = (texto, w) => w.length > 3 ? texto.includes(w) : new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`).test(texto);
const temAssunto = (t) => { const p = palavras(t); return !p.length || p.some(w => !VERBO.test(w)); };
// respostas que cobrem a frase INTEIRA, com o assunto no título ou nas formas de perguntar; a melhor primeiro
function buscar(t) {
    const p = palavras(t);
    // só palavras comuns ("o que posso fazer no app"): vale a frase inteira
    if (!p.length) { const f1 = (x) => norm(x).replace(/[^a-z0-9]+/g, ' ').trim(), k = f1(t); return k ? lista.filter(x => [x.pergunta, ...(x.formas || [])].some(f => f1(f) === k)) : []; }
    const chave = p.filter(w => !VERBO.test(w));
    return lista.map(x => {
        const a = textoDe(x), b = corpoDe(x), titulo = norm(x.pergunta);
        const cobre = p.every(w => tem(a, w) || tem(b, w)) && (chave.length ? chave : p).some(w => tem(a, w));
        return [cobre ? p.reduce((s, w) => s + (tem(titulo, w) ? 3 : tem(a, w) ? 2 : 1), 0) : 0, x];
    }).filter(y => y[0]).sort((a, b) => b[0] - a[0]).map(y => y[1]);
}
// a pergunta escrita é a própria resposta (título ou uma das formas), em qualquer ordem: abre essa, mesmo que outras também casem
function igual(t, l) {
    const chave = (x) => [...new Set(palavras(x))].sort().join(' '), k = chave(t);
    const e = k ? l.filter(x => [x.pergunta, ...(x.formas || [])].some(f => chave(f) === k)) : [];
    return e.length === 1 ? e : l;
}
// Só responde sozinha a pergunta de uso ("como mando o recibo?") em que TODAS as palavras casam com um assunto. Nome de pessoa, de bem
// ou qualquer palavra de fora ("como está o aluguel da Maria?") segue o caminho de sempre da Raiz IA.
const PERGUNTA = /^(como|onde|o que o (raiz|app|sistema) faz|o que (e|sao|significa|(posso|da para) (controlar|cadastrar|acompanhar|fazer))|quais (os )?tipos|para que|pra que|por onde|quanto custa|esqueci|nao consigo entrar)\b(?! (esta|estao|anda|andam|foi|foram|vai|vao|ficou)\b)/;
function certeira(t) {
    if (!PERGUNTA.test(norm(t).trim()) || !temAssunto(t)) return null;
    const l = igual(t, buscar(t)); return l.length ? l : null;
}
// a Raiz IA escolhe entre as respostas prontas (só códigos voltam); fora do ar ou no limite do plano, fica sem sugestão
async function escolhaDaIA(t) {
    if (!podeUsar('ia.usar').ok) return [];
    try {
        const { data, error } = await dbAuth.functions.invoke('raiz-ia-registrar', { body: { cliente_id: CLIENTE_ID_SUPABASE, texto: t, modo: 'ajuda' } });
        if (error) throw error;
        if (data?.aviso_limite) rzAvisar(data.aviso_limite, 'aviso');
        return (data?.codigos || []).map(achar1).filter(Boolean);
    } catch (e) { console.warn('[ajuda] escolha:', e?.message || e); return []; }
}
const achados = new Map(); // pergunta → respostas; 'lendo' enquanto a Raiz IA procura
async function procurar(t) {
    t = t.slice(0, 500);
    const l = igual(t, buscar(t));
    if (l.length === 1 && temAssunto(t)) return ir(l[0].codigo, 'busca');
    achados.set(t, l.length ? l : 'lendo'); pilha.push('?' + t); pintar();
    if (l.length) return;
    const da = await escolhaDaIA(t); achados.set(t, da);
    if (pilha[pilha.length - 1] !== '?' + t || !document.querySelector('.rz-veil.rz-on .rz-ajuda')) return; // já saiu daqui
    if (da.length === 1) { pilha.pop(); return ir(da[0].codigo, 'ia'); }
    pintar();
}

// ---------------------------------------------------------------- telas
function cabecalho(titulo, linha) {
    const h = rzSheetCabecalho(titulo, linha);
    return pilha.length > 1 ? h.replace('<div class="rz-sh-h">', `<div class="rz-sh-h"><button type="button" class="rz-x" data-aj="voltar" aria-label="Voltar">${ic('chevron-left')}</button>`) : h;
}
const campo = () => '<form class="rz-ia-campo rz-aj-busca" data-aj-form><input type="search" id="rz-aj-q" class="rz-raw" enterkeyhint="search" placeholder="Buscar na ajuda" aria-label="Buscar na ajuda" autocomplete="off">' +
    (window.RaizDevice?.voz?.disponivel?.() ? `<button type="button" class="rz-ia-mic" data-aj="falar" aria-label="Falar">${ic('mic')}</button>` : '') +
    `<button class="rz-ia-enviar" aria-label="Buscar">${ic('arrow-up')}</button></form>`;
const linha = (x) => `<button type="button" class="rz-aj-l" data-aj-ir="${esc(x.codigo)}"><span>${esc(x.pergunta)}</span>${ic('chevron-right')}</button>`;

function blocoAssunto([nome, icone]) {
    const l = lista.filter(x => x.assunto === nome); if (!l.length) return '';
    const on = aberto === nome;
    let dentro = '';
    if (on) {
        const ramos = [...new Set(l.map(x => x.ramo).filter(Boolean))];
        const ordem = (c) => (typeof RZ_RAMOS !== 'undefined' ? RZ_RAMOS.findIndex(r => r.codigo === c) : 0);
        ramos.sort((a, b) => ordem(a) - ordem(b));
        const umRamo = Array.isArray(RZ_RAMOS_LICENCIADOS) && RZ_RAMOS_LICENCIADOS.length === 1;
        dentro = l.filter(x => !x.ramo).map(linha).join('') + ramos.map(r => {
            const q = l.filter(x => x.ramo === r).map(linha).join('');
            if (umRamo) return q;
            const rot = `${ic(rzRamoInfo(r)?.icone || 'layers')}<span>${esc(rzNomeRamo(r))}</span>`;
            if (ramos.length === 1) return `<p class="rz-aj-rm">${rot}</p>${q}`;
            const so = sub === r;
            return `<button type="button" class="rz-aj-l rz-aj-rm" data-aj-sub="${esc(r)}" aria-expanded="${so}">${rot}${ic('chevron-down')}</button>${so ? `<div class="rz-aj-den2">${q}</div>` : ''}`;
        }).join('');
    }
    return `<button type="button" class="rz-aj-a" data-aj-as="${esc(nome)}" aria-expanded="${on}"><i class="${icone === 'sol' ? 'rz-aj-sol' : 'rz-aj-ic'}">${ic(icone === 'sol' ? 'sparkles' : icone)}</i><b>${esc(nome)}</b>${ic('chevron-down')}</button>` +
        (on ? `<div class="rz-aj-den">${dentro}</div>` : '');
}

const CONTATO = () => `<h4 class="rz-aj-h">Fale com a gente</h4><div class="rz-aj-lista">
    <a class="rz-aj-a" href="https://wa.me/5511947461828" target="_blank" rel="noopener"><i class="rz-aj-ic">${ic('message-circle')}</i><b>WhatsApp<small>Equipe da Raiz</small></b>${ic('chevron-right')}</a>
    <a class="rz-aj-a" href="mailto:contato@raizpatrimonio.com.br" target="_blank" rel="noopener"><i class="rz-aj-ic">${ic('mail')}</i><b>E-mail<small>contato@raizpatrimonio.com.br</small></b>${ic('chevron-right')}</a>
    <button type="button" class="rz-aj-a" data-aj-ir="chamado"><i class="rz-aj-ic">${ic('life-buoy')}</i><b>Contar um problema ou sugestão</b>${ic('chevron-right')}</button></div>
    <p class="rz-aj-pe">Raiz Patrimônio · ${esc(APP_VERSAO)}</p>`;

function telaInicio() {
    return [cabecalho('Ajuda e como usar', 'Escolha um assunto ou busque'), campo() + `<div class="rz-aj-lista">${ASSUNTOS.map(blocoAssunto).join('')}</div>` + CONTATO()];
}
function telaBusca(t) {
    const l = achados.get(t) || [];
    if (l === 'lendo') return [cabecalho('Procurando', `“${t.slice(0, 80)}”`), '<p class="rz-aj-p rz-aj-lendo"><span class="rz-roda" aria-hidden="true"></span> A Raiz IA está procurando a resposta…</p>'];
    return [cabecalho(l.length ? 'Encontrei na Ajuda' : 'Não achei na Ajuda', `“${t.slice(0, 80)}”`), l.length ? `<div class="rz-aj-lista rz-aj-solta">${l.slice(0, 5).map(linha).join('')}</div>`
        : `<p class="rz-aj-p">Ainda não tenho essa resposta. Posso registrar a sua dúvida para a equipe da Raiz.</p><button type="button" class="rz-btn rz-btn-1 rz-wide" data-aj-ir="chamado">Mandar para a equipe</button>`];
}
function passosHtml(x) {
    let h = '', n = 0, tipo = '';
    const fecha = () => { if (tipo) h += `</${tipo}>`; tipo = ''; };
    const atalho = (p) => p.a ? ` <button type="button" class="rz-aj-at" data-aj-at="${esc(p.a.k)}">${esc(p.a.r)}${ic('chevron-right')}</button>` : '';
    for (const p of x.passos || []) {
        if (p.d) continue;
        if (p.h) { fecha(); h += `<h4 class="rz-aj-h">${esc(p.h)}${atalho(p)}</h4>`; n = 0; continue; }
        const alvo = p.o ? 'ul' : 'ol';
        if (tipo !== alvo) { fecha(); h += `<${alvo} class="rz-aj-ps">`; tipo = alvo; }
        h += `<li><i>${p.o ? '' : ++n}</i><div>${rico(p.o || p.t)}${atalho(p)}</div></li>`;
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
        '<p class="rz-aj-aj">Isso ajudou? <button type="button" data-aj="sim">Sim</button><button type="button" data-aj="nao">Não</button></p>'];
}
const contexto = () => { const v = pilha.slice(0, -1).reverse().find(p => p.startsWith('faq.') || p.startsWith('?')); return v ? { x: achar1(v), t: v[0] === '?' ? v.slice(1) : '' } : {}; };
function telaChamado() {
    const { x, t } = contexto();
    const assunto = x ? x.pergunta : t || 'Problema ou sugestão';
    return [cabecalho('Mandar para a equipe', 'Confira e envie'), `<p class="rz-aj-p"><b>Assunto</b><br>${esc(assunto)}</p>
        <div class="rz-f"><label for="rz-aj-tx">O que aconteceu</label><textarea id="rz-aj-tx" rows="4" placeholder="Conte com as suas palavras"></textarea></div>
        <p class="rz-aj-d">Vai junto: ${x ? 'a resposta que você leu, ' : ''}a tela em que você está e a versão do app.</p>
        <button type="button" class="rz-btn rz-btn-1 rz-wide" data-aj="enviar">Enviar</button>`];
}

function pintar(manter) {
    const v = pilha[pilha.length - 1];
    const antes = manter ? document.querySelector('.rz-ajuda .rz-sh-b')?.scrollTop : 0;
    const x = v.startsWith('faq.') ? achar1(v) : null;
    const [cab, corpo] = v === 'chamado' ? telaChamado() : v[0] === '?' ? telaBusca(v.slice(1)) : x ? telaResposta(x) : telaInicio();
    const sheet = abrirSheet(cab + `<div class="rz-sh-b">${corpo}</div>`, { classe: 'rz-cheio rz-ajuda' });
    if (antes) sheet.querySelector('.rz-sh-b').scrollTop = antes;
    sheet.onclick = tocar;
    sheet.querySelector('[data-aj-form]')?.addEventListener('submit', (ev) => { ev.preventDefault(); const t = sheet.querySelector('#rz-aj-q').value.trim(); if (t.length > 1) procurar(t); });
}
function ir(v, via = 'lista') {
    if (v.startsWith('faq.') && !achar1(v)) return;
    pilha.push(v); pintar();
    if (v.startsWith('faq.')) registrar('ajuda.abrir', v, via);
}

async function tocar(ev) {
    const b = ev.target.closest('button'); if (!b || !b.closest('.rz-ajuda')) return;
    const d = b.dataset, atual = pilha[pilha.length - 1];
    if (d.ajAs) { aberto = aberto === d.ajAs ? '' : d.ajAs; sub = ''; pintar(true); return focar(`[data-aj-as="${d.ajAs}"]`); }
    if (d.ajSub) { sub = sub === d.ajSub ? '' : d.ajSub; pintar(true); return focar(`[data-aj-sub="${d.ajSub}"]`); }
    if (d.ajIr) return ir(d.ajIr, atual.startsWith('faq.') ? 'veja' : 'lista');
    if (d.ajAt) { registrar('ajuda.atalho', atual, 'atalho'); return executar(d.ajAt); }
    if (d.aj === 'voltar') { pilha.pop(); return pintar(); }
    if (d.aj === 'sim') { registrar('ajuda.atalho', atual, 'ajudou'); b.closest('.rz-aj-aj').textContent = 'Obrigado!'; return; }
    if (d.aj === 'nao') { registrar('ajuda.atalho', atual, 'nao_ajudou'); return ir('chamado'); }
    if (d.aj === 'video') return tocarVideo(b, achar1(atual));
    if (d.aj === 'video-x') { const c = b.closest('.rz-aj-tv'); document.querySelector('.rz-aj-vd').hidden = false; c.remove(); return; }
    if (d.aj === 'falar') return falar(b);
    if (d.aj === 'enviar') return enviar(b);
}
const focar = (s) => document.querySelector('.rz-ajuda ' + s)?.focus({ preventScroll: true });

// o vídeo só é baixado aqui, depois do toque
function tocarVideo(b, x) {
    const c = document.createElement('div'); c.className = 'rz-aj-tv';
    c.innerHTML = `<button type="button" data-aj="video-x" aria-label="Fechar o vídeo">${ic('x')}</button><video controls playsinline src="${esc(x.video)}"></video>`;
    c.querySelector('video').addEventListener('error', () => { c.remove(); b.hidden = false; rzAvisar('O vídeo não abriu agora. Os passos estão logo abaixo.', 'aviso'); });
    b.hidden = true; b.closest('p').after(c); rzIcones();
    const v = c.querySelector('video'); v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    registrar('ajuda.atalho', x.codigo, 'video');
}
let escuta = null;
function falar(b) {
    if (escuta) { escuta.parar(); return; }
    const q = document.querySelector('#rz-aj-q'); b.classList.add('rz-ouvindo'); q.placeholder = 'Ouvindo…';
    escuta = window.RaizDevice.voz.ouvir({
        aoTexto: (t) => { q.value = t; },
        aoFim: (t, erro) => { escuta = null; b.classList.remove('rz-ouvindo'); q.placeholder = 'Buscar na ajuda';
            if (t && t.trim().length > 1 && q.isConnected) procurar(t.trim()); else if (erro && erro !== 'no-speech' && erro !== 'aborted') rzAvisar('Não consegui ouvir. Tente de novo ou escreva.', 'aviso'); },
    });
    if (!escuta.ok) { escuta = null; b.classList.remove('rz-ouvindo'); q.placeholder = 'Buscar na ajuda'; rzAvisar('Este aparelho não reconhece voz aqui. Escreva a pergunta.', 'aviso'); }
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
/** Abre a Ajuda (linha "Ajuda e como usar" da Raiz IA). */
export async function abrir() {
    pilha = ['inicio']; aberto = ''; sub = '';
    if (!lista || listaDe !== CLIENTE_ID_SUPABASE) abrirSheet(rzSheetCabecalho('Ajuda e como usar', 'Escolha um assunto ou busque') + `<div class="rz-sh-b">${rzSkeletonSeguro('linhas', 5)}</div>`, { classe: 'rz-cheio rz-ajuda' });
    try { await carregar(); } catch (e) { console.warn('[ajuda]', e?.message || e); lista = []; listaDe = null; }
    if (listaDe) { pintar(); registrar('ajuda.abrir', 'faq.inicio', 'ajuda'); return; }
    // sem o texto, os contatos continuam valendo
    abrirSheet(rzSheetCabecalho('Ajuda e como usar', 'Não consegui carregar as respostas agora') + `<div class="rz-sh-b">${CONTATO()}</div>`, { classe: 'rz-cheio rz-ajuda' }).onclick = tocar;
}

/** Frase escrita ou falada na Raiz IA: se for pergunta de uso com resposta na Ajuda, abre aqui e devolve true (não gasta IA). */
export async function responder(texto) {
    if (!PERGUNTA.test(norm(texto).trim())) return false;
    try { await carregar(); } catch (e) { console.warn('[ajuda]', e?.message || e); lista = null; return false; }
    const l = certeira(texto); if (!l) return false;
    pilha = ['inicio']; aberto = ''; sub = '';
    ir(l[0].codigo, 'pergunta');
    return true;
}

/** Resposta escolhida pela Raiz IA na leitura da frase (r.ajuda = códigos). true = abriu aqui. */
export async function mostrar(r, texto) {
    try { await carregar(); } catch (e) { console.warn('[ajuda]', e?.message || e); lista = null; return false; }
    const l = (r.ajuda || []).map(achar1).filter(Boolean); if (!l.length) return false;
    if (r.aviso_limite) rzAvisar(r.aviso_limite, 'aviso');
    pilha = ['inicio']; aberto = ''; sub = '';
    if (l.length === 1) { ir(l[0].codigo, 'ia'); return true; }
    achados.set(texto, l); pilha.push('?' + texto); pintar();
    return true;
}

/** IA fora do ar ou no limite do plano: os caminhos à mão continuam. */
export function semIA(texto, motivo) {
    const b = podeUsar('ia.usar');
    abrirSheetAcoes({ titulo: 'Faça sem a Raiz IA', sub: b.ok ? String(motivo || 'Ela não leu a frase agora').slice(0, 90) : b.textoCurto || 'Indisponível agora', acoes: [
        { icone: 'wrench', titulo: 'Ocorrência', sub: 'Aconteceu com um bem', aoTocar: () => rzNovaOcorrencia({ descricao: texto }) },
        { icone: 'wallet', titulo: 'Lançamento', sub: 'Pagamento ou recebimento', aoTocar: () => rzEscolherLancamento({ descricao: texto }) },
        { icone: 'search', titulo: 'Buscar no Raiz', sub: 'Bens, contratos e pessoas', aoTocar: () => rzIaBuscar(texto) },
        { icone: 'circle-help', titulo: 'Ajuda e como usar', aoTocar: () => abrir() },
        ...(b.ok ? [] : [{ icone: 'badge-check', titulo: 'Por que está bloqueada', aoTocar: () => rzMostrarBloqueio('ia.usar') }]),
    ] });
    return true;
}
