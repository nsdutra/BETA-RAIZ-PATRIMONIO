// Raiz Patrimônio — Central de Comunicações Omnichannel — UI App
// Beta v1.50.1
//
// v1.50.1 (09/12/2026, sessão 20261208-1945-app-android, demanda 720492fa; PLANO_EXECUCAO_TELA_DENSA_LETRA_RAMO_RAIZ v1.0.0, de acordo do Nicola 09/12 13:39) — escala de letras, fase 2: font-size em px passa a usar o token --fs-* da faixa (mesma tabela da fase 1); campo de formulário em 16 px e desenho ficam em px.
//
// v1.50.0 (01/10/2026, demanda 9b41293b, sessão 20261001-0900-onboarding-mobile)
// — achado no teste da Claudia (iPhone abrindo o app pelo Chrome): o passo
// "Leve o Raiz com você" mandava "Compartilhar ⬆ → Adicionar à Tela de
// Início" para qualquer iPhone, mas no iOS a instalação confiável é pelo
// Safari. Agora, no iPhone fora do Safari (Chrome, Firefox, Edge, Opera,
// navegador embutido de Google/Facebook/Instagram/WhatsApp — iosForaDoSafari),
// o passo diz que a instalação é pelo Safari, traz o botão "Copiar link"
// (copiarLinkApp, com fallback para navegador sem clipboard) e o caminho:
// abrir no Safari, entrar, Compartilhar → Adicionar à Tela de Início. No
// Safari o texto segue o mesmo da v1.49.0.
//
// Versão anterior: Beta v1.49.0
//
// v1.49.0 (30/09/2026, demanda 1899fe67, F10 frente 1) — renderizarUpsell()
// aceita `ofertas` [{nome_oferta, plano_nome, periodo, preco, eh_ampliado_sugerido}]
// (fn_ofertas_renovacao): o aviso de limite passa a listar o plano ampliado
// sugerido e os upgrades com nome e preço, e ganha o botão "Ver planos e pagar
// por Pix" (acao 'ver_planos'). Sem `ofertas` o comportamento é o da v1.48.0.
//
// Versão anterior: Beta v1.48.0
//
// v1.48.0 (A.11, 09/09/2026) — renderizarUpsell(): renderer do formato
// tipo='upsell' + formato='modal' que existia no banco desde 29/08 (4
// mensagens de licença vencendo + upsell_limite_v1, nova) e nunca tinha
// sido implementado no app (caía em 'formato_app_nao_implementado'). Usa
// titulo/mensagem/conteudo.opcoes (acao: confirmar_interesse |
// abrir_bot_comercial | fechar) e conteudo.resumo_condicoes; quando
// conteudo.mostrar_limites, lista as cotas perto do teto (rótulo, usado/
// limite, plano sugerido) que vêm de fn_funcionalidades_liberadas.
//
// v1.46.0 — pedido explícito do Nicola após testar: renderizarAceite()
// (1 modal por termo, em sequência) virou renderizarAceiteTermos() — 1
// modal SÓ, com os 3 termos listados e 1 checkbox/botão pra aceitar
// todos de uma vez. Ficava ruim de usabilidade abrir 3 telas cheias
// seguidas. Também corrige bug real: o botão final do onboarding sempre
// mostrava "Cadastrar primeiro imóvel", em TODAS as mensagens — agora lê
// comunicacao.conteudo?.texto_botao_final, com 'Experimentar' de default.
const ID='raiz-comunicacao-overlay';
export function fecharComunicacao(){ document.getElementById(ID)?.remove(); }
function svg(nome){
 const d={
  sprout:'<path d="M7 20h10"/><path d="M10 20c5.5-2.5 7-7 7-13-6 .5-10 4-10 9 0 2 1 3 3 4Z"/><path d="M9 13c-2.5-1-4-3-4-6 3 .2 5 1.5 6 3.5"/>',
  smartphone:'<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  home:'<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>'
 };
 return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:30px;height:30px">${d[nome]||d.sprout}</svg>`;
}
function baseOverlay(){
 fecharComunicacao();
 const o=document.createElement('div');o.id=ID;
 o.style.cssText='position:fixed;inset:0;z-index:480;background:rgba(23,33,30,.58);display:flex;align-items:center;justify-content:center;padding:20px;';
 document.body.appendChild(o);return o;
}
export function renderizarAceiteTermos({pendentes,onConfirmar}){
 const o=baseOverlay();
 const itens=pendentes.map(p=>`<a href="${p.url}" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:8px;padding:10px 12px;background:#f7f4ed;border-radius:10px;color:var(--pine,#1e3a32);font-weight:700;font-size:var(--fs-sec);text-decoration:none;margin-bottom:8px">📄 ${p.titulo}</a>`).join('');
 o.innerHTML=`<div style="width:100%;max-width:400px;background:var(--paper,#faf9f5);border-radius:18px;box-shadow:0 24px 60px -25px rgba(0,0,0,.55);overflow:hidden">
  <div style="padding:24px 24px 4px">
   <h2 style="font-family:'Bricolage Grotesque',sans-serif;font-size:var(--fs-titulo);margin:0 0 6px;color:var(--ink,#17211e)">Atualizamos nossos termos</h2>
   <p style="font-size:var(--fs-sec);line-height:1.5;color:var(--sage,#6b857a);margin:0 0 16px">Pra continuar usando o Raiz Patrimônio, é preciso ler e aceitar ${pendentes.length>1?'os documentos abaixo':'o documento abaixo'}.</p>
  </div>
  <div style="padding:0 24px">${itens}</div>
  <div style="padding:14px 24px 0">
   <label style="display:flex;align-items:flex-start;gap:8px;font-size:var(--fs-min);color:var(--sage,#6b857a);cursor:pointer">
    <input type="checkbox" id="rc-aceite-checkbox" style="margin-top:2px">
    Li e concordo com ${pendentes.length>1?'os documentos acima':'o documento acima'}.
   </label>
  </div>
  <div style="padding:16px 24px 24px">
   <button id="rc-aceite-confirmar" type="button" disabled style="width:100%;border:0;border-radius:12px;background:var(--pine,#1e3a32);color:#fff;padding:13px;font-weight:800;cursor:not-allowed;opacity:.5">Aceitar e continuar</button>
  </div>
 </div>`;
 const checkbox=o.querySelector('#rc-aceite-checkbox'),btn=o.querySelector('#rc-aceite-confirmar');
 checkbox.addEventListener('change',()=>{
  btn.disabled=!checkbox.checked;
  btn.style.opacity=checkbox.checked?'1':'.5';
  btn.style.cursor=checkbox.checked?'pointer':'not-allowed';
 });
 btn.addEventListener('click',async()=>{
  btn.disabled=true;btn.textContent='Registrando...';
  try{ await onConfirmar?.(); }
  catch(e){ btn.disabled=false;btn.textContent='Aceitar e continuar';alert('Não foi possível registrar seu aceite. Tente novamente.');console.warn('[comunicacoes]',e.message); }
 });
}
// v1.50.0 (9b41293b) — iPhone fora do Safari. Chrome/Firefox/Edge/Opera e os
// navegadores embutidos de apps marcam o userAgent (CriOS, FxiOS, EdgiOS...);
// o Safari de verdade é o único que traz "Safari/" sem nenhuma dessas marcas.
function iosForaDoSafari(){
 const ua=navigator.userAgent||'';
 return /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|Line\/|WhatsApp/i.test(ua)||!/Safari\//i.test(ua);
}
function copiarLinkApp(ev){
 const url=location.origin+'/';const b=ev.currentTarget;
 const ok=()=>{b.textContent='Link copiado ✓';};
 const fallback=()=>{const t=document.createElement('textarea');t.value=url;t.setAttribute('readonly','');t.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';document.body.appendChild(t);t.select();try{document.execCommand('copy');ok();}catch(e){b.textContent=url;}t.remove();};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(ok,fallback);else fallback();
}
export function renderizarOnboarding({comunicacao,estadoPwa,onFechar,onConcluir,onInstalar}){
 const passos=comunicacao.conteudo?.passos||[];let indice=0;const o=baseOverlay();
 o.innerHTML=`<div style="width:100%;max-width:380px;background:var(--paper,#faf9f5);border-radius:18px;box-shadow:0 24px 60px -25px rgba(0,0,0,.55);overflow:hidden">
 <div style="padding:18px 22px 0;text-align:right"><button id="rc-pular" type="button" style="border:0;background:none;color:var(--sage,#6b857a);font-size:var(--fs-sec);font-weight:600;cursor:pointer">Agora não</button></div>
 <div id="rc-conteudo" style="padding:4px 28px 18px;text-align:center"></div>
 <div id="rc-dots" style="display:flex;gap:6px;justify-content:center;padding:0 28px 14px"></div>
 <div style="padding:0 28px 28px;display:flex;gap:8px">
   <button id="rc-voltar" type="button" style="display:none;flex:.8;border:1px solid var(--line,#e6e3da);border-radius:12px;background:#fff;color:var(--ink,#17211e);padding:13px;font-weight:700;cursor:pointer">Voltar</button>
   <button id="rc-acao" type="button" style="flex:1.4;border:0;border-radius:12px;background:var(--pine,#1e3a32);color:white;padding:13px;font-weight:800;cursor:pointer">Próximo</button>
 </div></div>`;
 const c=o.querySelector('#rc-conteudo'),dots=o.querySelector('#rc-dots'),btn=o.querySelector('#rc-acao'),voltar=o.querySelector('#rc-voltar');

 function desenhar(){
  const p=passos[indice]||{},inst=p.id==='instalacao';let extra='';
  if(inst){
   if(estadoPwa.standalone){
    extra='<div style="margin-top:14px;background:#e8f5ed;border:1px solid #c5dfd0;border-radius:12px;padding:11px 12px;font-size:var(--fs-min);color:#256f45;font-weight:700">✓ O Raiz já está instalado neste aparelho.<br><span style="font-weight:500;color:#4a5852">Você pode abrir pelo ícone na tela inicial.</span></div>';
   } else if(estadoPwa.ios&&iosForaDoSafari()){
    extra='<div style="text-align:left;background:#fff;border:1px solid var(--line,#e6e3da);border-radius:12px;padding:12px;margin-top:14px;font-size:var(--fs-min)"><b>No iPhone, a instalação é feita pelo Safari.</b><br>1. Toque em “Copiar link”<br>2. Abra o <b>Safari</b> e cole o link na barra de endereço<br>3. Entre com seu e-mail e senha<br>4. Toque em Compartilhar ⬆ e escolha “Adicionar à Tela de Início”<button id="rc-copiar-link" type="button" style="display:block;width:100%;margin-top:10px;border:1px solid var(--line,#e6e3da);border-radius:10px;background:#f7f4ed;color:var(--ink,#17211e);padding:9px;font-weight:700;cursor:pointer">Copiar link</button></div>';
   } else if(estadoPwa.ios){
    extra='<div style="text-align:left;background:#fff;border:1px solid var(--line,#e6e3da);border-radius:12px;padding:12px;margin-top:14px;font-size:var(--fs-min)"><b>No iPhone:</b><br>1. Toque em Compartilhar ⬆<br>2. Escolha “Adicionar à Tela de Início”<br>3. Toque em “Adicionar”</div>';
   } else if(estadoPwa.promptDisponivel){
    extra='<p style="font-size:var(--fs-mini);color:var(--sage,#6b857a);margin-top:12px">Toque no botão abaixo para abrir a instalação do aplicativo.</p>';
   } else {
    extra='<div style="margin-top:14px;background:#f7f4ed;border:1px solid var(--line,#e6e3da);border-radius:12px;padding:11px 12px;font-size:var(--fs-mini);color:var(--sage,#6b857a)">O navegador não disponibilizou a instalação neste momento. Você pode continuar normalmente e instalar depois pelo menu do navegador.</div>';
   }
  }
  c.innerHTML=`<div style="width:64px;height:64px;margin:4px auto 16px;border-radius:16px;background:#e8f5ed;display:flex;align-items:center;justify-content:center;color:var(--pine,#1e3a32)">${svg(p.icone)}</div>
  <div style="font-size:var(--fs-mini);font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#8f632b;margin-bottom:7px">Passo ${indice+1} de ${passos.length}</div>
  <h2 style="font-family:'Bricolage Grotesque',sans-serif;font-size:var(--fs-tela);margin:0 0 7px">${p.titulo||comunicacao.titulo}</h2>
  <p style="font-size:var(--fs-sec);line-height:1.55;color:var(--sage,#6b857a);margin:0">${p.texto||''}</p>${extra}`;
  c.querySelector('#rc-copiar-link')?.addEventListener('click',copiarLinkApp);

  dots.innerHTML=passos.map((_,i)=>`<button type="button" data-slide="${i}" aria-label="Ir para passo ${i+1}" style="border:0;padding:0;height:6px;width:${i===indice?'24px':'6px'};border-radius:99px;background:${i===indice?'var(--pine,#1e3a32)':'var(--line,#e6e3da)'};cursor:pointer"></button>`).join('');
  [...dots.querySelectorAll('[data-slide]')].forEach(dot=>dot.addEventListener('click',()=>{ indice=Number(dot.dataset.slide); desenhar(); }));

  voltar.style.display=indice>0?'block':'none';
  // CORRIGIDO (v1.46.0) — antes era sempre "Cadastrar primeiro imóvel",
  // fixo, em TODAS as mensagens (Financeiro, Contrato, Ativos incluídos).
  // Agora lê comunicacao.conteudo?.texto_botao_final; 'Experimentar' é o
  // default pras mensagens que não tiverem esse campo configurado.
  btn.textContent=inst&&!estadoPwa.standalone&&!estadoPwa.ios&&estadoPwa.promptDisponivel
      ?'Instalar Raiz Patrimônio'
      :indice===passos.length-1?(comunicacao.conteudo?.texto_botao_final||'Experimentar'):'Próximo';
 }

 o.querySelector('#rc-pular').addEventListener('click',()=>onFechar?.());
 voltar.addEventListener('click',()=>{ if(indice>0){indice--;desenhar();} });

 btn.addEventListener('click',async()=>{
  const p=passos[indice]||{};
  if(p.id==='instalacao'&&!estadoPwa.standalone&&!estadoPwa.ios&&estadoPwa.promptDisponivel){
    const resultado=await onInstalar?.();
    // Só avança automaticamente se a instalação foi aceita ou já estava instalada.
    // Se o usuário recusou/fechou, permanece no passo para poder tentar ou revisar.
    if(resultado?.resultado==='aceito'||resultado?.resultado==='ja_instalado'){
      indice=Math.min(indice+1,passos.length-1);
      desenhar();
    }
    return;
  }
  if(indice>=passos.length-1){await onConcluir?.();return;}
  indice++;desenhar();
 });
 desenhar();
}
// NOVO (v1.48.0, A.11) — modal de upsell / aviso de limite.
// limites: [{codigo, rotulo, usado, limite, cota_tipo, oferta_upsell}] (pode ser vazio)
export function renderizarUpsell({comunicacao,limites=[],ofertas=[],onAcao}){
 const o=baseOverlay();const ct=comunicacao.conteudo||{};
 const fmt=l=>`${l.usado??'?'} de ${l.limite??'?'}${l.cota_tipo==='bytes'?' MB':''}`;
 const linhas=(ct.mostrar_limites&&limites.length)?`<div style="background:#f7f4ed;border-radius:12px;padding:10px 12px;margin:0 0 14px">${limites.map(l=>`<div style="display:flex;justify-content:space-between;gap:8px;font-size:var(--fs-sec);padding:4px 0;border-bottom:1px solid #ece8de"><span style="color:var(--ink,#17211e);font-weight:600">${l.rotulo||l.codigo}</span><span style="color:var(--brass,#c68a3b);font-weight:700">${fmt(l)}</span></div>`).join('')}${!ofertas.length&&limites.some(l=>l.oferta_upsell)?`<p style="font-size:var(--fs-min);color:var(--sage,#6b857a);margin:8px 0 0">Plano sugerido: <b>${[...new Set(limites.map(l=>l.oferta_upsell).filter(Boolean))].join(', ')}</b></p>`:''}</div>`:'';
 const brl=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 const blocoOfertas=(limites.length&&ofertas.length)?`<div style="background:var(--tile);border-radius:12px;padding:10px 12px;margin:0 0 14px"><p style="font-size:var(--fs-min);color:var(--sage);margin:0 0 6px">Opções para ampliar</p>${ofertas.map(f=>`<div style="display:flex;justify-content:space-between;gap:8px;font-size:var(--fs-sec);padding:4px 0;border-bottom:1px solid var(--line)"><span style="color:var(--ink);font-weight:600">${f.nome_oferta||f.plano_nome}${f.eh_ampliado_sugerido?' <em style="font-weight:400;color:var(--sage)">(sugerido)</em>':''}<br><small style="font-weight:400;color:var(--sage)">${f.periodo==='anual'?'anual':'mensal'}</small></span><span style="color:var(--pine);font-weight:700;white-space:nowrap">${brl(f.preco)}</span></div>`).join('')}</div>`:'';
 const cor={ver_planos:'background:var(--pine);color:var(--card)',confirmar_interesse:'background:var(--pine,#1e3a32);color:#fff',abrir_bot_comercial:'background:#25d366;color:#fff',fechar:'background:#f2efe7;color:#4a5852'};
 const base=(Array.isArray(ct.opcoes)&&ct.opcoes.length?ct.opcoes:[{acao:'fechar',rotulo:'Fechar'}]);
 const opcoes=ofertas.length?[{acao:'ver_planos',rotulo:'Ver planos e pagar por Pix'},...base]:base;
 const botoes=opcoes.map((op,i)=>`<button type="button" data-acao="${op.acao}" data-i="${i}" style="width:100%;border:0;border-radius:12px;padding:12px;font-weight:800;font-size:var(--fs-corpo);margin-top:8px;cursor:pointer;${cor[op.acao]||cor.fechar}">${op.rotulo||op.acao}</button>`).join('');
 o.innerHTML=`<div style="width:100%;max-width:400px;background:var(--paper,#faf9f5);border-radius:18px;box-shadow:0 24px 60px -25px rgba(0,0,0,.55);overflow:hidden">
  <div style="padding:24px 24px 0">
   <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><span style="color:var(--brass,#c68a3b)">${svg('sprout')}</span><h2 style="font-family:'Bricolage Grotesque',sans-serif;font-size:var(--fs-titulo);margin:0;color:var(--ink,#17211e)">${comunicacao.titulo||'Seu plano'}</h2></div>
   <p style="font-size:var(--fs-corpo);line-height:1.5;color:#4a5852;margin:0 0 14px">${comunicacao.mensagem||''}</p>
   ${linhas}
   ${blocoOfertas}
   ${ct.resumo_condicoes&&!/^\[preencher/i.test(ct.resumo_condicoes)?`<p style="font-size:var(--fs-min);line-height:1.45;color:var(--sage,#6b857a);margin:0 0 6px">${ct.resumo_condicoes}</p>`:''}
  </div>
  <div style="padding:8px 24px 24px" id="rc-upsell-botoes">${botoes}</div>
  <p id="rc-upsell-status" style="display:none;font-size:var(--fs-min);color:var(--sage,#6b857a);text-align:center;margin:-14px 0 16px"></p>
 </div>`;
 o.querySelectorAll('[data-acao]').forEach(b=>b.addEventListener('click',async()=>{
  const op=opcoes[Number(b.dataset.i)];
  o.querySelectorAll('[data-acao]').forEach(x=>x.disabled=true);
  try{ await onAcao?.(op); }
  catch(e){ o.querySelectorAll('[data-acao]').forEach(x=>x.disabled=false); const st=o.querySelector('#rc-upsell-status'); st.style.display='block'; st.textContent='Não deu certo agora — tente de novo.'; console.warn('[comunicacoes]',e.message); }
 }));
}
export function renderizarNps({comunicacao,onFechar,onEnviar}){
 const o=baseOverlay();let nota=0;
 const estrelas=[1,2,3,4,5].map(n=>`<button type="button" data-nota="${n}" style="background:none;border:none;padding:4px;font-size:var(--fs-heroi);color:#d1d5db">★</button>`).join('');
 o.innerHTML=`<div style="background:#fff;border-radius:16px;padding:24px;max-width:360px;width:100%;box-shadow:0 20px 50px -20px rgba(0,0,0,.4)">
 <p style="font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:var(--fs-titulo);margin:0 0 4px;text-align:center">${comunicacao.titulo||'Como está sendo usar o Raiz?'}</p>
 <p style="font-size:var(--fs-sec);color:#4a5852;margin:0 0 16px;text-align:center">${comunicacao.mensagem||''}</p>
 <div id="rc-nps-estrelas" style="display:flex;justify-content:center;gap:8px;margin-bottom:16px">${estrelas}</div>
 <textarea id="rc-nps-comentario" placeholder="${comunicacao.conteudo?.placeholder||'Comentário (opcional)'}" rows="3" style="width:100%;border:1px solid var(--line,#e6e3da);border-radius:10px;padding:10px;font-size:var(--fs-corpo);margin-bottom:14px;font-family:inherit;box-sizing:border-box"></textarea>
 <p id="rc-nps-erro" style="display:none;color:#c1463a;font-size:var(--fs-mini);margin:-8px 0 10px"></p>
 <div style="display:flex;gap:8px"><button id="rc-nps-fechar" type="button" style="flex:1;background:#f2efe7;color:#4a5852;font-weight:600;padding:10px;border-radius:999px;border:none">Agora não</button>
 <button id="rc-nps-enviar" type="button" style="flex:1.4;background:var(--pine,#1e3a32);color:#fff;font-weight:700;padding:10px;border-radius:999px;border:none">Enviar</button></div></div>`;
 const stars=[...o.querySelectorAll('[data-nota]')];
 stars.forEach(b=>b.addEventListener('click',()=>{nota=Number(b.dataset.nota);stars.forEach(s=>s.style.color=Number(s.dataset.nota)<=nota?'var(--brass,#c68a3b)':'#d1d5db');}));
 o.querySelector('#rc-nps-fechar').addEventListener('click',()=>onFechar?.());
 o.querySelector('#rc-nps-enviar').addEventListener('click',async()=>{
  const comentario=o.querySelector('#rc-nps-comentario').value.trim(),err=o.querySelector('#rc-nps-erro');
  if(!nota){err.textContent='Escolha uma nota de 1 a 5.';err.style.display='block';return;}
  err.style.display='none';await onEnviar?.({nota,comentario});
 });
}
