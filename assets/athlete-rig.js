/* 11 Records: articulated, filled 2D athletes. Local coordinates, facing right. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AthleteRig=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const PI=Math.PI, rad=PI/180, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
// Pose: torso lean, near thigh/knee, far thigh/knee, near upper arm/elbow, far upper arm/elbow, head tilt.
// Angles from downward vertical; bend of knee is backward; elbow is forward. All bones have fixed lengths.
const P={
 idle:[5,12,15,-14,12,-12,18,16,24,0],
 ready:[17,28,48,-24,35,48,66,26,80,-5],
 runA:[17,57,25,-40,72,-42,78,53,82,-4],
 runB:[13,-12,47,12,28,8,80,-10,76,1],
 runC:[17,-40,72,57,25,53,82,-42,78,-4],
 runD:[13,12,28,-12,47,-10,76,8,80,1],
 plant:[12,-20,70,22,19,-35,50,56,46,5],
 wind:[-7,-48,99,9,18,43,35,-42,60,-5],
 kick:[-16,88,10,-13,15,-57,30,65,22,5],
 follow:[27,45,40,-24,44,17,45,-35,55,6],
 squat:[23,42,80,-20,63,38,75,12,93,-6],
 jump:[-9,32,65,-35,50,114,45,96,60,0],
 air:[5,53,85,-24,60,121,34,100,50,-4],
 dive:[23,27,38,-32,49,150,12,132,25,-8],
 land:[30,35,78,-24,65,45,55,21,78,4],
 slide:[-25,85,12,46,98,30,60,-25,85,-6],
 block:[15,36,63,-38,42,55,75,40,85,-8],
 elbow:[18,28,44,-29,51,78,110,25,55,5],
 hit:[-21,30,56,-37,62,-65,40,83,48,-12],
 celebrate:[-8,14,21,-20,25,150,28,136,38,-6],
 card:[2,8,9,-9,10,156,12,-12,22,-4],
 whistle:[6,8,13,-12,16,55,107,-15,25,3],
 signal:[9,14,15,-18,20,92,4,-13,45,4],
 bike:[-20,95,15,-52,110,65,45,-48,35,-8],
 walkA:[5,32,13,-24,27,-25,32,28,36,0],
 walkB:[5,-24,27,32,13,28,36,-25,32,0]
};
Object.assign(P,{
 touchA:[22,49,28,-20,28,-27,63,37,70,7],touchB:[21,-20,28,49,28,37,70,-27,63,7],
 feint:[-15,35,58,-42,40,42,66,-36,48,-8],cut:[31,60,20,-24,37,-40,57,46,72,9],
 stepOver:[8,62,53,-18,22,37,50,-42,68,6],
 headerPrep:[-20,24,53,-22,45,48,47,-40,45,-15],headerHit:[29,26,35,-25,33,-38,50,38,52,18],
 keeperReach:[-5,25,35,-28,49,112,22,108,26,-8],
 keeperHold:[9,12,26,-17,27,49,75,45,80,8],
 shotLow:[8,65,15,-17,20,-36,36,53,35,5]
});
const seq=(...names)=>names.map((n,i)=>[i/(names.length-1),P[n]]);
const tracks={
 run:seq('runA','runB','runC','runD','runA'),dribble:seq('runA','ready','runC','runB','runA'),
 walk:seq('walkA','idle','walkB','idle','walkA'),
 shoot:[[0,P.runA],[.23,P.plant],[.43,P.wind],[.52,P.kick],[.73,P.follow],[1,P.ready]],
 bicycle:seq('ready','squat','jump','bike','air','land','idle'),
 jump:seq('ready','squat','jump','air','land','ready'),
 save:seq('ready','squat','dive','dive','land','ready'),
 dive:seq('ready','squat','dive','dive','land','ready'),
 block:seq('ready','squat','block','block','ready'),
 slide:seq('runA','plant','slide','slide','land','ready'),
 mark:seq('ready','block','ready','block','ready'),
 collision:seq('runA','ready','block','hit','land','ready'),
 elbow:seq('runA','ready','elbow','elbow','follow','ready'),
 recoil:seq('runA','ready','hit','hit','land','ready'),
 celebrate:seq('idle','squat','celebrate','celebrate','idle'),
 card:seq('idle','signal','card','card','idle'),
 whistle:seq('idle','whistle','whistle','idle'),
 signal:seq('idle','signal','signal','idle'),
};
Object.assign(tracks,{
 run:seq('runA','runB','runC','runD','runA'),
 dribble:seq('touchA','runB','touchB','runD','touchA'),
 feint:seq('runA','ready','feint','cut','touchA','runB'),
 takeon:seq('runA','ready','feint','cut','touchA','runB'),
 stepover:seq('ready','stepOver','feint','cut','touchA','runB'),
 header:[[0,P.ready],[.23,P.squat],[.43,P.headerPrep],[.55,P.headerHit],[.77,P.air],[1,P.land]],
 training:seq('touchA','runB','touchB','runD','touchA'),
 shoot:[[0,P.runA],[.23,P.plant],[.43,P.wind],[.55,P.shotLow],[.76,P.follow],[1,P.ready]],
 bicycle:[[0,P.ready],[.2,P.squat],[.39,P.jump],[.56,P.bike],[.77,P.air],[1,P.land]],
 save:[[0,P.ready],[.24,P.squat],[.48,P.keeperReach],[.66,P.keeperHold],[1,P.land]],
 dive:[[0,P.ready],[.24,P.squat],[.48,P.keeperReach],[.67,P.keeperHold],[1,P.land]],
 block:[[0,P.ready],[.24,P.squat],[.48,P.keeperReach],[.7,P.keeperHold],[1,P.ready]],
 parry:[[0,P.ready],[.24,P.squat],[.48,P.keeperReach],[.7,P.dive],[1,P.land]],
});
const roleActions={player:['run','dribble','feint','takeon','stepover','shoot','bicycle','header','training','celebrate','jump'],keeper:['save','dive','block','parry','jump'],defender:['mark','block','slide','collision','jump'],referee:['walk','card','whistle'],coach:['walk','signal','celebrate']};
function sample(action,q,phase=0){const track=tracks[action]||tracks.run;let t=['run','dribble','training','walk','mark'].includes(action)?((phase/(2*PI))%1+1)%1:clamp(q);let i=1;while(i<track.length-1&&t>track[i][0])i++;const [a,p]=track[i-1],[b,r]=track[i];const u=smooth(clamp((t-a)/(b-a)));return p.map((v,k)=>mix(v,r[k],u));}
function add(p,len,angle){return [p[0]+len*Math.sin(angle*rad),p[1]+len*Math.cos(angle*rad)];}
function shift(p,x,y){return [p[0]+x,p[1]+y];}
function solve(role,action,q,phase=0){
 const [lean,t1,k1,t2,k2,a1,e1,a2,e2,headTilt]=sample(action,q,phase);
 const pelvis=[0,0],chest=add(pelvis,66,180-lean),neck=add(chest,12,180-lean*.65),head=add(neck,21,180-headTilt);
 function leg(side,t,k){const hip=shift(pelvis,side*10,side*2),knee=add(hip,52,t),ankle=add(knee,51,t-k),toe=shift(ankle,20,5);return {hip,knee,ankle,toe};}
 function arm(side,a,e){const shoulder=shift(chest,side*16,side*3),elbow=add(shoulder,34,a),wrist=add(elbow,32,a+e),hand=add(wrist,7,a+e);return {shoulder,elbow,wrist,hand};}
 const nearLeg=leg(1,t1,k1),farLeg=leg(-1,t2,k2),nearArm=arm(1,a1,e1),farArm=arm(-1,a2,e2);
 // Ground the lowest boot. External motion supplies jump height and body rotation.
 const floor=Math.max(nearLeg.ankle[1],farLeg.ankle[1])+9;
 return {pelvis,chest,neck,head,nearLeg,farLeg,nearArm,farArm,floor,lean,headTilt,role,action};
}
// Analytic two-bone IK, constrained by anatomical segment lengths; selects the bend closest to the reference.
function ik(root,target,l1,l2,reference){let dx=target[0]-root[0],dy=target[1]-root[1],dist=Math.hypot(dx,dy);if(dist<1e-8){dx=0;dy=1;dist=1;}const ux=dx/dist,uy=dy/dist,d=clamp(dist,Math.abs(l1-l2)+.001,l1+l2-.001),along=(l1*l1-l2*l2+d*d)/(2*d),height=Math.sqrt(Math.max(0,l1*l1-along*along));const a=[root[0]+ux*along-uy*height,root[1]+uy*along+ux*height],b=[root[0]+ux*along+uy*height,root[1]+uy*along-ux*height];const dist2=p=>(p[0]-reference[0])**2+(p[1]-reference[1])**2;return {joint:dist2(a)<=dist2(b)?a:b,end:[root[0]+ux*d,root[1]+uy*d]};}
function targetLeg(r,side,target){const l=r[side],v=ik(l.hip,target,52,51,l.knee);l.knee=v.joint;l.ankle=v.end;l.toe=shift(v.end,20,5);return r;}
function targetArm(r,side,target){const a=r[side],v=ik(a.shoulder,target,34,32,a.elbow);a.elbow=v.joint;a.wrist=v.end;const dx=v.end[0]-v.joint[0],dy=v.end[1]-v.joint[1];a.hand=[v.end[0]+dx*7/32,v.end[1]+dy*7/32];return r;}
function ellipse(c,x,y,rx,ry,color,rotation=0){c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,2*PI);c.fillStyle=color;c.fill();}
function shape(c,points,fill,stroke,width=1){c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke();}}
function segment(c,a,b,ra,rb,colors,outline){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
 const p=(v,r)=>[v[0]+nx*r,v[1]+ny*r],a0=p(a,ra),a1=p(a,-ra),b0=p(b,rb),b1=p(b,-rb);
 const g=c.createLinearGradient(a0[0],a0[1],a1[0],a1[1]);g.addColorStop(0,colors[0]);g.addColorStop(.45,colors[1]);g.addColorStop(1,colors[2]);
 c.beginPath();c.moveTo(...a0);c.quadraticCurveTo((a0[0]+b0[0])*.5+nx*1.8,(a0[1]+b0[1])*.5+ny*1.8,...b0);
 c.quadraticCurveTo(b[0]+dx/l*rb,b[1]+dy/l*rb,...b1);c.quadraticCurveTo((a1[0]+b1[0])*.5-nx,(a1[1]+b1[1])*.5-ny,...a1);c.quadraticCurveTo(a[0]-dx/l*ra,a[1]-dy/l*ra,...a0);c.closePath();c.fillStyle=g;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=.85;c.stroke();}
}
function palettes(style,role,opponent,accent){
 const sil=style==='silhouette',manga=style==='manga',real=style==='realistic';
 if(sil){const black=['#000000','#000000','#000000'];return {skin:black,shirt:black,shorts:black,sock:black,shoe:'#000000',hair:'#000000',edge:null,rim:'#000000',detail:'#000000'};}
 if(real){const shirt=role==='keeper'?['#76bc9a','#267a56','#123e32']:role==='defender'||opponent?['#c88665','#8f352b','#4b1c1a']:role==='referee'?['#f4dc81','#bd8b27','#72531c']:role==='coach'?['#8a9bab','#425367','#202d3b']:['#f6f5ee','#bfcbd0','#65767f'];return {skin:['#e8bf99','#b47d5c','#714b3a'],shirt,shorts:['#67717a','#29343b','#151b24'],sock:['#edece3','#b2b9bb','#64747a'],shoe:'#18212a',hair:'#262019',edge:'#263039',rim:accent,detail:'#4e6069'};}
 if(manga)return {skin:['#f3f2ed','#d6d3cc','#8d8b88'],shirt:['#fff','#b8bcc2','#535961'],shorts:['#9298a0','#323c46','#151a20'],sock:['#e5e7e9','#a9b0b4','#4b545e'],shoe:'#15191d',hair:'#17191c',edge:'#181c23',rim:'#f5f3ed',detail:'#51545a'};
 const shirt=role==='keeper'?['#92e5b5','#238d63','#104938']:role==='defender'||opponent?['#e5a06f','#9c462f','#4c211c']:role==='referee'?['#ffed95','#e9b728','#80601b']:role==='coach'?['#7e8eac','#3a4c63','#182431']:['#ffffff','#c3d4dc','#677f8f'];
 return {skin:['#f3cfac','#c68e69','#744b39'],shirt,shorts:['#657883','#25343e','#101c24'],sock:['#f4f5e9','#a3bac3','#42545d'],shoe:'#111d24',hair:'#17202a',edge:'#14242c',rim:accent,detail:'#768d92'};
}
function draw(c,opts){
 const {x=0,y=0,scale=1,facing=1,role='player',action='run',q=0,phase=0,style='silhouette',accent='#f5c950',opponent=false,rotation=0}=opts;
 const r=opts.pose||solve(role,action,q,phase),p=palettes(style,role,opponent,accent),sil=style==='silhouette',coach=role==='coach',real=style==='realistic';
 c.save();c.translate(x,y);c.scale(scale*facing,scale);c.rotate(rotation);c.translate(0,-r.floor);
 const bone=(a,b,ra,rb,col)=>segment(c,a,b,ra,rb,col,null);
 function leg(l,far){c.save();if(far&&!sil)c.globalAlpha*=.90;const thighEnd=[mix(l.hip[0],l.knee[0],.64),mix(l.hip[1],l.knee[1],.64)];
 bone(l.hip,thighEnd,16,13,p.shorts);bone(thighEnd,l.knee,12,8.6,coach?p.shorts:p.skin);
 ellipse(c,l.knee[0],l.knee[1],8.4,8.4,coach?p.shorts[1]:p.skin[1]);
 const sockTop=[mix(l.knee[0],l.ankle[0],.26),mix(l.knee[1],l.ankle[1],.26)];bone(l.knee,sockTop,8.8,10,coach?p.shorts:p.skin);bone(sockTop,l.ankle,10,5.8,coach?p.shorts:p.sock);
 c.save();c.translate(...l.ankle);c.rotate(-.04);shape(c,[[-7,-7],[5,-7],[10,-2],[24,1],[27,5],[23,9],[-8,9],[-11,5]],p.shoe,p.edge);
 if(!sil){c.fillStyle=p.rim;c.globalAlpha*=.85;c.fillRect(-7,7,29,2);if(!coach)for(let i=0;i<3;i++)c.fillRect(i*9-4,9,4,2);}c.restore();c.restore();}
 function arm(a,far){c.save();if(far&&!sil)c.globalAlpha*=.90;
 const sleeve=[mix(a.shoulder[0],a.elbow[0],.34),mix(a.shoulder[1],a.elbow[1],.34)];
 bone(a.shoulder,sleeve,12,10,p.shirt);bone(sleeve,a.elbow,9.2,6.8,coach?p.shirt:p.skin);ellipse(c,...a.elbow,6.7,6.7,p.skin[1]);bone(a.elbow,a.wrist,7.2,4.8,coach?p.shirt:p.skin);
 if(role==='keeper'){const gcol=sil?p.sock:['#f5f7ed','#cad8d6','#596b70'];bone(a.wrist,a.hand,8,9,gcol);c.save();c.translate(...a.hand);c.rotate(Math.atan2(a.hand[1]-a.wrist[1],a.hand[0]-a.wrist[0])-Math.PI/2);shape(c,[[-8,-6],[-10,3],[-8,13],[-3,16],[2,15],[7,12],[9,6],[13,3],[12,-2],[8,-1],[7,-8]],gcol[1],sil?null:'#435359',.65);if(!sil){c.fillStyle='#344b55';c.fillRect(-8,-8,16,4);for(let i=0;i<3;i++){c.fillStyle='#eef1e8';c.fillRect(-6+i*4,4,2,7);}}c.restore();}else{bone(a.wrist,a.hand,5.5,5.8,p.skin);ellipse(c,...a.hand,5.7,6.5,p.skin[1]);}c.restore();}
 leg(r.farLeg,true);arm(r.farArm,true);leg(r.nearLeg,false);
 // Filled torso spans shoulder and pelvis. Curved athletic outline, narrower waist, overlapping joints.
 const h=r.pelvis,s=r.chest,dx=s[0]-h[0],dy=s[1]-h[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
 const v=(o,w)=>[o[0]+nx*w,o[1]+ny*w];const waist=[mix(h[0],s[0],.25),mix(h[1],s[1],.25)];
 const top0=v(s,-24),top1=v(s,24),bottom0=v(h,-17),bottom1=v(h,17),w0=v(waist,-16),w1=v(waist,17);
 const g=c.createLinearGradient(...top0,...top1);g.addColorStop(0,p.shirt[2]);g.addColorStop(.52,p.shirt[1]);g.addColorStop(1,p.shirt[0]);
 c.beginPath();c.moveTo(...top0);c.quadraticCurveTo(s[0],s[1]-12,...top1);c.quadraticCurveTo(w1[0]+5,w1[1],...bottom1);c.quadraticCurveTo(h[0],h[1]+8,...bottom0);c.quadraticCurveTo(w0[0]-4,w0[1],...top0);c.closePath();c.fillStyle=g;c.fill();if(!sil){c.strokeStyle=p.edge;c.lineWidth=.6;c.stroke();}
 shape(c,[v(h,-19),v(h,19),shift(v(h,17),0,12),shift(v(h,-17),0,12)],p.shorts[1],p.edge);
 bone(s,r.neck,8,7,p.skin);arm(r.nearArm,false);
 c.save();c.translate(...r.head);c.rotate(r.headTilt*rad*.6);const hg=c.createLinearGradient(-15,-6,17,9);hg.addColorStop(0,p.skin[2]);hg.addColorStop(.55,p.skin[1]);hg.addColorStop(1,p.skin[0]);
 c.beginPath();c.moveTo(-14,-13);c.bezierCurveTo(-17,-30,8,-31,15,-18);c.quadraticCurveTo(19,-11,17,-3);c.lineTo(21,3);c.lineTo(16,6);c.quadraticCurveTo(15,21,4,22);c.quadraticCurveTo(-11,18,-14,5);c.closePath();c.fillStyle=hg;c.fill();if(!sil){c.strokeStyle=p.edge;c.lineWidth=.5;c.stroke();}
 c.beginPath();c.moveTo(-14,5);c.bezierCurveTo(-23,-9,-18,-28,-1,-30);c.bezierCurveTo(11,-32,23,-23,17,-11);c.lineTo(6,-19);c.quadraticCurveTo(-1,-9,-9,-12);c.lineTo(-9,3);c.closePath();c.fillStyle=p.hair;c.fill();
 if(!sil){ellipse(c,9,-4,2.6,1.3,p.hair);ellipse(c,-10,2,3,5,p.skin[1]);c.strokeStyle=p.skin[2];c.lineWidth=1;c.beginPath();c.moveTo(12,12);c.lineTo(16,11);c.stroke();}
 c.restore();c.shadowBlur=0;
 if(!sil){const at=v(s,13);c.save();c.translate(...at);c.rotate(r.lean*rad);c.fillStyle=p.rim;c.fillRect(-4,4,7,3);c.restore();c.save();c.globalAlpha=real?.32:.48;c.strokeStyle=p.detail;c.lineWidth=real?.8:1.2;const collar=v(s,0);c.beginPath();c.moveTo(collar[0]-9,collar[1]-2);c.quadraticCurveTo(collar[0],collar[1]+11,collar[0]+9,collar[1]-2);c.stroke();for(const f of [.24,.43]){const pt=[mix(h[0],s[0],f),mix(h[1],s[1],f)];c.beginPath();c.moveTo(pt[0]-13,pt[1]);c.quadraticCurveTo(pt[0]-4,pt[1]+5,pt[0]+4,pt[1]+2);c.stroke();}c.restore();}
 if(action==='card'){const h=r.nearArm.hand;c.fillStyle=sil?'#000000':'#f7d242';c.fillRect(h[0]-6,h[1]-20,13,21);}
 if(action==='whistle'){const h=r.nearArm.hand;c.fillStyle=sil?'#000000':'#c9d4d8';c.fillRect(h[0],h[1]-3,7,4);}
 c.restore();return r;
}
return {roleActions,tracks,sample,solve,draw,ik,targetLeg,targetArm};
});