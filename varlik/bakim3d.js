/* Turuncu İletişim: PC ve konsol bakım sahnesi. Kütüphanesiz WebGL2; bütün modeller burada kodla çizilir. */
(function(){
'use strict';
var PI=Math.PI;
/* ---------- matris ---------- */
function mul(a,b){var o=new Float32Array(16),i,j;for(i=0;i<4;i++)for(j=0;j<4;j++)o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o}
function T(x,y,z){return new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1])}
function RX(a){var c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1])}
function RY(a){var c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1])}
function RZ(a){var c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1])}
var I=T(0,0,0);
function M(){var m=arguments[0],i;for(i=1;i<arguments.length;i++)m=mul(m,arguments[i]);return m}
function nrm(v){var l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]}
function crs(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function dt(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function look(e,c,u){var z=nrm([e[0]-c[0],e[1]-c[1],e[2]-c[2]]),x=nrm(crs(u,z)),y=crs(z,x);
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,e),-dt(y,e),-dt(z,e),1])}
function persp(f,a,n,r){var t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0])}
function ortho(s,n,f){return new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])}
function kis(x,a,b){return x<a?a:x>b?b:x}
function yum(a,b,x){x=kis((x-a)/(b-a),0,1);return x*x*(3-2*x)}

/* ---------- geometri ---------- */
function normalle(m){var n=new Float32Array(m.p.length),i,a,b,c,p=m.p;
  for(i=0;i<m.i.length;i+=3){a=m.i[i]*3;b=m.i[i+1]*3;c=m.i[i+2]*3;
    var k=crs([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]]);
    [a,b,c].forEach(function(q){n[q]+=k[0];n[q+1]+=k[1];n[q+2]+=k[2]})}
  for(i=0;i<n.length;i+=3){var l=nrm([n[i],n[i+1],n[i+2]]);n[i]=l[0];n[i+1]=l[1];n[i+2]=l[2]}
  m.n=n;return m}
function izgara(m,U,V,kapali){var b=m.p.length/3-(U*V),u,v;
  for(v=0;v<V-1;v++)for(u=0;u<(kapali?U:U-1);u++){var a=b+v*U+u,c=b+v*U+(u+1)%U,d=a+U,e=c+U;m.i.push(a,c,d,c,e,d)}}
/* yuvarlak köşeli kutu */
function rkutu(w,h,d,r,s){s=s||3;var H=[w/2,h/2,d/2],m={p:[],n:[],i:[]},f,eks=[[0,1,2],[1,2,0],[2,0,1]];
  function kor(k){var o=[],q;for(q=s;q>=0;q--)o.push(-(H[k]-r)-r*Math.tan(PI/4*q/s));for(q=0;q<=s;q++)o.push(H[k]-r+r*Math.tan(PI/4*q/s));return o}
  for(f=0;f<6;f++){var e=eks[f%3],sg=f<3?1:-1,A=kor(e[0]),B=kor(e[1]);
    B.forEach(function(bv){A.forEach(function(av){var q=[0,0,0];q[e[0]]=av;q[e[1]]=bv;q[e[2]]=sg*H[e[2]];
      var ic=q.map(function(x,k){return kis(x,-H[k]+r,H[k]-r)}),n=nrm([q[0]-ic[0],q[1]-ic[1],q[2]-ic[2]]);
      m.p.push(ic[0]+n[0]*r,ic[1]+n[1]*r,ic[2]+n[2]*r);m.n.push(n[0],n[1],n[2])})});
    izgara(m,A.length,B.length)}
  return m}
/* yuvarlatılmış dikdörtgen çevresi */
function cevre(w,d,R,n,ara){var o=[],k,q,c=[[w/2-R,d/2-R,0],[-w/2+R,d/2-R,1],[-w/2+R,-d/2+R,2],[w/2-R,-d/2+R,3]];n=n||7;ara=ara||1;
  for(k=0;k<4;k++){for(q=0;q<=n;q++){var a=(k+q/n)*PI/2;o.push([c[k][0]+R*Math.cos(a),c[k][1]+R*Math.sin(a),Math.cos(a),Math.sin(a)])}
    var s=o[o.length-1],t=c[(k+1)%4],a2=(k+1)*PI/2,e=[t[0]+R*Math.cos(a2),t[1]+R*Math.sin(a2)];
    for(q=1;q<ara;q++)o.push([s[0]+(e[0]-s[0])*q/ara,s[1]+(e[1]-s[1])*q/ara,s[2],s[3]])}
  return o}
/* levha: çevreyi kalınlıkla doldurur, pahlı kenar; egri(x,z) yükseklik ekler */
function levha(c,h,b,K,egri){var pr=[],k,m={p:[],i:[]};K=K||1;
  for(k=0;k<=K;k++)pr.push([b*1.5,-h/2,k/K]);
  for(k=0;k<=4;k++)pr.push([b*(1-Math.sin(PI/8*k)),-h/2+b*(1-Math.cos(PI/8*k)),1]);
  for(k=0;k<=4;k++)pr.push([b*(1-Math.cos(PI/8*k)),h/2-b*(1-Math.sin(PI/8*k)),1]);
  for(k=K;k>=0;k--)pr.push([b*1.5,h/2,k/K]);
  pr.forEach(function(q){c.forEach(function(o){var x=(o[0]-o[2]*q[0])*q[2],z=(o[1]-o[3]*q[0])*q[2];m.p.push(x,q[1]+(egri?egri(x,z):0),z)})});
  izgara(m,c.length,pr.length,true);return normalle(m)}
function donel(pr,s){var m={p:[],i:[]};pr.forEach(function(q){for(var k=0;k<s;k++){var a=k/s*2*PI;m.p.push(q[0]*Math.cos(a),q[1],q[0]*Math.sin(a))}});izgara(m,s,pr.length,true);return normalle(m)}
/* keskin kenarlı döner profil */
function silindir(r,h,s,b){b=b||.012;return donel([[0,-h/2],[r-b,-h/2],[r-b,-h/2],[r,-h/2+b],[r,-h/2+b],[r,h/2-b],[r,h/2-b],[r-b,h/2],[r-b,h/2],[0,h/2]],s||32)}
function halka(r,k,s){var p=[],q;for(q=0;q<=10;q++){var a=q/10*2*PI;p.push([r+k*Math.cos(a),k*Math.sin(a)])}return donel(p,s||56)}
function kanatlar(n,r0,r1,sup,kiris,yuk){var m={p:[],i:[]},b,u,v,U=9,V=5;
  for(b=0;b<n;b++){for(v=0;v<V;v++)for(u=0;u<U;u++){var t=u/(U-1),c=v/(V-1)-.5,r=r0+(r1-r0)*t,a=b/n*2*PI+sup*Math.pow(t,1.25)+c*kiris*(1-.25*t);
      m.p.push(r*Math.cos(a),-c*yuk*(1-.22*t)+.18*yuk*(c*c-.12),r*Math.sin(a))}
    izgara(m,U,V)}
  return normalle(m)}
/* kare çerçeve, yuvarlak delik */
function cerceve(b,r,h){var S=64,m={p:[],i:[]},k;
  function kare(a){var c=Math.cos(a),s=Math.sin(a),q=Math.pow(Math.pow(Math.abs(c),12)+Math.pow(Math.abs(s),12),-1/12)*b/2;return[c*q,s*q]}
  [[1,-h/2],[1,h/2],[1,h/2],[0,h/2],[0,h/2],[0,-h/2],[0,-h/2],[1,-h/2]].forEach(function(q){for(k=0;k<S;k++){var a=k/S*2*PI,p=q[0]?kare(a):[r*Math.cos(a),r*Math.sin(a)];m.p.push(p[0],q[1],p[1])}});
  izgara(m,S,8,true);return normalle(m)}
function boru(n,r,S){var m={p:[],i:[]},N=22,k,q;S=S||10;
  function bz(t){var a=n.slice();while(a.length>1){var o=[];for(var i=0;i<a.length-1;i++)o.push([a[i][0]+(a[i+1][0]-a[i][0])*t,a[i][1]+(a[i+1][1]-a[i][1])*t,a[i][2]+(a[i+1][2]-a[i][2])*t]);a=o}return a[0]}
  for(k=0;k<=N;k++){var t=k/N,p=bz(t),e=bz(Math.min(1,t+.01)),g=bz(Math.max(0,t-.01)),d=nrm([e[0]-g[0],e[1]-g[1],e[2]-g[2]]),x=nrm(crs(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),y=crs(d,x);
    for(q=0;q<S;q++){var a=q/S*2*PI,c=Math.cos(a)*r,s=Math.sin(a)*r;m.p.push(p[0]+x[0]*c+y[0]*s,p[1]+x[1]*c+y[1]*s,p[2]+x[2]*c+y[2]*s)}}
  izgara(m,S,N+1,true);return normalle(m)}
function kat(l){var o={p:[],n:[],i:[]};l.forEach(function(e){var g=e[0],m=e[1]||I,b=o.p.length/3,i;
  for(i=0;i<g.p.length;i+=3){var x=g.p[i],y=g.p[i+1],z=g.p[i+2],a=g.n[i],c=g.n[i+1],d=g.n[i+2];
    o.p.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]);
    o.n.push(m[0]*a+m[4]*c+m[8]*d,m[1]*a+m[5]*c+m[9]*d,m[2]*a+m[6]*c+m[10]*d)}
  for(i=0;i<g.i.length;i++)o.i.push(g.i[i]+b)});return o}

