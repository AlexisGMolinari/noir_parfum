function agregar(id,ml=100,n=1){const c=leer('carrito'),i=c.find(x=>x.id===id&&x.ml===ml);i?i.n=Math.min(99,i.n+n):c.push({id,ml,n});guardar('carrito',c);pintarCarrito();aviso(porId(id).nombre+' agregado al carrito')}
document.body.insertAdjacentHTML('beforeend','<div id="velo"></div><aside id="cajon" aria-label="Carrito" data-lenis-prevent inert><button class="link" id="cerrar-cajon" aria-label="Cerrar carrito">✕</button><h2>Tu carrito</h2><div id="cajon-items"></div></aside>');
const cajon=ver=>{document.body.classList.toggle('con-cajon',ver);$('#cajon').inert=!ver};
function pintarCarrito(){const c=leer('carrito').filter(i=>porId(i.id)),u=c.reduce((s,i)=>s+i.n,0);$('#ncar').textContent=u;let t=0;
const filas=c.map((i,k)=>{const p=porId(i.id),pr=Math.round(p.precio*ML[i.ml]);t+=pr*i.n;return `<div class="fila"><img src="${p.imagen}" alt=""><div><a href="producto.html?id=${p.id}">${p.nombre}</a><small>${fmtNombre(i.ml)} • ${dinero(pr)} cada uno</small></div><span class="cant"><button data-k="${k}" data-d="-1" aria-label="Restar">−</button>${i.n}<button data-k="${k}" data-d="1" aria-label="Sumar">+</button></span><strong>${dinero(pr*i.n)}</strong><button class="link" data-k="${k}" data-d="0">Eliminar</button></div>`}).join('');
const vacio='<p>Tu carrito está vacío.</p><a class="btn" href="catalogo.html">Ver el catálogo</a>',res=`<div class="resumen"><p>Unidades: ${u}</p><h2>Subtotal: ${dinero(t)}</h2>`;
$('#cajon h2').textContent=`Tu carrito (${u})`;
$('#cajon-items').innerHTML=c.length?filas+res+'<a class="btn" href="carrito.html">Finalizar compra</a><button class="link" id="seguir">Seguir explorando</button></div>':vacio;
if($('#carrito'))$('#carrito').innerHTML=c.length?filas+res+'<a class="btn primario" href="contacto.html?pedido=1">Finalizar compra</a><p>No se cobra en línea: coordinamos el pago al confirmar tu pedido.</p></div>':vacio}
document.addEventListener('click',e=>{if(e.target.closest('a[aria-label="Carrito"]')){e.preventDefault();cajon(true)}if(e.target.closest('#velo,#cerrar-cajon,#seguir'))cajon(false);if(e.target.closest('[data-add],#comprarp'))setTimeout(()=>cajon(true),50)});
addEventListener('keydown',e=>e.key==='Escape'&&cajon(false));
document.addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a)agregar(+a.dataset.add);
const b=e.target.closest('[data-k]');if(b){const c=leer('carrito').filter(i=>porId(i.id)),k=+b.dataset.k,d=+b.dataset.d;c[k].n=d?Math.min(99,c[k].n+d):0;guardar('carrito',c.filter(i=>i.n>0));pintarCarrito()}
});
addEventListener('storage',pintarCarrito);addEventListener('pageshow',pintarCarrito);pintarCarrito();
