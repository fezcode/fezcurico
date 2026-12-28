/* Every pointer of every pack, drawn as shapes on a 64 x 64 grid.
   Used by tools/build-pointers.mjs (Node) to make the .ani files and by docs/preview.html (browser).
   Each drawing is a function of t, 0 to 1, and repeats without a seam. */
(root=>{
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,u)=>{const x=hex(a),y=hex(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*u).toString(16).padStart(2,'0')).join('')};
const poly=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p};
const join=ps=>{const p=new Path2D();ps.forEach(q=>p.addPath(q));return p};
const circ=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,TAU);return p};
/* the outline that keeps a pointer visible on any background: a dark line with a light one around it (or the reverse) */
function edge(c,p,outer,w1,inner,w2){
  c.save();c.lineJoin='round';c.lineCap='round';
  c.save();c.shadowColor='rgba(8,16,30,.42)';c.shadowBlur=3*c.k;c.shadowOffsetX=.9*c.k;c.shadowOffsetY=1.5*c.k;
  c.strokeStyle=outer;c.lineWidth=w1;c.stroke(p);c.restore();
  c.strokeStyle=outer;c.lineWidth=w1;c.stroke(p);
  c.strokeStyle=inner;c.lineWidth=w2;c.stroke(p);c.restore();
}
const fill=(c,p,s)=>{c.fillStyle=s;c.fill(p)};
const at=(c,x,y,s,f)=>{c.save();c.translate(x,y);c.scale(s,s);const k=c.k;c.k=k*s;f();c.k=k;c.restore()};
/* polygon given along the arrow's axis: x runs from the tip toward the lower right */
const diag=(a,b)=>[5+(a-b)*Math.SQRT1_2,4+(a+b)*Math.SQRT1_2];
const axis=pts=>poly(pts.map(q=>diag(q[0],q[1])));
const S={
  link:new Path2D('M19 9.5a5 5 0 0 1 10 0V24a4.2 4 0 0 1 8.4 0v2a4 4 0 0 1 8 0v2.4a3.8 3.8 0 0 1 7.6 0V43C53 53 47 59 38 59H33C27 59 23 56.500 20 52L9.500 39C6.500 35 11 31 15 34L19 37.500Z'),
  move:poly([[32,5],[42,16],[35.5,16],[35.5,28.5],[48,28.5],[48,22],[59,32],[48,42],[48,35.5],[35.5,35.5],[35.5,48],[42,48],[32,59],[22,48],[28.5,48],[28.5,35.5],[16,35.5],[16,42],[5,32],[16,22],[16,28.5],[28.5,28.5],[28.5,16],[22,16]]),
  text:poly([[22,7],[30,7],[32,9],[34,7],[42,7],[42,12],[34.6,12],[34.6,52],[42,52],[42,57],[34,57],[32,55],[30,57],[22,57],[22,52],[29.4,52],[29.4,12],[22,12]]),
  up:poly([[32,5],[48,23],[38.5,23],[38.5,57],[25.5,57],[25.5,23],[16,23]]),
  cross:join([poly([[30,5],[34,5],[34,23],[30,23]]),poly([[30,41],[34,41],[34,59],[30,59]]),poly([[5,30],[23,30],[23,34],[5,34]]),poly([[41,30],[59,30],[59,34],[41,34]]),circ(32,32,2.4)]),
  pen:axis([[0,0],[14,-6],[61,-6],[65,-3],[65,3],[61,6],[14,6]]),
  help:circ(46.5,46.5,12.5),
  pin:new Path2D('M46.500 60C41 53 36 48 36 42.500A10.500 10.500 0 0 1 57 42.500C57 48 52 53 46.500 60Z'),
  person:join([circ(46.5,39.5,6.3),new Path2D('M34.500 59.500V57.500A12 10 0 0 1 58.500 57.500V59.500Z')]),
  ban:(()=>{const p=new Path2D();p.arc(32,32,25,0,TAU);p.closePath();p.moveTo(49.5,32);p.arc(32,32,17.5,0,TAU,true);p.closePath();
    const a=Math.PI/4,q=(x,y)=>[32+x*cos(a)-y*sin(a),32+x*sin(a)+y*cos(a)];p.addPath(poly([q(-21,-3.8),q(21,-3.8),q(21,3.8),q(-21,3.8)]));return p})()
};

const DBL=[[5,32],[19,18],[19,27],[45,27],[45,18],[59,32],[45,46],[45,37],[19,37],[19,46]];
const ANG={we:0,nwse:Math.PI/4,ns:Math.PI/2,nesw:-Math.PI/4};
Object.entries(ANG).forEach(([k,a])=>{S[k]=poly(DBL.map(([x,y])=>[32+(x-32)*cos(a)-(y-32)*sin(a),32+(x-32)*sin(a)+(y-32)*cos(a)]))});
/* a soft glint that crosses a shape once per loop, for pointers that must stay still to aim with */
function glint(c,p,t){
  const g=t*100-10;c.save();c.clip(p);fill(c,poly([[g,0],[g+9,0],[g-13,64],[g-22,64]]),'#ffffffa6');c.restore();
}
/* the white marks on the small badges */
function mark(c,role){
  c.strokeStyle=c.fillStyle='#ffffff';c.lineCap='round';c.lineJoin='round';
  if(role==='help'){c.lineWidth=3.2;c.stroke(new Path2D('M42.300 43.200A4.300 4.300 0 1 1 48.600 47C47 48 46.500 48.600 46.500 50'));c.fill(circ(46.5,54.2,1.95))}
  if(role==='pin')c.fill(circ(46.5,42.5,3.9));
}

/* ---------- 1. Shard: cut crystal ---------- */
const IRI=['#7cf3ff','#4f9dff','#8a63ff','#ff6fcf','#ffc9ea','#a8fff0'];
const iri=u=>{u=((u%1)+1)%1*IRI.length;const i=Math.floor(u);return mix(IRI[i],IRI[(i+1)%IRI.length],u-i)};
const facet=(u,t)=>mix(iri(u*.55+t),'#ffffff',Math.pow(Math.max(0,cos(TAU*(t-u))),8)*.8);
const Sedge=(c,p)=>edge(c,p,'#ffffff',7.4,'#231a5e',4);
function shardArrow(c,t){
  const r=Math.SQRT1_2,m=(a,b)=>[5+(a-b)*r,4+(a+b)*r];
  const T=m(0,0),Z=m(65,0),s=[1,-1].map(d=>({S:m(25,13.5*d),C:m(27,4.6*d),D:m(54,2.8*d),E:m(55,8.5*d)}));
  Sedge(c,poly([T,s[0].S,s[0].E,Z,s[1].E,s[1].S]));
  [[.05,[T,s[0].S,s[0].C]],[.55,[T,s[1].S,s[1].C]],[.3,[T,s[0].C,s[1].C]],[.2,[s[0].S,s[0].E,s[0].D,s[0].C]],[.75,[s[1].S,s[1].E,s[1].D,s[1].C]],
   [.45,[s[0].C,s[0].D,s[1].D,s[1].C]],[.6,[s[0].D,s[0].E,Z]],[.95,[s[1].D,s[1].E,Z]],[.8,[s[0].D,s[1].D,Z]]].forEach(([u,p])=>{
    const q=poly(p),f=facet(u,t);fill(c,q,f);c.strokeStyle=mix(f,'#ffffff',.55);c.lineWidth=.6;c.lineJoin='round';c.stroke(q)});
}
function crystal(c,p,t){
  Sedge(c,p);c.save();c.clip(p);const g=11;
  const v=(i,j)=>[i*g+4*sin(i*7.1+j*3.7),j*g+4*cos(i*4.3+j*8.9)];
  for(let i=-1;i<7;i++)for(let j=-1;j<7;j++){const a=v(i,j),b=v(i+1,j),d=v(i,j+1),e=v(i+1,j+1);
    [[a,b,d,.0],[b,e,d,.17]].forEach(q=>{const f=facet((i+j)*.11+q[3],t),y=poly(q.slice(0,3));fill(c,y,f);c.strokeStyle=f;c.lineWidth=.4;c.stroke(y)})}
  c.restore();
}
function shardMat(c,p,t,role){
  crystal(c,p,t);
  if(role==='help'||role==='pin'){fill(c,p,'#3a1f9a99');mark(c,role)}
  if(role==='pen'){c.save();c.clip(p);fill(c,axis([[0,0],[14,-6],[14,6]]),'#231a5e');fill(c,axis([[14,-6],[65,-6],[65,-1.5],[14,-1.5]]),'#ffffff66');c.restore()}
}
function gem(c,t){
  const R=20,H=27,a=t*TAU,ti=.32;
  const rot=([x,y,z])=>{const X=x*cos(a)+z*sin(a),Z=-x*sin(a)+z*cos(a);return [32+X,32+y*cos(ti)-Z*sin(ti),y*sin(ti)+Z*cos(ti)]};
  const ring=[0,1,2,3,4,5].map(i=>rot([R*cos(i*TAU/6),-4,R*sin(i*TAU/6)])),up=rot([0,-H*.82,0]),dn=rot([0,H,0]),fs=[];
  for(let i=0;i<6;i++){const p=ring[i],q=ring[(i+1)%6];fs.push([up,p,q,i/6],[dn,q,p,i/6+.4])}
  const vis=fs.filter(f=>((f[1][0]-f[0][0])*(f[2][1]-f[0][1])-(f[1][1]-f[0][1])*(f[2][0]-f[0][0]))<0);
  Sedge(c,join(vis.map(f=>poly(f.slice(0,3)))));
  vis.forEach(f=>{const y=poly(f.slice(0,3)),l=(f[0][0]+f[1][0]+f[2][0])/96;
    fill(c,y,mix(iri(f[3]),l<1?'#ffffff':'#2b1f7a',Math.min(.75,Math.abs(1-l)*1.5)));c.strokeStyle='#ffffffaa';c.lineWidth=.7;c.lineJoin='round';c.stroke(y)});
}
const Shard={arrow:shardArrow,busy:gem,mat:shardMat};

