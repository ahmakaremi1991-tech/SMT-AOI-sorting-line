
/* ===================================================================
   AOI SORTING LINE — offline automatic sorting of suspect panels.
   Loader → Flipper 1 → Scanner → AOI → Flipper 2 → Unloader
   Unloader magazines: Mag 1 (good), Mag 2 (good), Mag 3 (defects).
   Single lane (lane 1, z = +170).  Units mm, transport height 950 mm.
   Every panel is GOOD unless the operator marks it in the AOI and
   then judges it PASS (good) or FAIL (bad).
   =================================================================== */

/* ---------- 1. config ---------- */
const WIDTHS=[164,175,190,212],PITCHES=[3,4,5],PROGRAMS=['Program 1','Program 2','Program 3','Program 4','Program 5'];
const DEFAULTS={side:'TOP',prog:'Program 1',magW:212,pitch:3,mags:6,cap:null};   // cap null = a full magazine   // used when the line setup is not activated
const USABLE_SLOTS=45;                                                          // 50 comb slots, top 5 stay empty

/* ---------- 2. language (EN / RO) ---------- */
const I18N={
 en:{title:'AOI SORTING LINE',sub:'Offline automatic sorting: suspect panels are loaded in magazines, inspected by the AOI and sorted into good and defect magazines. Every panel is good unless you mark it in the AOI and judge it.',
  lang:'Language',setup:'Line setup',setAct:'Activate line setup',setOff:'Setup off — defaults: TOP side, flippers bypass, magazine 212 mm, pitch 3, Program 1.',
  side:'Inspection side',prog:'AOI program',choose:'— choose —',magW:'Magazine width (mm)',pitch:'Magazine pitch',convW:'Conveyor / flipper width',flipMode:'Flippers',
  flip:'FLIP',bypass:'BYPASS',cap:'Magazine capacity',need:'Choose side, program, width and pitch to enable START.',locked:'Settings are locked while the line runs — use RESET to change them.',
  counters:'Counters',c_load:'Loaded',c_ins:'Inspected',c_good:'Good',c_bad:'Defect',c_judge:'Operator judgements',c_left:'Left in loader',
  mags:'Magazines',mag1:'Mag 1 · Good',mag2:'Mag 2 · Good',mag3:'Mag 3 · Defects',slots:'positions per magazine',
  START:'START',PAUSE:'PAUSE',RESUME:'RESUME',STOP:'STOP',RESET:'RESET',mark:'Mark panel for judgement',replace:'Replace magazine',
  covers:'Open covers',close:'Close covers',xray:'X-ray',labels:'Labels',speed:'Speed',over:'Overview',vLoader:'Loader',vAoi:'AOI',vUnl:'Unloader',vPush:'Pusher',follow:'Follow panel',vTop:'Top',
  judgeT:'Operator judgement',judgeMsg:'{sn} was marked for judgement – operator decision required.',pass:'PASS · GOOD',fail:'FAIL · BAD',judgeHint:'GOOD → Magazine 1 / 2 · BAD → Magazine 3 (defects)',
  fullGood:'Both good magazines are full – line stopped. Replace the magazines to continue.',fullBad:'Magazine 3 (defects) is full – line stopped. Replace it to continue.',
  doneT:'Run complete',doneClose:'Close',pctNok:'NOK',
  status:'Line',st_ready:'READY',st_run:'RUNNING',st_pause:'PAUSED',st_stop:'STOPPED',st_judge:'WAITING FOR OPERATOR',st_full:'MAGAZINE FULL',st_done:'RUN COMPLETE',
  m_loader:'LOADER',m_flip1:'FLIPPER 1',m_scan:'SCANNER',m_aoi:'AOI',m_flip2:'FLIPPER 2',m_unl:'UNLOADER',
  s_idle:'IDLE',s_wait:'WAITING',s_shuttle:'SHUTTLE TO MAGAZINE',s_pull:'PULLING PANEL',s_out:'PANEL OUT',s_in:'PANEL IN',s_flip:'FLIPPING 180°',s_bypass:'BYPASS',s_read:'READING CODE',
  s_insp:'INSPECTING',s_judge:'OPERATOR JUDGEMENT',s_sensor:'PANEL AT END SENSOR',s_feed:'BELT FEEDS PANEL IN',s_push:'PUSHER PUSHES PANEL HOME',s_return:'PUSHER BACK TO REFERENCE',s_full:'MAGAZINE FULL',s_swap:'MAGAZINE CHANGE',s_empty:'EMPTY',
  z_in:'unsorted parts',z_out:'sorted parts',z_an:'ANALYSIS AREA',z_an2:'defect panels (Mag 3)',
  l_start:'Line started · {side} · {prog} · width {w} mm · pitch {p}',l_load:'{sn} out of loader (magazine {m}, position {s})',l_flip:'{sn} flipped at {f}',l_bypass:'{sn} bypass at {f}',
  l_scan:'{sn} code read',l_aoi:'{sn} AOI result: {r}',l_mark:'{sn} marked for judgement',l_dec:'{sn} operator decision: {d}',l_store:'{sn} → Magazine {n}',l_full:'Magazine {n} full – line stopped',
  l_repl:'Magazine {n} replaced',l_done:'Run complete: {g} good, {b} defect',GOOD:'GOOD',BAD:'BAD',sum_side:'Side',sum_prog:'Program',sum_w:'Width',
  count:'Magazines to sort',magsNote:'every magazine is full',z_room:'ANALYSIS ROOM',z_pc:'REMOTE PC',z_roomRack:'DEFECT MAGAZINES',z_roomRack2:'after sorting — quality check',z_other:'OTHER SMT LINE',z_def:'DEFECT LINE',z_def2:'defect magazines → analysis room',z_empty:'EMPTY MAGAZINES',z_empty2:'from the loader, reused in the unloader',z_spare:'SPARE EMPTY MAGAZINES',p_hand:'Handler',p_tech:'Quality technician',h_work:'working at the other SMT line',t_work:'quality work at the microscope',h_back:'back to the other line',l_call:'Handler called: {what}',job_load:'load 3 magazines into the loader',job_loader:'loader magazine empty',job_good:'good magazines full',job_bad:'defect magazine full',h_getEmpty:'fetching an empty magazine',h_spare:'no empty magazine – taking a spare one',l_spare:'Empty-magazine area was empty – spare magazine used',h_load:'loading loader position {n}',l_hLoad:'Handler loaded a full magazine into loader position {n}',h_unloadEmpty:'taking the empty magazine out of loader position {n}',l_hEmpty:'Empty magazine from loader position {n} → empty-magazine area',h_toSortat:'carrying good magazine {n} to SORTAT',h_toDefect:'carrying defect magazine to the defect line',l_hSortat:'Good magazine {n} → SORTAT',l_hDefect:'Defect magazine → defect line',h_putEmpty:'putting an empty magazine into unloader position {n}',l_hPutEmpty:'Empty magazine in unloader position {n}',t_toPC:'walking to the remote PC',t_atPC:'judging at the remote PC',t_fetch:'fetching a defect magazine',t_carry:'carrying the defect magazine to the analysis room',t_back:'back to the microscope',l_tWalk:'Quality technician walks to the remote PC',l_tReady:'Technician at the remote PC – decide PASS or FAIL',l_tRoom:'Defect magazine taken to the analysis room',jWait:'The quality technician is walking to the remote PC in the analysis room…',jReady:'The technician is at the remote PC — the same screen is shown on the AOI and on the remote PC.',c_toSort:'Magazines to sort',c_sortat:'SORTAT (good magazines)',c_defl:'Defect line',c_emptyA:'Empty magazines',c_room:'In analysis room',people:'People',st_wait:'WAITING FOR HANDLER',s_waitmag:'WAITING FOR MAGAZINE',s_waitHandler:'WAITING FOR HANDLER',vRoom:'Analysis room',vHand:'Handler',mon_judge:'JUDGEMENT REQUIRED',mon_wait:'technician on the way…',mon_ready:'technician at remote PC',sum_mags:'Magazines sorted',sum_sortat:'Good magazines → SORTAT',sum_def:'Defect magazines',demoT:'Demo',demoBtn:'Fill defect magazine (Mag 3)',demoNote:'Fills Magazine 3 with demo defect panels (not counted in the run) so you can watch the handler carry it to the defect line and the quality technician take it to the analysis room.',l_demo:'Demo: Magazine 3 filled with {n} defect panels',mini:'Minimise / restore',stTitle:'LINE STATUS',pw:'pitch',cp:'capacity',cycK:'CYCLE TIME · SORTING',cyc1:'{n} panels/h · lead time {t} s',cyc0:'first panel in progress',hint:'Drag = rotate · Wheel = zoom · Right-drag = pan · Mark a panel while it is inside the AOI'},
 ro:{title:'LINIE DE SORTARE AOI',sub:'Sortare automată offline: plăcile suspecte sunt încărcate în magazii, inspectate de AOI și sortate în magazii pentru plăci bune și defecte. Fiecare placă este bună, cu excepția celor marcate în AOI și evaluate de operator.',
  lang:'Limbă',setup:'Configurare linie',setAct:'Activează configurarea liniei',setOff:'Configurare dezactivată — implicit: față TOP, flippere în bypass, magazie 212 mm, pas 3, Program 1.',
  side:'Fața inspectată',prog:'Program AOI',choose:'— alegeți —',magW:'Lățime magazie (mm)',pitch:'Pas magazie',convW:'Lățime conveior / flipper',flipMode:'Flippere',
  flip:'ÎNTOARCERE',bypass:'BYPASS',cap:'Capacitate magazie',need:'Alegeți fața, programul, lățimea și pasul pentru a activa START.',locked:'Setările sunt blocate cât timp linia funcționează — folosiți RESET pentru a le modifica.',
  counters:'Contoare',c_load:'Încărcate',c_ins:'Inspectate',c_good:'Bune',c_bad:'Defecte',c_judge:'Decizii operator',c_left:'Rămase în încărcător',
  mags:'Magazii',mag1:'Mag 1 · Bune',mag2:'Mag 2 · Bune',mag3:'Mag 3 · Defecte',slots:'poziții pe magazie',
  START:'START',PAUSE:'PAUZĂ',RESUME:'CONTINUĂ',STOP:'STOP',RESET:'RESET',mark:'Marchează placa pentru evaluare',replace:'Înlocuiește magazia',
  covers:'Deschide capacele',close:'Închide capacele',xray:'Transparent',labels:'Etichete',speed:'Viteză',over:'Vedere generală',vLoader:'Încărcător',vAoi:'AOI',vUnl:'Descărcător',vPush:'Împingător',follow:'Urmărește placa',vTop:'De sus',
  judgeT:'Evaluare operator',judgeMsg:'{sn} a fost marcată pentru evaluare – este necesară decizia operatorului.',pass:'TRECE · BUNĂ',fail:'RESPINSĂ · DEFECTĂ',judgeHint:'BUNĂ → Magazia 1 / 2 · DEFECTĂ → Magazia 3 (defecte)',
  fullGood:'Ambele magazii pentru plăci bune sunt pline – linia s-a oprit. Înlocuiți magaziile pentru a continua.',fullBad:'Magazia 3 (defecte) este plină – linia s-a oprit. Înlocuiți-o pentru a continua.',
  doneT:'Rulare finalizată',doneClose:'Închide',pctNok:'NOK',
  status:'Linie',st_ready:'PREGĂTITĂ',st_run:'ÎN FUNCȚIUNE',st_pause:'PAUZĂ',st_stop:'OPRITĂ',st_judge:'AȘTEAPTĂ OPERATORUL',st_full:'MAGAZIE PLINĂ',st_done:'FINALIZATĂ',
  m_loader:'ÎNCĂRCĂTOR',m_flip1:'FLIPPER 1',m_scan:'SCANER',m_aoi:'AOI',m_flip2:'FLIPPER 2',m_unl:'DESCĂRCĂTOR',
  s_idle:'INACTIV',s_wait:'AȘTEAPTĂ',s_shuttle:'NAVETA LA MAGAZIE',s_pull:'EXTRAGE PLACA',s_out:'PLACA IESE',s_in:'PLACA INTRĂ',s_flip:'ÎNTOARCE 180°',s_bypass:'BYPASS',s_read:'CITEȘTE CODUL',
  s_insp:'INSPECTEAZĂ',s_judge:'EVALUARE OPERATOR',s_sensor:'PLACA LA SENZORUL FINAL',s_feed:'BANDA INTRODUCE PLACA',s_push:'ÎMPINGĂTORUL ÎMPINGE PLACA',s_return:'ÎMPINGĂTORUL REVINE',s_full:'MAGAZIE PLINĂ',s_swap:'SCHIMB MAGAZIE',s_empty:'GOL',
  z_in:'piese nesortate',z_out:'piese sortate',z_an:'ZONA DE ANALIZĂ',z_an2:'plăci defecte (Mag 3)',
  l_start:'Linie pornită · {side} · {prog} · lățime {w} mm · pas {p}',l_load:'{sn} scoasă din încărcător (magazia {m}, poziția {s})',l_flip:'{sn} întoarsă la {f}',l_bypass:'{sn} bypass la {f}',
  l_scan:'{sn} cod citit',l_aoi:'{sn} rezultat AOI: {r}',l_mark:'{sn} marcată pentru evaluare',l_dec:'{sn} decizia operatorului: {d}',l_store:'{sn} → Magazia {n}',l_full:'Magazia {n} plină – linia s-a oprit',
  l_repl:'Magazia {n} înlocuită',l_done:'Rulare finalizată: {g} bune, {b} defecte',GOOD:'BUNĂ',BAD:'DEFECTĂ',sum_side:'Față',sum_prog:'Program',sum_w:'Lățime',
  count:'Magazii de sortat',magsNote:'fiecare magazie este plină',z_room:'CAMERA DE ANALIZĂ',z_pc:'PC LA DISTANȚĂ',z_roomRack:'MAGAZII DEFECTE',z_roomRack2:'după sortare — verificare calitate',z_other:'ALTĂ LINIE SMT',z_def:'LINIA DEFECTE',z_def2:'magazii defecte → camera de analiză',z_empty:'MAGAZII GOALE',z_empty2:'din încărcător, refolosite în descărcător',z_spare:'MAGAZII GOALE DE REZERVĂ',p_hand:'Manipulant',p_tech:'Tehnician calitate',h_work:'lucrează la cealaltă linie SMT',t_work:'activitate de calitate la microscop',h_back:'se întoarce la cealaltă linie',l_call:'Manipulant chemat: {what}',job_load:'încarcă 3 magazii în încărcător',job_loader:'magazie goală în încărcător',job_good:'magaziile bune sunt pline',job_bad:'magazia de defecte este plină',h_getEmpty:'aduce o magazie goală',h_spare:'nicio magazie goală – ia una de rezervă',l_spare:'Zona de magazii goale era goală – s-a folosit o magazie de rezervă',h_load:'încarcă poziția {n} a încărcătorului',l_hLoad:'Manipulantul a încărcat o magazie plină în poziția {n}',h_unloadEmpty:'scoate magazia goală din poziția {n} a încărcătorului',l_hEmpty:'Magazie goală din poziția {n} → zona de magazii goale',h_toSortat:'duce magazia bună {n} la SORTAT',h_toDefect:'duce magazia de defecte la linia defecte',l_hSortat:'Magazia bună {n} → SORTAT',l_hDefect:'Magazia de defecte → linia defecte',h_putEmpty:'pune o magazie goală în poziția {n} a descărcătorului',l_hPutEmpty:'Magazie goală în poziția {n} a descărcătorului',t_toPC:'merge la PC-ul la distanță',t_atPC:'evaluează la PC-ul la distanță',t_fetch:'aduce o magazie de defecte',t_carry:'duce magazia de defecte în camera de analiză',t_back:'se întoarce la microscop',l_tWalk:'Tehnicianul de calitate merge la PC-ul la distanță',l_tReady:'Tehnicianul este la PC – decideți TRECE sau RESPINS',l_tRoom:'Magazia de defecte dusă în camera de analiză',jWait:'Tehnicianul de calitate merge la PC-ul din camera de analiză…',jReady:'Tehnicianul este la PC — același ecran apare pe AOI și pe PC-ul la distanță.',c_toSort:'Magazii de sortat',c_sortat:'SORTAT (magazii bune)',c_defl:'Linia defecte',c_emptyA:'Magazii goale',c_room:'În camera de analiză',people:'Oameni',st_wait:'AȘTEAPTĂ MANIPULANTUL',s_waitmag:'AȘTEAPTĂ MAGAZIE',s_waitHandler:'AȘTEAPTĂ MANIPULANTUL',vRoom:'Camera de analiză',vHand:'Manipulant',mon_judge:'EVALUARE NECESARĂ',mon_wait:'tehnicianul vine…',mon_ready:'tehnician la PC',sum_mags:'Magazii sortate',sum_sortat:'Magazii bune → SORTAT',sum_def:'Magazii de defecte',demoT:'Demonstrație',demoBtn:'Umple magazia de defecte (Mag 3)',demoNote:'Umple Magazia 3 cu plăci defecte demonstrative (nu intră în rulare) ca să vedeți cum manipulantul o duce la linia defecte și tehnicianul o duce în camera de analiză.',l_demo:'Demonstrație: Magazia 3 umplută cu {n} plăci defecte',mini:'Minimizează / restaurează',stTitle:'STARE LINIE',pw:'pas',cp:'capacitate',cycK:'TIMP DE CICLU · SORTARE',cyc1:'{n} plăci/h · timp de tranzit {t} s',cyc0:'prima placă în lucru',hint:'Trageți = rotire · Rotiță = zoom · Clic dreapta = deplasare · Marcați o placă cât timp este în AOI'}
};
let LANG=(()=>{try{return localStorage.getItem('smt-lang')||'en';}catch(e){return 'en';}})();
const T=(k,o)=>{let s=(I18N[LANG][k]??I18N.en[k]??k);if(o)for(const q in o)s=s.split('{'+q+'}').join(o[q]);return s;};

