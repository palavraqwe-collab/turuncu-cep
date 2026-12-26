/* Kaydırma sahnesi, tozlu/temiz sürgüsü ve WhatsApp mesajı */
(function(){
'use strict';
var B=window.Bakim3D,azHareket=matchMedia('(prefers-reduced-motion:reduce)').matches,yum=B?B.yum:null,kis=B?B.kis:null,
  kucuk=matchMedia('(max-width:860px)').matches||(navigator.deviceMemory&&navigator.deviceMemory<4);
function karis(a,b,t){return a+(b-a)*t}
function kamera(l,x){var i=Math.min(l.length-2,Math.floor(x)),t=yum(0,1,x-i),a=l[i],b=l[i+1];return{a:karis(a.a,b.a,t),e:karis(a.e,b.e,t),d:karis(a.d,b.d,t),h:[0,1,2].map(function(k){return karis(a.h[k],b.h[k],t)})}}

function sahne(el){
  var cv=el.querySelector('canvas'),adlar=[].slice.call(el.querySelectorAll('.bk-ad')),sec=[].slice.call(el.querySelectorAll('.bk-sec button')),
    olc=el.querySelector('.bk-olc i'),isiY=el.querySelector('[data-isi]'),fanY=el.querySelector('[data-fan]'),ip=el.querySelector('.bk-ip'),
    ad=el.dataset.model,tel=ad==='telefon',r=B&&B.kur(cv,{model:ad,az:kucuk});
  if(!r)el.classList.add('bk-glyok');
  if(!r||azHareket)el.classList.add('bk-duz');
  var p=0,hp=0,aci=.3,son=0,gor=false,calis=false,fx=0,fy=0,mx=0,my=0,yavas=0,say=0,gecis=0,sonMod='';
  /* çizim için boş alan: yazı, düğme ve gösterge her ekranda ölçülür, model bu alana sığdırılır */
  var alan=null;
  function olc_(){var w=cv.clientWidth,h=cv.clientHeight,dik=w<=h,B=14,g=el.querySelector('.bk-gos'),gu=g.offsetTop-B;
    alan={dik:dik,w:w,h:h};
    if(azHareket){alan={w:w,h:h,sol:w*.04,sag:w*.96,alt:h*.95,ust:[h*.05]};return}
    alan.alt=gu;
    if(dik){alan.sol=B;alan.sag=w-B;alan.ust=adlar.map(function(a){return a.offsetTop+a.offsetHeight+B})}
    else{var s=0;adlar.forEach(function(a){[].forEach.call(a.children,function(c){var q=document.createRange();q.selectNodeContents(c);s=Math.max(s,q.getBoundingClientRect().right)})});alan.sol=s+B*2;alan.sag=w-B*2;alan.ust=[76]}}
  function ustSinir(){var u=alan.ust,t=u[0],i;for(i=1;i<u.length;i++){var b=+adlar[i].dataset.b,s=+adlar[i-1].dataset.s;t=u[i]<u[i-1]?karis(t,u[i],yum(s,s+.12,p)):karis(t,u[i],yum(b-.13,b-.005,p))}return t}
  function sigdir(d){if(!alan)olc_();var A=alan,x0=A.sol/A.w*2-1,x1=A.sag/A.w*2-1,y1=1-ustSinir()/A.h*2,y0=1-A.alt/A.h*2,i,s,u=1.3;
    d.yan=!!A.dik;d.kay=[0,0];d.bos=azHareket?null:A.dik?[-9,y1+.02]:[x0-.02,9];
    for(i=0;i<5;i++){d.uzak=u;s=r.sinir(d);u=Math.max(.92,u*Math.max((s[1]-s[0])/(x1-x0),(s[3]-s[2])/(y1-y0)))}
    d.uzak=u*1.012;s=r.sinir(d);d.kay=[(x0+x1-s[0]-s[1])/2,(y0+y1-s[2]-s[3])/2]}
  function durum(t){
    var ac=yum(.13,.36,p),toz=1-yum(.40,.66,p),isi=1-yum(.62,.88,p),hiz=yum(.60,.84,p),v=r.veri();
    var k=kamera(v.kam,kis(p<.14?0:p<.38?(p-.14)/.24:p<.62?1+(p-.38)/.24:2+(p-.62)/.30,0,3));
    var d={kam:k,aci:0,ac:ac,toz:toz,isi:isi,hiz:hiz,s:t,hava:yum(.72,.92,p),ucus:kis((p-.38)/.32,0,1),zerre:.35+.65*yum(.2,.45,p)*(1-yum(.7,.95,p))};
    if(tel){d.ac=yum(.13,.34,p)*(1-yum(.67,.88,p));d.tam=yum(.43,.62,p);d.toz=0;d.isi=1-yum(.45,.7,p);d.hava=0;d.ucus=0;d.zerre=.5*d.ac;d.parlak=.8+.25*yum(.8,.95,p);d.kirik=p>.6?1:.82+.18*Math.sin(t*9)*Math.sin(t*3.1)*Math.sin(t*1.3)}
    if(azHareket){d.kam=v.kam[3];d.zerre=0}
    sigdir(d);d.aci=aci;
    k.a+=fx*.05+Math.sin(t*.35)*.022+gecis*1.1;k.e+=fy*.02;k.d*=1+gecis*.25;return d}
  function yazilar(){adlar.forEach(function(a){var b=+a.dataset.b,s=+a.dataset.s,g=.035,o=Math.min(b<=0?1:yum(b,b+g,p),s>=1?1:1-yum(s-g,s,p));
      a.style.opacity=o.toFixed(3);a.style.visibility=o>.01?'visible':'hidden';var dik=getComputedStyle(a).textAlign==='center',kd=(1-o)*(!dik&&p<(b+s)/2?22:-22);a.style.transform='translateY('+(dik?kd+'px':'calc(-54% + '+kd+'px)')+')'})}
  function gosterge(d){if(!olc)return;if(ip&&tel)ip.style.opacity=p>.05?0:1;
    if(tel){var pl=Math.round(9+91*yum(.46,.92,p)),e=d.tam<.02?'Ekran kırık':d.tam<.98?'Ekran değişiyor':'Ekran yeni';olc.style.width=pl+'%';if(e+pl!==sonMod){sonMod=e+pl;fanY.textContent=e;isiY.textContent='Batarya %'+pl}return}
olc.style.left=(8+d.isi*86).toFixed(1)+'%';
    var a=d.isi>.7?'Çok sıcak':d.isi>.3?'Isı düşüyor':'Serin',f=d.hiz>.75?'Fan rahat dönüyor':d.toz<.98&&d.hiz<.1?'Toz çıkıyor':d.hiz>=.1?'Fan hızlanıyor':'Fan zorlanıyor',m=a+f;
    if(m!==sonMod){sonMod=m;isiY.textContent=a;fanY.textContent=f}
    if(ip)ip.style.opacity=p>.05?0:1}
  function oku(){var q=el.getBoundingClientRect(),m=q.height-innerHeight;hp=m>0?kis(-q.top/m,0,1):0}
  function kare(z){if(!gor||document.hidden){calis=false;return}
    var dt=Math.min(.05,(z-son)/1000||.016);
    if(son&&z-son<200){yavas=yavas*.94+(z-son)*.06;if(++say>50&&yavas>27){r.kucult();say=0;yavas=16}}
    son=z;p+=(hp-p)*Math.min(1,dt*9);if(Math.abs(hp-p)<.0004)p=hp;
    fx+=(mx-fx)*dt*4;fy+=(my-fy)*dt*4;gecis*=Math.exp(-dt*5);
    var d=durum(z/1000);aci=(aci+dt*(d.hiz*15+(1-d.hiz)*(.55+.5*Math.sin(z/260))*(1-yum(.3,.5,p)*.6)))%(Math.PI*2);d.aci=aci;
    r.ciz(d);yazilar();gosterge(d);requestAnimationFrame(kare)}
  function basla(){if(!calis&&gor&&!document.hidden){calis=true;son=0;requestAnimationFrame(kare)}}
  function sabitCiz(){r.boyut();alan=null;p=.9;r.ciz(durum(2))}
  sec.forEach(function(b){b.addEventListener('click',function(){if(b.dataset.m===ad)return;ad=b.dataset.m;sec.forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    el.querySelectorAll('[data-konsol]').forEach(function(x){x.textContent=x.dataset[ad]});
    el.querySelectorAll('a[data-wk]').forEach(function(x){x.href=ad==='kasa'?x.dataset.wp:x.dataset.wk});
    alan=null;if(r){r.model(ad);gecis=1;if(azHareket)sabitCiz()}})});
  if(!r)return;
  r.boyut();
  if(azHareket){sabitCiz();addEventListener('resize',sabitCiz);return}
  oku();p=hp;yazilar();
  addEventListener('scroll',oku,{passive:true});addEventListener('resize',function(){r.boyut();alan=null;oku()});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){alan=null});
  if(matchMedia('(hover:hover)').matches)el.addEventListener('pointermove',function(e){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1});
  document.addEventListener('visibilitychange',basla);
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();gor=false;el.classList.add('bk-glyok','bk-duz')});
  new IntersectionObserver(function(e){gor=e[0].isIntersecting;if(gor){r.boyut();oku();basla()}},{rootMargin:'80px'}).observe(el);
}