/* ---------- 2. Pinwheel: folded paper ---------- */
const PC={blue:'#2f6fe0',red:'#f0503c',yel:'#ffc62e',grn:'#22a884',wht:'#ffffff',ink:'#16243d'};
const Pedge=(c,p)=>edge(c,p,'#ffffff',7,PC.ink,3.8);
function plane(c,t){
  const f=2.4*sin(TAU*t),T=[5,4],A=[56,21+f],B=[21+f,56],a=[33,28.5],b=[28.5,33],Q=[41,44-f*.4];
  Pedge(c,join([poly([T,A,a]),poly([T,B,b]),poly([T,a,Q,b])]));
  const l=.10+.06*sin(TAU*t);
  fill(c,poly([T,a,Q,b]),mix(PC.blue,'#0c2a66',.45));fill(c,poly([T,a,Q]),PC.blue);
  fill(c,poly([T,A,a]),mix('#ffffff',PC.blue,l*.5));fill(c,poly([T,B,b]),mix('#ffffff',PC.blue,.24-l*.5));
  const cut=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
  fill(c,poly([cut(T,A,.62),A,cut(a,A,.5)]),PC.red);fill(c,poly([cut(T,B,.62),B,cut(b,B,.5)]),mix(PC.red,'#7a1420',.22));
}
function pinwheel(c,t){
  const cs=[PC.red,PC.yel,PC.grn,PC.blue],r=27,pt=(a,q)=>[32+q*cos(a),32+q*sin(a)],O=[32,32];
  const v=cs.map((col,i)=>{const a=t*TAU+i*TAU/4;return{col,o:[O,pt(a,r),pt(a+.82,r*.74)],f:[O,pt(a+.82,r*.74),pt(a+.36,r*.5)]}});
  Pedge(c,join(v.map(x=>poly(x.o))));
  v.forEach(x=>{fill(c,poly(x.o),x.col);fill(c,poly(x.f),mix(x.col,PC.ink,.32))});
  fill(c,circ(32,32,4.2),PC.ink);fill(c,circ(32,32,2.7),'#ffffff');
}
function paper(c,p,t,role){
  Pedge(c,p);c.save();c.clip(p);const sh=.05*sin(TAU*t);
  const two=(pts,col,dark)=>fill(c,poly(pts),dark?mix(col,PC.ink,.24+sh):mix(col,'#ffffff',.06-sh*.8));
  if(role==='move'){[[PC.red,0],[PC.yel,1],[PC.grn,2],[PC.blue,3]].forEach(([k,i])=>{c.save();c.translate(32,32);c.rotate(i*TAU/4);
      two([[0,0],[-32,-32],[0,-32]],k,0);two([[0,0],[0,-32],[32,-32]],k,1);c.restore()})}
  else if(role in ANG){c.translate(32,32);c.rotate(ANG[role]);c.translate(-32,-32);two([[0,0],[32,0],[32,32],[0,32]],PC.blue,0);two([[0,32],[32,32],[32,64],[0,64]],PC.blue,1);two([[32,0],[64,0],[64,32],[32,32]],PC.red,0);two([[32,32],[64,32],[64,64],[32,64]],PC.red,1);
      two([[24,20],[40,20],[40,32],[24,32]],PC.wht,0);two([[24,32],[40,32],[40,44],[24,44]],PC.wht,1)}
  else if(role==='link'){fill(c,p,'#ffffff');fill(c,poly([[24,0],[31,0],[31,40],[24,36]]),'#dbe6f7');fill(c,poly([[37,20],[64,20],[64,64],[43,64]]),'#dbe6f7');
      fill(c,poly([[0,49],[64,45],[64,64],[0,64]]),PC.blue);fill(c,poly([[38,46],[64,45],[64,64],[42,64]]),mix(PC.blue,PC.ink,.28));
      c.strokeStyle=PC.ink;c.lineWidth=1.3;c.beginPath();[[29,24,37],[37.4,27,37],[45.4,30,37]].forEach(q=>{c.moveTo(q[0],q[1]);c.lineTo(q[0],q[2])});c.stroke();
      const g=(t*1.6%1.6)*64-12;fill(c,poly([[g,0],[g+7,0],[g-9,64],[g-16,64]]),'#ffffff88')}
  else if(role==='text'){fill(c,p,'#ffffff');fill(c,poly([[0,0],[64,0],[64,15],[0,12]]),PC.blue);fill(c,poly([[0,52],[64,49],[64,64],[0,64]]),PC.red);fill(c,poly([[32,15],[64,15],[64,50],[32,50]]),'#d3dff2')}
  else if(role==='up'){two([[0,0],[32,0],[32,64],[0,64]],PC.blue,0);two([[32,0],[64,0],[64,64],[32,64]],PC.blue,1);two([[0,46],[32,46],[32,64],[0,64]],PC.red,0);two([[32,46],[64,46],[64,64],[32,64]],PC.red,1)}
  else if(role==='cross'){[[PC.red,[[20,0],[44,0],[32,30]]],[PC.yel,[[64,20],[64,44],[34,32]]],[PC.grn,[[20,64],[44,64],[32,34]]],[PC.blue,[[0,20],[0,44],[30,32]]]].forEach(([k,q])=>fill(c,poly(q),k));fill(c,circ(32,32,3),'#ffffff')}
  else if(role==='pen'){fill(c,p,PC.yel);fill(c,axis([[14,0],[70,0],[70,8],[14,8]]),mix(PC.yel,PC.ink,.22));fill(c,axis([[0,0],[14,-6],[14,6]]),'#ffe7c4');fill(c,axis([[0,0],[6.5,-3],[6.5,3]]),PC.ink);
      fill(c,axis([[50,-7],[54,-7],[54,7],[50,7]]),'#ffffff');fill(c,axis([[54,-7],[70,-7],[70,0],[54,0]]),PC.red);fill(c,axis([[54,0],[70,0],[70,7],[54,7]]),mix(PC.red,PC.ink,.22))}
  else if(role==='help'||role==='pin'||role==='person'){const k={help:PC.blue,pin:PC.red,person:PC.grn}[role];fill(c,p,mix(k,'#ffffff',.05));fill(c,poly([[46.5,30],[64,30],[64,64],[46.5,64]]),mix(k,PC.ink,.22+sh));mark(c,role)}
  else{fill(c,p,PC.red);for(let i=0;i<8;i++){const a=i*TAU/8+.2;if(i%2)fill(c,poly([[32,32],[32+40*cos(a),32+40*sin(a)],[32+40*cos(a+TAU/8),32+40*sin(a+TAU/8)]]),mix(PC.red,PC.ink,.2+sh))}}
  c.restore();
  if(role==='text'||role==='cross'||role==='pen')glint(c,p,t);
}
const Pin={arrow:plane,busy:pinwheel,mat:paper};

