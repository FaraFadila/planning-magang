// @ts-nocheck
/*
 * Taman sakura selebar layar di Beranda.
 * Kode gambar & gerakannya DISALIN dari beranda-baru.html (bagian "taman"), lalu dibungkus jadi fungsi
 * supaya bisa dipakai React. Perubahan dari file asli:
 *  - daftar bunga diisi dari data tugas (setFlowers), bukan data contoh;
 *  - suasana langit diatur lewat setSky();
 *  - ada destroy() untuk berhenti saat pindah halaman.
 * (Tanda @ts-nocheck: kode asli JavaScript biasa, tidak diberi tipe satu-satu.)
 */
export type Sky = 'siang' | 'sore' | 'malam'
export type HeroFlower = { id: string; done: boolean }

const BG_CACHE=new Map()
export function startHero(cv: HTMLCanvasElement, host: HTMLElement, initialSky: Sky) {
let sky = initialSky
let tasks = []
const g=cv.getContext('2d');
let rumah=[],W=0,H=0,S=1,dpr=1,bg=null,T=0;
const LINE='#8c6660',TAU=Math.PI*2;
const rng=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,((s^s>>>14)>>>0)/4294967296));
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function sakura(c,x,y,r,rot,col){
  c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.strokeStyle='#dd8ba0';c.lineWidth=Math.max(.7,r*.11);
  for(let i=0;i<5;i++){c.rotate(TAU/5);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.75,-r*.45,-r*.5,-r*1.05,-r*.1,-r);c.lineTo(0,-r*.86);c.lineTo(r*.1,-r);c.bezierCurveTo(r*.5,-r*1.05,r*.75,-r*.45,0,0);c.fill();c.stroke()}
  c.fillStyle='#e8718f';c.beginPath();c.arc(0,0,r*.2,0,TAU);c.fill();c.restore();
}
function puffs(c,pts,fill,stroke,lw){ // gabungan lingkaran dengan satu garis luar
  if(stroke){c.fillStyle=stroke;pts.forEach(p=>{c.beginPath();c.arc(p[0],p[1],p[2]+lw,0,TAU);c.fill()})}
  c.fillStyle=fill;pts.forEach(p=>{c.beginPath();c.arc(p[0],p[1],p[2],0,TAU);c.fill()});
}
/* latar taman (langit, bukit, rumah) mahal digambar: simpan hasilnya, jadi pindah menu/refresh tema tidak menggambar ulang */
function paintBackground(){
  const k=`${W}x${H}x${dpr}x${sky}`,hit=BG_CACHE.get(k);
  if(hit){bg=hit.bg;rumah=hit.rumah;return}
  paintBackgroundBaru();
  if(BG_CACHE.size>5)BG_CACHE.delete(BG_CACHE.keys().next().value);
  BG_CACHE.set(k,{bg,rumah});
}
function paintBackgroundBaru(){
  bg=document.createElement('canvas');bg.width=W*dpr;bg.height=H*dpr;
  const c=bg.getContext('2d');c.scale(dpr,dpr);c.lineJoin=c.lineCap='round';
  rumah=[];const R=rng(11),hz=H*.47,sh=H*.6;
  let q=c.createLinearGradient(0,0,0,hz);q.addColorStop(0,'#c9e6f8');q.addColorStop(1,'#fdf1f3');c.fillStyle=q;c.fillRect(0,0,W,hz+2);
  for(let x=-30*S;x<W+60*S;x+=150*S){const y=hz-34*S-R()*16*S,p=[];for(let i=0;i<5;i++)p.push([x+i*26*S,y+Math.abs(i-2)*7*S,(24-Math.abs(i-2)*4+R()*6)*S]);puffs(c,p,'#ffffff')}
  [['#cbe7b4',34,190,.4],['#b2d998',20,130,2.1]].forEach(([f,a,l,o])=>{
    c.beginPath();c.moveTo(-5,hz+6);for(let x=-5;x<=W+5;x+=6)c.lineTo(x,hz-(a*.55+a*.6*Math.sin(x/(l*S)+o))*S);c.lineTo(W+5,hz+6);c.closePath();c.fillStyle=f;c.fill();c.strokeStyle='#8db876';c.lineWidth=1.2;c.stroke()});
  for(let x=0;x<W;x+=(20+R()*26)*S){
    if(R()<.13){const w=24*S,y=hz+2*S;c.lineWidth=1.2;c.strokeStyle=LINE;c.fillStyle='#fffaf3';c.fillRect(x,y-13*S,w,13*S);c.strokeRect(x,y-13*S,w,13*S);
      c.beginPath();c.moveTo(x-4*S,y-13*S);c.lineTo(x+4*S,y-23*S);c.lineTo(x+w-4*S,y-23*S);c.lineTo(x+w+4*S,y-13*S);c.closePath();c.fillStyle=R()<.5?'#ec9a9a':'#92bfe0';c.fill();c.stroke();
      rumah.push([x,y]);c.fillStyle='#9ccbe4';c.fillRect(x+5*S,y-9*S,5*S,5*S);c.fillRect(x+14*S,y-9*S,5*S,5*S);x+=20*S}
    else{const r=(8+R()*6)*S,k=R()<.5;puffs(c,[[x,hz-r*.6,r],[x+r*.9,hz-r*.35,r*.75],[x-r*.9,hz-r*.35,r*.7]],k?'#f9c3cf':'#a8d28c',k?'#df93a5':'#7fae68',1)}
  }
  q=c.createLinearGradient(0,hz,0,sh);q.addColorStop(0,'#aedaf0');q.addColorStop(1,'#d8f0fa');c.fillStyle=q;c.fillRect(0,hz,W,sh-hz+20*S);
  c.strokeStyle='#ffffffcc';c.lineWidth=2*S;for(let i=0;i<W/26;i++){const x=R()*W,y=lerp(hz+6*S,sh-2*S,R());c.beginPath();c.moveTo(x,y);c.lineTo(x+(10+R()*26)*S,y);c.stroke()}
  c.beginPath();c.moveTo(-5,H+5);c.lineTo(-5,sh);for(let x=-5;x<=W+5;x+=8)c.lineTo(x,sh+Math.sin(x/(70*S))*4*S+Math.sin(x/(23*S))*1.6*S);c.lineTo(W+5,H+5);c.closePath();c.fillStyle='#cfe8ac';c.fill();c.strokeStyle='#8db876';c.lineWidth=1.6;c.stroke();
  // hamparan kelopak
  c.save();c.clip();
  for(let i=0;i<W/(95*S);i++){const x=R()*W,y=lerp(sh+22*S,H,R()),r=(36+R()*56)*S;c.fillStyle=i%3?'#f9d0d9':'#fbdde3';c.beginPath();for(let a=0;a<=TAU;a+=.2){const k=1+.16*Math.sin(a*5+i)+.1*Math.sin(a*3+i*2);c.lineTo(x+Math.cos(a)*r*k,y+Math.sin(a)*r*.27*k)}c.fill()}
  c.restore();
  c.strokeStyle='#97c275';c.lineWidth=1.5*S;for(let i=0;i<W/15;i++){const x=R()*W,y=lerp(sh+10*S,H,R());c.beginPath();c.moveTo(x-3*S,y-5*S);c.lineTo(x,y);c.lineTo(x+3*S,y-6*S);c.stroke()}
  // pohon sakura di kanan
  const X=u=>W-u*S,Y=v=>v*S,reach=Math.min(1,W*(W<600?.36:.5)/(430*S));
  const br=[[46,82,180,26,330,58,8],[46,50,200,4,430,22,7],[46,122,130,84,205,108,6]];
  const at=(b,t)=>{const u=1-t,k=reach;return[X(u*u*b[0]+2*u*t*b[2]*k+t*t*b[4]*k),Y(u*u*b[1]+2*u*t*b[3]+t*t*b[5])]};
  const cl=[];br.forEach(b=>{for(let t=.05;t<=1;t+=.085){const p=at(b,t);for(let j=0;j<3;j++)cl.push([p[0]+(R()-.5)*44*S,p[1]+(R()-.62)*34*S,(13+R()*13)*S*(1-t*.3)])}});
  for(let i=0;i<16;i++)cl.push([X(R()*150-10),Y(R()*50-12),(20+R()*16)*S]);
  puffs(c,cl,'#fbcbd6','#e79fb1',1.3);
  c.fillStyle='#fde0e6';cl.forEach((p,i)=>{if(i%2){c.beginPath();c.arc(p[0]-p[2]*.2,p[1]-p[2]*.25,p[2]*.5,0,TAU);c.fill()}});
  [['#71504c',2.6],['#a98078',0]].forEach(([s,e])=>br.forEach(b=>{for(let i=0;i<14;i++){const a=at(b,i/14),z=at(b,(i+1)/14);c.strokeStyle=s;c.lineWidth=(lerp(b[6],2,i/14)+e)*S;c.beginPath();c.moveTo(...a);c.lineTo(...z);c.stroke()}}));
  c.beginPath();c.moveTo(X(92),sh+44*S);c.bezierCurveTo(X(62),sh+10*S,X(70),Y(130),X(78),Y(-10));c.lineTo(X(18),Y(-10));c.bezierCurveTo(X(24),Y(130),X(26),sh,X(-14),sh+46*S);c.bezierCurveTo(X(20),sh+36*S,X(60),sh+38*S,X(92),sh+44*S);c.closePath();
  c.fillStyle='#a98078';c.fill();c.strokeStyle='#71504c';c.lineWidth=2*S;c.stroke();
  c.strokeStyle='#8f6962';c.lineWidth=1.6*S;[[50,70,54,150],[40,120,36,190],[60,150,58,205]].forEach(l=>{c.beginPath();c.moveTo(X(l[0]),Y(l[1]));c.quadraticCurveTo(X(l[0]+4),Y((l[1]+l[3])/2),X(l[2]),Y(l[3]));c.stroke()});
  puffs(c,cl.slice(-16),'#fbcbd6','#e79fb1',1.3);
  cl.forEach((p,i)=>{if(R()<.78)sakura(c,p[0]+(R()-.5)*p[2],p[1]+(R()-.5)*p[2],(6+R()*4.5)*S,R()*6,i%3?'#fff1f4':'#fbb9c8');
    if(R()<.16){c.save();c.translate(p[0],p[1]+p[2]*.8);c.rotate(R()*3);c.fillStyle='#9dcf77';c.strokeStyle='#6b9a4d';c.lineWidth=1;c.beginPath();c.ellipse(0,0,7*S,3*S,0,0,TAU);c.fill();c.stroke();c.restore()}});
  suasana(c,hz,sh);
}

