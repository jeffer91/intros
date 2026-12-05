/* 11 Records 0.7 — spatial choreography, analytic 3D joints, Canvas 2.5D projection.
 * Units are model units, +Y up, +X forward along pitch, +Z transverse. Time is normalized.
 * All contacts are deterministic, so scrubbing/exporting never changes the choreography.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SpatialFootball=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const PI=Math.PI,D=PI/180,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,E=t=>{t=clamp(t);return t*t*(3-2*t)},V=(x=0,y=0,z=0)=>[x,y,z],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),len=a=>Math.hypot(...a),unit=(a,f=[1,0,0])=>len(a)>1e-8?mul(a,1/len(a)):f,lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const yaw=(p,a)=>[p[0]*Math.cos(a)-p[2]*Math.sin(a),p[1],p[0]*Math.sin(a)+p[2]*Math.cos(a)],pitch=(p,a)=>[p[0]*Math.cos(a)+p[1]*Math.sin(a),-p[0]*Math.sin(a)+p[1]*Math.cos(a),p[2]];
function curve(t,keys){t=clamp(t);let i=1;while(i<keys.length-1&&t>keys[i][0])i++;const a=keys[i-1],b=keys[i],f=E((t-a[0])/(b[0]-a[0]));return Array.isArray(a[1])?lerp(a[1],b[1],f):mix(a[1],b[1],f);}
function ik(root,target,l1,l2,pole){const d0=sub(target,root),u=unit(d0,[0,-1,0]),d=clamp(len(d0),Math.abs(l1-l2)+.01,l1+l2-.01),along=(l1*l1-l2*l2+d*d)/(2*d);let v=sub(pole,mul(u,dot(pole,u)));if(len(v)<.001)v=sub([0,0,1],mul(u,u[2]));v=unit(v,[1,0,0]);return {joint:add(root,add(mul(u,along),mul(v,Math.sqrt(Math.max(0,l1*l1-along*along))))),end:add(root,mul(u,d))};}
const FIELD=Object.freeze({unitsPerMeter:120,length:12600,width:8160,goalX:600,goalWidth:878.4,goalHeight:292.8,goalDepth:240,postRadius:6,ballRadius:13.5,penaltyArea:1980,goalArea:660,penaltyMark:1320,centerRadius:1098,lineWidth:12});
const goalAction=(role,action)=>role==='keeper'&&['save','dive','block','parry'].includes(action)||['shoot','header','bicycle','volley'].includes(action);
function fieldLayout(role,action){const nearGoal=goalAction(role,action),xMax=nearGoal?FIELD.goalX:FIELD.length/2,zMin=nearGoal?-FIELD.width/2:-1000;return {xMin:xMax-FIELD.length,xMax,zMin,zMax:zMin+FIELD.width,cx:xMax-FIELD.length/2,cz:zMin+FIELD.width/2,nearGoal};}
const actions={player:['run','dribble','feint','takeon','stepover','shoot','pass','volley','bicycle','header','training','celebrate','jump'],keeper:['save','dive','block','parry','jump'],defender:['mark','block','slide','jump'],referee:['walk','card','whistle'],coach:['walk','signal','celebrate']};
const phaseNames={
 run:['Apoyo','Impulso','Vuelo','Apoyo contrario'],dribble:['Carrera','Toque','Rodadura','Toque contrario'],feint:['Aproximación','Amague','Recorte','Aceleración'],takeon:['Aproximación','Engaño','Superación','Salida'],stepover:['Aproximación','Pie rodea el balón','Apoyo exterior','Salida'],shoot:['Aproximación','Pie de apoyo','Armado','Impacto','Seguimiento'],pass:['Aproximación','Orientación','Toque interior','Seguimiento'],volley:['Ajuste','Preparación','Golpeo en el aire','Recuperación'],bicycle:['Preparación','Salto','Tijera','Impacto','Caída'],header:['Preparación','Impulso','Arqueo','Contacto','Caída'],training:['Conducción','Giro','Conducción','Giro'],celebrate:['Preparación','Brazos arriba','Celebración','Recuperación'],jump:['Flexión','Impulso','Vuelo','Aterrizaje'],save:['Preparación','Impulso','Alcance','Captura','Caída'],dive:['Preparación','Impulso lateral','Estirada','Captura','Caída'],block:['Preparación','Extensión','Bloqueo','Recogida'],parry:['Preparación','Impulso','Contacto','Desvío','Caída'],mark:['Apoyo','Paso lateral','Apoyo contrario'],slide:['Carrera','Descenso','Deslizamiento','Despeje','Recuperación'],walk:['Apoyo','Paso','Apoyo contrario'],card:['Preparación','Elevación','Tarjeta','Descenso'],whistle:['Preparación','Mano a boca','Silbato','Descenso'],signal:['Preparación','Señalar','Mantener','Descenso']};
function pathFor(action,span){return t=>{
 const x=mix(-span,span,t);
 if(action==='training')return [x,0,26*Math.sin(t*PI*6)];
 if(action==='feint'||action==='takeon'||action==='stepover')return curve(t,[[0,[-span,0,0]],[.32,[-span*.26,0,-8]],[.46,[-span*.14,0,-35]],[.60,[span*.06,0,34]],[.76,[span*.42,0,47]],[1,[span,0,18]]]);
 if(['shoot','pass','volley'].includes(action))return [curve(t,[[0,-span],[.36,-span*.22],[.46,-span*.12],[.70,-span*.10],[1,span*.15]]),0,0];
 if(action==='slide')return [curve(t,[[0,-span*.66],[.25,-span*.33],[.46,0],[.74,span*.45],[1,span*.50]]),0,0];
 if(action==='mark')return [0,0,28*Math.sin(t*PI*4)];
 if(action==='walk')return [x*.54,0,0];
 if(['run','dribble'].includes(action))return [x,0,0];
 return [0,0,0];};}
function gait(t,path,steps,side,walking=false){
 const cyc=t*steps/2+(side===1?0:.5),n=Math.floor(cyc),f=cyc-n,stance=walking?.61:.50;
 const time=(n-(side===1?0:.5))*2/steps,period=2/steps;
 const anchor=k=>{const at=time+k*period;const base=path(clamp(at)),future=path(clamp(at+period*.40)),dir=unit(sub(future,base),[1,0,0]),lat=[-dir[2],0,dir[0]];return add(add(base,mul(dir,Math.min(26,len(sub(future,base))*.52))),mul(lat,side*12));};
 const a=anchor(0),b=anchor(1);let foot=add(a,[0,9,0]),fp=0;
 if(f>=stance){const u=(f-stance)/(1-stance);foot=add(lerp(a,b,E(u)),[0,9+Math.sin(PI*u)*(walking?15:34),0]);fp=-.38*Math.sin(PI*u);}
 else fp=.22*Math.sin(PI*f/stance);
 return {foot,fp,stance:f<stance};}
function actor(action,role,t,span,opts={}){
 t=clamp(t);const path=opts.path||pathFor(action,span),base=path(t),loc=['run','dribble','training','walk','mark'].includes(action),cut=['feint','takeon','stepover'].includes(action),steps=opts.steps||6,cyc=t*steps*PI;
 let root=add(base,[0,91,0]),heading=opts.heading||0,lean=7*D,roll=0,twist=0,look=0,headPitch=0,grip=.35;
 let ankles=[[-13,9,12],[12,9,-12]].map(p=>add(base,yaw(p,heading))),feet=[0,0],hands=[[-9,-36,24],[9,-36,-24]],pol=[[-1,-.3,.45],[-1,-.3,-.45]],support=[true,true];
 if(loc){
 const d=sub(path(clamp(t+.006)),path(clamp(t-.006)));if(len(d)>1e-6)heading=Math.atan2(d[2],d[0]);if(action==='mark')heading=opts.heading||0;
 const walking=action==='walk'||action==='mark';root[1]=(walking?94:91)+(walking?1.4:2.8)*Math.cos(2*cyc);lean=(walking?5:13)*D;roll=3*D*Math.sin(cyc);twist=10*D*Math.sin(cyc);look=action==='dribble'||action==='training'?8*D*(.5+.5*Math.cos(cyc)):0;
 for(let i=0;i<2;i++){const g=gait(t,path,steps,i===0?1:-1,walking);ankles[i]=g.foot;feet[i]=g.fp;support[i]=g.stance;const sw=Math.sin(cyc+(i===0?0:PI));hands[i]=[24*sw,-38+8*Math.abs(sw),i===0?25:-25];}
 }else if(cut){
 const f=curve(t,[[0,0],[.32,-.20],[.46,-.75],[.60,.65],[.78,.20],[1,0]]);heading=f;lean=curve(t,[[0,13],[.32,8],[.46,-5],[.60,25],[1,13]])*D;roll=curve(t,[[0,0],[.36,-18],[.48,-21],[.62,21],[.82,4],[1,0]])*D;twist=-f*.35;root[1]=curve(t,[[0,92],[.34,91],[.49,89],[.63,91],[1,93]]);
 const g0=gait(t,path,6,1),g1=gait(t,path,6,-1);ankles=[g0.foot,g1.foot];feet=[g0.fp,g1.fp];support=[g0.stance,g1.stance];
 if(t>=.34&&t<=.66){const u=E((t-.34)/.32),plant=add(path(.43),[-8,9,-17]);ankles[1]=plant;support[1]=true;const sweep=action==='stepover'?[-5+37*Math.sin(PI*u),9+31*Math.sin(PI*u),-25+54*u]:[mix(-14,32,u),9+9*Math.sin(PI*u),mix(-20,29,u)];ankles[0]=add(base,yaw(sweep,heading));support[0]=false;feet[0]=-.2*Math.sin(PI*u);}
 hands=[[22,-30,35],[-15,-26,-35]];look=10*D;
  }else if(action==='relay'){
 // A stationary, balanced reception and pass, with explicit timing for each player.
 const receive=opts.receive??-1,kick=opts.kick??-1,turn=opts.turn??receive+.08;
 const pulse=(at,w)=>at<0?0:Math.max(0,1-Math.abs(t-at)/w);
 const rec=pulse(receive,.12),strike=pulse(kick,.105),pre=pulse(kick-.075,.065),follow=pulse(kick+.055,.075);
 heading=opts.inHeading===undefined?heading:mix(opts.inHeading,opts.outHeading,E((t-turn+.055)/.11));
 root[1]=94-5*rec-3*strike;lean=(5+6*rec+12*strike-7*pre)*D;twist=(12*strike-15*pre)*D;roll=-5*strike*D;
 ankles=[add(base,yaw([12+28*strike+17*rec-33*pre+15*follow,9+10*pre+7*follow,14],heading)),add(base,yaw([-9,9,-14],heading))];feet=[.1*strike,0];support=[!strike&&!pre&&!follow,true];hands=[[12+10*rec,-29,28],[-12-13*strike,-31,-31]];look=8*D;
 }else if(['shoot','pass','volley'].includes(action)){
 root[1]=curve(t,[[0,92],[.39,94],[.55,91],[.72,92],[1,94]]);lean=curve(t,[[0,15],[.40,3],[.49,-10],[.57,8],[.76,25],[1,7]])*D;twist=curve(t,[[0,0],[.42,-25],[.57,18],[.8,6],[1,0]])*D;
 if(t<.36){for(let i=0;i<2;i++){const g=gait(t,path,6,i===0?1:-1);ankles[i]=g.foot;feet[i]=g.fp;support[i]=g.stance;}}
 else{const plant=add(path(.45),[4,9,-17]);ankles[1]=t<.77?plant:add(base,[-8,9,-12]);support[1]=true;ankles[0]=add(base,curve(t,[[.36,[5,9,13]],[.46,[-46,35,16]],[.55,[41,12,13]],[.67,[64,40,9]],[.82,[24,27,13]],[1,[13,9,12]]]));feet[0]=curve(t,[[.36,0],[.46,-.58],[.55,.10],[.67,-.38],[1,0]]);support[0]=false;}
 if(action==='pass'&&t>=.36){ankles[0]=add(base,curve(t,[[.36,[5,9,13]],[.46,[-25,20,18]],[.55,[37,10,14]],[.67,[45,17,10]],[1,[13,9,12]]]));feet[0]=.03;twist*=.5;lean*=.65;}if(action==='volley'&&t>=.36){ankles[0]=add(base,curve(t,[[.36,[5,9,13]],[.46,[-33,37,18]],[.55,[64,49,13]],[.67,[72,52,9]],[.82,[24,26,13]],[1,[13,9,12]]]));feet[0]=-.12;lean-=8*D;}hands=[[-26,-18,33],[26,-23,-35]];look=12*D;
 }else if(action==='slide'){
 root[1]=curve(t,[[0,94],[.20,88],[.36,40],[.47,20],[.72,20],[.87,42],[1,89]]);lean=curve(t,[[0,13],[.24,0],[.45,-63],[.72,-65],[1,5]])*D;roll=-8*D;twist=10*D;ankles=[add(base,yaw(curve(t,[[0,[25,9,12]],[.30,[48,10,12]],[.46,[96,9,12]],[.73,[96,9,12]],[1,[15,9,12]]]),heading)),add(base,yaw(curve(t,[[0,[-20,9,-12]],[.30,[-15,9,-16]],[.46,[29,9,-29]],[.73,[25,9,-30]],[1,[-12,9,-12]]]),heading))];support=[true,true];hands=[[-28,-42,31],[-18,-22,-37]];feet=[.02,-.25];
 }else if(['jump','header','bicycle'].includes(action)){
 const bike=action==='bicycle',header=action==='header';root[1]=curve(t,bike?[[0,94],[.19,78],[.39,140],[.55,157],[.75,82],[.87,30],[1,89]]:[[0,94],[.19,74],[.37,116],[.53,147],[.68,119],[.85,80],[1,94]]);lean=curve(t,bike?[[0,6],[.2,0],[.39,-65],[.55,-108],[.75,-83],[.87,-65],[1,0]]:header?[[0,0],[.35,-20],[.47,-28],[.55,22],[.68,18],[1,0]]:[[0,0],[.2,14],[.45,0],[.8,17],[1,0]])*D;
 for(let i=0;i<2;i++){const s=i===0?1:-1;let p=bike?curve(t,[[0,[s*12,-84,s*13]],[.2,[s*20,-65,s*13]],[.39,[s*35,-52,s*14]],[.55,[i===0?82:-40,i===0?-15:-68,s*14]],[.75,[s*32,-44,s*15]],[.87,[s*30,-10,s*15]],[1,[s*12,-80,s*13]]]):curve(t,[[0,[s*14,-85,s*13]],[.19,[s*20,-65,s*13]],[.48,[s*28,-67,s*13]],[.68,[s*18,-78,s*13]],[.85,[s*16,-70,s*13]],[1,[s*14,-85,s*13]]]);if(bike)p=pitch(p,lean);ankles[i]=add(root,yaw(p,heading));ankles[i][1]=Math.max(9,ankles[i][1]);support[i]=ankles[i][1]<9.1;feet[i]=bike?lean*.7:-.25;}
 hands=[[16,-14,38],[-17,-14,-38]];if(bike)hands=[[-18,-35,36],[-25,-22,-34]];headPitch=header?curve(t,[[0,0],[.44,-14],[.55,18],[1,0]])*D:0;
  }else if(role==='keeper'&&action==='bike-keeper'){
 const react=curve(t,[[0,0],[.645,0],[.675,.18],[.735,.68],[.79,1],[.88,.92],[1,.35]]);
 const ready=curve(t,[[0,0],[.14,.18],[.45,.75],[.62,1],[.67,.5],[1,0]]);
 heading=PI;root[1]=curve(t,[[0,88],[.50,84],[.65,76],[.70,94],[.75,91],[.81,42],[.89,38],[1,78]]);
 lean=10*D;roll=62*D*react;twist=-9*D*react;grip=.12;
 for(let i=0;i<2;i++){const sign=i===0?1:-1;ankles[i]=add(base,yaw([sign*11,9+(i===1?20:10)*react,sign*28-32*react],heading));support[i]=react<.1;feet[i]=-.18*react;}
 hands=[[18+16*react,-24+26*react,31+34*react],[18+10*react,-24+18*react,-31+40*react]];pol=[[-.2,-1,.3],[-.2,-1,-.3]];look=-ready*8*D;
 }else if(role==='keeper'&&['save','dive','block','parry'].includes(action)){
 const block=action==='block',dive=!block,reach=curve(t,[[0,0],[.24,0],[.49,1],[.70,.86],[1,.12]]);base[0]+=span*.25*reach;base[2]+=dive?38*reach:0;root=add(base,[0,block?curve(t,[[0,83],[.25,76],[.5,92],[1,84]]):curve(t,[[0,84],[.23,72],[.48,119],[.68,67],[.83,31],[1,82]]),0]);lean=(dive?curve(t,[[0,14],[.23,7],[.49,63],[.68,66],[.83,55],[1,10]]):12)*D;roll=dive?18*D*reach:0;heading=(opts.heading||0)-.25;grip=curve(t,[[0,.15],[.48,.05],[.60,.85],[1,.65]]);
 for(let i=0;i<2;i++){const s=i===0?1:-1;const p=dive?pitch([s*25,-82,s*16],lean*.78):[s*21,9-root[1],s*17];ankles[i]=add(root,yaw(p,heading));ankles[i][1]=Math.max(9,ankles[i][1]);support[i]=ankles[i][1]<9.1;}
 hands=[[48*reach+12,18*reach-26,16],[48*reach+12,18*reach-26,-16]];pol=[[-.2,-1,.3],[-.2,-1,-.3]];look=-8*D;
 }else{
 lean=4*D;root[1]=94;
 const u=curve(t,[[0,0],[.26,1],[.72,1],[1,0]]);
 if(action==='celebrate'){hands=[[10,mix(-40,59,u),34],[-10,mix(-40,58,u),-34]];root[1]+=8*Math.sin(PI*t);grip=.9;}
 if(action==='card'){hands=[[10,mix(-42,65,u),24],[-14,-40,-24]];grip=.85;}
 if(action==='whistle'){hands=[[mix(-8,20,u),mix(-40,22,u),mix(24,5,u)],[-10,-40,-24]];grip=.7;}
 if(action==='signal'){hands=[[mix(-9,62,u),mix(-36,0,u),24],[-12,-40,-24]];grip=.3;}
 if(action==='block'){root[1]=83;hands=[[23,-10,42],[23,-10,-42]];lean=14*D;}
 }
 const fwd=yaw([1,0,0],heading),trunk=yaw([Math.sin(lean),Math.cos(lean)*Math.cos(roll),Math.sin(roll)],heading),spine=unit(trunk),across=yaw([0,0,1],heading+twist);
 const pelvis=root,chest=add(root,mul(spine,66)),neck=add(chest,mul(spine,12)),head=add(neck,yaw([Math.sin(lean*.45+headPitch)*21,Math.cos(lean*.45+headPitch)*21,0],heading));
 const nodes={root:base,pelvis,lumbar1:add(root,mul(spine,16)),lumbar2:add(root,mul(spine,33)),thorax:add(root,mul(spine,50)),chest,neck,head,jaw:add(head,yaw([10,-12,0],heading))},legs=[],arms=[];
 for(let i=0;i<2;i++){const s=i===0?1:-1,k=i===0?'R':'L',hip=add(pelvis,yaw([0,0,s*12],heading)),l=ik(hip,ankles[i],52,51,action==='slide'?[0,1,s*.2]:fwd);const footVec=yaw([20*Math.cos(feet[i]),-20*Math.sin(feet[i])-5,0],heading),toe=add(l.end,footVec),foot=lerp(l.end,toe,.65);legs.push({hip,knee:l.joint,ankle:l.end,toe});Object.assign(nodes,{[k+'Hip']:hip,[k+'Knee']:l.joint,[k+'Ankle']:l.end,[k+'Foot']:foot,[k+'Toe']:toe,[k+'ThighTwist']:lerp(hip,l.joint,.5)});
 const clavicle=add(chest,mul(across,s*9)),shoulder=add(chest,mul(across,s*22)),target=add(chest,yaw(hands[i],heading+twist));const a=ik(shoulder,target,34,32,yaw(pol[i],heading));const hand=add(a.end,mul(unit(sub(a.end,a.joint)),7));arms.push({shoulder,elbow:a.joint,wrist:a.end,hand});Object.assign(nodes,{[k+'Clavicle']:clavicle,[k+'Shoulder']:shoulder,[k+'Elbow']:a.joint,[k+'Forearm']:lerp(a.joint,a.end,.5),[k+'Wrist']:a.end,[k+'Palm']:hand,[k+'ArmTwist']:lerp(shoulder,a.joint,.5)});
 const forward=unit(sub(hand,a.end)),lat=unit(yaw([0,0,1],heading));for(let f=0;f<5;f++){let last=add(hand,mul(lat,(f-2)*2.1));for(let j=0;j<3;j++){last=add(last,add(mul(forward,3.3*(1-grip*.45)),[0,-grip*1.8,0]));nodes[k+'Finger'+f+'_'+j]=last;}}
 }
 return {role,action,t,root,pelvis,chest,neck,head,legs,arms,nodes,heading,lean,headPitch,look,support,grip};
}
function project(p){return [p[0]+p[2]*.52,-p[1]+p[2]*.28];}
function renderActor(a,sc,ground){const root=project(a.pelvis),g=project([a.pelvis[0],0,a.pelvis[2]]),face=Math.cos(a.heading)>=0?1:-1;const rel=p=>{const v=project(p);return [(v[0]-root[0])*face,v[1]-root[1]];};const parts=(p)=>Object.fromEntries(Object.entries(p).map(([k,v])=>[k,rel(v)]));const order=a.legs[0].hip[2]>=a.legs[1].hip[2]?[0,1]:[1,0];return {x:root[0]*sc,y:ground+root[1]*sc,shadowX:g[0]*sc,shadowY:ground+g[1]*sc,scale:sc,facing:face,role:a.role,action:a.action,q:a.t,rotation:0,height:Math.max(0,(a.pelvis[1]-94)*sc),depth:a.pelvis[2],pose:{pelvis:[0,0],chest:rel(a.chest),neck:rel(a.neck),head:rel(a.head),nearLeg:parts(a.legs[order[0]]),farLeg:parts(a.legs[order[1]]),nearArm:parts(a.arms[order[0]]),farArm:parts(a.arms[order[1]]),floor:0,lean:a.lean/D,headTilt:a.headPitch/D},world:a};}
const footContact=(a,i)=>{const toe=a.legs[i].toe,d=yaw([1,0,0],a.heading);return [toe[0]+d[0]*10,13.5,toe[2]+d[2]*10];};
const handContact=a=>lerp(a.arms[0].hand,a.arms[1].hand,.5);
function flight(a,b,t,lift=0){const p=lerp(a,b,clamp(t));p[1]+=4*clamp(t)*(1-clamp(t))*lift;return p;}
function scene(s,t,X,ground){
 t=clamp(t);const role=s.actor,action=s.action,sc=Math.min(1.47,X/250),span=Math.min(205,X*.60/sc),radius=13.5*sc;
 let a=actor(action,role,t,span),b=null,ball=null,cones=[],event=null,impact=null;const at=(q)=>actor(action,role,q,span);
 if(['run','dribble','training'].includes(action)&&role==='player'){
 const N=6,idx=Math.min(N-1,Math.floor(t*N)),u=t*N-idx,contact=k=>footContact(at(k/N),k%2);const p=contact(idx),n=contact(idx+1);ball=lerp(p,n,1-(1-u)**2);event='roll';if(action==='training')for(let j=0;j<4;j++)cones.push({world:[mix(-span*.65,span*.72,j/3),0,0]});
 }else if(['feint','takeon','stepover'].includes(action)){
 const hit=.60,contact=footContact(at(hit),0),start=footContact(at(0),0),pre=footContact(at(.34),0),end=footContact(at(1),1);if(t<.34)ball=lerp(start,pre,E(t/.34));else if(t<hit)ball=lerp(pre,contact,E((t-.34)/(hit-.34)));else ball=lerp(contact,end,1-(1-(t-hit)/(1-hit))**2);if(t>.76){const front=yaw([38,0,5],a.heading),target=[a.pelvis[0]+front[0],FIELD.ballRadius,a.pelvis[2]+front[2]];ball=lerp(ball,target,E((t-.76)/.18));}impact={t:hit,point:contact,part:'foot'};event=t>=hit?'cut':'feint';
 if(action==='takeon'||s.opponent==='defender'||s.opponent==='player'){const reaction=q=>curve(q,[[0,[span*.10,0,9]],[.40,[span*.06,0,-12]],[.60,[span*.10,0,-42]],[1,[span*.28,0,-47]]]);b=actor('mark',s.opponent==='player'?'player':'defender',t,span,{path:reaction,heading:PI,steps:4});}
 }else if(['shoot','pass','volley','bicycle','header'].includes(action)){
 const hit=action==='bicycle'?.55:.55,h=at(hit);let p=action==='header'?add(h.head,yaw([19,9,0],h.heading)):['bicycle','volley'].includes(action)?add(h.legs[0].toe,[9,0,0]):footContact(h,0);if(['shoot','pass'].includes(action))p[1]=13.5;
 if(t<hit)ball=['shoot','pass'].includes(action)?p.slice():flight([p[0]-span*.7,action==='header'?92:52,p[2]-8],p,t/hit,60);else ball=flight(p,[span*1.45,13.5,p[2]+(action==='header'?15:0)],(t-hit)/(1-hit),action==='shoot'?64:40);impact={t:hit,point:p,part:action==='header'?'head':'foot'};event=t>=hit?'strike':'approach';
 if(action==='shoot'&&s.opponent==='keeper')b=actor('save','keeper',E((t-.47)/.53),span,{path:()=>[FIELD.goalX-120,0,-30],heading:PI});
 }else if(role==='keeper'&&['save','dive','block','parry'].includes(action)){
 const hit=.49,p=handContact(at(hit));ball=t<hit?flight([span*1.3,75,0],p,t/hit,18):action==='parry'?flight(p,[span*1.42,36,-28],(t-hit)/(1-hit),55):handContact(a);impact={t:hit,point:p,part:'gloves'};event=t>=hit?(action==='parry'?'parry':'catch'):'incoming';
 }else if(action==='slide'){
 const hit=.47,p=footContact(at(hit),0);ball=t<hit?p.slice():flight(p,[span*1.40,13.5,42],1-(1-(t-hit)/(1-hit))**2,20);impact={t:hit,point:p,part:'foot'};event=t>=hit?'clear':'slide';
 }else if(action==='jump'&&role==='player')ball=[span*.35,13.5,0];
 // Duel: the defender slides at the ball, not at the attacker. Attacker travels in a different transverse lane.
 if(s.interaction==='slide'&&role==='player'){
 const hit=.47,defPath=q=>{const p=pathFor('slide',span)(q);return [-p[0]+span*.35,0,-20];};
 b=actor('slide','defender',t,span,{path:defPath,heading:PI});const bh=actor('slide','defender',hit,span,{path:defPath,heading:PI}),p=footContact(bh,0);
 const attackerPath=q=>curve(q,[[0,[-span,0,18]],[.37,[p[0]-49,0,15]],[.53,[p[0]-10,0,53]],[1,[span,0,47]]]);
 a=actor('run','player',t,span,{path:attackerPath});if(t>.33&&t<.69){const lift=36*Math.sin(PI*(t-.33)/.36);// Preserve all original limb offsets while raising body.
 const shiftAll=vec=>add(vec,[0,lift,0]);a.pelvis=shiftAll(a.pelvis);a.chest=shiftAll(a.chest);a.neck=shiftAll(a.neck);a.head=shiftAll(a.head);a.legs=a.legs.map(l=>Object.fromEntries(Object.entries(l).map(([k,v])=>[k,shiftAll(v)])));a.arms=a.arms.map(l=>Object.fromEntries(Object.entries(l).map(([k,v])=>[k,shiftAll(v)])));a.nodes=Object.fromEntries(Object.entries(a.nodes).map(([k,v])=>[k,k==='root'?v:shiftAll(v)]));}
 ball=t<hit?lerp([p[0]-span*.35,13.5,p[2]+12],p,E(t/hit)):flight(p,[p[0]-span*.95,13.5,p[2]-28],(t-hit)/(1-hit),24);impact={t:hit,point:p,part:'defender foot'};event=t>=hit?'clear':'slide';
 }else if(s.interaction==='air'&&role==='player'){a=actor('header','player',t,span,{path:()=>[-24,0,20]});b=actor('jump','defender',t,span,{path:()=>[52,0,-22],heading:PI});const h=actor('header','player',.55,span,{path:()=>[-24,0,20]}),p=add(h.head,[17,9,0]);ball=t<.55?flight([-span*.8,90,20],p,t/.55,60):flight(p,[span,13.5,20],(t-.55)/.45,35);impact={t:.55,point:p,part:'head'};}
 const rp=p=>{const v=project(p);return [v[0]*sc,ground+v[1]*sc];};
 return {a:renderActor(a,sc,ground),b:b?renderActor(b,sc,ground):null,ball:ball?rp(ball):null,ballWorld:ball,ballShadow:ball?rp([ball[0],0,ball[2]]):null,radius,angle:ball?ball[0]/13.5+ball[2]/30:0,cones:cones.map(c=>{const p=rp(c.world);return{x:p[0],y:p[1]}}),floor:ground,event,impact,phase:phaseNames[action]||[],scale:sc};
}
function passSequence(s,t,X,ground){
 t=clamp(t);const sc=Math.min(1.47,X/250),radius=FIELD.ballRadius*sc,wall=s.sequence==='wall';
 const spots=[[-245,0,-90],[0,0,75],[265,0,-75]],angle=(a,b)=>Math.atan2(b[2]-a[2],b[0]-a[0]),ab=angle(spots[0],spots[1]),bc=angle(spots[1],wall?spots[0]:spots[2]),ba=angle(spots[1],spots[0]),cb=angle(spots[2],spots[1]);
 const times={kick1:.22,receive1:.41,kick2:.63,receive2:.84};
 const actorAt=(i,q)=>{const opts=i===0?{kick:times.kick1,receive:wall?times.receive2:-1,heading:ab}:i===1?{receive:times.receive1,kick:times.kick2,inHeading:ba,outHeading:bc,turn:.50}: {receive:times.receive2,heading:cb};return actor('relay','player',q,205,{...opts,path:()=>spots[i].slice()});};
 const actors=[actorAt(0,t),actorAt(1,t),...(wall?[]:[actorAt(2,t)])],receiver=wall?0:2,foot=(i,q)=>footContact(actorAt(i,q),0),p1=foot(0,times.kick1),p2=foot(1,times.receive1),p3=foot(1,times.kick2),p4=foot(receiver,times.receive2);
 const roll=(p,q,u)=>lerp(p,q,1-(1-clamp(u))**1.35);
 let ball,focus=0,event='control',owner=0;
 if(t<times.kick1)ball=foot(0,t);
 else if(t<times.receive1){ball=roll(p1,p2,(t-times.kick1)/(times.receive1-times.kick1));focus=1;owner=null;event='pass-flight';}
 else if(t<times.kick2){ball=foot(1,t);focus=1;owner=1;event='receive';}
 else if(t<times.receive2){ball=roll(p3,p4,(t-times.kick2)/(times.receive2-times.kick2));focus=receiver;owner=null;event='pass-flight';}
 else{ball=foot(receiver,t);focus=receiver;owner=receiver;event='receive';}
 const projected=actors.map(a=>renderActor(a,sc,ground));const rp=p=>{const v=project(p);return [v[0]*sc,ground+v[1]*sc];};
 return {a:projected[0],b:projected[1],c:projected[2]||null,actors:projected,ball:rp(ball),ballWorld:ball,ballShadow:rp([ball[0],0,ball[2]]),radius,angle:ball[0]/FIELD.ballRadius,cones:[],floor:ground,event,impact:null,phase:['Control inicial','Primer pase','Recepción y giro','Segundo pase','Control final'],scale:sc,focus,owner,sequence:wall?'wall':'relay',contacts:[{t:times.kick1,actor:0,point:p1},{t:times.receive1,actor:1,point:p2},{t:times.kick2,actor:1,point:p3},{t:times.receive2,actor:receiver,point:p4}]};
}

// Dedicated bicycle-kick choreography. +X points to goal; the striker faces -X.
// Angles are anatomical sagittal angles, not independent IK knee poles.
const BIKE=Object.freeze({cross:.14,prepare:.34,jump:.48,hit:.62,goal:.735,land:.79,corner:[FIELD.goalX-18,FIELD.ballRadius,FIELD.width/2-18],strikerX:FIELD.goalX-1080});
function bicycleActor(t){
 t=clamp(t);const D=PI/180,heading=PI;
 const K=(values)=>curve(t,values),root=[BIKE.strikerX+K([[0,-18],[.28,-18],[.34,-10],[.38,-12],[.44,-12],[.48,0],[.62,53],[.79,121],[1,125]]),K([[0,109],[.38,109],[.44,101],[.48,109],[.50,124],[.56,161],[.62,169],[.69,120],[.79,41],[.87,40],[1,57]]),0];
 const lean=K([[0,0],[.32,1],[.41,8],[.44,10],[.48,-12],[.51,-32],[.56,-62],[.62,-86],[.69,-98],[.74,-104],[.79,-93],[.87,-69],[1,-40]])*D;
 const local=p=>yaw(p,heading),spine=local([Math.sin(lean),Math.cos(lean),0]),front=local([Math.cos(lean),-Math.sin(lean),0]),side=local([0,0,1]);
 const pelvis=root,chest=add(root,mul(spine,66)),neck=add(chest,mul(spine,12)),head=add(neck,mul(spine,21)),nodes={root:[root[0],0,0],pelvis,lumbar1:add(root,mul(spine,16)),lumbar2:add(root,mul(spine,33)),thorax:add(root,mul(spine,50)),chest,neck,head,jaw:add(head,add(mul(front,10),mul(spine,-12)))};
 const legs=[],arms=[],flexions=[],support=[];
 const thighs=[
 [[0,8],[.28,8],[.34,15],[.38,8],[.44,27],[.48,8],[.50,13],[.53,32],[.55,72],[.58,120],[.62,195],[.67,220],[.73,145],[.79,120],[.87,105],[1,85]],
 [[0,8],[.30,8],[.34,13],[.38,8],[.44,27],[.48,60],[.50,106],[.55,135],[.58,100],[.62,40],[.67,15],[.73,80],[.79,108],[.87,100],[1,95]]];
 const bends=[
 [[0,16],[.34,23],[.38,16],[.44,54],[.48,12],[.50,26],[.53,61],[.55,98],[.58,72],[.62,9],[.67,30],[.73,85],[.79,90],[.87,75],[1,80]],
 [[0,16],[.34,20],[.38,16],[.44,54],[.48,62],[.50,78],[.55,84],[.58,75],[.62,63],[.67,43],[.73,75],[.79,96],[.87,80],[1,90]]];
 for(let i=0;i<2;i++){const k=i?'L':'R',sign=i?-1:1,hip=add(root,mul(side,sign*12)),angle=K(thighs[i])*D,bend=clamp(K(bends[i]),5,120)*D;
 // Knee bends only backward relative to its own thigh; no sign flip near inversion.
 const dir=a=>local([Math.sin(a),-Math.cos(a),0]),knee=add(hip,mul(dir(angle),52)),ankle=add(knee,mul(dir(angle-bend),51)),toe=add(ankle,lerp(local([20,-4,0]),mul(dir(angle-bend+PI/2),20),E((t-.46)/.07)));
 legs.push({hip,knee,ankle,toe});flexions.push(bend/D);support.push(false);
 Object.assign(nodes,{[k+'Hip']:hip,[k+'Knee']:knee,[k+'Ankle']:ankle,[k+'Foot']:lerp(ankle,toe,.65),[k+'Toe']:toe,[k+'ThighTwist']:lerp(hip,knee,.5)});
 const clavicle=add(chest,mul(side,sign*9)),shoulder=add(chest,mul(side,sign*22));
 const reach=K([[0,.1],[.40,.25],[.51,.85],[.62,1],[.70,.7],[.79,.9],[1,.3]]);
 const raise=i===1?K([[0,0],[.34,.05],[.42,.75],[.48,1],[.52,.9],[.57,.25],[.62,0],[1,0]]):K([[0,0],[.44,0],[.51,.30],[.62,0],[1,0]]);const handTarget=add(shoulder,add(mul(side,sign*(12+30*reach)),add(mul(spine,mix(-35+15*reach,48,raise)),mul(front,mix(-12-12*reach,14,raise)))));
 const a=ik(shoulder,handTarget,34,32,add(mul(front,-1),mul(spine,-.2))),hand=add(a.end,mul(unit(sub(a.end,a.joint)),7));arms.push({shoulder,elbow:a.joint,wrist:a.end,hand});
 Object.assign(nodes,{[k+'Clavicle']:clavicle,[k+'Shoulder']:shoulder,[k+'Elbow']:a.joint,[k+'Forearm']:lerp(a.joint,a.end,.5),[k+'Wrist']:a.end,[k+'Palm']:hand,[k+'ArmTwist']:lerp(shoulder,a.joint,.5)});
 const fd=unit(sub(hand,a.end));for(let f=0;f<5;f++){let p=add(hand,mul(side,(f-2)*2));for(let j=0;j<3;j++){p=add(p,add(mul(fd,2.8),mul(spine,-.6)));nodes[k+'Finger'+f+'_'+j]=p;}}
 }
 // Contact envelope includes the soles, hands, pelvis and the head, not just ankles.
 const min=Math.min(...legs.flatMap(l=>[l.ankle[1]-9,l.toe[1]-6]),...arms.map(a=>a.hand[1]-6),pelvis[1]-15,chest[1]-15,head[1]-20);
 const lift=(t<.48? -min:Math.max(0,-min));
 if(Math.abs(lift)>1e-8){const seen=new Set();const shift=p=>{if(!seen.has(p)){seen.add(p);p[1]+=lift;}};for(const [k,p] of Object.entries(nodes))if(k!=='root')shift(p);for(const p of [pelvis,chest,neck,head,...legs.flatMap(Object.values),...arms.flatMap(Object.values)])shift(p);}
 legs.forEach((l,i)=>support[i]=Math.min(l.ankle[1]-9,l.toe[1]-6)<1.5);
 return {role:'player',action:'bicycle',t,root:nodes.root,pelvis,chest,neck,head,legs,arms,nodes,heading,lean,headPitch:0,look:0,support,grip:.3,flexions,faceForward:unit(add(mul(front,Math.cos(K([[0,0],[.34,18],[.48,24],[.62,8],[.79,0],[1,0]])*D)),mul(spine,Math.sin(K([[0,0],[.34,18],[.48,24],[.62,8],[.79,0],[1,0]])*D)))),faceUp:unit(add(mul(spine,Math.cos(K([[0,0],[.34,18],[.48,24],[.62,8],[.79,0],[1,0]])*D)),mul(front,-Math.sin(K([[0,0],[.34,18],[.48,24],[.62,8],[.79,0],[1,0]])*D)))),clothMotion:K([[0,.1],[.45,.2],[.56,.8],[.62,1],[.71,.75],[.83,.4],[1,.1]])};
}
function bicycleTraining(s,t,X,ground){
 t=clamp(t);const F=FIELD,sc=Math.min(1.47,X/250),hit=BIKE.hit,kick=BIKE.cross,end=BIKE.goal,a=bicycleActor(t),h=bicycleActor(hit);
 const impact=add(h.legs[0].toe,[F.ballRadius,0,0]),target=[F.goalX+F.ballRadius+1,148,-310],start=BIKE.corner.slice(),heading=Math.atan2(impact[2]-start[2],impact[0]-start[0]);
 const getCorner=(q,base)=>actor('relay','player',q,205,{kick,heading,path:()=>base.slice()});
 const proto=getCorner(kick,[0,0,0]),offset=footContact(proto,0),spot=[start[0]-offset[0],0,start[2]-offset[2]],b=getCorner(t,spot);b.action='corner';b.clothMotion=.15+.55*Math.max(0,1-Math.abs(t-kick)/.13);
 const keeperPath=q=>[F.goalX-72,0,curve(q,[[0,35],[.14,60],[.45,105],[.62,85],[.645,85],[.735,-18],[.79,-115],[.88,-130],[1,-125]])];const keeper=actor('bike-keeper','keeper',t,205,{heading:PI,path:keeperPath});
 const g=9.81*F.unitsPerMeter;
 const ballistic=(p0,p1,u,sec)=>{u=clamp(u);const dt=u*sec,vel=[(p1[0]-p0[0])/sec,(p1[1]-p0[1]+.5*g*sec*sec)/sec,(p1[2]-p0[2])/sec];return {p:[p0[0]+vel[0]*dt,p0[1]+vel[1]*dt-.5*g*dt*dt,p0[2]+vel[2]*dt],v:[vel[0],vel[1]-g*dt,vel[2]]};};
 let ball=start.slice(),velocity=null,net=false,event='corner-ready';
 if(t>=kick&&t<hit){const f=ballistic(start,impact,(t-kick)/(hit-kick),2.75);ball=f.p;velocity=f.v;event=t>=BIKE.jump?'jump':t>=BIKE.prepare?'pre-jump':'cross-flight';}
 else if(t>=hit&&t<end){const f=ballistic(impact,target,(t-hit)/(end-hit),.32);ball=f.p;velocity=f.v;event='strike';}
 else if(t>=end){const u=(t-end)/(1-end);ball=[target[0]+75*(1-Math.exp(-4*u)),Math.max(F.ballRadius,target[1]*(1-u*u)),target[2]-18*u];net=true;event='goal';}
 const actors=[renderActor(a,sc,ground),renderActor(b,sc,ground),renderActor(keeper,sc,ground)],rp=p=>{const z=project(p);return [z[0]*sc,ground+z[1]*sc];};
 return {a:actors[0],b:actors[1],c:actors[2],actors,ball:rp(ball),ballWorld:ball,ballShadow:rp([ball[0],0,ball[2]]),radius:F.ballRadius*sc,angle:ball[0]/F.ballRadius,cones:[],floor:ground,event,impact:{t:hit,point:impact,part:'foot'},crossImpact:{t:kick,point:start},goalTarget:target,phase:['Córner','Centro','Preparación','Salto y tijera','Remate','Gol y caída'],scale:sc,focus:t<.20?1:t>=BIKE.goal?2:0,trainingBicycle:true,velocity,net,bounces:0,limbSpeed:null,playerContact:false,clip:false,q:t,light:.24+.76*E(t/.65)};
}

return {FIELD,BIKE,bicycleActor,bicycleTraining,goalAction,fieldLayout,actions,phaseNames,actor,scene,passSequence,ik,project,footContact,handContact};
});