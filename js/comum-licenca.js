// ============================================================================
// comum-licenca.js — Raiz Patrimônio · Administração compartilhada
// Versão: 1.17.0 · 10/12/2026
//
// v1.17.0 (10/12/2026, sessão 20261209-2155-performance, demanda eaeb34b6; PLANO_EXECUCAO_PERFORMANCE_CARGA v1.0.0) — na entrada,
// fn_funcionalidades_liberadas e fn_porta_mensagem saem juntas (eram uma depois da outra). Mesmo resultado. Versão anterior: 1.16.0
//
// v1.16.0 (29/11/2026, sessão 20261129-0945-itens-programa, demanda d8061e47; de acordo do Nicola 29/11 12:03) — Uso do plano: embaixo
// da linha dos itens de controle, quantos itens ativos estão em cada programa e quantos fora ("Viagens 25 · Documentos pessoais 2 ·
// Fora de programa 40"). Só leitura dos itens. Versão anterior: 1.15.0
//
// v1.15.0 (26/11/2026, sessão 20261126-1215-investimentos-i4, demanda 885410f9; PLANO_EXECUCAO_I2_I3_I4_INVESTIMENTOS_RAIZ v1.2.0, passo 0;
// achado do Nicola 26/11 10:19 no print do Uso do plano da Maia Dutra) — Uso do plano mostra o limite efetivo (plano principal +
// adicionais dos ramos, regra F25), que já vinha de fn_verificar_limite, e o aviso sobe junto com o adicional. Antes mostrava só o
// limite da linha do plano principal (280 contratos, em vez de 380).
// Versão anterior: 1.14.0 · 18/11/2026
//
// v1.14.0 (18/11/2026, sessão 20261118-2150-oferta-ramo, demanda 14a20035; teste do Nicola 18/11 21:45 na Rumo) — função de um
// ramo que a empresa não tem (motivo sem_ramo, fn_porta_mensagem v3): o sheet mostra o ramo e o preço dele e o botão
// "Conhecer o ramo X" abre "Conheça novos ramos" (comum-ramos-oferta). Antes caía como plano, com "+R$ 0" e "Ver o plano Ramo X".
// Versão anterior: 1.13.0 · 18/11/2026
//
// v1.13.0 (18/11/2026, sessão 20261118-0915-licenca-plano-unico, demanda 14a20035; opção A do Nicola 18/11 09:15/09:20,
// PROTOTIPO_LICENCA_PLANO_UNICO_RAIZ v1.0.0) — Licença com UM plano: a licença 'imoveis' é o plano core e as licenças de ramo
// viram linhas desse plano (nunca cards próprios nem Uso próprio). Card "Seu plano": degrau, vencimento, mensalidade total
// (fn_preco_licenca: soma dos ramos pagos + salto) e uma linha por parte (núcleo com o salto, cada ramo com o preço; cortesia e
// beta como R$ 0). "Adicionar ramo" abre "Conheça novos ramos" (comum-ramos-oferta). Uso: um quadro só, do core.
// --------------------------------------------------------------------------
// Versões anteriores (v1.12.0 … v1.12.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.17.0'; // v-check (22/09/2026): lido por Dev › Versões — manter igual ao header
export const COMUM_LICENCA_VERSAO = '1.0.0';

// ----------------------------------------------------------------------------
// PORTA DE LICENÇA (v1.4.0) — plano → perfil → limite, lida de uma vez da RPC
// fn_funcionalidades_liberadas (a mesma regra do bot). Estado do módulo: uma
// instância por página (o import map do index.html e o import estático do
// Cofre resolvem para o mesmo arquivo).
// ----------------------------------------------------------------------------
let _liberadas = new Map();
let _mensagens = {};           // fn_porta_mensagem: { codigo: { titulo, texto, aviso, oferta, acao } } — só bloqueado ou em aviso
let _ultimaCarga = null;       // { dbAuth, clienteId, perfil }
let _toast = null;             // (texto, tipo) => void, fornecido pelo host

export async function carregarFuncionalidadesLiberadas(dbAuth, clienteId, perfil, opcoes = {}) {
    if (typeof opcoes.toast === 'function') _toast = opcoes.toast;
    _liberadas = new Map();
    _mensagens = {};
    if (!dbAuth || !clienteId || !perfil) return _liberadas;
    _ultimaCarga = { dbAuth, clienteId, perfil };
    // As duas leituras saem juntas (uma não depende da outra); a falha de uma não apaga a outra. (dem eaeb34b6)
    const [lib, msg] = await Promise.all([
        dbAuth.rpc('fn_funcionalidades_liberadas', { p_cliente_id: clienteId, p_perfil: perfil }),
        dbAuth.rpc('fn_porta_mensagem', { p_cliente_id: clienteId }),
    ].map(p => Promise.resolve(p).catch(error => ({ data: null, error }))));
    if (lib.error) console.warn('[comum-licenca] carregarFuncionalidadesLiberadas:', lib.error.message);
    else (lib.data || []).forEach(f => _liberadas.set(f.codigo, f));
    if (msg.error) console.warn('[comum-licenca] fn_porta_mensagem:', msg.error.message);
    else _mensagens = msg.data || {};
    return _liberadas;
}

export async function recarregarFuncionalidadesLiberadas() {
    if (!_ultimaCarga) return _liberadas;
    const { dbAuth, clienteId, perfil } = _ultimaCarga;
    await carregarFuncionalidadesLiberadas(dbAuth, clienteId, perfil);
    aplicarCadeados();
    return _liberadas;
}

export function funcionalidadesLiberadasCarregadas() { return _liberadas.size > 0; }