/* ---------- warna langit ikut jam ---------- */
function suasana(c,hz,sh){
  const m=sky;if(m==='siang')return;
  const q=c.createLinearGradient(0,0,0,H),st=m==='malam'?['#343878','#6a6bb0','#6f7fb5','#5f6ba8']:['#ff9f8f','#ffc9a3','#ffd2b8','#f3b6a4'];
  st.forEach((x,i)=>q.addColorStop(i/3,x));c.save();c.globalCompositeOperation='multiply';c.fillStyle=q;c.fillRect(0,0,W,H);c.restore();
  const glow=(x,y,r,col)=>{const e=c.createRadialGradient(x,y,0,x,y,r);e.addColorStop(0,col);e.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=e;c.fillRect(x-r,y-r,r*2,r*2)};
  const x=W*(W>820?.56:.6),y=W>820?72*S:128*S;
  if(m==='malam'){
    const R=rng(5);c.fillStyle='#fff6d8';for(let i=0;i<W/16;i++){c.globalAlpha=.4+R()*.6;const sx=R()*W,sy=R()*hz*.62,sr=(.6+R()*1.1)*S;if(sx<(W>820?960:W*.7)&&sy>(W>820?44:18)&&sy<140)continue;c.beginPath();c.arc(sx,sy,sr,0,TAU);c.fill()}c.globalAlpha=1;
    glow(x,y,110*S,'#fff3c4aa');c.fillStyle='#fff3c4';c.beginPath();c.arc(x,y,25*S,0,TAU);c.fill();c.fillStyle='#f3dfa0';[[-8,-6,5],[7,5,6.500],[8,-10,3]].forEach(o=>{c.beginPath();c.arc(x+o[0]*S,y+o[1]*S,o[2]*S,0,TAU);c.fill()});
    c.strokeStyle='#fff3c4';c.lineCap='round';for(let i=0;i<7;i++){c.globalAlpha=.75-i*.07;c.lineWidth=2.4*S;const l=(24-i*1.5+R()*12)*S,yy=lerp(hz+5*S,sh-8*S,i/6);c.beginPath();c.moveTo(x-l,yy);c.lineTo(x+l,yy);c.stroke()}c.globalAlpha=1;
    rumah.forEach(([a,b])=>{glow(a+12*S,b-5*S,34*S,'#ffd977aa');c.fillStyle='#ffe28a';c.fillRect(a+5*S,b-9*S,5*S,5*S);c.fillRect(a+14*S,b-9*S,5*S,5*S)});
  }else{glow(x,hz-20*S,260*S,'#fff0b8cc')}
}

