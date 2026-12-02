let use3d=false;
const sig=document.getElementById("sig");
const c=document.getElementById("c"),g=c.getContext("2d");
const flash=document.getElementById("flash"),intro=document.getElementById("intro");
const sheen=document.getElementById("sheen"),hx=document.getElementById("hx"),hy=document.getElementById("hy");
const R=(a,b)=>a+Math.random()*(b-a);
let _s=1;const sr=()=>(_s=(_s*16807)%2147483647)/2147483647;
let W,H,D,LW,LH,layers=[],state="intro",sceneA=0,speed=.0012,ws=0,ss=0;
let tx=0,ty=0,px=0,py=0,lastMove=0;
const t0=performance.now();
const NY={esb:{x:.64,g:.78,h:.5},chr:{x:.3,g:.78,h:.36}};
const tints=[[42,75],[38,30],[16,45],[0,0]];
const stars=Array.from({length:460},()=>({x:R(-1,1),y:R(-1,1),z:R(.03,1),k:Math.random(),c:tints[Math.floor(R(0,4))]}));
const dust=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),z:R(.3,1.5),sp:R(.01,.05)}));
const WC=["rgba(255,214,140,","rgba(255,238,205,","rgba(240,170,140,"];

function mk(depth,fn){const o=document.createElement("canvas");o.width=LW*D;o.height=LH*D;const x=o.getContext("2d");x.scale(D,D);fn(x,LW,LH);return{o,depth}}
function geo(w,h){const vw=w/1.3,vh=h/1.2,m=(w-vw)/2,mh=(h-vh)/2;return{vw,vh,m,mh,u:p=>m+p*vw,v:p=>mh+p*vh}}

function sky(x,w,h){
  const G=geo(w,h),f=p=>Math.min(1,(G.mh+p*G.vh)/h);
  const gr=x.createLinearGradient(0,0,0,h);
  [[0,"#02030a"],[f(.25),"#080b24"],[f(.5),"#1c1a45"],[f(.64),"#5b3a63"],[f(.72),"#d0866a"],[f(.78),"#f4bf8c"],[1,"#1a1020"]].forEach(a=>gr.addColorStop(a[0],a[1]));
  x.fillStyle=gr;x.fillRect(0,0,w,h);
  const hg=x.createRadialGradient(w/2,G.v(.72),0,w/2,G.v(.72),G.vw*.6);
  hg.addColorStop(0,"rgba(255,190,130,.4)");hg.addColorStop(1,"rgba(255,170,120,0)");
  x.fillStyle=hg;x.fillRect(0,0,w,h);
  seed(5);
  for(let i=0;i<8;i++){x.fillStyle="rgba(230,160,140,"+(.05+sr()*.07)+")";x.beginPath();x.ellipse(sr()*w,G.v(.45+sr()*.22),G.vw*(.12+sr()*.2),G.vh*.012,0,0,6.283);x.fill()}
  for(let i=0;i<170;i++){x.fillStyle="rgba(255,248,230,"+(.15+sr()*.6)+")";x.beginPath();x.arc(sr()*w,G.v(sr()*.5),.4+sr()*1.1,0,6.283);x.fill()}
}
function seed(n){_s=n}

function moon(x,w,h){
  const G=geo(w,h),cx=G.u(.2),cy=G.v(.2),r=Math.min(G.vw,G.vh)*.085;
  const gl=x.createRadialGradient(cx,cy,r*.8,cx,cy,r*5);
  gl.addColorStop(0,"rgba(246,231,193,.35)");gl.addColorStop(1,"rgba(246,231,193,0)");
  x.fillStyle=gl;x.fillRect(0,0,w,h);
  const mg=x.createRadialGradient(cx-r*.3,cy-r*.3,r*.1,cx,cy,r);
  mg.addColorStop(0,"#fffaf0");mg.addColorStop(1,"#e3c98f");
  x.fillStyle=mg;x.shadowColor="#f6e7c1";x.shadowBlur=50;x.beginPath();x.arc(cx,cy,r,0,6.283);x.fill();x.shadowBlur=0;
  x.fillStyle="rgba(150,120,80,.12)";
  [[-.3,-.1,.25],[.2,.25,.18],[.25,-.3,.12]].forEach(a=>{x.beginPath();x.arc(cx+a[0]*r,cy+a[1]*r,a[2]*r,0,6.283);x.fill()});
}

