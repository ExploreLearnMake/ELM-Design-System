// ELM wallpaper art. Runs in the browser page opened by generate.js.
// Colours are ELM tokens from design-schema.md, mixed with each other or with plain white/black.
const W = 5120, H = 1440;
const T = { cream:'#F5EEE0', ink:'#211C16', forest:'#34503A', bark:'#6B4A32', copper:'#C17F3E', patina:'#8CB6A9', leaf:'#3F6644', rust:'#8A4200',
  violet:'#13111C', white:'#EDEFEC', coral:'#FF8C75', ash:'#9685A3', cyan:'#3FB6D6', magenta:'#FF3D8A', holo:'#C9D6F2' };
const hex = c => c.startsWith('#') ? [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)) : c.match(/[\d.]+/g).slice(0,3).map(Number);
const mix = (a,b,t) => { a=hex(a); b=hex(b); return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`; };
const al = (c,a) => `rgba(${hex(c).join(',')},${a})`;
let rnd; const seed = s => { rnd = () => { s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
const R = (a,b) => a+rnd()*(b-a), pick = a => a[Math.floor(rnd()*a.length)];
const hsh = (x,y,s) => { let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,982451653)|0; h=Math.imul(h^h>>>13,1274126177); return ((h^h>>>16)>>>0)/4294967296; };
function n2(x,y,s=0){ const i=Math.floor(x),j=Math.floor(y); let u=x-i,v=y-j; u=u*u*(3-2*u); v=v*v*(3-2*v);
  return (hsh(i,j,s)*(1-u)+hsh(i+1,j,s)*u)*(1-v)+(hsh(i,j+1,s)*(1-u)+hsh(i+1,j+1,s)*u)*v; }
const fbm = (x,y,s=0,o=4) => { let a=.5,r=0; for(let k=0;k<o;k++){ r+=a*n2(x,y,s+k); x*=2.03; y*=2.03; a*=.5; } return r/(1-a*2+1e-9)*(1-a*2+1e-9)/(1-Math.pow(.5,o)); };
const mk = (w=W,h=H) => { const c=document.createElement('canvas'); c.width=w; c.height=h; return [c,c.getContext('2d')]; };
const vgrad = (g,y0,y1,st) => { const q=g.createLinearGradient(0,y0,0,y1); st.forEach(([p,c])=>q.addColorStop(p,c)); return q; };
function glow(g,x,y,r,c,a){ const q=g.createRadialGradient(x,y,0,x,y,r); for(let i=0;i<=8;i++){ const t=i/8; q.addColorStop(t,al(c,a*Math.pow(1-t,2.2))); } g.fillStyle=q; g.fillRect(x-r,y-r,2*r,2*r); }

// Soft layer: drawn at quarter size, blurred once, scaled back up (far cheaper than blurring each shape at full size).
function soft(g,blur,fn,comp='source-over',alpha=1){ const [k,q]=mk(W/4,H/4); q.scale(.25,.25); fn(q); const [k2,q2]=mk(W/4,H/4); q2.filter=`blur(${blur/4}px)`; q2.drawImage(k,0,0); g.save(); g.globalCompositeOperation=comp; g.globalAlpha=alpha; g.imageSmoothingQuality='high'; g.drawImage(k2,0,0,W,H); g.restore(); }

// ---- elm leaf: lopsided base + double-serrated edge, as on a real elm. Unit length, tip at +x.
function leafPath(teeth=11){ const p=new Path2D(); const w=(t,s)=>s*(.31+(s>0?.035:0))*Math.pow(Math.sin(Math.PI*Math.pow(t,.72)),.85);
  p.moveTo(0,0); for(const s of [1,-1]){ const st=s>0?.0:.055, pts=[];
    for(let i=0;i<teeth;i++){ const a=st+(1-st)*i/teeth, b=st+(1-st)*(i+1)/teeth;
      pts.push([a+(b-a)*.45,w(a+(b-a)*.35,s)*1.03],[a+(b-a)*.55,w(a+(b-a)*.5,s)*.985],[b+.012,w(Math.min(b,.985),s)*1.09],[b-.002,w(b,s)*.93]); }
    pts[pts.length-1]=[1.03,0]; if(s<0){ pts.reverse(); }
    for(const q of pts) p.lineTo(q[0],q[1]); }
  p.closePath(); return p; }
const LEAF=leafPath(11), LEAFS=leafPath(6);
function bigLeaf(g,x,y,L,a,o){ g.save(); g.translate(x,y); g.rotate(a); g.scale(L,L*(o.sq||1));
  const q=g.createLinearGradient(0,-.35,0,.35); q.addColorStop(0,o.a); q.addColorStop(.49,o.b); q.addColorStop(.51,mix(o.b,o.a,.45)); q.addColorStop(1,o.b);
  g.globalAlpha=o.alpha??1; g.fillStyle=q; g.fill(LEAF);
  g.save(); g.clip(LEAF); g.strokeStyle=o.vein; g.lineCap='round';
  for(let i=0;i<9;i++){ const t=.05+i*.098; for(const s of [1,-1]){ g.lineWidth=.0075*(1-t*.55); g.beginPath(); g.moveTo(t,0); g.quadraticCurveTo(t+.1,s*.13,t+.21,s*.36); g.stroke(); } }
  g.restore(); g.strokeStyle=o.vein; g.lineWidth=.014; g.beginPath(); g.moveTo(-.12,.015); g.quadraticCurveTo(.4,-.012,.97,0); g.stroke();
  if(o.edge){ g.strokeStyle=o.edge; g.lineWidth=.009; g.stroke(LEAF); } g.restore(); }
function sprites(cols,size=48){ return cols.map(c=>{ const [k,g]=mk(size,size*.8); g.translate(1,size*.4); g.scale(size*.93,size*.93); g.fillStyle=c; g.fill(LEAFS);
  g.strokeStyle='rgba(255,255,255,.16)'; g.lineWidth=.035; g.beginPath(); g.moveTo(0,0); g.lineTo(.9,0); g.stroke(); return k; }); }
const stamp=(g,s,x,y,L,a,sq=1)=>{ g.save(); g.translate(x,y); g.rotate(a); g.scale(1,sq); g.drawImage(s,0,-L*.4,L,L*.8); g.restore(); };

// ---- hero elm, grown by space colonisation inside a vase-shaped crown (the American elm silhouette)
let TREE=null;
function growElm(bx,by){ if(TREE) return TREE; seed(77);
  const top=by-1130, att=[]; const step=9;
  while(att.length<6500){ const x=R(-930,930), y=R(top,by-330), u=Math.abs(x)/930;
    const roof=top+430*Math.pow(u,2.3)+95*(fbm(x/150+20,3,5,3)-.35), floor=by-400-150*Math.pow(Math.min(1,u/.62),1.1)+(u>.62?(u-.62)*330:0)+90*(fbm(x/110+5,7,6,3)-.5);
    if(y>roof && y<floor && fbm(x/110,y/90,8,3)>.39) att.push([bx+x,y]); }
  const N=[{x:bx,y:by,p:-1,d:[0,-1]}]; const add=(x,y,p)=>{ N.push({x,y,p}); return N.length-1; };
  let tip=0; for(let i=0;i<34;i++) tip=add(bx+Math.sin(i/11)*9, by-(i+1)*step, tip);
  for(const [a,len] of [[-.62,42],[-.27,52],[.06,56],[.36,50],[.7,40]]){ let k=tip, an=a*.45; for(let i=0;i<len;i++){ an+=(a*1.12-an)*.06+R(-.055,.055); k=add(N[k].x+Math.sin(an)*step,N[k].y-Math.cos(an)*step,k); } }
  const G=new Map(), C=70, key=(x,y)=>Math.floor(x/C)*10000+Math.floor(y/C), put=i=>{ const k=key(N[i].x,N[i].y); (G.get(k)||G.set(k,[]).get(k)).push(i); };
  N.forEach((_,i)=>put(i)); let A=att;
  const near=(a,r)=>{ let b=-1,bd=r*r; const c=Math.ceil(r/C); for(let i=-c;i<=c;i++) for(let j=-c;j<=c;j++){ const l=G.get((Math.floor(a[0]/C)+i)*10000+Math.floor(a[1]/C)+j); if(l) for(const n of l){ const d=(N[n].x-a[0])**2+(N[n].y-a[1])**2; if(d<bd){bd=d;b=n;} } } return [b,bd]; };
  for(let it=0;it<240&&A.length;it++){ const pull=new Map(), keep=[]; for(const a of A){ const [n,d]=near(a,210); if(n>=0&&d<13*13) continue; keep.push(a); if(n<0) continue; const q=Math.sqrt(d), v=pull.get(n)||[0,0]; v[0]+=(a[0]-N[n].x)/q; v[1]+=(a[1]-N[n].y)/q; pull.set(n,v); }
    A=keep; let c=0; for(const [n,v] of pull){ const pn=N[n], pp=N[Math.max(0,pn.p)]; let dx=v[0],dy=v[1],l=Math.hypot(dx,dy)||1; dx=dx/l+(pn.x-pp.x)/step*.55+R(-.12,.12); dy=dy/l+(pn.y-pp.y)/step*.55+R(-.12,.12); l=Math.hypot(dx,dy)||1;
      const nx=pn.x+dx/l*step, ny=pn.y+dy/l*step; if(near([nx,ny],4)[0]>=0) continue; put(add(nx,ny,n)); c++; } if(!c) break; }
  { // prune the short shoots that sprout all along the limbs, then re-index
    const size=N.map(()=>1), big=N.map(()=>-1); for(let i=N.length-1;i>0;i--){ const p=N[i].p; size[p]+=size[i]; if(big[p]<0||size[i]>size[big[p]]) big[p]=i; }
    const map=new Map([[0,0]]), out=[N[0]]; for(let i=1;i<N.length;i++){ const n=N[i]; if(!map.has(n.p)) continue; if(big[n.p]!==i && size[n.p]>60 && size[i]<26) continue; map.set(i,out.length); n.p=map.get(n.p); out.push(n); } N.length=0; out.forEach(n=>N.push(n)); }
  const E=2.35; N.forEach(n=>n.w=0); const kids=new Array(N.length).fill(0);
  for(let i=N.length-1;i>0;i--){ if(!kids[i]) N[i].w=1; kids[N[i].p]++; N[N[i].p].w+=N[i].w; }
  N.forEach((n,i)=>{ n.tip=!kids[i]; n.r=1.25*Math.pow(n.w,1/E); });
  const f=92/(N[1].r*2); N.forEach(n=>n.r=n.r<3?n.r:3+(n.r-3)*f);
  const main=N.map(()=>-1); for(let i=1;i<N.length;i++){ const p=N[i].p; if(main[p]<0||N[i].w>N[main[p]].w) main[p]=i; }
  for(let i=35;i<N.length;i++){ const p=N[N[i].p]; if(p.r>5&&(main[N[i].p]===i||N[i].p===34)) N[i].r=Math.max(N[i].r,p.r*(p.r>24?.95:.972)); else if(p.r>9&&N[i].w>12) N[i].r=Math.max(N[i].r,p.r*.5); } // limbs taper out of the trunk
  const run=N.map(()=>0); for(let i=N.length-1;i>0;i--) run[N[i].p]=Math.max(run[N[i].p],run[i]+1);
  N.forEach((n,i)=>n.r=Math.min(n.r,1.2+run[i]*.62)); // every limb ends in a fine tip
  N.forEach(n=>{ const h=by-n.y; if(n.r>20&&h<110) n.r*=1+.75*Math.pow(1-h/110,2.4); });
  return TREE={N,bx,by}; }
function drawElm(g,th,bx,by){ const {N}=growElm(bx,by); seed(5); const [lc,lg]=mk();
  const line=(k,col,dx,min=0)=>{ for(let i=1;i<N.length;i++){ const n=N[i],p=N[n.p]; if(n.r<min) continue; g.strokeStyle=col; g.lineWidth=Math.max(.8,n.r*2*k); g.beginPath(); g.moveTo(p.x+dx*n.r,p.y); g.lineTo(n.x+dx*n.r,n.y); g.stroke(); } };
  g.lineCap='round';
  const lum=n=>{ const vx=(n.x-bx)/920, vy=(n.y-(by-740))/400; return .5 -.24*vx -.26*vy + (fbm(n.x/75,n.y/60,31,3)-.5)*1.5; };
  const sp=th.leaves&&sprites(th.leaves), nl=th.leaves?.length;
  const foliage=(ctx,dens,shift,s0,s1)=>{ if(!sp) return; const L=[]; for(const n of N) if(n.r<(th.full?6:3.6)&&n.y<by-340&&rnd()<dens) for(let k=0;k<th.per;k++) L.push([n.x+R(-15,15)*(th.full||1),n.y+R(-13,15)*(th.full||1),lum(n)+shift+R(-.13,.13)]);
    for(let i=L.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; }
    for(const [x,y,l] of L) stamp(ctx,sp[Math.max(0,Math.min(nl-1,Math.floor(l*nl)))],x,y,R(s0,s1),R(-.6,Math.PI+.6),R(.55,1)); };
  foliage(g,.5*th.dens,-.3,17,27);
  line(1,th.trunk[0],0); line(.62,th.trunk[1],-.28,2.4); line(.2,th.trunk[2],-.62,6);
  // furrowed bark
  for(let k=0;k<1500;k++){ const n=pick(N.slice(1,240)); if(n.r<14) continue; const p=N[n.p], u=R(-.85,.85), l=R(1.5,4.5); g.strokeStyle=al(u<0?th.trunk[2]:th.trunk[3],R(.12,.4)); g.lineWidth=R(1,3); const dx=n.x-p.x,dy=n.y-p.y; g.beginPath(); g.moveTo(n.x+u*n.r,n.y); g.quadraticCurveTo(n.x+u*n.r+dx*l/2+R(-3,3),n.y+dy*l/2,n.x+u*n.r+dx*l,n.y+dy*l); g.stroke(); }
  if(th.snow){ g.strokeStyle=th.snow; for(let i=1;i<N.length;i++){ const n=N[i],p=N[n.p], hz=Math.abs(n.x-p.x)/9; if(hz<.42||n.r<1.2) continue; g.lineWidth=Math.min(9,1.2+n.r*.75*hz); g.beginPath(); g.moveTo(p.x,p.y-n.r*.75-.6); g.lineTo(n.x,n.y-n.r*.75-.6); g.stroke(); } }
  foliage(lg,.62*th.dens,.06,15,25);
  if(th.glow){ soft(g,34,q=>q.drawImage(lc,0,0),'lighter',.5); }
  g.drawImage(lc,0,0); }

// ---- landscape
const HOR=930;
function ridge(g,y0,amp,sc,s,col,to){ const p=[]; g.beginPath(); g.moveTo(0,H); for(let x=0;x<=W;x+=5){ const y=y0-amp*(fbm(x/sc,s*3.7,s,6)-.5)*2; p.push(y); g.lineTo(x,y); } g.lineTo(W,H); g.closePath(); g.fillStyle=vgrad(g,y0-amp,HOR,[[0,col],[1,to||col]]); g.fill(); return x=>p[Math.max(0,Math.min(p.length-1,Math.round(x/5)))]; }
function conifer(g,x,y,h,col,snow){ g.fillStyle=col; const n=Math.max(5,Math.round(h/9)); g.beginPath(); g.moveTo(x,y-h); const L=[],Rr=[]; for(let i=1;i<=n;i++){ const t=i/n, w=h*.21*Math.pow(t,.85)*R(.8,1.15), yy=y-h+h*.94*t; Rr.push([x+w,yy+2],[x+w*.48,yy-1]); L.push([x-w*R(.88,1.1),yy+2],[x-w*.48,yy-1]); } Rr.forEach(q=>g.lineTo(...q)); g.lineTo(x+h*.02,y+4); g.lineTo(x-h*.02,y+4); L.reverse(); for(let i=0;i<L.length;i+=2){ g.lineTo(...L[i+1]); g.lineTo(...L[i]); } g.closePath(); g.fill();
  if(snow){ g.strokeStyle=snow; g.lineWidth=Math.max(1,h*.018); for(let i=1;i<n;i++){ const t=i/n,w=h*.19*t,yy=y-h+h*.94*t; g.beginPath(); g.moveTo(x-w*.9,yy); g.quadraticCurveTo(x-w*.4,yy-h*.03,x-w*.1,yy-h*.035); g.stroke(); } } }
function broad(g,x,y,h,cols,trunk,bare){ g.strokeStyle=trunk; g.lineCap='round'; g.lineWidth=h*.045; g.beginPath(); g.moveTo(x,y+4); g.lineTo(x,y-h*.3); g.stroke();
  if(bare){ const br=(x,y,a,l,w)=>{ if(l<h*.035) return; const X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l; g.lineWidth=w; g.beginPath(); g.moveTo(x,y); g.lineTo(X,Y); g.stroke(); br(X,Y,a+R(.15,.5),l*R(.68,.84),w*.66); br(X,Y,a-R(.15,.5),l*R(.68,.84),w*.66); }; br(x,y-h*.2,R(-.08,.08),h*.22,h*.035); return; }
  const lobes=Array.from({length:5},(_,i)=>[(i-2)*h*.13+R(-.05,.05)*h,-Math.cos((i-2)*.6)*h*.16+R(-.07,.07)*h,h*R(.17,.25)]); const n=Math.round(90+h*2); for(let i=0;i<n;i++){ const t=i/n, a=R(0,6.283), r=Math.sqrt(rnd()), q=pick(lobes), dx=q[0]+Math.cos(a)*r*q[2], dy=q[1]+Math.sin(a)*r*q[2]*1.05; const l=.5-dy/h*.9-dx/h*.5+R(-.18,.18)+(t-.5)*.35; g.fillStyle=cols[Math.max(0,Math.min(cols.length-1,Math.floor(l*cols.length)))]; g.beginPath(); g.ellipse(x+dx,y-h*.44+dy,h*R(.035,.075),h*R(.03,.055),R(0,3),0,7); g.fill(); } }

function scene(th){ const [c,g]=mk(); seed(th.seed||11);
  g.fillStyle=vgrad(g,0,HOR,th.sky); g.fillRect(0,0,W,H);
  if(th.stars){ for(let i=0;i<1500;i++){ const y=Math.pow(rnd(),1.4)*760; g.fillStyle=al(pick([T.white,T.holo,T.cyan]),R(.15,.85)*(1-y/900)); g.beginPath(); g.arc(R(0,W),y,Math.pow(rnd(),5)*2.4+.6,0,7); g.fill(); } }
  if(th.aurora){ soft(g,9,g=>{ g.globalCompositeOperation='lighter'; for(const [col,y0,s,a] of [[T.cyan,400,3,.17],[T.magenta,330,8,.085],[T.holo,480,14,.07]]) for(let x=-20;x<W+20;x+=6){ const y=y0+170*(fbm(x/900,s,s,3)-.5)*2, h=170+210*n2(x/60,s,s+2), v=a*(.25+.9*fbm(x/420,s,s+5,3))*(.55+.6*n2(x/22,1,s)); const q=g.createLinearGradient(0,y-h,0,y+30); q.addColorStop(0,al(col,0)); q.addColorStop(.8,al(col,v)); q.addColorStop(1,al(col,0)); g.fillStyle=q; g.fillRect(x,y-h,7,h+30); } },'lighter'); }
  const [sx,sy,sr]=th.sun; glow(g,sx,sy,1500,th.sunGlow,th.glowA||.5); glow(g,sx,sy,520,th.sunCol,.6);
  g.fillStyle=th.sunCol; g.beginPath(); g.arc(sx,sy,sr,0,7); g.fill();
  if(th.moon){ g.save(); g.beginPath(); g.arc(sx,sy,sr,0,7); g.clip(); for(let i=0;i<34;i++){ g.fillStyle=al(T.ash,R(.06,.2)); g.beginPath(); g.ellipse(sx+R(-sr,sr),sy+R(-sr,sr),R(6,40),R(6,30),0,0,7); g.fill(); } g.restore(); }
  // long soft cloud streaks
  soft(g,16,g=>{ for(let i=0;i<46;i++){ g.fillStyle=al(th.cloud,R(.08,.3)*(th.cloudA||1)); g.beginPath(); g.ellipse(R(0,W),R(60,640),R(160,620),R(5,20),R(-.02,.02),0,7); g.fill(); } });
  const lay=[[640,150,900,2],[715,120,640,5],[790,100,520,9],[862,70,400,13]];
  lay.forEach(([y,a,sc,s],i)=>{ const col=mix(th.haze,th.hill,[.2,.42,.66,.88][i]); const f=ridge(g,y,a,sc,s,col,mix(col,th.haze,.45));
    if(i>0){ const h0=[0,26,44,74][i]; for(let x=0;x<W;x+=R(.22,.75)*h0){ if(fbm(x/260,i,40+i,3)<.36) continue; conifer(g,x,f(x)+5,h0*R(.65,1.35),mix(col,th.hill,R(0,.22)),i>1&&th.snow?al(th.snow,.55):0); } }
    g.fillStyle=vgrad(g,y-30,y+150,[[0,al(th.haze,0)],[1,al(th.haze,th.mist||.5)]]); g.fillRect(0,y-30,W,H); });
  // far shore
  const shore=mix(th.haze,th.bank[0],.8); g.fillStyle=shore; g.beginPath(); g.moveTo(0,H); for(let x=0;x<=W;x+=8) g.lineTo(x,HOR-8-16*fbm(x/300,2,60,3)); g.lineTo(W,H); g.fill();
  for(let x=-20;x<W+40;x+=R(14,58)){ const d=fbm(x/330,4,70,3); if(d<.4) continue; const h=R(60,120)*(.55+d); if(rnd()<.42) conifer(g,x,HOR-6,h*1.2,mix(th.haze,th.hill,R(.82,1)),th.snow?al(th.snow,.8):0); else broad(g,x,HOR-6,h,(rnd()<.35&&th.shore2)||th.shore,mix(th.trunk[0],th.haze,.25),!th.leaves); }
  // lake: mirrored scene broken by ripples
  const [rc,rg]=mk(W,HOR); rg.drawImage(c,0,0,W,HOR,0,0,W,HOR);
  for(let y=HOR;y<H;y+=2){ const d=y-HOR, src=HOR-2-d*1.45; const off=Math.sin(d*.33+Math.sin(d*.07)*3)*(1+d*.022)+R(-1,1)*(d*.012); g.drawImage(rc,0,Math.max(0,src),W,2,off-30,y,W+60,2); }
  g.fillStyle=vgrad(g,HOR,H,[[0,al(th.water,.16)],[1,al(th.water,.62)]]); g.fillRect(0,HOR,W,H-HOR);
  for(let i=0;i<900;i++){ const d=Math.pow(rnd(),1.6)*330, near=Math.exp(-Math.pow((R(0,W)-sx)/900,2)); const x=rnd()<.45? sx+(rnd()+rnd()+rnd()-1.5)*(170+d*1.5):R(0,W); g.fillStyle=al(th.sunCol,R(.05,.34)); g.beginPath(); g.ellipse(x,HOR+6+d,R(8,34)*(1+d/160),.8+d/170,0,0,7); g.fill(); }
  soft(g,12,g=>{ for(let i=0;i<30;i++){ g.fillStyle=al(th.haze,R(.08,.28)); g.beginPath(); g.ellipse(R(0,W),HOR+R(-14,10),R(200,560),R(5,15),0,0,7); g.fill(); } });
  // near bank, rising to the elm on the right
  const bank=x=>{ const s=v=>1/(1+Math.exp(-v)); return 1318-110*s((x-3000)/190)-70*s((820-x)/210)+36*(fbm(x/420,1,80,4)-.5)*2; };
  g.beginPath(); g.moveTo(0,H); for(let x=0;x<=W;x+=5) g.lineTo(x,bank(x)); g.lineTo(W,H); g.closePath(); g.fillStyle=vgrad(g,1130,H,[[0,th.bank[1]],[1,th.bank[0]]]); g.fill();
  const bx=3860, by=bank(bx)+34;
  if(th.snow){ g.save(); g.clip(); soft(g,10,g=>{ for(let i=0;i<150;i++){ const x=R(0,W); g.fillStyle=al(pick([th.haze,T.white,T.patina,T.ash]),R(.1,.24)); g.beginPath(); g.ellipse(x,bank(x)+R(12,170),R(90,360),R(4,14),R(-.05,.05),0,7); g.fill(); } }); g.restore(); }
  soft(g,14,g=>{ g.fillStyle=al(th.trunk[3],th.snow?.16:.4); g.beginPath(); g.ellipse(bx+190,by+8,430,20,.02,0,7); g.fill(); });
  g.save(); g.beginPath(); g.moveTo(0,0); for(let x=0;x<=W;x+=20) g.lineTo(x,bank(x)+(th.snow?14-12*Math.exp(-Math.pow((x-bx)/130,2)):26)); g.lineTo(W,0); g.clip(); drawElm(g,th,bx,by); g.restore(); seed(th.seed+100);
  // grasses, back to front
  const G=[]; const ng=th.snow?1500:26000; for(let i=0;i<ng;i++){ const x=R(-10,W+10); G.push([x,bank(x)+Math.pow(rnd(),1.1)*(H-bank(x)+30)+2]); } G.sort((a,b)=>a[1]-b[1]); const gn=th.grass.length;
  for(const [x,y] of G){ const d=(y-1180)/260, cl=fbm(x/130,y/50,90,3), h=(16+34*d)*(.45+cl*1.3)*(th.snow?1.3:1), b=R(-.35,.5)*h; if(th.snow&&cl<.5) continue; g.strokeStyle=th.grass[Math.max(0,Math.min(gn-1,Math.floor((cl*1.25-.12+R(-.25,.25))*gn)))]; g.lineWidth=R(1,2.4)+d; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+b*.15,y-h*.6,x+b,y-h); g.stroke(); }
  if(th.flowers) for(let i=0;i<950;i++){ const x=R(0,W), y=bank(x)+Math.pow(rnd(),1)*(H-bank(x)); if(fbm(x/170,y/60,95,3)<.5) continue; const r=R(2,3.6)+(y-1180)/80; g.fillStyle=pick(th.flowers); for(let k=0;k<5;k++){ g.beginPath(); g.ellipse(x+Math.cos(k*1.257)*r,y-20+Math.sin(k*1.257)*r*.75,r*.72,r*.55,k*1.257,0,7); g.fill(); } g.fillStyle=T.copper; g.beginPath(); g.arc(x,y-20,r*.45,0,7); g.fill(); }
  if(th.litter){ const s=sprites(th.litter); for(let i=0;i<2600;i++){ const x=bx+(rnd()+rnd()+rnd()-1.5)*1500, y=bank(x)+R(4,H-bank(x)); if(x>0&&x<W) stamp(g,pick(s),x,y,R(16,30),R(0,6.3),R(.3,.65)); } }
  if(th.shrooms) for(let i=0;i<120;i++){ const x=rnd()<.6?bx+(rnd()+rnd()-1)*1050:R(0,W), y=bank(x)+R(14,150), s=R(8,21)*(1+(y-1200)/500), col=pick([T.cyan,T.cyan,T.magenta,T.holo]); if(x>W) continue; g.save(); g.globalCompositeOperation='lighter'; glow(g,x,y-s*1.8,s*6,col,.15); g.restore(); g.strokeStyle=mix(T.holo,T.ash,.4); g.lineWidth=s*.24; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+s*.15,y-s,x,y-s*1.8); g.stroke(); g.fillStyle=vgrad(g,y-s*2.7,y-s*1.6,[[0,mix(col,T.white,.45)],[1,col]]); g.beginPath(); g.ellipse(x,y-s*1.7,s,s,0,Math.PI,0); g.quadraticCurveTo(x,y-s*1.35,x-s,y-s*1.7); g.fill(); }
  // things in the air
  const P=th.air; if(P==='leaves'){ const s=sprites(th.leaves.slice(1),64); for(let i=0;i<120;i++){ const x=bx-R(-900,3000)*Math.pow(rnd(),.7), y=R(380,1380); stamp(g,pick(s),x,y,R(16,36),R(0,6.3),R(.3,1)); } }
  if(P==='samaras') for(let i=0;i<130;i++){ const x=bx-R(-900,2900)*Math.pow(rnd(),.7), y=R(380,1330), r=R(5,10); g.save(); g.translate(x,y); g.rotate(R(0,6.3)); g.scale(1,R(.4,.9)); g.fillStyle=al(mix(T.cream,T.copper,.18),.88); g.beginPath(); g.ellipse(0,0,r*1.2,r,0,0,7); g.fill(); g.fillStyle=al(T.copper,.8); g.beginPath(); g.ellipse(0,0,r*.38,r*.26,0,0,7); g.fill(); g.restore(); }
  if(P==='snow') for(let i=0;i<2600;i++){ const r=Math.pow(rnd(),4)*5.5+1.1; g.fillStyle=al('#FFFFFF',R(.35,.95)*(r>4?.6:1)); g.beginPath(); g.arc(R(0,W),R(0,H),r,0,7); g.fill(); }
  if(P==='birds'){ g.strokeStyle=al(T.ink,.62); g.lineCap='round'; for(let i=0;i<13;i++){ const x=2140+i*46+R(-20,20), y=330+Math.abs(i-5)*17+R(-12,12), s=R(9,15); g.lineWidth=2.6; g.beginPath(); g.moveTo(x-s,y-s*.35); g.quadraticCurveTo(x-s*.4,y-s*.55,x,y); g.quadraticCurveTo(x+s*.4,y-s*.55,x+s,y-s*.35); g.stroke(); } }
  if(P==='spores'){ g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<330;i++){ const x=rnd()<.6?bx+(rnd()+rnd()-1)*1700:R(0,W), y=R(420,1390), r=R(1.2,3.6), col=pick([T.cyan,T.holo,T.coral,T.magenta]); glow(g,x,y,r*7,col,.4); g.fillStyle=al(mix(col,T.white,.5),.9); g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } g.restore(); }
  return c; }

// ---- "canopy": large leaves framing a calm centre
function canopy(th){ const [c,g]=mk(); seed(21); const q=g.createRadialGradient(W/2,H*.48,100,W/2,H*.5,2900); th.bg.forEach(([p,c])=>q.addColorStop(p,c)); g.fillStyle=q; g.fillRect(0,0,W,H);
  soft(g,60,g=>{ for(let i=0;i<34;i++){ const s=rnd()<.5?-1:1; g.fillStyle=al(pick(th.bokeh),R(.06,.2)); g.beginPath(); g.arc(W/2+s*R(900,2560),R(0,H),R(60,260),0,7); g.fill(); } });
  for(const [blur,n,L0,L1,reach,a,fade] of [[20,34,300,520,1500,.5,.62],[6,30,260,400,1250,.85,.3],[0,40,230,370,1000,1,0]]){ const [k,h]=mk();
    for(const s of [-1,1]) for(const v of [0,1]) for(let b=0;b<2;b++){ // branches entering from each corner
      let x=W/2+s*(W/2+60)-s*b*reach*.4, y=v?H+50:-50; if(b) y=v?H+70:-70; let an=Math.atan2((v?-1:1)*(b?.75:.5),-s*(b?.7:1)); const steps=Math.round(n/3.6), dl=reach/steps*(b?.5:.85), P=[[x,y,an]];
      for(let i=0;i<steps;i++){ an+=R(-.1,.1)+(v?1:-1)*s*-.028; x+=Math.cos(an)*dl; y+=Math.sin(an)*dl; P.push([x,y,an]); }
      h.lineCap='round'; for(let i=1;i<P.length;i++){ h.strokeStyle=mix(th.twig,th.bg[1][1],fade); h.lineWidth=15*(1-i/P.length)+4; h.beginPath(); h.moveTo(P[i-1][0],P[i-1][1]); h.lineTo(P[i][0],P[i][1]); h.stroke(); }
      P.forEach(([x,y,an],i)=>{ if(!i) return; const side=i%2?1:-1, [A,B]=pick(th.leaves), L=R(L0,L1)*(1-.35*i/P.length); const last=i===P.length-1;
        bigLeaf(h,x,y,L,an+(last?0:side*R(.6,1.05)),{a:mix(A,th.bg[1][1],fade),b:mix(B,th.bg[1][1],fade),vein:al(th.vein,.42),edge:th.edge&&!blur?pick(th.edge):null,sq:R(.8,1)}); }); }
    if(th.glow&&blur<20)soft(g,40,q=>q.drawImage(k,0,0),'lighter',.42);
    else if(!blur)soft(g,16,q=>{ q.filter='brightness(0)'; q.drawImage(k,10,20); },'source-over',.28);
    if(blur) soft(g,blur,q=>q.drawImage(k,0,0),'source-over',a); else g.drawImage(k,0,0); }
  if(th.glow){ g.save(); g.globalCompositeOperation='lighter'; for(let i=0;i<150;i++){ const s=rnd()<.5?-1:1,x=W/2+s*R(700,2560),y=R(0,H),r=R(1.2,3.8),col=pick([T.cyan,T.holo,T.magenta,T.coral]); glow(g,x,y,r*8,col,.4); g.fillStyle=al(mix(col,T.white,.5),.9); g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } g.restore(); }
  return c; }

const m=mix, day=[2560,470,92];
const THEMES={
 spring:{seed:11,sky:[[0,m(T.patina,T.cream,.28)],[.6,m(T.patina,T.cream,.72)],[1,m(T.cream,T.coral,.16)]],sun:day,sunCol:m(T.cream,'#FFFFFF',.55),sunGlow:T.cream,cloud:'#FFFFFF',haze:m(T.cream,T.patina,.4),hill:m(T.leaf,T.patina,.35),water:m(T.patina,T.leaf,.25),
  bank:[m(T.leaf,T.forest,.3),m(T.leaf,T.patina,.3)],trunk:[m(T.bark,T.ink,.35),T.bark,m(T.bark,T.cream,.35),T.ink],leaves:[T.leaf,m(T.leaf,T.copper,.18),m(T.leaf,T.patina,.45),m(m(T.leaf,T.copper,.38),T.patina,.4),m(m(T.leaf,T.copper,.42),T.cream,.22),m(m(T.leaf,T.copper,.4),T.cream,.42)],per:2,dens:.72,
  shore:[T.leaf,m(T.leaf,T.patina,.4),m(m(T.leaf,T.copper,.3),T.cream,.35),m(T.patina,T.cream,.35)],shore2:[m(T.coral,T.bark,.4),m(T.coral,T.cream,.2),m(T.coral,T.cream,.5),m(T.coral,T.cream,.72)],grass:[T.forest,T.leaf,m(T.leaf,T.patina,.35),m(m(T.leaf,T.copper,.3),T.cream,.22),m(T.patina,T.cream,.3)],flowers:[T.cream,'#FFFFFF',m(T.coral,T.cream,.45),m(T.coral,T.cream,.2)],air:'samaras'},
 summer:{seed:12,sky:[[0,m(T.patina,T.forest,.14)],[.45,m(T.patina,T.cream,.45)],[1,m(T.cream,T.copper,.24)]],sun:day,sunCol:m(T.cream,'#FFFFFF',.35),sunGlow:m(T.cream,T.copper,.3),cloud:T.cream,haze:m(m(T.cream,T.copper,.2),T.patina,.42),hill:T.forest,water:m(T.patina,T.forest,.45),
  bank:[m(T.forest,T.ink,.3),T.forest],trunk:[m(T.bark,T.ink,.5),m(T.bark,T.ink,.15),m(T.bark,T.copper,.4),T.ink],leaves:[m(T.forest,T.ink,.45),T.forest,T.leaf,m(T.leaf,T.patina,.2),m(T.leaf,T.copper,.3),m(m(T.leaf,T.copper,.38),T.cream,.24)],per:4,dens:1,full:1.8,
  shore:[m(T.forest,T.ink,.2),T.forest,T.leaf,m(T.leaf,T.copper,.28)],grass:[m(T.forest,T.ink,.35),T.forest,T.leaf,m(T.leaf,T.copper,.3),m(m(T.leaf,T.copper,.45),T.cream,.25)],flowers:[T.copper,m(T.copper,T.cream,.35)],air:'birds'},
 autumn:{seed:13,sky:[[0,m(T.cream,T.copper,.42)],[.5,m(T.cream,T.copper,.16)],[1,m(T.cream,T.copper,.36)]],sun:day,sunCol:m(T.cream,'#FFFFFF',.4),sunGlow:m(T.cream,T.copper,.35),cloud:T.cream,haze:m(T.cream,T.copper,.27),hill:m(T.bark,T.forest,.45),water:m(T.bark,T.copper,.25),
  bank:[m(T.bark,T.ink,.5),m(T.bark,T.copper,.25)],trunk:[m(T.bark,T.ink,.7),m(T.bark,T.ink,.35),m(T.bark,T.copper,.4),T.ink],leaves:[m(T.rust,T.ink,.3),T.rust,m(T.rust,T.copper,.5),T.copper,m(T.copper,T.cream,.2),m(T.copper,T.cream,.45)],per:3,dens:.95,full:1.3,
  shore:[T.rust,m(T.rust,T.copper,.6),T.copper,m(T.copper,T.cream,.3)],shore2:[T.bark,T.leaf,m(T.leaf,T.copper,.45),m(T.copper,T.cream,.2)],grass:[m(T.bark,T.ink,.4),T.bark,m(T.bark,T.copper,.55),m(T.copper,T.cream,.2),m(T.copper,T.cream,.42)],litter:[T.rust,T.copper,m(T.rust,T.copper,.5),m(T.copper,T.cream,.3)],air:'leaves'},
 winter:{seed:14,sky:[[0,m(T.patina,T.holo,.55)],[.55,m(m(T.patina,T.holo,.5),T.cream,.55)],[1,m(T.cream,T.copper,.14)]],sun:day,sunCol:'#FFFFFF',sunGlow:T.cream,cloud:'#FFFFFF',haze:m(m(T.holo,T.patina,.35),T.cream,.6),hill:m(T.forest,T.patina,.28),water:m(T.patina,T.holo,.35),
  bank:[m(T.holo,T.patina,.3),m(T.cream,'#FFFFFF',.7)],trunk:[m(T.bark,T.ink,.6),m(T.bark,T.ink,.2),m(T.bark,T.cream,.3),T.ink],leaves:null,snow:m(T.white,'#FFFFFF',.7),grass:[T.bark,m(T.bark,T.copper,.5),m(T.copper,T.cream,.3)],air:'snow'},
 night:{seed:15,sky:[[0,T.violet],[.55,m(T.violet,T.ash,.17)],[1,m(m(T.violet,T.cyan,.3),T.ash,.2)]],stars:1,aurora:1,moon:1,sun:[2560,390,96],sunCol:T.holo,sunGlow:T.cyan,glowA:.2,cloud:T.ash,cloudA:.3,haze:m(m(T.violet,T.cyan,.3),T.ash,.2),hill:m(T.violet,'#000000',.25),water:T.violet,mist:.42,
  bank:[m(T.violet,'#000000',.3),m(T.violet,T.ash,.13)],trunk:[m(T.violet,T.ash,.3),m(T.violet,T.ash,.62),m(T.ash,T.holo,.45),T.violet],leaves:[m(T.magenta,T.violet,.62),m(T.magenta,T.violet,.3),m(T.magenta,T.coral,.5),T.coral,m(T.coral,T.white,.22),m(T.coral,T.white,.5)],per:3,dens:.8,full:1.35,glow:1,
  shore:[m(T.violet,T.cyan,.15),m(T.violet,T.cyan,.3),m(T.violet,T.cyan,.5),m(T.violet,T.cyan,.72)],shore2:[m(T.violet,T.magenta,.2),m(T.violet,T.magenta,.42),m(T.magenta,T.coral,.4),T.coral],grass:[m(T.violet,'#000000',.2),m(T.violet,T.ash,.22),m(T.violet,T.cyan,.22),m(T.violet,T.cyan,.38),m(T.violet,T.cyan,.62)],shrooms:1,air:'spores'},
};
const CANOPY={
 'canopy-day':{bg:[[0,m(T.cream,'#FFFFFF',.4)],[.45,T.cream],[1,m(T.cream,T.patina,.5)]],bokeh:[T.patina,T.copper,T.leaf],twig:T.bark,vein:T.cream,leaves:[[T.leaf,T.forest],[m(T.leaf,T.patina,.3),T.leaf],[T.forest,m(T.forest,T.ink,.3)],[m(T.patina,T.cream,.1),m(T.patina,T.leaf,.4)],[m(T.copper,T.cream,.15),T.copper]]},
 'canopy-night':{bg:[[0,m(T.violet,T.ash,.16)],[.45,T.violet],[1,m(T.violet,'#000000',.3)]],bokeh:[T.cyan,T.magenta,T.ash],twig:m(T.ash,T.violet,.3),vein:T.holo,glow:1,edge:[T.cyan,T.holo,T.magenta],leaves:[[m(T.violet,T.cyan,.5),m(T.violet,T.cyan,.2)],[m(T.violet,T.ash,.5),m(T.violet,T.ash,.2)],[T.coral,m(T.magenta,T.violet,.45)],[m(T.violet,T.magenta,.5),m(T.violet,T.magenta,.2)]]},
};
const LOGO={spring:'black',summer:'black',autumn:'black',winter:'black',night:'white','canopy-day':'black','canopy-night':'white'};
// Fine noise hides banding in the long sky gradients.
function dither(c){ const g=c.getContext('2d'), d=g.getImageData(0,0,W,H), a=d.data; seed(1); for(let i=0;i<a.length;i+=4){ const n=(rnd()-.5)*3; a[i]+=n; a[i+1]+=n; a[i+2]+=n; } g.putImageData(d,0,0); }
// The logo files are used unchanged (black on white / white on black): only their background is keyed out.
async function putLogo(c,url,white,cx,cy,size){ const im=new Image(); im.src=url; await im.decode(); const [k,g]=mk(im.width,im.height); g.drawImage(im,0,0); const d=g.getImageData(0,0,k.width,k.height), a=d.data;
  for(let i=0;i<a.length;i+=4){ const l=(a[i]+a[i+1]+a[i+2])/765*(a[i+3]/255); if(white){ a[i+3]=Math.max(0,(l-.03)/.97)*255; a[i]=a[i+1]=a[i+2]=255; } else { a[i+3]=Math.min(255,Math.max(0,(1-l)/(1-32.7/255)*255)); a[i]=35; a[i+1]=31; a[i+2]=32; } }
  g.putImageData(d,0,0); const x=c.getContext('2d'); x.imageSmoothingQuality='high'; x.drawImage(k,cx-size/2,cy-size/2,size,size); }
const toB64=c=>c.toDataURL('image/png').split(',')[1];
window.make=async(name,logos)=>{ const can=name in CANOPY, c=can?canopy(CANOPY[name]):scene(THEMES[name]); dither(c); const plain=toB64(c); const w=LOGO[name];
  await putLogo(c,logos[w],w==='white',...(can?[W/2,H/2-24,820]:[1290,310,520])); return [plain,toB64(c)]; };
window.NAMES=[...Object.keys(THEMES),...Object.keys(CANOPY)];