/* ---------- 3. state ---------- */
const SET={active:false,side:null,prog:null,magW:null,pitch:null,mags:6,cap:null};
function eff(){const s=SET.active?SET:DEFAULTS;const pitch=s.pitch||3,use=Math.floor(USABLE_SLOTS/pitch);
  const mags=Math.max(1,Math.min(12,SET.active?SET.mags:DEFAULTS.mags)),c=SET.active?SET.cap:DEFAULTS.cap;
  return{side:s.side||'TOP',prog:s.prog||'Program 1',magW:s.magW||212,pitch,use,mags,cap:Math.max(1,Math.min(c||use,use))};}
const setupValid=()=>!SET.active||(SET.side&&SET.prog&&SET.magW&&SET.pitch);
let E=eff();                                   // parameters of the built line
let started=false,userPause=false,stopped=false,hold=null,runDone=false;   // hold: null | 'judge' | 'full'
let simTime=0,speed=1;
const CNT={total:0,loaded:0,inspected:0,good:0,bad:0,judged:0};
let LINE=[],LOADER_,FLIP1,SCANR,AOI_,FLIP2,UNL;
const RECORDS=[];                              // one record per panel: id, aoi, decision, magazine
const logEl=$('log');
function log(t,c){const d=document.createElement('div');d.textContent=new Date(simTime*1000).toISOString().substr(14,5)+'  '+t;if(c)d.className=c;logEl.prepend(d);while(logEl.children.length>60)logEl.lastChild.remove();}