/* ---------- malzeme: renk, pürüz, metal, toz payı ---------- */
var BEYAZ={c:[.50,.495,.485],r:.3,m:0,t:.36},SIYAH={c:[.022,.022,.025],r:.32,m:0,t:.5},ICK={c:[.032,.032,.036],r:.55,m:.1,t:1,ic:1},
  KANAT={c:[.045,.045,.05],r:.38,m:0,t:1.15,ic:1},CELIK={c:[.62,.63,.66],r:.3,m:1,t:1,ic:1},PETEK={c:[.60,.61,.64],r:.34,m:1,t:1.1,ic:1,s:1},
  BAKIR={c:[.86,.42,.22],r:.24,m:1,t:.9,ic:1,s:.6},PCB={c:[.018,.026,.028],r:.42,m:.1,t:1,ic:1},CIP={c:[.03,.03,.033],r:.3,m:.2,t:1,ic:1},
  ALTIN={c:[.9,.62,.25],r:.3,m:1,t:.8,ic:1},ISIK={c:[.1,.04,.01],r:.4,m:0,t:.35,ic:1,e:[1.15,.095,0]},TURUNCU={c:[.9,.12,.004],r:.35,m:0,t:.8,ic:1},
  GOVDE={c:[.038,.038,.042],r:.4,m:.35,t:.5},CAM={c:[.02,.02,.022],r:.05,m:0,t:.66,a:.08};

/* oyun kolu: genel bir çizim, belirli bir marka modeli değil */
function oyunKolu(L){
  var y=[[0,-.36],[.34,-.41],[.62,-.38],[.79,-.14],[.88,.2],[.90,.52],[.79,.68],[.63,.6],[.47,.31],[.22,.2],[0,.2]],a=y.concat(y.slice(1,-1).reverse().map(function(p){return[-p[0],p[1]]})),n=a.length,o=[],k,q;
  for(k=0;k<n;k++)for(q=0;q<6;q++){var A=a[(k+n-1)%n],B=a[k],C=a[(k+1)%n],D=a[(k+2)%n],t=q/6,f=function(i){return .5*(2*B[i]+(C[i]-A[i])*t+(2*A[i]-5*B[i]+4*C[i]-D[i])*t*t+(3*B[i]-A[i]-3*C[i]+D[i])*t*t*t)};o.push([f(0),f(1)])}
  o=o.map(function(p,i){var g=o[(i+o.length-1)%o.length],s=o[(i+1)%o.length],dx=s[0]-g[0],dz=s[1]-g[1],l=Math.hypot(dx,dz);return[p[0],p[1],dz/l,-dx/l]});
  var R=M(T(1.28,-.30,1.93),RY(-.42),RX(.10)),eg=function(x,z){return -.10*Math.max(0,z)-.05*x*x},g;
  function at(x,z,h){return M(R,T(x,eg(x,z)+h,z))}
  L.push({kol:1,g:levha(o,.24,.11,6,eg),mt:BEYAZ,m:R});
  L.push({kol:1,g:levha(cevre(.62,.36,.07,5,3).map(function(p){return[p[0],p[1]-.17,p[2],p[3]]}),.05,.02,4,function(x,z){return eg(x,z)+.112}),mt:SIYAH,m:R});
  g=[];[-.27,.27].forEach(function(x){g.push([silindir(.125,.03,32),at(x,.12,.12)],[silindir(.05,.1,20),at(x,.12,.16)],[donel([[0,.03],[.06,.028],[.085,.04],[.10,.03],[.10,.0],[.04,-.02]],32),at(x,.12,.21)])});
  g.push([rkutu(.2,.04,.065,.018),at(-.53,-.12,.125)],[rkutu(.065,.04,.2,.018),at(-.53,-.12,.125)]);L.push({kol:1,g:kat(g),mt:SIYAH});
  g=[];[[0,.085],[0,-.085],[.085,0],[-.085,0]].forEach(function(p){g.push([silindir(.036,.05,20,.012),at(.53+p[0],-.12+p[1],.122)])});L.push({kol:1,g:kat(g),mt:TURUNCU});
  L.push({kol:1,g:kat([[rkutu(.5,.012,.014,.005,1),at(0,.022,.135)]]),mt:ISIK})}

/* ---------- KONSOL (yatay; kapak +y yönünde kalkar) ---------- */
function konsol(){
  var W=3.9,D=2.5,L=[],k,q,c1=cevre(W,D,.52,9,9);
  function kubbe(x,z){return -.055*Math.pow(x/1.95,2)-.075*Math.pow(z/1.25,2)+.03*Math.sin(x*1.1+.4)}
  L.push({g:levha(c1,.085,.036,9,function(x,z){return -kubbe(x,z)*1.1}),mt:BEYAZ,m:T(0,-.40,0)});
  /* siyah gövde teknesi */
  var gov=[],bw=3.62,bd=2.22;
  gov.push([levha(cevre(bw,bd,.42),.1,.03,1),T(0,-.27,0)]);
  /* duvar: içi boş halka */
  (function(){var o=cevre(bw,bd,.42,9),m={p:[],i:[]};[[0,-.3],[0,.20],[0,.20],[.03,.23],[.03,.23],[.09,.23],[.09,.23],[.09,-.25]].forEach(function(p){o.forEach(function(s){m.p.push(s[0]-s[2]*p[0],p[1],s[1]-s[3]*p[0])})});izgara(m,o.length,8,true);gov.push([normalle(m)])})();
  L.push({g:kat(gov),mt:SIYAH});
  /* ön ışık şeridi + havalandırma */
  L.push({g:kat([[rkutu(2.3,.018,.02,.008),T(-.1,.155,1.112)]]),mt:ISIK});
  var iz=[];for(k=0;k<46;k++)iz.push([rkutu(.022,.17,.03,.008,1),T(-1.25+k*.055,.0,1.108)]);
  L.push({g:kat(iz),mt:{c:[.10,.10,.11],r:.4,m:.3,t:.9}});
  L.push({g:kat([[rkutu(.12,.05,.03,.02),T(1.32,.02,1.11)],[rkutu(.12,.05,.03,.02),T(1.52,.02,1.095)]]),mt:CIP});
  /* iç zemin + fan yuvası */
  L.push({g:kat([[levha(cevre(3.42,2.02,.34),.04,.012,1),T(0,-.19,0)],[donel([[.80,-.17],[.80,.10],[.80,.10],[.77,.13],[.77,.13],[.73,.13],[.73,.13],[.70,.10],[.70,.10],[.70,-.17]],64),T(-.92,0,.06)]]),mt:ICK});
  L.push({g:halka(.755,.012,72),mt:ISIK,m:T(-.92,.135,.06)});
  /* fan */
  L.push({g:kat([[kanatlar(17,.2,.655,.62,.30,.19)],[halka(.655,.016,64),T(0,.045,0)]]),mt:KANAT,don:[-.92,.0,.06],eks:'y',hiz:1});
  L.push({g:kat([[donel([[0,.10],[.13,.098],[.19,.07],[.215,.03],[.215,-.1]],40)]]),mt:{c:[.07,.07,.075],r:.25,m:.2,t:.9,ic:1},m:T(-.92,.02,.06)});
  L.push({g:halka(.1,.007,40),mt:TURUNCU,m:T(-.92,.12,.06)});
  /* soğutucu petek */
  var pet=[];for(k=0;k<34;k++)pet.push([rkutu(.014,.25,1.05,.005,1),T(.12+k*.041,-.02,-.36)]);
  L.push({g:kat(pet),mt:PETEK});
  var bk=[];[-.62,-.36,-.10].forEach(function(z,i){bk.push([boru([[-.05,.10,z+.1],[.25,.135,z],[.8,.135,z],[1.3,.135,z],[1.62,.12,z+.02],[1.64,-.08,z+.05]],.034,12)])});
  L.push({g:kat(bk),mt:BAKIR});
  /* güç bloğu, SSD, küçük parçalar */
  L.push({g:kat([[levha(cevre(1.02,.62,.08),.24,.025,1),T(.62,-.05,.62)]]),mt:{c:[.075,.075,.08],r:.36,m:.4,t:1,ic:1}});
  var cz=[];for(k=0;k<7;k++)cz.push([rkutu(.7,.012,.022,.005,1),T(.62,.073,.42+k*.065)]);L.push({g:kat(cz),mt:SIYAH});
  L.push({g:kat([[levha(cevre(.34,.86,.05),.05,.015,1),T(1.42,.0,.55)]]),mt:CELIK});
  L.push({g:kat([[rkutu(.2,.012,.5,.005,1),T(1.42,.03,.55)]]),mt:CIP});
  var vd=[];[[-1.62,-.78],[-1.62,.82],[-.2,-.86],[-.2,.86],[1.58,-.86],[1.6,.9]].forEach(function(p){vd.push([silindir(.045,.05,20),T(p[0],-.14,p[1])],[silindir(.02,.01,6,.002),T(p[0],-.11,p[1])])});L.push({g:kat(vd),mt:CELIK});
  L.push({g:kat([[boru([[.1,-.1,.75],[-.05,.12,.85],[-.2,.0,.9],[-.5,-.1,.92]],.018,8)],[boru([[.1,-.1,.68],[-.03,.10,.78],[-.2,.0,.84],[-.5,-.1,.86]],.018,8)]]),mt:TURUNCU});
  /* kapaktaki parlak şerit */
  L.push({g:levha(cevre(.62,2.44,.05,5,9),.03,.012,8,function(x,z){return kubbe(x+.62,z)+.036}),mt:{c:[.012,.012,.014],r:.12,m:0,t:.45},f:function(d){return mul(kap(d),T(.62,0,0))}});
  L.push({g:levha(cevre(.022,2.40,.01,3,9),.03,.004,8,function(x,z){return kubbe(x+.27,z)+.04}),mt:ISIK,f:function(d){return mul(kap(d),T(.27,0,0))}});
  oyunKolu(L);
  /* kapak */
  function kap(d){var a=d.ac;return M(T(0,.34+.46*yum(0,.45,a)-.30*yum(.5,1,a),-1.18-.35*a),RX(-1.28*yum(.12,1,a)),T(0,0,1.18))}
  L.push({g:levha(c1,.085,.036,9,kubbe),mt:BEYAZ,f:kap});
  L.push({g:kat([[levha(cevre(3.5,2.1,.4,9,9),.03,.01,9,kubbe),T(0,-.058,0)]]),mt:{c:[.06,.06,.065],r:.6,m:0,t:1.1},f:kap});
  return{L:L,isik:nrm([-.42,.95,.42]),bosluk:[0,1,0,.24],kav:1.5,sicak:[.75,.35,-.3],zemin:-.47,golge:[1.95,1.25],
    toz:[[-1.7,-.05,-1],[1.7,.2,1]],yon:[.35,1.15,.7],on:'x',fan:[-.92,.15,.06],hava:0,
    kam:[{a:.50,e:.40,d:10.4,h:[.1,-.1,.35]},{a:.32,e:.66,d:12.4,h:[.1,.34,.3]},{a:.06,e:.80,d:11.6,h:[.1,.24,.3]},{a:-.28,e:.66,d:12.4,h:[.1,.34,.3]}],kiyas:{a:.0,e:.98,d:10.6,h:[0,-.10,.08],ac:-1}}}

