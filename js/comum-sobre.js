// ============================================================================
// comum-sobre.js — Raiz Patrimônio · Administração compartilhada
// Versão: 1.6.0 · 20/12/2026
//
// v1.6.0 (20/12/2026, sessão 20261220-2344-escala-e3a, demanda e1736e90; PLANO_EXECUCAO_ESCALA_LETRAS_CARDS_RAIZ v1.1.0, etapa E3) — ESCALA DE
// LETRAS: 6 tamanhos em px soltos (text-[10–13px], font-size em px) trocados pelos tokens --fs-sec (12) e --fs-corpo (12,5).
// Campo de formulário fica em 16. Versão anterior: 1.5.1
//
// v1.5.1 (09/12/2026, sessão 20261208-1945-app-android, demanda 720492fa; PLANO_EXECUCAO_TELA_DENSA_LETRA_RAMO_RAIZ v1.0.0, de acordo do Nicola 09/12 13:39) — escala de letras, fase 2: font-size em px passa a usar o token --fs-* da faixa (mesma tabela da fase 1); campo de formulário em 16 px e desenho ficam em px.
//   Versão anterior: 1.5.0
//
// v1.5.0 (marca e ramos, fase 1, demanda 680ee9f8, sessão 20261011-1120-marca-ramos; plano aprovado pelo Nicola 11/10 11:20) —
// o rodapé do Suporte ganha a assinatura horizontal "Raiz Patrimônio" (símbolo + nome), a mesma do ícone do app.
//
// Versão anterior: 1.4.0 · 08/10/2026
//
// v1.4.0 (UX F2.7c-1, demanda b8602a3a, sessão 20261003-1707-ux-base; plano F2.7c-1 aprovado pelo Nicola 08/10 12:51) — no app a tela Sobre
// sai e vira o sheet de Suporte: abrirSuporte(ctx) — WhatsApp, e-mail, página de contatos da Raiz,
// "Sugestão ou algo travou?" (mesmo envio de antes: feedback + demanda de suporte, agora em
// enviarSugestao) e o rodapé com a versão e os termos. montarAbaSobre continua para o cofre.html
// avulso; o card de plano dela usa htmlContratarConvidar de comum-licenca (uma fonte só).
//
// Versão anterior: 1.3.2 · 07/10/2026
//
// v1.3.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.6.0'; // v-check (06/09/2026): lido por Dev › Versões — manter igual ao header
import { buscarLicencaPrincipal, htmlContratarConvidar, ligarContratarConvidar, LINK_CONTATOS_RAIZ } from './comum-licenca.js';

export const COMUM_SOBRE_VERSAO = '1.1.0';

const WHATSAPP_SUPORTE_PADRAO = '5511947461828';
const EMAIL_SUPORTE_PADRAO = 'contato@raizpatrimonio.com.br';
const SITE_PADRAO = 'https://www.raizpatrimonio.com.br';

const NOMES_PLANO = { trial: 'Trial', standard: 'Standard', plus: 'Plus' };

// Rótulo amigável por nome de Edge Function registrada em
// edge_function_versoes.funcao — cai no próprio nome técnico se a
// função ainda não estiver mapeada aqui (nunca esconde uma linha nova
// só por falta de rótulo bonito).
const NOMES_BOT = {
    'whatsapp-webhook': 'Bot WhatsApp',
    'diario-eventos': 'Diário de Eventos (proativo)',
};

// ----------------------------------------------------------------------------
// LOG (grava direto em log_acessos — mesma tabela/formato que
// registrarLog() já usa em index.html; sem depender de callback do host
// pra uma escrita tão simples e genérica quanto essa).
// ----------------------------------------------------------------------------
async function registrarLogSobre(dbAuth, clienteId, pessoaId, acao, detalhe) {
    try {
        await dbAuth.from('log_acessos').insert({
            cliente_id: clienteId, pessoa_id: pessoaId, acao, detalhe: detalhe || {},
        });
    } catch (err) {
        console.warn('[comum-sobre] Falha ao registrar log:', err.message);
    }
}

