/* Volumetric procedural athlete mesh; no network or downloaded assets.
 * The connected ring surfaces follow the spatial skeleton on every frame.
 * CPU projection + depth-sorted faces, with diffuse/ambient lighting and toon styles.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.VolumeAthlete=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const PI=Math.PI,add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=(v,f=[1,0,0])=>Math.hypot(...v)>1e-7?mul(v,1/Math.hypot(...v)):f,lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const yaw=(p,a)=>[p[0]*Math.cos(a)-p[2]*Math.sin(a),p[1],p[0]*Math.sin(a)+p[2]*Math.cos(a)];
function view(mode,t,frame){
 const az=mode==='front'?1.18:mode==='reverse'?-.70:mode==='orbit'?.32+.55*Math.sin(PI*t):mode==='low'?.26:.30;
 const el=mode==='low'?.065:mode==='front'?.22:.19,zoom=mode==='detail'?1.55:mode==='zoom'?1+.20*t:1;
 const target=mode==='detail'&&frame.ballWorld?lerp(frame.a.world.pelvis,frame.ballWorld,.72):frame.a.world.pelvis;
 const track=['track','detail','zoom'].includes(mode)?(target[0]*Math.cos(az)+target[2]*Math.sin(az))*(mode==='detail'?.9:.28):0;
 const up=mode==='detail'?Math.max(24,target[1])*.52:0;
 return {az,el,zoom,track,up,mode};
}
function camera(v,cam){const c=Math.cos(cam.az),s=Math.sin(cam.az),x=v[0]*c+v[2]*s,z=-v[0]*s+v[2]*c;const y=v[1]*Math.cos(cam.el)-z*Math.sin(cam.el),d=v[1]*Math.sin(cam.el)+z*Math.cos(cam.el);return [x,y,d];}
function projection(v,cam,sc,ground){const p=camera(v,cam),pers=clamp(1+p[2]/1400,.74,1.27),k=sc*cam.zoom*pers;return {x:(p[0]-cam.track)*k,y:ground-(p[1]-cam.up)*k,depth:p[2],scale:k};}
function rgb(hex){return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];}
const skin='#c99470',kit={player:'#dce8ec',defender:'#b75d37',keeper:'#36846f',coach:'#43556b',referee:'#e6be42'};
function palette(role,opponent,style,accent){return {skin:rgb(skin),shirt:rgb(opponent&&role==='player'?kit.defender:kit[role]||kit.player),shorts:rgb(role==='coach'?'#344457':'#23313b'),sock:rgb('#d8e3df'),shoe:rgb('#18272d'),hair:rgb('#241f1e'),trim:rgb(accent||'#eac24b'),glove:rgb('#dce7e4'),eye:rgb('#26323a')};}
function geometry(a,style='realistic',accent='#eac24b',opponent=false){
 const faces=[],p=palette(a.role,opponent,style,accent),coach=a.role==='coach',keeper=a.role==='keeper',sil=style==='silhouette';
 const forward=yaw([1,0,0],a.heading),side=yaw([0,0,1],a.heading),up=unit(sub(a.chest,a.pelvis),[0,1,0]);
 function face(vs,col){faces.push({v:vs,color:sil?[0,0,0]:col});}
 // Closed tube rings, aligned using a stable reference axis; joint rings share vertices.
 function tube(points,radii,materials,ref=side,N=10){
 const rings=points.map((pt,i)=>{const axis=unit(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]),up);let u=unit(sub(ref,mul(axis,dot(ref,axis))),[0,0,1]);if(Math.abs(dot(u,axis))>.95)u=unit(cross(axis,[1,0,0]),[0,0,1]);const v=unit(cross(axis,u),forward);const r=radii[i];return Array.from({length:N},(_,j)=>{const t=2*PI*j/N;return add(pt,add(mul(u,Math.cos(t)*(Array.isArray(r)?r[0]:r)),mul(v,Math.sin(t)*(Array.isArray(r)?r[1]:r))));});});
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++)face([rings[i][j],rings[i][(j+1)%N],rings[i+1][(j+1)%N],rings[i+1][j]],materials[Math.min(i,materials.length-1)]);
 for(let j=0;j<N;j++){face([points[0],rings[0][(j+1)%N],rings[0][j]],materials[0]);face([points.at(-1),rings.at(-1)[j],rings.at(-1)[(j+1)%N]],materials.at(-1));}}
 function ellipsoid(center,radii,col,axes=[forward,up,side],N=12,M=7){const rings=[];for(let i=0;i<=M;i++){const t=-PI/2+PI*i/M;rings.push(Array.from({length:N},(_,j)=>{const f=2*PI*j/N;return add(center,add(add(mul(axes[0],radii[0]*Math.cos(t)*Math.cos(f)),mul(axes[1],radii[1]*Math.sin(t))),mul(axes[2],radii[2]*Math.cos(t)*Math.sin(f))));}));}for(let i=0;i<M;i++)for(let j=0;j<N;j++)face([rings[i][j],rings[i][(j+1)%N],rings[i+1][(j+1)%N],rings[i+1][j]],col);}
 const hip=a.pelvis,chest=a.chest,neck=a.neck,head=a.head,cloth=a.clothMotion||0;
 if(a.action==='bicycle'||a.action==='corner'){
 tube([add(hip,mul(up,-12)),hip,lerp(hip,chest,.21)],[[18,13],[21,15],[20,14]],[p.shorts,p.shorts],side,16);
 // Hem and chest rings shift and bulge with the turn, producing secondary fabric motion.
 const ripple=cloth*Math.sin(a.t*31),hem=add(add(hip,mul(up,7+2*ripple)),mul(forward,3*cloth));
 tube([hem,add(lerp(hip,chest,.26),mul(side,2*ripple)),lerp(hip,chest,.45),add(lerp(hip,chest,.68),mul(forward,-2*cloth)),chest,lerp(chest,neck,.56)],[[22+2*cloth,16+2*ripple],[21+cloth,15],[18,14+cloth],[24,15],[25,14],[10,9]],[p.shirt,p.shirt,p.shirt,p.shirt,p.shirt],side,20);
 tube([lerp(chest,neck,.30),lerp(chest,neck,.62)],[[13,10],[10,8]],[p.trim],side,16);
 }else tube([add(hip,mul(up,-10)),hip,lerp(hip,chest,.34),lerp(hip,chest,.68),chest,lerp(chest,neck,.6)],[[18,12],[21,15],[17,12],[23,14],[25,13],[9,8]],[p.shorts,p.shirt,p.shirt,p.shirt,p.shirt],side,16);
 tube([chest,neck,lerp(neck,head,.5)],[8,7,7],[p.skin,p.skin],side,10);
 const hUp=a.faceUp||unit(sub(head,neck),up),hFront=a.faceForward||unit(cross(hUp,side),forward);const hAxes=[hFront,hUp,side];
 if(a.action==='bicycle'||a.action==='corner'){ellipsoid(head,[13,18,12.8],p.skin,hAxes,20,12);ellipsoid(add(head,add(mul(hUp,-10),mul(hFront,3))),[11,8,10.6],p.skin,hAxes,16,8);ellipsoid(add(head,add(mul(hFront,10.5),mul(hUp,-11))),[5.5,5.4,6.1],p.skin,hAxes,12,7);ellipsoid(add(head,add(mul(hUp,11),mul(hFront,-3))),[13.6,10.6,13.4],p.hair,hAxes,20,10);for(let j=0;j<5;j++){const f=(j-2)*3.2;ellipsoid(add(head,add(mul(hUp,17+Math.sin(j)*1.8),add(mul(hFront,1.5+j*.65),mul(side,f)))),[7.5,4.1+j*.25,4.2],p.hair,hAxes,10,6);}ellipsoid(add(head,add(mul(hFront,-9),mul(hUp,2))),[5.4,12,11.8],p.hair,hAxes,14,7);}else{ellipsoid(head,[13.8,19,13.2],p.skin,hAxes,14,9);ellipsoid(add(head,mul(hUp,8)),[14.2,13,13.7],p.hair,hAxes,14,6);}
 ellipsoid(add(head,add(mul(hFront,12.5),mul(hUp,-2))),[4.8,4.8,3.4],p.skin,hAxes,10,6);
 for(const sign of [-1,1]){ellipsoid(add(head,add(mul(side,sign*6.2),add(mul(hFront,12),mul(hUp,1)))),[1.3,1.25,2.3],p.eye,hAxes,8,4);ellipsoid(add(head,mul(side,sign*13)),[3,5,2.5],p.skin,hAxes,8,4);}
 for(let i=0;i<2;i++){
 const l=a.legs[i],arm=a.arms[i],k=i===0?'R':'L';
 // Continuous thigh/knee/calf ring surface; socks and shorts are material bands.
 tube([l.hip,lerp(l.hip,l.knee,.25),lerp(l.hip,l.knee,.65),l.knee,lerp(l.knee,l.ankle,.24),lerp(l.knee,l.ankle,.49),l.ankle],[[13,14],[15,14],[11,12],[8,8],[9,9],[10,10],[5.8,6]],[p.shorts,p.shorts,coach?p.shorts:p.skin,coach?p.shorts:p.skin,coach?p.shorts:p.sock,coach?p.shorts:p.sock],side,12);
 const shoeDir=unit(sub(l.toe,l.ankle),forward),shoeUp=unit(cross(side,shoeDir),[0,1,0]);
 ellipsoid(lerp(l.ankle,l.toe,.58),[17,5.8,7.2],p.shoe,[shoeDir,shoeUp,side],12,6);
 tube([add(l.ankle,[0,-3,0]),add(l.toe,[0,1,0])],[4.7,4.8],[p.trim],side,8);
 tube([arm.shoulder,lerp(arm.shoulder,arm.elbow,.32),lerp(arm.shoulder,arm.elbow,.57),arm.elbow,lerp(arm.elbow,arm.wrist,.45),arm.wrist],[11.5,10,8.2,6.5,7,4.5],[p.shirt,p.shirt,coach?p.shirt:p.skin,coach?p.shirt:p.skin,coach?p.shirt:p.skin],side,10);
 const handDir=unit(sub(arm.hand,arm.wrist),forward),handUp=unit(cross(side,handDir),up),hcol=keeper?p.glove:p.skin;
 ellipsoid(arm.hand,[keeper?10:6,keeper?5.5:4.2,keeper?7.5:5.3],hcol,[handDir,handUp,side],10,6);
 for(let f=0;f<5;f++){const nodes=[a.nodes[k+'Finger'+f+'_0'],a.nodes[k+'Finger'+f+'_1'],a.nodes[k+'Finger'+f+'_2']];if(nodes.every(Boolean))tube([lerp(arm.hand,nodes[0],.5),...nodes],[keeper?2.2:1.5,keeper?2.1:1.4,keeper?1.8:1.2,keeper?1.3:.9],[hcol,hcol,hcol],side,5);}
 if(keeper)tube([lerp(arm.elbow,arm.wrist,.87),arm.wrist],[7,7],[p.trim],side,8);
 }
 if(a.action==='card'){const h=a.arms[0].hand;const v=[add(h,[0,0,-7]),add(h,[0,22,-7]),add(h,[0,22,7]),add(h,[0,0,7])];face(v,sil?[0,0,0]:rgb('#f4cf36'));}
 return faces;
}
function draw(c,actors,cam,sc,ground,style,accent){
 const light=unit([-0.5,.8,.65]),all=[];
 for(const [i,a] of actors.entries())for(const f of geometry(a,style,accent,i>0)){const pts=f.v.map(p=>projection(p,cam,sc,ground));const normal=unit(cross(sub(f.v[1],f.v[0]),sub(f.v[2],f.v[0])));const diffuse=Math.abs(dot(normal,light));let shade=.53+.47*diffuse;if(style==='anime'||style==='manga')shade=shade>.84?1:shade>.68?.78:.55;let col=f.color.map(v=>Math.round(clamp(v*shade,0,255)));if(style==='manga'){const grey=Math.round((col[0]*.3+col[1]*.59+col[2]*.11));col=[grey,grey,grey];}if(style==='silhouette')col=[0,0,0];all.push({pts,depth:pts.reduce((n,p)=>n+p.depth,0)/pts.length,color:'rgb('+col.join(',')+')'});}
 all.sort((a,b)=>a.depth-b.depth);c.save();c.lineJoin='round';c.lineWidth=.6;
 for(const f of all){c.beginPath();for(const [i,p] of f.pts.entries())i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);c.closePath();c.fillStyle=f.color;c.strokeStyle=f.color;c.fill();c.stroke();}c.restore();
}
return {geometry,draw,view,projection,camera};
});