/* ---------- KASA (dikey; cam kapak +z yönünde, arka kenardan menteşeli) ---------- */
function kasa(){
  var L=[],k,X=1.75,Y=1.8,Z=.82,g=[];
  /* iskelet */
  g.push([levha(cevre(3.5,1.64,.12),.09,.03,1),T(0,Y,0)],[levha(cevre(3.5,1.64,.12),.09,.03,1),T(0,-Y,0)],[rkutu(3.4,3.56,.06,.02),T(0,0,-Z+.02)],[rkutu(.06,3.56,1.6,.02),T(-X+.03,0,0)]);
  [[X-.05,Z-.05],[X-.05,-Z+.05],[-X+.05,Z-.05]].forEach(function(p){g.push([rkutu(.09,3.56,.09,.03),T(p[0],0,p[1])])});
  [-1.1,1.1].forEach(function(x){g.push([rkutu(.5,.09,1.3,.03),T(x,-Y-.08,0)])});
  L.push({g:kat(g),mt:GOVDE});
  /* ön panel lamelleri */
  g=[];for(k=0;k<13;k++)g.push([rkutu(.07,3.5,.030,.013,2),T(X+.05,0,-.72+k*.12)]);L.push({g:kat(g),mt:GOVDE});
  /* üst ızgara */
  g=[];for(k=0;k<26;k++)g.push([rkutu(.05,.012,1.1,.005,1),T(-1.2+k*.095,Y+.052,0)]);L.push({g:kat(g),mt:SIYAH});
  L.push({g:kat([[silindir(.05,.02,24),T(1.52,Y+.055,.55)]]),mt:ISIK});
  /* iç duvar + güç kutusu örtüsü */
  L.push({g:kat([[rkutu(3.3,3.4,.02,.008,1),T(0,0,-Z+.07)],[levha(cevre(3.3,1.45,.05),.58,.03,1),T(-.03,-1.45,-.02)]]),mt:ICK});
  g=[];for(k=0;k<7;k++)g.push([rkutu(.028,.32,.02,.008,1),M(T(.55+k*.1,-1.45,.71),RZ(-.35))]);L.push({g:kat(g),mt:SIYAH});
  L.push({g:rkutu(.62,.02,.012,.005,1),mt:ISIK,m:T(-.95,-1.45,.712)});
  /* anakart */
  L.push({g:kat([[rkutu(2.1,2.45,.03,.01,1),T(-.52,.42,-.70)]]),mt:PCB});
  g=[];[[-1.42,1.0,.2,1.1,.17],[-.62,1.50,.95,.17,.14],[-.35,-.18,.75,.14,.06],[.22,-.45,.42,.42,.05],[-1.0,-.62,.9,.05,.05]].forEach(function(p){g.push([rkutu(p[2],p[3],p[4],.025),T(p[0],p[1],-.68+p[4]/2)])});L.push({g:kat(g),mt:{c:[.13,.13,.14],r:.32,m:.7,t:1,ic:1}});
  g=[];for(k=0;k<22;k++)g.push([rkutu(.05,.05,.05,.012,1),T(-1.22+(k%11)*.105,k<11?1.35:.12,-.66)]);for(k=0;k<6;k++)g.push([silindir(.035,.09,14),M(T(.38,.05+k*.0-.09*k,-.64),RX(PI/2))]);L.push({g:kat(g),mt:CIP});
  /* RAM */
  g=[];for(k=0;k<4;k++)g.push([rkutu(.055,.98,.3,.014),T(.04+k*.105,.78,-.53)]);L.push({g:kat(g),mt:{c:[.09,.09,.1],r:.28,m:.6,t:1,ic:1}});
  g=[];for(k=0;k<4;k++)g.push([rkutu(.03,.94,.03,.012),T(.04+k*.105,.78,-.375)]);L.push({g:kat(g),mt:ISIK});
  /* işlemci soğutucu: petek + fan */
  g=[];for(k=0;k<21;k++)g.push([rkutu(1.0,.012,.42,.004,1),T(-.72,.30+k*.049,-.38)]);L.push({g:kat(g),mt:PETEK});
  g=[];[-.36,-.12,.12,.36].forEach(function(q){g.push([boru([[-.72+q,.22,-.62],[-.72+q,.18,-.36],[-.72+q,.5,-.33],[-.72+q,1.38,-.36]],.03,10)])});L.push({g:kat(g),mt:BAKIR});
  var dz=RX(PI/2);
  function fan(x,y,z,b,kw,yn,n){ /* yn: 'z' cama, 'x' öne bakar */
    var R=yn==='z'?M(T(x,y,z),dz):M(T(x,y,z),RZ(-PI/2)),r=b/2-.045;
    L.push({g:cerceve(b,r,kw),mt:KANAT,m:R});
    L.push({g:halka(r+.004,.014,56),mt:ISIK,m:M(R,T(0,kw/2,0))});
    L.push({g:kat([[kanatlar(n||9,b*.13,r-.02,.55,.52,kw*.72)],[silindir(b*.14,kw*.75,32)]]),mt:{c:[.085,.085,.092],r:.34,m:0,t:1.15,ic:1},R:R,hiz:1});
    L.push({g:kat([[halka(b*.085,.006,32)],[silindir(b*.03,.01,16),T(0,-.003,0)]]),mt:TURUNCU,m:M(R,T(0,kw*.385,0))})}
  fan(-.72,.80,-.09,1.06,.16,'z',9);
  /* ekran kartı (dik takılı) */
  L.push({g:kat([[levha(cevre(2.45,.92,.12),.26,.035,1),M(T(-.33,-.60,-.10),dz)]]),mt:{c:[.10,.10,.108],r:.3,m:.55,t:1,ic:1}});
  L.push({g:kat([[rkutu(2.3,.03,.02,.008),T(-.33,-.17,.035)],[rkutu(.3,.05,.02,.01,1),T(.68,-1.0,.035)]]),mt:ISIK});
  g=[];for(k=0;k<30;k++)g.push([rkutu(.014,.8,.16,.005,1),T(-1.42+k*.075,-.60,-.20)]);L.push({g:kat(g),mt:PETEK});
  fan(-1.09,-.62,.05,.74,.07,'z',11);fan(-.33,-.62,.05,.74,.07,'z',11);fan(.43,-.62,.05,.74,.07,'z',11);
  /* ön ve arka fanlar */
  [-1.0+.12,.18,1.24].forEach(function(y){fan(X-.16,y,-.02,1.02,.18,'x',9)});
  fan(-X+.16,1.05,-.05,.94,.16,'x',9);
  /* kablolar */
  g=[];for(k=0;k<5;k++)g.push([boru([[.86,-1.15,-.1-k*.055],[1.05,-.7,.1-k*.05],[.95,-.45,.0-k*.05],[.78,-.50,-.06-k*.03]],.022,8)]);L.push({g:kat(g),mt:{c:[.035,.035,.038],r:.7,m:0,t:1,ic:1}});
  g=[];for(k=0;k<4;k++)g.push([boru([[1.0,.1-k*.06,-.72],[.86,.2-k*.06,-.3],[.7,.15-k*.06,-.45],[.56,.12-k*.06,-.62]],.022,8)]);L.push({g:kat(g),mt:TURUNCU});
  /* cam kapak */
  function kap(d){var a=yum(0,.4,d.ac),b=yum(.3,1,d.ac);return d.yan?T(-7*b*b,0,Z+.02+.22*a):M(T(0,6*b*b,Z+.02+.75*a),RX(.34*a*(1-b*.4)))}
  L.push({g:kat([[rkutu(.05,3.5,.05,.02),T(-X+.05,0,0)],[rkutu(3.46,.05,.035,.015),T(0,1.74,0)],[rkutu(3.46,.05,.035,.015),T(0,-1.74,0)],[rkutu(.05,3.5,.035,.015),T(X-.05,0,0)],[silindir(.05,.05,20),M(T(X-.14,0,.02),dz)]]),mt:GOVDE,f:kap});
  L.push({g:rkutu(3.4,3.44,.022,.008,1),mt:CAM,f:kap,cam:1});
  return{L:L,isik:nrm([-.12,.46,.88]),bosluk:[0,0,1,.8],kav:.62,sicak:[-.5,.5,.5],zemin:-1.94,golge:[1.75,.85],
    toz:[[-1.5,-1.1,-.6],[1.5,1.6,.3]],yon:[.55,.25,1.3],on:'x',fan:[0,0,0],hava:1,
    kam:[{a:.62,e:.16,d:13.6,h:[0,-.05,0]},{a:.40,e:.13,d:13.0,h:[0,0,0]},{a:.24,e:.10,d:12.0,h:[0,0,0]},{a:.56,e:.15,d:13.0,h:[0,0,0]}],kiyas:{a:.30,e:.09,d:12.8,h:[.05,-.06,0],ac:-1}}}

