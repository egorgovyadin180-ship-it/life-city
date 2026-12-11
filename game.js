import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9aadb5);scene.fog=new THREE.Fog(0x9aadb5,90,320);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,600);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.65));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdceaff,0x59604d,2.25));const sun=new THREE.DirectionalLight(0xffe1bd,3.2);sun.position.set(-60,100,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-190;sun.shadow.camera.right=190;sun.shadow.camera.top=190;sun.shadow.camera.bottom=-190;sun.shadow.camera.near=.5;sun.shadow.camera.far=320;sun.shadow.bias=-.00018;sun.shadow.normalBias=.035;sun.shadow.radius=3;scene.add(sun);
const material=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function makeTexture(w,h,paint){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');paint(ctx,w,h);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);return tex}
const asphaltTexture=makeTexture(512,512,(ctx,w,h)=>{ctx.fillStyle='#30383d';ctx.fillRect(0,0,w,h);for(let i=0;i<8500;i++){const v=35+Math.random()*45;ctx.fillStyle='rgba('+v+','+v+','+v+','+(Math.random()*.22)+')';ctx.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}for(let i=0;i<24;i++){ctx.strokeStyle='rgba(12,16,18,.18)';ctx.lineWidth=1+Math.random()*2;ctx.beginPath();let x=Math.random()*w,y=Math.random()*h;ctx.moveTo(x,y);for(let j=0;j<4;j++){x+=(Math.random()-.5)*35;y+=(Math.random()-.5)*35;ctx.lineTo(x,y)}ctx.stroke()}});
const grassTexture=makeTexture(512,512,(ctx,w,h)=>{ctx.fillStyle='#687967';ctx.fillRect(0,0,w,h);for(let i=0;i<6500;i++){const v=Math.floor(65+Math.random()*70);ctx.fillStyle='rgba('+Math.floor(v*.75)+','+v+','+Math.floor(v*.68)+',.23)';ctx.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3)}});
asphaltTexture.wrapS=asphaltTexture.wrapT=THREE.RepeatWrapping;asphaltTexture.repeat.set(48,48);grassTexture.wrapS=grassTexture.wrapT=THREE.RepeatWrapping;grassTexture.repeat.set(42,42);
const facadeTextures=[0x99978c,0x727e82,0xb1a28e,0x586970,0xaaa99e,0x7d8988].map((base)=>makeTexture(512,512,(ctx,w,h)=>{ctx.fillStyle='#'+base.toString(16).padStart(6,'0');ctx.fillRect(0,0,w,h);for(let row=0;row<7;row++)for(let col=0;col<5;col++){const x=17+col*99,y=14+row*70;ctx.fillStyle='#303b43';ctx.fillRect(x-4,y-4,73,49);const grad=ctx.createLinearGradient(x,y,x+64,y+42);grad.addColorStop(0,'#a9d0dc');grad.addColorStop(.45,'#557887');grad.addColorStop(1,'#243b4b');ctx.fillStyle=grad;ctx.fillRect(x,y,65,41);ctx.fillStyle='rgba(235,240,230,.65)';ctx.fillRect(x+31,y,3,41);ctx.fillRect(x,y+19,65,3);ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(x+5,y+5,18,3)}for(let i=0;i<900;i++){ctx.fillStyle='rgba(20,25,28,.045)';ctx.fillRect(Math.random()*w,Math.random()*h,2,2)}}));
function block(w,h,d,mat,x,y,z,parent=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.castShadow=w*h*d>2.5;o.receiveShadow=true;parent.add(o);return o}
const groundMat=material(0xffffff,1);groundMat.map=grassTexture;groundMat.color.set(0xffffff);block(600,.1,600,groundMat,0,-.12,0);
const road=material(0xffffff,.94),line=material(0xf0e7ce,.65),side=material(0xb7b9b1,.9),curb=material(0xd0cec5,.88);road.map=asphaltTexture;road.color.set(0xffffff);
function street(x,z,w,d){block(w,.12,d,road,x,0,z);let horizontal=w>d;if(horizontal){for(const s of [-1,1]){block(w,.18,2.15,side,x,.035,z+s*(d/2+1.12));block(w,.22,.22,curb,x,.07,z+s*(d/2+2.12));}}else{for(const s of [-1,1]){block(2.15,.18,d,side,x+s*(w/2+1.12),.035,z);block(.22,.22,d,curb,x+s*(w/2+2.12),.07,z);}}for(let p=-(horizontal?w:d)/2+5;p<(horizontal?w:d)/2;p+=11){if(horizontal)block(3,.025,.13,line,x+p,.07,z);else block(.13,.025,3,line,x,.07,z+p)}}
street(0,0,600,14);street(0,0,14,600);for(let n=-4;n<=4;n++){if(n){street(n*62,0,9,600);street(0,n*62,600,9)}}
// Пешеходные переходы и мокрые пятна асфальта возле центральной площади
const zebraMat=material(0xe5e2d7,.78),puddleMat=new THREE.MeshStandardMaterial({color:0x70858b,roughness:.16,metalness:.32,transparent:true,opacity:.48});
for(let i=0;i<8;i++){block(1.2,.025,5.2,zebraMat,-13+i*3.5,.075,0);block(5.2,.025,1.2,zebraMat,0,.075,-13+i*3.5)}
for(const [x,z,sx,sz] of [[-25,8,7,2.4],[36,-14,5,2],[8,43,6,2.2],[-42,-28,8,2.6],[72,12,5,2]]){const puddle=new THREE.Mesh(new THREE.CircleGeometry(1,24),puddleMat);puddle.rotation.x=-Math.PI/2;puddle.position.set(x,.067,z);puddle.scale.set(sx,sz,1);scene.add(puddle)}

const colors=[0x99978c,0x727e82,0xb1a28e,0x586970,0xaaa99e,0x7d8988];
const buildingColliders=[];
for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){if(Math.abs(x)<1&&Math.abs(z)<1)continue;let px=x*62+29,pz=z*62+29,w=24+Math.abs(x*13+z*7)%13,d=23+Math.abs(z*11+x*5)%14,h=15+Math.abs(x*19+z*23)%5*5,ci=Math.abs(x*3+z*5)%6;buildingColliders.push({x:px,z:pz,hw:w/2+1.5,hd:d/2+1.5,w,d,h,ci});const facade=material(0xffffff,.82,.08);facade.map=facadeTextures[ci];facade.color.set(0xffffff);block(w,h,d,facade,px,h/2,pz);block(w+1,.4,d+1,side,px,.2,pz);block(w+1.2,.35,d+1.2,material(colors[ci],.65,.12),px,h+.12,pz);for(let f=1;f<h/4;f+=2)block(w*.82,.12,.16,curb,px,f*4,pz+d/2+.07);block(w*.48,.16,.72,material(0x7f898b,.65,.25),px,h*.42,pz+d/2+.35);const ac=block(2.6,1.25,2,material(0x9ca5a6,.7,.25),px-w*.22,h+.85,pz-d*.18);block(2.72,.12,2.12,material(0x687579,.65,.3),ac.position.x,h+1.52,ac.position.z)}
// Уличные фонари с настоящим ночным освещением
const streetLights=[];
for(let i=-4;i<=4;i+=2)for(const sideSign of [-1,1]){
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.13,.18,7,8),material(0x343b40,.55,.65));pole.position.set(i*52,3.5,sideSign*10);scene.add(pole);
 const arm=block(1.7,.12,.12,material(0x343b40,.5,.65),i*52+(sideSign>0?.7:-.7),6.8,sideSign*10);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),new THREE.MeshStandardMaterial({color:0xffe6b5,emissive:0xffc76a,emissiveIntensity:.7}));bulb.position.set(i*52+(sideSign>0?1.35:-1.35),6.65,sideSign*10);scene.add(bulb);
 const light=new THREE.PointLight(0xffd99b,0,24,2);light.position.copy(bulb.position);light.position.y-=.2;scene.add(light);streetLights.push(light);
}
const tree=material(0x385b43),wood=material(0x5b4836);for(let n=-26;n<=26;n+=7)if(Math.abs(n)>9)for(let [x,z]of [[n,12],[n,-12],[12,n],[-12,n]]){block(.4,2,.4,wood,x,1,z);let crown=new THREE.Mesh(new THREE.SphereGeometry(2.1,9,7),tree);crown.position.set(x,3.3,z);crown.castShadow=true;scene.add(crown)}
const car=new THREE.Group();scene.add(car);const red=material(0x9c2730,.25,.7),glass=material(0x172b36,.2,.4),black=material(0x111519,.5,.2);
block(2.05,.48,4.35,red,0,.78,0,car);block(1.7,.7,1.9,glass,0,1.38,.05,car);block(1.58,.12,1.5,red,0,1.78,.05,car);block(1.8,.12,.15,black,0,.53,-2.16,car);block(2.1,.1,.3,black,0,1.48,1.82,car);
const wheels=[];for(let x of [-1.03,1.03])for(let z of [-1.4,1.4]){let g=new THREE.Group();g.position.set(x,.47,z);car.add(g);let t=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.28,24),black);t.rotation.z=Math.PI/2;t.castShadow=true;g.add(t);let rim=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.3,16),material(0xb9c0c2,.25,.9));rim.rotation.z=Math.PI/2;g.add(rim);wheels.push({g,z})}
const lamp=new THREE.MeshStandardMaterial({color:0xffe6b5,emissive:0xffb84f,emissiveIntensity:2,roughness:.22});for(let x of [-.68,.68]){block(.42,.13,.08,lamp,x,.84,-2.2,car);block(.4,.12,.08,material(0x811c26),x,.84,2.2,car);block(.12,.28,.16,black,x,.5,-2.12,car);block(.12,.28,.16,black,x,.5,2.12,car)}block(1.45,.16,.12,black,0,.53,-2.22,car);block(1.65,.12,.18,material(0x737d80,.35,.8),0,.74,-2.25,car);for(let x of [-1.12,1.12]){block(.18,.22,.42,black,x,1.2,-.55,car);block(.2,.08,.28,material(0x182b36,.18,.35),x,1.32,-.55,car)}block(1.75,.12,.22,red,0,1.82,.8,car);block(1.9,.12,.2,black,0,.57,1.95,car);
car.position.set(0,0,22);
// Заправка и парковка как ориентир в городе
const station=new THREE.Group();scene.add(station);
block(17,.35,12,material(0x26343b),28,.18,25,station);
block(12,4,8,material(0xe4e1d5),28,2.2,25,station);
block(12,.35,8,material(0x9c3540),28,4.35,25,station);
block(19,.35,10,material(0xd5d9d4,.35,.3),28,5.2,25,station);
for(let i=0;i<3;i++){block(.65,1.35,.65,material(0xe4e5df),22+i*5,1.05,18,station);block(.72,.18,.72,material(0xc43e38),22+i*5,1.8,18,station);block(.08,.65,.08,black,22.3+i*5,2.2,18,station)}
const sign=block(.18,5,.18,black,39,2.5,20,station);block(2.5,1.2,.25,material(0xe1b77c),39,5.2,20,station);
// Трафик на главных улицах
const traffic=[];
const trafficColors=[0x2878a8,0xd5d0c4,0x343b43,0x9b3b32,0xc4a45c];
for(let i=0;i<10;i++){
 const g=new THREE.Group(),paint=material(trafficColors[i%trafficColors.length],.3,.45);
 block(1.8,.55,3.7,paint,0,.62,0,g);
 block(1.45,.58,1.55,glass,0,1.12,-.05,g);
 for(const x of [-.92,.92])for(const z of [-1.12,1.12]){
  const wh=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.2,16),black);wh.rotation.z=Math.PI/2;wh.position.set(x,.34,z);g.add(wh);
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.215,12),material(0xaeb8bb,.28,.85));hub.rotation.z=Math.PI/2;hub.position.set(x*1.005,.34,z);g.add(hub);
 }
 const trafficLamp=new THREE.MeshStandardMaterial({color:0xffe6bf,emissive:0xffc36b,emissiveIntensity:1.2});
 for(const x of [-.58,.58]){block(.28,.13,.06,trafficLamp,x,.78,-1.88,g);block(.25,.12,.06,material(0x9b2b30),x,.78,1.88,g)}
 block(1.7,.14,.16,black,0,.42,-1.9,g);block(1.7,.12,.16,black,0,.42,1.9,g);
 const horizontal=i%2===0, lane=(i%4<2?1:-1)*3.2, track=(Math.floor(i/2)-2)*62, dir=i%3===0?-1:1;
 g.position.set(horizontal?-260+((i*53)%520):track+lane,0,horizontal?track+lane:-260+((i*71)%520));
 g.rotation.y=horizontal?(dir>0?-Math.PI/2:Math.PI/2):(dir>0?Math.PI:0);
 scene.add(g);traffic.push({g,horizontal,dir,track,lane});
}
// Персонаж, пешеходы и режим прогулки
const person=new THREE.Group(),skin=material(0xd6a77e),clothes=material(0x263f55),pants=material(0x202a32);
const body= new THREE.Mesh(new THREE.CapsuleGeometry(.34,.72,4,8),clothes);body.position.y=1.05;person.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),skin);head.position.y=1.72;person.add(head);
const legs=[];for(const x of [-.16,.16]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.48,3,7),pants);leg.position.set(x,.43,0);person.add(leg);legs.push(leg)}
scene.add(person);person.position.set(3,0,22);person.visible=false;
const pedestrians=[];
for(let i=0;i<16;i++){const p=new THREE.Group(),shirt=material([0x557c8b,0x8b6555,0x6d7655,0x77718c][i%4]);const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.25,.55,3,7),shirt);torso.position.y=.95;p.add(torso);const h=new THREE.Mesh(new THREE.SphereGeometry(.19,10,8),skin);h.position.y=1.55;p.add(h);p.position.set((i%8-4)*12,0,(i%2?1:-1)*10);p.userData={phase:i*.8,axis:i%2};scene.add(p);pedestrians.push(p)}
let driving=true,night=false,started=false,speed=0,steer=0,boost=false,nitro=100;
// Автосалон, деньги и сохранение прогресса
const catalog=[
 {name:'CITY SPORT',price:0,color:0x9c2730,max:48,accel:25,handling:1,desc:'Стартовый спорткар'},
 {name:'NIGHT GT',price:1200,color:0x2764a5,max:58,accel:29,handling:1.12,desc:'Быстрее и устойчивее'},
 {name:'GOLDEN RS',price:2600,color:0xc39a42,max:68,accel:33,handling:1.2,desc:'Мощный городской GT'},
 {name:'SHADOW X',price:4200,color:0x30343d,max:78,accel:37,handling:1.28,desc:'Максимальная скорость'}
];
const readSaved=(key,fallback)=>{try{const value=localStorage.getItem(key);return value===null?fallback:JSON.parse(value)}catch{return fallback}};
let money=Math.max(0,Number(localStorage.getItem('lifecity-money')||0)),owned=readSaved('lifecity-owned',[0]),selected=Number(localStorage.getItem('lifecity-car')||0);
let collectedIds=new Set(readSaved('lifecity-pickups',[]));
if(!Array.isArray(owned))owned=[0];if(!owned.includes(0))owned.push(0);if(!Number.isInteger(selected)||selected<0||selected>=catalog.length||!owned.includes(selected))selected=0;
function saveProgress(){localStorage.setItem('lifecity-money',String(money));localStorage.setItem('lifecity-owned',JSON.stringify(owned));localStorage.setItem('lifecity-car',String(selected));localStorage.setItem('lifecity-pickups',JSON.stringify([...collectedIds]))}
function applyCar(){const spec=catalog[selected];red.color.setHex(spec.color);document.querySelector('#car-name').textContent=spec.name;document.querySelector('#money').textContent=money.toLocaleString('ru-RU')+' ₽';}
const garage=document.createElement('section');garage.id='garage-panel';garage.innerHTML='<div class="garage-top"><div><small>LIFE CITY MOTOR CLUB</small><h2>АВТОСАЛОН</h2></div><button id="garage-close">ЗАКРЫТЬ ✕</button></div><div id="garage-list"></div><p id="garage-message">Выбери автомобиль для поездки.</p>';document.body.appendChild(garage);
function renderGarage(){const list=garage.querySelector('#garage-list');list.innerHTML='';catalog.forEach((v,i)=>{const item=document.createElement('article');item.className='garage-car'+(i===selected?' active':'');const status=owned.includes(i)?'В ГАРАЖЕ':v.price.toLocaleString('ru-RU')+' ₽';item.innerHTML='<b>'+v.name+'</b><span>'+v.desc+'</span><small>МАКС. '+Math.round(v.max*3.6)+' КМ/Ч · '+status+'</small><button data-car="'+i+'">'+(owned.includes(i)?(i===selected?'ВЫБРАН':'ВЫБРАТЬ'):'КУПИТЬ')+'</button>';list.appendChild(item)});list.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.car),v=catalog[i];if(!owned.includes(i)){if(money<v.price){garage.querySelector('#garage-message').textContent='Не хватает денег! Собирай золотые маркеры.';return}money-=v.price;owned.push(i)}selected=i;saveProgress();applyCar();renderGarage();garage.querySelector('#garage-message').textContent=v.name+' готов к поездке!';});}
function toggleGarage(force){const open=force??!garage.classList.contains('open');garage.classList.toggle('open',open);if(open){renderGarage();applyCar()}}
document.querySelector('#garage-close').onclick=()=>toggleGarage(false);
const garageButton=document.createElement('button');garageButton.id='garage-open';garageButton.textContent='ГАРАЖ · G';garageButton.onclick=()=>toggleGarage();document.body.appendChild(garageButton);
let collected=collectedIds.size;const pickups=[];
const pickupMat=new THREE.MeshStandardMaterial({color:0xffd36b,emissive:0x9b5b13,emissiveIntensity:1.4,metalness:.65,roughness:.25});
for(let i=0;i<8;i++){const coin=new THREE.Mesh(new THREE.TorusGeometry(.62,.16,8,18),pickupMat);coin.position.set((i%4-1.5)*34,1.15,(Math.floor(i/4)?-1:1)*42);coin.visible=!collectedIds.has(i);coin.castShadow=true;scene.add(coin);pickups.push(coin)}
const headlights=[];for(const x of [-.68,.68]){const l=new THREE.PointLight(0xffe6bd,0,34,2);l.position.set(x,.95,-2.1);car.add(l);headlights.push(l)}
function setMode(){if(driving){person.position.copy(car.position);person.position.x+=Math.cos(car.rotation.y)*2.8;person.position.z-=Math.sin(car.rotation.y)*2.8;person.rotation.y=car.rotation.y;person.visible=true;car.visible=false;driving=false;speed=0;}else{if(person.position.distanceTo(car.position)>4.2){document.querySelector('#mission').textContent='МАШИНА ДАЛЕКО — ПОДОЙДИ К НЕЙ';return;}person.visible=false;car.visible=true;driving=true;speed=0;}}
function horn(){try{const ctx=new (window.AudioContext||window.webkitAudioContext)(),o=ctx.createOscillator(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=420;g.gain.value=.055;o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.22);o.onended=()=>ctx.close()}catch(e){}}
function refuel(){if(!driving){document.querySelector('#mission').textContent='ЗАПРАВКА ДОСТУПНА ТОЛЬКО НА МАШИНЕ';return}if(Math.hypot(car.position.x-28,car.position.z-25)>=14){document.querySelector('#mission').textContent='ПОДЪЕДЬ К ЗАПРАВКЕ И НАЖМИ F';return}if(money<100){document.querySelector('#mission').textContent='НУЖНО 100 ₽ ДЛЯ ЗАПРАВКИ';return}money-=100;nitro=100;saveProgress();document.querySelector('#money').textContent=money.toLocaleString('ru-RU')+' ₽';document.querySelector('#boost-meter').style.width='100%';document.querySelector('#mission').textContent='БАК ЗАПРАВЛЕН · −100 ₽'}
function setNight(){night=!night;scene.background.set(night?0x101b2c:0x9aadb5);scene.fog.color.set(night?0x101b2c:0x9aadb5);sun.intensity=night ? 0.35 : 3;scene.children.find(o=>o.isHemisphereLight).intensity=night ? 0.45 : 2;headlights.forEach(l=>l.intensity=night?22:0);streetLights.forEach(l=>l.intensity=night?3.5:0)}
const keys={};let joystickX=0,joystickY=0;addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();if(e.repeat)return;if(k==='r'){car.position.set(0,0,22);car.rotation.y=0;person.position.set(3,0,22);speed=0}if(k==='e'&&started)setMode();if(k==='n'&&started)setNight();if(k==='g'&&started)toggleGarage();if(k==='shift')boost=true;if(k==='h'&&started)horn();if(k==='f'&&started)refuel()});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.key==='Shift')boost=false});
document.querySelector('#start').onclick=()=>{started=true;document.body.classList.add('playing');document.querySelector('main').style.display='none';document.querySelector('#hud').style.display='flex';applyCar()};