// Retorna { ok, motivo, rotulo, limite, usado, avisar, textoCurto, textoLongo, aviso, oferta, acao }.
// Código ausente do catálogo = liberado (não inventa bloqueio) — mas avisa no console pra virar linha no catálogo
// depois. As frases vêm do banco (fn_porta_mensagem → fn_porta_texto), as mesmas do bot; aqui só o fallback de falha.
export function podeUsar(codigo) {
    if (!codigo) return { ok: true, motivo: null };
    const f = _liberadas.get(codigo);
    if (!f) {
        if (_liberadas.size) console.warn('podeUsar: código fora do catálogo:', codigo);
        return { ok: true, motivo: null, rotulo: codigo };
    }
    const rot = f.rotulo || codigo;
    const m = _mensagens[codigo] || {};
    return {
        ok: !f.motivo, motivo: f.motivo, rotulo: rot, limite: f.limite, usado: f.usado, avisar: f.avisar,
        textoCurto: m.titulo || (f.motivo ? 'Indisponível' : null),
        textoLongo: m.texto || (f.motivo ? `"${rot}" não está disponível agora.` : null),
        aviso: m.aviso || null, oferta: m.oferta || null, acao: m.acao || null,
        descricao: m.descricao_comercial || f.descricao_comercial || null,
    };
}

// true = bloqueado (e já avisou). Mesmo contrato do inline antigo do index.
export function rzMostrarBloqueio(codigo) {
    const b = podeUsar(codigo);
    if (b.ok) return false;
    if ((b.motivo === 'sem_licenca' || b.motivo === 'limite_atingido' || b.motivo === 'sem_ramo') && typeof window !== 'undefined' &&
        typeof window.abrirSheetForm === 'function') {
        abrirSheetOferta(codigo, b);
        return true;
    }
    if (_toast) _toast(b.textoLongo, b.motivo === 'sem_perfil' ? 'danger' : 'info');
    else console.warn('[comum-licenca] bloqueado:', b.textoLongo);
    return true;
}

// G1/G2 — o preço só aparece aqui, depois do toque (nunca na linha bloqueada) e só se a porta mandou (quem contrata e não
// dispensou nos últimos 30 dias). Nada de regra de oferta aqui: a escolha do plano e do preço é da fn_porta_mensagem.
const _brl = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
function abrirSheetOferta(codigo, b) {
    const o = b.oferta;
    const g2 = b.motivo === 'limite_atingido';
    const lead = g2 ? b.textoLongo : (b.descricao || b.textoLongo);
    let card = '', botoes = '';
    if (o && b.acao === 'conhecer_ramo') {
        const rs = (o.ramos || []);
        const nome = rs.map(r => r.nome).join(' ou ');
        card = rs.map(r => `<div class="rz-card" style="margin-top:12px;border:1px solid var(--sprout)"><div style="display:flex;gap:12px;align-items:center">` +
            `<div style="flex:1"><b>Vem no ramo ${esc(r.nome)}</b><p class="text-xs" style="color:var(--muted);margin:2px 0 0">Adicional do seu plano · pagamento por Pix</p></div>` +
            (r.preco != null ? `<div style="text-align:right;white-space:nowrap"><b style="font-size:var(--fs-titulo,17px)">+${_brl(r.preco)}</b><p class="text-xs" style="color:var(--muted);margin:0">por mês</p></div>` : '') +
            `</div></div>`).join('');
        botoes = `<button type="button" class="rz-btn rz-btn-1" data-rz-of="ramo">Conhecer o ramo ${esc(nome)}</button>` +
            `<button type="button" class="rz-btn rz-btn-3" data-rz-of="fechar">Agora não</button>`;
    } else if (o && b.acao === 'conversar_premium') {
        card = `<div class="rz-card" style="margin-top:12px"><p class="text-sm" style="margin:0"><b>Disponível no Premium</b>, com o Método R.A.I.Z e atendimento personalizado.</p></div>`;
        botoes = `<button type="button" class="rz-btn rz-btn-1" data-rz-of="premium">Conversar sobre o Premium</button>`;
    } else if (o && b.acao === 'ampliar_plano' && o.preco != null) {
        const de = o.preco_referencia ? `<s style="color:var(--muted)">${_brl(o.preco_referencia)}</s> ` : '';
        card = `<div class="rz-card" style="margin-top:12px;border:1px solid var(--sprout)"><div style="display:flex;gap:12px;align-items:center">` +
            `<div style="flex:1"><b>${g2 ? 'Com o' : 'Vem no plano'} ${esc(o.plano_nome)}</b>` +
            `<p class="text-xs" style="color:var(--muted);margin:2px 0 0">${de}${_brl(o.preco)} por mês${o.preco_referencia ? ', com o desconto de lançamento' : ''}</p></div>` +
            `<div style="text-align:right;white-space:nowrap"><b style="font-size:var(--fs-titulo,17px)">+${_brl(o.diferenca_mensal)}</b>` +
            `<p class="text-xs" style="color:var(--muted);margin:0">por mês</p></div></div></div>`;
        botoes = `<button type="button" class="rz-btn rz-btn-1" data-rz-of="plano">Ver o plano ${esc(o.plano_nome)}</button>` +
            `<button type="button" class="rz-btn rz-btn-3" data-rz-of="agora">Agora não</button>`;
    } else if (o && b.acao === 'ampliar_plano') {
        card = `<p class="text-sm" style="margin:12px 0 0;color:var(--muted)">Vem no plano ${esc(o.plano_nome)}.</p>`;
        botoes = `<button type="button" class="rz-btn rz-btn-2" data-rz-of="plano">Ver o plano</button>`;
    } else if (b.acao === 'falar_com_admin') {
        card = `<p class="text-sm" style="margin:12px 0 0;color:var(--muted)">Quem administra o plano da empresa pode incluir.</p>`;
    }
    window.abrirSheetForm({
        titulo: b.rotulo, sub: b.textoCurto || '', semRodape: true, empilhar: true,
        corpo: `<p class="text-sm" style="margin:0">${esc(lead || '')}</p>${card}` +
            (botoes ? `<div style="display:flex;flex-direction:column;gap:6px;margin-top:16px">${botoes}</div>` : ''),
    });
    const sh = document.getElementById('rz-sheet-2') || document.getElementById('rz-sheet');
    if (!sh) return;
    sh.querySelectorAll('[data-rz-of]').forEach((el) => el.addEventListener('click', async () => {
        const qual = el.dataset.rzOf;
        const fechar = () => { if (typeof window.fecharSheet === 'function') window.fecharSheet(); };
        const ctx = _ultimaCarga || {};
        if (qual === 'fechar') { fechar(); return; }
        if (qual === 'ramo') {
            fechar();
            try {
                const { conhecer } = await import('./comum-ramos-oferta.js');
                await conhecer({ dbAuth: ctx.dbAuth, clienteId: ctx.clienteId, toast: _toast });
            } catch (e) { console.warn('[comum-licenca] abrir ramos:', e.message); }
            return;
        }
        if (qual === 'premium') { window.open(SITE_RAIZ + '/premium/#agendar', '_blank', 'noopener'); fechar(); return; }
        if (qual === 'agora') {
            fechar();
            try {
                if (ctx.dbAuth) await ctx.dbAuth.rpc('fn_porta_oferta_dispensar', { p_cliente_id: ctx.clienteId, p_codigo: codigo, p_gancho: o?.gancho || null });
                await recarregarFuncionalidadesLiberadas();
            } catch (e) { console.warn('[comum-licenca] oferta_dispensar:', e.message); }
            return;
        }
        if (qual === 'plano') {
            fechar();
            try {
                const { abrirRenovacao } = await import('./comum-renovacao.js');
                await abrirRenovacao({ dbAuth: ctx.dbAuth, clienteId: ctx.clienteId, toast: _toast, planoPreferido: o?.plano_codigo || null });
            } catch (e) { console.warn('[comum-licenca] abrir renovação:', e.message); }
        }
    }));
}

