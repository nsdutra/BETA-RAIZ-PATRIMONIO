// =====================================================================
// RAIZ PATRIMÔNIO — js/ativo-interessados.js
// Versão: 1.9.0 · 31/12/2026
// -----------------------------------------------------------------
// v1.9.0 (31/12/2026, sessão 20261231-0815-comercial-lead-ficha, demanda 66aff76c; FICHA_COMERCIAL_LICENCAS_NO_APP v1.6.0 §11 e §12, protótipo
//   4.1.0, de acordo do Nicola 31/12 00:51) — o teste vive no lead: plano, ramos e fim do teste mudam aqui (fn_lead_teste_ajustar) e
//   "Criar empresa" fica ao lado do Link de convite (fn_lead_empresa_criar: em branco ou cópia de massa). A ficha ganha "O que ele contou"
//   (dores do robô e do levantamento do site), Anotações com data e autor (fn_lead_anotar) e o uso em 30 dias. Lead encerrado abre só o
//   resumo completo, sem edição (abrirResumoLead). A ficha abre no lugar da lista: os formulários de cima voltam a ela e ela volta à lista
//   (antes, abrir um formulário pela ficha descartava as duas). Versão anterior: 1.8.0.
//
// v1.8.0 (30/12/2026, sessão 20261228-1233-central-ajuda, demanda 52a1bb14; PLANO_EXECUCAO_I_DAS_TELAS_RAIZ v1.0.0, de acordo do Nicola 30/12 11:57)
// — "O que é cada etapa" abre o painel da Ajuda, com as etapas do cadastro. Versão anterior: 1.7.0.
//
// v1.7.0 (25/11/2026, sessão 20261125-0007-interessados-ficha, demanda 2be7ea1c; PROPOSTA_LINK_CONVITE_INTERESSADO_RAIZ v1.0.0, de
//   acordo do Nicola 25/11 00:25) — "Link de convite" na ficha e no ⋮ do interessado da Venda de licença: ramos (o 1º é o de
//   entrada do teste, fn_interessado_ramos_definir), destino (robô, site Amigos, landing Família) e validade → link e mensagem
//   prontos (fn_lead_convite_gerar), com "Enviar no WhatsApp" e "Copiar"; abre empilhado e volta à ficha. Código de catálogo
//   comercial.lead_link. Publicada junto com a 1.6.0. Versão anterior: 1.6.0
// v1.6.0 (25/11/2026, sessão 20261125-0007-interessados-ficha, demanda 2be7ea1c; de acordo do Nicola 25/11 00:07) — ficha do
//   interessado com Nome e WhatsApp editáveis (gravados no mesmo Salvar; telefone normalizado pelo banco e recusado quando outro
//   contato da empresa já tem o número); "Propor reunião" abre empilhado: fechar ou enviar volta à ficha e à lista de
//   Interessados, em vez de fechar tudo. Versão anterior: 1.5.1
// v1.5.1 (17/11/2026, sessão 20261117-2250-comercial-relatorios, demanda 285a0058; achados do Nicola 17/11 23:11) — o Novo pedido aberto ao mover o interessado para "Pedido" atualiza o card Pedidos do ativo ao salvar (ficava "nenhum ainda" até recarregar o app). Versão anterior: 1.5.0
// v1.5.0 (17/11/2026, sessão 20261117-1700-comercial-r5, demanda 285a0058; FICHA_RECEITA_UNIDADES_GERADORAS v1.12.0 §13.7) — interessado
//   da esteira Venda movido para "Pedido" abre o Novo pedido com o comprador (js/comercial-pedidos.js); "Marcar como perdido" usa a
//   etapa de perda da esteira de cada um (Cancelado na Venda, Perdido na licença, Cancelada na temporada…); cabeçalhos de grupo com o
//   contador à direita (rz-group-t), sem "Pedidos aguardando1" colado. Versão anterior: 1.4.0
// v1.4.0 (17/11/2026, sessão 20261117-1535-comercial-c4, demanda 285a0058; FICHA_RECEITA_UNIDADES_GERADORAS v1.12.0 §13.7 — Nicola
//   16/11 20:12 e 21:31) — "Leads" vira "Interessados" no card, na tela e no ⋮; o card aparece também no ativo com tabela de
//   venda ativa (Raiz Comercial), onde o interessado entra na esteira Venda: Cotação · Pedido · Cancelado (fn_interessado_registrar v3).
//   Versão anterior: 1.3.1
// v1.3.1 (15/11/2026, sessão 20261115-1805-licencas-l2, demanda 954b4cca — ajustes do Nicola, 18:00) — ⋮ dos leads:
//   "Novo interessado" sem o "Pelo WhatsApp" e o formulário aceita só o nome (WhatsApp opcional, como a
//   fn_interessado_registrar já permite); sai "Ver todos" (o chip Todos já faz isso); entram os atalhos de configuração —
//   Dados da empresa (validade dos pedidos e dados do recebedor) e Disponibilidade e reservas de cada uso de agenda do bem.
//   Versão anterior: 1.3.0
// v1.3.0 (15/11/2026, sessão 20261115-1735-licencas-leads, demanda 954b4cca; FICHA_LICENCAS_LEADS_RAIZ v1.3.0 L1 — de acordo
//   do Nicola 15/11 17:34) — o card deixa de listar os interessados corridos: vira o card "Leads" com o RESUMO por etapa
//   (quantidade em cada uma e quantos próximos passos vencem em 7 dias); pedidos de reserva aguardando seguem como linhas.
//   Tocar no resumo abre a tela "Leads e interessados" (sheet): ⋮ padrão no topo (Novo interessado, Ver todos, O que é cada
//   etapa), busca, chips por etapa com contagem, lista agrupada por etapa na largura toda e ⋮ em cada lead (abrir, propor
//   reunião, WhatsApp, marcar como perdido). A lista vem da fn_leads_listar (regra no banco); a ficha do interessado abre
//   por cima (empilhar) e, ao salvar, tela e card se atualizam. Versão anterior: 1.2.0
// v1.2.0 (14/11/2026, sessão 20261114-1910-crm-reuniao-1; FICHA_REUNIAO_LEAD_GOOGLE_MEET_RAIZ v1.0.2) — lead da Raiz (Venda de
//   licença) com WhatsApp ganha "Propor reunião" na ficha: até 3 faixas de dias, duração, prévia dos horários e envio do convite
//   (Edge agenda-google, só master). Preferências, adoção e dores ficam na ficha do Gestão › Leads. Versão anterior: 1.1.0
// v1.1.0 (14/11/2026, sessão 20261114-1710-crm-f3-3; FICHA_LEADS_AJUSTES_RAIZ v1.0.0 A3) — na ficha do interessado, o
//   significado da etapa escolhida (fluxo_etapas.descricao) aparece embaixo dos chips e muda junto com a escolha.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).
export const VERSAO = '1.9.0';

