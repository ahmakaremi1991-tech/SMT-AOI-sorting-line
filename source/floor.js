/* ===================================================================
   FLOOR — everything around the sorting line (owner's layout, slide 2):
   magazine racks (Pentru sortare, Sortat, empty magazines, defect line),
   the analysis room (remote PC, microscope bench, defect rack), a simplified
   SMT line where the handler works, magazines that are off the machines,
   the walking routes and the jobs of the handler and the quality technician.
   Loaded before sort.js; uses its globals only inside functions.
   =================================================================== */
const MAGCOL={164:['#16181c','#ffffff'],175:['#f2c400','#111111'],190:['#1f9e55','#ffffff'],212:['#1e6fd9','#ffffff']};   // magazine label colour by width
const AZB=-2000,AZF=1700,EXW=4200,WALK=1250;     // walking aisles: behind the line, in front of it, at both ends; walking speed mm/s
const RZ1=-3100,RZ2=-4750,RAZ=-4150;            // rack rows (front faces) and the aisle between them (1.2 m clear)
const ROOM={X0:-5000,X1:0,Z0:3400,Z1:7400,DX:-2500};   // analysis room 5 × 4 m, 2.5 m in front of the line, door at DX
let FLOOR=null,MAGROOT=null,RK={},LOC={},HAND=null,TECH=null,HQ=[],HACT=null,JUDGE={req:false,atPC:false},OFFMAGS=[],SPAREUSED=0,PEOPLE=[];
const _fv=new THREE.Vector3(),_fq=new THREE.Quaternion(),_fe=new THREE.Euler();

/* ---------- walking routes: a rectangle of aisles around the line ---------- */
function perimPath(a,b){const W=2*EXW,H=AZF-AZB,P=2*(W+H);
  const pos=([x,z])=>Math.abs(z-AZB)<2?x+EXW:Math.abs(x-EXW)<2?W+(z-AZB):Math.abs(z-AZF)<2?W+H+(EXW-x):2*W+H+(AZF-z);
  const C=[[0,[-EXW,AZB]],[W,[EXW,AZB]],[W+H,[EXW,AZF]],[2*W+H,[-EXW,AZF]]];
  const sa=pos(a),sb=pos(b),fw=((sb-sa)%P+P)%P,out=[];
  if(fw<=P-fw){const list=C.map(c=>[((c[0]-sa)%P+P)%P,c[1]]).filter(c=>c[0]>0&&c[0]<fw).sort((p,q)=>p[0]-q[0]);list.forEach(c=>out.push(c[1]));}
  else{const bw=P-fw,list=C.map(c=>[((sa-c[0])%P+P)%P,c[1]]).filter(c=>c[0]>0&&c[0]<bw).sort((p,q)=>p[0]-q[0]);list.forEach(c=>out.push(c[1]));}
  return out;}
const mkLoc=(entry,approach,yaw)=>({entry,approach,yaw});
const same=(a,b)=>Math.abs(a[0]-b[0])<1&&Math.abs(a[1]-b[1])<1;
function route(from,to){if(from===to)return[];
  const fa=from.approach,ta=to.approach;
  // both places share the first steps (e.g. bench and remote PC inside the room): turn at the last shared point, never via the aisle
  if(same(from.entry,to.entry)){let k=0;while(k<fa.length-1&&k<ta.length&&same(fa[k],ta[k]))k++;
    if(k>0)return [...fa.slice(k,-1).reverse(),fa[k-1],...ta.slice(k)];}
  const back=fa.slice(0,-1).reverse();
  return [...back,from.entry,...perimPath(from.entry,to.entry),to.entry,...ta];}
const inRoom=p=>p.x>ROOM.X0&&p.x<ROOM.X1&&p.z>ROOM.Z0&&p.z<ROOM.Z1;
function* goTo(p,loc,abort){const ok=yield* walkPath(p,route(p.loc,loc),WALK,abort);
  if(ok){p.loc=loc;if(loc.yaw!=null)p.yawT=loc.yaw;}
  else p.loc=mkLoc(LOC.door.entry,[[ROOM.DX,ROOM.Z0+300],[p.x,p.z]],null);   // only stops inside the room
  return ok;}