// ACE-04 — elemento com data-rz-codigo fica opaco, com cadeado e o motivo no
// title. O clique continua chegando na ação, que chama rzMostrarBloqueio().
export function aplicarCadeados(raiz) {
    const base = raiz || (typeof document !== 'undefined' ? document : null);
    if (!base || !base.querySelectorAll) return;
    base.querySelectorAll('[data-rz-codigo]').forEach(el => {
        if (el.dataset.rzTituloOriginal === undefined) el.dataset.rzTituloOriginal = el.getAttribute('title') || '';
        const b = podeUsar(el.getAttribute('data-rz-codigo'));
        el.classList.toggle('rz-off', !b.ok);
        el.setAttribute('aria-disabled', b.ok ? 'false' : 'true');
        el.setAttribute('title', b.ok ? el.dataset.rzTituloOriginal : (b.textoCurto || 'Indisponível'));
    });
}

// Host sem porta própria (cofre.html standalone). Se o host já publicou
// window.podeUsar (index.html), não sobrescreve — só aplica os cadeados.
let _instalada = false;
export async function instalarPortaGlobal({ dbAuth, clienteId, perfil, toast } = {}) {
    if (typeof window === 'undefined') return;
    if (typeof toast === 'function' && !_toast) _toast = toast;
    const hostTemPorta = typeof window.podeUsar === 'function' && !window.podeUsar.__rzModulo;
    if (!hostTemPorta) {
        await carregarFuncionalidadesLiberadas(dbAuth, clienteId, perfil, { toast });
        const pu = (c) => podeUsar(c); pu.__rzModulo = true;
        window.podeUsar = pu;
        window.rzMostrarBloqueio = (c) => rzMostrarBloqueio(c);
        if (!_instalada) {
            _instalada = true;
            let ultima = Date.now();
            document.addEventListener('visibilitychange', async () => {
                if (document.visibilityState !== 'visible' || Date.now() - ultima < 60000) return;
                ultima = Date.now();
                await recarregarFuncionalidadesLiberadas();
            });
        }
    }
    aplicarCadeados();
}

// ----------------------------------------------------------------------------
// CAMADA DE DADOS
// ----------------------------------------------------------------------------

// Todas as licenças do cliente, qualquer módulo — sem filtro de
// propósito (ver nota de changelog acima).
export async function listarLicencasDoCliente(dbAuth, clienteId) {
    if (!clienteId) return [];
    const { data, error } = await dbAuth
        .from('licencas')
        .select('*')
        .eq('cliente_id', clienteId)
        .order('modulo', { ascending: true });
    if (error) {
        console.warn('[comum-licenca] Falha ao listar licenças:', error.message);
        return [];
    }
    return data || [];
}

// "Licença principal" — resumo de UMA licença só, usado pelo card
// compacto da aba Sobre (ou qualquer tela que não precise da lista
// inteira). Prioridade: 1ª ATIVA do módulo 'imoveis' > 1ª ATIVA
// qualquer > 1ª da lista mesmo que inativa > null. 'imoveis' como
// preferência é só continuidade do comportamento de antes (é o produto
// principal hoje) — não é uma regra de negócio nova.
export function escolherLicencaPrincipal(licencas) {
    if (!licencas || licencas.length === 0) return null;
    const ativas = licencas.filter(l => l.status === 'ativo');
    const pool = ativas.length > 0 ? ativas : licencas;
    return pool.find(l => l.modulo === 'imoveis') || pool[0];
}

export async function buscarLicencaPrincipal(dbAuth, clienteId) {
    return escolherLicencaPrincipal(await listarLicencasDoCliente(dbAuth, clienteId));
}

