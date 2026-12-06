// ============================================================================
// guia-casa.js — Raiz Patrimônio · Guia da casa (ramo Família, fatia A)
// Versão: 1.1.0 · 06/12/2026
//
// v1.1.0 (06/12/2026, mesma sessão; fatia B do Guia, aprovada 15:23) — bloco automático "Entrada e saída" para o hóspede, com os
// horários do uso Temporada (ativo_usos.parametros.disponibilidade); guias já salvos ganham o bloco ao abrir. O Guia do hóspede
// vai sozinho no WhatsApp quando a reserva é aprovada (agenda-google 1.3.0); a tela avisa isso. Versão anterior: 1.0.0.
//
// v1.0.0 (06/12/2026, sessão 20261206-1523-rotina-casa, demanda e6e83aa1; PROPOSTA_ROTINA_DA_CASA_RAIZ v1.2.0 seção 0.2 e protótipo
// v1.1.0, de acordo do Nicola 06/12 15:23 "Ambos aprovados") — criação. Substitui o "Resumo da casa": um guia por imóvel, em blocos,
// cada bloco com quem recebe (Equipe da casa, Hóspede, Prestador). Ao mandar, o Raiz junta só os blocos daquela pessoa.
//   · Guardado em cofre_ativos.dados_especificos.guia = { blocos: [{ id, titulo, texto, para: [...], sensivel, auto }], atualizado_em }
//     (sem coluna nova). Na primeira abertura nasce com os blocos padrão, vazios.
//   · Blocos automáticos: "Horário e combinado" (dias fixos e valor da diária, do programa Funcionários) e "Tarefas de cada diária"
//     (itens do programa Limpeza do dia a dia). Entrada e saída do hóspede chegam na fatia B (reserva da temporada).
//   · Sensível (senha do wi-fi, código do portão): aparece com ••• no app e só vai no texto quando a pessoa toca em Enviar.
//   · Saída: texto pronto para WhatsApp (compartilhar ou copiar). PDF fica para a próxima versão.
// Aberto pela tela de Funcionários (funcionarios-casa.js 1.1.0 › Guia da casa).
// ============================================================================
export const VERSAO = '1.1.0';
import * as api from './cofre-api.js';

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const g = (nome) => (typeof window !== 'undefined' && typeof window[nome] === 'function') ? window[nome] : null;
const icones = () => { if (typeof lucide !== 'undefined') lucide.createIcons(); };
const aviso = (msg, tipo = 'info') => (g('rzToast') ? g('rzToast')(msg, tipo) : g('mostrarToast')?.(msg, tipo));
const moeda = (v) => { const f = g('formatarMoedaBR'); return f ? f(Number(v || 0)) : 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
const db = () => api.dbAuth;
const SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const diaSemana = (iso) => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d).getDay(); };

export const DESTINOS = [
    { cod: 'equipe', nome: 'Equipe da casa', icone: 'users', ex: 'diarista, mensalista, cozinheira' },
    { cod: 'hospede', nome: 'Hóspede', icone: 'luggage', ex: 'temporada' },
    { cod: 'prestador', nome: 'Prestador', icone: 'wrench', ex: 'técnico, dedetizador' },
];
const TODOS = ['equipe', 'hospede', 'prestador'];
const PADRAO = [
    { id: 'endereco', titulo: 'Endereço e como chegar', para: TODOS },
    { id: 'portaria', titulo: 'Portaria e chave', para: TODOS, sensivel: true },
    { id: 'contatos', titulo: 'Contatos e emergência', para: TODOS },
    { id: 'cuidados', titulo: 'Cuidados (pet, piso, cômodos)', para: ['equipe', 'hospede'] },
    { id: 'wifi', titulo: 'Wi-fi', para: ['equipe', 'hospede'], sensivel: true },
    { id: 'combinado', titulo: 'Horário e combinado', para: ['equipe'], auto: 'combinado' },
    { id: 'tarefas', titulo: 'Tarefas de cada diária', para: ['equipe'], auto: 'tarefas' },
    { id: 'onde', titulo: 'Onde fica cada coisa', para: ['equipe'] },
    { id: 'entrada', titulo: 'Entrada e saída', para: ['hospede'], auto: 'entrada' },
    { id: 'regras', titulo: 'Regras da casa', para: ['hospede'] },
    { id: 'como_usar', titulo: 'Como usar (ar, TV, fogão)', para: ['hospede'] },
    { id: 'ao_sair', titulo: 'Ao sair', para: ['hospede'] },
    { id: 'tecnico', titulo: 'Registro de água, quadro de luz, gás', para: ['prestador'] },
];
const AUTO_SUB = { combinado: 'Automático: dias e valor de Funcionários', tarefas: 'Automático: itens de Limpeza do dia a dia', entrada: 'Automático: horários do uso Temporada' };

