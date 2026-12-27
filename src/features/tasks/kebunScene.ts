// @ts-nocheck
/*
 * Kebun tugas (kotak kanan di halaman Tugas).
 * Kode gambar & gerakannya DISALIN dari kebun-tugas.html, lalu dibungkus jadi fungsi supaya bisa dipakai React.
 * Perubahan dari file asli:
 *  - daftar tanaman diisi dari tugas hari ini (setTasks), bukan data contoh & tombol demo;
 *  - suasana langit diatur lewat setSky() (ikut suasana halaman);
 *  - teks judul/angka/tombol dibuat oleh React (TasksPage.tsx);
 *  - ada destroy() untuk berhenti saat pindah halaman.
 * (Tanda @ts-nocheck: kode asli JavaScript biasa, tidak diberi tipe satu-satu.)
 */
export type KebunSky = 'siang' | 'sore' | 'malam'
/** t = nama tugas, done = selesai (mekar), hot = prioritas tinggi (diberi bendera). */
export type KebunTask = { id: string; t: string; done: boolean; hot?: boolean }
export const KEBUN_MAKS = 12

export function startKebun(cv: HTMLCanvasElement, label: HTMLElement, initialSky: KebunSky) {
let sky = initialSky, tugas = [], pertama = true

const g=cv.getContext('2d');
const LINE='#8c6660',TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rng=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,((s^s>>>14)>>>0)/4294967296));
let W=0,H=0,S=1,dpr=1,T=0,langit=null,depan=null,awan=[],lampion=[];const ptr={on:false,x:0,y:0};
function sakura(c,x,y,r,rot,col){
  c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.strokeStyle='#dd8ba0';c.lineWidth=Math.max(.7,r*.11);
  for(let i=0;i<5;i++){c.rotate(TAU/5);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.75,-r*.45,-r*.5,-r*1.05,-r*.1,-r);c.lineTo(0,-r*.86);c.lineTo(r*.1,-r);c.bezierCurveTo(r*.5,-r*1.05,r*.75,-r*.45,0,0);c.fill();c.stroke()}
  c.fillStyle='#e8718f';c.beginPath();c.arc(0,0,r*.2,0,TAU);c.fill();c.restore();
}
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
  if(k.hat){el(0,-12,18,4.4);fs('#ffd978');g.beginPath();g.moveTo(-10.500,-13);g.bezierCurveTo(-10,-27,10,-27,10.500,-13);g.closePath();fs('#ffe59c');g.fillStyle='#b8436a';g.fillRect(-9.8,-16.8,19.6,3.2)}
  if(k.flower){sakura(g,13,-13,7.5,.2,'#ffb3c4');g.fillStyle='#ffd968';el(13,-13,2.3,2.3);g.fill()}
  g.restore();
}
function scarf(k,x,y,w){if(!k.scarf)return;g.beginPath();g.ellipse(x,y,w,4.3,0,0,TAU);fs(k.scarf);g.beginPath();g.roundRect(x-w*.65,y,7,12,3);fs(k.scarf)}
function drawCat(a){
  const k=a.c,z=S,hp=a.hop>0?Math.sin(Math.min(1,a.hop/.45)*Math.PI)*15:0;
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



const SOIL=[.665,.815,.955],URUT=[1,2,0],KOL=4,MAKS=12;
const skala=r=>S*[.84,1,1.14][r];
const petak=i=>{const r=URUT[Math.floor(i/KOL)],k=i%KOL,m=[.13,.09,.05][r];return{r,x:W*lerp(m+.07,1-m-.07,k/(KOL-1)),y:H*SOIL[r]}};
const jalur=r=>H*(SOIL[r]+[.062,.058,.03][r]);
/* ---------- latar ---------- */
const lembar=()=>{const c=document.createElement('canvas');c.width=W*dpr;c.height=H*dpr;const q=c.getContext('2d');q.scale(dpr,dpr);q.lineJoin=q.lineCap='round';return[c,q]};
function puffs(c,pts,fill,stroke,lw){c.fillStyle=stroke;pts.forEach(p=>{c.beginPath();c.arc(p[0],p[1],p[2]+lw,0,TAU);c.fill()});c.fillStyle=fill;pts.forEach(p=>{c.beginPath();c.arc(p[0],p[1],p[2],0,TAU);c.fill()})}
function lukis(){
  const R=rng(7),hz=H*.5;let c,q;lampion=[];
  [langit,c]=lembar();q=c.createLinearGradient(0,0,0,hz);({siang:['#b9e1f7','#fdf1f3'],sore:['#ff9f94','#ffe2b5'],malam:['#2c2f6e','#7a76bd']})[sky].forEach((x,i)=>q.addColorStop(i,x));c.fillStyle=q;c.fillRect(0,0,W,H);
  const mx=W*.84,my=H*.105,gl=(k,x,y,r,col)=>{const e=k.createRadialGradient(x,y,0,x,y,r);e.addColorStop(0,col);e.addColorStop(1,col.slice(0,7)+'00');k.fillStyle=e;k.fillRect(x-r,y-r,2*r,2*r)};
  if(sky==='malam'){c.fillStyle='#fff6d8';for(let i=0;i<46;i++){const x=R()*W,y=R()*hz*.8;if(x<W*.68&&y>16*S&&y<H*.34)continue;c.globalAlpha=.4+R()*.6;c.beginPath();c.arc(x,y,(.7+R()*1.1)*S,0,TAU);c.fill()}c.globalAlpha=1}
  gl(c,mx,my,95*S,sky==='malam'?'#fff3c4aa':'#fff3b8ee');c.fillStyle=sky==='malam'?'#fff3c4':sky==='sore'?'#ffd98a':'#ffe58f';c.beginPath();c.arc(mx,my,25*S,0,TAU);c.fill();
  [depan,c]=lembar();
  const bukit=(y,a,l,o,f)=>{c.beginPath();c.moveTo(-4,H);for(let x=-4;x<=W+4;x+=6)c.lineTo(x,y-Math.sin(x/(l*S)+o)*a*S);c.lineTo(W+4,H);c.closePath();c.fillStyle=f;c.fill();c.strokeStyle='#8db876';c.lineWidth=1.6*S;c.stroke()};
  bukit(H*.445,16,110,.6,'#d2ebbb');bukit(H*.485,12,78,2.6,'#bfe0a2');
  for(let x=W*.4;x<W*.74;x+=24*S){const r=(9+R()*7)*S,y=H*.482,p=R()<.5;puffs(c,[[x,y-r*.5,r],[x+r,y-r*.2,r*.7],[x-r,y-r*.2,r*.7]],p?'#f9c3cf':'#a8d28c',p?'#df93a5':'#7fae68',1.2*S)}
  // pohon sakura: batang melengkung bercabang, bunga bergerombol di ujung cabang (gaya sama dengan pohon di taman Beranda)
  const tx=W*.82,ty=H*.55,fx=tx-2*S,fy=ty-66*S,P=(u,v)=>[tx+u*S,ty-v*S];
  // cabang: [mulai, lengkung, ujung, tebal] dalam satuan relatif ke pangkal pohon
  const cab=[[[-2,62],[-34,116],[-92,132],9],[[-2,62],[-12,128],[-28,186],9],[[-2,62],[28,110],[50,146],8.500],[[-50,110],[-66,148],[-76,172],4.500],[[18,98],[40,110],[64,116],5]];
  const titikCab=(b,t)=>{const a=P(...b[0]),m=P(...b[1]),z=P(...b[2]),u=1-t;return[u*u*a[0]+2*u*t*m[0]+t*t*z[0],u*u*a[1]+2*u*t*m[1]+t*t*z[1]]};
  const gum=[];cab.forEach((b,j)=>{for(let t=.5;t<=1.001;t+=.25){const q=titikCab(b,t),k=t>.9?1:.75;for(let n=0;n<(t>.9?4:2);n++)gum.push([q[0]+(R()-.5)*38*S*k,q[1]+(R()-.6)*28*S*k,(12+R()*10)*S*k,j])}});
  [[-44,150],[-14,158],[16,142],[-62,128]].forEach(([u,v])=>gum.push([...P(u+(R()-.5)*10,v+(R()-.5)*8),(15+R()*6)*S])); // isi tengah supaya tidak bolong
  puffs(c,gum.map(p=>[p[0]+4*S,p[1]+5*S,p[2]]),'#f4b3c3','#e79fb1',1.300*S); // bayangan gerombolan
  // batang: pangkal melebar, menyempit ke percabangan
  [['#71504c',2.600],['#a98078',0]].forEach(([st,e])=>cab.forEach(b=>{for(let n=0;n<12;n++){const a=titikCab(b,n/12),z=titikCab(b,(n+1)/12);c.strokeStyle=st;c.lineWidth=(lerp(b[3],2,n/12)+e)*S;c.beginPath();c.moveTo(...a);c.lineTo(...z);c.stroke()}}));
  c.beginPath();c.moveTo(tx-24*S,ty+2*S);c.bezierCurveTo(tx-10*S,ty-12*S,tx-12*S,ty-40*S,fx-6*S,fy-2*S);c.lineTo(fx+6*S,fy-2*S);c.bezierCurveTo(tx+10*S,ty-38*S,tx+9*S,ty-12*S,tx+26*S,ty+2*S);c.closePath();
  c.fillStyle='#a98078';c.fill();
  // garis tepi batang hanya di kiri & kanan, supaya batang menyatu dengan cabang (tanpa garis "tutup" di atas)
  c.strokeStyle='#71504c';c.lineWidth=2.200*S;c.beginPath();c.moveTo(tx-24*S,ty+2*S);c.bezierCurveTo(tx-10*S,ty-12*S,tx-12*S,ty-40*S,fx-6*S,fy-2*S);c.moveTo(fx+6*S,fy-2*S);c.bezierCurveTo(tx+10*S,ty-38*S,tx+9*S,ty-12*S,tx+26*S,ty+2*S);c.stroke();
  c.strokeStyle='#8f6962';c.lineWidth=1.500*S;[[-6,8,-4,40],[6,14,4,48]].forEach(l=>{c.beginPath();c.moveTo(...P(l[0],l[1]));c.quadraticCurveTo(...P(l[0]+3,(l[1]+l[3])/2),...P(l[2],l[3]));c.stroke()});
  puffs(c,gum,'#fbcbd6','#e79fb1',1.500*S);c.fillStyle='#fde0e6';gum.forEach((p,i)=>{if(i%2){c.beginPath();c.arc(p[0]-p[2]*.25,p[1]-p[2]*.3,p[2]*.45,0,TAU);c.fill()}});
  gum.forEach((p,i)=>{if(R()<.8)sakura(c,p[0]+(R()-.5)*p[2],p[1]+(R()-.5)*p[2],(5.500+R()*3.500)*S,R()*6,i%3?'#fff1f4':'#fbb9c8');
    if(R()<.14){c.save();c.translate(p[0]+(R()-.5)*p[2],p[1]+p[2]*.75);c.rotate(R()*3);c.fillStyle='#9dcf77';c.strokeStyle='#6b9a4d';c.lineWidth=1*S;c.beginPath();c.ellipse(0,0,6*S,2.600*S,0,0,TAU);c.fill();c.stroke();c.restore()}});
  // rumah kaca berkuping kucing
  const gx=W*.075,gy=H*.548,gw=136*S,gh=66*S;c.strokeStyle='#7a4f4a';c.lineWidth=2.600*S;
  [[.04,-1],[.96,1]].forEach(([u,d])=>{c.beginPath();c.moveTo(gx+gw*u-d*30*S,gy-gh-26*S);c.lineTo(gx+gw*u+d*1*S,gy-gh-50*S);c.lineTo(gx+gw*u+d*3*S,gy-gh-2*S);c.closePath();c.fillStyle='#ff9fb4';c.fill();c.stroke()});
  c.beginPath();c.moveTo(gx,gy);c.lineTo(gx,gy-gh);c.quadraticCurveTo(gx+gw/2,gy-gh-72*S,gx+gw,gy-gh);c.lineTo(gx+gw,gy);c.closePath();c.fillStyle='#e6f7fb';c.fill();c.save();c.clip();
  c.fillStyle='#a8d99a';for(let i=0;i<8;i++){c.beginPath();c.arc(gx+(i+.4)*gw/7.500,gy-8*S,(13+R()*11)*S,0,TAU);c.fill()}for(let i=0;i<7;i++)sakura(c,gx+(i+.6)*gw/7.200,gy-(18+R()*20)*S,7*S,R()*6,['#ff9db5','#fff3b8','#d3c1f3'][i%3]);
  c.fillStyle='#ffffff70';c.beginPath();c.moveTo(gx+16*S,gy);c.lineTo(gx+58*S,gy-150*S);c.lineTo(gx+80*S,gy-150*S);c.lineTo(gx+38*S,gy);c.fill();c.restore();
  c.strokeStyle='#fffaf3';c.lineWidth=4*S;c.beginPath();c.moveTo(gx+2*S,gy-gh);c.lineTo(gx+gw-2*S,gy-gh);[.33,.67].forEach(u=>{c.moveTo(gx+gw*u,gy);c.lineTo(gx+gw*u,gy-gh-28*S)});c.stroke();c.beginPath();c.moveTo(gx,gy);c.lineTo(gx,gy-gh);c.quadraticCurveTo(gx+gw/2,gy-gh-72*S,gx+gw,gy-gh);c.lineTo(gx+gw,gy);c.closePath();c.strokeStyle='#7a4f4a';c.lineWidth=2.600*S;c.stroke();lampion.push([gx+gw/2,gy-gh*.6,110*S]);
  // tanah + pagar
  c.beginPath();c.moveTo(-4,H+4);for(let x=-4;x<=W+4;x+=8)c.lineTo(x,H*.55+Math.sin(x/(60*S))*3*S);c.lineTo(W+4,H+4);c.closePath();c.fillStyle='#c4e49f';c.fill();c.strokeStyle='#8db876';c.lineWidth=1.600*S;c.stroke();
  c.strokeStyle='#c79f94';c.lineWidth=1.800*S;c.fillStyle='#fffaf6';[-17,-31].forEach(y=>{c.beginPath();c.roundRect(-8,H*.572+y*S,W+16,6*S,3*S);c.fill();c.stroke()});
  for(let x=6*S;x<W;x+=25*S){const y=H*.572;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-34*S);c.lineTo(x+3*S,y-43*S);c.lineTo(x+7*S,y-37*S);c.lineTo(x+11*S,y-43*S);c.lineTo(x+14*S,y-34*S);c.lineTo(x+14*S,y);c.closePath();c.fill();c.stroke()}
  c.strokeStyle='#97c275';c.lineWidth=1.600*S;for(let i=0;i<60;i++){const x=R()*W,y=lerp(H*.59,H,R());c.beginPath();c.moveTo(x-3*S,y-5*S);c.lineTo(x,y);c.lineTo(x+3*S,y-6*S);c.stroke()}
  // bedengan
  SOIL.forEach((v,r)=>{const m=[.08,.045,.01][r]*W,y=H*v,h=[11,14,16][r]*S;c.beginPath();for(let a=0;a<=TAU+.01;a+=.05){const cx=Math.cos(a),sx=Math.sin(a),e=Math.sign(cx)*Math.pow(Math.abs(cx),.32);c.lineTo(W/2+e*(W/2-m),y+sx*h*(1+.07*Math.sin(a*17+r)))}c.closePath();c.fillStyle='#b98463';c.fill();c.strokeStyle='#8a5a44';c.lineWidth=2.200*S;c.stroke();
   c.fillStyle='#d3a07d';for(let i=0;i<20;i++){c.beginPath();c.ellipse(lerp(m+22*S,W-m-22*S,R()),y+(R()-.55)*h*1.100,(3+R()*5)*S,1.700*S,0,0,TAU);c.fill()}
   for(let k=0;k<KOL;k++){const p=petak(URUT.indexOf(r)*KOL+k);c.fillStyle='#99674c';c.beginPath();c.ellipse(p.x,y-1*S,15*S,4.600*S,0,0,TAU);c.fill()}});
  if(sky!=='siang'){const [t,k]=lembar();k.drawImage(depan,0,0,W,H);k.globalCompositeOperation='multiply';q=k.createLinearGradient(0,H*.3,0,H);(sky==='malam'?['#6a6cb8','#8186c4']:['#ffc4a8','#ffd9bf']).forEach((x,i)=>q.addColorStop(i,x));k.fillStyle=q;k.fillRect(0,0,W,H);k.globalCompositeOperation='destination-in';k.drawImage(depan,0,0,W,H);k.globalCompositeOperation='source-over';if(sky==='malam')lampion.forEach(l=>gl(k,l[0],l[1],l[2],'#ffdf85bb'));depan=t}
}
/* ---------- tanaman: tunas = belum selesai, mekar = selesai ---------- */
const lapis=(n,rx,ry,d,f,s)=>{g.fillStyle=f;g.strokeStyle=s;g.lineWidth=1.500;for(let i=0;i<n;i++){g.save();g.rotate(i*TAU/n);g.beginPath();g.ellipse(0,-d,rx,ry,0,0,TAU);g.fill();g.stroke();g.restore()}};
const titik=(x,y,r,f,s)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=f;g.fill();if(s){g.strokeStyle=s;g.lineWidth=1.500;g.stroke()}};
const BUNGA=[
 ()=>{g.beginPath();g.moveTo(-13,-9);g.quadraticCurveTo(-9,-6,-6.500,-15);g.quadraticCurveTo(-3,-8,0,-17);g.quadraticCurveTo(3,-8,6.500,-15);g.quadraticCurveTo(9,-6,13,-9);g.bezierCurveTo(16,8,8,14,0,14);g.bezierCurveTo(-8,14,-16,8,-13,-9);g.fillStyle='#ff7f9f';g.fill();g.strokeStyle='#c24c69';g.lineWidth=1.800;g.stroke();g.fillStyle='#ffb3c4';g.beginPath();g.ellipse(-6,2,2.400,6,.2,0,TAU);g.fill()},
 ()=>{lapis(12,3.600,8,11,'#fff','#d5a9b3');titik(0,0,6,'#ffd34f','#d9a53c')},
 ()=>{lapis(13,4,9,14,'#ffc93d','#d98f1f');titik(0,0,9.500,'#8a5a44','#6b4232');[[-3,-3],[3,-3],[0,1],[-4,3],[4,3]].forEach(p=>titik(p[0],p[1],1.200,'#c98a5f'))},
 ()=>{sakura(g,0,0,18,0,'#ff9db5');titik(0,0,4.600,'#ffe07a','#d9a53c')},
 ()=>{for(let r=0;r<5;r++)for(let i=0;i<(r<4?3:1);i++)titik((r<4?(i-1)*(8-r*1.200):0),9-r*7,5.200,i%2?'#b79cf0':'#cdb8f7','#8a6cc9')},
 ()=>{lapis(6,6.500,8,9,'#ffa877','#d4713c');lapis(5,4,5,5,'#ffcf9c','#e08a52');titik(0,0,3.400,'#fff3b8')}];