/* ---------- kucing ---------- */
const COATS=[
 {b:'#fffaf4',m:'calico',a:'#f3b069',d:'#75605c',tail:'#f3b069'},
 {b:'#f8c07e',m:'tabby',a:'#dd8f48',tail:'#f8c07e',belly:'#fff4e2'},
 {b:'#c9c4c8',m:'tabby',a:'#96909a',tail:'#c9c4c8',belly:'#fbf8f8'},
 {b:'#fffdfb',m:'plain',tail:'#fffdfb',scarf:'#8fc1e3'},
 {b:'#7d6d72',m:'tux',a:'#fffaf6',tail:'#7d6d72',scarf:'#f28ba4'},
 {b:'#fbeedd',m:'point',a:'#b58f7c',tail:'#b58f7c'},
 {b:'#fffaf4',m:'cow',a:'#f6bd7a',d:'#f6bd7a',tail:'#f6bd7a'}];
let cats=COATS.map((c,i)=>({c,i,u:(i+.7)/8,v:[.35,.8,.15,.6,.95,.3,.7][i],x:0,y:0,f:i%2?1:-1,ph:i,sit:2+i,wait:1+i*.8,hop:0,walk:false,tx:0,ty:0}));
const ptr={on:false,x:0,y:0};
const yMin=()=>H*.65,yMax=()=>H*.765,xMin=()=>W>820?290:26*S,xMax=()=>W-100*S;
function el(x,y,a,b){g.beginPath();g.ellipse(x,y,a,b,0,0,TAU)}
function fs(f){g.fillStyle=f;g.fill();g.strokeStyle=LINE;g.lineWidth=1.7;g.stroke()}
function inked(path,fill,pattern){ // isi, pola di dalam bentuk, lalu garis luar
  g.save();path();g.fillStyle=fill;g.fill();g.clip();pattern();g.restore();path();g.strokeStyle=LINE;g.lineWidth=1.7;g.stroke()}