/* ---------- TELEFON (dik; ekran +z yönünde kalkar). Genel bir çizim, belirli bir marka modeli değil ---------- */
function telefon(yatik){
  function m0(o,e){var q={},k;for(k in o)q[k]=o[k];for(k in e||{})q[k]=e[k];q.t=0;return q}
  var L=[],dz=RX(PI/2),W=1.92,H=3.96,g,k,on=yatik?RZ(PI/2):I;
  function lv(w,h,R,t,b,x,y,z){return[levha(cevre(w,h,R),t,b,1),M(T(x,y,z),dz)]}
  function kay(s,b){return function(d){return mul(on,T(0,0,s*yum(b||0,1,d.ac)))}}
  function ekle(l,f){l.f=f;L.push(l)}
  var MET=m0(CELIK,{c:[.80,.27,.06],m:.85,r:.3,ic:0}),SY=m0(SIYAH,{ic:1}),PL=m0(ICK,{c:[.05,.05,.056],m:.5,r:.42}),IS=m0(ISIK),CE=m0(CELIK),CP=m0(CIP),BK=m0(BAKIR,{s:0}),KRT=m0(PCB,{c:[.012,.05,.055]});
  /* çerçeve */
  (function(){var o=cevre(W,H,.33,10),m={p:[],i:[]};[[.02,-.12],[0,-.10],[0,-.10],[0,.10],[0,.10],[.02,.12],[.02,.12],[.06,.12],[.06,.12],[.06,-.12],[.06,-.12],[.02,-.12]].forEach(function(p){o.forEach(function(s){m.p.push(s[0]-s[2]*p[0],p[1],s[1]-s[3]*p[0])})});izgara(m,o.length,12,true);
    ekle({g:kat([[normalle(m),dz],[rkutu(.03,.34,.08,.012),T(W/2+.008,.62,0)],[rkutu(.03,.22,.08,.012),T(-W/2-.008,.95,0)],[rkutu(.03,.22,.08,.012),T(-W/2-.008,.62,0)]]),mt:MET},kay(0))})();
  ekle({g:kat([lv(1.80,3.84,.28,.03,.01,0,0,-.075)]),mt:PL},kay(0));
  /* arka kapak + kamera çıkıntısı */
  ekle({g:kat([lv(1.88,3.92,.31,.035,.014,0,0,-.135)]),mt:m0(BEYAZ,{c:[.30,.075,.014],r:.3})},kay(-.85,.1));
  ekle({g:kat([lv(.86,.92,.2,.07,.025,-.44,1.40,-.17)]),mt:m0(SIYAH,{r:.2})},kay(-.85,.1));
  /* anakart */
  g=[lv(.62,2.36,.05,.03,.008,.56,.56,-.03),lv(1.7,.36,.05,.03,.008,0,-1.62,-.03)];ekle({g:kat(g),mt:KRT},kay(.42,.1));
  g=[[.46,1.36,.40,.46],[.66,.80,.34,.42],[.46,.30,.36,.36],[.66,-.18,.34,.40]].map(function(p){return lv(p[2],p[3],.04,.06,.014,p[0],p[1],.01)});ekle({g:kat(g),mt:CE},kay(.42,.1));
  g=[];for(k=0;k<16;k++)g.push([rkutu(.05,.07,.04,.01,1),T(.34+(k%4)*.13,1.68-Math.floor(k/4)*.545,.0)]);for(k=0;k<6;k++)g.push([rkutu(.09,.06,.04,.01,1),T(-.6+k*.24,-1.52,.0)]);ekle({g:kat(g),mt:CP},kay(.42,.1));
  /* şarj soketi, hoparlör */
  ekle({g:kat([[rkutu(.36,.20,.09,.035),T(0,-1.82,.01)]]),mt:CE},kay(.42,.1));
  ekle({g:kat([lv(.58,.30,.07,.12,.02,-.50,-1.62,.035)]),mt:SY},kay(.42,.1));
  ekle({g:kat([lv(.50,.28,.05,.11,.02,.54,-1.62,.03)]),mt:m0(CELIK,{c:[.40,.40,.43]})},kay(.42,.1));
  /* kamera birimi */
  g=[lv(.74,.80,.14,.09,.02,-.44,1.40,.0)];ekle({g:kat(g),mt:SY},kay(.80,.06));
  /* mercekler arkaya bakar; içeriden metal sırtları ve bağlantı kabloları görünür */
  g=[[-.62,1.59],[-.62,1.21],[-.27,1.40]].map(function(p){return lv(.31,.31,.05,.07,.014,p[0],p[1],.06)});ekle({g:kat(g),mt:CE},kay(.80,.06));
  g=[];[[-.62,1.59],[-.62,1.21],[-.27,1.40]].forEach(function(p){g.push([rkutu(.17,.05,.012,.004,1),T(p[0],p[1]-.05,.10)],[rkutu(.05,.05,.012,.004,1),T(p[0]+.06,p[1]+.07,.10)])});g.push([rkutu(.09,.34,.012,.004,1),T(-.27,1.12,.05)],[rkutu(.26,.09,.03,.01,1),T(-.19,.97,.05)]);ekle({g:kat(g),mt:BK},kay(.80,.06));
  /* batarya: eskisi şişkin */
  function pil(d){var z=1.12*yum(0,1,d.ac),s=1+(1-(d.tam||0))*1.5*yum(0,.5,d.ac),S=new Float32Array([1,0,0,0,0,1,0,0,0,0,s,0,0,0,0,1]);return M(on,T(-.37,-.24,z),S)}
  ekle({g:kat([[levha(cevre(1.0,2.28,.07,7,8),.12,.05,8,function(x,z){return .035*(1-x*x*4)*(1-z*z/1.4)}),dz]]),mt:m0(SIYAH,{c:[.055,.055,.062],r:.34,m:.15,ic:1})},pil);
  ekle({g:kat([[rkutu(.72,.018,.01,.004,1),T(0,.72,.095)],[rkutu(.44,.018,.01,.004,1),T(-.14,.62,.098)],[rkutu(.56,.018,.01,.004,1),T(-.08,.52,.10)]]),mt:m0(CELIK,{m:0,c:[.55,.55,.58]})},pil);
  ekle({g:kat([[rkutu(.26,.40,.012,.005,1),T(.0,-1.02,.065)],[rkutu(.72,.05,.012,.005,1),T(0,-.55,.098)]]),mt:IS},pil);
  /* esnek kablolar */
  ekle({g:kat([[rkutu(.12,1.05,.012,.004,1),T(.17,-1.05,.05)],[rkutu(.34,.10,.014,.004,1),T(.30,-.58,.05)],[rkutu(.10,.44,.012,.004,1),T(.12,1.30,.03)]]),mt:BK},kay(.42,.1));
  g=[];[[.80,1.68],[.80,-.52],[.32,-.50],[-.80,-1.80],[.80,-1.80],[.30,1.70]].forEach(function(p){g.push([silindir(.035,.05,16),M(T(p[0],p[1],.0),dz)])});ekle({g:kat(g),mt:CE},kay(.42,.1));
  /* ekran */
  ekle({g:kat([lv(1.80,3.84,.27,.03,.01,0,0,.095)]),mt:m0(CELIK,{c:[.16,.16,.17],ic:0})},kay(2.5));
  ekle({g:levha(cevre(1.86,3.90,.30,10),.035,.014,1),mt:m0(CAM,{a:1,c:[.004,.004,.005],r:.07}),ek:1},function(d){return M(on,T(0,0,.122+2.5*yum(0,1,d.ac)),dz)});
  return{L:L,tel:1,yatik:yatik,isik:nrm([-.35,.5,.85]),bosluk:[0,0,1,.3],kav:.35,sicak:[-.3,-.2,1.4],zemin:yatik?-1.12:-2.08,golge:yatik?[1.95,.25]:[.95,.25],
    toz:[[-.9,-1.6,0],[.9,1.6,1.6]],yon:[.3,.4,1],on:'x',fan:[0,0,0],hava:0,
    kam:[{a:.50,e:.06,d:12,h:[0,0,.1]},{a:.98,e:.17,d:13,h:[0,0,.7]},{a:.93,e:.13,d:13,h:[0,0,.7]},{a:-.36,e:.05,d:12,h:[0,0,0]}],kiyas:{a:.0,e:.03,d:10.2,h:[0,0,0],ac:0}}}