// Versões dos bots (Edge Functions), ao vivo. RLS já filtra pra
// fn_sou_master() = true — pra qualquer outro perfil, isto sempre
// retorna [] (sem erro), então a seção correspondente na tela
// simplesmente não aparece (§16 do Design System — componente vazio não
// aparece).
async function buscarVersoesBots(dbAuth) {
    try {
        const { data, error } = await dbAuth
            .from('edge_function_versoes')
            .select('funcao, versao, ultimo_boot')
            .order('funcao');
        if (error) { console.warn('[comum-sobre] Falha ao buscar versões dos bots:', error.message); return []; }
        return data || [];
    } catch (err) {
        console.warn('[comum-sobre] Falha ao buscar versões dos bots:', err.message);
        return [];
    }
}

// ----------------------------------------------------------------------------
// CARD DE LICENÇA COMPACTO (banner de trial/upsell + convite de sócio)
// ----------------------------------------------------------------------------
async function montarLicencaBox(boxEl, ctx, licenca) {
    if (!licenca) {
        boxEl.classList.add('hidden');
        return;
    }
    const { dbAuth, clienteId, pessoaId } = ctx;
    const nomePlano = NOMES_PLANO[licenca.plano_codigo] || licenca.plano_codigo;
    let linhaExpiracao = '';
    if (licenca.data_expiracao) {
        const expira = new Date(licenca.data_expiracao);
        const diasRestantes = Math.ceil((expira - new Date()) / 86400000);
        const textoData = expira.toLocaleDateString('pt-BR');
        linhaExpiracao = diasRestantes > 0
            ? `<p class="rz-desc">Expira em <b>${textoData}</b> — ${diasRestantes} dia${diasRestantes === 1 ? '' : 's'} restante${diasRestantes === 1 ? '' : 's'}.</p>`
            : `<p class="rz-desc" style="color:var(--danger)">Seu teste expirou em ${textoData}.</p>`;
    }
    boxEl.innerHTML = `<div class="rz-card-h"><h3>Seu plano</h3><span class="rz-st rz-ok">${nomePlano}</span></div>${linhaExpiracao}`;
    boxEl.classList.remove('hidden');
    // Contratar e convidar: a mesma função da tela Licença do app.
    const convite = await htmlContratarConvidar(dbAuth, clienteId, licenca);
    if (convite) {
        boxEl.insertAdjacentHTML('afterend', `<div id="comum-sobre-convite">${convite}</div>`);
        ligarContratarConvidar(document.getElementById('comum-sobre-convite'), { dbAuth, clienteId, pessoaId, licenca, origem: 'sobre_licenca' });
    }
    if (typeof window !== 'undefined' && window.lucide) window.lucide.createIcons();
}

// Sugestão ou problema: grava em feedback e abre uma demanda de suporte (para o Raiz Gestão).
// A demanda é camada a mais — se falhar, o feedback já ficou salvo. A origem 'icone_suspenso'
// é o valor histórico da tabela; trocar quebraria filtros que já existem.
async function enviarSugestao({ dbAuth, clienteId, pessoaId }, texto) {
    const { error } = await dbAuth.from('feedback').insert({
        cliente_id: clienteId, pessoa_id: pessoaId, origem: 'icone_suspenso', comentario: texto,
    });
    if (error) throw error;
    try {
        const { error: erroDemanda } = await dbAuth.rpc('fn_demanda_criar', {
            p_cliente_id: clienteId, p_subtipo: 'suporte',
            p_titulo: texto.length > 80 ? texto.slice(0, 77) + '...' : texto,
            p_descricao: texto, p_chave_idempotencia: null, p_forcar: true,
            p_pessoa_id: null, p_canal: null,
        });
        if (erroDemanda) console.warn('[comum-sobre] feedback salvo, mas não virou demanda:', erroDemanda.message);
    } catch (errDemanda) {
        console.warn('[comum-sobre] feedback salvo, mas não virou demanda:', errDemanda?.message || errDemanda);
    }
}

