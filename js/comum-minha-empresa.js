// ============================================================================
// comum-minha-empresa.js — Raiz Patrimônio · Administração compartilhada
// Versão: 1.26.0 · 26/12/2026
//
// v1.26.0 (26/12/2026, sessão 20261226-1618-cartao-debito-automatico, demanda c4a1f190; de acordo do Nicola 26/12 16:18) — cadastro do cartão
// de crédito principal ganha "Débito automático" (fn_cartao_debito_automatico_definir, gravado à parte depois da conta). Versão anterior: 1.25.0
//
// v1.25.0 (06/12/2026, sessão 20261206-1440-leitura-gerencial, demanda 885410f9; F70 v2 do PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.16.0) — no tema
//   Investimentos de Rotinas e alertas, "Relatório do gestor": a lista dos FIIs em aberto com a leitura automática (liga/desliga por FII) e a
//   situação da última leitura (fn_fii_leitura_lista). A rotina "Relatórios gerenciais dos FIIs" aparece na mesma folha. Versão anterior: 1.24.0
//
// v1.24.0 (29/11/2026, sessão 20261129-2204-cobrar-padrao-contas, demanda a32cff71; de acordo do Nicola 22:04) — Minha empresa › Contas
// ganha "+ Nova conta" direto (titular empresa ou uma pessoa, com Chave Pix). O texto de ajuda deixa de mandar para o ativo da pessoa
// › Controles, caminho que não existe em empresa sem o ramo Família. Versão anterior: 1.23.0.
//
// v1.23.0 (29/11/2026, sessão 20261129-1702-aviso-cobranca, demanda a32cff71; FICHA_AVISO_COBRANCA_PIX_RAIZ v1.1.0, de acordo do Nicola
// 29/11 15:37 e 17:02) — a ficha da conta ganha "Chave Pix" (só no tipo Conta) e o favorecido; grava por fn_conta_pix_salvar, que
// normaliza CPF, CNPJ, e-mail, telefone e chave aleatória. A chave da conta é a que o Aviso de cobrança mostra ao inquilino, na ordem
// imóvel × proprietário > administradora > pessoa > empresa. A linha da conta mostra "Pix". Conta de parte externa aparece com o nome
// dela. Versão anterior: 1.22.0.
//
// v1.22.0 (14/11/2026, sessão 20261114-1045-crm-f2b-2, demanda 09277cba; FICHA_CRM_AGENDA_OCUPACAO_RAIZ v1.2.0 E5 + PLANO_EXECUCAO_CRM
// F2B_A_F4 v1.0.1, entrega 2) — Rotinas e alertas ganha a linha "Pedidos de reserva e reunião": prazo em horas (1 a 168, padrão 12)
// que um pedido fica aguardando antes de expirar (clientes.pedido_validade_horas). Muda quem aprova pedidos (agenda.aprovar).
// --------------------------------------------------------------------------
// Versões anteriores (v1.21.0 … v1.21.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.26.0'; // v-check (20/09/2026): lido por Dev › Versões — manter igual ao header
import { perguntar } from './cofre-ui.js'; // v1.9.0 (F0.2b) — sem diálogo nativo
import { rzMostrarBloqueio as rzBloqueio, podeUsar as podeUsarMod } from './comum-licenca.js'; // v1.10.0 — porta de licença (contas)
export const COMUM_MINHA_EMPRESA_VERSAO = '1.0.0';

// ----------------------------------------------------------------------------
// CAMADA DE DADOS
// ----------------------------------------------------------------------------
export async function buscarDadosEmpresa(dbAuth, clienteId) {
    const { data, error } = await dbAuth.from('clientes').select('*').eq('id', clienteId).maybeSingle();
    if (error) throw error;
    return data;
}

async function salvarDadosEmpresa(dbAuth, clienteId, dados) {
    const { error } = await dbAuth.from('clientes').update(dados).eq('id', clienteId);
    if (error) throw error;
}

async function salvarAssinatura(dbAuth, clienteId, dataUrlOuNull) {
    const { error } = await dbAuth.from('clientes').update({ assinatura_url: dataUrlOuNull }).eq('id', clienteId);
    if (error) throw error;
}

// ----------------------------------------------------------------------------
// PROCESSAMENTO DE ASSINATURA (100% no navegador, canvas — nenhuma foto
// crua é enviada a lugar nenhum) — cópia fiel do algoritmo original.
// ----------------------------------------------------------------------------

