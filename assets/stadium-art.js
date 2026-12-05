/* Procedural stadium artwork; deterministic and cached between animation frames. */
(function(root){
'use strict';
const PI=Math.PI,cache=new Map();
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function poly(c,ps,color){c.beginPath();ps.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=color;c.fill();}
function line(c,ps,color,w=1){c.beginPath();ps.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=w;c.stroke();}
function ellipse(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.fillStyle=color;c.fill();}
function vertical(c,y0,y1,colors){const g=c.createLinearGradient(0,y0,0,y1);colors.forEach(([t,v])=>g.addColorStop(t,v));return g;}
function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ellipse(c,x,y,r,r,g);}
function random(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};}
function vignette(c,X,Y,alpha=.55){const g=c.createRadialGradient(0,-Y*.15,Math.min(X,Y)*.38,0,0,Math.hypot(X,Y));g.addColorStop(0,'#00000000');g.addColorStop(1,'rgba(0,0,0,'+alpha+')');rect(c,-X,-Y,2*X,2*Y,g);}
function floor(c,X,Y,ground,day,street=false){
 const horizon=ground-48;rect(c,-X,horizon,2*X,Y-horizon,vertical(c,horizon,Y,street?[[0,'#3d4349'],[1,'#14191f']]:day?[[0,'#528a42'],[.5,'#326a2a'],[1,'#173b23']]:[[0,'#2a653b'],[.35,'#153c29'],[1,'#071d17']]));
 for(let i=0;i<10;i++){const z=i/10,z1=(i+1)/10,y0=horizon+(Y-horizon)*z*z,y1=horizon+(Y-horizon)*z1*z1;if(i%2===0)rect(c,-X,y0,2*X,y1-y0,street?'#ffffff06':'#d6f6a40b');}
 const rand=random(765);for(let i=0;i<1500;i++){const y=horizon+rand()*(Y-horizon),z=(y-horizon)/(Y-horizon),x=(rand()*2-1)*X;rect(c,x,y,.5+z*1.2,.3+z*1.2,rand()>.5?'#c6e0a019':'#030e091c');}
 if(!street){line(c,[[-X,ground+9],[X,ground+9]],day?'#d2e8c1b0':'#bce1b689',1.6);
 line(c,[[0,horizon],[0,Y]],'#d5eac58a',1.4);c.beginPath();c.ellipse(0,ground+30,Math.min(210,X*.75),33,0,0,2*PI);c.strokeStyle='#d9f2c06e';c.lineWidth=1.6;c.stroke();}
 else {line(c,[[-X,ground+8],[X,ground+8]],'#d1c6a17c',2);for(let i=-4;i<=4;i++)line(c,[[i*X*.16,horizon],[i*X*.45,Y]],'#202932',1);}
}
function stand(c,X,Y,ground,day,accent){
 const colors=day?['#dce3d9','#6f7e81','#344a50','#aec1b9']:['#273b42','#131f29','#111b23','#49645f'];
 rect(c,-X,-Y,2*X,Y+ground,vertical(c,-Y,ground,day?[[0,'#426fa1'],[.55,'#a5c5d9'],[1,'#5b777b']]:[[0,'#060d1d'],[.45,'#182d3b'],[1,'#405450']]));
 if(day){glow(c,-X*.55,-Y*.58,200,'#fff6cb99');const rnd=random(10);for(let i=0;i<15;i++){const x=(rnd()*2-1)*X,y=-Y*.9+rnd()*Y*.25;ellipse(c,x,y,40+rnd()*95,4+rnd()*12,'#ffffff13');}}
 const curve=x=>18*Math.pow(x/X,2);
 const band=(y0,y1,color)=>{c.beginPath();c.moveTo(-X,y0+curve(-X));c.quadraticCurveTo(0,y0-18,X,y0+curve(X));c.lineTo(X,y1+curve(X));c.quadraticCurveTo(0,y1-18,-X,y1+curve(-X));c.closePath();c.fillStyle=color;c.fill();};
 band(-Y*.78,-Y*.53,colors[0]);band(-Y*.53,-Y*.43,colors[2]);band(-Y*.43,-25,colors[1]);band(-25,-9,colors[2]);band(-9,ground-51,colors[1]);
 const rnd=random(233);for(const [a,b,rows] of [[-Y*.43,-29,8],[-5,ground-56,6]]){
 for(let r=0;r<rows;r++){const y=a+(b-a)*r/rows;band(y,y+2,colors[2]);const step=6+r*.28;for(let x=-X+3;x<X;x+=step){const xx=x+(rnd()-.5)*4,yy=y+curve(xx)+rnd()*3;const color=day?['#d8d6bc','#7f9ca4','#49545e','#dadde4','#a76d49']:['#516968','#839b98','#233440','#bdc2aa','#ad864b'];ellipse(c,xx,yy,1.25+r*.06,1.6,color[Math.floor(rnd()*color.length)]);rect(c,xx-1.4,yy+1,2.8,2,color[Math.floor(rnd()*color.length)]);}}}
 // aisles, rails and LED fascia
 for(let i=-4;i<=4;i++){const x=i*X/4;poly(c,[[x-3,-Y*.43+curve(x)],[x+3,-Y*.43+curve(x)],[x*1.1+8,-25+curve(x)],[x*1.1-8,-25+curve(x)]],colors[2]);poly(c,[[x-4,-6+curve(x)],[x+4,-6+curve(x)],[x*1.05+7,ground-52+curve(x)],[x*1.05-7,ground-52+curve(x)]],colors[2]);}
 band(-27,-18,day?'#bfd0d2':'#88b1b3');band(ground-55,ground-40,'#081118');band(ground-53,ground-43,day?'#294e67':'#123b32');
 for(let x=-X;x<X;x+=85){rect(c,x,ground-51,74,7,day?'#a1c9c74f':accent+'55');rect(c,x+8,ground-49,32,2,day?'#e7f3e8a0':'#d7ead18c');}
 // Stadium roof lattice and floodlight banks.
 for(let side of [-1,1]){const x=side*X*.70,y=-Y*.66;line(c,[[side*X,-Y*.92],[x,y],[side*X*.28,-Y*.8]],colors[2],6);for(let i=0;i<4;i++){const xx=side*X*(.35+i*.15);line(c,[[xx,-Y],[xx-side*25,-Y*.67]],colors[3],2);}
 if(!day){c.save();c.globalCompositeOperation='screen';const beam=c.createLinearGradient(x,y,x-side*X*.27,ground+10);beam.addColorStop(0,'#b5d5ff32');beam.addColorStop(.7,'#b5d5ff08');beam.addColorStop(1,'#b5d5ff00');poly(c,[[x-30,y],[x+30,y],[x+X*.55,ground+20],[x-X*.55,ground+20]],beam);glow(c,x,y,100,'#cce5ff42');c.restore();}
 rect(c,x-49,y-13,98,26,colors[2]);for(let i=0;i<7;i++)for(let j=0;j<2;j++){const xx=x-39+i*13,yy=y-6+j*12;rect(c,xx-4,yy-3,8,6,day?'#f4f1df':'#f0faff');}}
 floor(c,X,Y,ground,day);vignette(c,X,Y,day?.22:.43);
}
function tunnel(c,X,Y,ground){
 rect(c,-X,-Y,2*X,2*Y,vertical(c,-Y,Y,[[0,'#1c2938'],[.52,'#101b25'],[1,'#070c12']]));
 const vx=0,vy=-28;for(const d of [-1,1]){poly(c,[[d*X,-Y],[d*X,ground+40],[d*X*.13,vy+45],[d*X*.13,vy-65]],d===1?'#23333f':'#182733');
 for(let i=0;i<8;i++){const f=Math.pow(.76,i),xx=d*X*f;line(c,[[xx,ground*f],[xx,-Y*f],[d*X*.13,vy-65]],'#0a141d',6*f);line(c,[[xx,-Y*f],[xx*.75,-Y*f]],'#8ba6b3',3*f);}
 const g=c.createLinearGradient(d*X,-Y,d*X*.12,vy);g.addColorStop(0,'#c4e3ff80');g.addColorStop(1,'#c4e3ff00');poly(c,[[d*X*.96,-Y*.64],[d*X*.92,-Y*.62],[d*X*.13,vy-55],[d*X*.12,vy-61]],g);}
 rect(c,-X*.13,vy-65,X*.26,110,'#b6dce6');glow(c,0,vy,Math.min(X,Y)*.58,'#c7e5ff75');floor(c,X,Y,ground,false,true);
 for(let i=-3;i<=3;i++)line(c,[[i*X*.055,vy+45],[i*X*.48,Y]],'#61727f40',2);vignette(c,X,Y,.62);
}
function street(c,X,Y,ground){
 rect(c,-X,-Y,2*X,2*Y,vertical(c,-Y,ground,[[0,'#17243b'],[.7,'#956757'],[1,'#3e4650']]));
 const rnd=random(87);for(let x=-X;x<X;){const w=34+rnd()*67,h=70+rnd()*120,y=ground-62-h;rect(c,x,y,w,h,'#28333d');for(let yy=y+12;yy<ground-72;yy+=16)for(let xx=x+7;xx<x+w-7;xx+=13)if(rnd()>.42)rect(c,xx,yy,5,7,rnd()>.8?'#eac2828c':'#141d28');x+=w+3;}
 rect(c,-X,ground-80,2*X,36,'#313b41');for(let x=-X;x<X;x+=18){line(c,[[x,-Y*.22],[x,ground-48]],'#9aa8ac36',.9);line(c,[[x,-Y*.22],[x+65,ground-48]],'#b0bac735',.7);line(c,[[x,-Y*.22],[x-65,ground-48]],'#b0bac735',.7);}
 for(let d of [-1,1]){const x=d*X*.76;line(c,[[x,ground-45],[x,-Y*.55],[x-d*34,-Y*.55]],'#121b27',5);glow(c,x-d*34,-Y*.55,85,'#ffe2ac65');rect(c,x-d*34-13,-Y*.55-4,26,6,'#ffecd0');}
 floor(c,X,Y,ground,false,true);vignette(c,X,Y,.48);
}
function black(c,X,Y,ground,accent){
 rect(c,-X,-Y,2*X,2*Y,vertical(c,-Y,Y,[[0,'#02070d'],[.58,'#142029'],[1,'#020506']]));
 glow(c,0,-Y*.12,Math.min(X,Y)*.9,'#38736445');glow(c,-X*.62,-Y*.25,Math.min(X,Y)*.7,accent+'23');rect(c,-X,ground-20,2*X,Y-ground+20,vertical(c,ground-20,Y,[[0,'#18292d'],[1,'#030607']]));
 const g=c.createRadialGradient(0,ground,0,0,ground,Math.min(X,Y)*.78);g.addColorStop(0,'#bcd7cd30');g.addColorStop(1,'#bcd7cd00');ellipse(c,0,ground,Math.min(X,Y)*.78,44,g);vignette(c,X,Y,.65);
}
function paint(c,s,X,Y,ground){
 if(s.scene==='night'||s.scene==='day')stand(c,X,Y,ground,s.scene==='day',s.accent);
 else if(s.scene==='tunnel')tunnel(c,X,Y,ground);
 else if(s.scene==='street')street(c,X,Y,ground);
 else black(c,X,Y,ground,s.accent);
}
function draw(c,s,X,Y,ground){
 const key=[s.scene,X,Y,ground,s.accent].join('|');let layer=cache.get(key);
 if(!layer){if(typeof document==='undefined'){paint(c,s,X,Y,ground);return;}layer=document.createElement('canvas');const ratio=Math.min(2,1920/(2*X),1920/(2*Y));layer.width=Math.round(2*X*ratio);layer.height=Math.round(2*Y*ratio);const l=layer.getContext('2d');l.translate(layer.width/2,layer.height/2);l.scale(layer.width/(2*X),layer.height/(2*Y));paint(l,s,X,Y,ground);if(cache.size>=5)cache.delete(cache.keys().next().value);cache.set(key,layer);}
 c.drawImage(layer,-X,-Y,2*X,2*Y);
}
function branded(c,s,X,Y,p,style){
 rect(c,-X,-Y,2*X,2*Y,vertical(c,-Y,Y,[[0,'#060b14'],[.55,style==='clean'?'#111d21':'#18372e'],[1,'#050a0b']]));
 glow(c,-X*.35,-Y*.2,Math.max(X,Y)*.8,s.accent+'1a');glow(c,X*.45,Y*.35,Math.min(X,Y)*.9,'#3cc48724');
 if(style!=='clean'){c.save();c.globalAlpha=.13;for(let i=-10;i<=10;i++){const x=i*100+(p*40)%100;line(c,[[x,-Y],[x-180,Y]],s.accent,1.4);}if(style==='grid'){for(let y=-Y;y<Y;y+=55)line(c,[[-X,y],[X,y]],'#76cdb2',.8);}c.restore();}
 vignette(c,X,Y,.6);
}
root.StadiumArt={draw,branded,paint};
})(typeof globalThis!=='undefined'?globalThis:this);