function skyline(o){return(x,w,h)=>{
  const G=geo(w,h),gy=G.v(o.base),hv=G.vh,out=[];
  seed(o.seed);
  const gr=x.createLinearGradient(0,G.v(o.base-.4),0,gy);gr.addColorStop(0,o.c1);gr.addColorStop(1,o.c2);
  const win=(x0,x1,y0,y1)=>{for(let wy=y0+o.cell;wy<y1-o.cell;wy+=o.cell*1.7)for(let wx=x0+o.cell;wx<x1-o.cell*1.5;wx+=o.cell*1.6){
    if(sr()<o.lit){x.fillStyle=WC[(sr()*3)|0]+((.35+sr()*.6)*o.wa)+")";x.fillRect(wx,wy,o.cell,o.cell*1.1)}}};
  let cx=-20;
  while(cx<w+20){
    const bw=(o.minW+sr()*(o.maxW-o.minW))*G.vw,y1=gy-(o.minH+sr()*(o.maxH-o.minH))*hv,r=sr();
    let pts,up=null;
    const i=bw*.18,y2=y1-hv*(.04+sr()*.05),m=cx+bw/2;
    if(r<.35)pts=[[cx,y1],[cx+bw,y1]];
    else if(r<.65){pts=[[cx,y1],[cx+i,y1],[cx+i,y2],[cx+bw-i,y2],[cx+bw-i,y1],[cx+bw,y1]];up=[cx+i,cx+bw-i,y2,y1]}
    else if(r<.85){pts=[[cx,y1],[cx+i,y1],[cx+i,y2],[m-2,y2],[m,y2-hv*.07],[m+2,y2],[cx+bw-i,y2],[cx+bw-i,y1],[cx+bw,y1]];up=[cx+i,cx+bw-i,y2,y1]}
    else{const tw=bw*.22,th=hv*.022,t0=cx+bw*.55;pts=[[cx,y1],[t0,y1],[t0,y1-th],[t0+tw/2,y1-th-hv*.01],[t0+tw,y1-th],[t0+tw,y1],[cx+bw,y1]]}
    x.beginPath();x.moveTo(cx,h);pts.forEach(p=>x.lineTo(p[0],p[1]));x.lineTo(cx+bw,h);x.closePath();
    x.fillStyle=gr;x.fill();x.fillStyle="rgba(0,0,0,"+(sr()*.3)+")";x.fill();
    win(cx,cx+bw,y1,gy);if(up)win(up[0],up[1],up[2],up[3]);
    out.push(...pts);cx+=bw;
  }
  x.beginPath();out.forEach((p,k)=>k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));
  x.strokeStyle=o.rim;x.lineWidth=1.2;x.shadowColor=o.rim;x.shadowBlur=10;x.stroke();x.shadowBlur=0;
  x.save();x.globalCompositeOperation="source-atop";
  const hz=x.createLinearGradient(0,G.v(o.base-.4),0,gy);hz.addColorStop(0,"rgba(240,175,140,0)");hz.addColorStop(1,"rgba(240,175,140,"+o.haze+")");
  x.fillStyle=hz;x.fillRect(0,0,w,h);x.restore();
  if(o.landmarks)landmarks(x,G);
}}