/* ---------- 3. Koi ---------- */
const KO={ink:'#14233f',red:'#f2472b',wht:'#ffffff',fin:'#ffd9c8',pink:'#ff8fb1',leaf:'#3f9d6d'};
const Kedge=(c,p)=>edge(c,p,'#ffffff',6.6,KO.ink,3.6);
function fish(c,sp,w,flap,pal){
  const N=26,nrm=s=>{const a=sp(s-.01),b=sp(s+.01),x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[-y/l,x/l]};
  const off=(s,d)=>{const p=sp(s),n=nrm(s);return[p[0]+n[0]*d,p[1]+n[1]*d]};
  const W=s=>w*(2.93*Math.pow(s,.8)*Math.pow(1-s,.75)+.2*s);
  const L=[],R=[];for(let i=0;i<=N;i++){const s=i/N;L.push(off(s,W(s)));R.unshift(off(s,-W(s)))}
  const body=poly(L.concat(R));
  const tail=new Path2D(),q=off(.9,w*.18),q2=off(.9,-w*.18),a=off(1.28,w*1.02),b=off(1.28,-w*1.02),n=off(1.1,0),m1=off(1.05,w*.35),m2=off(1.05,-w*.35);
  tail.moveTo(...q);tail.quadraticCurveTo(...m1,...a);tail.quadraticCurveTo(...off(1.2,w*.3),...n);tail.quadraticCurveTo(...off(1.2,-w*.3),...b);tail.quadraticCurveTo(...m2,...q2);tail.closePath();
  const fin=d=>{const f=new Path2D();f.moveTo(...off(.3,W(.3)*.8*d));f.quadraticCurveTo(...off(.38,w*(1.9+flap)*d),...off(.64,w*(1.95+flap)*d));f.quadraticCurveTo(...off(.56,w*1.2*d),...off(.52,W(.52)*.8*d));f.closePath();return f};
  const fins=join([tail,fin(1),fin(-1)]);
  Kedge(c,join([body,fins]));fill(c,fins,pal.fin);fill(c,body,pal.body);
  c.save();c.clip(body);pal.spots.forEach(([s,d,r])=>{const p=off(s,d*w);fill(c,circ(p[0],p[1],r*w),pal.spot)});c.restore();
  [1,-1].forEach(d=>{const p=off(.2,W(.2)*.62*d);fill(c,circ(p[0],p[1],w*.13),pal.eye)});
}
const K1={body:KO.wht,fin:KO.fin,spot:KO.red,eye:KO.ink,spots:[[.24,.1,.62],[.36,-.3,.5],[.62,.45,.5],[.72,.1,.42]]};
const K2={body:KO.red,fin:'#ffb199',spot:KO.wht,eye:KO.ink,spots:[[.45,.3,.5],[.7,-.2,.42]]};
const swim=(c,t,L,w)=>fish(c,s=>{const y=5.4*Math.pow(Math.max(0,s),1.7)*sin(TAU*t-2.6*s),a=s*L,r=Math.SQRT1_2;return[5+(a-y)*r,4+(a+y)*r]},w,.18*sin(TAU*t),K1);
function petals(c,n,r,w,rot,col,tip){
  const ps=[];for(let i=0;i<n;i++){const a=rot+i*TAU/n,P=(x,y)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)],p=new Path2D();p.moveTo(0,0);p.bezierCurveTo(...P(r*.3,-w),...P(r*.7,-w),...P(r,0));p.bezierCurveTo(...P(r*.7,w),...P(r*.3,w),0,0);p.closePath();ps.push(p)}
  return{p:join(ps),draw(){const g=c.createRadialGradient(0,0,r*.15,0,0,r);g.addColorStop(0,col);g.addColorStop(1,tip);ps.forEach(q=>{fill(c,q,g);c.strokeStyle=KO.ink;c.lineWidth=.9;c.lineJoin='round';c.stroke(q)})}};
}
function koiLink(c,t){
  swim(c,t,36,7.4);const o=.86+.14*sin(TAU*t);
  at(c,46,46,1,()=>{const A=petals(c,8,13.5*o,4.6,.2,'#ffffff',KO.pink),B=petals(c,5,8.5*o,3.4,.5,'#fff3c9','#ffc0d2');Kedge(c,A.p);A.draw();B.draw();fill(c,circ(0,0,2.4),'#ffb52e')});
}
function koiBusy(c,t){
  [[0,K1],[1,K2]].forEach(([i,k])=>fish(c,s=>{const a=TAU*t+i*Math.PI-s*1.95,r=15.2+1.1*sin(TAU*t*3-5*s)*s;return[32+r*cos(a),32+r*sin(a)]},6,.15*sin(TAU*t*3),k));
}
function koiMat(c,p,t,role){
  if(role==='link')return koiLink(c,t);
  if(role==='text'){const st=poly([[29.6,8],[34.4,8],[34.4,56],[29.6,56]]),caps=join([poly([[23,6],[41,6],[41,10.5],[23,10.5]]),poly([[23,53.5],[41,53.5],[41,58],[23,58]])]);
    const y=sin(TAU*t),lf=new Path2D();lf.moveTo(34,25);lf.quadraticCurveTo(41,15+y,50,17+y*1.6);lf.quadraticCurveTo(45,26+y,34,25);lf.closePath();
    Kedge(c,join([st,caps,lf]));fill(c,st,'#58b985');fill(c,caps,'#58b985');fill(c,lf,KO.leaf);[10.5,24,38.5,53].forEach(q=>fill(c,poly([[29.6,q-.9],[34.4,q-.9],[34.4,q+.9],[29.6,q+.9]]),KO.ink));fill(c,poly([[30.6,12],[31.9,12],[31.9,52],[30.6,52]]),'#c9f5da');return}
  if(role==='move'||role in ANG){const n=role==='move'?4:2,b=1+.035*sin(TAU*t);
    at(c,32,32,1,()=>{const D=petals(c,n,27*b,n===4?10:12,role==='move'?-TAU/4:ANG[role],'#ffffff',KO.red);Kedge(c,D.p);D.draw();const e=circ(0,0,6);Kedge(c,e);fill(c,e,'#ffb52e');fill(c,circ(-1.5,-1.5,1.7),'#fff3c9')});return}
  if(role==='up')return fish(c,s=>[32+5*Math.pow(Math.max(0,s),1.7)*sin(TAU*t-2.6*s),5+s*38],8,.18*sin(TAU*t),K1);
  if(role==='cross'){Kedge(c,p);fill(c,p,'#58b985');fill(c,circ(32,32,2.4),KO.red);glint(c,p,t);return}
  if(role==='pen'){Kedge(c,p);c.save();c.clip(p);fill(c,p,'#58b985');fill(c,axis([[19,-4],[70,-4],[70,-1.5],[19,-1.5]]),'#c9f5da');[34,49].forEach(x=>fill(c,axis([[x,-8],[x+2,-8],[x+2,8],[x,8]]),KO.ink));
    fill(c,axis([[0,0],[14,-7],[17,-7],[17,7],[14,7]]),KO.ink);fill(c,axis([[17,-8],[21,-8],[21,8],[17,8]]),KO.red);c.restore();glint(c,p,t);return}
  if(role==='help'||role==='pin'||role==='person'){Kedge(c,p);fill(c,p,role==='person'?KO.leaf:KO.red);mark(c,role);return}
  /* unavailable: one brush stroke ring */
  const ring=new Path2D(),i=[],o=[];for(let k=0;k<=40;k++){const a=-1.1+TAU*.93*k/40,w=2.2+3.4*sin(Math.PI*Math.min(1,k/40+.12));o.push([32+(21.5+w)*cos(a),32+(21.5+w)*sin(a)]);i.unshift([32+(21.5-w)*cos(a),32+(21.5-w)*sin(a)])}
  const u=join([poly(o.concat(i)),poly([[14.5,18.5],[18.5,14.5],[49.5,45],[45,49.5]])]);Kedge(c,u);fill(c,u,KO.red);
  c.save();c.clip(u);const a=TAU*t;fill(c,circ(32+22*cos(a),32+22*sin(a),7),'#ff8a6b');c.restore();
}
const Koi={arrow:(c,t)=>swim(c,t,46,8.3),busy:koiBusy,mat:koiMat};

/* ---------- 4. Dewdrop: glass filled with liquid ---------- */
const DW={ink:'#2a1746',top:'#ffb02e',mid:'#ff5a5f',bot:'#d42a9b'};
const drop=new Path2D('M6 5.500C22 8.500 51 12.500 51 33A17.500 17.500 0 0 1 33.500 50.500C13.500 50.500 9 21.500 6 5.500Z');
function liquid(c,p,t,lvl,cols){
  edge(c,p,DW.ink,9,'#ffffff',5);c.save();c.clip(p);
  fill(c,p,'#fff0e6');
  const wave=(ph,dy)=>{const w=new Path2D();w.moveTo(-4,70);for(let x=-4;x<=68;x+=2)w.lineTo(x,lvl+dy+2.2*sin(TAU*(x/38+t+ph))+(x-32)*.1*sin(TAU*t));w.lineTo(68,70);w.closePath();return w};
  fill(c,wave(.45,-2.4),cols[0]+'88');const g=c.createLinearGradient(0,lvl-3,0,Math.max(lvl+8,58));g.addColorStop(0,cols[0]);g.addColorStop(.5,cols[1]);g.addColorStop(1,cols[2]);fill(c,wave(0,0),g);
  [[24,.1,1.7],[34,.45,2.3],[41,.75,1.5]].forEach(([x,o,r])=>{const u=(t+o)%1,y=60-u*(60-lvl);c.globalAlpha=Math.min(1,(1-u)*4);fill(c,circ(x+1.4*sin(TAU*(u*2+o)),y,r),'#ffffffcc')});
  c.restore();
}
const WARM=[DW.top,DW.mid,DW.bot];
const shine=(c,d)=>{c.strokeStyle='#ffffffdd';c.lineWidth=2.4;c.lineCap='round';c.stroke(new Path2D(d))};
const Dew={
  arrow(c,t){liquid(c,drop,t,17,WARM);shine(c,'M46 28.500C45 22.500 40.500 19 35.500 17')},
  busy(c,t){liquid(c,circ(32,32,23),t,32-22*cos(TAU*t)*.92,WARM);shine(c,'M15 27C17 20 22 16 27 14.500')},
  mat(c,p,t,role){
    liquid(c,p,t,{link:27,text:20,move:26,ban:20,up:22,cross:18,pen:14,help:40,pin:39,person:42}[role]??29,role==='ban'||role==='pin'?['#ff7a6b','#ee2f4a','#b3123f']:WARM);
    if(role==='help'||role==='pin'){fill(c,p,'#6a145f55');mark(c,role)}
    if(role==='link'){c.strokeStyle=DW.ink;c.lineWidth=1.4;c.lineCap='round';c.stroke(new Path2D('M29 26V36M37.400 28V36M45.400 31V37'));shine(c,'M22.300 11V22')}
  }
};