let ctx = null; // { ativoId, clienteId, nomeCasa, podeGerir, dados, guia }

async function lerGuia() {
    const { data, error } = await db().from('cofre_ativos').select('dados_especificos').eq('id', ctx.ativoId).maybeSingle();
    if (error) { aviso('Não consegui ler o guia: ' + error.message, 'erro'); return false; }
    ctx.dados = data?.dados_especificos || {};
    const guia = ctx.dados.guia && Array.isArray(ctx.dados.guia.blocos) ? ctx.dados.guia : { blocos: PADRAO.map(b => ({ ...b, texto: '' })) };
    // v1.1.0 — guia salvo antes do bloco automático do hóspede ganha o bloco (logo antes de "Regras da casa")
    if (!guia.blocos.some(b => b.auto === 'entrada')) {
        const k = guia.blocos.findIndex(b => b.id === 'regras');
        guia.blocos.splice(k < 0 ? guia.blocos.length : k, 0, { ...PADRAO.find(b => b.id === 'entrada'), texto: '' });
    }
    ctx.guia = guia;
    return true;
}

async function salvarGuia() {
    // relê antes de gravar para não apagar outra chave de dados_especificos mudada noutra tela
    const { data } = await db().from('cofre_ativos').select('dados_especificos').eq('id', ctx.ativoId).maybeSingle();
    const dados = { ...(data?.dados_especificos || {}), guia: { ...ctx.guia, atualizado_em: new Date().toISOString() } };
    const { error } = await db().from('cofre_ativos').update({ dados_especificos: dados }).eq('id', ctx.ativoId);
    if (error) { aviso('Não consegui salvar o guia: ' + error.message, 'erro'); return false; }
    ctx.dados = dados; return true;
}

/** Itens de um programa da casa (Funcionários ou Limpeza). */
async function itensDoPrograma(codigo) {
    const { data: aps } = await db().from('ativo_programas').select('id').eq('ativo_id', ctx.ativoId).eq('programa_codigo', codigo).eq('situacao', 'ativo');
    const ids = (aps || []).map(a => a.id);
    if (!ids.length) return [];
    const { data } = await db().from('cofre_itens_controle')
        .select('id, titulo, parte_id, recorrente, frequencia_intervalo, frequencia_unidade, data_base, valor_previsto')
        .in('ativo_programa_id', ids).eq('ativo', true).order('titulo');
    return data || [];
}

const FREQ = { dia: ['todo dia', 'a cada %d dias'], semana: ['toda semana', 'a cada %d semanas'], mes: ['todo mês', 'a cada %d meses'], ano: ['todo ano', 'a cada %d anos'] };
const freq = (i) => { const f = FREQ[i.frequencia_unidade]; if (!f) return ''; const n = Number(i.frequencia_intervalo || 1); return n > 1 ? f[1].replace('%d', n) : f[0]; };