function landmarks(x,G){
  seed(77);
  const e=NY.esb,cx=G.u(e.x),gy=G.v(e.g),Ht=G.vh*e.h;
  const S=[[.14,.5],[.1,.68],[.066,.8],[.038,.88],[.018,.94],[.004,1]],L=[];let tp=0;
  S.forEach(a=>{L.push([-a[0],tp],[-a[0],a[1]]);tp=a[1]});
  x.beginPath();
  L.forEach((p,i)=>{const X=cx+p[0]*Ht,Y=gy-p[1]*Ht;i?x.lineTo(X,Y):x.moveTo(X,Y)});
  for(let i=L.length-1;i>=0;i--)x.lineTo(cx-L[i][0]*Ht,gy-L[i][1]*Ht);
  x.closePath();
  const gr=x.createLinearGradient(0,gy-Ht,0,gy);
  [[0,"#ffe9b8"],[.12,"#c9a8c8"],[.3,"#2c2a55"],[1,"#0b0c1f"]].forEach(a=>gr.addColorStop(a[0],a[1]));
  x.fillStyle=gr;x.shadowColor="#e8c98a";x.shadowBlur=40;x.fill();x.shadowBlur=0;
  for(let t=.03;t<.66;t+=.014){const hw=t<.5?.14:.1;
    for(let a=-hw+.012;a<hw-.012;a+=.016)if(sr()<.55){x.fillStyle=WC[(sr()*3)|0]+".85)";x.fillRect(cx+a*Ht,gy-t*Ht,Ht*.007,Ht*.009)}}
  const k=NY.chr,cx2=G.u(k.x),g2=G.v(k.g),H2=G.vh*k.h,bw=H2*.2;
  const bg=x.createLinearGradient(0,g2-H2,0,g2);bg.addColorStop(0,"#3a3560");bg.addColorStop(1,"#0b0c1f");
  x.fillStyle=bg;x.fillRect(cx2-bw/2,g2-H2*.62,bw,H2*.62);
  for(let t=.03;t<.6;t+=.016)for(let a=-bw/2+3;a<bw/2-5;a+=H2*.02)if(sr()<.5){x.fillStyle=WC[(sr()*3)|0]+".8)";x.fillRect(cx2+a,g2-t*H2,H2*.008,H2*.01)}
  x.shadowColor="#f6e7c1";x.shadowBlur=24;x.lineWidth=1.6;
  for(let j=0;j<6;j++){const r=bw/2*(1-j*.14),yb=g2-H2*.62-j*H2*.055;
    x.beginPath();x.ellipse(cx2,yb,r,H2*.07,0,Math.PI,6.283);x.closePath();
    x.fillStyle="#232048";x.fill();x.strokeStyle="rgba(246,231,193,.9)";x.stroke()}
  x.beginPath();x.moveTo(cx2,g2-H2*.93);x.lineTo(cx2,g2-H2);x.strokeStyle="#fff4de";x.lineWidth=2;x.stroke();x.shadowBlur=0;
}

function roof(x,w,h){
  const G=geo(w,h),y0=G.v(.9),ly=y0-G.vh*.014;
  const gr=x.createLinearGradient(0,y0,0,h);gr.addColorStop(0,"#15121c");gr.addColorStop(1,"#030206");
  x.fillStyle=gr;x.fillRect(0,y0,w,h-y0);
  x.fillStyle="#1c1824";x.fillRect(0,ly,w,G.vh*.014);
  x.strokeStyle="rgba(255,255,255,.04)";x.lineWidth=1;
  for(let yy=y0+10;yy<h;yy+=14){x.beginPath();x.moveTo(0,yy);x.lineTo(w,yy);x.stroke()}
  x.strokeStyle="rgba(232,201,138,.85)";x.lineWidth=2;x.shadowColor="#e8c98a";x.shadowBlur=16;
  x.beginPath();x.moveTo(0,ly);x.lineTo(w,ly);x.stroke();x.shadowBlur=0;
  x.fillStyle="#08070d";x.fillRect(G.u(.22)-6,ly-G.vh*.05,12,G.vh*.05);x.fillRect(G.u(.22)-10,ly-G.vh*.055,20,G.vh*.008);
  const ax=G.u(.07);x.strokeStyle="#06050b";x.lineWidth=3;
  x.beginPath();x.moveTo(ax,ly);x.lineTo(ax,G.v(.56));x.moveTo(ax-14,G.v(.62));x.lineTo(ax+14,G.v(.62));x.moveTo(ax-10,G.v(.68));x.lineTo(ax+10,G.v(.68));x.stroke();
  const tx=G.u(.86),lh=G.vh*.11,tw=G.vw*.065,th=G.vh*.085,ty=ly-lh;
  x.strokeStyle="#06050b";x.lineWidth=3;x.beginPath();
  [-.45,-.15,.15,.45].forEach(d=>{x.moveTo(tx+d*tw*1.15,ly);x.lineTo(tx+d*tw,ty)});
  x.moveTo(tx-.45*tw*1.1,ly-lh*.1);x.lineTo(tx+.15*tw,ty+lh*.1);x.moveTo(tx+.45*tw*1.1,ly-lh*.1);x.lineTo(tx-.15*tw,ty+lh*.1);x.stroke();
  x.fillStyle="#07060c";x.fillRect(tx-tw/2,ty-th,tw,th);
  x.beginPath();x.moveTo(tx-tw/2-5,ty-th);x.lineTo(tx,ty-th-G.vh*.04);x.lineTo(tx+tw/2+5,ty-th);x.closePath();x.fill();
  x.strokeStyle="rgba(232,201,138,.6)";x.lineWidth=1.5;x.shadowColor="#e8c98a";x.shadowBlur=12;
  x.beginPath();x.moveTo(tx-tw/2-5,ty-th);x.lineTo(tx,ty-th-G.vh*.04);x.lineTo(tx+tw/2+5,ty-th);x.moveTo(tx+tw/2,ty-th);x.lineTo(tx+tw/2,ty);x.stroke();x.shadowBlur=0;
  x.strokeStyle="rgba(255,255,255,.07)";[.3,.62].forEach(q=>{x.beginPath();x.moveTo(tx-tw/2,ty-th*q);x.lineTo(tx+tw/2,ty-th*q);x.stroke()});
}