/* ---------- 4. coroutines ---------- */
const FRAME=-1;let cos=[],svc=[];             // cos: line work (frozen by holds), svc: service animations (magazine change)
class Co{constructor(g){this.g=g;this.wait=0;this.done=false;}
  step(dt){if(this.done)return;this.wait-=dt;let pass=dt,guard=0;
    while(this.wait<=0&&guard++<64){const r=this.g.next(pass);pass=0;if(r.done){this.done=true;return;}if(r.value===FRAME){this.wait=1e-9;return;}this.wait+=r.value;}}}
function run(g){const c=new Co(g);cos.push(c);return c;}
function runSvc(g){const c=new Co(g);svc.push(c);return c;}
const lerp=(a,b,k)=>a+(b-a)*k,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function* tw(dur,fn){let t=0;fn(0);while(t<dur){t+=yield FRAME;fn(Math.min(1,t/dur));}}
let moving=0;
function* conveyTo(b,x,v=V){moving++;while(Math.abs(b.x-x)>.01){const dt=yield FRAME;const d=x-b.x;b.x+=Math.sign(d)*Math.min(Math.abs(d),v*dt);}moving--;}
const nextOf=m=>LINE[LINE.indexOf(m)+1]||null;
function* hand(m,b){const n=nextOf(m);while(n.busy||n.inbox.length)yield FRAME;n.busy=true;n.inbox.push(b);}

/* ---------- 5. the AOI model (wrapped page model, transport 900 → placed at +50 mm) ---------- */
/*__AOI_MODEL__*/

/* ---------- 6. equipment ---------- */
function stationBase(o){const m=machine(Object.assign({inbox:[],busy:false,st:'s_idle'},o));m.inbox=[];return m;}
function buildLine(){
  E=eff();
  // panel and magazine follow the chosen magazine width; conveyors / flippers adjust their width to it
  MG.W=E.magW;MG.tag=String(E.magW);MG.pitch=10*E.pitch;MG.use=E.use;
  [MG.tagBg,MG.tagFg]=MAGCOL[E.magW]||['#1b1d20','#fff'];MG.tagW=120;MG.tagH=46;      // magazine label colour follows the width
  BD=E.magW-2;PSCALE=BD/200;BW=250*PSCALE;           // conveyor / flipper width = magazine width (rails at the magazine's inner width)
  LOADER_=stationBase({key:'loader',name:T('m_loader'),L:1080,z1:RAIL_F+380,build(m){m.z0=m.z1-1750;buildMagHandler(m,true);}});
  FLIP1=stationBase({key:'flip1',name:T('m_flip1'),L:500,z1:RAIL_F+256,build(m){buildInverterBody(m,[LZ[0]]);}});
  SCANR=stationBase({key:'scanner',name:T('m_scan'),L:500,z1:RAIL_F+168,build(m){buildScannerBody(m,[LZ[0]]);}});
  AOI_=stationBase({key:'aoi',name:T('m_aoi'),L:1250,build(m){const A=buildAOI(m.g,BW,BD);A.machine.position.y=50;m.A=A;A.shellMats.forEach(x=>shellMats.push(x));
    m.hoods.push({p:A.hoodPivot,open:0,target:0,ang:-1.05});m.lamps=A.tower;m.H=1600;
    m.tags=[['15 MP camera, light dome, moiré projectors',0,1380,0],['Lane 1 (used)',-500,960,LZ[0]],['Lane 2 (not used on this line)',-500,960,LZ[1]]];}});
  FLIP2=stationBase({key:'flip2',name:T('m_flip2'),L:500,z1:RAIL_F+256,build(m){buildInverterBody(m,[LZ[0]]);}});
  UNL=stationBase({key:'unloader',name:T('m_unl'),L:1080,z1:RAIL_F+380,build(m){m.z0=m.z1-1750;buildMagHandler(m,false);
    m.magG.forEach((g,i)=>label(g,T('mag'+(i+1)),220,40,0,MG.H-80,MG.W/2+22,{bg:i===2?'#c8202a':'#1f9e55',fg:'#fff',pw:440,size:.62}));}});
  LINE=[LOADER_,FLIP1,SCANR,AOI_,FLIP2,UNL];
  const total=LINE.reduce((s,m)=>s+m.L,0);let x=-total/2;
  LINE.forEach((m,i)=>{m.i=i;m.x0=x;m.x1=x+m.L;m.cx=x+m.L/2;m.X=lx=>m.cx+lx;m.g.position.x=m.cx;m.build(m);x+=m.L;});
  // the loader starts empty: at START the handler brings 3 full magazines from PENTRU SORTARE
  LOADER_.mags=[0,1,2].map(()=>({present:false,boards:new Array(MG.slots).fill(null),lift:0,busy:false}));
  LOADER_.platY=slotPlat(0);LOADER_.cz=LZ[0];LOADER_.rodX=rodRest(LOADER_);LOADER_.hook=0;LOADER_.sens=0;
  UNL.mags=[0,1,2].map(()=>({present:true,boards:new Array(MG.slots).fill(null),lift:0,busy:false,n:0}));   // 3 empty magazines
  UNL.platY=slotPlat(E.cap-1);UNL.cz=LZ[0];UNL.rodX=rodRest(UNL);UNL.hook=0;UNL.sens=0;
  [FLIP1,FLIP2].forEach(m=>{m.ang=0;m.flips=0;});SCANR.read=[0];SCANR.last='—';
  AOI_.fx={color:new THREE.Color(1,1,1),ring:-1,moire:-1,power:0};AOI_.gx=0;AOI_.gz=LZ[0];AOI_.cur=null;AOI_.canMark=false;
  buildFloor();ZONES=[FLOOR];
}