// Funcionalidades com limite configurado pro plano de UMA licença —
// mesma consulta de antes (index.html inicializarLicenca()), só
// parametrizada por módulo em vez de sempre 'imoveis' na hora de checar
// o uso via fn_verificar_limite.
async function buscarFuncionalidadesDoPlano(dbAuth, clienteId, licenca) {
    // Sem "join" embutido de propósito (herdado da versão original) —
    // reduz a chance de quebrar por nome de relação/FK que este módulo
    // não tem como confirmar sozinho contra o schema de cada instalação.
    const { data: funcs, error: errFuncs } = await dbAuth
        .from('plano_funcionalidade')
        .select('*')
        .eq('plano_codigo', licenca.plano_codigo)
        .not('limite', 'is', null);
    if (errFuncs) throw errFuncs;
    if (!funcs || funcs.length === 0) return [];

    // Nomes amigáveis (nome_comercial) em vez do código técnico bruto —
    // busca separada; se falhar, segue com o código técnico mesmo
    // (nunca quebra a tela toda por causa disso).
    let nomesComerciais = {};
    let cotaTipos = {}; // v1.3.1 — mensal | estoque | bytes, derivado da categoria (ver abaixo)
    try {
        const codigos = funcs.map(f => f.funcionalidade_codigo).filter(Boolean);
        const { data: info } = await dbAuth
            .from('funcionalidades').select('codigo, nome_comercial').in('codigo', codigos);
        (info || []).forEach(fi => { if (fi.nome_comercial) nomesComerciais[fi.codigo] = fi.nome_comercial; });
    } catch (errNomes) {
        console.warn('[comum-licenca] Nomes comerciais indisponíveis, seguindo com código técnico:', errNomes.message);
    }
    // v1.3.1 — cota_tipo NÃO existe mais em funcionalidades (derrubada na
    // unificação com comercial.categoria_licenca, 07/09). `funcs` (de
    // plano_funcionalidade) já traz `id_categoria`; busca só o item da
    // categoria (tabela de 5 linhas) e deriva com a MESMA regra da RPC
    // fn_funcionalidades_liberadas (item_custodia→estoque,
    // bytes_custodia→bytes, resto→mensal) — pra nunca divergir do que o
    // resto do app mostra.
    try {
        const idsCategoria = [...new Set(funcs.map(f => f.id_categoria).filter(Boolean))];
        if (idsCategoria.length) {
            const { data: cats } = await dbAuth.schema('comercial')
                .from('categoria_licenca').select('id_categoria_licenca, item').in('id_categoria_licenca', idsCategoria);
            const itemPorCategoria = {};
            (cats || []).forEach(c => { itemPorCategoria[c.id_categoria_licenca] = c.item; });
            funcs.forEach(f => {
                const item = itemPorCategoria[f.id_categoria];
                const codigo = f.funcionalidade_codigo || f.funcionalidade || f.codigo;
                cotaTipos[codigo] = item === 'item_custodia' ? 'estoque' : item === 'bytes_custodia' ? 'bytes' : 'mensal';
            });
        }
    } catch (errCat) {
        console.warn('[comum-licenca] Categoria de cota indisponível, assumindo mensal:', errCat.message);
    }

    const usos = await Promise.all(funcs.map(f => {
        const codigo = f.funcionalidade_codigo || f.funcionalidade || f.codigo;
        return dbAuth.rpc('fn_verificar_limite', { p_cliente_id: clienteId, p_modulo: licenca.modulo, p_funcionalidade: codigo })
            .then(r => Array.isArray(r.data) ? r.data[0] : r.data)
            .catch(() => null);
    }));

    // v1.16.0 — itens de controle por programa (os mesmos que contam: ativos, fora sistema e conta)
    let porPrograma = null;
    if (funcs.some(f => (f.funcionalidade_codigo || f.funcionalidade || f.codigo) === 'cofre.controles.criar')) {
        try {
            const { data: its } = await dbAuth.from('cofre_itens_controle').select('ativo_programa_id, ciclo_id, ativo_programas(programa_codigo, programas(nome)), ciclos(ativo_programas(programas(nome)))')
                .eq('cliente_id', clienteId).eq('ativo', true).not('tipo', 'in', '(sistema,conta)').limit(10000);
            const cont = new Map();
            (its || []).forEach(it => { const n = it.ativo_programas?.programas?.nome || it.ciclos?.ativo_programas?.programas?.nome || 'Fora de programa'; cont.set(n, (cont.get(n) || 0) + 1); });
            porPrograma = [...cont.entries()].sort((x, y) => (x[0] === 'Fora de programa') - (y[0] === 'Fora de programa') || y[1] - x[1]).map(([n, q]) => `${n} ${q}`).join(' · ');
        } catch (e) { porPrograma = null; }
    }
    return funcs.map((f, i) => {
        const codigo = f.funcionalidade_codigo || f.funcionalidade || f.codigo || '-';
        return {
            porPrograma: codigo === 'cofre.controles.criar' ? porPrograma : null, // v1.16.0
            codigo,
            rotulo: nomesComerciais[codigo] || codigo,
            usado: (usos[i] && usos[i].usado != null) ? usos[i].usado : 0,
            // v1.15.0 — o limite efetivo (plano principal + adicionais dos ramos, F25) vem de fn_verificar_limite; o aviso sobe
            // junto com o adicional. Sem a resposta, fica o limite da linha do plano, como antes.
            limite: (usos[i] && usos[i].limite != null) ? usos[i].limite : f.limite,
            limiteAviso: (f.limite_aviso != null && usos[i] && usos[i].limite != null && f.limite != null) ? f.limite_aviso + (usos[i].limite - f.limite) : f.limite_aviso,
            cotaTipo: cotaTipos[codigo] || 'mensal',
        };
    });
}

// ----------------------------------------------------------------------------
// CAMADA DE UI
// ----------------------------------------------------------------------------

// v1.12.0: a licença 'imoveis' é o plano (degrau) da empresa; cada ramo tem a sua licença.
const NOMES_MODULO = { imoveis: 'Plano da empresa', imoveis_ramo: 'Ramo Imóveis', familia: 'Ramo Família', agro: 'Ramo Agro',
    pecuaria: 'Ramo Pecuária', obras: 'Ramo Obras', comercial: 'Ramo Comercial', cofre: 'Cofre de Documentos', gestao: 'Gestão' };