function tail(p,col){g.beginPath();g.moveTo(p[0],p[1]);g.bezierCurveTo(p[2],p[3],p[4],p[5],p[6],p[7]);g.strokeStyle=LINE;g.lineWidth=10.4;g.stroke();g.strokeStyle=col;g.lineWidth=7;g.stroke()}
function marks(k,x,y,rx,ry){ // pola di badan
  if(k.belly){g.fillStyle=k.belly;el(x+4,y+ry*.85,rx*.8,ry*.6);g.fill()}
  if(k.m==='calico'||k.m==='cow'){g.fillStyle=k.a;el(x-rx*.55,y-ry*.5,rx*.5,ry*.65);g.fill();g.fillStyle=k.d;el(x+rx*.3,y-ry*.8,rx*.34,ry*.55);g.fill()}
  if(k.m==='tabby'){g.strokeStyle=k.a;g.lineWidth=3.2;for(let i=-1;i<2;i++){g.beginPath();g.moveTo(x+i*9-3,y-ry-1);g.quadraticCurveTo(x+i*9-5,y-ry*.5,x+i*9-3,y-ry*.15);g.stroke()}}
  if(k.m==='tux'){g.fillStyle=k.a;el(x+rx*.6,y+ry*.45,rx*.5,ry*.7);g.fill()}
}
function head(k,x,y,lx,ly,mode){
  g.save();g.translate(x,y);
  const ear=k.m==='point'?k.a:k.b;
  [-1,1].forEach(s=>{g.beginPath();g.moveTo(s*16,-4);g.quadraticCurveTo(s*17.5,-18,s*13,-19.5);g.quadraticCurveTo(s*8,-19,s*3,-11);g.closePath();fs((k.m==='calico'&&s>0)?k.d:(k.m==='calico'||k.m==='cow')&&s<0?k.a:ear);
    g.fillStyle='#f7b4bd';g.beginPath();g.moveTo(s*13.6,-9);g.lineTo(s*12.8,-15.4);g.lineTo(s*8,-11.5);g.closePath();g.fill()});
  inked(()=>{g.beginPath();g.moveTo(0,-14);g.bezierCurveTo(12,-14.5,19,-7,18.6,2);g.bezierCurveTo(18,11,9,13.5,0,13.5);g.bezierCurveTo(-9,13.5,-18,11,-18.6,2);g.bezierCurveTo(-19,-7,-12,-14.5,0,-14);g.closePath()},k.b,()=>{
  if(k.m==='calico'){g.fillStyle=k.a;el(-13,-9,11,10);g.fill();g.fillStyle=k.d;el(14,-11,10,9);g.fill()}
  if(k.m==='cow'){g.fillStyle=k.a;el(-12,-10,11,9);g.fill();el(12,-10,11,9);g.fill()}
  if(k.m==='tabby'){g.strokeStyle=k.a;g.lineWidth=2.8;[-5,0,5].forEach(a=>{g.beginPath();g.moveTo(a,-15);g.lineTo(a*.8,-8.5);g.stroke()});g.fillStyle=k.belly;el(lx,8.5,9,6.5);g.fill()}
  if(k.m==='tux'){g.fillStyle=k.a;el(lx,8,8.5,8);g.fill();el(lx,-3,2.4,9);g.fill()}
  if(k.m==='point'){g.fillStyle='#d9b9a5';el(lx,5,9,7.5);g.fill()}
  });
  g.fillStyle='#f9a9b6b8';el(-11+lx*.6,6+ly*.5,3.4,2.1);g.fill();el(11+lx*.6,6+ly*.5,3.4,2.1);g.fill();
  const dark='#46302f';g.strokeStyle=dark;g.lineWidth=1.8;
  [-1,1].forEach(s=>{const ex=s*7+lx,ey=1.4+ly;
    if(mode==='sleep'||mode==='blink'){g.beginPath();g.arc(ex,ey-1,2.7,.25,Math.PI-.25);g.stroke()}
    else if(mode==='happy'){g.beginPath();g.arc(ex,ey+1.6,2.7,Math.PI+.25,-.25);g.stroke()}
    else{g.fillStyle=k.m==='tux'?'#2f2021':dark;el(ex,ey,2.2,2.8);g.fill();g.fillStyle='#fff';el(ex+.7,ey-1,.85,.95);g.fill()}});
  g.fillStyle='#e8788c';el(lx,5+ly,1.6,1.1);g.fill();g.strokeStyle=k.m==='tux'?'#6d4a48':LINE;g.lineWidth=1.3;g.beginPath();g.arc(lx-2,6.6+ly,2,.1,Math.PI-.3);g.stroke();g.beginPath();g.arc(lx+2,6.6+ly,2,.3,Math.PI-.1);g.stroke();
  g.restore();
}
function scarf(k,x,y,w){if(!k.scarf)return;g.beginPath();g.ellipse(x,y,w,4.3,0,0,TAU);fs(k.scarf);g.beginPath();g.roundRect(x-w*.65,y,7,12,3);fs(k.scarf)}
function drawCat(a){
  const k=a.c,z=S*lerp(.8,1.18,(a.y-yMin())/(yMax()-yMin())),hp=a.hop>0?Math.sin(Math.min(1,a.hop/.45)*Math.PI)*15:0;
  g.save();g.translate(a.x,a.y);g.scale(z,z);g.fillStyle='#6f9a5633';el(0,1,25-hp*.4,5);g.fill();g.translate(0,-hp);g.scale(a.f,1);
  g.lineCap=g.lineJoin='round';
  const lookX=a.f*clamp((ptr.x-a.x)/50,-1,1)*3,lookY=clamp((ptr.y-(a.y-34*z))/60,-1,1)*1.8,near=ptr.on;
  const mode=a.hop>0?'happy':((T+a.i*1.3)%4.1<.13?'blink':'open');
  if(a.walk||a.hop>0){
    const p=a.ph,b=Math.abs(Math.sin(p))*1.6;
    tail([-19,-19-b,-33,-21,-27,-38,-35+Math.sin(p*.5)*4,-46],k.tail);
    const leg=(x,o,f)=>{const s=Math.sin(p+o)*5.5;g.beginPath();g.moveTo(x-4,-11);g.lineTo(x-4+s,-2.6);g.quadraticCurveTo(x+s,1.6,x+4.6+s,-2.6);g.lineTo(x+4,-11);fs(f)};
    const lc=k.m==='point'||k.m==='tux'?k.a:k.b;
    leg(-9,Math.PI,lc);leg(14,0,lc);
    inked(()=>el(0,-17-b,23.5,12.8),k.b,()=>marks(k,0,-17-b,23.5,12.8));
    leg(-16,0,lc);leg(8,Math.PI,lc);
    scarf(k,15,-19-b,12);head(k,19,-31-b,3,0,mode);
  }else if(a.sit>9){
    const b=Math.sin(T*1.7+a.i)*.7;
    inked(()=>el(-3,-12-b/2,25,12.5+b/2),k.b,()=>marks(k,-3,-12,25,12.5));
    tail([-24,-8,-30,2,-14,1,-3,-2],k.tail);scarf(k,13,-7,12);head(k,15,-13,0,1,'sleep');
    g.scale(a.f,1);g.fillStyle='#7d5a6a';g.font='600 11px Mali';const q=(T*.5+a.i*.3)%1;g.globalAlpha=Math.sin(q*Math.PI);g.fillText('z',a.f*24,-30-q*12);g.globalAlpha=1;
  }else{
    tail([-10,-5,-27,-1,-29,-12,-24+Math.sin(T*2+a.i)*3,-21],k.tail);
    inked(()=>{g.beginPath();g.moveTo(-9,-28);g.bezierCurveTo(-17,-18,-19,-1,-12,0);g.lineTo(12,0);g.bezierCurveTo(19,-1,16,-18,10,-28);g.closePath()},k.b,()=>{
    if(k.m==='tux'||k.belly){g.fillStyle=k.belly||k.a;el(2,-10,8,14);g.fill()}if(k.m==='calico'||k.m==='cow'){g.fillStyle=k.a;el(-14,-12,9,9);g.fill()}if(k.m==='tabby'){g.strokeStyle=k.a;g.lineWidth=3;[-16,-10].forEach(y=>{g.beginPath();g.moveTo(-18,y);g.lineTo(-10,y+1);g.moveTo(18,y);g.lineTo(12,y+1);g.stroke()})}});
    const pc=k.m==='point'||k.m==='tux'?k.a:k.b;el(-4.6,-2,5.2,3.6);fs(pc);el(5.6,-2,5.2,3.6);fs(pc);
    scarf(k,0,-25,12.5);head(k,1,-37,near?lookX:Math.sin(T*.6+a.i)*2,near?lookY:0,mode);
  }
  g.restore();
}

