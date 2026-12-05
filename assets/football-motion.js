/* Deterministic football choreography: same result during seek, preview and export. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./athlete-rig.js'):root.AthleteRig);if(typeof module==='object'&&module.exports)module.exports=api;else root.FootballMotion=api;})(typeof globalThis!=='undefined'?globalThis:this,function(R){
'use strict';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t);},PI=Math.PI;
const supported=['run','dribble','feint','takeon','stepover','training','shoot','bicycle','header','jump','celebrate','save','dive','block','parry'];
const local=(p,a)=>{const x=p[0],y=p[1]-a.pose.floor,c=Math.cos(a.rotation),s=Math.sin(a.rotation);return [a.x+(x*c-y*s)*a.scale*a.facing,a.y+(x*s+y*c)*a.scale];};
const inverse=(p,a)=>{const x=(p[0]-a.x)/(a.scale*a.facing),y=(p[1]-a.y)/a.scale,c=Math.cos(a.rotation),s=Math.sin(a.rotation);return [x*c+y*s,-x*s+y*c+a.pose.floor];};
const arc=(q,start,end,height)=>{const t=clamp((q-start)/(end-start));return 4*t*(1-t)*height;};
function scene(s,q,X,ground){
 q=clamp(q);const action=s.action,role=s.actor,sc=Math.min(1.58,X/235),radius=13.5*sc,floor=ground+2,gy=floor-radius,span=Math.min(X*.56,310);
 const keeper=role==='keeper',loc=['run','dribble','training'].includes(action),feint=['feint','takeon','stepover'].includes(action),kick=action==='shoot',bike=action==='bicycle',header=action==='header',saving=keeper&&['save','dive','block','parry'].includes(action);
 const moving=loc||feint||kick;const steps=6,phase=q*steps*PI;
 function actorAt(t){
  const a={role,action,scale:sc,facing:1,rotation:0,phase:t*steps*PI,q:t,x:0,y:floor,height:0};
  if(loc)a.x=mix(-span,span,t);
  if(feint){a.x=mix(-span,-span*.10,ease(t/.42))+mix(0,span*1.10,ease((t-.56)/.44));if(action==='stepover')a.x=mix(-span,-span*.12,ease(t/.35))+span*.99*ease((t-.60)/.40);}
  if(kick)a.x=mix(-span,-span*.13,ease(t/.48))+span*.17*ease((t-.63)/.37);
  if(bike||header||action==='jump'){a.height=arc(t,.20,.88,(bike?105:header?92:85)*sc/1.4);a.y-=a.height;if(bike)a.rotation=-PI*.60*Math.sin(PI*clamp((t-.16)/.74));if(header)a.rotation=.14*Math.sin(PI*clamp((t-.25)/.55));}
  if(saving){a.x=mix(-span*.16,span*.32,ease((t-.20)/.47));a.height=action==='block'?0:arc(t,.22,.88,45*sc/1.4);a.y-=a.height;a.rotation=action==='block'?0:-.85*Math.sin(PI*clamp((t-.19)/.80));}
  a.pose=R.solve(role,action,t,a.phase);
  // Anchor the supporting ankle during the shot, with IK and a fixed world-space target.
  if(kick&&t>=.37&&t<=.71){const plant=R.solve(role,action,.48,.48*steps*PI),rootX=mix(-span,-span*.13,ease(.48/.48)),target=[rootX+plant.farLeg.ankle[0]*sc,floor-9*sc];R.targetLeg(a.pose,'farLeg',inverse(target,a));}
  // Anchor alternating stance feet during the run (bounded to reachable region).
  if(loc){const cycle=t*steps,j=Math.min(steps-1,Math.floor(cycle)),f=cycle-j,side=j%2===0?'farLeg':'nearLeg';const at=j/steps,root=mix(-span,span,at),pose=R.solve(role,action,at,at*steps*PI),point=pose[side].ankle;const anchor=[root+point[0]*sc+span/steps*.25,floor-9*sc];if(f<.72){const blend=Math.min(1,f/.10,(.72-f)/.14),original=local(a.pose[side].ankle,a),target=[mix(original[0],anchor[0],blend),mix(original[1],anchor[1],blend)];R.targetLeg(a.pose,side,inverse(target,a));}}
  return a;
 }
 function foot(a,side='nearLeg'){return local(a.pose[side].toe,a);}
 function head(a){return local([a.pose.head[0]+16,a.pose.head[1]-14],a);}
 function hands(a){const l=local(a.pose.nearArm.hand,a),r=local(a.pose.farArm.hand,a);return [(l[0]+r[0])/2,(l[1]+r[1])/2];}
 function contact(t,side){const a=actorAt(t),p=foot(a,side);return [p[0]+radius*.9,gy];}
 function flight(from,to,u,lift=0){u=clamp(u);return [mix(from[0],to[0],u),mix(from[1],to[1],u)-4*u*(1-u)*lift];}
 let a=actorAt(q),b=null,ball=null,cones=[],event=null;
 if(loc){const times=Array.from({length:steps+1},(_,i)=>i/steps);const points=times.map((t,i)=>contact(t,i%2?'farLeg':'nearLeg')); // monotonically forward rolling contacts
  for(let i=1;i<points.length;i++)points[i][0]=Math.max(points[i][0],points[i-1][0]+span/steps*.55);
  const i=Math.min(steps-1,Math.floor(q*steps)),u=q*steps-i,v=1-(1-u)*(1-u);
  ball=[mix(points[i][0],points[i+1][0],v),gy-Math.sin(PI*u)*radius*.13];event='touch';
  if(action==='training')for(let j=0;j<4;j++)cones.push({x:mix(-span*.75,span*.85,j/3),y:floor+15+(j%2)*18});
 }else if(feint){const t0=.34,t1=.62,p0=contact(0,'nearLeg'),p1=contact(t0,'nearLeg'),p2=contact(t1,'nearLeg'),p3=contact(1,'farLeg');if(q<t0)ball=flight(p0,p1,1-(1-q/t0)**2);else if(q<t1)ball=flight(p1,p2,ease((q-t0)/(t1-t0))*(action==='stepover'?.72:1));else ball=flight(action==='stepover'?flight(p1,p2,.72):p2,p3,1-(1-(q-t1)/(1-t1))**2);event='cut';
  if(action==='takeon'||s.opponent!=='none'){const t=ease((q-.44)/.50);b={role:s.opponent==='player'?'player':'defender',action:'recoil',scale:sc*.92,facing:-1,rotation:-.13*t,x:mix(span*.25,span*.68,t),y:floor+9*t,height:0,q,phase:phase+1.1};b.pose=R.solve(b.role,b.action,q,b.phase);}
 }else if(kick||bike||header){const hit=kick?.55:bike?.56:.55,hitActor=actorAt(hit),p=header?head(hitActor):foot(hitActor),impact=[p[0]+radius*.75,p[1]+(header?-radius*.32:0)];if(kick)impact[1]=gy; // ball rests on turf
  if(kick&&Math.abs(q-hit)<.095){const weight=1-Math.abs(q-hit)/.095,ank=a.pose.nearLeg.ankle,target=inverse([impact[0]-radius*.75,impact[1]],a);R.targetLeg(a.pose,'nearLeg',[mix(ank[0],target[0]-20,weight),mix(ank[1],target[1]-5,weight)]);}
  if(q<hit){if(kick)ball=impact.slice();else{const u=q/hit;ball=flight([impact[0]-span*.48,gy-80],impact,u,bike?72:100);}}
  else{const elapsed=(q-hit)/(1-hit);ball=flight(impact,[Math.min(X+radius,span*1.6),gy-(header?45:20)],elapsed,kick?92:bike?105:58);event='strike';}
  if(kick&&s.opponent==='keeper'){b={role:'keeper',action:'save',scale:sc*.9,facing:-1,rotation:.30*ease((q-.55)/.45),x:span*1.35,y:floor,height:0,q:ease((q-.5)/.5),phase:0};b.pose=R.solve(b.role,b.action,b.q,0);}
 }else if(saving){const hit=.48,p=hands(actorAt(hit));if(q<hit)ball=flight([Math.min(X*.90,span*1.5),gy-64],p,q/hit,34);
  else if(action==='parry')ball=flight(p,[X*.87,gy-75],(q-hit)/(1-hit),90);
  else{ball=hands(a);if(q>=hit){const target=inverse(ball,a);for(const side of ['nearArm','farArm']){const old=a.pose[side].wrist;R.targetArm(a.pose,side,[mix(old[0],target[0]-7,.25),mix(old[1],target[1],.25)]);}ball=hands(a);}}
  event=q>=hit?(action==='parry'?'parry':'catch'):null;
 }else if(role==='player'&&action==='jump'){ball=[span*.35,gy];}
 const angle=ball?ball[0]/radius+(ball[1]-gy)*.025:0;
 return {a,b,ball,cones,radius,angle,floor,event};
}
return {scene,supported,local,inverse};
});