const tumbuh=[],goyang=[];
function tanaman(i){
  const k=tugas[i],p=petak(i),v=tumbuh[i]||0,z=skala(p.r)*1.250,m=clamp((v-.42)/.58,0,1),e=m<1?1-Math.pow(1-m,3)*Math.cos(m*8):1,a=clamp(v/.42,0,1),hh=6+a*20+m*16;
  g.save();g.translate(p.x,p.y);g.scale(z,z);g.lineCap=g.lineJoin='round';if(k.hot&&!k.done&&a>.5){g.strokeStyle='#8a5a44';g.lineWidth=2.400;g.beginPath();g.moveTo(19,2);g.lineTo(19,-31);g.stroke();g.beginPath();g.moveTo(19,-31);g.lineTo(35,-25);g.lineTo(19,-18);g.closePath();g.fillStyle='#ff7f9f';g.fill();g.strokeStyle='#b8436a';g.lineWidth=1.600;g.stroke()}
  g.rotate(Math.sin(T*1.400+i*1.700)*.045+(goyang[i]>0?Math.sin(goyang[i]*22)*.13*goyang[i]:0));
  g.strokeStyle='#5e9a45';g.lineWidth=3.400;g.beginPath();g.moveTo(0,1);g.quadraticCurveTo(2.500,-hh/2,0,-hh);g.stroke();
  g.fillStyle='#93cc6c';g.strokeStyle='#5e9a45';g.lineWidth=1.600;[-1,1].forEach(s=>{const l=6+a*7+m*2;g.save();g.translate(0,-hh*(m>.2?.3:.62));g.rotate(-s*(.5-m*.1));g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(s*l*.7,-8,s*l*1.500,-1);g.quadraticCurveTo(s*l*.7,5,0,0);g.fill();g.stroke();g.restore()});
  g.translate(0,-hh);if(m>.02){g.scale(e*1.080,e*1.080);BUNGA[i%6]()}else if(a>.6){g.beginPath();g.ellipse(0,-4,4.600*a,6.600*a,0,0,TAU);g.fillStyle=['#ff9db5','#fff3d0','#ffd76a','#ffb3c4','#cdb8f7','#ffb98f'][i%6];g.fill();g.strokeStyle='#8a6a55';g.lineWidth=1.400;g.stroke()}
  g.restore();
}
/* ---------- kucing tukang kebun + temannya ---------- */
const tukang={c:{b:'#f8c07e',m:'tabby',a:'#dd8f48',tail:'#f8c07e',belly:'#fff4e2',hat:true},i:0,x:0,y:0,f:1,ph:0,sit:0,hop:0,walk:false,tuju:-1,siram:0,jeda:.6};
const teman={c:{b:'#c9c4c8',m:'tabby',a:'#96909a',tail:'#c9c4c8',belly:'#fbf8f8',scarf:'#8fc1e3'},i:1,x:0,y:0,f:-1,ph:2,sit:0,hop:0,walk:false,tx:0,ty:0,jeda:3};
let tetes=[],serpih=[],kupu=[{o:0},{o:2.500},{o:4.400}],pelangi=0;
const n=()=>Math.min(tugas.length,MAKS),beres=()=>tugas.length>0&&tugas.every(k=>k.done);
function jalan(a,x,y,v,dt){const dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy);if(d<3*S){a.walk=false;return true}const m=Math.min(d,v*S*dt);a.x+=dx/d*m;a.y+=dy/d*m;a.ph+=dt*(4+v*.075);a.walk=true;a.sit=0;if(Math.abs(dx)>3)a.f=Math.sign(dx);return false}
function step(dt){
  T+=dt;[tukang,teman].forEach(a=>{if(a.hop>0)a.hop-=dt});
  const t=tukang;if(t.tuju>=n()||(t.tuju>=0&&tugas[t.tuju].done&&!t.siram))t.tuju=-1;
  if(t.siram>0){t.siram-=dt;t.sit=0;const p=petak(t.tuju);if(p&&Math.random()<dt*34)tetes.push({x:t.x+t.f*(56+Math.random()*13)*skala(p.r),y:t.y-24*skala(p.r),v:20,b:p.y+2});goyang[t.tuju]=.5;if(t.siram<=0){t.siram=0;t.jeda=1.500;t.tuju=-1}}
  else if(t.tuju>=0){const p=petak(t.tuju),s=p.x>W*.45?1:-1,d=60*skala(p.r);if(jalan(t,p.x-s*d,jalur(p.r),62,dt)){t.f=s;t.siram=2.600}}
  else{t.sit+=dt;t.walk=false;if((t.jeda-=dt)<0){const o=[];for(let i=0;i<n();i++)if(!tugas[i].done)o.push(i);if(o.length)t.tuju=o[Math.floor(Math.random()*o.length)];else{t.jeda=3;if(tugas.length)t.hop=.45;else if(jalan(t,W*.36,H*.875,60,.001))t.jeda=9}}
    if(!tugas.length){if(!jalan(t,W*.38,H*.885,60,dt)){}else t.sit=Math.min(t.sit,4)}}
  const m=teman;if(!tugas.length){if(jalan(m,W*.66,H*.9,52,dt)){m.f=-1;m.sit=Math.max(m.sit+dt,m.sit>1?9.100:0)}}
  else if(m.walk||(m.jeda-=dt)<0){if(!m.walk){const r=Math.floor(Math.random()*3);m.tx=lerp(.14,.86,Math.random())*W;m.ty=jalur(r);m.jeda=5+Math.random()*7}jalan(m,m.tx,m.ty,38,dt)}else m.sit+=dt;
  for(let i=0;i<n();i++){const to=tugas[i].done?1:.42,v=tumbuh[i]||0;tumbuh[i]=v<to?Math.min(to,v+dt*.75):Math.max(to,v-dt*1.500);if(goyang[i]>0)goyang[i]-=dt}
  tetes=tetes.filter(d=>(d.v+=420*S*dt,d.y+=d.v*dt)<d.b);serpih=serpih.filter(b=>(b.l-=dt)>0);serpih.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=90*S*dt});
  pelangi=clamp(pelangi+(beres()?dt*.8:-dt*2),0,1);awan.forEach(a=>{a.x+=a.v*dt*S;if(a.x>W+70*S)a.x=-70*S});
}
function kaleng(a){const r=skala(2)*lerp(.8,1,(a.y/H-.68)/.3);g.save();g.translate(a.x+a.f*41*r,a.y-31*r);g.scale(a.f*r,r);g.rotate(a.siram>0?.42+Math.sin(T*6)*.04:-.05);g.lineJoin=g.lineCap='round';g.strokeStyle='#5f8fa8';g.lineWidth=3;g.beginPath();g.moveTo(-8,-6);g.bezierCurveTo(-22,-14,-20,8,-8,6);g.stroke();g.lineWidth=1.800;g.fillStyle='#8fd0e8';g.beginPath();g.moveTo(8,5);g.lineTo(21,-7);g.lineTo(25,-3);g.lineTo(8,10);g.closePath();g.fill();g.stroke();g.beginPath();g.roundRect(-10,-9,20,20,4);g.fill();g.stroke();g.beginPath();g.ellipse(24,-6,2.800,6,.7,0,TAU);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(-4,0,2,5,0,0,TAU);g.fill();g.restore()}
function draw(){
  g.setTransform(dpr,0,0,dpr,0,0);g.drawImage(langit,0,0,W,H);
  if(pelangi&&sky!=='malam'){g.lineWidth=8*S;['#ff9fb0','#ffc79a','#fff0a3','#b9e6a6','#a6d8f5','#cdbcf5'].forEach((c,i)=>{g.globalAlpha=pelangi*.75;g.strokeStyle=c;g.beginPath();g.arc(W*.6,H*.55,(182-i*7)*S*Math.min(1,W/(500*S)),Math.PI,Math.PI+Math.PI*pelangi);g.stroke()});g.globalAlpha=1}
  g.fillStyle=sky==='malam'?'#a5a2dc':sky==='sore'?'#ffece0':'#fff';awan.forEach(a=>{g.globalAlpha=sky==='malam'?.45:.95;g.beginPath();[[-24,0,13],[-6,-9,18],[15,-3,15],[30,3,9]].forEach(o=>{g.moveTo(a.x+(o[0]+o[2])*S*a.z,a.y+o[1]*S*a.z);g.arc(a.x+o[0]*S*a.z,a.y+o[1]*S*a.z,o[2]*S*a.z,0,TAU)});g.fill()});g.globalAlpha=1;
  g.drawImage(depan,0,0,W,H);
  const o=[];for(let i=0;i<n();i++)o.push([petak(i).y,()=>tanaman(i)]);
  const SS=S;[tukang,teman].forEach(a=>o.push([a.y,()=>{S=SS*lerp(.86,1.120,clamp((a.y/H-.72)/.26,0,1));drawCat(a);S=SS;if(a===tukang&&(a.siram>0||a.tuju>=0)&&a.hop<=0)kaleng(a)}]));
  if(!tugas.length)o.push([H*.884,papan]);o.sort((a,b)=>a[0]-b[0]).forEach(x=>x[1]());
  g.strokeStyle='#5fb4e0';g.lineWidth=2.200*S;g.lineCap='round';tetes.forEach(d=>{g.beginPath();g.moveTo(d.x,d.y-5*S);g.lineTo(d.x,d.y);g.stroke()});
  serpih.forEach(b=>{g.globalAlpha=Math.min(1,b.l*1.500);g.save();g.translate(b.x,b.y);g.rotate(b.r+T*4);g.fillStyle=b.c;g.beginPath();g.ellipse(0,0,5*S,3*S,0,0,TAU);g.fill();g.restore()});g.globalAlpha=1;
  if(sky==='malam')for(let i=0;i<11;i++){const x=W*(.5+.46*Math.sin(T*.13+i*2.100)),y=H*(.72+.17*Math.sin(T*.21+i*1.300)),k=.5+.5*Math.sin(T*1.800+i*2);g.globalAlpha=k*.35;titik(x,y,8*S,'#fff2a0');g.globalAlpha=k;titik(x,y,2.400*S,'#fff7c2')}
  else if(tugas.some(k=>k.done))kupu.forEach((k,i)=>{if(i&&!beres())return;const x=W*(.5+.38*Math.sin(T*.33+k.o)),y=H*(.63+.1*Math.sin(T*.7+k.o*2)),f=.35+.65*Math.abs(Math.sin(T*9+k.o));g.save();g.translate(x,y);g.rotate(.25);g.scale(S,S);g.strokeStyle='#8a5a6a';g.lineWidth=1.400;g.fillStyle=['#ffd968','#ff9db5','#b9a3f0'][i];[-1,1].forEach(s=>{g.beginPath();g.ellipse(s*7*f,-3,7*f,8,s*.4,0,TAU);g.fill();g.stroke();g.beginPath();g.ellipse(s*5*f,6,5*f,5,0,0,TAU);g.fill();g.stroke()});g.lineWidth=2.400;g.beginPath();g.moveTo(0,-6);g.lineTo(0,8);g.stroke();g.restore()});
  g.globalAlpha=1;
}
function papan(){g.save();g.translate(W*.17,H*.89);g.scale(S,S);g.lineJoin='round';g.strokeStyle='#8a5a44';g.lineWidth=2.200;g.fillStyle='#c98f6b';g.beginPath();g.rect(-4,-30,8,32);g.fill();g.stroke();g.rotate(-.05);g.fillStyle='#e9bd94';g.beginPath();g.roundRect(-44,-72,88,46,9);g.fill();g.stroke();g.fillStyle='#5b3a2c';g.font='800 14px Nunito';g.textAlign='center';g.fillText('Siap',0,-52);g.fillText('ditanam',0,-36);g.restore()}
/* ---------- sambungan ke data (pengganti tombol demo di file asli) ---------- */
function mekar(i){if(i>=MAKS)return;const p=petak(i);for(let q=0;q<20;q++){const a=Math.random()*TAU,v=(40+Math.random()*80)*S;serpih.push({x:p.x,y:p.y-42*S,vx:Math.cos(a)*v,vy:Math.sin(a)*v-50*S,l:1.200,r:a,c:['#ff9db5','#ffe07a','#fff','#cdb8f7'][q%4]})}[tukang,teman].forEach(a=>{a.hop=.45;a.sit=0});tukang.siram=0;tukang.tuju=-1;tukang.jeda=1}
cv.onpointermove=cv.onpointerdown=e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;ptr.on=true;ptr.x=x;ptr.y=y;let k=-1;for(let i=0;i<n();i++){const p=petak(i);if(Math.abs(p.x-x)<26*S&&y<p.y+12*S&&y>p.y-66*S)k=i}
 const l=label;l.classList.toggle('on',k>=0);if(k>=0){const p=petak(k);l.textContent=tugas[k].t;const q=document.createElement('small');q.textContent=tugas[k].done?'Udah mekar':'Masih tunas';l.append(q);l.style.left=clamp(p.x,108,W-108)+'px';l.style.top=p.y-74*S+'px';if(!(goyang[k]>0))goyang[k]=.5}};
