import * as THREE from './three.module.min.js';
import {sampleStory,sampleCarousel,centeredZoom,ease} from './choreography.js?v=7';
import {createSeamlessLoop} from './audio-loop.js?v=6';
const $=id=>document.getElementById(id);
let renderer,scene,camera,started=false,startAt=0,pausedAt=0,lastT=0;
const gold=0xe6b660,cream=0xf5ead9,red=0xc42642;
const material=(color,roughness=.55,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const mats={coat:material(red),trim:material(cream,.9),skin:material(0xf1c7aa,.8),boots:material(0x241d25,.4),belt:material(0x35212d,.6),gold:material(gold,.28,.75),eye:material(0x241a22),blush:material(0xe9a0a1),mouth:material(0x8c3647)};
const sphereGeo=new THREE.SphereGeometry(1,20,14),cylinderGeo=new THREE.CylinderGeometry(1,1,1,12),yAxis=new THREE.Vector3(0,1,0);
function ball(parent,mat,x,y,z,sx,sy=sx,sz=sx){const m=new THREE.Mesh(sphereGeo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(parent,mat,x,y,z,w,h,d){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function link(parent,mat,a,b,r){const m=new THREE.Mesh(cylinderGeo,mat);poseLink(m,a,b,r);m.castShadow=true;parent.add(m);return m}
function poseLink(m,a,b,r){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),v=bv.clone().sub(av);m.position.copy(av.add(bv).multiplyScalar(.5));m.quaternion.setFromUnitVectors(yAxis,v.clone().normalize());m.scale.set(r,v.length(),r)}
function tube(parent,points,r,mat){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const m=new THREE.Mesh(new THREE.TubeGeometry(curve,32,r,7,false),mat);parent.add(m);return m}
function glowTexture(snow=false){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');if(snow){x.strokeStyle='#fff';x.lineWidth=2.4;x.translate(32,32);for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,23);x.moveTo(0,12);x.lineTo(-5,17);x.moveTo(0,12);x.lineTo(5,17);x.stroke()}}else{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,234,167,.9)');g.addColorStop(.4,'rgba(255,207,115,.2)');g.addColorStop(1,'rgba(255,200,100,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}return new THREE.CanvasTexture(c)}
const lampTex=glowTexture(),snowTex=glowTexture(true);
function sprite(parent,color,x,y,z,size=.4){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:lampTex,color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(x,y,z);m.scale.setScalar(size);parent.add(m);return m}
function roundedGeometry(w,h,d,r=.1){const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,d-r*2),bevelEnabled:true,bevelSize:r/2,bevelThickness:r,bevelSegments:3,curveSegments:5,steps:1});g.center();return g}
function rounded(parent,mat,w,h,d,r=.1){const m=new THREE.Mesh(roundedGeometry(w,h,d,r),mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function makeSanta(){
 const g=new THREE.Group();
 const legs=[];
 for(const sign of [-1,1]){const pivot=new THREE.Group();pivot.position.set(sign*.29,.95,0);g.add(pivot);link(pivot,mats.coat,[0,0,0],[0,-.55,0],.2);ball(pivot,mats.trim,0,-.58,0,.21,.09,.22);ball(pivot,mats.boots,0,-.79,.14,.24,.16,.37);legs.push(pivot)}
 ball(g,mats.coat,0,1.52,0,.72,.78,.57);box(g,mats.belt,0,1.26,.08,1.38,.15,.95);const buckle=rounded(g,mats.gold,.3,.25,.09,.04);buckle.position.set(0,1.26,.59);box(g,mats.belt,0,1.26,.648,.15,.1,.015);
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ball(g,mats.trim,Math.cos(a)*.65,.91,Math.sin(a)*.49,.135)}
 ball(g,mats.skin,0,2.54,0,.53,.56,.49);ball(g,mats.skin,-.51,2.52,0,.1,.15,.1);ball(g,mats.skin,.51,2.52,0,.1,.15,.1);
 ball(g,mats.trim,0,2.22,.28,.44,.47,.35);for(const sign of [-1,1]){ball(g,mats.trim,sign*.34,2.36,.32,.22,.28,.22);ball(g,mats.eye,sign*.17,2.65,.445,.043,.06,.03);ball(g,mats.blush,sign*.34,2.46,.4,.115,.065,.035);const brow=ball(g,mats.trim,sign*.18,2.77,.41,.13,.035,.05);brow.rotation.z=sign*.13;const moustache=ball(g,mats.trim,sign*.14,2.36,.57,.19,.08,.08);moustache.rotation.z=sign*.25}
 ball(g,mats.mouth,0,2.24,.607,.1,.055,.025);ball(g,mats.skin,0,2.48,.57,.12,.095,.1);
 const cap=new THREE.Mesh(new THREE.ConeGeometry(.5,.78,24),mats.coat);cap.position.set(.08,3.12,0);cap.rotation.z=-.28;g.add(cap);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;ball(g,mats.trim,Math.cos(a)*.46,2.94,Math.sin(a)*.43,.105)}ball(g,mats.trim,.28,3.5,0,.16);
 const arms=[];for(const sign of [-1,1]){const upper=link(g,mats.coat,[sign*.59,1.95,0],[sign*.9,1.57,.15],.19),fore=link(g,mats.coat,[sign*.9,1.57,.15],[sign*1.1,1.58,.3],.17);const hand=ball(g,mats.coat,sign*1.1,1.58,.3,.18);const cuff=ball(g,mats.trim,sign*1.04,1.58,.23,.19,.12,.19);arms.push({sign,upper,fore,hand,cuff})}
 const board=new THREE.Group();board.position.set(0,1.57,.93);g.add(board);
 return {g,legs,arms,board};
}
function poseSanta(santa,t,hold,run){
 const phase=t*12;
 santa.legs.forEach((leg,i)=>leg.rotation.x=run*Math.sin(phase+i*Math.PI)*.65);
 for(const arm of santa.arms){const sign=arm.sign,swing=run*Math.sin(phase+(sign<0?0:Math.PI))*.4*(1-hold);const shoulder=[sign*.6,1.94,0],elbow=[sign*(.87+.12*hold),1.53+swing,.18+.45*hold],wrist=[sign*(1.04+.16*hold),1.6-.2*hold,.28+.72*hold];poseLink(arm.upper,shoulder,elbow,.19);poseLink(arm.fore,elbow,wrist,.16);arm.hand.position.set(...wrist);arm.cuff.position.set(sign*(1.01+.14*hold),1.57-.15*hold,.23+.65*hold)}
}
function makeReindeer(){const g=new THREE.Group(),fur=material(0xb78661,.9),dark=material(0x5d3e32),nose=material(0xe66d78,.4);ball(g,fur,0,.98,0,.65,.37,.3);ball(g,fur,.47,1.33,0,.25,.53,.25);ball(g,fur,.65,1.72,0,.32,.25,.24);ball(g,fur,.9,1.64,.01,.2,.14,.19);ball(g,nose,1.065,1.65,.02,.075);for(const sign of [-1,1]){ball(g,mats.eye,.76,1.77,sign*.205,.032);const ear=ball(g,fur,.45,1.97,sign*.2,.12,.24,.065);ear.rotation.z=.5;const z=sign*.2;tube(g,[[.56,1.92,z],[.48,2.2,z],[.56,2.45,z]],.027,mats.gold);tube(g,[[.49,2.2,z],[.32,2.3,z]],.024,mats.gold);tube(g,[[.53,2.34,z],[.72,2.42,z]],.024,mats.gold)}const legs=[];for(const x of [-.38,.38])for(const z of [-.2,.2]){const leg=new THREE.Group();leg.position.set(x,.87,z);g.add(leg);link(leg,fur,[0,0,0],[.08,-.58,0],.065);ball(leg,dark,.09,-.64,.01,.1,.1,.12);legs.push(leg)}const tail=ball(g,fur,-.68,1.13,0,.19,.08,.1);tail.rotation.z=-.4;tube(g,[[.45,1.45,-.27],[.46,1.13,-.31],[.47,1.02,.2]],.045,mats.coat);ball(g,mats.gold,.45,1.12,.31,.08);return {g,legs}}
function makeGift(x,z,size,color){const g=new THREE.Group();g.position.set(x,size*.5+.15,z);scene.add(g);const paper=material(color,.45,.05);rounded(g,paper,size,size,size*.8,.1);const ribbon=material(0xefcc8d,.35,.45);box(g,ribbon,0,0,.005,size*.14,size+.03,size*.83);box(g,ribbon,0,.02,0,size+.03,size*.12,size*.83);box(g,paper,0,size*.43,0,size*1.05,size*.17,size*.86);for(const sign of [-1,1]){const bow=new THREE.Mesh(new THREE.TorusGeometry(size*.17,size*.035,6,20),ribbon);bow.position.set(sign*size*.14,size*.62,0);bow.scale.set(1,.62,1);bow.rotation.set(Math.PI/2,.25,sign*.55);g.add(bow)}const light=sprite(g,0xffd48b,0,size*.6,.2,size*1.2);return {g,light}}
const tree=new THREE.Group(),lamps=[],ornaments=[],gifts=[];
function buildTree(){
 scene.add(tree);link(tree,material(0x51372a),[0,0,0],[0,6.8,0],.15);
 const green=material(0x24633a,.92),wood=material(0x594332,.95);green.emissive.set(0x12331c);green.emissiveIntensity=.18;
 const branches=16*15,perBranch=4*9*2;
 const needles=new THREE.InstancedMesh(new THREE.ConeGeometry(.027,.36,3),green,branches*perBranch);
 const stems=new THREE.InstancedMesh(cylinderGeo,wood,branches*2);
 const dummy=new THREE.Object3D(),v=new THREE.Vector3(),c=new THREE.Color();let n=0,b=0;
 const branchPoint=(h,a,r,u)=>new THREE.Vector3(Math.cos(a)*r*u,h-.26*Math.sin(u*Math.PI)+.12*u,Math.sin(a)*r*u);
 for(let tier=0;tier<16;tier++)for(let k=0;k<15;k++){
  const h=.65+tier*.385,a=k/15*Math.PI*2+tier*2.399,r=(2.35-tier*.126)*(.9+Math.random()*.17);
  for(let part=0;part<2;part++){const start=branchPoint(h,a,r,part*.5),end=branchPoint(h,a,r,(part+1)*.5);v.copy(end).sub(start);dummy.position.copy(start).add(end).multiplyScalar(.5);dummy.quaternion.setFromUnitVectors(yAxis,v.clone().normalize());dummy.scale.set(.018,v.length(),.018);dummy.updateMatrix();stems.setMatrixAt(b++,dummy.matrix)}
  for(let twig=0;twig<4;twig++)for(let j=0;j<9;j++)for(const side of [-1,1]){
   const u=.1+j*.102,offset=(twig-1.5)*.13*(1-u),pt=branchPoint(h,a,r,u);
   pt.x+=Math.cos(a+Math.PI/2)*offset;pt.z+=Math.sin(a+Math.PI/2)*offset;pt.y+=(twig%2)*.065;
   const aa=a+side*(.55+twig*.16),direction=new THREE.Vector3(Math.cos(aa),.2+Math.random()*.65,Math.sin(aa)).normalize();
   dummy.position.copy(pt).addScaledVector(direction,.14);dummy.quaternion.setFromUnitVectors(yAxis,direction);dummy.scale.set(.8+Math.random()*.5,.75+Math.random()*.65,.8);dummy.updateMatrix();needles.setMatrixAt(n,dummy.matrix);c.setHSL(.35+Math.random()*.04,.46+Math.random()*.2,.16+Math.random()*.13);needles.setColorAt(n++,c);
  }
 }
 needles.castShadow=true;needles.receiveShadow=true;tree.add(needles,stems);
 // A dense inner canopy fills the branches while the needle tips define the silhouette.
 const profile=[];for(let i=0;i<=36;i++){const h=.55+i/36*6.4;profile.push(new THREE.Vector2(Math.max(.025,1.75*(1-i/36))*(.93+.07*Math.sin(i*2)),h))}
 const canopy=new THREE.Mesh(new THREE.LatheGeometry(profile,40),material(0x143d27,.97));canopy.castShadow=true;tree.add(canopy);
 const baubleMats=[material(0xc13e57,.25,.35),material(0xd7b063,.22,.65),material(0x8dc6b0,.35,.25),material(0xd09dbb,.35,.2)];for(let i=0;i<47;i++){const h=1.0+(i%9)*.56,a=i*2.399,r=2.1-(h-.5)*.285;const o=ball(tree,baubleMats[i%4],Math.cos(a)*r,h,Math.sin(a)*r,.11+(i%3)*.03);ornaments.push(o);ball(tree,mats.gold,o.position.x,h+.12,o.position.z,.035,.055,.035)}
 for(let i=0;i<100;i++){const h=.8+i/100*5.9,a=i/100*Math.PI*2*5.2,r=Math.max(.12,2.15-h*.285);const p=[Math.cos(a)*r,h,Math.sin(a)*r];const bulb=ball(tree,new THREE.MeshBasicMaterial({color:0xffdfa2}),...p,.035);const halo=sprite(tree,0xffc66b,...p,.48);lamps.push({bulb,halo,phase:i*.43})}
 const starShape=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.2:.46;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)starShape.moveTo(x,y);else starShape.lineTo(x,y)}starShape.closePath();const star=new THREE.Mesh(new THREE.ExtrudeGeometry(starShape,{depth:.12,bevelEnabled:true,bevelSize:.035,bevelThickness:.03,bevelSegments:2,steps:1}),new THREE.MeshStandardMaterial({color:0xffdc85,emissive:0xffbe4d,emissiveIntensity:1.7,metalness:.6,roughness:.25}));star.position.set(0,7.18,0);tree.add(star);const starGlow=sprite(tree,0xffd38a,0,7.18,.12,2);lamps.push({bulb:star,halo:starGlow,phase:0});
 for(const [x,z,size,c] of [[-2.6,-.8,.85,0xca718d],[-1.65,1,.7,0x8abcb0],[-.6,1.7,.9,0xe2b16d],[.6,1.55,.65,0xb495cb],[1.6,1.1,1,0xc95770],[2.7,-.1,.8,0x7bacc2],[-2.3,-2.6,.65,0xe7b8c2],[2,-2.4,.7,0xd6b375]])gifts.push(makeGift(x,z-1.8,size,c));
}
let santa,sleigh,sleighSanta,deer,snowFloor,snow,confetti,trail,warmSpot,rim,fill,treeLight,hemi,ambient,penguin,penguinLight,present,returnGift;
const snowMats=[];
let snowPositions,snowSpeeds,sparkPositions,trailPositions,trailCursor=0,frame=0;
const photoCards=[],brawlers=[],memoryDurations=[];