// Начальное состояние автосалона и HUD
applyCar();

// Мини-карта и мобильное управление
const map=document.createElement('canvas');map.id='minimap';map.width=180;map.height=180;document.body.appendChild(map);
const mapctx=map.getContext('2d');
function drawMap(){
 mapctx.clearRect(0,0,180,180);mapctx.fillStyle='#18252b';mapctx.fillRect(0,0,180,180);
 mapctx.strokeStyle='#65747a';mapctx.lineWidth=5;
 for(let n=-2;n<=2;n++){const p=90+n*31;mapctx.beginPath();mapctx.moveTo(p,0);mapctx.lineTo(p,180);mapctx.stroke();mapctx.beginPath();mapctx.moveTo(0,p);mapctx.lineTo(180,p);mapctx.stroke();}
 mapctx.fillStyle='#d5b078';traffic.forEach(t=>{const x=90+t.g.position.x/3.5,y=90+t.g.position.z/3.5;if(x>0&&x<180&&y>0&&y<180)mapctx.fillRect(x-2,y-2,4,4)});
 const player=driving?car:person;mapctx.save();mapctx.translate(90+player.position.x/3.5,90+player.position.z/3.5);mapctx.rotate(-player.rotation.y);mapctx.fillStyle=driving?'#ffcf80':'#9ee3b4';mapctx.beginPath();mapctx.moveTo(0,-7);mapctx.lineTo(5,6);mapctx.lineTo(-5,6);mapctx.closePath();mapctx.fill();mapctx.restore();
}
const joystick=document.createElement('div');joystick.id='joystick';joystick.innerHTML='<div id="joystick-knob"></div><div id="joystick-label">УПРАВЛЕНИЕ</div>';document.body.appendChild(joystick);const joystickKnob=joystick.querySelector('#joystick-knob');let joystickPointer=null;function updateJoystick(e){const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,limit=r.width*.34,len=Math.hypot(dx,dy),scale=len>limit?limit/len:1;joystickX=THREE.MathUtils.clamp(dx*scale/limit,-1,1);joystickY=THREE.MathUtils.clamp(dy*scale/limit,-1,1);joystickKnob.style.left=`calc(50% + ${joystickX*limit}px)`;joystickKnob.style.top=`calc(50% + ${joystickY*limit}px)`;}function resetJoystick(){joystickPointer=null;joystickX=0;joystickY=0;joystickKnob.style.left='50%';joystickKnob.style.top='50%'}joystick.addEventListener('pointerdown',e=>{e.preventDefault();joystickPointer=e.pointerId;joystick.setPointerCapture(e.pointerId);updateJoystick(e)});joystick.addEventListener('pointermove',e=>{if(e.pointerId===joystickPointer)updateJoystick(e)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>joystick.addEventListener(ev,resetJoystick));
const actions=document.createElement('div');actions.id='touch-actions';actions.innerHTML='<button data-action="exit">E · ВЫЙТИ</button><button data-action="boost">NITRO</button><button data-action="horn">СИГНАЛ</button><button data-action="fuel">ЗАПРАВКА</button>';document.body.appendChild(actions);
actions.querySelector('[data-action="exit"]').onclick=()=>{if(started)setMode()};
actions.querySelector('[data-action="horn"]').onclick=()=>{if(started)horn()};
actions.querySelector('[data-action="fuel"]').onclick=()=>{if(started)refuel()};
const nitroButton=actions.querySelector('[data-action="boost"]');nitroButton.addEventListener('pointerdown',e=>{e.preventDefault();boost=true});['pointerup','pointercancel','pointerleave'].forEach(ev=>nitroButton.addEventListener(ev,()=>boost=false));



// Дополнительные детали окружения: солнечный диск, облака и многослойные кроны
const skySun=new THREE.Mesh(new THREE.SphereGeometry(7,24,16),new THREE.MeshBasicMaterial({color:0xffe3b2}));
skySun.position.set(-125,105,-180);scene.add(skySun);
const cloudMat=new THREE.MeshStandardMaterial({color:0xf1f3f0,roughness:1,transparent:true,opacity:.88});
const clouds=[];for(let i=0;i<13;i++){const cloud=new THREE.Group();for(let j=0;j<5;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(3.2+(j%3)*.8,12,9),cloudMat);puff.position.set((j-2)*3.2,(j%2)*1.1,Math.sin(j*1.7)*1.5);puff.scale.y=.48;cloud.add(puff)}cloud.position.set((i%5-2)*105,55+(i%3)*12,-150-Math.floor(i/5)*105);scene.add(cloud);clouds.push(cloud)}
const foliageMat=[material(0x315c43,.95),material(0x416b4b,.95),material(0x52764b,.95)];
for(let n=-26;n<=26;n+=7)if(Math.abs(n)>9)for(let [x,z]of [[n,12],[n,-12],[12,n],[-12,n]]){for(let k=0;k<3;k++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55+(k%2)*.25,1),foliageMat[Math.abs(n+k)%3]);crown.position.set(x+(k-1)*1.05,3.25+(k%2)*.7,z+(k%2?-.7:.7));crown.castShadow=true;scene.add(crown)}}