const rr=(x,y,w,h,r)=>new Path2D(`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}Z`);
const clip=(c,p,f)=>{c.save();c.clip(p);f();c.restore()};
const spin=(c,x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);f();c.restore()};
const ring=(x,y,R,r)=>{const p=new Path2D();p.arc(x,y,R,0,TAU);p.closePath();p.moveTo(x+r,y);p.arc(x,y,r,0,TAU,true);p.closePath();return p};
const ell=(x,y,a,b,rot=0)=>{const p=new Path2D();p.ellipse(x,y,a,b,rot,0,TAU);return p};
const nav=poly([[5,4],[57,24.5],[33,33],[24.5,57]]);

/* ---------- 5. Aurora: northern lights ---------- */
const Aedge=(c,p)=>edge(c,p,'#ffffff',7.6,'#141a3c',4.4);
function glow(c,p,t){
  Aedge(c,p);clip(c,p,()=>{
    fill(c,p,'#1b2a6b');
    [['#19e6a8',0,1,18],['#36b4ff',.27,1,20],['#b05cff',.52,-1,20],['#ff5fae',.78,1,16],['#7dffd6',.4,-1,11]].forEach(([k,o,d,r],i)=>{
      const a=TAU*(t*d+o),x=30+(15+i*2)*cos(a),y=30+(13+i*2)*sin(a+o*3),g=c.createRadialGradient(x,y,0,x,y,r*1.35);
      g.addColorStop(0,k);g.addColorStop(.35,k+'cc');g.addColorStop(1,k+'00');c.fillStyle=g;c.fillRect(0,0,64,64)});
    c.strokeStyle='#ffffff66';c.lineWidth=2;c.lineJoin='round';c.stroke(p);
  });
}
const Aurora={arrow:(c,t)=>glow(c,nav,t),
  busy(c,t){const p=ring(32,32,24,14);Aedge(c,p);fill(c,p,'#1b2a6b');
    const g=c.createConicGradient(TAU*t,32,32);[[0,'#19e6a800'],[.25,'#19e6a8'],[.5,'#36b4ff'],[.75,'#b05cff'],[.97,'#ff8fc8'],[1,'#ff8fc800']].forEach(s=>g.addColorStop(...s));fill(c,p,g);
    const a=TAU*(t-.03);fill(c,circ(32+19*cos(a),32+19*sin(a),4.4),'#ffffff')},
  mat(c,p,t,role){glow(c,p,t);if(role==='help'||role==='pin'){fill(c,p,'#1b1a5c66');mark(c,role)}}};

/* ---------- 6. Runestone: carved slate ---------- */
const RS={ink:'#1a202c',hi:'#c3cfdc',md:'#8b9ab0',lo:'#5d6b82'};
const Redge=(c,p)=>edge(c,p,'#ffffff',7.2,RS.ink,3.9);
const heat=u=>mix('#7a2a12','#ffb13d',u);
function rune(c,d,u,w=2.6){
  const p=d instanceof Path2D?d:new Path2D(d);c.save();c.lineCap='round';c.lineJoin='round';
  c.strokeStyle=RS.ink;c.lineWidth=w+1.9;c.stroke(p);
  c.shadowColor=`rgba(255,120,30,${u})`;c.shadowBlur=5*c.k;c.strokeStyle=heat(u);c.lineWidth=w;c.stroke(p);c.restore();
  c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=Math.max(0,u*1.6-.7);c.strokeStyle='#fff3c4';c.lineWidth=w*.42;c.stroke(p);c.restore();
}
const pulse=(t,o)=>.12+.88*Math.pow(.5+.5*cos(TAU*(t-o)),2);
function rock(c,p,seed){
  Redge(c,p);clip(c,p,()=>{fill(c,p,RS.md);
    for(let i=0;i<13;i++){const x=(i*37+seed*13)%64,y=(i*23+seed*29)%64,s=5+(i*7)%7;fill(c,poly([[x,y-s],[x+s*1.1,y-s*.2],[x+s*.4,y+s],[x-s,y+s*.4]]),i%2?RS.hi+'66':RS.lo+'77')}
    c.save();c.translate(1.5,1.7);c.strokeStyle='#dfe8f1bb';c.lineWidth=2.4;c.lineJoin='round';c.stroke(p);c.restore();
    c.save();c.translate(-1.4,-1.5);c.strokeStyle='#2e3747aa';c.lineWidth=2.4;c.stroke(p);c.restore()});
}
const flint=axis([[0,0],[13,-8],[24,-13],[36,-18],[47,-19],[43,-8],[49,0],[42,9],[47,20],[34,17],[22,13],[11,6.500]]);
const cen={link:[34,44],move:[32,32],text:[32,32],up:[32,34],we:[32,32],ns:[32,32],nwse:[32,32],nesw:[32,32]};
const Rune={
  arrow(c,t){rock(c,flint,3);const l=(a,b)=>{const q=diag(a,b);return q[0].toFixed(1)+' '+q[1].toFixed(1)};
    rune(c,`M${l(13,0)}L${l(41,0)}`,pulse(t,0));rune(c,`M${l(20,0)}L${l(28,-7.5)}M${l(20,0)}L${l(28,7.5)}`,pulse(t,.22));rune(c,`M${l(31,0)}L${l(39,-10)}M${l(31,0)}L${l(39,10)}`,pulse(t,.44))},
  busy(c,t){const st=[];for(let i=0;i<7;i++){const a=i*TAU/7-TAU/4,R=(x,y)=>[32+x*cos(a)-y*sin(a),32+x*sin(a)+y*cos(a)];st.push([poly([R(14,-5),R(26,-6.5),R(28,1),R(25.5,6),R(14.5,4.5)]),a,i/7])}
    Redge(c,join(st.map(s=>s[0])));st.forEach(([p,a,o],i)=>{const u=pulse(t,o);fill(c,p,mix(RS.md,RS.hi,.35));clip(c,p,()=>{c.strokeStyle=RS.lo;c.lineWidth=2.4;c.stroke(p)});
      rune(c,`M${32+17.5*cos(a)} ${32+17.5*sin(a)}L${32+23.5*cos(a)} ${32+23.5*sin(a)}`,u,3)});
    const h=.55+.45*cos(TAU*t*1);const g=c.createRadialGradient(32,32,0,32,32,9);g.addColorStop(0,'#fff3c4');g.addColorStop(.4,'#ff9a2e');g.addColorStop(1,'#ff6a0000');c.globalAlpha=.55+.45*h;c.fillStyle=g;c.fillRect(20,20,24,24);c.globalAlpha=1},
  mat(c,p,t,role){rock(c,p,role.length+role.charCodeAt(0));const u=pulse(t,0),v=pulse(t,.3);
    if(role in ANG){spin(c,32,32,ANG[role],()=>{rune(c,'M-11 0H11',u);rune(c,'M-15 -4.500L-19.500 0L-15 4.500M15 -4.500L19.500 0L15 4.500',v)})}
    else if(role==='move'){rune(c,'M32 25L39 32L32 39L25 32Z',u);rune(c,'M32 14V17M32 47V50M14 32H17M47 32H50',v)}
    else if(role==='link'){rune(c,'M24 12V25',v);rune(c,'M36 35L43 43L36 51L29 43Z',u);rune(c,'M36 43V43.100',v)}
    else if(role==='text')rune(c,'M32 15V49',u,1.7);
    else if(role==='up'){rune(c,'M32 16V49',u);rune(c,'M32 26L38 32M32 26L26 32',v)}
    else if(role==='cross')rune(c,'M32 9V20M32 44V55M9 32H20M44 32H55',u,1.3);
    else if(role==='pen'){const a=diag(17,0),b=diag(57,0);rune(c,`M${a}L${b}`,u,2.3);fill(c,axis([[0,0],[11,-4.7],[11,4.7]]),RS.ink);const s=diag(5,0);fill(c,circ(...s,2),heat(v))}
    else if(role==='help'||role==='pin'){fill(c,p,'#232b3acc');c.save();c.shadowColor='#ff7a1e';c.shadowBlur=4*u*c.k;mark(c,role);c.restore()}
    else if(role==='person'){rune(c,'M46.500 50.500V57',u,2);rune(c,'M41 55H52',v,2)}
    else if(role==='ban')for(let i=0;i<6;i++){const a=i*TAU/6+.25;rune(c,`M${32+21.2*cos(a)} ${32+21.2*sin(a)}L${32+21.2*cos(a+.45)} ${32+21.2*sin(a+.45)}`,pulse(t,i/6),2.6)}}};