/** Linhas dos blocos automáticos. parteId limita o combinado a uma pessoa. */
async function linhasAuto(auto, parteId) {
    if (auto === 'combinado') {
        const itens = (await itensDoPrograma('funcionarios_casa')).filter(i => !parteId || i.parte_id === parteId);
        const porParte = new Map();
        for (const i of itens) {
            if (!porParte.has(i.parte_id)) porParte.set(i.parte_id, { dias: [], valor: Number(i.valor_previsto || 0) });
            if (i.recorrente && i.frequencia_unidade === 'semana') porParte.get(i.parte_id).dias.push(diaSemana(i.data_base));
        }
        return [...porParte.values()].map(p => (p.dias.length ? 'Dias: ' + p.dias.sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map(d => SEM[d]).join(', ') : 'Quando combinado')
            + (p.valor ? ` · diária de ${moeda(p.valor)}` : ''));
    }
    if (auto === 'tarefas') return (await itensDoPrograma('limpeza_casa')).map(i => i.titulo + (freq(i) ? ` (${freq(i)})` : ''));
    if (auto === 'entrada') {
        const { data } = await db().from('ativo_usos').select('parametros').eq('ativo_id', ctx.ativoId).eq('modelo', 'temporada').order('inicio', { ascending: false }).limit(1);
        const d = data?.[0]?.parametros?.disponibilidade || {};
        const l = [d.entrada ? `Entrada a partir das ${d.entrada}` : '', d.saida ? `saída até as ${d.saida}` : ''].filter(Boolean).join(' · ');
        return l ? [l] : [];
    }
    return [];
}

const mascarar = (t) => String(t || '').split('\n').map(l => l.trim() ? '•••' : '').join('\n');

/** Monta o guia para um destinatário: [{ titulo, linhas }]. revelar=false troca o sensível por •••. */
async function montar(para, { parteId = null, revelar = false } = {}) {
    const out = [];
    for (const b of ctx.guia.blocos.filter(x => (x.para || []).includes(para))) {
        let linhas = [];
        if (b.auto) linhas = await linhasAuto(b.auto, parteId);
        const txt = (b.sensivel && !revelar) ? mascarar(b.texto) : String(b.texto || '');
        linhas = linhas.concat(txt.split('\n').map(l => l.trim()).filter(Boolean));
        if (linhas.length) out.push({ titulo: b.titulo, linhas });
    }
    return out;
}

function textoWhats(secoes, cabecalho) {
    return `*${cabecalho}*\n\n` + secoes.map(s => `*${s.titulo}*\n` + s.linhas.map(l => '• ' + l).join('\n')).join('\n\n');
}

function iconesPara(b) {
    return DESTINOS.filter(d => (b.para || []).includes(d.cod)).map(d => `<i data-lucide="${d.icone}" title="${esc(d.nome)}"></i>`).join(' ');
}

/** Tela do guia. o = { ativoId, clienteId, nomeCasa, podeGerir } */
export async function abrirGuia(o) {
    ctx = { ativoId: o.ativoId, clienteId: o.clienteId, nomeCasa: o.nomeCasa || '', podeGerir: o.podeGerir !== false };
    if (!(await lerGuia())) return;
    desenhar();
}

function desenhar() {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho'); if (!abrirSheet || !cab) return;
    const linhas = ctx.guia.blocos.map((b, k) => {
        const vazio = !b.auto && !String(b.texto || '').trim();
        const sub = b.auto ? AUTO_SUB[b.auto] : (vazio ? 'Vazio — não entra no guia' : (b.sensivel ? '••• (sensível)' : String(b.texto).split('\n')[0]));
        return `<button type="button" class="rz-row" data-gc-b="${k}" style="width:100%;text-align:left">
            <div class="rz-tx"><b>${esc(b.titulo)}${b.sensivel ? ' <i data-lucide="lock" style="width:13px;height:13px"></i>' : ''}</b><span>${esc(sub.slice(0, 70))}</span></div>
            <span class="rz-desc" style="white-space:nowrap">${iconesPara(b)}</span></button>`;
    }).join('');
    const legenda = DESTINOS.map(d => `<span><i data-lucide="${d.icone}" style="width:14px;height:14px"></i> ${esc(d.nome)}</span>`).join(' · ');
    const sheet = abrirSheet(cab('Guia da casa', ctx.nomeCasa) + `<div class="rz-sh-b">
        <p class="rz-hint" style="margin-top:0">Escreva uma vez; cada bloco diz para quem é. Ao enviar, o Raiz junta só os blocos daquela pessoa.
        Bloco vazio não entra.</p>
        <p class="rz-hint">${legenda}</p>
        <p class="rz-hint">Com uso Temporada, o guia do hóspede vai sozinho no WhatsApp quando a reserva é aprovada.</p>
        <div class="rz-list" style="padding:0">${linhas}</div></div>
        <div class="rz-sh-f rz-exec-acoes">${ctx.podeGerir ? '<button type="button" class="rz-btn rz-btn-2" data-gc-novo>+ Bloco</button>' : ''}
        <button type="button" class="rz-btn rz-btn-1" data-gc-ver>Ver e enviar</button></div>`);
    icones();
    sheet.querySelectorAll('[data-gc-b]').forEach(el => el.addEventListener('click', () => editarBloco(Number(el.dataset.gcB))));
    sheet.querySelector('[data-gc-novo]')?.addEventListener('click', () => editarBloco(-1));
    sheet.querySelector('[data-gc-ver]')?.addEventListener('click', () => verEnviar('equipe'));
}

