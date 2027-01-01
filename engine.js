/* Движок v2. Подключать ПОСЛЕ основного скрипта index.html (сборка 7). */
Object.assign(FE,(()=>{
const FL=(typeof FLAGS!=='undefined'&&FLAGS)||{},on=k=>FL[k]!==false;
const fMob=FL.mob===true,fSh=on('shield'),fMop=on('mop'),fSee=on('see'),fLmp=on('lmp'),fIid=on('iid'),fCm=on('cm'),fTm=FL.tm===true;
const P=1,N=2,B=3,R=4,Q=5,K=6,INF=1000000,MATE=100000,MAXP=120,MASK=(1<<20)-1;
const VALS=[0,100,320,330,500,900,0],PSTA=[null,PST.p,PST.n,PST.b,PST.r,PST.q,PST.k],PPA=[0,5,10,20,40,70,120];
const bd=new Int8Array(128),kS=[0,0];
let CT=0;const dscore=ply=>(ply&1)?CT:-CT;
let side=0,cr=0,ep=-1,half=0,h1=0,h2=0,sp=0,nodes=0,stopT=0,aborted=false,rootMove=0;
const uM=new Int32Array(1100),uC=new Int8Array(1100),uCr=new Int8Array(1100),uEp=new Int16Array(1100),uHf=new Int16Array(1100),uH1=new Int32Array(1100),uH2=new Int32Array(1100);
let seed=123456789;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed|0};
const zp1=new Int32Array(2048),zp2=new Int32Array(2048),zc1=new Int32Array(16),zc2=new Int32Array(16),ze1=new Int32Array(8),ze2=new Int32Array(8);
for(let i=0;i<2048;i++){zp1[i]=rnd();zp2[i]=rnd()}
for(let i=0;i<16;i++){zc1[i]=rnd();zc2[i]=rnd()}
for(let i=0;i<8;i++){ze1[i]=rnd();ze2[i]=rnd()}
const zs1=rnd(),zs2=rnd();
const cmask=new Int8Array(128).fill(15);
cmask[0]=7;cmask[7]=11;cmask[4]=3;cmask[112]=13;cmask[119]=14;cmask[116]=12;
const NO=[-33,-31,-18,-14,14,18,31,33],KD=[-17,-16,-15,-1,1,15,16,17],BD=[-17,-15,15,17],RD=[-16,-1,1,16];
const MV=Array.from({length:MAXP+4},()=>new Int32Array(300)),SC=Array.from({length:MAXP+4},()=>new Int32Array(300));
const CM=new Int32Array(16384),KIL=new Int32Array(MAXP*2+8),HIST=new Int32Array(2*16384);
const TK=new Int32Array(MASK+1),TV=new Int32Array(MASK+1),TD=new Int8Array(MASK+1),TF=new Int8Array(MASK+1),TM=new Int32Array(MASK+1);
const EK=new Int32Array(65536),EV=new Int32Array(65536);
const LMR=[];for(let d=0;d<64;d++){LMR[d]=[];for(let i=0;i<64;i++)LMR[d][i]=d&&i?Math.floor(0.7+Math.log(d)*Math.log(i)/2.2):0}
const sqi=s=>(8-(+s[1]))*16+'abcdefgh'.indexOf(s[0]),sqs=i=>'abcdefgh'[i&7]+(8-(i>>4));

function hashAll(){h1=h2=0;for(let s=0;s<128;s++)if(!(s&0x88)&&bd[s]){h1^=zp1[bd[s]*128+s];h2^=zp2[bd[s]*128+s]}h1^=zc1[cr];h2^=zc2[cr];if(ep>=0){h1^=ze1[ep&7];h2^=ze2[ep&7]}if(side){h1^=zs1;h2^=zs2}}
function setFen(fen){
 bd.fill(0);const t=fen.split(' ');let r=0,c=0;
 for(const ch of t[0]){if(ch==='/'){r++;c=0}else if(ch>='1'&&ch<='8')c+=+ch;else{const lc=ch.toLowerCase(),ty='pnbrqk'.indexOf(lc)+1,pc=ty|(ch===lc?8:0);bd[r*16+c]=pc;if(ty===6)kS[pc>>3]=r*16+c;c++}}
 side=t[1]==='b'?8:0;cr=0;for(const ch of(t[2]||'-'))cr|={K:1,Q:2,k:4,q:8}[ch]||0;
 ep=(t[3]&&t[3]!=='-')?sqi(t[3]):-1;half=+(t[4]||0);sp=0;hashAll();
}
function att(sq,by){
 let t;
 if(by===0){t=sq+15;if(!(t&0x88)&&bd[t]===1)return true;t=sq+17;if(!(t&0x88)&&bd[t]===1)return true}
 else{t=sq-15;if(!(t&0x88)&&bd[t]===9)return true;t=sq-17;if(!(t&0x88)&&bd[t]===9)return true}
 for(let i=0;i<8;i++){t=sq+NO[i];if(!(t&0x88)&&bd[t]===(N|by))return true;t=sq+KD[i];if(!(t&0x88)&&bd[t]===(K|by))return true}
 for(let i=0;i<4;i++){
  let d=BD[i];t=sq+d;while(!(t&0x88)){const p=bd[t];if(p){if(p===(B|by)||p===(Q|by))return true;break}t+=d}
  d=RD[i];t=sq+d;while(!(t&0x88)){const p=bd[t];if(p){if(p===(R|by)||p===(Q|by))return true;break}t+=d}
 }
 return false;
}
function make(m){
 const f=m&127,t=(m>>7)&127,pr=(m>>14)&7,fl=m>>17,pc=bd[f];let cap=bd[t];
 uM[sp]=m;uCr[sp]=cr;uEp[sp]=ep;uHf[sp]=half;uH1[sp]=h1;uH2[sp]=h2;
 if(ep>=0){h1^=ze1[ep&7];h2^=ze2[ep&7]}
 h1^=zc1[cr];h2^=zc2[cr];h1^=zp1[pc*128+f];h2^=zp2[pc*128+f];bd[f]=0;
 if(fl===1){const cs=t+(side?-16:16);cap=bd[cs];h1^=zp1[cap*128+cs];h2^=zp2[cap*128+cs];bd[cs]=0}
 else if(cap){h1^=zp1[cap*128+t];h2^=zp2[cap*128+t]}
 uC[sp]=cap;
 const np=pr?(pr|side):pc;bd[t]=np;h1^=zp1[np*128+t];h2^=zp2[np*128+t];
 if(fl===2){const rf=t>f?t+1:t-2,rt=t>f?t-1:t+1,rk=bd[rf];bd[rf]=0;bd[rt]=rk;h1^=zp1[rk*128+rf]^zp1[rk*128+rt];h2^=zp2[rk*128+rf]^zp2[rk*128+rt]}
 cr&=cmask[f]&cmask[t];h1^=zc1[cr];h2^=zc2[cr];
 ep=-1;
 if(fl===3){const e=(f+t)>>1,pp=P|(side^8);if((!((t-1)&0x88)&&bd[t-1]===pp)||(!((t+1)&0x88)&&bd[t+1]===pp)){ep=e;h1^=ze1[e&7];h2^=ze2[e&7]}}
 if((pc&7)===6)kS[side>>3]=t;
 half=((pc&7)===1||cap)?0:half+1;
 side^=8;h1^=zs1;h2^=zs2;sp++;
}
function unmake(){
 sp--;const m=uM[sp],f=m&127,t=(m>>7)&127,pr=(m>>14)&7,fl=m>>17;
 side^=8;let pc=bd[t];if(pr)pc=P|side;
 bd[f]=pc;bd[t]=0;
 if(fl===1)bd[t+(side?-16:16)]=uC[sp];else bd[t]=uC[sp];
 if(fl===2){const rf=t>f?t+1:t-2,rt=t>f?t-1:t+1;bd[rf]=bd[rt];bd[rt]=0}
 if((pc&7)===6)kS[side>>3]=f;
 cr=uCr[sp];ep=uEp[sp];half=uHf[sp];h1=uH1[sp];h2=uH2[sp];
}
function mkNull(){uM[sp]=0;uCr[sp]=cr;uEp[sp]=ep;uHf[sp]=half;uH1[sp]=h1;uH2[sp]=h2;if(ep>=0){h1^=ze1[ep&7];h2^=ze2[ep&7]}ep=-1;side^=8;h1^=zs1;h2^=zs2;half++;sp++}
function unNull(){sp--;side^=8;cr=uCr[sp];ep=uEp[sp];half=uHf[sp];h1=uH1[sp];h2=uH2[sp]}
function isRep(){for(let i=sp-2,lim=Math.max(0,sp-half);i>=lim;i-=2)if(uH1[i]===h1&&uH2[i]===h2)return true;return false}
function hasPieces(){for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=bd[r*16+c];if(p&&(p&8)===side){const t=p&7;if(t>1&&t<6)return true}}return false}
function gen(ply,caps,ttm){
 const mv=MV[ply],sc=SC[ply];let n=0;
 const us=side,en=us^8,k0=KIL[ply*2],k1=KIL[ply*2+1],hb=(us>>3)*16384;
 const pmv=(fCm&&sp>0)?uM[sp-1]:0,cmv=pmv?CM[(pmv&127)*128+((pmv>>7)&127)]:0;
 const add=(f,t,pr,fl)=>{
  const m=f|(t<<7)|(pr<<14)|(fl<<17),cp=bd[t];let v;
  if(m===ttm)v=1e7;
  else if(cp||fl===1)v=(cp&&!pr&&VALS[cp&7]+50<VALS[bd[f]&7]&&att(t,en)?-1e6:1e6)+(cp?(cp&7)*16-(bd[f]&7):10)+(pr?VALS[pr]:0);
  else if(pr)v=9e5+pr;
  else v=m===k0?8e5:m===k1?7.5e5:m===cmv?7e5:HIST[hb+f*128+t];
  mv[n]=m;sc[n++]=v;
 };
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){
  const f=r*16+c,p=bd[f];if(!p||(p&8)!==us)continue;const ty=p&7;
  if(ty===1){
   const dir=us?16:-16,last=us?7:0,start=us?1:6,t=f+dir;
   if(!bd[t]){
    if((t>>4)===last){add(f,t,5,0);if(!caps){add(f,t,4,0);add(f,t,3,0);add(f,t,2,0)}}
    else if(!caps){add(f,t,0,0);if(r===start&&!bd[t+dir])add(f,t+dir,0,3)}
   }
   for(let dc=-1;dc<=1;dc+=2){const t2=t+dc;if(t2&0x88)continue;const cp=bd[t2];
    if(cp&&(cp&8)===en){if((t2>>4)===last){add(f,t2,5,0);if(!caps){add(f,t2,4,0);add(f,t2,3,0);add(f,t2,2,0)}}else add(f,t2,0,0)}
    else if(t2===ep)add(f,t2,0,1)}
  }else if(ty===2||ty===6){
   const ds=ty===2?NO:KD;
   for(let i=0;i<8;i++){const t=f+ds[i];if(t&0x88)continue;const cp=bd[t];if(!cp){if(!caps)add(f,t,0,0)}else if((cp&8)===en)add(f,t,0,0)}
   if(ty===6&&!caps){
    if(us===0&&f===116){
     if((cr&1)&&!bd[117]&&!bd[118]&&bd[119]===4&&!att(116,8)&&!att(117,8)&&!att(118,8))add(116,118,0,2);
     if((cr&2)&&!bd[115]&&!bd[114]&&!bd[113]&&bd[112]===4&&!att(116,8)&&!att(115,8)&&!att(114,8))add(116,114,0,2);
    }else if(us===8&&f===4){
     if((cr&4)&&!bd[5]&&!bd[6]&&bd[7]===12&&!att(4,0)&&!att(5,0)&&!att(6,0))add(4,6,0,2);
     if((cr&8)&&!bd[3]&&!bd[2]&&!bd[1]&&bd[0]===12&&!att(4,0)&&!att(3,0)&&!att(2,0))add(4,2,0,2);
    }
   }
  }else{
   const ds=ty===3?BD:ty===4?RD:KD,nd=ty===5?8:4;
   for(let i=0;i<nd;i++){const d=ds[i];let t=f+d;while(!(t&0x88)){const cp=bd[t];if(!cp){if(!caps)add(f,t,0,0)}else{if((cp&8)===en)add(f,t,0,0);break}t+=d}}
  }
 }
 return n;
}
const wc=new Int8Array(8),bc=new Int8Array(8),wmax=new Int8Array(8),bmin=new Int8Array(8),pl=new Int8Array(48),rl=new Int8Array(24);
const PHW=[0,0,1,1,2,4,0];
function mobCount(f,ty,us){
 let n=0;
 if(ty===2){for(let i=0;i<8;i++){const t=f+NO[i];if(!(t&0x88)){const p=bd[t];if(!p||(p&8)!==us)n++}}return n}
 const ds=ty===3?BD:ty===4?RD:KD,nd=ty===5?8:4;
 for(let i=0;i<nd;i++){const d=ds[i];let t=f+d;while(!(t&0x88)){const p=bd[t];if(!p)n++;else{if((p&8)!==us)n++;break}t+=d}}
 return n;
}
function shield(k,us){
 const r=k>>4,c=k&7;if(us?r>1:r<6)return 0;
 const dir=us?1:-1;let s=0;
 for(let f=c-1;f<=c+1;f++){if(f<0||f>7)continue;
  const p1=bd[(r+dir)*16+f],p2=bd[(r+2*dir)*16+f];
  if(p1===(P|us)||p2===(P|us))s+=10;else s-=12;
  if(!(us?bc:wc)[f])s-=10;
 }
 return s;
}
function mopUp(wk,bk){const r=bk>>4,c=bk&7;return 6*(Math.abs(r-3.5)+Math.abs(c-3.5))+3*(14-Math.abs((wk>>4)-r)-Math.abs((wk&7)-c))}
function evalPos(){
 const ei=h1&65535;if(EK[ei]===h2)return EV[ei];
 let mg=0,eg=0,np=0,bw=0,bb=0,pn=0,rn=0,hasP=false,ph=0,npw=0,npb=0;
 wc.fill(0);bc.fill(0);wmax.fill(-1);bmin.fill(9);
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){
  const sq=r*16+c,p=bd[sq];if(!p)continue;
  const t=p&7,w=!(p&8),i=w?r*8+c:(7-r)*8+c;
  if(t>1&&t<6){np+=VALS[t];ph+=PHW[t];if(w)npw+=VALS[t];else npb+=VALS[t]}else if(t===1)hasP=true;
  let vm=VALS[t]+PSTA[t][i],ve=vm;
  if(t===6)ve=30-8*(Math.abs(c-3.5)+Math.abs(r-3.5));
  else if(t===1){pl[pn++]=r;pl[pn++]=c;pl[pn++]=w?1:0;ve+=(w?6-r:r-1)*6;if(w){wc[c]++;if(r>wmax[c])wmax[c]=r}else{bc[c]++;if(r<bmin[c])bmin[c]=r}}
  else if(t===3){w?bw++:bb++}
  else if(t===4){rl[rn++]=c;rl[rn++]=w?1:0;if(w?r===1:r===6){vm+=15;ve+=15}}
  if(fMob&&t>=2&&t<=5){const m=mobCount(sq,t,p&8);
   if(t===2){const x=(m-4)*4;vm+=x;ve+=x}else if(t===3){const x=(m-6)*4;vm+=x;ve+=x}else if(t===4){vm+=(m-7)*2;ve+=(m-7)*4}else{vm+=m-13;ve+=(m-13)*2}}
  if(w){mg+=vm;eg+=ve}else{mg-=vm;eg-=ve}
 }
 if(!hasP&&np<=330)return 0;
 if(ph>24)ph=24;
 if(bw>1){mg+=30;eg+=40}if(bb>1){mg-=30;eg-=40}
 for(let i=0;i<pn;i+=3){
  const r=pl[i],c=pl[i+1],w=pl[i+2]===1,own=w?wc:bc;let t=0,pp=0;
  if(own[c]>1)t-=12;
  if(!((c>0?own[c-1]:0)+(c<7?own[c+1]:0)))t-=12;
  let ps=true;
  for(let f=Math.max(0,c-1);f<=Math.min(7,c+1);f++){if(w?bmin[f]<r:wmax[f]>r){ps=false;break}}
  if(ps)pp=PPA[w?6-r:r-1]||0;
  if(w){mg+=t+pp;eg+=t+pp*2}else{mg-=t+pp;eg-=t+pp*2}
 }
 for(let i=0;i<rn;i+=2){const c=rl[i],w=rl[i+1]===1;if(!(w?wc:bc)[c]){const v=(w?bc:wc)[c]?10:20;if(w){mg+=v;eg+=v}else{mg-=v;eg-=v}}}
 if(fSh)mg+=shield(kS[0],0)-shield(kS[1],8);
 let s=((mg*ph+eg*(24-ph))/24)|0;
 if(fMop){
  if(s>150&&npb===0&&!bc.some(x=>x))s+=mopUp(kS[0],kS[1]);
  else if(s<-150&&npw===0&&!wc.some(x=>x))s-=mopUp(kS[1],kS[0]);
 }
 s+=side?-10:10;
 EK[ei]=h2;return EV[ei]=side?-s:s;
}
function qs(a,b,ply){
 if((++nodes&2047)===0&&Date.now()>stopT)aborted=true;
 if(aborted)return 0;
 const qi=h1&MASK;
 if(TK[qi]===h2){let v=TV[qi];if(v>MATE-200)v-=ply;else if(v<-MATE+200)v+=ply;const f=TF[qi];if(f===0||(f===1&&v>=b)||(f===2&&v<=a))return v}
 const st=evalPos();
 if(ply>=MAXP-2||st>=b)return st;
 if(st>a)a=st;
 const n=gen(ply,true,0),mv=MV[ply],sc=SC[ply];
 for(let i=0;i<n;i++){
  let bi=i,bv=sc[i];for(let j=i+1;j<n;j++)if(sc[j]>bv){bv=sc[j];bi=j}
  if(bi!==i){const m0=mv[i];mv[i]=mv[bi];mv[bi]=m0;const s0=sc[i];sc[i]=sc[bi];sc[bi]=s0}
  const m=mv[i],cp=bd[(m>>7)&127];
  if(!((m>>14)&7)&&st+(cp?VALS[cp&7]:100)+200<a)continue;
  if(fSee&&cp&&!((m>>14)&7)&&VALS[cp&7]+100<VALS[bd[m&127]&7]&&att((m>>7)&127,side^8))continue;
  make(m);
  if(att(kS[(side^8)>>3],side)){unmake();continue}
  const s=-qs(-b,-a,ply+1);unmake();
  if(aborted)return 0;
  if(s>=b)return s;
  if(s>a)a=s;
 }
 return a;
}
function srch(d,a,b,ply,nullOk){
 if((++nodes&2047)===0&&Date.now()>stopT)aborted=true;
 if(aborted)return 0;
 const pv=b-a>1,a0=a;
 if(ply>0){
  if(half>=100||isRep())return dscore(ply);
  if(a<-MATE+ply)a=-MATE+ply;if(b>MATE-ply-1)b=MATE-ply-1;if(a>=b)return a;
 }
 const inChk=att(kS[side>>3],side^8);
 if(inChk)d++;
 if(d<=0||ply>=MAXP-2)return qs(a,b,ply);
 const ti=h1&MASK;let ttm=0;
 if(TK[ti]===h2){
  ttm=TM[ti];
  if(TD[ti]>=d&&ply>0){
   let s=TV[ti];if(s>MATE-200)s-=ply;else if(s<-MATE+200)s+=ply;
   const f=TF[ti];if(f===0||(f===1&&s>=b)||(f===2&&s<=a))return s;
  }
 }
 if(fIid&&!ttm&&d>=5&&pv&&!inChk){srch(d-2,a,b,ply,false);if(aborted)return 0;if(TK[ti]===h2)ttm=TM[ti]}
 let st=0;
 if(!inChk){
  st=evalPos();
  if(!pv&&d<=3&&st-120*d>=b&&b<MATE-300)return st;
  if(!pv&&nullOk&&d>=3&&st>=b&&hasPieces()){
   mkNull();const s=-srch(d-3-(d/4|0),-b,-b+1,ply+1,false);unNull();
   if(aborted)return 0;
   if(s>=b)return b<MATE-300?s:b;
  }
 }
 const n=gen(ply,false,ttm),mv=MV[ply],sc=SC[ply],hb=(side>>3)*16384;
 let best=-INF,bm=0,legal=0;const tried=[];
 for(let i=0;i<n;i++){
  let bi=i,bv=sc[i];for(let j=i+1;j<n;j++)if(sc[j]>bv){bv=sc[j];bi=j}
  if(bi!==i){const m0=mv[i];mv[i]=mv[bi];mv[bi]=m0;const s0=sc[i];sc[i]=sc[bi];sc[bi]=s0}
  const m=mv[i],f=m&127,t=(m>>7)&127,quiet=!bd[t]&&((m>>14)&7)===0&&(m>>17)!==1;
  make(m);
  if(att(kS[(side^8)>>3],side)){unmake();continue}
  legal++;
  const gives=att(kS[side>>3],side^8);
  if(legal>1&&!inChk&&!gives&&quiet&&d<=2&&st+130*d<=a&&a>-MATE+300){unmake();continue}
  if(fLmp&&!pv&&legal>(3+d*d)&&!inChk&&!gives&&quiet&&d<=3&&a>-MATE+300){unmake();continue}
  let s;
  if(legal===1)s=-srch(d-1,-b,-a,ply+1,true);
  else{
   let r=0;
   if(d>=3&&legal>3&&quiet&&!inChk&&!gives){r=LMR[d>63?63:d][legal>63?63:legal];if(pv)r--;if(r<0)r=0}
   s=-srch(d-1-r,-a-1,-a,ply+1,true);
   if(s>a&&r)s=-srch(d-1,-a-1,-a,ply+1,true);
   if(s>a&&s<b)s=-srch(d-1,-b,-a,ply+1,true);
  }
  unmake();
  if(aborted)return 0;
  if(s>best){best=s;bm=m;if(ply===0)rootMove=m;
   if(s>a){a=s;if(a>=b){
    if(quiet){if(KIL[ply*2]!==m){KIL[ply*2+1]=KIL[ply*2];KIL[ply*2]=m}const k=hb+f*128+t;HIST[k]=Math.min(HIST[k]+d*d,5e5);for(const q of tried)HIST[q]=Math.max(HIST[q]-d*d,-5e5);if(fCm&&sp>0&&uM[sp-1])CM[(uM[sp-1]&127)*128+((uM[sp-1]>>7)&127)]=m}
    break;}}}
  if(quiet)tried.push(hb+f*128+t);
 }
 if(legal===0)return inChk?-MATE+ply:dscore(ply);
 let sv=best;if(sv>MATE-200)sv+=ply;else if(sv<-MATE+200)sv-=ply;
 TK[ti]=h2;TV[ti]=sv;TD[ti]=d;TF[ti]=best<=a0?2:best>=b?1:0;TM[ti]=bm;
 return best;
}
function playUci(f,t,pr){
 const fi=sqi(f),ti=sqi(t),pp=pr?'  nbrq'.indexOf(pr):0,n=gen(0,false,0),mv=MV[0];
 for(let i=0;i<n;i++){const m=mv[i];if((m&127)===fi&&((m>>7)&127)===ti&&((m>>14)&7)===pp){make(m);if(att(kS[(side^8)>>3],side)){unmake();return false}return true}}
 return false;
}
function setup(fen,moves){setFen(fen);for(const x of moves)if(!playUci(x[0],x[1],x[2])){setFen(fen);return false}return true}
function firstLegal(){return legalMoves()[0]||0}
function think(ms,maxD,hard){
 hard=hard>ms?hard:ms;aborted=false;const t0=Date.now();stopT=t0+hard;nodes=0;KIL.fill(0);for(let i=0;i<HIST.length;i++)HIST[i]>>=1;
 let best=0,bs=0,dep=0,pb=0,ps=0,lastEl=0,st3=0,d0=1;
 const ti=h1&MASK;
 /* продолжаем сохранённый расчёт вместо старта с глубины 1 */
 if(TK[ti]===h2&&TF[ti]===0&&TD[ti]>=6&&Math.abs(TV[ti])<MATE-200&&legalMoves().includes(TM[ti])){
  best=pb=TM[ti];bs=ps=TV[ti];d0=TD[ti]-1;dep=d0-1;st3=2;
  if(ms>=500){hard*=0.5;ms*=0.35;stopT=t0+hard}
 }
 for(let d=d0;d<=maxD;d++){
  let a=-INF,b=INF,s,w=40;if(d>=5){a=bs-35;b=bs+35}
  for(;;){
   rootMove=0;s=srch(d,a,b,0,false);
   if(aborted)break;
   if(s<=a){a=Math.max(-INF,a-w);w*=3;if(a<-3000)a=-INF}
   else if(s>=b){b=Math.min(INF,b+w);w*=3;if(b>3000)b=INF}
   else break;
  }
  if(aborted)break;
  bs=s;best=rootMove;dep=d;
  if(Math.abs(s)>MATE-100)break;
  const el=Date.now()-t0,it=el-lastEl,stable=best===pb&&bs>=ps-25;lastEl=el;
  if(hard>ms){
   if(d>=6){
    if(stable&&st3>=2&&el>=ms*0.5)break;
    if(el>=ms&&stable)break;
    if(el+2.2*it>hard)break;
   }
  }else if(fTm&&d>=6&&stable&&el>ms*0.55)break;
  st3=stable?st3+1:0;pb=best;ps=bs;
 }
 if(!best)best=firstLegal();
 if(!best)return null;
 return{from:sqs(best&127),to:sqs((best>>7)&127),promo:(((best>>14)&7)?'  nbrq'[(best>>14)&7]:''),score:bs,depth:dep,nodes};
}
function legalMoves(){const n=gen(0,false,0),mv=MV[0],out=[];for(let i=0;i<n;i++){const m=mv[i];make(m);if(!att(kS[(side^8)>>3],side))out.push(m);unmake()}return out}
function scoreMoves(list,d){const res=[];for(const m of list){make(m);const s=-srch(d-1,-INF,INF,1,true);unmake();if(aborted)return null;res.push(s)}return res}
function npTotal(){let n=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=bd[r*16+c];if(p){const t=p&7;if(t>1&&t<6)n+=VALS[t]}}return n}
function pick(ms,maxD,opt,hard){
 const t0=Date.now();CT=opt.ct||0;
 try{
  const r=think(Math.round(ms*0.65),maxD,hard?Math.round(hard*0.65):0);
  if(!r||opt.mode==='solid')return r;
  r.base=r.score;const bs=r.score;
  if(Math.abs(bs)>MATE-1000||bs>250)return r;
  aborted=false;stopT=t0+ms;
  const rl=legalMoves();if(rl.length<2)return r;
  const dR=Math.max(4,r.depth-3),sc=scoreMoves(rl,dR);if(!sc)return r;
  let best=-INF;for(const x of sc)if(x>best)best=x;
  const thr=bs<-150?60:30,cands=[];
  for(let i=0;i<rl.length;i++)if(sc[i]>=best-thr)cands.push(i);
  if(cands.length<2)return r;
  cands.sort((x,y)=>sc[y]-sc[x]);cands.length=Math.min(cands.length,6);
  const npNow=npTotal();let bi=cands[0],bv=-INF,bb=0;
  for(const i of cands){
   make(rl[i]);let bonus=0,ok=true;
   if(opt.mode==='tactics'){
    const rr=legalMoves();
    if(rr.length>1){const os=scoreMoves(rr,Math.max(3,dR-2));if(!os)ok=false;else{let ob=-INF;for(const x of os)if(x>ob)ob=x;let bl=0;for(const x of os)if(x<ob-150)bl++;bonus=30*bl/os.length}}
   }else bonus=Math.min(20,Math.max(0,(npNow-npTotal())/10));
   unmake();
   if(!ok)break;
   const v=sc[i]+bonus;if(v>bv){bv=v;bi=i;bb=bonus}
  }
  const m=rl[bi],f=sqs(m&127),t=sqs((m>>7)&127);
  if(f===r.from&&t===r.to)return r;
  return{from:f,to:t,promo:(((m>>14)&7)?'  nbrq'[(m>>14)&7]:''),score:sc[bi],base:bs,depth:r.depth,nodes:r.nodes,trap:opt.mode==='tactics'?Math.round(bb*100/30):undefined};
 }finally{CT=0}
}
const PVAL=[0,100,300,300,500,900,0];
function matBal(){let s=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=bd[r*16+c];if(p){const v=PVAL[p&7];s+=((p&8)===side)?v:-v}}return s}
function matQs(a,b,ply){
 const st=matBal();if(st>=b||ply>10)return st;if(st>a)a=st;
 const n=gen(70+ply,true,0),mv=MV[70+ply];
 for(let i=0;i<n;i++){const m=mv[i];make(m);if(att(kS[(side^8)>>3],side)){unmake();continue}const x=-matQs(-b,-a,ply+1);unmake();if(x>=b)return x;if(x>a)a=x}
 return a;
}
function judge(sfen,hs,uci,ms){
 if(!setup(sfen,hs))return null;
 const rl=legalMoves();if(rl.length<2)return null;
 const ustr=m=>sqs(m&127)+sqs((m>>7)&127)+(((m>>14)&7)?'  nbrq'[(m>>14)&7]:'');
 const pi=rl.findIndex(m=>ustr(m)===uci);if(pi<0)return null;
 const mat0=matBal(),t0=Date.now(),r=think(Math.round(ms*0.5),60);if(!r)return null;
 const bu=r.from+r.to+r.promo;
 aborted=false;stopT=t0+ms+60;
 const sc=scoreMoves(rl,Math.min(6,Math.max(4,r.depth-4)));
 if(!sc)return{best:bu,loss:uci===bu?0:60,great:false,sac:false,score:r.score};
 const cl=x=>Math.max(-3000,Math.min(3000,x));
 let sb=-INF,s2=-INF;
 for(let i=0;i<sc.length;i++){const x=cl(sc[i]);if(x>sb)sb=x;if(i!==pi&&x>s2)s2=x}
 const sv=cl(sc[pi]),loss=uci===bu?0:Math.max(0,sb-sv);
 make(rl[pi]);const v=matQs(-INF,INF,0);unmake();
 return{best:bu,loss,great:uci===bu&&sv-s2>=120&&Math.abs(sv)<500,sac:mat0+v>=250,score:sv};
}
function weak(E){
 aborted=false;stopT=Date.now()+4000;nodes=0;KIL.fill(0);
 const rl=legalMoves();if(!rl.length)return null;
 const dv=1+(E-800)/400,d0=Math.floor(dv),d=Math.min(5,d0+(Math.random()<dv-d0?1:0));
 const sc=scoreMoves(rl,d+1);if(!sc)return null;
 const cl=x=>Math.max(-1500,Math.min(1500,x));
 let best=-INF;for(const x of sc)if(x>best)best=x;
 const T=Math.max(10,400*Math.exp(-(E-800)/800)),w=sc.map(x=>Math.exp((cl(x)-cl(best))/T));
 let tot=0;for(const x of w)tot+=x;let r=Math.random()*tot,k=0;for(;k<w.length-1;k++){r-=w[k];if(r<=0)break}
 const m=rl[k];
 return{from:sqs(m&127),to:sqs((m>>7)&127),promo:(((m>>14)&7)?'  nbrq'[(m>>14)&7]:''),score:sc[k],base:best,depth:d,nodes};
}
function perft(d,ply){
 if(d===0)return 1;const n=gen(ply,false,0),mv=MV[ply];let c=0;
 for(let i=0;i<n;i++){make(mv[i]);if(!att(kS[(side^8)>>3],side))c+=perft(d-1,ply+1);unmake()}
 return c;
}
function clear(){TK.fill(0);KIL.fill(0);HIST.fill(0);CM.fill(0);EK.fill(0)}
return{setup,setFen,think,pick,judge,weak,perft,clear};
})());