cv.onpointerleave=()=>{ptr.on=false;label.classList.remove('on')};
function ukur(){const r=cv.getBoundingClientRect();if(!r.width)return;const w=W,h=H;W=r.width;H=r.height;S=Math.min(H/650,W/470);dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;if(w)[tukang,teman].forEach(a=>{a.x*=W/w;a.y*=H/h});else{tukang.x=W*.3;tukang.y=jalur(1);teman.x=W*.74;teman.y=jalur(2);awan=[{x:W*.52,y:H*.335,v:5,z:1},{x:W*.04,y:H*.385,v:3.500,z:.8},{x:W*.62,y:H*.05,v:4,z:.7}];tugas.forEach((k,i)=>tumbuh[i]=k.done?1:.42)}lukis();draw()}
const ro=new ResizeObserver(ukur);ro.observe(cv);ukur();document.fonts.ready.then(()=>{if(W)draw()});
/* 30 fps, berhenti kalau tidak kelihatan */
let kelihatan=true,last=0,raf=0,timer=0,mati=false;const io=new IntersectionObserver(e=>kelihatan=e[0].isIntersecting);io.observe(cv);
const diam=matchMedia('(prefers-reduced-motion:reduce)').matches;
function loop(t){if(mati)return;raf=requestAnimationFrame(loop);if(!kelihatan||document.hidden||t-last<31)return;const dt=Math.min(.05,(t-last)/1000);last=t;step(dt);draw()}
if(diam)timer=setInterval(()=>{for(let i=0;i<n();i++)tumbuh[i]=tugas[i].done?1:.42;serpih=[];if(W)draw()},300);else raf=requestAnimationFrame(loop);
return {
  /** Isi kebun dari tugas hari ini. Tugas baru = tukang kebun menyiram tunasnya; tugas yang baru selesai = mekar + kelopak meletup. */
  setTasks(list){
    const lama=new Map(tugas.map((k,i)=>[k.id,{k,v:tumbuh[i]||0,o:goyang[i]||0}]));
    const baru=list.map(k=>({id:k.id,t:k.t,done:k.done,hot:k.hot}));
    const tw=[],go=[];
    baru.forEach((k,i)=>{const p=lama.get(k.id);tw[i]=p?p.v:(pertama?(k.done?1:.42):0);go[i]=p?p.o:0});
    tugas=baru;tumbuh.length=0;tw.forEach((v,i)=>tumbuh[i]=v);goyang.length=0;go.forEach((v,i)=>goyang[i]=v);
    if(!pertama)baru.forEach((k,i)=>{const p=lama.get(k.id);if(!p){if(i<MAKS&&!tukang.siram)tukang.tuju=i}else if(k.done&&!p.k.done)mekar(i)});
    if(tukang.tuju>=n())tukang.tuju=-1;
    pertama=false;label.classList.remove('on');if(W)draw();
  },
  setSky(s){if(s===sky)return;sky=s;if(W){lukis();draw()}},
  destroy(){mati=true;cancelAnimationFrame(raf);clearInterval(timer);ro.disconnect();io.disconnect();cv.onpointermove=cv.onpointerdown=cv.onpointerleave=null},
}
}
