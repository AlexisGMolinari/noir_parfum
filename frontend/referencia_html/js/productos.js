// Catálogo centralizado y elementos comunes
const PRODUCTOS=[
["Ámbar Imperial","Noir Parfum",180,"Unisex","Oriental","Bergamota, Azafrán","Rosa, Canela","Ámbar, Vainilla","Cálido y envolvente, para la noche."],
["Rouge Velours","Atelier Lys",210,"Femenino","Floral","Frambuesa, Pimienta rosa","Rosa, Peonía","Pachulí, Almizcle","Una rosa oscura con textura de terciopelo."],
["Or Solaire","Noir Parfum",150,"Femenino","Cítrica","Limón, Mandarina","Azahar, Jazmín","Cedro, Almizcle","Luz de media tarde en un frasco."],
["Forêt Secrète","Casa Verenne",195,"Masculino","Amaderada","Enebro, Cardamomo","Ciprés, Salvia","Vetiver, Musgo","Bosque húmedo después de la lluvia."],
["Cuir Nomade","Casa Verenne",240,"Masculino","Cuero","Azafrán, Pimienta","Cuero, Iris","Oud, Ámbar","Cuero curtido y humo suave."],
["Ivoire","Atelier Lys",130,"Femenino","Floral","Pera, Bergamota","Gardenia, Iris","Sándalo, Almizcle","Limpio, sereno y luminoso."],
["Nuit Violette","Orsay & Fils",175,"Unisex","Oriental","Ciruela, Cardamomo","Violeta, Heliotropo","Benjuí, Vainilla","Violetas profundas sobre resinas dulces."],
["Tabac Doré","Orsay & Fils",260,"Masculino","Amaderada","Coñac, Canela","Tabaco, Miel","Tonka, Cedro","La sobremesa de un salón antiguo."],
["Rose Impériale","Atelier Lys",220,"Femenino","Floral","Lichi, Limón","Rosa de Damasco, Geranio","Cachemira, Ámbar","Un ramo generoso y elegante."],
["Azur Profond","Casa Verenne",120,"Masculino","Acuática","Pomelo, Sal marina","Lavanda, Romero","Ambroxan, Cedro","Frescura mineral de costa."],
["Oud Héritage","Noir Parfum",320,"Unisex","Amaderada","Azafrán, Nuez moscada","Oud, Rosa","Cuero, Sándalo","Nuestra composición más intensa."],
["Miel d'Or","Orsay & Fils",90,"Unisex","Gourmand","Naranja, Jengibre","Miel, Flor de tilo","Vainilla, Tonka","Dulzor dorado, sin exceso."]
].map((d,i)=>({id:i+1,nombre:d[0],marca:d[1],precio:d[2],genero:d[3],familia:d[4],salida:d[5],corazon:d[6],fondo:d[7],descripcion:d[8],imagen:`img/perfumes/p${i+1}.webp`}));
PRODUCTOS.forEach((p,i)=>{p.color='#c8872e #7a1f2b #d9b56a #1f4a46 #b4632f #e2c48d #3b2a63 #8a6a1f #a8485c #2c5378 #5b3a1e #c9a227'.split(' ')[i];p.conc=[11,5].includes(p.id)?'Extrait de parfum':[3,10].includes(p.id)?'Eau de toilette':'Eau de parfum'});
const LINEAS=['Privé','Atelier','Botanique','Héritage'];
PRODUCTOS.forEach((p,i)=>p.marca='Noir '+LINEAS[[0,1,2,2,3,1,0,3,1,2,3,0][i]]);
PRODUCTOS.forEach((p,i)=>p.perfil={Especiado:[9,8,6,7,9,5,8,9,7,5,10,6][i],Dulzor:[8,7,5,2,4,4,9,7,6,2,5,10][i],Proyección:[9,8,6,7,9,5,8,9,7,6,10,5][i]});
const ML={100:1,101:.82,10:.16,5:.09,2:.045,50:.8,30:.6};
const FMT=[100,101,10,5,2];
const fmtNombre=f=>({100:'Frasco sellado 100 ml',101:'Tester box 100 ml',10:'Decant 10 ml',5:'Decant 5 ml',2:'Decant 2 ml'})[f]||f+' ml';
const fmtTipo=f=>f==100?'Frasco sellado':f==101?'Tester box':'Decant '+f+' ml';
PRODUCTOS.forEach((p,i)=>{p.precio*=1000;p.origen=['Árabe','Diseñador','Nicho'][i%3];p.formatos=FMT.filter(f=>f===101?i%2===0:f===2?i%3!==1:true)});
const $=s=>document.querySelector(s);
const dinero=n=>'$'+Math.round(n).toLocaleString('es-AR')+' ARS';
const porId=id=>PRODUCTOS.find(p=>p.id===+id);
const leer=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch(e){return[]}};
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){aviso('El navegador no permite guardar datos')}};
function aviso(t){let a=$('.aviso')||document.body.appendChild(Object.assign(document.createElement('div'),{className:'aviso'}));a.setAttribute('role','status');a.textContent=t;a.classList.add('ver');clearTimeout(a.t);a.t=setTimeout(()=>a.classList.remove('ver'),2000)}
const trazos={buscar:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',favorito:'<path d="M12 20S3.5 14.8 3.5 8.9C3.5 6.2 5.6 4.5 7.9 4.5c1.8 0 3.3 1 4.1 2.6.8-1.6 2.3-2.6 4.1-2.6 2.3 0 4.4 1.7 4.4 4.4C20.500 14.8 12 20 12 20z"/>',bolsa:'<path d="M5 8h14l-1 12.5H6zM9 10V6.5a3 3 0 0 1 6 0V10"/>',menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',cerrar:'<path d="M5 5l14 14M19 5L5 19"/>',flecha:'<path d="M4 12h16M14 6l6 6-6 6"/>'};
const icono=n=>`<svg class="ico ico-${n}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${trazos[n]}</svg>`;
const tarjeta=p=>`<article class="card"><a class="foto" href="producto.html?id=${p.id}"><img src="${p.imagen}" alt="${p.nombre}"></a><div class="info"><span class="chip">${p.origen} • ${p.conc}</span><button class="fav" data-fav="${p.id}" aria-label="Favorito">${icono('favorito')}</button><h3><a href="producto.html?id=${p.id}">${p.nombre}</a></h3><small>${[p.salida.split(', ')[0],...p.fondo.split(', ')].join(' • ')}</small><ul><li>100 ml — <b>${dinero(p.precio)}</b></li><li>Decant 5 ml — <b>${dinero(p.precio*ML[5])}</b></li></ul><button class="btn" data-add="${p.id}">Agregar al carrito</button>${$('#modal')?`<button class="link" data-ver="${p.id}">Vista rápida</button>`:`<a class="link" href="producto.html?id=${p.id}">Ver ficha</a>`}</div></article>`;
const LOGO='<img class="marca-img" src="img/logo.webp" alt="Noir Parfum">';
$('#cabecera').innerHTML=`<a class="logo" href="index.html">${LOGO}</a><button id="menu" aria-label="Abrir menú" aria-expanded="false">${icono('menu')}${icono('cerrar')}</button><nav>${[['index.html','Inicio'],['catalogo.html?origen=Nicho','Nicho'],['catalogo.html?origen=Diseñador','Diseñador'],['catalogo.html?origen=Árabe','Árabe'],['catalogo.html?formato=Decant','Decants'],['catalogo.html?formato=Decant 2 ml','Sets de muestras'],['nosotros.html','Nosotros','solo-menu'],['contacto.html','Contacto','solo-menu']].map(l=>`<a href="${l[0]}" data-l="${l[2]||''}">${l[1]}</a>`).join('')}</nav><form class="busca" action="catalogo.html" role="search">${icono('buscar')}<input id="q" name="q" type="search" placeholder="Buscar fragancia…" aria-label="Buscar"></form><div class="iconos"><a href="catalogo.html?buscar=1" aria-label="Buscar">${icono('buscar')}</a><a href="catalogo.html?fav=1" aria-label="Favoritos">${icono('favorito')}<b id="nfav">0</b></a><a href="carrito.html" aria-label="Carrito">${icono('bolsa')}<b id="ncar">0</b></a></div>`;
$('#pie').innerHTML=`<div class="pie"><div><p class="logo">${LOGO}</p><p>Perfumería de autor. Presencia que permanece.</p></div><div><h3>Explorar</h3><a href="catalogo.html">Catálogo</a><a href="nosotros.html">La casa</a><a href="contacto.html">Contacto</a></div><div><h3>Atención</h3><a href="mailto:hola@noirparfum.example">hola@noirparfum.example</a><span>Lunes a viernes, 9 a 18 h</span><a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/" target="_blank" rel="noopener">Facebook</a></div><form id="news"><label for="mail">Recibe las novedades</label><div><input id="mail" type="email" required placeholder="Tu correo"><button>Suscribirme</button></div></form></div><p class="legal"><a href="legal.html">Privacidad y condiciones</a> <span>© 2026 NOIR PARFUM. Prototipo con productos, precios y datos ficticios.</span></p>`;
$('#news').onsubmit=e=>{e.preventDefault();guardar('suscriptores',[...leer('suscriptores'),$('#mail').value]);e.target.reset();aviso('Suscripción simulada guardada')};
document.querySelectorAll('nav a').forEach(a=>{if(a.getAttribute('href')===(location.pathname.split('/').pop()||'index.html')+decodeURIComponent(location.search))a.className='actual'});
const menu=abrir=>{$('#cabecera').classList.toggle('abierto',abrir);$('#menu').setAttribute('aria-expanded',abrir);$('#menu').setAttribute('aria-label',abrir?'Cerrar menú':'Abrir menú')};
$('#menu').onclick=()=>menu(!$('#cabecera').classList.contains('abierto'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#cabecera').classList.contains('abierto')){menu(false);$('#menu').focus()}});
if($('#form'))$('#form').onsubmit=e=>{e.preventDefault();const m=leer('mensajes');m.push(Object.fromEntries(new FormData(e.target)));guardar('mensajes',m);e.target.reset();$('#ok').textContent='Mensaje registrado en este navegador. Es una demostración: no se envía a ningún servidor.'};
if($('#form')&&location.search.includes('pedido'))addEventListener('load',()=>{const c=leer('carrito').filter(i=>porId(i.id));if(c.length)$('#form').mensaje.value='Quiero consultar este pedido:\n'+c.map(i=>`${i.n} x ${porId(i.id).nombre}, ${fmtNombre(i.ml)}`).join('\n')});