function build(){
  D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
  c.width=W*D;c.height=H*D;LW=Math.ceil(W*1.3);LH=Math.ceil(H*1.2);
  layers=[mk(.05,sky),mk(.1,moon),
    mk(.22,skyline({seed:3,base:.7,minW:.025,maxW:.06,minH:.12,maxH:.3,c1:"#3b3560",c2:"#1d1b3d",cell:3.2,lit:.22,wa:.55,rim:"rgba(246,200,150,.35)",haze:.4})),
    mk(.45,skyline({seed:11,base:.78,minW:.035,maxW:.08,minH:.14,maxH:.32,c1:"#1f2147",c2:"#0b0c20",cell:4.6,lit:.3,wa:.8,rim:"rgba(232,201,138,.5)",haze:.18,landmarks:1})),
    mk(.7,skyline({seed:23,base:.88,minW:.05,maxW:.11,minH:.1,maxH:.3,c1:"#0d0e22",c2:"#04050d",cell:6.5,lit:.34,wa:1,rim:"rgba(232,201,138,.6)",haze:.05})),
    mk(1.5,roof)];
}

function starfield(){
  g.lineCap="round";
  const k=Math.min(W,H)*.275,warp=state==="warp";
  for(const s of stars){
    s.z-=speed*(.4+s.k);
    if(s.z<=.03){s.z=1;s.x=R(-1,1);s.y=R(-1,1)}
    const z2=s.z+speed*(warp?10:3)*(.4+s.k);
    g.strokeStyle="hsla("+s.c[0]+","+s.c[1]+"%,86%,"+((1-s.z)*.9+.1)+")";
    g.lineWidth=(1-s.z)*2.4+.4;
    g.beginPath();g.moveTo(W/2+s.x/z2*k,H/2+s.y/z2*k);g.lineTo(W/2+s.x/s.z*k,H/2+s.y/s.z*k);g.stroke();
  }
}

function portal(a,t){
  const cx=W/2+px*18,cy=H/2+py*12,m=Math.min(W,H);
  const rg=g.createRadialGradient(cx,cy,0,cx,cy,m*.6);
  rg.addColorStop(0,"rgba(232,201,138,.2)");rg.addColorStop(.6,"rgba(110,80,190,.08)");rg.addColorStop(1,"rgba(110,80,190,0)");
  g.fillStyle=rg;g.fillRect(0,0,W,H);
  g.save();g.lineWidth=1.6;g.shadowBlur=22;
  for(let i=0;i<5;i++){
    const r=m*(.22+.08*i),col=i%2?"#d9a38f":"#e8c98a";
    g.strokeStyle=col;g.shadowColor=col;g.globalAlpha=a*(.75-i*.1);
    g.setLineDash([r*.4,r*.12,r*.05,r*.12]);g.lineDashOffset=-t*(40+i*25)*(i%2?1:-1);
    g.beginPath();g.ellipse(cx,cy,r,r*.96,0,0,6.283);g.stroke();
  }
  g.restore();
}