/* ---------- magazines that are not in a machine ---------- */
function newMag(boards){const g=magMesh(MAGROOT,1);const m={g,boards:boards||new Array(MG.slots).fill(null)};OFFMAGS.push(m);return m;}
function dropMag(m){const i=OFFMAGS.indexOf(m);if(i>=0)OFFMAGS.splice(i,1);if(m.g.parent)m.g.parent.remove(m.g);}
function offMagBoards(){for(const m of OFFMAGS){m.g.updateMatrixWorld(true);m.g.getWorldQuaternion(_fq);const yaw=_fe.setFromQuaternion(_fq,'YXZ').y;
  m.boards.forEach((b,k)=>{if(!b)return;_fv.set(0,MG.base+k*MG.pitch,0);m.g.localToWorld(_fv);b.x=_fv.x;b.z=_fv.z;b.dy=_fv.y-CONV_Y;b.g.rotation.y=yaw;b.inMag=true;b.off=true;});}}
function slotWorld(mach,i,v=new THREE.Vector3()){mach.magG[i].updateMatrixWorld(true);return mach.magG[i].getWorldPosition(v);}
function takeFromMachine(mach,i){const mg=mach.mags[i],m=newMag(mg.boards);mg.boards=new Array(MG.slots).fill(null);mg.present=false;
  const v=slotWorld(mach,i);m.g.position.copy(v);return m;}
function putIntoMachine(mach,i,m){const mg=mach.mags[i];mg.boards=m.boards;mg.present=true;
  mg.boards.forEach(b=>{if(b){b.off=false;b.g.rotation.y=0;}});dropMag(m);}
/* move a magazine in a straight line (into a hand, a rack or a machine) */
function* moveMag(m,to,yawTo,dur){const g=m.g;g.updateMatrixWorld(true);const from=g.getWorldPosition(new THREE.Vector3());
  g.getWorldQuaternion(_fq);const y0=_fe.setFromQuaternion(_fq,'YXZ').y;if(g.parent!==MAGROOT){MAGROOT.add(g);}g.rotation.set(0,y0,0);
  let d=yawTo-y0;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;
  yield* tw(dur,k=>{const e=ease(k);g.position.lerpVectors(from,to,e);g.position.y+=Math.sin(k*PI)*60;g.rotation.y=y0+d*e;});}
const handWorld=p=>{p.g.updateMatrixWorld(true);return p.hold.getWorldPosition(new THREE.Vector3());};
function* pickUp(p,m,dur=.6){yield* moveMag(m,handWorld(p),p.yaw,dur);setCarry(p,m.g);p.carryMag=m;}
function* putDown(p,to,yaw,dur=.6){const m=p.carryMag;m.g.updateMatrixWorld(true);const w=m.g.getWorldPosition(new THREE.Vector3());
  setCarry(p,null);MAGROOT.add(m.g);m.g.position.copy(w);m.g.rotation.set(0,p.yaw,0);p.carryMag=null;yield* moveMag(m,to,yaw,dur);return m;}