/* ---------- 7. floor: racks, analysis room, other line, people — see floor.js ---------- */
let ZONES=[];

/* ---------- 8. station programs ---------- */
function* loaderRun(m){
  while(true){
    const i=m.mags.findIndex(g=>g.present&&g.boards.some(b=>b));
    if(i<0){if(!RK.pentru.count()&&!(HACT&&HACT.t==='load')&&!HQ.some(t=>t.t==='load')&&CNT.loaded>=CNT.total){m.st='s_empty';return;}
      m.st='s_waitmag';yield FRAME;continue;}
    const mg=m.mags[i],k=mg.boards.findIndex(b=>b);                              // bottom to top
    m.st='s_shuttle';const z0=m.cz,p0=m.platY;yield* tw(.25+Math.abs(m.magZ[i]-z0)/900,t=>{m.cz=lerp(z0,m.magZ[i],ease(t));m.platY=lerp(p0,slotPlat(k),ease(t));});
    const far=m.magX-BW/2-8;m.st='s_pull';m.hook=0;yield* tw(.9,t=>m.rodX=lerp(rodRest(m),far,ease(t)));yield* tw(.3,t=>m.hook=t);
    const b=mg.boards[k];mg.boards[k]=null;b.inMag=false;b.z=m.magZ[i];b.dy=0;b.t0=simTime;
    yield* tw(1.5,t=>{m.rodX=lerp(far,rodRest(m),t);b.x=m.X(m.rodX+BW/2+8);});yield* tw(.25,t=>m.hook=1-t);
    if(!mg.boards.some(Boolean))callHandler('L'+i,{t:'loader',i});           // magazine empty: the handler swaps it
    m.st='s_out';const zb=m.cz;yield* tw(.25+Math.abs(LZ[0]-zb)/900,t=>{m.cz=lerp(zb,LZ[0],ease(t));b.z=m.cz;});
    CNT.loaded++;log(T('l_load',{sn:b.id,m:i+1,s:k+1}));RECORDS.push({id:b.id,aoi:'',dec:'',mag:0,b});
    yield* conveyTo(b,m.X(m.L/2-BW/2-10));yield* hand(m,b);
    while(b.alive&&b.x<m.x1)yield FRAME;}}
function* flipRun(m){
  while(true){while(!m.inbox.length){m.st='s_wait';yield FRAME;}const b=m.inbox.shift();m.busy=true;
    m.st='s_in';yield* conveyTo(b,m.X(0));yield .2;
    if(E.side==='BOT'){m.st='s_flip';const a0=m.ang,f0=b.flip;yield* tw(2.0,k=>{m.ang=a0+PI*ease(k);b.flip=f0+PI*ease(k);});m.flips++;log(T('l_flip',{sn:b.id,f:m.name}));yield .2;}
    else{m.st='s_bypass';log(T('l_bypass',{sn:b.id,f:m.name}));}
    m.st='s_out';yield* conveyTo(b,m.X(m.L/2-BW/2-10));yield* hand(m,b);while(b.alive&&b.x<m.x1)yield FRAME;m.busy=false;}}
function* scanRun(m){
  while(true){while(!m.inbox.length){m.st='s_wait';yield FRAME;}const b=m.inbox.shift();m.busy=true;
    m.st='s_in';yield* conveyTo(b,m.X(DM_X-DM_X*PSCALE));m.st='s_read';m.read[0]=1;yield .6;m.read[0]=0;m.last=b.id;log(T('l_scan',{sn:b.id}),'ok');
    m.st='s_out';yield* conveyTo(b,m.X(m.L/2-BW/2-10));yield* hand(m,b);while(b.alive&&b.x<m.x1)yield FRAME;m.busy=false;}}
/* AOI inspection — the same sequence as the AOI page of the catalogue:
   2 fiducial marks, then a 5 × 4 grid of 58.6 mm fields of view in snake order; at every FOV
   2D images under white coax / red / green / blue rings / side cameras, then 4 moiré 3D phases. */
const FOV=58.56,NC=5,NR=4,PH2D=[['WHITE COAX',0xffffff,0],['RED RING',0xff4a4a,1],['GREEN RING',0x4aff7a,2],['BLUE RING',0x5a8aff,3],['SIDE CAMS ×4',0xfff0cc,9]];
const tileOk=new THREE.MeshBasicMaterial({color:0x30ff80,transparent:true,opacity:.13,depthWrite:false}),tileNg=new THREE.MeshBasicMaterial({color:0xff3040,transparent:true,opacity:.22,depthWrite:false});
let TILES=null;
function clearTiles(){if(TILES){TILES.children.forEach(t=>t.geometry.dispose());scene.remove(TILES);}TILES=new THREE.Group();scene.add(TILES);}
function addTile(m,x,z,w,d,ng){const t=new THREE.Mesh(FLAT(w-1,d-1),ng?tileNg:tileOk);t.position.set(m.X(x),CONV_Y+BT*PSCALE+.3,z);t.layers.set(1);TILES.add(t);}
function* moveHead(m,x,z){const x0=m.gx,z0=m.gz,d=Math.hypot(x-x0,z-z0),Tm=Math.max(.1,d/1100+.07);let t=0;
  while(t<Tm){t+=yield FRAME;const k=ease(Math.min(1,t/Tm));m.gx=x0+(x-x0)*k;m.gz=z0+(z-z0)*k;}}
function* aoiCapture(m){const fx=m.fx;
  for(const p of PH2D){fx.label='2D · '+p[0];fx.color.setHex(p[1]);fx.ring=p[2];fx.moire=-1;fx.power=1;yield .05;fx.power=0;yield .018;}
  for(let k=0;k<4;k++){fx.label='3D MOIRÉ · '+(k*90)+'°';fx.color.setHex(0xbfe0ff);fx.ring=-1;fx.moire=k;fx.power=.5;yield .1;}
  fx.moire=-1;fx.power=0;fx.label='ANALYSING';}
function* aoiRun(m){
  while(true){while(!m.inbox.length){m.st='s_wait';yield FRAME;}const b=m.inbox.shift();m.busy=true;
    m.st='s_in';yield* conveyTo(b,m.X(0));m.cur=b;m.canMark=true;m.st='s_insp';b.forceFull=true;clearTiles();m.fovI=0;
    for(const f of KIT.FIDS.slice(0,2)){yield* moveHead(m,f.x*PSCALE,LZ[0]+f.z*PSCALE);const fx=m.fx;fx.label='FIDUCIAL MARK';fx.color.setHex(0xffffff);fx.ring=0;fx.power=1;yield .09;fx.power=0;yield .05;}
    const SX=(BW-FOV)/(NC-1),SZ=(BD-FOV)/(NR-1);
    for(let r=0;r<NR;r++)for(let c=0;c<NC;c++){const cc=r%2?NC-1-c:c,x=-BW/2+FOV/2+cc*SX,z=-BD/2+FOV/2+r*SZ;
      yield* moveHead(m,x,LZ[0]+z);yield .025;yield* aoiCapture(m);addTile(m,x,LZ[0]+z,SX,SZ,b.result==='BAD');m.fovI++;}
    m.fx.label='—';m.canMark=false;CNT.inspected++;const rec=RECORDS.find(r=>r.b===b);rec.aoi=b.judged?T('BAD'):T('GOOD');
    if(!b.judged)log(T('l_aoi',{sn:b.id,r:T('GOOD')}),'ok');
    m.cur=null;m.st='s_out';const x0=m.gx,z0=m.gz;run(tw(.4,k=>{m.gx=lerp(x0,0,k);m.gz=lerp(z0,LZ[0],k);}));
    yield* conveyTo(b,m.X(m.L/2-BW/2-10));b.forceFull=false;clearTiles();yield* hand(m,b);while(b.alive&&b.x<m.x1)yield FRAME;m.busy=false;}}