/* ---------- 7. Clockwork: enamel and copper gears ---------- */
const CW={ink:'#14313a',case:'#19a08f',dark:'#0d5a5f',lite:'#7be3cf',cop:'#ec8a4a',cop2:'#b9552a',brs:'#ffd9a6'};
const Cedge=(c,p)=>edge(c,p,'#ffffff',7.2,CW.ink,4);
function gearPath(n,R){const d=[];for(let i=0;i<n;i++){const a=i*TAU/n,w=TAU/n;[[0,.80],[.12,1],[.42,1],[.54,.80]].forEach(([u,r])=>d.push([R*r*cos(a+w*u),R*r*sin(a+w*u)]))}return poly(d)}
function gear(c,x,y,n,R,a,k=CW.cop,k2=CW.cop2){spin(c,x,y,a,()=>{const p=gearPath(n,R);c.strokeStyle=CW.ink;c.lineWidth=1.6;c.lineJoin='round';c.stroke(p);fill(c,p,k);
  c.strokeStyle=k2;c.lineWidth=R*.13;c.stroke(circ(0,0,R*.62));for(let i=0;i<4;i++){c.save();c.rotate(i*TAU/4);fill(c,rr(R*.1,-R*.08,R*.5,R*.16,R*.05),k2);c.restore()}fill(c,circ(0,0,R*.26),CW.ink);fill(c,circ(0,0,R*.13),CW.brs)})}
function enamel(c,p){Cedge(c,p);clip(c,p,()=>{const g=c.createLinearGradient(0,0,50,64);g.addColorStop(0,'#35c9b1');g.addColorStop(1,'#128277');fill(c,p,g);c.save();c.translate(1.2,1.3);c.strokeStyle=CW.lite;c.lineWidth=2;c.lineJoin='round';c.stroke(p);c.restore()})}
const inset=poly([[13.500,12],[44,24.300],[28.800,28.800],[24.300,44]]);
const Clock={
  arrow(c,t){enamel(c,nav);c.strokeStyle=CW.ink;c.lineWidth=2.4;c.lineJoin='round';c.stroke(inset);fill(c,inset,CW.dark);
    clip(c,inset,()=>{const s=TAU/10*2*t;gear(c,19,18,10,8.4,s);gear(c,33.8,23.300,10,8,-s+.2);gear(c,23.5,33.500,10,8,-s+.15,CW.brs,CW.cop)});
    fill(c,circ(50.500,24.600,1.700),CW.brs);fill(c,circ(24.600,50.500,1.700),CW.brs)},
  busy(c,t){const a=TAU/12*3*t,b=TAU/8*3*t,P=join([circ(23.500,38,18),circ(46.500,17.500,12.500)]);Cedge(c,P);fill(c,P,CW.dark);
    gear(c,23.5,38,12,17.8,a);gear(c,46.5,17.5,8,12.6,-b+.2,'#35c9b1','#128277')},
  mat(c,p,t,role){enamel(c,p);const a=TAU/8*2*t,g=(x,y,R=6.500,d=1,n=8)=>gear(c,x,y,n,R,a*d);
    if(role==='move'||role in ANG){fill(c,circ(32,32,8.6),CW.ink);g(32,32,7.6);const e=role==='move'?[0,1,2,3].map(i=>i*TAU/4):[ANG[role],ANG[role]+Math.PI];e.forEach(q=>fill(c,circ(32+20.500*cos(q),32+20.500*sin(q),1.900),CW.brs))}
    else if(role==='link'){fill(c,circ(35,45,9),CW.ink);g(35,45,8);c.strokeStyle=CW.ink;c.lineWidth=1.5;c.lineCap='round';c.stroke(new Path2D('M20.200 17H27.800M20.200 23H27.800M29 27V33M37.400 28V34M45.400 31V38'));fill(c,circ(24,11,2),CW.brs)}
    else if(role==='text'){fill(c,circ(32,32,6.4),CW.ink);g(32,32,5.4);fill(c,rr(23,8.4,18,2.2,1),CW.brs);fill(c,rr(23,53.500,18,2.2,1),CW.brs)}
    else if(role==='up'){fill(c,circ(32,20,7),CW.ink);g(32,20,6);fill(c,rr(26.500,50,11,3,1),CW.brs);fill(c,rr(26.500,44,11,3,1),CW.brs)}
    else if(role==='cross'){fill(c,circ(32,32,2.4),CW.cop);const u=6*sin(TAU*t);[0,1,2,3].forEach(i=>spin(c,32,32,i*TAU/4,()=>fill(c,rr(16.500+u*.6,-2,3,4,1),CW.brs)))}
    else if(role==='pen'){fill(c,axis([[0,0],[14,-6],[14,6]]),CW.brs);fill(c,axis([[0,0],[5,-2.2],[5,2.2]]),CW.ink);const q=diag(46,0);[20,24].forEach(x=>fill(c,axis([[x,-6],[x+2,-6],[x+2,6],[x,6]]),CW.brs));fill(c,circ(...q,6),CW.ink);g(...q,5.2)}
    else if(role==='help'||role==='pin'){fill(c,p,CW.dark+'99');mark(c,role)}
    else if(role==='person'){g(46.5,55.5,4.4)}
    else if(role==='ban'){clip(c,p,()=>{fill(c,p,'#e0522f');fill(c,poly([[64,0],[64,64],[0,64]]),'#b93a1f')});for(let i=0;i<8;i++){const q=i*TAU/8+a/2;fill(c,circ(32+21.2*cos(q),32+21.2*sin(q),1.700),CW.brs)}}}};