const NOMES_PLANO = { trial: 'Teste grátis', standard: 'Standard', essencial: 'Essencial', essencial_ampliado: 'Essencial Ampliado',
    patrimonio: 'Patrimônio', patrimonio_ampliado: 'Patrimônio Ampliado', plus: 'Plus', plus_ampliado: 'Plus Ampliado',
    premium: 'Premium', Premium: 'Premium', premium_ampliado: 'Premium Ampliado',
    imoveis: 'Imóveis', familia: 'Família', familia_cortesia: 'Família · cortesia', agro: 'Agro', agro_beta: 'Agro · beta',
    pecuaria: 'Pecuária', pecuaria_beta: 'Pecuária · beta', obras: 'Obras', obras_beta: 'Obras · beta',
    comercial: 'Comercial', comercial_beta: 'Comercial · beta' };
const WHATSAPP_RAIZ = '5511947461828';
const SITE_RAIZ = 'https://www.raizpatrimonio.com.br';
// v1.13.0 — plano único: licenças de ramo são adicionais do plano core (MODULOS_RAMO: módulo da licença → ramo).
const MODULOS_RAMO = { imoveis_ramo: 'imoveis', familia: 'familia', agro: 'agro', pecuaria: 'pecuaria', obras: 'obras',
    comercial: 'comercial', investimentos: 'investimentos', varejo: 'varejo' };
const RAMO_INFO = { imoveis: ['Imóveis', 'home'], familia: ['Família', 'heart'], agro: ['Agro', 'sprout'], pecuaria: ['Pecuária', 'beef'],
    obras: ['Obras', 'hard-hat'], comercial: ['Comercial', 'store'], investimentos: ['Investimentos', 'trending-up'], varejo: ['Varejo', 'shopping-bag'] };
const brlL = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
// Página de contatos da Raiz: Licença e Suporte apontam para o mesmo endereço.
export const LINK_CONTATOS_RAIZ = SITE_RAIZ + '/#falar';
const VAGAS_TESTE = 5;

function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function nomePlano(codigo) {
    return NOMES_PLANO[codigo] || (codigo ? codigo.charAt(0).toUpperCase() + codigo.slice(1) : '—');
}
// Data só com dia (AAAA-MM-DD) é lida como meia-noite UTC e no Brasil vira o dia anterior;
// por isso monta a data local a partir das partes.
function dataLocal(v) {
    if (!v) return null;
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(v);
}
function diasAte(data) {
    if (!data) return null;
    return Math.ceil((dataLocal(data) - new Date()) / 86400000);
}
// Status do plano numa das 5 semânticas (REGRAS §9): o número de dias é o rótulo.
function statusLicenca(l) {
    const dias = diasAte(l.data_expiracao);
    if (l.status && l.status !== 'ativo') return { cls: 'rz-bad', txt: l.status.charAt(0).toUpperCase() + l.status.slice(1) };
    if (dias !== null && dias <= 0) return { cls: 'rz-bad', txt: 'Vencido' };
    if (dias !== null && dias <= 15) return { cls: 'rz-warn', txt: `Vence em ${dias} d` };
    return { cls: 'rz-ok', txt: 'Ativo' };
}

async function registrarLogLicenca(dbAuth, clienteId, pessoaId, acao, detalhe) {
    try {
        await dbAuth.from('log_acessos').insert({ cliente_id: clienteId, pessoa_id: pessoaId || null, acao, detalhe: detalhe || {} });
    } catch (err) {
        console.warn('[comum-licenca] Falha ao registrar log:', err.message);
    }
}

function linhaLink({ href, icone, titulo, sub, acao, ia }) {
    return `<a class="rz-row rz-link" href="${esc(href)}" target="_blank" rel="noopener"${acao ? ` data-rz-lic-acao="${esc(acao)}"` : ''}>` +
        `<div class="rz-ic${ia ? ' rz-ia' : ''}"><svg data-lucide="${esc(icone)}"></svg></div>` +
        `<div class="rz-tx"><b>${esc(titulo)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>` +
        `<svg data-lucide="chevron-right" class="rz-chev"></svg></a>`;
}

// Contratar e convidar. Em teste (licença com data de expiração): "Quero contratar" e o convite
// para entrar no mesmo teste (até 5 pessoas, vaga conferida ao vivo). Licença paga: indicar o Raiz
// a outra pessoa. Uma fonte só: a tela Sobre do cofre.html usa a mesma função.
// Teste grátis: plano 'trial' ou licença com término sem pagamento e sem plano contratado. Data
// de término sozinha não serve: plano pago também tem término.
export function ehLicencaDeTeste(l) {
    if (!l) return false;
    if (l.plano_codigo === 'trial') return true;
    return !!l.data_expiracao && !l.id_item_pagamento && !l.id_plano_contratado;
}

export async function htmlContratarConvidar(dbAuth, clienteId, licenca) {
    if (!licenca) return '';
    const linhas = [];
    const teste = ehLicencaDeTeste(licenca);
    if (teste) {
        linhas.push(linhaLink({
            href: `https://wa.me/${WHATSAPP_RAIZ}?text=${encodeURIComponent('Oi! Testei o Raiz Patrimônio e quero contratar.')}`,
            icone: 'zap', titulo: 'Quero contratar', sub: 'Pelo WhatsApp', acao: 'contratar',
        }));
        try {
            const { count, error } = await dbAuth.from('pessoas').select('id', { count: 'exact', head: true }).eq('cliente_id', clienteId);
            if (!error && count !== null) {
                const vagas = VAGAS_TESTE - count;
                if (vagas > 0) {
                    // "?convite=" vem antes do "#": depois dele viraria fragmento, não parâmetro.
                    const link = `${SITE_RAIZ}/?convite=${clienteId}#trial`;
                    const msg = 'Oi! Estou testando o Raiz Patrimônio e você pode entrar no mesmo teste grátis comigo. É só clicar aqui e se cadastrar: ' + link;
                    linhas.push(linhaLink({ href: `https://wa.me/?text=${encodeURIComponent(msg)}`, icone: 'share-2', titulo: 'Convidar alguém para o teste', sub: `${vagas} vaga${vagas === 1 ? '' : 's'} · mesma empresa`, acao: 'convidar' }));
                } else {
                    linhas.push(`<div class="rz-row"><div class="rz-ic rz-neu"><svg data-lucide="users"></svg></div><div class="rz-tx"><b>Teste completo</b><span>As ${VAGAS_TESTE} vagas do teste já estão em uso</span></div></div>`);
                }
            }
        } catch (err) {
            console.warn('[comum-licenca] Falha ao checar vagas do teste:', err.message);
        }
    } else {
        const msg = 'Uso o Raiz Patrimônio para cuidar do patrimônio e recomendo. Dá para testar grátis: ' + SITE_RAIZ + '/#trial';
        linhas.push(linhaLink({ href: `https://wa.me/?text=${encodeURIComponent(msg)}`, icone: 'share-2', titulo: 'Indicar o Raiz', sub: 'Teste grátis', acao: 'indicar' }));
    }
    return `<div class="rz-card"><div class="rz-card-h"><h3>${teste ? 'Contratar e convidar' : 'Convidar'}</h3></div>${linhas.join('')}</div>`;
}