function magCount(mg){return mg.boards.filter(Boolean).length;}
function pickMag(b){const c=E.cap,ok=i=>UNL.mags[i].present&&magCount(UNL.mags[i])<c;if(b.result==='BAD')return ok(2)?2:-1;return ok(0)?0:ok(1)?1:-1;}
function unlCalls(){const c=E.cap,full=i=>UNL.mags[i].present&&magCount(UNL.mags[i])>=c;if(full(0)&&full(1))callHandler('UG',{t:'good'});if(full(2))callHandler('UB',{t:'bad'});}
let fullWait=false;
function* unloaderRun(m){
  while(true){while(!m.inbox.length){m.st='s_wait';yield FRAME;}const b=m.inbox.shift();m.busy=true;
    m.st='s_in';yield* conveyTo(b,m.X(m.shX+250-BW/2-6));m.sens=1;m.st='s_sensor';yield .4;
    let i;while((i=pickMag(b))<0){if(!fullWait){fullWait=true;m.st='s_full';unlCalls();}yield FRAME;}fullWait=false;
    const mg=m.mags[i];let k=E.cap-1;while(k>0&&mg.boards[k])k--;                     // top to bottom
    m.st='s_shuttle';const zb=m.cz,p0=m.platY;yield* tw(.25+Math.abs(m.magZ[i]-zb)/900,t=>{m.cz=lerp(zb,m.magZ[i],ease(t));b.z=m.cz;m.platY=lerp(p0,slotPlat(k),ease(t));});
    // 1) the conveyor belts drive the panel into the magazine as far as they reach (pusher still raised at reference)
    const ref=rodRest(m),home=m.magX-MG.L/2-2;
    m.st='s_feed';yield* conveyTo(b,m.X(m.shX+250-8+BW/2));m.sens=0;
    // 2) the lever drops behind the trailing edge, travels to it and pushes the panel home; the paddle stops at the magazine entrance
    m.st='s_push';yield* tw(.25,t=>m.hook=t);const edge=b.x-m.cx-BW/2-3;yield* tw(.8,t=>m.rodX=lerp(ref,edge,ease(t)));
    yield* tw(.7,t=>{m.rodX=lerp(edge,home,t);b.x=m.X(m.rodX+BW/2+3);});b.inMag=true;mg.boards[k]=b;
    // 3) lever up, back to the reference point
    m.st='s_return';yield* tw(.25,t=>m.hook=1-t);yield* tw(.9,t=>m.rodX=lerp(home,ref,ease(t)));
    const rec=RECORDS.find(r=>r.b===b);rec.mag=i+1;b.result==='BAD'?CNT.bad++:CNT.good++;m.outT.push(simTime);m.procT.push(simTime-b.t0);
    log(T('l_store',{sn:b.id,n:i+1}),b.result==='BAD'?'ng':'ok');
    const zc=m.cz;yield* tw(.25+Math.abs(LZ[0]-zc)/900,t=>m.cz=lerp(zc,LZ[0],ease(t)));m.busy=false;
    unlCalls();if(CNT.good+CNT.bad>=CNT.total)finishRun();}}

/* ---------- 9. operator actions ---------- */
function markPanel(){if(!started||!AOI_.cur||!AOI_.canMark||AOI_.cur.judged||hold||userPause||stopped)return;
  const b=AOI_.cur;hold='judge';AOI_.st='s_judge';log(T('l_mark',{sn:b.id}),'cl');JUDGE={req:true,atPC:false,b};
  $('jMsg').textContent=T('judgeMsg',{sn:b.id});judgeDom();$('judge').classList.add('show');drawAoiMonitor();}
function judgeDom(){const r=JUDGE.req&&JUDGE.atPC;$('jWait').textContent=T(r?'jReady':'jWait');$('jWait').className='note '+(r?'ok':'cl');$('jPass').disabled=!r;$('jFail').disabled=!r;}
function judgeReady(){judgeDom();log(T('l_tReady'),'cl');drawAoiMonitor();}
function decide(good){const b=AOI_.cur;if(hold!=='judge'||!b||!JUDGE.atPC)return;b.judged=true;b.result=good?'GOOD':'BAD';CNT.judged++;
  log(T('l_dec',{sn:b.id,d:T(good?'GOOD':'BAD')}),good?'ok':'ng');if(!good&&TILES)TILES.children.forEach(t=>t.material=tileNg);$('judge').classList.remove('show');hold=null;AOI_.st='s_insp';JUDGE={req:false,atPC:false};drawAoiMonitor();}
function finishRun(){if(runDone)return;runDone=true;const tot=CNT.good+CNT.bad;
  log(T('l_done',{g:CNT.good,b:CNT.bad}),'ok');
  $('dBody').innerHTML=[[T('c_load'),CNT.loaded],[T('c_ins'),CNT.inspected],[T('c_good'),CNT.good],[T('c_bad'),CNT.bad],[T('c_judge'),CNT.judged],['% '+T('pctNok'),(tot?(CNT.bad/tot*100).toFixed(1):'0.0')+' %'],
    [T('sum_mags'),E.mags+' × '+E.use],[T('sum_sortat'),RK.sortat.count()],[T('sum_def'),RK.defect.count()+RK.room.count()+(UNL.mags[2].present&&magCount(UNL.mags[2])?' (+1 '+T('m_unl')+')':'')],
    [T('sum_side'),E.side],[T('sum_prog'),E.prog],[T('sum_w'),E.magW+' mm · '+T('pw')+' '+E.pitch]].map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('');
  $('done').classList.add('show');}

/* ---------- 10. run control ---------- */
function rebuild(){cos=[];svc=[];[...boards].forEach(b=>b.alive&&killBoard(b));boards=[];MACH.forEach(m=>scene.remove(m.g));MACH.length=0;ZONES.forEach(z=>scene.remove(z));clearFloor();PANELS.reset();fullWait=false;
  shellMats.length=SHELL0;
  RECORDS.length=0;Object.keys(CNT).forEach(k=>CNT[k]=0);started=false;userPause=false;stopped=false;hold=null;runDone=false;simTime=0;moving=0;
  logEl.innerHTML='';hideWarn();$('judge').classList.remove('show');$('done').classList.remove('show');
  buildLine();if(xray)applyXray();setHoods(hoodsOpen);buildTags();ui(true);}
function start(){if(stopped&&started){stopped=false;ui(true);return;}if(started||!setupValid())return;
  started=true;log(T('l_start',{side:E.side,prog:E.prog,w:E.magW,p:E.pitch}));callHandler('load',{t:'load'});
  run(loaderRun(LOADER_));run(flipRun(FLIP1));run(scanRun(SCANR));run(aoiRun(AOI_));run(flipRun(FLIP2));run(unloaderRun(UNL));ui(true);}
function lineState(){return !started?'st_ready':runDone?'st_done':stopped?'st_stop':userPause?'st_pause':hold==='judge'?'st_judge':fullWait?'st_full':LOADER_.st==='s_waitmag'?'st_wait':'st_run';}
function showWarn(t){$('wMsg').textContent=t;$('warn').classList.add('show');}
function hideWarn(){$('warn').classList.remove('show');}