function kiyas(bol){
  var k=bol.querySelector('.bk-kiyas'),cv=k.querySelector('canvas'),g=k.querySelector('input'),r=null,x=.5,hx=.5,gor=false,calis=false,aci=.3,son=0,elle=false,bas=0;
  function kur(){r=B&&B.kur(cv,{model:k.dataset.model,az:kucuk});if(!r){bol.classList.add('bk-glyok');return false}r.boyut();return true}
  var tel=/^telefon/.test(k.dataset.model);
  function ciz(t){var v=r.veri(),w=cv.clientWidth,h=cv.clientHeight,as=w/h,q=v.kiyas;k.style.setProperty('--x',(x*100).toFixed(2)+'%');
    r.ciz({kam:{a:q.a+(x-.5)*.22,e:q.e,d:q.d,h:q.h},kay:[0,0],uzak:tel?Math.max(.62,1.02/as):Math.max(k.dataset.model==='kasa'?.70:.68,(k.dataset.model==='kasa'?.84:.86)/as),ac:tel?0:1,kapaksiz:!tel,toz:tel?0:1,bol:x,isi:.5*x,s:t,aci:aci,hava:0,ucus:0,zerre:0})}
  function kare(z){if(!gor||document.hidden){calis=false;return}var dt=Math.min(.05,(z-son)/1000||.016);son=z;
    if(!elle){bas+=dt;hx=.5+Math.sin(bas*.9)*.27*Math.exp(-bas*.16)}
    x+=(hx-x)*Math.min(1,dt*(elle?18:6));aci=(aci+dt*9)%(2*Math.PI);ciz(z/1000);requestAnimationFrame(kare)}
  g.addEventListener('input',function(){elle=true;hx=g.value/1000;if(azHareket&&r){x=hx;ciz(2)}});
  new IntersectionObserver(function(e){gor=e[0].isIntersecting;if(!gor)return;if(!r&&!kur()){this.disconnect();return}r.boyut();if(azHareket)ciz(2);else if(!calis){calis=true;son=0;requestAnimationFrame(kare)}},{rootMargin:'120px'}).observe(k);
  document.addEventListener('visibilitychange',function(){if(gor&&r&&!azHareket&&!calis&&!document.hidden){calis=true;son=0;requestAnimationFrame(kare)}});
  addEventListener('resize',function(){if(r){r.boyut();if(azHareket)ciz(2)}});
}

function form(f){
  f.querySelectorAll('.secim').forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    if(g.dataset.cok){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')}
    else g.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})})});
  f.addEventListener('submit',function(e){e.preventDefault();
    var m='Merhaba, '+f.dataset.konu+' için fiyat almak istiyorum.';
    f.querySelectorAll('.secim').forEach(function(g){var s=[].map.call(g.querySelectorAll('[aria-pressed="true"]'),function(x){return x.textContent});m+='\n'+g.dataset.ad+': '+(s.join(', ')||'-')});
    f.querySelectorAll('input,textarea').forEach(function(i){var v=i.value.trim();if(v)m+='\n'+i.dataset.ad+': '+v});
    window.open('https://wa.me/905443405959?text='+encodeURIComponent(m),'_blank','noopener')})}

document.querySelectorAll('.bk-sahne').forEach(sahne);
document.querySelectorAll('.bk-kiyas-b').forEach(kiyas);
document.querySelectorAll('.bk-form form').forEach(form);
})();