function makePenguin(){
 const g=new THREE.Group(),black=material(0x263142,.7),white=material(0xf7f2e8,.9),orange=material(0xf3a455,.65);black.emissive=new THREE.Color(0x111925);black.emissiveIntensity=.35;white.emissive=new THREE.Color(0xa8b7c7);white.emissiveIntensity=.13;
 ball(g,black,0,.61,0,.35,.5,.29);ball(g,white,0,.56,.235,.265,.37,.1);ball(g,black,0,1.02,.015,.31,.3,.28);
 for(const sign of [-1,1]){ball(g,white,sign*.13,1.06,.25,.135,.16,.055);ball(g,mats.eye,sign*.12,1.09,.305,.035,.045,.018);ball(g,mats.trim,sign*.11,1.105,.322,.01);ball(g,mats.blush,sign*.23,.97,.25,.06,.035,.02)}
 ball(g,orange,0,.99,.34,.085,.048,.105);const feet=[];for(const sign of [-1,1])feet.push(ball(g,orange,sign*.17,.115,.12,.14,.055,.22));
 const flippers=[];for(const sign of [-1,1]){const f=ball(g,black,sign*.35,.63,0,.09,.29,.13);f.rotation.z=sign*.35;flippers.push(f)}
 const scarf=new THREE.Mesh(new THREE.TorusGeometry(.26,.05,8,24),mats.coat);scarf.rotation.x=Math.PI/2;scarf.position.y=.85;g.add(scarf);const end=rounded(g,mats.coat,.11,.28,.055,.025);end.position.set(.21,.71,.26);end.rotation.z=-.2;
 scene.add(g);return {g,feet,flippers};
}
function makePresent(parent=santa.board){
 const g=new THREE.Group(),paper=material(0xb83e65,.4,.12),ribbon=material(0xf2cc88,.3,.5);parent.add(g);
 rounded(g,paper,2.15,1.25,1.18,.1);box(g,ribbon,0,0,.6,.2,1.3,.035);box(g,ribbon,0,0,.61,2.2,.15,.035);
 const lid=new THREE.Group();lid.position.set(0,.68,0);g.add(lid);rounded(lid,paper,2.28,.22,1.28,.07);box(lid,ribbon,0,.12,0,.2,.03,1.28);
 for(const sign of [-1,1]){const bow=new THREE.Mesh(new THREE.TorusGeometry(.24,.045,8,28),ribbon);bow.position.set(sign*.22,.25,0);bow.rotation.set(Math.PI/2,.15,sign*.6);bow.scale.y=.65;lid.add(bow)}
 const glow=sprite(g,0xffd38b,0,.7,.1,3.3);glow.material.opacity=0;return {g,lid,glow};
}