/* ---------- 11. UI: setup panel, buttons, counters, language ---------- */
const SHELL0=shellMats.length;let hoodsOpen=0,xray=false,showTags=false,tags=[];
function setHoods(o){hoodsOpen=o;MACH.forEach(m=>m.hoods.forEach(h=>h.target=o));}
function applyXray(){shellMats.forEach(mt=>{mt.transparent=xray;mt.opacity=xray?.12:1;mt.depthWrite=!xray;mt.needsUpdate=true;});}
function buildTags(){$('tags').innerHTML='';tags=[];MACH.forEach(m=>(m.tags||[]).forEach(t=>{const el=document.createElement('div');el.className='tag';el.textContent=t[0];$('tags').appendChild(el);tags.push({el,m,v:new THREE.Vector3(t[1],t[2],t[3])});}));}
const SHELL_RO={'Theme':'Temă','On-screen data':'Date pe ecran','Title':'Titlu','Cycle time':'Timp de ciclu','Line status':'Stare linie','Event log':'Jurnal evenimente','Mouse hint':'Indicație mouse',
  'White':'Alb','Dark gray':'Gri închis','Sorting line':'Linie de sortare','LOADER':'ÎNCĂRCĂTOR','SCANNER':'SCANER','UNLOADER':'DESCĂRCĂTOR'};
function i18nShell(){document.querySelectorAll('#sideBody .sec h3:not([data-t]),#sideBody .chk span:not([data-t]),[data-theme-btn],.flow span').forEach(e=>{if(!e.dataset.en)e.dataset.en=e.textContent;
  e.textContent=LANG==='ro'&&SHELL_RO[e.dataset.en]?SHELL_RO[e.dataset.en]:e.dataset.en;});}
function i18nDom(){document.documentElement.lang=LANG;i18nShell();document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T(e.dataset.t));
  document.querySelector('#title .t1').textContent=T('title');document.querySelector('#title .t2').textContent=T('sub');
  document.querySelector('#sideBody .fn').textContent=T('title');document.querySelector('#sideBody .fn-sub').textContent=T('sub');document.querySelector('#rail .vtxt').textContent=T('title');
  $('hint').textContent=T('hint');$('progSel').options[0].textContent=T('choose');
  document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===LANG));}
function setLang(l){LANG=l;try{localStorage.setItem('smt-lang',l);}catch(e){}i18nDom();if(!started)rebuild();else{ui(true);}}
function setupDom(){const act=SET.active,lock=started;
  $('setAct').checked=act;$('setAct').disabled=lock;$('setFields').classList.toggle('off',!act||lock);
  document.querySelectorAll('[data-side]').forEach(b=>b.classList.toggle('on',(act?SET.side:null)===b.dataset.side));
  document.querySelectorAll('[data-w]').forEach(b=>b.classList.toggle('on',(act?SET.magW:null)===+b.dataset.w));
  document.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',(act?SET.pitch:null)===+b.dataset.p));
  $('progSel').value=act?(SET.prog||''):'';
  const e=eff();$('cntIn').max=12;$('capIn').max=e.use;$('cntIn').value=e.mags;$('capIn').value=e.cap;
  $('wOut').textContent=e.magW+' mm';$('fOut').textContent=e.side==='BOT'?T('flip'):T('bypass');$('useOut').textContent=e.use+' '+T('slots');
  $('setNote').textContent=lock?T('locked'):!act?T('setOff'):!setupValid()?T('need'):'';
  ['setFields'].forEach(id=>$(id).querySelectorAll('button,select,input').forEach(x=>x.disabled=!act||lock));}
function changed(){if(started)return;const e=eff();if(SET.cap)SET.cap=Math.min(SET.cap,e.use);rebuild();}
$('setAct').onchange=()=>{SET.active=$('setAct').checked;changed();};
document.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{SET.side=b.dataset.side;changed();});
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{SET.magW=+b.dataset.w;changed();});
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{SET.pitch=+b.dataset.p;changed();});
$('progSel').onchange=()=>{SET.prog=$('progSel').value||null;changed();};
$('cntIn').onchange=()=>{SET.mags=Math.max(1,Math.min(12,+$('cntIn').value||1));changed();};
$('capIn').onchange=()=>{SET.cap=Math.max(1,+$('capIn').value||1);changed();};
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
$('bStart').onclick=start;
$('bPause').onclick=()=>{if(!started||stopped)return;userPause=!userPause;ui(true);};
$('bStop').onclick=()=>{if(!started)return;stopped=true;userPause=false;ui(true);};
$('bReset').onclick=()=>rebuild();
$('bMark').onclick=markPanel;
$('jPass').onclick=()=>decide(true);$('jFail').onclick=()=>decide(false);
$('dClose').onclick=()=>$('done').classList.remove('show');
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-s]').forEach(x=>x.classList.remove('on'));b.classList.add('on');speed=+b.dataset.s;});
$('bHood').onclick=()=>setHoods(hoodsOpen?0:1);
$('bXray').onclick=()=>{xray=!xray;applyXray();ui(true);};
$('bLab').onclick=()=>{showTags=!showTags;if(!showTags)tags.forEach(t=>t.el.style.display='none');ui(true);};
let tween=null,follow=null;
function flyTo(p,t,dur=1.2){tween={p0:camera.position.clone(),t0:controls.target.clone(),p1:new THREE.Vector3(...p),t1:new THREE.Vector3(...t),t:0,dur};follow=null;}
const views={over:()=>flyTo([0,12500,17500],[-400,0,1300]),
  room:()=>flyTo([-2500,7600,13200],[-2500,600,5400]),
  hand:()=>{const p=HAND,d=p.z<-1000?-1:1;flyTo([p.x+1400,4000,p.z+d*3300],[p.x,800,p.z]);follow={person:p};},   // look from his side of the line
  loader:()=>{const m=LOADER_;setHoods(1);flyTo([m.cx-1300,2300,2300],[m.cx,1000,-350]);},
  aoi:()=>{const m=AOI_;setHoods(1);flyTo([m.cx+650,1950,1650],[m.cx,960,120]);},
  unloader:()=>{const m=UNL;setHoods(1);flyTo([m.cx+1300,2300,2300],[m.cx,1000,-350]);},
  follow:()=>{setHoods(1);const b=boards.filter(b=>b.alive&&!b.inMag).sort((a,c)=>c.x-a.x)[0];if(b){flyTo([b.x-350,CONV_Y+450,b.z+720],[b.x,CONV_Y,b.z],.9);follow={b};}},
  top:()=>{setHoods(1);flyTo([0,9000,10],[0,900,0]);},
  pusher:()=>{const m=UNL;setHoods(0);if(!xray){xray=true;applyXray();ui(true);}const x=m.X(PUSHX),z=m.cz;flyTo([x-40,CONV_Y+1650,z+330],[x,CONV_Y,z-30]);follow={pusher:true};}};
const PUSHX=-40;   // pusher view centre (unloader-local x): between the pusher reference and the magazine entrance
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-v]').forEach(x=>x.classList.remove('on'));b.classList.add('on');views[b.dataset.v]();});
controls.addEventListener('start',()=>{tween=null;});
/* click a hood to open / close it */
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let downAt=null;
function hitHood(e){SMT.ndc(e,mouse);ray.setFromCamera(mouse,camera);const hs=[];MACH.forEach(m=>m.hoods.forEach(h=>hs.push(h)));
  const hit=ray.intersectObjects(hs.map(h=>h.p),true)[0];if(!hit)return null;for(let o=hit.object;o;o=o.parent){const h=hs.find(h=>h.p===o);if(h)return h;}return null;}
canvas.addEventListener('pointerdown',e=>{downAt=[e.clientX,e.clientY];});
canvas.addEventListener('pointerup',e=>{if(!downAt||Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>5)return;const h=hitHood(e);if(h)h.target=h.target?0:1;});
canvas.addEventListener('pointermove',e=>{if(e.buttons)return;canvas.style.cursor=hitHood(e)?'pointer':'';});

