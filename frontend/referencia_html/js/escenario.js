// Portada: frasco 3D y selector de fragancias
(()=>{const L=[1,2,4,10,11].map(porId),sec=$('#escenario');let act=-1,giro=0,cuerpo,liquido,etiqueta,ren,escena,cam,frasco,matL;
$('#minis-e').innerHTML=L.map((p,i)=>`<button data-i="${i}"><img src="${p.imagen}" alt="">${p.nombre}</button>`).join('');
try{const T=THREE,c=$('#lienzo');ren=new T.WebGLRenderer({antialias:true,alpha:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.7));c.appendChild(ren.domElement);$('#respaldo').hidden=true;
escena=new T.Scene();cam=new T.PerspectiveCamera(32,1,.1,50);cam.position.z=9;frasco=new T.Group();escena.add(frasco,new T.AmbientLight(0xffffff,.55));
[[0xffffff,1,4,5,6],[0xdfe6ee,1.4,-6,2,-3],[0xffffff,.8,6,0,-4]].forEach(l=>{const d=new T.DirectionalLight(l[0],l[1]);d.position.set(l[2],l[3],l[4]);escena.add(d)});
const oro=new T.MeshStandardMaterial({color:0xcfcfcf,metalness:.65,roughness:.25,emissive:0x111111});
matL=new T.MeshPhongMaterial({shininess:90});
const vidrio=new T.MeshPhongMaterial({color:0xffffff,transparent:true,opacity:.18,shininess:200,specular:0xffffff,depthWrite:false});
cuerpo=new T.Mesh(undefined,vidrio);liquido=new T.Mesh(undefined,matL);
const cuello=new T.Mesh(new T.CylinderGeometry(.34,.34,.45,32),oro),tapa=new T.Mesh(new T.CylinderGeometry(.6,.6,.8,8),oro);cuello.position.y=1.65;tapa.position.y=2.25;
const cv=document.createElement('canvas');cv.width=512;cv.height=320;etiqueta={cv,tx:new T.CanvasTexture(cv)};
const me=new T.MeshBasicMaterial({map:etiqueta.tx}),et=new T.Mesh(new T.PlaneGeometry(1.45,.9),me),et2=et.clone();et.position.set(0,-.2,.56);et2.position.set(0,-.2,-.56);et2.rotation.y=Math.PI;
frasco.add(liquido,cuerpo,cuello,tapa,et,et2);const base=new T.Mesh(new T.BoxGeometry(3.8,1.6,2),new T.MeshStandardMaterial({color:0x4a4a4a,roughness:1}));base.position.y=-2.66;base.rotation.y=.3;escena.add(base);
const medir=()=>{const w=c.clientWidth,h=c.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.position.z=w<h?11:9;cam.updateProjectionMatrix()};medir();addEventListener('resize',medir);
let visible=true;new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(sec);
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
(function bucle(t){requestAnimationFrame(bucle);if(!visible)return;frasco.rotation.y=giro+(quieto?0:Math.sin(t/1600)*.35||0);frasco.position.y=-.25+(quieto?0:Math.sin(t/900)*.07||0);ren.render(escena,cam)})(0)}catch(e){console.warn(e);ren=null}
function forma(r,w,h,prof){const s=new THREE.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
const g=new THREE.ExtrudeGeometry(s,{depth:prof,bevelThickness:.14,bevelSize:.1,bevelSegments:4,curveSegments:16});g.translate(0,0,-prof/2);return g}
function mostrar(i){if(i===act)return;act=i;const p=L[i];
sec.style.setProperty('--tono',p.color);$('#respaldo').src=p.imagen;
$('#e-marca').textContent=p.marca+', '+p.conc+', 100 ml';$('#e-nombre').textContent=p.nombre;$('#e-desc').textContent=p.descripcion;
$('#e-s').textContent=p.salida;$('#e-c').textContent=p.corazon;$('#e-f').textContent=p.fondo;$('#e-add').textContent='Agregar por '+dinero(p.precio);$('#e-add').dataset.add=p.id;$('#e-link').href='producto.html?id='+p.id;
document.querySelectorAll('#minis-e button').forEach((b,k)=>b.classList.toggle('activo',k===i));
if(ren){const r=[.25,.9,.08,.55,.4][i],w=[2.3,2.2,2,1.9,2.4][i];[cuerpo,liquido].forEach(m=>m.geometry&&m.geometry.dispose());cuerpo.geometry=forma(r,w,2.8,.75);liquido.geometry=forma(r*.8,w-.3,2.2,.5);liquido.position.y=-.2;matL.color.set(p.color);
const x=etiqueta.cv.getContext('2d');x.fillStyle='#0b0806';x.fillRect(0,0,512,320);x.strokeStyle=x.fillStyle='#e6e6e6';x.lineWidth=5;x.strokeRect(14,14,484,292);x.textAlign='center';x.font='52px Georgia';x.fillText(p.nombre,256,160,450);x.font='28px Georgia';x.fillText(p.marca.toUpperCase(),256,240,440);etiqueta.tx.needsUpdate=true}
if(window.gsap)gsap.fromTo('.ficha-e>*,.notas-e>*',{y:30,opacity:0},{y:0,opacity:1,stagger:.04,duration:.6,overwrite:true})}
mostrar(0);let st;
$('#minis-e').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(st){const y=st.start+(st.end-st.start)*(i+.5)/L.length;window.lenis?lenis.scrollTo(y):scrollTo({top:y,behavior:'smooth'})}else mostrar(i)};
if(window.gsap&&window.ScrollTrigger){gsap.registerPlugin(ScrollTrigger);gsap.matchMedia().add('(min-width:900px) and (prefers-reduced-motion:no-preference)',()=>{
st=ScrollTrigger.create({trigger:sec,pin:true,start:()=>'top '+$('#cabecera').offsetHeight,end:'+=3500',scrub:true,onUpdate:s=>{const v=s.progress*L.length;mostrar(Math.min(L.length-1,Math.floor(v)));giro=v*Math.PI*2;gsap.set('#lienzo',{scale:1+.18*Math.sin((v%1)*Math.PI),x:Math.sin(s.progress*Math.PI*2)*60});gsap.set('.gigante',{xPercent:15-(v%1)*30})}});return()=>st=null})}})();