/* ekran görüntüsü: sol yarı kırık, sağ yarı yeni */
function ekranCiz(N,yatik){
  var c=document.createElement('canvas'),x,w=N/2,h=N,sd=11,i,j;c.width=c.height=N;x=c.getContext('2d');
  function rs(){sd=(sd*16807)%2147483647;return sd/2147483647}
  function duvar(ox,k){x.save();x.beginPath();x.rect(ox,0,w,h);x.clip();x.fillStyle='#000';x.fillRect(ox,0,w,h);
    var b=w*.032;x.beginPath();x.roundRect(ox+b,b,w-2*b,h-2*b,w*.135);x.clip();
    var g=x.createLinearGradient(ox,0,ox+w*.5,h);g.addColorStop(0,'#1a0500');g.addColorStop(.5,'#5e1a00');g.addColorStop(1,'#140300');x.fillStyle=g;x.fillRect(ox,0,w,h);
    [[1.05,.98,.95,'#ff7a12','#c23a00'],[-.05,.86,.62,'#ffa24a','#e85a00'],[.72,1.12,.62,'#ffd3a1','#ff6b00']].forEach(function(q){var r=q[2]*w,cx=ox+q[0]*w,cy=q[1]*h,e=x.createRadialGradient(cx-r*.35,cy-r*.6,r*.05,cx,cy,r);e.addColorStop(0,q[3]);e.addColorStop(1,q[4]);x.shadowColor='rgba(20,4,0,.75)';x.shadowBlur=w*.12;x.fillStyle=e;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.shadowBlur=0});
    x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.save();
    if(yatik){x.translate(ox+w*.5,h*.5);x.rotate(Math.PI/2);x.font='700 '+w*.36+'px "Inter Tight",Arial,sans-serif';x.fillText('12:30',0,-w*.02);}
    else{x.font='700 '+w*.31+'px "Inter Tight",Arial,sans-serif';x.fillText('12:30',ox+w*.5,h*.20);x.font='600 '+w*.058+'px "Inter Tight",Arial,sans-serif';x.fillText('Cumartesi',ox+w*.5,h*.115)}
    x.restore();x.fillStyle='#000';x.beginPath();x.arc(ox+w*.5,h*.043,w*.032,0,7);x.fill();
    if(k){ /* bozuk panel */
      x.fillStyle='rgba(0,0,0,.42)';x.fillRect(ox,0,w,h);
      for(i=0;i<9;i++){var lx=ox+w*(.60+.26*rs());x.fillStyle=['rgba(80,255,150,.85)','rgba(255,70,200,.8)','rgba(240,240,255,.8)'][i%3];x.fillRect(lx,0,w*(.002+.006*rs()),h)}
      x.fillStyle='#000';x.filter='blur('+w*.012+'px)';x.beginPath();for(i=0;i<=40;i++){var a=i/40*6.283,r=w*(.20+.055*Math.sin(a*3+1)+.035*Math.sin(a*7)+.02*rs());x.lineTo(ox+w*.80+Math.cos(a)*r,h*.215+Math.sin(a)*r*1.25)}x.fill();x.filter='none'}
    x.restore();
    if(k){ /* çatlaklar */
      x.save();x.beginPath();x.rect(ox,0,w,h);x.clip();var cx=ox+w*.76,cy=h*.225,R=19,yol=[];x.lineCap='round';
      for(i=0;i<R;i++){var an=i/R*6.283+(rs()-.5)*.22,p=[[cx,cy]],u=w*(.55+rs()*1.7),r2=0,px=cx,py=cy;while(r2<u){var ad=w*(.05+.07*rs());r2+=ad;an+=(rs()-.5)*.24;px+=Math.cos(an)*ad;py+=Math.sin(an)*ad;p.push([px,py])}yol.push(p)}
      function cz(p,g,al){x.lineWidth=g*2.6;x.strokeStyle='rgba(0,0,0,'+al*.7+')';x.beginPath();p.forEach(function(q){x.lineTo(q[0]+g,q[1]+g)});x.stroke();x.lineWidth=g;x.strokeStyle='rgba(255,255,255,'+al+')';x.beginPath();p.forEach(function(q){x.lineTo(q[0],q[1])});x.stroke()}
      yol.forEach(function(p){cz(p,w*(.0022+.003*rs()),.62+.36*rs());if(p.length>6){var q=p[4],an=Math.atan2(p[5][1]-q[1],p[5][0]-q[0])+(rs()>.5?.6:-.6),b=[q],px=q[0],py=q[1];for(j=0;j<4;j++){px+=Math.cos(an)*w*.075;py+=Math.sin(an)*w*.075;an+=(rs()-.5)*.4;b.push([px,py])}cz(b,w*.0018,.55)}});
      [1,2,3,5].forEach(function(k2){for(i=0;i<R;i++){if(rs()>(k2<3?.93:.62))continue;var a=yol[i][Math.min(k2,yol[i].length-1)],b=yol[(i+1)%R][Math.min(k2,yol[(i+1)%R].length-1)];cz([a,[(a[0]+b[0])/2+(cx-(a[0]+b[0])/2)*.10,(a[1]+b[1])/2+(cy-(a[1]+b[1])/2)*.10],b],w*.0021,.7)}});
      var pg=x.createRadialGradient(cx,cy,0,cx,cy,w*.09);pg.addColorStop(0,'rgba(255,255,255,.95)');pg.addColorStop(.25,'rgba(255,255,255,.45)');pg.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=pg;x.fillRect(ox,0,w,h);x.restore()}}
  duvar(0,1);duvar(w,0);return c}

