import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bcbd0);
scene.fog=new THREE.Fog(0x9bcbd0,22,72);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,140);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff6ff,0x526044,2));
const sun=new THREE.DirectionalLight(0xffefcf,2.1);
sun.position.set(-12,22,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const material=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:1});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(120,120),material(0x477b42));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);

// Jungle trees and ancient stone features are decorative exploration landmarks.
function tree(x,z,s=1){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2*s,.3*s,1.8*s,7),material(0x76502f));
 trunk.position.set(x,.9*s,z);trunk.castShadow=true;scene.add(trunk);
 for(let k=0;k<3;k++){const crown=new THREE.Mesh(new THREE.ConeGeometry((1.2-k*.14)*s,2*s,7),material(k===1?0x2d7546:0x235f3b));crown.position.set(x,(2+k*.58)*s,z);crown.castShadow=true;scene.add(crown);}
}
for(let i=0;i<90;i++){const x=(Math.random()-.5)*76,z=(Math.random()-.5)*76;if(Math.hypot(x,z)>8)tree(x,z,.7+Math.random()*.65);}
for(let i=0;i<8;i++){const pillar=new THREE.Mesh(new THREE.BoxGeometry(.8,3,.8),material(0x8b8975));const a=i*Math.PI/4;pillar.position.set(Math.cos(a)*5,1.5,-Math.sin(a)*5);pillar.castShadow=true;scene.add(pillar);}

const hero=new THREE.Group();
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.72,4,8),material(0x2777b9));torso.position.y=.8;torso.castShadow=true;hero.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),material(0xf0c69a));head.position.y=1.48;hero.add(head);
const hood=new THREE.Mesh(new THREE.ConeGeometry(.34,.48,5),material(0x2e874d));hood.position.y=1.88;hero.add(hood);
hero.position.set(0,0,0);scene.add(hero);

const runes=[];
for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.4,r=13+i*2;const rune=new THREE.Mesh(new THREE.OctahedronGeometry(.62),new THREE.MeshStandardMaterial({color:0x70f4ff,emissive:0x087caa,emissiveIntensity:1.3,metalness:.2,roughness:.2}));rune.position.set(Math.cos(a)*r,.95,Math.sin(a)*r);rune.castShadow=true;scene.add(rune);runes.push(rune);}
const gate=new THREE.Group();
const arch=new THREE.Mesh(new THREE.TorusGeometry(1.8,.2,12,40),new THREE.MeshStandardMaterial({color:0xe7c76a,emissive:0x73500c,emissiveIntensity:.5,metalness:.45}));arch.position.y=2;gate.add(arch);
const portal=new THREE.Mesh(new THREE.CircleGeometry(1.58,32),new THREE.MeshBasicMaterial({color:0x559bff,transparent:true,opacity:.4,side:THREE.DoubleSide}));portal.position.y=2;gate.add(portal);
gate.position.set(0,0,-29);scene.add(gate);

let found=0,axisX=0,axisZ=0,vy=0,inAir=false;
const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.code==='Space')jump();if(e.key.toLowerCase()==='e')useAction();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function jump(){if(!inAir){inAir=true;vy=7;}}
function useAction(){const d=hero.position.distanceTo(gate.position);if(found===3&&d<4){document.querySelector('#notice').textContent='The ancient gate opens. You escaped the jungle! Chapter 1 complete.';}else{document.querySelector('#notice').textContent=found===3?'Return to the glowing ancient gate.':'The gate is sealed. Find all 3 ancient runes.';}}
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();jump();});
document.querySelector('#use').addEventListener('pointerdown',e=>{e.preventDefault();useAction();});

const zone=document.querySelector('#stick-zone'),knob=document.querySelector('#stick');let pointer=null;
function setStick(e){const r=zone.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),m=Math.hypot(dx,dy),lim=36,x=m>lim?dx/m*lim:dx,y=m>lim?dy/m*lim:dy;knob.style.transform=`translate(${x}px,${y}px)`;axisX=x/lim;axisZ=y/lim;}
zone.addEventListener('pointerdown',e=>{pointer=e.pointerId;zone.setPointerCapture(pointer);setStick(e);});
zone.addEventListener('pointermove',e=>{if(pointer===e.pointerId)setStick(e);});
function clearStick(){pointer=null;axisX=axisZ=0;knob.style.transform='translate(0,0)';}
zone.addEventListener('pointerup',clearStick);zone.addEventListener('pointercancel',clearStick);

const clock=new THREE.Clock();
function loop(){
 requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);
 let x=axisX+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 let z=axisZ+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
 const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}
 if(l>.05){hero.position.x+=x*6.8*dt;hero.position.z+=z*6.8*dt;hero.rotation.y=Math.atan2(x,z);}
 hero.position.x=THREE.MathUtils.clamp(hero.position.x,-48,48);hero.position.z=THREE.MathUtils.clamp(hero.position.z,-48,48);
 if(inAir){hero.position.y+=vy*dt;vy-=18*dt;if(hero.position.y<=0){hero.position.y=0;inAir=false;}}
 for(let i=runes.length-1;i>=0;i--){const r=runes[i];r.rotation.y+=dt*1.8;r.position.y=.95+Math.sin(clock.elapsedTime*2+i)*.16;if(hero.position.distanceTo(r.position)<1.55){scene.remove(r);runes.splice(i,1);found++;document.querySelector('#status').textContent=`Ancient runes: ${found}/3`;document.querySelector('#notice').textContent=`You found an ancient rune! ${found}/3`;}}
 arch.rotation.z=Math.sin(clock.elapsedTime)*.06;portal.material.opacity=.3+Math.sin(clock.elapsedTime*2)*.14;
 const look=new THREE.Vector3(hero.position.x,hero.position.y+1.2,hero.position.z);
 camera.position.lerp(new THREE.Vector3(hero.position.x,hero.position.y+5.5,hero.position.z+9),1-Math.pow(.001,dt));camera.lookAt(look);
 renderer.render(scene,camera);
}
loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});