/* ---------- РЕЖИМ БЛЕСТЯЩИХ И СЛОЖНЫХ ХОДОВ (Stockfish) ---------- */
(()=>{
if(typeof document==='undefined')return;
const SF_URL='https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js';
const box=document.createElement('label');
box.style.cssText='font-size:14px;color:var(--fg)';
box.innerHTML='Стиль ходов (через Stockfish)<select id="style"><option value="">обычный</option><option value="brilliant">блестящие: жертвы</option><option value="hard">сложные: единственные ходы</option></select>';
const anchor=$('mt').closest('label');anchor.parentNode.insertBefore(box,anchor);
const sel=$('style');
try{sel.value=localStorage.getItem('style')||''}catch(e){}
sel.onchange=()=>{try{localStorage.setItem('style',sel.value)}catch(e){}if(sel.value)start().catch(()=>setMsg('Stockfish не загрузился. Проверь интернет.'))};

let w=null,ready=null,queue=Promise.resolve();
function start(){
 if(ready)return ready;
 ready=new Promise((ok,no)=>{
  const fail=()=>{clearTimeout(t);if(w)w.terminate();w=null;ready=null;no()};
  const t=setTimeout(fail,15000);
  try{
   w=new Worker(URL.createObjectURL(new Blob(['importScripts("'+SF_URL+'")'],{type:'application/javascript'})));
   w.onerror=fail;
   w.onmessage=e=>{if(String(e.data)==='uciok'){clearTimeout(t);w.postMessage('setoption name MultiPV value 6');ok()}};
   w.postMessage('uci');
  }catch(e){fail()}
 });
 return ready;
}
function analyse(fen,ms){
 const job=queue.then(async()=>{
  await start();
  return new Promise((ok,no)=>{
   const lines={};
   const t=setTimeout(()=>{w.terminate();w=null;ready=null;no()},ms+6000);
   w.onmessage=e=>{
    const s=String(e.data);
    const m=s.match(/ depth (\d+) .*multipv (\d+) score (cp|mate) (-?\d+)(?! (?:lower|upper)bound).* pv (.+)/);
    if(m){const v=+m[4];lines[m[2]]={depth:+m[1],score:m[3]==='cp'?v:(v>0?1:-1)*(100000-Math.abs(v)*2),uci:m[5].split(' ')[0]}}
    if(s.startsWith('bestmove')){clearTimeout(t);ok(Object.values(lines).sort((a,b)=>b.score-a.score))}
   };
   w.postMessage('position fen '+fen);
   w.postMessage('go movetime '+ms);
  });
 });
 queue=job.catch(()=>{});
 return job;
}

const V={p:1,n:3,b:3,r:5,q:9,k:0};
const bal=c=>g.board().flat().reduce((s,p)=>p?s+(p.color===c?V[p.type]:-V[p.type]):s,0);
/* материал после лучших взятий с точки зрения того, чей ход */
function captures(a,b,d){
 const st=bal(g.turn());
 if(st>=b||d===0)return st;
 if(st>a)a=st;
 for(const m of g.moves({verbose:true}).filter(x=>x.captured).sort((x,y)=>V[y.captured]-V[x.captured])){
  g.move(m);const s=-captures(-b,-a,d-1);g.undo();
  if(s>=b)return s;
  if(s>a)a=s;
 }
 return a;
}
function describe(c,lines){
 const m=legalByUci(c.uci);if(!m)return null;
 const before=bal(g.turn()),check=g.in_check();
 g.move(m);
 const after=-captures(-100,100,6),fen=g.fen();
 g.undo();
 const others=lines.filter(x=>x.uci!==c.uci),gap=others.length?c.score-others[0].score:0;
 return{...c,m,fen,gap,
  sac:before-after>=2&&c.score>-100&&c.score<700,
  only:gap>=120&&Math.abs(c.score)<600&&!check,
  quiet:!m.captured&&!m.san.includes('+')};
}
function choose(lines,style){
 const best=lines[0].score;
 const good=lines.filter(x=>best-x.score<=35).map(x=>describe(x,lines)).filter(Boolean);
 const sac=good.find(x=>x.sac),only=good.find(x=>x.only);
 if(style==='brilliant'&&sac)return{...sac,cls:'brilliant'};
 if(only)return{...only,cls:'great'};
 if(style==='hard'){
  if(sac)return{...sac,cls:'brilliant'};
  const q=good.find(x=>x.quiet&&best-x.score<=20);
  if(q)return{...q,cls:null};
 }
 return good[0]?{...good[0],cls:null}:null;
}

let pending=null;
const oldThink=thinkAny,oldAfter=afterMove;
thinkAny=async function(ms){
 pending=null;
 if(!sel.value||$('elo').checked)return oldThink(ms);
 try{
  const fen=g.fen(),lines=await analyse(fen,Math.max(1500,Math.min(ms,6000)));
  if(g.fen()!==fen||!lines.length)return oldThink(ms);
  const c=choose(lines,sel.value);
  if(!c)return oldThink(ms);
  stopPonder();WEAK=false;
  if(c.cls)pending={fen:c.fen,cls:c.cls};
  const name=c.cls==='brilliant'?'кандидат в блестящие':c.cls==='great'?'сложный единственный ход':'лучший доступный';
  return{move:c.m,score:c.score,base:c.score,depth:c.depth,nodes:0,src:'Stockfish, '+name};
 }catch(e){return oldThink(ms)}
};
afterMove=function(){
 if(pending&&g.fen()===pending.fen)nextRate=pending.cls;
 pending=null;
 oldAfter();
};
if(sel.value)start().catch(()=>{});
})();