/* ---------- racks: shelves with numbered places, facing the aisle they are served from ---------- */
function makeRack(key,title,sub,col,x0,zf,face,cols,tiers,via){
  const g=new THREE.Group();FLOOR.add(g);const L=cols*430+60,D=450,zc=zf-face*D/2,H=tiers*650+120,mt=M.steel,sh=std(0x5d646d,.6,.4);
  [[x0+15,zf-face*15],[x0+L-15,zf-face*15],[x0+15,zf-face*(D-15)],[x0+L-15,zf-face*(D-15)]].forEach(p=>box(g,30,H,30,mt,p[0],H/2,p[1]));
  for(let t=0;t<tiers;t++)box(g,L,24,D,sh,x0+L/2,28+t*650,zc);
  box(g,L,60,8,std(new THREE.Color(col).getHex(),.5),x0+L/2,H-30,zf+face*4,NOSH);
  label(g,title,Math.min(L-40,1400),130,x0+L/2,H+90,zf-face*4,{bg:col,fg:'#ffffff',pw:1400,size:.5,weight:'900',ry:face>0?0:PI});
  label(g,sub,Math.min(L-40,1400),55,x0+L/2,H+7,zf-face*4,{bg:'#1d2128',fg:'#dfe8f5',pw:1400,size:.55,ry:face>0?0:PI});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(L+300,D+700),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.16,depthWrite:false}));fl.rotation.x=-PI/2;fl.position.set(x0+L/2,2,zc+face*230);g.add(fl);
  const R={key,cols,tiers,slots:new Array(cols*tiers).fill(null),
    pos:i=>new THREE.Vector3(x0+30+215+(i%cols)*430,40+Math.floor(i/cols)*650,zc),
    loc:i=>{const x=x0+30+215+(i%cols)*430,s=zf+face*260;return via?mkLoc(via.entry,[...via.path,[x,via.z],[x,s]],face>0?PI:0):mkLoc([x,face>0?AZB:AZF],[[x,s]],face>0?PI:0);},
    // shelves are used from waist height first (middle, then top, then the floor shelf)
    order:[1,2,0].filter(t=>t<tiers).flatMap(t=>Array.from({length:cols},(_,c)=>t*cols+c)),
    first:()=>{const i=R.order.find(i=>R.slots[i]);return i===undefined?-1:i;},free:()=>{const i=R.order.find(i=>!R.slots[i]);return i===undefined?-1:i;},count:()=>R.slots.filter(Boolean).length};
  RK[key]=R;return R;}
function putRack(R,i,m){R.slots[i]=m;m.g.position.copy(R.pos(i));m.g.rotation.set(0,0,0);}

/* ---------- analysis room ---------- */
function buildRoom(){const g=new THREE.Group();FLOOR.add(g);const {X0,X1,Z0,Z1,DX}=ROOM,H=2600,IN=Z0+300;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0),std(0xc9d2dc,.85,0));fl.rotation.x=-PI/2;fl.position.set((X0+X1)/2,3,(Z0+Z1)/2);fl.receiveShadow=true;g.add(fl);
  const glass=new THREE.MeshStandardMaterial({color:0x9db4c8,roughness:.05,metalness:.2,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide}),fr=std(0x8d959e,.45,.6);
  const wall=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0),cx=(x0+x1)/2,cz=(z0+z1)/2;
    const p=new THREE.Mesh(new THREE.PlaneGeometry(L,H-100),glass);p.position.set(cx,(H-100)/2+50,cz);p.rotation.y=-a;p.renderOrder=5;g.add(p);
    box(g,L,40,40,fr,cx,H,cz,{ry:-a});box(g,L,60,50,fr,cx,30,cz,{ry:-a});
    for(let s=0;s<=L;s+=1250){const t=Math.min(s,L)/L;box(g,40,H,40,fr,lerp(x0,x1,t),H/2,lerp(z0,z1,t));}};
  wall(X0,Z0,DX-450,Z0);wall(DX+450,Z0,X1,Z0);wall(X1,Z0,X1,Z1);wall(X1,Z1,X0,Z1);wall(X0,Z1,X0,Z0);
  box(g,900,50,50,fr,DX,H,Z0);                                                                     // door header (open doorway)
  label(g,T('z_room'),1600,170,DX,H+140,Z0-30,{bg:'#c8202a',fg:'#fff',pw:1600,size:.5,weight:'900'});
  // microscope bench along the back wall
  const tbl=std(0xe8eaec,.5,.05),dk=std(0x2b2f36,.5,.3),bx=-3300,bz=7000;
  box(g,1800,40,700,tbl,bx,880,bz);[[-850,-300],[850,-300],[-850,300],[850,300]].forEach(p=>box(g,40,860,40,fr,bx+p[0],430,bz+p[1]));
  box(g,260,30,220,dk,bx,915,bz+60);cyl(g,22,22,320,dk,bx,1080,bz+120);box(g,90,140,200,dk,bx,1230,bz+40);cyl(g,26,18,120,std(0x101418,.2,.6),bx,1160,bz-40,{rx:.6});   // stereo microscope
  cyl(g,8,8,520,fr,bx+500,1150,bz+200);box(g,240,40,120,dk,bx+500,1410,bz+120);                                              // inspection lamp
  box(g,380,8,280,std(0x0f5a31,.6),bx-500,904,bz-60);                                                                        // a panel under inspection
  box(g,460,460,60,std(0x3a3f47,.7),bx+900,470,bz-650);box(g,460,60,460,std(0x3a3f47,.7),bx+900,450,bz-480);                       // chair
  box(g,1200,1900,500,std(0xd5dadf,.5,.2),-700,950,bz+150);label(g,'QA',300,120,-700,1500,bz-102,{bg:'#3a3f47',fg:'#fff',pw:400,size:.6});   // document / sample cabinet
  // remote PC desk (same screen as the AOI)
  const px=-4200,pz=4300;box(g,1000,40,600,tbl,px,760,pz);[[-450,-250],[450,-250],[-450,250],[450,250]].forEach(p=>box(g,40,740,40,fr,px+p[0],370,pz+p[1]));
  box(g,620,400,40,dk,px,1110,pz-120);cyl(g,18,18,160,dk,px,860,pz-150);box(g,420,14,150,std(0xe6e8ea,.5),px,790,pz+120);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(580,362),new THREE.MeshBasicMaterial({map:AOI_.A.monTex,toneMapped:false}));scr.position.set(px,1110,pz-98);g.add(scr);
  label(g,T('z_pc'),520,60,px,1360,pz-120,{bg:'#1e6fd9',fg:'#fff',pw:700,size:.55});
  // defect magazines after sorting: rack on the right side of the room
  makeRack('room',T('z_roomRack'),T('z_roomRack2'),'#c8202a',-1800,6100,-1,3,3,{entry:[DX,AZF],path:[[DX,IN]],z:5500});
  LOC.door=mkLoc([DX,AZF],[[DX,IN]],0);
  LOC.bench=mkLoc([DX,AZF],[[DX,IN],[bx,6300]],0);LOC.pc=mkLoc([DX,AZF],[[DX,IN],[px,4900]],PI);}

