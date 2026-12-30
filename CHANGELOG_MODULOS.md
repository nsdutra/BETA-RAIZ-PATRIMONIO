# Changelog — módulos do Raiz Patrimônio (`js/`)

Histórico completo de versões dos módulos, movido automaticamente pelo `gerar_versoes.py` (regra VER-06): o cabeçalho de cada módulo mantém só as 5 versões mais recentes; na entrega, as mais antigas rolam pra cá (mais recente primeiro, uma seção por arquivo). Não editar à mão — escreva o changelog no header do módulo, como sempre.

---

## `js/agenda.js`

// Versão anterior: 1.18.0
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.18.0) (14/11/2026, sessão 20261114-1045-crm-f2b-2, demanda 09277cba; PLANO_EXECUCAO_CRM_F2B_A_F4 v1.0.1,
// entrega 2) — ⋮ da Agenda ganha "Reserva ou reunião com hora" (js/agenda-form.js: formulário único com aviso de conflito);
// tocar num pedido aguardando (reunião tracejada ou pré-reserva) abre Aprovar · Outra data · Recusar. Versão anterior: 1.17.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.17.0 … v1.17.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// -----------------------------------------------------------------
// NOVIDADES (Beta v1.17.0) (13/11/2026, sessão 20261113-1910-reajuste-desde; Nicola 13/11 19:06: "Retire a opção de movimentar
// os meses e semanas com dedo. Está atrapalhando rolar os compromissos.") — sai o arrastar do Mês e da Semana e o touch-action
// que travava a rolagem por cima do calendário; troca só pelas setas. Exporta linhaCompromissoHtml e abrirCompromissoAgenda para
// o card Calendário da ficha do ativo. Versão anterior: 1.16.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.16.0 … v1.16.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// -----------------------------------------------------------------
// NOVIDADES (Beta v1.16.0) (13/11/2026, sessão 20261113-0712-crm-f2a; FICHA_CRM_AGENDA_OCUPACAO_RAIZ v1.2.0 F2a, aprovada pelo
//   Nicola 12/11 08:44; PLANO_EXECUCAO_CRM_F2A_RAIZ v1.0.0, ida 13/11 07:12) — CALENDÁRIO ÚNICO E AGENDA POR HORA:
//   (1) o mês passa a ser desenhado pelo componente único js/nucleo/calendario.js (rzCalendario, DS §6.3): semana de
//   domingo a sábado, dia pintado pela situação (confirmado · aguardando tracejado), pontos na cor do status para o que
//   só tem data, hoje com o traço do ramo, legenda só do que aparece; (2) lê fn_agenda_periodo_v2 — severidade com a
//   antecedência do próprio item, assunto, hora de início e fim e situação vêm do banco (absorve a demanda 09277cba);
//   (3) chip "Ativo ▾": filtra a agenda por um bem (✕ limpa); a lupa do topo, na Agenda, abre o mesmo filtro;
//   (4) a linha com hora mostra início e fim; pedido de reserva (aguardando) entra na lista. Versão anterior: 1.15.0.
// Versão anterior (Beta v1.15.0):
// NOVIDADES (Beta v1.15.0) (30/10/2026, sessão 20261030-0014-compromisso-bem, demanda 2441dd55; de acordo do Nicola 29/10
//   14:14 e 30/10 00:14) — NOVO COMPROMISSO: "Para quem" vira "Vincular a", com pessoas e bens (imóvel, veículo) na ordem
//   da natureza do pedido; o bem citado à Raiz IA ("apartamento RSVP") já vem marcado; um item só, ligado a todos. Tipo
//   novo "Manutenção". Data dita só com o mês ou o ano: chips Início · Fim · Mesmo dia de hoje embaixo da data.
// Versão anterior (Beta v1.14.0):
// NOVIDADES (Beta v1.14.0) (23/10/2026, sessão 20261023-0915-computador-c6, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §11, de acordo do Nicola 23/10 08:51) — C6 · escala de letras: 5 tamanhos de letra escritos em número (font-size:13px etc.) trocados pelos da escala (--fs-mini 11 · --fs-sec 12,5 · --fs-corpo 14 · --fs-titulo 17; 16 px fica, por causa do zoom do iPhone em campo, e 18 px ou mais também — herói e números grandes). Nada muda de lugar; só o tamanho passa a ser o mesmo em todas as telas.
// Versão anterior (Beta v1.13.0):
// NOVIDADES (Beta v1.13.0) (23/10/2026, sessão 20261023-0045-computador-c3, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.0.0
//   §6, de acordo do Nicola 22/10 10:32 e "siga em frente" 23/10 00:22) — AGENDA NO COMPUTADOR (≥ 1024 px): sem as vistas
//   Mês · Semana · Alertas no topo. À esquerda o mês (‹ período › e ⋮ no alto da grade) e os filtros (status e Assunto);
//   à direita, nesta ordem, Pendentes (a lista de alertas de sempre, #agenda-lista do index), o dia escolhido e os
//   próximos 7 dias. No celular nada muda.
// Versão anterior (Beta v1.12.0):
// NOVIDADES (Beta v1.12.0) (22/10/2026, sessão 20261022-1155-vinculos-compromisso, demanda 0e70b85a; FICHA_RAIZ_IA_COMPROMISSO_RAIZ
//   v1.2.0, de acordo do Nicola 22/10 11:55) — NOVO COMPROMISSO: cortina "Novo compromisso" (o quê, data com dia da semana,
//   hora, para quem em chips — várias pessoas —, tipo, aviso Sem · 1 dia · 3 dias, valor e local), aberta pelo ⋮ da Agenda e
//   pela Raiz IA ("agende o exame de faixa do Murilo dia 14/11" chega preenchida). Grava fn_agenda_compromisso_criar: UM item,
//   as pessoas em `vinculos`. rzIaAgenda(): a Raiz IA despacha aqui compromisso, agenda (abre o período falado) e calendário.
//   Importar calendário: a linha para "Tomás e Murilo" manda as pessoas (fn_calendario_escolar_aplicar v4) e o título vai sem
//   os nomes (D4).
// Versão anterior (Beta v1.11.0):
// NOVIDADES (Beta v1.11.0) (21/10/2026, sessão 20261021-1735-ux-onda4, demanda 15146a34; Nicola 21/10 17:31: "ícones
//   estranhos na agenda") — o item de controle saía sempre com a chave inglesa (ícone do tipo "Ocorrência"), fosse cartão,
//   condomínio, obra ou inscrição. Agora usa o ícone do próprio item, o mesmo de Controles: o do subtipo, senão o do tipo
//   no catálogo (controle_tipos), senão a prancheta. Vale para o compromisso e para o alerta do Motor ligado a um item.
//   Uma leitura por período (ids do período), sem mudança no banco.
// Versão anterior (Beta v1.10.0):
// NOVIDADES (Beta v1.10.0) (21/10/2026, sessão 20261021-1342-calendario-generico, demanda 6f9e5b7d;
//   FICHA_CALENDARIO_GENERICO_RAIZ v1.1.0, D1–D3 ok do Nicola 21/10 13:08 e 13:42) — IMPORTAR CALENDÁRIO GENÉRICO. ⋮ da Agenda
//   › "Importar calendário" (escola, esporte, curso). No topo da revisão, o perfil lido (Escola · Esporte · Curso · Genérico),
//   que dá para trocar — a Edge refaz só a regra, sem ler de novo. Tipos do perfil (esporte: jogo, treino, torneio…).
//   Jogo com times: "Qual o time do Murilo?" com os times lidos como chips; a resposta marca os jogos dele, recolhe os de
//   outros times ("Outros times") e fica gravada nas Atividades da pessoa para a próxima vez. Prazo com valor (inscrição)
//   mostra o valor e vai com aviso 3 dias + repetição 2 (3 e 1 dia antes). Na agenda: troféu para "Esporte · ", paleta para
//   "Atividade · ".
// Versão anterior (Beta v1.9.4):
// NOVIDADES (Beta v1.9.4) (20/10/2026, sessão 20261020-2149-calendario-ja, demanda b3aeefaf; Nicola 21:49 "não vi
//   nenhuma menção de já está na agenda. Destaque… ao clicar na setinha pra abrir a cortina não funciona") — linha já
//   importada ganha o selo verde "✓ Já está na agenda" na 2ª linha (marcada de novo, vira aviso "vai repetir"); a seta
//   também abre e fecha os ajustes; a chave de origem não leva mais o nome da escola (igual à Edge, sugestoes.ts 1.1.0).
// Versão anterior (Beta v1.9.3):
// NOVIDADES (Beta v1.9.3) (20/10/2026, sessão 20261020-2117-calendario-lista, demanda b3aeefaf; Nicola 21:17 "os
//   componentes ao abrir a cortina ficam grandes. Murilo e Tomás · Evento na escola pode ficar numa linha só menor. A sala
//   também… e a confirmar. Abaixo as opções de alerta") — os ajustes da linha viram chips pequenos: 1ª linha Para quem ·
//   Tipo · Turma (tocar abre a lista de escolha por cima, sem campo de seleção grande); 2ª linha Aviso: Sem · 1 dia ·
//   3 dias | A confirmar (não coube na 1ª linha num celular de 400 px quando há turma).
// Versão anterior (Beta v1.9.2):
// NOVIDADES (Beta v1.9.2) (20/10/2026, sessão 20261020-1943-calendario-rapido, demanda b3aeefaf; Nicola 19:43 após a 1ª
//   importação real: "lista quebrada e grande… cada compromisso em no máximo 2 linhas · avisar 1 dia antes ou 3 dias · mostre
//   a data, ano e dia da semana") — a revisão do calendário fica em 2 linhas por compromisso: (1) marcar + título; (2) dia da
//   semana, data com ano, para quem, tipo e aviso. Tocar no texto abre os ajustes (filho, tipo, turma, Aviso: sem · 1 dia ·
//   3 dias, A confirmar); linha com data por turma já abre pedindo a turma. Envia lembrete_dias (fn_calendario_escolar_aplicar v2).
// Versão anterior (Beta v1.9.1):
// NOVIDADES (Beta v1.9.1) (20/10/2026, sessão 20261020-1926-importar-ajustes, demanda b3aeefaf; achado do Nicola 19:26 "ainda
//   sem aparecer o menu 3 pontos na agenda") — CORRIGIDO: o ⋮ da Agenda usava a classe rz-fin-lupa, que o index esconde em todo
//   o #main-content desde que a busca subiu para o topo — o botão existia, mas nunca aparecia (nem "Enviar a semana"). Ganha
//   classe própria (rz-ag-mais) com o mesmo visual.
// Versão anterior (Beta v1.9.0):
// NOVIDADES (Beta v1.9.0) (20/10/2026, sessão 20261020-1900-calendario-escolar, demanda b3aeefaf; FICHA_FAMILIA_CALENDARIO_E_FERIADOS_RAIZ v1.0.0, E3, de acordo do Nicola 20/10 18:34) — IMPORTAR
//   CALENDÁRIO ESCOLAR: ⋮ da Agenda › "Importar calendário escolar". Tela única: escolhe o PDF/foto (ou o que chegou pelo
//   WhatsApp e está no Cofre); a Edge calendario-escolar-ler sugere cada linha (filho pela série, lembrete de 3 dias em prova,
//   reunião e passeio, "a confirmar" em recuperação, optativa e reforço longo); outras séries, datas passadas e feriados já na
//   agenda ficam recolhidos. Marca/desmarca, troca tipo e filho, "Importar N" grava (fn_calendario_escolar_aplicar) e fecha.
//   Itens da escola ganham o ícone de mochila na Agenda.
// Versão anterior (Beta v1.8.0):
// NOVIDADES (Beta v1.8.0) (20/10/2026, sessão 20261020-1834-feriados, demanda bf1c1ba7; FICHA_FAMILIA_CALENDARIO_E_FERIADOS_RAIZ v1.0.0, de acordo do Nicola 20/10 18:34) — FERIADOS: a Agenda
//   traz o tipo 'feriado' de fn_agenda_periodo (rotina Feriados ligada em Minha empresa › Rotinas e alertas; nacionais e os das
//   UFs/cidades dos imóveis). Ícone party-popper, assunto novo "Feriados" no filtro, sempre Informativo (não pede ação) e o
//   toque mostra o feriado e a abrangência num aviso — não há tela para abrir.
// Versão anterior (Beta v1.7.0):
// NOVIDADES (Beta v1.7.0) — Nicola 19/10 12:16 (dem 9404081c, item 42; sessão 20261019-1250-carga-silva-patrimonio): a Agenda
//   abre no Mês e as abas ficam Mês · Semana · Alertas. A escolha da pessoa vale enquanto o app estiver aberto.
// Versão anterior (Beta v1.6.0):
// NOVIDADES (Beta v1.6.0) — Nicola 19/10 11:19 (dem 9404081c, itens 35 e 36; sessão 20261019-1125-carga-silva-ajustes):
//   — volta a lista de alertas de antes como a vista "Alertas", ao lado de Semana e Mês: é o bloco #agenda-lista do index
//     (busca, severidade, linhas e gestos de sempre, montarAlertasPatrimonio), mostrado logo abaixo das abas;
//   — na Semana, arrastar a faixa dos dias para os lados troca a semana; no Mês, arrastar a grade para cima/baixo troca o mês
//     (para cima = próximo). As setas ‹ › continuam.
// Versão anterior (Beta v1.5.0):
// NOVIDADES (Beta v1.5.0) — usos fatia 7 (FICHA_FATIA7_MEMBROS_RAIZ v1.2.0 §2A, de acordo do Nicola 16/10 00:05): entra o que
//   o relógio prevê para os animais (fn_agenda_periodo, tipo 'membro': parto previsto, diagnóstico, secagem, desmame), no
//   assunto Ativos; o toque abre a ficha do animal (cofre-membros.js). Sessão 20261016-0020-usos-fatia7.
// Versão anterior (Beta v1.4.0):
// NOVIDADES (Beta v1.4.0) — Nicola 14/10 21:26 ("a visão de lista prefiro eliminar ela. Pode retirar e deixar apenas
//   semana e mês"): a vista Lista sai; a Agenda abre na Semana (com a lista do dia embaixo) e tem só Semana · Mês. A
//   ação do ⋮ vira "Enviar a semana" (estudo D6, ação até 24 caracteres; a descrição continua dizendo o WhatsApp).
//   Sessão 20261014-2130-ajustes-9b.
// Versão anterior (Beta v1.3.0):
// NOVIDADES (Beta v1.3.0) — Nicola 14/10 09:50: as datas se vinculam ao FATO GERADOR, não a hoje. O alerta e o
//   compromisso pendentes ficam no dia de origem (ex.: o fechamento de 01/10 aparece em 01/10 com "Há 13d"), nas três
//   vistas. A Lista do mês de hoje mostra o mês inteiro por dia e, antes dele, o que ainda está pendente de meses
//   anteriores. O compromisso atrasado ganha o mesmo selo "Há Nd" das linhas de alerta. Sessão 20261014-0955-agenda-datas.
// Versão anterior (Beta v1.2.0):
// NOVIDADES (Beta v1.2.0) — teste do Nicola 14/10 08:58 ("as quantidades parecem estranhas (...) no grid da semana não
//   aparece nenhum compromisso, mas no grid do dia aparece. No mês também não está batendo (...) no filtro por tipo o
//   ideal seria abrir todo marcado"). Sessão 20261014-0900-agenda-contas.
//   — UM universo só (universo()) para linhas, números dos chips, pontos da grade e resumo da semana: o que se conta é
//     exatamente o que se vê. Antes os chips contavam compromissos escondidos pela regra de não repetir e as bordas da
//     grade, e a Semana/Mês não tinham os alertas.
//   — Alertas também na Semana e no Mês, no dia em que vencem (hoje + dias; rotina pronta e extrato ficam em hoje). Na
//     Lista, o que já venceu entra em hoje. Linha, gestos e regras do alerta continuam os de sempre.
//   — Status do alerta no filtro = o que a linha mostra: vencido (vermelho) conta como crítico; os demais pela
//     severidade dele. Nenhuma regra de alerta muda.
//   — Assunto abre com todos marcados; desmarca o que não quer ver ("Marcar todos" / "Desmarcar todos").
// Versão anterior (Beta v1.1.0):
// NOVIDADES (Beta v1.1.0) — revisão das três vistas, FICHA_ONDA_7_AGENDA_RAIZ v1.2.0 §7–§8 (D7.7 a D7.13; Nicola 14/10
//   00:51: "Gostei. Faria só 2 ajustes (...) Restante ok. Não mexer nas regras de alerta atuais"). Sessão
//   20261014-0055-agenda-vistas. O módulo passa a desenhar a Agenda inteira:
//   — Topo no padrão do Financeiro (D7.7): linha 1 = período como título (‹ outubro 2026 › / ‹ 12–18 out ›) e ⋮;
//     linha 2 = vistas Lista · Semana · Mês (abas sublinhadas); linha 3 = filtros.
//   — Filtros (D7.11): status (● Crítico · ● Atenção · ● Informativo, múltipla escolha) e o chip "Assunto ▾", que abre a
//     escolha múltipla (Ativos · Itens de controle · Contratos e usos · Ocorrências · Financeiro · Documentos). Valem nas
//     três vistas.
//   — Lista (D7.8 ajustada): lista corrente por dia, sem "Precisa de você". No mês atual começa em hoje: os alertas de
//     hoje (mesma linha, gestos e regras de sempre — linhaAlertaHtml/rzLigarGestosAlertas do index) e os compromissos
//     do dia; depois os próximos dias com algo. O compromisso que um alerta já mostra (mesma entidade, até 7 dias) não
//     se repete.
//   — Semana (D7.9): faixa de 7 dias com pontos de status + resumo + a lista do dia escolhido; abre em hoje.
//   — Mês: grade com pontos por status (antes por tipo) + a lista do dia.
//   — Status do compromisso (D7.10): atrasado = crítico; vence em até 7 dias = atenção; o resto = informativo. Calculado
//     aqui, no app (a troca do retorno da fn_agenda_periodo foi barrada duas vezes na confirmação do banco; nenhuma
//     regra de alerta muda — os alertas usam a severidade que já têm em alerta_tipos).
//   — Dia por hora (D7.13): a lista do dia separa "Dia todo" e os horários (r.hora) e marca o realizado (r.situacao);
//     hoje nada tem hora — fica pronto para o registro do dia (6b).
// Versão anterior (Beta v1.0.0):
// NOVIDADES (Beta v1.0.0) — onda 7a/7b (D14), FICHA_ONDA_7_AGENDA_RAIZ v1.0.0 aprovada pelo Nicola 14/10 00:09.
//   Semana e Mês lendo fn_agenda_periodo; chips de tipo; toque abre o lugar; ⋮ "Enviar a semana por WhatsApp".
// =====================================================================
// Depende de globais do index.html: dbAuth, CLIENTE_ID_SUPABASE, geralRamoFiltro, alertasVisiveisTodos,
// agruparEMapearAlertas, linhaAlertaHtml, rzOrdemAlertas, rzLigarGestosAlertas, rzEsc, rzIcones, rzSkeleton,
// formatarMoedaBR, abrirSheet, abrirSheetAcoes, rzSheetCabecalho, fecharSheet, abrirAlertaItemControle,
// abrirFichaContrato, switchTab, mostrarToast, rzDev.

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/alimentacao-casa.js`

//
// v1.0.0 (06/12/2026, sessão 20261206-1523-rotina-casa, demanda e6e83aa1; PROPOSTA_ROTINA_DA_CASA_RAIZ v1.2.0 seção 0.2 e protótipo
// v1.1.0, de acordo do Nicola 06/12 15:23 "Ambos aprovados"; base do piloto 16:20) — criação. Aberto pelo programa "Alimentação"
// da casa (cofre-controles.js 1.97.0 › abrirExecucao). Quatro abas:
//   · Semana: o Raiz monta a semana por regra (sem IA): um prato por etapa de cada refeição, proteína conforme a cota da semana,
//     sem a mesma proteína em dias seguidos, sem repetir prato principal, preferidos pela frequência (semanal, quinzenal, mensal),
//     nada da lista "evitar". Troca por etapa; Aprovar gera a mensagem para quem cozinha (dias em que ela não vem saem como
//     "deixar pronto" no dia de cozinha anterior).
//   · Base: pessoas por dia e refeição (café, almoço, lanche, jantar) e quem cozinha, em que dias.
//   · Etapas: o que compõe cada refeição (sempre, às vezes, não) e a proteína na semana.
//   · Pratos: lista por etapa, com frequência e preferido; ingredientes a evitar.
// Tudo em cofre_ativos.dados_especificos.alimentacao (sem tabela nem função nova; nada no catálogo comercial). Compras por
// fornecedor e "Sugerir prato novo" (IA) ficam para a próxima versão.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/ativos/ativos-markup.js`

// Versão anterior: 1.66.0 · 19/10/2026
//
// v1.66.0 (19/10/2026, sessão 20261019-1250-carga-silva-patrimonio, demanda 9404081c) — item 43: o botão redondo "+" do topo de Patrimônio vira o ⋮ (mesmas opções).
// --------------------------------------------------------------------------
// Versões anteriores (v1.65.0 … v1.65.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.65.0 · 15/10/2026
//
// v1.65.0 (15/10/2026, sessão 20261015-0816-convite, demanda c59f09c5) — "Controlar vencimento" do upload ganha o tipo
// "Eventos e viagens" (convite de festa lido pela IA).
// --------------------------------------------------------------------------
// Versões anteriores (v1.64.0 … v1.64.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.64.0 · 14/10/2026
//
// v1.64.0 (14/10/2026, sessão 20261014-2220-usos-fatia4, frente usos-fatia3b, demanda 3022603b; FICHA_FATIA3B v1.1.0,
// de acordo do Nicola 14/10 22:38–22:58) — Novo ativo: a divisão societária ganha id (#naf-pe-wrapper) para o
// cofre-ativos.js mostrá-la só quando o catálogo pede (some no subativo e na vida); o botão passa a "Salvar".
// --------------------------------------------------------------------------
// Versões anteriores (v1.63.0 … v1.63.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.63.0 · 14/10/2026
//
// v1.63.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.62.0 … v1.62.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.62.0 · 14/10/2026
//
// v1.62.0 (14/10/2026, sessão 20261014-0830-upload-rapido, demanda 7b0d407b; "De acordo" do Nicola 14/10 08:24) —
// tela "Confira o documento": cartão de confirmação rápida (#uc-rapido) acima do formulário, que passa a morar em
// #uc-completo; o "Início" do controle ganha id (#uc-ctl-inicio-wrap) para sair da tela quando o controle é de
// documento; o botão Salvar ganha id (#uc-salvar) para virar "Confirmar e controlar" no modo rápido.
// --------------------------------------------------------------------------
// Versões anteriores (v1.61.0 … v1.61.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.61.0 · 12/10/2026
//
// v1.61.0 (12/10/2026, sessão 20261012-0215-ux-onda3b, demanda a05ad2ee; UX onda 3, estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0 D11/D12, "pode avançar" do Nicola 12/10 01:53) — os ⋮ dos cabeçalhos dos cards da ficha do ativo saem (Dados,
// Propriedade, Contratos, Itens de controle, Anexos, Fotos): as ações moram no ⋮ do topo (cofre-ativos 1.94.0). Adicionar
// vira a última linha do card: "+ Adicionar uso", "+ Adicionar item de controle", "+ Adicionar documento",
// "+ Adicionar fotos".
// --------------------------------------------------------------------------
// Versões anteriores (v1.60.0 … v1.60.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.60.0 · 11/10/2026
//
// v1.60.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13 4c etapa 4; Nicola 11/10 17:42, teste da etapa 3: "pode organizar melhor pro chip de performance desaparecer e deixar tudo no financeiro")
// — sai o chip Performance: os indicadores do ano (grid e revisão de valor) vão para o fim do chip Financeiro, e o card
// novo "Ocupação" (dias alugado e vago, por ano ou todos) fica em Usos e contratos, logo abaixo de Usos.
// --------------------------------------------------------------------------
// Versões anteriores (v1.59.0 … v1.59.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.59.0 · 11/10/2026
//
// v1.59.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13 4c etapa 3, D81 a D84) — a ficha
// do ativo ganha o chip "Financeiro" (data-fa-aba="movimento"), entre Controles e Performance: balanço pendente com
// Quitar, contas e cartões, movimentações do mês. O id interno "financeiro" continua sendo a Performance.
// --------------------------------------------------------------------------
// Versões anteriores (v1.58.0 … v1.58.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.58.0 · 10/10/2026
//
// v1.58.0 (sessão 20261003-1707-ux-base, demanda 28aa5ce1 — teste do Nicola 10/10 21:43) — sai o ícone de filtros do
// topo de Ativos; fica a barra digitável e o "+".
// --------------------------------------------------------------------------
// Versões anteriores (v1.57.0 … v1.57.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.57.0 · 10/10/2026
//
// v1.57.0 (demanda 28aa5ce1, sessão 20261003-1707-ux-base; de acordo do Nicola 10/10 21:26) — topo de Ativos: a
// barra de busca é digitável (#ativos-busca-q, ligada por cofre-ativos.js) e ganha o ícone de filtros ao lado
// (#ativos-filtros-btn, data-action abrir-busca-ativos: Sheet só com Tipo, Situação e Alerta).
// --------------------------------------------------------------------------
// Versões anteriores (v1.56.0 … v1.56.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.56.0 · 10/10/2026
//
// v1.56.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda a3f4c73f — F25, aprovada pelo Nicola 10/10 14:57) —
// chip "Contratos" da ficha vira "Usos e contratos" (D73): card Usos (linha do tempo, Novo uso, repouso) acima
// do card Contratos, que só aparece para imóvel.
// --------------------------------------------------------------------------
// Versões anteriores (v1.55.0 … v1.55.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.55.0 · 09/10/2026
//
// v1.55.0 (UX F2.3b, demanda fcd3008d, sessão 20261003-1707-ux-base; plano F2.3 aprovado pelo Nicola 09/10 20:52 ("Estou de acordo com f2.3 e opcao a")) —
// sai o popup "Buscar no Cofre" (#modal-busca-global): no app, buscar documento é a busca universal do
// Hoje (Ativos, Contratos, Partes e Documentos num painel só). O cofre.html avulso mantém o dele.
// --------------------------------------------------------------------------
// Versões anteriores (v1.54.0 … v1.54.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.54.0 · 09/10/2026
//
// v1.54.0 (UX F2.3a, demanda fcd3008d, sessão 20261003-1707-ux-base; "Estou de acordo com f2.3 e opcao a" do Nicola 09/10 20:52) —
// topo da lista de Ativos vira a barra de busca de largura inteira + "+" (.rz-topo); sai a linha de
// descrição e a lupa. O popup "Buscar / Filtrar" vira só o guardador dos filtros (#ativos-filtros-estado,
// escondido): no app a busca abre em Sheet (abrirBuscaAtivos, cofre-ativos).
// --------------------------------------------------------------------------
// Versões anteriores (v1.53.0 … v1.53.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.53.0 · 07/10/2026
//
// v1.53.0 (UX F2.7a, demanda b8602a3a, sessão 20261003-1707-ux-base; plano aprovado pelo Nicola 07/10 20:05) —
// #ativos-estado-vazio deixa de ser um botão inteiro: no app ele recebe a caixa rzVazio, que tem os
// próprios botões, e o toque na caixa toda abria o "+" por cima deles. O conteúdo que fica no markup
// é o vazio do cofre.html avulso, agora com o "+ Novo ativo" como botão de verdade.
// --------------------------------------------------------------------------
// Versões anteriores (v1.52.1 … v1.52.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.52.2 · 07/10/2026
//
// v1.52.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.52.0 … v1.52.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.52.0 · 04/10/2026
//
// v1.52.0 (catálogo único 2b-3c, demanda 2923ff4d, sessão 20261004-1815-catalogo-2b3c; plano 2b-3 aprovado pelo Nicola 04/10) —
// "Confira o que a IA leu": o campo "Categoria › Subcategoria" passa a se chamar "Espécie do documento"
// (cofre_categorias virou a lista de 15 espécies na migration catalogo_tipos_categorias_v5).
// --------------------------------------------------------------------------
// Versões anteriores (v1.51.0 … v1.51.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.51.0 · 03/10/2026
//
// v1.51.0 (F0.3, demanda 29bed5eb, sessão 20261003-1707-ux-base, "de acordo" do Nicola 03/10 23:57) — nome único da IA: botão do bot com título "Falar com a Raiz IA no WhatsApp".
//
// Versão anterior: 1.50.0 · 03/10/2026
// CHANGELOG v1.50.0 (demanda d3260b23, testes reprovados pelo Nicola em 03/10/2026 23:02, sessão 20261003-2305-controles-despesa-b) — combos de
// Tipo do item de controle (#ic-tipo, novo item; #fic-ed-tipo, edição) ganham "Despesa".
// O app usa ESTE markup (não o do cofre.html), por isso o novo item seguia sem a opção.
// CHANGELOG v1.49.0 (demanda c0d255e3, retorno do piloto — "no botão de
// cadastro novo imóvel... deixe claro que ele pode adicionar um
// documento-IA ou cadastrar via tela") — #ativos-estado-vazio troca
// data-action de 'abrir-form-ativo' (ia direto pro formulário manual,
// pulando a escolha) pra 'abrir-acoes-ativos' — mesmo sheet do "+" do
// cabeçalho da aba (cofre-app.js, case 'abrir-acoes-ativos'): "Carregar
// documento" (IA) aparece primeiro, "Novo ativo" (manual) e "Montar
// vitrine" depois. Sem esse ajuste, quem cadastrava o 1º ativo pelo
// card do estado vazio nunca via a opção de IA — só existia pra quem
// já tinha ativo e usava o "+" do topo.
//
// CHANGELOG v1.48.0 (demanda eba5b88f, item 4 do retorno do piloto —
// Nicola: "Pode executar as demandas dos itens 1, 2, 4, 5 e 6 tb",
// 28/09/2026) — #ativos-estado-vazio (0 ativos cadastrados): achado real
// da Claudia testando o piloto — não achou onde tocar pra cadastrar o 1º
// ativo, só resolveu na hora escrevendo ela mesma um texto dizendo "clique
// aqui". O card inteiro vira a área de toque (data-action/data-rz-codigo
// migram do <button> pro <div>, mesmo padrão de .rz-row.rz-link já usado
// nas linhas da lista — cofre-ativos.js, ativoCardHtml), com borda
// tracejada, cursor de ponteiro e o texto de apoio dizendo "toque aqui".
// O selo "+ Novo ativo" continua visível, só que como <span> decorativo
// (não é mais o único alvo de toque). Cadeado de cota (C4, rzMostrarBloqueio)
// inalterado — continua dentro de abrirFormAtivo(), então mesmo com 2
// elementos carregando data-rz-codigo agora, a checagem real é a mesma de
// sempre.
//
// CHANGELOG v1.47.0 (demandas 4a609dbb e ed2774ee, entrega 2/3 do lote de
// 29) — ficha do item de controle ganha o container
// #fic-aviso-documento-pendente (visibilidade calculada em
// cofre-controles.js v1.34.0); <select id="ic-subtipo"> ganha
// data-action-change="ic-subtipo-mudou" (cofre-app.js v1.38.0 →
// controles.aoMudarSubtipoControleForm, sugere a antecedência padrão do
// subtipo escolhido). Nota: cofre.html tem uma versão própria e
// dessincronizada desta ficha (markup antigo, não .rz-*) — fora do escopo
// desta entrega, registrado para rodada futura.
//
// CHANGELOG v1.46.1 — demanda 80c3068e (bug CSS): o comentário v1.94.1 do
// <style> injetado abria com /* e fechava com o terminador de comentário
// HTML — o comentário só terminava no próximo */, engolindo
// .raiz-sem-scrollbar (barra de rolagem dos chips/abas voltava a aparecer).
// Trocado por */. Mesmo defeito do index.html v1.248.1. Base: v1.46.0 do
// repositório (GitHub) — nada dela foi desfeito.
//
// CHANGELOG v1.46.0 — demanda 8b2d37d7 (C4): botão "+ Novo ativo" do estado
// vazio ganha data-rz-codigo="cofre.ativos.criar" — cadeado + motivo quando
// a cota acaba (comum-licenca.js v1.4.0, aplicarCadeados). Espelha cofre.html
// v1.29.0. A trava em si está em abrirFormAtivo() (cofre-ativos.js v1.62.0).
//
// CHANGELOG v1.45.0 — Entrega R.4 (PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_
// FISCAL v2.0.0 / ESP v1.3.0 §8.1) — #fa-painel-financeiro ganha o 4º bloco
// que o comentário da v1.44.0 já reservava: #fa-financeiro-revisao, onde
// cofre-ativos.js v1.58.0 renderiza o card "Revisão anual de valor" (sugestão
// da IA + memória de cálculo) quando o ativo tem uma revisão em andamento
// (⋮ "Iniciar revisão anual", R.3) — vazio quando não tem, sem placeholder.
//
// CHANGELOG v1.44.0 — Entrega A.7 (PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_
// FISCAL v2.0.0 / ESP v1.3.0 §8): chip "Financeiro" da Ficha do ativo vira
// "Performance" (id interno data-fa-aba="financeiro" e o painel
// #fa-painel-financeiro não mudaram — só o rótulo visível, mesmo princípio
// do chip Cobranças→Financeiro do contrato). O contador (`<span
// class="rz-n" id="fa-chip-n-financeiro">`) saiu do botão do chip: a
// leitura de performance não é mais lista de pendência (o grid de
// Movimentações, que alimentava a contagem, saiu — ESP C5), então um selo
// numérico ali não teria mais o que contar honestamente. Painel interno
// reestruturado em 3 blocos (#fa-financeiro-resumo, #fa-financeiro-grafico,
// #fa-financeiro-grid) — cofre-ativos.js v1.55.0 preenche os 3.
// CHANGELOG v1.43.0 (pedido explícito, 18/09/2026: "Nos detalhes do arquivo
// deve ser possivel editar o nome. Tanto nos anexos de contrato, quanto
// ativos, itens de controle e os demais") — #modal-ficha-doc: título
// #fd-nome ganhou uma lapiseira ao lado (data-action=
// "editar-nome-documento-atual" → cofre-documentos.js v2.18.0
// editarNomeDocumentoAtual(), abre abrirSheetForm com 1 campo, mesma
// gramática .rz-f de fa-editar-nome). abrirFichaDocumento() é o único
// caminho que monta esta ficha pros 3 contextos citados (contrato/ativo/
// item de controle), então o botão único aqui já cobre os 3. Espelha
// cofre.html (mesmo markup, mesmos ids).
//
// CHANGELOG v1.42.0 (pedido explícito, item de controle gerando "a pagar"
// retroativo) — checkbox #ic-gerar-desde-inicio: default trocado de
// checked pra desmarcado + rótulo reescrito pra deixar claro que marcá-lo
// cria uma pendência retroativa ("Em atraso" no Financeiro). Corrigido de
// passagem um descompasso VER-04 pré-existente: header estava em 1.41.0
// mas export const VERSAO ainda em 1.40.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.41.0 … v1.41.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.41.0 — modal-modelos-controle: #modelo-tipo-ativo (select único, 14
// valores misturados categoria+código) virou #modelo-categoria (8
// categorias) + #modelo-tipo-especifico (opcional) — acompanha
// cofre-controles.js v1.26.0 (escopo_tipo/escopo_valor em vez do
// tipo_ativo deprecated). Espelha cofre.html.
// --------------------------------------------------------------------------
// Versões anteriores (v1.40.0 … v1.40.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.40.0 — achado real do Nicola (relato + print, 17/09/2026): no seletor
// "Vincular a" do upload/ficha de documento (#up-vinculo-tipo, #fd-va-tipo)
// ainda aparecia a opção "Imóvel" — nomenclatura legada, tema desta sessão
// é justamente imóvel ter virado extensão do ativo, não deveria mais
// aparecer como opção separada pro usuário (buscar por "Ativo controlado"
// já cobre imóvel — cofre_ativos.nome_exibicao tem o endereço pra imóvel
// igual tem o nome pra qualquer outro ativo) — E faltava "Contrato", que
// já é um tipo de vínculo válido no banco (cofre_documento_vinculos,
// vinculoPermiteControle() em cofre-documentos.js já reconhece 'contrato'
// há tempos) mas nunca tinha entrado nesses dois selects. Trocado: opção
// "Imóvel" removida, opção "Contrato" adicionada (busca por locatário —
// ver buscarCandidatosContrato em cofre-api.js v1.37.0 e o novo branch em
// aoMudarTipoVinculoUpload/aoMudarTipoVinculoAgora, cofre-documentos.js).
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.39.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.39.0 — pedido explícito: "toda caixa de ativo deve ter a mesma
// altura padrão" — .card-ativo ganhou min-height (ver comentário junto
// da regra, mais abaixo no <style>). Acompanha cofre-ativos.js v1.45.0
// (reordenação de linhas do card + ícone centralizado).
//
// v1.38.0 — pedido explícito/achado em teste real: #ativos-chips-tipo usava
// "flex flex-wrap" (Tailwind cru, gramática legada) e quebrava a fileira de
// chips (Todos/Imóveis/Veículos/Outros) pra 2ª linha; trocado pra .rz-chips
// (padrão único de chip do app, 1 linha com scroll horizontal).
//
// v1.37.0 — contador que faltava no chip Financeiro (acompanha
// cofre-ativos.js v1.42.0).
//
// v1.35.0 — Onda 12, E15.2.1 ("criar imóvel novo" no formulário
// unificado, item 2.1 do handoff). Botão "+ Cadastrar novo imóvel"
// (cadastrar-imovel-app → wizard antigo, imoveis.js) removido do markup
// — vira a 3ª opção do próprio seletor #at-origem-imovel
// ('__novo__', ver cofre-ativos.js v1.38.0). Texto de ajuda ajustado pra
// explicar os 2 caminhos (vincular existente × cadastrar novo).
//
// v1.34.0 — feedback do teste real (16/09/2026): #at-empreendimento-
// valor-wrapper novo, posicionado logo depois de #at-tipo-detalhe-
// wrapper (antes do bloco de campos específicos) — empreendimento saiu
// do #at-imovel-wrapper, é universal agora. #at-endereco-wrapper e
// #at-imovel-wrapper com espaçamento mais compacto (gap-3 → gap-2/sem
// grid próprio, o de dentro já define).
//
// v1.33.0 — PLANO_IMPLEMENTACAO v1.0, etapa E15.2 ("A2"). #at-imovel-
// wrapper novo, ao lado do #at-endereco-wrapper — campos da Fase 1/2
// (empreendimento, valor de referência, área, finalidade/situação de
// uso, observação), mesmo escopo (só imóvel avulso).
//
// v1.32.0 — PLANO_IMPLEMENTACAO v1.0, etapa E14.4 ("A5"). modal-editar-
// contato-item e o card "Contatos" da ficha do item removidos —
// unificado com o card "Partes" (ganhou o mesmo atalho de WhatsApp).
//
// v1.31.0 — PLANO_IMPLEMENTACAO v1.0, etapa E14.2 ("A16"), Onda 12.
// #ic-parcelas-wrapper novo (Parcelas/Dias entre parcelas escondem
// quando "Repetir a cada" está preenchido — cofre-controles.js v1.24.0).
//
// v1.30.0 — PLANO_IMPLEMENTACAO v1.0, etapa E14.1 ("A4"), Onda 12.
// Checkbox "Gerar também as ocorrências passadas" no form de criar item
// de controle (cofre-controles.js v1.23.0 lê o valor).
//
// v1.29.0 — duas mudanças acumuladas nesta sessão, ambas no form de
// ativo: (1) #at-endereco-wrapper (E6.2, bloco de endereço estruturado
// pro imóvel avulso) — inserido mais cedo na sessão sem bump de versão
// aqui, corrigindo agora (achado ao voltar neste arquivo pra E5 — regra
// é toda entrega evoluir versão em todo arquivo tocado, sem exceção).
// (2) #at-tipo-detalhe-wrapper (E5, Onda 6, decisão do Nicola "pode
// evoluir") — 2º seletor, tipo específico dentro da categoria; e
// filtro-ativo-tipo (modal Buscar/Filtrar) trocou os 8 valores
// específicos antigos pelas 8 categorias macro (E4.1) — sem isto o
// filtro "Veículos blindados"/"Vida / proteção" voltaria zero depois da
// E4.2 fatia B, mesmo problema que GRUPOS_CHIP_TIPO teve e já foi
// corrigido em cofre-ativos.js v1.32.1.
//
// v1.28.0 — PLANO_IMPLEMENTACAO v1.0, etapa E1: os seletores de tipo de item
// de controle (ic-tipo) e de subtipo (subtipo-tipo) ganham "Taxa" e
// "Documento". A migration catalogo_alertas_subtipos_v1 criou o tipo `taxa`
// e moveu Condomínio e Marina/guarda para ele — sem estas duas opções, um
// subtipo em uso (Condomínio, 2 itens) sumiria da tela. `documento` já
// existia no CHECK do banco e nunca tinha aparecido aqui.
//
// v1.27.0 — Documentos arquivados: entrada nova no menu Conta › Cofre
// ("Documentos arquivados") e modal-documentos-arquivados (mesmo molde de
// modal-categorias/modal-subtipos-controle) — cofre-documentos.js 2.11.0
// cuida do conteúdo.
//
// v1.26.0 — A.10: bloco "Controlar vencimento" do upload com IA ganha Valor
// previsto · Parcelas · Dias entre parcelas (uc-ctl-*), sugeridos a partir do
// que a IA já extraiu (cofre-documentos.js aplicarSubtipoUpload) — editáveis
// antes de salvar, igual aos demais campos do documento.
//
// v1.25.0 — A.10: formulários de item de controle (novo e editar) ganham
// "Valor previsto (R$) · Parcelas · Dias entre parcelas" (ic-*/fic-ed-*).
// Com valor, cada ocorrência prevista nasce com despesa prevista no
// Financeiro (trigger do banco); parcelas>1 = "IPVA em 3×". Sem valor = só
// lembrete, como sempre.
//
// v1.24.0 — o seletor de tipo + botão Reler estouravam a largura do sheet
// (print do Nicola: conteúdo cortado nas laterais). min-w-0 no flex e no
// select; o sheet ganha overflow-x hidden.
//
// v1.23.0 — criar ativo a partir do documento: botão #uc-criar-ativo-btn e
// bloco #uc-novo-ativo-bloco (tipo sugerido + nome editável) no
// #modal-confirmar-upload, logo abaixo do vínculo.
//
// v1.22.0 (Motor Documental fase 3) — #modal-confirmar-upload ganha: select
// "Tipo de documento" (catálogo global; no caminho sem IA é ele que manda,
// com IA vem preenchido e "Reler como este tipo" reclassifica), bloco
// #uc-avisos (vencido, titular divergente, validações que falharam, campos
// "confira"), bloco #uc-dados-bloco com os campos estruturados do tipo
// (editáveis, com evidência), e UM só "Vence em" (#uc-validade) — o campo de
// vencimento do controle vira espelho (escondido). Chip "calculada — confira"
// quando o vencimento foi derivado por regra.
//
// v1.21.0 (A.12/A.13 — PROPOSTA_UPLOAD_INTELIGENTE_CATEGORIAS v1.0 §5):
// #modal-upload virou caixa mínima (Câmera · Arquivo · toggle "Ler com IA");
// NOVO #modal-confirmar-upload — tela única com tudo que a IA leu (tipo,
// resumo, nome, categoria › subcategoria, datas, vigência, vínculo com
// candidatos reais, contatos, "Manter arquivo", "Controlar vencimento" com
// o bloco do item de controle). #modal-sugestoes-ia SAIU (o pós-upload
// deixou de existir — a confirmação acontece antes de salvar). Ficha do
// documento: botão Baixar ganhou id fd-btn-baixar (some quando o arquivo
// não foi mantido).
//
// Versão anterior: 1.20.0 · 04/09/2026
//
// v1.20.0 (fatia 7) — cabeçalho da lista de Ativos com 2 ícones no
// catálogo (.rz-ico-btn): Buscar + "+" que abre sheet. Vitrine e Upload
// saíram da barra e foram pro sheet.
//
// v1.19.0 — Nicola (19h): rodapés de card SAEM; toda ação vive no ⋮ do
// cabeçalho ou no toque da linha (REGRAS §6 v3.11). ⋮ novo em
// Propriedade, Movimentações, Anexos/Fotos, Documentos e Contatos do item.
// Ficha do documento ganha "Categorizar".
//
// v1.18.0 — "Mais ações" vira ⋮ (.rz-more) no CABEÇALHO do card em todos
// os cards (REGRAS §6 v3.10); rodapé fica só com a ação nomeada — cards
// mais baixos. Chip "Arquivos" → "Anexos" com chips por categoria
// (#fa-anexos-chips) no lugar do segmento Documentos·Fotos; IA + Upload
// sempre no rodapé.
//
// v1.17.0 — FATIA 3b-i: section ficha-item-controle refeita na gramática
// única (ver comentário na própria section). IDs de montagem mantidos
// (fic-dados-cabecalho, fic-dados-leitura, fic-ocorrencia, fic-partes,
// fic-documentos, fic-contatos); novo fic-ocorrencia-status.
//
// v1.16.0 — FATIA 3 da gramática única (REGRAS_EXPERIENCIA_RAIZ_v3_2 §6,
// §9, §11; catálogo rz-* do index.html v1.106.0). Ficha do ativo:
//   - 7 abas (flex-wrap, 2 linhas) → 5 chips em 1 linha com rolagem
//     (.rz-chips): Resumo · Contratos · Controles · Financeiro · Arquivos.
//     Resumo = Dados + Propriedade; Arquivos = Documentos + Fotos com
//     segmento .rz-seg. Contadores .rz-n nos chips, preenchidos pelos
//     montar*() (cofre-ativos.js v1.17.0 / cofre-controles.js v1.13.0).
//   - Todo card virou .rz-card com rodapé único: 1 ação nomeada (.rz-btn-2)
//     à esquerda + "Mais ações" (.rz-more) à direita, que agora abre um
//     SHEET (abrirSheetAcoes) — os 3 painéis inline #fa-mais-acoes,
//     #fa-mais-acoes-controles e #fa-fotos-acoes SAÍRAM do markup.
//   - Vazios de Documentos e Fotos no formato único .rz-empty; em
//     Documentos a IA é o botão primário (.rz-btn-ia) e "Upload simples"
//     é terciário — as 2 caixas tracejadas saíram.
//   - Cabeçalho da ficha usa .rz-entity (ícone 52 · título 18 · contexto ·
//     status à direita); "Voltar" usa .rz-back.
//   - "Editar →" (link em texto) saiu: o botão "Editar dados" do rodapé
//     do card Dados leva pro formulário do imóvel quando o ativo é imóvel
//     vinculado (data-action decidido em montarDadosAtivo()).
//   IDs mantidos (fa-dados-imovel-grid, fa-resumo-dados, fa-editar-*,
//   fa-contratos-lista, fa-tab-controles, fa-financeiro-*, fa-propriedade-
//   lista, fa-tab-documentos, fa-box-fotos, fa-fotos-grid, fa-fotos-vazio,
//   fa-foto-input) pra que o JS que já preenchia continue preenchendo.
//   Painel 'dados' virou 'resumo' e 'propriedade'/'documentos'/'fotos'
//   deixaram de ser painéis (vivem dentro de resumo/arquivos).
//
// v1.15.0 — botão "Gerar despesa" novo na box Partes do item de
// controle (ver changelog completo em cofre-controles.js v1.12.0).
//
// v1.14.0 — box "Partes" NOVO na ficha do item de controle (pedido
// explícito, ver changelog completo em cofre-controles.js v1.11.0) —
// entre Ocorrência e Contatos vinculados.
//
// v1.13.0 — comentário do painel Propriedade corrigido (não descreve
// mais 2 tabelas possíveis — propriedade_ativo é a única fonte desde
// cofre-ativos.js v1.13.0/cofre-api.js v1.13.0).
//
// v1.12.0 — BUG REAL corrigido, achado com screenshot real: "esta
// barra de rolagem nos chips nunca deve existir". A fileira de abas da
// ficha do ativo (Dados/Contratos/.../Fotos) tinha voltado a ter
// overflow-x-auto na v1.10.0 pra caber as 7 abas, escondendo a barra
// via CSS (::-webkit-scrollbar{display:none}) — só que essa técnica já
// tinha se mostrado insuficiente ANTES, na v1.95.0 (mesma barra cinza
// com setas, indicador nativo de alguns Android/Samsung Internet que
// ignora CSS de scrollbar) — reintroduzi sem perceber que era o mesmo
// bug já resolvido. Corrigido de vez: flex-wrap em vez de overflow-x,
// a fileira quebra em 2 linhas quando não cabe tudo numa só — sem
// overflow não existe scrollbar possível, de nenhum tipo, garantido.
// 3 comentários de changelog redundantes/parcialmente contraditórios
// sobre esta mesma fileira (v1.95.0/v1.7.0/v1.10.0) consolidados num
// só, pra não deixar histórico confuso pra próxima sessão.
//
// v1.11.0 — pedido explícito, 02/09/2026: "durante a criação de um novo
// ativo, seguir a mesma regra e funcionalidade de um novo imóvel
// antigamente". Formulário "Novo ativo" ganhou seção de divisão
// societária embutida (ids naf-pe-linhas/naf-pe-soma, distintos do
// popup do chip Propriedade — os 2 ficam no DOM ao mesmo tempo, Tipo A
// é sempre estático). Ver cofre-ativos.js v1.13.0 pro comportamento
// completo (default de sócio de maior cota, validação de soma=100%).
//
// v1.10.0 — pedido explícito, 02/09/2026: "a ordem dos chips nos ativos
// deve ser: Dados, Contratos, Controles, Financeiro, Propriedade,
// Documentos e Fotos." Reordenado (era Dados/Documentos/Controles/
// Contratos/Financeiro/Fotos) + 7ª aba nova: Propriedade (painel
// #fa-painel-propriedade — mostra a divisão societária do ativo +
// botão "Editar divisão", conteúdo montado por montarPropriedadeAtivo()/
// abrirEditarPropriedadeAtivo(), cofre-ativos.js v1.12.0). Com 7 abas,
// flex-1 não cabe mais legível — a fileira (.fa-subtab) voltou a rolar
// horizontalmente, mas com a mesma técnica de sempre (.raiz-sem-scrollbar):
// rola, sem mostrar barra. Diferente da decisão de v1.95.0 (retirou
// rolagem de 5 abas porque cabiam sem ela) — aqui não cabe mesmo, então
// a rolagem é a solução certa, não o problema que aquela versão evitou.
//
// v1.9.0 — gap de CSS achado a partir de 3 screenshots (Family Office
// Karen Corporation, 02/09/2026): .card-ativo/.card-doc (a moldura
// branca com borda 2px que separa cada card na lista) nunca tiveram
// CSS no contexto embutido no App — existiam só no <style> do <head>
// de cofre.html standalone, mesma classe de gap já corrigida uma vez
// pra .modal-overlay/.modal-box (v1.95.1) e que tinha passado batido
// nesta regra específica. Migrado o valor exato do cofre.html (border
// 2px #e2e8f0, radius 14px, fundo branco) pro <style> injetado aqui —
// mesmo padrão do bloco de modais, logo abaixo dele. O HTML de cada
// card sempre esteve certo (ícone, título, endereço, status, chip de
// alerta) — só a caixa em volta nunca teve onde nascer visualmente.
// Ver cofre-ativos.js v1.11.0 pros outros 2 achados desta mesma rodada
// (bug do "Editar" não voltando pra tab-ativos + scroll dos chips).
//
// v1.8.0 — 6ª aba na ficha do ativo: Financeiro (NOVO, pedido explícito,
// "adicione a um ativo um novo chip de fluxo financeiro onde é possível
// ver as entradas e saídas daquele ativo. Permita lançamento por este
// chip também e um atalho para a tela de saídas financeiras"). Botão
// novo na fileira de abas (flex-1, 6 no lugar de 5) + painel novo
// (#fa-painel-financeiro: 2 mini-cards de resumo + lista + 2 botões-
// ponte pro App). Conteúdo montado por montarFinanceiroAtivo()
// (cofre-ativos.js v1.10.0) — nenhum HTML de formulário de despesa
// entrou aqui, os 2 botões são pontes (data-action="fa-novo-lancamento"
// / "fa-ver-saidas-ativo", registrados em cofre-app.js v1.15.0).
//
// v1.7.0 — data-action-change="ativo-imovel-origem-mudou" no select
// "Qual imóvel?" (pedido explícito, "modal não traz os campos certos"
// — ver cofre-ativos.js v1.9.0/cofre-app.js v1.14.0).
//
// v1.6.0 — 2 correções achadas com screenshot real, pedido explícito
// ("a lista de ativos está bem diferente... elimine qq menção que seja
// por módulo"):
//   1) BUG REAL: a grade de dados do imóvel (aba Dados da ficha)
//      entrava como 3º filho dentro de #fa-resumo-origem-imovel, um
//      <div flex justify-between> com só 2 filhos previstos — layout
//      quebrava (grade "flutuando" ao lado do texto). Corrigido: grade
//      ganhou container próprio (#fa-dados-imovel-grid), fora do flex.
//      Frase "Este ativo referencia um imóvel já cadastrado" SAIU —
//      expunha a arquitetura por trás em vez de mostrar o dado.
//   2) Abas da ficha (Dados/Documentos/Controles/Contratos/Fotos)
//      pararam de rolar horizontalmente (overflow-x-auto removido,
//      flex-1 no lugar de flex-none) — as 5 cabem sem rolar; a barra
//      cinza estranha da screenshot é muito provavelmente o indicador
//      de rolagem nativo de navegadores Android/Samsung Internet, que
//      não respeita as técnicas de esconder scrollbar via CSS. Corrige
//      a causa (rolagem desnecessária), não só o sintoma.
//   Subtítulo da aba Contratos reescrito ("aqui é só o vínculo" saiu —
//   mesma limpeza de linguagem por módulo).
//
// v1.5.0 (31/08/2026, pedido explícito: "apague a aba antiga do cofre
// de visão geral pra irmos reduzindo e limpando o html") — data-screen=
// "home" e data-screen="alertas" APAGADAS (~65 linhas). "Em triagem" e
// "Atenção necessária" (que a Home mostrava) migraram pra Visão Geral
// de verdade (index.html v1.94.2, carregarPontosAtencaoFundidos()) —
// ver comentário completo no lugar onde as seções foram removidas.
//
// v1.4.1 — ajustes de qualidade pedidos depois do Nicola testar a
// v1.94.0 em navegador de verdade:
//   1) <style> novo (1x, topo do template) — esconde a barra de
//      rolagem das 2 fileiras horizontais (chips de tipo + abas da
//      ficha), sem desligar a rolagem em si ("anexo uma barra de
//      rolagem que fica feia... não usar este recurso").
//   2) Barra de botões da lista de Ativos reorganizada: Localizar/
//      Vitrine (novo)/Adicionar/Carregar documento (novo). "Visão
//      geral do Cofre" (ir-home) REMOVIDA — pedido explícito ("eliminar
//      o 1º botão que leva pra tela de visão geral antiga"). "Cadastrar
//      imóvel" (casinha+) SAIU da barra — não apagada, virou link "+
//      Cadastrar novo imóvel" dentro do form "Novo ativo" > "Qual
//      imóvel?", que é onde o bug real dela também foi corrigido (ver
//      cofre-app.js v1.12.0).
//
// v1.4.0 (31/08/2026, pedido explícito, "seguir com a unificação") —
// botão novo "Cadastrar novo imóvel" na barra da tela data-screen=
// "ativos" (data-action="cadastrar-imovel-app", ponte defensiva pra
// abrirCadastroImovelModal() do App — ver cofre-app.js v1.11.0). Existe
// porque o segmento Imóveis/Ativos saiu (index.html v1.94.0) — sem um
// caminho sempre disponível, cadastrar imóvel novo dependeria de existir
// algum alerta pendente na Visão Geral pra levar até tab-imoveis.
//
// Guarda o HTML do Cofre (extraído de cofre.html, 31/08/2026) como string,
// pra não fazer o index.html crescer mais — ele só injeta este conteúdo
// num container vazio (#ativos-mount-point) na primeira vez que a aba
// Ativos é aberta, em vez de carregar tudo isso inline no arquivo principal.
//
// O QUE FOI EXTRAÍDO: os 15 blocos de nível 0 do <body> do cofre.html —
// #app-cofre (o shell principal) + 13 modais (#modal-busca-global,
// #modal-busca-ativos, #modal-lightbox-fotos,
// #modal-upload, #modal-confirmar-upload, #modal-ficha-doc,
// #modal-criacao-assistida, #modal-menu-conta, #modal-sobre-cofre,
// #modal-categorias, #modal-subtipos-controle, #modal-modelos-controle)
// + #toast. Cobertura conferida: dos 157 ids que js/cofre-*.js referencia
// via getElementById, 148 vêm deste HTML estático e 9 são criados em tempo
// de execução pelo próprio JS (modal-generico e campos de formulário
// injetados via innerHTML) — nenhum ficou de fora.
// v1.3.0 — #modal-documentos-ativo SAIU da lista (removido, ver changelog
// abaixo) — 14 blocos de nível 0 agora, não mais 15.
//
// #tela-bootstrap e #tela-erro-acesso do cofre.html NÃO foram trazidos —
// o index.html já tem tela de carregamento e tratamento de sessão
// expirada próprios. Só entraram como placeholders vazios (sempre
// escondidos) porque nav.bootstrap() (cofre-navegacao.js) referencia os
// dois sem checar null — sem o placeholder, o boot quebra com
// TypeError antes de mostrar qualquer coisa.
//
// v1.3.0 (31/08/2026, pedido explícito: "unificar a lista de ativos e
// imóveis. Ao clicar no ativo/imóvel, deve evoluir a exemplo do
// protótipo") — ficha do ativo (data-screen="ficha-ativo") reestruturada
// de boxes empilhados pra 5 abas (Dados/Documentos/Controles/Contratos/
// Fotos), igual ao mockup (PROTOTIPO_MODULO_UNICO_RAIZ_v1_0.html,
// page-ficha). Detalhe técnico completo no changelog do index.html desta
// mesma entrega — resumo aqui:
//   - fa-cabecalho mudou de lugar (era dentro do box "Dados do ativo",
//     agora é o cabeçalho da ficha inteira, acima das abas) — mesmo id.
//   - #modal-documentos-ativo REMOVIDO — conteúdo (2 botões de upload +
//     #fa-tab-documentos) movido pra dentro da aba Documentos, inline.
//   - Aba Contratos é NOVA — #fa-contratos-lista, populada por
//     montarContratosAtivo() (cofre-ativos.js v1.6.0), só quando o ativo
//     referencia um imóvel.
//   - #fa-fotos-vazio novo — estado vazio da aba Fotos (antes, sem foto,
//     o box simplesmente não existia; numa aba própria isso pareceria
//     tela quebrada).
// Mudança de padrão DELIBERADA, só nesta tela — o resto do app (ficha do
// imóvel, ficha do contrato) continua com boxes empilhados, decisão de
// Design System de 25/08/2026 ("menu suspenso com abas não é o padrão
// do projeto"). Registrado aqui pra não parecer inconsistência.
//
// v1.2.0 (31/08/2026, "Fase A" da fusão Ativos/Imóveis, pedido explícito)
// — container #ativos-chips-tipo novo, vazio de propósito (populado via
// JS por renderChipsAtivos(), cofre-ativos.js v1.5.0) — chips
// Todos/Imóveis/Veículos/Outros com contador, batendo com o protótipo.
// Aditivo: o dropdown fino de subtipo (dentro do modal "Buscar/
// Filtrar") não foi tocado, continua existindo do lado dos chips.
//
// v1.1.0 (31/08/2026, pedido explícito) — 1 ícone novo ("Visão geral do
// Cofre", data-action="ir-home") na barra da tela data-screen="ativos".
// É ESTE ARQUIVO que é uma cópia própria (extraída de cofre.html), não o
// cofre.html de verdade — editar aqui NÃO afeta a página standalone
// (cofre.html continua com seu switcher normal). Existe porque a Home
// interna do Cofre deixou de ser a tela padrão da aba Ativos (ver
// ativos-boot.js v1.1.0) e o switcher (nav.bottom-nav) foi escondido —
// sem este ícone, Home/Alertas/"Em triagem"/"Comece pelo documento"
// ficariam sem NENHUMA porta de entrada dentro da aba Ativos.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/cobranca-aviso.js`

//
// v1.0.0 (29/11/2026, sessão 20261129-1702-aviso-cobranca, demanda a32cff71; FICHA_AVISO_COBRANCA_PIX_RAIZ v1.1.0, de acordo do Nicola
// 29/11 15:37 e 17:02) — criação. No detalhe do recebimento (financeiro.js), o bloco mostra:
//   · cada Aviso de cobrança enviado (quando, a quem, se foi entregue e lido — fn_cobranca_historico, que lê ia_eventos_log);
//   · o que a pessoa tocou no aviso (Já paguei · Enviar comprovante · Copiar Pix);
//   · o comprovante que chegou pelo robô, para ver e confirmar a baixa;
//   · "Mensagem de cobrança": o texto como chega e o Pix (diario-eventos, modo cobranca_previa), com copiar e "Pedir ao robô para
//     enviar" ao inquilino ou ao proprietário (modo cobranca_enviar, que confere o login e o perfil).
// ============================================================================

---

---

---

---

---

---

## `js/cofre-api.js`

// Versão anterior: 1.57.0
//
// v1.57.0 (29/11/2026, sessão 20261129-0945-itens-programa, demanda d8061e47; de acordo do Nicola 29/11 12:03) — listarItensControleAtivo
// traz também a viagem do item (ciclos: nome, início, fim previsto e programa), para a lista do ativo agrupar em "Viagens" o item
// ligado a uma viagem de outra vida. Versão anterior: 1.56.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.56.0 … v1.56.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.56.0 (12/11/2026, sessão 20261112-2258-lupa-partes, demanda f6be5483; de acordo do Nicola 12/11 22:58) — buscarResumoImoveisParaCards monta também os nomes das pessoas
// relacionadas a cada ativo e contrato (locatários, administradora e partes com papel no contrato ou no ativo) em
// window.__rzRelacionadosPorAtivo / __rzRelacionadosPorContrato, para a lupa achar pela administradora. Versão anterior: 1.55.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.55.1 … v1.55.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.55.1 (12/11/2026, sessão 20261112-1516-rodrigo-ajustes, demanda 8a7e8fd4) — CORREÇÃO: criarOcorrenciasControleBatch
//   insere com ON CONFLICT DO NOTHING em (item_controle_id, data_prevista_original). Editar um item com parcelas já
//   tratadas e escolher "Salvar e regerar" recriava a parcela tratada e o lote inteiro caía em "duplicate key ...
//   cofre_ocorrencias_controle_unica" — com o item já gravado e as abertas já apagadas. Lote vazio não chama o banco.
// --------------------------------------------------------------------------
// Versões anteriores (v1.55.0 … v1.55.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.52.0 · 18/10/2026
//
// v1.52.0 (18/10/2026, sessão 20261018-2343-carga-silva-l4a, demanda 9404081c, L4-C) — listarTiposAtivo devolve, por tipo,
// os ramos dos usos próprios de ramo que o tipo aceita (ramos_uso), o uso a iniciar em cada ramo (usos_por_ramo) e se o tipo
// aceita uso de renda (tem_uso_renda: aluguel, temporada, arrendamento), que decide o "Aluguel esperado".
// --------------------------------------------------------------------------
// Versões anteriores (v1.51.0 … v1.51.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.51.0 · 14/10/2026
//
// v1.51.0 (usos fatia 3 · subativos, demanda 3022603b, sessão 20261014-1020-usos-fatia3; de acordo do Nicola 14/10) —
// criarImovelEAtivo aceita imovelDados.ativo_principal_id: a unidade nasce dentro do principal.
// --------------------------------------------------------------------------
// Versões anteriores (v1.50.0 … v1.50.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.50.0 · 08/10/2026
//
// v1.50.0 (UX F2.8, demanda ed5accfe, sessão 20261003-1707-ux-base; "Sim. Faça 1 e 2 agora" do Nicola 08/10 20:09; dem 5a84b9aa) — foto publicada de imóvel cadastrado direto como
// ativo vai para a pasta do próprio ativo (<cliente>/<ativo>/<foto>.<ext>); antes só imóvel do cadastro antigo
// tinha pasta e a foto nunca chegava ao link compartilhado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.49.0 … v1.49.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.49.0 · 07/10/2026
//
// v1.49.0 (demanda a30da78b, item 2, sessão 20261007-2025-controles-empresa; plano aprovado pelo Nicola 07/10 20:14) —
// listarItensControleEmpresa (itens com empresa_id, sem ativo/contrato, fora 'sistema') e
// listarSubtiposControleEmpresa (regra de aplicabilidade vínculo:empresa).
// --------------------------------------------------------------------------
// Versões anteriores (v1.48.1 … v1.48.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.48.2 · 07/10/2026
//
// v1.48.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.48.0 … v1.48.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.48.0 · 07/10/2026
//
// v1.48.0 (demanda 9ddb9f34, U2, sessão 20261007-0129-upload-ia-b; "De acordo" do Nicola 07/10 01:29) —
// analisarArquivoComIA aceita opcoes.leituraId (vai como leitura_id: o cofre-extrair-documento 1.11
// guarda o resultado em <cliente>/tmp-ia/<leituraId>.leitura.json). Novas: baixarArquivoDocumento()
// e lerLeituraGuardada() — para retomar a leitura quando o app foi recarregado no meio.
// --------------------------------------------------------------------------
// Versões anteriores (v1.47.0 … v1.47.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.47.0 · 04/10/2026
//
// v1.47.0 (F0.2b do PLANO_UX, demanda 9e4aca28, sessão 20261003-1707-ux-base, "de acordo" do Nicola 04/10 00:22 e 01:03; UXR-29/30) — lerVinculo/restaurarVinculo e restaurarFotoAtivo, para o
// "Desfazer" de desvincular documento e de remover foto (a foto já era só arquivada).
// --------------------------------------------------------------------------
// Versões anteriores (v1.46.0 … v1.46.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.46.0 · 26/09/2026
//
// v1.46.0 (demanda 4a609dbb, entrega 2/3 do lote de 29) —
// buscarItemControlePorId() passa a selecionar cofre_controle_subtipos
// (..., documento_esperado): a ficha do item de controle (cofre-controles.js
// v1.34.0) usa isso pra avisar quando falta documento anexado, aviso que
// hoje só existia na tela de configuração de Subtipos.
// --------------------------------------------------------------------------
// Versões anteriores (v1.45.0 … v1.45.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.45.0 (demanda 43448a36, decisão do Nicola de 22/09: ativo sem
// finalidade de uso entra em Família) — criarImovelEAtivo não grava mais
// 'long_stay' quando a finalidade vem vazia (o imóvel ia para Comercial sem
// ninguém escolher). Vazio fica vazio.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.1 … v1.44.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.44.0 (demanda be42b19f, "componente único de Parte") — buscarParte()/
// atualizarParte() novas: BUG REAL achado por mim revisando o pedido do
// Nicola — abrirFichaParte()/abrirEditarParte() (cofre-controles.js,
// 18/09/2026) já chamavam api.buscarParte()/api.atualizarParte(), mas
// essas 2 funções nunca tinham sido escritas neste arquivo (teriam
// estourado "is not a function" assim que o clique chegasse até elas —
// corrigido junto com o despachante, cofre-app.js v1.35.0, antes de
// entregar).
//
// v1.43.0 (Entrega R.4, PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL v2.0.0
// / ESP v1.3.0 §8.1) — 2 funções novas pro card "Revisão anual de valor" da
// ficha do ativo (cofre-ativos.js v1.58.0): buscarSugestaoRevisaoValor()
// (fn_revisao_valor_sugerir, LEITURA — resolve sozinha a ocorrência aberto
// do ativo quando existe, devolve null quando não há revisão em andamento,
// e o card some) e aplicarRevisaoValor() (fn_revisao_valor_aplicar,
// ESCREVE — grava valor_referencia + valor_revisado_em e dá baixa na
// ocorrência; nunca chamada sozinha pelo card, sempre uma decisão explícita
// do usuário — sugestão aceita, editada ou "manter o valor", RV5).
// migration revisao_valor_funcoes_v1.
//
// v1.42.0 (Entrega A.7, PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL
// v2.0.0 / ESP v1.3.0 §8) — 2 funções novas pro chip "Performance" da
// ficha do ativo (renomeado de "Financeiro" em cofre-ativos.js/ativos-
// markup.js): buscarPerformanceAtivo() (fn_performance_ativo, já existia
// desde A.1 — só não tinha wrapper aqui) e buscarResultadoMensalAtivo()
// (fn_resultado_mensal com p_nivel='ativo', mesma função que resultados.js
// já usa pra carteira/empreendimento). buscarFluxoFinanceiroAtivo() segue
// existindo (nada a ver com Performance) — nenhuma outra tela usa, mas
// não foi removida por não ser desta entrega.
//
// v1.41.0 (Fase R / Entrega R.3, 20/09/2026) — iniciarRevisaoValorAtivo(),
// nova: wrapper de fn_revisao_valor_ativo_iniciar (migration revisao_valor_
// ativo_iniciar_v1). Esqueleto sem IA — cria o item de controle anual do
// ativo a partir da data de última revisão informada pelo usuário; a
// sugestão da IA (R.4) fica pra depois de B1.1 (indicador_valores ainda
// não existe).
//
// v1.40.0 — NOVO (Entrega 0.1 da frente Resultados/Mercado/Fiscal,
// PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL v2.0.0) —
// criarImovelEAtivo() passa a gravar `cib` (coluna nova em cofre_ativos,
// migration fiscal_cofre_ativos_cib_v1) já na criação do ativo; a edição
// (atualizarAtivo, passthrough de patch) não precisou de mudança.
//
// v1.39.0 — demanda 0b2fd53a (3º consumidor do padrão antigo, achado em
// QUA-01 na correção de cofre-documentos.js v2.16.0): listarSubtiposControle()
// filtrava por tipo_ativo_aplicavel (campo quase sempre vazio, .or() que na
// prática não filtrava nada) quando chamada com `tipoAtivo` — usado pelo
// seletor de subtipo do form "Novo item de controle" (cofre-controles.js::
// abrirFormControle()). Trocado por cofre_subtipo_aplicabilidade (mesma
// fonte de listarAplicabilidadeSubtipos() logo abaixo), com a MESMA regra
// de cofre-documentos.js: só entra se houver vínculo explícito subtipo ×
// tipo de ativo. Confirmado no banco que os 10 subtipos sem vínculo nenhum
// são todos titular_escopo=empresa/contrato — não regridem.
//
// v1.38.0 — listarAplicabilidadeSubtipos() nova (cofre_subtipo_aplicabilidade,
// só linhas ativas): fonte real de aplicabilidade por tipo de ativo, pro
// upload de documento (cofre-documentos.js v2.16.0) parar de ler o campo
// antigo tipo_ativo_aplicavel. Corrigido também o VERSAO (const) que tinha
// ficado em 1.37.1 na rodada anterior — o header já estava em 1.37.2, o
// v-check é que não tinha acompanhado.
//
// v1.37.2 — listarModelosItemControle(): order() trocou tipo_ativo (campo
// deprecated, formulário de Modelos de controle parou de gravar nele — ver
// changelog de cofre-controles.js v1.26.0) por escopo_valor.
//
// v1.37.1 — BUG REAL (print do Nicola, ficha de ativo com 2 chips
// "Documento" idênticos em vez do nome de cada categoria): listarCategorias()
// filtrava só `cliente_id = clienteId`, nunca batendo com as categorias
// globais (cliente_id NULL = catálogo padrão Raiz — hoje as 34 únicas que
// existem no banco). Corrigida pro mesmo `.or('cliente_id.is.null,cliente_id.eq.…')`
// já usado em listarSubtiposControle/listarModelosItemControle/ativo_tipos.
// Ver changelog completo junto da função, mais abaixo.
//
// v1.37.0 — buscarCandidatosContrato() nova (ver changelog junto da função,
// mais abaixo): "Vincular a" um documento nunca teve busca por Contrato,
// só Ativo/Imóvel — achado no relato do Nicola sobre o seletor de vínculo.
//
// v1.36.2 — bug real achado ao investigar print do Nicola: o Map de
// buscarResumoImoveisParaCards() usava `entidade_origem_id` como chave,
// mas ativoCardHtml() (cofre-ativos.js) sempre leu por `a.id` — nunca
// batia, pra NENHUM imóvel. Chave trocada pra `id`, vínculo de contrato
// trocado pra `contratos.ativo_id` (cobre legado + nativo). Ver
// changelog completo dentro da própria função.
//
// v1.36.1 — ver changelog junto de buscarContratosDoAtivo() abaixo: função
// renomeada de verdade (estava só no nome, causava TypeError na aba
// Contratos da ficha do ativo — achado real do Nicola).
//
// v1.35.0 — Onda 12 (pedido explícito 16/09/2026: "quero que exista já
// definitivamente apenas um caminho de escrita, que seja na tabela de
// ativos... quero deixar a tabela de imóveis totalmente isolada por um
// tempo... se possível, alterar o nome dela pra ficar aguardando ser
// deletada"). criarImovelEAtivo() parou de chamar fn_criar_ativo/inserir
// em `imoveis` — grava direto em cofre_ativos, sem vínculo nenhum com
// `imoveis` (imóvel novo nasce nativo). BUG REAL evitado: fn_criar_ativo
// sempre gravava tipo_ativo='imovel' (nem predial nem territorial) —
// tipoAtivo agora é parâmetro explícito. atualizarImovel() aposentada
// (sem chamador — salvarEdicaoAtivo grava tudo em cofre_ativos agora,
// vinculado ou não). buscarResumoImovelOrigem/buscarResumoImoveisParaCards
// simplificadas — sem fallback pra `imoveis` (backfill de 1x já fechou
// os gaps, ver migration onda12_backfill_dados_especificos_pre_isolamento).
// `imoveis` não é mais escrita nem lida por nenhuma função viva deste
// arquivo (as 2 que ainda mencionam a tabela, atualizarImovel e o delete
// em imoveis.js, estão sem chamador).
//
// v1.34.0 — Onda 12, continuação (pedido "continuar" — fecha o
// bloqueio registrado na entrega anterior). buscarResumoImovelOrigem e
// buscarResumoImoveisParaCards migradas pra `cofre_ativos`. Achado que
// destravou tudo: uso/tipo_locacao/cib (os 3 campos sem equivalente em
// cofre_ativos) estão 100% vazios hoje — 0 dos 104 imóveis, em qualquer
// tenant, têm qualquer um dos 3 preenchido, e nenhum formulário do app
// (nem o antigo nem o novo) jamais teve campo pra editá-los. Não era
// dado represado — eram 3 colunas mortas. Saíram de vez do retorno de
// buscarResumoImovelOrigem. IPTU usa o mesmo fallback já validado em
// carregarImoveisSupabase (cofre_itens_controle primeiro, imoveis.iptu
// só se o item ainda não tiver valor). Código do IPTU continua narrow-lendo
// `imoveis` (13/104 têm valor real, sem equivalente em item de controle
// ainda). buscarResumoImoveisParaCards: status/tipo/empreendimento
// migraram; a foto de capa CONTINUA lendo imoveis.fotos[0] de propósito
// (cofre_ativo_fotos grava em 3 buckets diferentes por linha — gerar
// signed URL em lote pra uma lista inteira não é tão simples quanto os
// outros campos, fica pra quando essa frente evoluir).
//
// v1.33.0 — Onda 12 (pedido explícito 16/09/2026: "troque as leituras
// para eliminar de vez a tabela [imoveis]... não inverta a lógica... não
// elimine ainda"). 4 funções trocaram de fonte pra `cofre_ativos`:
// resolverNomesDeEntidades (ramo imóvel), buscarCandidatosImovel,
// buscarImovelPorId, listarImoveisDoCliente — todas devolvem `id` como
// entidade_origem_id (== imoveis.id, mesmo espaço de sempre; contratos.
// imovel_id e afins têm FK pra `imoveis`, não mudou). buscarResumoImovelOrigem
// e buscarResumoImoveisParaCards CONTINUAM em `imoveis` de propósito —
// uso/tipo_locacao/cib não têm equivalente em cofre_ativos (uso lá é
// coluna GERADA com outro significado, mapear direto mostraria valor
// errado) — registrado como pendência de arquitetura. atualizarImovel
// não mudou — escrita continua em `imoveis`, decisão explícita de não
// inverter agora.
//
// v1.32.0 — Onda 12, E15.3 (pedido explícito 16/09/2026: "siga direto pra
// apontar a vitrine pra tabela de ativos, mesmo que quebre momentaneamente
// — não há consumo real de cliente hoje pra vitrine"). alternarPublicarVitrineFoto()
// simplificada: parou de ler/gravar `imoveis.fotos` — a vitrine pública
// passa a ler cofre_ativo_fotos direto (RLS nova, migration
// e15_3_vitrine_publica_cofre_ativos_v1, + GRANT SELECT pra anon em
// cofre_ativos/empreendimentos, que faltava de origem). Esta função só
// cuida do arquivo no bucket público e da flag publicar_vitrine agora —
// a linha em cofre_ativo_fotos já É o registro do que está publicado,
// não precisa de 2ª cópia em `imoveis`.
//
// v1.31.0 — Onda 12, E15.2.1 ("criar imóvel novo" dentro do formulário
// unificado, fechando o item 2.1 do handoff — o que ainda mantinha
// imoveis.js vivo). criarImovelEAtivo(clienteId, nomeExibicao,
// imovelDados, tipoDetalheId, dadosEspecificos) nova — chama
// fn_criar_ativo (RPC estendida na mesma sessão, migration
// e15_2_1_fn_criar_ativo_completa_imovel_v1) em vez de inserir direto em
// `imoveis`: reaproveita o "motor único" que já existia pro wizard
// antigo (checagem de limite de plano incluída), agora completo com
// tipo_detalhe_id/dados_especificos, que ele nunca soube preencher.
//
// v1.30.0 — PLANO_IMPLEMENTACAO v1.0, etapa E15.2, conclusão.
// atualizarImovel(id, patch) nova — write-target do formulário
// unificado pra imóvel VINCULADO (grava em `imoveis`; trigger no banco
// espelha pra cofre_ativos sozinho).
//
// v1.29.0 — PLANO_IMPLEMENTACAO v1.0, etapa E15.2. listarEmpreendimentos/
// criarEmpreendimentoRapido novas — mesmo padrão de listarPartesCliente/
// criarParteRapida, pro seletor de empreendimento no form de ativo.
//
// v1.28.0 — PLANO_IMPLEMENTACAO v1.0, etapa E14.4. listarContatos/
// criarContato/atualizarContato/excluirContato saíram (só operavam
// cofre_contatos_acionamento). listarContatosPorItemControle manteve o
// nome, trocou de fonte (RPC fn_partes_do_item_controle). encontrarOuCriarParte
// nova — find-or-create por nome, usada pelo fluxo de sugestão de
// contato por IA (cofre-documentos.js) pra não duplicar parte a cada
// documento novo da mesma seguradora/corretora.
//
// v1.27.0 — PLANO_IMPLEMENTACAO v1.0, etapa E14.3, Onda 12. 2 funções
// novas: resolverPartePadrao (lê cofre_partes_padrao direto, com a nome
// junto, pra achar a parte padrão certa pro subtipo+município/UF do
// ativo) e materializarPartePadrao (RPC fn_parte_padrao_materializar —
// find-or-create idempotente por tenant). buscarItemControlePorId ganha
// codigo_ibge_municipio/uf no join com cofre_ativos — precisava disso
// pra resolver a parte padrão certa.
//
// v1.26.0 — PLANO_IMPLEMENTACAO v1.0, etapa E5 (decisão do Nicola,
// "pode evoluir" — Onda 6 do plano). Nova listarTiposAtivo(clienteId):
// busca ativo_tipos + ativo_tipos_campos (catálogo criado na E4.1/E4.4,
// até aqui só usado pra estampar tipo_detalhe_id retroativamente — nunca
// tinha um consumidor no front). cofre-validacoes.js v2.0.0 usa isto pra
// alimentar o cache que passa a decidir rótulo/ícone/campos por tipo de
// ativo, com fallback pras constantes hardcoded se a busca falhar (R1 do
// plano). Uma chamada só, 2 tabelas pequenas (36+45 linhas) — cache de
// sessão, não precisa buscar de novo a cada tela.
//
// v1.25.0 — PLANO_IMPLEMENTACAO v1.0, etapa E0.2 (achado A8):
// listarSubtiposControle() ganha o parâmetro opcional `tipoAtivo` e filtra
// por cofre_controle_subtipos.tipo_ativo_aplicavel. O array já estava
// preenchido no catálogo desde a criação e nunca era usado — o seletor de
// subtipo mostrava os 109 subtipos em qualquer ativo. Chamada sem o
// parâmetro mantém o catálogo completo (assinatura antiga preservada).
//
// v1.24.0 — MOTOR CENTRAL DE ALERTAS, Fase 3: nova buscarAlertasDoAtivo(),
// ponte pra fn_alertas_do_ativo (banco) — alertas contextualizados na
// ficha do ativo (ver cofre-ativos.js). Nenhuma função existente mudou.
//
// v1.23.0 — A.9 (transição imóveis → ativos, passo 1 de 5): publicação real
// na vitrine. alternarPublicarVitrineFoto era um stub — só marcava a flag,
// nunca copiava o arquivo nem sincronizava `imoveis.fotos` (a vitrine
// pública, sem login, lê direto dessa coluna). Agora copia o arquivo do
// bucket privado (cofre-documentos) pro público (imoveis-fotos, o mesmo já
// usado pelas fotos antigas) e sincroniza a URL — só o que está marcado fica
// exposto. Despublicar reverte os dois lados. Ganhou o parâmetro clienteId
// (este arquivo não importa `estado` — quem chama já tem).
//
// v1.22.0 — Documentos arquivados (pendência: contagem do alerta incluía
// arquivados, tela de "sem vínculo" nunca mostrava). listarDocumentosArquivados
// (status='excluido' — mesmo RLS já libera pra quem tem cofre.editar/cofre.excluir,
// sem migration), restaurarDocumento (volta pra 'ativo'), excluirDocumentoDeVez
// (agora sim: apaga o arquivo do Storage quando havia, remove os vínculos e a
// linha — DELETE físico). Quem chama registra o log ANTES (mesmo padrão de
// excluirDocumentoAtual, que já existia e não mudou de comportamento) — a
// função em si não loga, porque depois do DELETE não haveria mais documento_id
// pra referenciar num log gravado depois.
//
// v1.21.0 — A.10 (Encerrar × Excluir, PROPOSTA v2.2): listarItensControleAtivo
// ganha `incluirEncerrados` (default false — comportamento de sempre);
// encerrarItemControle (= o antigo arquivar, ativo=false; o trigger
// trg_item_controle_encerrar apaga as ocorrências abertas e as despesas
// previstas delas); reabrirItemControle (ativo=true); excluirItemControleDeVez
// (DELETE físico — o banco bloqueia com P0001 se houver ocorrência concluída;
// FK em cascata apaga as abertas). arquivarItemControle fica como alias.
//
// v1.20.0 — "Falha no upload: Failed to fetch" com PDF pelo Android (Nicola,
// 10/09). uploadArquivoDocumento() ficou robusto: (1) lê o arquivo pra
// memória ANTES de subir — no Android/Chrome o File vindo do seletor pode
// ficar inválido depois de um await (o hash já tinha lido; a 2ª leitura no
// fetch falhava); (2) contentType por extensão quando file.type vem vazio
// (comum em PDF vindo de outro app); (3) 1 retry automático em falha de
// rede, com 1,2 s de espera; (4) mensagem de erro em português.
//
// v1.19.0 (Motor Documental fase 3) — listarCatalogoSubtipos() (catálogo
// global de cofre_controle_subtipos com campos/regra/padrões, pra tela de
// confirmação e caminho sem IA); analisarArquivoComIA ganha opções
// {tipoAtivo, ativoId, classificacaoForcada, motor}; registrarExtracaoMotor()
// grava pela RPC nova (subtipo_codigo, campos, validacoes, execucao_ia,
// prompt_versao, canal) e leva dados_estruturados pro documento;
// mesclarIdentificadoresAtivo() grava CPF/placa/RENAVAM/chassi no ativo pra
// o próximo documento casar por identificador forte.
//
// v1.18.0 (A.12/A.13) — listarCategoriasGabarito() (linhas globais de
// cofre_categorias, cliente_id null: padrões de manter arquivo / controle);
// analisarArquivoComIA(storagePath, mime) (cofre-extrair-documento 1.5 em
// modo pré-insert — antes de gravar cofre_documentos); registrarExtracao()
// (RPC fn_cofre_registrar_extracao: auditoria gravada depois do insert, já
// com status_revisao/revisado_por). analisarDocumentoComIA(documentoId)
// mantida pra compatibilidade.
//
// Versão anterior: 1.17.0
//
// v1.17.0 — buscarResumoImoveisParaCards: imóveis e contratos em paralelo.
//
// v1.16.0 — reaproveita window.__raizDbAuth quando roda dentro do App
// (GoTrueClient duplicado, fatia 7). Standalone inalterado.
//
// v1.15.0 — gerarSignedUrl resolve bucket 'externo' (URL como está) e
// 'imoveis-fotos' (público, getPublicUrl) — fotos migradas do cadastro antigo.
//
// v1.14.0 — funções novas pro chip "Partes" do item de controle:
// listarPartesCliente (todas as partes do cliente, não só sócios
// internos), buscarPartesDoItemControle/salvarPartesItemControle (RPCs
// fn_partes_do_item_controle/substituir_partes_item_controle),
// criarParteRapida (nome só, mesmo espírito do fornecedor "+ Novo" do
// popup de despesa em index.html).
//
// v1.13.0 — salvarPropriedadeImovel() removida (função morta desde a
// v1.12.0 — nada mais chamava). Comentários da função de leitura
// corrigidos (não decide mais entre 2 tabelas, só lê propriedade_ativo).
//
// v1.12.0 — listarPessoasInternas() ganhou percentual_cotas_empresa no
// select (pedido explícito: formulário de Novo Ativo precisa pré-popular
// a divisão societária com o sócio de maior cota, mesmo default do
// formulário antigo de imóvel). salvarPropriedadeImovel() mantida no
// arquivo mas sem chamador ativo agora (chip passou a gravar só em
// propriedade_ativo, "no chip de propriedade, só apresente o dos
// ativos") — não removida porque a RPC por trás (substituir_propriedade_
// imovel) continua ativa noutro lugar do App (popup "Divisão Societária"
// da ficha antiga do imóvel) e pode ser útil se esse popup for corrigido
// (ver achado reportado ao Nicola: hoje ele grava num campo
// imoveis.divisao que não existe no schema — bug pré-existente, não
// desta sessão).
//
// v1.11.0 — chip "Propriedade" (NOVO, pedido explícito: "todos os
// ativos devem ter a definição da propriedade com % de sócio na tabela
// correspondente"): buscarPropriedadeDoAtivo() (lê fn_propriedade_do_ativo,
// que decide sozinha propriedade_imovel vs propriedade_ativo),
// salvarPropriedadeAtivo()/salvarPropriedadeImovel() (escrita, 1 RPC
// cada, nenhuma reescrita da lógica existente pro caso imóvel),
// listarPessoasInternas() (sócios internos pro seletor do editor).
//
// v1.10.0 — buscarFluxoFinanceiroAtivo(ativoId): nova, pedido explícito
// ("adicione a um ativo um novo chip de fluxo financeiro"). Chama a RPC
// fn_fluxo_financeiro_ativo (nova, SECURITY INVOKER — RLS de cliente_id
// já existente em mensalidades/contratos/lancamentos/partes faz o
// isolamento sozinha, sem precisar elevar privilégio). Só LEITURA — a
// escrita (novo lançamento) não duplica lógica aqui, é sempre uma ponte
// pra abrirNovaDespesa() do App (index.html), mesmo princípio já usado
// em abrirGestaoImovel(). Testado como authenticated real antes de
// entrar (SET LOCAL ROLE authenticated + RLS), não só via este client
// SECURITY INVOKER assumido.
//
// v1.9.0 — buscarResumoImoveisParaCards(clienteId): nova, pedido
// explícito ("perdeu a formatação da lista... como referência a lista
// de imóveis antiga") — alimenta o enriquecimento visual dos cards de
// ativos do tipo imóvel na lista unificada. 1 query só (join embutido),
// nunca por card.
//
// v1.8.0 — buscarContratosDoImovel(imovelId): nova, pedido explícito
// ("evoluir a exemplo do protótipo") — alimenta a aba Contratos nova da
// ficha do ativo. Leitura pura, mesma tabela/RLS que o App já usa.
//
// v1.7.0 — buscarResumoImovelOrigem(imovelId): nova, busca uso/tipo_locacao/
// iptu/valor_mercado/codigo_iptu de imoveis — fecha a lacuna da ficha do
// ativo não trazer esses campos pra imóvel vinculado (ver changelog de
// cofre-ativos.js v1.4.0 pro consumo). Erro engolido de propósito (retorna
// null) — se o imóvel de origem não existir mais, a ficha não deve quebrar.
//
// v1.6.0 — nova marcarAtivoVendido(id): muda cofre_ativos.status pra
// 'vendido' e desativa em cascata cofre_itens_controle.alerta_ativo dos
// itens vinculados — pedido explícito do Nicola. Ver cofre-ativos.js
// v1.3.0 pro fluxo completo (confirm, toast, disparo de
// cofre:recarregar-eventos).
//
// v1.5.0 — criarSubtipoControle() e atualizarSubtipoControle() ganham
// parâmetro documentoEsperado (default false), gravado em
// cofre_controle_subtipos.documento_esperado — ver changelog de
// cofre-controles.js v1.7.0 pro fluxo completo.
//
// v1.4.2 — REVISÃO DE DESIGN (pedido explícito): listarOcorrenciasAbertasComItem()
// ganhou embed aninhado cofre_ativos(nome_exibicao, tipo_ativo) dentro
// de cofre_itens_controle — o card de alerta da Home/Alertas agora
// mostra o nome e o tipo (ícone) do ativo, não só o título do item.
//
// v1.4.1 — BUG FIX CRÍTICO (achado pelo usuário): listarOcorrenciasAbertasComItem()
// fazia um embed comum (LEFT JOIN) de cofre_itens_controle, sem !inner —
// em PostgREST isso só decide se o objeto embutido vem null ou
// preenchido, NÃO filtra a linha pai pela coluna do filho. Resultado:
// excluir um item de controle (arquivarItemControle, soft-delete —
// ativo=false, nunca mexe nas ocorrências) deixava as ocorrências
// ABERTAS desse item pra sempre nos resultados, porque nada filtrava
// por cofre_itens_controle.ativo. Corrigido com
// `cofre_itens_controle!inner(...)` + `.eq('cofre_itens_controle.ativo', true)`.
// Como esta função alimenta estado.ocorrenciasAbertas (fonte única
// consumida por Home/KPIs, card do Ativo na lista, e tela cheia de
// Alertas), 1 correção resolveu os 3 sintomas relatados de uma vez.
//
// v1.4.0 — MODELOS DE ITEM DE CONTROLE POR TIPO DE ATIVO (pedido
// explícito): listarModelosItemControle()/criarModeloItemControle() —
// mesmo padrão de escopo (global + cliente) de listarSubtiposControle.
// Depende de migration cofre_modelos_item_controle_v1.
//
// v1.3.0 — GESTÃO DE SUBTIPOS DE ITEM DE CONTROLE (pedido explícito):
// nova criarSubtipoControle() — sempre grava com cliente_id do tenant
// atual (nunca null, reservado ao catálogo-base compartilhado), codigo
// gerado por slug do nome com retry de sufixo se colidir (UNIQUE
// (cliente_id, codigo) no banco). Precisou de policy de escrita nova
// (cofre_controle_subtipos_write_policy_v1) — a tabela só tinha SELECT.
//
// v1.2.1 — BUG FIX CRÍTICO (não documentado aqui na hora — só no
// changelog do cofre.html v1.8.1; corrigido agora, tarde, mas correto):
// listarOcorrenciasAbertasComItem() selecionava `alerta_habilitado` de
// dentro de `cofre_itens_controle` — coluna que NUNCA existiu ali (é
// `alerta_ativo`; `alerta_habilitado` é de `cofre_ocorrencias_controle`,
// tabela diferente). Causava 400 Bad Request em toda carga da Visão
// Geral do Cofre. Confirmado contra o schema live do Supabase antes de
// corrigir, não o dump do projeto (pode estar desatualizado).
//
// v1.2.0 — LIMPEZA v6: removida listarOcorrenciasAbertas() duplicada
// (função correta e em uso é listarOcorrenciasAbertasComItem, de sessão
// anterior). Nova criarOcorrenciasControleBatch() — geração de múltiplas
// ocorrências de uma vez (horizonte de 120 dias, ver cofre-controles.js).
//
// v1.1.3 — CORREÇÃO DE BUG: migration_cofre_alarmes_fase1_nucleo_v1 deu
// GRANT só pra service_role nas tabelas de controle, esquecendo
// authenticated — Postgres barrava com "permission denied" antes mesmo de
// avaliar a RLS. Corrigido em migration_cofre_alarmes_fix_grants_v3
// (banco). Também: atualizarEvento/excluirEvento/listarEventosPorItemControle,
// atualizarItemControle/arquivarItemControle/buscarItemControlePorId,
// listarContatosPorItemControle — suporte à ficha própria de Item de
// Controle (ver cofre-controles.js v1.1.0).
//
// v1.1.2 — arquivarAtivo() (soft-delete de ativo, mesmo padrão de
// excluirDocumentoAtual: UPDATE status='arquivado', nunca DELETE físico).
//
// v1.1.1 — funções de acesso a cofre_itens_controle/cofre_ocorrencias_controle/
// cofre_controle_subtipos/históricos (módulo de Alarmes, Fase 1 núcleo).
// Escrita direta via Supabase client, protegida por RLS já aplicada em
// migration_cofre_alarmes_fase1_nucleo_v1 — sem RPC dedicada nesta rodada.
//
// Única camada que fala com o Supabase. cofre-ativos.js/cofre-documentos.js/
// cofre-navegacao.js chamam funções daqui — nenhuma delas monta uma query
// supabase-js diretamente (Diretriz Arquitetural — Passo 2: responsabilidade
// única por módulo).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/cofre-app.js`

//
// Versão anterior: 1.47.0 · 09/10/2026
//
// v1.47.0 (UX F2.3b, demanda fcd3008d, sessão 20261003-1707-ux-base; plano F2.3 aprovado pelo Nicola 09/10 20:52 ("Estou de acordo com f2.3 e opcao a")) —
// "abrir-busca-global" abre a busca universal do app (rzAbrirBuscaUniversal) quando ela existe; no
// cofre.html avulso continua o popup. Ponte window.rzBuscaCofre: ativos e documentos para a busca do Hoje.
// --------------------------------------------------------------------------
// Versões anteriores (v1.46.0 … v1.46.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.46.0 · 09/10/2026
//
// v1.46.0 (UX F2.3a, demanda fcd3008d, sessão 20261003-1707-ux-base; "Estou de acordo com f2.3 e opcao a" do Nicola 09/10 20:52) —
// "abrir-busca-ativos" abre a busca em Sheet (ativos.abrirBuscaAtivos) quando o app tem Sheet; no
// cofre.html avulso continua o popup de sempre.
// --------------------------------------------------------------------------
// Versões anteriores (v1.45.0 … v1.45.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.45.0 · 08/10/2026
//
// v1.45.0 (UX F2.8, demanda ed5accfe, sessão 20261003-1707-ux-base; "Sim. Faça 1 e 2 agora" do Nicola 08/10 20:09) — "+" de Ativos: "Montar vitrine" vira "Compartilhar imóveis".
// --------------------------------------------------------------------------
// Versões anteriores (v1.44.1 … v1.44.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.44.2 · 07/10/2026
//
// v1.44.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.44.0 … v1.44.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.44.0 · 06/10/2026
//
// v1.44.0 (frente D, fatia D2 — demanda 860233ca; sessão 20261006-2348-setup-d2; "Estou de acordo" do
// Nicola 06/10 23:48) — o + de Ativos ganha "Configuração inicial" (código cofre.configuracao_inicial;
// sem ele, aparece com cadeado e motivo). O evento cofre:abrir-configuracao-inicial (disparado pelo
// index.html: + de Contratos e alerta "Nenhum ativo cadastrado") abre a mesma tela, que vive em
// js/configuracao-inicial.js e só carrega quando é usada (UI-05).
// --------------------------------------------------------------------------
// Versões anteriores (v1.43.0 … v1.43.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.43.0 · 03/10/2026
//
// v1.43.0 (F0.3, demanda 29bed5eb, sessão 20261003-1707-ux-base, "de acordo" do Nicola 03/10 23:57) — nome único da IA: o atalho do bot abre "Raiz IA no WhatsApp" pelo
// adaptador (rzDev, UXR-40), com a saudação nova.
// --------------------------------------------------------------------------
// Versões anteriores (v1.42.0 … v1.42.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.42.0 · 03/10/2026
//
// v1.42.0 (demanda d3260b23, testes reprovados pelo Nicola em 03/10/2026 23:02, sessão 20261003-2305-controles-despesa-b) — "Voltar ao ativo"
// a partir de um item de controle caía no chip Resumo: voltarFichaItemControle já
// trocava para o chip Controles, mas o listener de cofre:recarregar-eventos reabria a
// ficha com o chip padrão. Agora a ficha é reaberta no chip que estava aberto.
// --------------------------------------------------------------------------
// Versões anteriores (v1.41.0 … v1.41.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
//
// v1.41.0 (demanda 1163097a, retorno do piloto) — dispatcher ganha os
// cases 'fa-info-situacao-uso' e 'fa-info-destinacao' → ativos.
// abrirInfoSituacaoUso()/abrirInfoDestinacao() (cofre-ativos.js v1.67.0),
// ícones (i) dos campos "Situação de uso" e "Destinação (NFS-e)" no
// bloco "+ Mostrar mais campos" do formulário de imóvel/ativo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.1 … v1.40.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.40.0 (demanda ec7d8a9f, item 5 do retorno do piloto — Nicola: "Pode
// executar as demandas dos itens 1, 2, 4, 5 e 6 tb", 28/09/2026) — case
// novo 'ativo-toggle-mais-campos' → ativos.alternarCamposAvancadosImovel
// (cofre-ativos.js v1.66.0), botão "+ Mostrar mais campos" do bloco
// imóvel no formulário de ativo.
//
// v1.39.0 (demanda 2bb6705e, item 6 do retorno do piloto — Nicola: "Pode
// executar as demandas dos itens 1, 2, 4, 5 e 6 tb", 28/09/2026) — case
// novo 'fa-info-cib' → ativos.abrirInfoCib() (cofre-ativos.js v1.65.0),
// ícone (i) do rótulo "CIB (NFS-e)" no formulário de imóvel/ativo.
//
// v1.38.0 (demanda ed2774ee, entrega 2/3 do lote de 29) — dispatcher ganha
// o case 'ic-subtipo-mudou' (controles.aoMudarSubtipoControleForm): trocar
// o subtipo no formulário de novo item de controle passa a sugerir a
// antecedência padrão dele. Depende de ativos-markup.js v1.47.0 (listener
// data-action-change no <select id="ic-subtipo">).
//
// v1.37.0 (demanda 176b3145 — padronizar experiência de Parte em todos
// os locais, pedido explícito do Nicola) — case 'abrir-ficha-parte' não
// abre mais a Ficha (view) como tela intermediária: chama
// window.abrirFormParteSheet() (index.html) direto, o mesmo form de
// edição da aba Configurações › Partes. Ver changelog de index.html
// v1.244.0 pra o resto do rollout desta demanda (lista de Partes, chip
// Partes do contrato, listener cofre:abrir-ficha-parte).
//
// v1.36.0 — BUG REAL achado ao vivo pelo Nicola testando o wrapper de
// escrita (22/09/2026): "alterei o tipo empreendimento de um ativo, e
// não refletiu na lista de imóveis". Causa: o listener de
// 'cofre:recarregar-ativos' já recarregava `estado.ativos` certo, mas a
// LISTA (renderAtivosLista, cofre-ativos.js) não agrupa/exibe a partir
// desse array — ela lê `resumoImoveisPorId`, um Map de cofre-ativos.js
// carregado 1x só no boot ('cofre:dados-carregados') com empreendimento/
// status/tipo/finalidade/foto/contrato principal de cada imóvel, nunca
// invalidado depois de uma escrita. Mesma classe de bug de
// estado.ativoEmFoco (fix v1.61.0 de cofre-ativos.js) e do chip "Fiscal
// OK" (fechamento.js) — variável de módulo cacheada 1x que nunca
// reseta. Fix: o listener agora chama carregarResumoImoveisParaCards()
// (cofre-ativos.js, já existia, exportada) em vez de renderAtivosLista()
// solto — ela recarrega o Map E re-renderiza a lista sozinha, preservando
// o filtro/chip que a pessoa tinha selecionado (bônus: a chamada antiga
// também resetava o filtro a cada edição, sem querer).
//
// v1.35.0 (demanda be42b19f — BUG REAL achado por mim revisando o pedido
// do Nicola de padronizar o componente de Parte) — case novo
// 'abrir-ficha-parte' → controles.abrirFichaParte(). O data-action já
// existia na linha de cada parte dentro do item de controle
// (montarPartesItemControle, cofre-controles.js v1.18.0, 18/09/2026), mas
// nunca teve case correspondente aqui — o clique não fazia NADA, nem
// erro no console. Era a causa real do "clicar numa parte listada
// deveria abrir um resumo" (a função abrirFichaParte já existia e já
// era completa).
//
// v1.34.0 (demanda 44f30857, item 2) — case novo 'fa-info-performance' →
// ativos.abrirInfoPerformanceAtivo() (cofre-ativos.js v1.60.0), ícone (i)
// do card Performance do chip Performance da ficha do ativo.
//
// v1.33.0 (Entrega R.4) — 3 cases novos pro card "Revisão anual de valor"
// do chip Performance da ficha do ativo (cofre-ativos.js v1.58.0):
// 'fa-revisar-valor' → abrirRevisarValor() (abre o sheet com a sugestão da
// IA já calculada, RV4); 'fa-revisao-adiar' → adiarRevisaoValor(); 'fa-
// revisao-manter' → manterValorRevisao(). Nenhuma leva dataset — as 3
// funções leem o estado local do módulo (`revisaoValorAtual`, carregado
// junto com o resto da Performance).
//
// v1.32.5 (pedido explícito, 18/09/2026: "Nos detalhes do arquivo deve ser
// possivel editar o nome. Tanto nos anexos de contrato, quanto ativos, itens
// de controle e os demais") — case novo 'editar-nome-documento-atual' →
// docs.editarNomeDocumentoAtual() (cofre-documentos.js v2.18.0), lapiseira
// nova ao lado do #fd-nome na Ficha do Documento. FIX de passagem: VERSAO
// (const) estava em '1.32.3' enquanto o cabeçalho já apontava '1.32.4' —
// mesmo tipo de deslize de v-check já visto em cofre-api.js — corrigido
// junto, os dois number agora batem de novo.
//
// v1.32.4 — case novo 'modelo-categoria-mudou' →
// controles.aoMudarCategoriaModeloControleForm() — acompanha a troca do
// formulário de Modelos de controle pra escopo_tipo/escopo_valor
// (cofre-controles.js v1.26.0).
//
// v1.32.3 — PLANO_IMPLEMENTACAO v1.0, etapa E14.4: 7 cases de contato-
// item saíram do despachante, 1 novo (acionar-parte-item-direto) no
// lugar. Listener 'cofre:recarregar-contatos' removido — só reatribuía
// estado.contatos, que nada no app lê (achado ao investigar).
//
// v1.32.2 — PLANO_IMPLEMENTACAO v1.0, etapa E14.2: case novo
// 'ic-freq-mudou' → controles.aoMudarFrequenciaItemControle().
//
// v1.32.1 — PLANO_IMPLEMENTACAO v1.0, etapa E5: 2 cases novos no
// despachante de data-action-change, pro 2º seletor (tipo específico)
// que cofre-ativos.js v1.33.0 acrescenta ao form de ativo — um pro form
// de criar, outro pro de editar (prefixos de campo diferentes).
//
// v1.32.0 — BUG REAL achado pelo Nicola (10/09): "Documentos arquivados"
// (v1.31.0) tinha ido pro modal-menu-conta de ativos-markup.js — morto
// desde a v1.115.0 do index.html, quando o menu de Conta virou sheet
// dinâmico (abrirMenuConta()/abrirMenuTiposModelos()). Corrigido no lugar
// certo: 'arquivados' novo no listener cofre:abrir-configuracao, chamado
// por abrirConfiguracaoCofre('arquivados') a partir do menu real (index.html
// v1.165.0). O botão velho fica em ativos-markup.js — mesmo padrão de outras
// telas mortas do projeto (ex.: tab-imoveis), não escopo desta correção.
//
// v1.31.0 — Documentos arquivados: dispatch novo pras 5 ações da tela
// (cofre-documentos.js 2.11.0 / ativos-markup.js 1.27.0).
//
// v1.30.0 — A.10: ações novas do item de controle (cofre-controles.js 1.20.0):
// filtrar-controles-encerrados (chip Ativos/Encerrados no card), encerrar-item-
// controle-atual, reabrir-item-controle-atual. 'excluir-item-controle-atual'
// continua (agora é exclusão de verdade, com guarda no banco).
//
// v1.29.0 (A.24) — despacho: up-pdf-destravar e up-pdf-sem-leitura (PDF com senha).
//
// v1.28.0 — quality gate (up-tentar-outra-foto, up-enviar-assim-mesmo) e
// criar ativo a partir do documento (uc-criar-ativo, uc-cancelar-criar-ativo).
//
// v1.27.0 (Motor Documental fase 3) — despacho: uc-tipo-doc-mudou,
// uc-validade-mudou (change) e uc-reler-tipo (click) do #modal-confirmar-upload.
//
// v1.26.0 (A.12/A.13) — despacho do upload novo (cofre-documentos 2.0.0):
// up-escolher-camera / up-escolher-arquivo, cancelar/salvar-confirmacao-
// upload, uc-categoria-mudou, uc-controlar-mudou, uc-ctl-tipo-mudou,
// uc-ctl-subtipo-mudou, uc-vinculo-ia-mudou; listener de change no #up-camera.
// SAÍRAM: salvar-upload, ignorar/aplicar-sugestoes-ia (modal removido).
//
// Versão anterior: 1.25.4
//
// v1.25.4 — constante VERSAO sincronizada com o header (estava presa em uma
// versão anterior desde o bump do header; ⚙️ › Versões lia a constante e
// acusava "cache segurou" sem haver cache). gerar_versoes.py v1.3 agora
// trava a entrega se header ≠ VERSAO.
//
// Versão anterior: 1.25.3 · 04/09/2026
//
// v1.25.1 — expõe window.rzAbrirUploadContextualComFlag (upload com/sem
// IA pra chamadores fora de Ativos — sheet de Anexos do contrato).
//
// v1.25.0 (fatia 7) — case 'abrir-acoes-ativos' ("+" da aba abre sheet) e
// evento 'cofre:abrir-upload-home' (upload livre a partir do Raiz IA).
//
// v1.24.0 — cases dos ⋮ novos (propriedade, financeiro, anexos, docs e
// contatos do item, categorizar documento) e pontes window.__rz* pros sheets.
//
// v1.23.0 — case 'fa-iniciar-contratacao' (menu completo de contratação).
//
// v1.22.0 — cases fa-novo-contrato-imovel / fa-acoes-contratos; ponte
// window.rzAbrirUploadContextual pro App (upload do contrato no mesmo
// modal do ativo).
//
// v1.21.0 — 'voltar-app' vai pra tab-ativos e 'cadastrar-imovel-app' abre
// o modal sem trocar de aba (telas antigas de Imóveis desligadas no
// index v1.108.0).
//
// v1.20.0 — FATIA 3 da gramática única: cases novos no dispatcher —
// 'abrir-acoes-ativo' / 'abrir-acoes-controles' (os antigos 'alternar-
// mais-acoes-*' ficam como alias, mesmo handler), mais:
// 'fa-seg-arquivos' (segmento Documentos·Fotos dentro do chip Arquivos)
// e 'fa-abrir-contrato-app' (linha de contrato da ficha abre o contrato
// na aba Contratos). Os cases 'alternar-mais-acoes-ativo' /
// 'alternar-mais-acoes-controles' / 'alternar-mais-acoes-fotos-ativo'
// continuam com o mesmo nome, mas agora abrem sheet (ver cofre-ativos.js
// v1.17.0 / cofre-controles.js v1.13.0).
//
// v1.19.0 — case novo 'fi-gerar-despesa-item', delegando pra
// controles.abrirNovoLancamentoDoItem() (box Partes do item de
// controle, botão "Gerar despesa").
//
// v1.18.0 — 2 cases novos pro chip "Partes" do item de controle:
// 'abrir-editar-partes-item' e 'fi-salvar-partes-item' (este dentro do
// modal-generico), delegando pra controles.abrirEditarPartesItem()/
// controles.salvarPartesItemAtual().
//
// v1.17.0 — 'abrir-form-ativo' ganhou await (ativos.abrirFormAtivo()
// virou async na v1.11.0 do cofre-ativos.js, pra pré-carregar sócios
// internos e pré-popular a divisão societária antes do modal abrir).
//
// v1.16.0 — 2 cases novos pro chip "Propriedade" da ficha do ativo
// (NOVO, pedido explícito, 02/09/2026): 'fa-editar-propriedade' e
// 'fa-salvar-propriedade' (este dentro do modal-generico, ver
// cofre-ativos.js v1.12.0), delegando pra
// ativos.abrirEditarPropriedadeAtivo()/ativos.salvarPropriedadeAtivoAtual().
//
// v1.15.0 — 2 cases novos pro chip "Financeiro" da ficha do ativo (NOVO,
// pedido explícito, "adicione a um ativo um novo chip de fluxo
// financeiro... permita lançamento por este chip também e um atalho
// para a tela de saídas financeiras"): 'fa-novo-lancamento' e
// 'fa-ver-saidas-ativo', delegando pra ativos.abrirNovoLancamentoDoAtivo()/
// ativos.abrirSaidasDoAtivo() (cofre-ativos.js v1.10.0) — mesmo padrão
// de ponte já usado em 'cadastrar-imovel-app'/'abrir-gestao-imovel',
// nenhuma lógica de formulário duplicada aqui.
//
// v1.14.0 — "vasculhe todo o código" (pedido explícito, 01/09/2026):
// case 'voltar-app' corrigido — rotulado "Imóvel" (dentro do menu de
// conta do Cofre) mas fazia reload pra './' sem parâmetro, pousando em
// Visão Geral. Trocado por switchTab('tab-imoveis'), sem reload — hoje
// inalcançável na prática (o header que continha o botão já é escondido
// via CSS), corrigido mesmo assim por higiene (código morto enganoso).
// Novo case 'ativo-imovel-origem-mudou' — ver cofre-ativos.js v1.9.0.
//
// v1.13.0 — "apague a aba antiga do cofre de visão geral" (pedido
// explícito): renderAlertas() ganhou guarda defensiva, mesma razão de
// montarHome() (cofre-documentos.js v1.6.0) — data-screen="alertas" foi
// apagada do markup embutido no App.
//
// v1.12.0 — ajustes de qualidade pedidos depois do Nicola testar a
// v1.94.0 em navegador de verdade:
//   1) BUG REAL corrigido: 'cadastrar-imovel-app' não funcionava — o
//      modal (#form-imovel-wrapper) é position:fixed mas vive dentro de
//      <section id="tab-imoveis">, que fica display:none quando não é
//      a aba ativa. display:none no ancestral esconde tudo dentro,
//      mesmo filho position:fixed. Corrigido trocando pra tab-imoveis
//      ANTES de abrir o modal.
//   2) Novo case 'ir-vitrine-app' — ponte pra tab-vitrine (aba normal,
//      sem o mesmo problema — switchTab() já lida nativamente).
//   3) Barra da lista de Ativos reorganizada (ver ativos-markup.js
//      v1.4.1): Localizar/Vitrine/Adicionar/Carregar documento.
//      'cadastrar-imovel-app' NÃO saiu do dispatcher — só mudou de
//      lugar no HTML (agora dentro do form "Novo ativo").
//
// v1.11.0 — "seguir com a unificação" (pedido explícito, 31/08/2026):
// novo case 'cadastrar-imovel-app' — ponte defensiva pra
// abrirCadastroImovelModal() (função nativa do index.html, só existe
// quando embutido no App). Existe porque o segmento Imóveis/Ativos saiu
// da navegação (ver index.html v1.94.0) — cadastrar um imóvel novo
// precisava continuar sempre alcançável, não só quando havia alerta
// pendente na Visão Geral.
//
// v1.10.0 — "evoluir a exemplo do protótipo" (pedido explícito,
// 31/08/2026): novo case 'fa-trocar-aba' (troca de aba na ficha do
// ativo, delega pra ativos.faTrocarAba()). 'abrir-documentos-ativo'/
// 'fechar-documentos-ativo' SAÍRAM do dispatcher — o modal que abriam
// foi removido (conteúdo virou aba inline, ver ativos-markup.js v1.3.0/
// cofre-ativos.js v1.6.0).
//
// v1.9.0 — novo listener 'cofre:abrir-configuracao' (pedido explícito,
// 31/08/2026): disparado por nav.bootstrap() (cofre-navegacao.js v1.6.0)
// quando a URL trouxe ?abrir=categorias|subtipos|modelos, vindo do menu
// Configurações do App (index.html, abrirConfiguracaoCofre()) — essas 3
// telas só tinham porta de entrada dentro do próprio menu ⚙️ do Cofre
// até agora.
//
// v1.8.0 — "Fase A" da fusão Ativos/Imóveis (pedido explícito,
// 31/08/2026): novo case 'filtrar-ativos-chip' no dispatcher, delega
// pra ativos.aplicarFiltroChipAtivos() (cofre-ativos.js v1.5.0) — chips
// de tipo (Todos/Imóveis/Veículos/Outros) acima da lista de Ativos.
// Nenhum case existente foi tocado.
//
// v1.7.0 — novo listener 'cofre:abrir-form-ativo' (chama ativos.
// abrirFormAtivo()) — acionado pela Central de Comunicações quando o
// onboarding variante "ativo" é concluído (ver cofre-navegacao.js v1.3.0).
//
// v1.6.0 (29/08/2026) — 2 mudanças, sessões diferentes no mesmo dia:
//   1) Handler de "Arquivar documento" removido do dispatcher (pedido
//      explícito: função sem utilidade) — sem changelog próprio quando
//      isso aconteceu (só documentado no header central de cofre.html
//      v1.21.6); registrado aqui agora pra não deixar o histórico deste
//      arquivo com um buraco.
//   2) NOVO case 'marcar-ativo-vendido' no dispatcher, chamando
//      ativos.marcarAtivoVendidoAtual() — pedido explícito do Nicola
//      (função de marcar ativo como vendido, desativando itens de
//      controle/alertas em cascata). Ver cofre-ativos.js v1.3.0.
//
// v1.5.0 (28/08/2026) — BUG REAL corrigido: botão "Documentos" no Mais
// ações do Imóvel (index.html) levava pro Cofre mas nunca chegava no
// formulário de upload. Fluxo de criação assistida do ativo (quando
// ainda não existe) agora vai direto pro upload ao terminar, em vez de
// só abrir a ficha do ativo recém-criado. Ver também cofre-navegacao.js
// (caminho mais comum — ativo já existente).
//
// v1.4.0 — MERGE (pedido explícito) de 2 branches paralelos que
// divergiram do mesmo v1.3.4/v1.3.5 em conversas separadas:
//   (a) esta conversa — dispatchers de editar/excluir subtipo de item
//       de controle (v1.3.5 abaixo).
//   (b) conversa paralela — PESSOAS/MINHA EMPRESA/LICENÇA/SOBRE DE
//       VERDADE dentro do Cofre: 4 novos dispatchers (ir-sobre/
//       ir-licenca/ir-pessoas/ir-minha-empresa) + bloco "TELAS
//       COMPARTILHADAS" novo (onToastCofre/registrarLogCofre/
//       sairCofre/4× montarXCofre) perto do BOOT, importando 4
//       módulos compartilhados com o App (js/comum-*.js).
// ⚠️ PENDÊNCIA DESTE MERGE — ver aviso completo no início da resposta:
// os 4 arquivos js/comum-sobre.js, comum-licenca.js, comum-pessoas.js
// e comum-minha-empresa.js NÃO foram recebidos nesta sessão. Sem eles,
// este import quebra o carregamento do Cofre INTEIRO (erro fatal de
// módulo ES — não é só as 4 telas novas que ficam fora do ar, é o
// Cofre inteiro). Não publicar este arquivo até esses 4 arquivos
// chegarem e o merge ser fechado de verdade.
//
// v1.3.5 — ocorrenciaParaAlertaView() (tela cheia de Alertas) ganhou
// ativoNome/tipoAtivo, mesmo motivo do adaptador equivalente em
// cofre-documentos.js (ver changelog completo em cofre.html v1.13.0).
//
// v1.3.4 — dispatchers de Modelos de item de controle (pedido
// explícito): abrir-modelos-controle/fechar-modelos-controle/
// salvar-modelo-controle/usar-modelo-controle + novo
// data-action-change "modelo-tipo-mudou".
//
// v1.3.3 — dispatchers dos atalhos "Tratar"/"Acionar" no alerta da
// Visão Geral (pedido explícito): alerta-tratar (abre a ficha do item
// + já dispara alternarAcaoOcorrencia('tratar') pra ocorrência
// específica) e alerta-acionar (chama docs.acionarContatoAlerta()).
// ocorrenciaParaAlertaView() (tela cheia de Alertas) ganhou o campo
// `tipo`, mesmo motivo do adaptador equivalente em cofre-documentos.js.
//
// v1.3.2 — dispatchers de Subtipos de item de controle (pedido
// explícito): abrir-subtipos-controle/fechar-subtipos-controle/
// salvar-subtipo-controle.
//
// v1.3.1 — dispatchers acompanham a reescrita da tela do Item de
// Controle (cofre-controles.js): "alternar-editar-item" virou
// "abrir-editar-item"/"fechar-editar-item" (edição virou bottom-sheet
// Tipo B); novo "alternar-mais-acoes-contatos-item" (botão de adicionar
// contato saiu de CTA tracejado e foi pro painel de Mais ações).
//
// v1.3.0 — 2ª rodada da revisão DS. (1) D-3: novo bloco no topo do
// listener delegado — clique no backdrop de QUALQUER modal fecha (nenhum
// fechava assim antes; guarda contra bubbling igual ao onclick do App).
// (2) C-4: dispatcher "alternar-form-ativo" (painel inline) virou
// "abrir-form-ativo"/"fechar-form-ativo" (modal Tipo A) — acompanha
// cofre-ativos.js v1.2.0.
//
// v1.2.0 — CONCLUSÃO DA MIGRAÇÃO v6 (deixada pela metade numa sessão
// anterior — banco já não tinha mais cofre_eventos, mas este arquivo ainda
// chamava funções removidas da API, quebrando silenciosamente). Alertas
// agora 100% derivados de cofre_ocorrencias_controle (estado.ocorrenciasAbertas):
// renderAlertas()/montarHome() reescritos, removida toda a UI de "criar
// alerta manual" (alternarFormEvento/salvarEvento e o listener
// cofre:evento-contextual — mortos, sem tabela pra escrever). Removidos
// dispatchers órfãos: abrir-evento-no-ativo, alternar-form-alerta-item,
// salvar-alerta-item, alternar-form-evento, salvar-evento. Novo:
// alternar-mais-acoes-controles (box Controles vira bottom-sheet).
//
// v1.1.4 — dispatcher acompanha a ficha do item de controle (tela própria,
// cofre-controles.js v1.1.0): abrir/voltar-item-controle, editar/excluir
// item, alertas/contatos vinculados. Documentos/Fotos do ativo viram
// modais abertos via "Mais ações" (abrir-documentos-ativo/abrir-fotos-ativo).
// Upload com 2 caminhos (IA/simples). Alertas legado ganham editar/excluir.
// Listener novo: cofre:recarregar-eventos.
//
// v1.1.3 — dispatcher acompanha a ficha do ativo virar tela (não modal):
// voltar-ficha-ativo, alternar-mais-acoes-ativo, alternar-historico-ativo,
// excluir-ativo-atual.
//
// v1.1.2 — header simplificado: remove o seletor "módulos" (modal); troca
// por botão "< Voltar" direto (data-action="voltar-app" → './'), a pedido
// explícito, para igualar ao padrão minimalista do header do App principal.
//
// v1.1.1 — importa cofre-controles.js (novo) e liga os data-action da aba
// Controles/tratamento de ocorrência (criar item, tratar/reagendar/estornar).
//
// Entry point. Único arquivo que faz `addEventListener` no `document`
// (delegação de evento, via atributos `data-action`/`data-action-change`)
// — nenhum outro módulo liga handler direto em elemento específico, exceto
// onde a delegação genérica não cobre bem (inputs de arquivo, ver
// cofre-ativos.js). Prefere addEventListener a onclick inline em todo
// código novo (Diretriz Arquitetural — Passo 2).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/cofre-ativos.js`

//
// v1.193.0 (25/12/2026, sessão 20261225-0830-valor-rebanho, demanda 12787b01; de acordo do Nicola 25/12 08:17 e 08:21) — Pecuária no Patrimônio
// igual a Imóveis: quantidade de animais embaixo do nome, valor à direita (a fazenda soma o rebanho). No lote, o card "Valor do bem"
// abre o valor do rebanho (js/pecuaria-valor.js). Versão anterior: 1.192.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.192.0 … v1.192.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.192.0 (24/12/2026, sessão 20261224-2300-eventos-rebanho, demanda e32bdcaf; de acordo do Nicola 24/12 22:51) — Patrimônio mostra a quantidade de animais, como a
// Família mostra as vidas: na seção do ramo, na fazenda, no lote e no card do topo; quando houver valor, os dois aparecem e o do lote entra na soma. A contagem de
// ativos e a cota do plano não mudam. Versão anterior: 1.191.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.191.0 … v1.191.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.191.0 (24/12/2026, sessão 20261224-1935-vinculo-funcionario, demanda e32bdcaf; FICHA_LEITE_L2_L3_VACINAS_RAIZ v1.3.0, de acordo do Nicola
// 24/12 19:31) — card "Funcionários" na ficha da fazenda, com quem tem o
// vínculo e o acesso pelo celular (pecuaria-funcionario.js). Versão anterior: 1.190.1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.190.1 … v1.190.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.190.1 (24/12/2026, sessão 20261224-1630-programa-leite, demanda e32bdcaf; FICHA_PROGRAMA_LEITE_L1_RAIZ v1.1.0, de acordo do Nicola
// 24/12 16:29) — no início do uso, o lote de leite usa o rosto de
// vaca; o bife fica no de corte. Versão anterior: 1.190.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.190.0 … v1.190.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.190.0 (23/12/2026, sessão 20261223-2210-ocupacao-aluguel, demanda e1736e90; Nicola 23/12 22:04: "só faz sentido falar de ocupação em
// alguns tipos de uso como aluguéis padrões e temporada. Os demais nem faz sentido abordar este tema") — ocupação só de bem de aluguel
// (classe do uso Ocupado ou Locado: aluguel, temporada, arrendamento, cowork, locação de bem), sobre os alugados mais os livres para alugar.
// Sem nenhum, não aparece porcentagem, barra nem anel (Patrimônio e card Usos da ficha). Versão anterior: 1.189.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.189.0 … v1.189.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.189.0 (23/12/2026, sessão 20261223-2150-patrimonio-ajuste, demanda e1736e90; teste do Nicola 23/12 21:47: "a ocupação parece estar
// considerando só o fato de ter uso cadastrado. Nem todos os usos consideram ocupação. Alguns ativos com 3 ou 4 linhas") — (1) ocupação
// pela classe do uso: Disponível, Guardado, Em venda, Em obra e Em construção não ocupam (Patrimônio e anel da ficha); (2) no celular,
// toda linha do Patrimônio tem duas linhas: o alerta curto vai para a direita, embaixo do valor; (3) item com aviso desligado e evento
// que já passou não contam como vencidos na lista (celular e computador). Versão anterior: 1.188.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.188.0 … v1.188.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.188.0 (23/12/2026, sessão 20261223-2100-e5d-patrimonio, demanda e1736e90; DE_PARA_TELAS_RAIZ v1.5.0 aprovado pelo Nicola 22/12
// 20:33, etapa E5d, execução 23/12 20:42) — PATRIMÔNIO no visual novo, no celular (computador sem mudança): (1) card no topo com o valor,
// a contagem, a barra por ramo e os filtros; (2) a lista num card só, com uma seção por ramo; (3) empreendimento numa linha que abre e
// fecha: total de ativos, % de ocupação com a barra (Imóveis) e valor somado; (4) Família em lista: o núcleo e as pessoas recuadas, com
// iniciais e idade; (5) placa na cor do ramo, bem livre em vinho; situação e locatário numa linha, valor e aluguel à direita.
// Carteira com mais de 20 bens abre com os grupos fechados. Filtros novos: Vidas, Alugados, Livres e Sem valor. Versão anterior: 1.187.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.187.0 … v1.187.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.187.0 (22/12/2026, sessão 20261222-2225-usos-cor, demanda e1736e90; Nicola 22/12 22:19: "ajustar o código de cores coerente com
// ramo") — o anel de ocupação do card Usos usa a cor do ramo do uso de hoje (a mesma da barra e da etiqueta); sem uso hoje, a do
// ramo do bem. Ex.: Casa RSVP em Moradia (Família) fica lilás, não azul. Versão anterior: 1.186.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.186.0 … v1.186.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.186.0 (22/12/2026, sessão 20261222-2104-e5a-ficha-ativo, demanda e1736e90; DE_PARA_TELAS_RAIZ v1.5.0 aprovado pelo Nicola
// 22/12 20:33, etapa E5a) — FICHA DO ATIVO no visual novo: Valor do bem vira um card só para avaliação anual e valor mensal (número,
// etiqueta desde a compra, seletor 12 meses · Desde a compra, linha com área e a compra tracejada com valor e data; a fonte no canto);
// Usos ganha o anel de ocupação no alto, a barra mais fina e as linhas com placa na cor do ramo e etiqueta "hoje"; Contratos vazio
// vira placa + frase + "+ Adicionar contrato". Versão anterior: 1.185.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.185.0 … v1.185.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.185.0 (22/12/2026, sessão 20261222-1755-cards-e4e, demanda e1736e90; prints e pedido do Nicola 22/12 17:51 "queria deixar o histórico dentro do menu 3 pontos do uso") — FICHA DO ATIVO
// › Usos e contratos: o card Histórico sai da tela e vira a ação "Histórico" no ⋮ de cada uso (abre num sheet, com o Desfazer de
// sempre); todo uso passa a ter ⋮ (o de contrato só com Histórico). Versão anterior: 1.184.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.184.0 … v1.184.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.184.0 (20/12/2026, sessão 20261220-2350-clt-ficha, demanda 99d623d6; de acordo do Nicola 20/12 23:49) — FICHA DA PESSOA › Contratos: contrato de trabalho mostra cargo e
// empregador ("Gerente Projetos · Claro SA") no lugar de "Locatário não informado". Versão anterior: 1.183.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.183.1 … v1.183.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.183.1 (20/12/2026, sessão 20261220-2315-patrimonio-sem-emp, demanda 6380d824; PROTOTIPO_AGRUPAMENTO_LISTAS v1.3.0 aba
//   Patrimônio, Nicola 20/12 23:14 "Faça apenas item 1") — bem sem empreendimento fica direto no ramo, sem o cabeçalho
//   "Sem empreendimento" (no fim do ramo, como antes). Nada mais muda. Versão anterior: 1.183.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.183.0 … v1.183.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.183.0 (20/12/2026, sessão 20261220-2210-aposentadoria-p2a, demanda 99d623d6; PLANO_EXECUCAO_P2_TRABALHO_CLT_RAIZ v1.1.0, de acordo do
//   Nicola 20/12 22:09 "Pode") — no "novo contrato" do bem, tipo com formulário por catálogo fora de Investimentos (contratos de
//   trabalho da pessoa) abre o formulário do catálogo (contrato-catalogo.js abrirNovoContratoCatalogo), não o do aluguel.
// --------------------------------------------------------------------------
// Versões anteriores (v1.182.0 … v1.182.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.182.0
//
// v1.182.0 (20/12/2026, sessão 20261220-1700-patrimonio-grupos, demanda 6380d824; PROTOTIPO_AGRUPAMENTO_LISTAS v1.3.0 aba
// Patrimônio, de acordo do Nicola 20/12 15:54/16:06 e "Vamos a frente" 17:00) — lista do Patrimônio: o cabeçalho do empreendimento
// abre e fecha no toque (estado guardado enquanto o app está aberto) e mostra nome, quantidade e total; empreendimento com mais
// de 13 bens mostra 12 e "Ver os outros N". Ramo, sub-ativo (quantidade no canto do ícone e ▸ dentro da linha) e o resto: como
// estavam. Sem banco novo. Versão anterior: 1.181.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.181.0 … v1.181.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.181.0 (19/12/2026, sessão 20261219-2250-veiculo-fipe, demanda e6e83aa1; de acordo do Nicola 19/12 22:47) — veículo: o ⋮ do card
// "Valor do bem" ganha "Tabela FIPE" (módulo js/veiculo-fipe.js: escolher a versão, valor do mês, histórico de atualizações, atualizar
// agora); o histórico de valores mostra a fonte "Tabela FIPE". Versão anterior: 1.180.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.180.0 … v1.180.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.180.0 (19/12/2026, sessão 20261219-2110-veiculo-km, demanda e6e83aa1; de acordo do Nicola 19/12 15:08) — no Resumo do veículo
// (carro, moto, caminhão…) entra o card "Quilometragem" do módulo novo js/veiculo-km.js: leituras de km como medição, média por mês e
// por ano, km no ano, próxima revisão por km e "Registrar km". Aqui só a chamada (o módulo desenha). Versão anterior: 1.179.2
// --------------------------------------------------------------------------
// Versões anteriores (v1.179.2 … v1.179.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.179.2 (19/12/2026, sessão 20261219-1500-usos-veiculo, demanda e6e83aa1; de acordo do Nicola 19/12 14:57 "Uso ok, ajustar") — o pé da
// barra de Usos só mostra "Ocupação" em imóvel ou em bem que já teve uso por contrato (locação): no carro em uso próprio o "0%" não
// dizia nada. Versão anterior: 1.179.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.179.1 … v1.179.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.179.1 (19/12/2026, sessão 20261219-1215-ficha-preserva, demanda e6e83aa1; de acordo do Nicola 19/12 "Sim, corrigir já") — CORREÇÃO
// GRAVE. Salvar a edição da ficha (salvarEdicaoAtivo) regravava dados_especificos SÓ com os campos do formulário e jogava fora
// todo o resto: em 19/12 11:33 a ficha da Casa RSVP perdeu lista de compras, fornecedores e cardápio (alimentacao); o mesmo
// apagaria km/garantia do carro, dados de programas, curva de saúde etc. Agora a edição parte do que o bem já tem e troca só as
// chaves que o formulário mostra (obterCamposPorTipo do tipo/detalhe/contexto) — campo apagado no formulário continua sendo
// apagado; o resto fica. O aluguel desejado só é trocado quando o bloco do imóvel aparece. Versão anterior: 1.179.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.179.0 … v1.179.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.179.0 (19/12/2026, sessão 20261219-1125-aposentadoria-anual, demanda 99d623d6; de acordo do Nicola 19/12 11:20 "Pode seguir
//   implementando") — BUG: editar a conta de investimento regravava o "Valor de referência" com o valor guardado na tela, que ficava
//   velho (ou vazio) depois de lançar aplicações, e apagava a soma das aplicações do valor do bem e do total do patrimônio. Na conta de
//   investimento o campo vira só leitura ("Soma das aplicações") e a edição não grava mais o valor: quem grava é o banco, a cada
//   movimento ou atualização de valor (fn_aplicacao_valor_registrar). Versão anterior: 1.178.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.178.0 … v1.178.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.178.0 (16/12/2026, sessão 20261216-2315-proventos-completar, demanda 885410f9; FICHA_COMPLETAR_PROVENTOS_APOS_COMPRA_RAIZ v1.0.0, de acordo
//   do Nicola 16/12 23:11) — o ⋮ da conta de investimento ganha "Conferir proventos da carteira": proventos já pagos (brapi) que faltam no
//   Financeiro, de todas as ações e FIIs da conta (investimentos-rv.js conferirProventos). Versão anterior: 1.177.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.177.1 … v1.177.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.177.1 (09/12/2026, sessão 20261208-1945-app-android, demanda 720492fa; PLANO_EXECUCAO_TELA_DENSA_LETRA_RAMO_RAIZ v1.0.0, de acordo do Nicola 09/12 13:39) — escala de letras, fase 2: font-size em px passa a usar o token --fs-* da faixa (mesma tabela da fase 1); campo de formulário em 16 px e desenho ficam em px.
// --------------------------------------------------------------------------
// Versões anteriores (v1.177.0 … v1.177.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.177.0
//
// v1.177.0 (06/12/2026, sessão 20261205-2211-acerto-pessoas, demanda 284174a0; de acordo do Nicola 05/12 23:57) — Divisão de
//   propriedade: dono de fora é uma parte. O editor lista as partes que já são proprietário externo na empresa e aceita "Outra
//   parte" pelo nome (o banco acha a parte ou cadastra); a lista do card mostra "Parte · proprietário externo". Versão anterior: 1.176.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.176.0 … v1.176.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.176.0 (29/11/2026, sessão 20261129-2310-investimentos-print-menu, demanda 885410f9; Nicola 29/11 23:06) — ⋮ da conta de
//   investimento ganha "Ler print ou extrato" (investimentos.js abrirLerPrintDaConta), que saiu do card Aplicações. Versão anterior: 1.175.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.175.0 … v1.175.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
//
// v1.175.0 (29/11/2026, sessão 20261129-1610-investimentos-p1-p5, demanda 885410f9; de acordo do Nicola 29/11 16:03, P4) — a conta de
//   investimento deixa de mostrar o card "Indicadores do ano" (resultado, receita, tributos, manutenção…), feito para imóvel: ela já
//   tem o card Indicadores próprio (rendimento, ganho, rentabilidade, comparação com CDI e IPCA). Versão anterior: 1.174.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.174.0 … v1.174.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.174.0 (28/11/2026, sessão 20261128-0050-lupa-global, demanda c0e5dcbc; FICHA_BUSCA_E_FILTRO_DAS_TELAS_RAIZ v1.3.0, Nicola 28/11
//   00:47: a busca olha nome, locatário, partes, itens abertos, endereço…) — a lista de Ativos (e o grupo Ativos da busca geral)
//   também acha o bem pelo endereço: rua, número, bairro e cidade. Versão anterior: 1.173.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.173.0 … v1.173.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.173.0 (25/11/2026, sessão 20261125-1345-convite-ramos, demanda 0b6e3196 fase 1; ficha "convite com exemplos" de 20/11, de
//   acordo do Nicola 25/11 13:41) — o Patrimônio vazio fala dos ramos da empresa, com as mesmas frases da campanha de boas-vindas
//   (REGRAS §12.4): em Todo o patrimônio, "Comece pelo primeiro cadastro" + "Cadastre {convite} — ou envie uma foto ou um
//   documento, como {exemplos}…" (contexto da fn_comunicacao_contexto_servidor v3) e o botão manual abre o "+" de Ativos, a
//   mesma porta da campanha; numa lente de ramo, a frase do ramo ("Comece pela primeira pessoa da família", "como documentos
//   pessoais"). Antes: em Todo o patrimônio sempre imóvel, e Família virava "Comece pela primeira vida". O "Novo ativo" do +
//   em Todo o patrimônio dá exemplos dos ramos contratados (antes "Imóvel, veículo, arte…" fixo). Versão anterior: 1.172.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.172.0 … v1.172.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.172.0 (25/11/2026, sessão 20261125-1954-investimentos-i1-2, demanda 09dff31b; PLANO_EXECUCAO_I1_2_APLICACAO_FINANCEIRO_RAIZ
//   v1.1.0, itens D, E e H e D-b; de acordo do Nicola 25/11 12:43, 13:40 e 19:54) — (H) o card Valor do bem da conta de
//   investimento perde a frase de % (ela misturava dinheiro novo com rendimento): vbGraficoHtml ganha a opção semVariacao; o
//   imóvel mantém a frase (D-b). (D) o Financeiro da conta usa o olhar do investimento (escopo.investimento) e ganha, abaixo,
//   o card Indicadores (js/investimentos.js), que segue o filtro do card Financeiro. (E) o card Financeiro de todo ativo ganha
//   o botão "Registrar movimento" (recebimento e despesa, rzRegistrarMovimento do financeiro.js).
// --------------------------------------------------------------------------
// Versões anteriores (v1.171.0 … v1.171.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.171.0 (25/11/2026, sessão 20261125-0029-investimentos-i1, demanda e5d269c2; PLANO_EXECUCAO_I1_CONTA_E_APLICACOES_RAIZ v1.2.0, de
//   acordo do Nicola 25/11 00:29) — conta de investimento (tipo conta_investimento): a aba Usos e contratos mostra o card
//   "Aplicações" (js/investimentos.js) no lugar da lista de contratos, e o card Valor do bem soma as aplicações mês a mês
//   (linhasValorConta). vbSerie, vbModoInicial e vbGraficoHtml passam a ser exportadas (a ficha da aplicação usa as mesmas
//   colunas). Versão anterior: 1.170.0
// v1.170.0 (25/11/2026, sessão 20261125-0000-investimentos-i0, demandas e5d269c2 e fd3898f7; PLANO_EXECUCAO_I0_CARD_VALOR_DO_BEM_RAIZ
//   v1.0.0, de acordo do Nicola 24/11 23:59) — card "Valor do bem" padrão para todo bem: colunas por Mês | Ano no padrão
//   executivo (js/nucleo/colunas.js, REGRAS §18.1), frase-conclusão, valor atual em destaque, período sem valor novo como
//   "estimado", toque na coluna mostra valor, data e fonte. Menos de 2 valores no período: sem gráfico, como antes. A lista
//   dos 6 últimos valores sai do card e vira o ⋮ "Ver todos os valores". Versão anterior: 1.169.0
// v1.169.0 (18/11/2026, sessão 20261118-1440-financeiro-lente, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0 Onda 5 · fatia 5a, LEVANTAMENTO_LENTE_MULTI_RAMO_RAIZ v1.0.0, de acordo do Nicola 18/11 14:36) — lente com 2+ ramos (window.RZ_RAMOS_LENTE): em "Todo" a lista, os chips e os contadores mostram só os
//   ativos dos ramos marcados (naLente). Versão anterior: 1.168.0
// v1.168.0 (17/11/2026, sessão 20261117-2010-crm-3b; FICHA_TIPO_EM_MAIS_DE_UM_RAMO_RAIZ v1.4.0, de acordo do Nicola 17/11 20:09/20:27/22:24) —
//   subativo pelos ramos dos tipos (principal e extras: Talhão e Casa dentro de Sítio); na lente, o bem aparece pelo ramo
//   prioritário ou pelo ramo vigente (uso/contrato de hoje, fn_entidade_status.ramo_vigente), com o selo "hoje em <ramo>" quando o
//   vigente é outro. Versão anterior: 1.167.0
// v1.167.0 (17/11/2026, sessão 20261117-1700-comercial-r5, demanda 285a0058; FICHA_RECEITA_UNIDADES_GERADORAS v1.12.0 §13.8) — a aba Usos e
//   contratos ganha o card "Pedidos" do Raiz Comercial (js/comercial-pedidos.js), ao lado dos contratos. Versão anterior: 1.166.0
// v1.166.0 (16/11/2026, sessão 20261018-2336-usos-lotes, demanda df13dba3; FICHA_CONTAGEM_ATIVOS_E_VIDAS_RAIZ v1.1.0, de acordo do
//   Nicola 16/11 23:41) — contagem única de ativos e vidas: contarItens() conta pais e filhos não arquivados; vida à parte e só
//   pessoa. Usada na faixa do ramo (número e "N vidas"), no título do grupo, nos chips e no cabeçalho (window.rzContagemAtivosTexto).
// --------------------------------------------------------------------------
// Versões anteriores (v1.165.0 … v1.165.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.165.0
// v1.165.0 (17/11/2026, sessão 20261117-0000-comercial-c2, demanda 285a0058; FICHA_RECEITA_UNIDADES_GERADORAS v1.12.0 §13.6 e §13.9) —
//   tabelas de preço (js/comercial-tabelas.js): a lente Comercial ganha o chip "Tabelas" ao lado de Itens; a aba Usos e contratos
//   do ativo ganha o card "Tabelas de venda" (só com tabela ativa no ativo); o ⋮ de Contratos ganha "Ativar tabela de venda"
//   (código comercial.precos; sem o plano, cadeado e oferta). Versão anterior: 1.164.0
// v1.164.0 (16/11/2026, sessão 20261116-2325-comercial-c1, demanda 285a0058; FICHA_RECEITA_UNIDADES_GERADORAS v1.12.0 §13.2 — de acordo
//   do Nicola 16/11 21:31 e 23:19) — o chip "Itens" da lente Comercial aparece sempre; sem o comercial.itens no plano, vem com
//   cadeado (rz-off) e o toque mostra o convite do Raiz Comercial e abre a oferta do ramo (abrirOfertaRamo), como os outros ramos.
//   window.rzAbrirItensComercial(): Configurações › Comercial (conta.js 1.7.0) abre direto o chip Itens da lente Comercial.
// --------------------------------------------------------------------------
// Versões anteriores (v1.163.0 … v1.163.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.163.0
// v1.163.0 (16/11/2026, sessão 20261114-2342-investimentos-patrimonio, demanda fd3898f7; FICHA_FORMA_DE_PAGAMENTO_DO_BEM v2.0.0,
//   "Agora sim. Pode seguir em frente." — Nicola 16/11 21:46) — o ⋮ do card "Valor do bem" troca "Registrar financiamento" por
//   "Forma de pagamento" (js/ativo-forma-pagamento.js, código cofre.ativos.forma_pagamento, do plano Patrimônio em diante);
//   o card ganha o resumo do pagamento no total e por pessoa. Compra nova no cadastro, com o código liberado, abre "Como o bem
//   foi pago?" no lugar de "Lançar a compra no financeiro?". Versão anterior: 1.162.0
// v1.162.0 (16/11/2026, sessão 20261116-0840-comercial-r3, demandas 285a0058 e cc3c667e; FICHA_RECEITA_UNIDADES_GERADORAS §11) —
//   na lente Comercial a lista do Patrimônio ganha o chip "Itens": o catálogo do que a empresa vende (js/comercial-itens.js).
//   O chip só aparece com o código comercial.itens liberado no plano. Versão anterior: 1.161.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.161.0 … v1.161.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.161.0 (15/11/2026, sessão 20261115-1820-ativos-ajustes, demanda 285a0058) — (1) sai a regra "Comercial em qualquer
//   ativo" da R2: os modelos do Comercial aparecem só nos tipos ligados a eles em operacao_modelo_tipos, como os outros
//   ramos (regra no banco; Nicola 15/11 16:55). (2) A linha do uso em Usos e contratos não abre mais o contrato — com
//   vários contratos no mesmo ativo (licenças) confundia; o contrato abre pela lista de contratos. Versão anterior: 1.160.0
// v1.160.0 (15/11/2026, sessão 20261114-2342-investimentos-patrimonio, demanda fd3898f7; de acordo do Nicola 15/11 16:39) —
// ⋮ do card "Valor do bem" ganha "Registrar financiamento": credor, valor da parcela, parcelas e 1º vencimento viram um item
// de controle "Parcela do financiamento" (subtipo de catálogo, saída em Amortização de financiamento) pela
// criarItemParcelado() de cofre-controles.js. Versão anterior: 1.159.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.159.0 … v1.159.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.159.0 (15/11/2026, sessão 20261115-1630-comercial-r2, demanda 285a0058; plano R2 aprovado pelo Nicola 15/11 16:30) —
// "Adicionar uso" agrupado por ramo (Contratos · <ramo>, Sem contrato). Tipo de ramo não contratado aparece com cadeado e abre
// a oferta do ramo (Falar com a Raiz); os tipos do Comercial aparecem em ativo de qualquer ramo. Versão anterior: 1.158.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.158.1 … v1.158.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.158.1 (15/11/2026, sessão 20261114-2342-investimentos-patrimonio, demanda fd3898f7; pedido do Nicola 15/11 14:55: "no card
// novo valor, incluir editar dados também") — o ⋮ do card "Valor do bem" ganha "Editar dados", a mesma edição do card Dados.
// --------------------------------------------------------------------------
// Versões anteriores (v1.158.0 … v1.158.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.158.0
//
// v1.158.0 (15/11/2026, sessão 20261114-2342-investimentos-patrimonio, demanda fd3898f7; Fase 2 do
// PLANO_EXECUCAO_INVESTIMENTOS_PATRIMONIO_RAIZ v1.1.0, de acordo do Nicola 15/11 00:33) — COMPRA E VALOR DO BEM. Cadastro e edição
// ganham "Valor de compra" e "Data da compra" (opcionais), gravados na série ativo_valores por fn_ativo_valor_registrar;
// compra nova oferece lançar a saída no financeiro (categoria Compra de bem), sem criar sozinha. Card "Valor do bem" no
// Resumo da ficha: compra, valor atual, variação e o histórico (compra, revisões, edições). Versão anterior: 1.157.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.157.0 … v1.157.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.156.0 (14/11/2026, sessão 20261114-1415-crm-f3-1; FICHA_CRM_AGENDA_OCUPACAO_RAIZ v1.2.0 F3) — card "Pedidos e interessados" no
// chip Usos e contratos, logo depois do Calendário: módulo ativo-interessados.js (pré-reservas aguardando, interessados com a
// etapa da esteira, ficha com próximo passo e comunicações). Versão anterior: 1.155.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.155.0 … v1.155.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.155.0 (14/11/2026, sessão 20261114-1115-crm-f2b-2b; FICHA_DISPONIBILIDADE_SALVAR_RAIZ v1.0.0, de acordo do Nicola 14/11 11:12)
// — ⋮ do uso ganha "Disponibilidade" nos modelos com agenda (temporada, short stay, cowork, atendimento): abre a tela do módulo
// ativo-disponibilidade.js, que grava por fn_ativo_disponibilidade_salvar. O ⋮ passa a aparecer nesses usos mesmo sem outra ação.
// --------------------------------------------------------------------------
// Versões anteriores (v1.154.0 … v1.154.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.154.0
//
// v1.154.0 (13/11/2026, sessão 20261113-1910-reajuste-desde; Nicola 13/11 19:06: "criar um card calendário separado do uso, na
// mesma chip de usos e contratos. Este card só será ativado por ativo pelo parâmetro exibir calendário"; "retire a opção de
// movimentar os meses com o dedo"; fundo "melhor como estava") — o calendário sai do card Usos (que volta a ser como na 1.151.0)
// e vira o card "Calendário" (#fa-card-calendario), só quando dados_especificos.exibir_calendario_usos = true; liga e desliga
// no ⋮ do ativo. Lista do dia com as linhas e o toque da Agenda (agenda.js linhaCompromissoHtml / abrirCompromissoAgenda).
// Sem arrastar; topo do mês sem fundo. Editar o ativo preserva o parâmetro. Versão anterior: 1.153.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.153.0 … v1.153.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.153.0 (13/11/2026, sessão 20261113-1405-f2a-ajustes; teste T-2949 do Nicola 13/11 14:05) — o calendário do chip Usos
// abre FECHADO: uma linha "Calendário do mês" que abre e fecha; só busca a agenda quando aberto. Aberto/fechado fica lembrado
// por bem neste aparelho. A troca de mês segue o padrão da Agenda: barra do mês (rz-mes-bar) com setas e arrastar para
// cima/baixo na grade (para cima = próximo). Versão anterior: 1.152.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.152.0 … v1.152.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.152.0 (13/11/2026, sessão 20261113-0712-crm-f2a; FICHA_CRM_AGENDA_OCUPACAO_RAIZ v1.2.0 F2a, aprovada pelo Nicola 12/11 08:44;
// PLANO_EXECUCAO_CRM_F2A_RAIZ v1.0.0, ida 13/11 07:12) — chip Usos: embaixo da barra do ano, o calendário do mês do bem (o
// mesmo componente da Agenda, js/nucleo/calendario.js) com o que está marcado para ele (fn_agenda_periodo_v2 filtrada pelo
// bem) e a lista do dia tocado — "Dia todo" e os horários, com Confirmado / Aguardando. Versão anterior: 1.151.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.151.0 … v1.151.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.151.0 (12/11/2026, sessão 20261112-2258-lupa-partes, demanda f6be5483; de acordo do Nicola 12/11 22:58) — a busca de Ativos (barra e lupa) acha também pelas pessoas
// relacionadas: administradora, locatários de todos os contratos, fiador, proprietário, síndico (cofre-api 1.56.0).
// --------------------------------------------------------------------------
// Versões anteriores (v1.150.0 … v1.150.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.150.0
//
// v1.150.0 (23/10/2026, sessão 20261023-2110-ux-escala, demanda a05ad2ee; de acordo do Nicola 23/10 21:10) — o traço da aba
// ativa da ficha usa a cor do ramo do ativo (imóvel em azul, família em lilás…), não mais a da lente do cabeçalho.
// --------------------------------------------------------------------------
// Versões anteriores (v1.149.0 … v1.149.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.149.0 · 23/10/2026
//
// v1.149.0 (23/10/2026, sessão 20261023-0910-isolamento, demanda a4935151; de acordo do Nicola 23/10 09:09) — varredura de
// estado de módulo: (1) empreendimento criado pelo "Novo empreendimento" do formulário não aparecia no seletor da próxima
// abertura até recarregar o app (a lista ficava guardada desde a 1ª leitura); agora a lista é relida depois de criar.
// (2) a lista de sócios do editor de propriedade passa a ser relida quando uma pessoa é criada, editada ou excluída em
// Pessoas (evento 'pessoa' do raiz-eventos.js); antes, pessoa nova só aparecia depois de recarregar.
// --------------------------------------------------------------------------
// Versões anteriores (v1.148.0 … v1.148.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.148.0 · 23/10/2026
//
// v1.148.0 (23/10/2026, sessão 20261023-0915-computador-c6, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §11, de acordo do Nicola 23/10 08:51) — C6 · escala de letras: 12 tamanhos de letra escritos em número (font-size:13px etc.) trocados pelos da escala (--fs-mini 11 · --fs-sec 12,5 · --fs-corpo 14 · --fs-titulo 17; 16 px fica, por causa do zoom do iPhone em campo, e 18 px ou mais também — herói e números grandes). Nada muda de lugar; só o tamanho passa a ser o mesmo em todas as telas.
// --------------------------------------------------------------------------
// Versões anteriores (v1.147.0 … v1.147.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.147.0 · 22/10/2026
//
// v1.147.0 (22/10/2026, sessão 20261022-1035-computador-c1, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.0.0, de acordo do
//   Nicola 22/10 10:32) — sai o cabeçalho de colunas da tabela do Patrimônio e a ordenação por ele (a linha já se explica;
//   Nicola 09:51: "não acho que precisa do cabeçalho"). As colunas alinhadas ficam (raiz.css).
// --------------------------------------------------------------------------
// Versões anteriores (v1.146.0 … v1.146.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.146.0 · 22/10/2026
//
// v1.146.0 (22/10/2026, sessão 20261022-0850-ux-onda5c, demanda 15146a34; Nicola 22/10 08:45, "pode seguir") — onda 5c, computador:
//   a tabela do Patrimônio ganha o cabeçalho das colunas (Ativo · Situação · Locatário · Aluguel/mês · Valor) logo abaixo da
//   faixa do ramo, e o toque no cabeçalho ordena dentro de cada empreendimento (toque de novo inverte). Só aparece a partir de
//   1024 px e sem a ficha aberta (raiz.css 1.9.0). Situação não ordena.
// --------------------------------------------------------------------------
// Versões anteriores (v1.145.1 … v1.145.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.145.1 · 21/10/2026
//
// v1.145.1 (21/10/2026, sessão 20261021-1735-ux-onda4, demanda 15146a34) — correção da 1.145.0, achada na conferência no ar
//   (Rumo sem a linha do aluguel): os alertas do Motor vivem em alertasVisiveisTodos só depois de abrir a Agenda; antes
//   disso estão em geralVisiveisTodos (o Hoje). A linha do aluguel e a espera passam a ler as duas, como o chip "Com alerta".
// --------------------------------------------------------------------------
// Versões anteriores (v1.145.0 … v1.145.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.145.0 · 21/10/2026
//
// v1.145.0 (21/10/2026, sessão 20261021-1735-ux-onda4, demanda 15146a34; Nicola 21/10 17:31: "pq a visão da Rumo está sem os
//   alertas vermelhos") — a linha do alerta passa a mostrar também o aluguel em atraso (alerta atraso_pagamento do Motor,
//   detalhe.ativo_id), antes dos itens de controle: "Aluguel · venceu há 36 dias · +2". Antes só os itens de controle
//   vencidos entravam, e a Rumo, com 50 aluguéis atrasados e poucos itens de controle, ficava sem vermelho. E a lista se
//   redesenha quando os alertas do Motor chegam depois dela (o chip "Com alerta" chegou a mostrar 1 em vez de 44).
// --------------------------------------------------------------------------
// Versões anteriores (v1.144.0 … v1.144.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.144.0 · 21/10/2026
//
// v1.144.0 (21/10/2026, sessão 20261021-1205-ux-onda2, demanda 15146a34; Nicola 21/10 12:02, "vamos avançar") — ONDA 2, lista do Patrimônio: o que está vencido ou vence hoje
//   deixa de ser o selo "há 11d" ao lado do valor e vira uma linha embaixo, na largura toda, dizendo o quê e quando
//   ("Dedetização periódica · venceu há 11 dias", "+1" quando há mais); o que vence nos próximos 30 dias continua no
//   selo azul "Em 9d". Situação (Alugado, Disponível) sem fundo na lista (raiz.css 1.4.0).
// --------------------------------------------------------------------------
// Versões anteriores (v1.143.0 … v1.143.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.143.0 · 21/10/2026
//
// v1.143.0 (21/10/2026, sessão 20261021-1040-ux-subativos, demanda 15146a34; Nicola 21/10 10:35: "prefiro o número nos ícones") — a quantidade volta para o
//   ícone, no ramo e no ativo com sub-ativos (selo no canto do ícone); a linha dos sub-ativos fica mais curta (raiz.css 1.3.0).
// --------------------------------------------------------------------------
// Versões anteriores (v1.142.0 … v1.142.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.142.0 · 21/10/2026
//
// v1.142.0 (21/10/2026, sessão 20261021-1005-ux-onda1, demanda 15146a34; Nicola 21/10 10:02) — ativo com sub-ativos (ex.: Família Maia Dutra): a quantidade
//   sai de cima do ícone e vai para depois do nome, como na faixa do ramo. A borda do ícone e a linha até os sub-ativos ficam.
// --------------------------------------------------------------------------
// Versões anteriores (v1.141.0 … v1.141.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.141.0 · 21/10/2026
//
// v1.141.0 (21/10/2026, sessão 20261021-0905-ux-ramo-menu, demanda 15146a34; de acordo do Nicola 21/10 09:01) — faixa do ramo
//   na lista do Patrimônio: o número sai de cima do ícone e vai para depois do nome ("Imóveis 9"); o fundo deixa de ser a
//   cor do ramo (o estilo mora no raiz.css 1.1.0). Total, alinhamento, recolher e a lista por empreendimento não mudam.
// --------------------------------------------------------------------------
// Versões anteriores (v1.140.0 … v1.140.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.140.0 · 21/10/2026
//
// v1.140.0 (21/10/2026, sessão 20261021-0857-libs-sob-demanda, demanda 6b11c602; de acordo do Nicola 21/10 08:57) — a planilha da simulação de venda carrega o xlsx
//   na hora (bibliotecas.js); sem rede, o aviso diz isso em vez de "não foi possível".
// --------------------------------------------------------------------------
// Versões anteriores (v1.139.0 … v1.139.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.139.0 · 20/10/2026
//
// v1.139.0 (20/10/2026, sessão 20261020-2202-financeiro-ativo, demanda 9359f50f; protótipo PROTOTIPO_FINANCEIRO_DO_ATIVO_RAIZ
//   v1.1.0, de acordo do Nicola 22:02) — chip Financeiro do ativo: o Balanço pendente mostra o saldo partido (rótulo "a receber"
//   ou "deve" em cima, valor embaixo, sugestão do Splitwise), o nome não aperta mais; o card do plano de pagamento fica com
//   Falta pagar, Pago, a barra e "x de y parcelas pagas · custo total previsto". A lista e o gráfico vêm de financeiro 1.74.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.138.0 … v1.138.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.138.0 · 20/10/2026
//
// v1.138.0 (20/10/2026, sessão 20261020-1943-ficha-menu-cards, demanda 9404081c; Nicola 19:10, de acordo 19:16; UXR-49 v1.5.1)
//   — o ⋮ do topo da ficha fica só com Raiz IA, Compartilhar e a Situação (vender, baixar, arquivar, reativar, desfazer,
//   Excluir). O resto vai para o ⋮ do card do assunto: Dados do ativo (Editar dados), Propriedade (Editar divisão,
//   contabilidade), Unidades/Áreas/Integrantes (Vincular existente; no sub-ativo, Tirar do principal) e Balanço pendente
//   (Novo lançamento, Ver no Financeiro, Ver o balanço completo). Saem do topo, sem perder caminho: Adicionar fotos,
//   Adicionar uso e Novo item de controle (já são o "+ Adicionar" dos cards), Programas (está no "+ Adicionar item de
//   controle") e Concluir o uso (está no ⋮ da linha do uso). Na Propriedade, a linha do sócio abre direto o Editar divisão
//   e a linha da contabilidade vira só leitura — as duas ações ficam no ⋮ do card, sem repetir.
// --------------------------------------------------------------------------
// Versões anteriores (v1.137.0 … v1.137.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.137.0 · 20/10/2026
//
// v1.137.0 (20/10/2026, sessão 20261020-1846-balanco-ativo, demanda 03eae1d1; de acordo do Nicola 19:12) — plano de
//   pagamento: sai o ⋮ › Forma de pagamento; no cadastro, "Como é pago" fica só com "Quem paga" (a conta), sem a escolha de
//   acerto nem o rateio à mão — o acerto entre os donos vem da natureza do imóvel no Balanço. O card mostra só a conta.
// v1.136.0 (20/10/2026, sessão 20261020-1846-balanco-ativo, demanda 83968339; Nicola 18:43 e 18:46: "Use a mesma forma que
//   aparece no balanço pra ficar padrão") — chip Financeiro do ativo, card Balanço pendente: o rateio entre duas pessoas
//   aparece como no Balanço › Grupos, uma linha por pessoa com "R$ X a receber" ou "deve R$ X" (antes, a mesma frase "Nicola
//   deve a Claudia" saía duas vezes); o total em aberto soma o rateio uma vez. Tocar na linha continua abrindo o Quitar.
// v1.135.0 (20/10/2026, sessão 20261020-1406-planta-pagamento, demanda 83968339; Nicola 14:06, de acordo 14:10) — plano de
//   pagamento: (1) sai o botão "Situação no Financeiro" do card; (2) "Como é pago" no cadastro do plano — conta que paga e
//   acerto: pela empresa (divisão pela propriedade) ou rateio direto entre pessoas (divisão no lançamento, o formato do rateio
//   do aluguel e do cartão); o card mostra a forma; (3) ⋮ › Forma de pagamento muda a conta e o acerto a partir de uma data,
//   com a opção de incluir as parcelas já pagas (fn_plano_pagamento_abater, ação forma_pagamento).
// v1.134.0 (20/10/2026, sessão 20261018-2336-usos-lotes, demanda ce8b1820; Nicola 11:25: "coloque o valor do aluguel à frente
//   do locatário, alinhado à direita como está") — a linha do imóvel com resumo vira grade (data-grade): o aluguel/mês fica na
//   mesma linha do locatário, à direita, na coluna do valor; o chip fica na linha da etiqueta. "Sem valor" ganha classe
//   própria (rz-rt-vazio) e fica na linha do nome.
// v1.133.0 (20/10/2026, sessão 20261018-2336-usos-lotes, demanda ce8b1820; pedidos do Nicola 20/10 09:07 e 11:06) — lista de
//   Ativos: o valor de cada item sai no formato compacto da faixa do ramo e do total do grupo (R$ 5,0 mi · R$ 420 mil; exato
//   no title), no alto da linha, na altura do nome; o aluguel (/mês) passa para a coluna da direita, abaixo do valor, inteiro; ativo
//   sem valor cadastrado (menos vida) mostra "Sem valor" em cinza; a seta do item agrupado ocupa a mesma largura da seta das
//   outras linhas, e o valor dele alinha com os demais. Junto, duas descrições do Excluir encurtadas para o limite de 28 (D6),
//   que o verificador apontou: "Cadastro errado, sem vínculo" e "Apaga de vez; sem desfazer". Só tela; o banco não muda.
// v1.132.0 (20/10/2026, sessão 20261020-1013-planta-ajustes, demanda 83968339; teste do Nicola 09:00, de acordo 10:13) — plano
// de pagamento do imóvel em construção: (1) tela de dados com campo de data padrão (o dia do 1º vencimento é o dia de
// vencimento da série; sai "Dia do vencimento") e checks no padrão .rz-row.rz-chk; o aviso da soma confere ao sair do
// campo; (2) o card do chip Usos vira o resumo do contrato, como o de aluguel — início, fim, entrega prevista, tolerância,
// valor total, índice, parcelas e custos —, sem pago, falta pagar, próximas nem cronograma; (3) a situação (falta pagar,
// pago, correção, custo de aquisição, % pago e entrega) vai para o chip Financeiro do ativo, acima da lista de lançamentos;
// (4) ⋮ do card: Nova parcela ou série, Abatimento (Antecipar, Amortizar ou Desconto numa tela só), Novo custo, Simular
// venda (veio do Financeiro geral, com o Excel), Histórico do plano e Chaves recebidas.
// --------------------------------------------------------------------------
// Versões anteriores (v1.131.0 … v1.131.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.131.0 · 20/10/2026
//
// v1.131.0 (20/10/2026, sessão 20261020-0027-compra-planta, demanda 83968339; de acordo do Nicola 01:12) — imóvel em
// construção: "Adicionar uso" › Construção coletiva ou Na planta abre a tela de dados ÚNICA do plano de pagamento (o tipo só
// troca o preenchimento: séries de parcelas, custos, comissão, índice, entrega e "Pagas até"), salva por
// fn_plano_pagamento_criar; card "Plano de pagamento" na ficha (abaixo de Usos) com falta pagar, pago, correção, custo de
// aquisição, próximas, séries, entrega e cronograma; ⋮ com Nova série, Novo custo, Antecipar, Amortizar, Desconto numa série
// (fn_plano_pagamento_abater) e Chaves recebidas (conclui o uso da obra e abre Adicionar uso).
// --------------------------------------------------------------------------
// Versões anteriores (v1.130.0 … v1.130.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.130.0 · 19/10/2026
//
// v1.130.0 (19/10/2026, sessão 20261019-2244-carga-silva-ajustes2, demanda 9404081c itens 61 e 62; Nicola 22:44) — (1) na lista
// de Patrimônio o valor do ativo sai da linha de baixo e vai para a direita da linha, na coluna da soma da faixa do ramo
// (uma linha a menos por ativo); (2) Dados do ativo: a data de nascimento ganha a idade entre parênteses — "29/08/1981 (45
// anos)"; abaixo de 1 ano, em meses (pet).
// --------------------------------------------------------------------------
// Versões anteriores (v1.129.0 … v1.129.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.129.0 · 19/10/2026
//
// v1.129.0 (19/10/2026, sessão 20261019-2217-carga-silva-arrend, demanda 9404081c item 59; print do Nicola 22:19 — "1981-08-29")
// — Dados do ativo: campo de data (ex.: Data de nascimento) aparece como dd/mm/aaaa, não no formato do banco.
// --------------------------------------------------------------------------
// Versões anteriores (v1.128.0 … v1.128.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.128.0 · 19/10/2026
//
// v1.128.0 (19/10/2026, sessão 20261019-1931-carga-silva-correcoes, demanda 9404081c item 52, de acordo do Nicola 19:31) — o
// contrato pela ficha do ativo deixa de ser só de imóvel: aceita também o tipo que o catálogo libera para um uso com contrato
// (gleba e talhão com Arrendamento rural; operacao_modelo_tipos de modelo com acordo 'contrato'). Antes, a gleba dava
// "Contrato de locação é só de imóvel." em vermelho. O card Contratos aparece nesses tipos também.
// --------------------------------------------------------------------------
// Versões anteriores (v1.127.0 … v1.127.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.127.0 · 19/10/2026
//
// v1.127.0 (19/10/2026, sessão 20261019-1716-carga-silva-faixa3, demanda 9404081c, item 50; Nicola 19/10 17:17) — a faixa do ramo
// não some com chip, busca ou lente de ramo: contador e soma acompanham o filtro.
// --------------------------------------------------------------------------
// Versões anteriores (v1.126.0 … v1.126.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.126.0 · 19/10/2026
//
// v1.126.0 (19/10/2026, sessão 20261019-1712-carga-silva-faixa2, demanda 9404081c, itens 47 e 48; Nicola 19/10 17:09–17:10) —
// a faixa do ramo ganha a setinha ao lado do total; ela e o ícone do ramo recolhem/abrem a lista do ramo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.125.0 … v1.125.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.125.0 · 19/10/2026
//
// v1.125.0 (19/10/2026, sessão 20261019-1705-carga-silva-faixa, demanda 9404081c, item 45; Nicola 19/10 17:02) — cabeçalho do
// ramo vira faixa na cor do ramo, de ponta a ponta (ícone maior com o contador, nome e a soma à direita); saem as 3 caixas e o
// "Ver só"/"Ver todos". Tocar no ramo da árvore do Hoje abre Patrimônio na faixa daquele ramo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.124.0 … v1.124.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.124.0 · 19/10/2026
//
// v1.124.0 (19/10/2026, sessão 20261019-1250-carga-silva-patrimonio, demanda 9404081c, itens 40, 43 e 44; PROTOTIPO_PATRIMONIO_RAMOS
// v1.0.0 opção A, decisões do Nicola 19/10 12:44) — em Todo o patrimônio, um grupo por ramo com o card que estava no Hoje
// (ícone do ramo, Valor ou Vidas, quantidade, alertas) e "Ver só ›", que filtra só esta tela (verSoRamoPatrimonio; o chip
// "Ver todos" desfaz; trocar a lente do app também); Arquivados abre pelo ⋮ (verArquivados) e sai dos chips; as áreas ficam
// ligadas ao ícone do principal por uma linha (CSS .rz-subs no index); empreendimento só agrupa com mais de 10 ativos.
// --------------------------------------------------------------------------
// Versões anteriores (v1.123.0 … v1.123.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.123.0 · 19/10/2026
//
// v1.123.0 (19/10/2026, sessão 20261019-1220-carga-silva-icones2, demanda 9404081c, itens 38 e 39; Nicola 19/10 12:16) — a lista
// carrega o catálogo de tipos também em Todo o patrimônio e repinta: os ícones pelo tipo já aparecem na 1ª abertura.
// --------------------------------------------------------------------------
// Versões anteriores (v1.122.0 … v1.122.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.122.0 · 19/10/2026
//
// v1.122.0 (19/10/2026, sessão 20261019-1140-carga-silva-icones, demanda 9404081c, item 37; Nicola 19/10 11:34) — integrante
// com ícone de criança, adulto ou idoso pela idade; pet com patinha (iconeHtmlDoAtivo, na lista, nas áreas e na ficha).
// --------------------------------------------------------------------------
// Versões anteriores (v1.121.0 … v1.121.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.121.0 · 19/10/2026
//
// v1.121.0 (19/10/2026, sessão 20261019-1125-carga-silva-ajustes, demanda 9404081c, itens 31–34 pedidos pelo Nicola 19/10 11:19)
// — em Todo o patrimônio os chips não filtram ramo (Todos, Com alerta, Arquivados); a etiqueta do principal com sub-ativos
// mostra a classe do uso (Vida, Disponível…) e não "0 de 4 integrantes"; lente de ramo sem ativo mostra o card de cadastro do
// ramo; ícone pelo tipo do catálogo (iconeDoAtivo: trator, talhão, secador…).
// --------------------------------------------------------------------------
// Versões anteriores (v1.120.0 … v1.120.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.120.0 · 19/10/2026
//
// v1.120.0 (19/10/2026, sessão 20261019-0935-carga-silva-l5b, demanda 9404081c; FICHA_LOTES_4_5 v1.1.0, ficha F2, de acordo
// do Nicola 18/10 23:43) — L5-B: "Excluir" no fim da Situação do ⋮ apaga de verdade (fn_ativo_excluir) o ativo sem nada
// ligado, com motivo; com vínculo, o banco diz o quê e a tela oferece Arquivar. Chip "Arquivados" no fim da fileira (só
// com arquivado), com a etiqueta "Arquivado"; a ficha abre e o ⋮ traz Reativar. Arquivar/reativar relê a lista.
// --------------------------------------------------------------------------
// Versões anteriores (v1.119.0 … v1.119.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.119.0 · 19/10/2026
//
// v1.119.0 (19/10/2026, sessão 20261019-0920-carga-silva-l5a2, demanda 9404081c; ajustes do Nicola 19/10 09:17 sobre o L5-A) —
// sai o grupo por ramo; empreendimento só agrupa em carteira com mais de 10 ativos; sai a faixa "▾ N áreas": abre e fecha
// pela seta e pelo ícone com a quantidade; a etiqueta de status vai para baixo do nome (o texto usa a largura toda, sem a
// coluna da direita vazia em volta da etiqueta).
// --------------------------------------------------------------------------
// Versões anteriores (v1.118.0 … v1.118.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.118.0 · 19/10/2026
//
// v1.118.0 (19/10/2026, sessão 20261019-0850-carga-silva-l5a, demanda 9404081c; FICHA_LOTES_4_5 v1.1.0 com D3 e D4 do Nicola
// 18/10, item 30 escolhido em 19/10 08:50) — L5-A: lista de Ativos agrupada por ramo e empreendimento em Todo o patrimônio
// (só empreendimento numa lente; empreendimento vale para qualquer ativo); faixa "▾ N áreas" abre e fecha os sub-ativos e a
// linha volta a entrar na ficha (seta ›); chips de segmento na ordem do catálogo; "Novo bem rural"/"Novo imóvel" pelo ramo
// (rotuloNovoAtivo, exemplosNovoAtivo); na edição, trocar o tipo também troca os blocos de endereço e dados do imóvel.
// --------------------------------------------------------------------------
// Versões anteriores (v1.117.0 … v1.117.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.117.0 · 18/10/2026
//
// v1.117.0 (18/10/2026, sessão 20261018-2343-carga-silva-l4a, demanda 9404081c; FICHA_LOTES_4_5 v1.1.0, de acordo do Nicola
// 18/10 23:43) — L4-B/L4-C e ajustes do teste de 18/10: campo "tamanho" (número + unidade: ha, alqueire mineiro, alqueire
// paulista, m²) e "coordenadas" (latitude e longitude) no cadastro e na edição; fazenda, sítio, chácara e terreno rural sem
// rua/número e sem "dados do imóvel": sede (município, UF, CEP) vai também para as colunas de endereço e a área total para
// area_m2; edição respeita os blocos do catálogo; "Aluguel esperado" só em tipo com uso de renda; casa cadastrada na lente
// Família já nasce com Moradia (D2); etiqueta curta no card de áreas (só o nome do uso); ficha e "Adicionar uso" esperam o
// catálogo (Arrendamento aparecia só depois de abrir o cadastro).
// --------------------------------------------------------------------------
// Versões anteriores (v1.116.0 … v1.116.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.116.0 · 18/10/2026
//
// v1.116.0 (18/10/2026, sessão 20261018-2343-carga-silva-l4a, demanda 9404081c; FICHA_LOTES_4_5 v1.1.0, de acordo do Nicola
// 18/10 23:43) — L4-A: lista de Ativos com etiqueta curta (só o nome do uso), "Disponível" na mesma cor fora do imóvel
// predial, nome em até 2 linhas e recuo menor das áreas, "Sem contrato" só no imóvel predial e ícone do tipo nas fazendas;
// proprietário opcional (linha vazia não bloqueia o salvar); cabeçalho e menus do sub-ativo com o nome do tipo do catálogo;
// edição do sub-ativo respeita o contexto do catálogo (sem empreendimento e valor).
// --------------------------------------------------------------------------
// Versões anteriores (v1.113.0 … v1.115.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.115.0 · 16/10/2026
//
// v1.115.0 (16/10/2026, sessão 20261016-0105-usos-fatia7-fix, demanda 3022603b; achado do Nicola 16/10 01:03, "Não veio opção
// de lote pecuária"; "Pode publicar a correção" 01:10) — o 1º seletor do novo ativo ganha as categorias Agro e Pecuária
// (CATEGORIAS_ATIVO era fixa sem elas: na lente Pecuária o filtro ficava vazio e caía na lista inteira; no Agro faltavam
// lavoura, talhão e máquinas). Nada mais muda.

// Versão anterior: 1.114.0 · 16/10/2026
//
// v1.114.0 (16/10/2026, sessão 20261016-0053-carga-silva, demanda 9404081c; planos dos lotes 1–3 aprovados pelo Nicola 16/10 00:53)
// — Adicionar uso segue a lente "Ver o app de" (Moradia aparece na Casa em Família e em Todo o patrimônio); a situação é
// relida depois de cadastrar (lista sem "Disponível" falso e sub-ativos com etiqueta), com a Situação gravada como reserva;
// Situação e Finalidade de uso saem do formulário de edição (vêm do uso); ficha mostra o tipo do catálogo (Fazenda, não
// Terreno) e o ramo pelo nome; contador de Usos e contratos conta os usos; histórico diz "Uso iniciado"/"Uso excluído" com
// período e motivo, sem Desfazer na exclusão; sai "Ver todos os contratos"; Compartilhar só com uso Disponível ou Em venda;
// grupos "Sem empreendimento"/"Outros ativos" sem parênteses.

// Versão anterior: 1.113.0 · 16/10/2026
//
// v1.113.0 (16/10/2026, sessão 20261016-0020-usos-fatia7, demanda 3022603b; FICHA_FATIA7_MEMBROS_RAIZ v1.2.0, de acordo do Nicola
// 15/10 23:17 e 16/10 00:05) — o Resumo da ficha do ativo ganha o card dos MEMBROS quando o tipo tem membros (lote bovino,
// lote suíno, equinos, ovinos e caprinos: "Rebanho"/"Plantel"/"Animais"; adega de vinho: "Garrafas"), montado por
// cofre-membros.js (módulo novo, D7-7). "Adicionar uso" traz Leite e Corte (acordo lote) como uso sem contrato (D7-2).
// --------------------------------------------------------------------------
// Versões anteriores (v1.111.0 … v1.112.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.112.0 · 15/10/2026
//
// v1.112.0 (15/10/2026, sessão 20261015-1615-usos-fatia6a, demanda 3022603b; de acordo do Nicola 15/10 16:10, itens 4 e 5) —
// chips de ramo da lista de ativos só com ramos contratados (rzRamoLiberado); "Adicionar uso" passa a trazer Lavoura
// (acordo safra), tratada como uso sem contrato até o ciclo da safra (fatia 6b). Obra própria e Operação agro chegam pelo
// catálogo (migration usos_fatia6a_ramos_v1).

// Versão anterior: 1.111.0 · 15/10/2026
//
// v1.111.0 (15/10/2026, sessão 20261014-2245-ia-integrada, demanda 4a28ad50; FICHA_CONTABILIDADE_ROTINA_CONTADOR_RAIZ v1.1.0, D5) —
// "Incluir na contabilidade" no ⋮ do ativo com a rotina "Envio ao contador" desligada: inclui e avisa "Ligue o Envio ao
// contador em Rotinas" (o pacote só sai com a rotina ligada). Com a rotina desligada o ativo novo já nasce fora (banco).
// --------------------------------------------------------------------------
// Versões anteriores (v1.110.0 … v1.110.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.110.0 · 15/10/2026
//
// v1.110.0 (15/10/2026, sessão 20261014-2345-usos-fatia4, demanda 3022603b e 305c6c2f; FICHA_FATIA4_PROGRAMAS_RAIZ v1.2.0, D4-4)
// — sai "Iniciar revisão anual" do ⋮ do ativo: a revisão de valor passa a ser item dos programas Cuidado do imóvel, Terreno,
// Acervo (avaliação) e Venda do imóvel, aceitos no chip Controles. O ⋮ (grupo Controles) e o "Adicionar item de controle"
// ganham "Programas", que abre a lista dos programas do ativo (cofre-controles.js 1.60.0). Quem já tem revisão segue com ela.
// --------------------------------------------------------------------------
// Versões anteriores (v1.109.0 … v1.109.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.109.0 · 14/10/2026
//
// v1.109.0 (14/10/2026, sessão 20261014-2340-usos-fatia3d, demanda 3022603b; Nicola 14/10 23:34: "o item agrupado ficou
// ruim… borda do ícone na cor do ramo") — o principal com subativos tem o ícone com borda na cor do ramo e o número de
// subativos no canto; o selo fica só com a classe (sem "0 de 1 integrantes") e o texto "N integrantes" sai da linha; os
// subativos abertos ganham um traço à esquerda na cor do ramo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.108.0 … v1.108.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.107.0 · 14/10/2026
//
// v1.107.0 (14/10/2026, sessão 20261014-2220-usos-fatia4, frente usos-fatia3b, demanda 3022603b; FICHA_FATIA3B v1.1.0, de
// acordo do Nicola 14/10 22:38–22:58) — Novo ativo montado pelo catálogo por contexto: campos e blocos fixos
// (empreendimento, valor, endereço ou só o complemento, dados do imóvel, divisão societária) conforme ativo_tipos_campos;
// campo em lista; exemplo do nome por tipo; no subativo, um seletor só com os tipos do ramo do principal e a divisão
// copiada do principal; Finalidade e Situação de uso fora do cadastro (vêm do uso). "Vincular ativo existente" só oferece
// tipos do ramo do principal. Lista de Ativos: o principal mostra "▾ N integrantes/unidades/áreas" e abre os subativos.
// --------------------------------------------------------------------------
// Versões anteriores (v1.106.0 … v1.106.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.105.0 · 14/10/2026
//
// v1.105.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.104.0 … v1.104.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.104.0 · 14/10/2026
//
// v1.104.0 (14/10/2026, sessão 20261014-1445-onda9a-textos, demanda a05ad2ee; onda 9 do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ v1.2.0,
// D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28 (só quando muda a decisão), aviso até 40 e
// com o resultado (sem processo nem emoji). Fora do app principal, um aviso só: "Abra pelo app principal.". A explicação
// longa fica na confirmação, que já existia. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.103.0 … v1.103.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.103.0 · 14/10/2026
//
// v1.103.0 (14/10/2026, sessão 20261014-1355-cartao-adicional, demanda c63d7f9f; FICHA_CARTAO_ADICIONAL_F10_F11 v1.1.0, de
// acordo do Nicola 14/10 13:52) — Movimento do ativo vida: o card "Contas e cartões" mostra o cartão adicional como
// "Adicional do <principal>" com o total das compras dele na última fatura importada (fn_fatura_listar).
// --------------------------------------------------------------------------
// Versões anteriores (v1.102.0 … v1.102.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.102.0 · 14/10/2026
//
// v1.102.0 (14/10/2026, sessão 20261014-1020-usos-fatia3, demanda 3022603b; FICHA_FATIA3_SUBATIVOS_RAIZ v1.1.0, de acordo do
// Nicola 14/10) — subativos: card no Resumo do principal com o nome do ramo (Unidades, Áreas, Integrantes), o status de
// cada um e "+ Adicionar"; ⋮ com Adicionar e "Vincular ativo existente"; no subativo, "<Unidade> de: X" no cabeçalho,
// atalho de volta e "Tirar de X". A lista de Ativos e os contadores mostram só os principais (D3-2). Novo ativo em modo
// subativo: cota cofre.subativos.criar, só tipos que podem ser subativo, sem valor de referência (D3-3). Vender, baixar
// ou arquivar um principal pergunta se os subativos seguem ou ficam (D3-5).
// --------------------------------------------------------------------------
// Versões anteriores (v1.101.0 … v1.101.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.101.0 · 14/10/2026
//
// v1.101.0 (14/10/2026, sessão 20261014-0045-usos-fatia2, demanda 3022603b; FICHA_FATIA2_CONTRATOS_POR_TIPO_RAIZ v1.0.0 e
// ajustes do ⋮ pedidos pelo Nicola 14/10 00:40) — "Adicionar uso" lista os contratos por TIPO (aluguel típico simples,
// típico longo, atípico, arrendamento rural, locação de bem; os demais "em breve"), e o tipo vai para o formulário.
// Venda só pelo uso Revenda: "Registrar venda" sai da Situação e aparece no ⋮ do uso Revenda (fn_status_transicionar
// 'uso'/'vender'). ⋮ da ficha: um item só de IA, "Raiz IA", que abre a Raiz IA já com o nome do ativo; saem "Carregar
// documento", "Adicionar documento com IA" e "Upload simples"; "Iniciar revisão anual" não aparece em pessoa (vida).
// --------------------------------------------------------------------------
// Versões anteriores (v1.100.0 … v1.100.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.100.0 · 14/10/2026
//
// v1.100.0 (14/10/2026, sessão 20261014-0010-ativo-pessoa, demanda d6a6f577; de acordo do Nicola 14/10 00:08) — ativo
// vida › Resumo ganha a linha "Pessoa do cadastro": ligar (pessoas de Pessoas sem outro ativo), trocar e desligar, pela
// fn_ativo_pessoa_vincular (F16, que não tinha tela). ligarPessoaAoAtivo() é exportada para o "Conta ou cartão" do item
// (cofre-controles.js 1.57.0). Nenhuma pessoa é criada sozinha.
// --------------------------------------------------------------------------
// Versões anteriores (v1.99.0 … v1.99.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.99.0 · 14/10/2026
//
// v1.99.0 (14/10/2026, sessão 20261013-2350-usos-fatia1, demandas 3022603b e 0579b844; FICHA_FATIA1_MAQUINA_STATUS_RAIZ
// v1.0.0, "D1-1 não precisa mudar nada. Continua como alugado. Restante ok. Vamos seguir" do Nicola 13/10 23:45) — máquina
// de status. O grupo Situação do ⋮ da ficha vem do catálogo (fn_entidade_status → acoes): Registrar venda, Registrar baixa
// (motivo: perda, sinistro, doação, óbito…), Arquivar (antes "Excluir ativo"; pausa os itens), Reativar e Desfazer
// venda/baixa; ativo fora de Ativo mostra só a Situação. O ⋮ de cada uso traz Concluir e Excluir (uso lançado por engano,
// com motivo). Card novo "Histórico" no chip Usos e contratos, com Desfazer (fn_status_desfazer). Tudo pela porta única
// fn_status_transicionar, a mesma do bot. Selo "Baixado".
// --------------------------------------------------------------------------
// Versões anteriores (v1.98.0 … v1.98.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.97.0 · 13/10/2026
//
// v1.97.0 (13/10/2026, sessão 20261013-2203-usos-fatia0, demandas 3022603b e 0579b844; FICHA_FATIA0_USO_UNIVERSAL_RAIZ
// v1.0.0, "De acordo." do Nicola 13/10) — uso universal: ativo_usos é a linha do tempo única (contratos espelhados por
// gatilho + repouso). A barra de Usos mostra o repouso (Disponível, Guardado…) esmaecido; a ocupação conta só os usos.
// "Adicionar uso" lista também os usos sem contrato (Uso próprio e os do ramo do ativo) e abre período + observação,
// gravando por fn_ativo_uso_iniciar (ativos.usos.iniciar, a mesma RPC do bot); o ⋮ da ficha ganha "Concluir <uso>"
// (fn_ativo_uso_concluir, ativos.usos.concluir). O selo da ficha e da lista é o status de hoje, classe · modelo
// (fn_entidade_status via window.rzStatusDoAtivo); "Vago" passa a "Disponível". "Hoje" no fuso do aparelho.
// --------------------------------------------------------------------------
// Versões anteriores (v1.96.0 … v1.96.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.96.0 · 12/10/2026
//
// v1.96.0 (12/10/2026, sessão 20261012-0250-ux-onda4d, demanda a05ad2ee; UX onda 4, estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0 D9; "Vamos adiante" do Nicola 12/10 02:46) — a lista de Ativos ganha o total no agrupador: "Capital · 8" à
// esquerda e a soma do valor de referência do grupo à direita (compacto: R$ 7,2 mi).
// --------------------------------------------------------------------------
// Versões anteriores (v1.95.0 … v1.95.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.95.0 · 12/10/2026
//
// v1.95.0 (12/10/2026, sessão 20261012-0240-ux-onda4c, demanda a05ad2ee; Nicola 12/10 02:31: "juntar os dois cards ocupação
// e uso … a própria barra deveria ser filtrada por ano … letras iniciais dos meses … apenas o % ocupação basta") — Usos e
// Ocupação viram um card só: ‹ ano › no cabeçalho, barra de 1/jan a 31/dez com os usos na cor do ramo e a marca de hoje,
// iniciais dos meses embaixo, e no pé só a ocupação do ano em % (fn_performance_ativo; sem dado, a conta pelos usos).
// O card aparece mesmo sem uso, com convite e "+ Adicionar uso".
// --------------------------------------------------------------------------
// Versões anteriores (v1.94.0 … v1.94.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.93.0 · 11/10/2026
//
// v1.93.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda 0aa64e93; F13.8, ficha v1.4.0 e protótipo v1.3.0; de acordo do Nicola 11/10 22:55) — ativo pessoa: o card
// Retiradas extraordinárias ganha "Ver relatório", que abre o relatório já no recorte da pessoa (chip com o nome; tocar
// volta a todas). O subtítulo deixa de dizer "fora do fluxo dos imóveis".
// --------------------------------------------------------------------------
// Versões anteriores (v1.92.0 … v1.92.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.92.0 · 11/10/2026
//
// v1.92.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13 4c etapa 4; Nicola 11/10 17:42, teste da etapa 3: "pode organizar melhor pro chip de performance desaparecer e deixar tudo no financeiro")
// — o chip Financeiro do ativo é a visão única por competência (rzFinCompetencias, js/financeiro.js, a mesma do
// contrato), com o balanço pendente no topo (⋮: Ver o balanço completo, Novo lançamento, Ver no Financeiro), as contas
// e as extraordinárias do ativo pessoa e, no fim, os indicadores do ano (antes no chip Performance, que saiu). Sai a
// seta de mês. Card novo "Ocupação" em Usos e contratos: dias alugado e vago e a taxa de ocupação, por ano ou todos
// (fn_performance_ativo de cada ano).
// --------------------------------------------------------------------------
// Versões anteriores (v1.91.0 … v1.91.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.91.0 · 11/10/2026
//
// v1.91.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13 4c etapa 3,
// PROTOTIPO_FINANCEIRO_DO_ATIVO v1.0.0, D81 a D84; Nicola 12:55 "Pode avançar") — chip "Financeiro" do ativo
// (montarMovimentoAtivo), em todo ativo e com a mesma estrutura por ramo:
//   · ‹ mês › no topo;
//   · Balanço pendente (fn_balanco_pessoas): ativo pessoa = o saldo da pessoa com todos; outro ativo = os saldos
//     ligados a ele. Tocar abre o Quitar do Balanço (balancoQuitar, js/financeiro.js);
//   · Entrou e Saiu no mês;
//   · ativo pessoa: Contas e cartões dela e Retiradas extraordinárias no ano (fn_retiradas_extraordinarias, F13.7);
//   · Movimentações do mês: lançamentos do ativo (e, se é pessoa, das contas e cartões dela), recebimentos dos
//     contratos do ativo e quitações, com filtros. Tocar abre o lançamento, a fatura ou o recebimento no Financeiro.
// Só leitura pelo que já existe (RLS de contas visíveis vale). Carrega ao abrir o chip e a cada toque nele.
// --------------------------------------------------------------------------
// Versões anteriores (v1.90.0 … v1.90.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.90.0 · 10/10/2026
//
// v1.90.0 (sessão 20261003-1707-ux-base, demanda 28aa5ce1 — teste do Nicola 10/10 21:43) — sem o ícone de filtros:
// os chips já filtram por tipo; o topo fica só com a barra digitável. abrirBuscaAtivos continua exportada.
// --------------------------------------------------------------------------
// Versões anteriores (v1.89.0 … v1.89.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.89.0 · 10/10/2026
//
// v1.89.0 (demanda 28aa5ce1, sessão 20261003-1707-ux-base; de acordo do Nicola 10/10 21:26) — a busca de Ativos é
// digitável: o texto filtra enquanto digita (window.rzBuscaInline do index; × limpa só o texto) e o ícone de filtros
// abre o Sheet só com Tipo, Situação e Alerta (rzAbrirBuscaTela com semTexto; Limpar zera só os filtros). O número
// no ícone diz quantos filtros estão ligados. O campo guardador continua #filtro-ativo-busca.
// --------------------------------------------------------------------------
// Versões anteriores (v1.88.0 … v1.88.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.88.0 · 10/10/2026
//
// v1.88.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda a3f4c73f — F25c, Nicola 10/10 20:56/21:19): "Adicionar"
// em Usos e contratos lista os modelos disponíveis para o ativo (matriz tipo × modelo, ramos contratados); Aluguel e
// Temporada seguem para os 3 caminhos de contrato já com o modelo; Short stay e outros em breve aparecem apagados.
// Cada contrato do card mostra o seu modelo. Versão anterior: 1.87.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.87.0 … v1.87.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.87.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda a3f4c73f; Nicola 10/10 20:33: "apenas deixe a barra
// como consolidado dos usos (...) os usos não serão cadastrados, mas fruto do próprio contrato e itens de uso (...) o
// repouso é configuração por tipo de ativo, não visível ao usuário agora") — o card Usos vira só a barra consolidada
// com "Hoje: …". Saem da tela a lista de usos, Novo uso, Encerrar, Excluir e o repouso.
// --------------------------------------------------------------------------
// Versões anteriores (v1.86.0 … v1.86.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.86.0.
//
// v1.86.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda a3f4c73f — F25 v1.4.0, aprovada pelo Nicola 10/10 14:57):
// chip "Usos e contratos" (D73). Card Usos: linha do tempo do ativo (fn_ativo_usos), com os trechos de repouso;
// Novo uso, Encerrar e Excluir (fn_ativo_uso_*) e Trocar repouso (fn_ativo_repouso_definir). As opções vêm da matriz
// tipo × modelo e só dos ramos licenciados (fn_cliente_ramos); modelo em breve aparece apagado. O card Contratos só
// aparece para imóvel. Ramo do ativo na lista = modelo vigente hoje (rzRamoDoAtivo do index).
// --------------------------------------------------------------------------
// Versões anteriores (v1.85.1 … v1.85.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.85.1.
//
// v1.85.1 (10/10/2026, demanda f3e6cd27) — CORREÇÃO URGENTE: a v1.85.0 saiu com uma vírgula dupla no import de
// cofre-validacoes.js ("inicializarCatalogoTiposAtivo,, tipoDoCatalogo") e o módulo não carregava — a aba Ativos
// mostrava "Não foi possível carregar Ativos agora". Só a vírgula. Versão anterior: 1.85.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.85.0 … v1.85.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.85.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27 — fichas F21/F22, E1b): a lente de ramo do
// cabeçalho vale para Ativos. Em Todo o patrimônio, os chips são os ramos (tocar troca a lente do app); num ramo,
// a lista mostra só os ativos dele e os chips são os segmentos (ativo_tipos.segmento). "Novo ativo" oferece só as
// categorias e os tipos do ramo; tipos de ramo em breve (Agro, Pecuária) ficam fora. Ouve o evento raiz:ramo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.84.0 … v1.84.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.84.0.
//
// v1.84.0 (demanda f3e6cd27, F17, sessão 20261008-1231-pessoas-ativos; plano aprovado pelo Nicola 09/10 22:50) —
// chip "Pessoas" na lista de Ativos: ativo do tipo vida (pessoa) sai de "Outros" e ganha recorte próprio;
// como os outros recortes, só aparece quando há pelo menos uma pessoa cadastrada como ativo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.83.0 … v1.83.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.83.0 · 09/10/2026
//
// v1.83.0 (demandas 1f98c359, 43bc3cab e f0ab422d, sessão 20261003-1707-ux-base; plano aprovado pelo Nicola 09/10 22:3x ("De acordo, tudo numa entrega só")) —
// os números dos chips contam o que a busca deixou na tela (texto, tipo fino, situação e alerta), não a
// carteira inteira (achado do Nicola 09/10 22:23: busca com 6 ativos e chips dizendo 49); a barra ganha o ×
// que limpa a busca em um toque (rzRotuloBusca com aoLimpar).
// --------------------------------------------------------------------------
// Versões anteriores (v1.82.0 … v1.82.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.82.0 · 09/10/2026
//
// v1.82.0 (UX F2.3b, demanda fcd3008d, sessão 20261003-1707-ux-base; plano F2.3 aprovado pelo Nicola 09/10 20:52 ("Estou de acordo com f2.3 e opcao a")) —
// busca universal do Hoje: buscarAtivosTexto(termo) devolve os ativos com o MESMO critério de texto da
// lista (ativoBateComTexto: nome, locatário do contrato principal, título de item de controle) e
// verAtivosComTexto(termo) abre a lista com o termo na barra e os outros filtros limpos.
// --------------------------------------------------------------------------
// Versões anteriores (v1.81.0 … v1.81.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.81.0 · 09/10/2026
//
// v1.81.0 (UX F2.3a, demanda fcd3008d, sessão 20261003-1707-ux-base; "Estou de acordo com f2.3 e opcao a" do Nicola 09/10 20:52) —
// busca da lista de Ativos em Sheet (abrirBuscaAtivos): campo ao vivo e chips de Tipo, Situação e
// Alerta, com "Ver n ativos"; a barra do topo mostra o termo e quantos filtros estão ligados.
// --------------------------------------------------------------------------
// Versões anteriores (v1.80.0 … v1.80.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.80.0 · 08/10/2026
//
// v1.80.0 (UX F2.8, demanda ed5accfe, sessão 20261003-1707-ux-base; "Sim. Faça 1 e 2 agora" do Nicola 08/10 20:09) — ⋮ da ficha de imóvel ganha "Compartilhar": abre o WhatsApp
// com os dados e o link do imóvel (compartilharImovelDoAtivo, vitrine.js), para qualquer imóvel — antes "Gerar
// vitrine" só aparecia para imóvel do cadastro antigo. Textos sem "vitrine".
// --------------------------------------------------------------------------
// Versões anteriores (v1.79.0 … v1.79.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.79.0 · 08/10/2026
//
// v1.79.0 (UX F2.7b, demanda b8602a3a, sessão 20261003-1707-ux-base; plano F2.7 aprovado pelo Nicola 07/10 20:05; achado do teste da F2.7a em 08/10 08:12) — vazio dos anexos do
// ativo no formato de vazio dentro de card (REGRAS §0.7: ícone + frase do que se ganha e de como, sem
// botão): diz o que a Raiz IA faz e onde está a ação (⋮ › Adicionar documento com IA).
// --------------------------------------------------------------------------
// Versões anteriores (v1.78.0 … v1.78.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.78.0 · 07/10/2026
//
// v1.78.0 (UX F2.7a, demanda b8602a3a, sessão 20261003-1707-ux-base; plano aprovado pelo Nicola 07/10 20:05) —
// primeiro uso, o vazio convida:
//   · Ativos sem nenhum ativo: caixa rzVazio com o texto do passo "Comece pelo primeiro imóvel" da
//     campanha de onboarding; "Enviar documento" (Raiz IA) primeiro, "Cadastrar primeiro imóvel"
//     (formulário já em Imóvel, botão terciário) depois. No cofre.html avulso (sem rzVazio) fica o
//     vazio do markup.
//   · Chip de convite ("+ Veículo 0"): abre uma folha curta — "Enviar documento" pela Raiz IA ou
//     "Preencher na mão" com a categoria já escolhida.
// --------------------------------------------------------------------------
// Versões anteriores (v1.77.1 … v1.77.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.77.2 · 07/10/2026
//
// v1.77.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.77.0 … v1.77.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.77.0 · 07/10/2026
//
// v1.77.0 (UX F2.4, demanda 6f2c8d16, sessão 20261003-1707-ux-base; plano aprovado pelo Nicola 07/10 09:11;
// UXR-13/14/15) — chips de Ativos na ordem Todos → ação → recorte → convite:
//   · "Com alerta" ganha o ponto na cor do pior alerta (vermelho = crítico, âmbar = atenção) e só
//     aparece com contador > 0 (como já era);
//   · os grupos (Imóveis · Veículos · Outros) só aparecem quando têm ativo;
//   · cada categoria do formulário de ativo sem nenhum ativo vira chip de convite ("+ Veículo 0",
//     vazado e tracejado); o toque abre "Novo ativo" já com a categoria escolhida;
//   · carteira só com imóveis: card de convite no fim da lista, que abre o "+" de Ativos.
// --------------------------------------------------------------------------
// Versões anteriores (v1.76.0 … v1.76.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.76.0 · 07/10/2026
//
// v1.76.0 (07/10/2026, sessão 20261007-0158-financeiro, demanda f3e6cd27 — pedido do Nicola 01:58:
// "há 3 telas distintas, padronize") — "Editar divisão de propriedade" passa a abrir o editor único
// rzEditarDivisao (raiz-ui 1.2.0), o mesmo da divisão do contrato/imóvel e da exceção de um
// lançamento: linha compacta (nome · % · remover), "Adicionar pessoa" (sócio cadastrado ou parte
// externa), soma ao vivo e Salvar só em 100%. Grava como antes (substituir_propriedade_ativo).
// No cofre.html avulso (sem sheets do app) continua o formulário antigo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.75.0 … v1.75.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.75.0 · 04/10/2026
//
// v1.75.0 (UX F2.2, demanda da6c64b6, sessão 20261003-1707-ux-base; "podemos avançar" do Nicola
// 04/10 18:21; UXR-13/15/22) — chip "Com alerta" em Ativos, logo depois de "Todos": conta os
// ativos com algum alerta do Motor (window.rzAtivosComAlerta, index.html) ou com ocorrência de item
// vencendo; só aparece com contador > 0 e filtra a lista. No cofre.html avulso usa só as ocorrências.
// --------------------------------------------------------------------------
// Versões anteriores (v1.74.0 … v1.74.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.74.0 · 04/10/2026
//
// v1.74.0 (UX F1.4a, demanda c71f617c, sessão 20261003-1707-ux-base; aprovada pelo Nicola 04/10 15:46) —
// esqueleto (window.rzSkeleton) no lugar de "Carregando..." no Financeiro e na Propriedade da ficha do ativo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.1 … v1.73.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.73.0 · 04/10/2026
//
// v1.73.0 (F0.2b do PLANO_UX, demanda 9e4aca28, sessão 20261003-1707-ux-base; UXR-29/30) —
// zero diálogo nativo: excluir ativo e marcar como vendido viram perguntar() do cofre-ui
// (Sheet); remover foto (só arquiva) não pergunta mais e ganha "Desfazer".
//
// Versão anterior: 1.72.0 · 04/10/2026
//
// v1.72.0 (04/10/2026, sessão 20261004-0020-financeiro, demanda cad6ec67 — P2
// Ficha 3): eixo contábil do ativo. Chip Propriedade ganha a linha
// "Contabilidade da empresa" (Entra / Fora) e o ⋮ ganha "Tirar da / Incluir
// na contabilidade da empresa" (gate imoveis.divisao), gravando
// cofre_ativos.registro_contabil. "Fora" = continua no Raiz, mas não vai ao
// pacote do contador (fn_fechamento_calcular_contabil).
// Versão anterior: 1.71.0.
//
// v1.71.0 (F0.3, demanda 29bed5eb, sessão 20261003-1707-ux-base, "de acordo" do Nicola 03/10 23:57) — nome único da IA: documento que chegou pelo bot mostra "pela Raiz IA"
// (antes "pelo Robô").
//
// Versão anterior: 1.70.0 · 03/10/2026
//
// v1.70.0 (F0.4, demanda 717fc21d, sessão 20261003-1707-ux-base — teste 8
// reprovado pelo Nicola: salvar ativo sem nome mostrava o aviso mas não
// vibrava). Os 5 avisos de erro de salvarAtivo() e da ficha passam por
// erroInline() do cofre-ui.js 1.5.0: mesmo texto, mesmo lugar, agora com
// vibração de erro, anúncio ao leitor de tela e rolagem até o aviso.
//
// v1.69.0 (demanda c0d255e3, teste abf1 reprovado pelo Nicola em 01/10/2026,
// sessão 20261001-2335-contratos-rotulos) — o sheet "Itens de controle" do ativo
// (abrirAcoesControlesAtivo) fica só com "Carregar documento" e "Novo item de
// controle": "Modelos de item" e "Tipos de controle" saem, porque esse cadastro
// é feito no Gestão, para todas as empresas.
//
// v1.68.0 (demanda 11afd25f, pedido do Nicola: "falta atalho de novo contrato
// no ativo — ao clicar em Contratos, quando não existe ainda um contrato, não
// aparece a opção de novo contrato, como Novo ativo no grid geral") — o vazio
// do chip Contratos ganha o botão "+ Novo contrato" (antes só dizia "inicie
// pelo menu ⋮"). Abre abrirEscolhaNovoContratoDoAtivo(): Carregar documento
// (IA, já ligado a este ativo), Novo contrato (formulário único, imóvel já
// escolhido) e Coletar dados do locatário (link, WhatsApp e minuta). O ⋮ do
// card continua com as mesmas opções. Ponte window.__rzNovoContratoAtivo (mesmo
// molde de __rzUploadAtivo), sem case novo no cofre-app.js.
//
// v1.67.0 (demanda 1163097a, retorno do piloto — Nicola testando o item 6/
// CIB pediu o mesmo padrão de ícone (i) + modalGenerico() em "Situação de
// uso" e "Destinação (NFS-e)", ambos dentro do bloco "+ Mostrar mais
// campos" de renderizarBlocoImovel()/renderizarCampoDestinacao()) —
// abrirInfoSituacaoUso() e abrirInfoDestinacao() novas (mesmo molde de
// abrirInfoCib(), v1.65.0); cases 'fa-info-situacao-uso'/'fa-info-destinacao'
// no cofre-app.js v1.41.0. (Os outros 2 campos do mesmo pedido — desconto
// de energia e aluguel antecipado — são do formulário de CONTRATO, não
// deste arquivo; ver contratos.js/index.html na mesma entrega.)
//
// v1.66.0 (demanda ec7d8a9f, item 5 do retorno do piloto — Nicola: "Pode
// executar as demandas dos itens 1, 2, 4, 5 e 6 tb", 28/09/2026) —
// formulário de ativo/imóvel achado longo pela Claudia: renderizarBlocoImovel()
// esconde Situação de uso, Destinação (NFS-e, só edição) e CIB atrás de
// "+ Mostrar mais campos" (alternarCamposAvancadosImovel() nova, export;
// case 'ativo-toggle-mais-campos' no cofre-app.js v1.40.0). Observação
// continua visível — é o campo mais usado ali no dia a dia, por relato do
// Nicola. Nenhum dos campos escondidos é obrigatório
// (validarCamposAtivo/cofre-validacoes.js só cobre nome_exibicao e campos
// do catálogo por tipo) — confirmado antes de esconder qualquer coisa.
// Funciona em criação (prefixo at-imovel-) e edição (prefixo
// fa-editar-imovel-) porque o prefixo vem do próprio botão
// (data-prefixo), igual o padrão já usado nos outros IDs deste bloco.
// Escopo é só o formulário de ATIVO/IMÓVEL — o de CONTRATO (mesma
// demanda, mesmo achado do piloto) fica para uma entrega própria, ainda
// não investigada nesta sessão (ver ENTREGA desta sessão, §1).
//
// v1.65.0 (demanda 2bb6705e, item 6 do retorno do piloto — Nicola: "Pode
// executar as demandas dos itens 1, 2, 4, 5 e 6 tb", 28/09/2026) — ícone
// (i) ao lado do rótulo "CIB (NFS-e)" no formulário de imóvel/ativo
// (renderizarCampoDadosImovel, criação e edição): abrirInfoCib() nova
// (export), mesmo padrão de abrirInfoPerformanceAtivo() (v1.60.0) —
// modalGenerico() explicando o que é o CIB (Cadastro Imobiliário
// Brasileiro, "CPF do imóvel" da Reforma Tributária, atribuído pelo
// cartório via Sinter) e por que o campo existe (NFS-e nacional,
// obrigatório a partir de 01/12/2026). Sem mudança de dado ou de banco —
// só o texto de ajuda.
//
// v1.64.0 (demanda 43448a36, teste reprovado pelo Nicola em 23/09/2026:
// "o campo finalidade de uso deve aparecer na tela de edição de todos os
// ativos") — "Finalidade de uso" sai do bloco de imóvel para um campo
// único (renderizarCampoFinalidadeUso) que aparece em TODO ativo, no criar
// e no editar. Sem finalidade = Família (cofre_ativos.uso é coluna gerada:
// long/short stay, arrendamento e revenda = comercial; o resto e o vazio =
// não comercial). O app nunca grava 'uso'.
//
// v1.63.0 (frente fiscal, Fase 2 — demanda 976fcbf6) — campo "Destinação
// (NFS-e)" na edição do imóvel: Residencial · Não residencial · "Pelo tipo".
// Define o código do serviço (NBS) na nota e o redutor social; NÃO é a
// finalidade de uso (comercial × não comercial, contábil). O banco
// (trg_cofre_ativos_destinacao) já preenche pelo tipo — Apartamento/Casa/
// Cobertura residencial; Sala/Loja/Galpão/Vaga/Conjunto não residencial —
// e respeita a escolha manual (origem 'manual'), que não é mais
// sobrescrita quando o tipo muda. "Pelo tipo" devolve a decisão ao tipo.
// Só na EDIÇÃO: na criação o banco já deriva pelo tipo escolhido (o RPC de
// criação não muda nesta entrega).
//
// Versão anterior: 1.62.0 · 22/09/2026
//
// v1.62.0 (demanda 8b2d37d7, C4 do soft launch) — a trava da cota de ativos
// entra na PORTA DE ENTRADA do formulário, não nos botões: abrirFormAtivo()
// chama rzMostrarBloqueio('cofre.ativos.criar') (js/comum-licenca.js v1.4.0)
// antes de montar qualquer coisa. Cobre os 2 botões do cofre.html, o do
// estado vazio (ativos-markup.js), o Sheet "+" do App e o onboarding
// ('cofre:abrir-form-ativo') de uma vez. salvarAtivo(): erro da porta do
// banco (DETAIL rz_porta:*) aparece como aviso, sem "❌", e a porta é
// recarregada; depois de criar, a porta também recarrega (o contador de
// cota mudou) e os cadeados (data-rz-codigo) são reaplicados.
//
// Versão anterior: 1.61.0 · 22/09/2026
//
// v1.61.0 (BUG REAL, achado do Nicola testando o piloto do wrapper v1.59.0:
// "editei, salvei, refletiu na ficha — mas reabri a edição sem mexer em
// nada e o valor dentro do form estava o antigo"). salvarEdicaoAtivo()
// agora aplica `Object.assign(a, patch)` no objeto local logo após o
// `api.atualizarAtivo()` confirmar — antes disso, só o banco era
// atualizado; o objeto local (mesma referência de `estado.ativos`, usado
// direto por alternarEditarAtivo() pra preencher o form) ficava
// desatualizado até o listener assíncrono de `cofre:recarregar-ativos`
// terminar, o que só acontecia DEPOIS do `abrirFichaAtivo()` seguinte já
// ter rodado. Ver comentário completo na função.
//
// v1.60.0 (demanda 44f30857, item 2 — achado do Nicola: "chip Performance
// (tela do ativo)... incluir um botão/ícone 'i' explicando as métricas
// exibidas") — abrirInfoPerformanceAtivo() nova (export), ícone (i) no
// header do card "Performance" (montarGridPerformanceAtivo), 1 explicação
// por campo do grid. Usa modalGenerico (cofre-ui.js) — a UI nativa do
// Cofre — não o abrirSheet do app principal. Case novo 'fa-info-
// performance' em cofre-app.js v1.34.0.
//
// v1.59.0 (22/09/2026 — Fase 1 do wrapper de escrita/evento local, backlog
// discutido em sessão anterior: "tela desatualizada após criar/editar/
// excluir, cross, todo o app"; decisão do Nicola pra esta entrega, via
// AskUserQuestion: "Utilitário + 1 piloto testado"). salvarEdicaoAtivo()
// agora também chama emitirEscrita('ativo', {...}) (js/raiz-eventos.js,
// novo) logo depois do já existente cofre:recarregar-ativos — o evento
// novo é pra fora do Cofre (index.html, Visão Geral), o antigo continua
// só pro Cofre por dentro. Nenhum outro ponto de escrita deste arquivo
// (salvarAtivo/excluirAtivoAtual/marcarAtivoVendidoAtual, etc.) foi
// tocado — o piloto é só este 1 fluxo, de propósito (ver ENTREGA).
//
// v1.58.0 (Entrega R.4, PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL v2.0.0
// / ESP v1.3.0 §8.1) — card "Revisão anual de valor" completo no chip
// Performance da ficha do ativo (C6, ficava de fora desde a v1.55.0 à
// espera da B1.1). montarFinanceiroAtivo() busca api.buscarSugestaoRevisaoValor
// (fn_revisao_valor_sugerir) em paralelo com performance/mensal e preenche o
// novo #fa-financeiro-revisao (ativos-markup.js v1.45.0) via
// montarCardRevisaoValor() — nada quando o ativo não tem uma revisão em
// andamento (⋮ "Iniciar revisão anual", R.3). Sugestão da IA (IVG-R 12m ×
// fator de ocupação, memória de cálculo aberta) nunca aplicada sozinha
// (REGRAS §15.3/RV5): 3 ações no card, todas terminando numa decisão
// explícita do usuário — "Revisar valor" (abrirRevisarValor, sheet com o
// número já calculado, editável) grava via api.aplicarRevisaoValor com
// origem 'sugestao_ia' ou 'editado_manual'; "Manter o valor"
// (manterValorRevisao) grava o valor atual como confirmado, origem
// 'manter_valor'; "Adiar 30 dias" (adiarRevisaoValor) reusa
// api.reagendarOcorrencia (já existente, cofre-controles.js) — não muda
// valor, só empurra a data. Vocabulário (RV7): nunca "avaliação", "laudo"
// ou "valor de mercado" — só "valor cadastrado" e "sugestão", mesmo texto
// que a função devolve. `revisaoValorAtual` (estado local do módulo,
// mesmo padrão de `ativoAtualId`) guarda a última sugestão carregada pra
// as 3 ações lerem sem 2ª consulta.
//
// v1.57.0 (demanda b46e30fa, continuação — pedido explícito do Nicola após a
// v1.56.0: "minha intenção é sim levar o cartão do ativo pro padrão por
// exemplo do componente de contratos sem mexer no texto e exposição do
// conteúdo do cartão") — o CONTAINER e a MOLDURA do cartão de ativo agora
// seguem o mesmo componente que a lista de Contratos usa (contratos.js
// renderContratos(): 1 `.rz-card.rz-list` por grupo/empreendimento, com
// `.rz-row` dividido por `border-top` entre os itens), no lugar da grade de
// caixas soltas (`.card-ativo` individual + `space-y-2`). Trocado em
// renderAtivosLista(): `<div class="space-y-2">` → `<div class="rz-card
// rz-list">`. Trocado em ativoCardHtml() (as 2 variantes — imóvel com resumo
// e ativo genérico): `<button class="card-ativo ...">` → `<div class="rz-row
// rz-link" role="button" tabindex="0" data-action="abrir-ativo" ...>`
// (mesma delegação de clique de sempre, cofre-app.js; teclado via
// onkeydown Enter/Espaço, igual ao padrão de contratos.js); ícone raiz
// `w-12 h-12 rounded-xl` (48px) → `.rz-ic` (42px/12px, tile), igual
// contratos; adicionado `.rz-chev` (seta) no fim da linha, igual contratos
// (indica "toque para abrir", não existia antes). TEXTO/CONTEÚDO EXPOSTO
// NÃO MUDOU: as mesmas linhas de sempre (nome, valor de mercado, locatário/
// modelo, aluguel/identificador — decidido com o Nicola em v1.44.0/
// v1.51.0/v1.52.0) viraram `<b>`/`<span>` dentro de `.rz-tx` — a CSS de
// `.rz-row .rz-tx span` (DESIGN_SYSTEM, index.html) já é `display:block`,
// então cada `<span>` empilha numa linha, sem precisar de nenhuma classe
// nova. Selo de status (Alugado/Assinando/Vago) e chip de vencimento
// mantidos exatamente como eram, agora dentro de `.rz-rt`. Agrupamento por
// empreendimento (`.rz-group`, já corrigido na v1.56.0) mantido intocado.
//
// v1.56.0 (demanda b46e30fa — registrada como "lista de imóveis no padrão
// das demais listas", mas tab-imoveis/imoveis.js está desligada desde
// v1.108.0 (decisão do Nicola, "não vejo sentido existir estas telas
// antigas mais") e nunca chega a ser vista por um usuário real — quem
// realmente abre depois do cadastro é a lista de Ativos. Confirmado com o
// Nicola e redirecionado o escopo pra cá): renderChipsAtivos() e o
// cabeçalho de grupo de renderAtivosLista() ainda usavam Tailwind cru fora
// da gramática. Corrigido: (1) chips de tipo (Todos/Imóveis/Veículos/
// Outros) trocados de botão com classes condicionais + style inline pra
// `.rz-chip`/`.rz-chip.rz-on` + contador em `.rz-n`, mesmo padrão já usado
// em contratos.js (filtrarContratosPorChip) — fecha de vez a demanda
// 5011173d (que já tinha corrigido só o wrap do container em
// ativos-markup.js v1.38.0, não o botão em si); (2) cabeçalho de grupo por
// empreendimento trocado de `uppercase tracking-wide` (proibido pelo
// DESIGN_SYSTEM §2: "NUNCA caixa alta em rótulo") pra `.rz-group`
// (12px/--sage/sentence case), mesmo padrão de contratos.js (lista de
// contratos agrupada por empreendimento). Conteúdo do card de ativo
// (ativoCardHtml, decidido em várias rodadas com o Nicola — v1.44.0/
// v1.51.0/v1.52.0) NÃO foi alterado, só a chrome ao redor. QUA-01: mesmo
// padrão uppercase/tracking-wide achado também em imoveis.js (tela morta,
// fora de escopo), cofre-controles.js e vitrine.js — registrado como
// pendência separada, não corrigido nesta rodada (fora do pedido "olhar
// pra ativos").
//
// v1.55.0 (Entrega A.7, PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL
// v2.0.0 / ESP v1.3.0 §8) — chip "Financeiro" da Ficha do ativo vira
// "Performance" (ativos-markup.js v1.44.0 trocou só o rótulo; id interno
// data-fa-aba="financeiro" não mudou). montarFinanceiroAtivo() reescrita:
// saiu o grid de Movimentações (era fn_fluxo_financeiro_ativo, últimos 6
// meses — ESP C5: "o chip Performance não tem grid de movimentações",
// operação virou coisa só do Financeiro por competência); entraram os 2
// KPIs do ano (Recebido/Saídas), o gráfico "Recebimento mês a mês" novo
// (fn_resultado_mensal, p_nivel='ativo' — já existia desde A.1) e o grid
// de 10 campos com a mediana da carteira pra comparar (fn_performance_
// ativo.rentabilidade_mediana_carteira_pct, também já existia desde A.1 —
// nenhuma migration nesta entrega). O contador do chip (badge numérico)
// saiu: não tem mais lista de pendência aqui pra contar. Card "Revisão
// anual de valor" (ESP §8.1/C6) fica de fora — critério de pronto próprio
// (Entrega R.4), depende da Fase B1.1 (índice IVG-R) que ainda não existe;
// R.3 (v1.54.0, abaixo) já deixou só o esqueleto de início do ciclo, sem
// sugestão de IA, pela mesma razão.
//
// v1.54.0 (Fase R / Entrega R.3, 20/09/2026) — "Iniciar revisão anual" no
// ⋮ da ficha do ativo (abrirAcoesAtivo): abre Sheet de formulário pedindo a
// data da última revisão de valor e chama api.iniciarRevisaoValorAtivo()
// (cofre-api.js v1.41.0 → fn_revisao_valor_ativo_iniciar). Esqueleto sem
// IA — cria só o item de controle anual do ativo; a sugestão de valor da
// IA (REGRAS §10, card "Performance") é a Entrega R.4, depois de
// indicador_valores nascer na Fase B1.1. Duplicidade (ativo que já tem
// revisão em andamento) é recusada no banco, não pré-checada aqui.
//
// v1.53.0 — NOVO (Entrega 0.1 da frente Resultados/Mercado/Fiscal,
// PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL v2.0.0) — campo "CIB
// (NFS-e)" na ficha do ativo, categoria imóvel: renderizarBlocoImovel()
// ganha o `.rz-f` de texto simples, lerBlocoImovel() devolve `cib`,
// salvarEdicaoAtivo() grava em cofre_ativos.cib (coluna nova, migration
// fiscal_cofre_ativos_cib_v1) e salvarAtivo()/criarImovelEAtivo()
// (cofre-api.js v1.40.0) gravam já na criação. Exibição de leitura em
// montarDadosAtivo() nos dois ramos (avulso e vinculado). Preenchimento
// é manual (decisão do Nicola, Q1 do HANDOFF) — sem OCR, sem
// integração; é o dado que a Reforma Tributária exige (cCIB) pra NFS-e
// de locação a partir de 01/12/2026, e por isso está no caminho crítico
// do plano, não é feature nova de produto. Corrigido de passagem: o
// v-check (linha abaixo) estava em '1.51.0' desatualizado em relação ao
// header (que já dizia 1.52.0 na entrega anterior) — QUA-01, mesmo
// padrão de deslize já visto em outros arquivos deste app.
//
// v1.52.0 — CORRIGIDO (pedido explícito, rodada 10 entrega 4) —
// ativoCardHtml(): simplifica de vez a descrição do card na lista de
// Ativos, nos 2 ramos. Imóvel: linha 2 volta a ser só valor de mercado
// (tipo de uso saiu, virou 3 textos → 1: "Sem contrato" cobre
// Assinando/Em uso/Vago, o selo colorido à direita já diferencia esses
// estados); linha 4 (aluguel) só aparece se alugado. Demais ativos:
// ganham as mesmas 4 linhas isoladas (nome/valor/modelo/identificador),
// que antes só existiam pro imóvel — modelo (dados_especificos.modelo)
// e identificador (identificadorDocumentoAtivo(), já existia desde
// v1.47.0) cada um na sua própria linha, sem "·" concatenando.
//
// v1.49.0 — CORRIGIDO (pedido explícito: "em todos os ativos, colocar o
// valor de mercado do ativo") — ativoCardHtml(), ramo de imóvel com resumo
// carregado (Alugado): linhaDetalhe só mostrava locatário + aluguel;
// valorFmt (a.valor_referencia, mesmo campo que o card genérico e o ramo
// Vago/Em uso já usavam) nunca entrava aí — o card do imóvel alugado nunca
// dizia quanto ele vale. Agora entra sempre que existir (65/109 imóveis
// têm o campo preenchido no banco, conferido antes de mudar), junto com
// locatário e aluguel na mesma linha (aluguel já sem casa decimal desde
// v1.47.0 — fmtMoeda local intocado).
//
// v1.48.0 — CORRIGIDO (pedido explícito: "no chip financeiro do ativo,
// permitir dar baixa ou excluir uma despesa, e se clicar nela, vai pra aba
// financeira") — montarFinanceiroAtivo(): a linha inteira do
// Movimentações ficou clicável (antes só o ⋮ reagia); e a entrada
// (mensalidade) agora também troca pra aba Financeiro (tab-mensal) antes
// de abrir rzAcoesMensalidade — antes só a saída (despesa, via
// abrirEditarDespesa) fazia isso.
//
// v1.47.0 — CORRIGIDO: header e VERSAO (linha ~601) estavam dessincronizados
// (header já dizia 1.46.0, VERSAO ainda '1.45.0') — corrigido de passagem.
// 4 pedidos explícitos do Nicola na mesma rodada, todos em ativoCardHtml()/
// renderAtivosLista(): (1) padrão "há/em xx d" — o chip de prazo do card
// ("29 dias") usava 'warn'/marrom e número cru; virou 'run'/azul + "Em Xd"
// (REGRAS_EXPERIENCIA §9: "run" é a semântica de "A vencer"/"A pagar", não
// "warn" — só o dia exato do vencimento continua 'warn', "Vence hoje"); (2)
// card de imóvel tinha até 4 linhas de texto (nome + "Bem R$X" + locatário +
// aluguel) contra as 2 do card genérico — sempre mais alto, mesmo com
// min-height compartilhado (ativos-markup.js). Consolidado numa linha de
// detalhe só: alugado = "locatário · R$ aluguel/mês"; sem contrato ativo =
// "locatário/status · R$ valor do bem" (Vago/Em uso) — mesma altura do
// genérico agora, de verdade; (3) removida a palavra "Bem" e as casas
// decimais dos valores (fmtMoeda local ganhou maximumFractionDigits:0,
// escopado a este card — formatarMoedaBR() de sempre continua com
// centavos em toda outra tela); (4) card genérico: saiu o texto de
// categoria (rotuloTipoAtivo — o ícone já diz isso) e entrou o
// identificador do documento do bem (placa/matrícula/registro, por tipo —
// identificadorDocumentoAtivo(), novo), pra dar pra diferenciar 2 ativos
// do mesmo tipo sem abrir a ficha; (5) agrupamento por empreendimento
// (renderAtivosLista) deixou de exigir mais de 10 imóveis na carteira —
// carteira pequena com 1 empreendimento só (ex.: 8 imóveis em "Capital")
// nunca agrupava; agora agrupa sempre.
//
// v1.46.0 — E15.3 (demanda abd1a73f): destravado o campo "Tipo específico"
// na edição de ativo VINCULADO (imóvel legado ligado a `imoveis`) — antes
// só avulso podia editar, vinculado ficava com <input disabled> porque
// `imoveis.tipo_id` (catálogo antigo) era temido como fonte de verdade pra
// "outras partes do sistema legado". Levantamento confirmou: 0 função SQL
// ativa lê imoveis.tipo_id hoje, salvarEdicaoAtivo() já tinha parado de
// escrever em `imoveis` desde a Onda 12, e cofre_ativos.tipo_detalhe_id
// bate 100% (104/104) com o tipo legado em todo imóvel existente. Risco de
// descasamento que motivava o lock não existe mais — vinculado e avulso
// convergem pro mesmo <select>. `imoveis.tipo_id`/`tipos_imovel` ficam
// congelados no banco (COMMENT ON, não apagados) — ver ENTREGA da rodada.
//
// v1.45.0 — feedback do Nicola em teste real sobre o card de imóvel da
// v1.44.0: (1) linha "Empreendimento · Tipo" saiu de dentro da caixa
// (redundante — já dá pra ver pelo agrupador .rz-group da lista); (2)
// nova ordem das linhas: nome do imóvel → valor do bem → locatário →
// aluguel, cada um na sua própria linha (antes valor+aluguel vinham
// juntos numa linha só); (3) ícone/avatar passou de items-start pra
// items-center (agora centraliza na altura da caixa, não só na 1ª
// linha do texto); (4) removido finalidadeLabel — variável morta, nunca
// foi usada em lugar nenhum da função. Altura padrão do card em si é
// CSS (.card-ativo min-height, ativos-markup.js v1.39.0).
//
// v1.44.0 — pedido explícito (inspiração: lista de e-mail do Outlook
// mobile, anexada): renderAtivosLista/ativoCardHtml — card de imóvel
// ganha 2 linhas novas (locatário completo, sem truncar; valor do bem e,
// se alugado, valor do aluguel/mês), card genérico ganha o valor do bem;
// componente de alarme (chip de vencimento) reduzido — "Em dia" saiu, só
// aparece quando há urgência real (vencido ou ≤30 dias).
//
// v1.43.0 — pendência 6c2e9b1e (parcial): bloco "Divisão societária" do
// form de criar ativo — hex solto em style="" (#cbd5e1/#f8fafc) e
// classes Tailwind de cor (bg-slate-100 etc.) trocados por tokens do
// Design System. Não usa a classe .rz-f (layout em linha horizontal,
// não cabe no padrão vertical dela) — estilo replicado nos mesmos
// tokens. Item de controle e form de EDITAR ativo continuam pendentes
// (mesma demanda, escopo maior — fica pra próxima rodada).
//
// v1.42.0 — 3 achados do teste real (Nicola, prints Albuquerque Silva):
// (1) chip Financeiro sem contador/warn — faAtualizarContador() nunca
// era chamada pra esse chip (elemento nem existia no markup); agora
// mostra itens em aberto e fica warn quando algum está atrasado. (2)
// BUG REAL nas 2 pontes de "iniciar contratação"/"novo contrato" da
// ficha do ativo — passavam a.entidade_origem_id (sempre undefined pra
// imóvel nativo) em vez de a.id pras funções de vitrine.js/contratos.js,
// que fazem imoveis.find(i => i.id === ...) contra um array que usa o
// id do próprio ativo desde a Onda 12. As pontes em si sempre existiram
// (lazy-load em index.html) — corrige a demanda ba64b8cb, que tinha
// premissa errada (achava que não existiam). (3) achado no caminho:
// fn_fluxo_financeiro_ativo (banco) tinha a mesma restrição legada de
// outras funções desta sessão (entidade_origem_tipo/imovel_id) —
// corrigida separadamente, direto no banco.
//
// v1.41.0 — 4 achados reais de teste (Nicola, prints), mesma rodada:
// (1) seletor "Qual imóvel?" removido do form de criar ativo — criar
// sempre nasce nativo desde o único caminho de escrita da Onda 12,
// vincular a um legado não tinha mais ganho nenhum. (2) BUG REAL: aba
// Contratos da ficha do ativo mostrava "só existem pra imóveis" pra um
// imóvel NATIVO de verdade — 13 pontos usavam entidade_origem_tipo
// ==='imovel' como proxy de "é imóvel" (só reconhece os 104 legados);
// 9 corrigidos pra ehCategoriaImovel(tipo_ativo) (os outros 4 ficam
// como estavam de propósito — vitrine e foto legada realmente exigem
// um imoveis.id, e abrirGestaoImovel já não tem chamador). (3) mesma
// causa raiz do "cai em Outros ativos" — grouping/card rico corrigidos
// junto. (4) campos do form de criar ativo convertidos pra gramática
// .rz-f (DS §6) — usavam border-slate-300, classe Tailwind de cor
// proibida no Design System; só o bloco de endereço já seguia o padrão
// certo. Ver cofre-api.js v1.36.0 e ativos-markup.js v1.36.0 pro resto.
//
// v1.40.0 — Onda 12 (pedido explícito: "único caminho de escrita, na
// tabela de ativos"). salvarEdicaoAtivo(): vinculado e avulso convergem
// — os dois gravam em cofre_ativos direto agora, no mesmo `patch`.
// api.atualizarImovel() (escrevia em `imoveis`) não é mais chamada
// daqui. criarImovelEAtivo() ganhou o parâmetro tipoAtivo (bug real
// evitado — ver changelog de cofre-api.js 1.35.0).
//
// v1.39.0 — Onda 12, continuação. montarDadosAtivo(): "Inscrição
// imobiliária"/"Uso"/"Tipo de locação" saíram da grade "Dados do
// imóvel" — buscarResumoImovelOrigem (cofre-api.js 1.34.0) não devolve
// mais esses 3 campos (achado: 100% vazios em produção, nenhum
// formulário jamais teve campo pra editá-los — não mudava nada visível
// pra ninguém, já não apareciam). UF/Município, Valor de mercado e IPTU
// continuam exatamente iguais.
//
// v1.38.0 — Onda 12, E15.2.1 ("criar imóvel novo" no formulário
// unificado — item 2.1 do handoff de 16/09, o último caminho que ainda
// mantinha imoveis.js/wizard antigo vivo). aoMudarTipoAtivo() ganhou 3ª
// opção no seletor "Qual imóvel?" ('__novo__' — "+ Cadastrar um imóvel
// novo"), reaproveitando os mesmos blocos de endereço/empreendimento-
// valor/dados de imóvel que o avulso já usa (atualizarCamposEstrutu-
// radosAtivo() passou a tratar vazio e '__novo__' como o mesmo estado
// "sem vínculo a existente"). salvarAtivo() ganhou o 3º ramo: chama
// api.criarImovelEAtivo() (cofre-api.js v1.31.0 → fn_criar_ativo, RPC
// estendida na mesma sessão) em vez de inserir só em cofre_ativos —
// grava em `imoveis` de verdade, então o imóvel novo já nasce podendo
// virar contrato de locação e aparecendo na vitrine pública (que ainda
// lê `imoveis` sem login, E15.3 não migrou). Achado no caminho: o
// seletor de vínculo só existia pra 'imovel_predial' — 'imovel_
// territorial' (terreno/fazenda) nunca teve a opção de vincular NEM
// agora de criar; ehCategoriaImovel() no lugar do antigo "===
// 'imovel_predial'" resolve as duas categorias de uma vez.
//
// v1.37.0 — feedback do teste real (Rumo, "Rua Outono, 998", 16/09/2026):
// (1) Empreendimento virou bloco PRÓPRIO, universal (qualquer tipo de
// ativo sem vínculo com imóvel real, não só categoria imóvel) —
// renderizarBlocoEmpreendimentoValor(), reposicionado logo abaixo de
// "Tipo específico" (antes vinha depois de todo o bloco de endereço).
// (2) Espaçamento dos blocos de endereço/imóvel reduzido (gap-3 → gap-2).
// (3) "Aluguel esperado (R$)" novo — só aparece quando finalidade de uso
// é comercial (FINALIDADES_USO_ATIVO ganhou a flag `comercial`); pergunta
// direta do Nicola no teste ("qual campo é isso?") — resposta: não
// existia. Grava em dados_especificos.aluguel_desejado SEMPRE (avulso e
// vinculado) — não sincroniza com `imoveis`, decisão do documento
// DE_PARA (é conceito diferente de valor_referencia/valor_mercado).
// (4) `valor_estimado` (dados_especificos, campo antigo de
// CAMPOS_POR_TIPO_ATIVO) desativado no catálogo pra imovel_predial/
// imovel_territorial — ficava redundante com valor_referencia (Fase 1)
// desde que ela nasceu, e ninguém tinha desligado o antigo ainda. Achado
// pela pergunta do Nicola "quais dos 2 campos de valor é qual".
//
// v1.41.0 — PLANO_IMPLEMENTACAO v1.0, etapa E15.2 ("A2"), conclusão
// (decisão do Nicola: "quero desligar o form de imóveis... vamos
// implementar o que falta"). alternarEditarAtivo()/salvarEdicaoAtivo()
// passam a atender IMÓVEL VINCULADO também, não só avulso — blocoEndereco/
// blocoImovel aparecem pros dois; salvarEdicaoAtivo() decide o destino:
// vinculado escreve em `imoveis` (api.atualizarImovel — a vitrine
// pública lê imoveis sem login, tem que continuar fonte de verdade até
// a E15.3), avulso continua direto em cofre_ativos. Banco ganhou
// trg_imovel_atualiza_ativo (AFTER UPDATE, só existia BEFORE INSERT) —
// testado isolado antes de mexer no front. Os 2 botões que apontavam
// pro formulário legado (abrirAcoesAtivo "Editar dados do imóvel" e o
// botão da grade de dados na ficha) convergem num só, "Editar" →
// alternarEditarAtivo(). abrirGestaoImovel()/o formulário legado em si
// NÃO foram removidos — só ficaram sem chamador a partir daqui.
// Achado e corrigido no caminho: 6 dos 104 ativos vinculados são
// imovel_territorial, não só imovel_predial (comentário antigo em
// ehImovelAvulso() estava errado nisso) — ehCategoriaImovel() nova
// cobre as 2 categorias.
//
// v1.35.0 — PLANO_IMPLEMENTACAO v1.0, etapa E15.2 ("A2"), Onda 12
// (decisão do Nicola: "pode evoluir"). Campos da DE_PARA_IMOVEIS_ATIVOS
// Fase 1/2 (valor_referencia, area_m2, finalidade_uso, situacao_uso,
// observacao) + empreendimento_id ganham formulário — mesmo escopo do
// endereço (E6.2): só imóvel avulso. renderizarBlocoImovel/lerBlocoImovel
// novas (mesmo padrão do bloco de endereço), seletor de empreendimento
// com find-or-create (criarEmpreendimentoRapido, cofre-api.js).
// Investigação antes de codar: propriedade societária e fotos JÁ
// funcionam pro imóvel avulso sem mudança nenhuma — salvarDivisaoImovelPopup
// (form legado) chama a MESMA RPC substituir_propriedade_ativo que o
// ativo genérico usa, e montarFotosAtivo já lê cofre_ativo_fotos com
// fallback pro legado — não eram gap, só pareciam.
//
// v1.34.0 — PLANO_IMPLEMENTACAO v1.0, etapa E15.1 ("A3"), Onda 12
// (decisão do Nicola, "começar a onda 12"). montarDadosAtivo(): os campos
// específicos do ativo (dados_especificos) apareciam como uma STRING de
// valores separados por "·", sem rótulo — dava pra ver quantos campos
// tinham valor, não qual era qual. Vira grade .rz-kv (rótulo + valor),
// 3º lugar nesta mesma função a usar o componente (os outros 2: imóvel
// vinculado, endereço do avulso na E6.2) — nenhum padrão novo.
//
// v1.33.0 — PLANO_IMPLEMENTACAO v1.0, etapa E5, Onda 6 (decisão do
// Nicola, "pode evoluir"). CAMPOS_POR_TIPO_ATIVO (objeto) some da
// importação — os 4 call sites (renderizar/lerCamposEstruturados,
// montarDadosAtivo) passam a chamar obterCamposPorTipo(categoria,
// tipoDetalheId), do catálogo do banco (cofre-validacoes.js v2.0.0).
// Form de criar ganha 2º seletor (#at-tipo-detalhe, categoria → tipo
// específico, ex. Veículo → Carro blindado) — popularSelectTipoAtivo()
// oferece as 8 categorias macro, não mais os 10 valores específicos
// antigos. Form de editar ganha o mesmo 2º seletor, mas EDITÁVEL (a
// categoria continua somente-leitura, pelo motivo já documentado; o
// tipo específico não tinha esse problema, a E5 liberou). salvarAtivo/
// salvarEdicaoAtivo passam a gravar tipo_detalhe_id — ativo novo já
// nasce com o dado que a E4.2 só conseguiu estampar retroativamente.
// ehImovelAvulso/aoMudarTipoAtivo: 'imovel' → 'imovel_predial' (valor
// mudou na fatia B; 'imovel_territorial' nunca passou pela tabela
// imoveis mesmo, então esse ramo não muda). Catálogo carregado 1x por
// sessão (garantirCatalogoTiposAtivo), com fallback se falhar — mesmo
// padrão de obterCamposPorTipo.
// Bot (_shared.ts) continua fora desta entrega — fatia separada, já
// avisada; o catálogo tem fallback idêntico ao comportamento de hoje,
// nada quebra no app publicando sozinho.
//
// v1.32.1 — PONTE DE COMPATIBILIDADE pra E4.2 fatia B (junto com
// cofre-validacoes.js v1.4.0 — ver changelog lá pro porquê). Achado aqui:
// GRUPOS_CHIP_TIPO (chips Imóveis/Veículos/Outros da lista de ativos)
// filtra por tipo_ativo cru — sem isto, o chip "Imóveis" ficaria
// VAZIO depois da migration (os 106 imóveis passam a ser
// imovel_predial/imovel_territorial, nenhum dos dois batia no filtro
// antigo ['imovel','terreno']). Grupos passam a aceitar os dois
// conjuntos de valores.
//
// v1.32.0 — PLANO_IMPLEMENTACAO v1.0, etapa E6.2 (decisão do Nicola,
// 15/09: "do endereço sim pode ser"): js/comum-endereco.js ganha seu
// primeiro consumidor — a ficha do ativo "imóvel avulso" (tipo_ativo=
// 'imovel' SEM vínculo com a tabela imoveis; ativo vinculado a imóvel de
// verdade continua editando endereço só pelo formulário do imóvel — dois
// caminhos de escrita pro mesmo dado não é opção, R3 do plano). Criar,
// editar e a ficha (Resumo) passam a usar o bloco estruturado
// (renderizarBlocoEndereco/lerBlocoEndereco) em vez do antigo campo
// solto `dados_especificos.endereco` (removido em cofre-validacoes.js
// v1.3.1). Escopo desta entrega, de propósito menor: sem o botão "usar
// endereço de outro ativo" ainda (exige um seletor de ativos da empresa
// — fica pra próxima fatia, componente já suporta via
// botaoCopiarDeAtivo/opcoes.mostrarBotaoCopiar quando entrar). Código
// IBGE (`codigo_ibge_municipio`) fica oculto no formulário — E6.3 ainda
// não existe, não tem quem resolva; ViaCEP preenche quando devolve o
// campo, senão vai nulo e fica pendente.
//
// v1.31.3 — FIX (achado do Nicola em teste real): aplicarAlertaMotorNoChip
// Controles filtra os alertas por tipo antes de repassar ao pintor — só
// anexo_apolice_pendente e cofre_item_vencendo pintam o chip "Controles".
// Alerta de contrato/financeiro do ativo (que a E2.3 passou a trazer aqui)
// não é mais confundido com item de controle vencido.
//
// v1.31.2 — PLANO_IMPLEMENTACAO v1.0, etapa E11: aplicarAlertaMotorNoChip
// Controles passa a só BUSCAR (fn_alertas_do_ativo) e delegar a pintura para
// aplicarMotorNoChipControles (cofre-controles.js v1.21.0), fonte única de
// cor e texto do chip. Antes acendia o vermelho aqui e nunca apagava.
//
// v1.31.1 — PLANO_IMPLEMENTACAO v1.0, etapa E0.1 (achado A6):
// abrirNovoContratoDoAtivo() não chama mais window.switchTab('tab-contratos')
// antes de criarContratoParaImovel(). O formulário de contrato agora vive no
// <body> e abre por cima da ficha do ativo, sem tirar o usuário de onde ele
// estava. Nenhuma outra função deste arquivo mudou.
//
// v1.31.0 — MOTOR CENTRAL DE ALERTAS, Fase 3: "alertas contextualizados na
// ficha do ativo" (último item da Fase 3) — versão FINAL, pedido do Nicola
// depois de ver a v1.30.0 (banner) ao vivo: "o banner ficou ruim, melhor
// pintar de vermelho a bolinha do chip que já existe". Reescrito: em vez de
// um componente novo, nova aplicarAlertaMotorNoChipControles() só ACENDE o
// vermelho (.rz-warn) que o chip "Controles" já tinha (cofre-controles.js,
// desde v1.13.0) quando o Motor detecta um alerta que a conta local não via
// (anexo_apolice_pendente — documento pendente, sem data de vencimento pra
// comparar). Não mexe no número mostrado no chip nem no clique (o chip já
// troca de aba nativamente). v1.30.0 (o banner) nunca foi entregue como
// versão própria — direto pra esta.
//
// v1.29.0 — INSTRUMENTAÇÃO: window.editarImovel é ponte assíncrona (R8/
// A.8). A promise era ignorada, então falha de import ou da própria função
// virava "unhandled rejection" no console e o usuário via só um clique que
// não fazia nada. Agora o erro real vai pra tela.
//
// v1.28.0 — A.9: acompanha cofre-api.js 1.23.0 (publicação real na vitrine)
// — alternarVitrineFoto passa clienteId e o toast deixou de avisar "ainda
// não implementada".
//
// v1.27.1 (09/09/2026) — LISTA VAZIA QUE NÃO EXPLICA NADA (achado do
// Nicola: "os ativos das empresas não estão carregando"). Causa: a RLS de
// cofre_ativos exige `cofre.ver`; com a licença expirada o SELECT volta
// zero linhas e a tela mostrava "Nenhum ativo controlado ainda" — como se
// a empresa não tivesse ativos, escondendo que o problema é licença.
// Agora o estado vazio consulta podeUsar('cofre.ver') e, quando o motivo é
// licença/plano, troca a mensagem e o botão por "Ver licença". Vale pra
// qualquer empresa que expire (hoje 3 estão nesse estado).
//
// v1.27.0 — chips da ficha gateados por *.ver (CHIP_CODIGO): sem permissão
// = cadeado e não troca. Antes o chip abria e mostrava os dados.
//
// v1.26.0 — ficha do ativo abre NA HORA: mudarTela primeiro, 6 painéis em
// paralelo (Promise.all) com catch individual; guarda contra troca de ativo
// no meio. Era 6 consultas em fila antes de trocar de tela (Nicola: "nem
// sempre abre de primeira").
//
// v1.25.0 — 12 ações que ficaram sem `codigo` na v1.24 (achado pelo
// Nicola testando como 'consulta'): Editar dados (ficha do ativo),
// Editar divisão, Novo item de controle, Financeiro (Novo lançamento /
// Ver no Financeiro), Anexos (IA / upload / fotos), Contratos (link /
// cadastrar / ver todos). abrirAcoesAtivo, abrirAcoesPropriedade,
// abrirAcoesControlesAtivo, abrirAcoesFinanceiroAtivo, abrirAcoesAnexos
// e abrirAcoesContratosAtivo usam sheetOuAviso — não passavam pelo mesmo
// scan que abrirSheetAcoes direto, por isso escaparam da 9a.
//
// v1.24.0 — ⋮ do ativo com `codigo` (porta única do app): imoveis.editar, cofre.editar, vitrine.gerar, cofre.excluir.
//
// v1.23.0 — ⋮ por linha nas movimentações do chip Financeiro do ativo
// (entrada → rzAcoesMensalidade; saída → abrirEditarDespesa no App).
//
// v1.22.0 (fatia 7) — "Gerar vitrine" no ⋮ do ativo-imóvel.
//
// v1.21.0 — Nicola (19h): rodapés de card saem — toda ação no ⋮ ou no
// toque (abrirAcoesPropriedade / abrirAcoesControlesAtivo /
// abrirAcoesFinanceiroAtivo / abrirAcoesAnexos; abrirAcoesAtivo ganha
// "Editar dados do imóvel"). BUG do status "Vago com contrato": status do
// resumo vem minúsculo. Alerta do card na mesma linguagem do status.
//
// v1.20.0 — anotações do Nicola (16h):
//   - Anexos: chips Todos · Fotos · <categorias> (montarAnexosChips /
//     aplicarFiltroAnexos); IA + Upload sempre no rodapé.
//   - Fotos: migração base64 → Cofre ao abrir a ficha (migrarFotosBase64);
//     toast no lugar do "Fotos enviadas ✅".
//   - Card da lista: tag derivada do contrato (Alugado/Assinando/Em uso/
//     Vago) via renderStatus; finalidade sai do título.
//   - abrirContratoNoApp abre a FICHA (abrirFichaContrato), não o modal.
//   - Chip Contratos: "Iniciar contratação" → iniciarProcessoContratacao
//     (link, WhatsApp, minuta); Mais ações com as 3 vias.
//   - "Mais ações" do rodapé saiu (⋮ vive no cabeçalho, markup v1.18.0).
//
// v1.19.0 — achados do Nicola (prints 13h40):
//   - Documentos do ativo: toque abre o documento (abrir-documento) + chevron.
//   - Fotos: fallback pras fotos do cadastro antigo (imoveis.fotos, URLs)
//     quando cofre_ativo_fotos está vazia — Alameda Oscar Niemeyer, 288.
//   - Chip Contratos: chevron nas linhas, rodapé "Abrir contrato" /
//     "Iniciar contratação" + Mais ações (abrirAcoesContratosAtivo,
//     abrirNovoContratoDoAtivo → abrirNovoContratoParaImovel do App).
//   - abrirContratoNoApp deixa window.fichaContratoOrigem pra o Voltar do
//     contrato cair na ficha do ativo.
//   - abrirFichaAtivo(id, chipInicial) + window.faTrocarAbaFicha /
//     abrirFichaAtivoNoChip: voltar do item de controle cai em Controles.
//
// v1.18.1 — fatia 3b-ii: ao abrir o formulário do imóvel pela ficha do
// ativo, esconde o bloco #imo-blocos-ficha (síndico, manutencista, sócios,
// fotos), que já tem lugar próprio na ficha.
//
// v1.18.0 — achados do Nicola (prints 13h, 03/09):
//   - abrirGestaoImovel(): não troca mais pra tab-imoveis (modal vive no
//     <body> desde index v1.108.0); deixa o hook __rzAposFecharImovel pro
//     App recarregar a ficha do ativo ao fechar/salvar. Fim da queda na
//     lista antiga de imóveis.
//   - alternarEditarAtivo(): editor de campos do ativo em bottom sheet
//     (abrirSheetForm), mesmos ids; salvarEdicaoAtivo devolve true/false.
//   - Pontes novas window.rzAbrirAtivosComFiltro / rzAbrirAtivoDoImovel
//     (atalhos da Visão Geral e "ver imóvel" do contrato).
//
// v1.17.2 — BUG: contador/subtítulo do chip Contratos comparava status
// capitalizado ('Ativo') com o valor minúsculo do banco ('ativo') —
// contrato vigente contava como encerrado. Normalizado em
// montarContratosAtivo (c.st).
//
// v1.17.1 — BUG (print 03/09): 6 mensalidades inadimplentes apareciam
// como "A receber". Raiz no banco (fn_fluxo_financeiro_ativo devolvia
// vencimento NULL e status 'previsto' pra tudo que não era pago —
// migration fix_v1). Aqui, montarFinanceiroAtivo passa a honrar os
// status 'atrasado' e 'isento' vindos da RPC além do cálculo por
// vencimento.
//
// v1.17.0 — FATIA 3 da gramática única (REGRAS_EXPERIENCIA_RAIZ_v3_2;
// catálogo rz-* + helpers do index.html v1.106.0). Ficha do ativo:
//   - abrirFichaAtivo(): cabeçalho .rz-entity com status (statusAtivoHtml
//     → renderStatus) e abre sempre em 'resumo' + segmento 'documentos';
//     fotosAtivoCache zerado antes de montar (contador de Arquivos).
//   - faTrocarAba(): destaque por classe .rz-on; aceita os nomes antigos
//     (dados/propriedade/documentos/fotos) e redireciona. NOVAS:
//     faTrocarSegArquivos(), faAtualizarContador() (também em
//     window.faAtualizarContadorFicha pro cofre-controles.js),
//     abrirContratoNoApp() (ponte pra abrirDetalhesContrato do App).
//   - abrirAcoesAtivo() (era alternarMaisAcoesAtivo): abre SHEET com Editar
//     campos do ativo (só imóvel vinculado) · Adicionar fotos · Marcar
//     como vendido · Excluir (vermelha, por último). Painel inline saiu.
//   - montarContratosAtivo/Financeiro/Propriedade/Documentos: listas em
//     .rz-row, KPIs em .rz-kpi, vazios em .rz-empty, status nas 5
//     semânticas (Pago/Em atraso/A receber/A pagar; Vigente/Assinando/
//     Encerrado). "Em atraso" no financeiro do ativo passou a ser
//     calculado (aberto + vencimento < hoje) — antes era "A receber" cinza.
//   - montarDadosAtivo(): grade .rz-kv; "DADOS DO IMÓVEL" (caixa alta) e
//     "Editar →" saíram — título vai pro cabeçalho do card e o botão
//     "Editar dados" do rodapé aponta pro formulário do imóvel
//     (abrir-gestao-imovel) quando é imóvel vinculado. Badge de status
//     saiu daqui (está no cabeçalho de entidade).
//   - montarDocumentosAtivo(): documento vindo do Robô (origem
//     'bot_whatsapp') ganha ícone bot em brass (REGRAS §16).
//   - abrirSeletorFotosAtivo() (era alternarMaisAcoesFotosAtivo): só abre
//     o seletor (painel inline saiu).
//   Não mexido: editor inline de dados_especificos, editor de
//   propriedade (modalGenerico), lightbox, upload — fatia 3b.
//
// v1.16.0 — pedido explícito: "este padrão pode ser o do chip do
// sistema das demais telas" — display do chip Propriedade virou pill
// (mesmo visual do chip Partes novo em cofre-controles.js v1.11.0),
// não mais bloco de linha. Só o DISPLAY mudou, o editor continua com %
// (rateio de propriedade é diferente de item de controle, que não tem
// percentual).
//
// v1.15.0 — pedido explícito: "resolva as pendências de cores
// listadas". 10 usos de emerald-* trocados por token (--sprout-light/
// --pine): 3 ícones-box de card (idênticos, ativoCardHtml), título de
// card rico (h3), box+valor de resumo financeiro (Entradas 6 meses).
//
// v1.14.0 — comentário da seção Propriedade corrigido (não descreve
// mais um caminho "imóvel escreve na tabela antiga" — propriedade_ativo
// é a única fonte, sempre, em qualquer lugar do sistema que grava
// divisão societária — ver index.html v1.101.0 pro resto da
// centralização (RPCs de negócio + popup legado do imóvel).
//
// v1.13.0 — 2 pedidos explícitos: (1) "migre os dados de propriedade da
// tabela propriedade_imovel para propriedade_ativo... no chip de
// propriedade, só apresente o dos ativos" — salvarPropriedadeAtivoAtual()
// não chama mais substituir_propriedade_imovel em nenhuma hipótese,
// sempre grava em propriedade_ativo (dado antigo já migrado via SQL,
// ver DEPLOY/changelog do banco). (2) "durante a criação de um novo
// ativo, seguir a mesma regra e funcionalidade de um novo imóvel
// antigamente" — formulário "Novo ativo" ganhou seção de divisão
// societária embutida (mesmo editor do chip, reaproveitado via
// variável propriedadeEditorAlvo pra não colidir de id — os 2 ficam no
// DOM ao mesmo tempo). Default: sócio de maior % de cotas em 100%,
// mesmo comportamento do formulário antigo de imóvel. salvarAtivo()
// valida soma=100% no cliente (banco também valida, dupla checagem) e
// grava a divisão logo após criar o ativo, mesma RPC do chip. Testado
// como authenticated real (criar ativo + gravar divisão em sequência).
//
// v1.12.0 — chip "Propriedade" (NOVO, pedido explícito: "todos os
// ativos devem ter a definição da propriedade com % de sócio na tabela
// correspondente"): montarPropriedadeAtivo() lê fn_propriedade_do_ativo
// e mostra a divisão atual; abrirEditarPropriedadeAtivo()/
// salvarPropriedadeAtivoAtual() abrem um editor (modalGenerico,
// cofre-ui.js) com linhas sócio interno/externo + %, valida soma=100%
// no cliente (mesma UX imediata do formulário de imóvel) ANTES de
// chamar o RPC (que também valida via trigger — dupla checagem, nunca
// confia só no cliente). Escreve em substituir_propriedade_imovel
// (ativo referencia imóvel — RPC já existente, reaproveitada) ou
// substituir_propriedade_ativo (resto — RPC nova). Chip novo chamado
// dentro de abrirFichaAtivo(), junto dos outros 6.
// Também: chips reordenados (ver ativos-markup.js v1.10.0 pro
// changelog completo da ordem nova).
//
// v1.11.0 — 2 achados reais a partir de 3 screenshots (Family Office
// Karen Corporation): 1) abrirGestaoImovel() agora seta
// window.fichaOrigemAoEditarImovel = 'tab-ativos' antes de trocar de
// aba — sem isso, fechar/salvar a edição do imóvel deixava a tela
// antiga tab-imoveis vazando por baixo do modal fechado (o mecanismo de
// retorno já existia pronto no index.html, só faltava esse chamador).
// 2) renderChipsAtivos() ganhou wrap.scrollLeft = 0 depois de toda
// renderização — fileira de chips (Todos/Imóveis/Veículos/Outros)
// sempre descansa encostada à esquerda, nunca mostra corte residual de
// scroll. Ver ativos-markup.js v1.9.0 pro 3º achado desta rodada
// (.card-ativo/.card-doc sem CSS no contexto embutido).
//
// v1.10.0 — 6ª aba da ficha do ativo: Financeiro (NOVO, pedido explícito,
// 01/09/2026, "adicione a um ativo um novo chip de fluxo financeiro").
// montarFinanceiroAtivo() lê fn_fluxo_financeiro_ativo via cofre-api.js
// (1 chamada só, união de entradas+saídas já feita no banco) e preenche
// 2 mini-cards (Entradas/Saídas, últimos 6 meses) + lista dos últimos
// lançamentos. Escrita NÃO é duplicada aqui — os 2 botões do painel são
// pontes pro App (mesmo princípio de abrirGestaoImovel()):
//   - abrirNovoLancamentoDoAtivo(): switchTab('tab-saidas') +
//     window.abrirNovaDespesa(ativoId) já com o ativo pré-selecionado.
//   - abrirSaidasDoAtivo(): switchTab('tab-saidas') +
//     window.abrirSaidasFiltradasPorAtivo(ativoId, nome) — mesma aba
//     cheia de Saídas, já filtrada por este ativo, com "< Voltar".
// Chamada nova dentro de abrirFichaAtivo(), junto das outras 4 (mesmo
// padrão: tudo montado de uma vez, faTrocarAba() só troca visibilidade).
// Vínculo sempre por ativo_id (cofre_ativos), nunca por imovel_id direto
// — funciona pra qualquer tipo_ativo (veículo, aeronave etc.), não só
// imóvel, já pensando no Raiz Agro/frota (ver Diretrizes Técnicas §2).
//
// v1.9.0 — 2 bugs reais corrigidos, pedido explícito ("vasculhe todo o
// código... editar imóvel está indo pra tela inicial" + "modal não traz
// os campos certos"):
//   1) abrirGestaoImovel(): fazia window.location.href = './?abrir=
//      imovel&ref=...' — RELOAD COMPLETO da página, e index.html nunca
//      soube tratar ?abrir=imovel (só tratava ?ir=tab-X e ?abrir=
//      categorias|subtipos|modelos) — sempre pousava em tab-geral
//      (Visão Geral), nunca no imóvel. Corrigido com a mesma ponte já
//      usada em cadastrar-imovel-app: switchTab('tab-imoveis') +
//      editarImovel(id) direto, sem reload, sem perder estado.
//   2) atualizarCamposEstruturadosAtivo() (nova, separada de
//      aoMudarTipoAtivo): os campos matrícula/endereço/área/valor
//      estimado (CAMPOS_POR_TIPO_ATIVO.imovel) apareciam SEMPRE que
//      tipo=Imóvel, mesmo já tendo escolhido um imóvel existente em
//      "Qual imóvel?" — redundante (o dado já existe na tabela
//      imoveis) e criava a confusão de "campos errados aparecendo".
//      Agora só aparecem quando NÃO há imóvel vinculado selecionado.
//
// v1.8.0 — pedido explícito, 01/09/2026, achado com screenshot real:
//   1) BUG REAL corrigido em montarDadosAtivo(): a grade de dados do
//      imóvel entrava dentro de um flex justify-between de 2 filhos —
//      layout quebrava. Agora escreve em #fa-dados-imovel-grid, container
//      próprio (ver ativos-markup.js v1.6.0).
//   2) "Sem dados estruturados cadastrados ainda." deixou de aparecer
//      pra ativo vinculado a imóvel sem dados_especificos preenchidos —
//      a grade acima já É o dado de verdade; mostrar essa frase ficava
//      confuso ("veja como aparece, ruim, precisa já aparecer os dados
//      do imóvel").
//   3) "Este ativo referencia um imóvel já cadastrado" e "Abrir gestão
//      do imóvel →" reescritos — cabeçalho "Dados do imóvel" + link
//      "Editar →", sem expor a existência de 2 sistemas separados
//      ("não temos mais dois módulos... elimine qq menção que seja por
//      módulo").
//   4) renderAtivosLista() ganhou agrupamento por empreendimento, mesmo
//      critério da lista antiga de Imóveis (só agrupa com >10 imóveis
//      na carteira) — pedido explícito: "prefiro o padrão da lista
//      antiga de imóveis".
//
// v1.7.0 — ajustes de qualidade pedidos depois do Nicola testar a
// v1.94.0 em navegador de verdade ("perdeu a formatação da lista com
// ícones, tamanho e cores... como referência a lista de imóveis
// antiga"): ativoCardHtml() reescrita — ativos do tipo imóvel agora
// mostram a MESMA formatação da lista antiga de Imóveis (empreendimento
// · tipo · finalidade no título, endereço, locatário+aluguel, selo de
// status colorido, foto real quando houver), lendo de
// resumoImoveisPorId (Map carregado 1x por carregarResumoImoveisParaCards(),
// nunca 1 busca por card). Ativos de outros tipos continuam com o card
// genérico de sempre. "+ Cadastrar novo imóvel" (aoMudarTipoAtivo) —
// novo link dentro do form "Novo ativo" > "Qual imóvel?", substituindo
// o botão separado da barra (removido, estava quebrado — ver
// ativos-markup.js v1.4.1/cofre-app.js v1.12.0 pro bug real).
//
// v1.6.0 — "evoluir a exemplo do protótipo" (pedido explícito,
// 31/08/2026): ficha do ativo reestruturada de boxes empilhados pra
// abas (Dados/Documentos/Controles/Contratos/Fotos), igual ao mockup.
// Nova faTrocarAba() (troca de aba, tudo já montado de uma vez em
// abrirFichaAtivo() — nenhuma busca nova ao trocar); nova
// montarContratosAtivo() (aba Contratos, NOVA — lê contratos via
// api.buscarContratosDoImovel(), só quando o ativo referencia um
// imóvel); montarFotosAtivo() ganhou estado vazio (#fa-fotos-vazio,
// necessário porque a aba Fotos agora existe mesmo sem foto nenhuma).
// Mudança deliberada de padrão SÓ NESTA TELA — o resto do app continua
// com boxes empilhados (ver nota completa no changelog do index.html
// e no comentário de ativos-markup.js v1.3.0).
//
// v1.5.0 — "Fase A" da fusão Ativos/Imóveis (pedido explícito,
// 31/08/2026): chips de tipo (Todos/Imóveis/Veículos/Outros, com
// contador) acima da lista, batendo com o protótipo. renderAtivosLista()
// ganhou suporte a array em filtroTipo (agrupa mais de 1 tipo por chip),
// 100% retrocompatível — quem já chamava com string (dropdown fino do
// modal "Buscar/Filtrar", listeners em cofre-app.js) continua funcionando
// idêntico a antes. Ver GRUPOS_CHIP_TIPO/renderChipsAtivos/
// aplicarFiltroChipAtivos logo abaixo da função.
//
// v1.4.0 — 2 mudanças, pedido do Nicola (trem v1.85/v1.86):
// 1) popularSelectTipoAtivo() ganha 3 tipos novos (aeronave, embarcacao,
//    colecao_bem_valor) — catálogo de campos correspondente foi pra
//    cofre-validacoes.js v1.3.0. CHECK de cofre_ativos.tipo_ativo já
//    ampliado no banco (migration v1.84.9) antes desta entrega.
// 2) montarDadosAtivo() virou async: quando o ativo referencia um imóvel
//    do App (entidade_origem_tipo='imovel'), busca e mostra IPTU/valor
//    de mercado/uso ali mesmo (api.buscarResumoImovelOrigem), além do
//    botão "Abrir gestão do imóvel" que já existia (mantido). Pra
//    qualquer outro caso, comportamento idêntico a antes.
//
// v1.3.0 — pedido explícito do Nicola: função "Marcar como vendido"
// (marcarAtivoVendidoAtual, pill nova no Mais ações da ficha do ativo) —
// muda status pra 'vendido' e desativa em cascata o alerta dos itens de
// controle vinculados (api.marcarAtivoVendido). Badge de status
// (montarDadosAtivo) ganha 3º estado (cor neutra, mesma família de
// "Suspenso/Finalizado" do DS §14) — antes só tinha Ativo/Arquivado.
//
// v1.2.1 — BUG FIX (achado pelo usuário): excluirAtivoAtual() não
// disparava cofre:recarregar-eventos — excluir um ativo com itens de
// controle ativos deixava os alertas desses itens congelados na Home.
// Ver mesmo bug em cofre-controles.js v1.5.1 (4 funções vizinhas).
//
// v1.2.0 — 2ª rodada da revisão DS (decisões D-1/D-2/D-3 confirmadas).
// (1) D-2: badge de vencimento (chipVencimento) migrado pro formato
// oficial §14 — "chip ${chip.classe}" virou "${chip.classe}" (classe já
// vem completa, sem prefixo). (2) D-3/C-4: "Novo ativo" convertido de
// painel inline (alternarFormAtivo/alternarToggle) pra Tipo A bottom-
// sheet — abrirFormAtivo()/fecharFormAtivo() novas, salvarAtivo() fecha
// via fecharFormAtivo(). (3) D-1: comentário sobre cor de "Excluir"
// corrigido (era "vermelho discreto", virou cinza uniforme — ver
// excluirAtivoAtual() abaixo).
//
// v1.1.6 — DS C-8: abrirAcoesAtivo() só fazia classList.toggle,
// sem girar a seta (DS §8.2 exige rotação 180°/0° + refrescarIcones()).
// Corpo canônico aplicado; depende do novo id fa-mais-acoes-seta no HTML
// (cofre.html v1.7.0).
//
// v1.1.5 — box "Dados do ativo": vira descrição corrida + badge de status
// (Ativo/Arquivado), igual ao padrão de card do Imóvel — antes era tabela
// label:valor. Card da lista de ativos: fonte igual ao Imóvel (text-xs
// font-extrabold, era text-sm font-semibold). Box "Alertas" removido (v6 —
// alertas agora só existem via Item de Controle). ativoCardHtml() lê
// estado.ocorrenciasAbertas em vez do estado.eventos morto.
//
// v1.1.4 — Contatos removido da ficha do ativo (pedido explícito: contatos
// agora vinculam a Item de Controle, não ao ativo direto — ver
// cofre-controles.js). Documentos/Fotos deixam de ser boxes fixos e viram
// ações em "Mais ações" (abrem modal-documentos-ativo/modal-fotos-ativo).
// montarAlertasAtivo() passa a excluir eventos já vinculados a um item de
// controle (esses aparecem na ficha do item, não duplicados aqui).
//
// v1.1.3 — MUDANÇA ESTRUTURAL: ficha do ativo deixa de ser modal com abas
// e passa a ser tela cheia (data-screen="ficha-ativo") com boxes empilhados
// (Dados/Documentos/Controles/Alertas/Contatos/Fotos), padrão idêntico à
// ficha do imóvel no App principal (pedido explícito — "menu suspenso com
// abas não é o padrão do projeto"). Histórico passa a viver em "Mais ações"
// do box Dados, mesma convenção usada no box de Contrato da ficha do
// imóvel. Nova ação excluirAtivoAtual() (soft-delete, "Mais ações →
// Excluir", cinza uniforme — D-1 (revisão DS, 25/08/2026): decisão do
// proprietário confirmou "Excluir" cinza como regra OFICIAL do sistema
// inteiro (não é mais uma divergência do Cofre — o App também foi
// corrigido, ver index.html v1.61.6). Comentário original desta linha
// dizia "vermelho discreto conforme Design System §1" — o DS v2.0 ainda
// tinha essa regra quando este trecho foi escrito; v2.1.0 já reflete a
// mudança.
//
// v1.1.2 — abrirFichaAtivo() passa a montar também a aba Controles (novo
// módulo cofre-controles.js), junto de Resumo/Documentos/Alertas/Contatos.
//
// v1.1.1 — select de tipo de ativo passa a incluir veiculo_blindado e
// obra_arte (ver cofre-validacoes.js v1.1.1 para rótulo/ícone/campos).
//
// Ativo Controlado como entidade rica: Lista → Ficha → Editar (Adendo §6).
// Ficha abre sempre em Resumo (nunca direto em Documentos — era o desvio
// da v1.0.0 que este arquivo corrige). Campos estruturados por tipo em vez
// do campo único "identificadores" da v1.0.0 (prompt corretivo §10).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/cofre-controles.js`

//
// v1.106.0 (22/12/2026, sessão 20261222-2104-e5a-ficha-ativo, demanda e1736e90; DE_PARA_TELAS_RAIZ v1.5.0 aprovado pelo Nicola
// 22/12 20:33, etapa E5a) — ITENS DE CONTROLE no visual novo, partindo dos cartões da v1.103.0: faixa do bem inteiro acima dos
// cartões (em dia · próximos 30 dias · atrasados); cada cartão com a placa na cor do pior estado, o número grande à direita e uma
// faixa fina com os estados; no grupo aberto, cabeçalho com placa e "N itens · 1 atrasado", blocos com ponto na cor do estado e a
// data à direita no lugar da pílula (só no cartão aberto). Versão anterior: 1.105.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.105.0 … v1.105.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.105.0 (21/12/2026, sessão 20261221-0000-aposentadoria-p2b2, demanda 99d623d6; PLANO_EXECUCAO_P2B2_13O_FERIAS_RAIZ v1.1.0, de acordo do
// Nicola 20/12 23:54) — programa Férias: o ⋮ do programa ganha "Férias" (período aquisitivo, prazo, dias que sobram, Programar férias e
// desmarcar, js/ferias.js) e não oferece "+ Novo período aquisitivo" (o ciclo nasce sozinho no aniversário da admissão). Versão anterior: 1.104.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.104.0 … v1.104.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.104.0 (20/12/2026, sessão 20261220-2344-escala-e3a, demanda e1736e90; PLANO_EXECUCAO_ESCALA_LETRAS_CARDS_RAIZ v1.1.0, etapa E3) — ESCALA DE
// LETRAS: 10 tamanhos em px soltos (text-[10–13px], font-size em px) trocados pelos tokens --fs-sec (12) e --fs-corpo (12,5).
// Campo de formulário fica em 16. Versão anterior: 1.103.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.103.1 … v1.103.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.103.1 (20/12/2026, sessão 20261220-1710-controles-cartoes-fix, demanda 6380d824; prints e pedido do Nicola 20/12 17:06 "Ficou
// estranho o agrupamento, coisa vencida com item acima de 30 dias. Além disto não tem como voltar depois que entrou num programa")
// — (1) blocos do cartão aberto: Atrasados · Próximos 30 dias · Depois (só futuro, pela data) · Já passaram (no fim); evento sem
// ocorrência aberta com data passada também é "Passou"; (2) a volta aos cartões é o botão "Todos os grupos" (o "‹" .rz-back fica
// escondido no Android pela regra de plataforma, e por isso não aparecia). Versão anterior: 1.103.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.103.0 … v1.103.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.103.0 (20/12/2026, sessão 20261220-1655-controles-cartoes, demanda 6380d824; PROTOTIPO_AGRUPAMENTO_LISTAS v1.3.0 padrão B → C,
// de acordo do Nicola 20/12 16:55 "A partir de 4 grupos. Pode fazer") — a aba Controles do bem abre em CARTÕES quando há 4 grupos
// ou mais (programas, ciclos, categorias e "Concluídos e pausados"): um cartão por grupo, com a quantidade no canto do ícone e uma
// frase só (N atrasados, N nos próximos 30 dias, em dia). O toque abre a lista do grupo com ‹ para voltar; dentro, os itens vêm
// por Quando (Atrasados, Próximos 30 dias, Depois), 5 por bloco e "Ver os outros N". Com até 3 grupos fica a lista de antes.
// --------------------------------------------------------------------------
// Versões anteriores (v1.102.1 … v1.102.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.102.1
//
// v1.102.1 (20/12/2026, sessão 20261220-1650-controles-ajuste, demanda 6380d824; prints e de acordo do Nicola 20/12 16:51 "Pode fazer
// 1 a 4") — (1) o cabeçalho do card não diz mais "N encerrados" (o grupo "Concluídos e pausados" já mostra); (2) e (3) evento cuja
// data já passou fica "Passou" em cinza, não "Há Nd" em vermelho: o vermelho é só do que pede ação, e a data não se repete;
// (4) o número no ícone do grupo dos encerrados fica legível (raiz.css 1.44.1). Versão anterior: 1.102.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.102.0 … v1.102.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.102.0 (20/12/2026, sessão 20261220-1640-agrupamento-controles, demanda 6380d824; PLANO_EXECUCAO_AGRUPAMENTO_LISTAS v1.2.0,
// de acordo do Nicola 20/12 16:37 "Pode ir" e escolha "Aplicar na aba do bem") — itens de controle na ficha do bem e em Minha
// empresa: (1) sai o chip Ativos/Encerrados; os encerrados viram o grupo "Concluídos e pausados", fechado, no fim; (2) grupo com
// mais de 5 itens mostra 5 e "Ver os outros N"; (3) um status por linha: a data sai da linha de baixo e vai para a direita quando
// o item está em dia (vence em mais de 30 dias); atrasado, hoje e até 30 dias seguem "Há Nd", "Vence hoje", "Em Nd"; (4) o
// cabeçalho do grupo só mostra a pior situação quando está fechado. Sem banco novo. Versão anterior: 1.101.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.101.0 … v1.101.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.101.0 (19/12/2026, sessão 20261219-1445-programa-sugerido, demandas f7e19811 e b442dc45; pedido do Nicola 19/12 14:20 e 14:45) — (a) o card
// "Programa sugerido" mostra a frase do catálogo com o que o programa controla (programas.descricao, ex.: Saúde → "Vacinas,
// caderneta, medidas e consultas."); sem frase, a lista dos itens como antes — programa por ciclo vinha sem item e o card ficava
// só com o nome. (b) item ligado a ciclo de outra vida agrupa pelo programa do ciclo (nome e ícone do catálogo): os ciclos
// "Desenvolvimento" da Saúde caíam num segundo grupo "Viagens" com avião. Versão anterior: 1.100.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.100.1 … v1.100.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.100.1 (12/12/2026, sessão 20261212-1530-correcoes-viagem, demanda d8061e47; achado do Nicola 12/12 14:48) — "Nova viagem": o nome do
// trecho ocupa a linha inteira (ficava espremido ao lado das datas). Versão anterior: 1.100.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.98.0 … v1.100.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.100.0 (10/12/2026, sessão 20261210-1940-manutencao-ia, demanda e6e83aa1; PLANO_EXECUCAO_MANUTENCAO_PREVENTIVA_IA_RAIZ v1.2.0, de acordo
// do Nicola 10/12 19:51 e 20:04) — programas Manutenção (manutencao_casa) e Veículo ganham "Plano com a IA" no grupo e no ⋮: abre o
// manutencao-ia.js 1.0.0 (import sob demanda). Km e garantia gravam pelo api.atualizarAtivo de sempre. Junta de volta a 1.99.0 da
// sessão 20261210-2007-baixa-valor-data (data e valor no Dar baixa), sobrescrita por engano no commit d628af29ad. Versão anterior: 1.99.0.

//
// v1.99.0 (10/12/2026, sessão 20261210-2007-baixa-valor-data, demanda 4d40356d; FICHA_BAIXA_VALOR_E_DATA v1.0.0, de acordo do Nicola 10/12
// 20:07) — "Dar baixa" ganha "Data em que aconteceu" (hoje por padrão, sem futuro; a data prevista não muda) e "Valor pago" (o previsto
// por padrão; 0 = sem custo, sai do Financeiro pelo espelho do banco). Versão anterior: 1.98.0

//
// v1.98.0 (06/12/2026, sessão 20261206-1445-saude-familia; FICHA_SAUDE_PET_FASE_P v1.0.0, de acordo do Nicola 06/12 17:19 e 22:00)
// — programa com ciclos pela idade (ciclo_config.ciclos_vida, hoje a Saúde do pet) abre a tela própria (saude-pet.js 1.0.0): ciclo de
// Desenvolvimento, curva, itens do ciclo, Registrar pelo catálogo e Adestramento em paralelo. Esse programa não é tratado como
// viagem, mesmo tendo variante. Versão anterior: 1.97.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.97.0 … v1.97.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.97.0 (06/12/2026, sessão 20261206-1523-rotina-casa, demanda e6e83aa1; PROPOSTA_ROTINA_DA_CASA_RAIZ v1.2.0, de acordo do Nicola
// 06/12 15:23) — o programa Alimentação da casa (alimentacao_casa) abre a tela própria (alimentacao-casa.js 1.0.0): semana montada
// por regra, base, etapas e pratos. Botão "Abrir cardápio" no grupo e no ⋮, como "Abrir diaristas". Versão anterior: 1.96.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.96.0 … v1.96.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.94.0 (05/12/2026, sessão 20261205-2310-rotina-casa, demanda e6e83aa1; PLANO_EXECUCAO_ROTINA_CASA_F1 v1.5.0, de acordo do Nicola
// 05/12 22:54) — o programa Funcionários da casa (funcionarios_casa) abre a tela própria (funcionarios-casa.js): diaristas, semana,
// veio/faltou, pagamento e mês. "Ver itens do programa" volta para a lista de sempre. Versão anterior: 1.93.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.93.1 … v1.93.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.93.1 (29/11/2026, sessão 20261129-2050-correcoes, demanda d8061e47; achado do Nicola 20:49, print com dois grupos "Viagens") — item
// de outra pessoa ligado a uma viagem que já está no programa desta vida entra na linha dessa viagem (não abre um segundo grupo);
// o grupo "Viagens" à parte fica só para viagem de outra vida; viagem sem programa conhecido não vira linha que falha ao tocar.
// --------------------------------------------------------------------------
// Versões anteriores (v1.93.0 … v1.93.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.93.0
//
// v1.93.0 (29/11/2026, sessão 20261129-1215-programa-novo-item, demanda d8061e47; pedido do Nicola 12:05, de acordo 12:15 "Pode
// generalizar pra novo item. Pode fazer") — o ⋮ do programa ganha "+ Novo item" (o formulário de sempre, só com os tipos que combinam
// com o programa; ao salvar, o item já nasce vinculado pela fn_item_programa_definir) e, no programa com viagens ou safras,
// "+ Nova viagem" / "+ Nova safra" (a mesma folha que ficava dentro da viagem, abrirFolhaAbrirCiclo). Versão anterior: 1.92.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.92.0 … v1.92.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.92.0 (29/11/2026, sessão 20261129-0945-itens-programa, demanda d8061e47; de acordo do Nicola 29/11 12:03) — (1) CPF DIGITADO: no
// novo item, escolher o documento CPF mostra "Número do CPF"; salvar guarda o número na pessoa e cria o item CPF sem alerta
// (fn_vida_cpf_garantir), sem pedir datas. (2) Item ligado a uma viagem de OUTRA vida (o programa Viagens está em outra pessoa) sai
// de "Eventos e viagens" e vira a linha "Viagens › <viagem> · N itens", que abre a viagem. (3) O grupo do programa com viagens conta
// os itens ("3 viagens · 25 itens"). Versão anterior: 1.91.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.91.0 … v1.91.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.91.0 (29/11/2026, sessão 20261129-0945-itens-programa, demanda d8061e47; FICHA_ITENS_NO_PROGRAMA_E_CPF v1.1.0, de acordo do Nicola
// 29/11 09:44) — o ⋮ do item ganha "Vincular a um programa" (fora de programa) ou "Desvincular de <programa>" (dentro). A lista vem da
// fn_item_programas_possiveis (programas que combinam com o item na mesma vida; viagens não fechadas, a que cobre a data primeiro) e
// grava pela fn_item_programa_definir; sem falar em programa ativo/inativo. Export sugerirProgramaItem(itemId, titulo): a importação
// (cofre-documentos.js) indica o programa depois de criar o item, com "Deixar fora de programa". Versão anterior: 1.90.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.90.0 … v1.90.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.90.0 (28/11/2026, sessão 20261128-1725-viagem-acerto, demanda d8061e47; FICHA_PROGRAMA_VIAGEM_ACERTO v1.1.0, de acordo do Nicola
// 28/11 17:20) — acerto da viagem: abrirNovoRateio aceita opções (título, texto, quem vem marcado e quem confirma), para a viagem abrir
// o acerto com a mesma tela de escolher pessoas; a viagem recebe abrirAcerto e vê o acerto na ficha do item (rateio de sempre).
// --------------------------------------------------------------------------
// Versões anteriores (v1.89.0 … v1.89.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.85.0 (25/11/2026, sessão 20261125-1019-viagem-compartilhar, demanda faf717a1; FICHA_COMPARTILHAR_VIAGEM v1.0.0, de acordo do
// Nicola 25/11 10:19) — "Compartilhar" no ⋮ do item (viagem-compartilhar.js): dados, registros e documentos escolhidos, pelo
// compartilhar do celular. Versão anterior: 1.84.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.84.0 … v1.84.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.84.0 (25/11/2026, sessão 20261125-0120-viagem-2b2, demanda d8061e47; FICHA_PROGRAMA_VIAGEM_FATIA2B2 v1.0.0, de acordo do
// Nicola 25/11 01:20) — viagem: cada item mostra a etapa num chip que troca a etapa (escolherEtapa da viagem-roteiro.js),
// Cancelado/Descartado riscado; resumo "A cotar 4 · Reservado 1" acima dos itens; "+ Outro item" (folhaIncluir). Card Controles:
// a linha da viagem diz quantos itens faltam cotar. Itens de quem viaja junto já vêm pela viagem (fn_execucao_detalhe). Versão anterior: 1.83.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.83.0 … v1.83.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.83.0 (25/11/2026, sessão 20261125-0042-viagem-lista, demanda d8061e47; de acordo do Nicola 25/11 00:42) — no card Controles,
// programa com várias execuções abertas (viagens) mostra uma linha por viagem (nome, tipo, ida a volta, quantos itens e o pior
// status) em vez dos itens soltos; o toque abre aquela viagem. Itens sem viagem seguem na lista. Lê fn_programa_execucao_resumo
// → ciclos. Versão anterior: 1.82.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.82.0 … v1.82.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.82.0 (25/11/2026, sessão 20261125-0021-viagem-roteiro, demanda d8061e47; FICHA_PROGRAMA_VIAGEM_FATIA2B v1.0.0, de acordo do
// Nicola 25/11 00:21) — viagem: botão "Roteiro" no rodapé e "Editar trechos" no ⋮ do trecho, os dois em js/viagem-roteiro.js
// (módulo novo); o trecho mostra "de … a …"; "Itens produzidos" (Comercial) não aparece no trecho da viagem. Versão anterior: 1.81.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.81.0 … v1.81.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.81.0 (25/11/2026, sessão 20261124-2358-viagem-ajustes, demanda d8061e47; de acordo do Nicola 24/11 23:56, itens 1 a 6) —
// Viagens no uso: o ícone do programa vem do catálogo (fn_ativo_programas → icone, ex.: avião) no grupo e no botão da execução;
// as linhas dos itens da viagem ocupam a largura toda; "Nova viagem" não marca tipo sozinho (escolher é obrigatório);
// viagem planejada não mostra "Avançar" e o "Fechar" sai do rodapé e vai para "Corrigir". Versão anterior: 1.80.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.80.0 … v1.80.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.80.0 (24/11/2026, sessão 20261124-0916-seguros, demanda 6fbdad60; teste do Nicola 23:15) — "Subir cotação" do comparativo usa
// abrirUploadCotacaoSeguro (cofre-documentos 2.42.0): a cotação é lida como cotação, não como apólice, e aparece para comparar.
// --------------------------------------------------------------------------
// Versões anteriores (v1.79.0 … v1.79.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.79.0
//
// v1.79.0 (24/11/2026, sessão 20261124-2257-viagem-app, demanda d8061e47; plano da fatia 2a, de acordo do Nicola 24/11 22:57) —
// programa com tipos de ciclo (programas.ciclo_config, ex.: Viagens): "Abrir" vira "+ Nova viagem" com tipo, nome, ida, volta
// e trechos (fn_execucao_abrir com p_variante, p_fim_previsto e p_trechos); várias abertas ao mesmo tempo quando o programa
// permite; "trecho" no lugar de "fase"; viagem planejada mostra ida e volta no subtítulo e o tipo nas abas. Versão anterior: 1.78.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.78.0 … v1.78.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.78.0 (24/11/2026, sessão 20261124-0916-seguros, demanda 6fbdad60; FICHA_COMPARATIVO_RENOVACAO_SEGUROS v1.5.0 §14, de acordo do
// Nicola 24/11 22:41) — abrirComparativoPorLink(): o link do robô (#/seguro/<item>) abre a ficha do item de seguro e, por cima,
// o comparativo das cotações. Item de outra empresa, sem acesso ou que não é seguro: aviso e fica na ficha/tela. Versão anterior: 1.77.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.77.0 … v1.77.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.77.0 (24/11/2026, sessão 20261124-0916-seguros, demanda d03eb567; FICHA_COMPARATIVO_RENOVACAO_SEGUROS v1.3.0, de acordo
// do Nicola 24/11) — no vencimento em aberto de um item de seguro, ação "Comparar cotações" (código cofre.seguro_comparar),
// que abre js/cofre-seguro-renovacao.js. Depois de aprovar a renovação (fn_item_controle_renovar), refaz as ocorrências do
// novo ciclo pelos mesmos geradores do formulário, sem apagar nenhuma aberta (a pendência da apólice emitida fica). Subir
// cotação abre o envio do próprio item e volta ao comparativo quando o documento é salvo. Versão anterior: 1.76.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.76.0 … v1.76.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.76.0 (17/11/2026, sessão 20261117-2350-comercial-c3, demanda 285a0058; FICHA_RECEITA_UNIDADES_GERADORAS v1.14.0 §13.5a, Q5 com
// de acordo do Nicola 17/11 23:30) — C3 do Comercial na safra: ⋮ da fase › "Itens produzidos" (código comercial.itens: sem o plano,
// cadeado e oferta), linha "Produz: …" abaixo da fase e, no Fechar, "Total geral | Por item" no lugar do campo principal (as
// quantidades vão em resultado.itens; o banco soma o total e rateia o custo). A tela vem de comercial-itens.js. Versão anterior: 1.75.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.75.0 … v1.75.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.75.0 (16/11/2026, sessão 20261114-2342-investimentos-patrimonio, demanda fd3898f7; FICHA_FORMA_DE_PAGAMENTO_DO_BEM v2.0.0,
// "Agora sim. Pode seguir em frente." — Nicola 16/11 21:46) — criarItemParcelado() aceita a lista de pagamentos pronta
// (datas e valores livres), a conta de quem paga e "já pagas" (datas passadas nascem baixadas). Versão anterior: 1.74.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.74.0 … v1.74.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.74.0 (15/11/2026, sessão 20261114-2342-investimentos-patrimonio, demanda fd3898f7; de acordo do Nicola 15/11 16:39) —
// nova criarItemParcelado(): item de despesa em parcelas mensais criado por outra tela (o financiamento do bem, no card
// "Valor do bem"), pelo mesmo caminho do formulário — item, histórico, ocorrências do horizonte até a data da última
// parcela, log e evento. Nenhuma mudança no formulário. Versão anterior: 1.73.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.73.0 … v1.73.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.73.0 (11/11/2026, sessão 20261111-2330-agro-receita-safra, demanda 3cd0817a; de acordo do Nicola 11/11 23:30) — "Ver a
//   safra" mostra também o recebido (receitas com destino na safra, nas fases ou nos itens dela — fn_execucao_detalhe) e o
//   resultado (recebido − pago), quando houver receita. Versão anterior: 1.72.1 · 03/11/2026
// --------------------------------------------------------------------------
// Versões anteriores (v1.72.1 … v1.72.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.72.1 (03/11/2026, sessão 20261103-0956-fluxo-empresa-fin, demanda 9efdd18f; de acordo do Nicola 03/11 09:56) — o + de
//   Controles em Minha empresa abre o formulário do novo item por cima de Minha empresa: antes trocava a tela de baixo
//   para Ativos. Ao salvar ou fechar, o card da empresa é redesenhado no lugar. Abrir um item existente não muda.
// --------------------------------------------------------------------------
// Versões anteriores (v1.72.0 … v1.72.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.72.0 · 23/10/2026
//
// v1.72.0 (23/10/2026, sessão 20261023-0910-isolamento, demanda a4935151; de acordo do Nicola 23/10 09:09) — varredura de
// estado de módulo: a lista de partes usada nos seletores do item de controle passa a ser relida quando uma parte é
// criada, editada ou excluída em outra tela (evento 'parte' do raiz-eventos.js). Antes, parte cadastrada em Partes só
// aparecia no seletor depois de recarregar o app.
// --------------------------------------------------------------------------
// Versões anteriores (v1.71.0 … v1.71.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.71.0 · 23/10/2026
//
// v1.71.0 (23/10/2026, sessão 20261023-0915-computador-c6, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §11, de acordo do Nicola 23/10 08:51) — C6 · escala de letras: 8 tamanhos de letra escritos em número (font-size:13px etc.) trocados pelos da escala (--fs-mini 11 · --fs-sec 12,5 · --fs-corpo 14 · --fs-titulo 17; 16 px fica, por causa do zoom do iPhone em campo, e 18 px ou mais também — herói e números grandes). Nada muda de lugar; só o tamanho passa a ser o mesmo em todas as telas.
// --------------------------------------------------------------------------
// Versões anteriores (v1.70.0 … v1.70.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.70.0 · 23/10/2026
//
// v1.70.0 (23/10/2026, sessão 20261023-0831-controles-linha, demanda f8c764fd; de acordo do Nicola 23/10 08:31) — SÓ A DATA
//   EM TODOS OS GRUPOS: documento e seguro com fim ficam "Válido até dd/mm/aaaa", sem o "· em conjunto" (as pessoas estão
//   dentro do item); itens que se repetem (conta, taxa, tributo, manutenção, rotina, despesa) mostram só a data do próximo
//   vencimento em aberto, como os eventos; sem vencimento em aberto, o nome do tipo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.69.0 … v1.69.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.69.0 · 23/10/2026
//
// v1.69.0 (23/10/2026, sessão 20261023-0023-controles-lista, demanda 6946fc07; de acordo do Nicola 23/10 00:23) — LINHA DO
//   EVENTO: embaixo do título vai só a data do evento, ou o período quando tem início e fim ("03 a 27/11/2026"); antes ia
//   "Subtipo · fim", e o item de período parecia fora da ordem. ÍCONES iguais aos do robô no WhatsApp: aniversário (bolo),
//   presente, show (ingresso), escola (mochila), seguro (escudo), feriado (palmeira); os demais seguem o catálogo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.68.0 … v1.68.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.68.0 · 22/10/2026
//
// v1.68.0 (22/10/2026, sessão 20261022-2353-agenda-visual, demanda 4568a519; FICHA_AGENDA_ROBO_VISUAL_RAIZ v1.0.0, de acordo do
//   Nicola 22/10 23:53) — chip Controles da ficha: os itens (soltos, em cada grupo e em cada programa) vêm pela data do próximo
//   aviso em aberto, do mais perto para o mais longe; item sem nada pela frente vai para o fim.
// --------------------------------------------------------------------------
// Versões anteriores (v1.67.0 … v1.67.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.67.0 · 22/10/2026
//
// v1.67.0 (22/10/2026, sessão 20261022-1155-vinculos-compromisso, demanda 0e70b85a; FICHA_RAIZ_IA_COMPROMISSO_RAIZ v1.2.0, de acordo
//   do Nicola 22/10 11:55) — UM ITEM, VÁRIAS PESSOAS: a ficha do item ganha a linha "Pessoas" (quem está ligado, tabela
//   vinculos) com toque para incluir ou tirar (fn_vinculos_item_definir); os Controles da pessoa mostram também os itens em
//   que ela está ligada (a viagem do Nicola nos Controles do Murilo), com "em conjunto" na linha de baixo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.66.0 … v1.66.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.66.0 · 21/10/2026
//
// v1.66.0 (21/10/2026, sessão 20261021-1205-ux-onda2, demanda 15146a34; Nicola 21/10 12:02, "vamos avançar") — chip Controles da ficha: o cabeçalho "Itens de controle" não
//   diz mais "Em dia" quando algum item da lista está vencido (o Motor pode estar sem o alerta, adiado ou desligado): vale o
//   pior entre o Motor e os itens. A linha do item não repete o título embaixo ("IPTU / IPTU").
// --------------------------------------------------------------------------
// Versões anteriores (v1.65.0 … v1.65.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.65.0 · 20/10/2026
//
// v1.65.0 (20/10/2026, sessão 20261020-2340-controles-grupos, demanda 9404081c; Nicola 23:28 e 23:37, de acordo com ajustes;
//   PROTOTIPO_CONTROLES_GRUPOS_RAIZ v1.0.0) — chip Controles da ficha: (1) os itens fora de programa ficam em grupos pela
//   categoria do catálogo (controle_tipos, na ordem dele), depois dos programas; (2) grupo e programa no desenho do item
//   agrupado da lista de Ativos — ícone com a quantidade, a etiqueta do item mais urgente, a seta que abre e fecha e a linha
//   que liga os itens; sem a frase "próximo"; (3) com mais de 8 itens, o grupo sem nada nos próximos 30 dias começa fechado;
//   (4) ícone do item pelo subtipo (cofre_controle_subtipos.icone) ou pela categoria (controle_tipos.icone), e não troca pelo
//   relógio quando vence (a cor da placa e a etiqueta avisam); (5) título curto na ficha: sem o nome do ativo no fim e sem o
//   subtipo no começo; a linha de baixo traz a data (Válido até…, a data do evento). Com uma categoria só e sem programa, a
//   lista fica sem grupo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.64.0 … v1.64.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.64.0 · 19/10/2026
//
// v1.64.0 (19/10/2026, sessão 20261019-2217-carga-silva-arrend, demanda 9404081c item 56; pedido do Nicola 22:17, print do Lili Dog
// › "Saúde do pet · 0 itens") — o ⋮ do programa ganha "Excluir programa" (fn_programa_excluir): sem vínculo, sai com os itens
// que ele criou, as safras/etapas e as ocorrências em aberto; o item que já existia no ativo antes do aceite só sai do programa.
// Com vínculo (lançamento, ocorrência tratada, documento, rateio), o banco recusa com a lista e a dica de usar Concluir.
// Depois o programa volta a aparecer como sugerido.
// --------------------------------------------------------------------------
// Versões anteriores (v1.63.1 … v1.63.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.63.1 · 19/10/2026
//
// v1.63.1 (19/10/2026, sessão 20261019-2141-carga-silva-safra2, demanda 9404081c item 54; print do Nicola 19/10 21:38) — na tela
// da safra: os itens (Agora, Da safra inteira, Do programa) voltam a ocupar a largura toda, alinhados à esquerda (a linha
// solta fora de .rz-list ficava estreita e centrada); o ⋮ da fase e "Corrigir <safra>" abrem por cima da safra (empilhar),
// então escolher Corrigir datas, Voltar, Pular ou Editar não fecha a tela da safra, e ela volta atualizada ao salvar.
// --------------------------------------------------------------------------
// Versões anteriores (v1.63.0 … v1.63.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.63.0 · 19/10/2026
//
// v1.63.0 (19/10/2026, sessão 20261019-1931-carga-silva-correcoes, demanda 9404081c item 53, de acordo do Nicola 19:31) —
// CORRIGIR o que foi cadastrado errado na execução do programa: botão "Corrigir" na safra (ou ciclo) com Editar a safra
// (início, fim previsto, nome e, se fechada, a data do fechamento — fn_ciclo_editar) e Excluir a safra (fn_ciclo_excluir:
// antes mostra os vínculos de fn_ciclo_vinculos — lançamentos, ocorrências tratadas, documentos, rateios — e diz o que
// desfazer; sem vínculo, apaga com as fases e os itens). Na fase concluída ou em andamento, "Corrigir datas"
// (fn_fase_datas), também com a safra fechada. "Abrir a safra" ganha a data de referência (p_inicio): uma safra já em
// curso abre no ano e na fase certos. "Excluir item de vez" recusa item com lançamento no Financeiro.
// --------------------------------------------------------------------------
// Versões anteriores (v1.62.0 … v1.62.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.62.0 · 16/10/2026
//
// v1.62.0 (16/10/2026, sessão 20261016-0020-usos-fatia7, demanda 3022603b; FICHA_FATIA7_MEMBROS_RAIZ v1.2.0, de acordo do Nicola
// 15/10 23:17 e 16/10 00:05, D7-4, D7-11, D7-12) — CICLO DO ANIMAL na tela da execução: o programa por animal (Reprodução
// bovina e suína) mostra no lote "N animais em ciclo" e a lista; o ciclo do animal mostra as fases com a data prevista
// (muda sozinha ou você confirma), "Registrar" a próxima (cobertura, diagnóstico positivo, parto com a cria cadastrada
// ligada à mãe, ou outra fase adiante), "Diagnóstico negativo" (volta para Apta) e Fechar/Abrir o próximo ciclo. Depois de
// mudar, o card do rebanho recarrega (cofre-membros.js).
// --------------------------------------------------------------------------
// Versões anteriores (v1.61.0 … v1.61.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.61.0 · 15/10/2026
//
// v1.61.0 (15/10/2026, sessão 20261015-2220-usos-fatia6b, demanda 3022603b; FICHA_FATIA6_CICLOS_E_FASES_RAIZ v1.2.0, de acordo do
// Nicola 15/10 13:34, 14:45, 15:22 e 22:27) — EXECUÇÃO do programa: a obra (Construção, etapas escolhidas do modelo, com
// opcionais e próprias) e a safra (Safra de café, ciclo com fases). No grupo do programa, a linha diz a fase atual (n de m) e
// o botão "Ver/Abrir a obra|safra" abre a tela da execução (abrirExecucao): fases com situação e custo, custo pago e a pagar,
// itens de agora, da safra e do programa, e as folhas Abrir, Avançar (levar ou concluir cada item aberto; itens da próxima
// marcados), Pular/Retomar/Voltar fase com motivo, Fechar a safra (resultado e "abrir a próxima"), Reabrir, Concluir a obra
// (o lote pode virar Casa) e "+ Do catálogo". Regra no banco (fn_execucao_*, fn_fase_*, fn_ciclo_*).
// --------------------------------------------------------------------------
// Versões anteriores (v1.60.0 … v1.60.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.60.0 · 15/10/2026
//
// v1.60.0 (15/10/2026, sessão 20261014-2345-usos-fatia4, demanda 3022603b; FICHA_FATIA4_PROGRAMAS_RAIZ v1.2.0, de acordo do
// Nicola 14/10 21:42 e 23:34) — PROGRAMAS no chip Controles: "Programa sugerido" com Aceitar e Agora não (fn_ativo_programas);
// os itens agrupados sob o programa (nome, quantos itens, o próximo e o ⋮ com Pausar, Retomar e Concluir pela porta única
// fn_status_transicionar) e o resto em "Outros itens"; a folha "Aceitar <programa>" com caixas e a data que o item pede
// (vence em, última vez em, 1ª data e valor de pagamento; próxima nos demais), que grava por fn_programa_aceitar (o item que
// já existe no ativo entra no programa, sem duplicar); "Programas" lista todos os que servem ao ativo
// (window.__rzAbrirProgramas, chamado pelo ⋮ do ativo e pelo "Adicionar item de controle").
// --------------------------------------------------------------------------
// Versões anteriores (v1.59.0 … v1.59.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.58.0 · 14/10/2026
//
// v1.58.0 (14/10/2026, sessão 20261014-1445-onda9a-textos, demanda a05ad2ee; onda 9 do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ v1.2.0,
// D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28 (só quando muda a decisão), aviso até 40 e
// com o resultado (sem processo nem emoji). Fora do app principal, um aviso só: "Abra pelo app principal.". A explicação
// longa fica na confirmação, que já existia. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.57.0 … v1.57.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.57.0 · 14/10/2026
//
// v1.57.0 (14/10/2026, sessão 20261014-0010-ativo-pessoa, demanda d6a6f577; de acordo do Nicola 14/10 00:08) — "Conta ou
// cartão" num ativo vida sem pessoa ligada: em vez do aviso, pergunta "Ligar agora" e abre a escolha da pessoa
// (cofre-ativos.js 1.100.0, ligarPessoaAoAtivo); ligada, segue direto para o cadastro da conta. Nenhuma pessoa é criada.
// --------------------------------------------------------------------------
// Versões anteriores (v1.56.0 … v1.56.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.56.0 · 13/10/2026
//
// v1.56.0 (13/10/2026, sessão 20261013-2350-usos-fatia1, demanda 3022603b; FICHA_FATIA1_MAQUINA_STATUS_RAIZ v1.0.0, "Restante
// ok. Vamos seguir" do Nicola 13/10 23:45) — máquina de status no item de controle: o ⋮ mostra Pausar, Retomar, Concluir
// e Reabrir conforme a situação (fn_entidade_status), e a ação passa pela porta única fn_status_transicionar (motivo
// quando o catálogo pede; status_historico e log no banco). "Encerrar item" virou Concluir; a lista e a ficha mostram
// Pausado ou Concluído no lugar de Encerrado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.55.0 … v1.55.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.55.0 · 13/10/2026
//
// v1.55.0 (13/10/2026, sessão 20261013-2320-conta-via-item, demanda 47eed96b; de acordo do Nicola 13/10 23:17: "1 ok, 2 ok,
// 3 ok (...) 4 retirar. deixar apenas pelos ativos") — conta e cartão nascem pelo item de controle: no "Novo item" do
// ativo vida (pessoa) e dos Controles da empresa, o tipo ganha "Conta ou cartão", que abre o cadastro da conta
// (comum-minha-empresa.js) com o titular preso — a pessoa ligada ao ativo (entidade_origem_id) ou a Empresa. O banco cria
// o item junto (fn_conta_salvar). Ativo vida sem pessoa ligada recebe aviso.
// --------------------------------------------------------------------------
// Versões anteriores (v1.54.0 … v1.54.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.54.0 · 13/10/2026
//
// v1.54.0 (13/10/2026, sessão 20261013-2310-item-conta, demandas 5b4934d5 e 1f9a8d04; "Demais ajustes pode aplicar" do
// Nicola 13/10 23:03) —
//   · Salvar e regerar: as ocorrências seguem o dia da data de início (ex.: início 11/09 mensal → 11/10, 11/11…), avançando
//     até hoje; antes recomeçavam no dia da edição. "Hoje" passa a ser a data local (hojeLocalISO): toISOString() em UTC
//     virava o dia seguinte depois das 21h em São Paulo.
//   · Item de conta ou cartão (conta_id, F18): "Editar" não abre mais o formulário do item — oferece "Editar a conta ou o
//     cartão", que abre a ficha da conta (comum-minha-empresa.js), dona do nome, tipo, titular e vencimento.
// --------------------------------------------------------------------------
// Versões anteriores (v1.53.0 … v1.53.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.53.0 · 13/10/2026
//
// v1.53.0 (13/10/2026, sessão 20261013-2245-raiz-ia-ajustes2, demanda a2f4980a; Nicola 13/10 22:44: "não vi opções de
// cancelar e excluir a ocorrência. Importante ter") — sheet da ocorrência ganha:
//   · Cancelar (em aberto) — status 'cancelado' com motivo opcional; o espelho do banco apaga o lançamento previsto;
//   · Reabrir (cancelada) — volta para "Em aberto";
//   · Excluir (não concluída e criada à mão, pela IA ou por documento) — apaga de vez; as geradas pela frequência,
//     parcela, fatura ou histórico do contrato só se cancelam (a regra as recriaria). Fica no histórico do item.
// Sem banco: fn_ocorrencia_espelha_despesa já trata cancelado e exclusão; o histórico perde o vínculo (ON DELETE SET NULL).
// --------------------------------------------------------------------------
// Versões anteriores (v1.52.0 … v1.52.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.52.0 · 12/10/2026
//
// v1.52.0 (12/10/2026, sessão 20261008-1231-pessoas-ativos, demanda 41d771c8; F13.10, ficha v3.1.0; de acordo do Nicola 12/10 03:27) — rateio em grupo
// no item de controle:
//   · ⋮ do item: "Abrir rateio" (pessoas do Raiz da lista + pessoas de fora com nome e telefone; até 10 pessoas e
//     3 rateios abertos por empresa) e, depois de fechado, "Reabrir o rateio" (com motivo);
//   · card "Rateio em grupo" acima das Ocorrências, com o MESMO componente da página do link (grupo-visao.js):
//     balanço, agrupar as contas, lançamentos provisórios, lançar e cancelar;
//   · ⋮ do card: Participantes e links (enviar pelo WhatsApp, copiar, incluir, remover) e "Fechar o rateio", que leva
//     a parte de cada pessoa do Raiz ao financeiro por categoria e conta (fn_grupo_fechar);
//   · a ocorrência do rateio abre o card em vez de Dar baixa/Estornar (o espelho com o financeiro não pode rodar nela);
//   · "Excluir item de vez" recusa item com rateio.
// --------------------------------------------------------------------------
// Versões anteriores (v1.51.0 … v1.51.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.51.0 · 11/10/2026
//
// v1.51.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; Nicola 11/10 00:08: "no item aparece tipo
// conta minúscula (...) subtipos em branco. Pode ser subtipos conta e o outro cartão crédito. Pode seguir") — a ficha do
// item carrega o catálogo controle_tipos ANTES de desenhar (o rótulo do tipo só vinha depois de abrir o Editar; sem ele
// aparecia o código cru "conta"). Os subtipos Conta e Cartão de crédito nasceram no banco (migration
// contas_subtipos_f18b_v1); o item de cartão passa a ser reconhecido também pelo subtipo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.50.0 … v1.50.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.50.0 · 10/10/2026
//
// v1.50.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F18 — conta e cartão viram item de controle.
// Nicola 10/10 23:16: "não vejo valores nas ocorrências (...) atalho pro lançamento financeiro quando existir e o valor
// da fatura se já tiver (...) ícone de cartão ou conta (...) pode avançar") —
//   · ocorrência: o valor sai do título (cortava no celular) e abre a linha de baixo ("R$ 30.826,11 · Fatura paga");
//   · item de cartão: a ocorrência ligada à fatura abre a fatura no Financeiro (a baixa e o estorno vêm do pagamento
//     dela); a ocorrência em aberto sem fatura oferece "Importar fatura" com o cartão já escolhido;
//   · qualquer item: a ocorrência que tem lançamento no Financeiro ganha "Ver no Financeiro" (Saídas, no mês dele);
//   · ícone do item de conta: cartão (credit-card) ou conta (landmark); conta corrente sem aviso mostra "Sem aviso"
//     no lugar de "Alertas desligados" (o aviso de extrato por conta vem no lote 1 de alertas);
//   · toque na ocorrência abre o sheet com os DETALHES dela no topo (situação, datas, competência, valores, baixa,
//     origem, descrição e lançamento) e as ações embaixo — inclusive a cancelada, que antes só dava um aviso
//     (Nicola 10/10 23:25: "ao clicar na ocorrência permita ver seus detalhes").
// --------------------------------------------------------------------------
// Versões anteriores (v1.49.0 … v1.49.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.49.0 · 07/10/2026
//
// v1.49.0 (demanda a30da78b, item 2, sessão 20261007-2025-controles-empresa; plano aprovado pelo Nicola 07/10 20:14) —
// card "Controles da empresa" em ⚙️ › Minha empresa (montarBoxControlesEmpresa): lista os itens
// da empresa (sem ativo), chip Encerrados, abre a MESMA ficha do item (Voltar devolve a Minha
// empresa). "Novo item" pelo card nasce com vínculo empresa e só oferece subtipos com a regra
// de aplicabilidade vínculo:empresa; o fluxo a partir do ativo segue igual.
// --------------------------------------------------------------------------
// Versões anteriores (v1.48.1 … v1.48.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.48.2 · 07/10/2026
//
// v1.48.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.48.0 … v1.48.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.48.0 · 07/10/2026
//
// v1.48.0 (demanda b94ef7d5, sessão 20261007-0231-vinculos-reativar; plano aprovado pelo Nicola 07/10 02:31) —
// chip Partes do item ganha o grupo "Encerrados" (com a data); ⋮ de um encerrado: "Reativar"
// (fn_vinculo_reativar) e "Excluir" (fn_vinculo_excluir). Excluídos não aparecem.
// --------------------------------------------------------------------------
// Versões anteriores (v1.47.0 … v1.47.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.47.0 · 07/10/2026
//
// v1.47.0 (demanda b94ef7d5, sessão 20261007-0005-vinculos-chips; plano aprovado pelo Nicola 07/10 00:05) —
// ⋮ do chip Partes do item ganha "Encerrar vínculo" (troca real: sai do item e fica no histórico da
// parte, via fn_vinculo_encerrar); "Remover parte" vira "Excluir vínculo" (cadastro errado — mesmo
// caminho de antes, que agora exclui o vínculo).
// --------------------------------------------------------------------------
// Versões anteriores (v1.46.0 … v1.46.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.46.0 · 04/10/2026
//
// v1.46.0 (UX F1.4a, demanda c71f617c, sessão 20261003-1707-ux-base; aprovada pelo Nicola 04/10 15:46) —
// esqueleto no lugar de "Carregando..." nas partes do item de controle.
// --------------------------------------------------------------------------
// Versões anteriores (v1.45.0 … v1.45.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.45.0 · 04/10/2026
//
// v1.45.0 (demanda 2923ff4d, catálogo 2b-2 — plano aprovado pelo Nicola em 04/10/2026 12:40; sessão 20261004-1245-catalogo-2b2) —
// Novo item nasce do ativo: o combo Tipo só oferece tipos que têm subtipo válido para a
// categoria do ativo em foco (Raiz Licença, por ex., só mostra Tecnologia e serviços e
// Documento), e abre no primeiro deles em vez de "Seguro" fixo. Linha de chips no topo do
// formulário com o caminho: ativo · tipo de ativo · tipo · subtipo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.44.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.44.0 (F1.1, teste 3 reprovado pelo Nicola 04/10 08:41, demanda c5d844a4, sessão 20261003-1707-ux-base) — editar item de controle: quando a
// mudança afeta os alertas (início, fim, frequência ou direção), a pergunta vem ANTES de
// salvar — "Salvar e regerar" / "Salvar e manter as atuais". Fechar sem escolher NÃO salva
// nada e o formulário continua aberto (antes o item já estava gravado quando a pergunta
// aparecia, e fechar não desfazia a alteração).
//
// v1.43.0 (demanda 2923ff4d, catálogo único — fatia 2, parte app; "de acordo" do Nicola 03/10/2026 23:42; sessão 20261004-0815-catalogo-f2) —
//   1) combos de Tipo (#ic-tipo novo item, #fic-ed-tipo edição) montados a partir do
//      catálogo controle_tipos (só selecionavel_app; o tipo do próprio item sempre entra).
//      O markup fixo do HTML fica só como reserva se o catálogo não carregar.
//   2) "Lançar despesa" a partir do item pede a categoria ao banco
//      (fn_categoria_lancamento_do_item: subtipo › tipo › outro) — a mesma que a
//      ocorrência usa. Taxa/condomínio deixa de abrir como "tributo".
//
// v1.42.0 (F0.2b do PLANO_UX, demanda 9e4aca28, sessão 20261003-1707-ux-base; UXR-29/30) — zero diálogo nativo: 7 confirm() viram perguntar() do cofre-ui
// (Sheet; destrutivo com item vermelho). Desvincular documento do item não pergunta mais e
// ganha "Desfazer" no aviso (regra aprovada: Desfazer onde voltar é trivial).
//
// Versão anterior: 1.41.0 · 03/10/2026
//
// v1.41.0 (F0.3, demanda 29bed5eb, sessão 20261003-1707-ux-base, "de acordo" do Nicola 03/10 23:57) — nome único da IA: documento que chegou pelo bot mostra "Pela Raiz IA"
// (antes "Pelo Robô").
//
// Versão anterior: 1.40.0 · 03/10/2026
//
// v1.40.0 (demanda d3260b23, testes reprovados pelo Nicola em 03/10/2026 23:02, sessão 20261003-2305-controles-despesa-b) —
//   teste 4: a data fim ia no FIM do subtítulo e o celular cortava ("Licença de
//   software / ..."). Agora vem primeiro: "Até 15/08/2027 · Licença de software".
//
// v1.39.0 (demanda d3260b23, Ficha F1 — plano aprovado pelo Nicola em
// 03/10/2026 21:37, sessão 20261003-2140-controles-despesa):
//   1) CORRIGIDO: item de tipo `despesa` abria a edição com o Tipo em branco
//      (o combo fic-ed-tipo do cofre.html só tinha seguro/manutenção/tributo) e
//      o salvar mandava tipo vazio — erro cofre_itens_controle_tipo_check. Agora
//      o combo ganha "Despesa" (cofre.html v1.30.0) e abrirEditarItem garante a
//      opção do tipo do próprio item mesmo que o combo não a conheça.
//   2) salvarEdicaoItem e salvarItemControle recusam Tipo vazio com aviso, sem
//      chamar o banco.
//   3) Lista de itens: o subtítulo mostra "· até dd/mm/aaaa" quando o item tem
//      data fim (validade de chave, crédito, apólice).
//   4) Cabeçalho do card Controles: complemento neutro "· N encerrado(s) ·
//      M sem alerta" quando houver, para o item desligado não passar despercebido.
//      Nenhuma cor de urgência muda; o Motor continua decidindo cor e texto.
//
// v1.38.0 (demanda 854f6343, encargos v3, plano aprovado pelo Nicola em
// 02/10/2026 23:47, sessão 20260927-2205-contratos) — ficha do item de IPTU/
// condomínio por responsável: "Período do contrato" (ou "Período sem
// contrato", no item vago) e "Memória de cálculo" a partir de item.rateio
// (IPTU: anual × dias ÷ dias do ano = devido; condomínio: competências, mês
// parcial em dias). Se o valor do item foi editado, mostra o ajuste. "Quem
// paga" desses itens é fixo: locatário (contrato), proprietário (contrato)
// ou proprietário · imóvel sem contrato.
//
// v1.37.0 (demanda 854f6343, encargos v2, plano aprovado pelo Nicola em
// 02/10/2026 13:28, sessão 20260927-2205-contratos):
//   1) CORRIGIDO: editar item apagava o subtipo. abrirEditarItem montava o
//      seletor com o catálogo ainda não carregado (subtiposCache null) e o
//      salvar gravava subtipo_id null. Agora carrega o catálogo antes e, como
//      garantia, o subtipo do próprio item sempre entra no seletor.
//   2) Ficha do item: "Quem paga" aparece também em tributo/taxa sem marcação
//      ("Proprietário (padrão)"); locatário passa a ler "na vigência do
//      contrato" — quem paga cada ocorrência é decidido pela data dela
//      (migration contratos_encargos_responsavel_v2), escrito na descrição.
//   3) Linha da ocorrência em aberto mostra a descrição dela quando houver
//      (ex.: "Pagamento: locatário — contrato Fulano, vigente até 31/12/2026").
//
// v1.36.0 (demanda 854f6343, sessão 20260927-2205-contratos) — item de IPTU/
// condomínio pago pelo locatário mostra "· Paga: locatário" na lista de itens do
// ativo, e a ficha do item ganha a linha "Quem paga" (responsavel_pagamento,
// preenchido pelo contrato vigente via trigger trg_contrato_sincroniza_encargos).
//
// v1.35.0 (30/09/2026 — frente licenca-financeiro, ficha F1/F3 aprovada
// pelo Nicola em 30/09): item de controle do tipo `despesa` (domínio,
// licença de software/SaaS, telecom — banco já aceita desde a migration
// etapa3_tipo_despesa_e_categoria_tecnologia) passa a abrir a despesa já
// com a categoria `tecnologia_assinaturas`, a mesma que
// fn_categoria_lancamento_do_item devolve no banco. Antes caía em 'outro'.
//
// v1.34.0 (demandas 4a609dbb, ed2774ee e 132ab1f8, entrega 2/3 do lote de
// 29): (1) ficha do item de controle ganha banner "Documento pendente"
// (#fic-aviso-documento-pendente, ativos-markup.js v1.47.0) quando o
// subtipo espera documento_esperado e nada foi vinculado ao item nem ao
// ativo dono — antes só existia esse aviso na tela de Subtipos, e o clique
// no alerta correspondente abria a ficha sem nenhum indicador. Depende de
// cofre-api.js v1.46.0 (select traz documento_esperado). (2) formulário de
// novo item de controle: trocar o subtipo agora sugere a antecedência
// padrão dele (aoMudarSubtipoControleForm, mesmo padrão do upload de
// documento) — antes o campo nascia sempre fixo em 7 dias. Depende de
// ativos-markup.js v1.47.0 (listener no <select>) e cofre-app.js v1.38.0
// (dispatcher). (3) cabeçalho de grupo em Configurações › Controles
// (Subtipos e Modelos) trocado de uppercase/tracking-wide pra .rz-group
// (mesmo fix já aplicado em cofre-ativos.js v1.56.0 — b46e30fa).
//
// v1.33.0 (demanda 3cc64651, pedido explícito do Nicola 23/09/2026 com
// prints do item de controle Condomínio): ⋮ de Partes do item tinha só
// "Editar partes", que abria o editor da lista (modal "Editar partes do
// item" com "+ Adicionar parte" dentro) — tela intermediária. Agora o ⋮
// tem "Adicionar parte" (form curto direto: parte + papel, grava na hora —
// abrirAdicionarParteItem), "Gerar despesa" e "Remover parte"
// (abrirRemoverParteItem). Editar os dados da parte continua sendo tocar
// na linha (form da parte direto).
//
// v1.32.0 (22/09/2026 — Fase 1 do wrapper de escrita, rollout Cofre de
// Documentos/Controles — pedido do Nicola 22/09/2026). Este é o módulo de
// maior volume de escrita do rollout (item de controle, partes, ocorrência).
// Adota emitirEscrita() (js/raiz-eventos.js, piloto em cofre-ativos.js
// v1.59.0/salvarEdicaoAtivo) em TODO ponto de escrita já identificado, ao
// lado dos window.dispatchEvent('cofre:recarregar-...') que já existiam —
// nenhum evento antigo saiu, este é adicional, pra fora do Cofre:
//   salvarPartesItemAtual      → emitirEscrita('controle', { id, acao: 'editar-partes' })
//   excluirDocumentoDoItem     → emitirEscrita('controle', { id, acao: 'excluir-documento' })
//   salvarEdicaoItem           → emitirEscrita('controle', { id, acao: 'editar' })
//   excluirItemControleAtual   → emitirEscrita('controle', { id, acao: 'excluir' })
//   salvarItemControle         → emitirEscrita('controle', { id, acao: 'criar' })
//     (só cria — não edita item existente, formulário próprio de criação —
//     por isso 'criar', não 'criar-ou-editar')
//   criarItemControleDeDocumento → emitirEscrita('controle', { id, acao: 'criar-de-documento' })
//   confirmarTratarOcorrencia    → emitirEscrita('controle', { id, ocorrenciaId, acao: 'tratar-ocorrencia' })
//   confirmarReagendarOcorrencia → emitirEscrita('controle', { id, ocorrenciaId, acao: 'reagendar-ocorrencia' })
//   confirmarEstornarOcorrencia  → emitirEscrita('controle', { id, ocorrenciaId, acao: 'estornar-ocorrencia' })
//     (`id` = id do ITEM de controle dono da ocorrência — itemEmFoco.id —
//     não o id da ocorrência em si, que vai à parte em `ocorrenciaId`; é o
//     que um listener precisa pra saber qual ficha de item recarregar)
// Config (catálogo, entidade separada 'config-controle', prioridade baixa
// per pedido — cobertas mesmo assim, deu tempo):
//   salvarSubtipoControle   → emitirEscrita('config-controle', { acao: 'criar-subtipo' | 'editar-subtipo' })
//   excluirSubtipoControle  → emitirEscrita('config-controle', { id, acao: 'excluir-subtipo' })
//   salvarModeloControle    → emitirEscrita('config-controle', { acao: 'criar-modelo' | 'editar-modelo' })
//   excluirModeloControle   → emitirEscrita('config-controle', { id, acao: 'excluir-modelo' })
//     (editarSubtipoControle/editarModeloControle, apesar do nome, só
//     preenchem o formulário — NÃO chamam a API; quem escreve de verdade é
//     salvarSubtipoControle/salvarModeloControle, cobertos acima nos dois
//     ramos criar/editar — por isso os dois "editar*" ficaram de fora)
// BUG DE OBJETO LOCAL DESATUALIZADO (mesma classe do achado em cofre-
// ativos.js v1.61.0/salvarEdicaoAtivo) — PROCURADO E NÃO ENCONTRADO aqui:
// salvarEdicaoItem() usa `item = itemEmFoco` (mesma referência de estado),
// mas nunca reabre um FORM de edição direto em cima de `item` logo depois
// de salvar — chama recarregarFichaItemControle() (await), que já REATRIBUI
// `itemEmFoco` inteiro a partir de um novo `api.buscarItemControlePorId()`
// antes de renderizar de novo. Mesmo padrão em confirmarTratar/Reagendar/
// EstornarOcorrencia. Nenhum fix de bug necessário neste arquivo.
// LISTENER NOVO (module-level, guarda por window.__rzListenerEscritaControleLigado
// — mesmo padrão do piloto em index.html): registrado logo depois do
// listener já existente de 'cofre:recarregar-partes' (mesmo bloco de
// listeners module-level) — escuta aoEscrever('controle', ...) e, se a
// Ficha do Item de Controle estiver aberta (itemEmFoco) com o MESMO id
// (ou sem id no detalhe), chama recarregarFichaItemControle() pra
// refletir sem F5.
//
// v1.31.0 (demanda be42b19f, "Padronizar componente de Parte em todo o
// app", achado do Nicola em revisão de telas, 21/09/2026) — Ficha e
// formulário de Parte (abrirFichaParte/abrirEditarParte, nascidas em
// 18/09/2026) passam a usar os componentes compartilhados novos
// (comum-partes.js + comum-endereco.js, mesmos que Configurações ›
// Partes usa em index.html): endereço vira bloco estruturado (CEP com
// busca automática, rua/número/bairro/cidade/UF) em vez de 1 campo de
// texto livre; formulário ganha profissão/estado civil, que não
// existiam aqui. abrirFichaParte() ganha um resumo de verdade (.rz-kv,
// abrirSheet) em vez de espremer tudo numa linha de subtítulo do menu de
// ações — cai pra sheetAcoes simples se abrirSheet não existir (defensivo).
// Corrigidos junto (bugs reais encontrados nesta revisão, não só o pedido
// original): api.buscarParte()/api.atualizarParte() (cofre-api.js
// v1.44.0) eram chamadas mas nunca tinham sido escritas; o clique na
// linha de uma parte (data-action="abrir-ficha-parte", 18/09/2026) nunca
// tinha um case no despachante (cofre-app.js v1.35.0) — os dois eram a
// causa real de "clicar numa parte não abre nada" e "editar abre
// formulário incompleto" (demanda). migration
// partes_endereco_estruturado_v1 (colunas endereco_rua/num/comp/bairro/
// cidade/uf/cep/codigo_ibge_municipio em `partes`, mesmo padrão de
// cofre_ativos; `endereco` texto livre mantido, não apagado — DAD-04).
//
// v1.29.0 — CORRIGIDO (achado do Nicola: "no ativo da Faria Lima tem um
// alerta vermelho mas sem item em alerta aparente") — ver changelog
// completo dentro de aplicarMotorNoChipControles(), logo abaixo. Resumo:
// fn_diario_cofre_item_vencendo (banco) devolve item dentro da janela de
// ANTECEDÊNCIA (30/60/90 dias antes, por subtipo) — não "vencendo" no
// sentido visual do resto do app. O chip "Controles" pintava .rz-warn
// (marrom) pra qualquer alerta de 0 a 30 dias, mesmo prazo que a lista de
// ocorrências (já corrigida, rodada 4) mostra calmo em azul "Em Xd" — daí
// o chip "aceso" sem nenhum item vencido/vence-hoje visível na lista.
// Confirmado ao vivo: item "Dedetização periódica" do ativo Av. Faria
// Lima, 3000 (dias=21, dentro da janela) disparava "1 vencendo" no chip.
// Só vencido/vence-hoje/pendência-sem-data acendem agora; dias>0 vira "N a
// vencer" (run/azul), sem grifo.
//
// v1.28.0 — CORRIGIDO (pedido explícito, relato do Nicola): item de
// controle recorrente com data início no passado gerava, por padrão, uma
// ocorrência já vencida ("Em atraso" no Financeiro) sem cobrança real por
// trás — flagrado num item de Dedetização anual criado com data início em
// 10/10/2025. gerarOcorrenciasHorizonte(): default de gerarDesdeInicio
// trocado de true pra false (afeta também criarItemControleDeDocumento(),
// que não passava esse parâmetro). salvarItemControle(): fallback do
// checkbox (quando ele não existir no DOM) também trocado de true pra
// false. Ver mesmo checkbox em js/ativos/ativos-markup.js v1.42.0/
// cofre.html v1.27.0 (default do próprio <input> também mudou lá).
//
// v1.27.0 — CORRIGIDO: header e VERSAO (linha ~362) estavam dessincronizados
// (header já dizia 1.26.0, VERSAO ainda '1.25.0') — corrigido de passagem.
// Padrão "há/em xx d" (mesma correção replicada em cofre-ativos.js/
// contratos.js/index.html, achado a partir de print do Nicola): 3 rótulos
// de prazo aqui (cardItemControleHtml, cabeçalho da ficha do item de
// controle, linha de ocorrência) caíam em 'warn'/marrom com número cru
// ("13 dias") pra qualquer prazo de 1 a 30 dias. REGRAS_EXPERIENCIA §9
// reserva 'warn' pra "vai virar problema" (Vencendo/Renovar) — um prazo
// ainda confortável é 'run'/azul (mesma semântica de "A vencer"/"A
// pagar"). Agora só o dia exato do vencimento (dias===0, "Vence hoje")
// fica 'warn'; o resto do prazo (1 a 30 dias) é 'run' + "Em Xd".
//
// v1.26.0 — Pedido explícito do Nicola: formulário "Modelos de item de
// controle" (abrirModelosControle/salvarModeloControle) passa a gravar
// escopo_tipo/escopo_valor (mesmo padrão de cofre_subtipo_aplicabilidade,
// migration demanda_7e6f4027_fix_modelos_escopo_v1) em vez do tipo_ativo
// antigo (coluna virou DEPRECATED — ALTER ... DROP NOT NULL, comentada no
// banco; nada foi apagado, os 11 modelos pré-existentes mantêm o valor
// histórico). 2º seletor novo no form, "Tipo específico" (#modelo-tipo-
// especifico, espelha o de cofre-ativos.js) — vazio = modelo vale pra
// toda a categoria (escopo_tipo='categoria'); com um tipo escolhido,
// escopo_tipo='codigo'. TIPOS_ATIVO_ORDEM (14 valores misturados,
// categoria + código, com histórico de gap — ver v1.21.2 abaixo) vira
// CATEGORIAS_MODELO_ORDEM (as 8 categorias reais).
// QUA-01 (root-cause, mesmo padrão em outro lugar): achei DOIS
// consumidores do tipo_ativo antigo além do form — renderizarModelosControle
// (agrupamento da lista) e renderizarModelosSugeridosForm (pills "Usar
// modelo" no form de item de controle, comparando m.tipo_ativo ===
// ativo?.tipo_ativo). O 2º estava silenciosamente quebrado pra todo modelo
// de escopo específico (TUF, revisão/seguro de blindado, seguro de obra
// de arte, nota fiscal de terreno — 5 dos 11) desde que ativo.tipo_ativo
// passou a usar só as 8 categorias novas: a comparação nunca batia, pill
// nunca aparecia, sem erro nenhum. Corrigido junto — ambos agora resolvem
// via categoriaDoModelo()/modeloAplicaAoAtivo() (novas), que tratam
// escopo_tipo='codigo' resolvendo a categoria/código real do ativo pelo
// catálogo (listarTiposPorCategoria, cofre-validacoes.js). Espelha em 2
// arquivos de markup (cofre.html + js/ativos/ativos-markup.js — HTML
// duplicado entre App e Cofre standalone, prática já documentada no
// cabeçalho de cofre.html) e 1 case novo no dispatcher (cofre-app.js).
//
// v1.25.0 — PLANO_IMPLEMENTACAO v1.0, etapa E14.4 ("A5"), Onda 12
// (decisão do Nicola: "vamos fazer a 15.2 e a migração dos dados").
// Contatos unificado com Partes — não existiam 2 conceitos, existiam 2
// TABELAS pro mesmo conceito. Removidos: modal-editar-contato-item e as
// 6 funções que o operavam (abrir/fechar/salvar/excluir/criar-novo),
// estado contatosDoItemAtual/contatoEmEdicaoId, o card "Contatos" da
// ficha. montarPartesItemControle() ganhou o atalho de WhatsApp que só
// Contatos tinha (fn_partes_do_item_controle agora devolve whatsapp/
// email). acionarParteItemDireto substitui acionarContatoItemDireto.
// 12 registros reais (2 clientes) já migrados pra partes/partes_papeis
// em migration própria — cofre_contatos_acionamento não foi apagada
// (histórico), só parou de ser lida/escrita.
//
// v1.24.0 — PLANO_IMPLEMENTACAO v1.0, etapa E14.2 ("A16"), Onda 12.
// Parcelas (Parcelas/Dias entre parcelas) e recorrência são conceitos
// que não deviam se misturar — parcelamento é de evento ÚNICO (ex.:
// IPVA 3x); item recorrente sem fim usa "Repetir a cada". Até aqui nada
// impedia marcar os dois juntos (0 itens reais nesse estado hoje,
// conferido antes de mexer — é prevenção, não limpeza de dado). Campo
// de parcelas some quando "Repetir a cada" está preenchido
// (aoMudarFrequenciaItemControle, novo), resetando pro padrão (1/30)
// pra nunca submeter parcela escondida.
//
// v1.23.0 — PLANO_IMPLEMENTACAO v1.0, etapa E14.1 ("A4"), Onda 12.
// Checkbox novo no form de criar item de controle: "Gerar também as
// ocorrências passadas". Achado ao investigar: o mecanismo que realmente
// gera ocorrência retroativa não é o cron do banco
// (fn_cofre_gerar_proximas_ocorrencias, ajustado à parte) — é
// gerarOcorrenciasHorizonte() aqui mesmo, chamado na hora de criar o
// item. Quando data início está no passado (obrigação antiga sendo
// cadastrada agora) e a pessoa desmarca a caixa, a geração pula direto
// pra 1ª ocorrência >= hoje, mantendo a fase do ciclo (ex.: sempre dia
// 15). Coluna nova gerar_desde_inicio (migration e14_1_gerar_desde_
// inicio_v1) — default true preserva o comportamento de sempre pra todo
// item existente.
//
// v1.22.0 — PLANO_IMPLEMENTACAO v1.0, etapa E14.3 ("A15"), Onda 12
// (decisão do Nicola: parte padrão vale pra TODAS as empresas —
// prefeitura, órgão recolhedor — cadastrada uma vez na Raiz Matriz,
// materializada por tenant no primeiro uso). abrirEditarPartesItem()
// sugere a parte padrão do subtipo (quando existe pro município/UF do
// ativo) só se o item ainda não tem nenhuma parte — botão "Usar"
// materializa (cofre-api.js) e adiciona como linha, mesmo fluxo de
// salvar de sempre. PAPEIS_PARTE_ITEM ganha 'orgao_recolhedor' (CHECK do
// banco estendido — nenhum dos 12 valores antigos encaixava).
// REGRAS §19 — desvio justificado: botão "Usar" reaproveita a classe do
// "Adicionar parte" logo abaixo (bg-slate-100/text-slate-600/border-
// slate-300/rounded-full), que o verificador já sinaliza como padrão
// "Mais ações" aposentado (§6) — city §6 é sobre menu de mais ações
// virar sheet, não sobre chip pequeno; usei a mesma classe do botão
// vizinho de propósito (2 chips pequenos no mesmo modal, mesma
// hierarquia visual) em vez de inventar um 3º estilo.
//
// v1.21.2 — PONTE DE COMPATIBILIDADE pra E4.2 fatia B (junto com
// cofre-validacoes.js v1.4.0/cofre-ativos.js v1.32.1). TIPOS_ATIVO_ORDEM
// nunca teve aeronave/embarcacao/colecao_bem_valor (gap pré-existente,
// não causado por hoje) — ficavam invisíveis na tela "Modelos de item de
// controle" (guarda `if (grupos[m.tipo_ativo])` esconde em vez de
// quebrar). Achei o gap agora porque o modelo de TUF que acabei de criar
// (tipo_ativo='embarcacao') ficaria invisível nessa tela. Lista completa
// agora: os 11 valores antigos + as 4 categorias novas da fatia B.
//
// v1.21.1 — FIX (achado do Nicola em teste real): ROTULO_ALERTA_CHIP tinha
// 6 entradas de tipos que não são item de controle (reajuste, contrato
// encerrando/assinando/vendido, atraso, documento sem vínculo) — nunca
// deveriam ter sido rótulo do chip "Controles". Reduzido aos 2 tipos
// corretos, acompanhando o filtro novo em cofre-ativos.js v1.31.3.
//
// v1.21.0 — PLANO_IMPLEMENTACAO v1.0, etapa E11 (chip do ativo com fonte
// única). Achado pelo Nicola em teste real: ativo com bolinha vermelha e
// contador 0, sem alerta visível na ficha. Causa: duas contas decidiam a
// mesma bolinha. atualizarEstadoChipControles olhava só data de vencimento
// dos itens e escrevia "Em dia"; aplicarAlertaMotorNoChipControles acendia
// vermelho por qualquer alerta do Motor e nunca apagava. Depois da E2.3, o
// Motor passou a enxergar também alerta de contrato e financeiro no ativo —
// por isso a bolinha acendeu em ativo sem nenhum item de controle.
// Agora: a conta local escreve só o número; o Motor decide cor e texto, e o
// cabeçalho diz o MOTIVO ("1 documento pendente", "2 vencendo") em vez de só
// uma data. A regra "só acende, nunca apaga" saiu — apagar é o objetivo.
//
// v1.20.3 — PLANO_IMPLEMENTACAO v1.0, etapa E1: a tela de cadastro de
// subtipos passa a agrupar também `taxa` e `documento`, e despesa gerada a
// partir de um item de `taxa` entra como tributo. Acompanha a migration
// catalogo_alertas_subtipos_v1 (tipo `taxa` criado; Condomínio e
// Marina/guarda movidos de `tributo` para `taxa`).
//
// v1.20.2 — PLANO_IMPLEMENTACAO v1.0, etapa E0.2 (achado A8): o seletor de
// subtipo do formulário de item de controle passa a mostrar só os subtipos
// aplicáveis ao tipo do ativo em foco (embarcação: 12, não 109), via
// api.listarSubtiposControle(clienteId, tipoAtivo) — cofre-api.js v1.25.0.
// Cache próprio (subtiposDoAtivoCache); subtiposCache continua sendo o
// catálogo completo das telas de cadastro de subtipos e de modelos. Subtipo
// com tipo_ativo_aplicavel nulo continua aparecendo, e um subtipo vindo de
// modelo nunca some do seletor por causa do filtro. Falha na busca filtrada
// degrada para o catálogo completo, nunca trava o formulário.
//
// v1.20.1 — A.10: criarItemControleDeDocumento recebe valorPrevisto/
// parcelas/parcelaIntervaloDias (upload com IA, cofre-documentos.js 2.10.0)
// e repassa pro item, igual ao formulário manual.
//
// v1.20.0 — A.10 (ocorrência ↔ despesa + Encerrar × Excluir, PROPOSTA v1.0
// §4.1 / v2.2). Banco já no ar (triggers). Nesta tela:
//   · Formulários (novo/editar): Valor previsto · Parcelas · Dias entre
//     parcelas (campos em ativos-markup.js 1.25.0). Com valor, cada ocorrência
//     prevista nasce com despesa prevista no Financeiro; parcelas>1 = irmãs.
//   · Ficha: "Valor previsto" nos dados; ocorrência mostra o valor (real ou
//     previsto) quando houver.
//   · Menu Dados: "Encerrar item" (neutro — some daqui pra frente, histórico
//     fica; abertas e despesas previstas somem, trigger) e "Excluir item de
//     vez" (bad — DELETE; o banco bloqueia se houver ocorrência tratada, com
//     a mensagem "Reabra-as antes de excluir"). Ficha de item encerrado:
//     status "Encerrado", ações Reabrir / Excluir de vez, sem Editar.
//   · Card Controles: chips Ativos / Encerrados (só aparecem se houver
//     encerrado) — lista carrega tudo e filtra local (filtrarControles).
//
// v1.19.0 — OCORRÊNCIA FANTASMA NO INÍCIO DA VIGÊNCIA (achado do Nicola:
// apólice 19/08/2026–19/08/2027 nasceu com 2 ocorrências, uma "vencida há
// 22d" em 19/08/2026). Causa: gerarOcorrenciasHorizonteRetroativo() anda
// pra trás a partir do fim, ciclo a ciclo, até 120 dias atrás — e, num
// item anual, fim − 1 ano cai exatamente no INÍCIO da vigência, que não é
// um vencimento. Dois consertos:
//   - o gerador retroativo nunca cria ocorrência em data ≤ data_base
//     (o início da vigência não é ciclo vencido);
//   - item nascido de documento (criarItemControleDeDocumento) cria SÓ a
//     ocorrência do vencimento — o próximo ciclo é gerado pelo banco
//     quando esse fechar, como em qualquer item recorrente.
//
// Versão anterior: 1.18.0 · 09/09/2026
//
// v1.18.0 (A.13) — criarItemControleDeDocumento(): item de controle criado a
// partir da confirmação do upload (cofre-documentos.js v2.0.0), pelo MESMO
// caminho de salvarItemControle() — criarItemControle → histórico →
// ocorrências no horizonte (retroativo quando tem data fim) → log. Aceita
// ativo OU contrato (CHECK cofre_itens_controle_entidade_check), grava
// origem='documento' e o reforço novo alerta_repeticao_dias (migration
// a12_a13_categorias_gabarito_padroes_subtipos_v1; diario-eventos 1.12 lê).
// Chamada por import dinâmico (cofre-documentos ↔ cofre-controles já se
// importam; dinâmico evita ciclo no boot).
//
// Versão anterior: 1.17.0 · 06/09/2026
//
// v1.17.0 — log_acessos com códigos do catálogo (cofre.controles.criar/desativar/editar) — fase F.
//
// v1.15.0 — sem rodapés: ⋮ em Documentos/Contatos do item (abrirAcoesDocsItem /
// abrirAcoesContatosItem); linha de parte com ⋮ (sem lápis) → sheet.
//
// v1.14.0 — voltar do item cai no chip Controles do ativo; linhas que abrem
// SHEET (ocorrência, parte) usam ⋮ / lápis em vez de chevron (chevron = navega).
//
// v1.13.0 (parte b — fatia 3b-i) — FICHA DO ITEM DE CONTROLE na gramática
// única: cabeçalho de entidade com status da próxima ocorrência; Dados em
// .rz-kv; ocorrências em .rz-row com UM toque → sheet de ações (Dar
// baixa · Reagendar · Estornar) → sheet de formulário com os mesmos ids
// de campo de antes (confirmar* intactos). Partes/Documentos/Contatos em
// .rz-row com vazio único e rodapé único. Saíram: 3 painéis inline de
// Mais ações, par Tratar|Reagendar por linha, 3 forms inline, pills de
// Partes. Novas: abrirAcoesOcorrencia, abrirAcoesDadosItem,
// abrirAcoesPartesItem. alternarMaisAcoes*Item viram alias.
//
// v1.13.0 (parte a) — FATIA 3 da gramática única (REGRAS_EXPERIENCIA_RAIZ_v3_2 §6,
// §9, §10): na ficha do ativo, a lista de itens de controle virou .rz-row
// (ícone colorido pela semântica, status "ponto + rótulo" via
// renderStatus, sem chipVencimento/Tailwind amber-green); vazio no
// formato único; contador do chip Controles (vinho quando há vencido ou
// vencendo em ≤30d) e status no cabeçalho do card
// (atualizarEstadoChipControles); "Mais ações" abre sheet (Modelos/
// Tipos) e "Criar item de controle" virou a ação nomeada "Novo item" do
// rodapé. A FICHA DO ITEM (renderizarFichaItemControle) NÃO mudou nesta
// fatia — entra na 3b com o sheet "Tratar" (REGRAS §15).
//
// v1.12.0 — abrirNovoLancamentoDoItem() (NOVO, pedido explícito: "vai
// precisar de um controle de qual a parte é pra alocar a despesa já
// que podemos ter mais que 1 parte cadastrada") — botão "Gerar
// despesa" na box Partes, ponte pro App já levando descrição (título
// do item)/categoria (mapeada do tipo) e as partes vinculadas como
// sugestão de fornecedor (ver index.html v1.105.0 pro lado que decide
// pré-selecionar 1 ou mostrar chips pra escolher entre 2+).
//
// v1.11.0 — chip "Partes" no item de controle (NOVO, pedido explícito:
// "as partes devem ser vários chips e aparecer... em itens de controle
// (prestadores)... podendo ter mais de uma parte no item, por exemplo
// pra cobrir a empresa e tb um contato na empresa ou o corretor").
// montarPartesItemControle() mostra os chips; abrirEditarPartesItem()/
// salvarPartesItemAtual() abrem o editor (modalGenerico) — várias
// linhas parte+papel, sem %, permite criar parte nova na hora. Backend:
// fn_partes_do_item_controle/substituir_partes_item_controle (RPCs
// novas, testadas como authenticated real antes desta entrega). Box
// novo entra entre Ocorrência e Contatos vinculados — Partes é o
// cadastro formal (pode virar fornecedor de despesa depois), Contatos
// continua sendo só "quem eu chamo no WhatsApp", os dois convivem.
//
// v1.10.0 — pedido explícito: "resolva as pendências de cores
// listadas". Ícone-box da ficha do item de controle (bg-emerald-50
// text-emerald-800) trocado por token (--sprout-light/--pine), mesmo
// par usado em cofre-ativos.js (ativoCardHtml) pra ficar idêntico.
//
// v1.9.0 — abrirItemControleComOrigemAlertas() (NOVO, pedido explícito:
// "ao clicar num alerta, deve permitir o seu tratamento caso seja um
// alerta de um item de controle") — ponte pro App: até aqui todas as
// pontes deste projeto iam Cofre→App (abrirNovaDespesa etc.); esta é a
// primeira na direção contrária (App→Cofre), pra tab-alertas
// (index.html) conseguir abrir a ficha de um item de controle
// específico com o "Tratar" já alcançável, reaproveitando
// abrirFichaItemControle() (mesma função da lista de Controles) sem
// duplicar nada — só ajusta a origem pra 'alertas' explicitamente
// (auto-detecção de origem não faz sentido vindo de fora do módulo) e
// garante estado.ativoEmFoco correto antes de chamar.
//
// v1.8.0 — 2 pedidos explícitos do Nicola, mesma sessão:
//   1) BUG FIX (achado pelo usuário, print mostrando "Em dia" no resumo
//      da box Controles enquanto a ficha do item mostrava uma ocorrência
//      vencendo em 3 dias): itemResumoHtml() tinha o sort de
//      cofre_ocorrencias_controle invertido (descendente — pegava a
//      ocorrência mais DISTANTE) e não filtrava por status_execucao=
//      'aberto' antes de escolher qual mostrar. Corrigido pra mesmo
//      padrão já usado em renderizarFichaItemControleDetalhes (sort
//      ascendente) + filtro explícito. Mesmo bug corrigido em espelho no
//      servidor — ver diario-eventos v1.8 (fn_diario_cofre_item_
//      vencendo), que tinha uma versão irmã do mesmo problema.
//   2) itemResumoHtml() passa a respeitar item.alerta_ativo=false
//      (badge "Alertas desligados", neutro, em vez de chip de urgência)
//      — consequência da função "Marcar como vendido" nova
//      (cofre-ativos.js v1.3.0), que desativa alerta_ativo em cascata
//      nos itens do ativo vendido.
//
// v1.7.0 — pedido explícito do Nicola (revisão de mensagens pró-ativas):
// checkbox "documento anexo esperado" no cadastro de Subtipos de item de
// controle (categoria, não item individual) — abrirSubtiposControle(),
// salvarSubtipoControle(), editarSubtipoControle() e
// cancelarEdicaoSubtipo() passam a ler/gravar/popular
// #subtipo-documento-esperado; renderizarSubtiposControle() mostra badge
// 📎 (.raiz-badge-atributo) quando marcado. Alimenta a coluna nova
// cofre_controle_subtipos.documento_esperado, consumida pela varredura
// proativa solicitar.anexo_apolice do diario-eventos.
//
// v1.6.1 — 2 BUGS corrigidos (achados pelo usuário): (1) dropdown de
// "papel" do contato (formContatoItemHtml) usava valores que não batiam
// com o CHECK constraint real do banco (cofre_contatos_papel_check) —
// reescrito com os 7 valores válidos. (2) voltarFichaItemControle() ia
// sempre pra 'ficha-ativo', fixo — nova variável
// itemControleOrigemTela (gravada em abrirFichaItemControle()) faz
// "Voltar" respeitar a origem real (Home/Alertas/Ficha do Ativo).
//
// v1.6.0 — MODELOS DE ITEM DE CONTROLE POR TIPO DE ATIVO (pedido
// explícito): nova seção completa — abrirModelosControle()/
// fecharModelosControle()/salvarModeloControle()/
// renderizarModelosControle()/aoMudarTipoModeloControleForm() (mesmo
// padrão UX de Subtipos, mais campos). abrirFormControle() agora
// também carrega modelosCache e mostra pills "Usar modelo" filtradas
// pelo tipo_ativo do ativo em foco; nova aplicarModeloAoForm()
// pré-preenche o formulário de criação a partir do modelo escolhido.
//
// v1.5.1 — BUG FIX CRÍTICO (achado pelo usuário): confirmarTratarOcorrencia/
// confirmarReagendarOcorrencia/confirmarEstornarOcorrencia/
// excluirItemControleAtual nunca disparavam cofre:recarregar-eventos —
// só salvarItemControle/salvarEdicaoItem disparavam desde que o evento
// foi criado. Resultado: a Home ficava com estado.ocorrenciasAbertas
// congelado depois de qualquer uma dessas 4 ações, só um F5 resolvia.
// Cada função agora dispara o evento logo após confirmar a ação.
//
// v1.5.0 — DATA INÍCIO/FIM + GERAÇÃO RETROATIVA (pedido explícito):
// modais Criar/Editar item de controle ganharam campo "Data fim
// (opcional)" + seletor de direção (Início/Fim). Nova
// gerarOcorrenciasHorizonteRetroativo() — espelho de
// gerarOcorrenciasHorizonte() andando pra trás a partir da data fim em
// vez de pra frente a partir da data início. salvarItemControle()/
// salvarEdicaoItem() escolhem o gerador certo conforme direcao_alerta;
// a detecção de "mudou algo que impacta os alertas" (mudouFrequencia →
// renomeada mudouGeracaoAlertas) passou a incluir data_fim/
// direcao_alerta, não só frequência. Box "Dados do item" ganhou 3
// linhas novas (Data início/Data fim/Alertas gerados a partir de).
// Depende de migration cofre_itens_controle_data_fim_direcao_v1.
//
// v1.4.0 — GESTÃO DE SUBTIPOS DE ITEM DE CONTROLE (pedido explícito):
// nova seção completa — abrirSubtiposControle()/fecharSubtiposControle()/
// salvarSubtipoControle()/renderizarSubtiposControle() (lista agrupada
// por tipo, mesmo padrão UX de "Categorias de documento" em
// cofre-documentos.js). Ao salvar, atualiza subtiposCache na hora — um
// subtipo criado aqui já aparece no dropdown de "Novo item de controle"
// sem precisar recarregar a página.
//
// v1.3.0 — TELA DA FICHA DO ITEM DE CONTROLE REESCRITA (revisão DS,
// pedido explícito): título solto removido (só "< Voltar" + descrição);
// edição virou bottom-sheet Tipo B (abrirEditarItem/fecharEditarItem,
// substituindo o painel inline fic-editar-wrapper), com campos de
// frequência que antes só existiam na criação. NOVO — regenerar alertas
// ao editar: se a frequência mudar, pergunta (confirm()) se regenera as
// ocorrências FUTURAS em aberto ou mantém as existentes (nunca mexe em
// vencidas/concluídas). Boxes Ocorrência e Contatos redesenhados sem
// borda/fundo (padrão "itens a receber" do Imóvel); botão de Contatos
// virou pill de Mais ações (era CTA tracejado centralizado). Removida
// variável editandoItem (não precisa mais de estado inline).
//
// v1.2.2 — D-2 (revisão DS): badge de vencimento migrado pro formato
// oficial §14 — "chip ${chip.classe}" (2 ocorrências) virou
// "${chip.classe}" (classe já vem completa de chipVencimento(), sem
// prefixo). Sem mudança de comportamento.
//
// v1.2.1 — DS C-8: abrirAcoesControles() só fazia
// classList.toggle, sem girar a seta (DS §8.2 exige rotação 180°/0° +
// refrescarIcones()). Corpo canônico aplicado; depende do novo id
// fa-mais-acoes-controles-seta no HTML (cofre.html v1.7.0).
//
// v1.2.0 — GERAÇÃO AUTOMÁTICA DE 120 DIAS (pedido explícito, previsto
// desde a arquitetura original mas não implementado até agora): ao criar
// um item de controle, gerarOcorrenciasHorizonte() cria TODAS as
// ocorrências dentro dos próximos 120 dias (não só a 1ª), respeitando a
// frequência (dia/semana/mes/ano). Box de Ocorrências na ficha do item
// agora lista todas (antes só a mais recente). CONCLUSÃO DA MIGRAÇÃO v6:
// removida "Alertas vinculados" (formAlertaItemHtml/alternarFormAlertaItem/
// salvarAlertaItem, criarEvento — mortos, cofre_eventos removida; a
// própria ocorrência já é o alerta). Formulário de criar item de controle
// migrou de inline pra modal bottom-sheet (abrirFormControle/
// fecharFormControle agora usam abrirModal/fecharModal), acionado por
// "Mais ações" do box Controles (nova abrirAcoesControles()).
//
// v1.1.0 — MUDANÇA ESTRUTURAL (pedido explícito): clicar num item de
// controle abre uma TELA PRÓPRIA (data-screen="ficha-item-controle"), não
// mais um card expansível dentro da ficha do ativo. Nessa tela dá pra
// ver/editar/excluir o item, tratar/reagendar/estornar a ocorrência, e ver
// Alertas e Contatos vinculados A ESTE ITEM (não mais ao ativo direto —
// ver migration cofre_contatos_e_eventos_vinculo_item_controle_v4). O box
// "Controles" na ficha do ativo virou uma lista-resumo clicável.
//
// v1.0.0 — módulo original (Fase 1 núcleo): aba "Controles" com card
// expansível de tratar/reagendar/estornar. Ver HANDOFF para o que ainda
// não está implementado (geração automática de ocorrências recorrentes,
// Central de Alertas consolidada).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/cofre-documentos.js`

//
// v2.45.0 (28/11/2026, sessão 20261128-2052-comprovante-divisao, demanda 955d2336; pedido do Nicola 28/11 17:51, plano aprovado 20:52) —
// COMPROVANTE VIRA RECEBIMENTO: quando a leitura parece um comprovante de PIX/transferência, a tela "Leitura concluída" ganha
// "Lançar como recebimento". Ele manda o mesmo arquivo para o Financeiro (processarExtratoViaIA com tipo 'comprovante', a mesma
// leitura do robô): concilia o recebimento esperado, sugere divisão em meses ou deixa a linha em "Para você decidir". O documento
// continua indo para o Cofre pelo "Conferir e salvar", como hoje. Versão anterior: 2.44.0.
// --------------------------------------------------------------------------
// Versões anteriores (v2.44.0 … v2.44.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v2.44.0 (25/11/2026, sessão 20261125-2250-doc-atualiza-1-etapa, demanda 25856a66; pedido do Nicola 22:46 "sem 2 etapas") —
// "Atualizar um contrato que já existe" mostra as caixas No cadastro × No documento na própria tela de confirmação (comparação
// pelo contratos.js 1.80.0, modo 'comparar'); "Salvar" guarda o documento e grava no contrato só o que está marcado (modo
// 'aplicar'), sem abrir o formulário depois. Troca de locatário em contrato ativo pergunta ali mesmo: correção ou inquilino novo.
// --------------------------------------------------------------------------
// Versões anteriores (v2.43.0 … v2.43.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.43.0.
//
// v2.43.0 (25/11/2026, sessão 20261125-2225-doc-atualiza-contrato, demanda 25856a66; plano de 25/11 22:20, de acordo do Nicola
// 22:25) — contrato de locação lido pela IA ganha a 3ª opção "Atualizar um contrato que já existe", com a lista dos contratos
// (primeiro os do ativo escolhido). Ao salvar, o documento vai para o Cofre como sempre e abre a comparação "No cadastro × No
// documento" do contratos.js 1.79.0 (abrirNovoContratoDoDocumento com contratoId, a mesma ponte do index). Como em "Criar o
// contrato", o documento não gera item de vencimento próprio. Versão anterior: 2.42.0.
// --------------------------------------------------------------------------
// Versões anteriores (v2.42.0 … v2.42.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v2.42.0 (24/11/2026, sessão 20261124-0916-seguros, demanda 6fbdad60; teste do Nicola 23:15) — (a) abrirUploadCotacaoSeguro():
// a cotação subida pelo comparativo é lida já como "Cotação de seguro" (classificação forçada), não como apólice; (b) campo LISTA
// (coberturas, assistências, formas de pagamento) aparece como resumo ("8 itens: …") e é gravado como veio da leitura — antes
// virava "[object Object]" no formulário e na gravação; (c) leitura: o aviso "Mantenha o app aberto" em vermelho, o tempo em
// m:ss a partir de 1 minuto e, passados 2 minutos, "está demorando mais que o normal". Versão anterior: 2.41.0
// --------------------------------------------------------------------------
// Versões anteriores (v2.41.0 … v2.41.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.40.0 · 09/11/2026
//
// v2.40.0 (09/11/2026, sessão 20261109-0917-doc-agenda-nome, demanda 16996755; pedido do Nicola 09/11 09:17) — VER O DOCUMENTO
// NO APP: a ficha do documento mostra a miniatura da imagem e, para PDF, "Ver o documento"; tocar abre o visualizador em tela
// cheia (imagem com zoom do aparelho; PDF página a página pelo pdf.js de bibliotecas.js), com Baixar e Fechar. Vale em todo
// lugar que abre a ficha (Cofre, Anexos do ativo, contrato, item). Outros formatos continuam só com Baixar.
// --------------------------------------------------------------------------
// Versões anteriores (v2.39.1 … v2.39.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.39.1 · 06/11/2026
//
// v2.39.1 (06/11/2026, sessão 20261106-0859-hotfix-confira, demanda 2f81d543) — CORREÇÃO: "Conferir e salvar" não abria
// a conferência quando o tipo lido não gera controle (ex.: Matrícula). aplicarSubtipoUpload usava `vencido`, variável que
// só existe em atualizarDisponibilidadeControleUpload; com gera_controle=false o ReferenceError parava o fluxo depois de
// fechar o painel, e nada era gravado. Passa a ler o vencido do próprio motor (m.vencimento?.vencido).
// --------------------------------------------------------------------------
// Versões anteriores (v2.39.0 … v2.39.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.39.0 · 23/10/2026
//
// v2.39.0 (23/10/2026, sessão 20261023-0915-computador-c6, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §11, de acordo do Nicola 23/10 08:51) — C6 · escala de letras: 18 tamanhos de letra escritos em número (font-size:13px etc.) trocados pelos da escala (--fs-mini 11 · --fs-sec 12,5 · --fs-corpo 14 · --fs-titulo 17; 16 px fica, por causa do zoom do iPhone em campo, e 18 px ou mais também — herói e números grandes). Nada muda de lugar; só o tamanho passa a ser o mesmo em todas as telas.
// --------------------------------------------------------------------------
// Versões anteriores (v2.38.0 … v2.38.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.38.0 · 15/10/2026
//
// v2.38.0 (15/10/2026, sessão 20261015-0816-convite, demanda c59f09c5; FICHA_CONVITE_ANIVERSARIO_RAIZ v1.3.0, de acordo do
// Nicola 15/10 08:16) — convite de festa: cada pessoa sugerida mostra a razão ("7 anos em 06/11", "quem enviou o convite");
// o controle do tipo "Eventos e viagens" usa a data da festa como início e fim, sem campo "Início" na tela.
// --------------------------------------------------------------------------
// Versões anteriores (v2.37.0 … v2.37.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.37.0 · 14/10/2026
//
// v2.37.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v2.36.0 … v2.36.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.36.0 · 14/10/2026
//
// v2.36.0 (14/10/2026, sessão 20261014-0830-upload-rapido, demanda 7b0d407b; "De acordo" do Nicola 14/10 08:24) —
// "Confira o documento" mais curto. (a) Confirmação rápida: documento de pessoa lido com confiança, titular forte,
// vencimento impresso e controle permitido vira um cartão (titular, número, emissão → validade, aviso) e o botão
// "Confirmar e controlar"; "Editar detalhes" abre o formulário completo, e qualquer dúvida da leitura cai nele.
// (b) Cada data uma vez só: o campo do tipo que repete "Data do documento", "Vence em" ou a vigência fica escondido
// e é regravado no salvar; o "Início" do controle some quando o controle é de documento.
// --------------------------------------------------------------------------
// Versões anteriores (v2.35.0 … v2.35.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.35.0 · 09/10/2026
//
// v2.35.0 (UX F2.3b, demanda fcd3008d, sessão 20261003-1707-ux-base; plano F2.3 aprovado pelo Nicola 09/10 20:52 ("Estou de acordo com f2.3 e opcao a")) —
// busca universal do Hoje: buscarDocumentosTexto(termo) devolve os documentos com o mesmo critério do
// "Buscar no Cofre" (nome e descrição), já no formato de linha do resultado. No app, o "Buscar no Cofre"
// passa a ser a busca universal; o popup fica só para o cofre.html avulso.
// --------------------------------------------------------------------------
// Versões anteriores (v2.34.0 … v2.34.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.34.0 · 08/10/2026
//
// v2.34.0 (UX F2.7c-3, demanda b8602a3a, sessão 20261003-1707-ux-base; "De acordo" do Nicola 08/10 14:04) —
// Documentos arquivados no app vira Sheet por cima da tela atual: linha com ⋮ (Restaurar · Vincular ·
// Excluir de vez, este vermelho e por último). O modal antigo fica só para o cofre.html avulso.
// --------------------------------------------------------------------------
// Versões anteriores (v2.33.0 … v2.33.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.33.0 · 08/10/2026
//
// v2.33.0 (UX F2.7b, demanda b8602a3a, sessão 20261003-1707-ux-base; plano F2.7 aprovado pelo Nicola 07/10 20:05; achado do teste da F2.7a em 08/10 08:12) — vazio de "Documentos
// da empresa" diz o que se ganha e como começar (vazio dentro de card, REGRAS §0.7).
// --------------------------------------------------------------------------
// Versões anteriores (v2.32.0 … v2.32.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.32.0 · 07/10/2026
//
// v2.32.0 (catálogo único, demanda 2923ff4d, sessão 20261007-2005-catalogo-fim; "Pode fazer 3 e 4" do Nicola
// 07/10 20:02) — "Criar o ativo a partir deste documento" deixa de usar o campo antigo
// cofre_controle_subtipos.tipo_ativo_aplicavel e o mapa fixo TIPO_ATIVO_SUGERIDO (que ainda tinha os nomes
// de categoria anteriores à fatia B — vida_protecao, imovel, terreno, animal, veiculo_blindado — e por isso
// criaria o ativo com um tipo que o banco recusa). O tipo vem agora da mesma regra do resto do app: as
// categorias de ativo ligadas ao subtipo em cofre_subtipo_aplicabilidade; se houver mais de uma, vale a
// sugestão da IA quando for uma delas; sem decisão segura, o botão não aparece. Nome e dados do ativo
// sugeridos passam a reconhecer vida, imovel_predial e imovel_territorial.
// --------------------------------------------------------------------------
// Versões anteriores (v2.31.1 … v2.31.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.31.2 · 07/10/2026
//
// v2.31.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v2.31.0 … v2.31.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.31.0 · 07/10/2026
//
// v2.31.0 (demanda 6a4c8ef0, fatia D3b; sessão 20261007-0802-d3-bot; "De acordo" do Nicola 07/10 08:02) —
// leitura vinda do WhatsApp: o link app/#/leitura/<id> (index) dispara cofre:retomar-leitura com
// origem 'bot'; o sheet abre como "Leitura do WhatsApp" (sem "terminou enquanto o app estava fora") e
// segue para o "Confira o que a IA leu" (ativo, vencimentos, "Criar o contrato"). Ao salvar, a leitura
// guardada é apagada, como na retomada do app.
// --------------------------------------------------------------------------
// Versões anteriores (v2.30.0 … v2.30.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.30.0 · 07/10/2026
//
// v2.30.0 (demanda 6a1210a0, sessão 20261007-0226-leitura-tempo; pedido do Nicola 07/10 02:26: "levou
// mais tempo, ajuste a expectativa") — tempos medidos no leitor em 07/10: documento simples 10–20 s;
// contrato de locação 66 s (modelo maior + revisão). A tela passa a dizer "de 20 s a 1 min"; passado
// 1 min, "Documento longo: ainda lendo, pode levar até 2 min". O limite antes de "Interrompida" sobe de
// 90 s para 150 s (contrato de 1 min não chega perto). A barra anda numa escala de ~75 s.
// --------------------------------------------------------------------------
// Versões anteriores (v2.29.0 … v2.29.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.29.0 · 07/10/2026
//
// v2.29.0 (demanda 6a1210a0, sessão 20261007-0207-ia-falha; "Pode fazer sim" do Nicola 07/10 02:07) —
// resultado da leitura que não engana:
//   (a) "Lido como Não classificado" (tipo "outro" ou sem tipo) deixa de ser um "Pronto" verde: vira
//       "Não reconheci o tipo deste documento", com "Conferir e classificar" (abre o Confira, onde se
//       escolhe o Tipo de documento e se pode Reler), outra foto, equipe Raiz (configuração) e cancelar.
//   (b) Leitor fora do ar (cofre-extrair-documento 1.12 devolve falha_ia): "A leitura com IA está fora do
//       ar agora", com Ler de novo (sem reenviar), Preencher eu mesmo e Cancelar.
//   (c) O "Pronto" explica a próxima tela: conferir os dados, ajustar o tipo se precisar e salvar.
// --------------------------------------------------------------------------
// Versões anteriores (v2.28.0 … v2.28.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.28.0 · 07/10/2026
//
// v2.28.0 (demanda 9ddb9f34, fatia U1b + U2, sessão 20261007-0129-upload-ia-b; "De acordo" do Nicola
// 07/10 01:29, protótipo PROTOTIPO_LEITURA_IA_RAIZ v1.1.0) —
//   (a) "Enviar documento" vira Sheet de ações do app (REGRAS §2): Fotografar e ler com IA · Escolher
//       arquivo e ler com IA · Só guardar o arquivo (IA no topo; sem IA no plano, cadeado com motivo).
//       Sai a caixinha "Ler com IA". Leitura e resultado no mesmo sheet, TRAVADO (rzSheetTravar do
//       index 1.312.0: sem X, sem arrastar, toque fora e voltar não fecham). No cofre.html avulso
//       (sem Sheet), o modal de sempre.
//   (b) Durante a leitura, sair/recarregar pede confirmação do navegador (beforeunload).
//   (c) U2 — antes de chamar a IA, o app anota no aparelho a leitura em andamento (chave do Sair,
//       raiz_d_<empresa>_<pessoa>_leitura_pendente: ids, nome do arquivo e vínculo) e manda
//       leitura_id ao leitor (cofre-extrair-documento 1.11 guarda o resultado). Se o app for
//       recarregado ou fechado no meio, o index oferece retomar ao reabrir; o evento
//       cofre:retomar-leitura reconstrói o envio com o arquivo já enviado e mostra o resultado
//       guardado (ou lê de novo, se não terminou). Salvar, cancelar, descartar ou "outra foto"
//       apagam a anotação e o resultado guardado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v2.27.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.27.0 · 07/10/2026
//
// v2.27.0 (demanda 9ddb9f34, sessão 20261007-0059-upload-ia; fatia U1 aprovada pelo Nicola 07/10 00:59,
// protótipo PROTOTIPO_LEITURA_IA_RAIZ v1.0.0) — leitura com IA com tela travada e resultado na tela:
//   (a) Do arquivo escolhido até o resultado, o sheet de envio não fecha: sem ✕, o fundo não fecha e
//       os sheets de envio e do "Confira" passam a viver no <body> (o voltar do celular e a troca de
//       aba não os escondem mais). O fundo do "Confira" também deixa de fechar (só Salvar/Cancelar):
//       fechar por ali deixava o arquivo solto no Storage.
//   (b) Passos visíveis (Conferindo · Enviando · Lendo com IA · Preparando a conferência), tempo
//       correndo, aviso para manter o app aberto e tela acesa (Wake Lock, quando o aparelho tem).
//   (c) Resultado sempre na tela, sem toast: Pronto (tipo lido, segurança, tempo; "Conferir e
//       salvar"), Não deu para ler (motivo; Preencher eu mesmo · Outra foto · Pedir para a equipe na
//       configuração inicial · Cancelar o envio), Interrompida (conexão caiu ou mais de 90 s; Ler de
//       novo sem reenviar o arquivo) e Envio não concluído. Resposta que chega depois dos 90 s vira
//       Pronto sozinha. Cancelar remove o arquivo do Storage.
//   (d) "Reler como" trava o "Confira" durante a releitura e mostra o resultado na própria tela.
//
// Versão anterior: 2.26.0 · 06/10/2026
//
// v2.26.0 (frente D, fatia D2 — demandas 860233ca e be7cdd7c; sessão 20261006-2348-setup-d2; "Estou de
// acordo" do Nicola 06/10 23:48, plano PLANO_INDICADORES_E_SETUP_DOCUMENTOS v1.1.0) — o leitor do Cofre
// passa a servir também a configuração inicial (js/configuracao-inicial.js):
//   (a) abrirUploadConfiguracao(tipo, aoTerminar): o mesmo picker/"Confira", marcado com o tipo que a
//       pessoa disse que ia mandar. Salvar, descartar ou cancelar devolvem o controle à tela da
//       configuração. Depois de salvar, o documento é ligado ao serviço "Configuração inicial"
//       (fn_configuracao_inicial_documento) — é o que alimenta o "esperado × lido" do Gestão.
//   (b) Leitura fraca na configuração (sem tipo, "outro", leitura que falhou ou confiança < 75%):
//       bloco no topo do "Confira" com Tentar outra foto · Pedir para a equipe Raiz · Descartar com
//       motivo. Pedir para a equipe abre chamado (fn_suporte_ticket_documento_abrir; sem leitura,
//       fn_demanda_criar de suporte + vínculo do documento). Descartar grava a leitura como rejeitada e
//       o motivo (fn_cofre_extracao_descartar); o arquivo sai do Storage e o documento fica excluído.
//       Lista de ativos vai sempre para a equipe Raiz cadastrar.
//   (c) be7cdd7c — contrato de locação lido (em QUALQUER envio): o "Confira" pergunta "Criar o
//       contrato" ou "Só guardar no ativo". Criar salva o documento sem item de controle próprio e abre
//       o formulário de contrato preenchido (contratos.js, abrirNovoContratoDoDocumento); quando o
//       contrato é salvo, o documento é anexado a ele (evento cofre:vincular-documento).
//   (d) Documento de pessoa (RG/CIN, CNH, passaporte…) já vem com "Restrito" marcado; o banco força o
//       mesmo (gatilho trg_cofre_documento_restrito_pessoa), em qualquer canal.
//
// Versão anterior: 2.25.0 · 04/10/2026
//
// v2.25.0 (catálogo único 2b-3c, demanda 2923ff4d, sessão 20261004-1815-catalogo-2b3c; plano 2b-3 aprovado pelo Nicola 04/10) —
// o documento passa a mostrar o caminho da árvore. cofre_categorias virou a lista de 15 ESPÉCIES
// (migration catalogo_tipos_categorias_v5); o nó (tipo › subtipo) vem do tipo de documento e o
// contexto vem do vínculo. (a) "Confira": linha de chips #uc-caminho — vínculo · tipo de ativo ·
// tipo › subtipo · espécie — atualizada ao trocar tipo, espécie ou vínculo; o select de espécie
// deixa os grupos por bem (imóvel/veículo/...) e lista as espécies na ordem do catálogo.
// (b) Ficha: chips #fd-caminho com tipo · subtipo · espécie no lugar do nome solto da categoria.
// (c) Sheet "Categorizar" vira "Espécie do documento". Sem style inline no código novo (REGRAS §17).
//
// Versão anterior: 2.24.0 · 04/10/2026
//
// v2.24.0 (UX F1.4a, demanda c71f617c, sessão 20261003-1707-ux-base; aprovada pelo Nicola 04/10 15:46) —
// esqueleto no lugar de "Carregando..." na lista de documentos arquivados.
//
// Versão anterior: 2.23.0 · 04/10/2026
//
// v2.23.0 (F0.2b do PLANO_UX, demanda 9e4aca28, sessão 20261003-1707-ux-base; UXR-29/30) — zero diálogo nativo: 4 confirm() viram perguntar() do cofre-ui.
// Tirar documento da empresa (desvincular) não pergunta mais e ganha "Desfazer".
//
// Versão anterior: 2.22.0 · 03/10/2026
//
// v2.22.0 (F0.3, demanda 29bed5eb, sessão 20261003-1707-ux-base, "de acordo" do Nicola 03/10 23:57) — texto interno sai da tela: o aviso de documento vencido deixa de citar
// a decisão de projeto "(D10)".
//
// Versão anterior: 2.21.0 · 22/09/2026
//
// v2.21.0 (22/09/2026 — Fase 1 do wrapper de escrita, rollout Cofre de
// Documentos/Controles — pedido do Nicola 22/09/2026). Este é o módulo de
// maior volume de escrita do rollout (upload, categorização, editar nome,
// excluir, vincular/excluir arquivado). Adota emitirEscrita() (js/raiz-
// eventos.js, piloto em cofre-ativos.js v1.59.0/salvarEdicaoAtivo) em TODO
// ponto de escrita de documento já existente, sempre ao lado do
// window.dispatchEvent('cofre:recarregar-documentos') que já havia — nenhum
// evento antigo saiu, este é adicional, pra fora do Cofre:
//   salvarUpload/salvarConfirmacaoUpload  → emitirEscrita('documento', { id, acao: 'criar' })
//   editarNomeDocumentoAtual              → emitirEscrita('documento', { id, acao: 'editar-nome' })
//   categorizarDocumentoAtual             → emitirEscrita('documento', { id, acao: 'categorizar' })
//   excluirDocumentoAtual                 → emitirEscrita('documento', { id, acao: 'excluir' })
//   vincularDocumentoArquivado            → emitirEscrita('documento', { id, acao: 'vincular' })
//   excluirDocumentoArquivadoDeVez        → emitirEscrita('documento', { id, acao: 'excluir-definitivo' })
//   salvarCategoria                       → emitirEscrita('config-documento', { acao: 'criar-categoria' })
//     (achado ao ler: isto grava uma CATEGORIA do catálogo/configuração —
//     api.criarCategoria — não a categorização de um documento específico;
//     por isso entidade separada 'config-documento', não 'documento'.)
// BUG DE OBJETO LOCAL DESATUALIZADO (mesma classe do achado em
// cofre-ativos.js v1.61.0) — PROCURADO E NÃO ENCONTRADO aqui:
// editarNomeDocumentoAtual()/categorizarDocumentoAtual() já faziam
// `d.nome_exibicao = nome`/`d.categoria_id = c.id` no objeto local (mesma
// referência de estado.documentos) ANTES desta rodada — já sincronizavam
// na hora, sem esperar o recarregamento assíncrono. Nenhum fix de bug
// necessário neste arquivo.
// LISTENER NOVO (module-level, guarda por window.__rzListenerEscritaDocumentoLigado
// — mesmo padrão do piloto em index.html): escuta aoEscrever('documento', ...)
// logo depois do listener já existente de 'cofre:recarregar-documentos' (ver
// abaixo) — não há um único "ponto de montagem" da tela de Documentos (Home/
// lista/ficha variam conforme a navegação do Cofre, cofre-navegacao.js), então
// o alvo escolhido foi o mesmo já coberto por aquele listener antigo (box
// "Documentos da empresa", fora da árvore de telas do Cofre) + a Ficha do
// Documento (#modal-ficha-doc), se estiver aberta com o MESMO id que escreveu
// — reabre via abrirFichaDocumento(docAtualId), com guarda de modal visível
// pra não REABRIR uma ficha que a pessoa já fechou.
// FORA DO ESCOPO desta rodada (achado ao ler, mas não tocado — ficam pra uma
// rodada dedicada futura, pra não expandir o escopo pedido): anexarArquivoEntidade()
// (anexo programático, ex.: reajuste contratual) e confirmarVincularAgora()
// (fluxo "Vincular agora" de documento em triagem) também escrevem documento/
// vínculo mas não estavam na lista desta entrega.
//
// v2.19.0 — 2 achados do Nicola:
//   (1) "o menu de editar o nome do arquivo está ficando sob a tela do
//   anexo" — editarNomeDocumentoAtual() (v2.18.0, abaixo) abre por
//   abrirSheetForm/#rz-veil (z-index:90, index.html); a Ficha do Documento
//   (#modal-ficha-doc) é um .modal-overlay (z-index:96) — o sheet nascia
//   ATRÁS do modal ainda aberto. Corrigido subindo #rz-veil pra z-index:97
//   (index.html) — acima de qualquer .modal-overlay, sem mexer nos outros
//   overlays (spinner/toast/confirmação, 200-500, continuam por cima do
//   sheet, como já eram).
//   (2) mesma classe de bug do chip "Controles" da Faria Lima (ver
//   cofre-controles.js v1.29.0) achada aqui: fraseVencimento()/
//   corFraseVencimento() (usadas por alertaCardHtml(), tela de Alertas —
//   #alertas-lista) ainda no padrão antigo — "Falta(m) X dia(s)!"/"Venceu
//   há X dia(s)!" (verboso) e âmbar pra qualquer prazo de 0 a 30 dias,
//   nunca alinhado com o padrão "há/em xx d" já unificado em
//   linhaAlertaHtml (index.html)/ativoCardHtml (cofre-ativos.js) desde a
//   rodada 4. Reescritas: só dias<0 é vermelho (vencido) e dias===0 é
//   âmbar (vence hoje); qualquer prazo positivo vira "Em Xd" azul, sem
//   teto de 30 dias.
//
// v2.18.0 (pedido explícito, 18/09/2026: "Nos detalhes do arquivo deve ser
// possivel editar o nome. Tanto nos anexos de contrato, quanto ativos, itens
// de controle e os demais") — editarNomeDocumentoAtual() nova: lapiseira ao
// lado do #fd-nome na Ficha do Documento abre o mesmo abrirSheetForm de
// sempre (1 campo "Nome de exibição *", mesma gramática .rz-f de
// alternarEditarAtivo/fa-editar-nome em cofre-ativos.js), valida
// não-vazio/≤200 chars, grava via api.atualizarDocumento() — já genérica,
// nenhuma função nova em cofre-api.js — e recarrega a ficha + as listas
// (cofre:recarregar-documentos). ACHADO DE ARQUITETURA (investigado antes de
// codar): abrirFichaDocumento()/#modal-ficha-doc é UM SÓ fluxo pros 3
// contextos que o Nicola citou (anexo de contrato, de ativo, de item de
// controle — todos abrem a mesma ficha por aqui), então isto já cobre os 3
// de uma vez. O MARKUP do modal, porém, está duplicado em 2 lugares
// (cofre.html e js/ativos/ativos-markup.js, mesmos ids) — o botão novo
// entrou nos dois (ver changelog de cada um).
//
// v2.17.0 — box "Documentos da empresa" na aba Minha Empresa do App (pedido
// explícito, mesmo relato do Nicola da v2.16.0: "no menu empresa do app,
// deve ter um box pra anexar documentos... com as mesmas funções de um
// documento de contrato ou de ativo" — escolheu o padrão "Box simples",
// igual ao do Item de Controle, via AskUserQuestion). Novo:
// documentosDaEmpresa()/renderizarDocumentosEmpresa()/
// carregarNovoDocumentoEmpresa()/excluirDocumentoDaEmpresa()/
// montarBoxDocumentosEmpresa() (export, chamado por
// dev_carregarDadosEmpresa() em index.html). Vínculo
// entidade_tipo='empresa'/entidade_id=null — o mesmo padrão já usado pelo
// "Vincular a › Empresa" do upload livre, nenhuma migration nova. Excluir
// só desvincula (api.removerVinculo), documento nunca é apagado de vez.
//
// ACHADO DE ARQUITETURA (investigado antes de codar, pra não montar em
// cima de DOM que não existe): tab-minha-empresa é montada por
// dev_carregarDadosEmpresa() em index.html, no MESMO nível de tab-ativos —
// cada aba carrega seu próprio módulo sob demanda, independente uma da
// outra (index.html/switchTab()). Isso quer dizer que a pessoa pode abrir
// "Minha empresa" sem nunca ter tocado em Ativos, e nesse caso o Cofre
// (nav.bootstrap(), cofre-app.js) nunca rodou: `estado.clienteId`/
// `estado.pessoa` continuam null, e a Ficha do Documento (fd-*, DOM só
// injetado pelo módulo Ativos) nem existe ainda. O box do Item de
// Controle (cofre-controles.js) nunca precisou lidar com isso porque só
// existe DENTRO da ficha do Cofre, depois do Cofre já ter dado boot.
// Por isso este box: (1) usa CLIENTE_ID_SUPABASE/pessoaIdLogada — globais
// do script clássico de index.html, não `estado` — mesmo padrão que
// contratos.js já usa (única outra aba de nível de App com box de
// documento); (2) abre o arquivo com URL assinada direto
// (api.gerarSignedUrl) em vez da Ficha do Documento; (3) escuta
// 'cofre:recarregar-documentos' com listener PRÓPRIO (checando se
// #me-documentos existe no DOM), em vez de depender do listener central
// de cofre-app.js (cujo dispatcher `[data-action]`/`telaAtual` também só
// existe depois do Cofre ter dado boot) — mesma solução, mesmo motivo, que
// contratos.js já usa pro card Anexos do Contrato.
//
// v2.16.0 — 2 achados reais do Nicola (relato + 3 prints do sheet de upload,
// 18/09/2026):
// (1) "lista grande e estranha" no seletor Tipo de documento (uc-tipo-doc) —
//     causa: montarSelectTipoDoc() e preencherSubtiposControleUpload()
//     filtravam "Deste tipo de ativo" pelo campo antigo e quase sempre vazio
//     cofre_controle_subtipos.tipo_ativo_aplicavel (texto livre, "lista
//     curta e antiga" — nota já existente no form de Subtipos do Gestão);
//     vazio era tratado como "serve pra qualquer ativo", então o filtro não
//     filtrava nada de fato. Os 2 agora usam a fonte real,
//     cofre_subtipo_aplicabilidade (mesma tabela da aba Aplicabilidade do
//     Gestão), via api.listarAplicabilidadeSubtipos() nova (cofre-api.js
//     v1.38.0) + helper subtipoAplicaAoTipoAtivo(). Efeito colateral
//     esperado: subtipo ainda sem nenhum vínculo cadastrado na aba
//     Aplicabilidade passa a cair em "Outros" (antes entrava errado em
//     "Deste tipo de ativo") — a lista tende a encolher e ficar correta à
//     medida que a aba Aplicabilidade for preenchida, não é regressão.
//     Escopo por tipo de ativo específico (escopo_tipo='codigo') continua
//     fora — são raros e exigiriam também o tipo_detalhe_id do ativo, que
//     este fluxo não carrega; registrado como pendência (ver ENTREGA).
// (2) "categoria › subtipo, qualquer item que escolho ele trava no outro" —
//     causa: aplicarPadroesCategoriaUpload(), quando nenhum subtipo estava
//     selecionado, delegava pra aplicarSubtipoUpload(primeira), que
//     recalcula uc-categoria a partir do subtipo/IA e SOBRESCREVE o select —
//     mesmo quando quem tinha acabado de mudar era a própria Categoria, à
//     mão. A categoria escolhida "voltava" sozinha pro valor anterior.
//     Corrigido: sem subtipo selecionado, só reaplica os padrões da
//     categoria atual — não mexe mais no valor do select.
//
// v2.15.0 — item 5 do mesmo relato do Nicola (v2.14.0, abaixo): "Vincular a"
// (upload livre e "Vincular agora" da ficha) mostrava "Imóvel" — nomenclatura
// legada, buscar por "Ativo controlado" já cobre imóvel — e não tinha
// "Contrato", que já é um vínculo válido no banco (cofre_documento_vinculos,
// vinculoPermiteControle() já reconhecia 'contrato') mas nunca teve busca de
// candidato na UI. aoMudarTipoVinculoUpload/aoMudarTipoVinculoAgora e
// buscarCandidatosUpload trocam 'imovel' por 'contrato' (busca por
// locatário, api.buscarCandidatosContrato — cofre-api.js v1.37.0);
// rotuloCandidatoVinculo() nova, fatora a montagem do texto do candidato
// (antes duplicada nos 2 fluxos). Acompanha ativos-markup.js v1.40.0 (troca
// das opções nos 2 <select>).
//
// v2.14.0 — 3 achados reais do Nicola (relato + prints, 17/09/2026), todos
// no fluxo de documentos:
// (1) "Controlar vencimento" ficava travado sem poder marcar mesmo depois
//     de vincular a um ativo/contrato. Causa: aplicarPadroesCategoriaUpload()
//     só recalculava o disabled do checkbox dentro do ramo "nenhum subtipo
//     selecionado ainda" (via aplicarSubtipoUpload) — no caso comum (IA já
//     classifica o tipo do documento antes do usuário escolher o vínculo),
//     esse ramo nunca era tocado e o disabled ficava congelado no estado de
//     quando o vínculo ainda era nulo/triagem. Lógica extraída pra
//     atualizarDisponibilidadeControleUpload() (nova), chamada dos dois
//     lugares agora.
// (2) Ficha de um documento já existente, aberta pela aba Ativos > Anexos
//     (sem passar antes pelo upload nem pela navegação do módulo Cofre —
//     os 2 únicos lugares que garantiam estado.categorias carregado):
//     mostrava "Sem categoria" mesmo em documento COM categoria salva no
//     banco (confirmado direto no banco — categoria_id correto,
//     estado.categorias é que estava vazio nessa tela). Mesma causa
//     quebrava o sheet "Categorizar" (abria sem nenhuma opção — parecia
//     "muito pequeno", na real é lista vazia). abrirFichaDocumento() e
//     categorizarDocumentoAtual() ganham o mesmo guard de carregamento que
//     o fluxo de upload já tinha (carregarApoioUpload()).
// (3) NÃO é bug de código, é gap de catálogo (achado, não corrigido aqui):
//     "Minuta" e "Matrícula" existem como CATEGORIA (cofre_categorias:
//     contrato.minuta, imovel.matricula — por isso aparecem no seletor
//     manual de categoria), mas não têm nenhum SUBTIPO em
//     cofre_controle_subtipos — o classificador de IA só escolhe entre
//     subtipos, nunca entre categorias direto, então esses 2 documentos
//     nunca saem de "Não classificado"/categoria "Outros" sozinhos. Ver
//     ENTREGA desta rodada, seção do catálogo.
//
// v2.13.0 — PLANO_IMPLEMENTACAO v1.0, etapa E14.4 ("A5"). O upload de
// documento com sugestão de contato por IA gravava direto em
// cofre_contatos_acionamento, ANTES do item de controle existir (então
// nunca vinculava por item_controle_id de verdade — achado ao mexer
// aqui). Agora: contato marcado vira parte (find-or-create por nome,
// api.encontrarOuCriarParte) na hora, e o vínculo com o item
// (partes_papeis) só é gravado DEPOIS que o item nasce, reordenado pra
// isso. acionarContatoAlerta não mudou uma linha — listarContatosPorItemControle
// trocou de fonte por baixo, ela só lê nome/whatsapp/email, que
// continuam existindo.
//
// v2.12.0 — BUG REAL (achado 10/09, versão só bumpada agora — tinha
// deixado passar): abrirDocumentosArquivados() usava window.abrirModal,
// que NUNCA existiu, e caía num aviso "Disponível só dentro do app
// principal". O abrirModal correto já estava importado no topo deste
// arquivo e é usado em outras 5 chamadas aqui mesmo — só esta fugia do
// padrão. Por isso a tela de Documentos arquivados nunca abria.
//
// v2.11.0 — Documentos arquivados (pendência do Nicola): tela nova
// (modal-documentos-arquivados, aberta pelo menu Conta › Cofre ›
// "Documentos arquivados") listando status='excluido' — Restaurar (volta
// pra ativo), Vincular agora (reaproveita o mesmo fluxo de "em triagem" da
// ficha do documento) e Excluir de vez (apaga do Storage + a linha, com
// guarda de confirmação; loga cofre.excluir_de_vez antes). BUG FIX: o card
// "N documento(s) pendente(s) de vínculo" da Visão Geral contava documentos
// arquivados na consulta (sem filtrar status), por isso o número nunca
// batia com a lista — corrigido em index.html (query com .eq('status',
// 'ativo')), não é código deste arquivo.
//
// v2.10.0 — A.10 (pedido do Nicola: "muitas vezes já aparece se o valor do
// documento foi parcelado — aproveite pra extrair a configuração correta").
// Bloco "Controlar vencimento" ganha Valor previsto/Parcelas/Dias entre
// parcelas (ativos-markup.js 1.26.0), sugeridos por sugerirValorParcelasIA()
// a partir dos campos já extraídos pela IA para o subtipo: valor total
// (campo "valor"/"premio_total"/"valor_financiado", nessa ordem), parcelas
// (campo "parcelas" quando >1) e o intervalo entre elas (calculado de
// "primeira_parcela"/"ultima_parcela" quando o subtipo os tem — ex.
// financiamento_veiculo; senão 30 dias, mesmo padrão do item manual). Tudo
// editável antes de salvar, como os demais campos do documento. Passa a
// gravar valor_previsto/parcelas/parcela_intervalo_dias no item —
// criarItemControleDeDocumento (cofre-controles.js) e criarItemControle
// (cofre-api.js) recebem os campos novos.
//
// v2.9.0 — "IA indisponível agora" sem motivo (Nicola, 10/09): o log da
// Edge Function mostrou 2 respostas 400 "storage_path inválido" sem
// nenhum erro real — sinal de estado.clienteId vazio no instante do
// upload (corrida de navegação). Guarda nova: processarArquivoUpload
// aborta ANTES de montar o caminho se a empresa não estiver carregada,
// com mensagem clara e "Tentar de novo" — em vez de subir com um caminho
// quebrado e falhar depois, muda, lá na IA. cofre-extrair-documento 1.7
// passou a logar o motivo quando isso acontece.
//
// Versão anterior: 2.8.0 · 10/09/2026
//
// v2.8.0 — 2 achados do teste da apólice (Nicola, 10/09):
//   - VALORES em "Dados do documento" sem formatação (321635): agora todo
//     campo tipo 'valor' aparece como "3.216,35" (pt-BR, 2 casas) num input
//     de texto com teclado decimal, e é convertido de volta pra número ao
//     salvar — aceita "3.216,35", "3216,35" e "3216.35". Vale pra qualquer
//     tipo/subtipo do catálogo (a formatação é pelo tipo do campo, não pelo
//     documento). O motor 1.3 também parou de mandar "321635".
//   - PARTES não viravam contatos: o motor 1.3 passa a derivar partes dos
//     campos (seguradora, corretor, segurado…) e aqui elas vêm marcadas por
//     padrão (papéis conhecidos), gravadas em cofre_contatos_acionamento.
//
// Versão anterior: 2.7.0 · 10/09/2026
//
// v2.7.0 (A.24) — PDF PROTEGIDO POR SENHA. Antes de subir, o app detecta
// (pdf.js) e pede a senha no próprio sheet; abre no celular e gera uma cópia
// sem senha só pra leitura da IA (sobe em tmp-ia/, apagada depois). O
// ORIGINAL protegido é o que fica no Cofre. A senha nunca sai do aparelho e
// não é gravada. Senha errada → pede de novo; "Enviar sem ler" guarda o
// original sem IA. cofre-imagem.js 1.1.0 faz a parte de PDF.
//
// Versão anterior: 2.6.0 · 10/09/2026
//
// v2.6.0 — 2 achados do Nicola (10/09):
//   - "Tirar outra foto" abria a CÂMERA mesmo quando o arquivo tinha vindo
//     do seletor de arquivos. Agora o gate lembra a origem: vindo de
//     Arquivo, o botão vira "Escolher outro arquivo" e reabre o seletor.
//   - "Failed to fetch" no upload de PDF pelo Android: tratado em
//     cofre-api 1.20.0 (arquivo lido pra memória antes de subir, mime por
//     extensão, 1 retry); aqui a mensagem ficou em português e o quality
//     gate/hash reaproveitam a mesma leitura.
//
// Versão anterior: 2.5.0 · 10/09/2026
//
// v2.5.0 — 3 ajustes finos do teste do Nicola (10/09):
//   - "Enviar assim mesmo" no quality gate vira botão secundário, no mesmo
//     padrão de "Tirar outra foto" (era um link sublinhado miúdo);
//   - criar ativo a partir do documento passa a permitir "Controlar
//     vencimento" na MESMA confirmação: o ativo nasce ao salvar, e o item de
//     controle nasce em seguida, vinculado a ele — tudo num toque;
//   - o erro "cofre_itens_controle_tipo_check" ao controlar uma CNH era do
//     banco (CHECK sem 'documento') — unificada por migration.
//
// Versão anterior: 2.4.0 · 10/09/2026
//
// v2.4.0 — LEITURA QUE FALHA NÃO PODE PARECER "documento não reconhecido"
// (teste do Nicola: CRLV e CNH classificados certo, tela toda vazia em
// "Não classificado"). Quando o motor classifica mas a extração falha, ele
// devolve subtipo_codigo='outro' com o nome do tipo real. Agora o app:
//   - detecta esse caso (classificacao.codigo real × subtipo_codigo 'outro'),
//     pré-seleciona o TIPO CLASSIFICADO no select e mostra um aviso vermelho
//     "a IA reconheceu <tipo> mas não conseguiu ler os campos — toque em Reler";
//   - não deixa criar ativo a partir de um documento sem nenhum campo lido.
// A causa raiz estava na Edge Function (motor_documental 1.1: `temperature`
// recusado pelo Sonnet 5 derrubava toda extração).
//
// Versão anterior: 2.3.1 · 10/09/2026
//
// v2.3.1 — REGRESSÃO GRAVE (achado do Nicola: "antes, 1.149 apareciam, e agora
// pararam"): o import estático de cofre-imagem.js (v2.2.0) derrubava o módulo
// de Ativos inteiro quando esse arquivo não estava publicado — e ele não
// estava, porque faltava a linha dele no $Manifesto do Deploy_Raiz.ps1. Um
// recurso opcional (quality gate da foto) não pode quebrar a tela principal:
// virou import dinâmico com degradação silenciosa. Diagnóstico anterior
// ("empresa errada") estava errado — as correções de ativos-boot 1.3.0 e
// cofre-navegacao 1.7.0 ficam de pé por serem corretas em si, mas NÃO eram
// a causa desta falha.
//
// Versão anterior: 2.3.0 · 09/09/2026
//
// v2.3.0 — DOCUMENTO EM TRIAGEM VOLTOU A TER FLUXO (achado do Nicola):
// o card "N documentos em triagem" da Visão Geral chamava só
// switchTab('tab-ativos') e caía numa tela em branco, e a tela de Alertas
// não listava esses documentos. Agora:
//   - listarDocumentosEmTriagem() — fonte única (documento sem vínculo),
//     usada pela Visão Geral, pela tela de Alertas e pela Home do Cofre;
//   - abrirDocumentoEmTriagem(id) — ponte App→Cofre no mesmo padrão de
//     abrirItemControleComOrigemAlertas (cofre-controles 1.9.0): garante os
//     dados carregados, abre a ficha do documento e já deixa o "Vincular
//     agora" aberto, que é a ação que resolve a pendência;
//   - abrirTriagemDocumentos() — quando há mais de um, abre a lista em
//     Ativos › Documentos filtrada por "Em triagem" em vez de tela vazia.
// Nenhuma regra nova: reaproveita classificarStatusVinculo e o formulário
// "Vincular agora" que já existiam.
//
// Versão anterior: 2.2.0 · 09/09/2026
//
// v2.2.0 (ajuste de arquitetura de 09/09, itens 2, 3 e 12 + criar ativo):
//   - QUALITY GATE antes de qualquer chamada de IA (cofre-imagem.js 1.0.0):
//     foto desfocada, escura, com reflexo, cortada ou pequena demais NÃO sobe
//     e NÃO gasta IA — mensagem pronta + botão "Tirar outra foto". Avisos
//     (não bloqueiam) aparecem na tela de confirmação.
//   - PRÉ-PROCESSAMENTO leve: recorte da área do documento, orientação e
//     contraste suave. O ORIGINAL é o que vai pro Cofre; a versão tratada é
//     enviada só pra leitura (sobe em <cliente>/tmp-ia/ e é apagada depois).
//   - CRIAR ATIVO NO UPLOAD: quando o documento não casa com nenhum ativo
//     (ou não há vínculo), a confirmação oferece "Criar <tipo> a partir deste
//     documento" — nome, tipo e campos (placa, RENAVAM, chassi, CPF…) vêm do
//     que a IA leu, pelo mesmo caminho de cofre-ativos.salvarAtivo.
//   - Métricas de qualidade e tratamento gravadas na auditoria (item 12).
// A decisão sobre OCR externo (Document AI) segue EM ABERTO — nada aqui
// depende dela; este passo é o que dá pra fazer sem custo e sem vendor.
//
// Versão anterior: 2.1.0 · 09/09/2026
//
// v2.1.0 (Motor Documental fase 3, D1–D11) — a confirmação passa a falar a
// língua do motor (cofre-extrair-documento 1.6 / extracao 1.7):
//   - chamada leva tipo_ativo + ativo_id (1 chamada quando o ativo restringe;
//     titular divergente detectado); `resultado.motor` é a fonte quando existe
//   - select "Tipo de documento" (catálogo global): com IA vem preenchido e
//     "Reler" reclassifica (classificacao_forcada); sem IA é ele que manda —
//     categoria, manter arquivo, controle e campos vêm do tipo
//   - bloco "Dados do documento": campos do tipo, editáveis, com evidência e
//     marca "confira" (confiança < 0,75 ou validação falhou); gravados em
//     cofre_documentos.dados_estruturados
//   - avisos: vencido (D10: NÃO cria controle, pergunta se sobe mesmo assim),
//     titular divergente, validações que falharam, orçamento ≠ apólice
//   - "Vence em" único: alimenta validade_em e data_fim do item (espelho);
//     "calculada — confira" quando derivada por regra
//   - salvar: auditoria pela RPC nova (registrarExtracaoMotor), vencido_no_
//     upload, subtipo_codigo, e identificadores fortes gravados no ativo
//     (CPF na Vida; placa/RENAVAM/chassi no veículo) pro próximo casar
//   - contatos sugeridos agora vêm de motor.partes (papel)
// Categorias/subtipos são globais (D1): listarCategorias segue por cliente
// só pra retrocompatibilidade de linhas antigas; o select usa o gabarito.
//
// Versão anterior: 2.0.0 · 09/09/2026
//
// v2.0.0 (A.12/A.13 — PROPOSTA_UPLOAD_INTELIGENTE_CATEGORIAS v1.0 §5) — FLUXO
// DE UPLOAD INVERTIDO. Antes: formulário completo → salvar → IA analisa em
// segundo plano → modal de sugestões. Agora: caixa mínima (Câmera · Arquivo ·
// "Ler com IA") → arquivo sobe pro Storage → cofre-extrair-documento 1.5 em
// modo pré-insert → UMA tela de confirmação (#modal-confirmar-upload) já
// preenchida: tipo, resumo, nome sugerido, categoria › subcategoria casada por
// `codigo` do gabarito global, datas/vigência, vínculo com candidatos reais,
// contatos, "Manter arquivo no Cofre" e "Controlar vencimento" (bloco do item
// de controle com antecedência/reforço/recorrência do subtipo). Salvar grava
// documento → vínculo → auditoria (fn_cofre_registrar_extracao, já com
// status_revisao/revisado_por) → contatos → item de controle (via
// cofre-controles.criarItemControleDeDocumento, import dinâmico) → descarte
// do arquivo quando a categoria é "só dados" (arquivo_mantido=false,
// log cofre.documento_descartado). Cancelar apaga o arquivo do Storage. Sem
// IA = mesma tela, vazia, com os padrões da categoria. SAÍRAM:
// analisarAposUpload/montarModalSugestoesIA/ignorarSugestoesIA/
// aplicarSugestoesIA e o flag pularAnaliseIAProximoUpload. Ficha do
// documento: "Só dados" quando o arquivo não foi mantido (sem Baixar).
// Padrões lidos de cofre_categorias (gabarito) e cofre_controle_subtipos
// (migration a12_a13_categorias_gabarito_padroes_subtipos_v1).
//
// Versão anterior: 1.9.1 · 06/09/2026
//
// v1.9.1 — constante VERSAO sincronizada com o header (estava presa em uma
// versão anterior desde o bump do header; ⚙️ › Versões lia a constante e
// acusava "cache segurou" sem haver cache). gerar_versoes.py v1.3 agora
// trava a entrega se header ≠ VERSAO.
//
// Versão anterior: 1.9.0 · 06/09/2026
//
// v1.9.0 — anexarArquivoEntidade(): anexo programático (reajuste contratual).
//
// v1.8.1 — cofre.baixar → cofre.download (rename no catálogo, 05/09); upload
// restrito passa a depender de podeUsar('cofre.ver_restrito') em vez de
// ['master','admin'] chumbado (porta única do app).
//
// v1.8.0 — abrirUploadContextualComFlag(tipo, id, nome, comIA): versão
// genérica do par ComIA/SemIA de Ativos, pro sheet de Anexos do contrato
// (index.html) oferecer os dois modos sem duplicar o flag
// pularAnaliseIAProximoUpload.
//
// v1.7.0 — categorizarDocumentoAtual(): sheet de categorias na ficha do
// documento (pedido do Nicola: documento "Sem categoria" precisava de saída).
//
// v1.6.0 (31/08/2026, pedido explícito, "apague a aba antiga do cofre
// de visão geral pra irmos reduzindo e limpando o html") — montarHome()
// ganhou guarda defensiva (elemento nulo = não faz nada). Embutido no
// App (ativos-boot.js), data-screen="home" foi APAGADA (ver
// ativos-markup.js v1.5.0) — "Em triagem"/"Atenção necessária"
// migraram pra Visão Geral de verdade (index.html v1.94.2). Esta
// função em si NÃO foi apagada — cofre.html standalone ainda tem a
// Home de verdade, ainda funciona 100% lá.
//
// v1.5.0 — ALERTAS NO PADRÃO VISUAL DO IMÓVEIS (pedido explícito):
// alertaCardHtml() reescrita — mesmo box de ícone (w-9 h-9 rounded-lg),
// tipografia e borda do "Atenção necessária" do Imóveis; ícone agora
// representa o tipo do ativo (iconeAtivo()); título virou "nome do
// ativo - título do item"; badge+data unificados numa frase
// (fraseVencimento()/corFraseVencimento(), novas). montarHome() perdeu
// o corte de 5 itens (sem "Ver todos" pra ver o resto, mostra tudo).
// ocorrenciaParaAlertaViewHome() ganhou ativoNome/tipoAtivo.
//
// v1.4.0 — ATALHOS "TRATAR" E "ACIONAR" NO ALERTA DA VISÃO GERAL (pedido
// explícito): alertaCardHtml() ganhou 2 botões — "Tratar" (abre a ficha
// do item já com a ação Tratar disparada pra aquela ocorrência
// específica) e "Acionar" (nova acionarContatoAlerta() — busca contato
// vinculado ao item na hora do clique, prioriza WhatsApp sobre e-mail,
// abre com mensagem pronta pedindo cotação de renovação). Card continua
// clicável pra só visualizar o item. ocorrenciaParaAlertaViewHome()
// ganhou o campo `tipo` — necessário pra descrever o item na mensagem
// de "Acionar".
//
// v1.3.1 — D-2 (revisão DS): 5 pontos de badge migrados pro formato
// oficial §14 (BADGE_NEUTRO/BADGE_ALERTA/BADGE_PENDENTE/BADGE_OK,
// importados de cofre-validacoes.js) — alertaCardHtml(), montarFichaDoc
// (status de vínculo + "Restrito" + vencimento), lista de vínculos
// ("Empresa (geral)"), docResultadoBuscaHtml(). Novo helper local
// classeBadgeVinculo() evita repetir o ternário triagem/empresa/
// vinculado 2x. Sem mudança de comportamento — só classe CSS.
//
// v1.3.0 — CONCLUSÃO DA MIGRAÇÃO v6: alertaCardHtml() reescrita (não lê
// mais estado.eventos/cofre_eventos — recebe objeto já normalizado com
// itemControleId e navega pro Item de Controle ao clicar, em vez de
// editar/excluir inline). Removidas alternarEditarAlerta/
// confirmarEditarAlerta/excluirAlerta (mortas, tabela removida).
// montarHome() lê estado.ocorrenciasAbertas (via novo adaptador
// ocorrenciaParaAlertaViewHome) em vez do estado.eventos morto — é a
// causa raiz de "nenhum alerta aparece na Visão Geral". Sugestão de
// alerta pela IA (aplicarSugestoesIA) não cria mais evento avulso —
// checkbox escondida até termos fluxo de "virar item de controle".
//
// v1.2.0 — alertaCardHtml() ganha modo interativo (editar/excluir, pedido
// explícito — "alertas padrão pode e excluir e editar sem problemas").
// abrirUploadNoAtivoComIA()/SemIA() — 2 caminhos de anexar documento a um
// ativo (Com IA / Upload simples), reaproveitando modal-upload existente.
//
// Home (visão geral do patrimônio), upload (dois caminhos: contextual —
// vínculo pré-preenchido e travado — e "documento primeiro" — pergunta
// triagem/candidato), ficha do documento (vínculos por nome, clicáveis),
// busca global (secundária), categorias (configuração).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/cofre-estado.js`

//
// v1.21.1 — MERGE: cabeçalho padronizado com o Imóveis (cor) — pedido
// explícito. Ver changelog completo em cofre.html. cofre-estado.js em
// si não mudou de conteúdo — só o COFRE_VERSAO abaixo.
//
// v1.21.0 — Menu "Imóvel" + cabeçalho do ativo dentro do box + bug fix
// modal Documentos (pedido explícito). Ver changelog completo em
// cofre.html. cofre-estado.js em si não mudou de conteúdo — só o
// COFRE_VERSAO abaixo.
//
// v1.20.0 — MERGE de 2 branches paralelos que divergiram do mesmo
// v1.18.0 em conversas separadas, cada um se autodenominando "v1.19.0"
// (pedido explícito: "faça o merge"):
//   (a) esta conversa — WHATSAPP + MÁSCARAS + FOTO + TIPO/SUBTIPO/
//       CATEGORIA + EDIÇÃO DE PADRÃO DO SISTEMA;
//   (b) conversa paralela — PESSOAS/MINHA EMPRESA/LICENÇA/SOBRE DE
//       VERDADE NO COFRE (via js/comum-*.js compartilhados com o App).
// Renomeado pra v1.20.0 (em vez de reaproveitar "v1.19.0" de qualquer
// um dos 2) justamente pra não ambiguar com nenhum dos dois pais. Ver
// changelog completo em cofre.html. cofre-estado.js em si não mudou de
// conteúdo — só o COFRE_VERSAO abaixo.
//
// v1.18.0 — BUG FIX FOTOS DO ATIVO + LINK IMÓVEIS + CONTATOS COMPLETOS
// (editar/excluir/WhatsApp) (pedido explícito). Ver changelog completo
// em cofre.html. cofre-estado.js em si não mudou de conteúdo — só o
// COFRE_VERSAO abaixo.
//
// v1.17.0 — ITEM DE CONTROLE (documento + visual + cascata + edição
// completa) + BOX DE FOTO DO ATIVO (pedido explícito). Ver changelog
// completo em cofre.html. cofre-estado.js em si não mudou de conteúdo
// — só o COFRE_VERSAO abaixo.
//
// v1.16.0 — EDIÇÃO E EXCLUSÃO DE MODELOS DE ITEM DE CONTROLE (pedido
// explícito). Ver changelog completo em cofre.html. cofre-estado.js em
// si não mudou de conteúdo — só o COFRE_VERSAO abaixo.
//
// v1.15.1 — Prestadores de Serviço revertido pra "Em breve" (pedido
// explícito). Ver changelog completo em cofre.html. cofre-estado.js em
// si não mudou de conteúdo — só o COFRE_VERSAO abaixo.
//
// v1.15.0 — CORREÇÃO DE COR (CONTRASTE) + REORGANIZAÇÃO COMPLETA DO
// MENU ⚙️ (pedido explícito). Ver changelog completo em cofre.html.
// cofre-estado.js em si não mudou de conteúdo — só o COFRE_VERSAO abaixo.
//
// v1.14.0 — CORES DO CABEÇALHO — nome da empresa e badge do módulo
// (pedido explícito). Ver changelog completo em cofre.html.
// cofre-estado.js em si não mudou de conteúdo — só o COFRE_VERSAO abaixo.
//
// v1.13.0 — ALERTAS NO PADRÃO VISUAL DO "ATENÇÃO NECESSÁRIA" DO IMÓVEIS
// (pedido explícito). Ver changelog completo em cofre.html.
// cofre-estado.js em si não mudou de conteúdo — só o COFRE_VERSAO abaixo.
//
// v1.12.0 — 3 BUGS CRÍTICOS corrigidos (achados pelo usuário): erro de
// constraint ao salvar contato, "Voltar" não respeitava origem real,
// excluir item de controle não atualizava alertas da Visão Geral. Ver
// changelog completo em cofre.html.
//
// v1.11.0 — MODELOS DE ITEM DE CONTROLE POR TIPO DE ATIVO (menu ⚙️ +
// atalho "Usar modelo", pedido explícito). Ver changelog completo em
// cofre.html. cofre-estado.js em si não mudou de conteúdo — só o
// COFRE_VERSAO abaixo.
//
// v1.10.1 — BUG FIX CRÍTICO: Visão Geral ficava congelada após tratar/
// reagendar/estornar/excluir (5 pontos não disparavam
// cofre:recarregar-eventos). Ver changelog completo em cofre.html.
//
// v1.10.0 — ITEM DE CONTROLE: DATA INÍCIO/FIM + GERAÇÃO RETROATIVA +
// ATALHOS TRATAR/ACIONAR NA VISÃO GERAL (pedido explícito). Ver
// changelog completo em cofre.html. cofre-estado.js em si não mudou de
// conteúdo — só o COFRE_VERSAO abaixo.
//
// v1.9.0 — GESTÃO DE SUBTIPOS DE ITEM DE CONTROLE (menu ⚙️, pedido
// explícito). Ver changelog completo em cofre.html. cofre-estado.js em
// si não mudou de conteúdo — só o COFRE_VERSAO abaixo.
//
// v1.8.1 — BUG FIX ("Erro ao carregar alertas") + PARIDADE VISUAL COM
// IMÓVEIS (cabeçalho de topo, card de KPIs, ícones) + TELA DO ITEM DE
// CONTROLE REESCRITA. Ver changelog completo em cofre.html.
//
// v1.8.0 — DECISÕES D-1 A D-6 CONFIRMADAS (2ª rodada da revisão DS). Ver
// changelog completo em cofre.html. cofre-estado.js em si não mudou de
// conteúdo — só o COFRE_VERSAO abaixo (bump obrigatório de sincronia).
//
// v1.7.0 — LOTE DE CONFORMIDADE COM O DESIGN SYSTEM (camada mecânica, sem
// decisão de produto pendente). Ver changelog completo em cofre.html.
// Nesta rodada, cofre-estado.js em si não mudou de conteúdo — só o
// COFRE_VERSAO abaixo (bump obrigatório de sincronia, mesma regra de
// sempre: qualquer entrega do módulo bump aqui, mesmo que este arquivo
// específico não tenha linha alterada).
//
// v1.6.0 — CONCLUSÃO DA MIGRAÇÃO v6 (deixada pela metade numa sessão
// anterior) + geração automática de 120 dias + lote de ajustes visuais
// (largura da ficha, fonte da lista de ativos, box Dados em prosa,
// Controles virou bottom-sheet). Ver changelog completo em cofre.html.
//
// v1.5.1 — guarda defensiva no bootstrap (cofre-navegacao.js v1.1.3).
//
// v1.5.0 — item de controle ganhou tela própria (ver cofre-controles.js
// v1.1.0); Contatos saiu da ficha do ativo (agora vincula a Item de
// Controle); Documentos/Fotos viraram ações em "Mais ações" (modais
// próprios, não boxes fixos); upload com 2 caminhos (IA / simples).
// CORRIGIDO: header desta seção estava duplicado numa entrega anterior e
// COFRE_VERSAO tinha ficado presa em 1.3.1 mesmo com o changelog já
// falando de v1.4.0 — consolidado num único bloco de novo.
//
// v1.4.0 — bump maior de COFRE_VERSAO: ficha do ativo virou tela (não
// modal com abas), header idêntico ao padrão do App (empresa + selo de
// módulo), exclusão de ativo, valor estimado universal.
//
// v1.3.1 — bump de COFRE_VERSAO: header simplificado (sem seletor de
// módulos), cofre-app.js v1.1.2 / cofre-navegacao.js v1.1.1.
//
// v1.5.0 (cofre-navegacao.js) — bump de COFRE_VERSAO: revertido pra
// 'raiz:comunicacoes:processar' direto — Termos/Política/Beta migraram
// pro motor de comunicações de verdade, não precisam mais de wrapper
// próprio. Ver changelog completo em cofre-navegacao.js v1.5.0.
//
// v1.4.0 (cofre-navegacao.js) — bump de COFRE_VERSAO: Aceite de Termos/LGPD
// entra antes da Central de Comunicações (mesma mudança de index.html
// v1.70.0) — sem isso, quem loga direto pelo Cofre passava batido pelo
// modal de aceite. Ver changelog completo em cofre-navegacao.js v1.4.0.
//
// v1.3.0 — bump de COFRE_VERSAO: nova aba Controles na ficha do ativo
// (criar item de controle + tratar/reagendar/estornar ocorrência), módulo
// novo cofre-controles.js v1.0.0.
//
// v1.2.1 — bump de COFRE_VERSAO acompanhando cofre-ativos.js/cofre-validacoes.js
// v1.1.1 (novos tipos de ativo veiculo_blindado/obra_arte).
//
// Estado em memória, único, desta aba do navegador. Não é um framework de
// estado — é um objeto simples exportado por referência, para os módulos de
// tela (navegacao/documentos/ativos) lerem e escreverem sem precisar
// importar uns aos outros (evita ciclo de import).
// ============================================================================

// Fonte única da versão exibida (badge do header) — sincronizada com o
// comentário de cabeçalho de cofre.html. Atualizar aqui a cada entrega
// (mesma regra de sincronia de 3 pontos já usada no app principal).
//
// NOTA (29/08/2026): pulava de '1.21.5' direto pra cá sem refletir nem a
// v1.21.6 (Arquivar/RLS, sessão paralela) nem esta entrega — fechado
// agora. Ver changelog completo em cofre.html v1.22.0 (merge das 2
// sessões paralelas + badge fix + form fix + função Vendido).

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/cofre-membros.js`

//
// v1.1.0 (24/12/2026, sessão 20261224-1426-pesagem-leite, demanda 8ffbac6a; PROPOSTA_PESAGEM_LEITE_RUYTER_RAIZ v1.4.0, de acordo do
// Nicola 24/12 14:26) — no lote bovino, carrega o card "Leite" (js/pecuaria-leite.js), acima do Rebanho. Versão anterior: 1.0.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.0.0 (16/10/2026, sessão 20261016-0020-usos-fatia7, demanda 3022603b; FICHA_FATIA7_MEMBROS_RAIZ v1.2.0, de acordo do
// Nicola 15/10 23:17 e 16/10 00:05, D7-1 a D7-14; PROTOTIPO_MEMBROS_LOTES_RAIZ v1.0.0) — criação (D7-7: módulo próprio).
// MEMBROS: o que vive dentro de um ativo sem ser ativo. No lote (bovino, suíno, equinos, ovinos e caprinos) é o ANIMAL
// (espécie, categoria, raça, nascimento ou safra; ciclo próprio de reprodução); na adega é o RÓTULO (garrafas, saldo,
// janela de consumo). Aqui moram: o card "Rebanho · N" ou "Garrafas · N" no Resumo da ficha do ativo (contagem por
// categoria e por fase, busca, lista, "+ Cadastrar"), a ficha do membro (dados, ciclo atual com as datas previstas,
// crias, histórico, lançamentos) e as folhas Cadastrar, Transferir, Registrar saída, Desfazer saída, Entrada/Saída/Ajuste
// de garrafas, Editar e Abrir ciclo. A regra mora no banco (CAN-02): fn_ativo_membros, fn_membro_detalhe,
// fn_membro_cadastrar, fn_membro_movimentar, fn_membro_desfazer_saida, fn_membro_editar e fn_membro_ciclo_abrir. O ciclo
// do animal usa a tela da execução da fatia 6 (cofre-controles.js, abrirExecucao).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/cofre-navegacao.js`

//
// Versão anterior: 1.9.0 · 04/10/2026
//
// Versão anterior: 1.8.0 · 22/09/2026
//
// v1.7.1 (15/09/2026) — PLANO_IMPLEMENTACAO v1.0, etapa E14.4:
// listarContatos() saiu de carregarTudo() — estado.contatos nunca era
// lido por nada no app (achado ao investigar a E14.4), 1 query a menos
// no boot do Cofre.
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.1 … v1.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.7.0 (09/09/2026) — EMPRESA ERRADA NA ABA ATIVOS (achado do Nicola:
// "Rumo e Santos Dutras continuam sem aparecer os ativos"). O App fixa a
// empresa pondo ?cliente_id= na URL antes de importar este módulo e
// restaura a URL logo depois; como bootstrap() é assíncrono e não era
// aguardado, na prática ele lia a URL JÁ restaurada e caía no fallback
// "primeira empresa da lista" — que pra um usuário com 12 vínculos
// raramente é a empresa aberta na tela. Agora bootstrap() lê primeiro
// window.__raizClienteId (global que o hospedeiro define e não depende de
// tempo); a URL continua funcionando como antes pro cofre.html standalone.
//
// (16/09/2026 — achado pelo gate gerar_versoes.py ao entregar a Onda 12:
// esta linha "Versão:" tinha ficado presa em 1.7.0 quando a v1.7.1 foi
// escrita acima, 15/09 — corrigida agora, nenhuma mudança de código
// neste arquivo. Versão anterior corrigida junto, de 1.6.2 pra 1.7.0 —
// estava pulando a própria v1.7.0.)
//
// Versão anterior: 1.7.0 · 09/09/2026
//
// v1.6.2 — "Ativos está demorando pra aparecer": a checagem de
// cofre.categorias (que só esconde um ícone) deixou de bloquear
// carregarTudo() — as duas disparam em paralelo, 1 ida ao banco a menos
// no caminho crítico. Junto: o boot inteiro agora roda em segundo plano
// logo após o login (ver prefetchModuloAtivos, index.html v1.116.0).
//
// v1.6.1 — BUG REAL corrigido, achado pelo Nicola via console do
// navegador ("Falha no bootstrap do Cofre: TypeError: Cannot read
// properties of null (reading 'classList') at Module.bootstrap"):
// causa raiz era o prefetch do index.html (v1.95.0) chamando import()
// em vez de <link rel="modulepreload"> — import() executa o módulo
// (dispara bootstrap() automaticamente, sem o HTML do Cofre existir
// ainda). Corrigido na origem (ver index.html v1.96.1), mas
// bootstrap()/falhaAcesso() também ganharam guarda defensiva aqui
// (2ª camada, mesmo padrão já usado em montarHome()/renderAlertas())
// — custa pouco blindar contra a mesma classe de erro acontecer de
// novo por outro caminho.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-05).

//
// v1.6.0 — bootstrap() ganhou suporte a ?abrir=categorias|subtipos|
// modelos (pedido explícito, 31/08/2026): abre direto uma tela de
// configuração do Cofre que só tinha porta de entrada dentro do próprio
// menu ⚙️ do Cofre até agora — agora alcançável também pelo menu
// Configurações do App (index.html, abrirConfiguracaoCofre()). Mesmo
// espírito de segurança do contexto/ref já existente: parâmetro de URL
// nunca é autorização, só sugestão de navegação.
//
// v1.5.0 — REVERTIDO pra 'raiz:comunicacoes:processar' direto (mesma
// reversão de index.html v1.71.0). Termos de Uso/Política de Privacidade/
// Termo de Beta migraram pro motor de comunicações de verdade — não
// precisam mais de um wrapper próprio antes de disparar a Central de
// Comunicações. js/comunicacoes/consentimento-app.js (usado por este
// arquivo desde a v1.4.0) fica obsoleto, junto com consentimento-{api,
// ui}.js — não são mais importados por cofre.html (tag removida).
//
// v1.4.0 — Aceite de Termos/LGPD entra ANTES da Central de Comunicações
// também aqui (mesma mudança de index.html v1.70.0) — dispatch trocou de
// 'raiz:comunicacoes:processar' pra 'raiz:termos:verificar'. Sem isso,
// quem loga direto pelo Cofre passava batido pelo modal de aceite de
// Termos de Uso/Política de Privacidade/Termo de Beta. Ver changelog
// completo no bloco do bootstrap() mais abaixo, e em
// js/comunicacoes/consentimento-app.js (módulo novo, compartilhado com
// index.html).
//
// v1.3.0 — pedido explícito do Nicola: Central de Comunicações Omnichannel
// passa a rodar também no Cofre (antes só existia em index.html). Novo
// dispatch de 'raiz:comunicacoes:processar' no fim de bootstrap(), mesmo
// evento/módulo compartilhado (js/comunicacoes/*.js) que o app principal
// usa — onAcaoFinal trata 'abrir_formulario_ativo' (dispara
// 'cofre:abrir-form-ativo', ver cofre-app.js) e é defensivo com
// 'abrir_formulario_imovel' (não deveria ocorrer aqui, mas não trava se
// ocorrer). Não precisa mais passar quantidadeImoveis/plano/perfil no
// detail — a seleção agora é decidida no banco (fn_comunicacao_proxima_app)
// a partir de pessoaId/clienteId.
//
// v1.2.0 (28/08/2026) — BUG REAL corrigido: abrirContexto('imovel', ...)
// quando o ativo já existe (caminho mais comum) disparava só
// 'cofre:abrir-ativo' (ficha, sem upload) — agora dispara
// 'cofre:upload-contextual' direto, igual contrato/pagamento sempre
// fizeram. Botão "Documentos" do Imóvel no app nunca chegava no
// formulário de anexar arquivo.
//
// v1.1.3 — guarda defensiva em cofre-nome-empresa (evita "Cannot set
// properties of null" se o elemento não existir por algum motivo — ex.:
// cache de navegador com HTML antigo enquanto o JS já é o novo).
//
// v1.1.2 — header: nome da empresa passa a ser o título principal
// (#cofre-nome-empresa), com selo "Cofre" ao lado (identificação de
// módulo). badge-empresa-atual agora mostra só o nome da pessoa (empresa
// já aparece acima, sem duplicar).
//
// v1.1.1 — abrirSeletorModulo() marcada DEPRECATED (não mais chamada); ver
// cofre-app.js v1.1.2 (novo data-action="voltar-app", header simplificado).
//
// v1.1.0 — CORREÇÃO DE ARQUITETURA (substitui o bootstrap simplista da
// v1.0.0, que só aceitava ?cliente_id=). Implementa o contrato do prompt
// corretivo §5:
//   1. valida Supabase Auth
//   2. resolve empresas da pessoa
//   3. resolve contexto/ref DENTRO das empresas autorizadas
//   4. (licença do módulo — deferido, ver HANDOFF item 18)
//   5. valida perfil/funcionalidade (cofre.ver)
//   6. RLS faz a validação final no banco, em toda query subsequente
//   7. abre diretamente a tela/ficha correta
//
// `ref` é sempre revalidado contra o banco (nunca confiado da URL — "URL
// nunca é autorização", Adendo §5/§18). `nome` (quando vem na URL, ver
// alias do protótipo de Imóveis) é usado só como legenda cosmética
// imediata, e é IMEDIATAMENTE substituído pelo nome real assim que a
// consulta volta — nunca fica sozinho como fonte de verdade.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/cofre-ui.js`

//
// v1.3.1 (demanda c7c0cc6f, achado do Nicola testando o item 6/CIB) —
// #modal-generico (modalGenerico()) ganhou z-index PRÓPRIO (460, faixa
// "Confirmação genérica" do DESIGN_SYSTEM §5). Antes, dependia só da
// classe .modal-overlay (compartilhada com os formulários/sheets do
// Cofre, ativos-markup.js), cujo z-index é 96 — valor LEGADO, aposentado
// no próprio DESIGN_SYSTEM (65/70/95/96, "antigos popups Tipo A/B/C").
// Com os 2 no mesmo z-index, quem ficava por cima dependia só da ordem
// no DOM — por isso o modal do CIB abria por baixo do formulário de
// imóvel aberto e ficava inacessível. z-index inline sempre vence a
// classe compartilhada (especificidade CSS), então não depende de
// ordem de inserção no DOM nunca mais.
//
// v1.3.0 (pedido explícito, 01/09/2026: "apenas um modal deve ser
// aberto por vez") — abrirModal() passou a fechar qualquer outro
// .modal-overlay que já estivesse aberto antes de abrir o novo. Antes,
// nada impedia 2+ modais ficarem abertos ao mesmo tempo se um fluxo
// disparasse um modal de dentro de outro sem fechar o anterior
// primeiro.
//
// v1.2.0 — D-2 (revisão DS): chipStatusVinculoHtml() migrada pro badge
// oficial §14 (BADGE_NEUTRO/BADGE_PENDENTE/BADGE_OK, importados de
// cofre-validacoes.js) — removido prefixo "chip " (classe já vem
// completa). Sem mudança de comportamento.
//
// Helpers de DOM reutilizáveis: toast, abrir/fechar modal, troca de aba
// genérica, template de card, indicador de "liga/desliga" (Design System
// v1.43.0 §2). Não importa cofre-api.js — não sabe nada de Supabase.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/cofre-validacoes.js`

// Versão anterior: 2.12.0 · 19/10/2026
//
// v2.12.0 (19/10/2026, sessão 20261019-1140-carga-silva-icones, demanda 9404081c, item 37) — pessoa com ícone pela idade
// (criança < 18, adulto, idoso ≥ 65; desenhos próprios para criança e idoso); iconeHtmlDoAtivo devolve o HTML pronto.
// --------------------------------------------------------------------------
// Versões anteriores (v2.11.0 … v2.11.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.11.0 · 19/10/2026
//
// v2.11.0 (19/10/2026, sessão 20261019-1125-carga-silva-ajustes, demanda 9404081c, item 34) — iconeDoAtivo(a): ícone pelo
// tipo do catálogo (trator com trator, talhão com broto, secador com chama…), a categoria fica de reserva.
// --------------------------------------------------------------------------
// Versões anteriores (v2.10.0 … v2.10.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.10.0 · 19/10/2026
//
// v2.10.0 (19/10/2026, sessão 20261019-0850-carga-silva-l5a, demanda 9404081c, L5-3) — tiposDoCatalogo() devolve a lista de
// tipos do catálogo, para o "+" de Ativos dizer o que cadastrar no ramo da lente.
// --------------------------------------------------------------------------
// Versões anteriores (v2.9.0 … v2.9.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.9.0 · 18/10/2026
//
// v2.9.0 (18/10/2026, sessão 20261018-2343-carga-silva-l4a, demanda 9404081c; FICHA_LOTES_4_5 v1.1.0, de acordo do Nicola 18/10
// 23:43) — L4-B/L4-C: campo do tipo substitui o da categoria com a mesma chave e 'oculto' tira campo ou bloco (fazenda sem rua);
// na lente de um ramo entram os tipos ligados a um uso desse ramo (ramos_uso, montado por cofre-api.js).
// --------------------------------------------------------------------------
// Versões anteriores (v2.8.0 … v2.8.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.8.0 · 16/10/2026
//
// v2.8.0 (16/10/2026, sessão 20261016-0105-usos-fatia7-fix, demanda 3022603b; achado do Nicola 16/10 01:03) — rótulo e ícone
// das categorias Agro e Pecuária (rotuloTipoAtivo, iconeAtivo), que o novo ativo passa a oferecer (cofre-ativos.js 1.115.0).
// --------------------------------------------------------------------------
// Versões anteriores (v2.7.0 … v2.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.7.0 · 15/10/2026
//
// v2.7.0 (15/10/2026, sessão 20261015-1615-usos-fatia6a, demanda 3022603b; de acordo do Nicola 15/10 16:10, item 4) — o
// seletor de tipos do novo ativo (categorias e tipos do ramo) passa a mostrar só ramos ativos E contratados pelo cliente
// (rzRamoLiberado, lido da fn_cliente_ramos), não só os ativos no catálogo: Agro e Obras abrem só para quem tem o ramo.
// --------------------------------------------------------------------------
// Versões anteriores (v2.6.0 … v2.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.6.0 · 14/10/2026
//
// v2.6.0 (14/10/2026, sessão 20261014-2220-usos-fatia4, frente usos-fatia3b, demanda 3022603b; FICHA_FATIA3B v1.1.0, de
// acordo do Nicola 14/10 22:38–22:58) — o formulário do ativo vem do catálogo por contexto (ativo solto ou subativo):
// obterCamposPorTipo(categoria, tipo, contexto) ignora os blocos e entende campo em lista (opcoes); blocosDoFormulario()
// diz quais blocos fixos aparecem (empreendimento, valor, endereço, dados do imóvel, divisão societária); categoria com
// catálogo carregado e sem campo devolve lista vazia (Família), em vez dos campos de reserva.
// --------------------------------------------------------------------------
// Versões anteriores (v2.5.0 … v2.5.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.5.0 · 10/10/2026
//
// v2.5.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27 — fichas F21/F22): o catálogo de tipos traz
// ramo e segmento (ativo_tipos.ramo/segmento). tipoDoCatalogo(id) devolve o tipo; listarTiposPorCategoria aceita
// { ramo } para o formulário de novo ativo oferecer só os tipos do ramo da lente e de ramos já ativos.
// --------------------------------------------------------------------------
// Versões anteriores (v2.4.1 … v2.4.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 2.4.2.
//
// v2.4.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v2.4.0 … v2.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 2.4.0 · 04/10/2026
//
// v2.4.0 (demanda 2923ff4d, catálogo único — fatia 2, parte app; "de acordo" do Nicola 03/10/2026 23:42; sessão 20261004-0815-catalogo-f2) — rotuloTipoControle
// lê primeiro o catálogo controle_tipos (definirCatalogoTiposControle, carregado pelo
// cofre-controles.js); o mapa fixo fica só como reserva se o catálogo não carregar.
// --------------------------------------------------------------------------
// Versões anteriores (v2.3.0 … v2.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v2.3.0 (demanda d3260b23, testes reprovados pelo Nicola em 03/10/2026 23:02, sessão 20261003-2305-controles-despesa-b) — rotuloTipoControle
// passa a conhecer taxa, documento e despesa (a ficha mostrava "despesa" cru, em minúsculas).
// --------------------------------------------------------------------------
// Versões anteriores (v2.1.0 … v2.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
//
// v2.1.0 — CORRIGIDO (mesma classe de bug do chip "Controles" da Faria
// Lima, ver cofre-controles.js v1.29.0) — chipVencimento() (badge de
// validade de documento, usado por abrirFichaDocumento()) pintava PENDENTE
// (âmbar) pra qualquer prazo de 0 a 30 dias, destoando do padrão "há/em xx
// d" já unificado no resto do app. Só diffDias===0 é PENDENTE/"Vence
// hoje" agora; qualquer prazo positivo vira OK (verde)/"Vence em Xd" — sem
// teto de 30 dias.
// --------------------------------------------------------------------------
// Versões anteriores (v2.0.0 … v2.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v2.0.0 — PLANO_IMPLEMENTACAO v1.0, etapa E5, Onda 6 (decisão do Nicola,
// "pode evoluir"). QUEBRA DE CONTRATO: `CAMPOS_POR_TIPO_ATIVO` deixou de
// ser objeto exportado — virou `obterCamposPorTipo(categoria,
// tipoDetalheId)`, lendo de `ativo_tipos_campos` (catálogo da E4.4, 45
// campos, nunca tinha consumidor até agora) em vez do objeto hardcoded
// (que virou `CAMPOS_POR_TIPO_ATIVO_FALLBACK`, não exportado, só usado
// se o catálogo não carregou). Ganho real sobre a ponte de compatibilidade
// da v1.4.0: campos por TIPO ESPECÍFICO, não só por categoria —
// blindagem_empresa/nivel agora só aparecem pra "Carro blindado" de
// verdade (achado ao construir isto: a ponte v1.4.0 mostrava esses 2
// campos em TODO veículo, sem necessidade). `listarTiposPorCategoria()`
// nova, alimenta o 2º seletor (categoria → tipo específico) que
// cofre-ativos.js v1.33.0 acrescenta ao form. `rotuloTipoAtivo`/
// `iconeAtivo` NÃO mudaram — ver nota no bloco do catálogo, escopo
// deliberadamente menor que "catalogar tudo".
// Ainda não entra nesta entrega: o bot (`_shared.ts`) continua com
// `TIPOS_ATIVO_VALIDOS`/`SINONIMOS_TIPO_ATIVO` hardcoded — fatia
// separada, avisada no fim da sessão, não bloqueia esta (catálogo tem
// fallback idêntico ao comportamento de hoje, nada quebra sem o bot).
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.1 … v1.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.4.0 — PONTE DE COMPATIBILIDADE pra E4.2 fatia B (decisão do Nicola,
// "pode migrar conforme sugerido os ativos"). ACHADO antes de migrar:
// rotuloTipoAtivo/iconeAtivo/CAMPOS_POR_TIPO_ATIVO só reconhecem os
// valores ANTIGOS de tipo_ativo — se a migration rodasse sem isto, 119
// dos 131 ativos (91%) ficariam com rótulo cru ("imovel_predial" na
// tela), ícone genérico, E os campos estruturados (placa, matrícula,
// artista...) sumiriam da ficha (CAMPOS_POR_TIPO_ATIVO[tipo] || []) —
// dado continuaria no banco, só ficaria invisível/não-editável na
// interface. Isto aqui NÃO é a E5 completa (catálogo vindo do banco,
// bot lendo a mesma fonte) — é só o mínimo pra rótulo/ícone/campos não
// quebrarem para os valores novos. E5 continua no backlog, como estava.
// - rotuloTipoAtivo/iconeAtivo ganham 4 chaves novas: imovel_predial,
//   imovel_territorial, vida, bem_valor. Chaves antigas mantidas (pedido
//   do próprio plano: "manter os valores antigos aceitos durante a
//   transição").
// - CAMPOS_POR_TIPO_ATIVO ganha as mesmas 4 chaves, cada uma reaproveitando
//   a lista de campos do tipo antigo mais próximo (imovel_predial=imovel,
//   imovel_territorial=terreno, vida=vida_protecao, bem_valor=obra_arte) —
//   é o que os ativos reais de hoje precisam pra não perder campo nenhum.
//   `colecao_bem_valor` fica como está, sem ativo nenhum usando ainda —
//   consolidar os dois num catálogo só é trabalho da E4.3/E4.4, não desta
//   ponte.
// - `veiculo` ganha blindagem_empresa/blindagem_nivel como campos
//   OPCIONAIS (antes só existiam em veiculo_blindado) — os 3 ativos que
//   migram de veiculo_blindado pra veiculo precisam continuar vendo e
//   editando esse dado; os outros 9 veículos simplesmente não preenchem.
//
// v1.3.1 — PLANO_IMPLEMENTACAO v1.0, etapa E6.2 (primeiro consumidor do
// componente de endereço, decisão do Nicola 15/09): CAMPOS_POR_TIPO_ATIVO.
// imovel perde o campo solto `endereco` (texto livre, sem CEP/IBGE/UF
// estruturados). Motivo: agora existe js/comum-endereco.js, que grava
// direto nas 8 colunas de endereço de cofre_ativos (E6.1) em vez de um
// texto dentro de dados_especificos — evita o mesmo dado em dois formatos.
// cofre-ativos.js (E6.2) passa a renderizar o bloco estruturado no lugar
// deste campo, só para imóvel avulso (sem vínculo com a tabela imoveis).
// Backfill do único registro em produção com esse campo preenchido:
// migration endereco_ativo_avulso_backfill_v1 (Family Office Karen Corp.).
//
// v1.3.0 — pesquisa própria do Nicola: 3 tipos de ativo novos (aeronave,
// embarcacao, colecao_bem_valor) em rotuloTipoAtivo/iconeAtivo/
// CAMPOS_POR_TIPO_ATIVO — mesmo padrão dos tipos existentes. Ícones
// Lucide escolhidos (plane/sailboat/gem) não confirmados visualmente
// nesta sessão — conferir ao testar.
//
// v1.2.0 — D-2 (revisão DS, decisão do proprietário: "chips migram pro
// [badge] do Imóveis"): chipVencimento() migrada do sistema de pill
// próprio do Cofre (classe chip-*, ver cofre.html) pro badge OFICIAL do
// Design System §14 — mesmas classes Tailwind literais do App (não um
// equivalente reaproximado). 4 constantes novas EXPORTADAS
// (BADGE_NEUTRO/BADGE_ALERTA/BADGE_PENDENTE/BADGE_OK), reaproveitadas em
// cofre-ui.js e cofre-documentos.js — nenhum arquivo repete a string à
// mão. `classe` retornado por chipVencimento() agora é a classe COMPLETA
// (formato + cor); quem consome não prefixa mais com "chip ".
//
// v1.1.3 — removido campo `seguradora` de obra_arte/vida_protecao (seguro
// agora é Item de Controle, não dado estruturado); `valor_estimado`
// padronizado em TODOS os tipos de ativo (pedido explícito).
//
// v1.1.2 — rótulos puros de Controles/Ocorrências (rotuloTipoControle,
// rotuloStatusOcorrencia, rotuloFrequencia) para a nova aba Controles.
//
// v1.1.1 — adiciona tipos de ativo veiculo_blindado/obra_arte (rótulo, ícone,
// campos estruturados), acompanhando migration_cofre_alarmes_v2 que ampliou
// cofre_ativos_tipo_check. Sem remoção de tipos existentes.
//
// Funções PURAS (sem DOM, sem rede, sem estado global) — é isso que torna
// possível testar este arquivo isoladamente (ver tests/cofre-validacoes.test.js,
// executável com `node tests/cofre-validacoes.test.js`, sem framework).
//
// Diretriz Arquitetural — Passo 2: este é o módulo mais "de baixo nível" da
// pilha; os demais (cofre-ui, cofre-documentos, cofre-ativos) importam
// daqui, nunca o contrário.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/comum-endereco.js`

//
// v1.0.0 — PLANO_IMPLEMENTACAO v1.0, etapa E6.2. Um componente no Design
// System, três consumidores previstos: ficha do ativo (cofre_ativos, colunas
// da E6.1), partes e contrato (backlog 11) — nenhum dos três é reescrito
// nesta entrega, só o componente nasce. Decisões do Nicola:
//   - CEP consultado DIRETO DO NAVEGADOR (ViaCEP) — sem Edge Function, sem
//     backend no meio. Falha de rede/CORS nunca trava o formulário: degrada
//     pra digitação manual, silenciosamente (log no console, sem alertar
//     o usuário com um toast por uma consulta que é só atalho).
//   - Botão "usar endereço de outro ativo" COPIA os campos, não vincula —
//     editar depois não afeta a origem.
// `endereco_tipo` não existe aqui de propósito: é o tipo_detalhe_id da E4
// (mesma coisa, decisão do Nicola) — este componente só lida com os 8
// campos de endereço + cidade/UF/IBGE que a E6.1 criou em cofre_ativos.
//
// Uso: renderizarBlocoEndereco(prefixo, valores) devolve o HTML pra colar
// dentro de um <form>; lerBlocoEndereco(prefixo) lê de volta um objeto no
// formato das colunas de cofre_ativos (endereco_rua, endereco_num, ...).
// IDs dos campos: `${prefixo}-cep`, `${prefixo}-rua`, etc.
// ============================================================================

---

## `js/comum-licenca.js`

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

// Versão anterior: 1.12.0 · 17/11/2026
//
// v1.12.0 (17/11/2026, sessão 20261117-2340-precos-f2, demanda 14a20035; FICHA_PRECIFICACAO_RAMOS_DEGRAUS v1.1.0 F2) — Licença:
// nomes legíveis para o plano da empresa e para cada ramo (antes aparecia o código, ex.: "imoveis_ramo", "familia_cortesia").
// --------------------------------------------------------------------------
// Versões anteriores (v1.11.0 … v1.11.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.10.0 · 11/11/2026
//
// v1.10.0 (11/11/2026, sessão 20261111-1341-porta-mensagem, demandas b3d771d7 e c5e23028; FICHA_PORTA_MENSAGEM_UNICA_RAIZ
// v1.0.0, de acordo do Nicola 11/11 13:41) — a frase de bloqueio e de aviso vem do banco. Junto da lista de liberações, o
// boot lê fn_porta_mensagem (mapa só do que está bloqueado ou em aviso) e podeUsar devolve o título, o texto, o aviso, a
// oferta de upsell e a ação de lá — as frases copiadas da fn_porta_texto saem daqui (CAN-03). O contrato de podeUsar e de
// rzMostrarBloqueio não muda; ganha aviso, oferta e acao. Versão anterior: 1.9.0 · 14/10/2026
// --------------------------------------------------------------------------
// Versões anteriores (v1.9.0 … v1.9.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.9.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.8.0 … v1.8.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.8.0 · 10/10/2026
//
// v1.8.0 (UX F2.5d-2, demanda 2a0000a7, sessão 20261003-1707-ux-base; ficha aprovada pelo Nicola 10/10 21:26) —
// terceiro chip da Licença, Pagamentos: o histórico de pagamentos do plano lido por fn_licenca_pagamentos_listar
// (SECURITY DEFINER, só a própria empresa ou o master; sem txid, gateway nem quem confirmou — migration
// fn_licenca_pagamentos_listar_v1). Cada linha: plano, período, valor e status (Pago · Em análise · Aguardando
// pagamento · Recusado · Cancelado · Expirado). O chip mostra quantos estão aguardando pagamento (tom --warning).
// --------------------------------------------------------------------------
// Versões anteriores (v1.7.0 … v1.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.7.0 · 10/10/2026
//
// v1.7.0 (UX F2.5d, demanda 639bbcd0, sessão 20261003-1707-ux-base; plano F2.5 aprovado pelo Nicola 09/10 23:5x;
// ESTUDO 9A.4) — Licença vira ficha com chips, um assunto por chip:
//   · Plano: status, plano e vigência (com "Renovar ou ampliar o plano"), Contratar e convidar e Dúvidas sobre o plano;
//   · Uso: os limites do plano com a barra de uso; o chip mostra quantos limites estão em 80% ou mais (tom --warning,
//     o mesmo padrão de pendência no chip da Minha empresa).
//   O texto de topo sai (a tela abre direto no chip Plano). Pagamentos fica para quando houver leitura do histórico
//   pelo cliente: as tabelas comercial.plano_contratado* só abrem para o master (ficha pendente do de acordo).
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.1 … v1.6.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.6.1 · 08/10/2026
//
// v1.6.1 (UX F2.7c-1, correção do teste do Nicola 08/10 13:48; demanda b8602a3a) — "Contratar e
// convidar" tratava como teste toda licença com data de término, e plano pago também tem término
// (Maia, Rumo, Albuquerque). Teste agora é: plano 'trial', ou licença com término que não veio de
// pagamento nem de plano contratado (id_item_pagamento e id_plano_contratado vazios). Licença paga
// ou sem término mostra "Indicar o Raiz".
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.0 … v1.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.6.0 · 08/10/2026
//
// v1.6.0 (UX F2.7c-1, demanda b8602a3a, sessão 20261003-1707-ux-base; plano F2.7c-1 aprovado pelo Nicola 08/10 12:51) — a tela Sobre saiu do
// app e o que era de plano veio para cá:
//   · "Contratar e convidar" (teste): "Quero contratar" pelo WhatsApp e o convite para o mesmo teste
//     (até 5 pessoas); licença paga: "Indicar o Raiz". htmlContratarConvidar/ligarContratarConvidar são
//     exportadas e a Sobre do cofre.html usa as mesmas (uma fonte só).
//   · "Dúvidas sobre o plano?" leva à página de contatos da Raiz (LINK_CONTATOS_RAIZ, raizpatrimonio.com.br/#falar).
//   · Tela no padrão: descrição no topo, status do plano numa das 5 semânticas, plano e vigência em
//     .rz-kv, limites em linhas com barra .rz-uso-bar; sem texto abaixo de 12 px nem cor Tailwind;
//     esqueleto no carregamento. ctx ganha pessoaId (log do convite).
//   · Vigência e dias restantes leem a data como dia local (antes mostravam um dia a menos).
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.2 … v1.5.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.5.3 · 07/10/2026
//
// v1.5.2 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.1 … v1.5.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.5.1 · 01/10/2026
//
// v1.5.1 — pedido do Nicola (01/10): a lista "Limites do plano" deixa de ter
// rolagem própria (max-h-96 overflow-y-auto saiu); a tela rola inteira.
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.0 … v1.5.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.5.0 · 30/09/2026
//
// v1.5.0 — RENOVAR OU AMPLIAR (demanda 1899fe67, ficha F10, frente 1). O card
// "Plano atual" ganha uma linha "Renovar ou ampliar o plano" (só para o módulo
// imoveis, que é o que fn_ofertas_renovacao cobre) que abre o Sheet de
// js/comum-renovacao.js (ofertas, QR Pix, "Já paguei"). ctx.toast é opcional.
// Nenhuma regra de porta/limite mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.4.0 … v1.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.4.0 · 22/09/2026
//
// v1.4.0 — PORTA DE LICENÇA COMPARTILHADA (demanda 8b2d37d7, C4 do soft
// launch). FUNCIONALIDADES_LIBERADAS / carregarFuncionalidadesLiberadas() /
// podeUsar() / rzMostrarBloqueio() existiam só no <script> inline do
// index.html; o cofre.html nunca definia window.podeUsar, então todo gate
// defensivo do Cofre (window.podeUsar ? … : true) caía no permissivo e os
// botões "Novo ativo" abriam o formulário sem cadeado (quem barrava era a
// trigger no INSERT, com texto cru do Postgres). A lógica mudou-se para cá,
// SEM mudança de regra: mesma RPC (fn_funcionalidades_liberadas), mesmos
// textos, mesmo "código ausente do catálogo = liberado" (o furo 1 da
// 70159adb segue registrado lá; não entra nesta fatia).
//   · carregarFuncionalidadesLiberadas(dbAuth, clienteId, perfil, {toast})
//   · recarregarFuncionalidadesLiberadas() — mesma empresa/perfil da última
//     carga (usado depois de criar um item que consome cota)
//   · podeUsar(codigo) / rzMostrarBloqueio(codigo)
//   · aplicarCadeados(raiz) — todo elemento com data-rz-codigo ganha
//     .rz-off + aria-disabled + title com o motivo (ACE-04: bloqueado
//     aparece com cadeado e motivo, não some)
//   · instalarPortaGlobal({dbAuth, clienteId, perfil, toast}) — para hosts
//     que não têm porta própria (cofre.html standalone): publica
//     window.podeUsar/rzMostrarBloqueio e recarrega ao voltar para a aba.
// O index.html passou a delegar para cá (v1.248.0): uma lógica só (CAN-03).
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.1 … v1.3.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.3.1 · 07/09/2026
//
// v1.3.1 — CORREÇÃO: a v1.3.0 fazia select('...cota_tipo') direto em
// `funcionalidades`, coluna derrubada horas depois na unificação com
// comercial.categoria_licenca (migration
// unificar_categoria_licenca_fn_uso_funcionalidade_v1). O select falhava
// (capturado pelo try/catch), então TODA linha caía no fallback: nome
// técnico bruto em vez de nome comercial, e "mensal" pra tudo (a Rumo
// mostraria "49/50 no mês" em vez de "49/50 em uso"). Corrigido: busca só
// nome_comercial ali; cota_tipo agora deriva de id_categoria (que já vem
// de plano_funcionalidade) + comercial.categoria_licenca.item, com a
// MESMA regra que fn_funcionalidades_liberadas usa no banco.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.3.0 · 07/09/2026
//
// v1.3.0 — E.3.1: cada limite mostra o tipo de cota (no mês / em uso / MB),
// lido de funcionalidades.cota_tipo (E.3), e o número fica âmbar a partir de
// 80% e vermelho no limite. fn_verificar_limite já conta por tipo desde a
// migration e3_cota_tipo_e_uso_por_tipo_v1 — aqui só o rótulo mudou.
//
// Versão anterior: 1.2.1 · 06/09/2026
//
// v1.2.1 — constante VERSAO sincronizada com o header (estava presa em uma
// versão anterior desde o bump do header; ⚙️ › Versões lia a constante e
// acusava "cache segurou" sem haver cache). gerar_versoes.py v1.3 agora
// trava a entrega se header ≠ VERSAO.
//
// Versão anterior: 1.2.0 · 06/09/2026
//
// v1.2.0 — gramática (REGRAS §6): caixa alta fora ("Plano atual", "Limites do plano"),
// cards .rz-card com .rz-card-h, rótulos em sentence case. Lógica intocada.
//
// v1.1.0 — pedido explícito: "resolva as pendências de cores listadas".
// 3 usos de emerald-* trocados: barra de uso (era bg-emerald-500, é
// status semântico — DS §14 — virou var(--success), par de
// var(--danger)/var(--warning) que os outros 2 estados já usavam
// hardcoded fora de token também, corrigidos junto); nome do plano e
// status viraram var(--pine).
//
// v1.0.0 — PRIMEIRA VERSÃO. Extraído de index.html (Beta v1.63.0 —
// inicializarLicenca()/carregarLicencaAtual()) pra módulo compartilhado —
// pedido explícito do usuário: Pessoas/Minha Empresa/Licença/Sobre são
// telas de ADMINISTRAÇÃO DO CLIENTE (empresa), não do módulo Imóveis —
// hoje moram só dentro de index.html, mas o Cofre (e módulos futuros)
// também precisam delas. Em vez de duplicar HTML/lógica em cada app (o
// que index.html v1.62.3 já vinha evitando com um deep-link pra cá —
// ?ir=tab-licenca — como remendo temporário), este módulo vira a ÚNICA
// fonte: qualquer host importa e chama montarAbaLicenca(). Começando por
// Licença e Sobre (menos funções/elementos); Pessoas e Minha Empresa
// ficam pra uma próxima rodada, mesmo padrão.
//
// MUDANÇA DE CONCEITO nesta extração (não é só mover código de lugar):
// a versão antiga buscava só a licença do módulo 'imoveis', hardcoded
// (`.eq('modulo', 'imoveis')` em 3 pontos diferentes de index.html).
// Essa tela agora é de administração GERAL do cliente, então busca TODAS
// as licenças do cliente_id, sem filtro de módulo. Confirmado contra o
// banco ao vivo (Supabase MCP, 26/08/2026): hoje são 10 clientes com
// licença só de 'imoveis' e 1 cliente com 'imoveis'+'gestao' — ou seja,
// pra quase todo mundo o resultado visual continua sendo exatamente 1
// card, idêntico a antes. Mas quando o Cofre (ou outro módulo futuro)
// ganhar sua própria linha em `licencas`, ela aparece aqui sozinha, sem
// precisar tocar neste arquivo de novo.
//
// Diretriz Arquitetural (mesma já usada no Cofre — ver cofre-api.js, e
// em comunicacoes-app.js dentro do próprio index.html): este módulo NÃO
// cria seu próprio cliente Supabase. Recebe `dbAuth` (o client já
// autenticado do app hospedeiro) por parâmetro em toda função — evita
// abrir uma 2ª sessão/round-trip de auth dentro da mesma página. Quem
// hospeda (index.html, cofre.html, ou um módulo futuro) é quem decide
// COMO obtém esse client; este arquivo só usa o que recebe.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/comum-minha-empresa.js`

//
// v1.23.0 (29/11/2026, sessão 20261129-1702-aviso-cobranca, demanda a32cff71; FICHA_AVISO_COBRANCA_PIX_RAIZ v1.1.0, de acordo do Nicola
// 29/11 15:37 e 17:02) — a ficha da conta ganha "Chave Pix" (só no tipo Conta) e o favorecido; grava por fn_conta_pix_salvar, que
// normaliza CPF, CNPJ, e-mail, telefone e chave aleatória. A chave da conta é a que o Aviso de cobrança mostra ao inquilino, na ordem
// imóvel × proprietário > administradora > pessoa > empresa. A linha da conta mostra "Pix". Conta de parte externa aparece com o nome
// dela. Versão anterior: 1.22.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.22.0 … v1.22.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.22.0 (14/11/2026, sessão 20261114-1045-crm-f2b-2, demanda 09277cba; FICHA_CRM_AGENDA_OCUPACAO_RAIZ v1.2.0 E5 + PLANO_EXECUCAO_CRM
// F2B_A_F4 v1.0.1, entrega 2) — Rotinas e alertas ganha a linha "Pedidos de reserva e reunião": prazo em horas (1 a 168, padrão 12)
// que um pedido fica aguardando antes de expirar (clientes.pedido_validade_horas). Muda quem aprova pedidos (agenda.aprovar).
// --------------------------------------------------------------------------
// Versões anteriores (v1.21.0 … v1.21.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.21.0
//
// v1.21.0 (19/10/2026, sessão 20261018-2344-temas, demanda 91a30125; FICHA_ROTINAS_E_ALERTAS_POR_TEMA_RAIZ v1.0.0, de acordo
// do Nicola 18/10 23:44) — chip Rotinas vira "Rotinas e alertas": uma linha por TEMA (Fiscal, Contador, Cartões, Contratos,
// Ativos, Itens de controle, Programas, Mercado), só os que o plano libera, lidos de fn_empresa_temas_listar. Cada tema tem o
// seletor de Alertas (liga/desliga os avisos do tema para a empresa inteira — app, robô e convite diário) e, quando tem,
// o de Rotina (as mesmas de antes). Alertas só o administrador muda; rotinas, administrador e operador (o banco confere).
// --------------------------------------------------------------------------
// Versões anteriores (v1.20.0 … v1.20.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.20.0 · 15/10/2026
//
// v1.20.0 (15/10/2026, sessão 20261014-2245-ia-integrada, demanda 4a28ad50; FICHA_CONTABILIDADE_ROTINA_CONTADOR_RAIZ v1.1.0, de
// acordo do Nicola 14/10 22:43 e 23:00) — ao ligar a rotina "Envio ao contador", a folha "Quais ativos entram?" lista os
// ativos que estão fora da contabilidade (lido do cadastro de cada um) com Todos · Escolher (marcar um a um) · Agora não;
// grava por fn_ativos_contabilidade_definir (sub-ativo acompanha o principal; pessoa e pet nunca entram). Com a rotina
// desligada, o banco já faz o ativo novo nascer fora (trigger trg_cofre_ativos_vida_fora_contabil v2).
// --------------------------------------------------------------------------
// Versões anteriores (v1.19.0 … v1.19.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.19.0 · 14/10/2026
//
// v1.19.0 (14/10/2026, sessão 20261014-2215-ajustes-9d, demanda a05ad2ee; teste do Nicola 14/10 22:12 — "no menu ativos achei
// uns itens ainda grandinhos") — textos dentro de condição (sub/titulo com ? :) e dicionários de descrição também no limite
// da D6 (ação 24, descrição 28). Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.18.0 … v1.18.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.18.0 · 14/10/2026
//
// v1.18.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.17.0 … v1.17.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.17.0 · 14/10/2026
//
// v1.17.0 (14/10/2026, sessão 20261014-1355-cartao-adicional, demanda c63d7f9f; FICHA_CARTAO_ADICIONAL_F10_F11 v1.1.0, de
// acordo do Nicola 14/10 13:52) — a ficha da conta ganha o tipo "Cartão adicional" (só com titular pessoa): escolhe o cartão
// principal (fechamento e vencimento são os dele) e a conta em que o adicional cai — o padrão é a conta de quem usa
// (R4: dívida dela no Balanço; trocando para a conta do titular do principal, vira despesa dela sem cobrança). Na lista,
// o adicional mostra "adicional do <principal>".
// --------------------------------------------------------------------------
// Versões anteriores (v1.16.0 … v1.16.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.16.0 · 13/10/2026
//
// v1.16.0 (13/10/2026, sessão 20261013-2320-conta-via-item, demanda 47eed96b; de acordo do Nicola 13/10 23:17: "retirar.
// deixar apenas pelos ativos") — Minha empresa › Contas perde o "+": conta e cartão novos nascem pelo item de controle
// (cofre-controles.js 1.55.0). A lista continua (editar, encerrar, excluir). abrirFichaConta ganha fixarEmpresa (titular
// Empresa preso, usado pelos Controles da empresa).
// --------------------------------------------------------------------------
// Versões anteriores (v1.15.0 … v1.15.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.14.0 · 10/10/2026
//
// v1.14.0 (UX F2.5b-2, demanda 639bbcd0, sessão 20261003-1707-ux-base; ajustes pedidos pelo Nicola no teste de
// 10/10 01:11) — a ficha segue o padrão de chips do app:
//   · a quantidade do que falta vai no chip (Resumo, Dados, Fiscal e Pix: "Dados 1", com o tom --warning, igual aos
//     chips de Contratos e da Configuração inicial); o cabeçalho deixa de mostrar "n de 8" e passa a mostrar o
//     documento e a cidade da sede;
//   · Rotinas e Controles viram chips separados (o host passa o box Controles com pane 'controles');
//   · "Salvar dados da empresa" fica logo depois dos campos que ele salva: no fim de Dados e, em Fiscal e Pix, antes
//     do card Contas (que salva sozinho);
//   · o texto "Estes dados saem nos recibos…" sai do rodapé solto e vai para dentro do card do Resumo;
//   · atalhos que rolam até cme-rotinas-card ou cme-pix-card (Financeiro, links do bot) abrem o chip antes de rolar.
// --------------------------------------------------------------------------
// Versões anteriores (v1.13.0 … v1.13.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.13.0 · 10/10/2026
//
// v1.13.0 (UX F2.5b, demanda 639bbcd0, sessão 20261003-1707-ux-base; plano F2.5 aprovado pelo Nicola 09/10 23:5x;
// ESTUDO 9A.4) — Minha empresa vira ficha com chips: cabeçalho de entidade com a completude ("6 de 8 itens
// configurados") e os chips Resumo · Dados · Fiscal e Pix · Rotinas · Documentos, um assunto por chip.
//   · Resumo: o que está configurado e o que falta, cada linha leva ao chip e ao campo certo.
//   · Dados: Identificação, Endereço da sede, Recibos (papel na locação e logo) e Assinatura.
//   · Fiscal e Pix: Pix, Perfil fiscal e societário, cidade impressa no recibo e o card Contas (intocado, etapa 6).
//   · Rotinas e Documentos: os boxes do app (Controles e Documentos da empresa) entram por ctx.extras — o módulo
//     só mostra/esconde; quem monta continua sendo o index (cofre-documentos/cofre-controles).
//   · O chip com algo faltando leva o ponto --warning; "Salvar dados da empresa" aparece em Dados e Fiscal e Pix.
//   Todos os ids de campo e os handlers continuam iguais.
// --------------------------------------------------------------------------
// Versões anteriores (v1.12.0 … v1.12.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.11.2 · 07/10/2026
//
// v1.11.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.11.0 … v1.11.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.11.0 · 07/10/2026
//
// v1.11.0 (07/10/2026, sessão 20261007-0910-financeiro, demanda f3e6cd27 — P5a, fichas F1–F5
// com de acordo do Nicola 07/10 09:09): a ficha da conta ganha "Tipo" (Conta · Cartão de
// crédito · Caixa), escolhido na criação e fixo depois (o banco recusa trocar). Cartão pede dia
// do fechamento, dia do vencimento e a conta que paga a fatura; não tem "Conciliar extrato" (o
// que se concilia é a conta que paga). Lista mostra ícone de cartão e "fecha dia X · vence dia
// Y"; "Definir como padrão" só aparece para conta. Regra no banco (fn_conta_salvar com
// p_tipo/p_dia_fechamento/p_dia_vencimento/p_conta_pagadora_id). Versão anterior: 1.10.1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.10.1 … v1.10.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.10.1 · 04/10/2026
//
// v1.10.1 (04/10/2026, sessão 20261004-1540-financeiro, demanda f3e6cd27 — teste
// da P4a, de acordo do Nicola): "Excluir conta" sempre aparece nas ações da
// conta (fn_conta_excluir). Sem movimento, apaga; com movimento, o banco
// responde explicando e sugerindo "Encerrar conta". "Encerrar" também passa a
// aparecer na padrão de uma pessoa (o banco aceita quando é a única conta
// dela). A padrão da empresa continua protegida. Versão anterior: 1.10.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.10.0 … v1.10.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.10.0 (04/10/2026, sessão 20261004-1245-financeiro, demanda f3e6cd27 — P4a,
// fichas A1–A6 aprovadas pelo Nicola 12:43) — card novo "Contas" no fim da
// tela: a "Conta da empresa" (P3) e as contas de cada pessoa. "+" abre a ficha
// da conta em Sheet (nome, titular, banco, 4 finais, contabilidade,
// conciliação); toque na linha abre Editar / Definir como padrão / Encerrar.
// Toda regra mora no banco (fn_contas_listar, fn_conta_salvar,
// fn_conta_definir_padrao, fn_conta_encerrar — as mesmas que o bot chama).
// Sem Premium, o card mostra só a conta da empresa e uma linha com cadeado e
// o motivo (ACE-04). Versão anterior: 1.9.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.9.0 … v1.9.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.9.0 (F0.2b do PLANO_UX, demanda 9e4aca28, sessão 20261003-1707-ux-base; UXR-29/30) — zero diálogo nativo: remover logo e remover assinatura viram
// perguntar() do cofre-ui (Sheet com item vermelho).
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.8.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.8.0 · 01/10/2026
//
// v1.8.0 (F12, demanda 3a1a5ef5, aprovada em 01/10/2026) — card novo "Pix para
// cobrança de aluguel": Chave Pix (clientes.pix_chave) e Nome do recebedor
// (clientes.pix_recebedor_nome; vazio = nome da empresa). Colunas já existiam
// (F10). A cidade do Pix vem do endereço da sede. Hoje a chave é usada na
// cobrança de aluguel pelo WhatsApp, de forma opcional na hora de cobrar.
// Mesmo salvar de sempre (salvarDadosEmpresa). Versão anterior: 1.7.0.
//
// v1.7.0 (frente fiscal, Fase 2 — demanda 976fcbf6) — card "Perfil fiscal e
// societário" ganha "Inscrição municipal" (clientes.inscricao_municipal,
// coluna nova, opcional; até 30 caracteres, conferido também no banco).
// Mesmo salvar de sempre (salvarDadosEmpresa). Quem emite a nota
// (fiscal_responsavel_emissao) fica para a tela Fiscal, fases seguintes.
//
// v1.6.0 (Fase R / Entrega R.2, 20/09/2026) — Card "Rotinas": lista as 5
// rotinas de empresa do catálogo (cofre_controle_subtipos, tipo='rotina',
// titular_escopo 'empresa' — fechamento mensal, envio ao contador, NFS-e
// da competência, relatório da carteira, indicadores de mercado) via
// fn_rotinas_empresa_listar. Toque na linha abre Sheet de ações (⋮,
// abrirSheetAcoes já global no host) com "Ligar rotina" (codigo
// cofre.controles.criar — ACE-01: aparece travada com cadeado/motivo se o
// plano não incluir, igual a qualquer outro item do catálogo) ou "Desligar
// rotina". Camada de dados nova (buscarRotinasEmpresa/ligarRotinaEmpresa/
// desligarRotinaEmpresa) chama fn_rotina_empresa_ligar/fn_rotina_empresa_
// desligar/fn_rotinas_empresa_listar (migration rotinas_funcoes_ligar_
// desligar_listar_v1). Segue o mesmo princípio do resto do arquivo: módulo
// não pressupõe host, mas usa window.abrirSheetAcoes/window.renderStatus/
// window.podeUsar (via codigo na ação) quando disponíveis, com fallback
// degradado (toast "só disponível dentro do app principal") quando não.
//
// v1.5.0 (A.5.1, 09/09/2026) — CEP, telefone, e-mail e site da empresa:
// colunas criadas em `clientes` (migration a5_1_clientes_cep_telefone_email_
// site_v1, CHECK de CEP 8 dígitos e e-mail). Campos no card de contato e
// de endereço; CEP salvo só com dígitos.
//
// Versão anterior: 1.4.0 · 06/09/2026
//
// v1.4.0 — TELA COMPLETA NA GRAMÁTICA (print do Nicola 20:16: "modelo antigo
// com formatação ruim; traga os campos completos"). Formulário reescrito no
// catálogo .rz-f/.rz-f2/.rz-seg (antes era Tailwind solto: alturas e labels
// desiguais). 4 cards: Identificação (natureza PF/PJ em segmento → rótulo e
// máscara CPF/CNPJ, responsável, pessoa de contato) · Endereço da sede (UF em
// select, código IBGE do município) · Recibos e documentos (cidade do recibo,
// papel na locação, LOGO com upload reduzido no navegador) · Perfil fiscal e
// societário (regime tributário, distribuição de lucros — enums do banco).
// Todos os campos são colunas que JÁ existem em `clientes`; nenhuma coluna
// nova (regra do Nicola). Sem coluna no banco, logo fora da tela: CEP,
// telefone, e-mail e site da empresa — decisão pendente (PENDÊNCIAS A.5).
// Gate parametros.empresa.editar: sem permissão, tudo em leitura (inputs
// desabilitados, botões de upload também). Documento gravado com máscara.
// Índice também passou a recarregar CONFIG_CLIENTE.logoUrl após salvar.
//
// v1.3.1 — 06/09/2026 · constante VERSAO sincronizada.
//
// v1.3.1 — constante VERSAO sincronizada com o header (estava presa em uma
// versão anterior desde o bump do header; ⚙️ › Versões lia a constante e
// acusava "cache segurou" sem haver cache). gerar_versoes.py v1.3 agora
// trava a entrega se header ≠ VERSAO.
//
// Versão anterior: 1.3.0 · 06/09/2026
//
// v1.3.0 — layout na gramática (print do Nicola): tabhead com descrição, card
// "Dados da empresa" com .rz-card-h, labels leves, assinatura em card próprio.
//
// v1.2.0 — gramática: botões no catálogo (Salvar = rz-btn-1, assinatura = rz-btn-2 + rz-ico-btn),
// sentence case; gate parametros.empresa.editar (sem permissão = só leitura, com motivo).
//
// v1.1.0 — pedido explícito: "resolva as pendências de cores listadas".
// bg-emerald-600 (único uso deste arquivo) trocado por var(--pine) —
// era o botão de ação principal (Salvar), token certo por definição
// (DS §12: "Ação principal → background:var(--pine)").
//
// v1.0.0 — PRIMEIRA VERSÃO. Extraído de index.html (dev_carregarDadosEmpresa()/
// dev_salvarDadosEmpresa()/processarUploadAssinatura()/calcularLimiarOtsu()/
// salvarAssinaturaProcessada()/apagarAssinatura(), Beta v1.64.0) pra
// módulo compartilhado — pedido explícito: "faz também Minha Empresa e
// Pessoas" (mesma sessão/motivo de comum-sobre.js/comum-licenca.js — ver
// changelog completo lá, não repetido aqui).
//
// DIFERENÇA em relação à versão original: o índex.html lia/escrevia
// direto em CONFIG_CLIENTE (objeto global carregado no login). Este
// módulo NÃO depende de CONFIG_CLIENTE existir no host — busca a linha
// de `clientes` sozinho (mesmo princípio de comum-licenca.js: módulo
// compartilhado não pressupõe variável global de nenhum host
// específico). Depois de salvar, chama `ctx.onBrandingAtualizado?.()`
// pra avisar o host que pode querer atualizar CONFIG_CLIENTE/branding
// (index.html usa isso pra refletir no recibo em PDF; Cofre não tem
// recibo, então simplesmente não passa esse callback).
//
// Diretriz Arquitetural: não cria seu próprio cliente Supabase — recebe
// `dbAuth` já autenticado do host, por parâmetro (ver nota completa em
// comum-licenca.js).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/comum-pessoas.js`

// Versão anterior: 1.215.0 · 16/10/2026
//
// v1.215.0 (16/10/2026, sessão 20261016-0053-carga-silva, demanda 9404081c; pedido do Nicola 16/10 00:57) — Perfil de acesso,
// Criar acesso e Vincular login existente voltam a funcionar: a escolha do perfil pedia a coluna "nome", que a tabela perfis
// não tem; o select falhava, a lista vinha vazia e aparecia o aviso enganoso "só dentro do app principal". Agora lê
// codigo/descricao, mostra o nome do perfil pelo rótulo e, se falhar, diz que não carregou os perfis.
// --------------------------------------------------------------------------
// Versões anteriores (v1.214.0 … v1.214.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.214.0 · 14/10/2026
//
// v1.214.0 (14/10/2026, sessão 20261014-2215-ajustes-9d, demanda a05ad2ee; teste do Nicola 14/10 22:12 — "no menu ativos achei
// uns itens ainda grandinhos") — textos dentro de condição (sub/titulo com ? :) e dicionários de descrição também no limite
// da D6 (ação 24, descrição 28). Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.213.0 … v1.213.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.213.0 · 14/10/2026
//
// v1.213.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.212.0 … v1.212.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.212.0 · 14/10/2026
//
// v1.212.0 (14/10/2026, sessão 20261014-0010-ativo-pessoa, demanda d6a6f577; de acordo do Nicola 14/10 00:08) — ações da
// pessoa ganham "Ativo da pessoa": abre o ativo vida ligado a ela; sem ativo, oferece ligar a um ativo vida que ainda
// não tem pessoa (fn_ativo_pessoa_vincular) ou criar o ativo dela já ligado (fn_ativo_pessoa_garantir). Não cria pessoa.
// --------------------------------------------------------------------------
// Versões anteriores (v1.211.0 … v1.211.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.211.0 · 13/10/2026
//
// v1.211.0 (13/10/2026, sessão 20261013-2320-conta-via-item, demanda 47eed96b; de acordo do Nicola 13/10 23:17) —
// Pessoas › Contas perde o "+": conta e cartão da pessoa nascem no ativo dela › Controles › + › "Conta ou cartão"
// (cofre-controles.js 1.55.0). Ficam a lista (editar/encerrar) e o "Quem ela vê".
// --------------------------------------------------------------------------
// Versões anteriores (v1.210.0 … v1.210.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.210.0 · 11/10/2026
//
// v1.210.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda 7c5c4c65; F13.8, ficha v1.4.0 e protótipo v1.3.0; de acordo do Nicola 11/10 22:55) — com o controle de
// partes nas retiradas extraordinárias ligado na empresa, a ficha da pessoa mostra "Parte nas retiradas extraordinárias".
// A parte é definida em Minha empresa › Rotinas; o formulário da pessoa não envia parte_retiradas.
// --------------------------------------------------------------------------
// Versões anteriores (v1.209.0 … v1.209.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.209.0 · 11/10/2026
//
// v1.209.0 (fase 5 do plano de marca e ramos, demanda 680ee9f8; Nicola 11/10 18:47 "Sobre ramo por pessoa, estou de
// acordo"; FICHA_RAMO_PADRAO_PESSOA_RAIZ v1.0.0) — "Abrir o app em" no grupo Acesso da pessoa: escolhe o ramo em que
// ela entra no app (Todo o patrimônio ou um ramo contratado). Aparece para quem tem login, quando a empresa tem 2+ ramos,
// para a própria pessoa ou admin/master. Grava por fn_pessoa_ramo_padrao_definir (coluna pessoas.ramo_padrao).
// --------------------------------------------------------------------------
// Versões anteriores (v1.208.0 … v1.208.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.208.0 · 10/10/2026
//
// v1.208.0 (ajuste da etapa 6 · E, demanda b4b047fd; teste do Nicola 10/10 23:50) —
//   · os números dos chips acompanham o texto digitado na barra ("Filtro só não atualizou os chips");
//   · o toque na pessoa volta a abrir a LISTA de ações (como era o ⋮), agora em grupos Dados · Acesso · Comunicação ·
//     Atividade ("prefiro como estava: ao clicar abrir uma lista com as opções"); a ficha com chips sai e "Ver dados"
//     abre a ficha de leitura de antes; a pressão longa sai ("eliminar o segurar pra abrir o menu"). A linha volta a
//     ter o ⋮ à direita (o toque abre ações), junto do status Acessa / Sem acesso.
// --------------------------------------------------------------------------
// Versões anteriores (v1.207.0 … v1.207.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.207.0 · 10/10/2026
//
// v1.207.0 (UX etapa 6 · E, demanda b4b047fd, sessão 20261003-1707-ux-base; protótipo PROTOTIPO_FINANCEIRO_PESSOAS_ETAPA6
// aprovado pelo Nicola 10/10 22:43, "Pode corrigir e avançar" 23:32) — Pessoas e acessos no padrão de Partes:
//   · topo com a barra digitável (nome, e-mail, WhatsApp ou função; rzBuscaInline do index) e o "+";
//   · chips por perfil, só os que existem, com o número, e "Sem acesso" (quem não entra no app);
//   · linha: "perfil · função" e o status à direita (Acessa / Sem acesso); o toque abre a ficha, a pressão longa
//     abre o ⋮ de sempre (abrirAcoesPessoa, intocado);
//   · ficha com chips Dados · Acesso · Comunicação · Atividade — as ações do ⋮ distribuídas por assunto, com a mesma
//     checagem de acesso (codigo) e as mesmas travas de master/admin. Novo no Acesso: "Convidar pelo WhatsApp" (só
//     para quem tem login e WhatsApp; abre o WhatsApp com o convite, nada é gravado).
//   Fora do app (cofre.html sem a barra/sheet do index), a lista cai no comportamento de antes.
// --------------------------------------------------------------------------
// Versões anteriores (v1.206.0 … v1.206.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.206.0 · 08/10/2026
//
// v1.206.0 (UX F2.7c-2, demanda b8602a3a, sessão 20261003-1707-ux-base; plano F2.7c-2 aprovado pelo Nicola 08/10 14:04) — Pessoas e acessos no
// padrão: esqueleto no lugar de "Carregando…" (lista e acessos recentes); formulário da pessoa com o
// campo único (.rz-f, rótulo acima) e E-mail/WhatsApp em .rz-f2 (uma coluna no celular); sheet de
// Comunicações da pessoa com as linhas de Minhas notificações (.rz-pref-2l) e o interruptor
// .rz-switch (estado em aria-checked, sem cor em style).
// --------------------------------------------------------------------------
// Versões anteriores (v1.205.0 … v1.205.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.205.0 · 08/10/2026
//
// v1.205.0 (UX F2.7b, demanda b8602a3a, sessão 20261003-1707-ux-base; plano F2.7 aprovado pelo Nicola 07/10 20:05; achado do teste da F2.7a em 08/10 08:12) — Pessoas sem ninguém
// cadastrado usa a caixa rzVazio do app ("Quem usa o Raiz com você" + "Adicionar pessoa" para quem pode
// gerenciar). Pessoa que não se achou e o cofre.html avulso (sem rzVazio) mantêm o vazio de antes.
// --------------------------------------------------------------------------
// Versões anteriores (v1.204.1 … v1.204.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.204.2 · 07/10/2026
//
// v1.204.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.204.0 … v1.204.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.204.0 · 04/10/2026
//
// v1.204.0 (04/10/2026, sessão 20261004-1245-financeiro, demanda f3e6cd27 — P4a,
// aprovada pelo Nicola 12:43) — contas da pessoa: card "Contas" na ficha e ação
// "Contas" no ⋮. Mostra as contas de que a pessoa é titular (criar, editar,
// padrão, encerrar — mesma ficha de Minha empresa) e "Quem ela vê": Todas ·
// Só as dela · As dela e as da empresa (fn_pessoa_escopo_contas_definir, só
// master). Master sempre vê todas. Sem Premium, a ação aparece com cadeado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.203.0 … v1.203.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.203.0.
//
// v1.203.0 (F0.2b do PLANO_UX, demanda 9e4aca28, sessão 20261003-1707-ux-base; UXR-29/30) — zero diálogo nativo: excluir pessoa vira perguntar() (Sheet,
// item vermelho); tirar acesso não pergunta mais e ganha "Desfazer" (devolve login e perfil);
// o prompt() de perfil fora do app virou aviso.
// --------------------------------------------------------------------------
// Versões anteriores (v1.202.0 … v1.202.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.202.0 · 04/10/2026
//
// v1.202.0 (F0.3, demanda 29bed5eb, sessão 20261003-1707-ux-base, "de acordo opção 1" do
// Nicola 03/10 23:57) — "Vincular login existente" deixa de pedir o UUID do Supabase
// (texto interno vazando para o cliente, ESTUDO §4.3) e pede o e-mail do login. O vínculo
// passa pela função nova fn_pessoa_vincular_login_por_email (migration
// ux-base-f03_vincular_login_email_v1): confere admin/master da empresa, perfil protegido
// só pelo master, login já ligado a outra pessoa, e grava o log no banco. O update direto
// em pessoas.user_id pelo navegador sai.
// --------------------------------------------------------------------------
// Versões anteriores (v2.1.0 … v2.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.201.0 · 18/09/2026
//
// v2.1.0 (COMUM_PESSOAS_VERSAO) / v1.201.0 (VERSAO, header) — 2 ajustes
// pedidos pelo Nicola em cima da reescrita v2.0.0:
//   1. "Remover acesso ao sistema" travava só pro master (perfilTravado) —
//      agora trava pra admin TAMBÉM (protegidoExclusao), mesma proteção
//      já usada em "Excluir pessoa". Reforçado com 2ª trava dentro de
//      desvincularAcessoPessoa() (mesmo padrão de excluirPessoa()).
//   2. "Comunicações", quando a linha é a PRÓPRIA pessoa logada, agora
//      abre window.abrirPreferenciasComunicacao() — a tela "Minhas
//      notificações" de index.html, redesenhada nesta mesma leva pra
//      salvar cada aviso na hora (toggle liga/desliga, sem botão de
//      salvar em lote) e usar o MESMO padrão visual nas duas seções
//      (Alertas e avisos automáticos · Comunicações da Raiz). Pra outra
//      pessoa (fluxo admin), continua abrindo abrirComunicacoesPessoaSheet()
//      local — só essa também ganhou o mesmo toggle com salvamento
//      imediato (a Raiz não se aplica a conta de terceiro, então essa
//      seção não entra aqui, só os avisos/alertas).
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v2.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.200.0 · 18/09/2026
//
// v2.0.0 (COMUM_PESSOAS_VERSAO) / v1.200.0 (VERSAO, header) — pedido
// explícito do Nicola (18/09/2026): "A tela de pessoas ficou no formato
// antigo de leiaute, fora do padrão. Deve ser totalmente reescrita."
// REESCRITA TOTAL da camada de apresentação (render + interação). A
// camada de dados NÃO mudou — listarPessoas/buscarModulosPorPerfil/
// buscarProativasDisponiveis/buscarPreferenciasComunicacao/
// FREQUENCIA_OPCOES continuam com a mesma consulta e o mesmo formato de
// retorno (index.html "Minhas notificações", linha ~9219, importa 3
// delas direto — contrato preservado).
//
//   SAIU (gramática antiga, herdada do app-dev original, Tipo A):
//   - Cartão com expansão inline (toggle .hidden) + <input> nativos
//     sempre no DOM → virou Sheet de formulário (abrirFormPessoaSheet),
//     mesmo padrão do módulo Partes (index.html, abrirFormParteSheet).
//   - Botão único "Salvar pessoas" salvando TODOS os cartões de uma vez
//     (já apontado como frágil no changelog do v1.2.0 desta mesma
//     versão anterior — um re-render externo podia descartar edição não
//     salva) → cada pessoa salva por si, ao tocar "Salvar"/"Cadastrar"
//     no próprio Sheet. Sem "linha fantasma" pra pessoa nova: o "+"
//     abre o Sheet de nova pessoa direto — só existe 1 tipo de cadastro
//     aqui, mesmo padrão do "+" de Partes (não precisa de Sheet de
//     ações antes, só faz sentido pra "+" com mais de 1 opção, como em
//     Financeiro).
//   - Lápis/lixeira redondos (v1.4.0) e ⋮ solto → toda ação mora agora
//     no ⋮ único da linha (abrirAcoesPessoa · Sheet de ações), incluindo
//     Editar — "não existe terceiro ícone" (REGRAS_EXPERIENCIA §8).
//   - Badges de módulo (Imóveis/Cofre/Gestão) em cor Tailwind crua
//     (bg-blue-50 etc., achado antigo de UI/cor) saíram da linha (linha
//     não tem espaço pra chip por design, §8) e viraram texto dentro da
//     Ficha (.rz-kv "Acesso a módulos").
//   - Seção "Comunicações (avisos automáticos)" inline + botão de salvar
//     próprio (v1.1.0/v1.2.0) → Sheet de formulário dedicado
//     (abrirComunicacoesPessoaSheet), aberto pelo ⋮. Mesma consulta e
//     mesma gravação em pessoa_preferencias_comunicacao, zero mudança
//     de dado.
//   - "Acessos recentes" (div colapsável, v1.7.0) → Sheet de leitura
//     dedicado (abrirAcessosPessoaSheet), mesmo carregarAcessosDaPessoa
//     lazy de sempre (LGPD — minimização, só busca ao abrir).
//   - alert()/confirm()/prompt() nativos saíram de quase todo fluxo —
//     ficaram só os confirm() dos 2 DELETEs irreversíveis (excluir
//     pessoa, remover acesso), mesmo padrão aceito em excluirParte()
//     (index.html) pra ação destrutiva real.
//
//   NOVO — linha da lista (.rz-row), igual ao padrão de Partes: ícone
//   (user · shield-check se master) · nome · "Perfil · função" (1 fato +
//   1 contexto, §8) · toque na linha abre a Ficha (abrirFichaPessoa,
//   Sheet de leitura com .rz-card/.rz-kv), ⋮ abre o Sheet de ações.
//
//   ACHADO DE GOVERNANÇA (registrado, não corrigido nesta entrega —
//   fora do escopo de "reescrever a tela de Pessoas do App"):
//   cofre.html é página HTML separada (não carrega o <script> do
//   index.html) e NÃO define abrirSheet/abrirSheetAcoes/abrirSheetForm/
//   podeUsar/renderStatus — mesma lacuna já documentada no próprio
//   changelog de cofre.html v1.25.9 pra outras classes .rz-*. Este
//   módulo é compartilhado (montarPessoasCofre() em js/cofre-app.js
//   também o monta): dentro do Cofre standalone, toda ação que dependa
//   de Sheet (editar dados, perfil, comunicações, acessos recentes,
//   criar/vincular/remover acesso, e a própria Ficha de leitura) mostra
//   o mesmo aviso "Ações disponíveis só dentro do app principal." que
//   cofre-controles.js/cofre-ativos.js/cofre-documentos.js já usam pras
//   próprias ações Sheet-dependentes — NÃO é regressão desta entrega, é
//   o mesmo padrão de degradação já aceito no resto do Cofre (ver
//   demanda nova registrada nesta entrega). A lista de pessoas continua
//   visível lá. ctx continua 100% retrocompatível: nenhum campo novo
//   obrigatório, o call site do Cofre não muda.
//
// Versão anterior: 1.199.0 · 17/09/2026
//
// v1.7.0 (COMUM_PESSOAS_VERSAO) / v1.199.0 (VERSAO, header) — bc9df144,
// item 2 (17/09/2026): "aba Pessoas" ganha auto-filtro. ctx novo e todo
// OPCIONAL (pessoaId/autoFiltro/podeVerTodas/carregarAcessosDaPessoa) —
// call site do Cofre (js/cofre-app.js, montarPessoasCofre) não passa
// esses campos e continua exatamente como estava, sem autoFiltro.
//   - autoFiltro=true (App > Conta > Pessoas, novo call site em
//     index.html): por padrão renderLista() mostra só a pessoa cujo id é
//     ctx.pessoaId; quem tem podeVerTodas=true (calculado no host a
//     partir do codigo pessoas.ver_todas — perfil master da própria
//     empresa) vê todo mundo, com as mesmas regras de sempre (master
//     oculto de quem não é master).
//   - "+" (nova pessoa) e o rótulo do botão de salvar só aparecem/mudam
//     quando podeGerenciarOutras (= !autoFiltro || podeVerTodas) — no
//     modo "só eu" não faz sentido cadastrar outra pessoa.
//   - Novo atalho "Acessos recentes" por pessoa (acessosRecentesHtml()),
//     lazy (só busca ao expandir — minimização de dados, LGPD): usa o
//     callback ctx.carregarAcessosDaPessoa(pessoaId), que o host injeta
//     reaproveitando a MESMA consulta de log_acessos que alimentava a
//     extinta tela "Logs do Sistema" do app-dev — nenhuma lógica de
//     consulta nova, só um ponto de entrada por pessoa em vez de
//     multi-pessoa com filtros.
//   - Esta seção só aparece quando ctxUi.autoFiltro é true — o Cofre
//     nunca a vê.
//
// v1.6.0 — MOTOR CENTRAL DE ALERTAS, Fase 5: buscarProativasDisponiveis(),
// buscarPreferenciasComunicacao() e FREQUENCIA_OPCOES viram export — a
// tela nova "Minhas notificações" (index.html, menu Conta) reaproveita a
// MESMA consulta de licença×proativa e o MESMO mapa de preferências que
// esta tela já usa, em vez de reimplementar. Nenhuma lógica mudou aqui,
// só a visibilidade das 3 declarações.
//
// v1.5.1 — constante VERSAO sincronizada com o header (estava presa em uma
// versão anterior desde o bump do header; ⚙️ › Versões lia a constante e
// acusava "cache segurou" sem haver cache). gerar_versoes.py v1.3 agora
// trava a entrega se header ≠ VERSAO.
//
// v1.5.0 (A.5) — perfil escolhido em sheet a partir da tabela perfis (protegido só pra master);
// os 2 prompt() de perfil saíram. Nenhum nome de perfil chumbado no fluxo.
//
// v1.4.0 — gramática: ⋮ por pessoa (Editar/Remover com código do catálogo → cadeado por perfil)
// no lugar de lápis/lixeira redondos; título sem h2; + e Salvar no catálogo; perfil em
// sentence case. Lista de perfis do prompt continua (próxima leva).
//
// v1.3.1 — podeEditarPerfil lê podeUsar('pessoas.editar'). Lista de perfis do
// prompt e proteção do master ficam pro roteiro #6 (sheet + perfis.protegido).
//
// v1.3.0 — pedido explícito: "resolva as pendências de cores listadas".
// 9 usos de emerald-* trocados por token: 2 pares bg-emerald-50/text-
// emerald-700/border-emerald-200 (botões leves) → var(--sprout-light)/
// var(--pine)/var(--sprout); 2 bg-emerald-600 (ação principal) →
// var(--pine); 1 text-emerald-900 (título "Pessoas") → var(--pine) —
// mesmo hex oficial da marca, Tailwind emerald-900 (#064e3b) não bate
// exatamente com --pine (#1e3a32), por isso vale trocar mesmo em uso
// já "certo" visualmente.
//
// v1.2.0 (28/08/2026) — BUG REAL corrigido, reportado pelo Nicola: a
// seção de comunicações deixava clicar no checkbox/escolher frequência,
// mas nada era salvo. Causa: só existia UM caminho de salvamento (o botão
// "Salvar Pessoas" lá embaixo, fora da seção), que grava TUDO de uma vez
// (nome/e-mail/whatsapp/perfil/avisos de todos os cards). Clicar num
// checkbox muda o estado visual na hora (comportamento normal do
// navegador), dando a impressão de que já "pegou" — mas sem lembrar de
// rolar até o botão distante e clicar, nada persiste. Pior: qualquer
// re-render externo da aba (dev_renderPessoas, chamado por outras
// rotinas do app) reconstrói a lista inteira a partir do banco,
// descartando silenciosamente qualquer edição ainda não salva. Corrigido
// com um botão "Salvar avisos desta pessoa" dentro da própria seção —
// salva só aquilo, na hora, com feedback próprio — sem depender do botão
// de baixo nem do risco de um re-render apagar a edição no meio do
// caminho.
//
// v1.1.0 (28/08/2026) — NOVO, pedido explícito do Nicola: seção
// "Comunicações (avisos automáticos)" dentro do cadastro de cada pessoa —
// habilitar/desabilitar, por pessoa, quais avisos proativos ela recebe
// via WhatsApp e em qual frequência (diário/semanal/quinzenal/mensal/
// trimestral).
//
//   - Escopo = funcionalidades.tipo='proativa' AND ativo=true (conferido
//     contra o banco: 7 cadastradas, 5 ativas — batem exatamente com os
//     5 templates Meta já aprovados). Todas as 7 já tinham `descricao`
//     preenchida — usada como texto explicativo do escopo de cada uma,
//     mostrado direto pra pessoa (pedido explícito: "o escopo da função
//     deve aparecer ao usuário").
//   - Filtrado pela LICENÇA do cliente (licencas × plano_funcionalidade)
//     — só aparece pra configurar o que a empresa realmente contratou.
//     Mesmo raciocínio de clienteTemFuncionalidadeLicenca() no bot,
//     portado pra JS aqui (3 consultas + join, mesmo estilo de
//     buscarModulosPorPerfil, sem RPC nova).
//   - Nova tabela `pessoa_preferencias_comunicacao` (migration
//     pessoa_preferencias_comunicacao_v1, 28/08/2026) — mesmo padrão de
//     RLS/grants de `pessoas` (tabela irmã direta).
//   - Sem WhatsApp cadastrado na pessoa: seção continua aparecendo (não
//     trava), mas mostra aviso de que os envios não chegam até
//     preencher o número.
//   - Pessoa ainda não salva (sem id): seção mostra "salve primeiro",
//     mesmo padrão já usado pra "criar acesso".
//
// v1.0.0 — PRIMEIRA VERSÃO. Extraído de index.html (dev_renderPessoas()/
// dev_salvarPessoas()/dev_removerPessoa()/dev_criarAcessoParaPessoa()/
// dev_vincularLoginPessoa()/dev_desvincularLoginPessoa(), Beta v1.64.0)
// pra módulo compartilhado — pedido explícito: "faz também Minha Empresa
// e Pessoas, incluindo os acessos no módulo de imóveis e cofre".
//
// SOBRE "INCLUINDO OS ACESSOS" — leitura importante antes de usar isto:
// hoje o controle de acesso do sistema é por PERFIL (pessoas.perfil →
// perfil_funcionalidade → funcionalidades), não por pessoa individual.
// Ou seja, toda pessoa com o mesmo perfil (ex.: "operador") tem
// EXATAMENTE o mesmo acesso a módulos — não existe hoje um jeito de dar
// Cofre pra uma pessoa "operador" e negar pra outra "operador" da mesma
// empresa. O badge/campo "Acesso a módulos" mostra, por pessoa, quais
// módulos o PERFIL dela libera — calculado ao vivo a partir de
// perfil_funcionalidade + funcionalidades.area, nunca hardcoded. Editar
// o "Perfil de acesso" de uma pessoa continua sendo o único jeito de
// mudar o acesso dela.
//
// Diretriz Arquitetural: não cria seu próprio cliente Supabase pra
// leitura/escrita de conta — recebe `dbAuth` já autenticado do host, por
// parâmetro (ver nota completa em comum-licenca.js). Exceção pontual:
// criarAcessoPessoa() precisa de um 2º client TEMPORÁRIO, isolado
// (persistSession:false), pra criar o login de outra pessoa sem
// sobrescrever a sessão de quem está usando a tela. Usa a mesma URL/anon
// key pública já hardcoded em cofre-api.js (é chave pública, protegida
// por RLS no banco — não é segredo, mesmo padrão já replicado nesse
// outro arquivo).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/comum-renovacao.js`

//
// Versão anterior: 1.3.3 · 03/10/2026
//
// v1.3.3 (F0.3, demanda 29bed5eb, sessão 20261003-1707-ux-base, "de acordo" do Nicola 03/10 23:57) — nome único da IA: "Enviar pela Raiz IA" / "no WhatsApp da Raiz IA" e
// saudação nova da mensagem do comprovante (o bot não depende do nome no texto).
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.2 … v1.3.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.3.2 · 02/10/2026
//
// v1.3.2 — pedido do Nicola (02/10 01:31): a cópia do comprovante no Cofre da
// empresa fica vinculada ao PAGAMENTO da licença (vínculo 'pagamento', id do
// item — a origem da despesa), não à empresa; é por esse vínculo que a despesa
// mostra "Ver comprovante". Versão anterior: 1.3.1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.1 … v1.3.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.3.1 — pedido do Nicola no teste da F11 (02/10 01:07): a tela depois do
// "Já paguei" deixa de falar em conferência do Pix e em plano que volta (o
// público não é de calote; se não pagar, a Raiz entra em contato). No lugar,
// um resumo da licença: vigência atual × nova vigência (expira_anterior vem
// do banco). A cópia do comprovante no Cofre da empresa já nasce vinculada à
// empresa (não vira "documento sem vínculo").
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.3.0 · 01/10/2026
//
// v1.3.0 — FICHA F11 (demanda 45bb4875, aprovada pelo Nicola em 01/10 17:46):
// depois do "Já paguei" a tela diz se o plano JÁ ESTÁ LIBERADO (o banco libera
// na hora o período inteiro, com trava: recusa nos últimos 30 dias ou outra
// liberação ainda não conferida) ou se aguarda a Raiz. Dali: "Enviar
// comprovante" (foto ou PDF; o arquivo vai SÓ para o Cofre da Raiz Patrimônio,
// pasta comprovantes-pix — fn_licenca_comprovante_anexar), com a opção marcada
// pelo usuário de guardar também uma cópia no Cofre da própria empresa
// (cofre-api, mesmo caminho de "Enviar documento"); e "Enviar pelo R.AI.Z"
// (ícone bot, abre o WhatsApp do R.AI.Z com o código da cobrança) — este só
// aparece quando o R.AI.Z publicado já sabe receber comprovante (canal_raiz,
// devolvido pelo banco). Ao fechar, a aba de Licença e as cotas recarregam.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.2.0 · 01/10/2026
//
// v1.2.0 — AJUSTES DO TESTE DO NICOLA (01/10, 13:32), só apresentação:
// (1) cada opção ganha "Escolher ›" à direita; (2) linhas mais baixas: o anual
// mostra "cheio riscado + preço" numa linha e a economia em texto verde curto
// (sai a pílula), sub "12 meses, à vista" (o "pagamento à vista" cortava);
// (3) nome do plano alinhado à esquerda com as linhas Mensal/Anual;
// (4) aviso único no topo: quando vence (ou venceu) o plano atual, crédito do
// que não foi usado na troca, valor final calculado ao escolher, "por enquanto
// só Pix" — sai o rodapé; (5) na tela do Pix, "Voltar aos planos" no lugar de
// "Fechar" (volta à lista, não à Licença); (6) subtítulo com o nome comercial.
//
// Versão anterior: 1.1.0 · 30/09/2026
//
// v1.1.0 — AJUSTES DO TESTE DO NICOLA (30/09, 20:37): (1) texto curto no topo
// explicando o que muda entre os planos; (2) ofertas agrupadas por plano, com
// a capacidade de cada um (ativos, contratos, pessoas, itens de controle,
// perguntas à IA por mês, espaço no Cofre) lida de plano_funcionalidade —
// nada escrito à mão, segue o que o banco diz; (3) nos anuais, preço cheio
// (12 × o mensal do mesmo plano) riscado, preço à vista e "Economize R$ X (Y%)".
// Só apresentação: valor e BR Code continuam vindo do banco (fn_licenca_cobranca_criar).
//
// Versão anterior: 1.0.0 · 30/09/2026
//
// v1.0.0 — CRIAÇÃO (demanda 1899fe67, ficha F10 v1.0.0, frente 1).
// Tela em Sheet (única superfície modal — REGRAS §2) que:
//   1. lista as ofertas de fn_ofertas_renovacao (renovação do plano atual,
//      plano ampliado sugerido e upgrades), com nome e preço;
//   2. ao escolher, chama fn_licenca_cobranca_criar — o VALOR e o BR CODE
//      vêm do banco, nunca do navegador — e mostra QR + "Pix copia e cola",
//      o código da cobrança (txid) e o crédito pró-rata quando houver;
//   3. "Já paguei" chama fn_licenca_pagamento_informar; a confirmação é do
//      Gestão (fn_gestao_pagamento_confirmar).
// Se a cobrança anterior foi recusada, o motivo aparece em destaque.
// Sem tabela, coluna ou função nova: consome só o que a F10 criou.
// O QR é desenhado por qrcode-generator 1.4.4 (MIT), carregado sob demanda do
// jsdelivr (mesma origem já usada pelo app); se não carregar, o "copia e cola"
// continua funcionando sozinho.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/comum-sobre.js`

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

//
// Versão anterior: 1.3.0 · 13/09/2026
//
// v1.3.0 — pedido do Nicola: sugestão/feedback enviado pelo card "Dúvidas,
// suporte ou sugestões?" agora TAMBÉM vira uma demanda de Suporte
// (fn_demanda_criar, subtipo='suporte'), além de continuar gravando em
// `feedback` como sempre. Escopo deliberadamente mínimo — só essa conexão;
// o resto do Sistema de Demandas pro cliente (SLA, jornada completa) fica
// no backlog.
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.1 … v1.2.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.2.1 — constante VERSAO sincronizada com o header (estava presa em uma
// versão anterior desde o bump do header; ⚙️ › Versões lia a constante e
// acusava "cache segurou" sem haver cache). gerar_versoes.py v1.3 agora
// trava a entrega se header ≠ VERSAO.
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.2.0 · 06/09/2026
//
// v1.2.0 — gramática (REGRAS §6/§7): caixa alta fora, badge do plano vira .rz-st,
// cards .rz-card com .rz-card-h, Enviar/Sair no catálogo de botões. Lógica intocada.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.2 … v1.1.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.1.2 — plano_codigo === 'trial' → data_expiracao (o que vence é a licença, não o nome do plano).
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.1.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.1.1 — BUG FIX de conformidade visual (achado pelo usuário): botão
// "Enviar" (feedback via texto) usava `bg-slate-700`, destoando dos 2
// botões vizinhos no mesmo box (WhatsApp/E-mail), que já usam
// `var(--pine)` — o padrão de ação principal do módulo de Imóveis.
// Corrigido pra usar o mesmo token. Como este arquivo é compartilhado
// (montado tanto dentro de index.html quanto de cofre.html via
// mount-point), e os dois hosts já têm `--pine` definido no próprio
// :root com o mesmo valor, a correção vale nos 2 lugares sem precisar
// de nenhum ajuste condicional por host.
//
// v1.1.0 — pedido explícito: "adicione no módulo de Sobre a versão do
// módulo do Cofre, e dos bots".
//   1) VERSÕES DE MÓDULO (App/Cofre) — cada host passa a versão do
//      PRÓPRIO módulo (sempre exata, o host sabe a sua) e, opcionalmente,
//      a versão que ele conhece do(s) outro(s) módulo(s) (ctx.modulos,
//      array). Não existe hoje nenhuma fonte única compartilhada de
//      versão de arquivo estático entre index.html e cofre.html (2
//      arquivos independentes, sem build/bundler) — mesma limitação já
//      documentada no antigo modal-sobre-cofre do Cofre ("precisa ser
//      atualizada manualmente a cada bump"). Não resolvido aqui (seria
//      uma mudança de infra maior, não pedida); só herdado e mantido
//      visível/documentado no lugar certo.
//   2) VERSÃO DOS BOTS — ao contrário do módulo acima, ESTA é ao vivo de
//      verdade: a tabela `edge_function_versoes` já existe (populada por
//      cada Edge Function sozinha, no boot — ver whatsapp-webhook/index.ts
//      `FUNCTION_VERSAO`/registro em `edge_function_versoes`) — nunca
//      fica desatualizada porque não é este módulo que escreve nela,
//      só lê. RLS da tabela já restringe SELECT a quem tem
//      fn_sou_master() = true — então esta seção simplesmente não
//      aparece pra usuário comum (a query volta vazia, não erro); é
//      informação operacional, não de produto.
//
// v1.0.0 — PRIMEIRA VERSÃO. Ver detalhes no changelog original (extração
// de aplicarBrandingCliente()/atualizarSecaoSobreLicenca()/
// enviarFeedbackLivreSobre() de index.html Beta v1.63.0).
//
// O QUE FICOU DE FORA DE PROPÓSITO (continua no host, não neste
// módulo): logout de verdade (signOut + reload) — cada host pode querer
// um comportamento pós-logout diferente (ex.: redirecionar pra uma tela
// diferente), então este módulo só dispara `ctx.onLogout()`, nunca
// implementa o signOut ele mesmo. Mesmo princípio de callback já usado
// em comunicacoes-app.js (onToast/onAcaoFinal) dentro do próprio
// index.html.
//
// Diretriz Arquitetural: não cria seu próprio cliente Supabase pra
// dados de conta — recebe `dbAuth` já autenticado do host, por
// parâmetro (ver nota completa em comum-licenca.js).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/conta.js`

// Versão anterior: 1.4.0 · 21/10/2026
//
// v1.4.0 (21/10/2026, sessão 20261021-0905-ux-ramo-menu, demanda 15146a34; de acordo do Nicola 21/10 09:01, protótipo
//   PROTOTIPO_REVISAO_USABILIDADE_RAIZ v1.4.0 seção 9) — menu das iniciais: cabeçalho verde com as iniciais, nome, empresa e
//   perfil, e o Trocar ali (sai o item "Trocar empresa"); itens sem descrição, com o valor à direita só quando ele informa
//   (plano, versão); placas de ícone neutras; Sair em cartão próprio no fim. Estilo no raiz.css 1.1.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.3.0 · 19/10/2026
//
// v1.3.0 (19/10/2026, sessão 20261018-2344-temas, demanda 91a30125; FICHA_ROTINAS_E_ALERTAS_POR_TEMA_RAIZ v1.0.0, de acordo do Nicola 18/10 23:44) — Minhas notificações: avisos agrupados por tema; o que está desligado na empresa aparece
// apagado (quem liga é o administrador em Minha empresa › Rotinas); a frequência só no convite diário.
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.1.0 · 14/10/2026
//
// v1.1.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.1 … v1.0.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.0.1 · 10/10/2026
//
// v1.0.1 (10/10/2026, sessão 20261003-1707-ux-base, demanda 28aa5ce1 — teste do Nicola 10/10 21:43: "Tela licença não
// carrega") — HOTFIX dos imports dinâmicos. As funções vieram do index.html com import("./js/<módulo>.js"); dentro de
// js/conta.js o "./" passa a ser a pasta js/, e o caminho virava js/js/<módulo>.js (404). Licença, Dados da empresa
// (e os boxes Documentos e Controles), Sobre, Minhas notificações e a volta para Ativos caíam no catch. Agora é
// import('./<módulo>.js'), que bate com a chave do import map (./js/<módulo>.js resolvido a partir da raiz).
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.0.0 · 10/10/2026
//
// v1.0.0 (10/10/2026, sessão 20261010-1500-onda2b-conta, demanda 6b11c602 — Onda 2b da
// fragmentação, plano aprovado pelo Nicola 09/10 21:15) — 13 telas saíram do index.html
// SEM UMA LINHA REESCRITA: cada função veio byte a byte e só ganhou "export". Chegam de
// volta pela ponte rzPonteModulo, a mesma dos outros módulos R8.
//
// Sem injeção, como no js/partes.js (Onda 2a): `let` no topo do script clássico do index
// está no escopo léxico global, que um módulo ES alcança como nome livre e sempre no valor
// corrente. As 3 globais que este módulo ESCREVE — partesFiltroPapel, rzMenuOrigemTab e
// LICENCA_ATUAL — foram conferidas uma a uma como `let` do index.
//
// O QUE NÃO VEIO NESTA FATIA, de propósito:
//  · entrarNaEmpresa, mostrarSelecaoEmpresa, escolherEmpresa, rzTrocarEmpresa e
//    renderizarListaSelecaoEmpresa. São o boot e a troca de empresa, e atribuem
//    CLIENTE_ID_SUPABASE — estado de sessão. É o escopo da Onda 1c, que pede ficha própria:
//    mover o dono do estado junto com as telas que o consomem misturaria duas decisões.
//  · configurarFiltrosIniciais (345 bytes). O entrarNoSistema a chama SOLTA, sem await;
//    virar assíncrona poderia deixar o primeiro render com o filtro errado. Não vale o risco
//    por 345 bytes — é a mesma classe de armadilha do montarBoxDivisaoSocietaria.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/contratos.js`

//
// v1.90.0 (20/12/2026, sessão 20261220-2344-escala-e3a, demanda e1736e90; PLANO_EXECUCAO_ESCALA_LETRAS_CARDS_RAIZ v1.1.0, etapa E3) — ESCALA DE
// LETRAS: 12 tamanhos em px soltos (text-[10–13px], font-size em px) trocados pelos tokens --fs-sec (12) e --fs-corpo (12,5).
// Campo de formulário fica em 16. Versão anterior: 1.89.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.89.0 … v1.89.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.89.0 (20/12/2026, sessão 20261220-2230-aposentadoria-p2a-ficha, demanda 99d623d6; correção da P2a, prints do Nicola 22:24) — ficha de
// contrato com formulário por catálogo fora de Investimentos (contrato de trabalho): título = cargo e empregador (não "Locatário não
// informado"); faixa com "Salário"/"Valor mensal"; card Condições com os campos do catálogo (os mesmos do Editar), sem Vencimento,
// Reajuste IPCA e Imóvel do aluguel; sem o alerta "Reajustar" pelo aniversário (o salário reajusta no dissídio, pelo Reajustar);
// Partes mostra o empregador em vez do locatário. ⋮ de Condições: Editar contrato (catálogo) e Reajustar. Versão anterior: 1.88.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.88.0 … v1.88.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.88.0 (20/12/2026, sessão 20261220-1606-agrupamento-listas, demanda 6380d824; PLANO_EXECUCAO_AGRUPAMENTO_LISTAS v1.2.0 e
// PROTOTIPO_AGRUPAMENTO_LISTAS v1.3.0, de acordo do Nicola 20/12 16:06 "Sim pode seguir") — lista de Contratos: (1) os chips viram o
// resumo que filtra (números tocáveis, conta só os não encerrados); (2) um nível de grupo por TIPO de contrato, com troca para
// empreendimento no ⋮ do resumo (lembrada no aparelho); (3) grupo com nome, quantidade e total, 5 linhas e "Ver os outros N",
// até 12 contratos sem grupo; (4) linha com um status só à direita (a data do fim sai da linha de baixo); (5) Encerrados num grupo
// fechado no fim. Sem banco novo. Versão anterior: 1.87.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.87.0 … v1.87.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.87.0 (06/12/2026, sessão 20261206-1525-leitura-gerencial-ajustes, demanda 885410f9; teste do Nicola 06/12 15:20) — anexos do
// contrato: (1) o chip de categoria mostrava "Sem categoria" para todo anexo porque a consulta não trazia a categoria do documento;
// agora traz categoria_id e o nome (cofre_categorias) e o chip usa esse nome. (2) Tocar no anexo abre o documento na tela (PDF e
// imagem, visualizador do núcleo js/nucleo/visualizador-documento.js, o mesmo do Cofre), com Baixar dentro; Baixar e Excluir seguem
// no ⋮ da linha. Arquivo que não abre na tela continua com as ações. Versão anterior: 1.86.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.86.0 … v1.86.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.86.0 (04/12/2026, sessão 20261204-2345-lista-agrupada-2, demanda 885410f9; Nicola 04/12 23:42 "Não gostei. Pode retirar") — a lista
// de contratos volta a ser como na 1.84.0 (agrupada por empreendimento, sem a barra Agrupar · Ordenar). Versão anterior: 1.85.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.85.0 … v1.85.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.85.0 (04/12/2026, sessão 20261204-2330-lista-agrupada, demanda 885410f9; PROTOTIPO_LISTA_CONTRATOS_AGRUPAR v1.0.0, de acordo do
// Nicola 04/12 23:13) — lista de contratos com mais de 10: barra Agrupar (empreendimento, imóvel, inquilino, status, vencimento em
// faixas, reajuste, sem grupos) · Ordenar (inquilino, valor, vencimento), com o aluguel/mês e o peso de cada grupo e grupos que recolhem
// (js/nucleo/lista-agrupada.js, escolha lembrada no aparelho). Os filtros continuam os da lupa. Até 10, igual a antes. Versão anterior: 1.84.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.84.0 … v1.84.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.84.0 (01/12/2026, sessão 20261201-2201-boleto-email, demanda 0d60f59e; PROPOSTA_BOLETO_POR_EMAIL_COBRANCA_RAIZ v1.1.0, de acordo do
// Nicola 01/12 22:01) — Cobrança do mês: (1) nova opção de Envio "Boleto por e-mail": o robô pede o PDF do boleto ao responsável e
// envia por e-mail ao e-mail do contrato; o card diz o destino ("Boleto por e-mail para x · pede a Ruyter") e avisa quando o
// contrato não tem e-mail. (2) Campo "Observação da cobrança" (até 160 caracteres, vai só para quem emite, nunca ao inquilino),
// gravado pela fn_contrato_cobranca_definir (p_obs) e mostrado no card. Versão anterior: 1.83.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.83.0 … v1.83.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.83.0 (29/11/2026, sessão 20261129-1021-cobranca-por-tipo, demanda db5c60c8; Nicola 29/11 09:56 e 10:21 "Na tela mostra só o
// que faz sentido") — O ENVIO DA COBRANÇA É DO TIPO DE CONTRATO: a linha e o campo "Envio" só aparecem nos tipos que têm o campo
// cobranca_envio no catálogo de campos (contrato_tipos_campos: aluguéis, licença de uso, locação de bem, cowork e fornecimento de
// leite). Condomínio e IPTU só aparecem em aluguel. Tipo sem nenhum dos dois (temporada, investimento, obra, agro…) não mostra o
// card. O padrão do contrato novo é "Desligado" (migration contratos_cobranca_envio_padrao_desligado). Versão anterior: 1.82.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.82.0 … v1.82.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.82.0 (26/11/2026, sessão 20261126-1023-contrato-recebimentos; de acordo do Nicola 10:23) — contrato salvo no formulário
// já como Ativo (novo, ou que passa a Ativo na edição) gera os recebimentos na hora: mesma pergunta de retroativos e mesma
// fn_gerar_mensalidades_horizonte (90 dias) da troca de status, agora numa função só (gerarRecebimentosAoAtivar). Antes
// esperava a rotina diária do dia seguinte (caso Apto 702, Dutra, 26/11). Versão anterior: 1.81.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.81.0 … v1.81.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.81.0 (25/11/2026, sessão 20261125-2315-cobranca-lembrete, demanda db5c60c8; de acordo do Nicola 22:46) — Cobrança do mês:
// no modo "Mensagem pronta", o Envio diz para quem vai o lembrete ("Mensagem pronta para Claudia · 5 dias antes"), lido da
// fn_contrato_cobranca_regras v2 (proprietário com acesso e WhatsApp; senão o admin; com administradora, "Cobrança com a
// administradora"). A opção do seletor passa a se chamar "Mensagem pronta (aviso ao dono)". O lembrete em si sai pela rotina
// diária (diario-eventos 1.37). Versão anterior: 1.80.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.80.0 … v1.80.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.80.0 (25/11/2026, sessão 20261125-2250-doc-atualiza-1-etapa, demanda 25856a66; teste e pedido do Nicola 22:46 "sem 2 etapas")
// — (1) UMA ETAPA: abrirNovoContratoDoDocumento ganha modo 'comparar' (devolve as linhas No cadastro × No documento para o Cofre
// mostrar as caixas na própria tela de confirmação) e modo 'aplicar' (grava direto: campos marcados pelo mesmo
// salvarContratoIndividual do formulário, com a entrada "Alteração" no histórico; fiadores pela substituir_fiadores_contrato;
// documento anexado). O formulário não abre mais depois. (2) CORRIGIDO: o fiador não era gravado — a leitura da IA traz o
// documento em cpf_cnpj e o código lia só 'documento'; o fiador chegava sem CPF e o salvar o descartava. Agora lê os dois.
// --------------------------------------------------------------------------
// Versões anteriores (v1.79.0 … v1.79.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.79.0.
//
// v1.79.0 (25/11/2026, sessão 20261125-2225-doc-atualiza-contrato, demanda 25856a66; plano de 25/11 22:20, de acordo do Nicola
// 22:25) — documento lido pela IA atualiza um contrato que JÁ existe: abrirNovoContratoDoDocumento({ contratoId, ... }) abre a
// comparação "No cadastro × No documento" (locatário, CPF/CNPJ, valor, vencimento, início, fim, índice e fiadores), com uma
// caixa por campo. Nome e documento do locatário e fiador novo vêm marcados; valor, datas e índice vêm desmarcados (documento
// antigo não desfaz reajuste). Endereço do imóvel diferente do documento aparece em destaque e nunca é trocado aqui. Troca de
// locatário em contrato ativo pergunta: corrigir o cadastro (mesmo contrato) ou inquilino novo (abre o Encerrar e, ao
// encerrar, o contrato novo preenchido). Aplicar = o formulário completo de edição (editarContrato) já preenchido com o que foi
// marcado; o salvar e o histórico "Alteração" são os de sempre. O documento é anexado ao contrato na hora. Versão anterior: 1.78.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.78.0 … v1.78.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.78.0 (25/11/2026, sessão 20261125-1954-investimentos-i1-2, demanda 09dff31b; PLANO_EXECUCAO_I1_2_APLICACAO_FINANCEIRO_RAIZ v1.1.0
// itens A, C, D e E e FICHA_F10_CATALOGO_CAMPOS_CONTRATO_RAIZ v1.0.0 fase 1; de acordo do Nicola 25/11 12:43, 13:40 e 19:54) —
// (A) tipo de contrato com formulario = 'catalogo' (hoje os 7 de aplicação): editarContrato e o ⋮ de Condições abrem o formulário
// por catálogo (js/contrato-catalogo.js), sem os campos do aluguel; a aplicação não mostra o selo "Reajustar" nem o alerta de
// reajuste. (C) o card Distribuição da aplicação diz "Divisão dos rendimentos". (D) o card Financeiro da aplicação usa o olhar
// do investimento (rzFinCompetencias com escopo.investimento). (E) "Adicionar recebimento" vira "Registrar movimento" (mesmo
// recebimento avulso, mais a despesa; na aplicação, os movimentos dela) — rzRegistrarMovimento do financeiro.js.
// --------------------------------------------------------------------------
// Versões anteriores (v1.77.0 … v1.77.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.77.0 (25/11/2026, sessão 20261125-0918-cadastro-locatario; de acordo do Nicola 25/11 09:18, item 1) — no formulário do
// contrato, só o nome do locatário é obrigatório: CPF/CNPJ, WhatsApp, e-mail, profissão, estado civil e endereço passam a
// opcionais. O CPF/CNPJ só tem o dígito conferido quando foi digitado; sem documento, doc_tipo grava vazio. Versão anterior: 1.76.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.76.0 … v1.76.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.76.0 (18/11/2026, sessão 20261118-2125-cadastro-em-tela, demanda 6412873a; PLANO_CADASTRO_EM_TELA_CORRECOES_RAIZ v1.2.0, de acordo do Nicola 18/11 21:21 (Q1–Q3 sim)) — contexto de retorno 'relatorio': o contrato
// aberto ou criado a partir do Cadastro da carteira, ao salvar, só fecha o formulário (o relatório, que ficou por baixo, relê o
// banco) em vez de abrir a ficha ou a lista. window.rzContratoVoltarAoRelatorio() marca esse retorno depois de abrir o formulário.
// --------------------------------------------------------------------------
// Versões anteriores (v1.75.0 … v1.75.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.75.0
//
// v1.75.0 (15/11/2026, sessão 20261115-1835-licencas-l3, demandas 285a0058 e 954b4cca; FICHA_LICENCAS_LEADS_RAIZ v1.4.0 §4.5 e
// L3, de acordo do Nicola 15/11 17:34 e 18:33) — (1) a ficha segue contrato_tipos.ficha_secoes: os cards do Resumo ganham
// data-fc-secao e, quando o tipo tem seções, o js/contrato-licenca.js esconde o que o tipo não usa e monta o que é só dele
// (licença: Uso e limites, Comunicações, NPS, Aceites). (2) "Carência" no ⋮ de Condições de qualquer contrato (a ocorrência
// para a geração do aluguel; encargos seguem). (3) Ocorrências com período (carência, cortesia) mostram "de … a …" com o
// combinado, sem "vence"/atraso; rótulos Carência e Cortesia. (4) Título da ficha: sem endereço no bem, vale o locatário
// (antes saía ","). Versão anterior: 1.74.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.74.0 … v1.74.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.74.0 (13/11/2026, sessão 20261113-1910-reajuste-desde, demanda 9dfa59ee; de acordo do Nicola 13/11 19:06) — Reajustar pergunta
// o que fazer com os recebimentos em aberto: "Atualizar desde a data do reajuste" (padrão; fn_mensalidades_realinhar com p_desde =
// vale a partir de) ou "Não mexer". Antes refazia sempre, sem perguntar, e só do mês atual em diante. Versão anterior: 1.73.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.73.0 … v1.73.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.73.0 (13/11/2026, sessão 20261113-1430-encerrar-contrato, demanda fed20783; FICHA_ENCERRAR_E_REATIVAR_CONTRATO_RAIZ v1.0.0,
// de acordo do Nicola 13/11 14:05) — "Encerrar contrato" ganha tela própria (abrirEncerrarContrato) que separa os recebimentos
// em aberto pela data de encerramento: até a data (manter em aberto · baixa como pago COM a data do pagamento · baixa sem
// pagamento) e depois da data (cancelar · manter). Grava pela fn_contrato_encerrar (uma transação, com log do "antes") — sai o
// update/delete direto do navegador, que dava baixa nos futuros com a data de vigência (caso Maria Tereza, 13/11).
// "Reativar contrato" no ⋮ do contrato encerrado, pela fn_contrato_reativar (recusa se o bem tem outro contrato em vigor).
// --------------------------------------------------------------------------
// Versões anteriores (v1.72.0 … v1.72.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.72.0
//
// v1.72.0 (12/11/2026, sessão 20261112-2342-prest-partes-m3, demanda f6be5483; FICHA_MIGRACAO_PRESTADORES_PARA_PARTES_RAIZ v1.0.0 M3,
// de acordo do Nicola 12/11 23:08 e 23:42) — Detalhes do contrato › Administradora grava pelo papel da parte no contrato
// (sincronizarAdministradoraContrato, nucleo/porta.js 1.8.0 → fn_contrato_definir_administradora). Se o banco recusar, avisa e
// não salva o resto. Versão anterior: 1.71.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.71.0 … v1.71.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.71.0 (12/11/2026, sessão 20261112-2258-lupa-partes, demanda f6be5483; de acordo do Nicola 12/11 22:58) — a busca de Contratos (barra e lupa) acha também pela administradora
// e pelas partes com papel no contrato (fiador, cônjuge anuente…). Versão anterior: 1.70.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.70.0 … v1.70.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.69.0 · 23/10/2026
//
// v1.69.0 (23/10/2026, sessão 20261023-0935-computador-c4, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §9 C4, de acordo
// do Nicola 23/10 08:51) — CONTRATO NO CONTEXTO: o ‹ da ficha do contrato volta para onde ela foi aberta — da lista de
// Contratos, para a lista (antes caía no ativo do contrato); do ativo, para o ativo (como já era); de outro lugar, para o
// ativo do contrato ou o Hoje. A linha da lista marca a origem (fichaContratoOrigem = {tipo:'lista'}).
// --------------------------------------------------------------------------
// Versões anteriores (v1.68.0 … v1.68.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.68.0 · 23/10/2026
//
// v1.68.0 (23/10/2026, sessão 20261023-0915-computador-c6, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §11, de acordo do Nicola 23/10 08:51) — C6 · escala de letras: 70 tamanhos de letra escritos em número (font-size:13px etc.) trocados pelos da escala (--fs-mini 11 · --fs-sec 12,5 · --fs-corpo 14 · --fs-titulo 17; 16 px fica, por causa do zoom do iPhone em campo, e 18 px ou mais também — herói e números grandes). Nada muda de lugar; só o tamanho passa a ser o mesmo em todas as telas.
// --------------------------------------------------------------------------
// Versões anteriores (v1.67.0 … v1.67.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.67.0 · 22/10/2026
//
// v1.67.0 (22/10/2026, sessão 20261022-1035-computador-c1, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.0.0, de acordo do
//   Nicola 22/10 10:32) — sai o cabeçalho de colunas da lista de Contratos e a ordenação por ele (mesma decisão do
//   Patrimônio). As colunas e a linha de baixo em partes ficam.
// --------------------------------------------------------------------------
// Versões anteriores (v1.66.0 … v1.66.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.66.0 · 22/10/2026
//
// v1.66.0 (22/10/2026, sessão 20261022-0850-ux-onda5c, demanda 15146a34; Nicola 22/10 08:45, "pode seguir") — onda 5c, computador:
//   a lista de Contratos vira tabela (Locatário · Imóvel · Fim · Aluguel · Situação) com cabeçalho que ordena dentro de cada
//   empreendimento; a linha de baixo do celular continua igual (imóvel · anexos · até dd/mm/aaaa), agora em partes (<i>) que
//   o raiz.css 1.9.0 distribui em colunas. Com a ficha aberta, a lista fica à esquerda e a ficha em painel de 560 px.
// --------------------------------------------------------------------------
// Versões anteriores (v1.65.0 … v1.65.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.65.0 · 21/10/2026
//
// v1.65.0 (21/10/2026, sessão 20261021-1235-ux-onda3, demanda 15146a34; Nicola 21/10 12:33, "pode fazer a onda 3") — ONDA 3, cabeçalho da ficha do contrato: o título é o imóvel e o
//   locatário vai na linha de baixo (antes o nome do locatário quebrava em 2 linhas e o valor partia no meio); abaixo, a faixa
//   Aluguel · Em aberto · Fim. As Condições continuam com Início e Fim inteiros. Estilo no raiz.css 1.5.0. Achado: "Editar
//   contrato" com descrição dentro do limite ("Datas, valor e índice").
// --------------------------------------------------------------------------
// Versões anteriores (v1.64.0 … v1.64.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.64.0 · 20/10/2026
//
// v1.64.0 (20/10/2026, sessão 20261020-2302-contrato-menu, demanda e83c2a46; de acordo do Nicola 23:02) — ficha do contrato: o ⋮
// do topo fica só com a Situação (Ativar, Suspender, Reativar, Encerrar, Excluir) e Gerar minuta. Cada ação vai para o card do
// assunto: Condições (Dados do contrato, Editar contrato, Renovar), Distribuição (Editar distribuição), Reajuste › Pelo contrato
// (Reajustar) e Financeiro (linha "Ver no Financeiro"). Adicionar recebimento, parte, locatário e documento já estavam nos cards.
// --------------------------------------------------------------------------
// Versões anteriores (v1.63.0 … v1.63.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.63.0 · 20/10/2026
//
// v1.63.0 (20/10/2026, sessão 20261020-2245-contratos-lista, demanda a871b47d; de acordo do Nicola 22:45) — a lista de
// contratos (Patrimônio › Contratos) saiu. A edição aberta da ficha não troca mais de aba; o Voltar da ficha sem origem vai
// para o ativo do contrato (ou para o Hoje, se não houver ativo) e o botão diz "Ativo" ou "Hoje", nunca "Contratos".
// --------------------------------------------------------------------------
// Versões anteriores (v1.62.0 … v1.62.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.62.0 · 19/10/2026
//
// v1.62.0 (19/10/2026, sessão 20261019-2217-carga-silva-arrend, demanda 9404081c item 55; ficha aprovada pelo Nicola 21:54 e 22:17)
// — CONTRATO DE ARRENDAMENTO RURAL com os campos do tipo (contratos.dados_modelo): Atividade (define o prazo mínimo do
// Decreto 59.566/66: 3, 5 ou 7 anos — aviso, não bloqueia), Área arrendada (ha, vem da área do bem), Pagamento (anual, na
// colheita ou mensal, com mês e dia: o anual e o da colheita geram um recebimento por ano no banco), Equivalente em produto
// (só referência; o preço segue em R$), ITR e CCIR (quem paga), Benfeitorias e bens incluídos e Valor cadastral (VTN, opcional:
// avisa quando o valor passa de 15%). Saem do formulário: Encargos (IPTU/condomínio), Aluguel antecipado e Desconto de
// energia; o Dia de vencimento vem do Pagamento. Reajuste e revisional seguem o caminho de sempre (o reajuste "pelo produto"
// ficou no backlog).
// --------------------------------------------------------------------------
// Versões anteriores (v1.61.0 … v1.61.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.61.0 · 19/10/2026
//
// v1.61.0 (19/10/2026, sessão 20261019-1931-carga-silva-correcoes, demanda 9404081c item 52, de acordo do Nicola 19:31) — no
// contrato de Arrendamento (modelo 'arrendamento', aberto pela gleba ou pela fazenda) o formulário fala a língua do campo:
// Imóvel → Área arrendada, Locatário → Arrendatário, Aluguel → Valor do arrendamento. Nos outros modelos volta o texto de
// sempre (rotularFormContratoPorModelo, chamada por prepararCampoTipoContrato).
// --------------------------------------------------------------------------
// Versões anteriores (v1.60.0 … v1.60.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.60.0 · 14/10/2026
//
// v1.60.0 (14/10/2026, sessão 20261014-2215-ajustes-9d, demanda a05ad2ee; teste do Nicola 14/10 22:12 — "no menu ativos achei
// uns itens ainda grandinhos") — textos dentro de condição (sub/titulo com ? :) e dicionários de descrição também no limite
// da D6 (ação 24, descrição 28). Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.58.0 … v1.59.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.59.0 · 14/10/2026
//
// v1.59.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.

// Versão anterior: 1.58.0 · 14/10/2026
//
// v1.58.0 (14/10/2026, sessão 20261014-2130-ajustes-9b, demanda a05ad2ee; onda 9b do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28 (só quando muda a decisão), aviso até
// 40 com o resultado. A explicação longa fica na confirmação, que já existia. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.57.0 … v1.57.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.57.0 · 14/10/2026
//
// v1.57.0 (14/10/2026, sessão 20261014-0045-usos-fatia2, demanda 3022603b; FICHA_FATIA2_CONTRATOS_POR_TIPO_RAIZ v1.0.0, "De
// acordo nas opções dadas" do Nicola 14/10 00:40) — contratos por tipo: campo "Tipo de contrato" no formulário (só tipos do
// modelo; vem do "Adicionar uso"); o tipo preenche a revisional (típico longo: 36 meses), esconde no atípico e avisa
// quando o prazo não combina (não bloqueia); depois de salvar um contrato novo abre "Itens sugeridos" com caixas
// (fn_catalogo_sugestoes → fn_contrato_itens_sugeridos_criar, só os marcados); o tipo aparece no cabeçalho e nos Dados.
// --------------------------------------------------------------------------
// Versões anteriores (v1.56.0 … v1.56.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.56.0 · 13/10/2026
//
// v1.56.0 (13/10/2026, sessão 20261013-2245-raiz-ia-ajustes2, demanda a2f4980a; Nicola 13/10 22:44) — ocorrência do
// contrato ganha Cancelar (em aberto), Reabrir (cancelada, no rodapé do detalhe) e Excluir (só as criadas à mão ou pela
// Raiz IA e não concluídas; as do histórico do contrato só se cancelam). Sem banco.
// --------------------------------------------------------------------------
// Versões anteriores (v1.55.0 … v1.55.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.55.0 · 12/10/2026
//
// v1.55.0 (12/10/2026, sessão 20261012-0320-ux-busca, demanda a05ad2ee; Nicola 12/10 03:18) — o card Financeiro da ficha
// deixa de ter título próprio: "Financeiro ‹ ano ›" vem do rzFinCompetencias, como no card Usos do ativo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.54.0 … v1.54.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.54.0 · 12/10/2026
//
// v1.54.0 (12/10/2026, sessão 20261012-0250-ux-onda4d, demanda a05ad2ee; UX onda 4, D9; "Vamos adiante" 12/10 02:46) — a
// lista de Contratos ganha o total no agrupador: "Capital · 12" à esquerda e o aluguel/mês dos contratos ativos do
// empreendimento à direita.
// --------------------------------------------------------------------------
// Versões anteriores (v1.53.0 … v1.53.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.53.0 · 12/10/2026
//
// v1.53.0 (12/10/2026, sessão 20261012-0220-ux-onda4a, demanda a05ad2ee; UX onda 4) — o card Financeiro da ficha do contrato
// perde a borda vermelha de crítico e o selo do cabeçalho (o atraso aparece uma vez só, no resumo, que leva aos
// atrasados); o miolo (rzFinCompetencias,
// financeiro.js 1.56.0) fica sem moldura dentro de moldura.
// --------------------------------------------------------------------------
// Versões anteriores (v1.52.0 … v1.52.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.52.0 · 12/10/2026
//
// v1.52.0 (12/10/2026, sessão 20261012-0155-ux-onda3a, demanda a05ad2ee; UX onda 3, estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0 D11/D12 aprovado pelo Nicola 11/10 e "pode avançar" 12/10 01:53) — ficha do contrato com um jeito só de agir: o ⋮
// no topo (ao lado da situação) reúne todas as ações em grupos (Contrato · Financeiro · Partes e anexos · Situação, com
// Excluir por último em vermelho); os ⋮ dos cabeçalhos dos cards (Condições, Ocorrências, Distribuição, Financeiro,
// Partes, Anexos) saem. Adicionar vira a última linha do card: "+ Adicionar recebimento", "+ Adicionar parte",
// "+ Adicionar documento". O ⋮ de cada linha (locatário, fiador, recebimento, anexo) e o botão do aviso continuam.
// --------------------------------------------------------------------------
// Versões anteriores (v1.51.0 … v1.51.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.51.0 · 11/10/2026
//
// v1.51.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13 4c etapa 4; Nicola 11/10 17:42, teste da etapa 3: "pode organizar melhor pro chip de performance desaparecer e deixar tudo no financeiro" e "Tente
// unificar a experiência financeira pro ativo + contrato") — o chip Financeiro do contrato passa a usar a mesma visão
// por competência do ativo (rzFinCompetencias, js/financeiro.js): mês a mês com recebido, despesas e situação; tocar
// abre as categorias (o aluguel e as despesas do contrato) e daí os lançamentos — o recebimento abre o mesmo sheet de
// sempre (Dar baixa, Recibo, Estornar). O cabeçalho do card (em atraso / em dia e o ⋮) continua igual.
// --------------------------------------------------------------------------
// Versões anteriores (v1.50.0 … v1.50.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.50.0 · 10/10/2026
//
// v1.50.0 (sessão 20261003-1707-ux-base, demanda 28aa5ce1 — teste do Nicola 10/10 21:43: "Retire o botão de filtro
// porque o filtro oferecido é o mesmo dos chips") — o topo fica só com a barra digitável; o ícone de filtros e o
// número de filtros ligados saem. abrirBuscaContratos continua exportada (sem botão que a chame no app).
// --------------------------------------------------------------------------
// Versões anteriores (v1.49.0 … v1.49.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.49.0 · 10/10/2026
//
// v1.49.0 (demanda 28aa5ce1, sessão 20261003-1707-ux-base; de acordo do Nicola 10/10 21:26) — a barra de busca de
// Contratos é digitável: o texto filtra enquanto digita (rzBuscaInline do index, × limpa só o texto) e o ícone de
// filtros ao lado abre o Sheet só com Empreendimento e Imóvel (rzAbrirBuscaTela com semTexto; Limpar zera só os
// filtros). O número no ícone diz quantos filtros estão ligados. O campo guardador continua #contratos-filtro-texto.
// --------------------------------------------------------------------------
// Versões anteriores (v1.48.0 … v1.48.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.48.0 · 09/10/2026
//
// v1.48.0 (demandas 1f98c359, 43bc3cab e f0ab422d, sessão 20261003-1707-ux-base; plano aprovado pelo Nicola 09/10 22:3x ("De acordo, tudo numa entrega só")) —
// os números dos chips contam os contratos que a busca deixou (texto, empreendimento, imóvel), não a carteira
// inteira; a barra ganha o × que limpa a busca em um toque.
// --------------------------------------------------------------------------
// Versões anteriores (v1.47.0 … v1.47.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.47.0 · 09/10/2026
//
// v1.47.0 (UX F2.3b, demanda fcd3008d, sessão 20261003-1707-ux-base; plano F2.3 aprovado pelo Nicola 09/10 20:52 ("Estou de acordo com f2.3 e opcao a")) —
// busca universal do Hoje: buscarContratosTexto(termo) usa o MESMO critério de texto da lista
// (contratoBateTexto: locatário, CPF/CNPJ a partir de 3 dígitos, imóvel, endereço, empreendimento) e
// verContratosComTexto(termo) abre a lista com o termo na barra, chip Todos e os outros filtros limpos.
// --------------------------------------------------------------------------
// Versões anteriores (v1.46.0 … v1.46.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.46.0 · 09/10/2026
//
// v1.46.0 (UX F2.3a, demanda fcd3008d, sessão 20261003-1707-ux-base; "Estou de acordo com f2.3 e opcao a" do Nicola 09/10 20:52) —
// busca de Contratos em Sheet (abrirBuscaContratos): texto livre ao vivo (locatário, CPF/CNPJ, imóvel,
// endereço, empreendimento — antes não havia busca por texto), chips de Empreendimento e a linha Imóvel,
// com "Ver n contratos"; Situação e alerta continuam nos chips da tela (F2.4). O popup de filtros saiu.
// --------------------------------------------------------------------------
// Versões anteriores (v1.45.0 … v1.45.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.45.0 · 07/10/2026
//
// v1.45.0 (UX F2.7a, demanda b8602a3a, sessão 20261003-1707-ux-base; plano aprovado pelo Nicola 07/10 20:05) —
// primeiro uso, o vazio convida: Contratos sem nenhum contrato (e sem filtro) mostra a caixa rzVazio.
// Com bem cadastrado: "Seu primeiro contrato", com "Enviar contrato" (Raiz IA) e "Novo contrato".
// Sem bem nenhum: o passo "Comece pelo primeiro imóvel" da campanha, porque o contrato nasce do
// imóvel. Com filtro, ou sem rzVazio, fica o vazio de antes.
// --------------------------------------------------------------------------
// Versões anteriores (v1.44.1 … v1.44.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.44.2 · 07/10/2026
//
// v1.44.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.44.0 … v1.44.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.44.0 · 07/10/2026
//
// v1.44.0 (UX F2.4, demanda 6f2c8d16, sessão 20261003-1707-ux-base; plano aprovado pelo Nicola 07/10 09:11;
// UXR-13/14/15) — chips da lista de Contratos na ordem Todos → ação → estado:
//   Todos · ● Com alerta · ● A reajustar · ● Vencendo 90 d · Vigentes · Assinando · Encerrados.
//   · Os 3 de ação vêm do Motor de Alertas (mesmo número da aba Alertas): "A reajustar" =
//     reajuste_aniversario, "Vencendo 90 d" = contrato_encerramento (inclui vencido), "Com alerta" =
//     qualquer alerta ligado ao contrato. Ponto na cor do pior alerta; só aparecem com contador > 0.
//     Sem os alertas carregados, cai na regra local de antes (revisão, vencido, assinando).
//   · Vigentes e Encerrados sempre aparecem (Encerrados por último); Assinando só com contador > 0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.43.0 … v1.43.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.43.0 · 07/10/2026
//
// v1.43.0 (demanda b94ef7d5, sessão 20261007-0231-vinculos-reativar; plano aprovado pelo Nicola 07/10 02:31) —
// chip Partes da ficha do contrato ganha o grupo "Encerrados" (fiador e cônjuge anuente encerrados,
// com a data); ⋮ de um encerrado: "Reativar" (volta ao contrato com os dados de antes —
// fn_vinculo_reativar) e "Excluir" (fn_vinculo_excluir). Excluídos não aparecem.
// --------------------------------------------------------------------------
// Versões anteriores (v1.42.0 … v1.42.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.42.0 · 07/10/2026
//
// v1.42.0 (demanda b94ef7d5, sessão 20261007-0005-vinculos-chips; plano aprovado pelo Nicola 07/10 00:05) —
// ⋮ do fiador no chip Partes ganha "Encerrar fiador" (troca real: sai da lista do contrato e fica no
// histórico da parte, com o cônjuge anuente) via fn_vinculo_encerrar; "Remover fiador" vira
// "Excluir fiador" (cadastro errado — mesmo caminho de antes, que agora exclui o vínculo).
// --------------------------------------------------------------------------
// Versões anteriores (v1.41.0 … v1.41.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.41.0 · 06/10/2026
//
// v1.41.0 (frente D, fatia D2 — demandas 860233ca e be7cdd7c; sessão 20261006-2348-setup-d2; "Estou de
// acordo" do Nicola 06/10 23:48) — (1) o + de Contratos (e o vazio da lista, que usa o mesmo sheet) ganha
// "Configuração inicial" (pedido do Nicola: "a opção também no card de contratos"). (2) be7cdd7c:
// abrirNovoContratoDoDocumento({ ativoId, dados, documentoId, aoTerminar }) abre o formulário de contrato
// preenchido com o que a Raiz IA leu do contrato (locatário, documento, valor, dia, início, fim, índice);
// ao salvar, o documento é anexado ao contrato (evento cofre:vincular-documento, cofre-documentos.js).
// Nada é gravado sem a pessoa salvar o formulário.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.1 … v1.40.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.40.0 · 04/10/2026
//
// v1.40.0 (UX F1.4a, demanda c71f617c, sessão 20261003-1707-ux-base; aprovada pelo Nicola 04/10 15:46) —
// esqueleto no lugar de "Carregando..." em Ocorrências, Distribuição, Itens de controle e Documentos
// da ficha do contrato.
//
// Versão anterior: 1.39.1 · 04/10/2026
//
// v1.39.1 (F0.2a, testes do Nicola 04/10 00:52) — (1) "Remover fiador" desvincula a parte do
// contrato e agora tem "Desfazer" por 5 s no toast (regra aprovada: Desfazer onde voltar é
// trivial). (2) Divisão do contrato com soma ≠ 100%: sai a pergunta "Salvar mesmo assim?" —
// o banco nunca aceita; vira aviso vermelho e o sheet continua aberto para ajustar.
//
// Versão anterior: 1.39.0 · 04/10/2026
//
// v1.39.0 (F0.2a do PLANO_UX, demanda 9e4aca28, sessão 20261003-1707-ux-base, "de acordo"
// do Nicola 04/10 00:22; UXR-29/30) — ZERO diálogo nativo neste módulo: os 26 alert(),
// 7 confirm() e 2 prompt() viram os substitutos do js/raiz-ui.js pelos atalhos do index
// (rzAvisar = toast, rzPerguntar = confirmação em Sheet — destrutiva como último item
// vermelho, rzEscolherUm = escolha em lista, rzPedirTexto = Sheet com campo, rzResumo =
// resumo de várias linhas). Textos reescritos sem emoji e sem pedido técnico ("copie esta
// mensagem e me envie"). Funções que perguntam viraram async (adicionarSocioContrato).
// CORREÇÃO NA MESMA ENTREGA: 4 mostrarToast(..., 'erro') saíam com a cor de SUCESSO (o
// toast não conhece 'erro') — passam a 'danger'.
//
// Versão anterior: 1.38.0 · 03/10/2026
//
// v1.38.0 (F0.3, demanda 29bed5eb, sessão 20261003-1707-ux-base, "de acordo" do Nicola 03/10 23:57) — forma de pagamento única: o contrato passa a usar a mesma lista da baixa (PIX, Boleto, Dinheiro,
// Transferência, Cheque). "Depósito" sai (nenhum contrato usava) e, se vier de dado antigo, abre
// como Transferência.
//
// Versão anterior: 1.37.0 · 03/10/2026
//
// v1.37.0 (F0.5 complemento, UXR-31a, sessão 20261003-1707-ux-base, demanda
// 4c7f2264 — Nicola 03/10 21:28: "novo contrato ainda com elementos fora"):
// bloco de cada fiador deixa o estilo solto (fundo #f8fafc, bordas #cbd5e1,
// rótulos 10 px) e passa a .rz-card + .rz-f/.rz-f2 — mesma casca do resto do
// formulário; "Remover" vira botão terciário; divisão de sócios vira .rz-row
// com campo % na casca única e ✕ como .rz-ico-btn. Sem mudança de dado.
//
// v1.36.1 (demanda 854f6343, pedido do Nicola 03/10/2026 11:20, sessão
// 20260927-2205-contratos) — o sheet "Itens do imóvel" (IPTU/condomínio do
// contrato) só aparece com o contrato ATIVO; em Assinando não, porque a data e
// o contrato ainda não estão confirmados. Aparece ao ativar o contrato. O banco
// recusa o mesmo (migration contratos_encargos_v3_2).
//
// v1.36.0 (demanda 854f6343, encargos v3, plano aprovado pelo Nicola em
// 02/10/2026 23:47, sessão 20260927-2205-contratos) — sheet "Itens do imóvel"
// no modelo por responsável: cada contrato cria o SEU item de IPTU e de
// condomínio do ano. IPTU pede o valor ANUAL e mostra a conta (valor × dias do
// contrato no ano ÷ dias do ano = devido, e as parcelas); condomínio pede o
// valor MENSAL e mostra as competências (mês parcial proporcional). O texto
// avisa que o período sem contrato vira o item "vago" do proprietário. Ano de
// referência: o atual, ou o do início do contrato se for posterior. Item do
// modelo anterior no imóvel continua impedindo a criação (o banco recusa).
//
// v1.35.0 (demanda 854f6343, encargos v2, plano aprovado pelo Nicola em
// 02/10/2026 13:28, sessão 20260927-2205-contratos) — sheet "Itens do imóvel":
// IPTU vira item POR EXERCÍCIO. Pede "Parcelas no ano" (1 = à vista), 1º
// vencimento e valor da parcela; o banco gera só as parcelas que faltam até
// dezembro. Se a cidade do imóvel tem calendário de IPTU, as datas vêm dele e
// o campo de parcelas fica travado; a parte credora vem da parte padrão da
// cidade (fn_parte_padrao_resolver). IPTU de outro exercício não conta como
// "já existe". RPC fn_contrato_criar_item_encargo ganha p_parcelas
// (migration contratos_encargos_responsavel_v2).
//
// v1.34.0 (pedido do Nicola, 02/10/2026 01:55, sessão 20260927-2205-contratos) —
// menu ⋮ da ficha do contrato: sai "Abrir o imóvel"; entra "Dados do contrato"
// no topo (qualquer status), abrindo abrirDadosContratoLeitura — sheet só de
// leitura com Contrato, Revisionais, Encargos e Locatário.
//
// v1.33.0 (demanda 854f6343, sessão 20260927-2205-contratos, pedido do Nicola:
// "imóvel sem item — o formulário oferece criar") — oferecerItensEncargoContrato:
// depois de salvar um contrato Ativo/Assinando que trata de IPTU/condomínio
// (locatário paga ou valor informado), se o imóvel não tem o item de controle,
// abre o sheet "Itens do imóvel" (1º vencimento + valor). Cria pelo banco
// (fn_contrato_criar_item_encargo, migration contratos_encargos_responsavel_v1).
// Quem paga cada item passa a ser definido pelo banco (trigger
// trg_contrato_sincroniza_encargos) — nada disso é regra no JS.
//
// v1.32.0 (demanda 5ca973d6, pedido do Nicola em 02/10/2026 00:19, sessão
// 20261002-0020-contratos-assinando) — contrato em Assinando:
//   1) Menu ⋮ da ficha sem "Reajustar contrato" e "Renovar contrato";
//      lancarReajusteContrato e renovarContrato recusam com aviso se chamados
//      de outro ponto, e a Linha do tempo não fica clicável.
//   2) "Ativar contrato" abre o FORMULÁRIO do contrato preenchido, já com
//      status Ativo, para completar, conferir e salvar (ativarContratoPeloFormulario).
//      Ao salvar volta à ficha do contrato. Antes abria só o sheet de status.
//
// v1.31.0 (demandas 5ca973d6 e 11afd25f, pedidos do Nicola testando no celular
// em 01/10/2026 23:57, sessão 20261002-0005-contratos-ficha):
//   1) Salvar contrato agora ESPERA a gravação no banco antes de voltar à
//      ficha (saveContrato async + await salvarContratoIndividual). Antes a
//      ficha reabria com o id provisório 'con_...' e não mostrava o contrato,
//      a Parte nem a Linha do tempo até sair e voltar. Contrato NOVO sem
//      contexto de retorno abre direto a ficha dele.
//   2) Excluir contrato apaga antes os itens de controle do contrato
//      (reajuste/revisional; as ocorrências caem em cascata). Antes a FK
//      cofre_itens_controle_contrato_id_fkey barrava a exclusão.
//   3) Chip Reajuste: sai o card "O que você pode fazer" (Renovar continua
//      no menu ⋮ da ficha); "Pelo mercado" passa para antes da Linha do tempo.
//   4) "Reajustar contrato"/"Registrar revisão" (lancarReajusteContrato) abre
//      com Novo valor e % já preenchidos pela simulação do índice cadastrado
//      (fn_simular_reajuste_contrato — o mesmo "Valor reajustado (estimado)"
//      do card Pelo contrato), venha de onde vier a chamada (Linha do tempo,
//      Resumo, menu). Campo que o usuário já digitou não é sobrescrito.
//
// v1.30.0 (demanda 5ca973d6, pedido do Nicola em 01/10/2026 23:26, sessão
// 20261001-2335-contratos-rotulos) — rótulos: o chip "Renovação" da ficha do
// contrato passa a se chamar "Reajuste" (id interno 'renovacao' mantido) e a
// ocorrência/linha de revisão passa a se chamar "Revisional" (Linha do tempo e
// OC_CONTRATO_ROTULO). Só texto.
//
// v1.29.0 (demanda 5ca973d6, teste ba98 reprovado pelo Nicola em 01/10/2026,
// sessão 20261001-2315-contratos-partes) — card "Linha do tempo" do chip
// Renovação mostrava "Não consegui carregar reajuste/revisão." em todo
// contrato COM itens de reajuste/revisional. Causa: montarItensControleContrato
// usava o helper rs() de selo de status, que só é declarado dentro de
// abrirFichaContrato — fora dele dava ReferenceError, engolido pelo catch.
// A RPC fn_contrato_itens_controle_listar sempre respondeu certo. Correção:
// declarar rs() no escopo da própria função, igual às outras duas cópias.
//
// v1.28.0 (demanda 11afd25f, sinérgicas 3b458eb4 e c0d255e3, sessão
// 20260927-2205-contratos, pedido explícito do Nicola: "ao optar por dados
// novo contrato o formulário é diferente do cadastrar contrato manualmente.
// Devem ser idênticos") — UM formulário de contrato só:
//   1) O popup "Dados Novo Contrato" (dnc-*, abrirDadosNovoContratoPopup/
//      salvarDadosNovoContratoPopup, ~300 linhas) saiu. Ele nunca gravou
//      nada sozinho — copiava os campos pro formulário completo e chamava
//      saveContrato(). abrirDadosNovoContratoPopup(imovelId) continua
//      exportada, agora só abre o formulário completo
//      (criarContratoParaImovel: imóvel escolhido, contrato Assinando com
//      os dados do link já carregado, aluguel do imóvel e vencimento 5).
//   2) O que o popup tinha de melhor foi pro formulário completo: endereço
//      do locatário em campos separados (comum-endereco.js, prefixo
//      con-loc — montarEnderecoLocatarioForm/lerEnderecoLocatarioDoForm/
//      carregarEnderecoParteLocatario) e fiadores na mesma tela, 0..N
//      (#con-fiadores-lista). BUG corrigido junto (3b458eb4): no popup, o
//      bloco estruturado era montado numa variável que o HTML nunca usava —
//      a tela mostrava sempre o textarea antigo, e rua/CEP nunca chegavam à
//      Parte do locatário.
//   3) Fiadores com 2 travas novas: saveContrato() só regrava fiadores
//      quando a lista MUDOU desde que foi carregada (fiadoresParaSalvar —
//      editar o telefone não faz delete+insert dos fiadores), e erro ao
//      carregar não vira "lista vazia" (antes, um save em seguida apagaria
//      os fiadores salvos).
//   4) abrirEscolhaNovoContrato(imovelId?) aceita o imóvel: com ele, "Novo
//      contrato" já abre com o imóvel e entra "Coletar dados do locatário"
//      (link, WhatsApp e minuta). Vazio da lista de Contratos sem filtro
//      ganha o botão "+ Novo contrato".
//
// v1.27.0 (Bloco B, demandas 5ca973d6/854f6343, sessão 20260927-2205-contratos,
// pedido explícito do Nicola) — reajuste e revisional de contrato passam a
// ser itens de controle (cofre_itens_controle), acionáveis pelas próprias
// ocorrências, não só pelo botão solto do chip:
//   1) Chip Renovação ganha o card "Linha do tempo"
//      (montarItensControleContrato, chamada nova em abrirFichaContrato):
//      lista os itens de reajuste_contrato/revisional_contrato do contrato
//      (fn_contrato_itens_controle_listar) com as ocorrências passadas
//      (concluídas) e futuras (em aberto). Não depende dos campos novos do
//      formulário (index.html) — lê tudo direto da RPC.
//   2) lancarReajusteContrato()/salvarReajusteContratoPopup() ganham 2
//      parâmetros opcionais (ocorrenciaId, subtipoCodigo): quando vêm de
//      uma ocorrência da "Linha do tempo", fn_contrato_reajustar fecha
//      AQUELA ocorrência (p_ocorrencia_id) em vez de criar um lançamento
//      avulso, e o sheet troca o rótulo pra "revisão" quando o subtipo é
//      revisional_contrato. Sem os 2 parâmetros (botão "Aplicar o reajuste
//      contratual", uso solto de sempre), comportamento idêntico ao de
//      antes.
//   3) saveContrato() lê os 4 campos novos do card "Reajuste e Revisão"
//      (index.html, mesma entrega): reajustePeriodicidadeMeses/
//      reajusteTetoPct/reajustePisoPct/revisionalPeriodicidadeMeses — em
//      branco vira null, nunca 0/12 salvo por engano. editarContrato()
//      preenche os 4 com o que já está salvo no contrato (nunca o padrão
//      de contrato novo), pra editar um contrato antigo sem periodicidade
//      configurada não criar um item pra ele por baixo dos panos — sem
//      backfill dos 72 contratos já cadastrados, pedido explícito do
//      Nicola ("só de renovação que faltam").
// Banco: migrations contratos_reajuste_revisional_itens_controle_v1 e v2
// (fn_contrato_itens_controle_gerar/fn_contrato_itens_controle_listar,
// unicidade de item por contrato/subtipo, fn_contrato_reajustar com
// p_ocorrencia_id).
//
// v1.26.0 (demandas 3b458eb4/8e661f53/c83fb2d3(fatia contratos.js)/8909ebf4 +
// 1301897c(duplicata, encerrada junto), 30/09/2026) — 4 achados do retorno do
// piloto (Nicola, 29/09):
//   1) (3b458eb4) O popup "Dados Novo Contrato" lê o CEP/endereço do
//      locatário pelo bloco estruturado de comum-endereco.js, mas só
//      gravava o texto concatenado (locatarioEnderecoAtual) — os campos
//      rua/número/bairro/cidade/UF/CEP nunca chegavam na Parte do
//      locatário (partes.endereco_rua etc., index.html). Guarda também o
//      objeto estruturado (enderecoLocatarioEstruturadoAtual, mesma trava
//      de contratoId que fiadoresContratoAtual já usa) pra
//      sincronizarContratoSupabase() gravar nas duas formas.
//   2) (8e661f53) "Cancelar" no formulário de fiador (atalho pós-salvar)
//      parecia desfazer o contrato recém-criado — não desfazia (o INSERT
//      já tinha acontecido antes do confirm()), mas o formulário fechava
//      sem garantir um re-render da lista. Corrigido em index.html
//      (salvarContratoIndividual): aguarda o Sheet de fiador fechar
//      (salvando OU cancelando) e força renderContratos() de novo.
//   3) (c83fb2d3, mesmo achado da 1301897c) botão "..." de reajuste
//      removido do formulário (index.html) — Nicola confirmou que
//      aparecia tanto ao criar quanto ao editar; painel de reajuste
//      (#secao-avancada-contrato) fica órfão de propósito, aguardando o
//      Bloco B (demandas 5ca973d6/854f6343).
//   4) (8909ebf4) Ficha do contrato: o card "Precisa de atenção" dizia
//      "Gerado pela Vitrine" pra QUALQUER contrato com status Assinando
//      — inclusive um cadastrado manualmente pelo app, já que Assinando
//      também é o valor padrão do formulário. Texto virou neutro de
//      origem (não afirma mais de onde veio).
// Sem migração de banco — item 1 só grava em colunas que já existem em
// `partes` (mesmas que comum-endereco.js/comum-partes.js já usam).
//
// v1.25.0 (demanda 11afd25f + parte de ec7d8a9f, 29/09/2026) — Reorganização do
// formulário de contrato + atalho de Partes:
//   1) Campos opcionais (IPTU/condomínio, forma de pagamento, índice de
//      reajuste, rateio, administradora, documentos, observação) saem da
//      vista por padrão, atrás de "+ Mostrar mais campos" — mesmo padrão já
//      usado em cofre-ativos.js v1.66.0 (ec7d8a9f). Nasce ABERTO ao editar um
//      contrato existente (editarContrato) e FECHADO ao cadastrar um novo
//      (cancelarEdicaoContrato) — nenhum campo obrigatório entra nesse bloco.
//   2) saveContrato() marca contratoDados._novo (não persiste — só existe em
//      memória local, sincronizarContratoSupabase() em index.html monta a
//      `linha` campo a campo e não inclui) para o salvamento saber se deve
//      oferecer "cadastrar fiador agora" (salvarContratoIndividual).
//   Sem migração de banco. Nenhum campo some da tela, nenhum dado antigo é
//   apagado — só reagrupados/escondidos por padrão.
//
// v1.24.0 (retorno do piloto, 3 pedidos do Nicola):
// (1, demanda 1163097a) — abrirInfoAluguelAntecipado()/abrirInfoDescontoEnergia()
// novas: mesmo padrão de abrirInfoReajusteContrato() (abrirSheet/
// rzSheetCabecalho, globais do app principal) — ícone (i) nos campos
// "Aluguel Antecipado?" e "Desconto Energia (%)" do formulário de
// contrato (index.html v1.269.0).
// (2, demanda c0d255e3) — abrirEscolhaNovoContrato() nova: o "+" de
// Contratos (btn-toggle-contrato, index.html) ia direto pro formulário
// manual, sem nenhuma pista de que também existe o caminho por
// documento com IA (mesma lacuna do "+" de Ativos antes do Onda/fatia 7 —
// lá já foi resolvida com abrirSheetAcoes). Reaproveita
// abrirUploadDocumentoNoApp() (index.html, já usado pelo sheet Raiz IA do
// cabeçalho) — "Carregar documento" primeiro, "Novo contrato" (manual)
// depois.
// (3, demanda 1301897c) — achado ao investigar a bolinha "..." de
// reajuste (btn-toggle-reajuste-contrato): já fica escondida ao CRIAR um
// contrato novo desde a v1.41.2 (cancelarEdicaoContrato() esconde o
// botão) — nenhum código mudado aqui, comportamento confirmado correto;
// ver observação na entrega sobre o caso reportado pelo Nicola.
//
// v1.23.1 (demanda 303e68dc, achado do piloto — Claudia, 28/09/2026):
// criarContratoParaImovel() vira async e ganha 1 retentativa: se o imóvel
// ainda não está no array `imoveis` em memória (janela entre criar o ativo
// e a atualização assíncrona de aoEscrever('ativo', ...), index.html),
// recarrega direto do Supabase antes de desistir. Antes, `if (!imo) return;`
// falhava em silêncio — nenhum toast, nenhum log, a tela "não abria". Sem
// mudança de banco. Ver também js/vitrine.js v1.2.1 (mesmo padrão, mesma
// demanda — bridge da opção "Contratação: link, WhatsApp e minuta").
//
// v1.23.0 (demanda d92a6dfc, pedido do Nicola 24/09 18:50 + decisão 25/09
// "Restante de acordo. Pode implementar."): card "Condições" da ficha
// ganha, quando o contrato tem administradora, uma linha somente leitura
// "Recebimento esperado" (bruto do aluguel, taxa da administradora e
// líquido esperado) — mesma conta já usada no formulário de contrato
// (index.html, atualizarValorLiquidoEsperado). Sem administradora não
// mostra (bruto = líquido = "Aluguel", já exibido acima).
//
// v1.22.0 (demanda e19d6739, testes reprovados pelo Nicola em 23/09/2026):
// (1) dar baixa numa mensalidade no Financeiro levava o usuário para a
// ficha de um contrato. Causa: o ouvinte de 'mensalidade' reabria a ficha
// sempre que fichaContratoAtualId estava preenchido — e ele fica "velho"
// quando se sai da ficha pelo rodapé ou pelo voltar do celular;
// abrirFichaContrato() faz switchTab. Agora só redesenha se a ficha for a
// tela visível. (2) Editar o nome da parte locatária não mudava a ficha
// nem a lista: contratos.locatario é cópia em texto. O salvar da parte
// (index.html v1.258.0) propaga para os contratos e emite 'parte' com
// contratoIds; aqui a lista e a ficha visível se redesenham.
//
// v1.21.0 (demanda 3cc64651, pedido explícito do Nicola 23/09/2026: "Ao
// clicar no menu 3 pontinhos da parte, nao aparece opcao adicionar parte.
// so editar. ainda nao permite o clique na parte. ao editar locatario ou
// parte ainda mostra tela de transicao") — card Partes da Ficha do
// contrato, o que be42b19f/176b3145 não cobriram aqui: (1) tocar no
// locatário abre o form da parte direto (abrirEditarLocatarioContrato);
// tocar num fiador abre o form DAQUELE fiador (abrirFormFiadorContrato,
// novo, gramática .rz-f) em vez da lista "Fiadores do contrato"; (2) todo
// ⋮ de parte (card, locatário, fiador) tem "Adicionar parte", direto pro
// form de fiador novo (adicionarParteContrato); (3) ⋮ do fiador ganhou
// Editar/Remover DAQUELE fiador (índice), sem seletor no meio.
//
// v1.20.0 (demanda 0e40951a, complemento — pedido explícito do Nicola,
// 22/09/2026: "adicione esta possibilidade tb no card financeiro do
// contrato", referindo-se à nova função de criar recebimento avulso de
// js/financeiro.js v1.19.0) — abrirAcoesCobrancasContrato() (⋮ do card
// "Financeiro" da Ficha, fc-painel-cobrancas): nova ação "Adicionar
// recebimento", chama window.abrirNovoRecebimento(contratoId) (módulo
// isolado — financeiro.js, ver window[nome] em index.html) já com o
// contrato certo, sem seletor. Listener novo (module boot, guarda
// window.__rzListenerEscritaMensalidadeContratoLigado): este arquivo nunca
// escutava a entidade 'mensalidade' (só emite/ouve a própria 'contrato') —
// o card "Financeiro" da Ficha não se atualizava sozinho quando um
// recebimento nascia de fora dela (ex.: pelo quadrante Adicionar em
// Financeiro) — reabrirFichaSeFor() já existia (usada por outras 12
// funções deste arquivo), só reaproveitada.
//
// v1.19.0 (demanda 176b3145 — padronizar experiência de Parte em todos os
// locais, pedido explícito do Nicola) — abrirAcoesPartesContrato()/
// abrirAcoesLocatarioContrato(): "Editar locatário" era rótulo fixo mesmo
// quando o contrato ainda não tinha locatário (con.locatario vazio) —
// agora "Adicionar locatário"/"Editar locatário" dinâmico, mesmo padrão
// que "Adicionar/Editar fiador" já usava aqui do lado (serviu de
// referência). Ver changelog de index.html v1.244.0/cofre-app.js v1.37.0
// pro resto do rollout desta demanda (o clique num locatário/fiador
// existente agora vai direto pro form de edição, sem passar pela Ficha
// como tela intermediária).
//
// v1.18.0 (Fase 1 do wrapper de escrita, rollout Contratos+Minutas — pedido
// do Nicola 22/09/2026) — adoção do utilitário js/raiz-eventos.js (piloto
// único até aqui era cofre-ativos.js, ver changelog dele/de raiz-eventos.js)
// em TODA função deste arquivo que persiste escrita de verdade no banco:
// salvarFiadoresStandalone, excluirContrato, salvarReajusteContratoPopup,
// salvarAlterarStatusContrato (inclusive o ramo de exclusão inline, que
// duplicava a mesma operação de excluirContrato sem avisar ninguém),
// salvarDadosNovoContratoPopup (cria OU edita — mesmo emitirEscrita nos
// dois casos, id resolvido depois do saveContrato()), salvarObservacaoContrato
// (ganhou um 6º parâmetro opcional `acaoEmitir`, default 'observacao' —
// salvarDadosLocatarioContrato/salvarDetalhesContrato passam 'editar-
// locatario'/'editar-detalhes' nessa chamada em vez de cada um emitir por
// conta própria, senão a mesma gravação disparava o evento 2x, uma vez
// genérico e outra específico), salvarDivisaoContratoPopup,
// salvarBaixaOcorrenciaContrato, salvarReagendarOcorrenciaContrato,
// salvarRenovacaoContratoPopup. Todas emitem a MESMA entidade 'contrato'
// (raiz:escrita), só o `detalhe.acao` muda — quem ouve se inscreve 1x.
// BUG DO cofre-ativos.js (objeto local ficava velho até um recarregamento
// assíncrono terminar) — VERIFICADO EM CADA UMA DAS 12 FUNÇÕES ACIMA E NÃO
// ENCONTRADO: este arquivo já mutava `con` (Object.assign/atribuição direta
// de campo) IMEDIATAMENTE após a escrita confirmada, bem antes desta
// entrega, em todas elas — o mesmo padrão que o fix do cofre-ativos.js
// introduziu lá já era o padrão daqui. Nenhuma correção de bug foi
// necessária, só a instrumentação do evento.
// LISTENER (module boot, guarda window.__rzListenerEscritaContratoLigado):
// aoEscrever('contrato', ...) chama renderContratos() — a ÚNICA lacuna real
// encontrada (a ficha aberta já se auto-recarrega, chamada direta logo
// após cada emitirEscrita acima — reagir a ela também no listener dobraria
// o fetch de fiadores/ocorrências à toa; a LISTA, porém, só era redesenhada
// ao entrar na aba ou usar a busca — uma escrita feita de outro ponto da
// tela, ex. a partir da ficha do imóvel, nunca a atualizava sem F5).
//
// v1.17.0 (demanda c75076ed, "Tela 'Novo contrato' no padrão do sistema +
// remover Histórico do formulário de criação", achado do Nicola em
// revisão de telas, 21/09/2026) — o grosso desta entrega é HTML
// (index.html v1.242.0, form-contrato-wrapper: .rz-f/.rz-f2/.rz-card no
// lugar de Tailwind de cor + classes raiz-* legado, z-[65] aposentado
// vira z-[97]). Aqui em contratos.js só o item 2 (esconder o Histórico ao
// criar):
//   - editarContrato(): logo após renderHistoricoContratoInline(con),
//     remove 'hidden' de #con-historico-bloco (contrato existente — o
//     histórico já tem pelo menos 1 item real, faz sentido mostrar).
//   - cancelarEdicaoContrato(): logo após renderHistoricoContratoInline
//     (null), adiciona 'hidden' em #con-historico-bloco (contrato novo —
//     "o primeiro histórico só nasce ao salvar", não faz sentido mostrar
//     a caixa vazia). Mesmo mecanismo que #secao-avancada-contrato
//     (painel de reajuste) já usava para a mesma distinção criar/editar.
//
// v1.16.0 (demanda be42b19f, "Padronizar componente de Parte em todo o
// app", achado do Nicola em revisão de telas, 21/09/2026) — 2 itens desta
// demanda vivem aqui (os outros: cofre-controles.js/cofre-api.js/
// cofre-app.js/comum-partes.js novo — ver changelog deles):
//   (1) "Dados Novo Contrato" (abrirDadosNovoContratoPopup): campo
//   "Endereço atual do locatário" era 1 textarea de texto livre — passa a
//   usar o bloco de endereço estruturado (comum-endereco.js), mesmo
//   componente que Configurações › Partes e o Item de Controle já usam.
//   salvarDadosNovoContratoPopup() concatena os campos estruturados num
//   texto só (locatario_endereco_atual continua sendo 1 coluna de texto,
//   sem migration nesta tela) — e, editando um contrato existente sem
//   tocar no bloco, MANTÉM o endereço já salvo em vez de apagar (bloco
//   nasce em branco de propósito: não dá pra reconstituir rua/número a
//   partir do texto livre antigo).
//   (2) montarChipsPartesContrato() (chip "Partes" do popup "Detalhes do
//   Contrato" — aberto tanto de contratos finalizados quanto do botão
//   "Detalhes" do contrato ATIVO, index.html): os chips de Locatário/
//   Fiador/Divisão eram <span>, sem nenhum onclick ("editar locador hoje
//   não abre nada" — exatamente o relato do Nicola). Viram <button>,
//   despachando o mesmo evento cofre:abrir-ficha-parte que o chip
//   "Partes" da ficha nova usa (agora com listener de verdade,
//   index.html) — Locatário e Fiador já vêm com parte_id resolvido na
//   própria consulta; Divisão abre o popup de rateio (demanda 44f30857
//   item 4).
//
// v1.15.0 (demanda 44f30857, achado do Nicola em revisão de telas,
// 21/09/2026) — aba Contratos, 4 correções (item 1, título removido da
// lista, ficou no index.html — ver changelog dele):
//   (2) chip "Renovação" › card "Pelo contrato" ganha botão (i) explicando
//   cada métrica (abrirInfoReajusteContrato()) — mesmo padrão já usado no
//   card "Performance" do ativo (cofre-ativos.js v1.60.0, mesma demanda).
//   (3) Ficha do contrato, card "Cobranças": o ⋮ de cada mensalidade
//   disparava o onclick do rz-row inteiro (switchTab('tab-mensal') +
//   rzAcoesMensalidade), então "Dar baixa"/"Excluir" sempre navegavam pra
//   Financeiro antes de agir — ganhou onclick próprio com
//   event.stopPropagation(), rzAcoesMensalidade() funciona de qualquer aba.
//   (4) "Editar a distribuição do aluguel entre proprietários"
//   (abrirAcoesDistribuicaoContrato) abria o formulário inteiro de editar
//   contrato só pra chegar numa seção de rateio — passa a abrir direto o
//   popup "Alterações" de divisão societária (abrirAlteracoesDivisaoSocietaria,
//   index.html), o mesmo já usado pela ficha do imóvel — sem duplicar
//   formulário. salvarDivisaoContratoPopup() agora também atualiza o card
//   "Distribuição" da ficha do contrato quando salvo por esse caminho.
//   (5) abrirDetalheOcorrenciaContrato() (ex.: clicar numa ocorrência já
//   concluída de tipo "Assinatura"): o campo "Descrição" (texto livre)
//   dividia a grade de 2 colunas com os campos curtos (Tipo, Status,
//   datas) e ficava espremido — ganhou .rz-full (mesma classe que .rz-kv
//   já define pra isso), agora ocupa a linha inteira.
//
// v1.14.0 (Entrega B1.2, PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL
// v2.0.0, migration mercado_reajuste_simulador_v1) — chip Renovação ›
// "Pelo contrato": "Acumulado 12m" e "Valor reajustado (estimado)" saem
// do "—" fixo e passam a chamar fn_simular_reajuste_contrato
// (montarSimulacaoReajusteContrato(), nova, chamada logo depois de
// montarDistribuicaoContrato() em abrirFichaContrato) — sempre pelo
// ÍNDICE CADASTRADO no contrato (con.reajuste, texto livre mapeado pra
// uma série do BCB capturada pela B1.1), nunca o mais favorável (ESP
// §13.5 C3). É só simulação — quem aplica de verdade continua sendo
// fn_contrato_reajustar (A.6, ação "Aplicar o reajuste contratual"). O
// card de atenção do aniversário (≤30 dias) ganha o número simulado na
// frase ("...o aluguel vai de X para Y"), completando o mockup da ESP
// §7. Textos de "Pelo mercado" e "✨ Negociar acima do índice" corrigidos
// (não diziam mais a verdade depois da B1.1: os índices JÁ existem no
// banco — o que falta é uma fonte de imóvel comparável pra estimar
// faixa/confiança, não a série de índice) — ambos continuam vazios,
// fora do escopo desta entrega (ideia registrada em separado, demanda
// 1afb0d06).
//
// v1.13.2 — CORRIGIDO (demanda ac549b98, achado gravando as Pílulas de
// demonstração): ao criar um contrato novo, a 1ª entrada de histórico
// ("Contrato criado") interpolava `contratoDados.valor` cru, sem chamar
// formatarMoedaBR() — resultado "R$ 20000/mês" em vez de "R$ 20.000,00/mês".
// Confirmado como bug de código real (não dado de demo): o mesmo texto cru
// aparece no histórico de contratos de teste do próprio Nicola em
// "Rabelo Testes"/"BETA-RAIZ-PATRIMONIO", criados pela UI de produção.
// Corrigido para usar formatarMoedaBR(), no mesmo padrão já usado em todo o
// resto do arquivo (linhas 733/822/1601 etc.). QUA-01 (mesmo padrão em todo
// o código): buscado `R$ ${...}` sem formatarMoedaBR/fmtBR/toLocaleString em
// todo o projeto — achados mais 2 casos em financeiro.js (sheet de
// conciliação, usando `.toFixed(2)` cru — formato americano, ponto decimal
// sem separador de milhar), corrigidos no mesmo changelog daquele arquivo.
//
// v1.13.1 — CORRIGIDO (achado por Nicola em teste manual, contrato de teste
// na empresa Karen Corrêa, aba Financeiro da Ficha do contrato mostrando
// 12/2026, 12/2025, 12/2024, 12/2023, 11/2026, 11/2025... em vez de
// decrescente real): abrirFichaContrato() ordenava mensalidadesDoContrato
// comparando a string bruta "referencia" (formato "MM/YYYY") com
// localeCompare — nessa comparação o MÊS (2 primeiros chars) pesa mais que
// o ANO, então agrupava tudo por mês igual (todo "12/*" antes de todo
// "11/*") em vez de ordenar por competência real. QUA-01 (mesmo padrão em
// código inteiro): achado o idêntico bug em imoveis.js (box Financeiro da
// Ficha do imóvel, mesma correção aplicada ali). Fix: chave de ordenação
// "AAAAMM" (ano+mês, com padStart), mesmo padrão já usado corretamente no
// filtro de competência de financeiro.js (~linha 3066). Nenhuma mudança de
// RPC/banco — client-side only.
//
// v1.13.0 — Entrega A.6 (reduzida, PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_
// FISCAL v2.0.0 / ESP §7, escolha explícita do Nicola: "A.6 reduzida, mesmo
// padrão da A.3"). Duas mudanças:
//   (1) salvarReajusteContratoPopup() parava de gravar direto em
//   contratos.update()+historico_contrato.insert() (regra de negócio fora
//   do banco, driblando DEM-04/CAN-03) — agora chama fn_contrato_reajustar
//   (migration contratos_fn_reajustar_v1), a mesma função central que a
//   ação "Aplicar o reajuste contratual" da Ficha usa; ela grava em
//   cofre_ocorrencias_controle (tipo='reajuste'), não mais em
//   historico_contrato. Mesma ordem de salvarRenovacaoContratoPopup: anexo
//   sobe ANTES da RPC, pra nascer vinculado (p_documento_id) na ocorrência.
//   (2) abrirFichaContrato() ganhou o 5º chip "Renovação" (REGRAS §10: 5
//   chips Resumo · Cobranças · Renovação · Partes · Anexos): "Pelo
//   contrato" com dado real (aluguel, índice cadastrado, próximo
//   aniversário — calculado a partir de con.inicio, âncora FIXA, nunca do
//   padrão de âncora móvel já achado como bug em
//   fn_diario_contratos_aniversario_reajuste, demanda a9488469, fora do
//   escopo aqui); "Pelo mercado" e "Negociar acima do índice" (IA) em
//   estado vazio honesto — dependem de indicador_series/valores (Fase B1),
//   que ainda não existe no banco (mesma razão/frase da A.3 em
//   resultados.js). "Aplicar o reajuste contratual" e "Renovar o
//   contrato" reaproveitam 100% lancarReajusteContrato()/renovarContrato()
//   já existentes — nenhuma ação nova. CORRIGIDO de passagem: o subtítulo
//   de lancarReajusteContrato() lia con.indiceReajuste (propriedade que
//   nunca existiu — sempre undefined, nunca mostrava o índice); o campo
//   certo é con.reajuste (mesmo usado no card "Condições" da ficha).
//
// v1.10.0 — 2 pedidos explícitos do Nicola:
//   (1) "no chip financeiro do contrato retirar das linhas o label de
//   venceu, vence e pago da frente da data" — linha de mensalidade do
//   painel Financeiro (v1.9.0, abaixo) mostrava "Pago em DD/MM"/"Venceu em
//   DD/MM"/"Vence em DD/MM"; virou só a data nua (mesma info, sem o rótulo
//   redundante à esquerda) — cai pro texto de status ("Vencido"/"A
//   vencer") só quando não há data real (dataPgto nulo).
//   (2) "no chip anexo no contrato, retirar o X e colocar as ações
//   padrões do documento, abrindo o form de arquivo" — montarDocumentos
//   Contrato(): linha ganhava um botão "X" (exclusão direta e definitiva,
//   sem passar pela Ficha do Documento) e o toque no texto abria o
//   arquivo cru numa aba nova (abrirDocumentoContratoAtual, bypass total
//   da Ficha). Os 2 caminhos bespoke saíram — a linha inteira agora é
//   data-action="abrir-documento" (mesmo padrão de cofre-ativos.js
//   montarDocumentosAtivo()), abrindo abrirFichaDocumento() — Baixar/
//   Excluir já existem lá dentro, único fluxo pros 3 contextos (contrato/
//   ativo/item de controle), nada reinventado. abrirDocumentoContratoAtual/
//   removerDocumentoContratoAtual removidas (órfãs, sem outro chamador).
//
// v1.9.0 — CORRIGIDO (pedido explícito: "no chip financeiro do contrato,
// permitir dar baixa ou excluir, e se clicar nela, vai pra aba
// financeira") — abrirFichaContrato(), painel Financeiro: a linha de
// mensalidade ficou clicável inteira (antes só o ⋮ reagia) e agora troca
// pra aba Financeiro (tab-mensal) antes de abrir rzAcoesMensalidade (o
// mesmo sheet Dar baixa/Excluir de sempre — nenhuma lógica nova ali).
//
// v1.8.0 — 3 pedidos explícitos do Nicola na mesma rodada: (1) padrão
// "há/em xx d" (mesma correção replicada em cofre-ativos.js/cofre-
// controles.js/index.html) — a urgência das Ocorrências do contrato
// (aba Financeiro) usava "${dias} dias" cru, sem "Em" e sem ser azul
// (rz-warn/marrom); virou "Em Xd" sem tag colorida (era só tinta de
// ícone, não status pill, então "run" não se aplica aqui — cls vazio,
// mesmo tratamento do "Em dia"); (2) aba Cobranças/Financeiro — texto
// "Vencido"/"A vencer" de cada mensalidade não dizia QUANDO; agora
// mostra "Venceu em DD/MM/AAAA"/"Vence em DD/MM/AAAA" usando
// m.dataPgto (campo que guarda a data prevista até a mensalidade ser
// paga — mesmo uso que mensalidadeEmAtraso() já fazia); (3) renomeado
// o chip "Cobranças" da ficha do contrato para "Financeiro" (e o
// título do card dentro dele) — o id interno (data-fc-chip="cobrancas",
// fc-painel-cobrancas, abrirAcoesCobrancasContrato) não mudou, só o
// texto visível, pra não quebrar nenhuma referência.
//
// v1.7.0 — demanda 53ca281b (print do Nicola: aba Cobranças da ficha do
// contrato mostrando competências de 11/2026 e 12/2026 como "Em atraso"/
// "Vencido" em vermelho, sem terem vencido ainda). Causa raiz: o render
// usava `m.status === 'Inadimplente'` cru — esse rótulo (mapStatusMensalidade
// SupabaseParaAntigo, index.html) junta 'pendente' (ainda não venceu) e
// 'atrasado' (venceu de verdade) no MESMO valor, de propósito, porque outro
// consumidor (abrirAlterarStatusContrato, linha ~748) só precisa saber "tem
// mensalidade não paga" sem se importar com a data. Pra EXIBIÇÃO, isso é
// bug: financeiro.js já resolvia certo há tempo com mensalidadeEmAtraso()/
// mensalidadeAVencer() (index.html), comparando o vencimento de verdade —
// só a ficha do contrato (`atrasadas`, `statusMensal`, `iconeMensal`,
// `classeMensal`, e o texto "Vencido"/"A vencer" de cada linha) não usava
// esse helper. Trocado pra reaproveitar mensalidadeEmAtraso() — mesmo
// padrão, zero lógica nova, contador de "Cobranças" no chip e o total "em
// atraso" no card também corrigem sozinhos (dependem da mesma `atrasadas`).
// NÃO mexido (é a leitura certa pro caso deles): as 2 checagens de
// "pendências financeiras" em abrirAlterarStatusContrato/handleAlterarStatus
// (linhas ~748/~1044) — ali "Inadimplente" = "não pago", vencido ou não, é
// a pergunta certa (trata a pendência ao mudar o status do contrato).
//
// v1.6.0 — pedido explícito: (1) card "Ocorrências" da ficha — chip
// colorido saiu (padrão reservado a alertas/status; urgência virou parte
// do subtítulo), TODA linha ficou clicável (fechada/cancelada abre
// abrirDetalheOcorrenciaContrato, resumo só-leitura, antes não fazia
// nada), data não trunca mais (.rz-row-oc, CSS no index.html); (2)
// "Histórico" saiu do ⋮ da ficha (redundante — a ocorrência já é o
// histórico).
//
// v1.5.0 — Onda 12 (pedido explícito: "único caminho de escrita, na
// tabela de ativos"). Write direto de imoveis.status (sincronização de
// status ao mudar ação do contrato) trocado pra cofre_ativos.situacao_uso
// — imo.id já é o id do ativo desde que carregarImoveisSupabase()
// (index.html) trocou de fonte.
//
// v1.4.0 — Onda 12 (pedido explícito, 16/09/2026: "retirar a faixa de
// aviso no topo da tela de contratos"). banner-revisao-contratos
// ("⚠️ Você tem alertas em contratos!") removido de renderContratos() —
// resíduo pré-Motor de Alertas, redundante com o status por linha
// (statusContratoHtml). Variáveis pendentesRevisao/vencidos saíram
// junto, só existiam pra alimentar o banner. Elemento correspondente
// removido de index.html (Beta v1.188.0).
//
// v1.3.1 — PLANO_IMPLEMENTACAO v1.0, etapa E0.1 (achado A6): formulário de
// contrato sobreposto. criarContratoParaImovel() não troca mais de aba
// (switchTab('tab-contratos')) nem espera setTimeout(150) — o wrapper
// #form-contrato-wrapper passou a viver no <body> (rzMoverFormContratoParaBody,
// index.html v1.181.0), mesmo padrão do formulário de imóvel desde a
// v1.108.0. Causa do bug: o wrapper é `fixed inset-0 z-[65]` mas estava
// dentro de <section id="tab-contratos">, e section com display:none não
// renderiza filho `fixed` — abrindo pela ficha do ativo, o form ficava
// atrás da ficha. A origem (window.fichaContratoOrigem) agora é preservada
// no reset de abertura, senão o Cancelar seguinte não sabia para onde voltar.
//
// v1.3.0 — Etapa 7 do PLANO_CONCILIACAO_FINANCEIRO_RAIZ_v1_4.md (Parte G.2
// item 2): ao ativar um contrato com início no passado, pergunta se quer
// criar também os recebimentos retroativos (mês a mês, até o mês atual) —
// fn_gerar_mensalidades_horizonte só gera pra frente, e o botão "Gerar mês"
// que preenchia isso manualmente saiu (financeiro.js, Etapa 7). Nunca
// decide sozinho — sempre pergunta antes (confirm()), mesmo padrão já
// usado no resto do arquivo. fn_mensalidades_realinhar (reajuste/renovação)
// e fn_gerar_mensalidades_horizonte (ativação/renovação) já estavam
// wired numa sessão anterior — sem mudança nesses dois pontos.
//
// v1.2.0 — módulo Apoio ao Contador, itens 5/6 do plano (10/09/2026): ao
// ativar ou renovar um contrato, chama fn_gerar_mensalidades_horizonte
// (banco, 90 dias) em vez da geração de 1 mês só em JS local — mesma RPC do
// botão "Gerar Mês" (financeiro.js) e do cron diário. gerarMensalidadesPara
// Competencia (index.html) não é mais chamada daqui.
//
// v1.1.0 — A.10 (ocorrências como histórico universal, PROPOSTA v2.0 §4.3):
//   (1) Card "Ocorrências" na ficha do contrato (painel Resumo, logo abaixo
//       de Condições) — mesmo molde do box da ficha do item de controle
//       (cofre-controles.js): abertas primeiro (vence/vencido), depois as
//       registradas (reajuste, renovação, alteração, assinatura, anexo…), até
//       8 linhas + "Ver tudo" (histórico). Lê cofre_ocorrencias_controle por
//       contrato_id (a view historico_contrato continua servindo o histórico).
//       Linha aberta → sheet Dar baixa / Reagendar (triggers do banco espelham
//       na despesa, quando houver).
//   (2) "Renovar contrato" (código contratos.estender) no ⋮ da ficha e do card:
//       novo fim, valor (opcional, % calculada), vigência do valor, observação
//       e documento (vai pro Cofre vinculado ao contrato, igual ao reajuste).
//       Grava pela RPC fn_contrato_renovar (banco decide: estende fim, muda
//       valor com valor_anterior, cria ocorrência 'renovacao' com receber_ate/
//       valor_a_receber/percentual/documento). Nenhuma regra aqui.
//   Bridges novas no index: montarOcorrenciasContrato, abrirAcoesOcorrenciaContrato,
//   salvarBaixaOcorrenciaContrato, salvarReagendarOcorrenciaContrato,
//   renovarContrato, calcularPctRenovacaoPopup, calcularValorRenovacaoPopup,
//   salvarRenovacaoContratoPopup.
//
// Versão anterior: 1.0.1 · 06/09/2026
//
// v1.0.1 — BUG da fatia 3 (v1.142): a ficha usava o RETORNO síncrono de
// avaliarProntidaoContratoParaMinuta(), que virou ponte (Promise) quando
// Minutas saiu do index. Agora é import estático de ./minutas.js — módulo a
// módulo, sem ponte. Regra que fica: ponte window[nome] só pra chamada
// "dispara e esquece"; quem precisa do retorno importa.
//
// Versão anterior: 1.0.0 · 06/09/2026
//
// R8 — FRAGMENTAÇÃO, FATIA 2 (A.8). Segundo corte do index.html (Beta
// v1.141.0), mesmo método do financeiro.js v1.0.0 (R8-1): ES module SOB
// DEMANDA via import() no switchTab, pontes window[nome] no index pra quem
// chama de fora, rzConSeCarregado() nos ganchos de recarga.
//
// O QUE MORA AQUI (camada de tela + ações de tab-contratos / tab-contrato-ficha
// e do formulário do contrato):
//   · Lista: renderContratos, chips de filtro, busca, alertas do contrato.
//   · Ficha: abrirFichaContrato, ⋮ dos cards (cobranças, partes, locatário,
//     fiador, anexos, condições, status), documentos do contrato, voltar.
//   · Formulário: abrirFormularioContrato/saveContrato/editarContrato/
//     cancelarEdicaoContrato, validações, painel de reajuste do form, divisão
//     de repasse do contrato, documentos no form (processarMultiplosDocumentos,
//     preview, remover, upload pro Storage), fiadores (popup + standalone).
//   · Popups/sheets: reajuste, alterar status (+ efeitos nas mensalidades),
//     dados do novo contrato, observação, dados do locatário, detalhes,
//     outros contratos do imóvel, divisão, excluir, seletor de contrato pra
//     ação, criar contrato a partir do imóvel/ativo, edição contextual.
//   · Histórico: verHistoricoContrato e o inline do formulário.
//
// O QUE FICOU NO index.html, DE PROPÓSITO:
//   · Dados e sincronização: `contratos`, carregar/sincronizarContratoSupabase,
//     normalizarContrato, salvarContratoIndividual, mapStatusContrato*.
//   · Regras lidas por outras telas: contratoVencido, contratoPrecisaRevisao,
//     contratoAguardandoAssinatura, obterUltimaVigenciaValor (Alertas, Visão
//     Geral, Resultados), obterContratosContextuaisDoImovel/
//     obterContratoPrincipalDoImovel/montarResumoContagemContratos (ativo).
//   · Minutas (tab-minutas, gerarMinuta*, placeholders) — domínio próprio,
//     candidato a minutas.js. Contratação pública/vitrine — idem.
//   · montarBoxContratoFicha/montarBoxSemContratoFicha — ficha ANTIGA do
//     imóvel (tab-imoveis, desligada na v1.108); saem junto com ela.
//   · fecharModalCampoContrato e o container #modal-campo-contrato —
//     genéricos (despesa, retirada, divisão também usam).
//   · __divisaoPopupContrato — popup de divisão compartilhado com o imóvel.
//   · activeConId — do motor de recibo/PDF.
//   · HTML das seções (formulário do contrato, filtros) — sai com a gramática.
//
// COMO É CHAMADO:
//   · switchTab('tab-contratos') → carregarContratos().then(m => m.montarAbaContratos()).
//   · Ficha: abrirFichaContrato(id) (ponte) — Visão Geral, ativo (cofre-ativos
//     via window.*), minuta gerada, financeiro.
//   · Ganchos de recarga (saveAll, carga inicial) usam rzConSeCarregado('renderContratos').
//   · reabrirFichaSeFor(id): usado por gerarMinutaNoCofre (index) pra
//     recarregar a ficha depois de anexar a minuta, sem ler estado do módulo.
//
// ESTADO GLOBAL LIDO/ESCRITO DAQUI: contratos, imoveis, mensalidades, pessoas,
// administradoras, dbAuth, CONFIG_CLIENTE, CLIENTE_ID_SUPABASE, pessoaIdLogada,
// fichaImovelAtualId, activeConId, __divisaoPopupContrato. Estado EXCLUSIVO
// virou nível de módulo (11 declarações abaixo).
//
// INDENTAÇÃO mantida (8 espaços) de propósito — template literals com quebra
// de linha; reindentar mudaria strings. Strict verificado (sem global
// implícita/arguments/with).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/fechamento.js`

//
// Versão anterior: 1.12.1 · 04/10/2026
//
// v1.12.1 (04/10/2026, demanda cad6ec67 — correção dos testes da P2): a
// rotina "NFS-e da competência" ficava em cache até trocar de empresa;
// ligar/desligar em Minha empresa só aparecia no Financeiro depois de
// recarregar a página. Agora também reverifica quando o financeiro.js
// avança window.__rzFinRotinasEpoca (a cada entrada na aba Financeiro).
// --------------------------------------------------------------------------
// Versões anteriores (v1.12.0 … v1.12.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.12.0.
//
// v1.12.0 (04/10/2026, demanda cad6ec67 — P2 Ficha 4): o pacote do contador
// ganha a seção "Outras receitas" (bloco outras_receitas de
// fn_fechamento_calcular_contabil: entradas sem contrato — licenças,
// juros, receitas avulsas), que antes saíam misturadas em "Saídas". Vale
// no PDF, na planilha e no texto do compartilhamento. Pacotes antigos (sem
// o bloco) continuam abrindo igual. Ativos marcados "fora da contabilidade"
// (cofre_ativos.registro_contabil) já chegam excluídos pela função.
// --------------------------------------------------------------------------
// Versões anteriores (v1.11.0 … v1.11.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.11.0.
//
// v1.11.0 (demandas cdd8a2a5 e d9c1753c, entrega 2/3 do lote de 29): (1)
// chip "Fiscal OK" ficava preso no estado (ligada/desligada) da primeira
// empresa verificada na sessão — fechamentoRotinaFiscalLigada nunca era
// invalidado ao trocar de tenant. Agora guarda o cliente_id junto do cache
// (fechamentoRotinaFiscalClienteId) e reavalia quando CLIENTE_ID_SUPABASE
// mudar. (2) "Compartilhar com o contador": o PDF sempre ia no pacote, sem
// checkbox pra desmarcar, ao contrário de CSV/XML — ganhou checkbox igual
// aos outros 2, com guarda de "nenhum arquivo selecionado".
// --------------------------------------------------------------------------
// Versões anteriores (v1.10.0 … v1.10.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.10.0 (achado do Nicola, 23/09/2026 — Albuquerque): com "Planilha" e
// "XML" marcados, o WhatsApp recebeu só o texto, sem nenhum anexo. Causa:
// navigator.share com vários arquivos de TIPOS diferentes (PDF + CSV + XML)
// junto com texto — o WhatsApp do Android descarta os arquivos e fica só
// com o texto. Correção: quando há mais de 1 arquivo, vai 1 ZIP só
// (PDF + planilha + XMLs dentro, fechamentoMontarZip, sem biblioteca) e o
// compartilhamento leva só o arquivo; o texto-resumo vai para a área de
// transferência ("cole na conversa"). Só o PDF continua indo como PDF.
// "Só baixar" não muda (baixa cada arquivo, como já funcionava).
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.9.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.9.0 (achado do Nicola, 23/09/2026 — Albuquerque): o checklist fiscal
// completa QUALQUER pendência ali mesmo (CPF/CNPJ do locatário ou da
// empresa, destinação, município pelo CEP, CIB) pela função única
// window.fiscalCompletarPendencia (js/fiscal.js v1.3.0 → banco
// fn_fiscal_pendencia_completar). Antes, só o documento do locatário era
// no contexto; o resto levava a outra tela sem caminho de volta. Grupo
// Empresa passa a mostrar também "CPF/CNPJ da empresa não confere"
// (empresa_documento_invalido, novo no banco).
//
// v1.8.0 (frente fiscal, Fase 7 — demanda 976fcbf6; decisão D3): pacote do
// contador com o bloco FISCAL do fechamento (fn_pacote_contador_montar agora
// devolve dados.fiscal quando o fechamento tem o retrato fiscal — migration
// fiscal_pacote_contador_v1; fechamento antigo continua como antes).
//   · PDF: seção "Fiscal (NFS-e)" — resumo (imóveis locados, recebimentos,
//     valor bruto recebido, notas emitidas, rascunhos, pendências),
//     obrigatoriedade, notas emitidas (nº, data, valor, locatário, imóvel,
//     chave), RASCUNHOS com os campos da DPS na ordem do Emissor Nacional
//     (para o contador emitir), pendências e o resumo do check-up (D3).
//   · Compartilhar com o contador ganha 2 opções: "Planilha (CSV)" (tudo do
//     pacote numa planilha, UTF-8 com BOM e ";" — abre certo no Excel) e
//     "XML das notas" (arquivos do Cofre); e o canal "Só baixar os arquivos".
//   · Depois de compartilhar, os rascunhos que foram no pacote ficam
//     marcados como enviados ao contador (fn_fiscal_documento_enviar_contador).
//
// v1.7.0 (frente fiscal, Fase 6 — demanda 976fcbf6; item adiado da Fase 5):
// o botão Fiscal do Financeiro passa a mostrar as NOTAS da competência, não
// só as pendências de cadastro. fechamentoAtualizarNotasFiscais() lê os KPIs
// de fn_fiscal_competencia (mesma fonte da tela Fiscal da competência) a
// cada troca de mês, com a rotina "NFS-e da competência" ligada, e publica
// em window.RZ_FIN_FISCAL.notas; o status fiscal de cada recebimento vai
// para window.RZ_FIN_FISCAL_REC (mensalidade_id → status), lido pelo ⋮
// "Nota fiscal" do recebimento (financeiro.js v1.23.0).
//
// v1.6.2 (pedido do Nicola, 23/09/2026) — "Compartilhar com o contador" sem
// contador cadastrado não para mais num aviso: leva direto a Partes com o
// formulário de parte nova já como Contador (window.abrirCadastroContador,
// index.html v1.253.0).
//
// v1.6.1 (frente fiscal, Fase 3 — demanda 976fcbf6) — nova exportação
// fechamentoAbrirChecklistFiscalAtualizado(): relê as pendências no banco
// (fn_fiscal_pendencias_cadastro) e abre o checklist, independentemente de a
// rotina "NFS-e da competência" estar ligada. Chamada pela tela Fiscal
// (js/fiscal.js, card "Dados que faltam"), que pode abrir antes de o
// Financeiro ter carregado o estado fiscal da sessão.
//
// v1.6.0 (frente fiscal, Fase 2 — demanda 976fcbf6; decisões D2 e D6 do
// Nicola, 23/09/2026):
//   · Checklist fiscal passa a vir de UMA função do banco,
//     fn_fiscal_pendencias_cadastro (a lógica em JS saiu). Resolve o achado
//     A4: contratos novos entram (antes o filtro por imovel_id os deixava de
//     fora), lê o documento da parte locatária (não só contratos.cpf) e o
//     CIB passa a valer só para imóvel alugado (antes contava veículo).
//     Grupos novos: Empresa (documento, município-sede) e Imóvel
//     (destinação, município, CIB).
//   · D6: tocar num locatário sem documento abre o campo CPF/CNPJ ali
//     mesmo (Sheet de formulário) e grava por
//     fn_contrato_tomador_documento_definir (parte + contrato, com dígito
//     conferido). Sem permissão de editar contrato, a linha abre o contrato.
//     Depois de salvar, o checklist volta atualizado. O mesmo locatário
//     pode estar em vários contratos (1 cadastro em Partes): o documento
//     vale para todos e o aviso diz quantos foram resolvidos.
//   · D2: o contador é lido de Partes (fn_contadores_empresa) e o pacote vai
//     com p_contador_parte_id. O banco ainda aceita o id antigo de
//     prestadores, então a versão anterior deste arquivo continua
//     funcionando até o deploy.
//
// v1.5.0 (demanda 7bdcb8d4, pedido explícito do Nicola 23/09/2026): o card
// de competência perdeu o ⋮ ("nao deve ter menu de 3 pontinhos no seletor
// de competencia") e o Checklist fiscal virou um dos 6 botões do Financeiro.
// Este módulo deixou de desenhar a célula Fechar/Abrir e o chip Fiscal: agora
// só publica o estado (fechamentoPublicarEstado → window.RZ_FIN_FECHAMENTO /
// window.RZ_FIN_FISCAL) e pede o redesenho a financeiro.js v1.20.0
// (financeiroRedesenharQuadrantes), que pinta os 6 botões e o cadeado do mês
// a partir do mesmo estado. fechamentoAbrirAcoes() continua exportada (ponte
// existente), mas nenhuma tela chama mais.
//
// v1.4.0 (demanda 0e40951a — redesenho do Financeiro, pedido explícito do
// Nicola) — fechamentoRenderBotaoDedicado(): (1) ícone do botão
// Fechar/Abrir competência estava INVERTIDO (mostrava cadeado aberto pra
// competência FECHADA e cadeado fechado pra ABERTA — o desenho descrevia a
// ação, não o estado; corrigido pra refletir o estado de verdade). (2)
// alvo trocou de um ícone solto (.rz-ico-btn, ids fin-botao-fechamento-*)
// pra uma célula do grid 2x2 novo (.rz-fin-quad, ids
// fin-quad-fechamento-*) — ver financeiroQuadrantesHtml(), financeiro.js
// v1.18.0, e o card de competência (index.html v1.245.0), que perdeu o
// chip "Fiscal" e a mensagem aberta/fechada por pedido explícito ("no
// componente da compentencia nao deve ter tag de fiscal, nem msg de
// aberta ou fechada") — o checklist fiscal continua acessível pelo ⋮
// (fechamentoAbrirAcoes), só saiu do CARD.
//
// v1.3.0 (22/09/2026 — Fase 1 do wrapper de escrita, rollout Financeiro —
// pedido do Nicola 22/09/2026, ver js/raiz-eventos.js v1.0.0 e o piloto em
// cofre-ativos.js v1.59.0/index.html v1.239.0): fechamento.js passa a
// chamar emitirEscrita('competencia', {...}) logo depois de CADA escrita
// real confirmada no banco, pra módulos de fora saberem que uma competência
// mudou de estado:
//   · fechamentoAbrirSheetFechar() — dentro do aoSalvar do Sheet, logo
//     depois de fn_fechamento_fechar não dar erro. acao: 'fechar'.
//   · fechamentoAbrirSheetReabrir() — dentro do aoSalvar do Sheet, logo
//     depois de fn_fechamento_reabrir não dar erro. acao: 'reabrir'.
//   · fechamentoGerarEcompartilhar() CONFERIDA e deixada de fora: a RPC que
//     ela chama (fn_pacote_contador_montar) MONTA o pacote a partir do
//     bloco 'contabil' já gravado no fechamento_snapshot (imutável desde o
//     fechar) — não achei nenhum insert/update de um registro novo de
//     "compartilhamento" nem no client nem indício de tabela pra isso; o
//     resto da função é só gerar PDF (client-side, jsPDF) e compartilhar
//     (navigator.share ou wa.me/mailto) — nada disso é escrita de entidade.
//     Se um dia existir um registro de "compartilhado em X, por Y" no
//     banco, esta função passa a ser candidata a emitir também.
//   · Listener próprio (aoEscrever, guard window.__rzListenerEscritaFecha
//     mentoLigado) registrado dentro de fechamentoAtualizarCard() — não há
//     um "boot" único e separado neste módulo (mesma situação de
//     financeiro.js — funções soltas, sem classe/inicializador); esta é a
//     função chamada toda vez que o card do Fechamento precisa refletir o
//     estado atual (abrir a aba, trocar de mês, ou depois de fechar/
//     reabrir), então é o ponto mais natural. Guard evita registrar de novo
//     a cada chamada (ela roda várias vezes por sessão). Ao ouvir
//     'competencia', só rechama fechamentoAtualizarCard() — redundante com
//     a chamada direta que fechar/reabrir já fazem (dobra o refresh nesses
//     2 casos, inofensivo), mas cobre o caso de outro módulo vir a escrever
//     nessa entidade no futuro sem financeiro.js precisar saber.
//   · Zero mudança de lógica de negócio, RPC, payload ou texto de tela —
//     só a chamada nova de emitirEscrita() e o import do módulo.
//
// v1.2.1 (21/09/2026) — 2 correções (QUA-01, achadas nesta mesma entrega,
// revisando o v1.2.0 antes de considerar pronto, nenhuma reportada por uso
// real):
//   · fechamentoRenderCorpo passa a espelhar window.RZ_FIN_COMPETENCIA_FECHADA
//     (boolean) toda vez que resolve o estado — financeiro.js usa isso pra
//     tirar Estornar/"Não incluir na contabilidade" do ⋮ de Recebimentos/
//     Saídas quando a competência do item está fechada (REGRAS §11.1: só
//     Recibo e Ver detalhes continuam ali; o trigger de banco já bloqueava a
//     GRAVAÇÃO, mas o menu continuava oferecendo a ação como se desse certo).
//   · O comentário "COMO É CHAMADO" abaixo (linha ~122 da v1.2.0) dizia que
//     fechamentoAtualizarCard() só era chamado de dentro de
//     financeiroRenderCabecalho('conciliacao') — exatamente o oposto do que
//     o changelog do v1.2.0 prometia ("botão dedicado visível nos 3 chips...
//     não só aqui"): o botão existia no HTML das 3 abas, mas só era
//     REDESENHADO quando o usuário abria o chip Fechamento — flipar o mês
//     em Recebimentos/Saídas deixava o cadeado com o estado do mês anterior
//     (ou vazio, no boot). Corrigido do lado de financeiro.js
//     (financeiroRenderCabecalho passa a chamar fechamentoAtualizarCard()
//     nas 3 abas, não só 'conciliacao' — ver financeiro.js v1.15.0).
//
// v1.2.0 (21/09/2026) — Entrega F.3 (redesenhada) — Compartilhamento com o
// contador, decisão do Nicola (21/09/2026, substitui o desenho anterior de
// token/link de acesso ao sistema — ver REGRAS_EXPERIENCIA_RAIZ v3.22.0
// §11.1 e Demanda do backlog do mecanismo de token, registrada para uma
// fase posterior de acesso direto do contador).
//   · Fechar/Reabrir a competência SAI do ⋮ e ganha um botão dedicado
//     (cadeado), visível nos 3 chips de nível superior do Financeiro
//     (Recebimentos · Saídas · Fechamento) — não só aqui. O ícone e o
//     rótulo alternam sozinhos: aberto → "lock" ("Fechar competência");
//     fechado → "lock-open" ("Abrir competência"). Tocar o botão vai direto
//     ao Sheet de formulário de sempre (fechar pede observação opcional,
//     reabrir exige motivo) — sem mais passar pelo Sheet de ações
//     intermediário, que só tinha essa opção.
//   · O ⋮ do card passa a abrir só "Compartilhar com o contador" — nova
//     ação desta entrega.
//   · Compartilhar com o contador: o usuário escolhe 1+ competências JÁ
//     FECHADAS (nunca fecha mais de uma de uma vez — cada competência
//     continua fechando sozinha, um retrato por vez) e o contador
//     cadastrado (prestadores.tipo='contador', mesmo padrão de
//     administradora/síndico/manutencista — reaproveita a tabela
//     existente, sem tabela nova). Cada competência vira um PDF, montado
//     com jsPDF (já carregado no app, mesmo padrão de
//     baixarRelatorioPdfLocal() no index.html) a partir do bloco
//     'contabil' do fechamento_snapshot — nunca recalculado, então editar
//     um lançamento depois de fechar não muda o PDF.
//   · Envio é "compartilhamento nativo": quando o navegador suporta
//     navigator.share() com arquivo (a maioria dos celulares), abre
//     direto a folha de compartilhamento do sistema com o(s) PDF(s)
//     anexados de verdade — inclusive pra WhatsApp. Sem esse suporte
//     (a maioria dos desktops), baixa o(s) PDF(s) e abre wa.me (número do
//     contador) ou mailto: (e-mail do contador) só com o texto-resumo,
//     porque nenhum dos dois esquemas de URL consegue anexar arquivo —
//     o rótulo do botão avisa "anexe o PDF baixado".
//   · O QUE ENTRA NO PACOTE (decisão do Nicola, 21/09/2026): todo item
//     baixado (pago/recebido), seja a baixa manual ou por conciliação de
//     extrato — não exige mais conciliação bancária. Fica de fora só o
//     que a própria empresa desmarcar manualmente (⋮ da linha de
//     Recebimentos/Saídas, "Não incluir na contabilidade" — ver
//     financeiro.js v1.5.0, coluna incluir_contabilidade). Repasses
//     entram como uma 3ª lista (extrato_fingerprints.destino_tipo=
//     'repasse'). Tudo isso é calculado no banco
//     (fn_fechamento_calcular_contabil) e gravado como um 2º bloco do
//     mesmo snapshot ('contabil') no momento do fechar — não existe
//     como consulta em tempo real.
//   · Retificação: como o snapshot é imutável, corrigir um lançamento de
//     uma competência já fechada exige reabrir → editar → fechar de novo
//     (o botão dedicado é o mesmo dos dois passos). Um trigger no banco
//     (fn_trg_bloquear_edicao_competencia_fechada, migration
//     fechamento_pacote_contador_v1) bloqueia UPDATE em mensalidades/
//     lancamentos de competência fechada mesmo fora deste módulo —
//     inclusive edição direta de tela, sem passar por nenhuma função
//     daqui. Só permite ver detalhe e gerar recibo, nunca alterar.
//   · Novo bloco de KPIs no card do Fechamento (fn_financeiro_totalizador_
//     fechamento): pendente / não controlado / recebido / pago da
//     competência, mesmo padrão visual dos 4 KPIs de Recebimentos/Saídas.
//   · CORRIGIDO (achado revisando esta mesma entrega, antes de qualquer
//     uso real): o cadastro de contador (prestadores.tipo='contador') não
//     tinha NENHUM caminho de tela — o <select> "Atua como prestador?" da
//     tela de Partes (index.html, abrirFormParteSheet — hoje o único lugar
//     que cria/edita administradora/síndico/manutencista, desde que as 3
//     abas antigas foram fundidas em Partes na v1.119.0) só tinha essas 3
//     opções. Adicionado "Contador" ao <select> — salva em partes.tipo_
//     prestador e espelha pra prestadores.tipo via sincronizarPrestadorDaParte,
//     mesmo mecanismo dos outros 3 papéis. O aviso desta função também
//     apontava pro destino errado ("Empresa › Rotinas") — corrigido pra
//     "Partes › Prestadores".
//
// v1.1.0 (21/09/2026) — Entrega F3.1 (Chip Fiscal e checklist de CIB),
// PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL v2.0.0, FASE F3. Objetivo:
// a empresa vê o que falta pra emitir NFS-e quando a obrigatoriedade
// chegar, SEM emitir nada ainda e SEM nenhum texto afirmar que o cliente é
// contribuinte. Sem migration nova (reaproveita os tipos/funções de AL.2):
//   · Chip "Fiscal" novo no card de competência do Fechamento (ao lado do
//     status "Fechado"), só aparece com a rotina nfse_competencia ligada
//     (fn_rotinas_empresa_listar — mesmo padrão de
//     financeiroVerificarRotinaFechamento em financeiro.js, checado aqui
//     de novo porque os módulos são isolados de propósito, sem import
//     direto). Mostra "Fiscal OK" (verde) quando não há pendência, ou a
//     contagem (âmbar) quando há.
//   · Toque no chip abre um checklist por imóvel com 2 perguntas: CIB
//     preenchido? (fn_diario_cib_pendente, MESMA função que já alimenta o
//     alerta de estado cib_pendente da AL.2 — fonte única, nunca diverge
//     do que a Central de Alertas mostra) e o contrato ativo do imóvel tem
//     documento do locatário? (contratos.cpf — rótulo "CPF/CNPJ" na ficha
//     do contrato, campo obrigatório lá; consulta nova, client-side, sem
//     RPC — não existe alerta de estado pra isso ainda, natureza puramente
//     de cadastro). Cada item do checklist navega pro lugar de sempre pra
//     corrigir (CIB: switchTab('tab-ativos') + abrirFichaAtivoNoChip(id,
//     'resumo'), mesmo destino do case 'ativo/ficha' de
//     rzAbrirDestinoAlerta; documento: abrirFichaContrato(id), mesmo
//     destino do case 'contrato/ficha') — nenhuma edição inline nova,
//     nenhuma duplicação da UX de edição que a AL.3/AL.6 já resolveram
//     pros alertas.
//   · Fiscal é status DA CARTEIRA (não da competência selecionada) —
//     verificado 1x por sessão (fechamentoRotinaFiscalLigada !== null),
//     igual ao padrão de financeiroRotinaFechamentoLigada — não refaz a
//     consulta a cada troca de mês no card.
//
// Entrega F.2 (PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL v2.0.0,
// REGRAS_EXPERIENCIA_RAIZ v3.19.0 §11.1) — módulo novo: fechar/reabrir a
// competência + retrato financeiro.
//
// ESCOPO DESTA ENTREGA (decisão explícita do Nicola, 21/09/2026,
// AskUserQuestion): só fechar/reabrir + o retrato "financeiro" (Previsto/
// Recebido/Pago, mesma regra de fn_financeiro_totalizadores). O retrato de
// Distribuição (extrato de sócio, calcularExtratoSocio() em index.html)
// fica pra uma entrega seguinte, com mais tempo pra validar o rateio
// contra dado real antes de congelar num snapshot imutável — este módulo
// NÃO toca em calcularExtratoSocio().
//
// Migrations: fechamento_estrutura_v1 (fn_fechamento_verificar/fechar/
// reabrir + tabela fechamento_snapshot) e fechamento_pacote_contador_v1
// (v1.2.0 — incluir_contabilidade, bloco 'contabil', fn_pacote_contador_
// montar, fn_financeiro_totalizador_fechamento, fn_fechamento_listar_
// fechadas, gatilho de bloqueio de edição).
//
// COMO É CHAMADO:
//   · financeiro.js chama a ponte global fechamentoAtualizarCard() de
//     dentro de financeiroRenderCabecalho('conciliacao') — módulos
//     isolados, sem import direto entre os dois (mesmo padrão de
//     isolamento dos demais módulos do app).
//   · A competência mostrada aqui é a MESMA da Recebimentos/Saídas — como
//     os dois módulos não se importam, financeiro.js espelha
//     financeiroCompetenciaAtual em window.RZ_FIN_COMPETENCIA (ISO
//     'YYYY-MM-01') toda vez que muda; este módulo só lê essa variável.
//   · onclick do HTML estático (#fin-fechamento-card) chama
//     fechamentoAbrirAcoes() via ponte global instalada no index.html
//     (mesmo padrão de carregarFinanceiro/carregarResultados); o chip
//     Fiscal (v1.1.0) chama fechamentoAbrirChecklistFiscal() e o botão
//     dedicado (v1.2.0, nos 3 chips) chama fechamentoAlternarBotao() pela
//     mesma ponte.
//
// ESTADO GLOBAL LIDO/ESCRITO DAQUI: dbAuth, CLIENTE_ID_SUPABASE,
// pessoaIdLogada, mostrarToast, abrirSheetAcoes, abrirSheetForm, abrirSheet,
// rzSheetCabecalho, fecharSheet, rzEsc, renderStatus, formatarMoedaBR,
// switchTab, abrirFichaContrato, window.abrirFichaAtivoNoChip,
// window.jspdf, CONFIG_CLIENTE (todos já globais no index.html clássico —
// mesmo acesso que financeiro.js já faz).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/financeiro.js`

//
// v1.123.0 (21/12/2026, sessão 20261221-0000-aposentadoria-p2b2, demanda 99d623d6; pedido do Nicola 20/12 23:58 "Nao deveria aqui tb ter a
// visão líquida?", print do Financeiro da ficha da pessoa) — Financeiro da ficha (fcDesenharAtivo): os itens de um holerite (mesma
// ocorrência de origem, com salário, 13º ou férias) viram UMA linha com o líquido, como em Recebimentos; tocar abre o holerite
// (js/holerite.js). Gráfico, Previsto, Recebido, Vencido e Em aberto passam a contar o líquido. Versão anterior: 1.122.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.122.0 … v1.122.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.122.0 (20/12/2026, sessão 20261220-2344-escala-e3a, demanda e1736e90; PLANO_EXECUCAO_ESCALA_LETRAS_CARDS_RAIZ v1.1.0, etapa E3) — ESCALA DE
// LETRAS: 16 tamanhos em px soltos (text-[10–13px], font-size em px) trocados pelos tokens --fs-sec (12) e --fs-corpo (12,5).
// Campo de formulário fica em 16. Versão anterior: 1.121.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.121.0 … v1.121.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.121.0 (20/12/2026, sessão 20261220-2320-aposentadoria-p2b1, demanda 99d623d6; PLANO_EXECUCAO_P2B_HOLERITE_RAIZ v1.0.0, de acordo
// do Nicola 20/12 23:16) — HOLERITE. Recebimentos: o holerite do contrato CLT é UMA linha com o líquido (js/holerite.js), no lugar dos
// itens soltos; Saídas: os descontos do holerite não aparecem soltos (H1). Conciliação: sugestão HL01 "Concilia o holerite"
// (fn_holerite_conciliar), também no lote. Versão anterior: 1.120.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.120.0 … v1.120.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.120.0 (19/12/2026, sessão 20261219-2305-financeiro-natureza, demanda 6ab1335a; PLANO_EXECUCAO_FINANCEIRO_POR_NATUREZA_RAIZ v1.3.0, de
//   acordo do Nicola 19/12 23:04 "Pode executar") — FINANCEIRO POR NATUREZA. Recebimentos e Saídas: os 4 KPIs e a faixa de chips
//   Operação/Investimento dão lugar ao quadro Resultado + Movimentação com as colunas Previsto · Recebido/Pago · Atraso · A vencer
//   (financeiro-natureza.js); as listas saem de "Avulsas / De contratos / Para sócios" para os blocos Resultado e Movimentação, um
//   cartão por categoria e os lançamentos por data; a lente de ramos do topo filtra as listas (lançamento sem bem só com todos os
//   ramos) e trocar a lente redesenha a aba aberta; os chips de status contam também as receitas sem contrato e filtram as duas
//   listas; baixa automática aparece como "Automática"; ficha da receita avulsa: origem certa, "sem contrato" só quando não tem, e
//   sem Divisão na movimentação. Versão anterior: 1.119.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.119.0 … v1.119.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.119.0 (19/12/2026, sessão 20261219-1430-lancamento-ficha, demanda 3298491f; de acordo do Nicola 19/12 14:28) — lançamento de
//   aplicação (inv_*) tocado em Recebimentos ou em Saídas abre a ficha do movimento (investimentos.js abrirLancamentoSeInvestimento), não o
//   editor de receita/despesa; na lista aparece como "Investimento". No Financeiro da aplicação, o previsto aparece marcado e fica fora
//   dos totais de aplicado, resgatado, rendimentos e impostos. Versão anterior: 1.118.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.118.1 … v1.118.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.118.1 (09/12/2026, sessão 20261208-1945-app-android, demanda 720492fa; PLANO_EXECUCAO_TELA_DENSA_LETRA_RAMO_RAIZ v1.0.0, de acordo do Nicola 09/12 13:39) — escala de letras, fase 2: font-size em px passa a usar o token --fs-* da faixa (mesma tabela da fase 1); campo de formulário em 16 px e desenho ficam em px.
// --------------------------------------------------------------------------
// Versões anteriores (v1.118.0 … v1.118.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.118.0
//
// v1.118.0 (02/12/2026, sessão 20261202-2300-conciliacao-sem-pagador, demanda 37294770; FICHA_CONCILIACAO_SEM_PAGADOR_RAIZ v1.0.0, de
//   acordo do Nicola 22:45: D1, D2, D3 = sim) — Extrato sem pagador: (1) a sugestão R17 do motor (valor + histórico) com 85% entra no
//   "Aceitar todas"; a de 60% só um a um. (2) Reimportar o mesmo período com nome e CPF/CNPJ completa as linhas antigas (banco) e o
//   resumo diz quantas. Versão anterior: 1.117.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.117.0 … v1.117.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.117.0 (02/12/2026, sessão 20261202-2240-vincular-filtros, demanda c9fdf8e2; pedido do Nicola 22:34) — Conciliação › "Vincular a um
//   recebimento": filtros de faixa de valores (de/até) e de competência, somados à busca por nome; os meses do mesmo locatário vêm em
//   ordem de competência; grupo sem linha some e "Nenhum recebimento com esses filtros" quando nada sobra. Versão anterior: 1.116.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.116.0 … v1.116.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.116.0 (02/12/2026, sessão 20261202-2155-extrato-conferencia, demanda 6a3e6679; Nicola 21:53 "Pode fazer") — Importar extrato:
//   (1) o .xlsx é conferido com o saldo do próprio extrato (saldo anterior + lançamentos = saldo final); se não fechar, pergunta antes
//   de importar e o resumo avisa; se fechar, o resumo diz "Conferido". (2) Extrato sem nome e sem CPF/CNPJ de quem pagou (.xlsx ou
//   PDF/foto) ganha aviso no resumo. (3) Na Conciliação, linha sem nome mostra o histórico do banco em vez de "—"; a busca do mês
//   também procura no histórico. Nada muda quando o extrato traz o nome. Versão anterior: 1.115.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.115.0 … v1.115.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.115.0 (02/12/2026, sessão 20261202-2150-extrato-xlsx, demanda 6a3e6679) — Importar extrato .xlsx: a aba passa a ser lida até a
//   última célula que existe, e não até o tamanho que o arquivo declara. O extrato do Itaú da Rumo (nov/2026) dizia ter 13 linhas
//   e tinha 61 — só 2 dos 34 lançamentos entravam. Versão anterior: 1.114.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.114.0 … v1.114.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.114.0 (29/11/2026, sessão 20261129-2250-investimentos-tir, demanda 885410f9) — Financeiro da conta de investimento: os chips de
//   tipo de aplicação (investimentos.js 1.13.0) aparecem no card do gráfico e filtram os quadros e a lista; o lançamento passa a
//   trazer o contrato. Versão anterior: 1.113.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.113.0 … v1.113.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
//
// v1.113.0 (29/11/2026, sessão 20261129-2228-cobrar-app-meses, demanda a32cff71; Nicola 22:28 "App ok") — "Cobrar pelo WhatsApp" (⋮ do
// recebimento em atraso, deslize "Cobrar" e ⋮ do grupo do locatário) abre a tela do Aviso de cobrança (cobranca-aviso.js 1.1.0): meses em
// aberto para marcar, prévia no formato novo, Abrir no WhatsApp + Pix copia e cola, Pedir ao robô. O texto "Notificação de caixa" fica
// só para chamada sem contrato. Versão anterior: 1.112.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.112.0 … v1.112.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.112.0 (29/11/2026, sessão 20261129-1702-aviso-cobranca, demanda a32cff71; FICHA_AVISO_COBRANCA_PIX_RAIZ v1.1.0, de acordo do Nicola
// 29/11 15:37 e 17:02) — o detalhe do recebimento ganha o bloco "Cobrança" (js/cobranca-aviso.js 1.0.0): avisos enviados (quando, a
// quem, entregue e lido), o que a pessoa tocou, o comprovante que chegou pelo robô (Ver e Confirmar baixa) e "Mensagem de cobrança"
// (texto e Pix, copiar, pedir ao robô para enviar ao inquilino ou ao proprietário). Versão anterior: 1.111.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.111.0 … v1.111.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.111.0 (28/11/2026, sessão 20261128-2052-comprovante-divisao, demanda 955d2336; plano aprovado pelo Nicola 28/11 20:52) — (1) IMPORTAR
// COMPROVANTE: o ⋮ do Financeiro ganha "Comprovante de recebimento (IA)" (PDF ou foto). A leitura é a mesma do robô
// (extrato-extrair-transacoes tipo 'comprovante') e a linha segue o caminho da importação de extrato: concilia o esperado, sugere
// divisão ou fica em "Para você decidir". processarExtratoViaIA(file, input, { tipo: 'comprovante' }) também é usada pelo Cofre
// ("Lançar como recebimento"). (2) DIVIDIR EM N MESES: a carta da Conciliação chama ctx.dividir e abrirDividirRecebimento aceita
// { mensalidades } para abrir já preenchida com os meses sugeridos pelo motor (dar_baixa_multipla). Versão anterior: 1.110.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.110.0 … v1.110.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.110.0 (27/11/2026, sessão 20261127-2235-busca-geral; FICHA_BUSCA_E_FILTRO_DAS_TELAS_RAIZ v1.1.0, D3 de acordo do Nicola 27/11 22:31)
// — buscarLancamentosTexto e abrirLancamentoDaBusca: a busca geral acha lançamentos e recebimentos do mês e abre a aba já filtrada.
// --------------------------------------------------------------------------
// Versões anteriores (v1.109.0 … v1.109.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.109.0
//
// v1.109.0 (27/11/2026, sessão 20261127-1840-duplicidade, demanda a7b62194; FICHA_DUPLICIDADE_RECEBIMENTO v1.0.0, de acordo do Nicola
// 27/11 18:36 e 18:48) — PAGAMENTO DUPLICADO. (1) Conciliação ganha o bloco "Possíveis duplicidades" no topo
// (fn_recebimento_duplicidades): cada grupo abre as ações Desfazer a baixa, É o mesmo pagamento (fn_extrato_ligar_baixa),
// Pagamento a mais › usar no próximo mês (fn_extrato_vincular_recebimento) ou › vou devolver (fn_extrato_marcar_nao_controlado),
// Dividir a linha e Manter (log 'duplicidade.manter'). (2) Importação de extrato: lançamentos iguais no mesmo arquivo (data,
// valor e nome) entram como linhas distintas — a 2ª ganha "#2" na chave, a 3ª "#3" (achado Nefro 15/07). (3) Linha cujo
// contrato já tem o pagamento baixado (motivo pagamento_ja_baixado) fica pendente com a nota "Pagamento já baixado em MM/AAAA"
// e não aparece como "extrato provável" de outro mês. Versão anterior: 1.108.2.
// --------------------------------------------------------------------------
// Versões anteriores (v1.108.2 … v1.108.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.108.2 (26/11/2026, sessão 20261126-0945-grants-estorno, demanda 08dd8ec3; achado no Glenio 03/2026, de acordo do Nicola 09:41)
// — Estornar tira do recebimento as notas automáticas da conciliação ("Conciliado automaticamente…", "Ligado ao extrato…"); as
// notas do usuário ficam. A data já voltava ao vencimento. O Desfazer da linha do extrato (banco, fn_extrato_estornar_vinculo)
// passou a fazer o mesmo e a devolver o vencimento. Versão anterior: 1.108.1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.108.1 … v1.108.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.108.1 (26/11/2026, sessão 20261126-0855-selo-extrato, demanda 08dd8ec3; print do Nicola 08:46) — o selo "✨ N% extrato" da linha
// ocupava a largura toda (ícone em cima, texto embaixo): ficava dentro do <span> da linha e herdava display:block. Agora é <em>,
// pílula do tamanho do texto, ao lado da data. Versão anterior: 1.108.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.108.0 … v1.108.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.108.0 (26/11/2026, sessão 20261126-0815-recebimento-rastreavel, demanda 08dd8ec3; plano de 25/11 23:52 + pedido do Nicola
// de 26/11 08:06) — RECEBIMENTO RASTREÁVEL. (1) "Histórico" no ⋮ de todo recebimento (abrirHistoricoRecebimento): quem baixou,
// quando, por qual canal e processo e a linha do extrato, lidos de status_historico (trg_mensalidade_historico, migration
// recebimento_rastreavel_v1); antes de 26/11, a linha do extrato ligada e o registro de ações. (2) Extrato provável: a leitura da
// Conciliação (fn_conciliacao_sugestoes) invertida por recebimento — selo "✨ N% extrato" nos itens em aberto e em atraso
// (Recebimentos, Atrasados e a tabela do computador), atalho "Extrato provável" no ⋮ e cartão no Dar baixa com data, valor,
// nome, documento e histórico da linha para conferir, com "Usar o extrato" (vínculo, fn_extrato_vincular_recebimento) ou
// "Confirmar recebimento" (baixa manual). Versão anterior: 1.107.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.107.0 … v1.107.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.107.0 (25/11/2026, sessão 20261125-2315-cobranca-lembrete, demanda a8b41eb3 item 3; achado do Nicola 23:05 — DEM-09) — o
// card Financeiro da ficha do contrato e do ativo (fcCarregar) mostrava o recebimento em aberto pelo valor ATUAL do contrato, não
// pelo valor do mês: depois de reajustes com vigência (1.500 desde 06/2025, 1.600 desde 06/2026) o gráfico ficava 1.600 o ano
// todo, enquanto o Financeiro › Recebimentos mostrava o certo. Agora usa o valor do próprio recebimento (valor_confirmado) e só
// cai no valor do contrato se ele estiver vazio. Versão anterior: 1.106.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.106.0 … v1.106.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.105.0 (25/11/2026, sessão 20261125-1954-investimentos-i1-2, demanda 09dff31b; PLANO_EXECUCAO_I1_2_APLICACAO_FINANCEIRO_RAIZ
// v1.1.0, itens D e E, e PROTOTIPO_INVESTIMENTOS_FINANCEIRO_INDICADORES_RAIZ v1.2.0; de acordo do Nicola 25/11 12:43, 13:40 e 19:54)
// — o card Financeiro de contrato e de ativo (rzFinCompetencias) ganha o "olhar do investimento" (escopo.investimento): as colunas
// mostram o ganho do mês que o js/investimentos.js calcula (window.__rzFinInvest[id].serie), aplicação e resgate não contam como
// resultado, o resumo vira Aplicado · Resgatado · Rendimentos pagos · Impostos e taxas, o resgate e o provento aparecem numa linha
// só com o líquido e o IR (mesmo origem_id) e o filtro do gráfico (ano ou mês) é avisado ao card Indicadores (aoFiltrar). Novos:
// rzFinRedesenhar(id) e rzRegistrarMovimento({ contratoId, ativoId, modelo }) — o botão único "Registrar movimento" de todo card
// Financeiro (recebimento e despesa; na aplicação, os movimentos dela). O aluguel e o ativo comuns não mudam de desenho.
// --------------------------------------------------------------------------
// Versões anteriores (v1.104.0 … v1.104.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.104.0 (25/11/2026, sessão 20261125-0051-cartao-descobrir, demanda 1e32c5a1; de acordo do Nicola 25/11 00:51) — o "Editar" do
// "Descobrir o que é" abre a classificação de sempre preenchida com a categoria sugerida (a sugestão do Raiz IA entra no lugar da
// sugestão do motor só para este formulário).
// --------------------------------------------------------------------------
// Versões anteriores (v1.103.0 … v1.103.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.103.0 (23/11/2026, sessão 20261123-2310-cartao-descobrir, demanda 1e32c5a1; FICHA_CARTAO_DESCOBRIR_COMPRA_RAIZ v1.1.0, E5;
// de acordo do Nicola 23/11 23:09) — compra "A classificar" da fatura ganha a ação "Descobrir o que é" (código cartao.descobrir),
// que abre o js/cartao-descobrir.js por cima da fatura. Confirmar grava pela financeiroGravarClassificacao de sempre.
// --------------------------------------------------------------------------
// Versões anteriores (v1.102.0 … v1.102.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.102.0 (18/11/2026, sessão 20261118-1440-financeiro-lente, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0 Onda 5 · fatia 5a, LEVANTAMENTO_LENTE_MULTI_RAMO_RAIZ v1.0.0, de acordo do Nicola 18/11 14:36) — Resumo com 2+ ramos: manda a lista para o financeiro-resumo.js e o rótulo "Imóveis + Comercial". Versão anterior: 1.101.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.101.0 … v1.101.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.101.0 (17/11/2026, sessão 20261117-2000-financeiro-grupos, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0, Onda 3,
// parte 2, D4; "pode seguir" do Nicola 17/11 19:54) — RECEBIMENTOS E SAÍDAS NIVELADOS: as duas listas ficam com os mesmos grupos:
// De contratos e controles · Avulsas · De sócios (Recebimentos) / Para sócios (Saídas).
//   · Recebimentos: os aluguéis são "De contratos e controles"; o card "Outras receitas" vira "Avulsas" e "De sócios" (aportes e
//     empréstimos de sócio, pela categoria-pai grp_aportes_socios).
//   · Saídas: "De contratos e controles" = as que nascem de um controle do bem (origem ocorrencia_controle) e as faturas de
//     cartão; "Para sócios" = as de natureza pessoal; "Avulsas" = o resto. No fim de "Para sócios", o atalho para as retiradas
//     (aba Pessoas), que não são despesa e não entram nos números de Saídas.
//   · Nova entrada e Nova saída espelhadas: a entrada escolhe De contrato · Avulsa · De sócio (aporte ou empréstimo); a saída
//     escolhe Avulsa · Para sócio (retirada). A saída de um controle continua nascendo no próprio bem.
//   · Os grupos mostram a quantidade; os valores continuam vindo do banco nos números do topo (REGRAS §11).
// LIMPEZA: saem da Conciliação a lista corrida e o "Revisar em sequência" (sem chamador desde a 1.97.0): linhaConciliacaoUniHtml,
// renderConciliacaoUnificadaLista, conciliacaoLigarDeslize, conciliacaoRevisarEmSequencia, conciliacaoSeqProximo,
// conciliacaoSeqMostrar e verSugestaoConciliacaoAntigo. conciliacaoSugestaoDireta fica (é a regra do lote). As vistas antigas do
// Balanço continuam: o "Quitar" e as retiradas do extrato da pessoa ainda passam por elas. Versão anterior: 1.100.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.100.0 … v1.100.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.100.0 (17/11/2026, sessão 20261117-1700-financeiro-avulsas, demanda 679b2700; pedido do Nicola 17/11 16:48 "ainda não
// consigo editar receita outros" e "pode seguir" 16:51) — (1) EDITAR A RECEITA AVULSA: o menu da linha de Outras receitas
// ganha "Editar" para todas (manual, extrato, licença): vínculo (bem), descrição, categoria e subcategoria, contabilidade,
// competência e, nas lançadas à mão, valor, data e situação. Na que veio do extrato, valor e data ficam presos à linha do banco.
// O formulário é o mesmo da receita nova (abrirReceitaAvulsa com { editarId }). (2) A receita que veio do extrato ganha
// "Devolver à conciliação" (a linha volta a pendente e a receita sai, fn_extrato_estornar_vinculo). (3) O ⋮ volta a mostrar
// Contador e Fiscal quando a rotina está desligada, apagados e com o motivo (levam a Minha empresa › Rotinas). Versão anterior: 1.99.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.99.0 … v1.99.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.99.0 (17/11/2026, sessão 20261117-1540-financeiro-resumo, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0, Onda 3,
// parte 1: D2 e D3; "vamos em frente" do Nicola 17/11 15:33) — (1) ABA RESUMO, a primeira do Financeiro: desenhada pelo módulo
// novo js/financeiro-resumo.js (fn_financeiro_resumo_mes, F3), com a lente de ramos de hoje e a conta filtrada. A barra do
// Financeiro abre nela. (2) O ⋮ DO FINANCEIRO em 3 grupos: Importar (extrato, fatura, documento), Lançar (entrada, saída) e
// Rotinas do mês (Fechar ou reabrir o mês, Contador, Fiscal, Atrasados, com o estado de cada uma); a faixa de rotinas abaixo
// dos números sai (#fin-rotinas-* fica vazio). (3) As abas de Pessoas passam a ser desenhadas aqui, como as outras (5 abas).
// Recebimentos e Saídas nivelados ficam para a parte 2 da Onda 3. Versão anterior: 1.98.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.98.0 … v1.98.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.98.0 (17/11/2026, sessão 20261117-0755-financeiro-conciliacao, demanda 679b2700; teste do Nicola 17/11 10:01 e de acordo
// 13:14; FICHA_CONCILIACAO_LIGAR_BAIXA_RAIZ v1.1.0) — (1) UMA LEITURA SÓ: o menu da linha do extrato deixa de recalcular
// sugestão na tela (fn_extrato_sugerir_recebimento/destino davam outro nome e outro %, como o "Anderson 90%" na linha do
// Eder). A recomendação é só a do motor; o resto são opções sem %: "Buscar manualmente" (com o mesmo CPF/CNPJ primeiro, depois
// o mesmo nome, depois os outros em aberto) e, na saída, as saídas previstas de valor parecido. A "Nova despesa" só traz
// categoria quando o motor sugeriu uma. (2) LIGAR À BAIXA JÁ FEITA: sugestão nova do motor ligar_baixa_atualizar; o "Aceitar
// sugestão" e as pilhas abrem o antes e o depois e gravam pela fn_extrato_ligar_baixa (conciliacaoLigarBaixa). Versão anterior: 1.97.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.97.1 … v1.97.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.97.1 (17/11/2026, sessão 20261117-0755-financeiro-conciliacao, demanda 679b2700; conferência no app publicado) — o nome do
// mês das pilhas saía "Invalid Date": a competência já vem com o dia (AAAA-MM-DD). Versão anterior: 1.97.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.97.0 … v1.97.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.97.0 (17/11/2026, sessão 20261117-0755-financeiro-conciliacao, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0, Onda 2,
// D5; de acordo do Nicola 16/11 23:44) — CONCILIAÇÃO EM PILHAS. renderConciliacaoUnificada passa a desenhar pelo módulo novo
// js/conciliacao-pilhas.js: anel com as linhas do mês em ordem, 4 pilhas (O Raiz reconheceu, Sempre fazer assim, Para você
// decidir, Não controlados) com a mesma lista (marcar e tratar em lote) e o mesmo detalhe (O que o Raiz leu, anterior e
// próximo, Aceitar, É outra coisa, Pular, Não controlar/Controlar, Desfazer). A lista do mês passa a trazer também as linhas
// já conciliadas (para o anel e o Desfazer). Novas: conciliacaoLoteElegivel, conciliacaoTratarLote (aceita item a item com as
// mesmas funções do "Aceitar sugestão"; as do motor vão juntas na fn_conciliacao_aplicar) e conciliacaoEstornarLote
// (fn_extrato_estornar_vinculo). Banco: nada novo. O "Revisar em sequência" fica sem chamador (sai na Onda 3). Versão anterior: 1.96.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.96.1 … v1.96.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.96.1 (17/11/2026, sessão 20261117-0010-financeiro-pessoas-ajustes, demanda 679b2700; teste do Nicola 17/11 00:05) — a aba
// Pessoas passa ao módulo a ação "Editar a retirada" (acoesRetirada: carrega as retiradas do ano do mês escolhido e abre as ações
// de hoje, rzAcoesRetirada) e deixa de passar o "Demonstrativo do mês", que saiu do extrato. Versão anterior: 1.96.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.96.0 … v1.96.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.96.0 (16/11/2026, sessão 20261116-2345-financeiro-pessoas, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0, Onda 1;
// de acordo do Nicola 16/11 23:44) — A ABA BALANÇO VIRA PESSOAS. renderDistribuicao passa a desenhar pelo módulo novo
// js/pessoas-extrato.js: lista de saldos sem chips e o extrato de cada pessoa (item a item, saldo corrido, Retiradas do ano,
// ajuste da divisão do item com motivo, Quitar e Lançar retirada). O rótulo da 4ª aba vira "Pessoas". A ficha do sócio no mês
// (abrirFichaSocioDistribuicao, com o compartilhar) continua, aberta pelo "Demonstrativo do mês" do extrato. As vistas antigas
// (balancoChipsVista, distribDesenhar, balancoRenderGrupos) ficam sem chamador nesta versão e saem na Onda 3. Versão anterior: 1.95.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.95.0 … v1.95.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.95.0 (15/11/2026, sessão 20261115-1640-totais-natureza, demanda fb97987e; de acordo do Nicola 15/11 16:40 sobre
// FICHA_TOTAIS_POR_NATUREZA_v1_0_0) — TOTAIS POR NATUREZA. Abaixo dos 4 totais de Recebimentos e de Saídas, uma linha de fichas
// por natureza (Operação, Investimento, Financiamento, Pessoal) quando o mês tem mais de uma; tocar abre os 4 números dela e o que
// ela quer dizer. Números de fn_financeiro_totalizadores_natureza (migration financeiro_totais_natureza_v1). Versão anterior: 1.94.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.94.0 … v1.94.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.94.0 (15/11/2026, sessão 20261115-1550-partes-doc, demanda 2a51055a; pedidos do Nicola 15/11 15:45 "dar mais detalhes da
// regra e do que será criado e como" e 15:56 "1 e 2 ok") — (1) DESPESA DO EXTRATO NASCE PAGA: "Nova despesa" aberta de uma
// linha do extrato grava realizada, com data de pagamento = data informada (a da linha); antes gravava prevista e aparecia
// "Em atraso" (16 da Rumo corrigidas no banco, migration conciliacao_despesa_extrato_paga_v1). (2) REGRA "SEMPRE FAZER
// ASSIM" EXPLICADA: o cartão "O que o Raiz leu" mostra qual regra, quem criou e quando, quando vale e o que será criado
// (categoria, valor, data, competência, descrição, sem imóvel/contrato/pessoa); "Aceitar sugestão" diz valor e data.
// (3) "Nova despesa · Sugestão:" mostra o nome da categoria, não o código. Versão anterior: 1.93.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.93.0 … v1.93.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.93.0 (15/11/2026, sessão 20261115-1510-conciliacao-f, demanda 2a51055a; achado do Nicola 15/11 15:05, Administradora Matos 90%
// sem conciliar) — "SEMPRE FAZER ASSIM" PODE SER ACEITO NA LINHA. A regra do cliente (R12, criar despesa na categoria escolhida)
// ganha "Aceitar sugestão" no menu da linha, que aplica a regra só nela (fn_conciliacao_aplicar). No banco, a mesma correção:
// a regra passa a lançar sozinha na importação e no reprocessamento (migration conciliacao_r12_documento_v1). Versão anterior: 1.92.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.92.0 … v1.92.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.92.0 (15/11/2026, sessão 20261115-1500-conciliacao-e, demanda 2a51055a; de acordo do Nicola 15/11 14:47 "Pode fazer a
// sugestão do documento na tela") — O CADASTRO SE COMPLETA COM A CONCILIAÇÃO. No cartão "O que o Raiz leu", quando a linha do
// extrato traz CPF/CNPJ e o cadastro ligado a ela está sem documento, aparece "Salvar CPF … no contrato de X" (contrato da
// sugestão sem documento) ou "… no cadastro de X" (pessoa com o mesmo nome, sem documento, e nenhuma outra com esse
// documento). Um toque grava; nada é gravado sem o toque. Versão anterior: 1.91.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.91.0 … v1.91.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.91.0 (15/11/2026, sessão 20261115-1450-conciliacao-d, demanda 2a51055a; pedido do Nicola 15/11 14:44) — QUEM FEZ E QUANDO, E
// A LISTA EM DOIS GRUPOS. (1) No cartão "O que o Raiz leu", o mês já pago diz quem deu a baixa e em que dia, lido do registro de
// ações (log_acessos, mensal.baixar): "baixa manual por Ruyter em 15/10/2026", "conciliação automática pelo app em …", "pelo
// robô do WhatsApp em …"; sem registro, diz a data informada. (2) A lista da Conciliação separa "Para tratar (N)" de "Não
// controlados (N)" — os não controlados vão para um grupo próprio, no fim, e não se misturam com o que ainda está pendente.
// --------------------------------------------------------------------------
// Versões anteriores (v1.90.0 … v1.90.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.90.0
//
// v1.90.0 (15/11/2026, sessão 20261114-2342-investimentos-patrimonio, demanda fd3898f7; Fase 2 do
// PLANO_EXECUCAO_INVESTIMENTOS_PATRIMONIO_RAIZ v1.1.0) — NATUREZA NA SAÍDA. O formulário de saída mostra a natureza econômica
// que vem da subcategoria (operação, investimento, financiamento, pessoal) e deixa trocar só na exceção; a escolha vai em
// lancamentos.natureza_economica (nulo = segue a categoria). Catálogo lido com natureza_economica. Versão anterior: 1.89.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.89.0 … v1.89.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.89.0 (15/11/2026, sessão 20261115-1430-conciliacao-c, demandas 2a51055a e 5eb9e2cf; de acordo do Nicola 15/11 14:23 "Pode
// juntar e fazer") — UM MENU SÓ PARA A LINHA PENDENTE DA CONCILIAÇÃO. (D) Tocar na linha (com ou sem %) abre o mesmo menu: no topo
// o cartão "O que o Raiz leu" (extrato: data, valor, CPF/CNPJ, histórico; contrato, quando houver; a sugestão e o %), depois
// "Aceitar sugestão · N%" dizendo o que vai acontecer, e as alternativas de sempre. Antes a sugestão do motor só aparecia em
// "Revisar em sequência"; o menu da linha usava outra busca e não mostrava o %. "Ver sugestão" passa a abrir esse mesmo menu.
// Sugestão "liga à baixa já feita" (CT05) e as automáticas ainda não aplicadas podem ser aceitas aqui (fn_conciliacao_aplicar
// só desta linha) — caso do Rodrigo, 100% que esperava o próximo reprocessamento. (5eb9e2cf) "Lançar entrada" nas entradas:
// abre "Receita sem contrato" já preenchida com valor, data e descrição do extrato e, ao salvar, liga a linha (origem extrato).
// Sugestão de aporte de sócio (regra R16) abre esse formulário já em "Aporte de sócio (capital)".
// --------------------------------------------------------------------------
// Versões anteriores (v1.88.0 … v1.88.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.88.0
//
// v1.88.0 (15/11/2026, sessão 20261115-0840-conciliacao-b, demanda 2a51055a; de acordo do Nicola 15/11 08:38, item C "queria incluir
// a linha do extrato que foi lida") — A LINHA SUGERIDA DA CONCILIAÇÃO MOSTRA O QUE FOI LIDO. Em vez de só "Parece: Contrato
// ident…", três linhas: (1) o extrato — data, CPF/CNPJ formatado e o histórico do banco; (2) o contrato lido — locatário, bem,
// aluguel e dia de vencimento; (3) a leitura do motor (ex.: "10/2026 já está pago por outra baixa…"). O motor passa a mandar a
// cobrança do mês lido também na sugestão R05 (migration conciliacao_mes_vizinho_v1), para a linha achar o contrato.
// --------------------------------------------------------------------------
// Versões anteriores (v1.87.0 … v1.87.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.87.0
//
// v1.87.0 (15/11/2026, sessão 20261115-0030-conciliacao, demanda 2a51055a; de acordo do Nicola 15/11 00:26) — CONCILIAÇÃO
// MAIS CERTEIRA E SEM TELA PARADA. (P0) Estornar recebimento e salvar a observação do recibo gravam só aquele aluguel (antes
// regravavam todos, uma a um: 509 na Rumo, cerca de 1 min de "Salvando na nuvem"). (P1) Quem pagou: primeiro o CPF/CNPJ
// (só números, contra o documento do contrato), com o valor desempatando quando o mesmo documento tem mais de um contrato;
// depois o nome, sem contar "da/de/do/das/dos/e" (Maria Tereza dos Santos casava com Roberto Rodrigues dos Santos). Mesma
// regra no motor do banco (migration conciliacao_pagador_doc_v1). (P2) Pagamento que cai num mês já pago por outra baixa
// deixa de ser contado como "já conciliado" e aparece como "para conferir". (P3) Reprocessar e importar planilha usam o
// mesmo progresso por etapas da leitura do extrato e da fatura (rzProgressoLeitura). (P4) O histórico do banco
// ("REND PAGO APLIC…") passa a ser gravado na linha do extrato, para a regra de rendimento (R01) tratar sozinha.
// --------------------------------------------------------------------------
// Versões anteriores (v1.86.0 … v1.86.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.86.0
//
// v1.86.0 (13/11/2026, sessão 20261113-1530-dividir-recebimento, demanda 76a2f670; FICHA_PRESTACAO_CONTAS_ADMINISTRADORA_RAIZ v1.2.0
// fase P1 + PROTOTIPO_DIVISAO_RECEBIMENTO v1.0.0, de acordo do Nicola 13/11 14:05) — "Dividir recebimento" na linha de entrada
// pendente da Conciliação: o depósito vira a baixa de vários aluguéis (bruto, taxa e líquido), receitas sem contrato, descontos
// da administradora e ajuste de centavos até R$ 0,05; o botão só fecha quando a soma bate (fn_extrato_dividir_recebimento).
// Linha dividida abre a lista do que foi feito e "Desfazer divisão". Versão anterior: 1.85.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.85.0 … v1.85.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.85.0 (12/11/2026, sessão 20261112-2233-xlsx-import, demanda 89abec4f; de acordo do Nicola 12/11 22:33) — IMPORTAR
// EXTRATO NÃO PERDE MAIS O ARQUIVO: (1) as linhas vão para o banco por financeiroGravarFingerprints, sempre com a situação
// preenchida (antes a linha sem conciliação ia com status nulo e o lote inteiro era recusado) e, se o lote falhar, uma a
// uma; (2) a baixa do aluguel só vale se a linha do extrato gravou — linha recusada ou já existente desfaz a baixa em
// memória e vira pendência; o registro mensal.baixar sai depois disso; (3) dois pagamentos no mesmo arquivo não casam com o
// mesmo aluguel: o segundo fica pendente para você escolher o mês; (4) retirada de sócio usa o nome completo (era só o
// primeiro nome, que não acha a pessoa: "Sócio Renato não encontrado"), na importação e no "É repasse" da Conciliação.
// Caso real: Rumo, agosto/2026. Versão anterior: 1.84.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.84.0 … v1.84.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.84.0 (12/11/2026, sessão 20261112-2139-conc-descartar, demanda c4fd93e6; de acordo do Nicola 12/11 21:39) — DESCARTAR
// PENDENTES DO MÊS: no "+" da Conciliação, "Descartar pendentes do mês" (funcionalidade nova conciliacao.descartar, mesmos
// perfis e planos de importar). Mostra quantas linhas pendentes do mês (e da conta filtrada) saem e quantas ficam, pede
// confirmação e apaga só as pendentes sem vínculo (fn_extrato_descartar_pendentes). Serve para importar de novo um extrato
// mais completo (ex.: com CPF/CNPJ). Versão anterior: 1.83.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.83.0 … v1.83.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.83.0 (11/11/2026, sessão 20261111-2330-agro-receita-safra, demanda 3cd0817a; de acordo do Nicola 11/11 23:30) — DESTINO
// TAMBÉM NA RECEITA: em Outras receitas, o ⋮ de uma receita ligada a um ativo ganha "Destino" (safra, fase, obra ou item),
// o mesmo da despesa (fn_lancamento_destinar). A receita passa a contar no "recebido" da safra. Versão anterior: 1.82.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.82.0 … v1.82.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.82.0 (11/11/2026, sessão 20261111-2236-financeiro-competencia, demanda 2abbc942; de acordo do Nicola 11/11 22:36) —
// COMPETÊNCIA: (1) despesa: a lista passa a ter os 12 meses anteriores, o atual e os 3 seguintes (antes só o padrão e os 3
// seguintes, sem meses passados); o padrão continua vindo do vencimento. (2) Receita sem contrato ganha o campo Competência,
// com a mesma lista; ele segue o mês da Data até a pessoa escolher outro (antes gravava sempre o mês da Data). (3) O subtítulo
// da receita deixa de dizer "Vai para Outras receitas" (a categoria é escolhida desde a v1.34.0). Competência fechada
// continua recusada pelo banco. Versão anterior: 1.81.0 · 09/11/2026
// --------------------------------------------------------------------------
// Versões anteriores (v1.81.0 … v1.81.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.81.0 (09/11/2026, sessão 20261109-2210-encargos-fecho, demanda babfb8eb; F4 da FICHA_ESTEIRA_ENCARGOS_INQUILINO_ETAPA1_RAIZ
// v1.2.0, aprovada 08/11 21:40) — RECIBO DETALHADO: quando o inquilino pagou junto com o aluguel um encargo da esteira
// (condomínio ou IPTU cobrado "junto", lançamento de ressarcimento já recebido na mesma competência), o recibo soma o encargo
// no valor e no extenso e ganha a frase "Valor composto por: aluguel R$ …; Condomínio 11/2026 R$ …". Sem encargo, o recibo
// fica igual. Versão anterior: 1.80.1 · 03/11/2026
// --------------------------------------------------------------------------
// Versões anteriores (v1.80.1 … v1.80.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.80.1 (03/11/2026, sessão 20261103-0956-fluxo-empresa-fin, demanda c0d72a50; de acordo do Nicola 03/11 09:56) — Lançar ›
// Adicionar saída leva para Saídas, e Adicionar recebimento leva para Recebimentos, antes de abrir o formulário: antes a
// tela ficava na aba em que se estava, e o lançamento salvo não aparecia na lista.
// --------------------------------------------------------------------------
// Versões anteriores (v1.80.0 … v1.80.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.80.0 · 23/10/2026
//
// v1.80.0 (23/10/2026, sessão 20261023-0955-computador-ajustes, demanda 15146a34; print do Nicola 23/10 09:49 "ao lançar a
// despesa nem todos estão do mesmo tamanho") — Nova despesa / Detalhes da despesa: os campos antigos (Vínculo, Descrição,
// Valor, Vencimento, Competência, Fornecedor, Observação, Dar baixa) passam ao padrão .rz-f dos campos novos (Categoria,
// Subcategoria): mesmo rótulo, mesma caixa, mesmo tamanho de letra; Reembolsável vira caixa de marcar como "Dividir com
// outras pessoas"; título, Fechar e Salvar no padrão dos sheets.
// --------------------------------------------------------------------------
// Versões anteriores (v1.79.0 … v1.79.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.79.0 · 23/10/2026
//
// v1.79.0 (23/10/2026, sessão 20261023-0915-computador-c6, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §11, de acordo do Nicola 23/10 08:51) — C6 · escala de letras: 61 tamanhos de letra escritos em número (font-size:13px etc.) trocados pelos da escala (--fs-mini 11 · --fs-sec 12,5 · --fs-corpo 14 · --fs-titulo 17; 16 px fica, por causa do zoom do iPhone em campo, e 18 px ou mais também — herói e números grandes). Nada muda de lugar; só o tamanho passa a ser o mesmo em todas as telas.
// --------------------------------------------------------------------------
// Versões anteriores (v1.78.0 … v1.78.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.78.0 · 23/10/2026
//
// v1.78.0 (23/10/2026, sessão 20261023-0830-computador-c4, demanda 15146a34; Nicola 23/10 08:26) — EXPORTAR NO PADRÃO DO RAIZ:
// Recebimentos e Saídas › selecionar › Exportar deixa de baixar um CSV cru e baixa a planilha .xlsx no molde do Cadastro da
// carteira (relatorios-executivos.js 1.7.0, baixarPlanilhaLista; PADRAO_RELATORIOS v1.6.0, REL-61 a REL-66): empresa e
// competência no topo, 4 números com fórmula (linhas, total, em atraso, pago), Data como data, Valor como número, linha
// Total que acompanha o filtro, "Em atraso" em vermelho, ordem cronológica (REL-28) e aba Sobre.
// --------------------------------------------------------------------------
// Versões anteriores (v1.77.0 … v1.77.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.77.0 · 22/10/2026
//
// v1.77.0 (22/10/2026, sessão 20261022-2255-fatura-sugestoes, demanda 279ab311; FICHA_CARTAO_COMPRA_ANTECIPADA_RAIZ v1.1.0, de
// acordo do Nicola 22/10 22:55) — FATURA × DESPESA PREVISTA: na fatura, as compras que parecem uma despesa prevista em aberto
// (a inscrição de R$ 360 que foi paga no cartão) aparecem no topo, em "Parecem despesas previstas", com a % de semelhança
// (fn_fatura_listar) e o botão Confirmar (fn_fatura_casar_prevista): a prevista sai, a compra fica ligada ao item e a
// ocorrência fica concluída. Nada casa sozinho.
// --------------------------------------------------------------------------
// Versões anteriores (v1.76.0 … v1.76.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.76.0 · 21/10/2026
//
// v1.76.0 (21/10/2026, sessão 20261021-0857-libs-sob-demanda, demanda 6b11c602; de acordo do Nicola 21/10 08:57) — a leitura de extrato em planilha carrega o xlsx na hora
// (bibliotecas.js), em vez de contar com ele no <head> do index.
// --------------------------------------------------------------------------
// Versões anteriores (v1.75.0 … v1.75.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.75.0 · 20/10/2026
//
// v1.75.0 (20/10/2026, sessão 20261020-2245-contratos-lista; de acordo do Nicola 22:45) — o Financeiro da ficha do CONTRATO
// passa ao mesmo padrão do ativo (1.74.0): gráfico do Hoje que filtra o mês, Previsto · Recebido · Vencido · Em aberto, lista
// direta com etiqueta padrão (Recebido, A receber, Atrasado, Isento), sem a lista de meses → categorias → lançamentos e sem
// os atalhos "a classificar"/"sem conciliação". O ano vem inteiro (as mensalidades futuras já existem). Dentro do card da
// ficha, as partes viram blocos do mesmo card.
// --------------------------------------------------------------------------
// Versões anteriores (v1.74.0 … v1.74.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.74.0 · 20/10/2026
//
// v1.74.0 (20/10/2026, sessão 20261020-2202-financeiro-ativo, demanda 9359f50f; protótipo PROTOTIPO_FINANCEIRO_DO_ATIVO_RAIZ v1.1.0,
// de acordo do Nicola 22:02) — Financeiro da ficha do ativo no padrão da tela Financeiro: gráfico do Hoje mais baixo com o valor em
// cima de cada coluna, que filtra o mês (toque de novo ou "Ano todo" volta ao ano, que agora vem inteiro, com o que está por
// vencer); Previsto · Pago · Vencido · A pagar do recorte; lista com ícone, valor e etiqueta padrão (Pago, A vencer, Atrasado),
// sem os chips de atalho e sem a origem. O grupo só vira título com dois ou mais lançamentos. O contrato segue na vista por
// competência. Balanço › Pessoas e Grupos: saldo partido (rótulo "a receber"/"deve" em cima, valor embaixo — sugestão do
// Splitwise), o nome deixa de ser apertado pela etiqueta.
// --------------------------------------------------------------------------
// Versões anteriores (v1.73.0 … v1.73.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.73.0 · 20/10/2026
//
// v1.73.0 (20/10/2026, sessão 20261020-1013-planta-ajustes, demanda 83968339; de acordo do Nicola 10:13) — o card "Simulação
// de venda" sai de Saídas (Financeiro geral): a simulação, com o Excel, passa a ser ação do ⋮ do plano de pagamento no
// próprio ativo (cofre-ativos 1.132.0).
// --------------------------------------------------------------------------
// Versões anteriores (v1.72.0 … v1.72.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.72.0 · 20/10/2026
//
// v1.72.0 (20/10/2026, sessão 20261020-0027-compra-planta, demanda 83968339; de acordo do Nicola 01:12) — card "Simulação de
// venda" em Saídas, para cada imóvel com plano de pagamento (Construção coletiva ou Na planta): preço mínimo de venda para o
// pago render pelo menos o IPCA, IGP-M, Selic, um % fixo ao mês ou o índice + % ao mês, com 6% de comissão e 15% de IR sobre
// o lucro (editáveis); "E se vender por" com o líquido, o lucro e a rentabilidade ao mês; exportação para Excel direto do
// card (Resumo, Mês a mês e Premissas). A conta mora no banco (fn_simulacao_venda_imovel).
// --------------------------------------------------------------------------
// Versões anteriores (v1.71.0 … v1.71.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.71.0 · 20/10/2026
//
// v1.71.0 (20/10/2026, sessão 20261019-2331-fatura-analise, demanda c36b09b2 — de acordo do Nicola 19/10 23:50 e 23:55) —
// importação de fatura: compra de cartão virtual aparece como "Cartão virtual ··final · do titular" (não pede mais
// cadastro de adicional) e o aviso de final divergente ignora o final de um virtual; a compra parcelada mostra
// "parcela 3/10 · faltam 7 · R$ X a vencer" e diz que a classificação vale para as outras parcelas da mesma compra;
// a regra PARC ganha nome no resumo da conciliação. Leitura da fatura e do extrato (PDF/foto) com o progresso por
// etapas da leitura de documento (rzProgressoLeitura, raiz-ui 1.6.0) no lugar do "Lendo…".
// --------------------------------------------------------------------------
// Versões anteriores (v1.69.0 … v1.70.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.70.0 · 19/10/2026
//
// v1.70.0 (19/10/2026, sessão 20261019-2244-carga-silva-ajustes2, demanda 9404081c item 60; Nicola 22:44 — "apenas na segunda
// vez que vinculado e salvo é que aparece o vínculo correto") — "✓ Confirmar pagamento" no formulário da despesa gravava só
// status, data e forma do pagamento: o ativo (e o resto que tivesse sido mudado na mesma tela) se perdia, e só um 2º Salvar
// gravava. Agora o pagamento grava junto o que está no formulário (ativo, categoria, descrição, valor, datas, fornecedor
// escolhido, reembolsável e observação). Fornecedor novo continua pedindo Salvar antes.
// Versão anterior: 1.69.0 · 19/10/2026
//
// v1.69.0 (19/10/2026, sessão 20261019-2217-carga-silva-arrend, demanda 9404081c item 57; pedido do Nicola 22:17, print das Saídas
// da Rumo) — tocar numa despesa mostra, como 1ª linha do sheet, o ATIVO a que ela está ligada (ou "Da empresa") e o destino
// (programa, safra, fase ou item), sem precisar abrir o formulário; tocar na linha do ativo abre a ficha dele. Antes o
// ativo só aparecia no fim do subtítulo, que cortava em nomes longos.
// --------------------------------------------------------------------------
// Versões anteriores (v1.68.0 … v1.68.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.68.0 · 15/10/2026
//
// v1.68.0 (15/10/2026, sessão 20261015-2220-usos-fatia6b, demanda 3022603b; FICHA_FATIA6 F6-7 v1.3 e D6-4c, de acordo do Nicola
// 15/10 22:16 e 22:27) — no ⋮ da despesa: "Destino" (o lançamento inteiro vai para a obra, a safra, a etapa ou o item;
// fn_lancamento_destinar) e, na despesa paga, "Dividir em partes" / "Refazer a divisão" / "Unir as partes" no padrão da
// retirada: a parte 1 fica no lançamento original (mesmo id e conciliação), as outras ganham categoria e destino próprios e
// a soma é sempre o total (fn_lancamento_dividir / fn_lancamento_unir). Nada soma em dobro.
// --------------------------------------------------------------------------
// Versões anteriores (v1.67.0 … v1.67.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.67.0 · 15/10/2026
//
// v1.67.0 (15/10/2026, sessão 20261014-2245-ia-integrada, demanda 7f966068; FICHA_INTEGRACAO_RAIZ_IA_ROBO_RAIZ v1.0.0, de acordo
// do Nicola 14/10 22:43, fatia I3) — "Receita sem contrato" (abrirReceitaAvulsa) aceita as sugestões da Raiz IA (valor,
// descrição, data, categoria de entrada e bem) e abre preenchida para conferir. Antes a receita lida pela Raiz IA abria o
// recebimento de contrato, vazio.
// --------------------------------------------------------------------------
// Versões anteriores (v1.66.0 … v1.66.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.66.0 · 14/10/2026
//
// v1.66.0 (14/10/2026, sessão 20261014-2215-ajustes-9d, demanda a05ad2ee; teste do Nicola 14/10 22:12) — (1) o chip Contador da faixa
// de rotinas segue a rotina "Envio ao contador": desligada, aparece com cadeado ("Contador desligado") e leva a Empresa ›
// Rotinas, como o Fiscal; (2) textos dentro de condição no limite da D6 ("Mês fechado: reabra", "Reclassificar" etc.).
// --------------------------------------------------------------------------
// Versões anteriores (v1.65.0 … v1.65.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.65.0 · 14/10/2026
//
// v1.65.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.64.0 … v1.64.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.64.0 · 14/10/2026
//
// v1.64.0 (14/10/2026, sessão 20261014-2130-ajustes-9b, demanda a05ad2ee; onda 9b do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28 (só quando muda a decisão), aviso até
// 40 com o resultado. A explicação longa fica na confirmação, que já existia. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.63.0 … v1.63.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.63.0 · 14/10/2026
//
// v1.63.0 (14/10/2026, sessão 20261014-1430-onda8c-financeiro, demanda a05ad2ee; FICHA_ONDA_8C_FINANCEIRO_COMPUTADOR v1.0.0, de acordo do
// Nicola 14/10 13:54: "Pode ser em recebimento e saidas e seguir em frente") — ONDA 8c, computador (≥ 1024 px):
// Recebimentos e Saídas viram TABELA (☐ · nome · imóvel/ativo · data · valor · situação · ⋮), com ordenação pelo
// cabeçalho e seleção. Com linhas marcadas aparece a barra de lote: Recebimentos › "Dar baixa em lote" (uma data e uma
// forma para todos, valor de cada um editável; grava um por um com a mesma sincronização da baixa individual e oferece
// Desfazer); Saídas › "Marcar como pagas" (idem, só lançamentos sem fatura); e "Exportar" (CSV das linhas marcadas).
// Pagos/faturas são ignorados no lote, com aviso. Abaixo de 1024 px e no celular a lista de sempre. Sem banco.
// --------------------------------------------------------------------------
// Versões anteriores (v1.62.0 … v1.62.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.61.0 · 13/10/2026
//
// v1.61.0 (13/10/2026, sessão 20261013-2320-conta-via-item, demanda 47eed96b) — só texto: o aviso "Cadastre o cartão
// primeiro" da importação de fatura aponta o novo caminho (ativo › Controles › + › "Conta ou cartão").
// --------------------------------------------------------------------------
// Versões anteriores (v1.60.0 … v1.60.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.60.0 · 12/10/2026
//
// v1.60.0 (12/10/2026, sessão 20261008-1231-pessoas-ativos, demanda 41d771c8; F13.10, ficha v3.1.0; de acordo do Nicola 12/10 03:27) — Balanço › Grupos ganha o
// quadro "Rateios em grupo": os itens de controle com rateio aberto ou fechado, com o total e quantas pessoas; tocar abre a
// ficha do item, onde fica o card do rateio. A categoria "Pagamento de grupo" já aparece no classificar (vem do catálogo).
// --------------------------------------------------------------------------
// Versões anteriores (v1.59.0 … v1.59.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.59.0 · 12/10/2026
//
// v1.59.0 (12/10/2026, sessão 20261012-0320-ux-busca, demanda a05ad2ee; Nicola 12/10 03:18: "o seletor no Usos aparece
// dentro de um card Usos com o seletor à frente deste título. Ajuste isto nos 2 financeiros") — a visão por competência
// (ficha do contrato e do ativo) é um card só, "Financeiro", com ‹ ano › à frente do título; o resumo, os atalhos e os
// meses ficam dentro dele (fcEnvolver).
// --------------------------------------------------------------------------
// Versões anteriores (v1.58.0 … v1.58.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.58.0 · 12/10/2026
//
// v1.58.0 (12/10/2026, sessão 20261012-0300-ux-onda5, demanda a05ad2ee; Nicola 12/10 02:50: "padronize os seletores de ano
// para o padrão das setinhas. No financeiro pode deixar sem a opção todos") — na visão por competência (ficha do contrato
// e do ativo) os chips 2026 · 2025 · Todos viram ‹ 2026 ›, de 10 anos atrás até o ano atual; "Todos" sai.
// --------------------------------------------------------------------------
// Versões anteriores (v1.57.0 … v1.57.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.56.0 · 12/10/2026
//
// v1.56.0 (12/10/2026, sessão 20261012-0220-ux-onda4a, demanda a05ad2ee; UX onda 4, estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0 D9; Nicola 12/10 02:15 "muita moldura estreitando as informações. Pendências são alertas? … Vamos avançar") — a
// visão por competência (rzFinCompetencias, ficha do contrato e do ativo) fica sem moldura dentro de moldura: o card
// "Pendências" sai (o atraso vira o 3º número do resumo, que leva aos atrasados; "a classificar" e "sem conciliação" viram
// uma linha curta de atalhos), os dois KPIs em caixas viram uma faixa Recebido · Despesas · Em atraso, e a lista dos meses
// entra direto no card que já existe (na ficha do ativo, um card só). A linha do mês mostra o que falta receber
// (antes "R$ 0,00 · Em atraso") e perde a placa de calendário.
// --------------------------------------------------------------------------
// Versões anteriores (v1.55.0 … v1.55.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.55.0 · 11/10/2026
//
// v1.55.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda 6adc50ef; F13.9, ficha v1.0.0; de acordo do
// Nicola 11/10 23:52) — dividir uma retirada em partes, mesmo conciliada:
//   · no sheet da retirada (Sócios por mês), "Dividir em partes": cada parte com valor, tipo (Do fluxo ·
//     Extraordinária) e observação; a parte 1 é o restante do total, então a soma sempre bate com a transferência;
//     de 2 a 6 partes (fn_retirada_dividir). Já dividida, a mesma opção refaz a divisão;
//   · "Unir partes" volta a uma retirada só, com o tipo escolhido (fn_retirada_unir);
//   · cada parte leva "parte k de n" nas listas; uma parte (2…n) não tem "Excluir" (D103) e excluir a original avisa
//     que as partes vão junto.
// --------------------------------------------------------------------------
// Versões anteriores (v1.54.0 … v1.54.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.54.0 · 11/10/2026
//
// v1.54.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda 0aa64e93; F13.8, ficha v1.4.0 e protótipo v1.3.0; de acordo do Nicola 11/10 22:55) — quadro Retiradas
// extraordinárias (Balanço › Sócios por mês) ganha "Ver relatório" (relatório Retiradas extraordinárias). Os textos de
// apoio deixam de usar "fora do fluxo" como sinônimo: dizem só que a retirada extraordinária não abate o saldo a retirar.
// --------------------------------------------------------------------------
// Versões anteriores (v1.53.0 … v1.53.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.53.0 · 11/10/2026
//
// v1.53.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; bloco "Produto, já registrado", Nicola 11/10 18:41 ("quero evoluir com Produto, já registrado"); F13 §3.5 e F13.4) — o editor de
// divisão do lançamento e do recebimento abre com "%  ·  Cotas  ·  Valor" (raiz-ui modos: true) e reabre no modo em que
// foi salvo (lê o divisao_excecao do movimento). Grava modo, cotas e valor junto do percentual.
// --------------------------------------------------------------------------
// Versões anteriores (v1.52.0 … v1.52.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.52.0 · 11/10/2026
//
// v1.52.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13 4c etapa 4; Nicola 11/10 17:42, teste da etapa 3: "pode organizar melhor pro chip de performance desaparecer e deixar tudo no financeiro")
// — NOVO rzFinCompetencias(alvo, escopo): a visão financeira única por competência, usada no chip Financeiro do ativo
// (escopo { ativoId, pessoaId }) e no do contrato (escopo { contratoId }):
//   · filtro de ano (ano atual · anterior · Todos);
//   · atalhos do que está pendente: lançamentos a classificar (abre a fatura ou o lançamento), pagos sem conciliação
//     (abre a Conciliação) e recebimentos em atraso;
//   · lista de competências (mês a mês, como já era no contrato): recebido, despesas e situação; tocar abre as
//     categorias do mês, receitas e despesas juntas; tocar na categoria abre os lançamentos; tocar no lançamento abre
//     o detalhe de sempre (recebimento, despesa ou fatura).
// Também: "‹ Financeiro" não aparece mais acima de Saídas, Conciliação e Balanço (são irmãs no segmento).
// --------------------------------------------------------------------------
// Versões anteriores (v1.51.0 … v1.51.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.51.0 · 11/10/2026
//
// v1.51.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13 4c etapa 3) — quando o
// Balanço ou Sócios por mês não conseguem calcular, a mensagem mostra também o motivo que o banco devolveu (antes só
// "Não consegui calcular"), para o próximo erro já vir com a causa.
// --------------------------------------------------------------------------
// Versões anteriores (v1.50.0 … v1.50.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.50.0 · 11/10/2026
//
// v1.50.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13.7, FICHA_BALANCO_ACERTOS v1.3.0, D85 a
// D88; Nicola 12:29 "Mantenha extraordinária mesmo. Restante de acordo com tudo.") — retirada do fluxo x extraordinária:
//   · Lançar retirada ganha "Tipo": "Do fluxo" (abate o saldo a retirar, como sempre) ou "Extraordinária" (fora do
//     fluxo dos imóveis: não abate o saldo a retirar e não gera dívida no Balanço);
//   · Sócios por mês: as extraordinárias saem da lista "Retiradas" e ganham um quadro próprio, com o total do período;
//     a ficha do sócio mostra as dele em separado;
//   · tocar numa retirada oferece "Marcar como extraordinária" ou "Voltar para o fluxo" (fn_retirada_classificar,
//     com registro de quem mudou e quando); vale também para a retirada que veio da conciliação;
//   · histórico do Balanço: a extraordinária aparece com o selo "Extraordinária" e o valor, sem mexer no saldo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.49.0 … v1.49.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.49.0 · 11/10/2026
//
// v1.49.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13 4c etapa 2, §3.5; Nicola 10:53 "pode
// corrigir e avançar") — dividir despesa entre pessoas, como no Splitwise:
//   · Nova despesa: o campo de conta passa a se chamar "Quem pagou (conta)" e ganha "Dividir com outras pessoas". Ao
//     salvar com a opção ligada, abre o editor de divisão já com quem pagou (o titular da conta, se for de pessoa) e o
//     botão "Dividir igual entre todos";
//   · o editor de divisão de lançamento não aceita mais nome solto (D60: a pessoa precisa estar em Pessoas) e grava o
//     modo ("igual" ou "percentual") em cada linha, para reabrir igual (F13.4);
//   · o rateio entra no Balanço quando a despesa estiver paga pela conta da pessoa (é o pagamento que cria a dívida).
// --------------------------------------------------------------------------
// Versões anteriores (v1.48.1 … v1.48.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.48.1 · 11/10/2026
//
// v1.48.1 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; Nicola 10:53 "botão quitar estranho. Os 3
// chips com retornos diferentes") —
//   · ficha da pessoa no Balanço: sai o botão grande "Quitar" de cada linha; a LINHA inteira é o toque (rz-link com
//     seta) e o texto da direita diz "Quitar", no padrão das outras listas;
//   · os chips Pessoas · Sócios por mês · Grupos ficam visíveis também quando o cálculo falha (antes a mensagem de
//     erro apagava os chips e a tela ficava presa). A causa do erro em "Sócios por mês" era de banco (embed ambíguo de
//     repasses → pessoas depois da F13.6), corrigida na migration repasses_embed_hf3_v1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.48.0 … v1.48.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.48.0 · 11/10/2026
//
// v1.48.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13 entrega 4c, etapa 1 — FICHA_BALANCO_ACERTOS
// v1.2.0, D58; Nicola 11/10 10:15 "Correto. Pode fazer") — a 4ª opção do Financeiro vira "Balanço", com três vistas:
//   · Pessoas (padrão): quem tem a receber e quem deve, acumulado até o fim do mês escolhido (fn_balanco_pessoas). Toque
//     abre a pessoa com cada saldo por contraparte e natureza, o botão Quitar (fn_acerto_registrar), Compensar quando há
//     crédito e débito com a mesma contraparte (fn_acerto_compensar) e o histórico (fn_balanco_extrato);
//   · Sócios por mês: a Distribuição de antes, sem mudar número; as retiradas listadas são só caixa → sócio de natureza
//     distribuição (repasses virou a tabela única de quitação, F13.6);
//   · Grupos: os ativos com despesa dividida entre pessoas (rateio), com o saldo de cada participante.
// O "+" ganha "Quitar ou registrar pagamento".
// --------------------------------------------------------------------------
// Versões anteriores (v1.47.0 … v1.47.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.47.0 · 11/10/2026
//
// v1.47.0 (UX etapa 6 · D, demanda b4b047fd, sessão 20261003-1707-ux-base; protótipo PROTOTIPO_FINANCEIRO_PESSOAS_ETAPA6
// aprovado pelo Nicola 10/10 22:43 com "o deslizar pro lado só abre a opção esperando toque"; "Vamos ajustar e seguir"
// 23:50) — Conciliação:
//   · deslizar a linha com sugestão da Raiz IA REVELA "Aceitar" (→, confirmarSugestaoConciliacao de sempre) e "Outra"
//     (←, abrirAcoesConciliacaoLinha); nada roda pelo deslize. O toque na linha continua igual;
//   · "Revisar em sequência (N)" em cima da lista abre uma carta por vez com as pendências da lista (mesma ordem e
//     mesmo filtro): Aceitar (só quando a sugestão confirma sozinha; senão "Ver opções"), Outra opção, Pular (fica
//     pendente na lista), Não controlado (fn_extrato_marcar_nao_controlado de sempre, sem observação) e Sair. Depois de
//     aceitar ou marcar, a próxima carta abre sozinha. Nada de banco novo; OFX/CSV fica fora (precisa de ficha).
// --------------------------------------------------------------------------
// Versões anteriores (v1.46.0 … v1.46.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.46.0 · 10/10/2026
//
// v1.46.0 (correção da etapa 6 · C, demanda b4b047fd; teste do Nicola 10/10 23:23: "ao clicar no cobrar a 1ª vez não
// abre, só na 2ª" e "cobrar só gera msg de celular não cadastrado") — o sheet de cobrança abre NA HORA do toque (antes
// esperava a consulta do Pix e, sem celular, só mostrava um aviso). O Pix chega depois e atualiza a prévia. O celular
// vem do contrato e, se faltar, do locatário em Partes (partes_papeis papel 'locatario', leitura); sem celular nenhum,
// o sheet avisa e o WhatsApp abre para escolher o contato (wa.me sem número). Número: 10/11 dígitos ganham o 55.
// --------------------------------------------------------------------------
// Versões anteriores (v1.45.0 … v1.45.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.45.0 · 10/10/2026
//
// v1.45.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F18) — financeiroImportarFatura aceita
// { cartaoId } e já abre com o cartão escolhido: é o atalho "Importar fatura" da ocorrência do cartão, na ficha do item
// de controle (cofre-controles.js). Sem opção, segue igual.
// --------------------------------------------------------------------------
// Versões anteriores (v1.44.0 … v1.44.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.44.0 · 10/10/2026
//
// v1.44.0 (UX etapa 6 · B e C, demanda b4b047fd, sessão 20261003-1707-ux-base; protótipo PROTOTIPO_FINANCEIRO_PESSOAS_ETAPA6
// aprovado pelo Nicola 10/10 22:43 com os ajustes "o deslizar pro lado só abre a opção esperando toque, sem confirmar
// apenas pelo deslize" e "não ocultar campos na baixa") —
//   B · Recebimentos: deslizar a linha a receber para a direita REVELA "Dar baixa"; para a esquerda, "Cobrar" (só em
//       atraso). Nada roda pelo deslize: a ação roda no toque no botão (rzSwipe do index), com a mesma checagem de
//       acesso do ⋮ (mensal.baixar / cobrar.lembrete). O toque na linha e o ⋮ continuam iguais; o formulário de baixa
//       NÃO mudou (todos os campos à vista).
//   C · Cobrar pelo WhatsApp: o sheet mostra a mensagem exata que vai sair e o interruptor "Incluir o Pix", lembrado
//       por empresa neste aparelho (localStorage raiz_pref_cob_pix_<cliente>; preferência, não dado da carteira).
//       textoCobrancaWhatsApp() monta o texto para a prévia e para o envio (um só lugar).
// --------------------------------------------------------------------------
// Versões anteriores (v1.43.0 … v1.43.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.43.0 · 10/10/2026
//
// v1.43.0 (UX etapa 6 · A, demanda b4b047fd, sessão 20261003-1707-ux-base; protótipo PROTOTIPO_FINANCEIRO_PESSOAS_ETAPA6
// aprovado pelo Nicola 10/10 22:43: "a barra digitável deve digitar na própria barra, eliminando abrir opções de filtro em
// form") — Recebimentos, Saídas, Conciliação e Atrasados digitam na própria barra (rzBuscaInline do index; × limpa;
// nunca reescreve a barra enquanto ela tem o foco). O texto procura também no valor ("15500", "15.500"), e em Saídas na
// categoria; em Conciliação, no valor do extrato. Os campos guardadores (men-/saidas-/conc-/inad-busca-texto) e os
// filtros escondidos continuam (atalhos de outras telas ainda os usam); os formulários de filtro deixam de ser abertos.
// --------------------------------------------------------------------------
// Versões anteriores (v1.42.0 … v1.42.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.42.0 · 10/10/2026
//
// v1.42.0 (10/10/2026, sessão 20261009-2055-integridade — demandas d471a7a8 e 1036fc4e, planos aprovados pelo Nicola
// 10/10 09:57 e 10:11): a fatura do cartão é paga inteira ou não é paga. (1) Importar fatura pergunta "Esta fatura já
// foi paga?" (obrigatório quando há compras novas e a fatura não está paga); "Sim" manda ja_paga e a data do pagamento
// (padrão: o vencimento, ou hoje se ele ainda não chegou) e o banco marca fatura e compras como pagas. (2) Compra de
// cartão não tem ações próprias de pagamento: tocar nela (de qualquer lista) abre a fatura — o banco também recusa
// (trg_lancamento_guarda_fatura). (3) A linha da fatura em Saídas mostra a soma das compras, o mesmo número dos
// totais do topo (fn_financeiro_totalizadores_por_conta). Versão anterior: 1.41.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.41.0 … v1.41.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.41.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27 — testes do Nicola 10/10 00:30 e F9b
// aprovada 00:45): (1) "classificar igual" pergunta ANTES de gravar; fechar a pergunta (X ou fora) cancela e nada
// é classificado — antes a compra escolhida já estava gravada quando a pergunta aparecia; (2) o ativo filtra a
// árvore também pelo detalhe (lancamento_categorias.tipos_detalhe): pet vê Pets, pessoa vê as pessoais.
// --------------------------------------------------------------------------
// Versões anteriores (v1.40.2 … v1.40.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.40.2.
//
// v1.40.2 (10/10/2026, sessão 20261009-2055-integridade, demanda 56546614 — teste do Nicola 00:15): a Divisão de uma
// compra aberta de dentro da fatura abre por cima dela (nível 2), sem trocar o fundo pela lista de Saídas; e ganha o
// rótulo da regra nova do banco (fn_divisao_movimento): "Fica com o titular do cartão". Versão anterior: 1.40.1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.40.1 … v1.40.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.40.1 (10/10/2026, sessão 20261010-0010-vinculo-topo, demanda 8ef4a173 — "Vinculo topo ok" do Nicola 09/10 22:45):
// o vínculo (Empresa ou um ativo) passa a ser o primeiro campo da despesa e da receita sem contrato, com o rótulo
// "Vínculo" (era "Ativo vinculado (opcional)" no meio da despesa e "Ativo (opcional)" no fim da receita). Só posição
// e rótulo: os ids (desp-ativo, rav-ativo) e o que é gravado não mudam. O filtro de categorias pelo vínculo depende
// da ficha F9' (lancamento_categorias.tipos_ativo, PLANO_PESSOAS_ATIVOS_EIXO) e não entra aqui.
// --------------------------------------------------------------------------
// Versões anteriores (v1.40.0 … v1.40.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.40.0.
//
// v1.40.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27 — P2b aprovado pelo Nicola 09/10 23:59):
// (1) classificar igual: depois de classificar uma compra da fatura (aceitando a sugestão ou à mão), se ainda há
// compras do mesmo estabelecimento a classificar na fatura (fn_fatura_item_classificar devolve dados.semelhantes),
// o app pergunta: classificar as N igual, as N e sempre assim, ou só esta; (2) o ativo vem primeiro e filtra a
// árvore de categorias pelo tipo dele (lancamento_categorias.tipos_ativo; sem ativo = árvore inteira) na folha
// Classificar e em Nova despesa; o seletor de ativo mostra todos; (3) chave "Vai para o contador" na folha
// Classificar (padrão pela categoria e pelo ativo; grava por fn_financeiro_incluir_contabilidade, com a mesma
// funcionalidade financeiro.contabilidade_ajustar). Versão anterior: 1.39.1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.39.1 … v1.39.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.39.1 (09/10/2026, sessão 20261009-2055-integridade, demanda 56546614 — teste do Nicola 22:40): (1) sair de
// Classificar, Divisão ou qualquer passo aberto a partir da fatura (salvando ou cancelando) volta para a fatura,
// na mesma altura da lista, e não para Saídas; (2) Selecionar ficou leve: marcar uma compra só acende o quadrado e
// atualiza o botão "Classificar n", sem reler a fatura do banco nem voltar a lista para o topo; entrar e sair da
// seleção também não relê. Versão anterior: 1.39.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.39.0 … v1.39.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.39.0 (09/10/2026, sessão 20261009-2055-integridade, demanda 56546614 — teste do Nicola 22:08, escolha
// "Fatura inteira" 22:15): a fatura do cartão entra em Saídas UMA vez, no mês da própria fatura, com o total,
// o número de compras e o "a classificar" da fatura inteira (fn_fatura_listar) — antes cada compra caía no mês
// em que foi feita e a linha de outubro mostrava 5 de 173 compras. Os chips Todas/Pagas/A vencer/Atrasadas
// contam a fatura como uma conta só, pelo status dela. Tocar numa compra dentro da fatura abre as ações por
// cima (nível 2): Cancelar volta para a fatura, não para a lista. Relatórios por competência não mudam.
// --------------------------------------------------------------------------
// Versões anteriores (v1.38.3 … v1.38.3): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.38.3.
//
// v1.38.3 (09/10/2026, sessão 20261009-2200-empresa-ocorrencia, demanda 6da660db, "Sim faça 1, 2 e 4" do Nicola 09/10 21:54):
// o vínculo sem ativo passa a se chamar "Empresa" nas três telas — despesa ("Nenhum (despesa avulsa)"), item da
// fatura ("Nenhum (despesa da empresa)") e receita sem contrato ("Nenhum — receita da empresa"). Só o rótulo: o valor
// continua vazio (ativo_id null = da empresa), igual aos itens do card "Controles da empresa".
// --------------------------------------------------------------------------
// Versões anteriores (v1.38.2 … v1.38.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.38.2.
//
// v1.38.2 (09/10/2026, sessão 20261009-2055-integridade, demanda 7ce0fd63): a 1.38.x subiu 3 padrões da gramática e o
// verificador travava toda entrega do app. "N a classificar" da fatura sai do dourado (exclusivo de IA) para
// --warning; o ✓ da seleção de itens da fatura usa white em vez de hex; o valor sugerido em "Marcar fatura como
// paga" vai para o campo numérico arredondado, sem .toFixed(2) (campo number não leva formatação de moeda).
// --------------------------------------------------------------------------
// Versões anteriores (v1.38.1 … v1.38.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.38.1.
//
// v1.38.1 (08/10/2026, sessão 20261008-0825-financeiro, demanda f3e6cd27 — teste do Nicola 08:16): "Importar fatura"
// dizia "Cadastre o cartão primeiro" para um cartão recém-cadastrado — a lista de contas ficava guardada desde a
// abertura do Financeiro. Agora a importação relê as contas antes de oferecer os cartões. Versão anterior: 1.38.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.38.0 … v1.38.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.38.0 · 07/10/2026
//
// v1.38.0 (07/10/2026, sessão 20261007-1845-financeiro, demanda f3e6cd27 — P5a.2, plano P5 v1.3.0 com de acordo
// do Nicola 07/10 18:45; ajustes do protótipo pedidos 12:52) — CARTÃO: (1) a sugestão da compra segue o padrão
// da conciliação: "Parece: categoria · ativo · fornecedor" na lista e a etiqueta ✨ com a confiança; sai o botão
// "Aceitar" — o toque abre a confirmação (como no extrato). (2) Ações da compra classificada: Mudar classificação,
// Voltar para em aberto (D47), Resumo da conciliação (data e hora, origem "Fatura de cartão", modo, quem, canal —
// colunas F7) e Excluir compra com o aviso "só volta importando a fatura de novo" (D47). (3) Importar: a
// conferência compara com a fatura no banco (simulação): novas, já na fatura e no Raiz e não vieram no arquivo
// (marcar para excluir); fatura já paga só recebe compra nova com confirmação. (4) Extrato: "Parece:" também
// mostra o ativo do destino sugerido, na lista e na confirmação. (5) Cartão sai das contas de lançamento (nova
// despesa, trocar conta, filtro) — o banco recusa (F8). Versão anterior: 1.37.2.
// --------------------------------------------------------------------------
// Versões anteriores (v1.37.1 … v1.37.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.37.2 · 07/10/2026
//
// v1.37.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.37.0 … v1.37.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.37.0 · 07/10/2026
//
// v1.37.0 (07/10/2026, sessão 20261007-0910-financeiro, demanda f3e6cd27 — P5a, fichas F1–F5 com de
// acordo do Nicola 07/10 09:09; protótipo PROTOTIPO_CARTAO_FATURA_RAIZ v1.0.0) — CARTÃO DE CRÉDITO:
// (1) Saídas mostram cada fatura como UMA linha (soma das compras do mês, "N a classificar", status
// da fatura); toque abre a fatura (financeiroAbrirFatura). (2) Fatura: fechamento, vencimento, total,
// conta que paga, progresso; "A classificar" em cima com a sugestão do Raiz e "Aceitar"; "Selecionar"
// classifica em lote; toque na compra: Classificar (categoria em árvore, ativo, fornecedor — inclusive
// cadastrar —, "Sempre assim"), Divisão (editor único) e Excluir compra. (3) "Marcar como paga" (baixa
// manual; com extrato, a regra CT03 liga sozinha). (4) Lançar ganha "Importar fatura do cartão (IA)"
// (código cartao.importar): cartão, PDF/foto lido pela IA, conferência (mês, total × soma, final do
// cartão) e importação. Toda regra no banco (fn_fatura_listar/importar/item_classificar/baixar).
// --------------------------------------------------------------------------
// Versões anteriores (v1.36.0 … v1.36.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.36.0.
//
// Versão anterior: 1.36.0 · 07/10/2026
//
// v1.36.0 (07/10/2026, sessão 20261007-0205-financeiro, demanda f3e6cd27 — teste do Nicola 02:03;
// decisões D39/D40): Outras receitas ganham as mesmas ações do recebimento — "Conta" (trocar a conta,
// com mais de 1 conta) e "Divisão" (quem arca: propriedade do ativo, inclusive veículo e outros
// ativos, ou ajustada só nesta receita). A Distribuição passa a considerar essas receitas (banco).
// Toda receita da lista abre o sheet (antes só as manuais); estornar/excluir continuam só nas
// manuais. A linha mostra "divisão ajustada" quando houver exceção. Versão anterior: 1.35.1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.35.1 … v1.35.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.35.1 (07/10/2026, sessão 20261007-0158-financeiro — pedido do Nicola 01:58: "tela amontoada,
// padronize as 3"): "Editar divisão" passa a usar o editor único rzEditarDivisao (raiz-ui 1.2.0),
// o mesmo da divisão do contrato/imóvel e da propriedade do ativo. Versão anterior: 1.35.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.35.0 … v1.35.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.35.0 (07/10/2026, sessão 20261007-0137-financeiro, demanda f3e6cd27 — P4b, ficha B1b e B4
// aprovadas pelo Nicola 07/10 01:37) — DIVISÃO de quem arca com o valor:
// (1) despesa e recebimento ganham a ação "Divisão": mostra quem arca (pela divisão do contrato,
// pela propriedade do imóvel, ou ajustada só neste lançamento) e o valor de cada um; "Editar divisão"
// abre o editor (pessoas e %, soma ao vivo, Salvar só em 100%) e "Voltar ao padrão" desfaz.
// Regra no banco: fn_divisao_movimento (leitura) e fn_divisao_excecao_definir (as mesmas que o bot
// usa); código financeiro.divisao.editar, nos planos que têm Distribuição. Movimento com exceção
// mostra "divisão ajustada" na linha da lista.
// (2) Distribuição: coluna nova "reembolso" da fn_apurar_distribuicao (despesa paga pela conta de
// um sócio volta a ele) — aparece na linha do sócio, na ficha e no resumo compartilhado; o saldo
// a retirar já a inclui.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.34.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.34.0 · 06/10/2026
//
// v1.34.0 (06/10/2026, sessão 20261006-2320-catalogo-f4b, demanda 2923ff4d — fatia 4b; fichas F-C8/F-C9
// aprovadas pelo Nicola 06/10 23:16) — resultado e contabilidade são dois eixos da categoria:
// (1) Nova despesa: o caminho ganha os chips "Entra no resultado"/"Fora do resultado" (grupo_resultado
// da subcategoria) e "Contabilidade: sim/não"; na criação aparece "Entra na contabilidade", pré-marcado
// pelo padrão da categoria (lancamento_categorias.contabilidade_padrao) e gravado em incluir_contabilidade.
// Na edição o chip mostra o valor gravado (a troca continua pela ação da despesa, financeiro.contabilidade_ajustar).
// (2) Receita sem contrato: deixa de gravar a categoria 'outro' (que é de saída e caía fora da receita) —
// pede Categoria (nível 1 de entrada) → Subcategoria, com os mesmos chips e o mesmo "Entra na contabilidade".
// Ex.: Vendas › Venda de bem = fora do resultado (imobilizado vira caixa) e, por padrão, na contabilidade.
//
// Versão anterior: 1.33.0 · 04/10/2026
//
// v1.33.0 (04/10/2026, sessão 20261004-1245-financeiro, demanda f3e6cd27 — P4a,
// fichas A1–A6 aprovadas pelo Nicola 12:43) — conta no Financeiro (Premium):
// (1) chip de recorte "Conta: Todas ▾" no fim dos chips de Recebimentos e
// Saídas (UXR-13), só com a funcionalidade financeiro.contas.ver e mais de 1
// conta ativa visível; filtra a lista e os 4 totais
// (fn_financeiro_totalizadores_por_conta). (2) No sheet de cada recebimento e
// despesa, a linha "Conta: <nome>" mostra a conta e, com
// financeiro.contas.escolher, troca (fn_lancamento_definir_conta — a mesma
// função que o bot usa). (3) Nova/Editar despesa ganha o campo Conta quando
// há mais de 1 conta (padrão já escolhida). Sem Premium nada aparece e tudo
// segue na conta da empresa. Versão anterior: 1.32.0.
//
// v1.32.0 (demanda 2923ff4d, catálogo 2b-2 — plano aprovado pelo Nicola em 04/10/2026 12:40; sessão 20261004-1245-catalogo-2b2) —
// teste 2 reprovado ("lista com muita coisa misturada"): Nova/Editar despesa em dois níveis —
// Categoria (nível 1 de saída da árvore lancamento_categorias) → Subcategoria (folhas dela).
// Ao editar, os dois vêm posicionados a partir da folha gravada. Linha de chips mostra o
// caminho: Saída · ativo · categoria · subcategoria · valor. Sem nós de nível 1 no catálogo,
// volta à lista única da v1.31.0.
//
// v1.31.0 (demanda 2923ff4d, catálogo único — fatia 2, parte app; "de acordo" do Nicola 03/10/2026 23:42; sessão 20261004-0815-catalogo-f2) —
// categorias de despesa vêm do catálogo lancamento_categorias (nome, ícone, ordem e
// direção): lista do formulário de despesa (só saida/ambas), rótulo e ícone da lista de
// Saídas. Os mapas fixos ficam como reserva se o catálogo não carregar.
//
// v1.30.1 (04/10/2026, demanda cad6ec67 — correção dos testes da P2):
// (1) o card "Outras receitas" mostrava o título partido em duas colunas
// (título à esquerda, legenda à direita, quebrando em 2 linhas no celular);
// agora é só o título, numa linha. (2) A rotina "Fechamento do mês" era
// verificada 1x por sessão: ligar/desligar em Minha empresa não refletia no
// Financeiro sem recarregar a página. Agora reverifica a cada entrada na aba
// Financeiro (e quando a empresa muda), sem apagar o estado anterior antes
// da resposta (sem piscar). Também avança window.__rzFinRotinasEpoca para
// o fechamento.js reverificar a rotina fiscal no mesmo momento.
// Versão anterior: 1.30.0.
//
// v1.30.0 (04/10/2026, demanda cad6ec67 — P2 Ficha 5): as receitas sem
// contrato passaram a entrar nos 4 totais de Recebimentos
// (fn_financeiro_totalizadores soma os lançamentos de entrada); o card
// "Outras receitas" deixa de dizer "fora dos totais acima".
// Versão anterior: 1.29.0.
//
// v1.29.0 (03/10/2026, sessão 20261003-2345-financeiro, demanda 4a369778 —
// P1b da ESP_FINANCEIRO_CUSTOS_DISTRIBUICAO v2.3.0; "Siga em frente", Nicola 23:38):
//   · DISTRIBUIÇÃO (tab-socios) remodelada e com número do banco
//     (fn_apurar_distribuicao): chips Mês/Ano, 4 KPIs (cotas recebidas,
//     despesas, retirado, saldo a retirar), lista por sócio com saldo, ficha
//     do sócio (líquido apurado na ordem do demonstrativo, retiradas,
//     compartilhar resumo), "Lançar retirada" em .rz-f gravando em repasses
//     por pessoa_id, excluir com rzConfirmar. Paridade das cotas com o cálculo
//     antigo conferida (Rumo jul/2026, 4 sócios, centavo a centavo); o saldo
//     passa a descontar a cota das despesas do imóvel (antes não descontava).
//   · RECEITA AVULSA: "Adicionar recebimento" pergunta De um contrato | Sem
//     contrato; sem contrato grava lançamento de entrada; card "Outras
//     receitas" em Recebimentos (inclui licenças), fora dos 4 KPIs.
//   · ORIGEM DA SAÍDA: ⋮ da despesa mostra "Origem: <item>" e abre a ficha do
//     item de controle; sem ativo, a linha diz "da empresa".
//   · RF-05: multa/juros da baixa também em mensalidades.multa_encargos.
//   · RF-09: nome e categoria das regras de conciliação vêm de
//     conciliacao_regras (listas fixas NOME_REGRA_CONC/CATEGORIA_POR_REGRA_CONC saíram).
//   · "Ver comprovante" abre pelo adaptador (rzDev('abrirExterno')).
// Versão anterior: 1.28.0.
//
// v1.28.0 (03/10/2026, sessão 20261003-2250-financeiro, demanda 94245176 —
// ESP_FINANCEIRO_CUSTOS_DISTRIBUICAO v2.3.0 §5 P1a, decisões D24–D26 do
// Nicola) — Financeiro no padrão da DIRETRIZES_UX_RAIZ_2026 (UXR-10/12/25/30/41):
//   · topo: barra de busca + "+" (abrirBuscaFinanceiro / abrirLancarFinanceiro);
//   · segmento com 4 opções: Recebimentos · Saídas · Conciliação ·
//     Distribuição (tab-socios, gate repasses.ver com cadeado e motivo);
//   · a grade 3x2 (financeiroQuadrantesHtml) vira o card "Rotinas de <mês>"
//     (financeiroRotinasHtml): Fechar/Reabrir · Contador · Fiscal · Atrasados,
//     mesmos estados de antes; Importar e Adicionar foram para o "+";
//   · "Lançar" único no "+" (Importar extrato (IA) · Ler um documento (IA) ·
//     Adicionar recebimento · Adicionar saída; Reprocessar só em Conciliação);
//     abrirAcoesAdicionarFinanceiro/abrirAcoesImportarConciliacao continuam
//     existindo e abrem o mesmo Sheet;
//   · zero diálogo nativo: os 23 usos viram rzToast/rzConfirmar/rzAviso
//     (js/raiz-ui.js 1.0.0, D25); exclusões são confirmação destrutiva
//     (último item vermelho, REGRAS §6);
//   · Cobrar pelo WhatsApp sai por rzDev('whatsapp') (UXR-41), não mais
//     window.open direto;
//   · Dar baixa: validação que falha mantém o Sheet aberto (antes fechava).
// Sem objeto de banco. "Desfazer" nas ações destrutivas fica para a fatia
// que criar a operação inversa de cada uma (registrado na ENTREGA).
// Versão anterior: 1.27.3.
//
// v1.27.3 (02/10/2026, pedido do Nicola) — despesa da licença Raiz
// (origem_tipo='licenca') ganha "Ver comprovante" no ⋮ quando a empresa
// guardou o comprovante: procura no Cofre o documento vinculado ao pagamento
// (vínculo 'pagamento' = origem_id da despesa) e abre por link temporário.
// Versão anterior: 1.27.2.
//
// v1.27.2 (02/10/2026, achado do Nicola no teste da F11) — a lista de Saídas
// recarrega do banco toda vez que a aba abre, como os totais (que já vinham de
// fn_financeiro_totalizadores a cada abertura). Antes a lista só era carregada
// no login: uma despesa lançada depois (ex.: a licença confirmada no Gestão)
// entrava no total mas não aparecia na lista até recarregar o app.
// Versão anterior: 1.27.1.
//
// v1.27.1 (01/10/2026, pedido do Nicola no teste da F12) — o Pix copia e cola
// sai em uma 2ª mensagem, sozinho: no WhatsApp ele vinha quebrado em linhas
// com trechos virando link, e o locatário não conseguia copiar só o código.
// A 1ª mensagem leva a chave e avisa que o código vem em seguida; o Sheet fica
// aberto com o botão "Enviar o código Pix" (2º toque, mesma conversa).
// Junto (pedido do Nicola, 01/10 23:19): "Cobrar pelo WhatsApp" também no ⋮
// de cada mensalidade em atraso — antes só existia no cabeçalho do grupo,
// com a lista agrupada por Locatário (difícil de achar).
// Versão anterior: 1.27.0.
//
// v1.27.0 (01/10/2026, F12 — demanda 3a1a5ef5): "Cobrar pelo WhatsApp" abre
// antes um Sheet com a opção "Incluir o Pix da empresa" (marcada quando há
// chave cadastrada): a mensagem ganha a chave, o recebedor e o Pix copia e cola
// com o valor total (fn_pix_brcode_empresa — mesmo cálculo do QR da Raiz).
// Sem chave cadastrada, o Sheet avisa onde cadastrar (Minha empresa) e a
// mensagem sai como antes. Versão anterior: 1.26.0.
//
// v1.26.0 (30/09/2026 — frente licenca-financeiro, ficha F3 aprovada em
// 30/09): categoria de despesa `tecnologia_assinaturas` ("Tecnologia e
// assinaturas": domínio, licença de software, telecom) ganha rótulo, ícone
// e entra na lista de categorias do formulário de despesa. O banco já
// aceita a categoria (lancamentos_categoria_check) e os relatórios já a
// somam (só `repasse_socio` fica de fora).
//
// v1.25.0 (demandas fb6576c1 e 835aea49, entrega 2/3 do lote de 29): (1)
// "Modo: Manual" aparecia até pra comprovante que o bot conciliou sozinho
// via IA (regra_codigo null) — ganhou rótulo próprio "Automático
// (IA/WhatsApp)" (diferenciado por canal='bot', já gravado pela Edge
// Function whatsapp-webhook), tanto no menu de ações quanto no Resumo da
// conciliação. (2) A mesma linha pendente mostrava confiança diferente no
// sheet "Ver sugestão" (motor de regras, 0-100) e no sheet de Ações
// (fn_extrato_sugerir_*, 0-1): quando o candidato do topo é o mesmo destino
// que o motor já sugeriu, reaproveita o % e o texto do motor em vez de
// recalcular por outra conta. A parte de banco (texto "valor difere" mesmo
// quando os valores conferem, e formato americano do valor) foi corrigida
// em fn_conciliacao_avaliar (migration, regra R05 v2) — sem código aqui.
//
// v1.24.0 (demanda d92a6dfc, pedido do Nicola 24/09 18:50 + decisão 25/09
// "Restante de acordo. Pode implementar."): "Dar baixa" ganha 2 campos —
// Aluguel bruto e Taxa da administradora — ao lado do Líquido, com
// recálculo automático entre os 3 (recalcularValoresBaixaBruto); os
// valores vêm pré-preenchidos do que fn_gerar_mensalidades_competencia já
// calculou (mensalidades.valorBruto/valorTaxaAdm, mapeados agora em
// index.html). O antigo campo solto "Taxa da administradora (R$)" dos
// Extras (nunca ligado a nada — taxaAdmSugerida não existe mais no
// código atual, só sobrava em observação de recibo) saiu daqui: virou
// este campo estruturado. Recebimento pago ganha ⋮ "Ajustar valores"
// (abrirAjusteValoresMensalidade) — mesmos 3 campos + motivo obrigatório,
// via fn_mensalidade_valores_ajustar (migration_valor_bruto_liquido_v1);
// some com a competência fechada, igual "Estornar". O extrato/conciliação
// não muda: líquido sempre do banco, sem bater vai pra pendente (isso já
// não passava por "Dar baixa" manual).
//
// v1.23.0 (frente fiscal, Fase 6 — demanda 976fcbf6; itens adiados da
// Fase 5): (1) o botão Fiscal mostra as notas do mês — "N nota(s) a
// preparar" quando há recebimento pago sem nota (window.RZ_FIN_FISCAL.notas,
// publicado por fechamento.js v1.7.0); sem nota pendente, continua com as
// pendências de cadastro ou "Pronto para NFS-e". (2) ⋮ do recebimento pago
// ganha "Nota fiscal", com o status fiscal dele no subtítulo
// (window.RZ_FIN_FISCAL_REC); abre a tela Fiscal da competência já nas ações
// daquele recebimento (window.abrirFiscalCompetencia, index.html v1.255.0).
// A linha da lista não ganhou etiqueta nova (achado da rodada 10: "muito
// texto na frente da data") — o status fica no ⋮.
//
// v1.22.0 (frente fiscal, Fase 5 — demanda 976fcbf6): o botão Fiscal abre a
// tela "Fiscal da competência" (window.abrirFiscalCompetencia, index.html
// v1.254.0; tela em js/fiscal.js v1.1.0), no mês em que o Financeiro está.
// Antes abria direto o checklist de cadastro, que agora é o segmento
// "Cadastro" da tela nova. Rotina fiscal desligada: continua levando a
// Empresa › Rotinas. Status do botão sem mudança (pendências de cadastro).
//
// v1.21.0 (demanda 3cc64651, pedido explícito do Nicola 23/09/2026: "o
// botao extrato generalize para importar documento mas deixa a palavra
// extrato. o fechar competencia, tente usar uma palavra so ou nao cortar o
// texto. Mude o titulo da aba fechamento para conciliacao"): botão
// "Importar" (explicação "Extrato ou outro documento") abre menu com
// Importar extrato / Importar documento (upload com IA,
// abrirUploadDocumentoNoApp) / Reprocessar; botão Fechar/Reabrir com
// título de uma palavra; chip do seletor "Fechamento" → "Conciliação".
//
// v1.20.0 (demanda 7bdcb8d4, pedido explícito do Nicola 23/09/2026 com
// prints): topo do Financeiro reorganizado (index.html v1.249.0) e os
// botões de função passaram de 4 pra 6 — Extrato · Adicionar · Fechar/
// Abrir competência · Contador · Fiscal (saiu do ⋮ do card de competência,
// que deixou de existir) · Atrasados (tela que já existia, abrirTelaAtrasados).
// Os botões sinalizam o status da competência pela cor do ícone e ficam
// indisponíveis (.rz-off, toque explica) quando a ação não cabe — ex.:
// Adicionar com a competência fechada. financeiroQuadrantesHtml() passou a
// desenhar os 6 a partir do estado que js/fechamento.js v1.5.0 publica em
// window.RZ_FIN_FECHAMENTO/RZ_FIN_FISCAL; novas: financeiroRedesenharQuadrantes()
// (chamada por fechamento.js), financeiroRenderCadeadoCompetencia() (cadeado
// ao lado do mês quando fechada), financeiroIrParaRotinas() (Fiscal desligado).
//
// v1.19.0 (demanda 0e40951a, complemento — pedido explícito do Nicola,
// 22/09/2026, em resposta à pergunta feita na entrega anterior sobre o
// quadrante "Adicionar" não ter ação real em Recebimentos/Fechamento):
// NOVA funcionalidade — criar recebimento avulso, decisão anterior
// registrada na v1.6.5 ("não existe criar recebimento avulso") revertida
// a pedido explícito. abrirNovoRecebimento(contratoIdPreSelecionado) abre
// um form (abrirSheetForm, mesmo padrão de rzAbrirBaixaMensalidade) com
// contrato (seletor, quando não vem pré-selecionado)/competência/valor e
// um segmentado "A receber"/"Já recebido" (nrecAlternarSituacao) — "Já
// recebido" grava status='pago'+data_pgto/banco num único INSERT (a
// baixa já sai finalizada, pedido explícito "se for recebido entrar com
// a baixa finalizada"); "A receber" grava status='pendente' (pedido
// explícito "se for em aberto, inclui-lo no a receber" — mesmo bucket
// que qualquer mensalidade pendente, sem tratamento especial). Emite
// emitirEscrita('mensalidade', ...) como qualquer outra escrita deste
// arquivo (Fase 1 do wrapper). 2 pontos de entrada, pedido explícito
// ("adicione esta possibilidade tb no card financeiro do contrato"):
//   · financeiroQuadrantesHtml() — "Adicionar" DEIXOU de ser contextual
//     por aba: abre abrirAcoesAdicionarFinanceiro() (menu novo, 2 ações —
//     Novo recebimento / Nova despesa), mesmo quadrante nas 3 abas.
//   · js/contratos.js v1.20.0 — abrirAcoesCobrancasContrato() (⋮ do card
//     "Financeiro" da Ficha do contrato): nova ação "Adicionar
//     recebimento", chama abrirNovoRecebimento(contratoId) já com o
//     contrato certo (sem seletor) — ver changelog de lá pro listener
//     'mensalidade' novo (reabre a Ficha sozinha, sem F5, quando o
//     recebimento nasce de fora, ex.: pelo quadrante Adicionar).
// DUPLICATA: replica no cliente a MESMA checagem que
// fn_gerar_mensalidades_competencia já faz no banco (não deixa 2
// mensalidades pro mesmo contrato/competência) — não é constraint de
// banco (conferido: mensalidades não tem UNIQUE nenhum além da PK), só
// aviso preventivo antes de gravar.
//
// v1.18.0 (demanda 0e40951a — redesenho do Financeiro, pedido explícito do
// Nicola: "Reorganizar os botoes... colocar a esquerda o botão e uma
// explicação da funcao na frente. Colocar 2 botoes a direita e dois a
// esquerda como se fosse 4 quadrantes") — financeiroQuadrantesHtml() nova:
// grid 2x2 (Extrato/Adicionar/Fechar-Reabrir/Contador) substitui a fileira
// de ícones soltos que existia nos 3 cabeçalhos (Recebimentos/Saídas/
// Fechamento). "Adicionar" é contextual — só Saídas tem criação manual de
// verdade (Recebimentos nasce do contrato, decisão já registrada na
// v1.6.5; Fechamento é conciliação, não criação) — as outras 2 orientam
// pra onde a coisa nasce de verdade em vez de simular uma ação que não
// existe. Texto da explicação QUEBRA linha de propósito (era a causa do
// achado "mensagens saindo da tela" — .rz-fin-quad, index.html v1.245.0,
// usa white-space:normal, nunca nowrap/ellipsis). O 3º quadrante
// (Fechar/Reabrir, com o ícone de cadeado corrigido) é preenchido por
// js/fechamento.js v1.4.0 — ver changelog de lá. Card de competência
// (index.html) perdeu a tag "Fiscal" e a mensagem aberta/fechada por
// pedido explícito — checklist fiscal voltou pro ⋮ (fechamentoAbrirAcoes).
//
// v1.17.0 (22/09/2026 — Fase 1 do wrapper de escrita, rollout Financeiro —
// pedido do Nicola 22/09/2026, ver js/raiz-eventos.js v1.0.0 e o piloto em
// cofre-ativos.js v1.59.0/index.html v1.239.0): financeiro.js passa a
// chamar emitirEscrita() logo depois de CADA escrita real confirmada no
// banco, pra módulos de fora (Visão Geral, Resultados, Contratos, etc.)
// saberem que algo mudou sem precisar conhecer este arquivo:
//   · entidade 'despesa' (tabela lancamentos, direcao='saida'):
//     salvarDespesa (criar/editar), confirmarPagamentoDespesa, estornar
//     PagamentoDespesa, excluirDespesa, alternarIncluirContabilidade
//     (ramo tipo!=='mensalidade').
//   · entidade 'mensalidade' (tabela mensalidades): liquidarMensalidade,
//     estornarMensalidade, excluirLancamentoMensal, alternarIncluirContabi
//     lidade (ramo tipo==='mensalidade').
//   · entidade 'conciliacao' (extrato_fingerprints + o que cada confirmação
//     grava do outro lado): conciliarTransacoes (import em lote),
//     confirmarVincularConciliacaoRecebimento, confirmarVincularConciliacao
//     Saida, confirmarCriarSaidaConciliacao, confirmarNaoControlarConcilia
//     cao, confirmarEstornarConciliacaoSaida, criarRepasseDireto (marcar
//     como repasse). confirmarSugestaoConciliacao e confirmarMarcarComoRe
//     passe são só despachantes (delegam pra uma destas) — não emitem elas
//     mesmas, pra não duplicar o evento.
//   · entidade 'recibo': salvarObservacaoRecibo.
//   · gerarProximasCompetencias (só monta rótulos MM/AAAA pro <select>, não
//     escreve nada) e atualizarCamposTipoConciliacao (só mostra/esconde
//     campos condicionais do modal Buscar) CONFERIDAS e deixadas de fora —
//     não são escrita de entidade nenhuma.
//   · Listener próprio (aoEscrever, guard window.__rzListenerEscritaFinan
//     ceiroLigado) registrado dentro de montarAbaFinanceiro() — 1x por
//     boot, redesenha só a aba do Financeiro que estiver ativa agora
//     quando qualquer uma das 4 entidades acima for escrita (inclusive por
//     este próprio módulo — redundante com os renders diretos que cada
//     função já faz, mas inofensivo, e cobre o caso de outro módulo vir a
//     escrever nelas no futuro).
//   · AUDITORIA (bug do tipo achado em cofre-ativos.js v1.61.0 — objeto
//     local editado só sobrevive até o próximo recarregamento assíncrono
//     terminar): verificado em TODAS as funções de escrita deste arquivo —
//     nenhuma reabre uma tela reaproveitando a mesma referência de objeto
//     sem antes esperar (await) a atualização, local (mutação direta antes
//     do fetch, ex. liquidarMensalidade/estornarMensalidade/salvarObserva
//     caoRecibo) ou remota (reload completo do array, ex. salvarDespesa/
//     confirmarPagamentoDespesa/excluirLancamentoMensal). Nenhum fix desse
//     tipo foi necessário neste arquivo.
//   · Zero mudança de lógica de negócio, RPC, payload ou texto de tela —
//     só a chamada nova de emitirEscrita() e o import do módulo.
//
// v1.16.0 (22/09/2026) — resetarFinanceiroParaAbaInicial() nova (demanda
// 60284322, "navegação por rodapé sempre reseta a aba"): financeiroCompetencia
// Atual (module-scoped, ver declaração abaixo) ficava preso no mês pra onde
// a pessoa tinha navegado (‹ Mês/Ano ›) — voltar pro Financeiro pelo rodapé
// depois de visitar outra aba continuava mostrando esse mês, não o mês
// corrente. Chamada por index.html (irParaAbaRodape) antes de
// switchTab('tab-mensal'); só zera o estado — quem redesenha é o gancho que
// o próprio switchTab já dispara (montarAbaFinanceiro).
//
// v1.15.0 (21/09/2026) — 2 correções (QUA-01, achadas revisando o v1.14.0
// nesta mesma entrega, antes de qualquer uso real):
//   · financeiroRenderCabecalho chamava fechamentoAtualizarCard() só pra
//     aba==='conciliacao' — mas o botão dedicado de Fechar/Abrir (cadeado,
//     REGRAS §11.1) vive nos 3 chips (Recebimentos · Saídas · Fechamento).
//     Flipar o mês (ou abrir o app) em Recebimentos/Saídas deixava esse
//     botão com o estado do mês errado (ou vazio) até o usuário visitar
//     Fechamento ao menos 1x na sessão. Agora chama nas 3 abas sempre —
//     fechamentoAtualizarCard já redesenha os 3 botões de uma vez
//     (FECHAMENTO_IDS_BOTAO em fechamento.js), então não duplica nada.
//   · rzAcoesMensalidade/rzAcoesDespesa (⋮ de um item "Pago"/"realizado")
//     continuavam oferecendo Estornar e "Não incluir na contabilidade"
//     mesmo com a competência fechada — o trigger de banco
//     (fn_trg_bloquear_edicao_competencia_fechada) já barrava a gravação,
//     mas só depois do toque, com um erro cru. Agora as duas ações somem do
//     menu quando window.RZ_FIN_COMPETENCIA_FECHADA (ponte de
//     fechamento.js) é true — sobra só Recibo/Ver detalhe e Resumo da
//     conciliação (leitura), exatamente o "permitir apenas geração de
//     recibo e ver detalhes, nunca alterar" pedido pra competência fechada
//     (REGRAS §11.1).
//
// v1.14.0 (Entrega F.3 redesenho + F.4, pedido explícito do Nicola — ver
// changelog completo no header do index.html, Beta v1.237.0) — resumo do
// que mudou aqui:
//   - financeiroChipsNivelHtml/financeiroRedesenharChipsNivel: .rz-chips
//     virou .rz-seg (mesmo componente da Visão Geral); CORRIGIDO (QUA-01)
//     bug real no contador da badge de Fechamento (comparava `x.status`,
//     campo que não existe em extrato_fingerprints — sempre 0).
//   - financeiroMudarCompetencia: Conciliação passa a recarregar a LISTA
//     no flip de mês (montarAbaFinanceiro), não só o card — reverte a
//     decisão da F.1/F.2 (comentário antigo removido).
//   - carregarConciliacaoUnificada: escopo de mês (igual
//     fn_financeiro_totalizador_fechamento) + só pendente/não controlado,
//     direto na query — troca a busca de "últimos 200 lançamentos de
//     qualquer mês".
//   - renderConciliacaoUnificada: reescrita — sem segmento/chip de tela
//     (só sobrou o <select> "Tipo" do modal Buscar), sem agrupamento por
//     competência (1 mês só), sem hero (conc-hero-*, saiu do HTML — quem
//     resume agora são os 4 KPIs do chip Fechamento, js/fechamento.js).
//     filtrarConciliacaoChip() e alternarGrupoConciliacao() removidas
//     (dead code — telas que alimentavam saíram do HTML).
//   - renderMensalidades/renderSaidas: linha "Pago"/"realizado" ganha
//     rótulo curto de origem (Manual/Extrato) + aviso "Fora da
//     contabilidade" quando incluirContabilidade===false.
//   - rzAcoesMensalidade/rzAcoesDespesa: novo item de ⋮ "Não incluir na
//     contabilidade" / "Incluir na contabilidade", codigo
//     financeiro.contabilidade_ajustar (ACE-03) — chama a nova
//     alternarIncluirContabilidade() (RPC fn_financeiro_incluir_contabilidade).
//
// v1.13.0 (Entrega F.3 — achado do Nicola, 21/09/2026: "uma vez que tem o
// chip do mês no topo, não precisa mais ter os agrupamentos e filtros por
// competência") — Recebimentos e Saídas PERDEM o agrupamento colapsável
// por mês e o filtro de competência próprio (o <select> escondido de
// "Buscar"): a lista passa a mostrar só a competência do card do topo
// (financeiroCompetenciaAtual/window.RZ_FIN_COMPETENCIA), flat, sem
// grupos. Reverte a decisão registrada em v1.11.0 (ver nota grande antes
// de financeiroCompetenciaAtual) de manter os dois independentes — aquela
// cautela era pro caso de um mês futuro/vazio sumir da lista ao trocar o
// <select>; agora não tem mais <select>, o card manda sozinho, e mês vazio
// mostra a lista vazia mesmo (mesmo comportamento que os KPIs já tinham).
// Removidos: men-/saidas-filtro-competencia (index.html), popularFiltrosMensal/
// Saidas pararam de popular esse select, gruposMensalAbertos/
// gruposSaidasAbertos e alternarGrupoMensal/Saidas (dead code). Atrasados
// (tab-inadimplencia) e Fechamento/Conciliação (tab-conciliacao) NÃO
// mudam — o primeiro tem segmento próprio, o segundo continua
// deliberadamente independente do card (decisão da F.1, ainda válida:
// conciliação precisa ver vários meses de uma vez).
//
// v1.12.0 (Entrega F.2 — PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL
// v2.0.0, REGRAS_EXPERIENCIA_RAIZ v3.19.0 §11.1) — "Fechamento da
// competência": o chip Fechamento (tab-conciliacao) ganha o MESMO card de
// competência de Recebimentos/Saídas (agora com ⋮, abre Sheet de ações
// Fechar/Reabrir — js/fechamento.js, módulo novo e isolado, mesmo padrão
// de ponte global dos demais). financeiro.js não ganhou lógica de
// fechamento nenhuma — só passou a (1) espelhar
// financeiroCompetenciaAtual em window.RZ_FIN_COMPETENCIA (module isolado
// não importa module isolado; fechamento.js lê essa variável pra saber
// "qual mês" sem duplicar estado), (2) reagir ao flip de competência
// também quando tab-conciliacao está ativa (financeiroMudarCompetencia),
// e (3) chamar a ponte fechamentoAtualizarCard() de dentro de
// financeiroRenderCabecalho('conciliacao'). REGRAS §11.1: card de
// competência (F.1) + Sheet de ações (§2) — zero CSS/superfície nova.
//
// v1.11.0 (Entrega F.1 — PLANO_IMPLEMENTACAO_RESULTADOS_MERCADO_FISCAL
// v2.0.0, REGRAS_EXPERIENCIA_RAIZ v3.18.0 §11) — "Totalizadores e
// reordenação do Financeiro (preservando chips e listas)": card de
// competência (‹ Mês/Ano ›) sozinho no topo de Recebimentos/Saídas
// (financeiroMudarCompetencia); .rz-seg (Recebimentos/Saídas/Conciliação)
// virou .rz-chips (Recebimentos/Saídas/Fechamento — só chip representa
// "bloqueado com motivo", segmento não; chip Fechamento fica .rz-off com
// motivo quando a rotina fechamento_mensal está desligada, leva a
// Empresa › Rotinas — financeiroVerificarRotinaFechamento/
// rzTocarChipFechamentoDesligado, mesmo destino de rzAbrirDestinoAlerta
// case 'empresa/rotinas'); os 4 KPIs de cada aba passaram a vir de
// fn_financeiro_totalizadores (migration fechamento_totalizadores_v1),
// nunca mais de soma no cliente (financeiroAtualizarKpis) — fecha parte
// da demanda a247bddf. Ver a nota grande logo depois de montarAbaFinanceiro
// pra a decisão de manter a competência do card INDEPENDENTE do filtro de
// competência da lista (men-filtro-competencia/saidas-filtro-competencia),
// e por quê. Nenhuma coluna/campo de linha das 3 listas mudou; os chips
// internos de status (filtrarMensalPorChip/filtrarSaidasPorChip/
// #conc-uni-chips) continuam exatamente como estavam (ajuste explícito do
// Nicola, 20/09/2026).
//
// v1.10.1 — CORRIGIDO (QUA-01, achado buscando o mesmo padrão do bug da
// demanda ac549b98 em contratos.js): as 2 sugestões de vínculo do sheet de
// conciliação de extrato (recebimento e saída) mostravam o valor com
// `Number(c.valor).toFixed(2)` — formato americano (ponto decimal, sem
// separador de milhar), ex. "R$ 1234.50" em vez de "R$ 1.234,50". Trocado
// por fmtBR(c.valor), já usado em todo o resto deste arquivo para o mesmo
// fim (ver comentário da própria fmtBR, linha ~6527 do index.html). Nenhuma
// mudança de lógica de negócio ou de RPC.
//
// v1.9.0 — pedido explícito do Nicola ("em cada linha de item deve
// apresentar a data do item"): a data JÁ estava sendo montada tanto em
// Recebimentos (v1.8.0) quanto em Saídas (bem mais antiga) — a causa real
// não era ausência de data, era ORDEM: as duas linhas concatenavam a data
// por ÚLTIMO depois de imóvel/categoria/parte/ativo, e `.rz-row .rz-tx
// span` trunca em 1 linha só (white-space:nowrap + ellipsis, ver DESIGN_
// SYSTEM §rz-row) — em qualquer linha um pouco mais cheia (nome de
// empreendimento longo, várias partes) a data virava a parte cortada pelo
// "...". Reordenado nas 3 linhas (Recebimentos pago/a vencer, Saídas): a
// data agora vem logo depois do dado principal (categoria/verbo de
// vencimento), antes do que pode crescer sem limite (endereço do imóvel,
// nome da parte, do ativo) — praticamente garantido de sempre caber.
//
// v1.8.0 — pedido explícito do Nicola: aba Financeiro › Recebimentos, cada
// mensalidade não paga só dizia "vence dia 15" (dia do mês, sem mês/ano —
// ambíguo fora do agrupamento por competência). Passou a mostrar a data
// completa (men.dataPgto, mesmo campo que mensalidadeEmAtraso() já usa
// como referência de vencimento até a mensalidade ser paga), com o verbo
// certo pro caso ("venceu em"/"vence em"); "vence dia N" continua como
// fallback só pra quando essa data ainda não existe no registro.
//
// v1.7.2 — pedido do Nicola após validar a extensão de saída no bot:
//   - Novo modal "Resumo da conciliação" (abrirResumoConciliacao /
//     abrirResumoConciliacaoPorDestino) — data/hora, origem (extrato vs
//     comprovante avulso), modo (automático+regra ou manual) e canal
//     (app ou bot, só quando manual) — plugado nos 4 lugares onde um item
//     conciliado aparece: Conciliação (conciliado e não controlado),
//     Recebimentos (mensalidade paga vinda de conciliação) e Saídas
//     (despesa paga vinda de conciliação).
//   - Correção real achada no caminho: confirmação MANUAL de entrada
//     (app ou bot) sempre aparecia como "Automático · Aluguel do
//     locatário" na lista — bug pré-existente num trigger de espelho do
//     banco (corrigido à parte), não algo desta versão introduziu.
//   - Menu de 3 pontinhos de item conciliado na aba Conciliação ganhou
//     "Recibo" direto (antes só via "Ver detalhe") e "Desfazer" virou
//     "Estornar", mesmo rótulo das outras abas.
//   - Totalizador (hero) da aba Conciliação agora reage aos chips de
//     status (Todos/Pendentes/Conciliados/Não controlado), igual
//     Recebimentos e Saídas sempre fizeram — era a exceção, não o padrão.
//
// v1.7.1 — pedido do Nicola ("não quero evoluir o sistema e ficar deixando
// código morto espalhado"): pendencias_extrato foi DROPADA de verdade no
// banco (não só parou de ser usada) — limpeza de tudo que ainda tocava
// nela aqui:
//   - chavesJaPendentes (lia o array pendenciasExtrato) e a checagem de
//     cls.classificacao === 'pendencia_ja_existe' (classificação que a RPC
//     compartilhada parou de devolver, mesma limpeza do lado do banco)
//     removidas do loop de importação — bug real corrigido junto:
//     qtdJaPendentes ficou órfã (nunca mais incrementada) e ainda era lida
//     na mensagem final — ReferenceError na próxima importação se não
//     tivesse sido pega agora.
//   - Bloco que resolvia "pendência antiga" (pendenciaAntiga, achava no
//     array pendenciasExtrato) removido — não existe mais tabela separada
//     pra fechar, extrato_fingerprints já reflete sozinho.
//   - idsPendenciasAlteradas e a rota 'pendenciasExtrato' em rotasTocadas/
//     saveAll removidas.
//
// v1.7.0 — 5ª leva de achados do Nicola + auditoria contra o design system:
//   - Resumo de competência em Recebimentos padronizado: sempre "valor · N
//     itens", em qualquer chip (inclusive "Todos") e qualquer competência.
//     Antes "Todos" mostrava a repartição por status (N pago/N atraso/N a
//     vencer), destoando do resto.
//   - Alerta "lançamentos futuros não entram aqui" removido de Atrasados
//     (avencerQtd/avencerValor continuam calculados, só não exibidos).
//   - Ícone de Recebimentos (e de Atrasados) virou fixo por tipo (seta de
//     entrada), não varia mais por status — status já está na tag, não
//     precisa repetir mudando a forma do ícone. Cor ainda muda (rz-bad).
//   - linhaConciliacaoUniHtml() reescrita inteira: usava divs com estilo
//     próprio (bg colorido no ícone, badge de status sem bolinha, grupo
//     sem fundo branco) — agora usa as classes canônicas do catálogo
//     (.rz-row/.rz-ic/.rz-tx/.rz-rt/.rz-chev) e renderStatus() (única
//     função que decide cor de status, REGRAS §10 — é dali que vem a
//     bolinha antes do texto, via .rz-st::before, que a Conciliação nunca
//     tinha porque nunca chamava essa função). Grupo expandido passou a
//     usar .rz-card.rz-list, mesmo fundo branco de Recebimentos/Saídas.
//   - Auditoria mecânica: rodei verificar_gramatica.py contra os arquivos
//     atuais (não só comparação visual). Achou e corrigiu 2 regressões
//     reais: emoji 🤖 numa mensagem de importação (trocado por ⚙️ — REGRAS
//     §16, robô é sempre ícone Lucide, nunca emoji) e um badge de
//     confiança usando var(--brass-deep) fora de uma classe .rz-* (uso
//     decorativo do dourado, exclusivo de IA) — trocado pela classe
//     própria .rz-ia-tag, que já existia no catálogo. hex_solto_style
//     ficou em 36 contra baseline 34, mas todo concentrado no formulário
//     legado de despesa (montarPopupDespesa), que já tinha 37 no arquivo
//     original antes desta sessão — não é regressão introduzida agora,
//     baseline parece só estar um pouco desatualizada; não mexido (seria
//     refactor grande, fora do escopo desta entrega).
//
// v1.6.9 — 4ª leva de achados do Nicola:
//   - Regra de conciliação: sheet de modo agora mostra a descrição
//     completa da regra (abrirEscolherModoRegra ganhou 3º parâmetro).
//   - Menu (⋮) unificado nas 3 abas: Conciliação tinha botões inline
//     (Confirmar/Outra saída) e um ícone avulso de Desfazer — viraram
//     opções do mesmo menu que abre ao tocar a linha
//     (abrirAcoesConciliacaoLinha, ramo "conciliado" reescrito: Ver
//     detalhe + Desfazer em vez de pular direto pra tela nativa).
//     Saídas ganhou o mesmo padrão (rzAcoesDespesa, novo — registrada na
//     ponte, achado no próprio fechamento desta leva: tinha ficado de
//     fora e o onclick teria falhado em produção).
//   - Ícone por categoria em Saídas (ICONE_POR_CATEGORIA_SAIDA) + descrição
//     limpa (limparRotuloConciliacao reaproveitada da Conciliação).
//   - "Marcar como repasse" agora identifica o sócio (automático pelo nome
//     do pagador, ou pergunta) e usa o mecanismo de repasse de verdade —
//     antes criava uma despesa genérica sem dono (confirmarMarcarComoRepasse
//     + criarRepasseDireto, novas).
//   - Bug real: formulário de despesa não lia valor/vencimento de
//     `sugestoes` — "Nova despesa"/"Outra despesa" vindo da Conciliação
//     abria com esses campos vazios mesmo passando os dados. Corrigido nos
//     3 pontos (o formulário em si + as 2 chamadas) — competência também
//     ajustada pra seguir o vencimento pré-preenchido, não mais o mês
//     corrente do calendário.
//
// v1.6.8 — 3ª leva de achados do Nicola testando no celular:
//   - Bug real: seletor de imóvel (abrirSeletorImovel, usado em 5 telas)
//     tinha o MESMO z-index do sheet "Buscar/Filtrar" de onde é aberto —
//     como vem antes no DOM, sempre ficava atrás. z-index subido (85).
//   - Ativo/Fornecedor "sem valores" em Saídas — conferido, não é bug: das
//     13 despesas da Rumo, 0 têm ativo vinculado e só 1 tem fornecedor
//     (campos opcionais no formulário, ninguém preencheu ainda).
//   - Lista de Conciliação padronizada com Recebimentos/Saídas: card branco
//     removido, título solto removido, chips de status neutros (.rz-chip
//     sem cor própria por chip, igual Partes/Recebimentos/Saídas).
//   - Botão Importar virou redondo (.rz-ico-btn, mesma posição de
//     Localizar); lupa nova ao lado — filtra texto livre + campos
//     condicionais por direção (entrada usa os de Recebimentos, saída os
//     de Saídas). Hero e agrupador atualizam com o filtro; agrupador passa
//     a mostrar "Entrada R$X (N itens) · Saída R$Y (M itens)".
//   - Atrasados (tab-inadimplencia) padronizada: hero verde no lugar das 2
//     caixas vermelha/âmbar, chip solto removido, "< Voltar" condicional
//     novo, agrupamentos viraram cortinas colapsáveis de verdade
//     (alternarGrupoInadimplencia — antes era texto fixo sempre aberto).
//     Caminho de entrada (toque em "Em atraso" no hero de Recebimentos)
//     ganhou seta de link e agora mostra o Voltar (abrirTelaAtrasados).
//
// v1.6.7 — 2ª leva da bateria grande de achados do Nicola (fecha os 9 itens
// que tinham ficado pendentes na 1ª leva):
//   - DARF/tributo: sugestão de categoria "tributo" agora abre o formulário
//     de despesa pré-preenchido em vez de criar direto — o texto do banco
//     não carrega qual tributo específico (IRPJ/CSLL/PIS/COFINS...), só a
//     guia teria isso. Outras categorias continuam criando direto.
//   - Saídas: lista sem ordenação estável dentro do grupo — "saía da
//     ordem" a cada recarregamento depois de dar baixa. Ordenado por
//     vencimento (Recebimentos já fazia isso, só Saídas que faltava).
//   - Chips de status (Todos/Pagos/A vencer/Em atraso ou Atrasadas) em
//     Recebimentos E Saídas — mesmo padrão .rz-chip de Partes/Conciliação.
//     Resumo da competência passa a mostrar "valor · N itens" quando um
//     chip específico está ativo (Recebimentos) ou sempre (Saídas, que já
//     não tinha contagem nenhuma antes).
//   - Saídas: resumo do topo virou geral (soma tudo que bate com os
//     filtros ativos), não mais travado no mês corrente do calendário —
//     mesmo padrão de Recebimentos agora.
//   - Conciliação: hero verde (.rz-kpi.rz-hero) no lugar do texto pequeno
//     "X de Y"; Importar + Reprocessar viraram 1 botão só com menu.
//   - "Apagar lançamentos em atraso" — já saiu na 1ª leva.
//   - Avaliado (não mudou código): tab-inadimplencia continua fazendo
//     sentido mesmo com os chips novos — ela agrupa por locatário (não só
//     competência) e tem "Cobrar pelo WhatsApp" com todas as competências
//     em atraso somadas, que os chips não replicam.
//
// v1.6.6 — 1ª leva de uma bateria grande de achados do Nicola (12 itens —
// ver changelog completo em index.html 1.178.8, esta versão cobre os que
// tocam financeiro.js):
//   - Despesa já conciliada abrindo "Nova despesa" em vez do detalhe com
//     Estornar: `lancamentos` nunca era recarregado depois de vincular/criar
//     saída pela Conciliação — a busca por id falhava. Corrigido nas 2
//     funções (confirmarVincularConciliacaoSaida, confirmarCriarSaidaConciliacao).
//   - "Apagar lançamentos em atraso do mês" removida do menu da competência
//     (rzAcoesGrupoMensal + apagarInadimplentesDoGrupo) — era a única opção
//     do menu, então o ⋮ do grupo saiu junto.
//
// v1.6.5 — 6 achados do Nicola, padronização Recebimentos/Saídas/Conciliação:
//   - "+" de Recebimentos removido — abria Importar/Reprocessar/Painel de
//     conciliação, tudo redundante com a aba própria; rzAcoesRecebimentos()
//     removida.
//   - Resumo do topo padronizado: Recebimentos e Saídas usam agora a MESMA
//     classe .rz-kpi.rz-hero do catálogo (antes cada um tinha desenho
//     próprio — Recebimentos com 3 caixas .rz-kpi soltas, Saídas com um
//     card customizado cor --sprout). Virou HTML estático em ambas as
//     abas, preenchido por id — igual ao padrão que só Saídas já usava.
//   - Chip "Atrasados" solto abaixo do segmento tirado de Recebimentos e
//     Saídas (Conciliação já não tinha mais). "Em atraso" de Recebimentos
//     e "Atrasado" de Saídas viraram parte do hero, tocáveis: Recebimentos
//     navega pra tab-inadimplencia (mesmo destino de sempre); Saídas
//     filtra a própria lista (filtrarSaidasPorStatus, novo — não existe
//     inadimplência de saída como tela própria).
//   - Conciliação ganha agrupamento por competência (mesmo padrão de
//     Recebimentos: cabeçalho colapsável, contagem de pendentes por mês).
//     Template de linha extraído pra linhaConciliacaoUniHtml() (reusado
//     por grupo, antes só existia inline).
//   - Grupo 100% futuro (só "a vencer", nada pago/atrasado ainda) em
//     Recebimentos ganha opacidade reduzida no cabeçalho — antes a única
//     diferença pro grupo com algo pra agir era o ⋮ sumir, sutil demais.
//
// v1.6.4 — mais achados do Nicola testando no celular (Conciliação):
//   - fn_extrato_vincular_recebimento tinha 2 overloads no banco (a de 5
//     parâmetros, que o app chama, e uma de 9 com p_multa/p_taxa/p_iptu/
//     p_condominio — órfã, de sessão anterior, ninguém chamava) — Postgres
//     não conseguia escolher, "Confirmar" quebrava com erro real. Overload
//     de 9 removida (banco).
//   - limparRotuloConciliacao() estendida: sem " - " ainda sobrava "PIX
//     TRANSF"/"TED" e a referência numérica do banco antes do nome ("TED
//     033.0944.HWN ENGENHARIA LTDA" virava só isso agora vira "HWN
//     ENGENHARIA LTDA").
//   - Chip "Automáticas" removido — redundante com "Conciliados" (acordo
//     com o Nicola: o selo por linha + Desfazer já aparecem lá, sem
//     precisar de filtro à parte).
//   - ACHADO GRAVE, no banco, fora do escopo desta versão do arquivo: ~15
//     fingerprints duplicados por variação de grafia da IA em
//     reimportações sobrepostas (mesmo TED/PIX extraído com texto
//     ligeiramente diferente a cada vez) — limpos os casos seguros (sem
//     conflito de conciliação). 11 grupos ficaram de fora da limpeza
//     automática por terem 2 mensalidades conciliadas com destinos
//     diferentes (risco de 1 pagamento real ter marcado 2 competências
//     como pagas) — aguardando decisão do Nicola, não é código.
//
// v1.6.3 — 5 achados do Nicola testando no celular (Conciliação):
//   - Título das linhas limpo: limparRotuloConciliacao() tira o prefixo
//     redundante que o banco grava junto ("SAÍDA BOLETO PAGO CONDOMINIO -
//     CONDOMINIO EDIFICIO..." → "CONDOMINIO EDIFICIO..."). Padrão real do
//     extrato Itaú: o trecho depois do ÚLTIMO " - " é o nome completo do
//     favorecido/pagador — o resto é histórico do banco, sem valor de
//     identificação. Tipo (boleto/PIX/TED) não aparece à parte, por
//     decisão dele ("ou não trazer").
//   - "Voltar" de um recebimento já conciliado, aberto a partir da
//     Conciliação, caía sempre em Recebimentos — a função só conhecia 2
//     origens (ficha de imóvel ou padrão). 3ª origem adicionada.
//   - Legenda dos status (explicarStatusConciliacao) — "i" ao lado do
//     título, pedido explícito ("o que significa pendente?").
//   - Barra de rolagem dos chips escondida (index.html).
//   - Botões Importar/Reprocessar viraram .rz-ico-btn do catálogo;
//     Importar ganhou o selo IA (mesma distinção que o sheet "Ações" já
//     fazia — Importar é tipo:'ia', Reprocessar não).
//
// v1.6.2 — pedido do Nicola: migração + remoção total do painel de
// Pendências legado (v1.6.1 tinha deixado de pé por decisão consciente —
// tinha ~30 pendências reais da Rumo, R$ 127 mil). Migração conferida no
// banco antes de remover: as 30 já tinham fingerprint correspondente em
// extrato_fingerprints (nenhuma perdida); 2 estavam com o status antigo
// dessincronizado do real (já resolvidas por baixo — rendimento, R01 — mas
// a pendência legada tinha ficado travada em "Pendente"), corrigidas no
// banco; as outras 28 seguem 'pendente', já visíveis/acionáveis na
// Conciliação nova. Removidos: HTML do painel (4 selects de filtro + lista
// agrupada por mês), renderPendenciasExtrato, alternarGrupoPendencias,
// vincularPendenciaExtrato, confirmarPendenciaDupla, descartarPendenciaExtrato,
// gruposPendenciasAbertos, e todo call-site (montarAbaFinanceiro, 4 pontos
// de refresh pós-salvamento, pontes window[...]). reprocessarConciliacaoPendente()
// reescrita: buscava em pendenciasExtrato (congelado desde v1.6.1, só
// cresceria com dado histórico) — agora busca extrato_fingerprints
// (status_conciliacao='pendente', direção entrada) direto, mesma fonte que
// a Conciliação usa; idempotente pelo mesmo motivo de sempre (chave igual,
// trigger de banco ignora o insert duplicado, só a reclassificação roda de
// novo). "Confirmação dupla" confirmado no backlog — pedido explícito do
// Nicola (é incomum; as 30 pendências reais da Rumo eram todas
// 'nao_identificado', nenhuma 'confirmacao_dupla').
//
// v1.6.1 — achado do Nicola testando no celular: painel de Pendências legado
// (pendencias_extrato) ainda era alimentado em PARALELO pela importação —
// toda linha de entrada não identificada gerava as duas coisas (fingerprint
// pendente + pendência legada), sistema duplicado de verdade, não só UI
// antiga. Parada a escrita nova nos 4 pontos de conciliarTransacoes() que
// ainda empurravam pra pendenciasExtrato — daqui pra frente, entrada não
// identificada fica só 'pendente' em extrato_fingerprints, a mesma fonte
// única que a Conciliação já usa. GAP CONHECIDO, aceito conscientemente:
// "confirmação dupla" (1 pagamento cobrindo 2 meses) não tem ação
// equivalente na tela nova ainda — não achei nenhum caso real na base da
// Rumo, registrado no código pra retomar se aparecer.
//   - "Buscar manualmente" NOVO (abrirBuscarMensalidadeManual): sheet com
//     busca por locatário entre os recebimentos em aberto — substitui a
//     dependência de rolar até o painel antigo quando a IA não encontra
//     sugestão (fn_extrato_sugerir_recebimento só olha ±5%/±7 dias).
//   - Decisão consciente, NÃO fiz nesta rodada: o painel antigo em si
//     (HTML + renderPendenciasExtrato + vincular/descartar/confirmarDupla)
//     continua de pé — tem ~30 pendências reais (R$ 127 mil) da Rumo já
//     carregadas nele, resolvíveis pela UI de sempre. Remover a tela agora
//     esconderia dinheiro real ainda em aberto. Ela deve ficar vazia
//     sozinha à medida que essas 30 forem resolvidas (ou descartadas) pela
//     UI de sempre — sem pendência nova entrando, só esvazia. Remoção total
//     do HTML/funções fica pra quando isso zerar (ou se o Nicola preferir
//     migrar as 30 de uma vez, o que é outra frente).
//
// v1.6.0 — Etapa 8 do PLANO_CONCILIACAO_FINANCEIRO_RAIZ_v1_4.md.
//   - Sugestões em lote (fn_conciliacao_sugestoes, 1 chamada pra lista
//     inteira) — linha pendente com sugestão mostra "Parece: X" tocável
//     (ficha completa) + Confirmar/Buscar outro direto na linha, sem
//     precisar tocar pra buscar. Ações ambíguas (soma, valor divergente,
//     memória sem parâmetro exposto) caem no fluxo de toque de sempre —
//     falha fechada.
//   - Chip "Automáticas": tudo que o motor conciliou sozinho (regra_codigo
//     preenchido), com selo "Automático · <regra>" e Desfazer
//     (reaproveita fn_extrato_estornar_vinculo, agora exportada).
//   - "Sempre fazer assim" no formulário de nova despesa vinda da
//     conciliação (fn_conciliacao_sempre_assim) — só aparece quando a
//     linha tem documento (a RPC exige pra criar a memória).
//   - Fim da importação chama fn_conciliacao_aplicar (motor novo trata
//     rendimento/tarifa/repasse de administradora também pelo app).
//   - banco_origem real (achado A5) — não mais 'Itaú' fixo pra PDF/foto.
//   - historico/razaoSocial/documento separados (achado A3/A4) — antes só
//     descricao, documento sempre ''.
//   - Sócios pelo dado (achado A7) — SOCIOS_CONHECIDOS (config estática,
//     sempre vazia) virou obterSociosConhecidos(), computada de
//     contratos[].divisaoRepasse.
//   - Achado ao escrever: 3 novas funções usadas via onclick="" (escopo
//     global) precisavam de export + ponte — não bastava aoTocar (closure
//     de módulo). Corrigido antes de entregar.
//
// v1.5.1 — Etapa 7 do plano, resto: Conciliação virou aba própria
// (tab-conciliacao, index.html) em vez de painel escondido dentro de
// Recebimentos — montarAbaFinanceiro() ganha o ramo 'tab-conciliacao'
// (chama carregarConciliacaoUnificada()/renderPendenciasExtrato() direto,
// sem esperar toggle manual). alternarPainelConciliacao() removida — não
// existe mais painel pra abrir/fechar, a aba já mostra tudo ao entrar. O
// sheet "Painel de conciliação" (rzAcoesRecebimentos) agora só chama
// switchTab('tab-conciliacao').
//
// v1.5.0 — Etapa 7/8 do PLANO_CONCILIACAO_FINANCEIRO_RAIZ_v1_4.md. Achado ao
// revisar antes de mexer na tela: ressincronizarFingerprintAposEstorno()
// (v1.4.1, hoje mais cedo) fazia na mão exatamente o que
// fn_mensalidade_espelha_fingerprint/fn_lancamento_espelha_fingerprint
// (triggers de banco, Etapa 3) passaram a fazer sozinhos — e de forma mais
// completa (também limpam regra_codigo, que a função aqui não limpava).
// Removida; fica só atualizarConciliacaoSeAberta() (refresh de tela, sem
// gravação). Nenhuma perda: os dois pontos de chamada continuam
// resincronizando a tela de conciliação do mesmo jeito, só que o RESET em
// si agora é feito uma vez só, no banco, pra qualquer caminho que apague o
// pagamento (app, bot ou futura tela de gestão) — não só o estorno nativo.
//
// v1.4.1 — pedido explícito do Nicola ("não dá pra deixar desta forma"):
// estornarMensalidade/estornarPagamentoDespesa (telas nativas, fora da
// conciliação) agora ressincronizam extrato_fingerprints de volta pra
// pendente — reaproveitando ressincronizarFingerprintAposEstorno, testada
// direto no banco antes de conectar. Fecha o ponto que tinha ficado em
// aberto na entrega anterior.
//
// v1.4.0 — módulo Apoio ao Contador: conciliação virou roteador fino
// (pedido do Nicola, 10/09/2026) — linha já conciliada abre a tela nativa
// de sempre (abrirRecebimentoDetalhe/abrirEditarDespesa) em vez de uma
// ficha própria; "Nova despesa" abre abrirNovaDespesa (já aceitava
// `sugestoes`, só nunca tinha sido chamada daqui) pré-preenchida.
// salvarDespesa() agora fecha o laço: quando a despesa nasce da
// conciliação, marca origem_tipo='extrato' e vincula o fingerprint de
// volta depois de criar — sem duplicar a lógica de criação.
// fn_extrato_sugerir_recebimento (nova, banco) dá sugestão de mensalidade
// pra vincular direto, mesmo padrão da de saída.
// Campos de IPTU/Condomínio (Etapa 1) adicionados na tela nativa de
// recebimento, ao lado de Multa/Taxa Adm. — informativos, não entram na
// conta do líquido.
//
// v1.3.1 — BUG REAL achado pelo Nicola com prints ("chips ficando em
// branco ao navegar"): filtrarConciliacaoChip() desativava um chip fazendo
// `b.style.color = b.style.color` — um no-op que MANTINHA a cor branca de
// quando o chip esteve ativo, com o fundo voltando pra branco também: texto
// branco em fundo branco, invisível. Corrigido — cada chip agora carrega
// sua própria cor (data-cor no HTML) e a restaura explicitamente ao
// desativar. Também achei e corrigi, no meio do conserto, uma quebra que EU
// tinha acabado de introduzir tentando ajustar a borda do card (título e
// div de abertura sumiram numa edição malfeita) — pego antes de entregar,
// conferido de novo depois. E o texto do resumo pós-importação deixou de
// dizer "descartado" pras saídas — elas vão pra tela nova, não pro lixo.
//
// v1.3.0 — módulo Apoio ao Contador, Etapa 2B (tela, 10/09/2026): tela de
// conciliação unificada (protótipo Tudo/Entradas/Saídas aprovado pelo
// Nicola) — lê extrato_fingerprints direto, segmento + chips filtram
// client-side. Entrada pendente só aponta pro painel de Pendências de
// sempre (não reimplementado); saída usa as 5 RPCs da Etapa 2A inteiras
// (sugerir/vincular/criar/não controlar/estornar). Abre junto do painel de
// conciliação de sempre (alternarPainelConciliacao).
//
// v1.2.0 — módulo Apoio ao Contador, etapa 2B (investigação + fix mínimo,
// 10/09/2026): a importação de extrato levava o documento (CPF/CNPJ) só até
// a classificação, nunca até extrato_fingerprints (documento_original,
// Etapa 1, ficava sempre null). Corrigido. E o resultado do match de
// entrada passa a ser espelhado no próprio fingerprint (status_conciliacao/
// destino_tipo/destino_id) — só isso, NADA da lógica de match em si mudou —
// pra uma futura tela unificada (protótipo já aprovado) poder ler entrada e
// saída pela mesma fonte. Achado no caminho: saída hoje só reconhece
// repasse pros sócios conhecidos; todo o resto (condomínio, DARF, boleto de
// terceiro) já virava fingerprint mas era descartado — com
// documento_original preenchido, essas linhas já ficam prontas pra tela de
// conciliação de saída usar (fn_extrato_sugerir_destino etc., Etapa 2A) sem
// precisar de mais nenhuma mudança na importação.
//
// v1.1.0 — módulo Apoio ao Contador, item 6 do plano (10/09/2026):
// gerarMensalidades() ("Gerar Mês") passa a chamar fn_gerar_mensalidades_
// competencia (banco) em vez da função JS local — fonte única a partir de
// agora, compartilhada com o disparo automático de contratos.js e o cron.
// saveAll() não entra mais nesta rota; recarrega mensalidades direto do
// banco depois da RPC.
//
// R8 — FRAGMENTAÇÃO, FATIA 1 (A.8, roteiro v4.7). Primeiro corte do
// Financeiro pra fora do index.html (Beta v1.138.0). Decisão do Nicola
// (06/09): "o definitivo de uma vez, o padrão mesmo" — ES module carregado
// SOB DEMANDA via import() no switchTab (mesmo mecanismo de
// js/ativos/ativos-boot.js e js/cadastros.js), não script clássico nem
// module carregado no boot.
//
// O QUE MORA AQUI (camada de tela + ações das abas tab-mensal /
// tab-inadimplencia / tab-saidas / tab-recebimento-detalhe):
//   · Recebimentos: renderMensalidades, sheets ⋮ (rzAcoes*), dar baixa /
//     estornar / excluir lançamento, Gerar mês, detalhe do recebimento.
//   · Atrasados: renderInadimplencia, cobrança por WhatsApp.
//   · Saídas: renderSaidas, popup de despesa (novo/editar/pagar/estornar/
//     excluir), filtros, entrada "Ver tudo em Saídas" vinda da ficha do ativo.
//   · Conciliação: importar extrato (planilha local ou IA), conciliar,
//     reprocessar, painel de pendências (vincular/confirmar/descartar).
//   · Recibo: sheet de opções (visualizar/PDF/WhatsApp/e-mail) e observação.
//
// O QUE FICOU NO index.html, DE PROPÓSITO (relação, não fusão — §18.3 do Cofre):
//   · Dados e sincronização: `mensalidades`, `lancamentos`, `pendenciasExtrato`,
//     `repasses`, carregar*/sincronizar*Supabase, normalizarMensalidade,
//     mensalidadeEmAtraso/AVencer (Alertas e Visão Geral usam). v1.177.0:
//     gerarMensalidadesParaCompetencia/construirLinhaDoTempoValor/valorVigenteEm
//     saíram (Etapa 7 da conciliação) — fonte única virou
//     fn_gerar_mensalidades_competencia (banco).
//   · Motor de PDF do recibo/relatórios (baixarArquivoPdfLocal,
//     ejecutarCanalComunicação, activeMenId/activeConId) — compartilhado com
//     Resultados. Este módulo só ABRE o sheet e delega.
//   · Helpers de uso geral: escapeHtmlSaidas (16 leitores fora daqui),
//     alternarGrupoSocio/gruposSociosFechados (Distribuição também usa),
//     competenciaParaData/dataParaCompetencia (a cópia duplicada que existia
//     dentro do bloco de Saídas foi apagada — vale a do index, que trata nulo
//     e faz padStart; saída idêntica pros valores válidos).
//   · O HTML das abas (filtros, painéis) — sai daqui quando o Financeiro
//     passar pela gramática própria (Financeiro+, A.6): mover markup 2x
//     seria retrabalho.
//
// COMO É CHAMADO:
//   · switchTab('tab-mensal' | 'tab-inadimplencia' | 'tab-saidas') →
//     carregarFinanceiro().then(m => m.montarAbaFinanceiro(tabId)).
//   · Quem chama de fora (onclick do HTML estático, ficha do contrato,
//     cofre-ativos.js/cofre-controles.js via window.*) passa pelas PONTES
//     globais instaladas no index.html: window[nome] = (...a) =>
//     carregarFinanceiro().then(m => m[nome](...a)). Nenhum HTML mudou.
//   · Ganchos de recarga de dados (saveAll, salvar contrato, carga inicial)
//     usam rzFinSeCarregado('renderX') — só redesenham se o módulo já está
//     no ar; ao abrir a aba depois, montarAbaFinanceiro desenha do zero.
//
// ESTADO GLOBAL LIDO/ESCRITO DAQUI (declarado no index, escopo léxico
// global compartilhado): mensalidades, lancamentos, pendenciasExtrato,
// extratoFingerprints, partesParaSelect (invalida cache), activeMenId,
// activeConId, contratos, imoveis, repasses, dbAuth, CONFIG_CLIENTE,
// CLIENTE_ID_SUPABASE, fichaImovelAtualId, administradoras, manutencistas,
// obterSociosConhecidos() (v1.177.0 — função, substitui a antiga constante
// SOCIOS_CONHECIDOS; achado A7). Estado EXCLUSIVO do Financeiro virou
// `let` de módulo (7 variáveis abaixo).
//
// INDENTAÇÃO: mantida a de origem (8 espaços) de propósito — vários
// template literals (texto de WhatsApp, HTML) contêm quebras de linha;
// reindentar mudaria strings. Diff contra o index anterior fica 1:1.
//
// Código é strict por ser module: varredura prévia não achou global
// implícita, `arguments` nem `with` (o único `this` está dentro de string).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/fiscal.js`

//
// v1.3.0 (achados do Nicola testando na Albuquerque, 23/09/2026, com prints):
//   · Fiscal da competência: sem ⋮ no topo e sem o cartão de avisos
//     ("obrigatória a partir de…", "Só consulta" — são acesso e alerta, que
//     já têm lugar próprio). As funções viram 6 botões logo abaixo do mês,
//     no mesmo formato dos 6 do Financeiro (.rz-fin-quad): Preparar ·
//     Cadastro · Anexar XML · Contador · Quem emite · Check-up. Sem o plano,
//     o botão aparece indisponível com o motivo (mesma regra de sempre).
//     O "‹ Financeiro" saiu: o voltar agora é o do app (index.html v1.257.0 —
//     botão de voltar do celular e atalho "‹ Voltar" no topo).
//   · Linha "Falta dado": cada pendência vira uma ação "Completar …" que abre
//     o campo ali mesmo (antes levava ao checklist sem dizer o quê).
//     fiscalCompletarPendencia(p, depois) é a função única de completar no
//     contexto — usada também pelo checklist (fechamento.js v1.9.0) e pelo
//     alerta (index.html). Grava por fn_fiscal_pendencia_completar
//     (migration fiscal_pendencia_completar_v1): CPF/CNPJ do locatário ou da
//     empresa, destinação, município (pelo CEP, ViaCEP → código IBGE) e CIB.
//   · Check-up: sem ⋮ no topo — Registrar check-up, Ver regras usadas e a
//     troca do ano viram o cartão "Ações", no mesmo formato de Emissão; os 4
//     textos (regra, estimativa, o que fazer, quando validar) viram linhas de
//     lista (antes, texto grande em negrito fora do padrão).
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.2.0 (frente fiscal, Fase 6 — demanda 976fcbf6): fiscalCompetenciaMontar
// ganha o 2º parâmetro abrirMensalidadeId — com ele, a tela já abre as ações
// daquele recebimento (⋮ "Nota fiscal" do Financeiro, financeiro.js v1.23.0,
// via window.abrirFiscalCompetencia do index.html v1.255.0). O mês pode vir
// do alerta de notas pendentes (Motor, destino financeiro/fiscal).
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.1.0 (frente fiscal, Fase 5 — demanda 976fcbf6; decisão D7 do Nicola,
// preparação em lote) — tela nova "Fiscal da competência" (section
// tab-fiscal-competencia, aberta pelo botão Fiscal do Financeiro via
// window.abrirFiscalCompetencia, index.html v1.254.0). Toda a regra vive no
// banco: fn_fiscal_competencia (leitura) + fn_fiscal_documento_detalhe
// (rascunho/DPS) + as RPCs da Fase 4 (preparar, registrar emitida, cancelar,
// descartar, enviar ao contador, "não gera nota").
//   · Voltar ao Financeiro, barra do mês (começa no mês do Financeiro,
//     window.RZ_FIN_COMPETENCIA), cabeçalho "obrigatória desde …", quem
//     emite (toque edita), aviso com o motivo quando o plano/perfil não
//     inclui documentos fiscais.
//   · 4 KPIs + "Preparar todos (N)" (D7) com confirmação e o resultado
//     (criados/recusados com motivo).
//   · Segmento Recebimentos · Notas · Cadastro (Cadastro abre o checklist
//     fiscal atualizado, sem trocar a lista).
//   · Ações por linha conforme o status fiscal; ações que gravam levam o
//     código fiscal.documentos (cadeado + motivo pelo abrirSheetAcoes).
//   · Rascunho da nota: campos da DPS na ordem do Emissor Nacional com
//     "Copiar" por campo e "Copiar tudo"; itens; histórico.
//   · Anexar XML da NFS-e: sobe o arquivo para o Cofre (categoria Nota
//     fiscal, cofre-api.js) e chama a Edge cofre-extrair-documento 1.9, que
//     registra/casa a nota. Exige também cofre.upload (regra do Storage).
//   · fiscalEditarResponsavel ganha o parâmetro `depois` (redesenha a tela
//     de onde foi chamado).
//
// v1.0.1 — card Emissão: sem contador cadastrado, a linha "Contador" abre
// direto o cadastro já como Contador (window.abrirCadastroContador,
// index.html v1.253.0); com contador, continua levando a Partes.
//
// v1.0.0 (frente fiscal, Fase 3 — demanda 976fcbf6; decisões D1 e D3 do
// Nicola, 23/09/2026) — tela secundária ⚙️ › Empresa › Fiscal. Fatia lazy
// (carregada por carregarFiscal() no index.html na 1ª abertura), sem
// carregar*Supabase: toda a regra vive no banco.
//   · Card "Resultado do check-up": PJ = prontidão para a NFS-e (data por
//     regime + pendências); PF = resumo dos titulares.
//   · Card "Titulares" (PF): 1 linha por pessoa proprietária, com status
//     (Abaixo do limite · Atenção · Possível enquadramento). Tocar abre os
//     4 blocos de texto: regra, estimativa do sistema, orientação e quando
//     validar com o contador.
//   · Card "Dados que faltam": o que o check-up não conseguiu ver.
//     "Pendências de cadastro" abre o Checklist fiscal (fechamento.js).
//   · Card "Emissão": quem emite a nota (clientes.fiscal_responsavel_emissao),
//     contador cadastrado em Partes (fn_contadores_empresa) e a rotina
//     "NFS-e da competência".
//   · ⋮: "Registrar check-up" (grava o retrato imutável — fechamento_snapshot,
//     bloco checkup_fiscal), "Ver regras usadas" (versão e fonte de cada uma)
//     e a troca do ano analisado (este ano ⇄ próximo).
//   · Frase fixa no rodapé: "Calculado só com o que está no Raiz…".
// Fonte única: fn_fiscal_checkup / fn_fiscal_checkup_historico (porta
// fiscal.checkup: plano + perfil). Nunca afirma obrigação — "valide com seu
// contador" sempre visível no resultado amarelo/vermelho.
//
// ESTADO GLOBAL LIDO: dbAuth, CLIENTE_ID_SUPABASE, pessoaIdLogada, rzMostrarBloqueio, rzEsc, renderStatus,
// abrirSheet, abrirSheetAcoes, abrirSheetForm, rzSheetCabecalho, fecharSheet,
// mostrarToast, switchTab, rzIcones, podeUsar, window.fechamentoAbrirChecklistFiscalAtualizado.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/holerite.js`

//
// v1.0.0 (20/12/2026, sessão 20261220-2320-aposentadoria-p2b1, demanda 99d623d6; PLANO_EXECUCAO_P2B_HOLERITE_RAIZ v1.0.0, de acordo do
// Nicola 20/12 23:16 "Va em frente") — criação. O contrato CLT gera todo mês o "Holerite de <mês>" (ocorrência do item Holerite, regra
// no banco: fn_holerite_garantir_cliente, fn_holerite_montar, fn_holerite_listar). Em Recebimentos ele é UMA linha com o líquido; os
// itens (salário bruto, PLR e cada desconto) são lançamentos previstos com a sua categoria. Os descontos não aparecem soltos em
// Saídas (H1). Tocar abre os itens (valor editável enquanto aberto: fn_holerite_item_valor) e "Conciliar com o extrato"
// (fn_holerite_conciliar; a diferença vira "Ajuste do holerite", H2). A Conciliação também sugere (regra HL01).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/imoveis.js`

// Versão anterior: 1.8.0 · 14/10/2026
//
// v1.8.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.7.1 … v1.7.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.7.2 · 07/10/2026
//
// v1.7.1 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.7.0 … v1.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.7.0 · 04/10/2026
//
// v1.7.0 (F0.2b do PLANO_UX, demanda 9e4aca28, sessão 20261003-1707-ux-base; UXR-29/30) — zero diálogo nativo: 11 alert() e 3 confirm() viram
// rzAvisar/rzPerguntar/rzResumo. Excluir imóvel em Sheet com item vermelho; remover foto
// (só arquiva) ganha "Desfazer"; divisão ≠ 100% vira aviso, sem "salvar assim" (o banco
// exige 100%); o (i) de Energia abre resumo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.1 … v1.6.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.6.1 · 03/10/2026
//
// v1.6.1 (F0.3, demanda 29bed5eb, sessão 20261003-1707-ux-base, "de acordo" do Nicola 03/10 23:57) — imóvel sem cidade deixa de ganhar "Belo Horizonte" por padrão — era
// esse valor inventado que aparecia no recibo quando a cidade vem do imóvel.
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.0 … v1.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.6.0 · 02/10/2026
//
// v1.6.0 (demanda 5ca973d6, achado do Nicola em 02/10/2026 00:27 ao ativar um
// contrato, sessão 20261002-0030-seletor-imovel) — o seletor de imóvel
// ("Escolher imóvel", usado no formulário de contrato, minutas e filtros)
// tinha o visual antigo: cards com borda, selo de status do cadastro legado
// ("Assinando") e "R$ 0". Agora as linhas seguem a gramática .rz-row (ícone,
// nome do ativo em negrito, empreendimento · endereço embaixo), sem status nem
// valor. A busca também procura pelo nome do ativo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.2 … v1.5.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.5.2 (demanda 132ab1f8) — cabeçalho de grupo por empreendimento trocado
// de uppercase/tracking-wide pra .rz-group (mesmo fix de cofre-ativos.js
// v1.56.0 — b46e30fa). renderImoveis() é a única chamadora e só roda pela
// tab-imoveis, hoje redirecionada pra tab-ativos no roteador (index.html) —
// tela morta, prioridade baixa, mas o padrão certo não custa manter.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.5.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.5.1 — CORRIGIDO (QUA-01 — mesmo bug achado em contratos.js v1.13.1,
// reportado por Nicola): box Financeiro da Ficha do imóvel ordenava
// mensalidadesDoImovel comparando a string bruta "referencia" (formato
// "MM/YYYY") com localeCompare, agrupando por mês (todo "12/*" antes de
// todo "11/*") em vez de decrescente real por competência. Fix: chave
// "AAAAMM", mesmo padrão do fix em contratos.js. Client-side only.
//
// v1.5.0 — PAREI DE CHUTAR. Este bug ("Editar dados do imóvel não abre")
// já me enganou 3 vezes: cada tentativa corrigiu um problema real, mas
// nenhuma era A causa. O motivo de eu errar sempre: qualquer exceção no
// meio da população dos ~20 campos matava a função ANTES da linha que
// exibe o modal — em silêncio absoluto, sem erro no console visível pro
// usuário. Agora: o preenchimento foi extraído pra
// preencherCamposFormularioImovel() e roda dentro de try/catch — se
// estourar, o erro REAL aparece na tela; e o modal abre MESMO ASSIM,
// porque campo não preenchido é muito menos grave que tela que não abre.
// Se ainda falhar, o próximo teste finalmente dirá o motivo.
// (resetStepsImovel saiu do caminho — é no-op desde a v1.47.0, conferido.)
//
// v1.4.0 — CAUSA RAIZ do "Editar dados do imóvel não abre", enfim achada
// (3ª tentativa; as 2 anteriores corrigiram problemas reais, mas não ESTE).
// renderPreviewFotosImovel() fazia previewContainer.innerHTML direto num
// container que EU MESMO removi do formulário no A.9 (v1.163.0, corte do
// upload base64) — e editarImovel() chama essa função ANTES de tirar o
// 'hidden' do modal. Resultado: a execução morria no meio, sem erro
// visível, e a tela nunca aparecia. Na v1.163.0 eu tinha tornado 2 outros
// usos do mesmo id null-safe e deixei passar justamente o que estava no
// caminho crítico. Varri os 71 ids que este módulo referencia contra o
// index.html pra achar outros iguais — os demais órfãos estão em telas
// mortas ou já protegidos.
//
// v1.3.0 — BUG REAL: o bug do "Editar dados do imóvel" PERSISTIA depois do
// fix da v1.2.0 (esse estava certo, mas resolvia outra coisa). Causa real:
// rzMoverFormImovelParaBody() — que move o formulário pro <body>, chamada
// DIRETO NO BOOT do index.html, antes de qualquer interação — tinha vindo
// pra cá na extração do A.8 por engano. Uma função de boot dentro de um
// módulo lazy nunca roda a tempo. Voltou pro index.html (mesma categoria
// dos 4 carregar/sincronizar de antes, só que essa eu não tinha visto).
//
// v1.2.0 — BUG REAL achado pelo Nicola: "Editar dados do imóvel" (a partir
// do Ativo, via abrirGestaoImovel em cofre-ativos.js) não abria nada, sem
// nenhum aviso. Causa: editarImovel(id) procurava no array `imoveis`
// (carregado pelo boot do index.html) e retornava em silêncio se não
// achasse — corrida real entre esse boot e o boot independente do Cofre/
// Ativos. Agora recarrega uma vez antes de desistir, e avisa com toast se
// mesmo assim não achar. Não é bug de ponte (a ponte window.editarImovel
// do A.8 está correta) — é timing de dado.
//
// v1.1.0 — BUG REAL achado pelo Nicola (boot travava: "Falha ao buscar
// imóveis: Failed to fetch dynamically imported module"). Causa: a v1.0.0
// tinha levado carregarImoveisSupabase/sincronizarImovelSupabase/
// sincronizarImoveisSupabase/carregarTiposImovelSupabase junto — mas esses
// 4 são a camada de DADO/BOOT, não de tela, e o app carrega o array
// `imoveis` antes da primeira renderização. Voltaram pra index.html — mesmo
// padrão que contratos.js/minutas.js/financeiro.js já seguiam (nunca
// levaram seus carregar*Supabase/sincronizar*Supabase, só a UI). 47 funções
// ficam aqui, as 4 de dado saíram.
//
// R8 — FRAGMENTAÇÃO, FATIA 5 (A.8), combinada com o Nicola em 10/09/2026 como
// parte do caminho B (imóveis → ativos): mesmo método de contratos.js/
// vitrine.js/minutas.js/financeiro.js — ES module SOB DEMANDA via import()
// no switchTab, pontes window[nome] no index pra quem chama de fora,
// rzImoSeCarregado() nos ganchos de recarga (saveAll etc., pra não forçar o
// import só por causa de um save em outra aba).
//
// ESTADO GLOBAL LIDO/ESCRITO DAQUI: imoveis, contratos, mensalidades,
// pessoas, tiposImovelCadastrados, empreendimentosCadastrados, dbAuth,
// CONFIG_CLIENTE, CLIENTE_ID_SUPABASE, pessoaIdLogada, fichaImovelAtualId,
// imoveisFiltroAlertaContrato. Não redeclarado aqui — mesma convenção das
// fatias anteriores (script clássico e módulo compartilham o Global
// Environment Record; ver contratos.js para a mesma nota).
//
// 51 funções movidas verbatim (extração por balanceamento de chaves,
// conferida função a função — 0 sobreposição, 0 corte no meio). Nenhuma
// lógica mudou nesta fatia; só o "onde mora o código". valor_previsto/
// parcelas do A.10 e a publicação real de vitrine do A.9 já estavam
// aplicados nas versões anteriores e vieram junto sem alteração.
//
// PENDENTE (próximo passo do caminho B, passo 4): ainda lê `imoveis.fotos`
// puro em vários pontos (lightbox, miniatura do card) — só mostra o que
// está publicado na vitrine, não todas as fotos do Cofre; e `contratos`
// ainda referencia `imovel_id`, não `ativo_id`. Os dois ficam pra quando a
// fatia de Contratos migrar (passo 4), não escopo desta entrega.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/investimentos-rv.js`

//
// v1.7.0 (06/12/2026, sessão 20261206-0010-rv-relatorios, demanda 885410f9; F62 v2 e F66 do PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.12.0, ideia
// do Nicola 06/12 00:00 "deixar isto no lançamento do investimento em aberto ... um card que mostre seu tipo e estrutura e a projeção e um
// botão confirmar ou não") — FII em aberto ganha no Resumo o card "Gestor e estrutura": segmento, composição e valor patrimonial (informe
// da CVM) e a leitura do relatório gerencial (orientação de proventos com o trecho e a página, indexadores, aluguéis e FIIs de dentro),
// com Confirmar e Não confere; a confirmação vale para o código na empresa. Versão anterior: 1.6.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.0 … v1.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.6.0 (04/12/2026, sessão 20261204-2300-rv-ficha, demanda 885410f9; PROTOTIPO_INVESTIMENTOS_RV_FICHA v1.0.0, de acordo do Nicola
// 04/12 22:54 "1 ok · 2 pode deixar como está") — ficha no padrão do Tesouro: o card "Posição e custo médio" sai; a aquisição vai para
// Condições (primeira aplicação, última movimentação, quantidade, preço médio, custo, data-com e pagamento habituais) e a faixa; os
// resultados e a projeção vão para o card Indicadores do Financeiro (ganho desde o início, TIR, proventos, não realizado, realizado,
// rendimento sobre cotação e custo, próximo provento e 12 meses); eventos anunciados num card "Anunciado" no Resumo. Atualizar
// cotação fica no ⋮ do Valor e do Indicadores. Versão anterior: 1.5.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.0 … v1.5.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.5.0 (04/12/2026, sessão 20261204-1015-rv-financeiro, demanda 885410f9; pedido do Nicola 04/12 10:09 "Esta tela / card do btlg
// deveria fazer parte do card financeiro. Assim como tem o da renda fixa e demais. No resumo é apenas resumo") — o card "Posição e
// custo médio" (com Atualizar cotação e Conferir o cálculo) sai do Resumo e abre o chip Financeiro, acima do card padrão; o Resumo
// fica como nas outras aplicações (faixa, Condições, Valor e Ocorrências). Versão anterior: 1.4.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.4.0 … v1.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.4.0 (03/12/2026, sessão 20261203-2210-rv-brapi, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.7.0, F56, PROTOTIPO_
// INVESTIMENTOS_RV_BRAPI v1.0.0; de acordo do Nicola 03/12 22:06 "gostei tb do botão atualizar") — "Atualizar cotação" no card da posição
// e em Registrar movimento: busca na hora o preço da bolsa (brapi, pela rotina cotacoes-captura) de todos os códigos da empresa, grava o
// valor de cada posição e os proventos anunciados. A rotina também roda todo dia útil às 18h30. Versão anterior: 1.3.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.3.0 (29/11/2026, sessão 20261129-1610-investimentos-p1-p5, demanda 885410f9; de acordo do Nicola 29/11 16:03, P2) — Compra e
// Venda ganham o campo "Conta" (de onde sai ou para onde vai o dinheiro), já com a conta do único dono da conta de investimento;
// vai como p_conta_id da fn_rv_evento_registrar v2. Nos outros eventos e no lote, a função usa a mesma conta padrão.
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.2.0 (27/11/2026, sessão 20261127-1810-investimentos-i3a-2, demanda 885410f9; FICHA_I3A_COLAR_PRECOS v1.0.0, F30; Nicola
// 27/11 18:09 "2 e 3 ok") — "Colar preços": uma linha por código (código; preço; data opcional) colada da planilha do cliente;
// conferência com o valor novo de cada posição antes de gravar (fn_cotacoes_colar). Sem API de cotação de ações.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.1.0 (27/11/2026, sessão 20261127-1730-investimentos-i3a, demanda 885410f9; PLANO_EXECUCAO_I2_I3_I4_INVESTIMENTOS_RAIZ v1.2.0, I3a) —
// o valor da posição usa a cotação do dia (brapi, pela rotina cotacoes-captura) quando ela existe; o card diz "cotação dd/mm" ou
// "último preço".
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.0.0 (26/11/2026, sessão 20261126-1330-investimentos-i2a, demanda 885410f9; PLANO_EXECUCAO_I2_I3_I4_INVESTIMENTOS_RAIZ v1.2.0,
// I2a, fichas F15–F19 e F27, e PROTOTIPO_INVESTIMENTOS_I2_I4_POSICAO_FGC v1.1.0, telas 4, 5, 7, 8, 9, 11 e 12; de acordo do Nicola
// 26/11 12:12 "Ok com a ficha e protótipo" e 13:24 "Vamos em frente então") — criação.
//   · Nova aplicação de ação ou FII pelo catálogo do tipo (código na bolsa), começando pela posição que já tem (quantidade e preço
//     médio, sem saída de caixa) ou por uma compra.
//   · Card "Posição e custo médio" na ficha: quantidade, preço médio, custo, valor pelo último preço, não realizado, realizado e
//     proventos do ano, e os eventos anunciados com o que fazer.
//   · "Conferir o cálculo": a memória do preço médio evento a evento (fn_rv_posicao), baixar em planilha e ajustar o preço médio.
//   · Registrar movimento: compra, venda (com o resultado), várias compras e vendas de uma vez (fn_rv_eventos_lote, com conferência
//     antes de gravar), evento da posição (emissão, bonificação, desdobramento, grupamento, amortização), anunciado ou feito.
//   · Compra, venda e amortização caem no Financeiro (lançamentos com o mesmo origem_id); tocar na linha abre o evento.
// Chamado por js/investimentos.js (import dinâmico); não mexe no index.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/investimentos.js`

//
// v1.24.0 (14/12/2026, sessão 20261214-1930-rv-ganho-mes, demanda 885410f9; relato do Nicola 14/12 19:16 "o que seriam os 43 mil de dezembro?"
//   na ALOS3, de acordo 19:29) — no gráfico Ganho por mês e nos Indicadores, ação e FII (inv_rv_*) passam a valer em cada mês a quantidade
//   daquele fim de mês (eventos da renda variável, mesma conta da fn_rv_calcular_interno) × o fechamento do mês (investimento_cotacoes, até
//   10 dias antes do fim do mês); sem cotação, vale o valor guardado do mês ou, sem ele, o custo. Antes, o mês sem valor guardado contava
//   zero: a posição "nascia" no mês da primeira cotação gravada (ALOS3: dezembro com R$ 43 mil de ganho). Só cálculo, nada é gravado.
// v1.23.0 (06/12/2026, sessão 20261206-1625-cnpj-bancos, demanda 885410f9; F47 v2 do PLANO_EXECUCAO_INVESTIMENTOS_I5, de acordo do Nicola
// 06/12 14:36 com a F70 v2, e a regra de 16:16 "uma etapa só") — tela Bancos (menu › Cadastros e regras › Bancos): os bancos da empresa com o
// CNPJ de hoje e o CNPJ da lista oficial do Banco Central (BrasilAPI, pela edge cotacoes-captura 1.8.0, modo bancos_lista). Proposta única vem
// marcada para conferir; mais de um banco com o mesmo nome → escolher; sem correspondência → só informa. Gravar passa só os marcados
// (fn_bancos_cnpj_completar, nunca troca CNPJ já preenchido). A chave "Atualizar sozinho os bancos novos" é a própria rotina "CNPJ dos bancos"
// da empresa (fn_rotina_empresa_ligar / fn_rotina_empresa_desligar); com ela ligada, a rotina mensal preenche só as propostas únicas e elas
// aparecem em "Preenchidos sozinho". Versão anterior: 1.22.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.22.0 … v1.22.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.22.0 (06/12/2026, sessão 20261206-1440-leitura-gerencial, demanda 885410f9; F70 v2 do PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.16.0, de acordo
//   do Nicola 06/12 14:36) — ⋮ do card Valor do FII: Ler relatório do gestor (Raiz IA), Projeção dos rendimentos e Leitura automática
//   (liga/desliga do FII). Versão anterior: 1.21.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.21.1 … v1.21.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.21.1 (06/12/2026, sessão 20261205-2211-acerto-pessoas, demanda 284174a0) — a aplicação que herda a divisão da conta leva
//   também a parte de quem é de fora (parte_id); sem ela, o banco recusa dono de fora sem parte. Versão anterior: 1.21.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.21.0 … v1.21.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.21.0 (04/12/2026, sessão 20261204-2345-lista-agrupada-2, demanda 885410f9; Nicola 04/12 23:42 "Deixe apenas o agrupamento por
//   tipo, ordenado do maior pro menor e o filtro") — card Aplicações com mais de 10: sempre agrupado por tipo, do maior para o menor
//   valor, e só o botão Filtros; saem Agrupar, Ordenar, a busca e a soma e o peso de cada grupo. Versão anterior: 1.20.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.20.0 … v1.20.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.20.0 (04/12/2026, sessão 20261204-2330-lista-agrupada, demanda 885410f9; PROTOTIPO_LISTA_CONTRATOS_AGRUPAR v1.0.0, de acordo do
//   Nicola 04/12 23:13) — card Aplicações da conta com mais de 10 ativas: busca e barra Agrupar (tipo, classe, banco ou emissor,
//   status, vencimento em faixas, indexador) · Ordenar (valor, vencimento, nome) · Filtros, com soma e peso de cada grupo, grupos que
//   recolhem e a escolha lembrada por conta (js/nucleo/lista-agrupada.js). Até 10, fica como antes (Por tipo · Por vencimento).
// --------------------------------------------------------------------------
// Versões anteriores (v1.19.0 … v1.19.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.19.0
//
// v1.19.0 (04/12/2026, sessão 20261204-2300-rv-ficha, demanda 885410f9; PROTOTIPO_INVESTIMENTOS_RV_FICHA v1.0.0, de acordo do Nicola
//   04/12 22:54) — ação e FII no padrão do Tesouro: o card Indicadores do Financeiro é o da renda variável (investimentos-rv.js 1.6.0;
//   o de sempre fica escondido só para registrar o Financeiro); no card Valor, "Custo da posição" no lugar do total de compras e
//   "Atualizar cotação" no ⋮. Versão anterior: 1.18.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.18.0 … v1.18.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.18.0 (03/12/2026, sessão 20261203-2210-rv-brapi, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.7.0, F56; de acordo do Nicola
//   03/12 22:06) — proventos anunciados (item "Proventos" que a rotina cria pela brapi): tocar no provento em aberto abre o Rendimento
//   (dividendo ou rendimento de FII) com a data e o valor previsto; lançar conclui a ocorrência. Versão anterior: 1.17.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.17.0 … v1.17.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.17.0 (03/12/2026, sessão 20261203-0840-investimentos-a1-a2, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.4.0, passo A2) —
//   Cupom do Tesouro com juros semestrais: a aplicação nova desse título já nasce com o item "Cupom semestral" (a cada 6 meses, até o
//   vencimento) e a ocorrência do próximo cupom; tocar no cupom em aberto abre o Rendimento (juros/cupom) com a data do cupom, e lançar
//   conclui a ocorrência com o valor bruto e abre a do cupom seguinte.
// --------------------------------------------------------------------------
// Versões anteriores (v1.16.0 … v1.16.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.16.0 (29/11/2026, sessão 20261129-2340-investimentos-lote-abrir, demanda 885410f9; achado do Nicola 29/11 23:33) — CORRIGIDO:
//   aplicação criada pelas "Várias compras e vendas" (FIIB11) dava "Contrato não encontrado." ao tocar: a lista de contratos da tela
//   não era recarregada depois do lote. Agora o lote recarrega, e o toque numa aplicação que ainda não está na lista recarrega antes
//   de abrir (vale também para o que entrou por outro aparelho ou pelo robô).
// --------------------------------------------------------------------------
// Versões anteriores (v1.15.0 … v1.15.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.15.0 (29/11/2026, sessão 20261129-2330-investimentos-print-galeria, demanda 885410f9; Nicola 29/11 23:27 "A parte de ler prints e
//   pdf pode tb estar como raiz ia ao clicar em nova aplicação") — a Nova aplicação abre com "Ler print ou extrato" (Raiz IA) no topo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.14.0 … v1.14.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.14.0 (29/11/2026, sessão 20261129-2310-investimentos-print-menu, demanda 885410f9; Nicola 29/11 23:06 "Ler print ou extrato deve
//   ficar apenas dentro do Raiz IA ou no menu 3 pontos") — sai o botão do card Aplicações; entram abrirLerPrintDaConta (⋮ da conta,
//   cofre-ativos.js) e abrirLerPrintEscolherConta (Raiz IA › Importar com IA, escolhe a conta quando há mais de uma).
// --------------------------------------------------------------------------
// Versões anteriores (v1.13.0 … v1.13.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.13.0 (29/11/2026, sessão 20261129-2250-investimentos-tir, demanda 885410f9; Nicola 29/11 22:45 "1 ok … incluir a TIR no card
//   indicadores … escolher 1 ou mais tipos … nos cards da visão financeira") — (1) card Indicadores ganha a TIR do período (ao ano e
//   ao mês) e a TIR desde o início: dinheiro que saiu e entrou (aplicações, posição inicial, resgates, proventos, impostos e taxas)
//   pela data, com o valor do início como saída e o valor do fim como entrada; (2) na conta, chips de tipo de aplicação (CDB, LCI/LCA,
//   Tesouro, FII…) no Financeiro: um ou mais tipos recalculam o gráfico, os quadros e a lista; "Todos" volta ao total.
// --------------------------------------------------------------------------
// Versões anteriores (v1.12.0 … v1.12.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.12.0 (29/11/2026, sessão 20261129-2215-investimentos-print, demanda 885410f9; passo I, F44 e F45) — card Aplicações da conta:
//   botão "Ler print ou extrato" (investimentos-print.js). A Nova aplicação aceita os campos já preenchidos pela leitura (abre por
//   cima da conferência, sem perdê-la).
// --------------------------------------------------------------------------
// Versões anteriores (v1.11.0 … v1.11.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.11.0 (29/11/2026, sessão 20261129-2040-investimentos-relatorios, demanda 885410f9) — card Indicadores: a posição inicial de renda
//   variável (investimento_eventos 'posicao_inicial', sem lançamento no caixa) entra como aplicação pelo custo, como na F31 dos relatórios;
//   antes o valor da posição virava ganho no mês do cadastro.
// --------------------------------------------------------------------------
// Versões anteriores (v1.10.0 … v1.10.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.10.0 (29/11/2026, sessão 20261129-1920-investimentos-tesouro-titulo, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.1.0,
//   passo T, fichas F40 e F41; de acordo do Nicola 29/11 19:12) — Tesouro pelo título: na Nova aplicação (e no Editar, pela
//   contrato-catalogo.js) o campo "Título" lista os títulos do Tesouro (tesouro_titulos); ao escolher, Vencimento e Indexador são
//   preenchidos e ficam travados, e o nome vem sugerido. prepararTitulo e ligarTitulo são exportados.
// --------------------------------------------------------------------------
// Versões anteriores (v1.9.0 … v1.9.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.9.0 (29/11/2026, sessão 20261129-1645-investimentos-estimativa-log, demanda 885410f9; Nicola 29/11 16:41 "dá pra ver no card do
//   bem o dia da última atualização?") — card Aplicações da conta: "atualizado dd/mm" ao lado do total (cofre_ativos.valor_referencia_em,
//   gravado pela F3 a cada valor novo, inclusive a estimativa diária).
// --------------------------------------------------------------------------
// Versões anteriores (v1.8.0 … v1.8.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.8.0 (29/11/2026, sessão 20261129-1610-investimentos-p1-p5, demanda 885410f9; de acordo do Nicola 29/11 16:03 "Todas ok") —
//   P1 · indexador "CDI +" (cdi_mais): "CDI + 2,55%" no texto da aplicação (a opção vem do catálogo do campo).
//   P2 · conta do movimento: Nova aplicação, Aplicação, Resgate, Rendimento, Amortização e Taxa ganham o campo "Conta", já com a
//        conta do único dono da conta de investimento (Propriedade); sem dono único com conta, a conta da empresa. Só aparece com
//        mais de uma conta. Vai como p_conta_id (fn_aplicacao_movimento_registrar v4) ou conta_id do lançamento.
//   P3 · card Indicadores da conta sem a lista "Por aplicação": o retorno de cada aplicação fica no chip Financeiro dela.
// --------------------------------------------------------------------------
// Versões anteriores (v1.7.0 … v1.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.7.0 (29/11/2026, sessão 20261129-0030-investimentos-valor-inicial, demanda 885410f9; Nicola 28/11 23:07 e 29/11 00:17) — corrigir
// valor: tocar num valor do card Valor (coluna) ou da lista de Ocorrências abre "Corrigir este valor" (Informar valor já com a data
// e o valor); valor que veio de um movimento diz onde corrigir (Editar aplicação, para a aplicação inicial, ou o Financeiro).
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.0 … v1.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.6.0 (27/11/2026, sessão 20261127-1810-investimentos-i3a-2, demanda 885410f9; FICHA_I3A_COLAR_PRECOS v1.0.0, F30) — "Colar preços"
// também no Nova aplicação da conta (ações e FII), ao lado de "Várias compras e vendas".
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.0 … v1.5.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.5.0 (27/11/2026, sessão 20261127-1730-investimentos-i3a, demanda 885410f9; PLANO_EXECUCAO_I2_I3_I4_INVESTIMENTOS_RAIZ v1.2.0, I3a) —
// valores que chegam sozinhos: as origens "Cotação" (Tesouro Transparente, CVM e brapi, pela rotina cotacoes-captura) e "Planilha"
// aparecem no card Valor e nas ocorrências; o valor atual mostra a data e a origem. Card Indicadores ganha "Comparação": CDI do
// período, % do CDI e ganho acima do IPCA (indicador_valores). IFIX e Ibovespa entram quando a fonte de ações estiver ligada.
// --------------------------------------------------------------------------
// Versões anteriores (v1.4.0 … v1.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.4.0 (26/11/2026, sessão 20261126-1330-investimentos-i2a, demanda 885410f9; PLANO_EXECUCAO_I2_I3_I4_INVESTIMENTOS_RAIZ v1.2.0, I2a, e
// PROTOTIPO_INVESTIMENTOS_I2_I4_POSICAO_FGC v1.1.0; de acordo do Nicola 26/11 12:12 e 13:24) — renda variável pelo módulo novo
// js/investimentos-rv.js: Nova aplicação (Ação / BDR / ETF e Fundo imobiliário) começa pela posição ou por uma compra e ganha o atalho
// "Várias compras e vendas"; a ficha ganha o card Posição e custo médio; Registrar movimento e a linha do Financeiro de compra,
// venda e amortização vão para o módulo. Grupo "Renda variável" no card Aplicações; posição zerada aparece como "Zerada".
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.3.0 (25/11/2026, sessão 20261125-2135-investimentos-i1-3, demanda e2b658a8; PLANO_EXECUCAO_I1_3_MOVIMENTOS_EDITAR_RAIZ v1.0.0
// e ficha F11; de acordo do Nicola 25/11 21:35 "A B e C ok", "F11 ok") — movimento lançado se corrige e se exclui:
//   A · abrirMovimento(lancId): a linha do movimento no card Financeiro (aplicação e conta) abre a ficha do movimento — tipo,
//       data, bruto, IR, IOF, taxa (com o % do bruto), líquido e observação, com o "i" do tipo.
//   B · "Corrigir dados": data e observação (em aplicação, resgate e amortização só a observação, porque a data deles também está no
//       histórico de valor) e "Excluir e lançar de novo": o formulário do tipo vem preenchido e, ao salvar, exclui o antigo antes.
//   C · "Excluir movimento" com confirmação: fn_aplicacao_movimento_excluir (F11) apaga o movimento e os descontos dele e
//       desfaz o efeito no valor; o último resgate de aplicação encerrada a reabre e pede para conferir o vencimento.
//   Aberto pelo Financeiro da conta, volta para a conta (chip Movimento).
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.2.0 (25/11/2026, sessão 20261125-1954-investimentos-i1-2, demanda 09dff31b; PLANO_EXECUCAO_I1_2_APLICACAO_FINANCEIRO_RAIZ v1.1.0,
// FICHA_F10_CATALOGO_CAMPOS_CONTRATO_RAIZ v1.0.0 fase 1 e PROTOTIPO_INVESTIMENTOS_FINANCEIRO_INDICADORES_RAIZ v1.2.0; de acordo do
// Nicola 25/11 12:43, 13:40 e 19:54):
//   A · Nova aplicação, Editar e Condições montados pelo catálogo do tipo (contrato_tipos_campos, js/contrato-catalogo.js e
//       js/nucleo/campos.js), cada campo com o "i" da ajuda.
//   C · na criação, a aplicação herda a divisão da Propriedade da conta (divisao_repasse_contrato), card Distribuição do aluguel.
//   D · o card Financeiro da aplicação e o da conta são o mesmo do aluguel (rzFinCompetencias, olhar do investimento): este
//       módulo dá a série do ganho do mês (window.__rzFinInvest) e recebe o filtro do gráfico (aoFiltrar).
//   F · resgate com Bruto, IR, IOF, Taxa e Líquido: dois lados fecham o terceiro, cada desconto com o % do bruto e o IR também
//       com o % sobre o ganho estimado e a alíquota da tabela (fn_aplicacao_movimento_registrar v3).
//   G · um link só, "Rendimento": o tipo (juros/cupom, amortização, dividendos, JCP, rendimento; bonificação no I2) é o primeiro
//       campo e a tela se ajusta, com o "i" do tipo; bruto, IR e líquido com o IR sugerido por tipo.
//   H · card Indicadores separado, abaixo do Financeiro, sem filtro próprio: segue o filtro do card Financeiro (ano ou mês) e
//       mostra sempre No ano · 12 meses · Desde o início. Ganho e rentabilidade pelo método de Dietz modificado, mês a mês,
//       encadeado nos períodos maiores; cada métrica com o "i". O card Valor da aplicação perde o % "desde a aplicação".
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.1.0 (25/11/2026, sessão 20261125-0118-investimentos-i1-1, demanda 368d8f36; PLANO_EXECUCAO_I1_1_AJUSTES_APLICACAO_RAIZ v1.0.0,
// de acordo do Nicola 25/11 01:18 "De acordo com A-E") — ajustes do teste no Cdb teste:
//   A · liquidez "Depois da carência" pede os dias (dados_modelo.carencia_dias); Condições mostra os dias e a data que libera.
//   B · sai o card Movimentos do Resumo: a aba Financeiro tem um botão só, "Registrar movimento", com aplicação, resgates,
//       rendimento, taxa e IR (aplicação encerrada só lança rendimento, taxa e IR).
//   C · sai o card "Itens da aplicação": o card Ocorrências da aplicação lista as ocorrências dos itens dela ("Atualizar valor"
//       todo mês, "Aporte" na previdência) — a aberta abre Informar valor; a concluída mostra data, valor e origem. O card
//       padrão (contratos.js) só lê ocorrência do próprio contrato, por isso fica escondido nesta ficha.
//   D · Emissor escolhido da lista de partes da empresa (as que já são emissor ou instituição primeiro) ou "+ Cadastrar
//       emissor novo"; escolhido, o CNPJ vem do cadastro e a aplicação reusa a parte (só ganha o papel emissor).
//   E · Financeiro da aplicação no olhar da aplicação: aplicação e rendimento +, resgate, taxa e IR −. O lançamento no
//       Financeiro geral não muda (resgate = entrada de caixa).

//
// v1.0.0 (25/11/2026, sessão 20261125-0029-investimentos-i1, demanda e5d269c2; PLANO_EXECUCAO_I1_CONTA_E_APLICACOES_RAIZ v1.2.0,
// de acordo do Nicola 25/11 00:29 e F5) — criação. A conta de investimento é um ativo (ou sub-ativo da pessoa) com o uso
// Investimento; cada aplicação é um contrato de modelo 'investimento' (tipos inv_*), sem uso próprio (F5).
//   · montarCardAplicacoes: na aba Usos e contratos da conta, o card "Aplicações" no lugar da lista de contratos — agrupado por
//     tipo (subtotal, vencimento crescente; sem vencimento por último, pelo valor) ou corrido por vencimento; "+ Nova aplicação".
//   · Nova aplicação: tipo → formulário → uso Investimento (se ainda não houver) + contrato + emissor (parte, papel emissor) +
//     itens do tipo (fn_contrato_itens_sugeridos_criar) + 1º movimento (fn_aplicacao_movimento_registrar).
//   · aplicarFichaAplicacao: a ficha do contrato com as seções do tipo (chamada pelo contrato-licenca.js): título, faixa,
//     Condições, Valor (colunas da I0, valor de cada mês = ocorrência de "Atualizar valor"), Ocorrências, Financeiro e Partes.
//   · linhasValorConta: série da conta = soma das aplicações mês a mês (usada pelo card Valor do bem da conta, cofre-ativos.js).
// O valor atual mora em contratos.valor; o histórico, nas ocorrências do item "Atualizar valor" (F3). Sem projeção (I3).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/minutas.js`

// Versão anterior: 1.5.0 · 14/10/2026
//
// v1.5.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.4.0 … v1.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.4.0 · 08/10/2026
//
// v1.4.0 (UX F2.8, demanda 42ef8b51, sessão 20261003-1707-ux-base; "Sim. Faça 1 e 2 agora" do Nicola 08/10 20:09) —
// "Minuta ainda indisponível" deixa de listar chaves técnicas (locador_cnpj, imovel_endereco…): o que falta vem
// em português, agrupado por onde se preenche (Contrato e locatário, Fiadores, Minha empresa, Imóvel, Modelo),
// com o botão que abre a tela certa. Textos sem "vitrine".
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.3.0 · 08/10/2026
//
// v1.3.0 (UX F2.7c-3, demanda b8602a3a, sessão 20261003-1707-ux-base; "De acordo" do Nicola 08/10 14:04) —
// "Gerar de um contrato real" vira Sheet de 2 passos (o formulário fixo do index saiu); ajuda de
// placeholders vira Sheet empilhado (antes abria ATRÁS do formulário da minuta, z-index 96 < 97);
// escolha entre minutas aplicáveis vira Sheet de ações; formulário da minuta em .rz-f; lista vazia
// vira o vazio que convida (IA lê um contrato real; manual: enviar o .docx).
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.2.0 · 04/10/2026
//
// v1.2.0 (F0.2b do PLANO_UX, demanda 9e4aca28, sessão 20261003-1707-ux-base; UXR-29/30) — zero diálogo nativo: 20 alert() e 2 confirm() viram
// rzAvisar/rzPerguntar/rzResumo; excluir minuta em Sheet com item vermelho; a lista do que
// falta para gerar a minuta vira resumo de várias linhas.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.1.0 · 22/09/2026
//
// v1.1.0 (Fase 1 do wrapper de escrita, rollout Contratos+Minutas — pedido
// do Nicola 22/09/2026) — adoção do utilitário js/raiz-eventos.js (piloto
// único até aqui era cofre-ativos.js). Funções que persistem de verdade
// ganham emitirEscrita():
//   · salvarMinuta() → 'minuta' / acao 'editar' (cadastro OU edição do
//     modelo — mesmo popup pros dois casos, id resolvido depois do upload).
//   · excluirMinuta() → 'minuta' / acao 'excluir'.
//   · confirmarMinutizacao() → 'minuta' / acao 'gerar-de-contrato-real'
//     (CONFIRMADO que persiste: sobe o .docx gerado pro Storage e chama
//     saveAll(..., ['minutasContrato']), que grava a linha nova — não é só
//     leitura/preview como o nome sugeria à primeira vista).
//   · gerarMinutaNoCofre() → DUAS entidades, porque são DUAS escritas
//     diferentes na mesma operação: 'minuta' / acao 'gerar-no-cofre' (a
//     minuta preenchida foi gerada) E 'documento' / acao 'criar-via-minuta'
//     (cofre_documentos ganhou uma linha nova, vinculada ao contrato via
//     cofre_documento_vinculos — é um documento novo no Cofre, entidade
//     diferente de 'minuta').
//   · gerarMinutaContrato() → NÃO ganhou emit próprio: ela só resolve qual
//     minuta usar e delega 100% pra gerarMinutaNoCofre() (await), que já
//     emite os dois eventos acima — duplicar aqui disparava o mesmo evento
//     2x pela mesma escrita.
//   · confirmarMinutizacao() confirmado como o único outro ponto de escrita
//     real do wizard "Gerar de um contrato real" (os passos anteriores —
//     processarArquivoMinutizacao, detecção de placeholders — só leem/
//     calculam, nada é persistido até a confirmação).
// BUG DO cofre-ativos.js (objeto local ficava velho até um recarregamento
// assíncrono terminar) — VERIFICADO E NÃO ENCONTRADO aqui: salvarMinuta()
// substitui o objeto inteiro no array (`minutasContrato[idx] = dados`, não
// uma mutação parcial de referência velha) e nenhuma das funções de escrita
// deste arquivo reabre a MESMA tela de edição logo depois de salvar (o
// sheet fecha via cancelarEdicaoMinuta()) — o padrão que causou o bug no
// Cofre de Ativos não se aplica aqui. Nenhuma correção foi necessária.
// LISTENER (module boot, guarda window.__rzListenerEscritaMinutaLigado):
// aoEscrever('minuta', ...) chama renderMinutas() — mesmo padrão já usado
// em index.html após saveAll (rzMinSeCarregado('renderMinutas')) pros
// saves que passam por saveAll; cobre também gerarMinutaNoCofre(), que não
// passa por saveAll e por isso não tinha esse retorno hoje (ainda que essa
// ação específica não mude a LISTA de modelos, o listener é genérico —
// reage a qualquer 'minuta', de qualquer origem, presente ou futura).
//
// R8 — FRAGMENTAÇÃO, FATIA 3 (A.8). Terceiro corte do index.html (Beta
// v1.142.0), mesmo método do financeiro.js/contratos.js: ES module SOB
// DEMANDA via import() no switchTab('tab-minutas'), pontes window[nome] no
// index pra quem chama de fora, rzMinSeCarregado() nos ganchos de recarga.
//
// O QUE MORA AQUI: tela tab-minutas (renderMinutas, ⋮, form em sheet, salvar/
// excluir modelo, ajuda de placeholders); wizard "Gerar de um contrato real"
// (minutização: extrai texto de DOCX/PDF, detecta placeholders com IA via
// minuta-detectar-placeholders, revisão, gera DOCX); geração da minuta
// preenchida (montarValoresPlaceholdersMinuta, preencherMinutaDocx,
// gerarMinutaContrato, gerarMinutaNoCofre, prontidão do contrato); escolha
// de minuta pra um imóvel (encontrarMinutaParaImovel, listarMinutasAplicaveis,
// picker, baixar minuta padrão). Helpers exclusivos (slugArquivo,
// dataYYYYMMDD, extensoData, mesesEntreDatas, escaparXml) vieram junto —
// verificado por assert que ninguém fora daqui os usa.
//
// O QUE FICOU NO index.html: `minutasContrato` (dado) + carregar/sincronizar
// MinutasContratoSupabase; contratação pública/vitrine (chama gerarMinutaNo
// Cofre/baixarMinutaPadraoImovel/encontrarMinutaParaImovel pelas pontes);
// HTML da seção (form/wizard) — sai com a gramática.
//
// ESTADO GLOBAL LIDO: minutasContrato, contratos, imoveis, tiposImovel/
// empreendimentosCadastrados, dbAuth, CONFIG_CLIENTE, CLIENTE_ID_SUPABASE,
// pessoaIdLogada. Exclusivo (`__minzEstado`) virou nível de módulo.
// Indentação de origem mantida (template literals). Strict verificado.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/nucleo/porta.js`

//
// v1.8.0 (12/11/2026, sessão 20261112-2342-prest-partes-m3, demanda f6be5483; FICHA_MIGRACAO_PRESTADORES_PARA_PARTES_RAIZ v1.0.0 M3,
// de acordo do Nicola 12/11 23:08 e 23:42) — a administradora do contrato passa a valer pelo PAPEL da parte no contrato. Novo
// sincronizarAdministradoraContrato(db, contratoId, prestadorId): acha a parte do cadastro escolhido e grava pela
// fn_contrato_definir_administradora (encerra o papel anterior, cria o novo, mantém contratos.administradora_id e grava log).
// O salvar do contrato chama depois de gravar; a tela Detalhes do contrato (contratos.js) também.
// --------------------------------------------------------------------------
// Versões anteriores (v1.7.0 … v1.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.7.0 · 19/10/2026
//
// v1.7.0 (19/10/2026, sessão 20261019-2217-carga-silva-arrend, demanda 9404081c item 55) — o contrato lê e grava
// contratos.dados_modelo (campos do tipo; no arrendamento: atividade, área, pagamento anual/colheita, produto, ITR,
// benfeitorias, VTN). Só grava quando o formulário manda (fora do arrendamento, o que já estava fica).
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.0 … v1.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.6.0 · 19/10/2026
//
// v1.6.0 (19/10/2026, sessão 20261019-1931-carga-silva-correcoes, demanda 9404081c item 52, de acordo do Nicola 19:31) — o
// leitor de imóveis do boot (carregarImoveisSupabase) traz também as ÁREAS RURAIS que recebem contrato pelo catálogo (gleba
// e talhão com Arrendamento rural: operacao_modelo_tipos de um modelo com acordo 'contrato'), marcadas areaRural: true. É o
// que deixa o formulário de contrato abrir pela gleba. Quem lista ou conta imóveis (aba Imóveis, Visão geral, limite do
// plano, alerta de finalidade) ignora as marcadas.
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.0 … v1.5.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.5.0 · 14/10/2026
//
// v1.5.0 (14/10/2026, sessão 20261014-0045-usos-fatia2, demanda 3022603b; FICHA_FATIA2_CONTRATOS_POR_TIPO_RAIZ v1.0.0) — o
// contrato carrega e grava o tipo (contratos.tipo_contrato): o leitor traz modelo e tipoContrato; a escrita manda o tipo
// do formulário ou, no contrato novo, o escolhido em "Adicionar uso" (window.rzContratoModeloNovo.tipo_contrato).
// --------------------------------------------------------------------------
// Versões anteriores (v1.4.0 … v1.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.4.0.
//
// v1.4.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27 — F13.7, Nicola 11/10 12:29) — o leitor de
// repasses do boot (lista que alimenta Resultados, o extrato e o PDF por sócio) passa a trazer só a retirada do FLUXO:
// da empresa para um sócio, natureza distribuição. Ficam fora a retirada extraordinária (fora do fluxo dos imóveis) e
// os acertos entre pessoas que a tabela guarda desde a F13.6 (antes eles entravam como "repasse" do sócio).
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.3.0.
//
// v1.3.0 (10/10/2026, sessão 20261008-1231-pessoas-ativos, demanda a3f4c73f — F25c, Nicola 10/10 21:19) — contrato NOVO
// grava contratos.modelo quando o "Adicionar" da ficha do ativo escolheu um (window.rzContratoModeloNovo, válido só
// para aquele ativo e por 30 min). Sem escolha, o banco põe 'aluguel'. Edição não mexe no modelo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.2.0.
//
// v1.2.0 (10/10/2026, sessão 20261010-1115-onda1b-escrita, demanda 6b11c602 — Onda 1b-1) — a porta
// ganha a ESCRITA: os 9 sincronizar* (5 de item + 4 de lista, mais os 3 atalhos de prestador) saíram
// do index.html pelo mesmo caminho da 1a, SEM UMA LINHA REESCRITA. Nenhum deles escreve em global do
// index — foi medido função a função, e a única suspeita (SOCIO_PADRAO em sincronizarImovelSupabase)
// era menção em comentário. O que eles PRECISAM são 5 arrays de estado vivo do index (contratos,
// mensalidades, pessoas, repasses, empreendimentosCadastrados), que o index reatribui a cada
// carregarTudo(): vêm por atualizarContexto() a cada chamada, pelo mesmo motivo de dbAuth — injetar
// por valor uma vez deixaria o módulo com a lista velha.
//
// NÃO vieram nesta onda, de propósito: carregarAtivosParaSelectSupabase e carregarPartesParaSelect-
// Supabase. Os caches deles (ativosParaSelect/partesParaSelect) têm 4 pontos de invalidação, e DOIS
// estão dentro do js/financeiro.js, que faz `partesParaSelect = null` direto. Mover o cache para cá
// sem mover a invalidação faria o seletor de partes nunca mais ver uma parte nova — falha silenciosa,
// sem erro na tela. Pede ficha própria (1b-2).
//// v1.1.0 (10/10/2026, sessão 20261010-0155-onda1-nucleo, demanda 6b11c602) — CORREÇÃO DE DEFEITO MEU,
// achado pelo Nicola no teste 5 da v1.0.0: a VITRINE PÚBLICA parou de abrir, com a mensagem genérica
// "Este link não abre mais: ele foi revogado, expirou ou está incompleto". Causa: instalarPorta()
// exigia clienteId, e a vitrine pública roda ANTES de qualquer login (index.html, ramo
// `ehVitrinePublica`) — ali CLIENTE_ID_SUPABASE ainda é null. O throw da instalação subia pela ponte e
// caía no catch do js/vitrine.js, que mostra a mensagem de link expirado para QUALQUER erro. O link
// estava perfeito; a porta é que se recusava a abrir. A guarda era mais rígida do que qualquer leitor
// precisa: dos 14, só resolverVitrinePublicaSupabase dispensa cliente_id — e é exatamente o único que
// roda sem sessão. Agora instalarPorta() exige só o db, e a exigência de cliente_id virou guarda POR
// CHAMADA, em chamar(): quem precisa de cliente_id e não tem falha com erro nomeado, em vez de
// consultar com null e devolver lista vazia em silêncio (que era o comportamento do index antigo).
//// v1.0.0 (10/10/2026, sessão 20261010-0155-onda1-nucleo, demanda 6b11c602 — Onda 1a da
// fragmentação, plano aprovado pelo Nicola 09/10 21:15) — primeiro módulo do núcleo.
// Os 13 leitores saíram do index.html SEM UMA LINHA REESCRITA: o corpo de cada um veio
// byte a byte, e o que mudou foi só ganhar "export" na frente e passar a resolver
// dbAuth / CLIENTE_ID_SUPABASE / CONFIG_CLIENTE / SOCIO_PADRAO e os 5 ajudantes de
// tradução pelas variáveis deste módulo, preenchidas uma vez por instalarPorta() —
// mesma convenção de injeção do comum-licenca.js. Os nomes das funções NÃO mudaram,
// então os 18 sítios de chamada do index seguem chamando carregarImoveisSupabase()
// como antes, pela ponte window[nome] (ver "PORTA DE LEITURA" no index.html).
//
// Por que estes 13 e não os outros: são os leitores PUROS — consultam e devolvem, sem
// escrever em nenhuma global do index. Os dois leitores com cache próprio
// (carregarAtivosParaSelectSupabase, carregarPartesParaSelectSupabase) e os 9
// sincronizar* (escrita) ficaram no index de propósito, para a Onda 1b: cache e
// escrita mexem em estado e pedem ficha própria.
//
// Os 5 ajudantes de tradução (converterDataISOparaBR, dataParaCompetencia,
// mapStatus*ParaAntigo) ficaram no index porque os sincronizar* também os usam —
// duplicar seria violação da CAN-03. Entram aqui por injeção.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/partes.js`

//
// Versão anterior: 1.0.1 · 10/10/2026
//
// v1.0.1 (demanda 28aa5ce1, sessão 20261003-1707-ux-base) — ligarBuscaPartes não reescreve a barra enquanto a pessoa
// digita: o termo guardado vem sem espaços nas pontas e, na pausa da digitação, o espaço depois de "Maria " sumia.
// Só sincroniza a barra quando o termo muda por fora (limpar, outra tela).
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.0.0 · 10/10/2026
//
// v1.0.0 (10/10/2026, sessão 20261010-1425-onda2a-partes, demanda 6b11c602 — Onda 2a da
// fragmentação, plano aprovado pelo Nicola 09/10 21:15) — 30 telas de Partes saíram do
// index.html SEM UMA LINHA REESCRITA: cada função veio byte a byte e só ganhou "export".
//
// POR QUE AQUI NÃO HÁ INJEÇÃO, diferente do js/nucleo/porta.js: `let` no topo de um
// <script> clássico entra no escopo léxico global, que um módulo ES alcança como NOME
// LIVRE — e sempre no valor corrente, porque a resolução é no binding, não numa cópia.
// Isso não é teoria: o js/financeiro.js já lê `contratos` e chama `arquivoParaBase64()`
// assim hoje, sem import nenhum. Então dbAuth, CLIENTE_ID_SUPABASE, pessoas, imoveis e as
// funções do index que ficaram (renderPartes, pendenciasParte, logScreen, mostrarToast…)
// são usadas aqui como estavam. O porta.js injeta por ter nascido antes desta prova; não
// vou reescrevê-lo só por isso — está publicado e testado.
//
// O QUE FICOU NO INDEX de propósito:
//  · as 16 funções do domínio que DEVOLVEM VALOR e são síncronas (renderPartes,
//    pendenciasParte, parteEhPrestador, obterSociosConhecidos, calcularExtratoSocio…).
//    A ponte é assíncrona: quem faz `const x = pendenciasParte(p)` receberia uma Promise
//    e quebraria em silêncio. É o mesmo motivo pelo qual montarBoxDivisaoSocietaria não
//    se mudou — o js/imoveis.js a usa dentro de uma concatenação de innerHTML.
//  · carregarPartesParaSelectSupabase — tem cache com invalidação dentro do financeiro.js
//    (demanda 5e737cff, Onda 1b-2).
//  · obterPessoaIdPorNome — é injetada no js/nucleo/porta.js; tirá-la daqui quebraria
//    a instalação da porta.
//  · renderSociosDistribricao e abrirFichaParte — 377 bytes somados, chamadas por módulos;
//    mover ambas aumentaria a superfície por quase nada.
//
// Chamadas de fora chegam pela ponte window[nome] do index (bloco "PARTES"), que é o
// mesmo rzPonteModulo dos outros módulos R8.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/pecuaria-leite.js`

//
// v2.1.0 (24/12/2026, sessão 20261224-1725-leite-robo-mes, demanda e32bdcaf; FICHA_PROGRAMA_LEITE_L1_RAIZ v1.1.0, seção 5, de acordo do
// Nicola 24/12 16:29 e 17:17) — leite ESTIMADO de cada mês (média por vaca × vacas com leite × dias do mês), separado do MEDIDO no dia; o
// estimado do ano passa a ser a soma dos meses inteiros. Versão anterior: 2.0.0.
// --------------------------------------------------------------------------
// Versões anteriores (v2.0.0 … v2.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v2.0.0 (24/12/2026, sessão 20261224-1630-programa-leite, demanda e32bdcaf; FICHA_PROGRAMA_LEITE_L1_RAIZ v1.1.0, de acordo do Nicola
// 24/12 16:29) — o Controle leiteiro vira programa com ciclo do ano: tela própria (Resumo, Grupos, Pesagens), média por grupo (produção,
// dias de leite, partos), mês a mês, quem mudou de grupo e quem está abaixo do esperado; "Lançar pesagem" dentro do app, por brinco;
// e os 4 cards da Pecuária no Hoje. Litros do ano são estimados entre as pesagens. Versão anterior: 1.0.1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.1 … v1.0.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.0.1 (24/12/2026, mesma sessão e demanda) — título da ação de mandar o link dentro do limite de 24 letras (D6). Versão anterior: 1.0.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.0.0 (24/12/2026, sessão 20261224-1426-pesagem-leite, demanda 8ffbac6a; PROPOSTA_PESAGEM_LEITE_RUYTER_RAIZ v1.4.0, de acordo do
// Nicola 24/12 14:26) — criação: card "Leite" na ficha do lote, "Vacas por produção" e o acesso do funcionário que lança.
// Os números vêm da fn_membros_medicoes (rebanho: litros das últimas 8 pesagens, partos e começo das lactações); aqui só se separa em
// grupos e se desenha. Carregado por cofre-membros.js, cofre-controles.js e resultados.js.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/pessoas-extrato.js`

//
// v1.0.1 (17/11/2026, sessão 20261117-0010-financeiro-pessoas-ajustes, demanda 679b2700; teste do Nicola 17/11 00:05, T-3126
// reprovado) — (1) o AJUSTE do item vira uma tela só, por cima do extrato: motivo e divisão juntos (% por pessoa, adicionar
// pessoa, tirar, soma), "Salvar ajuste" e "Voltar à divisão padrão"; antes o editor abria por cima e, ao fechar, caía na
// lista de pessoas. (2) Fechar o item VOLTA AO EXTRATO da pessoa, não à lista. (3) Retirada e acerto (repasse) passam a ser
// editáveis do extrato: "Editar a retirada" abre as ações de hoje (classificar como extraordinária ou de volta ao fluxo,
// dividir em partes, excluir); acerto entre pessoas ou com a empresa ganha "Desfazer este registro" (fn_acerto_desfazer).
// (4) Chips "Retiradas" (regulares) e "Extraordinárias", cada um com a lista dele e os três totais do ano. (5) Sai o
// "Demonstrativo do mês" do fim do extrato.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.0.0 (16/11/2026, sessão 20261116-2345-financeiro-pessoas, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0, Onda 1;
// de acordo do Nicola 16/11 23:44 "de acordo com toda proposta"; protótipo PROTOTIPO_FINANCEIRO_REVISAO_RAIZ v1.4.0) — criação.
// A aba Balanço vira PESSOAS, sem chips:
//   · lista de saldos (fn_balanco_pessoas), com três números que somam o saldo: Distribuição (natureza distribuição),
//     Com a empresa (contraparte caixa, outras naturezas) e Entre pessoas (contraparte pessoa);
//   · tocar abre o EXTRATO da pessoa (fn_balanco_extrato): item a item, com como foi calculado e o saldo corrido; filtros
//     Tudo · Distribuição · Com a empresa · Entre pessoas · Retiradas;
//   · RETIRADAS do ano (fn_pessoa_retiradas_ano, F2): regulares, extraordinárias e total vêm do banco, e a lista;
//   · AJUSTE do item (lançamento ou recebimento): motivo obrigatório + a divisão do item (v1.0.1: na mesma tela), gravado
//     pela fn_divisao_excecao_definir com p_motivo (F1). Permissão financeiro.divisao.editar (Q1). "Tirar do balanço" ficou
//     fora (Q2);
//   · rodapé: Lançar retirada e Quitar (N), e o "Demonstrativo do mês" (a ficha do sócio de antes, com o compartilhar).
// O módulo não guarda regra de dinheiro: lê o banco e mostra. O saldo corrido é a soma das linhas na ordem da data, e a
// última linha bate com o saldo do topo (teste T-FIN-02).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/raiz-ui.js`

// Versão anterior: 1.9.0 · 23/10/2026
//
// v1.9.0 (23/10/2026, sessão 20261023-0935-computador-c4, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §7 e §9 C4) —
// rzConfirmar abre com a classe rz-conf: no computador, a pergunta ("Excluir este contrato?") vira uma caixa pequena no
// centro da tela, em vez do painel de altura toda à direita. No celular nada muda.
// --------------------------------------------------------------------------
// Versões anteriores (v1.8.0 … v1.8.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.8.0 · 23/10/2026
//
// v1.8.0 (23/10/2026, sessão 20261023-0915-computador-c6, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §11, de acordo do Nicola 23/10 08:51) — C6 · escala de letras: 17 tamanhos de letra escritos em número (font-size:13px etc.) trocados pelos da escala (--fs-mini 11 · --fs-sec 12,5 · --fs-corpo 14 · --fs-titulo 17; 16 px fica, por causa do zoom do iPhone em campo, e 18 px ou mais também — herói e números grandes). Nada muda de lugar; só o tamanho passa a ser o mesmo em todas as telas.
// --------------------------------------------------------------------------
// Versões anteriores (v1.7.0 … v1.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.7.0 · 23/10/2026
//
// v1.7.0 (23/10/2026, sessão 20261023-0025-computador-c2, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.0.0 §7, de acordo do
//   Nicola 22/10 10:32 e "siga em frente" 23/10 00:22) — sheets no computador (≥ 1024 px com mouse): o sheet de AÇÕES abre
//   preso ao botão que o abriu, como menu de contexto (popover de 300 px); o de formulário e os demais seguem como painel à
//   direita, com o cabeçalho único do raiz.css 1.12.0. Classificação pelo conteúdo do sheet, sem mexer no abrirSheet do
//   index: só ações (.rz-act) e nenhum campo = ações. Sem clique recente (teclado, abertura por código) fica o painel.
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.1 … v1.6.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.6.1 · 20/10/2026
//
// v1.6.1 (20/10/2026, sessão 20261020-1943-calendario-rapido, demanda b3aeefaf; Nicola 19:43 "não está atualizando o tempo de
// carregamento ao passar de 45 s, apenas ao chegar nos 60 s") — rzProgressoLeitura: a barra parava no tempo típico e só
// mudava o texto em 1,5× esse tempo. Agora a barra segue andando devagar (curva que nunca chega ao fim) e o texto passa por
// três estados: dentro do tempo típico · "um pouco mais que o normal, ainda lendo" · "arquivo longo… até 2 min".
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.0 … v1.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.6.0 · 20/10/2026
//
// v1.6.0 (20/10/2026, sessão 20261019-2331-fatura-analise, demanda c36b09b2 — de acordo do Nicola 19/10 23:50) —
// rzProgressoLeitura, NOVO: o progresso por etapas da leitura de documento (cartão do arquivo, passos com ✓, barra,
// tempo decorrido com o tempo típico, "mantenha o app aberto") vira componente único, para importar fatura e extrato
// com a mesma experiência. Desenha dentro de um elemento (sheet já aberto) ou numa camada própria por cima da tela.
// Mantém a tela acesa e avisa antes de sair enquanto lê. Também em window.rzProgressoLeitura.
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.0 … v1.5.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.5.0 · 14/10/2026
//
// v1.5.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.4.0 … v1.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.4.0 · 11/10/2026
//
// v1.4.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; bloco "Produto, já registrado", Nicola 11/10 18:41 ("quero evoluir com Produto, já registrado"); F13 §3.5 e F13.4) — rzEditarDivisao
// ganha a opção modos: true, com o seletor "%  ·  Cotas  ·  Valor" no topo (Valor só quando há valorBase), como no
// Splitwise:
//   · Cotas: cada pessoa recebe um número de cotas (1, 2, 1,5…) e o percentual sai da proporção;
//   · Valor: cada pessoa recebe um valor em R$; a soma precisa bater com o total do movimento;
//   · o percentual continua sendo o que o banco soma; o modo, as cotas e o valor vão juntos em cada linha para a
//     folha reabrir igual (fn_divisao_excecao_definir já guarda desde a F13.4);
//   · "Dividir igual" funciona nos três modos.
// Sem a opção, o editor é o de sempre (só %). aoSalvar recebe (itens, { igual, modo }), e cada item traz modo, cotas, valor.
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.3.0 · 11/10/2026
//
// v1.3.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demanda f3e6cd27; F13 §3.5) — rzEditarDivisao ganha a opção
// igualar: true, que mostra "Dividir igual entre todos" (percentuais iguais; o arredondamento fica com o primeiro, que é
// quem pagou). O retorno de aoSalvar passa a trazer igual: true quando a divisão ficou igual. Sem a opção, nada muda.
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.2.0 · 07/10/2026
//
// v1.2.0 (07/10/2026, sessão 20261007-0158-financeiro, demanda f3e6cd27 — pedido do Nicola
// 01:58: "há 3 telas distintas, padronize"): componente ÚNICO rzEditarDivisao para toda
// divisão em % entre pessoas — exceção de um lançamento (Financeiro), divisão do contrato e do
// imóvel (Divisão Societária) e propriedade do ativo (Ativos). Linha compacta numa só altura:
// nome (e o que é: sócio, parte externa ou o valor) · campo % · remover; "Adicionar pessoa"
// (pessoas cadastradas ou nome livre, quando permitido); soma ao vivo com o que falta; rodapé
// Cancelar | Salvar, Salvar só liga em 100% com todos os nomes. Também em window.rzEditarDivisao.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.1.0 · 04/10/2026
//
// v1.1.0 (F1.1 do PLANO_UX, demanda c5d844a4, sessão 20261003-1707-ux-base, "Aprovado.
// Siga" do Nicola 04/10 08:09; DIRETRIZES UXR-28) — rzConfirmar, rzEscolher e rzAviso
// abrem com { empilhar: true }: com um sheet já aberto, vão para o NÍVEL 2 da pilha
// (index.html 1.298.0) e o sheet de baixo volta intacto ao responder ou fechar. Sem sheet
// aberto, nada muda. Assinaturas iguais.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.0.0 · 03/10/2026
//
// v1.0.0 (03/10/2026, sessão 20261003-2250-financeiro, demanda 94245176,
// decisão D25 do Nicola) — módulo NOVO com os 3 substitutos que a DIRETRIZES
// UXR-30 exige no lugar de alert()/confirm()/prompt(), na assinatura do
// PLANO_UX_PWA_ATUAL (fatia F0.2), para a frente UX adotar sem reescrever:
//   rzToast(msg, { tipo, desfazer, rotuloDesfazer, duracao })
//   rzConfirmar({ titulo, impacto, destrutivo, rotuloConfirmar, rotuloCancelar }) → Promise<boolean>
//   rzEscolher({ titulo, sub, opcoes: [{ valor, titulo, sub, icone }] })        → Promise<valor|null>
// e 1 auxiliar para o caso que o alert() fazia e nenhum dos 3 cobre — um
// resumo de várias linhas que a pessoa precisa ler (ex.: fim da importação
// do extrato):
//   rzAviso({ titulo, linhas, rotulo })                                          → Promise<void>
//
// Tudo é Sheet (única superfície modal, REGRAS §2) montado pelos helpers que
// já existem no index.html (abrirSheet / fecharSheet / rzSheetCabecalho /
// mostrarToast / rzDev) — nenhuma superfície nova, nenhum CSS novo. Sheet
// fechado pelo X, por toque fora ou por arraste conta como "Cancelar".
// Destrutivo segue REGRAS §6: a confirmação vira o último item vermelho de um
// Sheet de ações (nunca botão vermelho em rodapé) e dispara o háptico
// 'warning' (UXR-35). Também publica window.rzToast/rzConfirmar/rzEscolher/
// rzAviso para código inline do index.html.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/relatorios-executivos.js`

//   Versão anterior: 1.39.0
//
// v1.39.0 (24/12/2026, sessão 20261224-1245-aposentadoria-p5-4, demanda 99d623d6; PLANO_EXECUCAO_P5_4_INFORME_EMPRESA_E_DEPENDENTES_RAIZ v1.0.0
//   F1–F3, de acordo do Nicola 24/12 12:41) — Informe para o IR ganha a escolha "De quem" (cada pessoa com ficha ou "A empresa"); "A empresa"
//   busca fn_relatorio_informe_empresa e monta pelo js/relatorio-informe-empresa.js (Informe fiscal da empresa, com os informes por
//   beneficiário). Sem pessoa com ficha, abre direto o da empresa quando o cadastro tem CNPJ. Versão anterior: 1.38.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.38.0 … v1.38.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.38.0 (22/12/2026, sessão 20261222-2105-aposentadoria-p4b, demanda 99d623d6; PLANO_EXECUCAO_P4B_PROJECAO_EQUILIBRIO_RAIZ v1.0.0, E1–E6 de
//   acordo do Nicola 22/12 21:01) — relatório novo "Projeção de equilíbrio" (tipo projecao, relatorios.projecao_equilibrio, Premium) no
//   grupo Investimentos, ao lado de "Renda na aposentadoria": dados de fn_relatorio_projecao_equilibrio, páginas, motor e "Ajustar" em
//   js/relatorio-projecao-equilibrio.js (carregado só ao abrir). Chip da pessoa (titular) e Ajustar; nada é gravado. Versão anterior: 1.37.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.37.0 … v1.37.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.37.0 (22/12/2026, sessão 20261222-2025-aposentadoria-p5-2, demanda 99d623d6; PLANO_EXECUCAO_P5_INFORME_IR_RAIZ v1.1.0, D1–D6 de acordo
//   do Nicola 20/12 23:08, "Pode fazer" 22/12 20:22) — relatório novo "Informe para o IR" (tipo informe_ir, relatorios.informe_ir) no
//   grupo novo Fiscal de Geral: dados de fn_relatorio_informe_ir, páginas em js/relatorio-informe-ir.js (carregado só ao abrir). Na
//   barra: chip do ano-calendário e da pessoa (quando há mais de uma). Versão anterior: 1.36.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.36.0 … v1.36.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.36.0 (20/12/2026, sessão 20261220-1600-aposentadoria-p4a, demanda 99d623d6; PLANO_EXECUCAO_P4A_RENDA_APOSENTADORIA_RAIZ v1.2.0, de acordo
//   do Nicola 20/12 15:52 e 15:56) — relatório novo "Renda na aposentadoria" (tipo aposentadoria, relatorios.aposentadoria) no grupo
//   Investimentos: dados de fn_relatorio_aposentadoria, páginas e conta em js/relatorio-aposentadoria.js (carregado só ao abrir). Na
//   barra: chip da pessoa (quando há mais de uma) e "Ajustar", que abre o painel de parâmetros; o resultado é refeito sem buscar de
//   novo e nada é gravado. Versão anterior: 1.35.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.35.0 … v1.35.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.35.1 (19/12/2026, sessão 20261219-0100-relatorio-despesas-fase2, demanda a8814c38; PLANO_EXECUCAO_RELATORIO_DESPESAS_RAIZ v1.3.0)
//   — Despesas e onde economizar: o rodapé mostra a versão que fn_relatorio_despesas devolve, não "v1" fixo. Versão anterior: 1.35.0

//
// v1.35.0 (18/12/2026, sessão 20261218-2245-relatorio-despesas, demanda a8814c38; PLANO_EXECUCAO_RELATORIO_DESPESAS_RAIZ v1.1.0, de acordo
//   do Nicola 18/12 22:45 e 23:17) — relatório novo "Despesas e onde economizar" (tipo despesas, relatorios.analise_despesas) no
//   botão Família: dados de fn_relatorio_despesas, páginas montadas por js/relatorio-despesas.js (carregado só ao abrir), com a
//   moldura, o PDF e o Compartilhar daqui. Período: últimos 3, 6 ou 12 meses ou o ano. Versão anterior: 1.34.1
// --------------------------------------------------------------------------
// Versões anteriores (v1.34.1 … v1.34.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.34.1 (18/12/2026, sessão 20261218-1900-relatorio-quebra, demanda 885410f9; pedido do Nicola 18/12 18:55 "ajustar esta formatação pra
//   não quebrar campo nenhum") — no celular as tabelas quebravam palavras e datas no meio (02/04/ | 2027) porque a célula usava
//   overflow-wrap:anywhere. Passa a quebrar só entre palavras (break-word) e as células de data ganham a classe dt (não quebram).
//   Vale para todos os relatórios deste módulo. Versão anterior: 1.34.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.34.0 … v1.34.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.34.0 (16/12/2026, sessão 20261216-2010-rel-proventos, demanda 885410f9; pedido do Nicola 16/12 19:58–20:05, protótipos
//   PROTOTIPO_RELATORIO_PROVENTOS_MES_A_MES_RAIZ v1.2.0 e PROTOTIPO_RELATORIOS_POR_RAMO_RAIZ v1.0.0, de acordo 20:06 "pode fazer") —
//   (1) "Proventos e rendimentos" (R5) evolui: dados da fn_relatorio_proventos (nova, só leitura); recebido e a receber (já anunciado)
//   mês a mês por grupo (Ações, FIIs, Exterior, Renda fixa e outros), % do ano já recebido, quanto rende do que você pagou e do valor de
//   hoje (custo e valor médios do ano, mês a mês), ativo por ativo com ordenação, os 12 meses ao tocar e filtro pelo mês, e ano a ano.
//   (2) O catálogo da tela Relatórios sai do index e mora aqui (renderCatalogoRelatorios): botões Geral · Imóveis · Investimentos ·
//   Comercial · Família no topo, só os ramos ligados na empresa, escolha guardada no aparelho; dentro, os grupos de sempre.
// v1.33.0 (11/12/2026, sessão 20261211-1530-fgc-valor, demanda 885410f9; pedido do Nicola 11/12 15:30 "pode incluir próximo às barras o
//   valor do investimento em cada banco?") — Exposição ao FGC: cada barra de "Quanto de cada banco está coberto" mostra o valor aplicado no
//   banco (compacto, ex.: R$ 280 mil) antes do % do limite.
// --------------------------------------------------------------------------
// Versões anteriores (v1.32.1 … v1.32.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.32.1
//
// v1.32.1 (09/12/2026, sessão 20261208-1945-app-android, demanda 720492fa; PLANO_EXECUCAO_TELA_DENSA_LETRA_RAMO_RAIZ v1.0.0, de acordo do Nicola 09/12 13:39) — escala de letras, fase 2: font-size em px passa a usar o token --fs-* da faixa (mesma tabela da fase 1); campo de formulário em 16 px e desenho ficam em px. Linha do sumário com var(--line) no lugar do hex solto (dem ee1ccc20).
// --------------------------------------------------------------------------
// Versões anteriores (v1.32.0 … v1.32.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.32.0
//
// v1.32.0 (03/12/2026, sessão 20261203-1840-filtro-pessoa, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.6.0, F52–F55, de acordo
//   do Nicola 03/12 18:39 "Pode sim fazer. Os filtros podem ser por pessoa") — filtro "Pessoa" nos relatórios de investimentos
//   (Evolução, Proventos, Custos, Índices e liquidez) e no Patrimônio do mês: as pessoas vêm da Propriedade dos bens (da empresa e
//   externas); bem com mais de um dono entra pela parte da pessoa. Versão anterior: 1.31.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.31.0 … v1.31.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.31.0 (03/12/2026, sessão 20261203-0850-investimentos-h-p, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.5.0, F43,
//   PROTOTIPO_INVESTIMENTOS_I5_H_P v1.1.0, de acordo do Nicola 03/12 09:28 "a partir do 1º plano Essencial" e 13:54 "Pode montar") —
//   relatório novo "Patrimônio do mês" (tipo patrimonio, relatorios.patrimonio): valor no fim de cada mês por ramo, ponte do período
//   (aplicações, resgates, rendimento, proventos pagos, valorização e queda informada dos bens), composição, Investimentos por conta e
//   por tipo, e a qualidade do dado (data e idade de cada avaliação, bens sem valor). Filtros: período, ramo e consolidado ou
//   detalhado; tela, PDF e planilha. Dados de fn_relatorio_patrimonio. Versão anterior: 1.30.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.30.0 … v1.30.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.30.0 (03/12/2026, sessão 20261203-0850-investimentos-h-p, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.5.0, F50,
//   PROTOTIPO_INVESTIMENTOS_I5_H_P v1.1.0, de acordo do Nicola 03/12 09:28 e 09:34) — relatório novo "Índices, liquidez e projeção"
//   (tipo inv_indices, relatorios.investimentos): distribuição da carteira por índice com taxa média e equivalente ao ano, liquidez
//   por ano de vencimento com o acumulado, o realizado de 12 meses e a projeção de 12 meses e 5 anos contra CDI e IPCA (premissas do
//   Focus, do Banco Central). Situação de hoje, filtro de conta; tela, PDF e planilha. Dados de fn_relatorio_investimentos_indices.
// --------------------------------------------------------------------------
// Versões anteriores (v1.29.0 … v1.29.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.28.0 (29/11/2026, sessão 20261129-0945-itens-programa, demanda d8061e47; FICHA_ITENS_NO_PROGRAMA_E_CPF v1.1.0) — Relatório de
// viagem: o CPF entra na lista de documentos dos viajantes (fn_viagem_relatorio passou a trazê-lo). Versão anterior: 1.27.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.27.0 … v1.27.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.27.0 (28/11/2026, sessão 20261128-2220-ficha-meses; pedido do Nicola 28/11 22:16 "neste relatório peço colocar o mês nos
//   quadradinhos") — Ficha do imóvel › Imóveis: o mês (jan…dez) escrito embaixo de cada quadradinho da linha do ano. Versão anterior: 1.26.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.26.0 … v1.26.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.26.0 (28/11/2026, sessão 20261128-0120-viagens-categorias, demanda d8061e47; pedido do Nicola 28/11 01:15) — relatório Viagens
//   abre cada viagem nos custos por categoria (voos, hospedagem, carro, ingressos…): valor dos itens pagos, com a mesma regra do
//   Relatório de viagem (lido de fn_ciclo_roteiro de cada viagem, sem mudança no banco). Versão anterior: 1.25.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.25.0 … v1.25.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.25.0 (28/11/2026, sessão 20261128-0055-viagens-resumo-2, demanda d8061e47; revisão do Nicola 28/11 00:50) — relatório Viagens
//   sem tabela: cada viagem em 2 linhas (nome e pago; período, dias, tipo e pessoas embaixo) e o total; sai Cotado. Versão anterior: 1.24.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.24.0 … v1.24.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.24.0 (28/11/2026, sessão 20261128-0040-viagens-resumo, demanda d8061e47; revisão do Nicola 28/11 00:37) — relatório Viagens sem
//   texto espremido: Viagem (tipo e pessoas embaixo), Período, Dias, Cotado, Pago; sai Reservado e as menções a "fora do Financeiro".
// --------------------------------------------------------------------------
// Versões anteriores (v1.23.0 … v1.23.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.22.0 (28/11/2026, sessão 20261128-0005-viagem-relatorio, demanda d8061e47; FICHA_RELATORIO_DE_VIAGEM v1.1.0, de acordo do Nicola
//   28/11 00:00) — dois relatórios do programa Viagens no modelo executivo: "Relatório de viagem" (tipo viagem, fn_viagem_relatorio:
//   situação, Cotado/Reservado/Pago, participantes com documentos de viagem e validade — nunca o número —, resumo de bolso por
//   categoria, roteiro por dia, financeiro por etapa, quem pagou e documentos; chip Com/Sem valores) e "Viagens" (tipo viagens,
//   fn_viagens_resumo: uma linha por viagem com datas, dias, tipo, quem vai e custos; chip do ano). Abrem por abrirRelatorioExecutivo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.21.0 … v1.21.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.21.0
//
// v1.21.0 (27/11/2026, sessão 20261127-2235-busca-geral, decisão do Nicola 27/11 22:31) — Investimentos no patrimônio: "Compra de bem"
//   e "Compra de imóvel e custos" viram uma linha só, "Compra de bens" (o detalhe por bem continua na seção Por bem). Versão anterior: 1.20.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.20.0 … v1.20.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.20.0 (26/11/2026, sessão 20261126-1330-investimentos-i2a, demanda 885410f9; PLANO_EXECUCAO_I2_I3_I4_INVESTIMENTOS_RAIZ v1.2.0, I2a, e
//   PROTOTIPO_INVESTIMENTOS_I2_I4_POSICAO_FGC v1.1.0, tela 13; de acordo do Nicola 26/11 12:12, "relatórios ok") — R6 Renda variável:
//   posição e resultado (tipo rv, código relatorios.investimentos, fn_rv_carteira): uma linha por código com quantidade, preço médio,
//   custo, valor pelo último preço, não realizado, realizado e proventos do ano; as vendas do ano por mês com a marca dos R$ 20 mil
//   (informativa, sem DARF); planilha com uma linha por aplicação. Situação de hoje, sem chip de período. Abre por abrirRelatorioExecutivo('rv').
// v1.19.0 (26/11/2026, sessão 20261126-1215-investimentos-i4, demanda 885410f9; PLANO_EXECUCAO_I2_I3_I4_INVESTIMENTOS_RAIZ v1.2.0, I4, e
//   PROTOTIPO_INVESTIMENTOS_I2_I4_POSICAO_FGC v1.1.0; de acordo do Nicola 26/11 12:12, "relatórios ok") — Exposição ao FGC
//   (relatorios.investimentos_fgc, fn_fgc_exposicao, tipo fgc): por titular e banco (CNPJ raiz), o total coberto em % do limite de
//   R$ 250 mil, o excesso e até quando; os vencimentos de cada banco com a soma que sobra; total do titular contra o teto de R$ 1 milhão;
//   planilha com uma linha por aplicação. Situação de hoje, sem chip de período. Abre por abrirRelatorioExecutivo('fgc').
// v1.18.0 (25/11/2026, sessão 20261125-2330-rel-ficha-imovel, demanda bf8ab9a9; plano + protótipo v1.0.0, de acordo do Nicola 25/11 23:24) — Ficha financeira do imóvel
//   (relatorios.ficha_imovel, fn_relatorio_ficha_imovel): o ano por imóvel em tela (KPIs, abas Imóveis/Atrasos/Proprietários/Administradoras, detalhe com
//   cadastro, contrato vigente, mês a mês, despesas, atrasos e parte de cada proprietário) e planilha de 5 abas. Proprietários só com a parte no
//   resultado, sem volume de repasses (pedido do Nicola). Abre por abrirRelatorioExecutivo('ficha_imovel').
// v1.17.0 (18/11/2026, sessão 20261118-2125-cadastro-em-tela, demanda 6412873a; PLANO_CADASTRO_EM_TELA_CORRECOES_RAIZ v1.2.0, de acordo do Nicola 18/11 21:21 (Q1–Q3 sim)) — Cadastro da carteira: corrigir direto da linha. Tocar num imóvel abre:
//   Reajustar (a tela de reajuste), Corrigir o inquilino (o formulário do inquilino), Corrigir o contrato (a edição do contrato),
//   Dar baixa nos recebimentos (o Financeiro do contrato, com "‹ Voltar ao Cadastro"), Encerrar o contrato (e, encerrado, "Criar o
//   novo contrato neste imóvel"), Criar contrato neste imóvel (vago) e Anexar documento (ao contrato ou ao imóvel). Ao salvar ou
//   fechar, o relatório relê o banco. Os ids e o "N em aberto" vêm da fn_relatorio_cadastro_carteira (F1); sem id, acha pelo nome
//   como antes. Versão anterior: 1.16.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.16.0 … v1.16.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.16.0 (18/11/2026, sessão 20261118-0815-financeiro-relatorios, demanda 679b2700; FICHA_REVISAO_FINANCEIRO_RAIZ v1.0.0, Onda 4;
//   de acordo do Nicola 16/11 23:44 e Onda 4 liberada 18/11 08:14; protótipo PROTOTIPO_FINANCEIRO_REVISAO_RAIZ v1.4.0) — dois
//   relatórios novos, só fatos e dados (REL-56): "Balanço entre pessoas · analítico" (relatorios.balanco_analitico, Plus e acima):
//   capa com os números, saldo por pessoa e composição (Distribuição + Com a empresa + Entre pessoas = Saldo, fn_balanco_pessoas);
//   uma página por pessoa com o saldo anterior, os itens do mês e o saldo corrido (fn_balanco_extrato, a mesma do extrato da
//   pessoa); tocar numa linha de lançamento ou recebimento abre o mesmo ajuste da Onda 1 (pessoas-extrato.js 1.1.0). Mês ou
//   "Desde o início". "Ativos e contratos por pessoa" (relatorios.ativos_por_pessoa, todos os planos com Relatórios): capa com a
//   parte de cada um no valor e na receita; uma página por pessoa com ativo, vínculo, parte, contrato vigente, valor por mês e
//   parte por mês (fn_relatorio_ativos_por_pessoa, F4). Os dois com PDF e planilha (Compartilhar › Baixar a planilha).
// --------------------------------------------------------------------------
// Versões anteriores (v1.15.0 … v1.15.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.15.0
//
// v1.15.0 (17/11/2026, sessão 20261117-2335-comercial-relatorios2, demanda 285a0058; FICHA_RECEITA_UNIDADES_GERADORAS v1.14.0 §13.15,
//   de acordo do Nicola 17/11 23:30) — os 5 relatórios restantes do Comercial, lidos de fn_relatorio_comercial v1.1.0: Margem por
//   item e safra (comercial.rel_margem), Funil de interessados (rel_funil), Recebíveis das vendas (rel_recebiveis, pelo vencimento),
//   Entregas (rel_entregas, pela entrega prevista) e Preços e tabelas (rel_precos, vigentes no fim do mês). Mesma casca, filtros,
//   PDF e planilha dos 4 primeiros. Versão anterior: 1.14.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.14.0 … v1.14.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.14.0 (17/11/2026, sessão 20261117-2250-comercial-relatorios, demanda 285a0058; FICHA_RECEITA_UNIDADES_GERADORAS v1.13.0 §13.14,
//   de acordo do Nicola 17/11 23:07 — Q9 sem quebra por tabela, Q10 ok) — os 4 primeiros relatórios do Raiz Comercial, no modelo
//   executivo e lidos só de fn_relatorio_comercial (CAN-01): Pedidos do mês (comercial.rel_pedidos), Itens mais vendidos
//   (comercial.rel_itens), Faturamento por cliente (comercial.rel_clientes) e Vendas por ponto de venda (comercial.rel_ativos).
//   Filtros: mês e ponto de venda (ativos com tabela de venda); mês em andamento sai com PRÉVIA. Compartilhar abre "Enviar o
//   resumo" e "Baixar a planilha" (baixarPlanilhaLista, REL-41/61). Versão anterior: 1.13.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.13.0 … v1.13.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.13.0 (16/11/2026, sessão 20261114-2342-investimentos-patrimonio, demanda fd3898f7; FICHA_RELATORIO_INVESTIMENTOS_PATRIMONIO
//   v1.0.0 e protótipo aprovados pelo Nicola 15/11) — relatório novo "Investimentos no patrimônio" (relatorios.investimentos, Premium),
//   tipo 'investimentos' do modelo executivo, lido só de fn_relatorio_investimentos_patrimonio (CAN-01): capa com a leitura, os 4
//   números (gerado, reinvestido, taxa, distribuído), cascata do caixa e reinvestido por mês; página 2 por ramo, por tipo, por bem
//   (custo investido × valor atual) e os maiores lançamentos. Ano e ramo nos filtros; PDF e Compartilhar como os outros.
// --------------------------------------------------------------------------
// Versões anteriores (v1.12.0 … v1.12.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 1.12.0
//
// v1.12.0 (13/11/2026, sessão 20261113-2040-cadastro-em-tela, demanda c4fb7da1; PLANO_RELATORIOS_CADASTRO_EM_TELA v1.0.0, de acordo
//   do Nicola 13/11 20:33) — Cadastro da carteira e Cadastro de partes e pessoas abrem EM TELA (casca do Acompanhamento): números,
//   abas, filtros, linhas tocáveis com as ações que já existem e rodapé Compartilhar · Exportar planilha (planilhas de sempre).
//   Sem mudança no banco: a parte é achada pelo nome (e CPF/CNPJ quando há nome repetido); o imóvel e o contrato pelas listas do
//   app. Versão anterior: 1.11.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.11.0 … v1.11.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.11.0 (13/11/2026, sessão 20261113-1910-reajuste-desde; achados do Nicola 19:06) — Acompanhamento do mês: a fileira de filtros
//   sem barra de rolagem; recebido sem diferença mostra "sem diferença" (antes repetia "a receber R$ X" ao lado do recebido, o que
//   confundia); a barra do topo não passa da largura da tela; ao fechar o relatório a página volta para a posição horizontal 0
//   (a tela de Relatórios ficava deslocada para o lado até reabrir o app). Versão anterior: 1.10.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.10.0 … v1.10.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.10.0 (13/11/2026, sessão 20261113-1530-dividir-recebimento, demanda 76a2f670 E8; D2 do Nicola 13/11 13:35 "usar a do
//   documento e garantir que vai sair no relatório das diferenças" + 14:05 "Diferenças = acompanhamento do mês") — Acompanhamento
//   do mês ganha o bloco "Diferenças da prestação de contas" (tela e aba "Diferenças" na planilha), lido de
//   fn_relatorio_acompanhamento_mes.diferencas_prestacao: taxa e aluguel cobrados × contrato e arredondamento das divisões de
//   recebimento do mês. Versão anterior: 1.9.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.9.0 … v1.9.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.9.0 (13/11/2026, sessão 20261113-1500-rel-cadastro-partes, demanda 35ff0daf; FICHA_RELATORIO_CADASTRO_PARTES_RAIZ v1.0.0,
//   de acordo do Nicola 13/11 14:05) — relatório novo "Cadastro de partes e pessoas" (relatorios.cadastro_partes), lido de
//   fn_relatorio_cadastro_partes (só da empresa aberta; achados calculados no banco, CAN-01). Planilha com 5 abas: Resumo
//   (contagens por fórmula), Empresa, Partes (papéis, vínculos e achados, com filtro), Pessoas e Sobre. CPF/CNPJ vem mascarado
//   do banco para quem não é admin. abrirRelatorioCadastroPartes().
// --------------------------------------------------------------------------
// Versões anteriores (v1.8.0 … v1.8.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.8.0 (11/11/2026, sessão 20261111-0905-rel-acompanhamento, demanda add3d7a0; FICHA_REL_ACOMPANHAMENTO_MES v1.0.0, de acordo
//   do Nicola 11/11 08:59: "Vamos fazer só o relatório do mês, inclui uma visão do resultado por ativo neste relatório como uma
//   aba") — relatório novo "Acompanhamento do mês" (relatorios.acompanhamento_mes), lido de fn_relatorio_acompanhamento_mes:
//   tela com mês e empreendimento, 4 números (a receber, recebido, diferença, despesas), aviso de extrato não importado e abas
//   Recebimentos (filtros em aberto / com diferença / com observação), Despesas (com origem: extrato, administradora, manual,
//   extrato a classificar; bloco fora do resultado) e Por imóvel. Tocar abre as ações do Financeiro (rzAcoesMensalidade,
//   rzAcoesDespesa) ou grava a Observação; o relatório se atualiza ao fechar o sheet. Planilha com 5 abas (Recebimentos,
//   Despesas, Por imóvel, Gráficos em imagem, Sobre), colunas amarelas para o cliente preencher. abrirRelatorioAcompanhamentoMes().
// --------------------------------------------------------------------------
// Versões anteriores (v1.7.0 … v1.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.7.0 · 23/10/2026
//
// v1.7.0 (23/10/2026, sessão 20261023-0830-computador-c4, demanda 15146a34; Nicola 23/10 08:26: "ao exportar recebimentos, não
//   está saindo com formatação padrão de relatórios do Raiz … use o exportar pendências de cadastro como padrão e escreva") —
//   baixarPlanilhaLista(): o molde da planilha do Cadastro da carteira vira a casca de TODA exportação de lista do app
//   (PADRAO_RELATORIOS v1.6.0, REL-61 a REL-66): empresa, título e linha de situação no topo, símbolo Raiz, até 4 números com
//   fórmula, cabeçalho congelado com filtro, número como número, data como data, zebra, linha Total com fórmula, fonte,
//   rodapé de impressão com página e uma aba "Sobre". Primeiro uso: Financeiro › Recebimentos e Saídas › Exportar.
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.1 … v1.6.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.6.1 · 20/10/2026
//
// v1.6.1 (20/10/2026, sessão 20261020-1846-balanco-ativo, demanda b8ff7e8d; prints do Nicola 18:37, de acordo 19:12) — no
//   celular o relatório não corta mais a lateral: o texto das células quebra linha (descrição longa como
//   "MERCADOLIVRE*MERCADOLIV" empurrava o valor para fora), a coluna Δ % da tabela "Por conta" fica só no PDF (classe hm,
//   como as outras colunas secundárias) e, se ainda passar da tela, a página rola de lado em vez de cortar. O PDF não muda.
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.0 … v1.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.6.0 · 19/10/2026
//
// v1.6.0 (19/10/2026, sessão 20261018-2336-usos-lotes, demanda 63649288; FICHA_COCKPIT_METAS_RELATORIO_RAIZ v1.0.0 e protótipo
// v1.0.0, telas 4 a 7, de acordo do Nicola 18/10 23:36) — cockpit C3, relatório novo "Relatório executivo"
// (relatorios.executivo), lido de fn_relatorio_executivo:
//   · do ramo, 2 páginas: capa com manchete e 3 pontos montados a partir dos números (D-CK6), os 4 números (resultado,
//     receita, despesa, margem), o resultado acumulado real × ano anterior × meta e a ponte da meta ao real por grupo
//     (sem meta: a composição do resultado); página 2 com o demonstrativo na ordem da DRE (real até o mês, ano anterior,
//     meta, Δ meta) e o resultado por ativo;
//   · consolidado: uma página-resumo (uma linha por ramo, Geral e Consolidado, a mesma soma do Hoje) e as 2 de cada ramo;
//   · notação REL-57: real em cor cheia escura, ano anterior em cinza claro, meta em contorno; verde e vermelho só na
//     variação; filtro de ano e de ramo; abrirRelatorioExecutivo('executivo', { ramo, ramoNome }).
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.0 … v1.5.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.5.0 · 16/10/2026
//
// v1.5.0 (16/10/2026, sessão 20261016-2010-rel-cadastro, demanda 91e3516e; de acordo do Nicola 16/10 20:08) — relatório
// novo "Cadastro da carteira" (relatorios.cadastro_carteira): planilha .xlsx com imóveis, contratos e locatários, uma
// linha por imóvel × contrato ativo, coluna Diagnóstico e Recomendações no fim, lida de fn_relatorio_cadastro_carteira.
// Abas Carteira (filtro em todas as colunas), Por empreendimento (escolha na célula B5) e Sobre. ExcelJS 4.4.0 carregado
// sob demanda (jsdelivr, cdnjs de reserva); símbolo da marca desenhado em PNG na hora. abrirRelatorioCadastroCarteira()
// abre a escolha do empreendimento e baixa o arquivo (exceção à REL-36 registrada na demanda).
// --------------------------------------------------------------------------
// Versões anteriores (v1.4.0 … v1.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.4.0 · 14/10/2026
//
// v1.4.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// Também: o resumo do topo do relatório troca o style com cor solta por uma classe (.acao-sub.rx-resumo) — zera o
// hex_solto_style deste arquivo no verificar_gramatica.py.
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.3.0 · 11/10/2026
//
// v1.3.0 (11/10/2026, sessão 20261008-1231-pessoas-ativos, demandas 0aa64e93 e 7c5c4c65; F13.8, ficha v1.4.0 e protótipo v1.3.0; de acordo do Nicola 11/10 22:55) — relatório
// novo "Retiradas extraordinárias" (relatorios.retiradas_extraordinarias), lido de fn_relatorio_retiradas_extraordinarias:
//   · só fatos e dados (REL-56): capa com cabeçalho, uma linha de números do período, 4 números e 2 gráficos de título
//     descritivo; sem manchete, sem pontos de conclusão, sem adjetivo e sem cor de juízo;
//   · com o controle de partes ligado na empresa: tabela "Pessoas com parte definida" (parte e diferença em cor neutra,
//     com sinal), traço da parte no gráfico por pessoa e "Pessoas sem parte definida"; aviso quando a soma ≠ 100%;
//   · filtro por ano ou "Todos os anos"; aberto a partir do ativo pessoa, chip com o nome (recorte por pessoa, REL-46);
//   · abrirRelatorioExecutivo(tipo, opcoes) aceita { pessoaId, pessoaNome }.
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.2.0 · 11/10/2026
//
// v1.2.0 (11/10/2026, sessão 20261011-1315-marca-saidas, demanda 680ee9f8 — marca e ramos, fase 6; plano aprovado pelo
// Nicola 11/10 11:20): a assinatura "Raiz Patrimônio" do canto do cabeçalho ganha o símbolo da marca (DIRETRIZES_MARCA
// MAR-06/09). Empresa do cliente continua à esquerda; nada mais muda. Versão anterior: 1.1.2.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.2 … v1.1.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.1.2 (09/10/2026, sessão 20261009-2055-integridade, demanda 0e5618ca): a tela do relatório sai da camada 96
// (aposentada no DESIGN_SYSTEM §5) para a 80, criada para tela cheia de leitura — acima do cabeçalho (50) e
// abaixo do véu dos sheets (97), então os filtros continuam abrindo por cima. Versão anterior: 1.1.1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.1 … v1.1.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.1.1 (07/10/2026, sessão 20261007-1845-financeiro, demanda f3e6cd27 — P5a.2): o filtro "Conta" do Fluxo de
// caixa não lista cartão de crédito (as compras estão na conta que paga a fatura). Versão anterior: 1.1.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.1.0 (07/10/2026, sessão 20261007-0137-financeiro — P4b, B4): Visão gerencial mostra o reembolso
// de quem pagou despesa da própria conta (fn_apurar_distribuicao): passo "Reembolso" na cascata da
// capa, coluna "(+) Reembolso" no quadro por pessoa e nota explicando. Versão anterior: 1.0.1.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.1 … v1.0.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.0.1 (07/10/2026, sessão 20261007-0137-financeiro — teste do Nicola 01:37): os
// filtros (período, conta) abriam POR TRÁS do relatório. A tela do relatório passa a
// ficar na camada 96, logo abaixo dos sheets (#rz-veil, 97). Versão anterior: 1.0.0.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.0.0 (07/10/2026, sessão 20261007-0110-financeiro, demanda f3e6cd27 — P4b,
// fichas B3/B5 e decisões D35/D36 aprovadas pelo Nicola): renderizador único
// (tela e PDF pelo MESMO HTML, REL-37/38) dos relatórios no modelo executivo
// (PADRAO_RELATORIOS v1.2.0, REL-49 a REL-55): capa que responde sozinha
// (manchete-conclusão marcada "Leitura", 3 pontos-chave, 4 números, 2 gráficos
// com título-conclusão e fonte) e páginas de detalhe com rastreador de seção.
// Rodapé de toda página: nome do relatório, data e hora da geração e usuário
// (REL-10). Primeiros relatórios: Fluxo de caixa (relatorios.fluxo_caixa →
// fn_contas_fluxo_caixa) e Visão gerencial (relatorios.gerencial →
// fn_contas_visao_gerencial). Os números vêm prontos do banco (o mesmo modelo
// que o bot usa); aqui só se monta o texto e o desenho — nunca se recalcula
// (REL-02). Protótipo: raiz\docs\PROTOTIPO_RELATORIOS_FLUXO_GERENCIAL v1.1.0.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/resultados.js`

//   Versão anterior: 2.46.0
// NOVIDADES (Beta v2.46.0) (21/12/2026, sessão 20261221-2140-cards-e4d2, demanda e1736e90; plano v1.1.0 E4, prints do Nicola 21:36)
//   — cards dos ramos sem placa de ícone e sem frase de instrução (Obras, Custo por bem, Casa, Ciclos, Safra, Rebanho…); Por vida,
//   Casa e Custo por bem com o total como número e barra por linha, do maior para o menor; "Investido por mês", "Carteira × índices"
//   e "Aluguel por índice" com título curto e o número embaixo (sai "Todo o aluguel reajusta pelo Sem índice reconhecido" e as
//   fontes); Investimentos no patrimônio sem a taxa absurda (19.857%) e sem o parágrafo; Obras no Resultado por ramo mostra "—"
//   fora do resultado em vez de "R$ 0,00 investido"; abertura do Raio-X em uma linha e botão primário. Versão anterior: 2.45.0
// NOVIDADES (Beta v2.45.0) (21/12/2026, sessão 20261221-2130-cards-e4d1b, demanda e1736e90; plano v1.1.0 E4, "Vamos evoluir" 21:27)
//   — Carteira e Previdência e FGTS no molde novo: título curto, total como número, legenda da barra de risco numa linha por faixa,
//   títulos de seção pequenos, plano numa linha; saem a manchete longa e as linhas de fonte. Versão anterior: 2.44.0
// NOVIDADES (Beta v2.44.0) (21/12/2026, sessão 20261221-0025-cards-e4d1, demanda e1736e90; plano v1.1.0 E4) — Exposição ao FGC no molde
//   novo (uma linha por banco, nome sem caixa alta, % à direita, barra fina com o traço do limite, sem placa, legenda, frase e a linha
//   final repetida); card longo recolhido: "Mostrar tudo" vira "Mostrar menos" e recolhe de novo (Nicola 21/12 00:21).
// --------------------------------------------------------------------------
// Versões anteriores (v2.43.0 … v2.43.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 2.43.0
// NOVIDADES (Beta v2.43.0) (21/12/2026, sessão 20261221-0005-cards-e4b2, demanda e1736e90; plano v1.1.0 E4b e DE_PARA_CARDS v1.4.0) —
//   RAIO-X parte 2: Resultado por mês e Reajustes/Revisional com título curto e o total como número (saem a frase de conclusão e a
//   linha da fonte); Indicadores de mercado em tabela de 3 colunas; Por grupo com o total da seção maior que as linhas, sem placa de
//   ícone, barra fina da fatia e valores compactos. Versão anterior: 2.42.0
// NOVIDADES (Beta v2.42.0) (21/12/2026, sessão 20261221-0010-cards-e4b, demanda e1736e90; PLANO_EXECUCAO_ESCALA_LETRAS_CARDS_RAIZ v1.1.0
//   etapa E4b e DE_PARA_CARDS_RAIZ v1.4.0) — RAIO-X: Resultado por ramo sem a frase, a legenda e a nota (a nota só quando a soma não
//   fecha), uma barra por ramo do tamanho do resultado na cor do ramo (vermelha quando é custo) e o custo da Família comparado pelo
//   custo ("+6% no custo", não mais "−6%"); percentuais com vírgula (6,4%); Dependência de locatário com os 3 maiores + outros, sem o
//   selo "Concentrada" (o vermelho já diz) e valores compactos; Performance sem Resultado líquido e Patrimônio, que estão no herói.
// --------------------------------------------------------------------------
// Versões anteriores (v2.41.0 … v2.41.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 2.41.0
// NOVIDADES (Beta v2.41.0) (19/12/2026, sessão 20261219-0100-aposentadoria-p1, demanda 99d623d6; PLANO_EXECUCAO_P1_APOSENTADORIA_RAIZ v1.1.0,
//   de acordo do Nicola 19/12 00:58) — card Previdência e FGTS (ramo.investimentos.previdencia) no Raio-X de Investimentos e nos
//   favoritos: total, barras por tipo (FGTS, Fundo de pensão, PGBL/VGBL) e os planos com conta e "libera aos". Dados do bloco
//   "previdencia" do fn_investimentos_hoje v2, que tirou a previdência da carteira líquida (barra de risco e por índice). Segue a
//   pessoa escolhida no card Investimentos. Sem previdência, sem card. Versão anterior: 2.40.0
// NOVIDADES (Beta v2.40.0) (14/12/2026, sessão 20261214-2110-saude-c3a; FICHA_SAUDE_C3A_RESUMO_E_CARD_RAIZ v1.0.0, de acordo do Nicola
//   14/12 21:09) — na lente Família, o card Saúde (ramo.familia.medicoes, js/card-saude.js): vidas com programa de saúde e Medição,
//   variação da última medida, média de 7 dias, faixa para a idade, histórico e Registrar. A leitura da Família traz também
//   fn_saude_resumo (Raio-X e favorito). Versão anterior: 2.39.0
// NOVIDADES (Beta v2.39.0) (13/12/2026, sessão 20261213-1845-performance, demanda eaeb34b6; pedido do Nicola 18:42 "a diagramação dos
//   cards no note está ruim, pedaços sem card, cards longos... 1ª vez que abre a tela ela parece carregar 2 vezes") — (a) quando a rede
//   responde depois do guardado no aparelho, a Visão geral se atualiza no lugar: sem esqueleto, só troca o que mudou, e os favoritos já
//   na tela são relidos sem sumir; (b) os cards da Visão geral e os favoritos vão para colunas que se encaixam (CSS columns: 1 no
//   celular, até 3 no computador), sem buracos; no computador a Sua árvore entra na mesma grade; (c) favorito muito longo (Por grupo,
//   FGC, Por vida) fica recolhido com "Mostrar tudo". Versão anterior: 2.38.0
// NOVIDADES (Beta v2.38.0) (11/12/2026, sessão 20261211-1825-bem-dois-ramos, demanda 451197ba; FICHA_BEM_EM_DOIS_RAMOS_RAIZ v1.0.0,
//   de acordo do Nicola 10/12 08:18) — na lente Família, o "Por vida" fica só com vidas e o bem de moradia (Casa RSVP) vai para o card
//   "Casa" (ramo.familia.casa), com o custo de morar; o valor do imóvel conta em Imóveis (fn_ramo_do_ativo visão 'bem').
// --------------------------------------------------------------------------
// Versões anteriores (v2.37.0 … v2.37.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 2.37.0
// NOVIDADES (Beta v2.37.0) (10/12/2026, sessão 20261209-2155-performance, demanda eaeb34b6; pedido do Nicola 11:46, de acordo 12:59) —
//   o card Renda variável hoje só é preenchido depois de estar na tela (antes, o favorito que entrava ao rolar ficava carregando para
//   sempre); a leitura (fn_rv_dia) deixa de sair a cada desenho do ramo Investimentos: o card usa o guardado no aparelho e o botão
//   Atualizar (js/investimentos-rv-dia.js 1.2.0). Versão anterior: 2.36.0
// NOVIDADES (Beta v2.36.0) (10/12/2026, sessão 20261209-2155-performance, demanda eaeb34b6; PLANO_EXECUCAO_HOJE_LEVE_RAIOX v1.0.0 e
//   PROTOTIPO_HOJE_LEVE_RAIZ v1.1.0, de acordo do Nicola 10/12 08:20) — (a) a Visão geral do Hoje passa a ter 4 cards genéricos
//   (js/hoje-leve.js), que pedem cerca de 0,3 s ao banco; (b) os favoritos (até 10, de qualquer ramo) vêm logo abaixo e cada um só
//   lê o banco quando aparece na tela; (c) o conteúdo de antes de Resultados vai para o Raio-X (#hoje-raiox-mount), calculado só
//   ao tocar "Fazer a análise", com barra de progresso, o contador de favoritos e, em Todo o patrimônio, os cards de cada ramo
//   contratado; (d) com ramo na lente, tudo segue o ramo. Versão anterior: 2.35.0
// NOVIDADES (Beta v2.35.0) (10/12/2026, sessão 20261209-2155-performance, demanda eaeb34b6; PLANO_EXECUCAO_PERFORMANCE_CARGA v1.0.0) —
//   a segunda leva de leituras do Hoje (ano anterior, fn_hoje_por_ramo, indicadores do ramo) sai junto com a primeira, em vez de
//   esperar ela terminar. O Resultado por ramo chega cerca de 0,5 s antes no 4G. Mesmo resultado. Versão anterior: 2.34.0
// NOVIDADES (Beta v2.34.0) (09/12/2026, sessão 20261209-2235-familia-retrospectiva, demanda 29ada4f1; FICHA_RETROSPECTIVA_FAMILIA_RAIZ
//   v1.0.0, de acordo do Nicola 09/12 22:32) — na lente Família, antes do Por vida, a seção "Seu ano em família" (js/hoje-familia.js):
//   seletor Ano · Mês · Semana e os cards ramo.familia.viagens, crescimento, saude, diarias, calendario e documentos, que também vão
//   para "Seus favoritos". O Hoje passa a vigiar as estrelas (vigiarEstrelas): card que se redesenha sozinho, como Renda variável hoje,
//   não perde mais a estrela. Versão anterior: 2.33.0
// NOVIDADES (Beta v2.33.0) (09/12/2026, sessão 20261209-2225-hoje-favoritos-3, demanda a707c5b7; pedido do Nicola 22:20 "todo card
//   deveria ter estrela; se é o mesmo card, traga já com status da estrela") — a estrela vale em toda lente: Resultado mês a mês, Por
//   grupo, Performance, Carteira × indicadores e os de locação levam o MESMO código de Todo o patrimônio (hoje.*), então a estrela já vem
//   acesa onde o card é favorito; Resultado por ramo da lente de 2+ ramos é o hoje.por_ramo; Investido por mês de Obras vira
//   ramo.obras.investido e Indicadores de mercado (Fique por dentro) vira hoje.indicadores_mercado, os dois também em "Seus favoritos".
// --------------------------------------------------------------------------
// Versões anteriores (v2.32.1 … v2.32.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//   Versão anterior: 2.32.1
// NOVIDADES (Beta v2.32.1) (09/12/2026, sessão 20261209-2220-hoje-favoritos-2, demanda bb8a8267; achado no teste do Nicola 22:16) — a nota
//   "…entram com os registros do dia" de Agro e Pecuária só aparece junto de algum card do ramo; sozinha ela contava como card e
//   escondia o convite de primeiro cadastro (Pecuária sem animal mostrava só a nota). Versão anterior: 2.32.0
// NOVIDADES (Beta v2.32.0) (09/12/2026, sessão 20261209-2155-hoje-favoritos, demandas a707c5b7 e bb8a8267; FICHA_HOJE_FAVORITOS_E_VAZIOS_RAIZ
//   v1.0.0, de acordo do Nicola 09/12 21:54) — (a) cada card do Hoje ganha código estável e estrela (js/hoje-favoritos.js): em Todo o
//   patrimônio "hoje.*" e, na lente de um ramo, os cards do ramo "ramo.<ramo>.*"; (b) com favoritos, Todo o patrimônio abre com "Seus
//   favoritos" no lugar do Resultado por ramo ("Ver todos os ramos" abre), sem repetir o card abaixo; favorito de ramo desligado ou sem
//   dado não aparece; (c) card sem informação não aparece: Resultado mês a mês, Investido por mês, Carteira × indicadores, Reajustes,
//   Revisional, Performance, Indicadores de mercado, Obras em andamento e Investimentos no patrimônio deixam de mostrar o estado vazio;
//   (d) lente de ramo sem nenhum card mostra o convite de primeiro cadastro. Versão anterior: 2.31.1
// NOVIDADES (Beta v2.31.1) (09/12/2026, sessão 20261208-1945-app-android, demanda 720492fa; PLANO_EXECUCAO_TELA_DENSA_LETRA_RAMO_RAIZ v1.0.0, de acordo do Nicola 09/12 13:39) — escala de letras, fase 2: font-size em px passa a usar o token --fs-* da faixa (mesma tabela da fase 1); campo de formulário em 16 px e desenho ficam em px.
// NOVIDADES (Beta v2.31.0) (08/12/2026, sessão 20261208-1925-rv-dia, demanda 885410f9; F71 do PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.18.0,
//   de acordo do Nicola 08/12 19:25) — na lente Investimentos, depois do card Investimentos, o card "Renda variável hoje"
//   (js/investimentos-rv-dia.js): FIIs e Ações no dia, proventos e diagnóstico, com a mesma pessoa do card; trocar a pessoa redesenha
//   os dois. Versão anterior: 2.30.0
// NOVIDADES (Beta v2.30.0) (06/12/2026, sessão 20261206-0010-rv-relatorios, demanda 885410f9; F66 do PLANO_EXECUCAO_INVESTIMENTOS_I5
//   v1.12.0, de acordo do Nicola 05/12 23:48) — "Relatórios de investimentos" ganha "Dividendos e cotas" e "Carteira por dentro"
//   (js/investimentos-rv-relatorios.js), com a pessoa escolhida no card. Versão anterior: 2.29.0
// NOVIDADES (Beta v2.29.0) (03/12/2026, sessão 20261203-1840-filtro-pessoa, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.6.0,
//   F53, de acordo do Nicola 03/12 18:39) — o card Investimentos ganha o botão "Pessoa": mostra a carteira de uma pessoa (dona da conta
//   pela Propriedade do ativo, da empresa ou externa), pela parte dela quando a conta tem mais de um dono. Versão anterior: 2.28.0
// NOVIDADES (Beta v2.28.0) (03/12/2026, sessão 20261203-0850-investimentos-h-p, demanda 885410f9; PLANO_EXECUCAO_INVESTIMENTOS_I5 v1.5.0,
//   F42, PROTOTIPO_INVESTIMENTOS_I5_H_P v1.1.0; de acordo do Nicola 03/12 09:28 e 09:34) — na lente Investimentos, o card
//   "Investimentos" antes do Exposição ao FGC: manchete com o total e o último mês fechado, a barra de risco em três faixas
//   (garantido, crédito sem garantia, renda variável e fundos), o gráfico "Por índice" no padrão do Contratos por índice e o
//   atalho "Relatórios de investimentos ›" (sheet com os relatórios do ramo). Sem linhas de alerta: FGC acima, vencimentos e
//   cupons ficam na Minha gestão. Dados de fn_investimentos_hoje. Versão anterior: 2.27.0
// NOVIDADES (Beta v2.27.0) (27/11/2026, sessão 20261127-2210-busca-filtro, pedido do Nicola 27/11 22:05) — card "Por grupo" do Hoje:
//   receitas, despesas e fora do resultado em ordem decrescente de valor. Versão anterior: 2.26.0
// NOVIDADES (Beta v2.26.0) (26/11/2026, sessão 20261126-1215-investimentos-i4, demanda 885410f9; PLANO_EXECUCAO_I2_I3_I4_INVESTIMENTOS_RAIZ
//   v1.2.0, I4, e PROTOTIPO_INVESTIMENTOS_I2_I4_POSICAO_FGC v1.1.0; de acordo do Nicola 26/11 12:12, com o card gráfico) — na lente
//   Investimentos, o card "Exposição ao FGC": os 5 bancos com mais aplicações cobertas, barra do total contra o limite de R$ 250 mil
//   (traço no limite quando passa), % do limite e o excesso até quando (fn_fgc_exposicao). Tocar abre o relatório Exposição ao
//   FGC (relatorios-executivos, tipo fgc). Versão anterior: 2.25.0
// NOVIDADES (Beta v2.25.0) (25/11/2026, sessão 20261125-0000-investimentos-i0, demandas e5d269c2 e fd3898f7; PLANO_EXECUCAO_I0_CARD_VALOR_DO_BEM_RAIZ v1.0.0,
//   de acordo do Nicola 24/11 23:59) — o desenho de colunas (colunasExecutivasSvg, unidadeColunas, numeroNaUnidade e rzDesk) sai
//   deste arquivo para o módulo comum js/nucleo/colunas.js, que o card Valor do bem também usa. O Resultado mês a mês, o Investido
//   por mês e os reajustes/revisionais desenham igual: mesma largura, mesmas classes, mesmo data-mes. Versão anterior: 2.24.0
// NOVIDADES (Beta v2.24.0) (18/11/2026, sessão 20261118-1850-financeiro-lente-5bc, demanda 679b2700; LEVANTAMENTO_LENTE_MULTI_RAMO_RAIZ v1.0.0 fatias 5b e 5c, de acordo do Nicola 18/11 14:36 e 18:45; Q1 caminho a) — Hoje com 2+ ramos marcados na lente
// (window.RZ_RAMOS_LENTE): o painel "Resultado por ramo" (fn_hoje_por_ramo) só com as linhas dos ramos marcados e, no fim, a soma
// delas; o herói de performance e os cards de Todo o patrimônio (ocupação, inadimplência, reajustes, por mês, por grupo) não
// aparecem, porque as funções de resultado ainda recebem um ramo só. Tocar num ramo abre a lente nele. Versão anterior: 2.23.0
// NOVIDADES (Beta v2.23.0) (16/11/2026, sessão 20261114-2342-investimentos-patrimonio, demanda fd3898f7; decisão do Nicola 15/11 16:53:
//   "card pra todos sim") — Todo o patrimônio ganha o card "Investimentos no patrimônio": reinvestido no ano, taxa de reinvestimento
//   e a leitura, lidos de fn_relatorio_investimentos_patrimonio; tocar abre o relatório. Fora do Premium, o card aparece com cadeado.
// Versão anterior (Beta v2.22.1):
// NOVIDADES (Beta v2.22.1) (15/11/2026, sessão 20261115-1020-renda-contagem, demanda 285a0058; de acordo do Nicola 15/11 10:21)
//   — na lente com Renda ou Uso próprio, o topo conta só os ativos daquele uso (Rumo: 50 e 2, não 52 nos dois).
// Versão anterior (Beta v2.22.0):
// NOVIDADES (Beta v2.22.0) (14/11/2026, sessão 20261114-0830-ficha-receita, demanda 285a0058; de acordo do Nicola 14/11 22:19)
//   — o uso "Comercial" do Hoje e do Resultado passa a se chamar "Renda" (Todos · Renda · Uso próprio), porque Comercial é o nome do novo ramo.
// Versão anterior (Beta v2.21.0):
// NOVIDADES (Beta v2.21.0) (11/11/2026, sessão 20261111-2330-agro-receita-safra, demanda 3cd0817a; de acordo do Nicola 11/11 23:30)
//   — lente Agro do Hoje: cada safra aberta mostra o recebido e o resultado (recebido − pago) quando houver receita com destino
//   nela; a última safra fechada mostra receita e resultado ao lado do custo, das sacas e do custo por saca.
// Versão anterior (Beta v2.20.0):
// NOVIDADES (Beta v2.20.0) (23/10/2026, sessão 20261023-0955-computador-ajustes, demanda 15146a34; prints do Nicola 23/10 09:49
//   "quando muda de ramo nem todos se encaixam nas 3 colunas") — numa lente, o anel "<Ramo> por segmento" sai da largura toda
//   e vai para o topo da 3ª coluna (como a Sua árvore); a lente Família (ramo de contagem) também abre em 3 colunas.
// Versão anterior (Beta v2.19.0):
// NOVIDADES (Beta v2.19.0) (23/10/2026, sessão 20261023-0915-computador-c6, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §11, de acordo do Nicola 23/10 08:51) — C6 · escala de letras: 12 tamanhos de letra escritos em número (font-size:var(--fs-sec) etc.) trocados pelos da escala (--fs-mini 11 · --fs-sec 12,5 · --fs-corpo 14 · --fs-titulo 17; 16 px fica, por causa do zoom do iPhone em campo, e 18 px ou mais também — herói e números grandes). Nada muda de lugar; só o tamanho passa a ser o mesmo em todas as telas.
// Versão anterior (Beta v2.18.0):
// NOVIDADES (Beta v2.18.0) (23/10/2026, sessão 20261023-0855-computador-c5, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.1.0 §3,
//   de acordo do Nicola 23/10 08:51) — Hoje no computador em 3 colunas iguais: Como vai (resultado por ramo, cards do ramo,
//   mês a mês, por grupo, performance) · O que vem (reajustes, revisionais, contratos por índice, dependência de locatário) ·
//   O contexto (Sua árvore, carteira × indicadores, Geral · sem ativo). A Sua árvore (#hoje-ramos-mount, desenhada pelo index)
//   é movida para o topo da 3ª coluna e devolvida ao lugar antes de cada redesenho. Coluna vazia não aparece. Entre 1.024 e
//   1.279 px a 3ª coluna desce para baixo da 2ª (raiz.css 1.15.0). Gráfico de colunas com 360 de largura no computador.
// Versão anterior (Beta v2.17.0):
// NOVIDADES (Beta v2.17.0) (22/10/2026, sessão 20261022-1035-computador-c1, demanda 15146a34; PROTOTIPO_COMPUTADOR_RAIZ v1.0.0,
//   de acordo do Nicola 22/10 10:32) — Hoje no computador (≥ 1024 px) em 2 colunas: à esquerda o que responde "como vai"
//   (Resultado por ramo, mês a mês, por grupo, concentração, reajustes, revisional); à direita o apoio (contratos por
//   índice, carteira × indicadores, performance). O gráfico de colunas desenha com 640 de largura no computador (antes 320
//   esticado: os números chegavam a 40 px). No celular nada muda.
// Versão anterior (Beta v2.16.0):
// NOVIDADES (Beta v2.16.0) (20/10/2026, sessão 20261018-2336-usos-lotes, demanda 87ff1a11; Nicola 13:38, de acordo 14:01) — lente
//   Obras: sem obra com etapas, o box "Avanço físico · Entrega dez/27" vira "Falta pagar": saldo somado dos planos de pagamento e
//   as parcelas que faltam ("6 parcelas"; com mais de um plano, "· N obras"). A data de entrega fica só em Obras em andamento.
//   Obra com etapas continua com o Avanço físico em %.
// Versão anterior (Beta v2.15.0):
// NOVIDADES (Beta v2.15.0) (20/10/2026, sessão 20261018-2336-usos-lotes, demanda 87ff1a11; de acordo do Nicola 20/10 13:13) —
//   lente Obras com imóvel em construção por plano de pagamento (Construção coletiva, Compra na planta): Investido no ano soma
//   as parcelas de aquisição (fn_hoje_ramo_indicadores.investido_ano, migration hoje_obras_plano_v1); Avanço financeiro sem
//   etapas = pago ÷ total do plano ("N de M pagas"); Avanço físico sem etapas mostra a entrega prevista; o card Obras em
//   andamento lista os planos (pago × total, entrega); o gráfico vira "Investido por mês"; "Carteira × indicadores" e
//   Performance saem da lente Obras.
// Versão anterior (Beta v2.14.0):
// NOVIDADES (Beta v2.14.0) (19/10/2026, sessão 20261018-2336-usos-lotes, demanda 63649288; FICHA_COCKPIT_METAS_RELATORIO_RAIZ v1.0.0,
//   de acordo do Nicola 18/10 23:36) — cockpit C3: Exportar ganha "Relatório executivo" do ramo da lente e do consolidado
//   (js/relatorios-executivos.js 1.6.0, código relatorios.executivo).
// Versão anterior (Beta v2.13.0):
// NOVIDADES (Beta v2.13.0) (19/10/2026, sessão 20261018-2336-usos-lotes, demanda 63649288; FICHA_COCKPIT_METAS_RELATORIO_RAIZ v1.0.0,
//   de acordo do Nicola 18/10 23:36) — cockpit C2, toque no número: tocar no resultado do herói abre a Composição, com a
//   trilha Todo o patrimônio › Ramo › Ativo principal › Ativo ("‹" volta um nível) e três vistas: Por grupo (com a variação
//   sobre o ano anterior; tocar num grupo abre os lançamentos dele), Por mês e Lançamentos (tocar abre o detalhe). Em Todo
//   o patrimônio, a lista dos ramos desce um nível; na lente, a lista dos ativos (fn_hoje_ramo_indicadores.por_ativo).
//   Sem função nova: fn_resultado_por_grupo, fn_resultado_mensal e a leitura de lancamentos (RLS da empresa).
// Versão anterior (Beta v2.12.0):
// NOVIDADES (Beta v2.12.0) (18/10/2026, sessão 20261018-2336-usos-lotes, demanda 63649288; FICHA_COCKPIT_METAS_RELATORIO_RAIZ v1.0.0,
//   de acordo do Nicola 18/10 23:36) — cockpit C1, metas do ano: o herói mostra a barra real × meta e "meta até <mês> · faltam"
//   (lente: fn_hoje_ramo_indicadores.meta; Todo o patrimônio: fn_hoje_por_ramo.consolidado.meta); a margem da lente compara
//   com a da meta; o Resultado por ramo mostra a meta do período de cada ramo e do Consolidado. Exportar ganha "Metas de
//   <ano>" (js/cockpit-metas.js). Sem meta, nada muda.
// Versão anterior (Beta v2.11.1):
// NOVIDADES (Beta v2.11.1) (16/10/2026) — comparação em .rz-vs (a .rz-cmp é do gráfico Carteira × indicador).
// Versão anterior (Beta v2.11.0):
// NOVIDADES (Beta v2.11.0) (16/10/2026, sessão 20261016-0945-usos-fatia8, demanda 3022603b; FICHA_FATIA8_HOJE_POR_RAMO_RAIZ v1.2.0 e
//   PROTOTIPO_HOJE_COCKPIT_RAMOS_RAIZ v1.0.0, de acordo do Nicola 16/10 01:09 e 09:43) — o Hoje responde "qual ramo dá resultado":
//   — Todo o patrimônio: card Resultado por ramo (fn_hoje_por_ramo), uma linha por ramo com receita × despesa, margem e
//     patrimônio, a linha Geral · sem ativo e o Consolidado; tocar no ramo abre a lente. Sai o card Geral separado (D8-1).
//   — Herói: todo número compara com o ano anterior (% ou p.p.; verde e vermelho só dizem bom e ruim) e o resultado tem a
//     linha do ano (sparkline). Cada ramo tem os seus números no herói (D8-2 revista, D8-8, D8-9).
//   — Lentes: Família (por vida), Outros bens (custo por bem), Agro (safras abertas, sacas, custo por saca e por hectare),
//     Obras (avanço físico × financeiro), Pecuária (rebanho, prenhez, partos, avisos, vendas) e o resultado por ativo
//     (fn_hoje_ramo_indicadores). Tocar num ativo abre a ficha; num aviso, a ficha do animal.
// Versão anterior (Beta v2.10.0):
// NOVIDADES (Beta v2.10.0) (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo, D6 seção 10) — textos no
//   limite: ação até 24, descrição até 28, aviso e tela vazia até 40 caracteres. Nada de comportamento mudou.
// Versão anterior (Beta v2.9.0):
// NOVIDADES (Beta v2.9.0) — F23 (resultados por ramo; Nicola 10/10 10:45, "opção b"):
//   — As funções de resultado recebem p_ramo. Num ramo que soma valor (Imóveis, Outros bens) o Hoje volta a ter
//     o herói completo (patrimônio, resultado do ano, rentabilidade, ocupação, inadimplência) e os cards do ramo;
//     os cards de locação e a comparação com indicadores ficam em Todo o patrimônio e Imóveis.
//   — Família (não soma valor): herói com as vidas, e os cards Resultado mês a mês e Por grupo das despesas das vidas.
//   — Em Todo o patrimônio, um card "Geral · sem ativo": o que foi lançado sem ativo, que não entra em ramo nenhum.
// --------------------------------------------------------------------------
// Versões anteriores (v2.8.0 … v2.8.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: Beta v2.8.0
// -----------------------------------------------------------------
// NOVIDADES (Beta v2.8.0) — sessão 20261008-1231-pessoas-ativos; pedido do Nicola 10/10 10:22:
//   — Herói de Todo o patrimônio diz "Todo o patrimônio" (era "Patrimônio sob gestão").
//   — No ramo Imóveis voltam os cards da carteira de imóveis: contratos por índice, concentração, reajustes
//     e revisional (são de contrato de locação, logo de imóvel). Resultado mês a mês e por grupo esperam a F23.
// --------------------------------------------------------------------------
// Versões anteriores (v2.7.0 … v2.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: Beta v2.7.0
// -----------------------------------------------------------------
// NOVIDADES (Beta v2.7.0) — sessão 20261008-1231-pessoas-ativos; fichas F21/F22 ("De acordo" do Nicola 10/10 02:52):
//   — O ramo sai do herói: quem escolhe é a lente do cabeçalho do app (index.html), e o Hoje recebe o ramo e o
//     cadastro dele (ativo_ramos: nome, unidade, soma valor, tem uso). Em Todo o patrimônio o herói e os cards são
//     os de sempre, sem seletor.
//   — Num ramo, o herói mostra o valor e a quantidade do ramo (ou só a quantidade, quando o ramo não soma valor,
//     como as vidas da Família) e, se o ramo tem uso, Todos · Comercial · Uso próprio. Os cards de Resultados
//     ficam em Todo o patrimônio: as funções de resultado ainda não recortam por ramo (F23).
// --------------------------------------------------------------------------
// Versões anteriores (v2.6.0 … v2.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: Beta v2.4.0
// -----------------------------------------------------------------
// NOVIDADES (Beta v2.4.0) — sessão 20261003-1707-ux-base; plano aprovado pelo Nicola 09/10 ("De acordo, tudo
//   numa entrega só"; gráficos "no modelo da McKinsey"):
//   — Gráficos de colunas no padrão executivo (PADRAO_RELATORIOS REL-13/23/25/50/52/53, referência McKinsey):
//     título que diz a conclusão, medida e unidade embaixo, valor em cima de cada coluna na unidade do
//     subtítulo, zero como base (mês negativo desce), colunas em cinza com um destaque só, mês por vir
//     apagado e a fonte embaixo. Vale para Resultado mês a mês, Reajustes no ano e Revisional/Renovação
//     (colunasExecutivasSvg).
//   — O card Indicadores sai de Resultados e vira "Indicadores de mercado" no chip Fique por dentro do Hoje
//     (renderIndicadoresMercado), em linhas: nome · mês · valor do mês · 12 meses. A leitura de
//     fn_indicadores_resumo sai de renderizarConteudo.
// --------------------------------------------------------------------------
// Versões anteriores (v2.3.1 … v2.3.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: Beta v2.3.2
// -----------------------------------------------------------------
// NOVIDADES (Beta v2.3.1) — 07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 (VER-06, "de acordo"
//   do Nicola 07/10 17:21): SÓ CABEÇALHO — as versões além das 5 mais recentes rolaram
//   para o CHANGELOG_MODULOS.md. Nenhuma linha de código mudou (conferido token a token).
// --------------------------------------------------------------------------
// Versões anteriores (v2.3.0 … v2.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: Beta v2.3.0
// -----------------------------------------------------------------
// NOVIDADES (Beta v2.3.0) — catálogo único, fatia 4b (sessão 20261006-2320-catalogo-f4b; fichas F-C8/F-C9
//   aprovadas pelo Nicola 06/10 23:16): card "Por grupo" logo abaixo do Resultado mês a mês — o ano aberto
//   pelo nível 1 da árvore (fn_resultado_por_grupo): Receitas, Despesas e, à parte, "Fora do resultado"
//   (repasses, venda de bem). Se a função falhar, só o card some; o resto da tela segue. Textos do ⓘ de
//   Resultado mês a mês e Performance atualizados (receita inclui os recebimentos lançados de categoria de
//   receita; o que está fora do resultado não entra). Sem style inline no código novo (REGRAS §17).
// --------------------------------------------------------------------------
// Versões anteriores (v2.2.0 … v2.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: Beta v2.2.0 (04/10/2026 — demanda e42f649b)
// -----------------------------------------------------------------
// NOVIDADES (Beta v2.2.0) — frente 5, fatia 5B (sessão 20261004-1800-indicadores, "De acordo com
//   5B" do Nicola 04/10 22:06): o card Indicadores ganha "Ver todos", que carrega o módulo novo
//   js/indicadores.js (lazy) com Mês a mês · Sua carteira · Simulador. Sem o código
//   resultados.indicadores, o botão aparece desabilitado com cadeado e o motivo (ACE-04).
// --------------------------------------------------------------------------
// Versões anteriores (v2.1.0 … v2.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: Beta v2.1.0 (04/10/2026 — demanda 557d3a6b)
// -----------------------------------------------------------------
// NOVIDADES (Beta v2.1.0) — frente 5, fatia 5A (sessão 20261004-1800-indicadores, "de acordo"
//   do Nicola 04/10 18:00 e 22:06): o card Indicadores passa dos 3 para os 6 indicadores
//   coletados (IPCA, IGP-M, INCC-DI, Selic, CDI, IVG-R), cada um com o valor do último mês
//   fechado, o mês de referência e o acumulado de 12 meses. O ⓘ abre um parágrafo por
//   indicador, lido do banco (indicador_series.explicacao, via fn_indicadores_resumo — fonte
//   única para app, bot e relatórios). Migration indicadores_resumo_seis_v1: IVG-R vira
//   variação e o mês em andamento (Selic/CDI provisórios) não entra. Texto do card a 12 px
//   (era 10,5 — UXR-31).
// --------------------------------------------------------------------------
// Versões anteriores (v2.0.0 … v2.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: Beta v2.0.0 (04/10/2026 — demanda 217e3a38)
// -----------------------------------------------------------------
// NOVIDADES (Beta v2.0.0) — UX F2.1a (sessão 20261003-1707-ux-base, "Sim de acordo" do
//   Nicola 04/10 21:11; DIRETRIZES UXR-16 a 19): Resultados deixa de ser aba e passa a
//   morar em Hoje (antiga Visão Geral).
//   — Herói unificado (UXR-17) em #hoje-heroi-mount: Patrimônio sob gestão + nº de ativos,
//     Resultado do ano e Rentabilidade · Ocupação · Inadimplência, num bloco --pine só.
//     Ano (‹ 2026 ›) e contexto (Tudo · Comercial · Família) dentro do herói (UXR-18);
//     o contexto é o mesmo de Hoje inteiro (index.html, escolherGeralUniverso).
//   — Cards de Resultados em #hoje-resultados-mount com o título "Resultados · <ano>",
//     na ordem de sempre e com ⓘ (UXR-19). O bloco de KPIs sai (virou o herói).
//   — Sai a lupa e o sheet Filtros: abrangência (empreendimento · imóvel) não existe em
//     Hoje (UXR-18) — o imóvel tem Performance na própria ficha; empreendimento fica para
//     a ficha do empreendimento (demanda própria).
//   — Desenhos que se atropelam (trocar o contexto rápido) não sobrescrevem o mais novo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.9.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: Beta v1.9.0 (04/10/2026 — demanda c71f617c)
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.9.0) — UX F1.4a (sessão 20261003-1707-ux-base, aprovada pelo
//   Nicola 04/10 15:46): esqueleto (window.rzSkeleton) no lugar de "Carregando..." nos
//   sheets de Reajustes e de Revisional/Renovação do mês e na abertura da tela (cards).
// Versão anterior: Beta v1.8.2 (03/10/2026 — demanda 29bed5eb)
// NOVIDADES (Beta v1.8.2) — F0.3 do PLANO_UX (sessão 20261003-1707-ux-base,
//   "de acordo" do Nicola 03/10 23:57): a falha ao carregar deixa de mandar
//   "puxar a lupa e tocar em Aplicar" e o erro técnico some da tela; o card
//   ganha o botão "Tentar de novo", que recarrega o conteúdo.
// Versão anterior: Beta v1.8.1 (25/09/2026 — demanda 95d4009a)
// NOVIDADES (Beta v1.8.1) — demanda 95d4009a:
//   — fn_performance_empreendimento agora recebe p_uso (mesmo filtro que
//     fn_performance_carteira já usava) — visão por empreendimento passa
//     a respeitar o filtro Comercial/Residencial/Tudo em vez de sempre
//     trazer a carteira toda; rentabilidade_pct some quando uso =
//     'nao_comercial', igual ao que a carteira já fazia (DB corrigida
//     antes, nesta rodada só o front passa a mandar o parâmetro).
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.8.0) — pedido do Nicola (23/09, 13:01): filtrando só
// Família, os cards Dependência de locatário, Reajustes, Revisional/Renovação
// e Performance não fazem sentido (são de carteira alugada) — saem da tela e
// as 3 consultas deles nem rodam. Em Tudo e Comercial continuam iguais.
// NOVIDADES (Beta v1.7.0) — demanda 43448a36 (teste reprovado pelo Nicola
// em 23/09, Albuquerque): em Família o cartão "Ativos em uso" ficava sempre
// "—" (ocupação só existe para long stay) e dava a impressão de que os
// ativos sem aluguel (terreno, carros, jet-ski) estavam fora do recorte.
// Agora mostra "Ativos" com a QUANTIDADE do recorte — o mesmo universo do
// Patrimônio e da Visão Geral.
// NOVIDADES (Beta v1.6.0) — demanda 8d5585a3 (achado do Nicola):
//   — Todo valor em R$ exibido nesta tela (formatarMoedaBR) passa a usar
//     `{ semCentavos: true }` — sem casas decimais. formatarMoedaBR() em
//     si ganhou esse 2º parâmetro opcional (index.html), default
//     inalterado, pra não afetar nenhuma das outras telas que já a usam
//     (regra DESIGN_SYSTEM §2: valor monetário SEMPRE via
//     formatarMoedaBR(), nunca .toFixed(2) — a variação fica dentro da
//     função, nunca bypassada).
//   — "Resultado mês a mês": removida a linha tracejada da média do
//     período e a legenda que a explicava (v1.5.0) — os números de
//     maior/menor no topo das barras continuam.
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.5.0) — demanda 8ac32623 (achado do Nicola em revisão
// de telas, 21/09/2026):
//   — Patrimônio (card de KPIs e card Performance) passa a mostrar em
//     formato compacto ("R$ 41,9 mi"), reusando formatarValorCompacto que
//     a Visão Geral (index.html) já usa — mesmo formato em vez de um 2º
//     jeito de abreviar dinheiro (CAN-03).
//   — 4ª caixa de KPI: Inadimplência (valor em atraso no período) — opção
//     escolhida pelo Nicola entre as apresentadas (pergunta de múltipla
//     escolha). Mesmo campo inadimplencia_valor que o card Performance já
//     mostrava mais abaixo — fonte única.
//   — "Resultado mês a mês": legenda nova pra linha tracejada (média do
//     período), que antes só era explicada no Sheet do ícone (i).
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.4.0):
//   — resetarResultadosParaAbaInicial() nova (demanda 60284322 — "navegação
//     por rodapé sempre reseta a aba", achado do Nicola em revisão de
//     telas): antes, o filtro aplicado (ano/abrangência/contexto/alvo)
//     ficava preso entre trocas de aba pelo rodapé — voltar pra Resultados
//     depois de ir noutro empreendimento/ano continuava mostrando o
//     último filtro escolhido, não o padrão (Carteira, ano corrente,
//     Tudo). Chamada por index.html (irParaAbaRodape) antes de
//     switchTab('tab-relatorios'); só reseta o estado — quem redesenha é
//     o gancho que o próprio switchTab já dispara.
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.3.0):
//   — Card "Indicadores" e gráfico "Sua carteira × indicador" saem do
//     estado vazio (que dizia "a captura automática ainda não foi
//     construída") e passam a mostrar dado real: a B1.1 (22/09/2026,
//     mesma rodada) já capturou IPCA/IGP-M/Selic/IVG-R/INCC-DI/CDI do
//     BCB SGS (migration mercado_reajuste_simulador_v1 adiciona as
//     funções de leitura — fn_indicadores_resumo, fn_carteira_
//     indicador_series — este arquivo só passa a chamá-las).
//   — Card Indicadores: IPCA/IGP-M/Selic, acumulado 12 meses (mesmos 3
//     nomeados no texto que já existia aqui).
//   — Gráfico "Sua carteira × indicador": base 100, eixo único (ESP
//     §13.1 R9), comparando com o IPCA (índice mais comum nos contratos
//     cadastrados — decisão revisável, mesmo padrão de "propor e
//     documentar" da R.4); linha do indicador tracejada/cinza com
//     rótulo direto (R10), corta no último mês já capturado — não
//     inventa valor futuro. Fórmula documentada no changelog da
//     migration (fn_carteira_indicador_series): índice da carteira usa
//     o patrimônio do ano como referência fixa (o banco não guarda
//     patrimônio mês a mês) — mesma limitação já assumida no fator de
//     ocupação da R.4.
//   — Escopo desta entrega (ver ENTREGA_20260922_indicadoresSimuladorB1_2.md
//     §3): só resultados.js (Card Indicadores + gráfico, exatamente o
//     que a B1.2 nomeia como "Arquivos do produto") e o bloco "Pelo
//     contrato" da ficha do contrato (contratos.js, chip Renovação —
//     simulador pelo índice do contrato). O bloco "Pelo mercado" (faixa
//     estimada/confiança/situação) e "✨ Negociar acima do índice" NÃO
//     entram aqui — dependem de uma fonte de dado de mercado comparável
//     que ainda não existe (registrado como ideia de produto separada).
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.2.0):
//   — Ícone (i) (mesmo botão/Sheet dos 2 cards de calendário, entrega
//     anterior) agora em TODOS os cards da tela: Indicadores, Resultado
//     mês a mês, Sua carteira × indicador, Dependência de locatário,
//     Performance — 5 nomes novos exportados (abrirInfoIndicadores,
//     abrirInfoResultadoMensal, abrirInfoGraficoIndicador,
//     abrirInfoConcentracao, abrirInfoPerformanceGrid) + bridge em
//     index.html. Botão extraído em botaoInfoCard() (era HTML duplicado
//     em cada função de card) — Reajustes/Revisionais passam a usar o
//     mesmo helper, sem mudança de comportamento. Não entra no bloco de
//     KPIs (.rz-kpis): não é `.rz-card` na anatomia do DESIGN_SYSTEM
//     (§5) — só os cards de verdade ganham o ícone.
// -----------------------------------------------------------------
// NOVIDADES (Beta v1.1.0):
//   — BUG REAL corrigido: chip de ano (Período) nunca marcava depois do
//     1º clique — onclick gerado por template string sempre manda texto
//     ('2026'), enquanto o padrão nascia number; escolherResultadosFiltro
//     agora força Number() só pro grupo 'ano'.
//   — Layout corrigido: linhas de "Dependência de locatário" quebravam
//     nome E valor quando o locatário tinha nome longo (faltava
//     flex:1;min-width:0 no nome e flex:none;white-space:nowrap no
//     valor — mesmo mecanismo que .rz-row .rz-tx/.rz-rt já usam no
//     resto do app).
//   — "Reajustes no ano" corrigido: a âncora do mês era o ÚLTIMO evento
//     de reajuste/renovação em historico_contrato, o que fazia o mês
//     "andar" ano a ano — agora é sempre o mês de aniversário da
//     ASSINATURA (con.inicio), fixo (migration
//     resultados_reajustes_revisionais_v1).
//   — Card novo "Revisional / Renovação": mesmo desenho do calendário
//     de reajustes (12 barras, por VALOR, mês concentra ≥25% = warning),
//     mas pelo mês de TÉRMINO do contrato (fn_carteira_revisionais_
//     calendario/fn_carteira_revisionais_mes, funções novas) — conceito
//     distinto de reajuste anual por índice, pedido explícito do Nicola.
//   — Os dois cards (Reajustes, Revisional/Renovação) ganham ícone (i)
//     no cabeçalho — abre sheet explicando os conceitos e métricas do
//     card, mesmo padrão de explicarStatusConciliacao() (financeiro.js).
// -----------------------------------------------------------------
// Tela nova de Resultados (ESP_RESULTADOS_MERCADO_FISCAL §4, REGRAS §13):
// "Resultados só mostra performance" — sem seletor, sem segmento, sem
// chip de tela; todo recorte (Período · Abrangência · Contexto) virou
// filtro dentro da lupa. Fatia lazy (UI-05): não chama nenhum
// carregar*Supabase — só dbAuth.rpc(fn_*) direto (mesmo padrão que
// montarResumoResultados()/renderRelatorios() já usavam no index.html)
// e globais compartilhados do <script> clássico (dbAuth,
// CLIENTE_ID_SUPABASE, mostrarToast, abrirSheet, abrirSheetAcoes,
// fecharSheet, rzSheetCabecalho, rzEsc, rzIcones, formatarMoedaBR,
// formatarDataBR, switchTab, empreendimentosCadastrados,
// abrirFichaContrato, abrirFichaAtivoNoChip, podeUsar,
// baixarRelatorioPdfLocal, exportarRelatorioSocioPDF, repasses).
//
// NOVIDADES (Beta v1.0.0):
//   — Cabeçalho descrição + lupa (Filtros) + Exportar, sem nenhum
//     controle fixo na tela (R1/R2 do §13.1 da ESP).
//   — Sheet Filtros: Período (2024·2025·2026) · Abrangência
//     (Carteira·Empreendimento·Imóvel) · Contexto (Tudo·Comercial·
//     Família) — três grupos independentes, Aplicar/Limpar.
//   — Resumo do filtro em texto abaixo do cabeçalho (nunca só a cor da
//     lupa como pista).
//   — Conteúdo (abrangência Carteira/Empreendimento): KPIs do período →
//     Indicadores → Resultado mês a mês (gráfico de barras) → Sua
//     carteira × indicador (gráfico) → Dependência de locatário →
//     Reajustes no ano (calendário de 12 barras, por VALOR) →
//     Performance (grid de 10 campos, fn_performance_carteira nova
//     desta entrega ou fn_performance_empreendimento já existente).
//   — Abrangência Imóvel não renderiza nada aqui: aplica e navega direto
//     pra ficha do ativo, chip Performance (§4.2 da ESP).
//   — Card Indicadores e gráfico "carteira × indicador" nascem no lugar
//     certo (posição, regra de sumir em Família) mas em ESTADO VAZIO
//     HONESTO: não existe hoje nenhuma fonte real de índice de mercado
//     no banco (indicador_series/valores só nascem na Fase B1, que não
//     é pré-requisito de A.3 — confirmado ao vivo nesta sessão: nem
//     essas tabelas nem nada mais simples existem). Decisão registrada
//     na demanda `45cc9f88` — fecha quando B1.2 entregar dado real (o
//     próprio PLANO já antecipa isso: "já com o lugar certo desde A.3
//     — só passa a ter dado real").
//   — Contexto Família: sem rentabilidade, sem card Indicadores, sem
//     gráfico de comparação — regra vem do banco (fn_resumo_resultados/
//     fn_performance_carteira devolvem NULL nesses campos com
//     p_uso='nao_comercial'), a tela só não renderiza o que vier nulo.
//   — "Reajustes no ano": toque na barra abre sheet com os contratos do
//     mês (fn_carteira_reajustes_mes); toque na linha abre a ficha do
//     contrato (abrirFichaContrato) — o chip Renovação próprio (ESP §7)
//     ainda não existe (é a Entrega A.6, adiante nesta fila), então por
//     ora a ficha abre no chip padrão; navegação já fica pronta pra
//     quando A.6 entregar o chip.
//   — "Dependência de locatário": até 6 barras + "Outros N locatários"
//     agregado sempre neutro (nunca conta como risco, ESP §4.6).
//   — Gráficos usam só tokens de cor já existentes (--sprout/--danger/
//     --warning/--sage) e a única dimensão em `style=""` é a geometria
//     de dado (altura/largura da barra) — não há como expressar um
//     valor contínuo numa classe `rz-*` fixa; zero classe/token novo no
//     DESIGN_SYSTEM (checklist §17 do REGRAS).
// =====================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/viagem-roteiro.js`

//
// v1.8.0 (27/11/2026, sessão 20261127-2230-viagem, demanda d8061e47; FICHA_PROGRAMA_VIAGEM_TOTAIS_PAGADOR v1.1.0, de acordo do Nicola
// 27/11 22:50) — cabeçalho Cotado / Reservado / Pago (Pago = Financeiro, fn_ciclo_roteiro.totais) e aviso "pagos fora do Financeiro";
// "Quem vai" vira "Pessoas" (quem vai, quem pagou por titular da conta e gastos do Financeiro fora do roteiro); no formulário, etapa Pago
// pede "Pago com" (conta ou cartão) e data e lança no Financeiro (fn_roteiro_salvar v2); documentos do item abrem dali; Excluir usa a regra
// de exclusão do item (cofre-controles); limpar dia e "Até"; "Até" começa no dia e vira D+1 ao marcar o dia; registro pago também se edita.
// --------------------------------------------------------------------------
// Versões anteriores (v1.7.0 … v1.7.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.7.0
//
// v1.7.0 (27/11/2026, sessão 20261127-1233-viagem-icone-catalogo, demanda d8061e47; de acordo do Nicola 27/11 12:33) — REU: o ícone
// de cada linha vem do catálogo (cofre_controle_subtipos.icone, via fn_ciclo_roteiro → icone), como nos alertas; sai o mapa próprio
// da v1.6.0. A linha do dia de volta usa undo-2 (está no recorte icones-raiz.js; corner-down-left não estava). Versão anterior: 1.6.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.6.0 … v1.6.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.6.0 (26/11/2026, sessão 20261126-1213-viagem-icones, demanda d8061e47; de acordo do Nicola 26/11 12:13) — ícone da categoria em
// cada linha (voo, cama, carro, ingresso, talheres, alfinete) e etapa como etiqueta pequena, com menos texto; "A encaixar" sem a
// frase de ajuda; abrirRoteiro sem viagem aberta só existe para quem ainda chama (a tela é a da viagem). Versão anterior: 1.5.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.0 … v1.5.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.5.0 (26/11/2026, sessão 20261126-1015-viagem-2b3, demanda d8061e47; FICHA_PROGRAMA_VIAGEM_FATIA2B3 v1.1.0, de acordo do
// Nicola 26/11 10:15) — a viagem abre direto no roteiro (abrirViagem: cabeçalho com tipo, datas, pago/a pagar, quem vai e etapas;
// abas das outras viagens; "+ No roteiro" e "Mais"); formulário único para criar e editar (folhaItem → fn_roteiro_salvar: nome,
// categoria, dia, hora, até, descrição, valor, etapa) — tocar numa entrada abre o formulário preenchido e salvar atualiza na hora;
// "Quem vai" (folhaQuemVai → fn_ciclo_viajantes_salvar): pessoa da família ou de fora, toda a viagem ou só alguns trechos; o trecho
// mostra quem está só nele. Versão anterior: 1.4.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.4.0 … v1.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.4.0 (25/11/2026, sessão 20261125-2326-viagem-roteiro-ux, demanda d8061e47; de acordo do Nicola 25/11 23:26) — item com data e
// sem hora já aparece no dia (regra do banco, fn_ciclo_roteiro) como "Dia todo"; "A encaixar" vem aberta quando há algo que a
// pessoa ainda não viu ali; acoesItemViagem() dá à tela da viagem as ações do item (Marcar dia e hora, Etapa, Abrir o item) e o
// encaixe feito fora do Roteiro volta para quem chamou. Versão anterior: 1.3.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.3.0 (25/11/2026, sessão 20261125-1019-viagem-compartilhar, demanda faf717a1; FICHA_COMPARTILHAR_VIAGEM v1.0.0, de acordo do
// Nicola 25/11 10:19) — "Compartilhar" no rodapé do Roteiro (viagem-compartilhar.js); no encaixe, a hora é a saída, o "Até" com
// hora é a chegada e a descrição traz o exemplo de voo. Versão anterior: 1.2.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.2.0 … v1.2.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.2.0 (25/11/2026, sessão 20261125-0120-viagem-2b2, demanda d8061e47; FICHA_PROGRAMA_VIAGEM_FATIA2B2 v1.0.0, de acordo do
// Nicola 25/11 01:20) — etapas: cada entrada mostra a etapa (A cotar, Reservado… ou Ideia, Escolhido… no lugar) e o toque troca
// (fn_item_etapa_mover; escolherEtapa exportada para a cofre-controles.js); registro com início e fim aparece também no dia do
// fim; "+ No roteiro" oferece Lugar, Passe (janela e dias de uso) e Outro item (fn_ciclo_item_incluir) além de "Mais um em…";
// na bandeja o passe vira uma linha "0 de 4 dias" e o dia só pode cair na janela. Versão anterior: 1.1.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.1.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.1.0 (25/11/2026, sessão 20261125-0042-viagem-lista, demanda d8061e47; de acordo do Nicola 25/11 00:42) — "A encaixar" vira
// uma linha que abre no toque (fechada ao abrir o roteiro), para os dias aparecerem logo no começo. Versão anterior: 1.0.0
// --------------------------------------------------------------------------
// Versões anteriores (v1.0.0 … v1.0.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.0.0 (25/11/2026, sessão 20261125-0021-viagem-roteiro, demanda d8061e47; FICHA_PROGRAMA_VIAGEM_FATIA2B v1.0.0, de acordo
// do Nicola 25/11 00:21) — criação. Tela Roteiro: trechos › dias › o que está marcado no dia (fn_ciclo_roteiro), a bandeja
// "A encaixar" (registro aberto sem dia) e "Outros dias" (fora dos trechos). Encaixar marca dia e hora num registro do item ou
// inclui mais um no mesmo item — 2º hotel, voo de volta (fn_roteiro_encaixar). "Editar trechos" grava a lista inteira de uma
// vez (fn_ciclo_trechos_salvar). O dia em que se muda de cidade é do trecho que começa nele (regra do banco). As regras são do
// banco; aqui só se monta, colhe e manda. Aberto por cofre-controles.js (botão "Roteiro" e ⋮ do trecho).
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

## `js/vitrine.js`

//
// v1.6.0 (14/10/2026, sessão 20261014-2145-onda9c-textos, demanda a05ad2ee; onda 9c do estudo PROTOTIPO_UX_DENSIDADE_RAMOS_RAIZ
// v1.2.0, D6 seção 10) — textos no limite: ação até 24 caracteres, descrição até 28, aviso até 40 com o resultado e tela
// vazia em 1 frase de até 40. A explicação longa fica na confirmação, quando existe. Nada de comportamento mudou.
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.2 … v1.5.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

// Versão anterior: 1.5.2 · 10/10/2026
//
// v1.5.2 (10/10/2026, sessão 20261010-0155-onda1-nucleo, demanda 6b11c602) — o catch do link público
// grava o erro real no console antes de mostrar a mensagem genérica ao visitante. Sem isso, qualquer
// falha (inclusive a de instalação do js/nucleo/porta.js na v1.342.0 do index) vira "link expirado" e
// não deixa rastro nenhum para quem depura.
// v1.5.1 (demandas 1f98c359, 43bc3cab e f0ab422d, sessão 20261003-1707-ux-base; plano aprovado pelo Nicola 09/10 22:3x ("De acordo, tudo numa entrega só")) —
// a barra de "Compartilhar imóveis" ganha o × que limpa a busca em um toque.
// --------------------------------------------------------------------------
// Versões anteriores (v1.5.0 … v1.5.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.5.0 · 09/10/2026
//
// v1.5.0 (UX F2.3a, demanda fcd3008d, sessão 20261003-1707-ux-base; "Estou de acordo com f2.3 e opcao a" do Nicola 09/10 20:52) —
// busca de "Compartilhar imóveis" em Sheet (abrirBuscaVitrine): texto ao vivo (nome, tipo, empreendimento,
// endereço) e chips de Situação e Empreendimento, com "Ver n imóveis"; o popup de filtro saiu.
// --------------------------------------------------------------------------
// Versões anteriores (v1.4.1 … v1.4.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.4.1 · 08/10/2026
//
// v1.4.1 (correções do teste da F2.8, Nicola 08/10 20:39; demanda ed5accfe, sessão 20261003-1707-ux-base) — página
// pública no tema claro do app (fundo --paper, cards brancos, nome da empresa em --pine) com "Fechar" no padrão de
// botão-ícone (era um "Sair" escuro mal formatado); a tela "Compartilhar imóveis" relê os imóveis ao abrir — o imóvel
// recém-cadastrado só aparecia depois de sair e entrar no app.
// --------------------------------------------------------------------------
// Versões anteriores (v1.4.0 … v1.4.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.4.0 · 08/10/2026
//
// v1.4.0 (UX F2.8, demandas ed5accfe, 5a84b9aa, b056f2ff e cf0f8f2e, sessão 20261003-1707-ux-base; "Sim. Faça 1 e 2
// agora" do Nicola 08/10 20:09) — "Vitrine" vira "Compartilhar". Um imóvel: compartilharImovelDoAtivo abre o
// WhatsApp já com os dados e o link (⋮ da ficha do ativo). Vários: a tela vira lista com seleção e o botão
// "Compartilhar n imóveis" (WhatsApp, Copiar link, Abrir a página), com um link só. Mensagem e lista mostram só o
// que está preenchido (some ", , ," e "R$ 0"). O link é gerado com código aleatório forte e salvo uma vez; o falso
// "Falha de conexão" (chamava dev_carregarLinks, removida na v1.199.0 do index) sai. Página pública: lê pela
// fn_vitrine_publica_obter (visitante sem login), mostra o nome da empresa e esconde campo vazio. Contratação:
// reaproveita o link pendente e válido do mesmo imóvel em vez de criar outro a cada toque; o formulário público
// manda o endereço também separado (rua, número, complemento, bairro, cidade, UF, CEP).
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.4 … v1.3.4): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.3.5 · 07/10/2026
//
// v1.3.4 (07/10/2026, sessão 20261007-1721-rolo-changelog, demanda 2507d554 — VER-06, "de acordo" do Nicola 07/10 17:21) — SÓ
// CABEÇALHO: as versões além das 5 mais recentes rolaram para o CHANGELOG_MODULOS.md.
// Nenhuma linha de código mudou — conferido token a token contra o publicado.
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.3 … v1.3.3): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.3.3 · 04/10/2026
//
// v1.3.3 (F0.2b do PLANO_UX, demanda 9e4aca28, sessão 20261003-1707-ux-base; UXR-29/30) — zero diálogo nativo: os alert() viram rzAvisar/rzResumo.
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.2 … v1.3.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.3.2 · 03/10/2026
//
// v1.3.2 (F0.3, demanda 29bed5eb, sessão 20261003-1707-ux-base, "de acordo" do Nicola 03/10 23:57) — o erro ao iniciar a contratação deixa de citar tabela e migration do
// banco; fala com o cliente. (O alert() vira aviso do app na F0.2.)
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.1 … v1.3.1): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// Versão anterior: 1.3.1 · 02/10/2026
//
// v1.3.1 (demanda 11afd25f, f26a ainda falhando no teste do Nicola 01/10 23:54)
// — abrirSheetAcoes ignora `acoes` quando recebe `grupos`; sem minuta, o menu
// só mostrava o grupo "Sem minuta padrão cadastrada". Agora, sem minuta, link
// e WhatsApp entram como grupo "Coleta de dados" junto do grupo da minuta.
// --------------------------------------------------------------------------
// Versões anteriores (v1.3.0 … v1.3.0): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.3.0 (demanda 11afd25f, teste f26a reprovado pelo Nicola em 01/10/2026,
// sessão 20261001-2335-contratos-rotulos) — "não está deixando gerar o link pro
// locatário preencher porque não tem minuta. Deve ser permitido." O menu de
// Locação (abrirModalOpcoesContratacao) passa a oferecer SEMPRE "Gerar link
// para coleta de dados" e "Abrir WhatsApp com os dados pedidos"; "Conferir
// minuta padrão" e "Gerar minuta" continuam só com minuta, e o grupo "Sem
// minuta padrão cadastrada" segue oferecendo o cadastro.
// --------------------------------------------------------------------------
// Versões anteriores (v1.1.0 … v1.2.2): CHANGELOG_MODULOS.md, na raiz do repositório — o
// gerar_versoes.py rola pra lá automaticamente tudo além das 5 versões
// mais recentes deste cabeçalho (VER-06).

//
// v1.2.2 (demanda 11afd25f, pedido do Nicola: "deve apagar a opção dentro do
// link da minuta pois já tem a opção num passo antes") — o menu de Locação
// (abrirModalOpcoesContratacao) perde "Dados novo contrato": cadastrar na tela
// agora é escolhido antes, em "Novo contrato" (contratos.js 1.28.0,
// abrirEscolhaNovoContrato com o imóvel), e abre o formulário único. Este menu
// fica só com o que é dele: link de coleta, WhatsApp e minuta.
//
// v1.2.1 (demanda 303e68dc, achado do piloto — Claudia, 28/09/2026):
// iniciarProcessoContratacao() (bridge da opção "Contratação: link,
// WhatsApp e minuta" do menu de 3 pontos do ativo) ganha 1 retentativa:
// mesmo problema do criarContratoParaImovel() em contratos.js v1.23.1 —
// `imoveis` pode não refletir ainda um ativo recém-criado. Antes,
// `if (!imo) return;` falhava em silêncio — é o caminho mais provável do
// relato "clica na opção, mas não funciona o link" (esta função é quem
// monta o link/WhatsApp/minuta). Sem mudança de banco.
//
// v1.2.0 — pendência 46dc7300: iniciarProcessoContratacao() grava
// ativo_id em processos_contratacao (coluna nova), não mais imovel_id
// (FK real pra imoveis.id, que não batia mais com o id que este array
// carrega desde o único caminho de escrita da Onda 12 — quebrava pra
// qualquer imóvel). Testado ponta a ponta no banco antes de entregar.
//
// v1.1.0 — Onda 12, E15.3 (pedido explícito, 16/09/2026: "siga direto pra
// apontar a vitrine pra tabela de ativos"). Linha "Condomínio: R$ X | IPTU:
// R$ Y" removida dos 2 cards (renderVitrine — aba interna — e
// verificarFiltroVitrineExterna — página pública): os dois campos já
// viraram item de controle automático (E8), não são mais dado do imóvel.
// A fonte de dados da página pública em si mudou em index.html
// (resolverVitrinePublicaSupabase, v1.188.1) — este arquivo não fala com o
// banco diretamente, só recebe o objeto pronto; nenhuma query aqui mudou.
//
// R8 — FRAGMENTAÇÃO, FATIA 4 (A.8). Quarto corte do index.html (Beta
// v1.143.0), mesmo método das fatias 1–3: ES module SOB DEMANDA, pontes
// window[nome] no index, rzVitSeCarregado() nos ganchos de recarga.
//
// O QUE MORA AQUI: aba Vitrine (renderVitrine, busca, gerar link de 1 ou N
// imóveis), modo público ?v=<token> (verificarFiltroVitrineExterna — troca o
// <body> inteiro pela vitrine, lightbox de fotos, sair), modo público
// ?contratar=<token> (iniciarModoContratacaoPublica, validação e envio do
// formulário do interessado), início do processo de contratação a partir do
// imóvel/ativo (iniciarProcessoContratacao, abrirModalOpcoesContratacao) e o
// resumo pro WhatsApp (copyResumo).
//
// COMO É CHAMADO: switchTab('tab-vitrine') → montarAbaVitrine(); boot público
// (window.onload) importa o módulo ANTES de seguir quando a URL tem ?contratar
// ou ?v/?viewShowcase — a vitrine pública nunca deixa o visitante ver o login,
// então o import é aguardado (await) e só então o boot continua, igual ao
// comportamento anterior. Sem parâmetro público, o módulo não é baixado.
// cofre-ativos.js chama window.gerarVitrineDoImovel/iniciarProcessoContratacao
// (pontes). Ficha antiga do imóvel usa copyResumo/iniciarProcessoContratacao
// por onclick (pontes).
//
// O QUE FICOU NO index.html: dados (`processosContratacao`, links_vitrine —
// carregar/criar/apagar/resolverVitrinePublicaSupabase, usados no boot e no
// Dev), validarCNPJ (Partes e contrato também usam), banner de contratação
// do PLANO (mostrarBannerContratacao — é licença, não vitrine), HTML das
// telas públicas e da aba (sai com a gramática).
//
// ESTADO GLOBAL LIDO: imoveis, contratos, processosContratacao, CONFIG_CLIENTE,
// CLIENTE_ID_SUPABASE, dbAuth. Exclusivo (4) virou nível de módulo.
// Indentação de origem mantida. Strict verificado.
// ============================================================================

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

---