/* ---------- bunga tugas, kelopak ---------- */
const bloom=[];let petals=[],bits=[];
const spot=i=>[lerp(xMin(),xMax(),(i*.382+.09)%1),lerp(H*.66,H*.765,(i*.618+.35)%1)];
function drawFlower(i){
  const [x,y]=spot(i),b=bloom[i]||0,e=b<1?1-Math.pow(1-b,3)*Math.cos(b*9):1,sw=Math.sin(T*1.3+i)*.05;
  g.save();g.translate(x,y);g.scale(S*1.15,S*1.15);g.rotate(sw);g.lineCap='round';g.strokeStyle='#6fa052';g.lineWidth=2.6;const hh=15+13*e;
  g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(3,-hh*.5,0,-hh);g.stroke();
  g.fillStyle='#93c86c';g.strokeStyle='#6fa052';g.lineWidth=1.2;[-1,1].forEach(s=>{g.beginPath();g.ellipse(s*6,-6,6,2.7,-s*.5,0,TAU);g.fill();g.stroke()});
  if(e>.12){sakura(g,0,-hh,12*e,0,['#ff9db5','#fff3b8','#c9b6f0','#ffb98f','#ffffff'][i%5]);g.fillStyle='#ffd968';el(0,-hh,3.2*e,3.2*e);g.fill();g.strokeStyle='#d9a53c';g.lineWidth=1;g.stroke()}
  else{el(0,-hh-2,3.8,5.2);g.fillStyle='#f7b3c1';g.fill();g.strokeStyle='#d77f95';g.lineWidth=1.3;g.stroke()}
  g.restore();
}
function celebrate(i){const [x,y]=spot(i);for(let n=0;n<16;n++){const a=Math.random()*TAU,v=(40+Math.random()*70)*S;bits.push({x,y:y-30*S,vx:Math.cos(a)*v,vy:Math.sin(a)*v-50*S,l:1.3,r:Math.random()*6})}
  cats.forEach((c,n)=>{c.hop=.45+n*.05;c.sit=0})}