function editarBloco(k) {
    if (!ctx.podeGerir) return;
    const novo = k < 0;
    const b = novo ? { id: 'b' + Date.now().toString(36), titulo: '', texto: '', para: ['equipe'], sensivel: false } : ctx.guia.blocos[k];
    const chips = DESTINOS.map(d => `<label class="rz-chip" style="cursor:pointer"><input type="checkbox" data-gc-para="${d.cod}" ${(b.para || []).includes(d.cod) ? 'checked' : ''} style="margin-right:4px">${esc(d.nome)}</label>`).join('');
    g('abrirSheetForm')?.({ titulo: novo ? 'Novo bloco' : b.titulo, sub: b.auto ? AUTO_SUB[b.auto] : ctx.nomeCasa, empilhar: true, rotuloSalvar: 'Salvar',
        corpo: (el) => { el.innerHTML = `<div class="rz-f"><label for="gc-tit">Título</label><input type="text" id="gc-tit" maxlength="60" value="${esc(b.titulo)}"></div>
            <div class="rz-f"><label for="gc-txt">${b.auto ? 'Observação (opcional, entra depois do automático)' : 'Texto'}</label>
                <textarea id="gc-txt" rows="6" maxlength="1500" placeholder="Uma informação por linha">${esc(b.texto || '')}</textarea></div>
            <div class="rz-f"><label>Para quem</label><div class="rz-chips">${chips}</div></div>
            <div class="rz-f"><label class="rz-chip" style="cursor:pointer"><input type="checkbox" id="gc-sens" ${b.sensivel ? 'checked' : ''} style="margin-right:4px">Sensível (senha, código): aparece com ••• no app</label></div>
            ${!novo && !PADRAO.some(p => p.id === b.id) ? '<button type="button" class="rz-btn rz-btn-3" data-gc-excluir>Tirar este bloco</button>' : ''}`;
            el.querySelector('[data-gc-excluir]')?.addEventListener('click', async () => {
            ctx.guia.blocos.splice(k, 1); if (await salvarGuia()) { g('fecharSheet')?.(); setTimeout(desenhar, 0); }
        });
        },
        aoSalvar: async (el) => {
            const titulo = el.querySelector('#gc-tit').value.trim();
            const para = [...el.querySelectorAll('[data-gc-para]:checked')].map(c => c.dataset.gcPara);
            if (!titulo) { aviso('Informe o título.', 'erro'); return false; }
            if (!para.length) { aviso('Marque para quem é o bloco.', 'erro'); return false; }
            const atual = { ...b, titulo, texto: el.querySelector('#gc-txt').value, para, sensivel: el.querySelector('#gc-sens').checked };
            if (novo) ctx.guia.blocos.push(atual); else ctx.guia.blocos[k] = atual;
            if (!(await salvarGuia())) return false;
            setTimeout(desenhar, 0);
        } });
}