export function ligarContratarConvidar(raiz, { dbAuth, clienteId, pessoaId, licenca, origem } = {}) {
    const LOG = { contratar: 'licenca.interesse_contratacao', convidar: 'licenca.convite_compartilhado', indicar: 'licenca.indicacao_compartilhada' };
    (raiz || document).querySelectorAll('[data-rz-lic-acao]').forEach(el => el.addEventListener('click', () => {
        const acao = LOG[el.dataset.rzLicAcao];
        if (acao) registrarLogLicenca(dbAuth, clienteId, pessoaId, acao, { modulo: licenca?.modulo, origem: origem || 'licenca' });
    }));
}

// F2.5d — devolve os dois pedaços da ficha: { plano, uso, alerta } (alerta = limites em 80% ou mais).
// v1.13.0 — ramos ativos do plano, a partir das licenças de ramo (pago = plano com o código do ramo; senão cortesia/beta).
function ramosDoPlano(licencas) {
    return licencas.filter(l => MODULOS_RAMO[l.modulo] && l.status === 'ativo' && (!l.data_expiracao || dataLocal(l.data_expiracao) > new Date()))
        .map(l => { const c = MODULOS_RAMO[l.modulo]; const pago = l.plano_codigo === c;
            return { codigo: c, pago, tag: pago ? '' : (/_beta$/.test(l.plano_codigo || '') ? 'beta' : 'cortesia') }; });
}
// v1.13.0 — composição do plano: núcleo (salto do degrau) + ramos. Preço da fn_preco_licenca (a mesma regra da cobrança).
async function composicaoPlano(dbAuth, core, ramos) {
    const pagos = ramos.filter(r => r.pago).map(r => r.codigo);
    let p = null;
    if (pagos.length) {
        try { const { data } = await dbAuth.rpc('fn_preco_licenca', { p_degrau: core.plano_codigo, p_ramos: pagos, p_periodo: 'mensal' }); if (data && data.ok) p = data; }
        catch (err) { console.warn('[comum-licenca] Falha ao calcular a mensalidade:', err.message); }
    }
    const precoRamo = (c) => { const x = p && (p.ramos || []).find(r => r.codigo === c); return x ? x.preco_mes : null; };
    const linha = (ic, cor, nome, sub, valor) => `<div class="rz-row"><div class="rz-ic" style="background:${cor};color:var(--paper)"><svg data-lucide="${ic}"></svg></div>` +
        `<div class="rz-tx"><b>${esc(nome)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>${valor != null ? `<b style="white-space:nowrap">${esc(valor)}</b>` : ''}</div>`;
    const linhas = [linha('layers', 'var(--pine)', nomePlano(core.plano_codigo), 'Núcleo: Cofre, controles, contas, pessoas e relatórios', p ? brlL(p.salto) : null)];
    ramos.forEach(r => {
        const [nome, ic] = RAMO_INFO[r.codigo] || [r.codigo, 'circle'];
        const v = r.pago ? (precoRamo(r.codigo) != null ? brlL(precoRamo(r.codigo)) : null) : 'R$ 0';
        linhas.push(linha(ic, `var(--ramo-cor-${r.codigo}, var(--pine))`, nome, r.pago ? '' : (r.tag === 'beta' ? 'Beta, sem cobrança' : 'Cortesia'), v));
    });
    return { linhas: linhas.join(''), total: p ? p.total : null, ativos: p ? p.ativos : null };
}