function buildWorld(){scene=new THREE.Scene();scene.background=new THREE.Color(0x790b26);scene.fog=new THREE.FogExp2(0x5f1026,.024);camera=new THREE.PerspectiveCamera(43,innerWidth/innerHeight,.1,90);hemi=new THREE.HemisphereLight(0xffe4cf,0x432439,1.2);scene.add(hemi);fill=new THREE.DirectionalLight(0xffe7cd,2.3);fill.position.set(-4,9,7);fill.castShadow=true;fill.shadow.mapSize.set(1024,1024);fill.shadow.camera.left=-12;fill.shadow.camera.right=12;fill.shadow.camera.top=12;fill.shadow.camera.bottom=-12;fill.shadow.normalBias=.04;scene.add(fill);rim=new THREE.DirectionalLight(0xffcb73,2.4);rim.position.set(4,7,-7);scene.add(rim);ambient=new THREE.AmbientLight(0xb4c7ff,.22);scene.add(ambient);treeLight=new THREE.PointLight(0xffd18a,0,15,1.5);treeLight.position.set(0,3.6,-1);scene.add(treeLight);warmSpot=new THREE.SpotLight(0xffd3a0,0,35,.6,.85,1);warmSpot.position.set(0,10,7);warmSpot.castShadow=false;scene.add(warmSpot);scene.add(warmSpot.target);
 const geo=new THREE.PlaneGeometry(70,70,65,65);const pos=geo.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i);pos.setZ(i,.04*Math.sin(x*.8)*Math.cos(y*.65)+.035*Math.sin(x*1.9+y))}geo.computeVertexNormals();snowFloor=new THREE.Mesh(geo,material(0xf5e9e6,.95));snowMats.push(snowFloor.material);snowFloor.rotation.x=-Math.PI/2;snowFloor.receiveShadow=true;snowFloor.position.y=-.3;scene.add(snowFloor);for(let i=0;i<30;i++){const a=i*2.4,r=5+Math.random()*12;const mat=material(0xe8e4ef,.95);snowMats.push(mat);ball(scene,mat,Math.cos(a)*r,-.05,Math.sin(a)*r,.8+Math.random()*1.8,.15+Math.random()*.3,.7+Math.random())}
 buildTree();santa=makeSanta();scene.add(santa.g);warmSpot.target=santa.g;present=makePresent();returnGift=makePresent(scene);returnGift.g.visible=false;returnGift.g.position.set(0,1.1,2.5);returnGift.g.scale.setScalar(.75);penguin=makePenguin();
 for(let i=0;i<5;i++){
  const fighter=makePenguin();fighter.g.traverse(mesh=>{if(mesh.isMesh&&[0x263142,0xf7f2e8,0xf3a455].includes(mesh.material.color.getHex())){mesh.material.emissive.copy(mesh.material.color);mesh.material.emissiveIntensity=.3}});
  fighter.spark=sprite(fighter.g,0xffdc93,0,1.5,0,.35);brawlers.push(fighter);
 }
 penguinLight=new THREE.SpotLight(0xcbe4ff,0,5,.6,.9,1);scene.add(penguinLight);penguinLight.target=penguin.g;
 sleigh=new THREE.Group();scene.add(sleigh);const sledMat=material(0xa72c49,.4,.15);rounded(sleigh,sledMat,1.85,.55,1.05,.12).position.set(-.6,.6,0);tube(sleigh,[[-1.6,.2,-.55],[-.9,.04,-.55],[.4,.12,-.55],[.65,.45,-.55]],.055,mats.gold);tube(sleigh,[[-1.6,.2,.55],[-.9,.04,.55],[.4,.12,.55],[.65,.45,.55]],.055,mats.gold);sleighSanta=makeSanta();sleighSanta.g.scale.setScalar(.55);sleighSanta.g.position.set(-.7,.7,0);sleigh.add(sleighSanta.g);deer=makeReindeer();deer.g.position.set(1.4,.1,0);sleigh.add(deer.g);tube(sleigh,[[0,1.3,.3],[.8,1.1,.32],[1.9,1.3,.3]],.018,mats.gold);
 const count=1000;snowPositions=new Float32Array(count*3);snowSpeeds=[];for(let i=0;i<count;i++){snowPositions[i*3]=(Math.random()-.5)*32;snowPositions[i*3+1]=Math.random()*18;snowPositions[i*3+2]=(Math.random()-.5)*32;snowSpeeds.push(.7+Math.random()*1.1)}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(snowPositions,3));snow=new THREE.Points(sg,new THREE.PointsMaterial({color:0xfff9f1,map:snowTex,size:.17,transparent:true,opacity:0,depthWrite:false}));scene.add(snow);
 sparkPositions=new Float32Array(460*3);const colors=new Float32Array(460*3);for(let i=0;i<460;i++){sparkPositions[i*3]=(Math.random()-.5)*18;sparkPositions[i*3+1]=Math.random()*12;sparkPositions[i*3+2]=(Math.random()-.5)*15;const c=new THREE.Color(i%3?0xffd78d:0xdce9ff);colors.set([c.r,c.g,c.b],i*3)}const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.BufferAttribute(sparkPositions,3));cg.setAttribute('color',new THREE.BufferAttribute(colors,3));confetti=new THREE.Points(cg,new THREE.PointsMaterial({map:lampTex,size:.105,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));scene.add(confetti);
 trailPositions=new Float32Array(170*3);trailPositions.fill(-100);const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(trailPositions,3));trail=new THREE.Points(tg,new THREE.PointsMaterial({map:lampTex,color:0xffd992,size:.25,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(trail);
}
async function loadPhoto(url,rotate=false){const img=new Image();img.decoding='async';img.src=url;await img.decode();const c=document.createElement('canvas');c.width=rotate?img.height:img.width;c.height=rotate?img.width:img.height;const x=c.getContext('2d');if(rotate){x.translate(0,img.width);x.rotate(-Math.PI/2)}x.drawImage(img,0,0);const limited=document.createElement('canvas');const ratio=Math.min(1,1024/Math.max(c.width,c.height));limited.width=Math.round(c.width*ratio);limited.height=Math.round(c.height*ratio);limited.getContext('2d').drawImage(c,0,0,limited.width,limited.height);const tex=new THREE.CanvasTexture(limited);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return {tex,aspect:c.width/c.height}}
function photoFrame(photo,width){const h=width/photo.aspect,g=new THREE.Group();const frame=rounded(g,new THREE.MeshBasicMaterial({color:0xba914e}),width+.15,h+.15,.085,.035);const backing=box(g,mats.trim,0,0,.05,width+.075,h+.075,.025);const image=new THREE.Mesh(new THREE.PlaneGeometry(width,h),new THREE.MeshBasicMaterial({map:photo.tex,toneMapped:false}));image.position.z=.069;g.add(image);g.userData.image=image;g.userData.memory=photo;g.userData.aspect=photo.aspect;return g}
async function loadMemory(item){
 const photo=await loadPhoto(item.poster||item.src,!!item.rotate);
 if(item.type==='video'){
  const video=document.createElement('video');video.src=item.src+'?v=7';video.muted=true;video.defaultMuted=true;video.playsInline=true;video.setAttribute('playsinline','');video.preload='none';video.loop=false;video.hidden=true;video.dataset.memoryVideo='true';document.body.appendChild(video);
  const texture=new THREE.VideoTexture(video);texture.colorSpace=THREE.SRGBColorSpace;
  photo.video=video;photo.videoTexture=texture;
 }
 return photo;
}
let playingMemory=-1;
function updateMemoryPlayback(active,displaying){
 const next=displaying?active:-1;if(next===playingMemory)return;
 for(let i=0;i<photoCards.length;i++){
  const card=photoCards[i],memory=card.userData.memory;if(!memory.video)continue;
  memory.video.pause();card.userData.image.material.map=memory.tex;card.userData.image.material.needsUpdate=true;
  if(i===next){memory.video.currentTime=0;memory.video.play().then(()=>{if(playingMemory===i){card.userData.image.material.map=memory.videoTexture;card.userData.image.material.needsUpdate=true}}).catch(()=>{});}
 }
 playingMemory=next;
}
// Foreground flakes remain visible independently of the dark ground and scene lighting.
const snowCanvas=$('falling-snow'),snowContext=snowCanvas.getContext('2d');
const flakes=Array.from({length:110},(_,i)=>({x:Math.random(),y:Math.random(),speed:.025+Math.random()*.045,size:i%9===0?5+Math.random()*2:1.4+Math.random()*2.2,alpha:.5+Math.random()*.43,phase:Math.random()*6.28}));
function resizeSnow(){const d=Math.min(devicePixelRatio,1.5);snowCanvas.width=Math.round(innerWidth*d);snowCanvas.height=Math.round(innerHeight*d);snowContext.setTransform(d,0,0,d,0,0)}
function drawSnow(time){
 snowContext.clearRect(0,0,innerWidth,innerHeight);
 for(const f of flakes){const x=((f.x+Math.sin(time*.45+f.phase)*.035+1)%1)*innerWidth,y=((f.y+time*f.speed)%1)*(innerHeight+20)-10;snowContext.globalAlpha=f.alpha;snowContext.fillStyle='#fff';snowContext.strokeStyle='#fff';
  if(f.size>5){snowContext.save();snowContext.translate(x,y);snowContext.rotate(time*.13+f.phase);snowContext.lineWidth=1.1;for(let i=0;i<6;i++){snowContext.rotate(Math.PI/3);snowContext.beginPath();snowContext.moveTo(0,0);snowContext.lineTo(0,f.size);snowContext.moveTo(0,f.size*.6);snowContext.lineTo(-f.size*.25,f.size*.82);snowContext.moveTo(0,f.size*.6);snowContext.lineTo(f.size*.25,f.size*.82);snowContext.stroke()}snowContext.restore()}
  else{snowContext.beginPath();snowContext.arc(x,y,f.size,0,Math.PI*2);snowContext.fill()}
 }snowContext.globalAlpha=1;
}
// Play only the audio extracted from the user's video; the video itself is never loaded.
class ChristmasAudio{
 constructor(){
  this.track=$('music');this.track.loop=true;this.track.preload='none';this.track.volume=.75;this.muted=false;this.autoplayPending=true;this.source=null;this.fallback=false;
  const Context=window.AudioContext||window.webkitAudioContext;
  try{this.ctx=Context?new Context():null}catch{this.ctx=null}
  if(this.ctx){this.gain=this.ctx.createGain();this.gain.gain.value=.75;this.gain.connect(this.ctx.destination);this.ctx.onstatechange=()=>this.applyMute();this.ready=this.prepare().catch(()=>null)}else this.ready=Promise.resolve(null);
  this.track.addEventListener('play',()=>{if(this.fallback||!this.ctx){this.autoplayPending=false;this.applyMute()}});this.track.addEventListener('pause',()=>this.applyMute());
 }
 async prepare(){
  const response=await fetch(this.track.src);if(!response.ok)throw new Error('Music unavailable');
  const decoded=await this.ctx.decodeAudioData(await response.arrayBuffer());const loop=createSeamlessLoop(this.ctx,decoded);this.buffer=loop.buffer;this.entryOffset=loop.entryOffset;return this.buffer;
 }
 get playing(){return this.fallback||!this.ctx?!this.track.paused:!!this.source&&this.ctx.state==='running'}
 async start(){
  if(!this.ctx||this.fallback){this.fallback=true;this.track.muted=this.muted;await this.track.play()}
  else{
   // Resume synchronously from the tap, before waiting for the download to finish.
   const resumed=this.ctx.state==='running'?Promise.resolve():this.ctx.resume();
   if(this.ctx.state!=='running')$('footnote').textContent='CHẠM MỘT LẦN ĐỂ NGHE NHẠC GIÁNG SINH';
   const [buffer]=await Promise.all([this.ready,resumed]);
   if(!buffer){this.fallback=true;this.track.muted=this.muted;await this.track.play()}
   else if(!this.source){this.source=this.ctx.createBufferSource();this.source.buffer=buffer;this.source.loop=true;this.source.connect(this.gain);this.source.start(0,this.entryOffset)}
  }
  this.autoplayPending=false;this.applyMute();
 }
 async tryAutoplay(){if(!this.autoplayPending||this.muted)return;try{await this.start()}catch{this.applyMute();$('footnote').textContent='CHẠM MỘT LẦN ĐỂ NGHE NHẠC GIÁNG SINH'}}
 applyMute(){
  this.track.muted=this.muted;if(this.gain)this.gain.gain.setTargetAtTime(this.muted?0:.75,this.ctx.currentTime,.04);
  const playing=this.playing&&!this.muted;$('sound').setAttribute('aria-pressed',String(playing));$('sound').setAttribute('aria-label',playing?'Tắt âm thanh Giáng sinh':'Bật âm thanh Giáng sinh');$('sound').textContent=playing?'♫':'♪';
  this.track.dataset.playback=playing?'playing':this.muted?'muted':'paused';this.track.dataset.engine=this.fallback||!this.ctx?'media-element':'web-audio';if(this.buffer)this.track.dataset.loopSeconds=this.buffer.duration.toFixed(3);
 }
 async toggle(){this.autoplayPending=false;if(!this.playing){this.muted=false;await this.start()}else{this.muted=!this.muted;this.applyMute()}}
 pause(){if(this.fallback||!this.ctx)this.track.pause();else this.ctx.suspend().catch(()=>{})}
 resume(){if(!this.muted)this.start().catch(()=>{})}
}

const audio=new ChristmasAudio();
// Browsers may require a real tap before allowing audible autoplay.
audio.tryAutoplay();
const unlockMusic=event=>{if(!event.target.closest?.('#sound'))audio.tryAutoplay()};
document.addEventListener('pointerdown',unlockMusic,{capture:true});
document.addEventListener('click',unlockMusic,{capture:true});
document.addEventListener('keydown',unlockMusic,{capture:true});


function update(t,dt){
 const s=sampleStory(t),second=ease(32,37,t),dark=s.night;
 scene.background.set(0x790b26).lerp(new THREE.Color(0x020207),dark);scene.fog.color.copy(scene.background);
 hemi.intensity=1.2*(1-dark)+.045*dark;ambient.intensity=.22*(1-dark)+.008*dark;fill.intensity=2.3*(1-dark)+.07*dark;rim.intensity=1.8*(1-dark)+.11*dark;
 treeLight.intensity=65*s.lights*(1-.98*second);treeLight.color.set(0xffe6ba);treeLight.distance=11;treeLight.position.set(0,4.2,s.treeZ+3.2);
 for(const mat of snowMats)mat.color.set(0xf5e9e6).lerp(new THREE.Color(0x060812),dark);
 snowFloor.position.y=-.28+s.snow*.32;tree.position.z=s.treeZ;tree.scale.setScalar(s.treeScale*(1-.16*second));tree.position.y=-second*.4;
 for(const l of lamps){const pulse=.8+.2*Math.sin(t*3+l.phase);l.bulb.visible=s.lights>.01;l.halo.material.opacity=s.lights*pulse*(1-.94*second);l.halo.scale.setScalar((l.bulb===lamps[lamps.length-1].bulb?2:.48)*(1+.12*Math.sin(t*2+l.phase)))}
 for(const gift of gifts)gift.light.material.opacity=s.lights*(.5+.25*Math.sin(t*3+gift.g.position.x))*(1-second);
 // Santa stays on the sleigh throughout the two loops, then steps off and approaches.
 const dismount=ease(24.5,25.5,t),depart=ease(35.5,40,t);
 santa.g.visible=t>=24.5&&t<40;santa.g.position.set(THREE.MathUtils.lerp(-.6,s.x,dismount)+depart*2,s.y,s.z-depart*7);santa.g.scale.setScalar(s.scale*(1-.4*depart));santa.g.rotation.y=s.yaw+depart*Math.PI*.7;
 poseSanta(santa,t,s.board,s.run);santa.board.visible=s.board>.001;santa.board.scale.setScalar(Math.max(.001,s.board));warmSpot.target=t<24.5?sleigh:santa.g;warmSpot.intensity=t>=9&&t<40?80*(1-depart):0;warmSpot.angle=t<24.5?.56:.36;warmSpot.position.set(s.x,s.y+7,s.z+5);
 const opening=ease(31,34,t);present.lid.position.y=.68+opening*1.15;present.lid.position.z=-opening*.55;present.lid.rotation.x=-opening*1.3;present.glow.material.opacity=opening*(1-depart)*.8;
 sleigh.visible=t>=9;sleigh.scale.setScalar(.77);
 if(t<24.5){sleigh.position.set(s.x,s.y,s.z);sleigh.rotation.set(0,s.yaw,Math.sin(t*1.5)*.035)}else {sleigh.position.set(0,0,-2.8);sleigh.rotation.set(0,0,0)}
 poseSanta(sleighSanta,t,0,0);sleighSanta.g.visible=t<24.6;deer.legs.forEach((leg,i)=>leg.rotation.z=t<24.5?Math.sin(t*5+i)*.3:0);
 if(t>=10.5&&t<22.5&&frame%2===0){trailPositions[trailCursor*3]=s.x+(Math.random()-.5)*.25;trailPositions[trailCursor*3+1]=s.y+1;trailPositions[trailCursor*3+2]=s.z;trailCursor=(trailCursor+1)%170;trail.geometry.attributes.position.needsUpdate=true}trail.material.opacity=1-ease(22.5,25,t);
 snow.material.opacity=started?.58:0;snow.material.size=.22;
 for(let i=0;i<snowSpeeds.length;i++){snowPositions[i*3+1]-=dt*snowSpeeds[i];snowPositions[i*3]+=Math.sin(t*.35+i)*dt*.07;if(snowPositions[i*3+1]<.06)snowPositions[i*3+1]=16}snow.geometry.attributes.position.needsUpdate=true;
 const fan=ease(32,37,t),carousel=sampleCarousel(t,memoryDurations),turns=carousel.turns,frontIndex=carousel.frontIndex;
 updateMemoryPlayback(carousel.activeIndex,t>=37&&t<carousel.end);
 for(let i=0;i<photoCards.length;i++){
  const card=photoCards[i];let relative=i-turns;relative-=Math.round(relative/photoCards.length)*photoCards.length;
  // Keep the same seven-frame composition as the album grows.
  const a=relative/7*Math.PI*2,depth=Math.cos(a),radius=camera.aspect<.8?2.45:4.1,gather=carousel.gather;
  card.visible=t>=32&&Math.abs(relative)<3.55&&gather<1;
  card.position.set(THREE.MathUtils.lerp(0,Math.sin(a)*radius,fan),THREE.MathUtils.lerp(1.9,3.3+Math.sin(a)*.22,fan),THREE.MathUtils.lerp(6.1,-1.5+Math.cos(a)*radius,fan));
  card.position.lerp(new THREE.Vector3(0,1.55,2.5),gather);card.lookAt(camera.position);card.rotation.z=gather*Math.sin(i*2.4)*1.8;
  card.scale.setScalar(Math.max(.001,fan*(.5+.5*(depth+1)/2)*centeredZoom(relative)*(1-gather)));
  card.userData.glitter.material.opacity=fan*(.35+.65*(depth+1)/2)*(1-gather);
  card.userData.glitter.rotation.z=.06*Math.sin(t*.7+i);card.userData.glitter.material.size=.085+.055*(.5+.5*Math.sin(t*3+i));
 }
 returnGift.g.visible=carousel.box>0;returnGift.g.position.y=.75+carousel.box*.35;returnGift.g.scale.setScalar(Math.max(.001,.75*carousel.box));returnGift.lid.position.set(0,.68+(1-carousel.close)*1.15,-(1-carousel.close)*.55);returnGift.lid.rotation.x=-(1-carousel.close)*1.3;returnGift.glow.material.opacity=carousel.box*(1-carousel.close)*.8;
 if(carousel.box>0){warmSpot.target=returnGift.g;warmSpot.position.set(0,5,6);warmSpot.intensity=55*carousel.box;warmSpot.angle=.4}
 $('flash').classList.toggle('burst',carousel.flashStarted);$('ending').classList.toggle('visible',carousel.finished);
 confetti.material.opacity=.12*s.lights+.88*second;for(let i=0;i<460;i++){sparkPositions[i*3+1]-=dt*(.13+(i%5)*.05);sparkPositions[i*3]+=Math.sin(t+i)*dt*.04;if(sparkPositions[i*3+1]<0)sparkPositions[i*3+1]=11}confetti.geometry.attributes.position.needsUpdate=true;
 penguin.g.visible=t>=35;const walk=Math.max(0,t-35),px=Math.sin(walk*.22)*2.2,pz=3.6+Math.sin(walk*.44)*.4;penguin.g.position.set(px,.06+.025*Math.abs(Math.sin(walk*8)),pz);penguin.g.scale.setScalar(.85*ease(35,37,t));penguin.g.rotation.set(0,Math.cos(walk*.22)*.6,Math.sin(walk*8)*.045);penguin.feet.forEach((foot,i)=>{foot.position.y=.115+Math.max(0,Math.sin(walk*8+i*Math.PI))*.07;foot.rotation.x=Math.sin(walk*8+i*Math.PI)*.3});penguin.flippers.forEach((flipper,i)=>flipper.rotation.z=(i?1:-1)*(.35+.15*Math.sin(walk*6)));penguinLight.intensity=second*5;penguinLight.position.set(px,2.6,pz+1.4);
 for(let i=0;i<brawlers.length;i++){
  const fighter=brawlers[i],side=i%2===0?-1:1,phase=walk*5.5+i*.8,center=i<2?-1.25:i<4?1.25:0;
  fighter.g.visible=t>=35;fighter.g.scale.setScalar((i===4?.43:.48)*ease(35,37,t));
  fighter.g.position.set(center+(i===4?Math.sin(walk*1.2)*.25:side*(.24+.1*Math.cos(phase))),.06+.09*Math.abs(Math.sin(phase)),1.5+(i===4?.2:.06*Math.sin(phase)));
  fighter.g.rotation.set(.13*Math.sin(phase),i===4?Math.sin(walk)*.6:-side*.6,side*.17*Math.sin(phase));
  fighter.flippers.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*(.7+.65*Math.sin(phase+j*Math.PI)));
  fighter.feet.forEach((foot,j)=>{foot.rotation.x=.65*Math.sin(phase+j*Math.PI);foot.position.y=.115+Math.max(0,Math.sin(phase+j*Math.PI))*.1});
  fighter.spark.material.opacity=Math.max(0,Math.sin(phase))*.8;fighter.spark.position.x=Math.sin(phase)*.2;
 }

 $('greeting').classList.toggle('visible',s.title>.7&&!carousel.finished);$('replay').classList.toggle('visible',t>39);$('footnote').classList.toggle('hidden',started);$('photo-counter').classList.toggle('visible',t>=37&&t<carousel.end);if(t>=37)$('photo-counter').textContent=`Kỷ niệm ${frontIndex+1} / ${photoCards.length}`;
 const portrait=camera.aspect<.8,from=new THREE.Vector3(0,portrait?4:3.8,portrait?19:15.5),firstEnd=new THREE.Vector3(0,2.9,portrait?14:12.8),ringCam=new THREE.Vector3(0,3.5,13.5);camera.position.copy(from.lerp(firstEnd,ease(24,29,t)).lerp(ringCam,second));camera.lookAt(0,THREE.MathUtils.lerp(3.25,3.05,ease(24,29,t)),THREE.MathUtils.lerp(-1.8,0,second));
}

function resize(){resizeSnow();if(!renderer)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<600?1.7:2))}
function animate(now){requestAnimationFrame(animate);drawSnow(now/1000);const t=started?(now-startAt)/1000:0;const dt=Math.min(.05,Math.max(0,t-lastT));lastT=t;update(t,dt);frame++;renderer.render(scene,camera)}
async function begin(){if(!$('start').disabled){started=true;startAt=performance.now();lastT=0;trailPositions.fill(-100);trail.geometry.attributes.position.needsUpdate=true;$('intro').classList.add('leaving');$('greeting').classList.remove('visible');$('replay').classList.remove('visible');$('ending').classList.remove('visible');updateMemoryPlayback(-1,false);try{await audio.start()}catch{audio.muted=true;audio.applyMute()}}}
$('start').addEventListener('click',begin);$('replay').addEventListener('click',begin);$('sound').addEventListener('click',()=>audio.toggle().catch(()=>{}));
document.addEventListener('visibilitychange',()=>{if(!started)return;if(document.hidden){pausedAt=performance.now();audio.pause();for(const card of photoCards)card.userData.memory.video?.pause()}else{if(pausedAt){startAt+=performance.now()-pausedAt;pausedAt=0}audio.resume();const active=photoCards[playingMemory]?.userData.memory.video;if(active)active.play().catch(()=>{})}});
addEventListener('resize',resize);
try{
 renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;$('stage').appendChild(renderer.domElement);buildWorld();resize();
 const response=await fetch('./memories.json?v=4');if(!response.ok)throw new Error('Album unavailable');const items=await response.json();const photos=await Promise.all(items.map(loadMemory));

 for(const photo of photos){const width=photo.aspect>=1?3.25:Math.min(2.4,3.2*photo.aspect);const card=photoFrame(photo,width);card.visible=false;
  const glitterPositions=[],glitterColors=[];for(let k=0;k<110;k++){const angle=k/110*Math.PI*2,rr=1+Math.random()*.2;glitterPositions.push(Math.cos(angle)*(width*.5+.18)*rr,Math.sin(angle)*(width/photo.aspect*.5+.18)*rr,.15+Math.random()*.15);const color=new THREE.Color(k%3?0xffd184:0xe8f0ff);glitterColors.push(color.r,color.g,color.b)}
  const glitterGeo=new THREE.BufferGeometry();glitterGeo.setAttribute('position',new THREE.Float32BufferAttribute(glitterPositions,3));glitterGeo.setAttribute('color',new THREE.Float32BufferAttribute(glitterColors,3));const glitter=new THREE.Points(glitterGeo,new THREE.PointsMaterial({map:lampTex,size:.06,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));card.add(glitter);card.userData.glitter=glitter;memoryDurations.push(photo.video?15:3);photoCards.push(card);scene.add(card)}
 $('start').disabled=false;$('load-status').textContent='Ảnh đã sẵn sàng · Nhạc có thể bật/tắt bằng nút ♪';requestAnimationFrame(animate);
}catch(error){console.error(error);$('load-status').textContent='Chưa tải được cảnh. Bạn thử tải lại trang nhé.';$('fallback').hidden=false}