function petalShape(x,y,r,rot,a){g.save();g.globalAlpha=a;g.translate(x,y);g.rotate(rot);g.scale(1,.62);g.fillStyle='#f79db2';g.beginPath();g.moveTo(0,-r);g.bezierCurveTo(r,-r*.6,r*.8,r*.8,0,r);g.bezierCurveTo(-r*.8,r*.8,-r,-r*.6,0,-r);g.fill();g.restore()}

function step(dt){
  T+=dt;const n=cats.length;
  cats.forEach(a=>{
    if(ptr.on){const an=a.i/n*TAU+.5,r=(58+(a.i%3)*30)*S;a.tx=clamp(ptr.x+Math.cos(an)*r*1.35,xMin(),xMax());a.ty=clamp(clamp(ptr.y+18*S,yMin(),yMax())+Math.sin(an)*r*.5,yMin(),yMax())}
    else if(!a.walk&&(a.wait-=dt)<0){a.wait=4+Math.random()*9;a.tx=lerp(xMin(),xMax(),Math.random());a.ty=lerp(yMin(),yMax(),Math.random())}
    const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);
    if(a.hop>0)a.hop-=dt;
    a.walk=a.walk?d>5*S:d>20*S;
    if(a.walk){const v=Math.min(d*2.6,(ptr.on?165+a.i*9:48)*S);a.x+=dx/d*v*dt;a.y+=dy/d*v*dt;a.ph+=dt*(4+v/S*.075);if(Math.abs(dx)>4)a.f=Math.sign(dx);a.sit=0}
    else{a.sit+=dt;if(ptr.on){a.sit=Math.min(a.sit,2);if(Math.abs(ptr.x-a.x)>12*S)a.f=Math.sign(ptr.x-a.x)}}
  });
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=cats[i],b=cats[j],dx=b.x-a.x,dy=(b.y-a.y)*2,d=Math.hypot(dx,dy)||1,m=46*S;if(d<m){const k=(m-d)/d*.5*Math.min(1,dt*5);a.x-=dx*k;b.x+=dx*k;a.y=clamp(a.y-dy*k*.5,yMin(),yMax());b.y=clamp(b.y+dy*k*.5,yMin(),yMax())}}
  tasks.forEach((k,i)=>{const b=bloom[i]??(k.done?1:0);bloom[i]=clamp(b+(k.done?dt*1.1:-dt*2),0,1)});
  petals.forEach(p=>{p.x-=(12+p.r*3)*S*dt+Math.sin(T+p.o)*.3;p.y+=(13+p.r*2)*S*dt;if(p.y>H+8||p.x<-10){p.x=Math.random()*W*1.2;p.y=-10}});
  bits=bits.filter(b=>(b.l-=dt)>0);bits.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=110*S*dt});
}
function draw(){
  g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0);g.setTransform(dpr,0,0,dpr,0,0);
  const items=cats.map(a=>[a.y,()=>drawCat(a)]);tasks.forEach((k,i)=>items.push([spot(i)[1],()=>drawFlower(i)]));
  items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
  petals.forEach(p=>petalShape(p.x,p.y,p.r*S,T*.8+p.o,.9));bits.forEach(b=>petalShape(b.x,b.y,5*S,b.r+T*3,Math.min(1,b.l)));
}
function resize(){
  const r=cv.getBoundingClientRect(),ow=W,oh=H;if(!r.width||(r.width===W&&r.height===H))return;
  W=r.width;H=r.height;S=H/350;if(W<600)S*=.86;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;paintBackground();
  cats.forEach(a=>{if(ow){a.x*=W/ow;a.y*=H/oh}else{a.x=lerp(xMin(),xMax(),a.u);a.y=lerp(yMin(),yMax(),a.v)}a.tx=a.x;a.ty=a.y});
  petals=Array.from({length:Math.round(clamp(W/45,9,26))},(_,i)=>({x:Math.random()*W,y:Math.random()*H,r:3+Math.random()*2.6,o:i}));draw();
}
const scene=host;
const setPtr=e=>{const r=cv.getBoundingClientRect();ptr.on=true;ptr.x=e.clientX-r.left;ptr.y=e.clientY-r.top};
const onDown=e=>{setPtr(e);cats.forEach(c=>{if(Math.hypot(c.x-ptr.x,c.y-20*S-ptr.y)<36*S)c.hop=.45})};
const onLeave=()=>{ptr.on=false;cats.forEach((c,i)=>{c.wait=1+i;c.tx=c.x;c.ty=c.y})};
scene.addEventListener('pointermove',setPtr);
scene.addEventListener('pointerdown',onDown);
scene.addEventListener('pointerleave',onLeave);
const ro=new ResizeObserver(resize);ro.observe(cv);resize();
/* hemat baterai: 30 fps, berhenti kalau tab/banner tidak terlihat */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let vis=true,last=0,raf=0;const io=new IntersectionObserver(e=>vis=e[0].isIntersecting);io.observe(cv);
function loop(t){raf=requestAnimationFrame(loop);if(!vis||document.hidden||t-last<31)return;const dt=Math.min(.05,(t-last)/1000);last=t;step(dt);draw()}
if(calm){petals=[];cats.forEach(c=>c.sit=3);draw()}
else raf=requestAnimationFrame(loop);

function setFlowers(list){
  const old=new Map(tasks.map((k,i)=>[k.id,bloom[i]]));
  tasks=list.map(f=>({id:f.id,done:f.done}));
  bloom.length=0;tasks.forEach((k,i)=>{bloom[i]=old.has(k.id)?old.get(k.id):(k.done?1:0)});
  if(calm){tasks.forEach((k,i)=>bloom[i]=+k.done);cats.forEach(c=>c.hop=0);bits=[];}
  if(W)draw();
}
return {
  setFlowers,
  /** Tugas baru selesai: kelopak beterbangan dan kucing melompat. */
  celebrate(id){const i=tasks.findIndex(k=>k.id===id);if(i<0)return;if(calm)return;celebrate(i)},
  setSky(s){if(s===sky)return;sky=s;if(W){paintBackground();draw()}},
  destroy(){cancelAnimationFrame(raf);ro.disconnect();io.disconnect();scene.removeEventListener('pointermove',setPtr);scene.removeEventListener('pointerdown',onDown);scene.removeEventListener('pointerleave',onLeave)},
}
}