// ----------------------------------------------------------------------------
// SUPORTE (sheet do app) — onde moram os contatos e a sugestão que estavam na tela Sobre.
// ctx = { abrirSheet, cabecalho(titulo, sub), dbAuth, clienteId, pessoaId, appVersao,
//         whatsappSuporte?, emailSuporte?, onToast? }
// ----------------------------------------------------------------------------
export function abrirSuporte(ctx = {}) {
    const {
        abrirSheet, cabecalho, dbAuth, clienteId, pessoaId, appVersao = '',
        whatsappSuporte = WHATSAPP_SUPORTE_PADRAO, emailSuporte = EMAIL_SUPORTE_PADRAO, onToast,
    } = ctx;
    if (typeof abrirSheet !== 'function') { window.open(`https://wa.me/${whatsappSuporte}`, '_blank'); return null; }
    const linha = (href, icone, titulo, sub) =>
        `<a class="rz-row rz-link" href="${href}" target="_blank" rel="noopener"><div class="rz-ic"><svg data-lucide="${icone}"></svg></div>` +
        `<div class="rz-tx"><b>${titulo}</b><span>${sub}</span></div><svg data-lucide="chevron-right" class="rz-chev"></svg></a>`;
    const corpo = `<div class="rz-sh-b">
        <div class="rz-card">
            ${linha(`https://wa.me/${whatsappSuporte}`, 'message-circle', 'WhatsApp', 'Fale com a equipe da Raiz')}
            ${linha(`mailto:${emailSuporte}`, 'mail', 'E-mail', emailSuporte)}
            ${linha(LINK_CONTATOS_RAIZ, 'globe', 'Página de contatos', 'raizpatrimonio.com.br')}
        </div>
        <div class="rz-card">
            <div class="rz-card-h"><h3>Sugestão ou algo travou?</h3></div>
            <div class="rz-f">
                <label for="rz-sup-texto">Conte para a gente</label>
                <textarea id="rz-sup-texto" rows="3" placeholder="O que aconteceu ou o que você gostaria de ver no Raiz"></textarea>
            </div>
            <button type="button" id="rz-sup-enviar" class="rz-btn rz-btn-1 rz-wide">Enviar sugestão</button>
        </div>
        <p class="rz-sh-marca"><span class="rz-marca-h"><svg class="rz-simbolo" viewBox="16 2 88 112" width="26" height="33" fill="none" stroke="#1e3a32" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M60 64 C60 50 26 52 26 30"/><path d="M60 64 C60 50 44 38 44 16"/><path d="M60 64 C60 50 60 32 60 10"/><path d="M60 64 C60 50 76 38 76 16"/><path d="M60 64 C60 50 94 52 94 30"/><path d="M60 64 V92"/><path d="M60 80 C52 86 44 88 36 98"/><path d="M60 80 C68 86 76 88 84 98"/><path d="M60 92 C56 98 54 102 52 110"/><path d="M60 92 C64 98 66 102 68 110"/><path d="M30 72 H90" stroke-opacity=".3"/><circle cx="26" cy="30" r="6.5" fill="#7e6596" stroke="none"/><circle cx="44" cy="16" r="6.5" fill="#3c4f9a" stroke="none"/><circle cx="60" cy="10" r="6.5" fill="#3f8163" stroke="none"/><circle cx="76" cy="16" r="6.5" fill="#7a8f3c" stroke="none"/><circle cx="94" cy="30" r="6.5" fill="#966040" stroke="none"/></svg><span><b>Raiz</b><small>Patrimônio</small></span></span></p>
        <p class="rz-desc" style="text-align:center">Raiz Patrimônio ${appVersao ? '· ' + appVersao + ' ' : ''}· <a href="https://raizpatrimonio.com.br/termos-de-uso" target="_blank" rel="noopener" style="color:var(--pine)">Termos e privacidade</a></p>
    </div>`;
    const sheet = abrirSheet((typeof cabecalho === 'function' ? cabecalho('Suporte', 'WhatsApp, e-mail e sugestões') : '') + corpo);
    if (typeof window !== 'undefined' && window.lucide) window.lucide.createIcons();
    const btn = sheet && sheet.querySelector('#rz-sup-enviar');
    if (btn) btn.addEventListener('click', async () => {
        const campo = sheet.querySelector('#rz-sup-texto');
        const texto = campo ? campo.value.trim() : '';
        if (!texto) { onToast?.('Escreva sua sugestão antes de enviar.', 'danger'); return; }
        btn.disabled = true;
        try {
            await enviarSugestao({ dbAuth, clienteId, pessoaId }, texto);
            onToast?.('Sugestão enviada. Obrigado!', 'success');
            campo.value = '';
        } catch (err) {
            onToast?.('Não deu para enviar agora. Tente de novo mais tarde.', 'danger');
            console.warn('[comum-sobre] Erro ao enviar sugestão:', err.message);
        } finally {
            btn.disabled = false;
        }
    });
    return sheet;
}

// ----------------------------------------------------------------------------
// TELA COMPLETA
// ----------------------------------------------------------------------------

// mountEl = elemento container já presente no DOM do host (ex.: <div
// id="mount-sobre"> dentro de <section id="tab-sobre">, no index.html).
// ctx = {
//   dbAuth, clienteId, pessoaId,
//   configCliente: { nomeEmpresa, cnpj, cidade, uf, logoUrl },
//   appVersao,                         // ex.: "BETA v1.64.0" — mantido por
//                                       // compat, aparece sozinho no rodapé
//   modulos: [{ nome, versao }],       // NOVO v1.1.0 — lista de módulos a
//                                       // mostrar na seção "Versões" (cada
//                                       // host monta a própria lista — ver
//                                       // nota de changelog no topo do
//                                       // arquivo sobre por que não há
//                                       // fonte única compartilhada ainda)
//   whatsappSuporte, emailSuporte,     // opcionais, têm padrão
//   onLogout(),                        // obrigatório pro botão "Sair" funcionar
//   onToast(mensagem, tipo),           // opcional — feedback visual do envio
// }
export async function montarAbaSobre(mountEl, ctx) {
    if (!mountEl) return;
    const {
        dbAuth, clienteId, pessoaId,
        configCliente = {}, appVersao = '', modulos = [],
        whatsappSuporte = WHATSAPP_SUPORTE_PADRAO, emailSuporte = EMAIL_SUPORTE_PADRAO,
        onLogout, onToast,
    } = ctx || {};

    const nome = configCliente.nomeEmpresa || 'RAIZ';
    const partesDados = [];
    if (configCliente.cnpj) partesDados.push('CNPJ: ' + configCliente.cnpj);
    const cidadeUf = [configCliente.cidade, configCliente.uf].filter(Boolean).join('/');
    if (cidadeUf) partesDados.push(cidadeUf);

    mountEl.innerHTML = `
        <div class="rz-card" style="text-align:center">
            ${configCliente.logoUrl ? `<img src="${configCliente.logoUrl}" class="h-14 mx-auto mb-2" alt="Logo">` : ''}
            <p class="mb-0.5" style="font-family:var(--font-title);font-size:var(--fs-titulo);font-weight:600;color:var(--pine)">${nome}</p>
            <p class="text-xs text-gray-500">${partesDados.join(' · ')}</p>
        </div>

        <div id="comum-sobre-licenca-box" class="hidden rz-card"></div>

        <!-- v1.1.0 — seção "Versões": módulos (App/Cofre, o que o host
             passar em ctx.modulos) sempre aparece; bots só aparece se a
             query em edge_function_versoes voltar alguma linha (RLS
             restringe a fn_sou_master()) — ver montarVersoesBots(). -->
        <div id="comum-sobre-versoes-box" class="hidden rz-card">
            <div class="rz-card-h"><h3>Versões</h3></div>
            <div id="comum-sobre-versoes-modulos" class="space-y-1 text-[length:var(--fs-sec,12px)]"></div>
            <div id="comum-sobre-versoes-bots-wrap" class="hidden mt-2 pt-2 border-t border-slate-100">
                <p class="text-xs font-semibold mb-1" style="color:var(--muted)">Robô e functions</p>
                <div id="comum-sobre-versoes-bots" class="space-y-1 text-[length:var(--fs-sec,12px)]"></div>
            </div>
        </div>

        <div class="rz-card">
            <div class="rz-card-h"><h3>Dúvidas, suporte ou sugestões?</h3></div>
            <div class="grid grid-cols-2 gap-2 mb-2.5">
                <a href="https://wa.me/${whatsappSuporte}" target="_blank" class="flex flex-col items-center justify-center gap-1 py-2.5 rounded-xl text-white font-bold text-[length:var(--fs-sec,12px)] shadow-sm active:scale-95 transition" style="background:var(--pine)">
                    <svg data-lucide="message-circle" style="width:17px;height:17px"></svg>
                    WhatsApp
                </a>
                <a href="mailto:${emailSuporte}" class="flex flex-col items-center justify-center gap-1 py-2.5 rounded-xl font-bold text-[length:var(--fs-sec,12px)] border-2 active:scale-95 transition" style="border-color:var(--pine);color:var(--pine)">
                    <svg data-lucide="mail" style="width:17px;height:17px"></svg>
                    E-mail
                </a>
            </div>
            <label class="block text-[length:var(--fs-sec,12px)] font-bold text-gray-500 mb-1">Ou escreve aqui direto:</label>
            <textarea id="comum-sobre-feedback-texto" placeholder="Sugestão, dúvida ou algo travou..." rows="2" class="w-full p-2 border rounded-lg text-[12.5px] mb-1.5 box-border"></textarea>
            <button id="comum-sobre-btn-enviar-feedback" class="rz-btn rz-btn-1 rz-wide">Enviar</button>
        </div>

        <button id="comum-sobre-btn-sair" class="rz-btn rz-btn-2 rz-wide" style="margin-bottom:12px">
            <svg data-lucide="log-out" style="width:14px;height:14px"></svg> Sair
        </button>

        <p class="text-center text-[length:var(--fs-sec,12px)] text-gray-400 leading-relaxed pt-1 pb-2">
            Raiz Patrimônio <span class="font-mono font-bold">${appVersao}</span>
            · <a href="${SITE_PADRAO}" target="_blank" class="underline">raizpatrimonio.com.br</a>
        </p>
    `;
    if (typeof window !== 'undefined' && window.lucide) window.lucide.createIcons();

    // -------- wiring (addEventListener, não onclick — módulo ES) --------
    const btnEnviar = document.getElementById('comum-sobre-btn-enviar-feedback');
    if (btnEnviar) btnEnviar.addEventListener('click', async () => {
        const campo = document.getElementById('comum-sobre-feedback-texto');
        const texto = campo ? campo.value.trim() : '';
        if (!texto) { onToast?.('Escreve alguma coisa antes de enviar.', 'danger'); return; }
        try {
            await enviarSugestao({ dbAuth, clienteId, pessoaId }, texto);
            onToast?.('Feedback enviado, obrigado! 🙏', 'success');
            campo.value = '';
        } catch (err) {
            onToast?.('Não deu pra enviar agora. Tenta de novo mais tarde.', 'danger');
            console.warn('[comum-sobre] Erro ao enviar feedback:', err.message);
        }
    });

    const btnSair = document.getElementById('comum-sobre-btn-sair');
    if (btnSair) btnSair.addEventListener('click', () => { onLogout?.(); });

    // -------- card de licença compacto --------
    const licencaBox = document.getElementById('comum-sobre-licenca-box');
    if (licencaBox && dbAuth && clienteId) {
        try {
            const licenca = await buscarLicencaPrincipal(dbAuth, clienteId);
            await montarLicencaBox(licencaBox, { dbAuth, clienteId, pessoaId }, licenca);
        } catch (err) {
            console.warn('[comum-sobre] Falha ao montar card de licença:', err.message);
            licencaBox.classList.add('hidden');
        }
    }

    // -------- seção Versões (módulos + bots) --------
    const versoesBox = document.getElementById('comum-sobre-versoes-box');
    if (versoesBox) {
        const modulosHtml = (modulos || []).filter(m => m && m.nome).map(m => `
            <div class="flex justify-between"><span class="text-slate-600">${m.nome}</span><b class="font-mono">${m.versao || '—'}</b></div>
        `).join('');
        if (modulosHtml) {
            document.getElementById('comum-sobre-versoes-modulos').innerHTML = modulosHtml;
            versoesBox.classList.remove('hidden');
        }

        if (dbAuth) {
            try {
                const bots = await buscarVersoesBots(dbAuth);
                if (bots.length > 0) {
                    document.getElementById('comum-sobre-versoes-bots').innerHTML = bots.map(b => `
                        <div class="flex justify-between"><span class="text-slate-600">${NOMES_BOT[b.funcao] || b.funcao}</span><b class="font-mono">v${b.versao}</b></div>
                    `).join('');
                    document.getElementById('comum-sobre-versoes-bots-wrap').classList.remove('hidden');
                    versoesBox.classList.remove('hidden');
                }
            } catch (err) {
                console.warn('[comum-sobre] Falha ao montar versões dos bots:', err.message);
            }
        }
    }
}