async function verEnviar(para, parteId = null) {
    const abrirSheet = g('abrirSheet'), cab = g('rzSheetCabecalho'); if (!abrirSheet || !cab) return;
    let pessoas = [];
    if (para === 'equipe') {
        const itens = await itensDoPrograma('funcionarios_casa');
        const pids = [...new Set(itens.map(i => i.parte_id).filter(Boolean))];
        if (pids.length) { const { data } = await db().from('partes').select('id, nome').in('id', pids).order('nome'); pessoas = data || []; }
        if (parteId === null && pessoas.length === 1) parteId = pessoas[0].id;
    }
    const nomePessoa = pessoas.find(p => p.id === parteId)?.nome?.split(' ')[0] || '';
    const secoes = await montar(para, { parteId });
    const cabec = para === 'hospede' ? `Sua estadia · ${ctx.nomeCasa}` : para === 'prestador' ? `Serviço · ${ctx.nomeCasa}` : `Bem-vinda${nomePessoa ? ', ' + nomePessoa : ''}! · ${ctx.nomeCasa}`;
    const seg = DESTINOS.map(d => `<button type="button" class="rz-chip ${d.cod === para ? 'rz-on' : ''}" data-gc-para-ver="${d.cod}"><i data-lucide="${d.icone}"></i> ${esc(d.nome)}</button>`).join('');
    const selPessoa = para === 'equipe' && pessoas.length > 1 ? `<div class="rz-f"><label for="gc-pessoa">Para quem</label><select id="gc-pessoa">
        <option value="">Todas</option>${pessoas.map(p => `<option value="${p.id}" ${p.id === parteId ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></div>` : '';
    const corpo = secoes.length ? secoes.map(s => `<div class="rz-group rz-group-t"><span>${esc(s.titulo)}</span></div>
        <ul style="margin:0 0 10px;padding-left:18px">${s.linhas.map(l => `<li>${esc(l)}</li>`).join('')}</ul>`).join('')
        : '<p class="rz-hint">Nenhum bloco preenchido para este destinatário. Volte e escreva os blocos.</p>';
    const temSensivel = ctx.guia.blocos.some(b => b.sensivel && (b.para || []).includes(para) && String(b.texto || '').trim());
    const sheet = abrirSheet(cab('Ver e enviar', ctx.nomeCasa) + `<div class="rz-sh-b"><div class="rz-chips">${seg}</div>${selPessoa}
        <p class="rz-hint" style="margin:0 0 8px"><b>${esc(cabec)}</b>${temSensivel ? ' · o que aparece como ••• vai completo no envio' : ''}</p>${corpo}</div>
        <div class="rz-sh-f rz-exec-acoes"><button type="button" class="rz-btn rz-btn-3" data-gc-blocos>Blocos</button>
        <button type="button" class="rz-btn rz-btn-3" data-gc-copiar ${secoes.length ? '' : 'disabled'}>Copiar</button>
        <button type="button" class="rz-btn rz-btn-1" data-gc-enviar ${secoes.length ? '' : 'disabled'}>Enviar</button></div>`);
    icones();
    sheet.querySelectorAll('[data-gc-para-ver]').forEach(b => b.addEventListener('click', () => verEnviar(b.dataset.gcParaVer)));
    sheet.querySelector('[data-gc-blocos]')?.addEventListener('click', () => desenhar());
    sheet.querySelector('#gc-pessoa')?.addEventListener('change', (e) => verEnviar('equipe', e.target.value || null));
    const textoCompleto = async () => textoWhats(await montar(para, { parteId, revelar: true }), cabec);
    sheet.querySelector('[data-gc-copiar]')?.addEventListener('click', async () => {
        const r = await window.RaizDevice?.clipboard?.escrever(await textoCompleto());
        aviso(r?.ok ? 'Guia copiado. Cole no WhatsApp.' : 'Não consegui copiar neste aparelho.', r?.ok ? 'sucesso' : 'erro');
    });
    sheet.querySelector('[data-gc-enviar]')?.addEventListener('click', async () => {
        const texto = await textoCompleto();
        const r = await window.RaizDevice?.share?.({ titulo: 'Guia da casa', texto });
        if (r?.ok || r?.motivo === 'cancelado') return;
        window.RaizDevice?.whatsapp?.('', texto) ?? window.open('https://wa.me/?text=' + encodeURIComponent(texto), '_blank');
    });
}