// CITY DETAIL PASS: rooftop equipment, entrances, signs and street furniture
const roofMat=material(0x566168,.72,.28),roofDark=material(0x303a40,.8,.18),doorGlass=material(0x263e49,.22,.35);
buildingColliders.forEach((b,i)=>{
  // Rooftop ventilation units and parapet accents
  block(2.1,1.05,1.7,roofMat,b.x-b.w*.22,b.h+.62,b.z-b.d*.18);
  block(1.25,.72,1.15,roofDark,b.x+b.w*.2,b.h+.45,b.z+b.d*.2);
  block(b.w*.82,.18,.22,roofDark,b.x,b.h+.25,b.z-b.d*.5);
  // A ground-floor entrance and a compact illuminated shop sign
  const frontZ=b.z+(b.z>0?-1:1)*(b.d/2+.11);
  block(1.15,2.15,.16,doorGlass,b.x,1.18,frontZ);
  block(3.9,.22,.9,material([0x9b3540,0x315e70,0xb18a52,0x536d58][i%4],.48,.18),b.x,2.65,frontZ+(b.z>0?-.32:.32));
  block(2.7,.58,.14,material([0xd7b477,0x8db2bd,0xe0d9c7,0xb4c69d][i%4],.5,.12),b.x,3.35,frontZ+(b.z>0?-.15:.15));
});
// Benches, planters and waste bins along the pedestrian edges
const benchWood=material(0x806044,.82),benchMetal=material(0x39464b,.58,.55),planterMat=material(0x777e78,.9);
for(const [x,z,rot] of [[-30,10,0],[30,-10,Math.PI],[10,30,Math.PI/2],[-10,-30,-Math.PI/2],[92,10,0],[-92,-10,Math.PI],[10,92,Math.PI/2],[-10,-92,-Math.PI/2]]){
 const group=new THREE.Group();
 block(2.4,.16,.62,benchWood,0,.62,0,group);
 block(2.4,.72,.14,benchWood,0,1.02,.25,group);
 for(const px of [-.9,.9])block(.13,.62,.14,benchMetal,px,.32,0,group);
 group.position.set(x,0,z);group.rotation.y=rot;scene.add(group);
 const bin=block(.55,.85,.55,material(0x40545b,.65,.25),x+3,.43,z);
 block(.62,.1,.62,benchMetal,x+3,.9,z);
 const planter=block(1.55,.5,1.55,planterMat,x-3,.25,z);
 for(let j=0;j<3;j++){const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(.55,1),foliageMat[j]);shrub.position.set(x-3+(j-1)*.42,.85,z);shrub.castShadow=true;scene.add(shrub)}
}
// A few recognizable bus shelters give the streets a human scale
for(const [x,z,rot] of [[-42,10,0],[42,-10,Math.PI],[10,-104,Math.PI/2],[-10,104,-Math.PI/2]]){
 const shelter=new THREE.Group();
 block(5,.16,2.1,roofDark,0,2.55,0,shelter);
 for(const px of [-2.35,2.35])for(const pz of [-.85,.85])block(.12,2.5,.12,benchMetal,px,1.25,pz,shelter);
 block(4.65,1.55,.08,material(0x86b6c4,.2,.12),0,1.35,-.84,shelter);
 block(4.65,.12,.08,benchWood,0,.55,.72,shelter);
 block(1.05,1.15,.12,material(0xe0b978,.45,.12),-1.55,3.15,-.88,shelter);
 shelter.position.set(x,0,z);shelter.rotation.y=rot;scene.add(shelter);
}
// Decorative road arrows and additional lane markings
const roadMark=material(0xe9e5d7,.72);
for(let n=-3;n<=3;n++)if(n!==0){
 for(const s of [-1,1]){
  const arrow=block(.16,.028,2.5,roadMark,n*62+s*2.7,.085,18,scene);
  arrow.rotation.y=0;
 }
}