function live(t,sx,sy){
  const pos=(fx,fy,d)=>[fx*W-px*d*sx,fy*H-py*d*sy];
  [[NY.esb.x,NY.esb.g-NY.esb.h,.45,"#ffd98a",1.6],[NY.chr.x,NY.chr.g-NY.chr.h,.45,"#fff0d0",2.1],[.07,.56,1.5,"#ff6a5a",1.1]].forEach((b,i)=>{
    const p=pos(b[0],b[1],b[2]);
    g.save();g.globalAlpha=.3+.7*Math.max(0,Math.sin(t*b[4]*3+i));g.fillStyle=b[3];g.shadowColor=b[3];g.shadowBlur=30;
    g.beginPath();g.arc(p[0],p[1],3,0,6.283);g.fill();g.restore();
  });
  const pt=(t*.018)%1.3-.15,pp=pos(pt,.17+pt*.04,.1);
  g.save();g.fillStyle="#fff";g.shadowColor="#fff";g.shadowBlur=10;g.beginPath();g.arc(pp[0],pp[1],1.7,0,6.283);g.fill();
  if(Math.sin(t*4)>0){g.fillStyle="#ff5a4a";g.shadowColor="#ff5a4a";g.beginPath();g.arc(pp[0]-8,pp[1]-1,1.4,0,6.283);g.fill()}
  g.restore();
  for(let i=0;i<8;i++){
    const age=(t*.16+i/8)%1,X=.22*W+Math.sin(age*5+i)*22*age-px*1.5*sx,Y=.836*H-age*H*.24-py*1.5*sy;
    g.fillStyle="rgba(255,228,200,"+((1-age)*.16)+")";g.beginPath();g.arc(X,Y,10+age*46,0,6.283);g.fill();
  }
  for(const p of dust){
    const X=p.x*W-px*p.z*sx*1.2,Y=(((p.y-t*p.sp*.1)%1)+1)%1*H-py*p.z*sy*1.2;
    g.fillStyle="rgba(246,231,193,"+(.15+.35*p.z/1.5)+")";g.beginPath();g.arc(X,Y,p.z*1.6,0,6.283);g.fill();
  }
}

function scene(t){
  const sx=W*.07,sy=H*.045;let done=false;
  g.save();g.globalAlpha=sceneA;
  for(const L of layers){
    if(L.depth>1&&!done){live(t,sx,sy);done=true}
    g.drawImage(L.o,-(LW-W)/2-px*L.depth*sx,-(LH-H)/2-py*L.depth*sy,LW,LH);
  }
  g.restore();
}

function frame(now){
  const t=(now-t0)/1000;
  if(now-lastMove>2500){tx=Math.sin(t*.5)*.7;ty=Math.sin(t*.37)*.4}
  const fc=window.VYRX_FACE,faceOn=!!(fc&&now-fc.t<500);if(faceOn){tx=fc.x;ty=fc.y}
  px+=(tx-px)*.07;py+=(ty-py)*.07;window.VYRX_HEAD={x:px,y:py};
  let pa=1;
  if(state==="warp"){
    const p=Math.min(1,(now-ws)/2400);speed=.0012+.075*p*p*p;pa=1-p;
    if(p>.84)flash.style.opacity=1;
    if(p>=1){use3d=VYRX3D.show("gallery");state="scene";ss=now;speed=.025;document.body.classList.add("scene");flash.style.transition="opacity 2s";flash.style.opacity=0}
  }else if(state==="scene"){speed+=(.0007-speed)*.03;sceneA=Math.min(1,(now-ss)/1800);pa=0}
  g.setTransform(D,0,0,D,0,0);g.fillStyle="#03030a";g.fillRect(0,0,W,H);
  starfield();
  if(pa>0)portal(pa,t);
  if(sceneA>0&&!use3d)scene(t);
  if(state==="scene"){sig.textContent=faceOn?"head tracking":"cursor sim";hx.textContent=px.toFixed(2);hy.textContent=(-py).toFixed(2);sheen.style.backgroundPosition=(50+px*45)+"% 0"}
  requestAnimationFrame(frame);
}

addEventListener("pointermove",e=>{tx=(e.clientX/W-.5)*2;ty=(e.clientY/H-.5)*2;lastMove=performance.now()});
addEventListener("resize",build);
document.getElementById("enter").onclick=()=>{
  if(state!=="intro")return;
  window.VYRX_TRACK&&VYRX_TRACK.start();
  state="warp";ws=performance.now();intro.classList.add("out");
  flash.style.transition="opacity .5s";
};
document.getElementById("again").onclick=()=>{
  if(VYRX3D.id&&VYRX3D.id!=="gallery"){VYRX3D.go("gallery");return}
  document.body.classList.remove("scene");VYRX3D.hide();use3d=false;window.VYRX_TRACK&&VYRX_TRACK.stop();sceneA=0;state="intro";speed=.0012;intro.classList.remove("out");
};
build();requestAnimationFrame(frame);