/* ---------- simplified SMT line (where the handler normally works) ---------- */
function buildOtherLine(){const g=new THREE.Group();FLOOR.add(g);const z=-7600,body=std(0xdfe3e7,.55,.05),band=std(0x1e6fd9,.5);let x=5200;
  [['PRINTER',1180],['SPI',1000],['PLACEMENT',1300],['PLACEMENT',1300],['REFLOW',2400],['AOI',1250]].forEach(([n,L])=>{
    box(g,L-30,1450,1200,body,x+L/2,725+75,z);box(g,L-30,90,8,band,x+L/2,1150,z+604,NOSH);
    label(g,n,Math.min(L-100,700),70,x+L/2,1150,z+609,{bg:'#1e6fd9',fg:'#fff',pw:900,size:.6,weight:'900'});
    box(g,L,8,320,std(0x2b2f36,.6,.3),x+L/2,950,z,NOSH);x+=L;});
  label(g,T('z_other'),1800,150,7500,1900,z+609,{bg:'#3a3f47',fg:'#fff',pw:1600,size:.45,weight:'900'});
  LOC.hHome=mkLoc([EXW,AZB],[[5800,AZB],[5800,z+850]],PI);}

/* ---------- build everything around the line ---------- */
function buildFloor(){
  FLOOR=new THREE.Group();scene.add(FLOOR);MAGROOT=new THREE.Group();scene.add(MAGROOT);RK={};LOC={};OFFMAGS=[];HQ=[];HACT=null;JUDGE={req:false,atPC:false};SPAREUSED=0;DEMO=0;
  // two rack groups, 1.56 m apart; two rows each, 1.2 m apart; 2 m behind the line
  const viaL={entry:[-EXW,AZB],path:[[-EXW,RAZ]],z:RAZ},viaR={entry:[EXW,AZB],path:[[EXW,RAZ]],z:RAZ};
  makeRack('pentru','PENTRU SORTARE',T('z_in'),'#1e6fd9',-3600,RZ1,1,6,3);
  makeRack('sortat','SORTAT',T('z_out'),'#1f9e55',-3600,RZ2,1,6,3,viaL);
  makeRack('defect',T('z_def'),T('z_def2'),'#c8202a',600,RZ1,1,6,3);
  makeRack('empty',T('z_empty'),T('z_empty2'),'#5b7fa8',600,RZ2,1,6,3,viaR);
  // spare empty magazines (only used if the empty-magazine area runs out)
  {const g=new THREE.Group();FLOOR.add(g);box(g,520,500,520,std(0x4a5058,.6,.3),3750,250,RZ1-250);label(g,T('z_spare'),600,70,3750,620,RZ1+15,{bg:'#5b7fa8',fg:'#fff',pw:800,size:.5});
   LOC.spare=mkLoc([3750,AZB],[[3750,RZ1+330]],PI);}
  buildRoom();buildOtherLine();
  // the full magazines waiting to be sorted
  let n=0;for(let i=0;i<E.mags;i++){const bs=new Array(MG.slots).fill(null);
    for(let k=0;k<MG.use;k++){const b=newBoard(0);b.id='PCB-'+String(++n).padStart(4,'0');b.code=b.id;b.marked=true;drawMark(b,1);b.result='GOOD';bs[k]=b;}
    putRack(RK.pentru,RK.pentru.free(),newMag(bs));}
  CNT.total=n;
  // people
  PEOPLE.forEach(p=>p.g.parent&&p.g.parent.remove(p.g));
  HAND=makePerson({kind:'handler',name:T('p_hand')});TECH=makePerson({kind:'tech',name:T('p_tech')});PEOPLE=[HAND,TECH];
  scene.add(HAND.g);scene.add(TECH.g);
  const put=(p,loc)=>{const q=loc.approach[loc.approach.length-1];p.x=q[0];p.z=q[1];p.yaw=p.yawT=loc.yaw||0;p.loc=loc;};
  put(HAND,LOC.hHome);put(TECH,LOC.bench);HAND.mode='work';TECH.mode='work';HAND.status=T('h_work');TECH.status=T('t_work');
  runSvc(handlerRun(HAND));runSvc(techRun(TECH));}