const pillCls=k=>/s_waitmag/.test(k)?'cl':/s_wait|s_idle|s_empty/.test(k)?'idle':/s_full|s_judge/.test(k)?'ng':/s_swap|s_sensor/.test(k)?'cl':'';
let _uiKey='';
function ui(force){
  const ls=lineState();
  const bar=(id,v,max)=>{$(id).style.width=(max?Math.min(100,v/max*100):0)+'%';};
  // buttons
  $('bStart').disabled=(started&&!stopped)||runDone||!setupValid();$('bPause').disabled=!started||stopped||runDone;$('bStop').disabled=!started||stopped||runDone;
  $('bPause').textContent=T(userPause?'RESUME':'PAUSE');$('bPause').classList.toggle('on',userPause);
  $('bMark').disabled=!(started&&AOI_.cur&&AOI_.canMark&&!AOI_.cur.judged&&!hold&&!userPause&&!stopped);
  $('bDemo').disabled=!UNL.mags[2].present||magCount(UNL.mags[2])>=E.cap||stopped;
  $('bHood').textContent=T(hoodsOpen?'close':'covers');$('bHood').classList.toggle('on',!!hoodsOpen);$('bXray').classList.toggle('on',xray);$('bLab').classList.toggle('on',showTags);
  // status
  $('lineSt').textContent=T(ls);$('lineSt').className='pill '+(ls==='st_run'?'ok':ls==='st_ready'||ls==='st_done'?'idle':ls==='st_pause'||ls==='st_judge'||ls==='st_wait'?'cl':'ng');
  $('setLine').textContent=E.side+' · '+(E.side==='BOT'?T('flip'):T('bypass'))+' · '+E.prog+' · '+E.magW+' mm · '+T('pw')+' '+E.pitch+' · '+T('cp')+' '+E.cap;
  $('stList').innerHTML=LINE.map(m=>'<div class="row"><span>'+m.name+'</span><span class="pill '+pillCls(m.st)+'">'+T(m.st)+'</span></div>').join('')+
    '<div class="ppl">'+PEOPLE.map(p=>'<div class="row"><span>'+T(p.kind==='handler'?'p_hand':'p_tech')+'</span><span class="pill '+(p.mode==='walk'?'':'idle')+'">'+p.status+'</span></div>').join('')+'</div>';
  const left=LOADER_.mags.reduce((s,g)=>s+magCount(g),0);
  [['cLoad',CNT.loaded+' / '+CNT.total],['cIns',CNT.inspected],['cGood',CNT.good],['cBad',CNT.bad],['cJudge',CNT.judged],['cLeft',left],
   ['cToSort',RK.pentru.count()+' / '+E.mags],['cSortat',RK.sortat.count()],['cDefl',RK.defect.count()],['cEmptyA',RK.empty.count()],['cRoom',RK.room.count()]].forEach(([id,v])=>{const el=$(id);if(el)el.textContent=v;});
  UNL.mags.forEach((g,i)=>{const n=magCount(g);$('m'+(i+1)+'n').textContent=n+' / '+E.cap;bar('m'+(i+1)+'b',n,E.cap);});
  // cycle time
  const o=UNL.outT.slice(-6),iv=[];for(let i=1;i<o.length;i++)iv.push(o[i]-o[i-1]);const avg=iv.length?iv.reduce((a,b)=>a+b,0)/iv.length:0;const pt=UNL.procT.length?UNL.procT[UNL.procT.length-1]:0;
  SMT.cycle(avg?avg.toFixed(1)+' s':'—',avg?T('cyc1',{n:Math.round(3600/avg),t:pt.toFixed(1)}):(started?T('cyc0'):T('st_ready')),T('cycK'));
  if(force)setupDom();
}

/* ---------- inset views: TOP CAMERA · 2D and 3D HEIGHT MAP (as on the catalogue AOI page) ---------- */
const insetCam=new THREE.OrthographicCamera(-FOV/2*255/253,FOV/2*255/253,FOV/2,-FOV/2,.5,70);insetCam.up.set(0,0,-1);insetCam.layers.enable(2);
const insetCamH=insetCam.clone();insetCamH.layers.set(0);
const heightMat=new THREE.ShaderMaterial({uniforms:{base:{value:CONV_Y+BT},range:{value:6}},
  vertexShader:'varying float vh;varying vec3 vn;void main(){vec4 p=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;n=mat3(instanceMatrix)*n;\n#endif\nvec4 w=modelMatrix*p;vh=w.y;vn=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float base;uniform float range;varying float vh;varying vec3 vn;\nvec3 jet(float t){return clamp(vec3(1.5-abs(4.*t-3.),1.5-abs(4.*t-2.),1.5-abs(4.*t-1.)),0.,1.);}\nvoid main(){float t=clamp((vh-base)/range,0.,1.);t=pow(t,.55);vec3 c=mix(vec3(.02,.05,.35),jet(t),step(.001,t));float s=.7+.3*abs(normalize(vn).y);gl_FragColor=vec4(c*s,1.);}'});
function renderInsets(){if(!AOI_||!AOI_.A)return;const RA=SMT.rect('inset'),RB=SMT.rect('insetR');
  const fx=AOI_.fx,b=AOI_.cur;$('insL').textContent=b?((fx.label||'LIVE').replace('2D · ','').replace('3D MOIRÉ · ','MOIRÉ ')):'IDLE';$('rec').style.opacity=fx.power>0?1:.25;$('insR').textContent=b?'FOV '+(AOI_.fovI||0)+' / '+(NC*NR):'—';
  if(!RA&&!RB)return;const x=AOI_.X(AOI_.gx),z=AOI_.gz;insetCam.position.set(x,CONV_Y+27,z);insetCam.lookAt(x,0,z);heightMat.uniforms.base.value=CONV_Y+BT*PSCALE;
  const det=scene.getObjectByName('aoi-detail'),hid=det&&!det.visible;if(hid)det.visible=true;   // the inner head (fringe projector) may be hidden by distance in the main view
  renderer.setScissorTest(true);
  if(RA){renderer.setViewport(...RA);renderer.setScissor(...RA);renderer.clear();renderer.render(scene,insetCam);}
  if(RB){insetCamH.position.copy(insetCam.position);insetCamH.quaternion.copy(insetCam.quaternion);scene.overrideMaterial=heightMat;renderer.setViewport(...RB);renderer.setScissor(...RB);renderer.clear();renderer.render(scene,insetCamH);scene.overrideMaterial=null;}
  renderer.setScissorTest(false);if(hid)det.visible=false;}
/* minimise buttons: line status, title, both insets (remembered) */
const MINS=(()=>{try{return JSON.parse(localStorage.getItem('sort-min')||'{}');}catch(e){return{};}})();
function setMin(id,on){MINS[id]=on;try{localStorage.setItem('sort-min',JSON.stringify(MINS));}catch(e){}const el=$(id);if(!el)return;el.classList.toggle('min',on);const bt=el.querySelector('.mini');if(bt)bt.textContent=on?'+':'–';}
['title','hud','inset','insetR'].forEach(id=>{const el=$(id);if(!el)return;let bt=el.querySelector('.mini');
  if(!bt){bt=document.createElement('button');bt.className='mini';el.appendChild(bt);}bt.title=T('mini');bt.onclick=e=>{e.stopPropagation();setMin(id,!el.classList.contains('min'));};setMin(id,!!MINS[id]);});
$('bDemo').onclick=()=>{demoFillDefect();ui(true);};