function cardLicencaHtml(licenca, funcionalidades, mostrarRotuloModulo, comp) {
    const st = statusLicenca(licenca);
    const inicio = licenca.data_inicio ? dataLocal(licenca.data_inicio).toLocaleDateString('pt-BR') : '—';
    const fim = licenca.data_expiracao ? dataLocal(licenca.data_expiracao).toLocaleDateString('pt-BR') : 'sem data de término';
    const titulo = comp ? 'Seu plano' : (mostrarRotuloModulo ? `Plano · ${esc(NOMES_MODULO[licenca.modulo] || licenca.modulo)}` : 'Plano atual');

    // Barra de uso na cor da semântica: 100% = perigo, a partir de 80% = atenção.
    const funcsHtml = funcionalidades.length === 0
        ? '<p class="rz-desc">Este plano não tem limite configurado.</p>'
        : funcionalidades.map(f => {
            const pct = f.limite ? Math.min(100, Math.round((f.usado / f.limite) * 100)) : 0;
            const sem = pct >= 100 ? 'rz-bad' : pct >= 80 ? 'rz-warn' : 'rz-ok';
            const unidade = f.cotaTipo === 'bytes' ? ' MB' : '';
            const conta = f.cotaTipo === 'estoque' ? 'em uso' : f.cotaTipo === 'bytes' ? 'de espaço' : 'no mês';
            return `<div class="rz-row rz-uso">
                <div class="rz-tx"><b>${esc(f.rotulo)}</b><span>${f.usado}${unidade} de ${f.limite}${unidade} ${conta}${f.limiteAviso ? ` · aviso a partir de ${f.limiteAviso}` : ''}</span>
                <div class="rz-uso-bar"><i class="${sem}" style="width:${pct}%"></i></div>${f.porPrograma ? `<small class="rz-hint">Por programa: ${esc(f.porPrograma)}</small>` : ''}</div>
            </div>`;
        }).join('');

    const alerta = funcionalidades.filter(f => f.limite && (f.usado / f.limite) >= 0.8).length;
    const plano = `
        <div class="rz-card">
            <div class="rz-card-h"><h3>${titulo}</h3><span class="rz-st ${st.cls}">${esc(st.txt)}</span></div>
            <div class="rz-kv">
                <div><small>Plano</small><b>${esc(nomePlano(licenca.plano_codigo))}${comp && comp.ativos ? ` · até ${comp.ativos} ativos` : ''}</b></div>
                <div><small>Vigência</small><b>${esc(inicio)} até ${esc(fim)}</b></div>
                ${comp && comp.total != null ? `<div><small>Mensalidade</small><b>${esc(brlL(comp.total))} por mês</b></div>` : ''}
            </div>
            ${comp ? `<div style="margin-top:8px">${comp.linhas}</div>` : ''}
            ${licenca.modulo === 'imoveis' ? `<div class="rz-row rz-link" data-rz-renovar="1" style="margin-top:8px"><div class="rz-ic"><svg data-lucide="refresh-cw"></svg></div><div class="rz-tx"><b>Renovar ou ampliar o plano</b><span>Ver ofertas e pagar por Pix</span></div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>` : ''}
            ${comp ? `<div class="rz-row rz-link" data-rz-add-ramo="1"><div class="rz-ic"><svg data-lucide="plus"></svg></div><div class="rz-tx"><b>Adicionar ramo</b><span>Paga só os dias até o vencimento · Pix</span></div><svg data-lucide="chevron-right" class="rz-chev"></svg></div>` : ''}
        </div>`;
    const uso = `
        <div class="rz-card">
            <div class="rz-card-h"><h3>${comp ? 'Uso do plano' : (mostrarRotuloModulo ? `Limites · ${esc(NOMES_MODULO[licenca.modulo] || licenca.modulo)}` : 'Limites do plano')}</h3></div>
            ${comp ? '<p class="rz-desc">Os limites valem para todos os ramos juntos.</p>' : ''}
            ${funcsHtml}
        </div>`;
    return { plano, uso, alerta };
}

// F2.5d-2 — histórico de pagamentos do plano (chip Pagamentos).
const STATUS_PAGAMENTO = {
    confirmado: ['ok', 'Pago'], informado: ['run', 'Em análise'], aguardando_pagamento: ['warn', 'Aguardando'],
    recusado: ['bad', 'Recusado'], cancelado: ['neu', 'Cancelado'], expirado: ['neu', 'Expirado'],
};
async function listarPagamentosLicenca(dbAuth, clienteId) {
    const { data, error } = await dbAuth.rpc('fn_licenca_pagamentos_listar', { p_cliente_id: clienteId });
    if (error) throw error;
    return data || [];
}
function pagamentosHtml(pagamentos) {
    if (!pagamentos.length) return '<div class="rz-card"><p class="rz-desc">Nenhum pagamento ainda.</p></div>';
    const brl = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const dia = (v) => v ? dataLocal(String(v).slice(0, 10)).toLocaleDateString('pt-BR') : '';
    return `<div class="rz-card rz-list"><div class="rz-card-h"><h3>Pagamentos do plano</h3></div>${pagamentos.map(p => {
        const [sem, txt] = STATUS_PAGAMENTO[p.status] || ['neu', p.status ? p.status.charAt(0).toUpperCase() + p.status.slice(1) : '—'];
        const periodo = p.periodo_inicio ? `${dia(p.periodo_inicio)} a ${dia(p.periodo_fim)}` : dia(p.data_contratacao);
        const quando = p.confirmado_em ? 'pago em ' + dia(p.confirmado_em) : p.informado_em ? 'informado em ' + dia(p.informado_em) : '';
        return `<div class="rz-row">
            <div class="rz-ic${sem === 'ok' ? '' : ' rz-neu'}"><svg data-lucide="receipt"></svg></div>
            <div class="rz-tx"><b>${esc(nomePlano(p.plano_codigo).replace(/_/g, ' '))} · ${esc(brl(p.valor))}</b><span>${esc([periodo, quando].filter(Boolean).join(' · '))}</span></div>
            <div class="rz-rt"><span class="rz-st rz-${sem}">${esc(txt)}</span></div>
        </div>`;
    }).join('')}</div>`;
}

const CARD_DUVIDAS = `<div class="rz-card"><div class="rz-card-h"><h3>Dúvidas sobre o plano?</h3></div>${linhaLink({ href: LINK_CONTATOS_RAIZ, icone: 'message-circle', titulo: 'Fale com a Raiz', sub: 'raizpatrimonio.com.br' })}</div>`;