function clearFloor(){if(FLOOR)scene.remove(FLOOR);if(MAGROOT)scene.remove(MAGROOT);PEOPLE.forEach(p=>p.g.parent&&p.g.parent.remove(p.g));PEOPLE=[];FLOOR=MAGROOT=null;}

/* ---------- machine access points: the end of the loader / unloader, in line with each magazine ---------- */
const machLoc=(mach,i)=>{const z=mach.magZ[i],left=mach===LOADER_,x=left?mach.x0-430:mach.x1+430;return mkLoc([left?-EXW:EXW,z],[[x,z]],left?PI/2:-PI/2);};
function* toMachine(p,mach,i){yield* goTo(p,machLoc(mach,i));}

/* ---------- handler: jobs queue ---------- */
function callHandler(key,task){if(HQ.some(t=>t.key===key)||(HACT&&HACT.key===key))return;task.key=key;HQ.push(task);log(T('l_call',{what:T('job_'+task.t)}),'cl');}
function* hFromRack(p,R,i){yield* goTo(p,R.loc(i));const m=R.slots[i];R.slots[i]=null;yield* pickUp(p,m);}
function* hToRack(p,R){let i=R.free();if(i<0)i=R.slots.length-1;yield* goTo(p,R.loc(i));const m=yield* putDown(p,R.pos(i),0);putRack(R,i,m);}
function* hFromMachine(p,mach,i){yield* toMachine(p,mach,i);const m=takeFromMachine(mach,i);yield* pickUp(p,m,.8);}
function* hToMachine(p,mach,i){yield* toMachine(p,mach,i);const m=yield* putDown(p,slotWorld(mach,i),0,.8);putIntoMachine(mach,i,m);}
function* hEmptyMag(p){const j=RK.empty.first();
  if(j>=0){p.status=T('h_getEmpty');yield* hFromRack(p,RK.empty,j);return;}
  p.status=T('h_spare');yield* goTo(p,LOC.spare);SPAREUSED++;log(T('l_spare'),'cl');const m=newMag();m.g.position.set(3750,520,RZ1-250);yield* pickUp(p,m);}
