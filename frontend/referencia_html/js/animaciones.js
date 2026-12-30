// Smooth scroll, transiciones de página y secuencias por scroll
const calma=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(window.Lenis&&!calma){window.lenis=new Lenis();if(window.gsap&&window.ScrollTrigger){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}else requestAnimationFrame(function r(t){lenis.raf(t);requestAnimationFrame(r)})}
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||calma||e.defaultPrevented||e.ctrlKey||e.metaKey||a.getAttribute('href').includes('#'))return;e.preventDefault();document.body.classList.add('saliendo');setTimeout(()=>location.href=a.href,300)});
addEventListener('pageshow',()=>document.body.classList.remove('saliendo'));
if(window.gsap&&window.ScrollTrigger){gsap.registerPlugin(ScrollTrigger);const mm=gsap.matchMedia();
const scrub=(obj,desde,hasta,trigger,start='top bottom',end='bottom top')=>gsap.utils.toArray(obj).length&&gsap.fromTo(obj,desde,{...hasta,ease:'none',scrollTrigger:{trigger,start,end,scrub:1}});
mm.add('(prefers-reduced-motion: no-preference)',()=>{
if($('.concs')){scrub('.vial i',{scaleY:0},{scaleY:1,stagger:.15},'.concs','top 85%','center 45%');scrub('.conc',{y:i=>60+i*50},{y:0},'.concs','top bottom','center 50%');
scrub('.familias a',{x:i=>i%2?200:-200},{x:0,stagger:.05},'.familias','top bottom','top 25%');
scrub('#destacados .card',{y:i=>i%2?200:80,rotationY:-25},{y:0,rotationY:0},'#destacados','top bottom','top 30%');scrub('#cinta',{xPercent:0},{xPercent:-45},'.marcas');scrub('.tiras a',{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',stagger:.2},'.tiras','top 90%','center 55%')}
gsap.utils.toArray('.parallax').forEach(el=>scrub(el,{yPercent:-25,rotation:-30},{yPercent:25,rotation:30},el.parentElement))});
mm.add('(min-width:900px) and (prefers-reduced-motion: no-preference)',()=>{if(!$('.olfato'))return;scrub('.frases p',{xPercent:i=>i?-30:30},{xPercent:i=>i?10:-10},'.frases');const o=$('.olfato');o.classList.add('fijo');const pasos=gsap.utils.toArray('.paso');
const t=gsap.timeline({scrollTrigger:{trigger:o,pin:true,start:'top top',end:'+=2200',scrub:1}});
pasos.forEach((s,i)=>{if(i)t.to(pasos[i-1],{opacity:0,scale:1.2}).fromTo(s,{opacity:0,scale:.8},{opacity:1,scale:1},'<');t.fromTo(s.querySelector('.orbe'),{scale:.75,y:40},{scale:1.1,y:0,duration:1})});
const pista=$('#pista'),dist=()=>pista.scrollWidth-innerWidth;
gsap.to(pista,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'.coleccion',pin:true,start:'top top',end:()=>'+='+dist(),scrub:1,invalidateOnRefresh:true}});
return()=>o.classList.remove('fijo')})}
