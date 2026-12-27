/* Every pointer of every pack, drawn as shapes on a 64 x 64 grid.
   Used by build.mjs (Node) to make the .ani files and by docs/preview.html (browser).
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

const PACKS=[
 {id:'shard',name:'Shard',text:'A cut-crystal spike. Color and light travel across its faces, and a turning gem shows when Windows is busy.',k:Shard,ms:3000},
 {id:'pinwheel',name:'Pinwheel',text:'Folded paper in bright flat colors. The arrow is a paper plane and busy is a spinning pinwheel.',k:Pin,ms:2000},
 {id:'koi',name:'Koi',text:'The arrow is a koi that swims in place. A lotus opens on links, and two koi circle while you wait.',k:Koi,ms:2000},
 {id:'dewdrop',name:'Dewdrop',text:'A glass drop filled with warm liquid that sloshes and bubbles. It fills and empties when busy.',k:Dew,ms:2400}];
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
const FIT={shard:{arrow:[.7,.7,.98],pen:[.7,.7,.98],pin:[.5,.3,.98]},dewdrop:{pen:[1.2,1.2,.97],link:[1.6,1.9,.95],pin:[.8,.8,.95],person:[.8,.8,.95]}};
/* hotspot in 64ths of the pointer's size */
function hotspot(p,role){
  const h=tip(p,role),f=FIT[p.id]?.[role];
  return f?[f[0]+h[0]*f[2],f[1]+h[1]*f[2]]:h;
}
function tip(p,role){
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
root.FezCursors={PACKS,ROLES,hotspot,paint};
})(globalThis);