function* doTask(p,t){
  if(t.t==='load'){for(let i=0;i<3;i++){if(LOADER_.mags[i].present)continue;const j=RK.pentru.first();if(j<0)break;
      p.status=T('h_load',{n:i+1});yield* hFromRack(p,RK.pentru,j);yield* hToMachine(p,LOADER_,i);log(T('l_hLoad',{n:i+1}),'ok');}}
  else if(t.t==='loader'){const i=t.i,mg=LOADER_.mags[i];
    if(mg.present&&!mg.boards.some(Boolean)){p.status=T('h_unloadEmpty',{n:i+1});yield* hFromMachine(p,LOADER_,i);yield* hToRack(p,RK.empty);log(T('l_hEmpty',{n:i+1}),'cl');}
    const j=RK.pentru.first();if(j>=0&&!LOADER_.mags[i].present){p.status=T('h_load',{n:i+1});yield* hFromRack(p,RK.pentru,j);yield* hToMachine(p,LOADER_,i);log(T('l_hLoad',{n:i+1}),'ok');}}
  else if(t.t==='good'||t.t==='bad'){const list=t.t==='good'?[0,1]:[2],R=t.t==='good'?RK.sortat:RK.defect;
    for(const i of list){const mg=UNL.mags[i];if(!mg.present||magCount(mg)<E.cap)continue;
      p.status=T(t.t==='good'?'h_toSortat':'h_toDefect',{n:i+1});yield* hFromMachine(p,UNL,i);yield* hToRack(p,R);
      log(T(t.t==='good'?'l_hSortat':'l_hDefect',{n:i+1}),t.t==='good'?'ok':'ng');
      yield* hEmptyMag(p);p.status=T('h_putEmpty',{n:i+1});yield* hToMachine(p,UNL,i);log(T('l_hPutEmpty',{n:i+1}),'cl');}}}
function* handlerRun(p){
  while(true){
    if(HQ.length){const t=HQ.shift();HACT=t;yield* doTask(p,t);HACT=null;continue;}
    if(p.loc!==LOC.hHome){p.status=T('h_back');yield* goTo(p,LOC.hHome);continue;}
    p.status=T('h_work');p.mode='work';p.yawT=PI;yield FRAME;}}

/* ---------- quality technician ---------- */
function* techRun(p){
  while(true){
    if(JUDGE.req&&!JUDGE.atPC){p.status=T('t_toPC');log(T('l_tWalk'),'cl');yield* goTo(p,LOC.pc);JUDGE.atPC=true;p.mode='type';judgeReady();continue;}
    if(JUDGE.req){p.mode='type';p.status=T('t_atPC');yield FRAME;continue;}
    const j=RK.defect.first();
    if(j>=0&&RK.room.free()>=0){p.status=T('t_fetch');yield* hFromRack(p,RK.defect,j);p.status=T('t_carry');yield* hToRack(p,RK.room);log(T('l_tRoom'),'ng');continue;}
    if(p.loc!==LOC.bench){p.status=T('t_back');yield* goTo(p,LOC.bench,()=>JUDGE.req&&!p.carry&&inRoom(p));continue;}
    p.mode='work';p.status=T('t_work');yield FRAME;}}

/* ---------- demo: fill the defect magazine (Mag 3) to see the handler and the technician at work ---------- */
let DEMO=0;
function demoFillDefect(){const mg=UNL.mags[2];if(!mg.present||magCount(mg)>=E.cap)return false;
  for(let k=E.cap-1;k>=0&&magCount(mg)<E.cap;k--){if(mg.boards[k])continue;const b=newBoard(0);b.id='DEMO-'+String(++DEMO).padStart(3,'0');b.code=b.id;b.marked=true;drawMark(b,1);b.result='BAD';b.demo=true;b.inMag=true;mg.boards[k]=b;}
  log(T('l_demo',{n:E.cap}),'ng');unlCalls();return true;}

/* ---------- per frame ---------- */
function floorUpdate(dt){offMagBoards();PEOPLE.forEach(p=>updatePerson(p,dt));}