/* ---------- shader ---------- */
var GUR='float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float gr(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}';
var VS='#version 300 es\nlayout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 uM,uVP,uLS;out vec3 vP,vN,vO;out vec4 vS;void main(){vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*n;vO=p;vS=uLS*vec4(w.xyz+normalize(vN)*.014,1.);gl_Position=uVP*w;}';
var FS='#version 300 es\nprecision highp float;precision highp sampler2DShadow;in vec3 vP,vN,vO;in vec4 vS;out vec4 o;uniform vec3 uGoz,uL,uC,uE,uHP;uniform vec4 uMt,uBs;uniform float uKav,uToz,uBol,uS,uIsi,uAc,uIc,uSk;uniform sampler2DShadow uG;uniform sampler2D uEt;uniform vec4 uEk;'+GUR+
'vec3 cev(vec3 r,float ro){vec3 c=mix(vec3(.012,.011,.012),vec3(.085,.085,.095),smoothstep(-.3,1.,r.y));float w=mix(.04,.6,ro);'+
'vec3 a=normalize(vec3(-.35,.85,.45)),x=normalize(cross(vec3(0,0,1),a)),y=cross(a,x);float s=smoothstep(.62+w,.62-w,abs(dot(r,x)))*smoothstep(.20+w,.20-w,abs(dot(r,y)))*smoothstep(0.,.25,dot(r,a));c+=vec3(1.,.97,.93)*s*mix(2.6,.9,ro);'+
'vec3 b=normalize(vec3(.95,.12,-.15));float t=smoothstep(.16+w,.16-w,abs(r.x*b.z-r.z*b.x))*smoothstep(-.35-w,.1,r.y)*smoothstep(.9+w,.5,r.y)*smoothstep(0.,.3,dot(r,b));c+=vec3(1.,.36,.05)*t*mix(2.4,.8,ro);'+
'float u=smoothstep(.10+w,.10-w,abs(r.x+.86))*smoothstep(-.2,.3,r.y);c+=vec3(.75,.82,1.)*u*mix(.8,.25,ro);return c;}'+
'float golge(){vec3 q=vS.xyz/vS.w*.5+.5;if(q.z>1.)return 1.;float s=0.,z=q.z-.0052;const float e=1.6/1024.;s+=texture(uG,vec3(q.xy+vec2(-.94,-.4)*e,z));s+=texture(uG,vec3(q.xy+vec2(.95,-.77)*e,z));s+=texture(uG,vec3(q.xy+vec2(-.1,.93)*e,z));s+=texture(uG,vec3(q.xy+vec2(.35,.29)*e,z));s+=texture(uG,vec3(q.xy+vec2(-1.6,1.1)*e,z));s+=texture(uG,vec3(q.xy+vec2(1.7,1.3)*e,z));return s/6.;}'+
'void main(){vec3 V=normalize(uGoz-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 c=uC;float ro=uMt.x,me=uMt.y,al=uMt.z;'+
'float d=uBol>=0.?step(gl_FragCoord.x,uBol):smoothstep(0.,.45,uToz*1.55-.5-clamp(vP.x,-2.,2.)*.2);float k=0.;'+
'if(d>.001){float n=gr(vO*3.1)*.5+gr(vO*9.)*.3+gr(vO*31.)*.2;float ince=gr(vO*85.);float up=dot(N,uBs.xyz)*.5+.5;float q=n*.62+up*.42+ince*.12;k=smoothstep(1.10-.5*uMt.w,1.44-.5*uMt.w,q+d*.2)*d*min(uMt.w*1.2,.96);'+
'vec3 tz=mix(vec3(.10,.085,.07),vec3(.36,.32,.27),smoothstep(.2,.9,n*.65+ince*.45));c=mix(c,tz,k);ro=mix(ro,.97,k);me*=1.-k;N=normalize(N+k*.75*(vec3(gr(vO*46.),gr(vO*46.+7.),gr(vO*46.+13.))-.5));}'+
'float ao=1.,g=golge();if(uIc>.5){float dp=uBs.w-dot(vP,uBs.xyz);ao=mix(.2,1.,exp(-max(dp,0.)*uKav*1.6));ao*=mix(.12,1.,uAc);}'+
'float nv=max(dot(N,V),.02),nl=max(dot(N,uL),0.);vec3 H=normalize(uL+V);float a2=ro*ro;a2*=a2;float nh=max(dot(N,H),0.),dd=nh*nh*(a2-1.)+1.;vec3 F0=mix(vec3(.045),c,me);vec3 di=c*(1.-me);'+
'vec3 sp=F0*min(a2/(3.14*dd*dd),14.)*.25/max(nl*.6+nv*.4,.12);vec3 r=(di*.95+sp)*nl*g*vec3(1.55,1.5,1.44);'+
'vec3 L2=normalize(vec3(.85,.28,-.45));float n2=max(dot(N,L2)*.8+.2,0.);r+=(di*.9+F0*.5)*n2*vec3(1.,.34,.05)*.75*mix(1.,.35,uIc);'+
'r+=di*mix(vec3(.045,.036,.034),vec3(.20,.205,.22),N.y*.5+.5)*ao;'+
'vec3 fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);r+=cev(reflect(-V,N),ro)*fr*ao*mix(.55,1.,g);'+
'float hot=uIsi;if(uBol>=0.)hot=step(gl_FragCoord.x,uBol)*.8;vec3 hv=uHP-vP;float hl=dot(hv,hv);if(uIc>.5){vec3 hc=mix(vec3(.55,.62,.72)*.55,vec3(1.7,.32,.05),hot);r+=(di+F0*.4)*hc*(max(dot(N,normalize(hv)),0.)*.7+.3)/(.5+hl*1.3)*uAc;}'+
'r+=uSk*hot*vec3(.85,.12,.012)*(.45+.35*sin(uS*1.7+vP.x*2.))*exp(-hl*.55)*(1.-k*.72);'+
'r+=uE*mix(1.55,.42,max(hot*.0,k))*(uBol>=0.?1.:mix(.75,1.,1.-hot));'+
'if(uEk.x>.5&&vO.y>.0){vec2 u=vec2(vO.x/1.86+.5,vO.z/3.90+.5);float w=uEk.y*1.16-.08,t=uBol>=0.?step(uBol,gl_FragCoord.x):step(u.y,w);vec3 a=texture(uEt,vec2(u.x*.5,u.y)).rgb,b=texture(uEt,vec2(u.x*.5+.5,u.y)).rgb;a*=uEk.w;b*=uEk.z;r+=mix(a*a*.9,b*b*1.25,t);if(uBol<0.)r+=vec3(1.,.36,.05)*2.4*exp(-abs(u.y-w)*46.)*step(.001,uEk.y)*step(uEk.y,.999);}'+
'if(al<1.){float f=pow(1.-nv,4.);al=clamp(al+f*.45+k*.40+dot(r,vec3(.33))*.3,0.,.8);}'+
'r=r*(2.51*r+.03)/(r*(2.43*r+.59)+.14);r=pow(clamp(r,0.,1.),vec3(1./2.2));r+=(h1(vec3(gl_FragCoord.xy,1.))-.5)/200.;o=vec4(r*al,al);}';
var GVS='#version 300 es\nlayout(location=0)in vec3 p;uniform mat4 uM,uLS;void main(){gl_Position=uLS*uM*vec4(p,1.);}',GFS='#version 300 es\nprecision mediump float;out vec4 o;void main(){o=vec4(1);}';
/* zemin + arka ışıma */
var ZVS='#version 300 es\nlayout(location=0)in vec2 p;uniform mat4 uVP;uniform float uY;out vec3 vP;void main(){vP=vec3(p.x*9.,uY,p.y*9.);gl_Position=uVP*vec4(vP,1.);}';
var ZFS='#version 300 es\nprecision highp float;in vec3 vP;out vec4 o;uniform vec2 uB;uniform float uIsi;'+GUR+'void main(){vec2 q=abs(vP.xz)-uB+.35;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.35;float s=exp(-max(d,0.)*3.2);float g=exp(-length((vP.xz-vec2(1.6,-1.1))*vec2(.34,.5))*1.5);vec3 c=vec3(1.,.33,.04)*g*.36+vec3(.9,.85,.8)*exp(-length((vP.xz-vec2(-1.2,1.6))*vec2(.4,.55))*1.7)*.055;c*=1.-s*.96;c*=smoothstep(8.,2.5,length(vP.xz));c+=(h1(vec3(gl_FragCoord.xy,3.))-.5)/140.*step(.004,c.r);o=vec4(max(c,0.),s*.9);}';
var AVS='#version 300 es\nlayout(location=0)in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,.9999,1.);}';
var AFS='#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform vec2 uK;uniform float uA,uIsi,uS;'+GUR+'void main(){vec2 q=(v-uK)*vec2(uA,1.);float r=length(q*vec2(.78,1.));float g=exp(-r*r*2.3)*.34+exp(-r*r*8.)*.14;g*=.92+.08*sin(uS*.9);vec3 c=mix(vec3(1.,.36,.06),vec3(1.,.17,.02),uIsi)*g*mix(.62,.95,uIsi);c+=(h1(vec3(gl_FragCoord.xy,5.))-.5)/150.*smoothstep(0.,.02,c.r);o=vec4(max(c,0.),1.);}';
/* toz parçacıkları */
var PVS='#version 300 es\nlayout(location=0)in vec4 s;layout(location=1)in vec2 e;uniform mat4 uVP;uniform vec3 uA,uB,uY;uniform vec2 uSn;uniform float uP,uS,uPx,uOr;out float vA;out vec3 vC;out float vR;void main(){vec3 b=mix(uA,uB,s.xyz);float t,a;vec3 p;'+
'if(e.y>.86){float z=fract(s.w+uS*.025*(.5+e.x));p=mix(uA*1.7-.4,uB*1.7+.6,s.zxy)+vec3(sin(uS*.3+s.x*20.)*.3,z*1.3,cos(uS*.25+s.y*20.)*.3);a=smoothstep(0.,.2,z)*smoothstep(1.,.7,z)*uOr*.5;t=.4;}else{'+
'float g=(1.-s.x)*.0+s.x*.42+s.w*.2;t=clamp((uP-g)/.42,0.,1.);float y=1.-pow(1.-t,2.1);p=b+uY*y*(1.+e.x*1.5)+(vec3(s.y,s.z,s.x)-.5)*vec3(2.6,1.7,2.)*y;float w=uS*.7+s.w*40.;p+=vec3(sin(w+b.y*3.)+sin(t*7.+s.y*9.),cos(w*.8+t*6.),sin(w*.9+s.x*9.+t*5.))*.13*y;a=smoothstep(0.,.04,t)*(1.-smoothstep(.45,1.,t));}'+
'gl_Position=uVP*vec4(p,1.);float bz=mix(.012,.060,pow(e.x,5.))*(1.+t*1.2);gl_PointSize=max(bz*uPx/gl_Position.w,1.3);vec2 q=gl_Position.xy/gl_Position.w;vA=a*mix(.9,.42,e.x)*smoothstep(uSn.x-.01,uSn.x+.08,q.x)*smoothstep(uSn.y+.01,uSn.y-.08,q.y);vC=mix(vec3(.78,.69,.58),vec3(1.,.55,.22),smoothstep(-.5,2.2,p.x)*.8);vR=s.w*6.;}';
var PFS='#version 300 es\nprecision mediump float;in float vA,vR;in vec3 vC;out vec4 o;void main(){vec2 q=gl_PointCoord-.5;float an=atan(q.y,q.x);float r=length(q)*(1.05+.10*sin(an*2.+vR)+.09*sin(an*5.-vR));float a=smoothstep(.5,.05,r)*vA;o=vec4(vC*a,a);}';
/* hava akışı şeritleri */
var HVS='#version 300 es\nlayout(location=0)in vec3 s;uniform mat4 uVP;uniform float uA,uTur,uS;uniform vec3 uF;uniform vec2 uSn;out float vU,vI,vY,vK;const float PI=3.14159;'+
'vec3 yol(float i,float u){float a=i*2.399,q=fract(i*.618);if(uTur<.5){float k=smoothstep(0.,.5,u);float ra=mix(1.15,.42,k)*(.65+.5*q),an=a+k*3.1;vec3 b=uF+vec3(cos(an)*ra,mix(1.5,.0,k),sin(an)*ra);float m=smoothstep(.48,1.,u);vec3 c=vec3(mix(.1,3.3,m),.12+m*m*.5*(q+.3),mix(-.4,-.5+(q-.5)*1.7,m));return mix(b,c,smoothstep(.38,.74,u));}'+
'float y=mix(-1.1,1.35,q),z=(fract(i*.37)-.5)*.7;return vec3(mix(2.9,-2.5,u),y+sin(u*5.+a)*.16+smoothstep(.4,1.,u)*(1.-q)*.7,z+.25+cos(u*4.+a)*.14);}'+
'void main(){vec4 p=uVP*vec4(yol(s.x,s.y),1.),q=uVP*vec4(yol(s.x,min(s.y+.012,1.012)),1.);vec2 d=(q.xy/q.w-p.xy/p.w)*vec2(uA,1.);d=normalize(d+1e-6);vec2 n=vec2(-d.y,d.x)/vec2(uA,1.);p.xy+=n*s.z*.0042*p.w;gl_Position=p;vec2 g=p.xy/p.w;vK=smoothstep(uSn.x-.01,uSn.x+.08,g.x)*smoothstep(uSn.y+.01,uSn.y-.08,g.y);vU=s.y;vI=s.x;vY=s.z;}';
var HFS='#version 300 es\nprecision mediump float;in float vU,vI,vY,vK;out vec4 o;uniform float uS,uG;void main(){float h=fract(uS*(.22+fract(vI*.73)*.12)+vI*.381);float d=fract(h-vU);float a=smoothstep(.34,.0,d)*smoothstep(0.,.015,d)*smoothstep(0.,.08,vU)*smoothstep(1.,.85,vU)*(1.-vY*vY)*uG*vK;vec3 c=mix(vec3(1.,.42,.06),vec3(1.,.9,.8),smoothstep(.1,.0,d));o=vec4(c*a*.8,a*.35);}';