/* ---------- 8. Liftoff: a rocket ---------- */
const LO={ink:'#1b2450',hull:'#ffffff',shade:'#cdd8ee',red:'#ff4d4d',red2:'#c92d49',win:'#4cc3ff',fl:['#ff8a1f','#ffd23d','#ffffff']};
const Ledge=(c,p)=>edge(c,p,'#ffffff',7.2,LO.ink,3.8);
const curveA=(...n)=>{const p=new Path2D();n.forEach(([k,...v])=>{const q=[];for(let i=0;i<v.length;i+=2)q.push(...diag(v[i],v[i+1]));p[{M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo'}[k]](...q)});p.closePath();return p};
const hull=curveA(['M',0,0],['Q',13,-11.500,31,-10],['Q',41,-9,46,-6],['L',46,6],['Q',41,9,31,10],['Q',13,11.500,0,0]);
const fins=join([1,-1].map(d=>curveA(['M',29,9*d],['Q',38,13*d,42,21*d],['Q',48,22*d,51,18*d],['Q',51,10*d,45,5*d])));
function rocket(c,t){
  const f=.5+.3*sin(TAU*t*3)+.2*sin(TAU*t*5),fl=(w,l)=>curveA(['M',45,-w],['Q',52+l*.5,-w*1.2,53+l,sin(TAU*t*4)*1.6],['Q',52+l*.5,w*1.2,45,w]);
  const F=fl(6.500,14+5*f);Ledge(c,join([hull,fins,F]));fill(c,F,LO.fl[0]);fill(c,fl(4.200,8+4*f),LO.fl[1]);fill(c,fl(2.2,3+3*f),LO.fl[2]);
  fill(c,fins,LO.red);clip(c,fins,()=>fill(c,axis([[25,0],[60,0],[60,-30],[25,-30]]),LO.red2));
  fill(c,hull,LO.hull);clip(c,hull,()=>{fill(c,axis([[-2,-2.500],[60,-2.500],[60,-20],[-2,-20]]),LO.shade);fill(c,axis([[-3,-20],[13,-20],[13,20],[-3,20]]),LO.red);fill(c,axis([[-3,-20],[13,-20],[13,-2.500],[-3,-2.500]]),LO.red2);fill(c,axis([[41.500,-20],[60,-20],[60,20],[41.500,20]]),LO.ink)});
  const w=diag(26,0);fill(c,circ(...w,6.200),LO.ink);fill(c,circ(...w,4.500),LO.win);fill(c,circ(w[0]-1.2,w[1]-1.6,1.500),'#ffffff');
}
const Lift={arrow:rocket,
  busy(c,t){const a=TAU*t,m=[32+27*cos(a)*.94-6*sin(a)*.3,32+27*cos(a)*-.34+7*sin(a)*.94],rg=ell(32,32,27.500,8.500,-.35),ri=ell(32,32,21,4.900,-.35),b=circ(32,32,16),M=circ(m[0],m[1],4.6),front=sin(a)>0;
    Ledge(c,join([b,rg]));if(!front){Ledge(c,M);fill(c,M,'#ffe9a8')}
    fill(c,rg,'#ffd23d');fill(c,ri,LO.ink);clip(c,(()=>{const h=new Path2D();h.addPath(b);return h})(),()=>{fill(c,b,'#ff6b6b');[[20,5,'#ff9d6b'],[29,6,'#ffc27a'],[41,5,'#d63f6b']].forEach(([y,h,k],i)=>{c.beginPath();c.moveTo(10,y);for(let x=10;x<=54;x+=2)c.lineTo(x,y+1.3*sin(TAU*(x/22+t+i*.3)));for(let x=54;x>=10;x-=2)c.lineTo(x,y+h+1.3*sin(TAU*(x/22+t+i*.3+.2)));c.closePath();c.fillStyle=k;c.fill()})});
    spin(c,32,32,-.35,()=>{c.lineWidth=6.6;c.strokeStyle=LO.ink;const q=new Path2D();q.ellipse(0,0,24.200,6.700,0,.02,Math.PI-.02);c.stroke(q);c.lineWidth=3.6;c.strokeStyle='#ffd23d';c.stroke(q)});
    if(front){Ledge(c,M);fill(c,M,'#ffe9a8')}},
  mat(c,p,t,role){Ledge(c,p);const port=(x,y,r)=>{fill(c,circ(x,y,r),LO.ink);const g=.5+.5*sin(TAU*t);fill(c,circ(x,y,r*.7),mix(LO.win,'#c8f1ff',g*.7));fill(c,circ(x-r*.2,y-r*.25,r*.22),'#ffffff')};
    clip(c,p,()=>{fill(c,p,LO.hull);
      if(role==='move'||role in ANG){spin(c,32,32,ANG[role]||0,()=>{fill(c,poly([[-40,0],[40,0],[40,40],[-40,40]]),LO.shade);const n=role==='move'?4:2;for(let i=0;i<n;i++){c.save();c.rotate(i*TAU/n);fill(c,poly([[15.500,-20],[40,-20],[40,20],[15.500,20]]),LO.red);fill(c,poly([[15.500,0],[40,0],[40,20],[15.500,20]]),LO.red2);c.restore()}})}
      else if(role==='link'){fill(c,poly([[40,20],[64,20],[64,64],[40,64]]),LO.shade);fill(c,poly([[0,50],[64,47],[64,64],[0,64]]),LO.red);fill(c,poly([[40,48],[64,47],[64,64],[40,64]]),LO.red2);c.strokeStyle='#8b9bc4';c.lineWidth=1.6;c.stroke(new Path2D('M18 15.500Q24 18 30 15.500M18 23Q24 25.500 30 23'));c.strokeStyle=LO.ink;c.lineWidth=1.4;c.lineCap='round';c.stroke(new Path2D('M29 26V36M37.400 28V36M45.400 31V37'))}
      else if(role==='text'||role==='up'){fill(c,poly([[32,0],[64,0],[64,64],[32,64]]),LO.shade);fill(c,poly([[0,0],[64,0],[64,role==='up'?23:13],[0,role==='up'?23:13]]),LO.red);fill(c,poly([[0,51],[64,51],[64,64],[0,64]]),role==='up'?LO.ink:LO.red);if(role==='text')[20,28,36,44].forEach((y,i)=>fill(c,circ(32,y,1.5),mix('#9fb0d6',LO.red,Math.pow(.5+.5*cos(TAU*(t-i/4)),3))))}
      else if(role==='cross'){fill(c,p,LO.red);const u=(t*2%1);fill(c,circ(32,32,2.4),LO.win);c.globalAlpha=Math.min(1,4*sin(Math.PI*u));[0,1,2,3].forEach(i=>spin(c,32,32,i*TAU/4,()=>fill(c,poly([[24-u*14,-3],[29-u*14,-3],[29-u*14,3],[24-u*14,3]]),'#ffffff')));c.globalAlpha=1}
      else if(role==='pen'){fill(c,axis([[0,0],[70,0],[70,-9],[0,-9]]),LO.shade);fill(c,axis([[0,-9],[14,-9],[14,9],[0,9]]),LO.red);fill(c,axis([[0,0],[5,-3],[5,3]]),LO.ink);fill(c,axis([[53,-9],[70,-9],[70,9],[53,9]]),LO.red);fill(c,axis([[50,-9],[53,-9],[53,9],[50,9]]),LO.ink)}
      else if(role==='ban'){fill(c,p,LO.red);for(let i=0;i<10;i++){const a=i*TAU/10+TAU/10*2*t*1;fill(c,poly([[32+10*cos(a),32+10*sin(a)],[32+30*cos(a),32+30*sin(a)],[32+30*cos(a+.3),32+30*sin(a+.3)]]),LO.red2)}}
      else fill(c,p,{help:'#3a7bff',pin:LO.red,person:LO.hull}[role])});
    if(role==='move'||role in ANG)port(32,32,6.500);if(role==='up')port(32,32,5);if(role==='pen')port(...diag(32,0),3.800);if(role==='text'||role==='cross'||role==='link'||role==='up')glint(c,p,t);if(role==='pen'){glint(c,p,t);port(...diag(32,0),3.800)}
    if(role==='person'){fill(c,rr(41.5,36.500,10,6.500,3),LO.win);fill(c,circ(46.500,55,2),LO.red)}mark(c,role)}};

/* ---------- 9. Mochi: a calico cat ---------- */
const MO={ink:'#4a2c3a',fur:'#fff7ea',gin:'#ff9d4d',brn:'#6b4a4a',pink:'#ff8fa8'};
const Medge=(c,p)=>edge(c,p,'#ffffff',7,MO.ink,3.8);
function fur(c,p,sp){Medge(c,p);clip(c,p,()=>{fill(c,p,MO.fur);sp.forEach(([x,y,r,k])=>fill(c,ell(x,y,r,r*.82,.5),k||MO.gin))})}
const shut=t=>{const u=Math.abs(((t+.5)%1)-.5);return u<.045?.12:1};
function catTail(c,f,w){const L=[],R=[];for(let i=0;i<=16;i++){const s=i/16,a=f(Math.max(0,s-.01)),b=f(s+.01),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],q=f(s);L.push([q[0]+n[0]*w,q[1]+n[1]*w]);R.unshift([q[0]-n[0]*w,q[1]-n[1]*w])}const e=f(1);return[poly(L.concat(R)),circ(e[0],e[1],w)]}
const paw=(c,x,y,s)=>at(c,x,y,s,()=>{fill(c,ell(0,2.200,4.300,3.500),MO.pink);[[-4.600,-2],[-1.700,-4.600],[1.700,-4.600],[4.600,-2]].forEach(q=>fill(c,ell(q[0],q[1],1.450,1.800),MO.pink))});
const catBody=new Path2D('M5 4Q20 6.500 31 14Q42 10.500 53 20.500Q57 25 51.500 28Q42 31 36.500 36.500Q31 42 28 51.500Q25 57 20.500 53Q10.500 42 14 31Q6.500 20 5 4Z');
const Mochi={
  arrow(c,t){const f=s=>{const w=sin(TAU*t-s*2)*6*s,a=29+s*36,q=[5+(a*Math.SQRT1_2*1.05-w*.7),4+(a*Math.SQRT1_2*1.05+w*.7)];return q},T=catTail(c,f,3.600);
    Medge(c,join([...T]));T.forEach(p=>fill(c,p,MO.gin));clip(c,T[0],()=>[.55,.75].forEach(s=>fill(c,circ(...f(s),2.300),'#e5762b')));fill(c,T[1],MO.fur);
    fur(c,catBody,[[6,6,14],[52,22,10,MO.brn],[20,55,8]]);
    const e=shut(t);[[19.500,27],[31,19.500]].forEach(([x,y])=>spin(c,x,y,-.55,()=>{fill(c,ell(0,0,2.700,3.300*e+.3),MO.ink);if(e>.5)fill(c,circ(-.7,-1.2,1),'#ffffff')}));
    spin(c,28.300,27,-.55,()=>{fill(c,poly([[-2,-1.200],[2,-1.200],[0,1.500]]),MO.pink);c.strokeStyle=MO.ink;c.lineWidth=1.200;c.lineCap='round';c.stroke(new Path2D('M0 1.500Q-1.500 4.200 -3.500 3M0 1.500Q1.500 4.200 3.500 3'))})},
  busy(c,t){const b=1+.025*sin(TAU*t),body=ell(33,37,23.500*b,18.500*b),head=ell(21,40,12.500,10.500),ears=join([poly([[10.500,35],[11,24.500],[19.500,30.500]]),poly([[23.500,30],[31,25],[31.500,36]])]);
    const zs=[0,.5].map(o=>{const u=(t+o)%1;return[44+u*8,20-u*13,.55+u*.5,Math.sin(Math.PI*u)]}),tl=new Path2D('M53 41C55 55 38 57 27 53.500');
    Medge(c,join([body,head,ears]));clip(c,body,()=>{fill(c,body,MO.fur);fill(c,ell(43,24,15,10,.3),MO.gin);fill(c,ell(55,40,8,9),MO.brn)});
    c.lineCap='round';c.strokeStyle=MO.ink;c.lineWidth=9;c.stroke(tl);c.strokeStyle=MO.gin;c.lineWidth=6.200;c.stroke(tl);
    c.strokeStyle=MO.ink;c.lineWidth=2.400;c.lineJoin='round';c.stroke(join([ears,head]));fill(c,ears,MO.gin);fill(c,head,MO.fur);clip(c,head,()=>fill(c,ell(28,31,8,6.500,.4),MO.gin));
    c.strokeStyle=MO.ink;c.lineWidth=1.700;c.stroke(new Path2D('M12.500 40Q15 42.700 17.500 40M23.500 40Q26 42.700 28.500 40'));fill(c,poly([[19,42.500],[22.500,42.500],[20.700,44.800]]),MO.pink);
    zs.forEach(([x,y,s,o])=>{c.save();c.globalAlpha=o;at(c,x,y,s,()=>{const z=new Path2D('M0 0H7L0 8H7');c.lineJoin='round';c.strokeStyle='#ffffff';c.lineWidth=6.500;c.stroke(z);c.strokeStyle=MO.ink;c.lineWidth=3;c.stroke(z)});c.restore()})},
  mat(c,p,t,role){const u=.5+.5*sin(TAU*t);
    if(role==='link'){fur(c,p,[[50,30,9],[14,54,12,MO.brn]]);const s=1+.05*u;at(c,35.500,46,1.500*s,()=>fill(c,new Path2D('M0 -3.500C3 -3.500 5.500 0 5 2.500C4.500 4.800 1.500 3.500 0 3.500C-1.500 3.500 -4.500 4.800 -5 2.500C-5.500 0 -3 -3.500 0 -3.500Z'),MO.pink));[[24,11.500,2.700,3.600],[33.200,30,2.300,3],[41.400,31.500,2.300,2.800],[49,34,2.100,2.600]].forEach(q=>fill(c,ell(...q),MO.pink));glint(c,p,t);return}
    if(role==='move'||role in ANG){fur(c,p,[]);const n=role==='move'?4:2;clip(c,p,()=>spin(c,32,32,ANG[role]||0,()=>{for(let i=0;i<n;i++){c.save();c.rotate(i*TAU/n);fill(c,ell(27-3.500*u,0,11,20),i%2?MO.brn:MO.gin);c.restore()}}));paw(c,32,32.300,(role==='move'?.95:.9)*(1+.24*u));return}
    if(role==='text'||role==='up'){fur(c,p,[]);clip(c,p,()=>{for(let i=-1;i<7;i++){const y=(i+t)*11;fill(c,poly([[0,y],[32,y+4],[64,y],[64,y+5],[32,y+9],[0,y+5]]),MO.gin)}});return}
    if(role==='cross'){fur(c,p,[]);clip(c,p,()=>fill(c,p,MO.gin));fill(c,circ(32,32,2.600),MO.pink);glint(c,p,t);return}
    if(role==='pen'){fur(c,p,[]);clip(c,p,()=>{fill(c,p,MO.pink);fill(c,axis([[0,0],[14,-7],[14,7]]),MO.fur);fill(c,axis([[0,0],[6,-3],[6,3]]),MO.ink);fill(c,axis([[14,0],[70,0],[70,9],[14,9]]),'#e56c8b');fill(c,axis([[55,-9],[70,-9],[70,9],[55,9]]),MO.gin)});glint(c,p,t);return}
    if(role==='ban'){Medge(c,p);clip(c,p,()=>{fill(c,p,'#f0566f');fill(c,poly([[64,0],[64,64],[0,64]]),'#d23d5e')});for(let i=0;i<6;i++){const a=i*TAU/6+t*TAU/6;spin(c,32+21.200*cos(a),32+21.200*sin(a),a+TAU/4,()=>paw(c,0,.3,.5))}return}
    Medge(c,p);fill(c,p,{help:'#ff8a3d',pin:'#f0566f',person:MO.fur}[role]);if(role==='person')clip(c,p,()=>fill(c,poly([[30,50],[64,50],[64,64],[30,64]]),MO.gin));mark(c,role)}};

/* ---------- 10. Arcade: pixels ---------- */
const PX=['#ff4f8b','#ff8f3f','#ffe04a','#4fe08a','#3fc6ff','#a77bff'];
const parse=(s,x,y)=>{const m={};s.split('/').forEach((r,j)=>[...r].forEach((k,i)=>{if(k!==' ')m[(x+i)+','+(y+j)]=k}));return m};
const P_ARROW=parse('X/XX/X.X/X..X/X...X/X....X/X.....X/X......X/X...XXXXX/X.X..X/XX X..X/X  X..X/    X..X/    XXX',1,1);
const P_HAND=parse('    XX/   X..X/   X..X/   X..X/   X..XXX/   X..X..XX/   X..X..X.X/ XXX..X..X.X/X..X.......X/X..........X/ X.........X/  X.......X/   X......X/   XXXXXXXX',2,1);
const cache={};
/* The other shapes on a 16 x 16 grid: which cells are filled. x and y run from 2 to 13, u and v are distances from the middle. */
const wide=(w,k)=>w[k-2]/2, HEAD=[2,4,6,8,2,2,2,2,8,6,4,2], HEAD4=[2,4,6,2,2,2,2,2,2,6,4,2];
const down=(x,y)=>(x+y<=8||x+y>=22||Math.abs(x-y)<=1);
const SHAPE={
  ns:(x,y,u)=>u<wide(HEAD,y), we:(x,y,u,v)=>v<wide(HEAD,x), move:(x,y,u,v)=>u<wide(HEAD4,y)||v<wide(HEAD4,x),
  nwse:down, nesw:(x,y)=>down(15-x,y), up:(x,y,u)=>u<(y<6?y-1:2), text:(x,y,u)=>u<(y===2||y===13?3:1),
  cross:(x,y,u,v)=>Math.min(u,v)<1&&Math.max(u,v)>2, pen:(x,y)=>Math.abs(x-y)<=1,
  ban:(x,y,u,v)=>{const r=Math.hypot(u,v);return r<6.300&&(r>4.500||Math.abs(x-y)<=1)}
};
function cells(role){
  if(cache[role])return cache[role];const m={};
  for(let x=2;x<14;x++)for(let y=2;y<14;y++)if(SHAPE[role](x,y,Math.abs(x-7.5),Math.abs(y-7.5)))m[x+','+y]='.';
  Object.keys(m).forEach(k=>{const[x,y]=k.split(',').map(Number);[[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const n=(x+d[0])+','+(y+d[1]);if(!m[n])m[n]='X'})});
  return cache[role]=m;
}
/* cells reach a little under their right and lower neighbors, so no gaps show at sizes that don't divide evenly */
function pixels(c,m,t,col){const e=Object.entries(m).map(([k,v])=>[...k.split(',').map(Number),v]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]),all=new Path2D();e.forEach(([i,j])=>all.rect(i*4,j*4,4,4));
  c.save();c.lineJoin='miter';c.shadowColor='rgba(8,16,30,.42)';c.shadowBlur=3*c.k;c.shadowOffsetY=1.500*c.k;c.strokeStyle='#ffffff';c.lineWidth=3;c.stroke(all);c.restore();
  const st=Math.floor(t*12+1e-6);e.forEach(([i,j,v])=>{c.fillStyle=v==='X'?'#1a1440':v==='.'?col?col(i,j,st):PX[(((j-st)>>1)%6+6)%6]:v==='w'?'#ffffff':v==='s'?'#ffe04a':v==='r'?'#ff4f8b':'#3fc6ff';c.fillRect(i*4,j*4,m[(i+1)+','+j]?4.5:4,m[i+','+(j+1)]?4.5:4)})}
function hourglass(t){const rows=['XXXXXXXXXXX',' XwwwwwwwX',' XwwwwwwwX','  XwwwwwX','   XwwwX','    XwX','   XwwwX','  XwwwwwX',' XwwwwwwwX',' XwwwwwwwX','XXXXXXXXXXX'].map(r=>[...r.padEnd(11)]);
  const st=Math.floor(t*12+1e-6);let top=[],bot=[];[1,2,3,4].forEach(y=>rows[y].forEach((k,x)=>k==='w'&&top.push([y,x])));[9,8,7,6].forEach(y=>rows[y].map((k,x)=>[k,x]).filter(q=>q[0]==='w').sort((a,b)=>Math.abs(a[1]-5)-Math.abs(b[1]-5)).forEach(q=>bot.push([y,q[1]])));
  const n=22,g=Math.round(n*st/12);top=top.filter(([y])=>y>=1);top.slice(g).forEach(([y,x])=>rows[y][x]='s');bot.slice(0,g).forEach(([y,x])=>rows[y][x]='s');if(g<n)rows[5][5]='s';
  return parse(rows.map(r=>r.join('')).join('/'),2,2)}
const Arcade={arrow:(c,t)=>pixels(c,P_ARROW,t),busy:(c,t)=>pixels(c,hourglass(t),t),
  mat(c,p,t,role){if(role==='link')return pixels(c,P_HAND,t);
    if(role==='help')return pixels(c,parse(' XXXXX /X.....X/X.www.X/X...w.X/X..w..X/X.....X/X..w..X/ XXXXX ',7,7),t,()=>'#7a4dff');
    if(role==='pin')return pixels(c,parse(' XXXXX /XrrrrrX/XrrwrrX/XrwwwrX/XrrwrrX/ XrrrX /  XrX  /   X   ',7,7),t);
    if(role==='person')return pixels(c,parse('  XXX  / X...X / X...X /  XXX  / X...X /X.....X/X.....X/XXXXXXX',7,7),t);
    if(role==='ban')return pixels(c,cells(role),t,(i,j,s)=>((i+j+s)%4<2?'#ff4f8b':'#d42a66'));
    pixels(c,cells(role),t)}};


/* ms: length of the loop. slow: gentle enough for 15 frames a second. steps: moves in this many jumps, not smoothly. */
const PACKS=[
 {id:'shard',name:'Shard',text:'A cut-crystal spike. Color and light travel across its faces, and a turning gem shows when Windows is busy.',k:Shard,ms:3000},
 {id:'pinwheel',name:'Pinwheel',text:'Folded paper in bright flat colors. The arrow is a paper plane and busy is a spinning pinwheel.',k:Pin,ms:2000},
 {id:'koi',name:'Koi',text:'The arrow is a koi that swims in place. A lotus opens on links, and two koi circle while you wait.',k:Koi,ms:2000},
 {id:'dewdrop',name:'Dewdrop',text:'A glass drop filled with warm liquid that sloshes and bubbles. It fills and empties when busy.',k:Dew,ms:2400},
{id:'mochi',name:'Mochi',text:'A calico cat shaped like an arrow. It blinks and swings its tail, naps while Windows is busy, and offers a paw on links.',k:Mochi,ms:3000},
 {id:'liftoff',name:'Liftoff',text:'A little rocket with a flickering flame. A moon circles a ringed planet when busy, and links get an astronaut glove.',k:Lift,ms:2000},
 {id:'runestone',name:'Runestone',text:'Chipped slate carved with runes that heat up and cool down in turn. Busy is a stone circle lighting one stone after another.',k:Rune,ms:2600},
 {id:'clockwork',name:'Clockwork',text:'Green enamel with a window onto turning copper gears, and small moving parts on the other pointers.',k:Clock,ms:3200},
 {id:'aurora',name:'Aurora',text:'The simplest one: a clean modern arrow with northern lights drifting inside.',k:Aurora,ms:4000,slow:true},
 {id:'arcade',name:'Arcade',text:'Chunky pixels with color bars rolling through them, and an hourglass whose sand runs grain by grain.',k:Arcade,ms:1600,steps:12}];
/* The 17 Windows pointers, in the order a pointer scheme lists them.
   reg: value name under HKCU\\Control Panel\\Cursors. ticks: length of a frame in 1/60 s. */
const ROLES=[
 {id:'arrow',file:'arrow',reg:'Arrow',label:'Normal select',ticks:2},
 {id:'help',file:'help',reg:'Help',label:'Help select',ticks:3},
 {id:'work',file:'working',reg:'AppStarting',label:'Working in background',ticks:2},
 {id:'busy',file:'busy',reg:'Wait',label:'Busy',ticks:2},
 {id:'cross',file:'precision',reg:'Crosshair',label:'Precision select',ticks:4},
 {id:'text',file:'text',reg:'IBeam',label:'Text select',ticks:4},
 {id:'pen',file:'handwriting',reg:'NWPen',label:'Handwriting',ticks:4},
 {id:'ban',file:'unavailable',reg:'No',label:'Unavailable',ticks:4},
 {id:'ns',file:'resize-vertical',reg:'SizeNS',label:'Vertical resize',ticks:4},
 {id:'we',file:'resize-horizontal',reg:'SizeWE',label:'Horizontal resize',ticks:4},
 {id:'nwse',file:'resize-diagonal-1',reg:'SizeNWSE',label:'Diagonal resize 1',ticks:4},
 {id:'nesw',file:'resize-diagonal-2',reg:'SizeNESW',label:'Diagonal resize 2',ticks:4},
 {id:'move',file:'move',reg:'SizeAll',label:'Move',ticks:4},
 {id:'up',file:'alternate',reg:'UpArrow',label:'Alternate select',ticks:4},
 {id:'link',file:'link',reg:'Hand',label:'Link select',ticks:2},
 {id:'pin',file:'location',reg:'Pin',label:'Location select',ticks:3},
 {id:'person',file:'person',reg:'Person',label:'Person select',ticks:3}];
const BADGE={help:1,pin:1,person:1};
/* x, y and scale for pointers whose outline would otherwise touch the edge */
const FIT={shard:{arrow:[.7,.7,.98],pen:[.7,.7,.98],pin:[.5,.3,.98]},dewdrop:{pen:[1.2,1.2,.97],link:[1.6,1.9,.95],pin:[.8,.8,.95],person:[.8,.8,.95]},
  mochi:{arrow:[1.3,1.3,.93],busy:[1,.8,.97],pen:[.8,.8,.97],pin:[.6,.4,.97],person:[.6,.5,.97]},
  liftoff:{arrow:[1.1,1.1,.96],busy:[2.2,2.2,.93],work:[.6,.6,.96],pen:[.8,.8,.97],pin:[.6,.4,.97],person:[.6,.5,.97]},
  runestone:{arrow:[.7,.7,.98],busy:[.6,.6,.98],pen:[.8,.8,.97],pin:[.6,.4,.97],person:[.6,.5,.97]},
  clockwork:{arrow:[.7,.7,.98],pen:[.8,.8,.97],pin:[.6,.4,.97],person:[.6,.5,.97]},
  aurora:{arrow:[1,1,.97],pen:[.8,.8,.97],pin:[.6,.4,.97],person:[.6,.5,.97]}};
/* hotspot in 64ths of the pointer's size */
function hotspot(p,role){
  const h=tip(p,role),f=FIT[p.id]?.[role];
  return f?[f[0]+h[0]*f[2],f[1]+h[1]*f[2]]:h;
}
function tip(p,role){
  if(p.id==='arcade'){if(role==='link')return[28,4.5];if(role==='pen')return[7,7];if(role==='up')return[32,6]}
  if(role==='arrow'&&p.id==='dewdrop')return[6,5.5];
  if(role==='arrow'||role==='work'||role==='pen'||BADGE[role])return[5,4];
  if(role==='link')return p.id==='koi'?[5,4]:[24,4.5];
  return role==='up'?[32,5]:[32,32];
}
/* draws one pointer, n x n pixels, at time t (0 to 1) of its loop */
function paint(c,p,role,t,n){
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,n,n);c.k=n/64;c.scale(n/64,n/64);
  const f=FIT[p.id]?.[role];if(f){c.translate(f[0],f[1]);c.scale(f[2],f[2])}
  if(role==='arrow')p.k.arrow(c,t);
  else if(role==='busy')p.k.busy(c,t);
  else if(role==='work'){at(c,1,.8,.8,()=>p.k.arrow(c,t));at(c,35,35,.44,()=>p.k.busy(c,t))}
  else{if(BADGE[role])at(c,1.3,1,.74,()=>p.k.arrow(c,t));p.k.mat(c,S[role],t,role)}
}
/* how a pointer is cut into frames: how many, and the length of each in 1/60 s */
function timing(p,role){
  if(p.steps)return{count:p.steps,ticks:Math.round(p.ms*.06/p.steps)};
  const ticks=p.slow?Math.max(4,role.ticks):role.ticks;
  return{count:Math.round(p.ms*.06/ticks),ticks};
}
/* shared with icons.js */
const kit={TAU,sin,cos,mix,poly,join,circ,rr,ell,fill,at,clip,spin,shine,iri,gem,PC,DW,WARM,KO,K1,K2,fish,petals};
root.Fezcurico={PACKS,ROLES,hotspot,paint,timing,kit};
})(globalThis);