// Método de Otsu — acha, a partir do histograma de brilho da própria
// imagem, o ponto de corte que melhor separa dois grupos (traço de
// caneta vs. papel/fundo). Mais confiável que um número fixo chutado,
// que falha quando a foto tem sombra ou iluminação desigual.
function calcularLimiarOtsu(px) {
    const histograma = new Array(256).fill(0);
    let totalPixels = 0;
    for (let i = 0; i < px.length; i += 4) {
        const luminancia = Math.round(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
        histograma[luminancia]++;
        totalPixels++;
    }
    let somaTotal = 0;
    for (let t = 0; t < 256; t++) somaTotal += t * histograma[t];

    let somaFundo = 0, pesoFundo = 0, melhorVariancia = 0, melhorLimiar = 128;
    for (let t = 0; t < 256; t++) {
        pesoFundo += histograma[t];
        if (pesoFundo === 0) continue;
        const pesoTraco = totalPixels - pesoFundo;
        if (pesoTraco === 0) break;
        somaFundo += t * histograma[t];
        const mediaFundo = somaFundo / pesoFundo;
        const mediaTraco = (somaTotal - somaFundo) / pesoTraco;
        const variancia = pesoFundo * pesoTraco * (mediaFundo - mediaTraco) ** 2;
        if (variancia > melhorVariancia) { melhorVariancia = variancia; melhorLimiar = t; }
    }
    return melhorLimiar;
}

// Recebe um <input type=file>, devolve uma Promise que resolve com o
// data URL (PNG) já processado (fundo transparente, traço em preto,
// recortado só na área com tinta).
function processarArquivoAssinatura(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Falha ao ler o arquivo.'));
        reader.onload = (e) => {
            const img = new Image();
            img.onerror = () => reject(new Error('Arquivo não é uma imagem válida.'));
            img.onload = () => {
                const maxLargura = 800;
                const escala = Math.min(1, maxLargura / img.width);
                const canvas = document.createElement('canvas');
                canvas.width = img.width * escala;
                canvas.height = img.height * escala;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const px = imgData.data;

                const limiar = calcularLimiarOtsu(px);
                const faixaSuave = 15;
                for (let i = 0; i < px.length; i += 4) {
                    const luminancia = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
                    let alpha;
                    if (luminancia <= limiar - faixaSuave) alpha = 255;
                    else if (luminancia >= limiar + faixaSuave) alpha = 0;
                    else alpha = 255 * (1 - (luminancia - (limiar - faixaSuave)) / (2 * faixaSuave));
                    px[i] = 20; px[i + 1] = 20; px[i + 2] = 30; // preto levemente azulado (tinta de caneta)
                    px[i + 3] = alpha;
                }
                ctx.putImageData(imgData, 0, 0);

                // Recorta só a caixa que envolve os pixels com tinta (alpha > 128),
                // com margem pequena — evita o traço minúsculo cercado de vazio.
                let minX = canvas.width, minY = canvas.height, maxX = 0, maxY = 0, encontrouTraco = false;
                for (let y = 0; y < canvas.height; y++) {
                    for (let x = 0; x < canvas.width; x++) {
                        const alpha = px[(y * canvas.width + x) * 4 + 3];
                        if (alpha > 128) {
                            encontrouTraco = true;
                            if (x < minX) minX = x;
                            if (x > maxX) maxX = x;
                            if (y < minY) minY = y;
                            if (y > maxY) maxY = y;
                        }
                    }
                }

                let canvasFinal = canvas;
                if (encontrouTraco) {
                    const margem = 12;
                    const recX = Math.max(0, minX - margem);
                    const recY = Math.max(0, minY - margem);
                    const recW = Math.min(canvas.width, maxX + margem) - recX;
                    const recH = Math.min(canvas.height, maxY + margem) - recY;
                    canvasFinal = document.createElement('canvas');
                    canvasFinal.width = recW;
                    canvasFinal.height = recH;
                    canvasFinal.getContext('2d').drawImage(canvas, recX, recY, recW, recH, 0, 0, recW, recH);
                }

                resolve(canvasFinal.toDataURL('image/png'));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

// ----------------------------------------------------------------------------
// UI
// ----------------------------------------------------------------------------

// mountEl = elemento container já presente no DOM do host. ctx = {
//   dbAuth, clienteId,
//   onToast(mensagem, tipo),          // opcional
//   onBrandingAtualizado(),           // opcional — chamado depois de
//                                      // salvar (dados ou assinatura),
//                                      // pro host atualizar seu próprio
//                                      // cache de branding se tiver um
//   registrarLog(acao, detalhe),      // opcional — se o host quiser
//                                      // manter seu próprio log_acessos
//                                      // com a mesma convenção de nome
//                                      // de ação já usada (ex.: index.html)
// }
export async function montarAbaMinhaEmpresa(mountEl, ctx) {
    if (!mountEl) return;
    const { dbAuth, clienteId, onToast, onBrandingAtualizado, registrarLog } = ctx || {};
    // F2.5b — elementos do host que pertencem a um chip: [{ pane: 'controles'|'documentos', el }]
    const extras = Array.isArray(ctx && ctx.extras) ? ctx.extras.filter(x => x && x.el) : [];

    mountEl.innerHTML = (typeof window !== 'undefined' && typeof window.rzSkeleton === 'function' ? window.rzSkeleton('lista', 3) : '<p class="rz-desc">Carregando…</p>');
    if (!dbAuth || !clienteId) {
        mountEl.innerHTML = '<div class="rz-card"><p class="rz-desc">Nenhuma empresa carregada.</p></div>';
        return;
    }

    let dados;
    try {
        dados = await buscarDadosEmpresa(dbAuth, clienteId);
    } catch (err) {
        console.warn('[comum-minha-empresa] Falha ao carregar dados da empresa:', err.message);
        mountEl.innerHTML = '<div class="rz-card"><p class="rz-desc" style="color:var(--danger)">Não foi possível carregar os dados da empresa agora.</p></div>';
        return;
    }
    if (!dados) {
        mountEl.innerHTML = '<div class="rz-card"><p class="rz-desc">Empresa não encontrada.</p></div>';
        return;
    }

    const esc = (v) => (v == null ? '' : String(v)).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const val = (v) => esc(v);
    const sel = (atual, valor) => atual === valor ? 'selected' : '';
    // natureza: pf/pj (coluna `natureza`). Sem valor gravado, infere pelo doc_tipo
    // ou pelo tamanho do documento (11 dígitos = CPF) — só pra pré-selecionar.
    const digitos = (v) => (v || '').replace(/\D/g, '');
    const naturezaInicial = dados.natureza || (dados.doc_tipo === 'CPF' ? 'pf' : dados.doc_tipo === 'CNPJ' ? 'pj' : (digitos(dados.cnpj).length === 11 ? 'pf' : 'pj'));
    const gate = (window.podeUsar && !window.podeUsar('parametros.empresa.editar').ok) ? window.podeUsar('parametros.empresa.editar') : null;
    const opcoesUF = ['', 'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO']
        .map(uf => `<option value="${uf}" ${sel((dados.uf || '').toUpperCase(), uf)}>${uf || '—'}</option>`).join('');

    // Rótulos dos enums do banco (regime_tributario_enum / modelo_distribuicao_enum /
    // papel_na_locacao CHECK) — os VALORES são os do banco, só o texto é humano.
    const REGIMES = [['', 'Não informado'], ['pessoa_fisica', 'Pessoa física (carnê-leão)'], ['simples_nacional', 'Simples Nacional'], ['lucro_presumido', 'Lucro presumido'], ['lucro_real', 'Lucro real']];
    const MODELOS = [['', 'Não informado'], ['retirada_livre_sem_controle', 'Retirada livre, sem controle'], ['retirada_livre_com_controle', 'Retirada livre, com controle'], ['programada_percentual_fixo', 'Programada, percentual fixo'], ['programada_percentual_variavel', 'Programada, percentual variável']];
    const PAPEIS = [['', 'Não informado'], ['proprietario', 'Proprietário (aluga o que é seu)'], ['administradora', 'Administradora (aluga para terceiros)'], ['ambos', 'Os dois']];
    const opts = (lista, atual) => lista.map(([v, t]) => `<option value="${v}" ${sel(atual || '', v)}>${t}</option>`).join('');

    // F2.5b — completude: os 8 itens que recibo, minuta, cobrança e leitura tributária usam.
    const temDocs = extras.some(x => x.pane === 'documentos');
    const temCtrl = extras.some(x => x.pane === 'controles'); // F2.5b-2
    const ITENS_RESUMO = [
        { k: 'doc', rot: 'CNPJ ou CPF', pane: 'dados', campo: 'cme-cnpj', ok: () => !!digitos(document.getElementById('cme-cnpj')?.value) },
        { k: 'resp', rot: 'Responsável que assina o recibo', pane: 'dados', campo: 'cme-responsavel', ok: () => !!(document.getElementById('cme-responsavel')?.value || '').trim() },
        { k: 'end', rot: 'Endereço da sede (cidade e UF)', pane: 'dados', campo: 'cme-cidade', ok: () => !!(document.getElementById('cme-cidade')?.value || '').trim() && !!document.getElementById('cme-uf')?.value },
        { k: 'logo', rot: 'Logo', pane: 'dados', campo: 'cme-btn-logo', ok: () => !document.getElementById('cme-logo-preview-wrap')?.classList.contains('hidden') },
        { k: 'ass', rot: 'Assinatura para o recibo', pane: 'dados', campo: 'cme-btn-assinatura', ok: () => !document.getElementById('cme-assinatura-preview-container')?.classList.contains('hidden') },
        { k: 'pix', rot: 'Chave Pix para cobrança', pane: 'fiscal', campo: 'cme-pix-chave', ok: () => !!(document.getElementById('cme-pix-chave')?.value || '').trim() },
        { k: 'reg', rot: 'Regime tributário', pane: 'fiscal', campo: 'cme-regime', ok: () => !!document.getElementById('cme-regime')?.value },
        { k: 'ibge', rot: 'Código IBGE do município', pane: 'dados', campo: 'cme-ibge', ok: () => digitos(document.getElementById('cme-ibge')?.value).length === 7 },
    ];
    const CHIPS = [['resumo', 'Resumo'], ['dados', 'Dados'], ['fiscal', 'Fiscal e Pix'], ['rotinas', 'Rotinas'],
        ...(temCtrl ? [['controles', 'Controles']] : []), ...(temDocs ? [['documentos', 'Documentos']] : [])];

    mountEl.innerHTML = `
        <div class="rz-entity">
            <div class="rz-ic"><svg data-lucide="building-2"></svg></div>
            <div class="rz-tx"><b>${esc(dados.nome_empresa)}</b><span id="cme-sub">—</span></div>
        </div>
        <div class="rz-chips" id="cme-chips" role="tablist" aria-label="Minha empresa">${CHIPS.map(([k, r], i) =>
            `<button type="button" class="rz-chip${i === 0 ? ' rz-on' : ''}" role="tab" data-cme-chip="${k}" aria-selected="${i === 0}">${esc(r)} <span class="rz-n" data-cme-n="${k}" hidden></span></button>`).join('')}</div>

        <div data-cme-pane="resumo"><div class="rz-card"><div class="rz-card-h"><h3>Configuração da empresa</h3></div>
            <p class="rz-desc">Estes dados saem nos recibos, nas minutas, na cobrança pelo WhatsApp e na leitura tributária do patrimônio.</p>
            <div class="rz-list" id="cme-resumo"></div></div></div>
        <div data-cme-pane="dados" hidden>

        ${gate ? `<div class="rz-card" style="margin-bottom:12px"><p class="text-xs" style="color:var(--wine)">🔒 ${esc(gate.textoCurto)} — esta tela está só em leitura.</p></div>` : ''}

        <div class="rz-card"><div class="rz-card-h"><h3>Identificação</h3></div>
            <div class="rz-f"><label>Nome da empresa</label>
                <input type="text" id="cme-nome" disabled value="${val(dados.nome_empresa)}" style="background:var(--tile);color:var(--muted)">
                <span class="rz-hint">Não pode ser alterado nem excluído por aqui.</span>
            </div>
            <div class="rz-f"><label>Natureza</label>
                <div class="rz-seg" id="cme-natureza" style="margin-bottom:0">
                    <button type="button" data-v="pj" class="${naturezaInicial === 'pj' ? 'rz-on' : ''}">Pessoa jurídica</button>
                    <button type="button" data-v="pf" class="${naturezaInicial === 'pf' ? 'rz-on' : ''}">Pessoa física</button>
                </div>
            </div>
            <div class="rz-f2">
                <div class="rz-f"><label id="cme-doc-label">${naturezaInicial === 'pf' ? 'CPF' : 'CNPJ'}</label>
                    <input type="text" id="cme-cnpj" inputmode="numeric" placeholder="${naturezaInicial === 'pf' ? '000.000.000-00' : '00.000.000/0000-00'}" value="${val(dados.cnpj)}">
                </div>
                <div class="rz-f"><label>Responsável <i title="assina o recibo">*</i></label>
                    <input type="text" id="cme-responsavel" placeholder="Quem assina o recibo" value="${val(dados.nome_responsavel)}">
                </div>
            </div>
            <div class="rz-f"><label>Pessoa de contato</label>
                <input type="text" id="cme-contato" placeholder="Com quem a Raiz fala" value="${val(dados.pessoa_contato_nome)}">
            </div>
            <div class="rz-f2">
                <div class="rz-f"><label>Telefone</label><input type="tel" id="cme-telefone" inputmode="tel" placeholder="(11) 90000-0000" value="${val(dados.telefone)}"></div>
                <div class="rz-f"><label>E-mail</label><input type="email" id="cme-email" inputmode="email" placeholder="contato@empresa.com.br" value="${val(dados.email)}"></div>
            </div>
            <div class="rz-f" style="margin-bottom:0"><label>Site</label><input type="url" id="cme-site" inputmode="url" placeholder="https://" value="${val(dados.site)}"></div>
        </div>


        <div class="rz-card"><div class="rz-card-h"><h3>Endereço da sede</h3></div>
            <div class="rz-f" style="max-width:180px"><label>CEP</label><input type="text" id="cme-cep" inputmode="numeric" maxlength="9" placeholder="00000-000" value="${val(dados.cep)}"></div>
            <div class="rz-f2" style="grid-template-columns:2fr 1fr">
                <div class="rz-f"><label>Endereço</label><input type="text" id="cme-endereco" placeholder="Rua e número" value="${val(dados.endereco)}"></div>
                <div class="rz-f"><label>Complemento</label><input type="text" id="cme-complemento" value="${val(dados.complemento)}"></div>
            </div>
            <div class="rz-f2">
                <div class="rz-f"><label>Bairro</label><input type="text" id="cme-bairro" value="${val(dados.bairro)}"></div>
                <div class="rz-f"><label>Cidade</label><input type="text" id="cme-cidade" value="${val(dados.cidade)}"></div>
            </div>
            <div class="rz-f2" style="grid-template-columns:1fr 2fr">
                <div class="rz-f" style="margin-bottom:0"><label>UF</label><select id="cme-uf">${opcoesUF}</select></div>
                <div class="rz-f" style="margin-bottom:0"><label>Código IBGE do município</label>
                    <input type="text" id="cme-ibge" inputmode="numeric" maxlength="7" placeholder="7 dígitos" value="${val(dados.municipio_sede_ibge)}">
                    <span class="rz-hint">Usado nos tributos municipais (IPTU, ISS) e na NFS-e.</span>
                </div>
            </div>
        </div>

        <div class="rz-card"><div class="rz-card-h"><h3>Recibos e marca</h3></div>
            <div class="rz-f"><label>Papel na locação</label>
                <select id="cme-papel">${opts(PAPEIS, dados.papel_na_locacao)}</select>
                <span class="rz-hint">Define como o sistema lê contratos e repasses.</span>
            </div>
            <div class="rz-f" style="margin-bottom:0"><label>Logo</label>
                <div id="cme-logo-preview-wrap" class="${dados.logo_url ? '' : 'hidden'}" style="padding:10px;border:1.5px solid var(--line);border-radius:var(--r-ctl);display:flex;align-items:center;justify-content:center;margin-bottom:6px"><img id="cme-logo-preview" alt="Logo" style="max-height:56px" src="${val(dados.logo_url)}"></div>
                <div class="rz-row" style="border-top:0;padding:4px 0">
                    <input type="file" id="cme-logo-input" accept="image/*" class="hidden">
                    <button id="cme-btn-logo" type="button" class="rz-btnrow" ${gate ? 'disabled' : ''}><div class="rz-ic"><svg data-lucide="image"></svg></div><div class="rz-tx"><b id="cme-logo-btn-texto">${dados.logo_url ? 'Trocar logo' : 'Enviar logo'}</b><span>Aparece no topo do app e na abertura · PNG ou JPG</span></div></button>
                    <button id="cme-btn-apagar-logo" type="button" title="Mais ações do logo" aria-label="Mais ações do logo" class="${dados.logo_url ? '' : 'hidden'} rz-more" ${gate ? 'disabled' : ''}><svg data-lucide="ellipsis-vertical"></svg></button>
                </div>
            </div>
        </div>


        <div class="rz-card"><div class="rz-card-h"><h3>Assinatura para o recibo</h3></div>
            <span class="rz-hint" style="display:block;margin-bottom:8px">Tire uma foto da assinatura numa folha em branco — o sistema trata a imagem automaticamente (fundo transparente, traço em preto) para caber no recibo.</span>
            <div id="cme-assinatura-preview-container" class="${dados.assinatura_url ? '' : 'hidden'} rz-quadriculado">
                <img id="cme-assinatura-preview" style="max-height:80px" alt="Assinatura" src="${val(dados.assinatura_url)}">
            </div>
            <div class="rz-row" style="border-top:0;padding:4px 0">
                <input type="file" id="cme-assinatura-input" accept="image/*" capture="environment" class="hidden">
                <button id="cme-btn-assinatura" type="button" class="rz-btnrow" ${gate ? 'disabled' : ''}><div class="rz-ic"><svg data-lucide="camera"></svg></div><div class="rz-tx"><b id="cme-assinatura-btn-texto">${dados.assinatura_url ? 'Trocar assinatura' : 'Enviar assinatura'}</b><span>Foto da assinatura numa folha em branco</span></div></button>
                <button id="cme-btn-apagar-assinatura" type="button" title="Mais ações da assinatura" aria-label="Mais ações da assinatura" class="${dados.assinatura_url ? '' : 'hidden'} rz-more" ${gate ? 'disabled' : ''}><svg data-lucide="ellipsis-vertical"></svg></button>
            </div>
        </div>

        </div>
        <div data-cme-pane="fiscal" hidden>
        <div class="rz-card" id="cme-pix-card"><div class="rz-card-h"><h3>Pix para cobrança de aluguel</h3></div>
            <div class="rz-f"><label>Chave Pix</label>
                <input type="text" id="cme-pix-chave" maxlength="77" placeholder="CPF/CNPJ, e-mail, celular ou chave aleatória" value="${val(dados.pix_chave)}">
            </div>
            <div class="rz-f" style="margin-bottom:0"><label>Nome do recebedor</label>
                <input type="text" id="cme-pix-nome" maxlength="25" placeholder="${val(dados.nome_empresa)}" value="${val(dados.pix_recebedor_nome)}">
                <span class="rz-hint">Hoje a chave é usada na cobrança de aluguel pelo WhatsApp: na hora de cobrar você escolhe se inclui a chave e o Pix copia e cola com o valor. Vazio = nome da empresa.</span>
            </div>
        </div>
        <div class="rz-card"><div class="rz-card-h"><h3>Perfil fiscal e societário</h3></div>
            <div class="rz-f"><label>Regime tributário</label>
                <select id="cme-regime">${opts(REGIMES, dados.regime_tributario)}</select>
            </div>
            <div class="rz-f"><label>Inscrição municipal</label>
                <input type="text" id="cme-im" maxlength="30" placeholder="Se a prefeitura exigir" value="${val(dados.inscricao_municipal)}">
                <span class="rz-hint">Opcional na NFS-e nacional; alguns municípios pedem.</span>
            </div>
            <div class="rz-f" style="margin-bottom:0"><label>Distribuição de lucros</label>
                <select id="cme-modelo">${opts(MODELOS, dados.modelo_distribuicao_lucros)}</select>
                <span class="rz-hint">Alimenta a leitura tributária em Resultados e os sinais da reforma.</span>
            </div>
        </div>

        <div class="rz-card"><div class="rz-card-h"><h3>Recibo</h3></div>
            <div class="rz-f" style="margin-bottom:0"><label>Cidade impressa no recibo</label>
                <select id="cme-cidade-recibo-fonte">
                    <option value="empresa" ${dados.cidade_recibo_fonte !== 'imovel' ? 'selected' : ''}>Cidade da empresa (a de cima)</option>
                    <option value="imovel" ${dados.cidade_recibo_fonte === 'imovel' ? 'selected' : ''}>Cidade do imóvel alugado</option>
                </select>
            </div>
        </div>
        <div id="cme-contas-card"></div>
        </div>
        <div data-cme-pane="rotinas" hidden><div id="cme-rotinas-card"></div></div>
        <div data-cme-pane="controles" hidden></div>
        <div data-cme-pane="documentos" hidden></div>
        <button id="cme-btn-salvar" class="rz-btn rz-btn-1 rz-wide" hidden ${gate ? 'disabled' : ''} style="margin-bottom:12px${gate ? ';opacity:.5' : ''}">Salvar dados da empresa</button>
    `;
    if (typeof window !== 'undefined' && window.lucide) window.lucide.createIcons();
    if (gate) mountEl.querySelectorAll('input,select').forEach(el => { if (el.id !== 'cme-nome') el.disabled = true; });

    // -------- F2.5b: chips, resumo e completude --------
    let paneAtual = 'resumo';
    const mostrarPane = (k) => {
        paneAtual = k;
        mountEl.querySelectorAll('[data-cme-pane]').forEach(p => { p.hidden = p.dataset.cmePane !== k; });
        mountEl.querySelectorAll('[data-cme-chip]').forEach(c => { const on = c.dataset.cmeChip === k; c.classList.toggle('rz-on', on); c.setAttribute('aria-selected', on ? 'true' : 'false'); });
        extras.forEach(x => { x.el.hidden = x.pane !== k; });
        const salvar = document.getElementById('cme-btn-salvar');
        if (salvar) {
            salvar.hidden = !(k === 'dados' || k === 'fiscal');
            // F2.5b-2 — o botão mora logo depois dos campos que salva (em Fiscal e Pix, antes do card Contas)
            const contas = document.getElementById('cme-contas-card');
            if (k === 'fiscal' && contas) contas.before(salvar);
            else if (k === 'dados') mountEl.querySelector('[data-cme-pane="dados"]')?.append(salvar);
        }
    };
    const atualizarResumo = () => {
        const feitos = ITENS_RESUMO.filter(i => i.ok());
        // F2.5b-2 — cabeçalho: documento e cidade da sede (a quantidade do que falta mora nos chips)
        const sub = document.getElementById('cme-sub');
        if (sub) {
            const docTxt = (document.getElementById('cme-cnpj')?.value || '').trim();
            const docRot = document.getElementById('cme-doc-label')?.textContent || 'CNPJ';
            const cid = (document.getElementById('cme-cidade')?.value || '').trim();
            const uf = document.getElementById('cme-uf')?.value || '';
            const partes = [docTxt ? `${docRot} ${docTxt}` : '', cid ? (uf ? `${cid}/${uf}` : cid) : ''].filter(Boolean);
            sub.textContent = partes.length ? partes.join(' · ') : 'Dados da empresa';
        }
        const st = (sem, txt) => typeof window.renderStatus === 'function' ? window.renderStatus(sem, txt) : `<span class="rz-st rz-${sem}">${txt}</span>`;
        const lista = document.getElementById('cme-resumo');
        if (lista) lista.innerHTML = [...ITENS_RESUMO.filter(i => !i.ok()), ...feitos].map(i => `
            <div class="rz-row rz-link" role="button" tabindex="0" data-cme-ir="${i.k}">
                <div class="rz-tx"><b>${esc(i.rot)}</b><span>${i.pane === 'fiscal' ? 'Fiscal e Pix' : 'Dados'}</span></div>
                <div class="rz-rt">${i.ok() ? st('ok', 'Pronto') : st('warn', 'Falta')}</div>
            </div>`).join('');
        // F2.5b-2 — quantidade do que falta no chip, tom --warning (padrão .rz-chip.rz-warn .rz-n)
        ['resumo', 'dados', 'fiscal'].forEach(k => {
            const n = ITENS_RESUMO.filter(i => (k === 'resumo' || i.pane === k) && !i.ok()).length;
            const el = mountEl.querySelector(`[data-cme-n="${k}"]`);
            if (el) { el.textContent = String(n); el.hidden = n === 0; }
            const chip = mountEl.querySelector(`[data-cme-chip="${k}"]`);
            if (chip) {
                chip.classList.toggle('rz-warn', n > 0);
                chip.setAttribute('aria-label', n ? `${chip.firstChild.textContent.trim()}, ${n} ${n === 1 ? 'item faltando' : 'itens faltando'}` : chip.firstChild.textContent.trim());
            }
        });
    };
    mountEl.querySelector('#cme-chips').addEventListener('click', (ev) => { const c = ev.target.closest('[data-cme-chip]'); if (c) mostrarPane(c.dataset.cmeChip); });
    mountEl.querySelector('#cme-resumo').addEventListener('click', (ev) => {
        const r = ev.target.closest('[data-cme-ir]'); if (!r) return;
        const item = ITENS_RESUMO.find(i => i.k === r.dataset.cmeIr); if (!item) return;
        mostrarPane(item.pane);
        const el = document.getElementById(item.campo);
        if (el) { el.scrollIntoView({ block: 'center' }); if (el.tagName !== 'BUTTON' && !el.disabled) setTimeout(() => el.focus(), 150); }
    });
    mostrarPane('resumo');
    atualizarResumo();
    // F2.5b-2 — atalhos de fora (Financeiro › Rotinas, links empresa/pix e empresa/rotinas) rolam até estes
    // cards com scrollIntoView: abre o chip deles antes, senão rolariam até um card escondido.
    [['cme-rotinas-card', 'rotinas'], ['cme-pix-card', 'fiscal']].forEach(([id, pane]) => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView = function (o) { mostrarPane(pane); return Element.prototype.scrollIntoView.call(this, o); };
    });

    // -------- natureza (segmento) + máscara do documento --------
    let natureza = naturezaInicial;
    const inpDoc = document.getElementById('cme-cnpj');
    const mascarar = (v) => {
        const d = digitos(v).slice(0, natureza === 'pf' ? 11 : 14);
        if (natureza === 'pf') return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        return d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2');
    };
    inpDoc.addEventListener('input', () => { inpDoc.value = mascarar(inpDoc.value); });
    mountEl.querySelectorAll('#cme-natureza button').forEach(b => b.addEventListener('click', () => {
        if (gate) return;
        natureza = b.dataset.v;
        mountEl.querySelectorAll('#cme-natureza button').forEach(x => x.classList.toggle('rz-on', x === b));
        document.getElementById('cme-doc-label').textContent = natureza === 'pf' ? 'CPF' : 'CNPJ';
        inpDoc.placeholder = natureza === 'pf' ? '000.000.000-00' : '00.000.000/0000-00';
        inpDoc.value = mascarar(inpDoc.value);
    }));

    // -------- salvar dados --------
    document.getElementById('cme-btn-salvar').addEventListener('click', async () => {
        const g = (id) => (document.getElementById(id).value || '').trim();
        const doc = digitos(g('cme-cnpj'));
        if (doc && doc.length !== (natureza === 'pf' ? 11 : 14)) { onToast?.((natureza === 'pf' ? 'CPF' : 'CNPJ') + ' incompleto.', 'danger'); inpDoc.focus(); return; }
        const ibge = digitos(g('cme-ibge'));
        if (ibge && ibge.length !== 7) { onToast?.('Código IBGE tem 7 dígitos.', 'danger'); document.getElementById('cme-ibge').focus(); return; }
        // Documento gravado COM máscara (é como sai impresso no recibo; a
        // Rumo já está assim). doc_tipo acompanha a natureza escolhida.
        const payload = {
            natureza,
            doc_tipo: natureza === 'pf' ? 'CPF' : 'CNPJ',
            cnpj: doc ? mascarar(doc) : null,
            nome_responsavel: g('cme-responsavel') || null,
            pessoa_contato_nome: g('cme-contato') || null,
            telefone: g('cme-telefone') || null,
            email: g('cme-email') || null,
            site: g('cme-site') || null,
            cep: (g('cme-cep') || '').replace(/\D/g, '') || null,
            endereco: g('cme-endereco') || null,
            complemento: g('cme-complemento') || null,
            bairro: g('cme-bairro') || null,
            cidade: g('cme-cidade') || null,
            uf: g('cme-uf').toUpperCase() || null,
            municipio_sede_ibge: ibge || null,
            cidade_recibo_fonte: g('cme-cidade-recibo-fonte'),
            papel_na_locacao: g('cme-papel') || null,
            regime_tributario: g('cme-regime') || null,
            inscricao_municipal: g('cme-im') || null,
            pix_chave: g('cme-pix-chave') || null,
            pix_recebedor_nome: g('cme-pix-nome') || null,
            modelo_distribuicao_lucros: g('cme-modelo') || null,
        };
        try {
            await salvarDadosEmpresa(dbAuth, clienteId, payload);
            onToast?.('Dados da empresa salvos.', 'success');
            atualizarResumo(); // F2.5b
            registrarLog?.('parametros.empresa.editar', {});
            onBrandingAtualizado?.();
        } catch (err) {
            onToast?.('Falha ao salvar: ' + err.message, 'danger');
        }
    });

    // -------- logo (data URL reduzida, mesmo princípio da assinatura: nada
    // sai do navegador além do resultado final) --------
    const inputLogo = document.getElementById('cme-logo-input');
    document.getElementById('cme-btn-logo').addEventListener('click', () => inputLogo.click());
    inputLogo.addEventListener('change', async () => {
        const file = inputLogo.files && inputLogo.files[0]; if (!file) return;
        try {
            const dataUrl = await reduzirImagem(file, 480, 160);
            await salvarDadosEmpresa(dbAuth, clienteId, { logo_url: dataUrl });
            document.getElementById('cme-logo-preview').src = dataUrl;
            document.getElementById('cme-logo-preview-wrap').classList.remove('hidden');
            document.getElementById('cme-btn-apagar-logo').classList.remove('hidden');
            document.getElementById('cme-logo-btn-texto').textContent = 'Trocar logo';
            atualizarResumo(); // F2.5b
            registrarLog?.('parametros.empresa.editar', { campo: 'logo' });
            onBrandingAtualizado?.();
        } catch (err) { onToast?.('Falha ao salvar o logo: ' + err.message, 'danger'); }
    });
    const removerLogo = async () => {
        if (!await perguntar({ titulo: 'Remover o logo?', impacto: 'O nome da empresa volta a aparecer no lugar.', destrutivo: true, rotuloConfirmar: 'Remover logo', icone: 'image-off' })) return;
        try {
            await salvarDadosEmpresa(dbAuth, clienteId, { logo_url: null });
            document.getElementById('cme-logo-preview-wrap').classList.add('hidden');
            document.getElementById('cme-btn-apagar-logo').classList.add('hidden');
            document.getElementById('cme-logo-btn-texto').textContent = 'Enviar logo';
            atualizarResumo(); // F2.5b
            onBrandingAtualizado?.();
        } catch (err) { onToast?.('Falha ao remover: ' + err.message, 'danger'); }
    };
    document.getElementById('cme-btn-apagar-logo').addEventListener('click', () => {
        if (typeof window === 'undefined' || typeof window.abrirSheetAcoes !== 'function') { removerLogo(); return; }
        window.abrirSheetAcoes({ titulo: 'Logo', acoes: [
            { icone: 'image', titulo: 'Trocar logo', aoTocar: () => inputLogo.click() },
            { icone: 'trash-2', titulo: 'Remover logo', tipo: 'bad', aoTocar: removerLogo },
        ] });
    });

    // -------- assinatura --------
    const inputAssinatura = document.getElementById('cme-assinatura-input');
    document.getElementById('cme-btn-assinatura').addEventListener('click', () => inputAssinatura.click());
    inputAssinatura.addEventListener('change', async () => {
        const file = inputAssinatura.files && inputAssinatura.files[0];
        if (!file) return;
        try {
            const dataUrl = await processarArquivoAssinatura(file);
            await salvarAssinatura(dbAuth, clienteId, dataUrl);
            document.getElementById('cme-assinatura-preview').src = dataUrl;
            document.getElementById('cme-assinatura-preview-container').classList.remove('hidden');
            document.getElementById('cme-btn-apagar-assinatura').classList.remove('hidden');
            document.getElementById('cme-assinatura-btn-texto').textContent = 'Trocar assinatura';
            atualizarResumo(); // F2.5b
            registrarLog?.('parametros.assinatura.editar', {});
            onBrandingAtualizado?.();
        } catch (err) {
            onToast?.('Falha ao salvar assinatura: ' + err.message, 'danger');
            console.warn('[comum-minha-empresa] Erro no processamento/salvamento da assinatura:', err.message);
        }
    });

    const btnApagarAssinatura = document.getElementById('cme-btn-apagar-assinatura');
    const removerAssinatura = async () => {
        if (!await perguntar({ titulo: 'Remover a assinatura?', impacto: 'O recibo sai com o espaço em branco até uma nova ser enviada.', destrutivo: true, rotuloConfirmar: 'Remover assinatura' })) return;
        try {
            await salvarAssinatura(dbAuth, clienteId, null);
            document.getElementById('cme-assinatura-preview-container').classList.add('hidden');
            btnApagarAssinatura.classList.add('hidden');
            document.getElementById('cme-assinatura-btn-texto').textContent = 'Enviar assinatura';
            atualizarResumo(); // F2.5b
            onBrandingAtualizado?.();
        } catch (err) {
            onToast?.('Falha ao remover: ' + err.message, 'danger');
        }
    };
    if (btnApagarAssinatura) btnApagarAssinatura.addEventListener('click', () => {
        if (typeof window === 'undefined' || typeof window.abrirSheetAcoes !== 'function') { removerAssinatura(); return; }
        window.abrirSheetAcoes({ titulo: 'Assinatura', acoes: [
            { icone: 'camera', titulo: 'Trocar assinatura', aoTocar: () => inputAssinatura.click() },
            { icone: 'trash-2', titulo: 'Remover assinatura', tipo: 'bad', aoTocar: removerAssinatura },
        ] });
    });

    // -------- rotinas da empresa (R.2, Fase R) --------
    await renderRotinasCard();
    // -------- contas (v1.10.0, P4a) --------
    await renderContasCard(document.getElementById('cme-contas-card'), { dbAuth, clienteId, onToast });

    async function renderRotinasCard() {
        const alvo = document.getElementById('cme-rotinas-card');
        if (!alvo) return;
        let temas;
        try {
            const { data, error } = await dbAuth.rpc('fn_empresa_temas_listar', { p_cliente_id: clienteId }); // v1.21.0
            if (error) throw error;
            temas = (data || []).filter(t => t.controle_empresa && t.liberado);
        } catch (err) {
            console.warn('[comum-minha-empresa] Falha ao carregar rotinas e alertas:', err.message);
            alvo.innerHTML = '';
            return;
        }
        const partesRet = await buscarPartesRetiradas(dbAuth, clienteId); // v1.15.0 — F13.8
        let prazoPedido = null; // v1.22.0 — E5
        try { const { data: cl } = await dbAuth.from('clientes').select('pedido_validade_horas').eq('id', clienteId).single(); prazoPedido = cl?.pedido_validade_horas ?? null; } catch (e) { prazoPedido = null; }
        if (!temas.length && !partesRet) { alvo.innerHTML = '<div class="rz-card"><p class="rz-desc">Nenhuma rotina disponível.</p></div>'; return; }

        const r = typeof window.renderStatus === 'function' ? window.renderStatus : (c, t) => `<span class="rz-st rz-${esc(c)}">${esc(t || c)}</span>`;
        const resumoRotinas = (t) => {
            const rs = t.rotinas || [];
            if (!rs.length) return 'Só alertas';
            const lig = rs.filter(x => x.ligada).length;
            if (rs.length === 1) return lig ? 'Rotina ligada' : 'Rotina desligada';
            return `${lig} de ${rs.length} rotinas ligadas`;
        };
        alvo.innerHTML = `
            <div class="rz-card"><div class="rz-card-h"><h3>Rotinas e alertas</h3></div>
                <div class="rz-list">
                    ${temas.map(t => `
                        <div class="rz-row" data-tema="${esc(t.tema)}" style="cursor:pointer">
                            <div class="rz-ic${t.alertas_ligados ? '' : ' rz-neu'}"><i data-lucide="${esc(t.icone || 'bell')}"></i></div>
                            <div class="rz-tx"><b>${esc(t.nome)}</b><span>${esc(resumoRotinas(t))}</span></div>
                            <div class="rz-rt">${t.alertas_ligados ? r('ok', 'Alertas on') : r('neu', 'Alertas off')}</div>
                            <button type="button" class="rz-more" aria-label="Mais ações"><i data-lucide="ellipsis-vertical"></i></button>
                        </div>`).join('')}
                    ${partesLinhaHtml(partesRet)}
                    ${prazoPedido != null ? `<div class="rz-row" data-prazo-pedido style="cursor:pointer"><div class="rz-ic"><i data-lucide="hourglass"></i></div>
                        <div class="rz-tx"><b>Pedidos de reserva e reunião</b><span>Aguardam sua resposta por ${prazoPedido} h; depois expiram</span></div><i data-lucide="chevron-right" class="rz-chev"></i></div>` : ''}
                </div>
                <span class="rz-hint" style="display:block;margin-top:8px">Alertas desligados não aparecem no app nem no WhatsApp. Rotina ligada vira controle da empresa.</span>
            </div>`;
        if (typeof window !== 'undefined' && window.lucide) window.lucide.createIcons();
        alvo.querySelector('[data-prazo-pedido]')?.addEventListener('click', () => { // v1.22.0
            if (window.podeUsar && !window.podeUsar('agenda.aprovar').ok) { onToast?.('Só quem aprova pedidos muda o prazo.', 'danger'); return; }
            if (typeof window.abrirSheetForm !== 'function') return;
            window.abrirSheetForm({ titulo: 'Prazo dos pedidos', sub: 'Reserva e reunião aguardando resposta', rotuloSalvar: 'Salvar',
                corpo: `<div class="rz-f"><label>Horas (1 a 168)</label><input type="number" min="1" max="168" id="cme-prazo" value="${prazoPedido}"></div>
                        <p class="rz-desc">Depois desse prazo o pedido sai da agenda e o horário fica livre (a rotina confere uma vez por dia).</p>`,
                aoSalvar: async (el) => {
                    const v = parseInt(el.querySelector('#cme-prazo')?.value, 10);
                    if (!(v >= 1 && v <= 168)) { onToast?.('Informe de 1 a 168 horas.', 'danger'); return false; }
                    const { error } = await dbAuth.from('clientes').update({ pedido_validade_horas: v }).eq('id', clienteId);
                    if (error) { onToast?.(error.message, 'danger'); return false; }
                    onToast?.('Prazo salvo.', 'success'); renderRotinasCard(); return true;
                } });
        });
        alvo.querySelector('[data-partes-ret]')?.addEventListener('click', () => abrirAcoesPartesRetiradas({ dbAuth, clienteId, pt: partesRet, onToast, aoMudar: renderRotinasCard }));

        alvo.querySelectorAll('[data-tema]').forEach(row => row.addEventListener('click', () => {
            const t = temas.find(x => x.tema === row.getAttribute('data-tema'));
            if (!t) return;
            const abrirSheet = typeof window.abrirSheetAcoes === 'function' ? window.abrirSheetAcoes : null;
            if (!abrirSheet) { onToast?.('Ação só disponível dentro do app principal.', 'danger'); return; }
            const acoes = [{
                titulo: t.alertas_ligados ? 'Desligar alertas' : 'Ligar alertas',
                sub: t.alertas_ligados ? 'Some do app e do WhatsApp' : 'Volta ao app e ao WhatsApp',
                icone: t.alertas_ligados ? 'bell-off' : 'bell',
                aoTocar: async () => {
                    if (!t.pode_alertas) { onToast?.('Só o administrador muda os alertas.', 'danger'); return; }
                    const { error } = await dbAuth.rpc('fn_empresa_tema_alertas_definir', { p_cliente_id: clienteId, p_tema: t.tema, p_ligado: !t.alertas_ligados });
                    if (error) { onToast?.('Falha: ' + error.message, 'danger'); return; }
                    onToast?.(t.alertas_ligados ? 'Alertas desligados.' : 'Alertas ligados.', 'success');
                    registrarLog?.('empresa.temas.alertas', { tema: t.tema, ligado: !t.alertas_ligados });
                    renderRotinasCard();
                },
            }];
            (t.rotinas || []).forEach(rt => acoes.push(rt.ligada ? {
                titulo: rt.nome, sub: 'Ligada · tocar desliga', icone: 'power-off',
                aoTocar: async () => {
                    if (!t.pode_rotinas) { onToast?.('Só administrador ou operador.', 'danger'); return; }
                    try {
                        await desligarRotinaEmpresa(dbAuth, rt.item_id, 'Desligada pelo usuário em Minha Empresa');
                        onToast?.('Rotina desligada.', 'success');
                        registrarLog?.('cofre.controles.desativar', { subtipo: rt.codigo });
                        renderRotinasCard();
                    } catch (err) { onToast?.('Falha ao desligar: ' + err.message, 'danger'); }
                },
            } : {
                titulo: rt.nome, sub: 'Desligada · tocar liga', icone: 'power', codigo: 'cofre.controles.criar',
                aoTocar: async () => {
                    if (!t.pode_rotinas) { onToast?.('Só administrador ou operador.', 'danger'); return; }
                    try {
                        await ligarRotinaEmpresa(dbAuth, clienteId, rt.codigo);
                        onToast?.('Rotina ligada.', 'success');
                        registrarLog?.('cofre.controles.criar', { subtipo: rt.codigo, origem: 'rotina' });
                        renderRotinasCard();
                        // v1.20.0 — ligou o Envio ao contador: quais ativos (hoje fora) entram na contabilidade
                        if (rt.codigo === 'envio_contador') perguntarAtivosContabilidade(dbAuth, clienteId, onToast);
                    } catch (err) { onToast?.('Falha ao ligar: ' + err.message, 'danger'); }
                },
            }));
            if (t.tema === 'investimentos') acoes.push({ titulo: 'Relatório do gestor', sub: 'Leitura automática por FII', icone: 'building-2', // v1.25.0
                aoTocar: () => setTimeout(() => abrirFiisLeitura(dbAuth, clienteId, onToast), 60) });
            abrirSheet({ titulo: t.nome, sub: 'Rotinas e alertas da empresa', acoes });
        }));
    }
}

// v1.25.0 (F70 v2, demanda 885410f9) — tema Investimentos: FII a FII, a leitura automática do relatório do gestor (liga/desliga) e a situação
// da última leitura. A rotina "Relatórios gerenciais dos FIIs" (acima, na mesma folha) liga a execução mensal na empresa.
async function abrirFiisLeitura(dbAuth, clienteId, onToast) {
    if (typeof window.abrirSheetAcoes !== 'function') return;
    const { data, error } = await dbAuth.rpc('fn_fii_leitura_lista', { p_cliente_id: clienteId });
    if (error) { onToast?.('Falha: ' + error.message, 'danger'); return; }
    const lista = data || [];
    if (!lista.length) { onToast?.('Nenhum FII em aberto.', 'danger'); return; }
    const EST = { confirmar: 'leitura para conferir', mudou: 'mudou, conferir', confirmado: 'confirmada', igual: 'confirmada', nao_confere: 'não confere' };
    const subDe = (f) => {
        const g = f.gestor, lei = g ? `${String(g.competencia || '').slice(5, 7)}/${String(g.competencia || '').slice(0, 4)} ${EST[g.estado] || ''}` : 'sem leitura';
        return `${f.leitura_auto ? 'Automática' : 'Manual'} · ${lei}`;
    };
    window.abrirSheetAcoes({ titulo: 'Relatório do gestor', sub: 'Leitura automática por FII', empilhar: true, acoes: lista.map(f => ({
        icone: f.leitura_auto ? 'calendar-check' : 'calendar', titulo: f.codigo, sub: subDe(f),
        aoTocar: async () => {
            const { error: e } = await dbAuth.rpc('fn_ativo_leitura_auto_definir', { p_cliente_id: clienteId, p_codigo: f.codigo, p_ligar: !f.leitura_auto, p_guardar_pdf: null });
            if (e) { onToast?.('Falha: ' + e.message, 'danger'); return; }
            onToast?.(f.leitura_auto ? `${f.codigo}: automática desligada` : `${f.codigo}: automática ligada`, 'success');
            setTimeout(() => abrirFiisLeitura(dbAuth, clienteId, onToast), 60);
        },
    })) });
}

// ----------------------------------------------------------------------------
// CONTAS (v1.10.0, P4a) — cadastro de contas de controle. Exportado para a ficha
// da pessoa (comum-pessoas.js) reaproveitar a mesma ficha da conta.
// ----------------------------------------------------------------------------
const escC = (v) => (v == null ? '' : String(v)).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function buscarContas(dbAuth, clienteId, incluirEncerradas = false) {
    const { data, error } = await dbAuth.rpc('fn_contas_listar', { p_cliente_id: clienteId, p_incluir_encerradas: incluirEncerradas });
    if (error) throw error;
    return data || { ok: false, dados: [], liberado: false };
}

export function contaLinhaSub(c) {
    const partes = [c.titular_tipo === 'empresa' ? 'Empresa' : (c.titular_nome || 'Pessoa')];
    if (c.pix_chave) partes.push('Pix'); // v1.23.0
    if (c.instituicao) partes.push(c.instituicao + (c.final_identificador ? ' ••' + c.final_identificador : ''));
    else if (c.final_identificador) partes.push('••' + c.final_identificador);
    if (c.tipo === 'cartao_credito' && c.cartao_principal_id) partes.push(`adicional do ${c.cartao_principal_nome || 'cartão principal'}`); // v1.17.0
    else if (c.tipo === 'cartao_credito') partes.push(`fecha dia ${c.dia_fechamento} · vence dia ${c.dia_vencimento}`); // v1.11.0
    if (c.tipo === 'caixa') partes.push('Caixa');
    if (c.titular_tipo === 'pessoa' && !c.incorpora_contabil) partes.push('fora da contabilidade');
    return partes.join(' · ');
}

export function contasListaHtml(contas, { linhaBloqueio = false } = {}) {
    const st = typeof window.renderStatus === 'function' ? window.renderStatus : (c, t) => `<span class="rz-st rz-${escC(c)}">${escC(t || c)}</span>`;
    const linhas = contas.map(c => `
        <div class="rz-row rz-link" role="button" tabindex="0" data-conta-id="${escC(c.id)}">
            <div class="rz-ic${c.situacao === 'ativa' ? '' : ' rz-neu'}"><svg data-lucide="${c.tipo === 'cartao_credito' ? 'credit-card' : c.tipo === 'caixa' ? 'wallet' : (c.titular_tipo === 'empresa' ? 'building-2' : 'user')}"></svg></div>
            <div class="rz-tx"><b>${escC(c.nome)}</b><span>${escC(contaLinhaSub(c))}</span></div>
            <div class="rz-rt">${c.situacao !== 'ativa' ? st('neu', 'Encerrada') : (c.padrao ? st('ok', 'Padrão') : '')}</div>
            <svg data-lucide="chevron-right" class="rz-chev"></svg>
        </div>`).join('');
    const bloqueio = linhaBloqueio ? `
        <div class="rz-row rz-link rz-off" role="button" tabindex="0" data-conta-bloqueio="1">
            <div class="rz-ic rz-neu"><svg data-lucide="lock"></svg></div>
            <div class="rz-tx"><b>Contas dos sócios</b><span>${escC((podeUsarMod('financeiro.contas.ver').textoCurto) || 'Disponível no plano Premium')}</span></div>
        </div>` : '';
    return `<div class="rz-card rz-list">${linhas}${bloqueio}</div>`;
}

async function pessoasDaEmpresa(dbAuth, clienteId) {
    const { data } = await dbAuth.from('pessoas').select('id, nome').eq('cliente_id', clienteId).order('nome');
    return data || [];
}

/** Ficha da conta (criar ou editar) em Sheet. `fixarPessoaId` prende o titular (ficha da pessoa). */
export async function abrirFichaConta({ dbAuth, clienteId, conta = null, fixarPessoaId = null, fixarEmpresa = false, onToast, aoSalvar }) {
    if (typeof window.abrirSheetForm !== 'function') return;
    if (rzBloqueio('financeiro.contas.editar')) return;
    const [pessoas, contasRes] = await Promise.all([pessoasDaEmpresa(dbAuth, clienteId), buscarContas(dbAuth, clienteId).catch(() => ({ dados: [] }))]);
    // v1.11.0 — tipo (conta · cartão · caixa) e contas que podem pagar a fatura do cartão
    const tipoAtual = conta?.cartao_principal_id ? 'cartao_adicional' : (conta?.tipo || 'conta'); // v1.17.0
    const pagadoras = (contasRes.dados || []).filter(c => c.tipo === 'conta' && c.situacao === 'ativa');
    // v1.17.0 — cartão adicional: principais = cartões ativos que não são adicionais
    const principais = (contasRes.dados || []).filter(c => c.tipo === 'cartao_credito' && c.situacao === 'ativa' && !c.cartao_principal_id);
    const optsPrinc = principais.map(c => `<option value="${escC(c.id)}" ${conta?.cartao_principal_id === c.id ? 'selected' : ''}>${escC(c.nome)}${c.final_identificador ? ' ·· ' + escC(c.final_identificador) : ''} (${escC(c.titular_tipo === 'empresa' ? 'Empresa' : (c.titular_nome || ''))})</option>`).join('')
        || (conta?.cartao_principal_id ? `<option value="${escC(conta.cartao_principal_id)}" selected>${escC(conta.cartao_principal_nome || 'Cartão principal')}</option>` : '');
    const optsPag = pagadoras.map(c => `<option value="${escC(c.id)}" ${(conta?.conta_pagadora_id ? conta.conta_pagadora_id === c.id : (c.padrao && c.titular_tipo === 'empresa')) ? 'selected' : ''}>${escC(c.nome)}</option>`).join('');
    const titularAtual = conta ? (conta.titular_tipo === 'empresa' ? 'empresa' : conta.pessoa_id) : (fixarPessoaId || 'empresa');
    const travarTitular = !!conta || !!fixarPessoaId || !!fixarEmpresa; // v1.16.0 — fixarEmpresa: criada pelos Controles da empresa
    const optsTit = [`<option value="empresa" ${titularAtual === 'empresa' ? 'selected' : ''}>Empresa</option>`]
        .concat(pessoas.map(p => `<option value="${escC(p.id)}" ${titularAtual === p.id ? 'selected' : ''}>${escC(p.nome)}</option>`)).join('');
    window.abrirSheetForm({
        titulo: conta ? (tipoAtual === 'cartao_adicional' ? 'Editar cartão adicional' : tipoAtual === 'cartao_credito' ? 'Editar cartão' : 'Editar conta') : 'Nova conta',
        sub: conta ? conta.nome : 'Conta, cartão de crédito ou caixa',
        rotuloSalvar: conta ? 'Salvar' : 'Criar',
        corpo: `
            <div class="rz-f"><label>Tipo</label>
                <input type="hidden" id="cc-tipo" value="${tipoAtual}">
                <div class="rz-seg" id="cc-seg-tipo">
                    ${[['conta', 'Conta'], ['cartao_credito', 'Cartão de crédito'], ['cartao_adicional', 'Cartão adicional'], ['caixa', 'Caixa']].filter(([v]) => v !== 'cartao_adicional' || !fixarEmpresa).map(([v, t]) => `<button type="button" data-v="${v}" class="${v === tipoAtual ? 'rz-on' : ''}" ${conta && v !== tipoAtual ? 'disabled' : ''}>${t}</button>`).join('')}
                </div>
                ${conta ? '<span class="rz-hint">O tipo não muda depois de criado.</span>' : ''}</div>
            <div class="rz-f"><label>Nome</label><input type="text" id="cc-nome" maxlength="60" placeholder="Ex.: Conta Itaú da empresa" value="${escC(conta?.nome)}"></div>
            <div class="rz-f"><label>Titular</label><select id="cc-titular" ${travarTitular ? 'disabled' : ''}>${optsTit}</select>
                ${conta ? '<span class="rz-hint">O titular não muda depois de criada.</span>' : ''}</div>
            <div class="rz-f2">
                <div class="rz-f"><label>Banco</label><input type="text" id="cc-inst" maxlength="40" placeholder="Opcional" value="${escC(conta?.instituicao)}"></div>
                <div class="rz-f"><label id="cc-final-lb">4 últimos números</label><input type="text" id="cc-final" inputmode="numeric" maxlength="4" placeholder="Opcional" value="${escC(conta?.final_identificador)}"></div>
            </div>
            <div id="cc-cartao" style="display:none">
                <div id="cc-adic" style="display:none">
                    <div class="rz-f"><label>Cartão principal</label><select id="cc-principal" ${conta ? 'disabled' : ''}>${optsPrinc || '<option value="">Cadastre antes o cartão principal</option>'}</select>
                        <span class="rz-hint">A fatura é a do principal: fechamento e vencimento são os dele. As compras com o final deste adicional ficam separadas nela.</span></div>
                </div>
                <div class="rz-f2" id="cc-dias">
                    <div class="rz-f"><label>Dia do fechamento</label><input type="number" id="cc-fech" inputmode="numeric" min="1" max="31" value="${escC(conta?.dia_fechamento)}"></div>
                    <div class="rz-f"><label>Dia do vencimento</label><input type="number" id="cc-venc" inputmode="numeric" min="1" max="31" value="${escC(conta?.dia_vencimento)}"></div>
                </div>
                <div class="rz-f"><label id="cc-pagadora-lb">Conta que paga a fatura</label><select id="cc-pagadora">${optsPag || '<option value="">Cadastre antes uma conta</option>'}</select>
                    <span class="rz-hint" id="cc-pagadora-hint">As compras entram no caixa desta conta no dia em que a fatura é paga.</span></div>
                <label class="text-sm" id="cc-debauto-wrap" style="display:flex;gap:10px;align-items:flex-start;margin-bottom:10px"><input type="checkbox" id="cc-debauto" ${conta?.debito_automatico ? 'checked' : ''} style="margin-top:3px"><span><b>Débito automático</b><br><span class="rz-hint">A fatura fica paga sozinha no vencimento, pela conta que paga. Sem precisar marcar como paga.</span></span></label>
            </div>
            <label class="text-sm" id="cc-contabil-wrap" style="display:flex;gap:10px;align-items:flex-start;margin-bottom:10px"><input type="checkbox" id="cc-contabil" ${conta ? (conta.incorpora_contabil ? 'checked' : '') : 'checked'} style="margin-top:3px"><span><b>Entra na contabilidade da empresa</b><br><span class="text-xs" style="color:var(--muted)">Desmarque para conta pessoal que não vai para o contador.</span></span></label>
            <label class="text-sm" id="cc-conciliar-wrap" style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" id="cc-conciliar" ${conta ? (conta.conciliar ? 'checked' : '') : 'checked'} style="margin-top:3px"><span><b>Conciliar extrato desta conta</b></span></label>
            <div id="cc-pix-wrap" style="margin-top:12px">
                <div class="rz-f"><label>Chave Pix</label><input type="text" id="cc-pix" maxlength="77" placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória" value="${escC(conta?.pix_chave)}">
                    <span class="rz-hint">É a chave que vai no Aviso de cobrança ao inquilino. Deixe em branco se esta conta não recebe aluguel.</span></div>
                <div class="rz-f"><label>Favorecido</label><input type="text" id="cc-pix-fav" maxlength="60" placeholder="Nome que aparece no banco (opcional)" value="${escC(conta?.pix_favorecido)}"></div>
            </div>
            <span class="rz-hint" style="display:block;margin-top:10px">Guardamos só os 4 últimos números, nunca a conta inteira.</span>`,
        aoSalvar: async (el) => {
            const tit = el.querySelector('#cc-titular').value;
            const tipoSel = el.querySelector('#cc-tipo').value; // v1.11.0
            const adicional = tipoSel === 'cartao_adicional'; // v1.17.0
            const tipo = adicional ? 'cartao_credito' : tipoSel;
            const cartao = tipo === 'cartao_credito';
            if (adicional && tit === 'empresa') { onToast?.('O cartão adicional é de uma pessoa: escolha quem usa.', 'danger'); return false; }
            if (adicional && !conta && !el.querySelector('#cc-principal').value) { onToast?.('Escolha o cartão principal.', 'danger'); return false; }
            const { data, error } = await dbAuth.rpc('fn_conta_salvar', {
                p_cliente_id: clienteId, p_conta_id: conta?.id || null,
                p_nome: el.querySelector('#cc-nome').value,
                p_titular_tipo: tit === 'empresa' ? 'empresa' : 'pessoa',
                p_titular_pessoa_id: tit === 'empresa' ? null : tit,
                p_instituicao: el.querySelector('#cc-inst').value,
                p_final_identificador: el.querySelector('#cc-final').value,
                p_incorpora_contabil: tit === 'empresa' ? true : el.querySelector('#cc-contabil').checked,
                p_conciliar: cartao ? false : el.querySelector('#cc-conciliar').checked,
                p_tipo: tipo,
                p_dia_fechamento: cartao && !adicional ? (parseInt(el.querySelector('#cc-fech').value, 10) || null) : null,
                p_dia_vencimento: cartao && !adicional ? (parseInt(el.querySelector('#cc-venc').value, 10) || null) : null,
                p_conta_pagadora_id: cartao ? (el.querySelector('#cc-pagadora').value || null) : null,
                p_cartao_principal_id: adicional && !conta ? (el.querySelector('#cc-principal').value || null) : null, // v1.17.0
            });
            if (error) { onToast?.(error.message, 'danger'); return false; }
            if (!data?.ok) { onToast?.(data?.mensagem || 'Não foi possível salvar.', 'danger'); return false; }
            // v1.23.0 — Pix da conta (só tipo Conta), gravado à parte depois da conta
            const pixNovo = tipo === 'conta' ? (el.querySelector('#cc-pix')?.value || '').trim() : '';
            const favNovo = tipo === 'conta' ? (el.querySelector('#cc-pix-fav')?.value || '').trim() : '';
            if (tipo === 'conta' && (pixNovo !== (conta?.pix_chave || '') || favNovo !== (conta?.pix_favorecido || ''))) {
                const { data: px, error: ePx } = await dbAuth.rpc('fn_conta_pix_salvar', { p_conta_id: data.id, p_chave: pixNovo || null, p_tipo: null, p_favorecido: favNovo || null });
                if (ePx || !px?.ok) { onToast?.(`${data.mensagem} Mas a chave Pix não foi salva: ${ePx?.message || px?.mensagem || 'tente de novo'}`, 'danger'); aoSalvar?.(); return; }
            }
            // v1.26.0 (dem c4a1f190) — débito automático do cartão principal, gravado à parte depois da conta
            const debAuto = cartao && !adicional ? !!el.querySelector('#cc-debauto')?.checked : false;
            if (cartao && !adicional && debAuto !== !!conta?.debito_automatico) {
                const { data: da, error: eDa } = await dbAuth.rpc('fn_cartao_debito_automatico_definir', { p_conta_id: data.id, p_ligado: debAuto });
                if (eDa || !da?.ok) { onToast?.(`${data.mensagem} Mas o débito automático não foi salvo: ${eDa?.message || da?.mensagem || 'tente de novo'}`, 'danger'); aoSalvar?.(); return; }
            }
            onToast?.(data.mensagem, 'success');
            aoSalvar?.();
        },
    });
    const sel = document.getElementById('cc-titular');
    const wrap = document.getElementById('cc-contabil-wrap');
    const ajustar = () => { if (wrap) wrap.style.display = sel.value === 'empresa' ? 'none' : 'flex'; };
    sel?.addEventListener('change', ajustar); ajustar();
    // v1.17.0 — adicional: a conta em que ele cai vem com a conta de quem usa (a padrão dela; senão a primeira)
    const pagSel = document.getElementById('cc-pagadora');
    const pagadoraDoTitular = () => {
        if (conta || !pagSel || sel.value === 'empresa') return;
        const doTit = pagadoras.filter(c => c.titular_tipo === 'pessoa' && c.pessoa_id === sel.value).sort((a, b) => (b.padrao ? 1 : 0) - (a.padrao ? 1 : 0));
        if (doTit.length) pagSel.value = doTit[0].id;
        const hint = document.getElementById('cc-pagadora-hint');
        if (hint) hint.textContent = doTit.length
            ? 'Padrão: a conta de quem usa — as compras do adicional viram dívida dela no Balanço. Trocando para a conta do titular do principal, viram despesa dela sem cobrança.'
            : 'Quem usa ainda não tem conta cadastrada: cadastre a conta dela antes, ou escolha a do titular do principal (as compras viram despesa dela sem cobrança).';
    };
    sel?.addEventListener('change', () => { if (document.getElementById('cc-tipo').value === 'cartao_adicional') pagadoraDoTitular(); });
    // v1.11.0 — tipo: mostra os campos de cartão e esconde "Conciliar extrato" no cartão
    const seg = document.getElementById('cc-seg-tipo');
    const ajustarTipo = (v) => {
        document.getElementById('cc-tipo').value = v;
        seg?.querySelectorAll('button').forEach(b => b.classList.toggle('rz-on', b.dataset.v === v));
        const adicional = v === 'cartao_adicional'; // v1.17.0
        const cartao = v === 'cartao_credito' || adicional;
        document.getElementById('cc-cartao').style.display = cartao ? 'block' : 'none';
        document.getElementById('cc-adic').style.display = adicional ? 'block' : 'none';
        document.getElementById('cc-dias').style.display = adicional ? 'none' : '';
        { const dw = document.getElementById('cc-debauto-wrap'); if (dw) dw.style.display = adicional ? 'none' : 'flex'; } // v1.26.0 — débito automático só no principal
        document.getElementById('cc-conciliar-wrap').style.display = cartao ? 'none' : 'flex';
        const pixW = document.getElementById('cc-pix-wrap'); if (pixW) pixW.style.display = v === 'conta' ? '' : 'none'; // v1.23.0
        document.getElementById('cc-final-lb').textContent = adicional ? '4 últimos números do adicional' : cartao ? '4 últimos números do cartão' : '4 últimos números';
        const fin = document.getElementById('cc-final'); if (fin) fin.placeholder = adicional ? 'Obrigatório' : 'Opcional';
        document.getElementById('cc-pagadora-lb').textContent = adicional ? 'Conta em que o adicional cai' : 'Conta que paga a fatura';
        if (adicional) {
            // titular Empresa não tem adicional: sai da lista enquanto este tipo está escolhido
            const opEmp = sel?.querySelector('option[value="empresa"]'); if (opEmp) opEmp.disabled = true;
            if (sel && sel.value === 'empresa' && !sel.disabled) { const p1 = sel.querySelector('option:not([value="empresa"])'); if (p1) sel.value = p1.value; ajustar(); }
            pagadoraDoTitular();
        } else {
            const opEmp = sel?.querySelector('option[value="empresa"]'); if (opEmp) opEmp.disabled = false;
            const hint = document.getElementById('cc-pagadora-hint'); if (hint) hint.textContent = 'As compras entram no caixa desta conta no dia em que a fatura é paga.';
        }
        const nome = document.getElementById('cc-nome'); if (nome) nome.placeholder = adicional ? 'Ex.: Azul da Maria' : cartao ? 'Ex.: Itaú Black' : v === 'caixa' ? 'Ex.: Caixa do escritório' : 'Ex.: Conta Itaú da empresa';
    };
    seg?.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { if (!b.disabled) ajustarTipo(b.dataset.v); }));
    ajustarTipo(tipoAtual);
    const fin = document.getElementById('cc-final');
    fin?.addEventListener('input', () => { fin.value = fin.value.replace(/\D/g, '').slice(0, 4); });
}

/** Ações da conta (toque na linha): Editar · Definir como padrão · Encerrar. */
export function abrirAcoesConta({ dbAuth, clienteId, conta, onToast, aoMudar, fixarPessoaId = null }) {
    if (typeof window.abrirSheetAcoes !== 'function') return;
    const rpc = async (fn, args) => {
        const { data, error } = await dbAuth.rpc(fn, args);
        if (error) { onToast?.(error.message, 'danger'); return; }
        onToast?.(data?.mensagem || (data?.ok ? 'Feito.' : 'Não foi possível.'), data?.ok ? 'success' : 'danger');
        if (data?.ok) aoMudar?.();
    };
    const acoes = [];
    if (conta.situacao === 'ativa') {
        acoes.push({ titulo: 'Editar', sub: conta.tipo === 'cartao_credito' ? 'Nome, banco, 4 finais, fechamento e vencimento' : 'Nome, banco, 4 finais, contabilidade', icone: 'pencil', codigo: 'financeiro.contas.editar',
            aoTocar: () => abrirFichaConta({ dbAuth, clienteId, conta, fixarPessoaId, onToast, aoSalvar: aoMudar }) });
        if (!conta.padrao && (conta.tipo || 'conta') === 'conta') acoes.push({ titulo: 'Definir como padrão', sub: 'Recebe o que vem sem conta', icone: 'star', codigo: 'financeiro.contas.editar',
            aoTocar: () => rpc('fn_conta_definir_padrao', { p_conta_id: conta.id }) });
        if (!(conta.padrao && conta.titular_tipo === 'empresa')) acoes.push({ titulo: 'Encerrar conta', sub: 'O histórico fica', icone: 'archive', tipo: 'bad', codigo: 'financeiro.contas.editar',
            aoTocar: async () => {
                const ok = await perguntar({ titulo: 'Encerrar a conta?', impacto: `"${conta.nome}" deixa de aparecer para novos lançamentos. O que já foi lançado nela continua.`, destrutivo: true, rotuloConfirmar: 'Encerrar conta' });
                if (ok) rpc('fn_conta_encerrar', { p_conta_id: conta.id, p_motivo: null });
            } });
    }
    // v1.10.1 — sempre visível; o banco decide e explica (sem movimento apaga; com movimento sugere Encerrar).
    acoes.push({ titulo: 'Excluir conta', sub: 'Só sem movimento', icone: 'trash-2', tipo: 'bad', codigo: 'financeiro.contas.editar',
        aoTocar: async () => {
            const ok = await perguntar({ titulo: 'Excluir a conta?', impacto: `"${conta.nome}" será apagada. Se ela já tiver movimento, o sistema avisa e nada muda.`, destrutivo: true, rotuloConfirmar: 'Excluir conta' });
            if (!ok) return;
            const { data, error } = await dbAuth.rpc('fn_conta_excluir', { p_conta_id: conta.id });
            if (error) { onToast?.(error.message, 'danger'); return; }
            if (data?.ok) { onToast?.(data.mensagem, 'success'); aoMudar?.(); return; }
            if (data?.acao === 'tem_movimento' && typeof window.rzAviso === 'function') { window.rzAviso({ titulo: 'Esta conta não pode ser apagada', linhas: [data.mensagem] }); return; }
            onToast?.(data?.mensagem || 'Não foi possível excluir.', 'danger');
        } });
    window.abrirSheetAcoes({ titulo: conta.nome, sub: contaLinhaSub(conta), acoes });
}

async function renderContasCard(alvo, { dbAuth, clienteId, onToast }) {
    if (!alvo) return;
    let res;
    try { res = await buscarContas(dbAuth, clienteId, true); }
    catch (err) { console.warn('[comum-minha-empresa] contas:', err.message); alvo.innerHTML = ''; return; }
    const contas = (res.dados || []);
    const liberado = !!res.liberado;
    alvo.innerHTML = `
        <div class="rz-card" style="padding-bottom:6px"><div class="rz-card-h"><h3>Contas</h3>
            </div>
            <span class="rz-hint" style="display:block;margin-bottom:8px">De onde sai e para onde entra cada valor. Sem escolher, tudo vai para a conta padrão. A chave Pix da conta é a que vai no aviso de cobrança.</span>
        </div>
        ${contasListaHtml(contas, { linhaBloqueio: !liberado })}
        ${liberado ? '<button type="button" class="rz-add" data-conta-nova data-rz-codigo="financeiro.contas.editar"><svg data-lucide="plus"></svg> Nova conta</button>' : ''}`;
    if (window.lucide) window.lucide.createIcons();
    const recarregar = () => renderContasCard(alvo, { dbAuth, clienteId, onToast });
    alvo.querySelector('[data-conta-bloqueio]')?.addEventListener('click', () => rzBloqueio('financeiro.contas.ver'));
    alvo.querySelector('[data-conta-nova]')?.addEventListener('click', () => abrirFichaConta({ dbAuth, clienteId, onToast, aoSalvar: recarregar })); // v1.24.0
    alvo.querySelectorAll('[data-conta-id]').forEach(row => row.addEventListener('click', () => {
        const c = contas.find(x => x.id === row.dataset.contaId);
        if (!c) return;
        if (!liberado) { rzBloqueio('financeiro.contas.ver'); return; }
        abrirAcoesConta({ dbAuth, clienteId, conta: c, onToast, aoMudar: recarregar });
    }));
}

// ----------------------------------------------------------------------------
// v1.15.0 (F13.8) — Controlar retiradas extraordinárias por partes: linha fixa no chip Rotinas. Liga/desliga por empresa
// (clientes.controla_partes_retiradas) e a parte de cada pessoa (pessoas.parte_retiradas), gravados só pela
// fn_partes_retiradas_definir. Nenhum papel especial: só pessoas e partes.
// ----------------------------------------------------------------------------
async function buscarPartesRetiradas(dbAuth, clienteId) {
    try {
        const [c, p] = await Promise.all([
            dbAuth.from('clientes').select('controla_partes_retiradas').eq('id', clienteId).maybeSingle(),
            dbAuth.from('pessoas').select('id, nome, parte_retiradas').eq('cliente_id', clienteId).order('nome'),
        ]);
        if (c.error || p.error) throw (c.error || p.error);
        const pessoas = p.data || [];
        return { ligado: !!c.data?.controla_partes_retiradas, pessoas, comParte: pessoas.filter(x => x.parte_retiradas != null) };
    } catch (err) { console.warn('[comum-minha-empresa] partes nas retiradas:', err.message); return null; }
}
const pctPartes = v => Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';
const somaPartes = pt => Math.round(pt.comParte.reduce((t, x) => t + Number(x.parte_retiradas || 0), 0) * 100) / 100;
function partesLinhaHtml(pt) {
    if (!pt) return '';
    const b = podeUsarMod('retiradas.partes.editar');
    const st = typeof window.renderStatus === 'function' ? window.renderStatus : (c, t) => `<span class="rz-st rz-${escC(c)}">${escC(t || c)}</span>`;
    const n = pt.comParte.length, pessoasTxt = `${n} ${n === 1 ? 'pessoa' : 'pessoas'}`;
    const sub = !b.ok ? (b.textoCurto || 'Não incluído no plano')
        : pt.ligado ? `${pessoasTxt} · soma ${pctPartes(somaPartes(pt))}`
        : n ? `${pessoasTxt} com parte guardada` : 'Nenhuma pessoa com parte';
    return `<div class="rz-row${b.ok ? '' : ' rz-off'}" data-partes-ret="1" role="button" tabindex="0" style="cursor:pointer">
                            <div class="rz-ic${pt.ligado && b.ok ? '' : ' rz-neu'}"><i data-lucide="${b.ok ? 'percent' : 'lock'}"></i></div>
                            <div class="rz-tx"><b>Controlar retiradas extraordinárias por partes</b><span>${escC(sub)}</span></div>
                            <div class="rz-rt">${b.ok ? (pt.ligado ? st('ok', 'Ligado') : st('neu', 'Desligado')) : ''}</div>
                            <button type="button" class="rz-more" aria-label="Mais ações"><i data-lucide="ellipsis-vertical"></i></button>
                        </div>`;
}
async function partesGravar(dbAuth, clienteId, { ligado = null, itens = null } = {}, onToast) {
    const { data, error } = await dbAuth.rpc('fn_partes_retiradas_definir', { p_cliente_id: clienteId, p_ligado: ligado, p_itens: itens });
    if (error) { onToast?.('Não foi possível gravar: ' + error.message, 'danger'); return false; }
    if (!data?.ok) { onToast?.(data?.mensagem || 'Não foi possível gravar.', 'danger'); return false; }
    onToast?.(data.mensagem || 'Partes gravadas.', 'success');
    return true;
}
function partesEditar({ dbAuth, clienteId, pt, ligar = false, onToast, aoMudar }) {
    const editor = typeof window.rzEditarDivisao === 'function' ? window.rzEditarDivisao : null;
    if (!editor) { onToast?.('Ação só disponível dentro do app principal.', 'danger'); return; }
    editor({
        titulo: 'Partes nas retiradas extraordinárias', sub: ligar ? 'Defina as partes antes' : 'Pessoas e partes',
        nota: 'Quem fizer retirada extraordinária e não estiver nesta lista aparece no relatório em "Pessoas sem parte definida".',
        itens: pt.comParte.map(x => ({ pessoa_id: x.id, nome: x.nome, percentual: Number(x.parte_retiradas) })),
        candidatos: pt.pessoas.map(x => ({ id: x.id, nome: x.nome })), igualar: true,
        rotuloSalvar: ligar ? 'Salvar e ligar' : 'Salvar partes',
        aoSalvar: async (itens) => {
            const ok = await partesGravar(dbAuth, clienteId, { ligado: ligar ? true : null,
                itens: itens.map(i => ({ pessoa_id: i.pessoa_id, parte: Math.round(Number(i.percentual) * 10000) / 10000 })) }, onToast);
            if (ok) aoMudar?.();
            return ok;
        },
    });
}
function abrirAcoesPartesRetiradas({ dbAuth, clienteId, pt, onToast, aoMudar }) {
    if (!pt) return;
    if (!podeUsarMod('retiradas.partes.editar').ok) { rzBloqueio('retiradas.partes.editar'); return; }
    const abrir = typeof window.abrirSheetAcoes === 'function' ? window.abrirSheetAcoes : null;
    if (!abrir) { onToast?.('Ação só disponível dentro do app principal.', 'danger'); return; }
    const pronto = pt.comParte.length > 0 && Math.abs(somaPartes(pt) - 100) < 0.01;
    const resumo = pt.comParte.length ? pt.comParte.map(x => `${String(x.nome || '').split(' ')[0]} ${pctPartes(x.parte_retiradas)}`).join(' · ') : 'Nenhuma pessoa com parte';
    const ctx = { dbAuth, clienteId, pt, onToast, aoMudar };
    abrir({ titulo: 'Controlar retiradas extraordinárias por partes', sub: pt.ligado ? 'Ligado' : 'Desligado', acoes: [
        { icone: 'pencil', titulo: 'Pessoas e partes', sub: resumo, aoTocar: () => partesEditar(ctx) },
        pt.ligado
            ? { icone: 'power-off', titulo: 'Desligar controle', sub: 'As partes ficam guardadas',
                aoTocar: async () => { if (await partesGravar(dbAuth, clienteId, { ligado: false }, onToast)) aoMudar?.(); } }
            : { icone: 'power', titulo: 'Ligar controle', sub: pronto ? 'Usa as partes guardadas' : 'Partes somando 100%',
                aoTocar: async () => { if (!pronto) { partesEditar({ ...ctx, ligar: true }); return; } if (await partesGravar(dbAuth, clienteId, { ligado: true }, onToast)) aoMudar?.(); } },
        { icone: 'file-text', titulo: 'Ver relatório', sub: 'Retiradas extraordinárias', codigo: 'relatorios.retiradas_extraordinarias',
          aoTocar: () => { if (typeof window.abrirRelatorioExecutivo === 'function') window.abrirRelatorioExecutivo('retiradas'); } },
    ] });
}

// Ícone lucide por subtipo de rotina de empresa (catálogo cofre_controle_subtipos, tipo='rotina').
const ICONES_ROTINA_EMPRESA = {
    fechamento_mensal: 'calendar-check',
    envio_contador: 'send',
    nfse_competencia: 'file-text',
    relatorio_carteira: 'clipboard-list',
    indicadores_mercado: 'trending-up',
};

// ----------------------------------------------------------------------------
// ROTINAS DA EMPRESA (R.2, Fase R) — camada de dados. RPCs SECURITY DEFINER
// (migration rotinas_funcoes_ligar_desligar_listar_v1): fn_rotina_empresa_ligar
// checa fn_checar_funcionalidade('cofre.controles.criar') antes de inserir
// (ACE-01 — declaração de uso sobre acesso que o plano já dá, nunca um gate novo).
// ----------------------------------------------------------------------------
async function buscarRotinasEmpresa(dbAuth, clienteId) {
    const { data, error } = await dbAuth.rpc('fn_rotinas_empresa_listar', { p_cliente_id: clienteId });
    if (error) throw error;
    return data || [];
}

async function ligarRotinaEmpresa(dbAuth, clienteId, subtipoCodigo) {
    const { error } = await dbAuth.rpc('fn_rotina_empresa_ligar', { p_cliente_id: clienteId, p_subtipo_codigo: subtipoCodigo });
    if (error) throw error;
}

// v1.20.0 (demanda 4a28ad50, FICHA_CONTABILIDADE_ROTINA_CONTADOR v1.1.0) — ao ligar o "Envio ao contador": os ativos
// que estão FORA da contabilidade (lido do próprio cadastro, registro_contabil) podem entrar — Todos, Escolher um a um
// ou Agora não. Pessoa e pet nunca entram. Sub-ativo acompanha o principal. Grava por fn_ativos_contabilidade_definir.
async function perguntarAtivosContabilidade(dbAuth, clienteId, onToast) {
    if (typeof window.abrirSheetAcoes !== 'function') return;
    let fora = [];
    try {
        const { data, error } = await dbAuth.from('cofre_ativos').select('id, nome_exibicao, tipo_ativo, status, ativo_principal_id')
            .eq('cliente_id', clienteId).eq('registro_contabil', 'fora').neq('tipo_ativo', 'vida').limit(1000);
        if (error) throw error;
        fora = (data || []).filter(a => String(a.status || '').toLowerCase() !== 'arquivado');
    } catch (e) { console.warn('[rotinas] ativos fora da contabilidade:', e.message); return; }
    const idsFora = new Set(fora.map(a => a.id));
    // na lista só os principais (e sub-ativo cujo principal não está fora); ao incluir um principal, os subs vão junto
    const lista = fora.filter(a => !a.ativo_principal_id || !idsFora.has(a.ativo_principal_id))
        .sort((a, b) => String(a.nome_exibicao || '').localeCompare(String(b.nome_exibicao || '')));
    if (!lista.length) return;
    const comSubs = (ids) => [...ids, ...fora.filter(a => a.ativo_principal_id && ids.includes(a.ativo_principal_id)).map(a => a.id)];
    const definir = async (ids) => {
        try {
            const { data, error } = await dbAuth.rpc('fn_ativos_contabilidade_definir', { p_cliente_id: clienteId, p_ativo_ids: comSubs(ids), p_incluir: true });
            if (error) throw error;
            const n = Number(data) || 0;
            onToast?.(n === 1 ? '1 ativo na contabilidade' : `${n} ativos na contabilidade`, 'success');
            window.dispatchEvent(new CustomEvent('cofre:recarregar-ativos'));
        } catch (e) { onToast?.('Não consegui incluir: ' + (e.message || e), 'danger'); }
    };
    const n = lista.length;
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    window.abrirSheetAcoes({ titulo: 'Quais ativos entram?', sub: `${n} fora da contabilidade`, acoes: [
        { icone: 'check-check', titulo: 'Todos', sub: n === 1 ? 'Entra 1 ativo' : `Entram ${n} ativos`, aoTocar: () => definir(lista.map(a => a.id)) },
        { icone: 'list-checks', titulo: 'Escolher', sub: 'Marque um a um', aoTocar: () => {
            if (typeof window.abrirSheetForm !== 'function') return;
            window.abrirSheetForm({ titulo: 'Escolher ativos', sub: 'Entram na contabilidade', rotuloSalvar: 'Incluir na contabilidade',
                corpo: lista.map(a => `<label class="rz-row rz-chk"><input type="checkbox" data-contab-ativo="${esc(a.id)}"><div class="rz-tx"><b>${esc(a.nome_exibicao || 'Ativo')}</b></div></label>`).join(''),
                aoSalvar: async (el) => {
                    const ids = Array.from(el.querySelectorAll('[data-contab-ativo]:checked')).map(c => c.getAttribute('data-contab-ativo'));
                    if (!ids.length) { onToast?.('Marque ao menos um ativo.', 'danger'); return false; }
                    await definir(ids);
                    return true;
                } });
        } },
        { icone: 'clock', titulo: 'Agora não', sub: 'Pelo ⋮ de cada ativo', aoTocar: () => {} },
    ] });
}

async function desligarRotinaEmpresa(dbAuth, itemId, motivo) {
    const { error } = await dbAuth.rpc('fn_rotina_empresa_desligar', { p_item_id: itemId, p_motivo: motivo || null });
    if (error) throw error;
}

// Reduz uma imagem no navegador (canvas) pra caber em maxW×maxH, devolvendo
// PNG em data URL. Usado pelo logo — mesma filosofia da assinatura: o arquivo
// original nunca sai do aparelho; só o resultado pequeno vai pro banco.
function reduzirImagem(file, maxW, maxH) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
            const k = Math.min(1, maxW / img.width, maxH / img.height);
            const c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            URL.revokeObjectURL(url);
            resolve(c.toDataURL('image/png'));
        };
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Imagem inválida')); };
        img.src = url;
    });
}