// Ponto de entrada da tela. mountEl = container do host (index.html: #mount-licenca).
// ctx = { dbAuth, clienteId, pessoaId, toast }. Chamar de novo redesenha do zero.
export async function montarAbaLicenca(mountEl, ctx) {
    if (!mountEl) return;
    const { dbAuth, clienteId, pessoaId } = ctx || {};
    const topo = ''; // F2.5d — a ficha abre direto no chip Plano (sem texto de topo)

    mountEl.innerHTML = topo + (typeof window !== 'undefined' && typeof window.rzSkeleton === 'function' ? window.rzSkeleton('cards', 2) : '<p class="rz-desc">Carregando…</p>');

    if (!clienteId || !dbAuth) {
        mountEl.innerHTML = topo + '<div class="rz-card"><p class="rz-desc">Nenhuma empresa carregada.</p></div>';
        return;
    }

    try {
        const licencas = await listarLicencasDoCliente(dbAuth, clienteId);

        if (licencas.length === 0) {
            mountEl.innerHTML = topo + `
                <div class="rz-card"><div class="rz-empty"><div class="rz-ic"><svg data-lucide="badge-check"></svg></div><p>Nenhum plano. Fale com a Raiz.</p></div></div>` + CARD_DUVIDAS;
            if (typeof window !== 'undefined' && window.lucide) window.lucide.createIcons();
            return;
        }

        // v1.13.0 — plano único: licenças de ramo não viram card; entram como linhas do plano core.
        const ramosPlano = ramosDoPlano(licencas);
        const planos = licencas.filter(l => !MODULOS_RAMO[l.modulo]);
        const lista = planos.length ? planos : licencas;
        // Nome do módulo no título só quando há mais de uma licença de plano.
        const mostrarRotuloModulo = lista.length > 1;

        const blocos = await Promise.all(lista.map(async (lic) => {
            const comp = lic.modulo === 'imoveis' ? await composicaoPlano(dbAuth, lic, ramosPlano) : null;
            try {
                const funcs = await buscarFuncionalidadesDoPlano(dbAuth, clienteId, lic);
                return cardLicencaHtml(lic, funcs, mostrarRotuloModulo, comp);
            } catch (err) {
                console.warn('[comum-licenca] Falha ao carregar funcionalidades do módulo', lic.modulo, ':', err.message);
                const b = cardLicencaHtml(lic, [], mostrarRotuloModulo, comp);
                b.uso = '<div class="rz-card"><p class="rz-desc">Não foi possível carregar os limites deste plano agora.</p></div>';
                return b;
            }
        }));
        const alertas = blocos.reduce((s, b) => s + b.alerta, 0);
        // F2.5d-2 — Pagamentos: falha na leitura não derruba a tela (o chip mostra o aviso)
        let pagamentos = null;
        try { pagamentos = await listarPagamentosLicenca(dbAuth, clienteId); }
        catch (err) { console.warn('[comum-licenca] Falha ao ler pagamentos:', err.message); }
        const aguardando = (pagamentos || []).filter(p => p.status === 'aguardando_pagamento').length;

        const principal = escolherLicencaPrincipal(licencas);
        const convite = await htmlContratarConvidar(dbAuth, clienteId, principal);

        // F2.5d — ficha com chips: Plano · Uso (quantidade de limites em 80% ou mais no chip, tom --warning)
        mountEl.innerHTML = `
            <div class="rz-chips" id="lic-chips" role="tablist" aria-label="Licença">
                <button type="button" role="tab" class="rz-chip rz-on" data-lic-chip="plano" aria-selected="true">Plano</button>
                <button type="button" role="tab" class="rz-chip${alertas ? ' rz-warn' : ''}" data-lic-chip="uso" aria-selected="false"${alertas ? ` aria-label="Uso, ${alertas} ${alertas === 1 ? 'limite perto do fim' : 'limites perto do fim'}"` : ''}>Uso${alertas ? ` <span class="rz-n">${alertas}</span>` : ''}</button>
                <button type="button" role="tab" class="rz-chip${aguardando ? ' rz-warn' : ''}" data-lic-chip="pagamentos" aria-selected="false">Pagamentos${aguardando ? ` <span class="rz-n">${aguardando}</span>` : ''}</button>
            </div>
            <div data-lic-pane="plano">${blocos.map(b => b.plano).join('')}${convite}${CARD_DUVIDAS}</div>
            <div data-lic-pane="uso" hidden>${blocos.map(b => b.uso).join('')}</div>
            <div data-lic-pane="pagamentos" hidden>${pagamentos ? pagamentosHtml(pagamentos) : '<div class="rz-card"><p class="rz-desc">Não foi possível carregar os pagamentos agora. Tente de novo em instantes.</p></div>'}</div>`;
        mountEl.querySelector('#lic-chips').addEventListener('click', (ev) => {
            const c = ev.target.closest('[data-lic-chip]'); if (!c) return;
            const k = c.dataset.licChip;
            mountEl.querySelectorAll('[data-lic-chip]').forEach(x => { const on = x === c; x.classList.toggle('rz-on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
            mountEl.querySelectorAll('[data-lic-pane]').forEach(p => { p.hidden = p.dataset.licPane !== k; });
        });
        ligarContratarConvidar(mountEl, { dbAuth, clienteId, pessoaId, licenca: principal, origem: 'licenca' });
        mountEl.querySelectorAll('[data-rz-renovar]').forEach((el) => el.addEventListener('click', async () => {
            try {
                const { abrirRenovacao } = await import('./comum-renovacao.js');
                await abrirRenovacao({ dbAuth, clienteId, toast: ctx.toast });
            } catch (err) {
                console.warn('[comum-licenca] Falha ao abrir renovação:', err.message);
                if (typeof ctx.toast === 'function') ctx.toast('Não foi possível abrir a renovação agora.', 'danger');
            }
        }));
        mountEl.querySelectorAll('[data-rz-add-ramo]').forEach((el) => el.addEventListener('click', async () => {
            try {
                const { conhecer } = await import('./comum-ramos-oferta.js');
                await conhecer({ dbAuth, clienteId, toast: ctx.toast });
            } catch (err) {
                console.warn('[comum-licenca] Falha ao abrir os ramos:', err.message);
                if (typeof ctx.toast === 'function') ctx.toast('Não foi possível abrir os ramos agora.', 'danger');
            }
        }));
        if (typeof window !== 'undefined' && window.lucide) window.lucide.createIcons();

    } catch (err) {
        console.warn('[comum-licenca] Erro ao carregar Licença:', err.message);
        mountEl.innerHTML = topo + '<div class="rz-card"><p class="rz-desc" style="color:var(--danger)">Não foi possível carregar o plano agora. Tente de novo em instantes.</p></div>';
    }
}