/* ---------- 12. main loop ---------- */
function resize(){const [w,h]=SMT.size();if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(SMT.stage());resize();
renderer.shadowMap.autoUpdate=false;
const clock=new THREE.Clock();let uiT=0;const _p=new THREE.Vector3();
function stepSim(dt){
  const n=Math.max(1,Math.ceil(dt/.03));
  for(let i=0;i<n;i++){const d=dt/n;if(started&&!hold){simTime+=d;for(let k=0;k<cos.length;k++)cos[k].step(d);}for(let k=0;k<svc.length;k++)svc[k].step(d);}
  cos=cos.filter(c=>!c.done);svc=svc.filter(c=>!c.done);}
function frame(){
  requestAnimationFrame(frame);
  const rdt=Math.min(clock.getDelta(),.05),frozen=userPause||stopped,dt=frozen?0:(window.__step!==undefined?window.__step:rdt*speed);
  if(dt>0){stepSim(dt);if(moving>0&&!hold){beltTex.offset.x-=dt*V/16;if(AOI_.A)AOI_.A.lanes[0].beltTex.offset.x-=dt*V/20;}}
  // equipment poses
  magBoardsUpdate(LOADER_);magBoardsUpdate(UNL);
  [FLIP1,FLIP2].forEach(m=>m.rot[0].rotation.x=m.ang);
  SCANR.heads[0].emissiveIntensity=SCANR.read[0]?2.5:.1;SCANR.fans[0].visible=!!SCANR.read[0];
  {const A=AOI_.A,fx=AOI_.fx,p=fx.power;A.head.position.set(AOI_.gx,0,AOI_.gz);A.beam.position.z=AOI_.gz-133;
   if(fx.moire>=0&&dt>0)A.stripeTex.offset.x+=dt*7;
   A.flashSpot.intensity=fx.moire>=0?0:p*2.4;A.flashSpot.color.copy(fx.color);A.glowSprite.material.opacity=p*.5;A.glowSprite.material.color.copy(fx.color);
   A.fovGlow.material.opacity=fx.moire<0?p*.1:0;A.fovGlow.material.color.copy(fx.color);
   A.rings.forEach((m,i)=>m.emissiveIntensity=(p>0&&(fx.ring===i||fx.ring===9))?2.4:.04);
   for(let i=0;i<4;i++){A.projLens[i].emissiveIntensity=fx.moire===i?2.5:0;A.projBeams[i].visible=fx.moire===i;}
   A.fovStripe.visible=fx.moire>=0;if(fx.moire>=0)A.stripeTex.rotation=fx.moire*PI/2;A.head.userData.frame.material.opacity=AOI_.cur?.9:.25;}
  // lamps: green running · yellow paused / waiting for the operator · red stopped / magazine full
  const ls=lineState(),G=ls==='st_run',Y=ls==='st_pause'||ls==='st_judge'||ls==='st_ready'||ls==='st_done'||ls==='st_wait',R=ls==='st_stop'||ls==='st_full',blink=(performance.now()%700)<350;
  MACH.forEach(m=>{m.hoods.forEach(h=>{h.open+=(h.target-h.open)*Math.min(1,rdt*3);h.p.rotation.x=h.ang*h.open;});
    if(m.lamps){m.lamps.g.emissiveIntensity=G?1.8:.05;m.lamps.y.emissiveIntensity=Y&&(ls!=='st_judge'||blink)?1.8:.05;m.lamps.r.emissiveIntensity=R&&blink?1.8:.05;}});
  floorUpdate(dt);
  boards.forEach(b=>{if(!b.alive)return;b.g.position.set(b.x,CONV_Y+BT/2*PSCALE+b.dy,b.z);b.piv.rotation.x=b.flip;});
  if(tween){tween.t+=rdt;const k=ease(Math.min(1,tween.t/tween.dur));camera.position.lerpVectors(tween.p0,tween.p1,k);controls.target.lerpVectors(tween.t0,tween.t1,k);if(k>=1)tween=null;}
  if(follow&&follow.person&&!tween){_p.set(follow.person.x,900,follow.person.z).sub(controls.target);camera.position.add(_p);controls.target.add(_p);}
  else if(follow&&follow.pusher&&!tween){_p.set(UNL.X(PUSHX),CONV_Y,UNL.cz-30).sub(controls.target);_p.x=0;camera.position.add(_p);controls.target.add(_p);}
  else if(follow&&!tween){if(!follow.b.alive||follow.b.inMag)follow=null;else{_p.set(follow.b.x,CONV_Y,follow.b.z).sub(controls.target);camera.position.add(_p);controls.target.add(_p);}}
  controls.update();const dist=camera.position.distanceTo(controls.target);camera.near=Math.max(1.5,Math.min(10,dist*.03));camera.updateProjectionMatrix();
  const [W,H]=SMT.size();PANELS.update();renderer.setViewport(0,0,W,H);renderer.clear();renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);renderInsets();
  if(showTags)tags.forEach(t=>{_p.copy(t.v);t.m.g.localToWorld(_p);_p.project(camera);const vis=_p.z<1&&Math.abs(_p.x)<1&&Math.abs(_p.y)<1;t.el.style.display=vis?'block':'none';if(vis){t.el.style.left=((_p.x+1)/2*W)+'px';t.el.style.top=((1-_p.y)/2*H)+'px';}});
  uiT+=rdt;if(uiT>.15){uiT=0;ui(false);}
  if(AOI_.A&&(AOI_._mt=(AOI_._mt||0)+rdt)>.4){AOI_._mt=0;drawAoiMonitor();}
}
function drawAoiMonitor(){const g=AOI_.A.monCtx,W=640,H=400;if(!g)return;g.fillStyle='#0b1220';g.fillRect(0,0,W,H);
  g.fillStyle='#1557b8';g.fillRect(0,0,W,40);g.fillStyle='#fff';g.font='700 20px Arial';g.textAlign='left';g.textBaseline='middle';g.fillText('AOI · '+E.prog+' · '+E.side,14,21);
  const b=AOI_.cur;g.font='600 26px Arial';g.fillStyle='#dfe8f5';g.fillText(b?b.id:'—',20,90);
  if(hold==='judge'&&b){g.fillStyle='#f2c400';g.font='800 40px Arial';g.fillText(T('mon_judge'),20,150);g.font='600 22px Arial';g.fillStyle=JUDGE.atPC?'#3ddc84':'#9fb4cf';g.fillText(T(JUDGE.atPC?'mon_ready':'mon_wait'),20,200);
    [['PASS','#1f9e55',20],['FAIL','#c8202a',330]].forEach(([t,c,x])=>{g.fillStyle=JUDGE.atPC?c:'#3a3f47';g.fillRect(x,240,290,80);g.fillStyle='#fff';g.font='800 34px Arial';g.textAlign='center';g.fillText(t,x+145,282);g.textAlign='left';});
    AOI_.A.monTex.needsUpdate=true;return;}
  g.font='800 54px Arial';g.fillStyle=b&&b.judged?(b.result==='BAD'?'#ff4d5a':'#3ddc84'):'#9fb4cf';g.fillText(b?(b.judged?T(b.result):T('s_insp')):T('s_wait'),20,160);
  if(b){g.font='600 20px Arial';g.fillStyle='#4fd1ff';g.fillText((AOI_.fx.label||'')+'   FOV '+(AOI_.fovI||0)+' / '+(NC*NR),20,220);}
  g.font='500 18px Arial';g.fillStyle='#8fa3bd';g.fillText(T('c_ins')+' '+CNT.inspected+'   '+T('c_good')+' '+CNT.good+'   '+T('c_bad')+' '+CNT.bad,20,360);AOI_.A.monTex.needsUpdate=true;}
camera.position.set(0,12500,17500);controls.target.set(-400,0,1300);controls.maxDistance=34000;
window.__sim={get E(){return E;},SET,CNT,RECORDS,get LINE(){return LINE;},get started(){return started;},get hold(){return hold;},get state(){return lineState();},
  get judgeReady(){return JUDGE.req&&JUDGE.atPC;},get racks(){return Object.fromEntries(Object.entries(RK).map(([k,R])=>[k,R.count()]));},get people(){return PEOPLE.map(p=>p.kind+': '+p.status);},get HQ(){return HQ.map(t=>t.key).concat(HACT?['*'+HACT.key]:[]);},get spare(){return SPAREUSED;},
  endTween:()=>{if(tween)tween.t=tween.dur;},start,rebuild,markPanel,decide,setLang,views,setHoods,loaderMags:()=>LOADER_.mags.map(g=>g.present?magCount(g):'-').join('/'),
  ff:s=>{const n=Math.round(s/.02);for(let i=0;i<n;i++)stepSim(.02);},
  pause:()=>{userPause=!userPause;},stop:()=>{stopped=true;},magCount:i=>magCount(UNL.mags[i])};
i18nDom();rebuild();
frame();
