/* Every icon of every set, drawn as shapes on a 64 x 64 grid. Load art.js first.
   Used by tools/build-icons.mjs (Node) to make the ICO, PNG and SVG files and by docs/preview.html (browser). */
(root=>{
const {TAU,sin,cos,mix,poly,join,circ,rr,ell,fill,at,clip,shine,iri,gem,PC,DW,WARM,KO,K1,K2,fish,petals}=root.Fezcurico.kit;
const ICONS=[
 {id:'folder',file:'folder',label:'Folder'},
 {id:'documents',file:'documents',label:'Documents'},
 {id:'downloads',file:'downloads',label:'Downloads'},
 {id:'pictures',file:'pictures',label:'Pictures'},
 {id:'music',file:'music',label:'Music'},
 {id:'videos',file:'videos',label:'Videos'},
 {id:'pc',file:'this-pc',label:'This PC'},
 {id:'drive',file:'drive',label:'Drive'},
 {id:'bin',file:'recycle-bin-empty',label:'Recycle Bin, empty'},
 {id:'binfull',file:'recycle-bin-full',label:'Recycle Bin, full'},
 {id:'network',file:'network',label:'Network'},
 {id:'user',file:'user-files',label:'Your files'}];
const G={
  back:new Path2D('M5 15.500a4 4 0 0 1 4-4H22.500a4 4 0 0 1 3 1.400L29 17H55a4 4 0 0 1 4 4V48a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z'),
  sheet:rr(10.500,19.500,43,20,2),
  front:new Path2D('M3.300 30A4.300 4.300 0 0 1 7.600 25.500H56.400A4.300 4.300 0 0 1 60.700 30L58.600 50.500A4.500 4.500 0 0 1 54.100 54.500H9.900A4.500 4.500 0 0 1 5.400 50.500Z'),
  screen:rr(4.500,8.500,55,38,4.500),glass:rr(9,13,46,29,2),neck:poly([[26.500,46],[37.500,46],[39.500,53],[24.500,53]]),foot:rr(18,52,28,5,2.500),
  top:poly([[15,17],[49,17],[59,33],[5,33]]),box:rr(4.500,31,55,18,3.500),slot:rr(11,38.500,22,3.400,1.700),
  bin:poly([[12.500,20],[51.500,20],[47,56.500],[45,58.500],[19,58.500],[17,56.500]]),rim:rr(8.500,13.500,47,7.500,3.200),
  globe:circ(32,29,22),stand:join([rr(20,54.500,24,4.500,2.200),poly([[29,50],[35,50],[36,55.500],[28,55.500]])]),
  head:circ(32,19.500,12.500),body:new Path2D('M8.500 58V54.500A23.500 20 0 0 1 55.500 54.500V58Z')
};
const EM={
  documents:[rr(22,32.500,20,3.200,1.600),rr(22,38.500,20,3.200,1.600),rr(22,44.500,12,3.200,1.600)],
  downloads:[poly([[29,30.500],[35,30.500],[35,39],[41.500,39],[32,49.500],[22.500,39],[29,39]])],
  pictures:[poly([[18.500,49],[27.500,35.500],[33,42.500],[36.500,38.500],[45.500,49]]),circ(41,33.500,3)],
  music:[poly([[27,32.500],[42,29.500],[42,34],[29.800,36.500],[29.800,46],[27,46]]),poly([[39.200,33],[42,32],[42,43.500],[39.200,43.500]]),ell(26,46,4,3.300,-.3),ell(38.200,43.700,4,3.300,-.3)],
  videos:[poly([[26,30.500],[43,40],[26,49.500]])]
};
const ink=(c,p,k,w)=>{c.save();c.lineJoin='round';c.lineCap='round';c.shadowColor='rgba(8,16,30,.38)';c.shadowBlur=2.500*c.k;c.shadowOffsetY=1.300*c.k;c.strokeStyle=k;c.lineWidth=w;c.stroke(p);c.restore();c.save();c.lineJoin='round';c.strokeStyle=k;c.lineWidth=w;c.stroke(p);c.restore()};
const emblem=(c,id,k,line,w=3)=>{const e=EM[id];if(!e)return;c.save();c.lineJoin='round';c.strokeStyle=line;c.lineWidth=w;e.forEach(p=>c.stroke(p));c.restore();e.forEach(p=>fill(c,p,k))};
const isFolder=id=>id==='folder'||EM[id];
const meridians=(c,k,w)=>{c.save();c.clip(G.globe);c.strokeStyle=k;c.lineWidth=w;[ell(32,29,10,22),new Path2D('M8 29H56M12 17.500Q32 23 52 17.500M12 40.500Q32 35 52 40.500')].forEach(p=>c.stroke(p));c.restore()};

/* --- folded paper --- */
const sh=(c,p,s)=>{c.save();c.shadowColor='rgba(12,22,48,.42)';c.shadowBlur=2.600*c.k;c.shadowOffsetY=1.200*c.k;fill(c,p,s);c.restore()};
const half=(c,p,k,x,d=.2)=>{sh(c,p,k);clip(c,p,()=>fill(c,poly([[x,0],[64,0],[64,64],[x-6,64]]),mix(k,PC.ink,d)))};
const PCOL={folder:PC.yel,documents:PC.blue,downloads:PC.grn,pictures:PC.red,music:'#8a5be8',videos:'#f5822a'};
function paperIcon(c,id){
  if(isFolder(id)){const k=PCOL[id];sh(c,G.back,mix(k,PC.ink,.34));sh(c,G.sheet,'#ffffff');fill(c,poly([[32,19.500],[53.500,19.500],[53.500,30],[30,30]]),'#dbe6f7');
    sh(c,G.front,k);clip(c,G.front,()=>{fill(c,poly([[0,20],[42,20],[14,60],[0,60]]),mix(k,'#ffffff',.2));fill(c,poly([[64,41],[64,60],[42,60]]),mix(k,PC.ink,.18))});
    const e=EM[id];if(e){e.forEach(p=>sh(c,p,'#ffffff'));e.forEach(p=>clip(c,p,()=>fill(c,poly([[32,25],[60,25],[60,60],[32,60]]),'#dbe6f7')))}return}
  if(id==='pc'){half(c,G.neck,mix(PC.ink,'#ffffff',.45),33);half(c,G.foot,mix(PC.ink,'#ffffff',.3),32);sh(c,G.screen,'#ffffff');clip(c,G.screen,()=>fill(c,poly([[38,0],[64,0],[64,64],[30,64]]),'#dbe6f7'));
    clip(c,G.glass,()=>{fill(c,G.glass,PC.blue);fill(c,poly([[9,42],[26,22],[40,42]]),PC.grn);fill(c,poly([[26,22],[40,42],[29,42]]),mix(PC.grn,PC.ink,.25));fill(c,poly([[28,42],[43,27],[58,42]]),PC.red);fill(c,poly([[43,27],[58,42],[44,42]]),mix(PC.red,PC.ink,.25));fill(c,circ(46,19.500,3),PC.yel)});return}
  if(id==='drive'){half(c,G.top,'#eef3fb',34,.1);half(c,G.box,PC.blue,34);sh(c,G.slot,'#ffffff');fill(c,circ(50.500,40.200,2.800),PC.yel);return}
  if(id==='bin'||id==='binfull'){if(id==='binfull'){[[PC.red,[[14,16],[18,4],[30,8],[28,18]]],[PC.yel,[[25,17],[31,2.500],[42,7],[39,18]]],[PC.blue,[[36,18],[43,6],[51,11],[49,18]]]].forEach(([k,p])=>{sh(c,poly(p),k);fill(c,poly([p[1],p[2],p[3]]),mix(k,PC.ink,.2))})}
    half(c,G.bin,PC.grn,33);[23,41].forEach(x=>{fill(c,poly([[x-1.500,25],[x+1.500,25],[x+(32-x)*.12+1.300,53],[x+(32-x)*.12-1.300,53]]),'#ffffff66')});fill(c,poly([[30.500,25],[33.500,25],[33.300,53],[30.700,53]]),'#ffffff66');half(c,G.rim,mix(PC.grn,'#ffffff',.25),33);return}
  if(id==='network'){half(c,G.stand,mix(PC.ink,'#ffffff',.35),32);sh(c,G.globe,PC.blue);clip(c,G.globe,()=>{[[PC.grn,[[8,14],[24,8],[31,17],[22,27],[12,25]]],[mix(PC.grn,PC.ink,.2),[[31,17],[22,27],[27,18]]],[PC.grn,[[34,30],[47,25],[55,33],[44,46],[36,42]]],[PC.yel,[[38,8],[48,13],[43,19],[36,15]]]].forEach(([k,p])=>fill(c,poly(p),k));fill(c,poly([[40,0],[64,0],[64,60],[24,60]]),'#16243d2e')});return}
  half(c,G.body,PC.blue,33);sh(c,poly([[23.500,37.800],[32,46],[40.500,37.800],[32,35.500]]),'#ffffff');half(c,G.head,'#ffc79c',33,.14);const h=new Path2D('M19 21A13 13 0 0 1 45 18Q35 19 31 11.500Q28 19 19 21Z');sh(c,h,PC.ink);
}

/* --- glass and liquid --- */
const LQ={folder:WARM,documents:['#7fe3ff','#3c9bff','#3a55d9'],downloads:['#d8f26a','#3fcf8e','#0f8f8a'],pictures:['#ffb0c8','#ff5f9e','#c42d9a'],music:['#d6a8ff','#9a5cf5','#5a35c9'],videos:['#ff9a6b','#f5434f','#a81a4a']};
function vessel(c,p,lvl,cols,ph=0,bub=[]){
  ink(c,p,DW.ink,6);c.save();c.lineJoin='round';c.strokeStyle='#ffffff';c.lineWidth=2.600;c.stroke(p);c.restore();
  clip(c,p,()=>{fill(c,p,'#fff3ec');if(lvl<64){const w=(o,d)=>{const q=new Path2D();q.moveTo(-4,70);for(let x=-4;x<=68;x+=2)q.lineTo(x,lvl+d+2*sin(TAU*(x/40+ph+o)));q.lineTo(68,70);q.closePath();return q};
    fill(c,w(.45,-2.600),cols[0]+'99');const g=c.createLinearGradient(0,lvl,0,Math.max(lvl+10,58));g.addColorStop(0,cols[0]);g.addColorStop(.5,cols[1]);g.addColorStop(1,cols[2]);fill(c,w(0,0),g);bub.forEach(b=>fill(c,circ(...b),'#ffffffb8'))}
    c.save();c.strokeStyle='#ffffffb0';c.lineWidth=4.600;c.lineJoin='round';c.stroke(p);c.restore()});
}
function glassIcon(c,id){
  if(isFolder(id)){const k=LQ[id];ink(c,G.back,DW.ink,6);c.save();c.lineJoin='round';c.strokeStyle='#ffffff';c.lineWidth=2.600;c.stroke(G.back);c.restore();const g=c.createLinearGradient(0,10,0,40);g.addColorStop(0,mix(k[0],'#ffffff',.35));g.addColorStop(1,k[1]);fill(c,G.back,g);
    vessel(c,G.front,33,k,.1,[[13,47,1.800],[50.500,44,2.200],[53,37,1.300],[17,40,1.200]]);emblem(c,id,'#ffffff',mix(k[2],DW.ink,.45),3.600);shine(c,'M8 32Q8 29.500 10.500 29.500H18');return}
  if(id==='pc'){ink(c,join([G.neck,G.foot]),DW.ink,5);fill(c,G.neck,'#e9c9d6');fill(c,G.foot,'#ffffff');vessel(c,G.screen,27,WARM,.2,[[17,38,2],[24,34,1.400],[45,37,2.400],[38,41,1.500]]);shine(c,'M9.500 21V16Q9.500 13.500 12 13.500H22');return}
  if(id==='drive'){ink(c,G.top,DW.ink,6);c.save();c.lineJoin='round';c.strokeStyle='#ffffff';c.lineWidth=2.600;c.stroke(G.top);c.restore();fill(c,G.top,'#ffe3d6');vessel(c,rr(4.500,29,55,22,5),29,WARM,0);clip(c,rr(4.500,29,55,22,5),()=>{fill(c,poly([[39,20],[64,20],[64,60],[39,60]]),'#fff3ecd9')});c.save();c.strokeStyle='#ffffffcc';c.lineWidth=2.400;c.stroke(rr(5.700,30.200,52.600,19.600,4));c.restore();fill(c,circ(50.500,40,2.800),'#20c08a');shine(c,'M10 34.500H24');return}
  if(id==='bin'||id==='binfull'){const f=id==='binfull';if(f){const b=[[20,11,5],[32,8,6],[43.500,11,4.500]];ink(c,join(b.map(q=>circ(...q))),DW.ink,5);b.forEach((q,i)=>{fill(c,circ(...q),['#ffcf6b','#ffb02e','#ff8a5c'][i]);fill(c,circ(q[0]-q[2]*.3,q[1]-q[2]*.35,q[2]*.28),'#ffffff')})}
    vessel(c,G.bin,f?20:53,WARM,.3,f?[[24,46,2.200],[38,40,2.800],[31,31,1.700],[41,51,1.600],[24,35,1.300]]:[]);vessel(c,G.rim,64,WARM);shine(c,'M18 27L20 45');return}
  if(id==='network'){ink(c,G.stand,DW.ink,5);fill(c,G.stand,'#ffffff');vessel(c,G.globe,27,WARM,.15,[[24,43,1.800],[41,39,2.300]]);meridians(c,'#5a1c5e66',1.800);shine(c,'M15 24C17 17 21 13.500 26 12');return}
  vessel(c,G.body,47,WARM,.1,[[22,54,1.600],[42,53,2]]);vessel(c,G.head,19,WARM,.4,[[36,26,1.800]]);shine(c,'M24 16.500Q26 12.500 30 11.500');
}

/* --- ink, lacquer and water --- */
const waves=(c,p,k,x0=0,y0=26)=>clip(c,p,()=>{c.strokeStyle=k;c.lineWidth=1.200;for(let j=0;j<8;j++)for(let i=-1;i<8;i++){const x=x0+i*10+(j%2)*5,y=y0+j*5;[5,2.700].forEach(r=>{c.beginPath();c.arc(x,y+5,r,Math.PI,TAU);c.stroke()})}});
const Kink=(c,p,k)=>{ink(c,p,KO.ink,4.200);fill(c,p,k)};
const koiAt=(c,x,y,r,a0,k,w=5.500)=>fish(c,s=>{const a=a0-s*1.900;return[x+r*cos(a),y+r*sin(a)]},w,.1,k);
const WTR='#2f86a6';
function koiIcon(c,id){
  if(isFolder(id)){Kink(c,G.back,'#b92a1c');Kink(c,G.sheet,'#ffffff');Kink(c,G.front,KO.red);waves(c,G.front,'#ff8d70');
    if(EM[id]){Kink(c,circ(32,40,12.800),'#ffffff');at(c,32-32*.8,40-40*.8,.8,()=>EM[id].forEach(p=>fill(c,p,KO.ink)))}
    else at(c,32,40,.82,()=>{const A=petals(c,8,14,4.800,.2,'#ffffff',KO.pink),B=petals(c,5,8.500,3.400,.5,'#fff3c9','#ffc0d2');ink(c,A.p,KO.ink,4);A.draw();B.draw();fill(c,circ(0,0,2.600),'#ffb52e')});return}
  if(id==='pc'){Kink(c,G.neck,'#b92a1c');Kink(c,G.foot,KO.red);Kink(c,G.screen,'#ffffff');Kink(c,G.glass,WTR);clip(c,G.glass,()=>{waves(c,G.glass,'#5fb0c9',0,12);fish(c,s=>[15+s*30,30-s*5+4*sin(4.500*s)],6.600,.1,K1)});return}
  if(id==='drive'){Kink(c,G.top,'#ffffff');clip(c,G.top,()=>{fill(c,circ(24,20,8),KO.red);fill(c,circ(43,30,6),KO.red)});Kink(c,G.box,KO.red);waves(c,rr(4.500,31,34,18,3.500),'#ff8d70',2,30);fill(c,circ(50.500,40,3),'#ffffff');return}
  if(id==='bin'||id==='binfull'){Kink(c,G.bin,'#ffffff');const b=poly([[13,38],[51,38],[47,60],[17,60]]);clip(c,G.bin,()=>{fill(c,b,WTR);waves(c,b,'#a9dcea',2,37);fill(c,poly([[0,24.500],[64,24.500],[64,27],[0,27]]),WTR)});Kink(c,G.rim,KO.red);
    if(id==='binfull')at(c,32,16.500,1,()=>{const A=petals(c,10,13,4.800,-TAU/4,'#ffffff',KO.pink),B=petals(c,7,8,3.400,-TAU/4+.3,'#fff3c9','#ffc0d2');ink(c,A.p,KO.ink,3.600);A.draw();B.draw();fill(c,circ(0,0,2.600),'#ffb52e')});return}
  if(id==='network'){Kink(c,G.stand,KO.red);Kink(c,G.globe,WTR);waves(c,G.globe,'#5fb0c9',0,4);clip(c,G.globe,()=>{[[16,14,7],[50,42,7]].forEach(q=>{const l=new Path2D();l.moveTo(q[0],q[1]);l.arc(q[0],q[1],q[2],.3,TAU-.3);l.closePath();c.strokeStyle=KO.ink;c.lineWidth=2;c.stroke(l);fill(c,l,KO.leaf)})});at(c,32,29,.92,()=>{koiAt(c,0,0,11.500,.4,K1,5);koiAt(c,0,0,11.500,.4+Math.PI,K2,5)});return}
  Kink(c,G.body,KO.red);waves(c,G.body,'#ff8d70',2,36);const col=poly([[22,36],[32,51],[42,36],[37,34],[32,41],[27,34]]);Kink(c,col,'#ffffff');Kink(c,G.head,'#ffe6d6');const h=new Path2D('M19 21C17 9 26 5.500 32 5.500C38 5.500 47 9 45 21C41 19 40 15.500 39 13.500Q32 16.500 25 13.500C24 15.500 23 19 19 21Z');fill(c,h,KO.ink);Kink(c,circ(32,6.600,3.200),KO.ink);
}

/* --- cut crystal --- */
const SI='#231a5e';
function cut(c,p,o=0,dim=0){
  ink(c,p,SI,4);clip(c,p,()=>{const g=11,v=(i,j)=>[i*g+4*sin(i*7.1+j*3.7),j*g+4*cos(i*4.3+j*8.9)];
    for(let i=-1;i<7;i++)for(let j=-1;j<7;j++){const a=v(i,j),b=v(i+1,j),d=v(i,j+1),e=v(i+1,j+1);[[a,b,d,0],[b,e,d,.17]].forEach(q=>{let f=mix(iri((i+j)*.075+q[3]+o),'#ffffff',Math.max(0,sin(i*5.3+j*3.1+q[3]*20))*.42);if(dim)f=mix(f,SI,dim);const y=poly(q.slice(0,3));fill(c,y,f);c.strokeStyle=mix(f,'#ffffff',.5);c.lineWidth=.55;c.stroke(y)})}
    c.strokeStyle='#ffffffaa';c.lineWidth=2;c.lineJoin='round';c.stroke(p)});
}
function shardIcon(c,id){
  if(isFolder(id)){cut(c,G.back,.35,.38);ink(c,G.sheet,SI,2.500);fill(c,G.sheet,'#ffffff');cut(c,G.front);emblem(c,id,'#ffffff',SI,5);return}
  if(id==='pc'){cut(c,G.neck,.5,.2);cut(c,G.foot,.2);cut(c,G.screen,0);ink(c,G.glass,SI,2);fill(c,G.glass,'#2b2070');clip(c,G.glass,()=>at(c,32-32*.46,27.500-32*.46,.46,()=>gem(c,.06)));return}
  if(id==='drive'){cut(c,G.top,.1);cut(c,G.box,.3,.5);fill(c,G.slot,'#ffffff');fill(c,circ(50.500,40.200,2.800),'#7cf3ff');return}
  if(id==='bin'||id==='binfull'){if(id==='binfull')[[21,13,.36,.05],[43,13,.36,.13],[32,9.500,.42,.02]].forEach(([x,y,s,t])=>at(c,x-32*s,y-32*s+2,s,()=>gem(c,t)));cut(c,G.bin,.15);cut(c,G.rim,.6);return}
  if(id==='network'){cut(c,G.stand,.4,.2);cut(c,G.globe,0);meridians(c,SI,3.400);meridians(c,'#ffffff',1.700);return}
  cut(c,G.body,.2);cut(c,G.head,.55);
}
const ICON_SETS=[
 {id:'pinwheel',name:'Pinwheel',text:'Folded paper in flat colors. Each folder has its own color, so you can find it without reading.',draw:paperIcon},
 {id:'dewdrop',name:'Dewdrop',text:'Glass filled with liquid. The Recycle Bin is nearly dry when empty and fizzing over when full.',draw:glassIcon},
 {id:'koi',name:'Koi',text:'Red lacquer, white porcelain and water. A koi swims on the screen and a lotus opens when the bin is full.',draw:koiIcon},
 {id:'shard',name:'Shard',text:'Cut crystal with facets that shift from cyan to violet and pink.',draw:shardIcon}];
/* draws one icon, n x n pixels */
function paintIcon(c,s,id,n){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,n,n);c.k=n/64;c.scale(n/64,n/64);c.save();c.translate(1,1);c.scale(.97,.97);s.draw(c,id);c.restore()}
Object.assign(root.Fezcurico,{ICON_SETS,ICONS,paintIcon});
})(globalThis);
