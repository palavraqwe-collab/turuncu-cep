/* Telefon menüsü ve adım adım teklif formu */
(function(){
  var kok=document.documentElement,sag=document.querySelector('.hsag'),nav=document.querySelector('nav.menu');
  if(sag&&nav){
    nav.id=nav.id||'ana-menu';
    var b=document.createElement('button');b.type='button';b.className='mnu';b.setAttribute('aria-controls',nav.id);sag.appendChild(b);
    var ayar=function(a){kok.classList.toggle('menu-acik',a);b.setAttribute('aria-expanded',a?'true':'false');b.innerHTML=(a?'Kapat':'Menü')+'<i aria-hidden="true"></i>'};
    ayar(false);
    b.addEventListener('click',function(){ayar(!kok.classList.contains('menu-acik'))});
    nav.addEventListener('click',function(e){if(e.target.closest('a'))ayar(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&kok.classList.contains('menu-acik')){ayar(false);b.focus()}});
    window.addEventListener('resize',function(){if(innerWidth>760)ayar(false)});
  }
  var dar=window.matchMedia('(max-width:760px)');
  // telefonda vitrin tek şerittir: kendi kendine akar, dokununca durur, parmakla kaydırılabilir
  var vit=document.getElementById('vit');
  if(vit&&dar.matches){
    var s=vit.querySelectorAll('.serit'),ilk=s[0],tek=[];
    [].forEach.call(s,function(x){tek=tek.concat([].slice.call(x.children,0,x.children.length/2))});
    [].forEach.call(s,function(x){x.textContent=''});if(s[1])s[1].remove();
    tek.forEach(function(x){ilk.appendChild(x)});
    tek.forEach(function(x){var k=x.cloneNode(true);k.setAttribute('aria-hidden','true');ilk.appendChild(k)});
    var boy=function(){return ilk.children[tek.length].offsetLeft-ilk.children[0].offsetLeft},
      yer=0,eski=0,dokun=false,bekle=0,gor=false,calis=false,az=matchMedia('(prefers-reduced-motion:reduce)').matches;
    var kare=function(z){
      if(!gor||document.hidden){calis=false;return}
      var dt=Math.min(50,z-eski);eski=z;
      if(!dokun&&Math.abs(vit.scrollLeft-yer)>3)bekle=z+1200; // parmakla itildi, hızı bitene kadar bekle
      if(dokun||z<bekle)yer=vit.scrollLeft;
      else{yer+=dt*.038;var b=boy();if(b>0&&yer>=b)yer-=b;vit.scrollLeft=yer}
      requestAnimationFrame(kare)};
    var basla=function(){if(!az&&gor&&!calis&&!document.hidden){calis=true;eski=performance.now();yer=vit.scrollLeft;requestAnimationFrame(kare)}};
    var birak=function(){dokun=false;bekle=performance.now()+1800};
    vit.addEventListener('touchstart',function(){dokun=true},{passive:true});
    vit.addEventListener('touchend',birak,{passive:true});vit.addEventListener('touchcancel',birak,{passive:true});
    vit.addEventListener('wheel',birak,{passive:true});
    document.addEventListener('visibilitychange',basla);
    new IntersectionObserver(function(e){gor=e[0].isIntersecting;basla()},{rootMargin:'60px'}).observe(vit);
  }

  var f=document.getElementById('sihir');if(!f||!dar.matches)return;
  var adim=[].slice.call(f.querySelectorAll('.adim')),md=document.getElementById('model'),uy=document.getElementById('uyari'),n=0;
  var soru=['Telefonunuzun markası ne?','Hangi model?','Hafızası kaç GB?','Pil sağlığı nasıl?','Görünümü nasıl?','Nasıl teslim edersiniz?'];
  var ornek={Apple:'Örneğin iPhone 13 Pro',Samsung:'Örneğin Galaxy S23',Xiaomi:'Örneğin Xiaomi 13T',Redmi:'Örneğin Redmi Note 12',Tecno:'Örneğin Spark 20','Diğer':'Marka ve model yazın'};
  if(adim.length!==soru.length)return;
  f.classList.add('sihirli');
  adim.forEach(function(a,i){a.firstElementChild.textContent=soru[i]});
  f.querySelectorAll('.secim button').forEach(function(x){x.setAttribute('aria-pressed','false')});
  md.setAttribute('aria-label',soru[1]);md.setAttribute('enterkeyhint','next');
  var ust=document.createElement('div');ust.className='sh-ust';ust.innerHTML='<span aria-live="polite"></span><b class="sh-cub" aria-hidden="true"><i></i></b>';f.insertBefore(ust,adim[0]);
  var alt=document.createElement('div');alt.className='sh-alt';alt.innerHTML='<button type="button" class="hap hap-cam sh-geri">Geri</button><button type="button" class="hap hap-tur sh-ileri">Devam</button>';
  f.insertBefore(alt,f.querySelector('button[type=submit]'));
  var geri=alt.firstChild,ileri=alt.lastChild;
  function secili(a){return a.querySelector('[aria-pressed="true"]')}
  function goster(k){n=k;uy.textContent='';
    adim.forEach(function(a,i){a.classList.toggle('simdi',i===n)});
    ust.firstChild.textContent=(n+1)+' / '+adim.length;
    ust.querySelector('i').style.transform='scaleX('+(n+1)/adim.length+')';
    geri.hidden=n===0;
    ileri.hidden=n===adim.length-1||(n!==1&&!secili(adim[n]));
    f.classList.toggle('bitti',n===adim.length-1&&!!secili(adim[n]));
    if(n===1)md.focus({preventScroll:true})}
  function devam(){if(n===1&&!md.value.trim()){uy.textContent='Devam etmek için modeli yazın.';md.focus();return}
    if(n<adim.length-1)goster(n+1)}
  geri.addEventListener('click',function(){goster(n-1)});
  ileri.addEventListener('click',devam);
  md.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();devam()}});
  f.addEventListener('click',function(e){var x=e.target.closest('.secim button');if(!x)return;
    if(n===0)md.placeholder=ornek[x.textContent]||ornek['Diğer'];
    if(n===adim.length-1){goster(n);return}
    var k=n;setTimeout(function(){if(n===k)devam()},180)});
  goster(0);
})();
