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
const roleActions={player:['run','dribble','shoot','bicycle','celebrate','jump'],keeper:['save','dive','block','jump'],defender:['mark','block','slide','collision','jump'],referee:['walk','card','whistle'],coach:['walk','signal','celebrate']};
function sample(action,q,phase=0){const track=tracks[action]||tracks.run;let t=['run','dribble','walk','mark'].includes(action)?((phase/(2*PI))%1+1)%1:clamp(q);let i=1;while(i<track.length-1&&t>track[i][0])i++;const [a,p]=track[i-1],[b,r]=track[i];const u=smooth(clamp((t-a)/(b-a)));return p.map((v,k)=>mix(v,r[k],u));}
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
 const sil=style==='silhouette',manga=style==='manga',energy=style==='energy';
 if(sil)return {skin:['#23302f','#111a1b','#070c10'],shirt:['#263b37','#101d1d','#060c10'],shorts:['#182729','#0d171a','#04080b'],sock:['#253330','#111e20','#070d10'],shoe:'#0a1317',hair:'#050a0d',edge:'#91b6a1',rim:opponent?'#6faaa7':accent,detail:'#405b51'};
 if(energy)return {skin:['#467d65','#184237','#071d1a'],shirt:['#4caa72','#174d37','#08271e'],shorts:['#386d56','#103626','#061810'],sock:['#5ca47e','#235b42','#10251b'],shoe:'#0a1f17',hair:'#081b17',edge:'#83f6ad',rim:'#74ff75',detail:'#96f9c0'};
 if(manga)return {skin:['#f3f2ed','#d6d3cc','#8d8b88'],shirt:['#fff','#b8bcc2','#535961'],shorts:['#9298a0','#323c46','#151a20'],sock:['#e5e7e9','#a9b0b4','#4b545e'],shoe:'#15191d',hair:'#17191c',edge:'#181c23',rim:'#f5f3ed',detail:'#51545a'};
 const shirt=role==='keeper'?['#92e5b5','#238d63','#104938']:role==='defender'||opponent?['#e5a06f','#9c462f','#4c211c']:role==='referee'?['#ffed95','#e9b728','#80601b']:role==='coach'?['#7e8eac','#3a4c63','#182431']:['#ffffff','#c3d4dc','#677f8f'];
 return {skin:['#f3cfac','#c68e69','#744b39'],shirt,shorts:['#657883','#25343e','#101c24'],sock:['#f4f5e9','#a3bac3','#42545d'],shoe:'#111d24',hair:'#17202a',edge:'#14242c',rim:accent,detail:'#768d92'};
}
function draw(c,opts){
 const {x=0,y=0,scale=1,facing=1,role='player',action='run',q=0,phase=0,style='silhouette',accent='#f5c950',opponent=false,rotation=0}=opts;
 const r=solve(role,action,q,phase),p=palettes(style,role,opponent,accent),sil=style==='silhouette',coach=role==='coach';
 c.save();c.translate(x,y);c.scale(scale*facing,scale);c.rotate(rotation);c.translate(0,-r.floor);
 const rim=style==='energy'||sil;
 if(rim){c.shadowColor=p.rim;c.shadowBlur=style==='energy'?8:2;}
 const bone=(a,b,ra,rb,col)=>segment(c,a,b,ra,rb,col,p.edge);
 function leg(l,far){c.save();if(far)c.globalAlpha*=.83;const thighEnd=[mix(l.hip[0],l.knee[0],.64),mix(l.hip[1],l.knee[1],.64)];
 bone(l.hip,thighEnd,16,13,p.shorts);bone(thighEnd,l.knee,12,8.6,coach?p.shorts:p.skin);
 ellipse(c,l.knee[0],l.knee[1],8.4,8.4,coach?p.shorts[1]:p.skin[1]);
 const sockTop=[mix(l.knee[0],l.ankle[0],.26),mix(l.knee[1],l.ankle[1],.26)];bone(l.knee,sockTop,8.8,10,coach?p.shorts:p.skin);bone(sockTop,l.ankle,10,5.8,coach?p.shorts:p.sock);
 c.save();c.translate(...l.ankle);c.rotate(-.04);shape(c,[[-7,-7],[5,-7],[10,-2],[24,1],[27,5],[23,9],[-8,9],[-11,5]],p.shoe,p.edge);
 c.fillStyle=p.rim;c.globalAlpha*=.85;c.fillRect(-7,7,29,2);if(!coach)for(let i=0;i<3;i++)c.fillRect(i*9-4,9,4,2);c.restore();c.restore();}
 function arm(a,far){c.save();if(far)c.globalAlpha*=.82;
 const sleeve=[mix(a.shoulder[0],a.elbow[0],.34),mix(a.shoulder[1],a.elbow[1],.34)];
 bone(a.shoulder,sleeve,12,10,p.shirt);bone(sleeve,a.elbow,9.2,6.8,coach?p.shirt:p.skin);ellipse(c,...a.elbow,6.7,6.7,p.skin[1]);bone(a.elbow,a.wrist,7.2,4.8,coach?p.shirt:p.skin);
 if(role==='keeper'){bone(a.wrist,a.hand,8,8,p.sock);ellipse(c,...a.hand,8,9,p.sock[0]);}else{bone(a.wrist,a.hand,5.5,5.8,p.skin);ellipse(c,...a.hand,5.7,6.5,p.skin[1]);}c.restore();}
 leg(r.farLeg,true);arm(r.farArm,true);leg(r.nearLeg,false);
 // Filled torso spans shoulder and pelvis. Curved athletic outline, narrower waist, overlapping joints.
 const h=r.pelvis,s=r.chest,dx=s[0]-h[0],dy=s[1]-h[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
 const v=(o,w)=>[o[0]+nx*w,o[1]+ny*w];const waist=[mix(h[0],s[0],.25),mix(h[1],s[1],.25)];
 const top0=v(s,-24),top1=v(s,24),bottom0=v(h,-17),bottom1=v(h,17),w0=v(waist,-16),w1=v(waist,17);
 const g=c.createLinearGradient(...top0,...top1);g.addColorStop(0,p.shirt[2]);g.addColorStop(.52,p.shirt[1]);g.addColorStop(1,p.shirt[0]);
 c.beginPath();c.moveTo(...top0);c.quadraticCurveTo(s[0],s[1]-12,...top1);c.quadraticCurveTo(w1[0]+5,w1[1],...bottom1);c.quadraticCurveTo(h[0],h[1]+8,...bottom0);c.quadraticCurveTo(w0[0]-4,w0[1],...top0);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=p.edge;c.lineWidth=1;c.stroke();
 shape(c,[v(h,-19),v(h,19),shift(v(h,17),0,12),shift(v(h,-17),0,12)],p.shorts[1],p.edge);
 bone(s,r.neck,8,7,p.skin);arm(r.nearArm,false);
 c.save();c.translate(...r.head);c.rotate(r.headTilt*rad*.6);const hg=c.createLinearGradient(-15,-6,17,9);hg.addColorStop(0,p.skin[2]);hg.addColorStop(.55,p.skin[1]);hg.addColorStop(1,p.skin[0]);
 c.beginPath();c.moveTo(-14,-13);c.bezierCurveTo(-17,-30,8,-31,15,-18);c.quadraticCurveTo(19,-11,17,-3);c.lineTo(21,3);c.lineTo(16,6);c.quadraticCurveTo(15,21,4,22);c.quadraticCurveTo(-11,18,-14,5);c.closePath();c.fillStyle=hg;c.fill();c.strokeStyle=p.edge;c.lineWidth=.8;c.stroke();
 c.beginPath();c.moveTo(-14,5);c.bezierCurveTo(-23,-9,-18,-28,-1,-30);c.bezierCurveTo(11,-32,23,-23,17,-11);c.lineTo(6,-19);c.quadraticCurveTo(-1,-9,-9,-12);c.lineTo(-9,3);c.closePath();c.fillStyle=p.hair;c.fill();
 if(!sil){ellipse(c,9,-4,2.6,1.3,p.hair);ellipse(c,-10,2,3,5,p.skin[1]);c.strokeStyle=p.skin[2];c.lineWidth=1;c.beginPath();c.moveTo(12,12);c.lineTo(16,11);c.stroke();}
 c.restore();c.shadowBlur=0;
 if(!sil){const at=v(s,13);c.save();c.translate(...at);c.rotate(r.lean*rad);c.fillStyle=p.rim;c.fillRect(-4,4,7,3);c.restore();}
 if(action==='card'){const h=r.nearArm.hand;c.fillStyle='#f7d242';c.fillRect(h[0]-6,h[1]-20,13,21);}
 if(action==='whistle'){const h=r.nearArm.hand;c.fillStyle='#c9d4d8';c.fillRect(h[0],h[1]-3,7,4);}
 c.restore();return r;
}
return {roleActions,tracks,sample,solve,draw};
});