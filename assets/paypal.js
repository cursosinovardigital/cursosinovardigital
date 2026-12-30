// Comissão em dólar: saldo e pedido de pagamento pelo PayPal (área do afiliado e painel). O dono paga à mão e marca como pago.
(function(){
  var g=window.InfxLng?InfxLng.g:'pt',n={pt:0,en:1,es:2}[g];
  var T={
    h:['Comissão em dólar','Dollar commission','Comisión en dólares'],
    p:['As vendas dos produtos em inglês são pagas em dólar, pelo PayPal. Você informa o seu e-mail do PayPal e pede o saldo disponível. O pagamento é feito manualmente pela nossa equipe.','Sales of the products in English are paid in dollars, through PayPal. Enter your PayPal email and request your available balance. Our team sends the payment manually.','Las ventas de los productos en inglés se pagan en dólares, por PayPal. Escribe tu correo de PayPal y pide el saldo disponible. Nuestro equipo hace el pago manualmente.'],
    d:['Disponível','Available','Disponible'],l:['A liberar','On hold','Por liberar'],w:['Pedido em andamento','Requested','Pedido en curso'],k:['Já pago','Paid','Ya pagado'],
    r:['90% de cada comissão é liberada 30 dias depois da venda, e o restante depois de 90 dias. O PayPal pode cobrar tarifa para receber ou converter o valor.','90% of each commission is released 30 days after the sale, and the rest after 90 days. PayPal may charge a fee to receive or convert the money.','El 90% de cada comisión se libera 30 días después de la venta, y el resto después de 90 días. PayPal puede cobrar una tarifa por recibir o convertir el dinero.'],
    e:['E-mail da sua conta PayPal','Your PayPal account email','Correo de tu cuenta de PayPal'],b:['Pedir {v} pelo PayPal','Request {v} through PayPal','Pedir {v} por PayPal'],
    c:['Pedir {v} para a conta {e}? Confira o e-mail: o pagamento vai para essa conta.','Request {v} to the account {e}? Check the email: the payment goes to that account.','¿Pedir {v} para la cuenta {e}? Revisa el correo: el pago va a esa cuenta.'],
    ok:['Pedido enviado. Ele fica como pendente até o pagamento.','Request sent. It stays pending until the payment is made.','Pedido enviado. Queda pendiente hasta que se haga el pago.'],
    email:['Digite um e-mail válido.','Enter a valid email.','Escribe un correo válido.'],saldo:['Você ainda não tem saldo disponível.','You don’t have an available balance yet.','Todavía no tienes saldo disponible.'],
    x:['Não foi possível agora. Tente de novo em instantes.','That didn’t work right now. Please try again in a moment.','No fue posible ahora. Inténtalo de nuevo en unos instantes.'],
    pendente:['Pendente','Pending','Pendiente'],pago:['Pago','Paid','Pagado'],recusado:['Recusado','Declined','Rechazado']};
  var t=function(k,o){return (T[k]||[k,k,k])[n].replace(/\{(\w)\}/g,function(m,a){return o[a]})};
  var din=function(v){return Number(v||0).toLocaleString(g==='en'?'en-US':'pt-BR',{style:'currency',currency:'USD'})};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var dia=function(d){return new Date(d).toLocaleDateString({pt:'pt-BR',en:'en-US',es:'es'}[g])};
  var css=document.createElement('style');css.textContent='.ppl{border:1px solid rgba(128,128,140,.28);border-radius:18px;padding:22px;margin:22px 0}.ppl h3{margin:0 0 6px;font-size:20px}.ppl p{margin:0 0 14px;line-height:1.55;max-width:70ch;font-size:15px;opacity:.85}.ppl .nn{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 16px}.ppl .nn span{display:block;font-size:13px;opacity:.75}.ppl .nn b{font-size:20px}.ppl form{display:flex;gap:10px;flex-wrap:wrap;align-items:end;margin-bottom:12px}.ppl label{flex:1 1 240px;font-size:14px}.ppl input{display:block;box-sizing:border-box;width:100%;min-height:48px;margin-top:6px;padding:0 14px;border-radius:11px;border:1px solid rgba(128,128,140,.4);background:transparent;color:inherit;font:inherit;font-size:16px}.ppl button{min-height:48px;padding:0 18px;border:0;border-radius:11px;background:#FF5A1F;color:#0b0b0d;font:inherit;font-weight:700;cursor:pointer}.ppl button.s{background:transparent;color:inherit;border:1px solid rgba(128,128,140,.45)}.ppl button:disabled{opacity:.5;cursor:default}.ppl ul{list-style:none;margin:0;padding:0}.ppl li{display:flex;gap:6px 16px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:12px 0;border-top:1px solid rgba(128,128,140,.22);font-size:15px;overflow-wrap:anywhere}.ppl li div{display:flex;gap:8px}@media(max-width:640px){.ppl{padding:18px}.ppl .nn{grid-template-columns:1fr 1fr}.ppl form button{width:100%}}';document.head.append(css);
  // saldo de quem está logado. sempre=false: só aparece para quem já tem venda em dólar
  async function saldo(el,sb,uid,sempre,aviso){
    var r=await Promise.all([sb.rpc('saldo_dolar'),sb.from('pedidos_paypal').select('valor,paypal_email,status,created_at').eq('user_id',uid).order('created_at',{ascending:false}).limit(20)]);
    var s=r[0].data,l=r[1].data||[];if(r[0].error||!s||!sempre&&!s.vendas&&!l.length){el.innerHTML='';return}
    var d=Math.max(0,Number(s.disponivel));
    el.innerHTML='<div class="ppl"><h3>'+t('h')+'</h3><p>'+t('p')+'</p><div class="nn">'+[['d',d],['l',s.a_liberar],['w',s.pendente],['k',s.pago]].map(function(x){return '<div><span>'+t(x[0])+'</span><b>'+din(x[1])+'</b></div>'}).join('')+'</div>'+
      (d>0?'<form novalidate><label>'+t('e')+'<input type="email" name="e" autocomplete="email" value="'+esc(l[0]?l[0].paypal_email:'')+'"></label><button>'+t('b',{v:din(d)})+'</button></form>':'')+
      '<p class="m" role="status" aria-live="polite">'+(aviso||'')+'</p><p>'+t('r')+'</p>'+(l.length?'<ul>'+l.map(function(x){return '<li><span>'+dia(x.created_at)+'</span><b>'+din(x.valor)+'</b><span>'+esc(x.paypal_email)+'</span><span>'+t(x.status)+'</span></li>'}).join('')+'</ul>':'')+'</div>';
    var f=el.querySelector('form'),m=el.querySelector('.m');
    if(f)f.onsubmit=async function(ev){
      ev.preventDefault();var e=f.e.value.trim().toLowerCase();
      if(!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(e)){m.textContent=t('email');f.e.focus();return}
      if(!confirm(t('c',{v:din(d),e:e})))return;
      var b=f.querySelector('button');b.disabled=true;var q=await sb.rpc('pedir_paypal',{p_email:e});
      if(q.error||!q.data||q.data.erro){b.disabled=false;m.textContent=t(q.data&&T[q.data.erro]?q.data.erro:'x');return}
      saldo(el,sb,uid,sempre,t('ok'));
    };
  }
  // lista do dono: quem pediu e quanto pagar. Para os outros usuários não aparece nada
  async function dono(el,sb){
    var a=await sb.rpc('is_admin');if(a.data!==true){el.innerHTML='';return}
    var r=await sb.from('pedidos_paypal').select('id,user_id,valor,paypal_email,created_at').eq('status','pendente').order('created_at');
    var l=r.data||[],ids=l.map(function(x){return x.user_id}),pf=ids.length?(await sb.from('perfis').select('id,nome_completo').in('id',ids)).data||[]:[];
    el.innerHTML='<div class="ppl"><h3>Pagamentos pelo PayPal</h3><p>'+(r.error?'Não consegui carregar os pedidos agora. Atualize a página em instantes.':l.length?'Envie o valor em dólar pelo PayPal para o e-mail mostrado. Só depois marque como pago.':'Nenhum pedido em dólar esperando pagamento.')+'</p>'+(l.length?'<ul>'+l.map(function(x){var p=pf.find(function(y){return y.id===x.user_id});return '<li><b>'+din(x.valor)+'</b><span>'+esc(p&&p.nome_completo||'Afiliado')+'</span><span>'+esc(x.paypal_email)+'</span><span>'+dia(x.created_at)+'</span><div><button type="button" data-id="'+x.id+'" data-s="pago">Marcar como pago</button><button type="button" class="s" data-id="'+x.id+'" data-s="recusado">Recusar</button></div></li>'}).join('')+'</ul>':'')+'</div>';
    el.onclick=async function(ev){var b=ev.target.closest('button[data-id]');if(!b)return;
      if(!confirm(b.dataset.s==='pago'?'Você já enviou este valor pelo PayPal? O pedido será marcado como pago.':'Recusar este pedido? O valor volta para o saldo do afiliado.'))return;
      b.disabled=true;var q=await sb.rpc('resolver_paypal',{p_id:b.dataset.id,p_status:b.dataset.s});if(q.error)alert('Não foi possível registrar agora.');dono(el,sb)};
  }
  window.InfxPaypal={saldo:saldo,dono:dono};
})();