const clock=new THREE.Clock(),target=new THREE.Vector3(),look=new THREE.Vector3();function frame(){requestAnimationFrame(frame);let dt=Math.min(clock.getDelta(),.04);clouds.forEach((cloud,i)=>{cloud.position.x+=dt*(i%2?.32:-.24);if(cloud.position.x>290)cloud.position.x=-290;if(cloud.position.x< -290)cloud.position.x=290});if(started){
 traffic.forEach(t=>{if(t.horizontal){t.g.position.x+=t.dir*dt*9;if(t.g.position.x>275)t.g.position.x=-275;if(t.g.position.x< -275)t.g.position.x=275;}else{t.g.position.z+=t.dir*dt*9;if(t.g.position.z>275)t.g.position.z=-275;if(t.g.position.z< -275)t.g.position.z=275;}});
 pedestrians.forEach(p=>{p.userData.phase+=dt*.9;const a=p.userData.phase;p.position.x+=(p.userData.axis?Math.cos(a):Math.sin(a))*.65*dt;p.position.z+=(p.userData.axis?Math.sin(a):Math.cos(a))*.65*dt;p.rotation.y=Math.atan2(Math.cos(a),Math.sin(a));});
 pickups.forEach((coin,i)=>{if(!coin.visible)return;coin.rotation.y+=dt*1.8;coin.position.y=1.15+Math.sin(performance.now()*.002+i)*.16;const actor=driving?car:person;if(actor.position.distanceTo(coin.position)<2.4){coin.visible=false;collected++;collectedIds.add(i);money+=250;saveProgress();document.querySelector('#money').textContent=money.toLocaleString('ru-RU')+' ₽';document.querySelector('#mission').textContent='СОБРАНО: '+collected+'/8 · +250 ₽';if(collected===8)document.querySelector('#mission').textContent='ГОРОД ИССЛЕДОВАН! 8/8';}});
 if(driving){const spec=catalog[selected],boosting=boost&&nitro>0&&(keys.w||keys.arrowup||joystickY<-.18),topSpeed=spec.max+(boosting?22:0);if(boosting)nitro=Math.max(0,nitro-32*dt);else nitro=Math.min(100,nitro+11*dt);if(keys.w||keys.arrowup||joystickY<-.18)speed+=spec.accel*(boosting?1.65:1)*dt;else if(keys.s||keys.arrowdown||joystickY>.18)speed-=34*dt;else speed*=Math.pow(.985,dt*60);speed=THREE.MathUtils.clamp(speed,-12,topSpeed);let steerTarget=THREE.MathUtils.clamp((keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0)+joystickX,-1,1);steer=THREE.MathUtils.lerp(steer,steerTarget,dt*7);if(Math.abs(speed)>.4)car.rotation.y+=steer*dt*speed/12*(keys[' ']?1.7:1)*spec.handling;const oldX=car.position.x,oldZ=car.position.z;const nextX=oldX-Math.sin(car.rotation.y)*speed*dt,nextZ=oldZ-Math.cos(car.rotation.y)*speed*dt;const blocked=buildingColliders.some(b=>nextX>b.x-b.hw-1.1&&nextX<b.x+b.hw+1.1&&nextZ>b.z-b.hd-1.1&&nextZ<b.z+b.hd+1.1);if(!blocked&&Math.abs(nextX)<292&&Math.abs(nextZ)<292){car.position.x=nextX;car.position.z=nextZ}else{speed=0}wheels.forEach(w=>{w.g.rotation.x+=speed*dt/.42;if(Math.abs(w.z)>1)w.g.rotation.y=steer*.3});document.querySelector('#speed').textContent=String(Math.round(Math.abs(speed)*3.6)).padStart(3,'0');document.querySelector('#boost-meter').style.width=nitro+'%'}else{const forward=Math.max(-1,Math.min(1,(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joystickY)),turn=THREE.MathUtils.clamp((keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0)+joystickX,-1,1);person.rotation.y+=turn*dt*2.5;const pace=forward*dt*5,nextX=person.position.x-Math.sin(person.rotation.y)*pace,nextZ=person.position.z-Math.cos(person.rotation.y)*pace;const blocked=buildingColliders.some(b=>nextX>b.x-b.hw-.45&&nextX<b.x+b.hw+.45&&nextZ>b.z-b.hd-.45&&nextZ<b.z+b.hd+.45);if(!blocked&&Math.abs(nextX)<292&&Math.abs(nextZ)<292){person.position.x=nextX;person.position.z=nextZ;}legs.forEach((l,i)=>l.rotation.x=Math.sin(performance.now()*.012+i*Math.PI)*Math.abs(forward)*.55);document.querySelector('#speed').textContent='WALK';}
 document.querySelector('#hud').dataset.mode=driving?'car':'foot';document.querySelector('#mission').textContent=collected>=8?'ГОРОД ИССЛЕДОВАН! 8/8':(driving?'СОБРАНО: '+collected+'/8 · E — ВЫЙТИ':'ПЕШКОМ · E — СЕСТЬ В МАШИНУ');
const focus=driving?car:person;target.set(0,driving?4.5:3.0,driving?8.3:6.2).applyAxisAngle(new THREE.Vector3(0,1,0),focus.rotation.y).add(focus.position);camera.position.lerp(target,1-Math.pow(.001,dt));look.set(0,driving?1.15:1.2,-2.5).applyAxisAngle(new THREE.Vector3(0,1,0),focus.rotation.y).add(focus.position);camera.lookAt(look);drawMap();renderer.render(scene,camera)}}window.__LIFE_CITY={scene,car,traffic,buildingColliders,renderer};import('./visual-upgrade.js').catch(e=>console.warn('LIFE CITY visual assets:',e));frame();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.25:1.65))});document.querySelector('#loading').classList.add('hide');setTimeout(()=>document.querySelector('#loading').remove(),700);