/* parçanın 26 yöndeki uç noktaları: ekranda kapladığı alanı ucuza ölçmek için */
function uclar(p){var o=[],x,y,z,i,g={};for(x=-1;x<2;x++)for(y=-1;y<2;y++)for(z=-1;z<2;z++){if(!x&&!y&&!z)continue;var e=-1e9,b=0;for(i=0;i<p.length;i+=3){var v=p[i]*x+p[i+1]*y+p[i+2]*z;if(v>e){e=v;b=i}}if(!g[b]){g[b]=1;o.push([p[b],p[b+1],p[b+2]])}}return o}
function gorus(d,as){var K=d.kam,di=K.d*(d.uzak||1),goz=[K.h[0]+di*Math.sin(K.a)*Math.cos(K.e),K.h[1]+di*Math.sin(K.e),K.h[2]+di*Math.cos(K.a)*Math.cos(K.e)],pj=persp(.5,as,Math.max(1,di*.3),di+24);
  pj[8]-=d.kay[0];pj[9]-=d.kay[1];return{goz:goz,vp:mul(pj,look(goz,K.h,[0,1,0]))}}

function kur(cv,op){
  var gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!op.sakla});
  if(!gl)return null;
  function pr(v,f){var p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(function(q){var s=gl.createShader(q[0]);gl.shaderSource(s,q[1]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)});
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS),i;for(i=0;i<n;i++){var a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p:p,u:u}}
  var P,G,ZP,AP,TP,HP;
  try{P=pr(VS,FS);G=pr(GVS,GFS);ZP=pr(ZVS,ZFS);AP=pr(AVS,AFS);TP=pr(PVS,PFS);HP=pr(HVS,HFS)}catch(e){if(window.console)console.warn('3B sahne açılamadı',e);return null}
  function vao(bufs,ix){var v=gl.createVertexArray();gl.bindVertexArray(v);bufs.forEach(function(b,i){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b[0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,b[1],gl.FLOAT,false,0,0)});
    if(ix){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW)}gl.bindVertexArray(null);return v}
  var kare=vao([[[-1,-1,1,-1,-1,1,1,1],2]]),i,j,sd=7;
  function rs(){sd=(sd*16807)%2147483647;return sd/2147483647}
  var az=op.az,NP=az?900:2000,sa=[],sb=[];for(i=0;i<NP;i++){sa.push(rs(),rs(),rs(),rs());sb.push(rs(),rs())}
  var pv=vao([[sa,4],[sb,2]]),hs=[],hi=[],NH=az?16:26;
  for(i=0;i<NH;i++)for(j=0;j<=40;j++){hs.push(i+1,j/40,-1,i+1,j/40,1);if(j<40){var b=(i*41+j)*2;hi.push(b,b+1,b+2,b+1,b+3,b+2)}}
  var hv=vao([[hs,3]],hi);
  /* gölge haritası */
  var GB=1024,gt=gl.createTexture(),gf=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,gt);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,GB,GB,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(function(q){gl.texParameteri(gl.TEXTURE_2D,q[0],q[1])});
  gl.bindFramebuffer(gl.FRAMEBUFFER,gf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,gt,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  var modeller={},ad=null,et={};
  gl.useProgram(P.p);gl.uniform1i(P.u.uG,0);gl.uniform1i(P.u.uEt,1);
  function doku(y){var k=y?'y':'d';if(!et[k]){et[k]=gl.createTexture();var yz=function(){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,et[k]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ekranCiz(az?1024:2048,y));gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);var af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.activeTexture(gl.TEXTURE0)};yz();if(document.fonts&&document.fonts.load)document.fonts.load('700 80px "Inter Tight"').then(yz)}return et[k]}
  function model(n){if(!modeller[n]){var m=n==='kasa'?kasa():n==='telefon'?telefon(false):n==='telefon-yatik'?telefon(true):konsol();m.L.forEach(function(l){l.v=vao([[l.g.p,3],[l.g.n,3]],l.g.i);l.n=l.g.i.length;l.u=uclar(l.g.p);l.g=null});modeller[n]=m}ad=n;return modeller[n]}
  model(op.model||'konsol');
  var olcek=1;
  function boyut(){var r=cv.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,az?1.75:2)*olcek,w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
  function matris(l,d){if(l.f)return l.f(d);if(l.hiz){var o=l.R||T(l.don[0],l.don[1],l.don[2]);return mul(o,RY(-d.aci*l.hiz))}return l.m||I}
  /* modelin ekrandaki sınırı: [sol, sağ, alt, üst], -1..1 */
  function sinir(d){var m=modeller[ad],vp=gorus(d,cv.clientWidth/cv.clientHeight).vp,s=[9,-9,9,-9];
    function n(q,yx,yy){var w=vp[3]*q[0]+vp[7]*q[1]+vp[11]*q[2]+vp[15],x=(vp[0]*q[0]+vp[4]*q[1]+vp[8]*q[2]+vp[12])/w,y=(vp[1]*q[0]+vp[5]*q[1]+vp[9]*q[2]+vp[13])/w;
      if(!yx){if(x<s[0])s[0]=x;if(x>s[1])s[1]=x}if(!yy){if(y<s[2])s[2]=y;if(y>s[3])s[3]=y}}
    m.L.forEach(function(l){var cam=m.hava&&l.f;if(cam&&d.ac>.985)return;var a=matris(l,d),kay=cam&&d.ac>.02;
      l.u.forEach(function(q){n([a[0]*q[0]+a[4]*q[1]+a[8]*q[2]+a[12],a[1]*q[0]+a[5]*q[1]+a[9]*q[2]+a[13],a[2]*q[0]+a[6]*q[1]+a[10]*q[2]+a[14]],kay&&d.yan,kay&&!d.yan)})});
    if(m.hava)n([-1.75-.6*d.hava,.3,.3]);return s}
  function ciz(d){
    var m=modeller[ad],W=cv.width,H=cv.height,as=W/H,K=d.kam,e=K.e,di=K.d*(d.uzak||1),
      goz=[K.h[0]+di*Math.sin(K.a)*Math.cos(e),K.h[1]+di*Math.sin(e),K.h[2]+di*Math.cos(K.a)*Math.cos(e)];
    var pj=persp(.5,as,Math.max(1,di*.3),di+24);pj[8]-=d.kay[0];pj[9]-=d.kay[1];
    var vp=mul(pj,look(goz,K.h,[0,1,0])),li=m.isik,ls=mul(ortho(3.4,1,14),look([li[0]*7,li[1]*7,li[2]*7],[0,0,0],[0,1,.01]));
    var ms=m.L.map(function(l){return matris(l,d)});
    /* gölge */
    gl.bindFramebuffer(gl.FRAMEBUFFER,gf);gl.viewport(0,0,GB,GB);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(G.p);gl.uniformMatrix4fv(G.u.uLS,false,ls);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,3);
    m.L.forEach(function(l,k){if(l.cam)return;gl.uniformMatrix4fv(G.u.uM,false,ms[k]);gl.bindVertexArray(l.v);gl.drawElements(gl.TRIANGLES,l.n,gl.UNSIGNED_INT,0)});
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    /* arka ışıma + zemin */
    gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.bindVertexArray(kare);gl.useProgram(AP.p);gl.uniform2f(AP.u.uK,d.kay[0],d.kay[1]+.05);gl.uniform1f(AP.u.uA,as);gl.uniform1f(AP.u.uIsi,d.isi);gl.uniform1f(AP.u.uS,d.s);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(ZP.p);gl.uniformMatrix4fv(ZP.u.uVP,false,vp);gl.uniform1f(ZP.u.uY,m.zemin);gl.uniform2f(ZP.u.uB,m.golge[0],m.golge[1]);if(ZP.u.uIsi)gl.uniform1f(ZP.u.uIsi,d.isi);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    /* model */
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.useProgram(P.p);var u=P.u;gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniformMatrix4fv(u.uLS,false,ls);gl.uniform3fv(u.uGoz,goz);gl.uniform3fv(u.uL,li);gl.uniform4fv(u.uBs,m.bosluk);gl.uniform1f(u.uKav,m.kav);gl.uniform3fv(u.uHP,m.sicak);gl.uniform1f(u.uToz,d.toz);gl.uniform1f(u.uBol,d.bol==null?-1:d.bol*W);gl.uniform1f(u.uS,d.s);gl.uniform1f(u.uIsi,d.isi);gl.uniform1f(u.uAc,yum(0,.6,d.ac));gl.bindTexture(gl.TEXTURE_2D,gt);if(m.tel){var dk=doku(m.yatik);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,dk);gl.activeTexture(gl.TEXTURE0)}
    function parca(l,k){var t=l.mt;gl.uniformMatrix4fv(u.uM,false,ms[k]);gl.uniform3fv(u.uC,t.c);gl.uniform4f(u.uMt,t.r,t.m,t.a||1,t.t);gl.uniform3fv(u.uE,t.e||[0,0,0]);gl.uniform1f(u.uIc,t.ic&&!d.ictenAydin?1:0);gl.uniform1f(u.uSk,t.s||0);gl.uniform4f(u.uEk,l.ek?1:0,d.tam||0,d.parlak==null?1:d.parlak,d.kirik==null?1:d.kirik);gl.bindVertexArray(l.v);gl.drawElements(gl.TRIANGLES,l.n,gl.UNSIGNED_INT,0)}
    m.L.forEach(function(l,k){if(l.cam||(l.kol&&d.kapaksiz)||(l.f&&!m.tel&&(d.kapaksiz||(ad==='kasa'&&d.ac>.985))))return;parca(l,k)});
    gl.enable(gl.BLEND);gl.depthMask(false);
    m.L.forEach(function(l,k){if(l.cam&&!d.kapaksiz&&d.ac<.985)parca(l,k)});
    if(d.hava>.01){gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(HP.p);gl.uniformMatrix4fv(HP.u.uVP,false,vp);gl.uniform1f(HP.u.uA,as);gl.uniform1f(HP.u.uTur,m.hava);gl.uniform1f(HP.u.uS,d.s);gl.uniform1f(HP.u.uG,d.hava);gl.uniform2fv(HP.u.uSn,d.bos||[-9,9]);if(HP.u.uF)gl.uniform3fv(HP.u.uF,m.fan);gl.bindVertexArray(hv);gl.drawElements(gl.TRIANGLES,hi.length,gl.UNSIGNED_INT,0);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
    if(d.ucus>0||d.zerre>0){gl.useProgram(TP.p);gl.uniformMatrix4fv(TP.u.uVP,false,vp);gl.uniform3fv(TP.u.uA,m.toz[0]);gl.uniform3fv(TP.u.uB,m.toz[1]);gl.uniform3fv(TP.u.uY,m.yon);gl.uniform1f(TP.u.uP,d.ucus);gl.uniform2fv(TP.u.uSn,d.bos||[-9,9]);gl.uniform1f(TP.u.uS,d.s);gl.uniform1f(TP.u.uPx,H*2);gl.uniform1f(TP.u.uOr,d.zerre);gl.bindVertexArray(pv);gl.drawArrays(gl.POINTS,0,NP)}
    gl.depthMask(true);gl.bindVertexArray(null)}
  return{ciz:ciz,sinir:sinir,boyut:boyut,model:model,veri:function(){return modeller[ad]},kucult:function(){if(olcek>.55){olcek*=.82;boyut();return true}return false}}
}
window.Bakim3D={kur:kur,yum:yum,kis:kis};
})();
