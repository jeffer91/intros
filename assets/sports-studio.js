/* Sports dynamics and motion tools. Procedural variants, fixed-step ball simulation,
 * and a portable normalized joint-track format. No proprietary motion assets.
 */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./spatial-football.js'):root.SpatialFootball);if(typeof module==='object'&&module.exports)module.exports=api;else root.SportsStudio=api;})(typeof globalThis!=='undefined'?globalThis:this,function(S){
'use strict';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n),len=a=>Math.hypot(...a),unit=a=>len(a)>1e-7?mul(a,1/len(a)):[1,0,0],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const FIELD=S.FIELD;
const variants={classic:'Clásica',left:'Perfil contrario',quick:'Explosiva',controlled:'Controlada',wide:'Amplia',compact:'Compacta'};
const names=Object.keys(S.actor('run','player',0,180).nodes);
const segments=[['pelvis','lumbar1'],['lumbar1','lumbar2'],['lumbar2','thorax'],['thorax','chest'],['chest','neck'],['neck','head']];
for(const k of ['R','L']){segments.push(['pelvis',k+'Hip'],[k+'Hip',k+'Knee'],[k+'Knee',k+'Ankle'],[k+'Ankle',k+'Foot'],[k+'Foot',k+'Toe'],['chest',k+'Clavicle'],[k+'Clavicle',k+'Shoulder'],[k+'Shoulder',k+'Elbow'],[k+'Elbow',k+'Wrist'],[k+'Wrist',k+'Palm']);for(let f=0;f<5;f++)segments.push([k+'Palm',k+'Finger'+f+'_0'],[k+'Finger'+f+'_0',k+'Finger'+f+'_1'],[k+'Finger'+f+'_1',k+'Finger'+f+'_2']);}
function physics(start,velocity,spin,seconds,goal=false,obstacles=null){
 const r=FIELD.ballRadius,gx=FIELD.goalX,half=FIELD.goalWidth/2,top=FIELD.goalHeight,pr=FIELD.postRadius,dt=1/120,p=start.slice(),v=velocity.slice(),w=spin.slice();let remaining=clamp(seconds,0,4),elapsed=0,bounces=0,net=false,playerContact=false;
 while(remaining>1e-8){const h=Math.min(remaining,dt),ground=p[1]<=r+.02&&Math.abs(v[1])<8;
  const drag=ground?.6:.00012,mag=ground?[0,0,0]:mul(cross(w,v),.0024),speed=len(v);
  v[0]+=(mag[0]-drag*(ground?1:speed)*v[0])*h;v[2]+=(mag[2]-drag*(ground?1:speed)*v[2])*h;
  v[1]+=ground?0:(-9.81*FIELD.unitsPerMeter+mag[1]-drag*speed*v[1])*h;
  const prevX=p[0];for(let i=0;i<3;i++){p[i]+=v[i]*h;w[i]*=Math.exp(-.20*h);}if(goal&&!net){const bars=[[[gx,0,-half-pr],[gx,top+pr,-half-pr]],[[gx,0,half+pr],[gx,top+pr,half+pr]],[[gx,top+pr,-half-pr],[gx,top+pr,half+pr]]];for(const [a,b] of bars){const ab=sub(b,a),ap=sub(p,a),t=clamp(ap.reduce((n,x,i)=>n+x*ab[i],0)/len(ab)**2),nearest=add(a,mul(ab,t)),d=sub(p,nearest),distance=len(d);if(distance<r+pr&&distance>1e-6){const normal=unit(d),speed=v.reduce((n,x,i)=>n+x*normal[i],0);if(speed<0)for(let i=0;i<3;i++)v[i]-=1.65*speed*normal[i];for(let i=0;i<3;i++)p[i]=nearest[i]+normal[i]*(r+pr+.01);}}}if(goal&&!net&&prevX<gx&&p[0]>=gx&&p[1]<top-r&&Math.abs(p[2])<half-r){net=true;v[0]*=.18;v[1]*=.35;v[2]*=.35;}if(net&&p[0]>gx+FIELD.goalDepth-r){p[0]=gx+FIELD.goalDepth-r;v[0]=0;}
  if(obstacles&&!net){for(const cap of obstacles(elapsed+h)){const a=cap.a,b=cap.b,ab=sub(b,a),ap=sub(p,a),t=clamp(ap.reduce((n,x,i)=>n+x*ab[i],0)/Math.max(1e-6,len(ab)**2)),nearest=add(a,mul(ab,t)),d=sub(p,nearest),distance=len(d),bound=r+cap.r;if(distance<bound&&distance>1e-6){const normal=unit(d),speed=v.reduce((n,x,i)=>n+x*normal[i],0);if(speed<0){playerContact=true;for(let i=0;i<3;i++)v[i]-=1.45*speed*normal[i];}for(let i=0;i<3;i++)p[i]=nearest[i]+normal[i]*(bound+.03);}}}
  if(p[1]<r){p[1]=r;if(v[1]<-45){v[1]*=-.48;v[0]*=.85;v[2]*=.85;bounces++;}else v[1]=0;}
  if(ground){p[1]=r;v[1]=0;if(Math.hypot(v[0],v[2])<2){v[0]=0;v[2]=0;}}
  remaining-=h;elapsed+=h;
 }return {position:p,velocity:v,spin:w,bounces,net,playerContact};
}
function mapWorld(a,fn){a.nodes=Object.fromEntries(Object.entries(a.nodes).map(([k,v])=>[k,fn(v)]));for(const k of ['root','pelvis','chest','neck','head'])a[k]=fn(a[k]);a.legs=a.legs.map(l=>Object.fromEntries(Object.entries(l).map(([k,v])=>[k,fn(v)])));a.arms=a.arms.map(l=>Object.fromEntries(Object.entries(l).map(([k,v])=>[k,fn(v)])));return a;}
function syncNodes(a){for(const k of ['root','pelvis','chest','neck','head'])a[k]=a.nodes[k];a.legs=['R','L'].map(k=>({hip:a.nodes[k+'Hip'],knee:a.nodes[k+'Knee'],ankle:a.nodes[k+'Ankle'],toe:a.nodes[k+'Toe']}));a.arms=['R','L'].map(k=>({shoulder:a.nodes[k+'Shoulder'],elbow:a.nodes[k+'Elbow'],wrist:a.nodes[k+'Wrist'],hand:a.nodes[k+'Palm']}));return a;}
function edit(a,key,offset){
 if(!/^[RL](Ankle|Wrist)$/.test(key)||!offset||!offset.some(Boolean))return a;
 const k=key[0],leg=key.endsWith('Ankle'),r=leg?k+'Hip':k+'Shoulder',j=leg?k+'Knee':k+'Elbow',end=key,prev=a.nodes[end],delta=add(prev,offset);if(leg)delta[1]=Math.max(9,delta[1]);
 const out=S.ik(a.nodes[r],delta,leg?52:34,leg?51:32,sub(a.nodes[j],a.nodes[r]));const shift=sub(out.end,prev);a.nodes[j]=out.joint;a.nodes[end]=out.end;
 if(leg){for(const n of [k+'Foot',k+'Toe'])a.nodes[n]=add(a.nodes[n],shift);a.nodes[k+'ThighTwist']=lerp(a.nodes[r],out.joint,.5);}
 else{a.nodes[k+'Palm']=add(a.nodes[k+'Palm'],shift);a.nodes[k+'Forearm']=lerp(out.joint,out.end,.5);a.nodes[k+'ArmTwist']=lerp(a.nodes[r],out.joint,.5);for(const n of names.filter(n=>n.startsWith(k+'Finger')))a.nodes[n]=add(a.nodes[n],shift);}
 return syncNodes(a);
}
function validateClip(data){
 if(!data||data.schema!=='11records-joints-v1'||!S.actions[data.role]?.includes(data.action)||!Array.isArray(data.frames)||data.frames.length<2||data.frames.length>601)throw Error('Formato de clip incorrecto (2 a 601 fotogramas).');
 let last=-1;const frames=data.frames.map(f=>{if(!Number.isFinite(f.t)||f.t<0||f.t>1||f.t<=last||!Number.isFinite(f.heading)||Math.abs(f.heading)>Math.PI*4)throw Error('Tiempo u orientación inválidos');last=f.t;const n={};for(const k of names){const v=f.nodes?.[k];if(!Array.isArray(v)||v.length!==3||!v.every(x=>Number.isFinite(x)&&Math.abs(x)<=2000))throw Error('Nodo inválido: '+k);n[k]=v.slice();}
 for(const k of ['R','L'])for(const [a,b,l] of [['Hip','Knee',52],['Knee','Ankle',51],['Shoulder','Elbow',34],['Elbow','Wrist',32]])if(Math.abs(len(sub(n[k+a],n[k+b]))-l)>5)throw Error('Longitud incompatible: '+k+a+'–'+b);
 return {t:f.t,heading:f.heading,nodes:n};});
 if(frames[0].t!==0||frames.at(-1).t!==1)throw Error('El clip debe cubrir t=0 hasta t=1.');return {schema:data.schema,role:data.role,action:data.action,frames};
}
function sampleClip(clip,t,a){
 let i=1;while(i<clip.frames.length-1&&t>clip.frames[i].t)i++;const p=clip.frames[i-1],q=clip.frames[i],u=clamp((t-p.t)/(q.t-p.t));a.heading=mix(p.heading,q.heading,u);a.nodes=Object.fromEntries(names.map(k=>[k,lerp(p.nodes[k],q.nodes[k],u)]));syncNodes(a);
 // Retarget interpolated endpoints using fixed limb lengths.
 for(const k of ['R','L']){for(const [r,j,e,l1,l2] of [['Hip','Knee','Ankle',52,51],['Shoulder','Elbow','Wrist',34,32]]){const a0=a.nodes[k+r],j0=a.nodes[k+j],e0=a.nodes[k+e],v=S.ik(a0,e0,l1,l2,sub(j0,a0));const delta=sub(v.end,e0);a.nodes[k+j]=v.joint;a.nodes[k+e]=v.end;for(const n of e==='Ankle'?[k+'Foot',k+'Toe']:[k+'Palm',...names.filter(n=>n.startsWith(k+'Finger'))])a.nodes[n]=add(a.nodes[n],delta);}}
 return syncNodes(a);
}
function clock(t,variant){if(variant==='quick')return t+.16*Math.sin(Math.PI*t);if(variant==='controlled')return t-.13*Math.sin(Math.PI*t);return t;}
function makeFrame(s,t,X,ground,clip=null){
 if(s.actor==='player'&&s.action==='bicycle'&&s.bicycleTraining!==false)return S.bicycleTraining(s,t,X,ground);
 if(s.actor==='player'&&s.action==='pass'&&['relay','wall'].includes(s.sequence)&&!(clip&&clip.role===s.actor&&clip.action===s.action)){const q=clamp(clock(t,s.variant)),f=S.passSequence(s,q,X,ground);if(s.variant==='left'){const flip=p=>[p[0],p[1],-p[2]];for(const actor of f.actors){mapWorld(actor.world,flip);actor.world.heading=-actor.world.heading;}f.ballWorld=flip(f.ballWorld);f.contacts=f.contacts.map(c=>({...c,point:flip(c.point)}));}return {...f,q,velocity:null,limbSpeed:null,bounces:0,net:false,playerContact:false,clip:false};}
 const q=clamp(clock(t,s.variant)),f=S.scene(s,q,X,ground),a=f.a.world,b=f.b?.world;
 const mode=s.variant||'classic',mirror=mode==='left',wide=mode==='wide',compact=mode==='compact',trans=p=>[p[0],p[1],p[2]*(mirror?-1:1)];
 const inputClip=clip&&clip.role===s.actor&&clip.action===s.action;
 if(inputClip)sampleClip(clip,q,a);
 const key=s.editNode||'none',offset=['editX','editY','editZ'].map(k=>clamp(Number(s[k])||0,-18,18));edit(a,key,offset);
 let ball=f.ballWorld?.slice()||null,velocity=null,bounces=0,net=false,playerContact=false,impact=f.impact,limbSpeed=null;
 if(impact&&ball){
 const hit=impact.t,role=s.actor,action=s.action,reference=S.scene(s,hit,X,ground),actor=impact.part==='defender foot'?reference.b?.world:reference.a.world;
 if(inputClip&&actor===reference.a.world)sampleClip(clip,hit,actor);if(actor===reference.a.world)edit(actor,key,offset);
 let center=impact.point.slice();
 if(actor){if(impact.part==='head')center=add(actor.head,[19*Math.cos(actor.heading),9,19*Math.sin(actor.heading)]);else if(impact.part==='gloves')center=S.handContact(actor);else if(['bicycle','volley'].includes(action))center=add(actor.legs[0].toe,[9,0,0]);else center=S.footContact(actor,0);}
 if(q>=hit&&['strike','clear','parry'].includes(f.event)){
 const isHeader=action==='header'||s.interaction==='air',clear=f.event==='clear',parry=f.event==='parry',strength=clamp(Number(s.power)||75,20,100)/75;
 const sign=s.interaction==='slide'?-1:1,direction=wide?125:compact?-55:25;
 const dt=.012,referenceAt=t=>{const v=S.scene(s,clamp(t),X,ground),a=impact.part==='defender foot'?v.b?.world:v.a.world;if(!a)return center;if(inputClip&&a===v.a.world)sampleClip(clip,clamp(t),a);if(a===v.a.world)edit(a,key,offset);return impact.part==='head'?a.head:impact.part==='gloves'?S.handContact(a):a.legs[0].toe;};limbSpeed=len(sub(referenceAt(hit+dt),referenceAt(hit-dt)))/(2*dt*1.65);const factor=clamp(.7+limbSpeed/850,.7,1.40),pass=action==='pass';const vx=(clear?340:parry?390:isHeader?1100:pass?430:1600)*strength*factor*sign,vy=(clear?100:parry?245:isHeader?235:pass?22:300)*strength*factor*(compact?.55:wide?1.2:1),vz=direction*strength;
 // Launch speeds are tuned to the virtual pitch units; gravity and rebound are integrated at 120 Hz.
 const elapsed=(q-hit)*1.65,spin=[0,clamp(Number(s.spin)||0,-100,100)*.5,18],obstacles=s.opponent==='keeper'&&action==='shoot'?time=>{const actor=S.scene(s,clamp(hit+time/1.65),X,ground).b?.world;if(!actor)return [];return [{a:actor.pelvis,b:actor.chest,r:18},{a:actor.neck,b:actor.head,r:13},...actor.arms.flatMap(a=>[{a:a.shoulder,b:a.elbow,r:8},{a:a.elbow,b:a.hand,r:9}]),...actor.legs.flatMap(l=>[{a:l.hip,b:l.knee,r:12},{a:l.knee,b:l.ankle,r:8}])];}:null,result=physics(center,[vx,vy,vz],spin,elapsed,['shoot','header','bicycle','volley'].includes(action),obstacles);ball=result.position;velocity=result.velocity;bounces=result.bounces;net=result.net;playerContact=result.playerContact;
 }else if(q<hit){const factor=(['shoot','pass','slide'].includes(action))?1:clamp(q/hit);ball=add(ball,mul(sub(center,impact.point),factor));}
 else if(f.event==='catch')ball=S.handContact(a);
 impact={...impact,point:center};
 }
 if(wide||compact){const shift=(wide?1.30:.72)-1;const fn=(actor)=>{const z=actor.pelvis[2]*shift;return mapWorld(actor,p=>[p[0],p[1],p[2]+z]);};fn(a);if(b)fn(b);if(ball)ball[2]*=1+shift;if(impact)impact={...impact,point:[impact.point[0],impact.point[1],impact.point[2]*(1+shift)]};}
 if(roleKeeperGoal(s)){const dx=FIELD.goalX-150;const move=p=>[p[0]+dx,p[1],p[2]];mapWorld(a,move);if(b)mapWorld(b,move);if(ball)ball=move(ball);if(impact)impact={...impact,point:move(impact.point)};}
 if(mirror){mapWorld(a,trans);a.heading=-a.heading;if(b){mapWorld(b,trans);b.heading=-b.heading;}if(ball)ball=trans(ball);if(velocity)velocity=trans(velocity);if(impact)impact={...impact,point:trans(impact.point)};}
 return {...f,a:{...f.a,world:a},b:b?{...f.b,world:b}:null,ballWorld:ball,velocity,bounces,net,playerContact,limbSpeed,impact,q,clip:!!inputClip};
}
function exportClip(s,X,ground,clip=null){return {schema:'11records-joints-v1',role:s.actor,action:s.action,frames:Array.from({length:121},(_,i)=>{const t=i/120,a=makeFrame(s,t,X,ground,clip).a.world;return {t,heading:a.heading,nodes:a.nodes};})};}
function roleKeeperGoal(s){return s.actor==='keeper'&&S.goalAction(s.actor,s.action);}
function matchClip(clips,role,action,current){const target=current||S.actor(action,role,0,180),keys=['chest','head','RHip','RKnee','RAnkle','LHip','LKnee','LAnkle','RElbow','RWrist','LElbow','LWrist'];let best=null;for(const clip of clips.filter(c=>c.role===role&&c.action===action)){const a=clip.frames[0],b=clip.frames[1];let score=0;for(const k of keys){const u=sub(a.nodes[k],a.nodes.pelvis),v=sub(target.nodes[k],target.nodes.pelvis);score+=len(sub(u,v))**2;const velocity=mul(sub(b.nodes[k],a.nodes[k]),1/Math.max(.001,b.t-a.t));score+=.00015*len(velocity)**2;}score=Math.sqrt(score/keys.length);if(!best||score<best.score)best={clip,score};}return best;}
function diagnostics(a){const lengths=[];for(const l of a.legs){lengths.push(Math.abs(len(sub(l.hip,l.knee))-52),Math.abs(len(sub(l.knee,l.ankle))-51));}for(const l of a.arms)lengths.push(Math.abs(len(sub(l.shoulder,l.elbow))-34),Math.abs(len(sub(l.elbow,l.wrist))-32));const com=add(mul(a.pelvis,.62),mul(a.chest,.38));return {maxBoneError:Math.max(...lengths),com,support:a.legs.map(l=>l.ankle[1]<12),minAnkle:Math.min(...a.legs.map(l=>l.ankle[1]))};}
// Monotone time remapping: slow preparation, fast contact, readable aftermath.
function timeWarp(t,mode,action,sequence){t=clamp(t);if(action==='bicycle'&&mode!=='normal'){const keys=[[0,0],[.14,.105],[.20,.18],[.38,.34],[.51,.44],[.64,.55],[.70,.62],[.75,.735],[.87,.85],[1,1]];let i=1;while(i<keys.length-1&&t>keys[i][0])i++;const [x,y]=keys[i-1],[x1,y1]=keys[i];return mix(y,y1,(t-x)/(x1-x));}if(mode==='normal')return t;if(mode==='slow')return t*t*(3-2*t);if(mode==='dynamic'||mode==='ramp'||mode==='cinematic'){const passing=action==='pass'&&sequence!=='single',strike=['shoot','header','bicycle','volley','pass'].includes(action)&&!passing;const keys=strike?[[0,0],[.44,.32],[.65,.48],[.72,.59],[.86,.83],[1,1]]:passing?[[0,0],[.19,.15],[.30,.31],[.47,.44],[.60,.55],[.73,.72],[.87,.85],[1,1]]:[[0,0],[.35,.24],[.60,.52],[.79,.80],[1,1]];let i=1;while(i<keys.length-1&&t>keys[i][0])i++;const [x0,y0]=keys[i-1],[x1,y1]=keys[i],h=x1-x0,u=clamp((t-x0)/h),slope=(y1-y0)/h,m0=i===1?slope:Math.min(slope,(y0-keys[i-2][1])/(x0-keys[i-2][0])),m1=i===keys.length-1?slope:Math.min(slope,(keys[i+1][1]-y1)/(keys[i+1][0]-x1));return clamp((2*u**3-3*u*u+1)*y0+(u**3-2*u*u+u)*h*m0+(-2*u**3+3*u*u)*y1+(u**3-u*u)*h*m1);}return t;}
return {FIELD,variants,names,segments,physics,validateClip,sampleClip,makeFrame,exportClip,diagnostics,edit,matchClip,timeWarp};
});