const MODELOS_AGENDA = ['temporada', 'short_stay', 'cowork', 'atendimento'];
const esc = (s) => (typeof rzEsc === 'function' ? rzEsc(s) : String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const toast = (m, t) => (typeof mostrarToast === 'function' ? mostrarToast(m, t) : alert(m));
const icones = () => { if (typeof refrescarIcones === 'function') refrescarIcones(); else if (window.lucide) window.lucide.createIcons(); };
const dm = (x) => new Date(x).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const dmh = (x) => new Date(x).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const dias = (x) => { if (!x) return ''; const n = Math.floor((Date.now() - new Date(x).getTime()) / 864e5); return n <= 0 ? 'hoje' : n === 1 ? 'há 1 dia' : `há ${n} dias`; };
const telVisivel = (t) => { const d = String(t || '').replace(/\D/g, ''); const l = d.startsWith('55') ? d.slice(2) : d; return l.length >= 10 ? `(${l.slice(0, 2)}) ${l.slice(2, -4)}-${l.slice(-4)}` : t || ''; };

let etapasCache = null;
async function etapas() {
    if (etapasCache) return etapasCache;
    const { data } = await dbAuth.from('fluxo_etapas').select('fluxo_codigo, fluxo_nome, etapa_codigo, etapa_nome, ordem, opcional, natureza, prazo_dias, descricao').eq('ativo', true).order('ordem');
    etapasCache = data || [];
    return etapasCache;
}

// v1.3.0 — item da fn_leads_listar no formato que a ficha do interessado já usa
const paraLinha = (it) => ({ ...it, partes: { id: it.parte_id, nome: it.nome, whatsapp: it.whatsapp } });

// a: ativo da ficha; usos: linhas de fn_ativo_usos (para saber se o bem usa agenda)
export async function montarCardInteressados(a, usos = []) {
    const usosCard = document.getElementById('fa-card-usos'); if (!usosCard) return;
    let card = document.getElementById('fa-card-interessados');
    const temAgenda = (usos || []).some(u => !u.repouso && MODELOS_AGENDA.includes(u.modelo));
    let lista = [], pedidos = [], resumo = null;
    try {
        const [r1, r2, cat] = await Promise.all([
            dbAuth.rpc('fn_leads_listar', { p_cliente_id: a.cliente_id || CLIENTE_ID_SUPABASE, p_ativo_id: a.id, p_etapa: 'todos' }), // v1.3.0
            dbAuth.from('processos_contratacao').select('id, interessado_nome, interessado_whatsapp, periodo_inicio, periodo_fim, expira_em, status')
                .eq('ativo_id', a.id).eq('status', 'preenchido').not('periodo_inicio', 'is', null).order('periodo_inicio'),
            etapas(),
        ]);
        if (r1.error) throw r1.error;
        resumo = r1.data || {}; lista = (resumo.itens || []).map(paraLinha); pedidos = (r2.data || []);
    } catch (e) {
        console.warn('[ativo-interessados] leitura:', e?.message || e);
        card?.remove(); return;
    }
    // v1.4.0 — ativo com tabela de venda ativa (Raiz Comercial) também tem card: a esteira é Venda (Cotação · Pedido · Cancelado)
    let temVenda = false;
    if (!temAgenda && !lista.length && !pedidos.length && typeof window.podeUsar === 'function' && window.podeUsar('comercial.precos').ok) {
        try {
            const hoje = new Date().toISOString().slice(0, 10);
            const { data: vs } = await dbAuth.from('vinculos').select('vigencia_ate').eq('origem_tipo', 'catalogo_tabela').eq('papel', 'vende').eq('ativo_id', a.id);
            temVenda = (vs || []).some(v => !v.vigencia_ate || v.vigencia_ate >= hoje);
        } catch (e) { temVenda = false; }
    }
    if (!temAgenda && !temVenda && !lista.length && !pedidos.length) { card?.remove(); return; }
    if (!card) {
        card = document.createElement('div'); card.id = 'fa-card-interessados'; card.className = 'rz-card';
        (document.getElementById('fa-card-calendario') || usosCard).after(card);
    }
    const linhaPedido = (p, k) => `<button type="button" class="rz-row rz-link" data-int-ped="${k}">
            <div class="rz-ic"><i data-lucide="hourglass"></i></div>
            <div class="rz-tx"><b>${esc(p.interessado_nome || 'Pedido de reserva')}</b><span>${dm(p.periodo_inicio)} a ${dm(p.periodo_fim)} · aguardando até ${dmh(p.expira_em)}</span></div>
            <i data-lucide="chevron-right" class="rz-chev"></i></button>`;
    // v1.3.0 — resumo por etapa (sem os vazios); perdidos e concluídos contam, mas por último
    const etapasRes = (resumo.resumo || []).filter(e => e.qtd > 0);
    const sub = [`${resumo.ativos || 0} ${resumo.ativos === 1 ? 'ativo' : 'ativos'}`, resumo.passos_semana ? `${resumo.passos_semana} ${resumo.passos_semana === 1 ? 'passo' : 'passos'} esta semana` : ''].filter(Boolean).join(' · ');
    card.className = 'rz-card';
    card.innerHTML = `<div class="rz-card-h"><h3>Interessados</h3><span class="rz-sub">${esc(sub)}</span><button type="button" class="rz-more" data-int-mais aria-label="Ações dos interessados"><i data-lucide="ellipsis-vertical"></i></button></div>
        ${etapasRes.length ? `<div class="rz-kpis" style="margin:0" role="button" data-int-abrir aria-label="Ver os interessados">${etapasRes.map(e => `<div class="rz-kpi"${['ganho', 'perdido'].includes(e.natureza) ? ' style="opacity:.6"' : ''}><small>${esc(e.nome || 'Sem etapa')}</small><b>${e.qtd}</b></div>`).join('')}</div>`
            : '<p class="rz-desc" style="margin:4px 0 0">Nenhum interessado ainda.</p>'}
        ${pedidos.length ? `<div class="rz-group rz-group-t" style="margin-top:10px"><span>Pedidos aguardando</span><b>${pedidos.length}</b></div><div class="rz-list">${pedidos.map(linhaPedido).join('')}</div>` : ''}`;
    const recarregar = () => montarCardInteressados(a, usos);
    card.querySelector('[data-int-abrir]')?.addEventListener('click', () => abrirTelaLeads(a, recarregar));
    tela.usos = usos; // v1.3.1 — atalhos de configuração do ⋮
    card.querySelector('[data-int-mais]').addEventListener('click', () => acoesTelaLeads(a, recarregar, false, usos));
    card.querySelectorAll('[data-int-ped]').forEach(b => b.addEventListener('click', async () => {
        const p = pedidos[Number(b.dataset.intPed)];
        const m = await import('./agenda-form.js');
        m.abrirDecisaoPedido({ entidade_tipo: 'processo', entidade_id: p.id, titulo: p.interessado_nome || 'Pedido de reserva', inicio_em: p.periodo_inicio, fim_em: p.periodo_fim }, recarregar);
    }));
    icones();
}

function abrirNovoInteressado(a, aoMudar, empilhar = false) {
    abrirSheetForm({ empilhar,
        titulo: 'Novo interessado', sub: a.nome_exibicao, rotuloSalvar: 'Registrar',
        corpo: `<div class="rz-f"><label for="ai-nome">Nome</label><input type="text" id="ai-nome" maxlength="160" placeholder="Como a pessoa se chama"></div>
            <div class="rz-f"><label for="ai-wa">WhatsApp <span class="rz-desc">(opcional)</span></label><input type="tel" id="ai-wa" placeholder="(11) 9…"></div>
            <div class="rz-f" style="margin-bottom:0"><label for="ai-orig">De onde veio</label><input type="text" id="ai-orig" maxlength="60" placeholder="Ex.: indicação, Instagram, placa"></div>`,
        aoSalvar: async () => {
            const nome = (document.getElementById('ai-nome')?.value || '').trim();
            const wa = (document.getElementById('ai-wa')?.value || '').replace(/\D/g, '');
            if (!nome && wa.length < 10) { toast('Informe o nome (ou o WhatsApp com DDD).', 'erro'); return false; } // v1.3.1
            if (wa && wa.length < 10) { toast('O WhatsApp precisa do DDD.', 'erro'); return false; }
            const { data, error } = await dbAuth.rpc('fn_interessado_registrar', { p_cliente_id: a.cliente_id || CLIENTE_ID_SUPABASE, p_ativo_id: a.id, p_whatsapp: wa || null, p_nome: nome || null,
                p_origem: (document.getElementById('ai-orig')?.value || '').trim() || 'manual', p_canal: 'app' });
            if (error) { toast(error.message || 'Não consegui registrar.', 'erro'); return false; }
            toast(data?.novo ? 'Interessado registrado.' : 'Essa pessoa já está nos interessados deste bem.', 'sucesso');
            aoMudar && aoMudar();
            return true;
        },
    });
}

async function abrirFichaInteressado(a, i, aoMudar, voltar = null) {
    if (!i) return;
    const cat = (await etapas()).filter(x => x.fluxo_codigo === i.fluxo_codigo);
    const st = { etapa: i.etapa_codigo };
    const chip = (e) => `<button type="button" class="rz-chip${e.etapa_codigo === st.etapa ? ' rz-on' : ''}" data-ai-et="${e.etapa_codigo}">${esc(e.etapa_nome)}</button>`;
    const nomeAtual = i.partes?.nome ?? i.nome ?? '';
    const waAtual = String(i.partes?.whatsapp ?? i.whatsapp ?? '').replace(/\D/g, '');
    const wa = waAtual;
    const corpo = `
        <div class="rz-f"><label for="ai-f-nome">Nome</label><input type="text" id="ai-f-nome" maxlength="160" value="${esc(nomeAtual)}" placeholder="Como a pessoa se chama"></div>
        <div class="rz-f"><label for="ai-f-wa">WhatsApp</label><input type="tel" inputmode="tel" id="ai-f-wa" value="${esc(waAtual ? telVisivel(waAtual) : '')}" placeholder="(11) 9…"></div>
        ${wa ? `<p class="rz-desc" style="margin:0 0 8px"><a href="https://wa.me/${wa}" target="_blank" rel="noopener">${esc(telVisivel(wa))} · abrir o WhatsApp</a></p>` : ''}
        ${i.fluxo_codigo === 'venda_licenca' ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px">
            ${wa ? '<button type="button" class="rz-btn rz-btn-2 rz-sm" id="ai-propor"><i data-lucide="video"></i> Propor reunião</button>' : ''}
            <button type="button" class="rz-btn rz-btn-2 rz-sm" id="ai-link"><i data-lucide="${linkLiberado().ok ? 'link' : 'lock'}"></i> Link de convite</button>
            ${!i.cliente_lead_id && testeLiberado().ok ? '<button type="button" class="rz-btn rz-btn-2 rz-sm" id="ai-empresa"><i data-lucide="building"></i> Criar empresa</button>' : ''}</div>
        <div id="ai-teste"></div>` : ''}
        ${cat.length ? `<div class="rz-group">Etapa${cat[0] ? ' · ' + esc(cat[0].fluxo_nome) : ''}</div>
        <div class="rz-chips" id="ai-etapas" style="margin:0 0 4px">${cat.filter(e => !e.opcional).map(chip).join('')}</div>
        ${cat.some(e => e.opcional) ? `<div class="rz-chips" style="margin:0 0 4px"><span class="rz-desc" style="align-self:center;margin-right:4px">Opcional:</span>${cat.filter(e => e.opcional).map(chip).join('')}</div>` : ''}
        <p class="rz-desc" id="ai-et-desc" style="margin:0 0 10px">${esc((cat.find(e => e.etapa_codigo === st.etapa) || {}).descricao || '')}</p>`
        : '<p class="rz-desc">Este interessado não está numa esteira (o bem não tem uso de temporada, cowork ou atendimento, nem tabela de venda ativa).</p>'}
        <div class="rz-f"><label for="ai-pp">Próximo passo</label><input type="text" id="ai-pp" maxlength="160" value="${esc(i.proximo_passo || '')}" placeholder="Ex.: mandar proposta"></div>
        <div class="rz-f"><label for="ai-em">Até quando</label><input type="date" id="ai-em" value="${esc(i.proximo_passo_em || '')}"></div>
        <div id="ai-contou"></div>
        <div class="rz-group" style="margin-top:6px">Anotações<span></span></div>
        <div id="ai-notas"></div>
        <div class="rz-f"><label for="ai-nota">Nova anotação</label><textarea id="ai-nota" rows="2" maxlength="1000" placeholder="O que ele disse, o que combinaram"></textarea></div>
        <div class="rz-group" style="margin-top:6px">Comunicações e histórico<span></span></div>
        <div id="ai-com"><p class="rz-desc">Carregando…</p></div>`;
    const sheet = abrirSheetForm({
        titulo: nomeAtual || 'Interessado', sub: a.nome_exibicao, corpo, rotuloSalvar: 'Salvar', aoFechar: voltar,
        aoSalvar: async () => {
            if (!(await salvarContato(a, i, raiz, nomeAtual, waAtual))) return false;
            const nota = raiz.querySelector('#ai-nota');
            if (nota?.value.trim()) {
                const { error: e1 } = await dbAuth.rpc('fn_lead_anotar', { p_papel_id: i.id, p_texto: nota.value, p_canal: 'app' });
                if (e1) { toast(e1.message || 'Não consegui salvar a anotação.', 'erro'); return false; }
                nota.value = ''; // se o resto falhar, o próximo Salvar não repete a anotação
            }
            if (!i.fluxo_codigo) { toast('Salvo.', 'sucesso'); aoMudar && aoMudar(); return true; }
            const pp = (raiz.querySelector('#ai-pp')?.value || '').trim();
            const em = raiz.querySelector('#ai-em')?.value || null;
            const { data, error } = await dbAuth.rpc('fn_interessado_mover', { p_papel_id: i.id, p_etapa: st.etapa !== i.etapa_codigo ? st.etapa : null,
                p_proximo_passo: pp, p_em: pp ? em : null, p_canal: 'app' });
            if (error || !data?.ok) { toast(error?.message || data?.mensagem || 'Não consegui salvar.', 'erro'); return false; }
            toast(data.mudou ? 'Etapa atualizada.' : 'Salvo.', 'sucesso');
            aoMudar && aoMudar();
            // v1.5.0 — virou pedido (esteira Venda): abre o Novo pedido com o comprador
            if (data.mudou && i.fluxo_codigo === 'venda' && st.etapa === 'pedido' && i.parte_id) {
                setTimeout(() => import('./comercial-pedidos.js').then(m => m.abrirNovoPedido(a, { parteId: i.parte_id, aoMudar: () => m.montarCardPedidos(a) })), 150);
            }
            return true;
        },
    });
    const raiz = sheet || document;
    raiz.querySelector('#ai-propor')?.addEventListener('click', () => setTimeout(() => abrirProporReuniao(a, i), 50)); // v1.2.0
    raiz.querySelector('#ai-link')?.addEventListener('click', () => setTimeout(() => abrirLinkConvite(a, i), 50));
    raiz.querySelector('#ai-empresa')?.addEventListener('click', () => setTimeout(() => abrirCriarEmpresa(a, i, recarregar), 50)); // v1.9.0
    const marcarEtapa = (cod) => {
        st.etapa = cod;
        raiz.querySelectorAll('[data-ai-et]').forEach(x => x.classList.toggle('rz-on', x.dataset.aiEt === st.etapa));
        const d = raiz.querySelector('#ai-et-desc'); if (d) d.textContent = (cat.find(e => e.etapa_codigo === st.etapa) || {}).descricao || '';
    };
    raiz.querySelectorAll('[data-ai-et]').forEach(b => b.addEventListener('click', () => marcarEtapa(b.dataset.aiEt)));
    icones();
    // v1.9.0 — tudo que vem do banco é pintado aqui; depois de mudar o teste ou criar a empresa, pinta de novo sem perder o que foi digitado
    async function recarregar(mudou) {
        if (mudou && aoMudar) aoMudar();
        const { data: l, error: eL } = await dbAuth.rpc('fn_lead_ficha', { p_papel_id: i.id });
        if (!raiz.querySelector('#ai-notas')) return;
        if (eL) { raiz.querySelector('#ai-notas').innerHTML = '<p class="rz-desc">Não consegui ler as anotações agora.</p>'; }
        else {
            i.cliente_lead_id = l.empresa_id; i.empresa = l.empresa; i.ramos = l.ramos;
            if (l.empresa_id) raiz.querySelector('#ai-empresa')?.remove();
            if (l.etapa !== i.etapa_codigo) { const seguia = st.etapa === i.etapa_codigo; i.etapa_codigo = l.etapa; if (seguia) marcarEtapa(l.etapa); }
            raiz.querySelector('#ai-notas').innerHTML = notasHtml(l) || '<p class="rz-desc" style="margin:0 0 8px">Nenhuma ainda.</p>';
            const t = raiz.querySelector('#ai-teste');
            if (t && (l.teste || !l.empresa_id)) {
                t.innerHTML = await testeHtml(l);
                t.querySelectorAll('[data-ai-teste]').forEach(b => b.addEventListener('click', () => setTimeout(() => abrirTesteLead(l, () => recarregar(true)), 50)));
            }
        }
        icones();
    }
    recarregar();
    const { data, error } = await dbAuth.rpc('fn_comunicacoes_pessoa', { p_cliente_id: a.cliente_id || CLIENTE_ID_SUPABASE, p_parte_id: i.parte_id, p_whatsapp: null, p_limite: 30 });
    const el = raiz.querySelector('#ai-com'); if (!el) return;
    if (error) { el.innerHTML = '<p class="rz-desc">Não consegui ler as comunicações agora.</p>'; return; }
    const resto = (data || []).filter(c => c.fonte !== 'dor');
    await ramosAtivos();
    const contou = raiz.querySelector('#ai-contou'), dores = contouHtml(data);
    if (contou && dores) contou.innerHTML = `<div class="rz-group" style="margin-top:6px">O que ele contou<span></span></div><div class="rz-card rz-list">${dores}</div>`;
    el.innerHTML = resto.length ? `<div class="rz-list">${resto.map(comHtml).join('')}</div>` : '<p class="rz-desc">Nenhuma comunicação registrada com esse número.</p>';
    icones();
}

// =====================================================================
// v1.9.0 — O teste e o resumo do lead (Venda de licença)
// =====================================================================
const testeLiberado = () => (typeof window.podeUsar === 'function' ? window.podeUsar('comercial.lead_teste') : { ok: true }) || { ok: false };
const PLANOS_TESTE = [['essencial', 'Essencial'], ['plus', 'Plus'], ['patrimonio', 'Patrimônio'], ['Premium', 'Premium']];
const nomePlano = (c) => { const [b, amp] = String(c || '').split('_'); return ((PLANOS_TESTE.find(p => p[0].toLowerCase() === b.toLowerCase()) || [])[1] || c || '') + (amp ? ' Ampliado' : ''); };
const dBR = (d) => (d ? String(d).slice(0, 10).split('-').reverse().join('/') : '');
const diaDe = (x) => new Date(x).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const hojeISO = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
const somaDias = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const linhaRow = (ic, t, s, rt = '') => `<div class="rz-row"><div class="rz-ic"><i data-lucide="${ic}"></i></div><div class="rz-tx"><b>${esc(t)}</b>${s ? `<span>${esc(s)}</span>` : ''}</div>${rt ? `<div class="rz-rt">${rt}</div>` : ''}</div>`;
const IC_FONTE = { robo: 'bot', comunicacao: 'megaphone', app: 'smartphone', esteira: 'route' };
const comHtml = (c) => (c.titulo ? linhaRow(IC_FONTE[c.fonte] || 'message-circle', c.titulo, dmh(c.quando) + (c.texto ? ' · ' + c.texto : ''))
    : linhaRow(IC_FONTE[c.fonte] || 'message-circle', c.texto || c.fonte, dmh(c.quando)));
// o levantamento do site guarda o código do ramo ("imoveis — muito: …"); a tela mostra o nome
const comRamo = (t) => t.split(' | ').map(p => p.replace(/^(\w+) — /, (_, c) => ((ramosCache || []).find(r => r.codigo === c)?.nome || c) + ': ')).join(' | ');
const contouHtml = (lista) => (lista || []).filter(c => c.fonte === 'dor' && c.texto).map(c => linhaRow(c.canal === 'site' ? 'globe' : 'message-circle', comRamo(c.texto), `${c.titulo}, ${diaDe(c.quando)}`)).join('');
function notasHtml(l) {
    const n = [...(l.anotacoes || [])].reverse().map(x => linhaRow('pencil', x.texto, [x.por, diaDe(x.em)].filter(Boolean).join(', ')));
    if (l.obs) n.push(linhaRow('pencil', l.obs, 'Anotação antiga, sem data'));
    return n.length ? `<div class="rz-card rz-list">${n.join('')}</div>` : '';
}
let ramosCache = null;
async function ramosAtivos() {
    if (!ramosCache) { const { data } = await dbAuth.from('ativo_ramos').select('codigo, nome, ordem').eq('status', 'ativo').neq('codigo', 'outros').order('ordem'); if (data?.length) ramosCache = data; }
    return ramosCache || [];
}
const nomesRamos = async (cods) => { const r = await ramosAtivos(); return (cods || []).map(c => r.find(x => x.codigo === c)?.nome || c).join(', '); };
const periodoTeste = (t) => (t.fim ? `${dBR(t.inicio)} a ${dBR(t.fim)}` : `Desde ${dBR(t.inicio)}, sem data de fim`);
function prazoTeste(t) {
    if (t.status !== 'ativo') return ['bad', { suspenso: 'Suspenso', cancelado: 'Cancelado', expirado: 'Expirado' }[t.status] || t.status];
    if (!t.fim) return null;
    const n = Math.round((new Date(t.fim + 'T12:00Z') - new Date(hojeISO() + 'T12:00Z')) / 864e5);
    return n < 0 ? ['bad', 'Vencido'] : n <= 7 ? ['warn', n === 0 ? 'Acaba hoje' : n === 1 ? 'Falta 1 dia' : `Faltam ${n} dias`] : null;
}
const usoHtml = (t) => `<div class="rz-kpis" style="margin:0 0 10px"><div class="rz-kpi"><small>Dias com uso em 30</small><b>${t.uso?.dias ?? 0}</b></div><div class="rz-kpi"><small>Último acesso</small><b>${t.uso?.ultimo ? diaDe(t.uso.ultimo) : 'nunca'}</b></div></div>`;
async function testeHtml(l) {
    const t = l.teste;
    if (!t) return '<div class="rz-group">Teste</div><p class="rz-desc" style="margin:0 0 10px">Sem teste ainda. Crie a empresa ou mande o link de convite.</p>';
    const p = prazoTeste(t), pode = testeLiberado().ok && !['ganho', 'perdido'].includes(l.natureza);
    const lin = (ic, titulo, sub, rt) => `<div class="rz-row${pode ? ' rz-link' : ''}"${pode ? ' role="button" tabindex="0" data-ai-teste' : ''}><div class="rz-ic"><i data-lucide="${ic}"></i></div><div class="rz-tx"><b>${esc(titulo)}</b><span>${esc(sub)}</span></div>${rt}${pode ? '<i data-lucide="chevron-right" class="rz-chev"></i>' : ''}</div>`;
    return `<div class="rz-group">Teste${l.empresa ? ' · ' + esc(l.empresa) : ''}</div><div class="rz-card rz-list" style="margin-bottom:8px">
        ${lin('sliders-horizontal', 'Plano ' + nomePlano(t.plano), await nomesRamos(t.ramos) || 'Sem ramo ligado', '')}
        ${lin('hourglass', periodoTeste(t), t.fim ? (p && p[0] === 'warn' ? p[1] : 'O acesso acompanha esta data') : 'O acesso fica aberto', p && p[0] === 'bad' ? `<div class="rz-rt"><span class="rz-st rz-${p[0]}">${esc(p[1])}</span></div>` : '')}</div>${usoHtml(t)}`;
}

function chipsRamos(raiz, sel, ramos, escolhidos) {
    const pinta = () => {
        raiz.querySelector(sel).innerHTML = ramos.map(r => `<button type="button" class="rz-chip${escolhidos.includes(r.codigo) ? ' rz-on' : ''}" data-ramo="${esc(r.codigo)}">${esc(r.nome)}</button>`).join('');
        raiz.querySelectorAll(sel + ' [data-ramo]').forEach(b => b.addEventListener('click', () => {
            const k = escolhidos.indexOf(b.dataset.ramo);
            if (k >= 0) escolhidos.splice(k, 1); else escolhidos.push(b.dataset.ramo);
            pinta();
        }));
    };
    pinta();
}

// Plano, ramos e fim do teste: vale na hora no acesso do cliente, sem preço e sem contrato.
async function abrirTesteLead(l, aoMudar) {
    const t = l.teste, ramos = await ramosAtivos(), escolhidos = [...(t.ramos || [])];
    const planos = PLANOS_TESTE.some(p => p[0] === t.plano) ? PLANOS_TESTE : [[t.plano, nomePlano(t.plano)], ...PLANOS_TESTE];
    let raiz = document;
    const sheet = abrirSheetForm({
        titulo: 'Teste', sub: l.empresa || l.nome, rotuloSalvar: 'Aplicar', empilhar: true,
        corpo: `<div class="rz-f"><label for="lt-plano">Plano</label><select id="lt-plano">${planos.map(p => `<option value="${esc(p[0])}"${p[0] === t.plano ? ' selected' : ''}>${esc(p[1])}</option>`).join('')}</select></div>
            <div class="rz-group">Ramos</div><div class="rz-chips" id="lt-ramos" style="margin:0 0 10px;padding:0;flex-wrap:wrap"></div>
            <div class="rz-f"><label for="lt-fim">Teste até</label><input type="date" id="lt-fim" min="${hojeISO()}" value="${esc(t.fim || '')}"></div>
            <p class="rz-desc" style="margin:0">Começou em ${dBR(t.inicio)}. Vazio = sem data de fim. Vale agora no acesso do cliente, sem preço e sem contrato.</p>`,
        aoSalvar: async () => {
            if (!escolhidos.length) { toast('Escolha ao menos um ramo.', 'erro'); return false; }
            const campo = raiz.querySelector('#lt-fim');
            if (campo.validity?.badInput) { toast('Complete a data ou deixe vazia.', 'erro'); return false; }
            const { data, error } = await dbAuth.rpc('fn_lead_teste_ajustar', { p_papel_id: l.id, p_plano: raiz.querySelector('#lt-plano').value, p_ramos: escolhidos, p_fim: campo.value || null, p_canal: 'app' });
            if (error) { toast(error.message || 'Não consegui mudar o teste.', 'erro'); return false; }
            toast(data?.mudou ? 'Teste atualizado.' : 'Nada mudou.', data?.mudou ? 'sucesso' : 'info');
            if (data?.mudou && aoMudar) aoMudar();
            return true;
        },
    });
    raiz = sheet || document;
    chipsRamos(raiz, '#lt-ramos', ramos, escolhidos);
    icones();
}

// Cria a empresa do lead, como no Gestão, e começa o teste.
async function abrirCriarEmpresa(a, i, aoMudar) {
    const pode = testeLiberado();
    if (!pode.ok) { toast(pode.motivo || 'Seu perfil não cria empresa.', 'erro'); return; }
    const [ramos, m] = await Promise.all([ramosAtivos(), dbAuth.rpc('fn_lead_massas_listar')]);
    const escolhidos = Array.isArray(i.ramos) && i.ramos.length ? [...i.ramos] : ['imoveis'];
    const nome = i.partes?.nome ?? i.nome ?? '', wa = i.partes?.whatsapp ?? i.whatsapp ?? '';
    let raiz = document, criada = false;
    const sheet = abrirSheetForm({
        titulo: 'Criar empresa', sub: nome, rotuloSalvar: 'Criar empresa', empilhar: true,
        corpo: `<div class="rz-f"><label for="ce-base">Começar com</label><select id="ce-base"><option value="">Empresa em branco</option>${(m.data || []).map(x => `<option value="${esc(x.id + '|' + x.ramo)}">${esc(x.nome)}</option>`).join('')}</select></div>
            <div class="rz-f"><label for="ce-nome">Nome da empresa</label><input type="text" id="ce-nome" maxlength="120" value="${esc(i.empresa || '')}"></div>
            <div class="rz-f"><label for="ce-resp">Responsável</label><input type="text" id="ce-resp" maxlength="120" value="${esc(nome)}"></div>
            <div id="ce-branco"><div class="rz-f"><label for="ce-wa">WhatsApp <span class="rz-desc">(opcional)</span></label><input type="tel" inputmode="tel" id="ce-wa" maxlength="20" value="${esc(wa ? telVisivel(wa) : '')}"></div>
            <div class="rz-f"><label for="ce-mail">E-mail <span class="rz-desc">(opcional)</span></label><input type="email" id="ce-mail" maxlength="120"></div>
            <div class="rz-group">Ramos</div><div class="rz-chips" id="ce-ramos" style="margin:0 0 10px;padding:0;flex-wrap:wrap"></div>
            <div class="rz-f"><label for="ce-plano">Plano</label><select id="ce-plano">${PLANOS_TESTE.map(p => `<option value="${p[0]}"${p[0] === 'plus' ? ' selected' : ''}>${p[1]}</option>`).join('')}</select></div></div>
            <p class="rz-desc hidden" id="ce-massa" style="margin:0 0 10px">Vai com o plano Premium e os ramos da massa, sem contato de ninguém. Fica marcada como empresa de teste.</p>
            <div class="rz-f"><label for="ce-fim">Teste até</label><input type="date" id="ce-fim" min="${somaDias(hojeISO(), 1)}" value="${somaDias(hojeISO(), 30)}"></div>
            <p class="rz-desc" style="margin:0">Vazio = sem data de fim. O teste começa hoje, sem contrato.</p>`,
        aoSalvar: async () => {
            if (criada) return true; // a empresa já existe: tocar de novo só fecha
            const v = (id) => (raiz.querySelector(id)?.value || '').trim(), base = v('#ce-base');
            if (!v('#ce-nome')) { toast('Informe o nome da empresa.', 'erro'); return false; }
            if (!v('#ce-resp')) { toast('Informe o responsável.', 'erro'); return false; }
            if (raiz.querySelector('#ce-fim').validity?.badInput) { toast('Complete a data ou deixe vazia.', 'erro'); return false; }
            const fone = v('#ce-wa').replace(/\D/g, '');
            if (!base && fone && fone.length < 10) { toast('O WhatsApp precisa do DDD.', 'erro'); return false; }
            if (!base && !escolhidos.length) { toast('Escolha ao menos um ramo.', 'erro'); return false; }
            const [matriz, ramo] = base.split('|');
            const { data, error } = await dbAuth.rpc('fn_lead_empresa_criar', { p_papel_id: i.id, p_nome: v('#ce-nome'), p_responsavel: v('#ce-resp'), p_fim: v('#ce-fim') || null,
                ...(base ? { p_matriz: matriz, p_ramo: ramo } : { p_plano: v('#ce-plano'), p_ramos: escolhidos, p_whatsapp: v('#ce-wa') || null, p_email: v('#ce-mail') || null }), p_canal: 'app' });
            if (error || !data?.ok) { toast(error?.message || 'Não consegui criar a empresa.', 'erro'); return false; }
            criada = true;
            let falhas = 0;
            for (const x of data.arquivos || []) { const { error: e } = await dbAuth.storage.from(x.bucket).copy(x.de, x.para); if (e) falhas += 1; }
            toast(falhas ? `Empresa criada. ${falhas} arquivo(s) da massa não foram copiados.` : 'Empresa criada. O teste começou.', falhas ? 'erro' : 'sucesso');
            if (aoMudar) aoMudar(true);
            return true;
        },
    });
    raiz = sheet || document;
    chipsRamos(raiz, '#ce-ramos', ramos, escolhidos);
    raiz.querySelector('#ce-base').addEventListener('change', (ev) => { const c = !!ev.target.value; raiz.querySelector('#ce-branco').classList.toggle('hidden', c); raiz.querySelector('#ce-massa').classList.toggle('hidden', !c); });
    icones();
}

// Resumo completo do lead, só leitura. Pela lista mostra o contrato que nasceu dele; pelo contrato (semContrato), não.
export async function abrirResumoLead(clienteId, papelId, { voltar = null, semContrato = false } = {}) {
    const topo = (t, s) => `<div class="rz-sh-h"><div style="flex:1;min-width:0"><h3>${esc(t)}</h3><span class="rz-sub">${esc(s)}</span></div><button type="button" class="rz-x" onclick="fecharSheet()" aria-label="Fechar"><i data-lucide="x"></i></button></div>`;
    const abrir = (html) => abrirSheet(html, { classe: 'rz-cheio', aoFechar: voltar });
    const sheet = abrir(topo('Interessado', 'Carregando') + `<div class="rz-sh-b" data-rl>${typeof rzSk === 'function' ? rzSk('linhas', 6) : ''}</div>`);
    const alvo = sheet.querySelector('[data-rl]');
    const { data: l, error } = await dbAuth.rpc('fn_lead_ficha', { p_papel_id: papelId });
    if (!alvo.isConnected) return;
    if (error) { alvo.innerHTML = '<p class="rz-desc">Não consegui ler este interessado agora.</p>'; return; }
    const { data: com } = await dbAuth.rpc('fn_comunicacoes_pessoa', { p_cliente_id: clienteId, p_parte_id: l.parte_id, p_whatsapp: null, p_limite: 100 });
    const kv = (k, v, largo) => (v ? `<div${largo ? ' class="rz-full"' : ''}><small>${esc(k)}</small><b>${esc(v)}</b></div>` : '');
    const card = (t, x) => (x ? `<div class="rz-card"><div class="rz-card-h"><h3>${esc(t)}</h3></div>${x}</div>` : '');
    const lista = (x) => (x ? `<div class="rz-list">${x}</div>` : '');
    const f = l.ao_fechar, t = l.teste, ganho = l.natureza === 'ganho';
    const ramosTxt = await nomesRamos(l.ramos.length ? l.ramos : t?.ramos);
    if (!alvo.isConnected) return;
    const fora = (com || []).filter(c => !['dor', 'esteira'].includes(c.fonte)), hist = (com || []).filter(c => c.fonte === 'esteira');
    sheet.querySelector('.rz-sh-h h3').textContent = l.nome || 'Interessado';
    sheet.querySelector('.rz-sh-h .rz-sub').textContent = `${l.etapa_nome || 'Sem etapa'} · Lead de ${diaDe(l.desde)}${['ganho', 'perdido'].includes(l.natureza) && l.etapa_desde ? ' a ' + diaDe(l.etapa_desde) : ''}`;
    alvo.innerHTML = `
        ${l.contrato && !semContrato ? card('Contrato', `<div class="rz-list"><button type="button" class="rz-row rz-link" data-rl-ct><div class="rz-ic"><i data-lucide="file-text"></i></div><div class="rz-tx"><b>${esc(l.contrato.titulo)}</b><span>${esc(l.contrato.sub || '')}</span></div><i data-lucide="chevron-right" class="rz-chev"></i></button></div>`) : ''}
        ${card('Contato', `<div class="rz-kv">${kv('Empresa', l.empresa)}${kv('WhatsApp', l.whatsapp ? telVisivel(l.whatsapp) : '')}${kv('E-mail', l.email, true)}${kv('Veio de', l.origem)}${kv('Interessado desde', diaDe(l.desde))}${kv('Ramos', ramosTxt, true)}</div>`)}
        ${card('O que ele contou', lista(contouHtml(com)))}
        ${card('Anotações', notasHtml(l).replace('rz-card rz-list', 'rz-list'))}
        ${ganho && f ? card('Ao fechar', `<div class="rz-kv">${kv('Plano', nomePlano(f.plano))}${kv('Situação', f.situacao ? f.situacao[0].toUpperCase() + f.situacao.slice(1) : '')}${kv('Contrato desde', dBR(f.inicio))}</div>`) : ''}
        ${!ganho && t ? card('Teste', `<div class="rz-kv">${kv('Período', periodoTeste(t), true)}${kv('Plano', nomePlano(t.plano))}${kv('Dias com uso em 30', String(t.uso?.dias ?? 0))}${kv('Último acesso', t.uso?.ultimo ? diaDe(t.uso.ultimo) : 'nunca')}</div>`) : ''}
        ${t?.mais_usado?.length ? card('O que mais usou', `<p class="rz-desc" style="margin:0">${esc(t.mais_usado.join(', '))}</p>`) : ''}
        ${card('Comunicações', lista(fora.map(comHtml).join('')))}
        ${card('Histórico', lista(hist.map(comHtml).join('') + linhaRow('user-plus', 'Entrou como interessado', diaDe(l.desde))))}`;
    alvo.querySelector('[data-rl-ct]')?.addEventListener('click', () => { sheet._aoFechar = null; fecharSheet(); window.abrirFichaContrato?.(l.contrato.id); });
    icones();
}

// =====================================================================
// v1.3.0 — Tela "Leads e interessados" (sheet que abre cheio): ⋮ padrão no topo, busca, chips por etapa, grupos e ⋮ por lead.
// =====================================================================
const tela = { etapa: null, busca: '', usos: [] };
const MODELOS_AGENDA_CFG = ['temporada', 'short_stay', 'cowork', 'atendimento']; // iguais a ativo-disponibilidade.js
function acoesTelaLeads(a, aoMudar, empilhar = true, usos = tela.usos || []) {
    const agenda = (usos || []).filter(u => !u.repouso && MODELOS_AGENDA_CFG.includes(u.modelo) && u.uso_id);
    const config = [
        ...agenda.map(u => ({ icone: 'calendar-cog', titulo: 'Disponibilidade e reservas', sub: u.nome || u.modelo, codigo: 'ativo.disponibilidade',
            aoTocar: () => import('./ativo-disponibilidade.js').then(m => m.abrirDisponibilidadeUso({ usoId: u.uso_id, modelo: u.modelo, nomeUso: u.nome, nomeBem: a.nome_exibicao })) })),
        { icone: 'building', titulo: 'Dados da empresa', sub: 'Validade dos pedidos e dados do recebedor', aoTocar: () => { fecharSheet(); if (typeof switchTab === 'function') switchTab('tab-minha-empresa'); } },
    ];
    abrirSheetAcoes({ titulo: 'Interessados', sub: a.nome_exibicao, empilhar, grupos: [
        { titulo: 'Interessados', acoes: [
            { icone: 'user-plus', titulo: 'Novo interessado', sub: 'Só o nome já basta', aoTocar: () => setTimeout(() => abrirNovoInteressado(a, aoMudar, empilhar), 50) },
            { icone: 'info', titulo: 'O que é cada etapa', aoTocar: () => setTimeout(() => explicarEtapas(), 50) } ] },
        { titulo: 'Configurações', acoes: config },
    ] });
}
async function explicarEtapas() {
    const cat = (await etapas()).filter(e => e.fluxo_codigo === 'venda_licenca' || !e.fluxo_codigo);
    const lista = cat.length ? cat : await etapas();
    rzAjuda('explicar', 'faq.i_21', { extra: lista.map(e => [e.etapa_nome + (e.opcional ? ' (opcional)' : ''), e.descricao || '']) });
}
export async function abrirTelaLeads(a, aoMudarCard) {
    const sheet = abrirSheet(`<div class="rz-sh-h"><div style="flex:1;min-width:0"><h3>Interessados</h3><span class="rz-sub">${esc(a.nome_exibicao || '')}</span></div>
        <button type="button" class="rz-more" data-tl-mais aria-label="Ações"><i data-lucide="ellipsis-vertical"></i></button>
        <button type="button" class="rz-x" onclick="fecharSheet()" aria-label="Fechar"><i data-lucide="x"></i></button></div>
        <div class="rz-sh-b"><div class="rz-f" style="margin-bottom:8px"><input type="search" data-tl-busca placeholder="Buscar nome ou empresa" value="${esc(tela.busca)}" aria-label="Buscar interessado"></div>
        <div class="rz-chips" data-tl-chips></div><div data-tl-lista>${typeof rzSk === 'function' ? rzSk('linhas', 4) : ''}</div></div>`);
    const aoMudar = () => { carregar(); aoMudarCard && aoMudarCard(); };
    // v1.9.0 — a ficha entra no lugar da lista e, ao fechar, a lista volta (com a busca e a etapa de antes)
    const voltar = () => abrirTelaLeads(a, aoMudarCard);
    const abrirLead = (i) => (encerrado(i) ? abrirResumoLead(a.cliente_id || CLIENTE_ID_SUPABASE, i.id, { voltar }) : abrirFichaInteressado(a, i, aoMudarCard, voltar));
    sheet.querySelector('[data-tl-mais]').addEventListener('click', () => acoesTelaLeads(a, aoMudar, true));
    let espera = null;
    sheet.querySelector('[data-tl-busca]').addEventListener('input', (ev) => { tela.busca = ev.target.value; clearTimeout(espera); espera = setTimeout(carregar, 250); });
    async function carregar() {
        const { data, error } = await dbAuth.rpc('fn_leads_listar', { p_cliente_id: a.cliente_id || CLIENTE_ID_SUPABASE, p_ativo_id: a.id, p_etapa: tela.etapa, p_busca: tela.busca || null });
        const el = sheet.querySelector('[data-tl-lista]'); if (!el) return;
        if (error) { el.innerHTML = '<p class="rz-desc">Não consegui ler os interessados agora.</p>'; return; }
        const res = (data?.resumo || []).filter(e => e.qtd > 0);
        const chip = (cod, rot, n) => `<button type="button" class="rz-chip${tela.etapa === cod ? ' rz-on' : ''}" data-tl-et="${cod ?? ''}">${esc(rot)} <span class="rz-n">${n}</span></button>`;
        sheet.querySelector('[data-tl-chips]').innerHTML = chip(null, 'Ativos', data?.ativos || 0) + res.map(e => chip(e.etapa, e.nome || 'Sem etapa', e.qtd)).join('') + chip('todos', 'Todos', data?.total || 0);
        sheet.querySelectorAll('[data-tl-et]').forEach(b => b.addEventListener('click', () => { tela.etapa = b.dataset.tlEt || null; carregar(); }));
        const itens = (data?.itens || []).map(paraLinha);
        const grupos = [];
        itens.forEach(i => { let g = grupos.find(x => x.cod === i.etapa_codigo); if (!g) grupos.push(g = { cod: i.etapa_codigo, nome: i.etapa_nome || 'Sem etapa', itens: [] }); g.itens.push(i); });
        el.innerHTML = grupos.length ? grupos.map(g => `<div class="rz-group rz-group-t"><span>${esc(g.nome)}</span><b>${g.itens.length}</b></div><div class="rz-card rz-list">${g.itens.map(i => {
            const sub = [i.empresa, i.proximo_passo ? `→ ${i.proximo_passo}${i.proximo_passo_em ? ' (' + dm(i.proximo_passo_em + 'T12:00') + ')' : ''}` : (i.etapa_desde ? `Na etapa ${dias(i.etapa_desde)}` : '')].filter(Boolean).join(' · ');
            return `<div class="rz-row rz-link" role="button" tabindex="0" data-tl-id="${i.id}">
                <div class="rz-ic"><i data-lucide="${i.etapa_codigo === 'em_teste' ? 'badge-check' : 'user-round'}"></i></div>
                <div class="rz-tx"><b>${esc(i.nome || 'Interessado')}</b><span>${esc(sub || 'Sem próximo passo')}</span></div>
                ${i.passo_semana ? '<div class="rz-rt"><span class="rz-st rz-warn">Esta semana</span></div>' : ''}
                <button type="button" class="rz-more" data-tl-acoes="${i.id}" aria-label="Ações do interessado"><i data-lucide="ellipsis-vertical"></i></button></div>`;
        }).join('')}</div>`).join('') : '<p class="rz-desc">Nenhum interessado com esse filtro.</p>';
        const achar = (id) => itens.find(x => x.id === id);
        el.querySelectorAll('[data-tl-id]').forEach(r => r.addEventListener('click', (ev) => {
            if (ev.target.closest('[data-tl-acoes]')) return;
            abrirLead(achar(r.dataset.tlId));
        }));
        el.querySelectorAll('[data-tl-acoes]').forEach(b => b.addEventListener('click', (ev) => { ev.stopPropagation(); acoesLead(a, achar(b.dataset.tlAcoes), aoMudar, voltar); }));
        icones();
    }
    icones();
    await carregar();
}
const encerrado = (i) => i?.fluxo_codigo === 'venda_licenca' && ['ganho', 'perdido'].includes(i.natureza);
function acoesLead(a, i, aoMudar, voltar) {
    if (!i) return;
    const wa = String(i.whatsapp || '').replace(/\D/g, '');
    const acoes = [
        { icone: 'pencil', titulo: 'Etapa e próximo passo', sub: i.etapa_nome || '', aoTocar: () => setTimeout(() => abrirFichaInteressado(a, i, aoMudar, voltar), 50) },
        ...(wa && i.fluxo_codigo === 'venda_licenca' ? [{ icone: 'video', titulo: 'Propor reunião', sub: 'Até 3 faixas, link próprio', aoTocar: () => setTimeout(() => abrirProporReuniao(a, i), 50) }] : []),
        ...(i.fluxo_codigo === 'venda_licenca' ? [{ icone: linkLiberado().ok ? 'link' : 'lock', titulo: 'Link de convite', sub: 'Ramos, destino e mensagem prontos', aoTocar: () => setTimeout(() => abrirLinkConvite(a, i), 50) }] : []),
        ...(i.fluxo_codigo === 'venda_licenca' && !i.cliente_lead_id && !encerrado(i) && testeLiberado().ok ? [{ icone: 'building', titulo: 'Criar empresa', sub: 'Em branco ou cópia de massa, já em teste', aoTocar: () => setTimeout(() => abrirCriarEmpresa(a, i, aoMudar), 50) }] : []),
        ...(wa ? [{ icone: 'message-circle', titulo: 'Abrir o WhatsApp', sub: telVisivel(wa), aoTocar: () => window.open('https://wa.me/' + wa, '_blank', 'noopener') }] : []),
        ...(i.natureza !== 'perdido' && i.fluxo_codigo ? [{ icone: 'circle-x', tipo: 'bad', titulo: i.fluxo_codigo === 'venda' ? 'Marcar como cancelado' : 'Marcar como perdido', aoTocar: async () => {
            const perda = (await etapas()).find(e => e.fluxo_codigo === i.fluxo_codigo && e.natureza === 'perdido'); // v1.5.0 — etapa de perda da esteira
            const { data, error } = await dbAuth.rpc('fn_interessado_mover', { p_papel_id: i.id, p_etapa: perda?.etapa_codigo || 'perdido', p_proximo_passo: null, p_em: null, p_canal: 'app' });
            if (error || !data?.ok) { toast(error?.message || data?.mensagem || 'Não consegui mudar a etapa.', 'erro'); return; }
            toast(`Marcado como ${(perda?.etapa_nome || 'perdido').toLowerCase()}.`, 'sucesso'); aoMudar && aoMudar();
        } }] : []),
    ];
    abrirSheetAcoes({ titulo: i.nome || 'Interessado', sub: [i.etapa_nome, i.empresa].filter(Boolean).join(' · '), acoes, empilhar: true });
}

// Nome e WhatsApp do interessado (a parte). O número passa pela fn_normalizar_telefone, a mesma do robô e do registro, e a
// chave DDD + 8 últimos dígitos é a da fn_interessado_registrar: com outro contato já usando o número, recusa em vez de
// duplicar a pessoa. Grava direto em partes, como a tela de Partes (RLS de escrita por perfil).
async function salvarContato(a, i, raiz, nomeAtual, waAtual) {
    const nome = (raiz.querySelector('#ai-f-nome')?.value || '').trim();
    const waTxt = (raiz.querySelector('#ai-f-wa')?.value || '').replace(/\D/g, '');
    if (!nome) { toast('Informe o nome.', 'erro'); return false; }
    if (waTxt && waTxt.length < 10) { toast('O WhatsApp precisa do DDD.', 'erro'); return false; }
    let tel = null;
    if (waTxt) {
        const { data, error } = await dbAuth.rpc('fn_normalizar_telefone', { numero: waTxt });
        if (error || !data || String(data).length < 12) { toast('Não reconheci esse WhatsApp. Confira o DDD.', 'erro'); return false; }
        tel = String(data);
    }
    if (nome === nomeAtual && (tel || '') === waAtual) return true;
    if (!i.parte_id) { toast('Não achei o cadastro desta pessoa.', 'erro'); return false; }
    if (tel && tel !== waAtual) {
        const chave = (t) => { const d = String(t || '').replace(/\D/g, ''); return d.length >= 12 ? d.slice(2, 4) + d.slice(-8) : ''; };
        const { data: outros } = await dbAuth.from('partes').select('id, nome, whatsapp')
            .eq('cliente_id', a.cliente_id || CLIENTE_ID_SUPABASE).neq('id', i.parte_id).like('whatsapp', '%' + tel.slice(-8));
        const dono = (outros || []).find(p => chave(p.whatsapp) === chave(tel));
        if (dono) { toast(`Esse WhatsApp já é de ${dono.nome || 'outro contato'}.`, 'erro'); return false; }
    }
    const { error } = await dbAuth.from('partes').update({ nome, whatsapp: tel }).eq('id', i.parte_id);
    if (error) { toast(error.message || 'Não consegui salvar o contato.', 'erro'); return false; }
    if (i.partes) { i.partes.nome = nome; i.partes.whatsapp = tel; }
    i.nome = nome; i.whatsapp = tel;
    return true;
}

// Link de convite do lead (dem 2be7ea1c). Os destinos são os tipos de convite que o banco aceita; o endereço de cada um sai
// pronto da fn_lead_convite_gerar, que também devolve o mesmo link quando o lead já tem um válido para o destino.
const DESTINOS_LINK = [
    { cod: 'robo', nome: 'Robô no WhatsApp' },
    { cod: 'amigo', nome: 'Site Amigos' },
    { cod: 'familia', nome: 'Landing Família', ramo: 'familia' },
];
const linkLiberado = () => (typeof window.podeUsar === 'function' ? window.podeUsar('comercial.lead_link') : { ok: true }) || { ok: false };
async function abrirLinkConvite(a, i) {
    const pode = linkLiberado();
    if (!pode.ok) { toast(pode.motivo || 'Seu perfil não gera link de convite.', 'erro'); return; }
    const { data: cat } = await dbAuth.from('ativo_ramos').select('codigo, nome, ordem').eq('status', 'ativo').neq('codigo', 'outros').order('ordem');
    const st = { ramos: [...(Array.isArray(i.ramos) ? i.ramos : (i.dados_origem?.ramos || []))], destino: 'robo' };
    const nome = i.partes?.nome || i.nome || 'Interessado';
    let raiz = document;
    const desenhar = () => {
        raiz.querySelector('#lc-ramos').innerHTML = (cat || []).map(r => {
            const n = st.ramos.indexOf(r.codigo);
            return `<button type="button" class="rz-chip${n >= 0 ? ' rz-on' : ''}" data-lc-ramo="${esc(r.codigo)}">${n >= 0 && st.ramos.length > 1 ? (n + 1) + 'º ' : ''}${esc(r.nome)}</button>`;
        }).join('');
        const dests = DESTINOS_LINK.filter(d => !d.ramo || st.ramos.includes(d.ramo));
        if (!dests.some(d => d.cod === st.destino)) st.destino = 'robo';
        raiz.querySelector('#lc-dest').innerHTML = dests.map(d => `<button type="button" class="rz-chip${d.cod === st.destino ? ' rz-on' : ''}" data-lc-dest="${d.cod}">${esc(d.nome)}</button>`).join('');
        raiz.querySelectorAll('[data-lc-ramo]').forEach(b => b.addEventListener('click', () => {
            const c = b.dataset.lcRamo; const k = st.ramos.indexOf(c);
            if (k >= 0) st.ramos.splice(k, 1); else st.ramos.push(c);
            desenhar();
        }));
        raiz.querySelectorAll('[data-lc-dest]').forEach(b => b.addEventListener('click', () => { st.destino = b.dataset.lcDest; desenhar(); }));
    };
    const sheet = abrirSheetForm({
        titulo: 'Link de convite', sub: nome, rotuloSalvar: 'Gerar link', empilhar: true, // fechar volta à ficha
        corpo: `<div class="rz-group">Ramos</div><div class="rz-chips" id="lc-ramos" style="margin:0 0 4px"></div>
            <p class="rz-desc" style="margin:0 0 10px">O primeiro escolhido é o ramo de entrada do teste.</p>
            <div class="rz-group">Destino</div><div class="rz-chips" id="lc-dest" style="margin:0 0 10px"></div>
            <div class="rz-f"><label for="lc-dias">Validade (dias)</label><input type="number" id="lc-dias" min="1" max="365" value="60" inputmode="numeric"></div>
            <div id="lc-res"></div>`,
        aoSalvar: async () => {
            if (!st.ramos.length) { toast('Escolha ao menos um ramo.', 'erro'); return false; }
            const r1 = await dbAuth.rpc('fn_interessado_ramos_definir', { p_papel_id: i.id, p_ramos: st.ramos, p_canal: 'app' });
            if (r1.error) { toast(r1.error.message || 'Não consegui gravar os ramos.', 'erro'); return false; }
            i.ramos = [...st.ramos];
            const dias = Math.min(365, Math.max(1, Number(raiz.querySelector('#lc-dias')?.value) || 60));
            const { data, error } = await dbAuth.rpc('fn_lead_convite_gerar', { p_papel_id: i.id, p_destino: st.destino, p_dias_validade: dias });
            if (error || !data?.ok) { toast(error?.message || 'Não consegui gerar o link.', 'erro'); return false; }
            const wa = String(i.partes?.whatsapp ?? i.whatsapp ?? '').replace(/\D/g, '');
            const primeiro = nome.trim().split(/\s+/)[0];
            const el = raiz.querySelector('#lc-res');
            el.innerHTML = `<div class="rz-group" style="margin-top:6px">Link pronto</div>
                <p class="rz-desc" style="margin:0 0 6px;word-break:break-all">${esc(data.url)}</p>
                <p class="rz-desc" style="margin:0 0 10px">Mensagem: “${esc(data.texto_whatsapp)}”</p>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${wa ? `<a class="rz-btn rz-sm" href="https://wa.me/${wa}?text=${encodeURIComponent(data.texto_whatsapp)}" target="_blank" rel="noopener"><i data-lucide="send"></i> Enviar no WhatsApp de ${esc(primeiro)}</a>` : ''}
                <button type="button" class="rz-btn rz-btn-2 rz-sm" id="lc-copiar"><i data-lucide="copy"></i> Copiar</button></div>
                ${wa ? '' : '<p class="rz-desc" style="margin:8px 0 0">Sem WhatsApp no cadastro: copie e envie por onde preferir.</p>'}`;
            el.querySelector('#lc-copiar')?.addEventListener('click', async () => {
                try { await navigator.clipboard.writeText(data.texto_whatsapp); toast('Mensagem copiada.', 'sucesso'); }
                catch (_) { toast('Não consegui copiar — segure no link para copiar.', 'erro'); }
            });
            icones();
            toast('Link pronto.', 'sucesso');
            return false; // fica aberta para enviar ou copiar
        },
    });
    raiz = sheet || document;
    desenhar();
    icones();
}

// v1.2.0 — Propor reunião (lead da Raiz): faixas de dias + duração → prévia → convite pelo WhatsApp (Edge agenda-google)
async function edgeAgenda(body) {
    const { data, error } = await dbAuth.functions.invoke('agenda-google', { body });
    if (error) { let m = error.message; try { const j = await error.context.json(); m = j.mensagem || m; } catch (_) { /* sem corpo */ } return { ok: false, mensagem: m }; }
    return data || { ok: false, mensagem: 'Sem resposta.' };
}
function abrirProporReuniao(a, i) {
    const faixa = (k) => `<div class="grid grid-cols-2 gap-2"><div class="rz-f"><label>Faixa ${k} · de</label><input type="date" id="pr-de${k}"></div><div class="rz-f"><label>até</label><input type="date" id="pr-ate${k}"></div></div>`;
    let raiz = document;
    const ler = () => ({
        faixas: [1, 2, 3].map(k => ({ de: raiz.querySelector('#pr-de' + k)?.value, ate: raiz.querySelector('#pr-ate' + k)?.value || raiz.querySelector('#pr-de' + k)?.value })).filter(f => f.de),
        duracao: Number(raiz.querySelector('#pr-du')?.value || 30),
    });
    const sheet = abrirSheetForm({
        titulo: 'Propor reunião', sub: i.partes?.nome || i.nome || '', rotuloSalvar: 'Enviar convite', empilhar: true, // fechar volta à ficha
        corpo: `<p class="rz-desc" style="margin:0 0 8px">Até 3 faixas de dias (sem faixa: próximos 5 dias úteis). Os horários respeitam sua agenda, o Google da Raiz e as preferências do interessado.</p>
            ${faixa(1)}${faixa(2)}${faixa(3)}
            <div class="rz-f"><label>Duração</label><select id="pr-du"><option value="30">30 min</option><option value="60">1 hora</option></select></div>
            <button type="button" class="rz-btn rz-btn-2 rz-sm" id="pr-ver">Ver horários</button>
            <div id="pr-res" class="rz-desc" style="margin-top:8px"></div>`,
        aoSalvar: async () => {
            const r = await edgeAgenda({ acao: 'propor', papel_id: i.id, ...ler() });
            toast(r.mensagem || (r.ok ? 'Convite enviado.' : 'Não deu certo.'), r.ok ? 'sucesso' : 'erro');
            return !!r.ok;
        },
    });
    raiz = sheet || document;
    raiz.querySelector('#pr-ver')?.addEventListener('click', async () => {
        const el = raiz.querySelector('#pr-res'); if (el) el.textContent = 'Calculando…';
        const r = await edgeAgenda({ acao: 'previa', papel_id: i.id, ...ler() });
        if (el) el.textContent = r.ok ? ((r.horarios_txt || []).length ? `${r.horarios_txt.length} horário(s): ${r.horarios_txt.join(' · ')}` : 'Nenhum horário livre com essas faixas e preferências.') : (r.mensagem || 'Não deu certo.');
    });
}
