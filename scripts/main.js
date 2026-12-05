const XNVA_CONTEXTS={home:{title:'Welcome to XNVA Labs',say:'Welcome to the XNVA laboratory. What would you like to explore?',desc:'I’m XNAI, your virtual guide. Choose a section to explore.',gesture:'wave'},founder:{title:'Founder Information',say:'You are viewing Founder Information.',desc:'Learn about the founder and the technical interests behind the lab.',gesture:'bow'},projects:{title:'Project History',say:'Welcome to Project History.',desc:'Explore project records, descriptions, and development status.',gesture:'wave'},laboratory:{title:'Laboratory',say:'Welcome to the XNVA Laboratory.',desc:'Explore the XNAI model and visual experiments.',gesture:'wave'},goals:{title:'Goals & Vision',say:'This page presents the goals and vision of XNVA.',desc:'Explore the mission, values, principles, and roadmap.',gesture:'bow'},smarteyex:{title:'SmartEyeX V-Beta',say:'This is the SmartEyeX V-Beta page.',desc:'Explore the planned public beta and its feature overview.',gesture:'wave'},research:{title:'Research & Publications',say:'This section contains research identifiers and publication links.',desc:'Open the DOI records or visit the ORCID researcher profile.',gesture:'bow'}};
const pageKey=document.body.dataset.page||'home';const fallbackCtx=XNVA_CONTEXTS[pageKey]||XNVA_CONTEXTS.home;function getCtx(){const c=window.XNVA_I18N?.contexts?.[pageKey];const lang=window.XNVA_I18N?.language||'en';if(!c)return fallbackCtx;return {title:c.title[lang]||c.title.en,say:c.say[lang]||c.say.en,desc:c.desc[lang]||c.desc.en,gesture:c.gesture||fallbackCtx.gesture}}let ctx=getCtx();
const $=(s,r=document)=>r.querySelector(s);const $$=(s,r=document)=>[...r.querySelectorAll(s)];
let robotInstances=[];let activeGesture='idle';let speaking=false;
function gesture(name='wave'){activeGesture=name;for(const r of robotInstances)r.userData.gesture=name;}
function sayGreeting(force=false){if(!('speechSynthesis'in window)||!('SpeechSynthesisUtterance'in window)){showNotice('Browser ini belum mendukung suara. Sapaan tetap bisa dibaca di panel.');return}
  if(speaking){speechSynthesis.cancel();speaking=false;return}
  ctx=getCtx();const utter=new SpeechSynthesisUtterance(ctx.say);utter.lang=window.XNVA_I18N?.locale?.()||'en-US';utter.rate=.92;utter.pitch=1.05;const voices=speechSynthesis.getVoices();const voiceLang=utter.lang.split('-')[0].toLowerCase();const matchedVoice=voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith(voiceLang));if(matchedVoice)utter.voice=matchedVoice;utter.onstart=()=>{speaking=true};utter.onend=()=>{speaking=false};utter.onerror=()=>{speaking=false;showNotice('Suara otomatis dibatasi browser. Tekan tombol “Dengar sapaan” untuk mencoba lagi.')};try{speechSynthesis.cancel();speechSynthesis.speak(utter)}catch(e){showNotice('Suara tidak tersedia pada browser ini.')}
}
function showNotice(text){const n=$('#guideNotice');if(n){n.textContent=text;n.classList.remove('hide');setTimeout(()=>n.classList.add('hide'),5000)}}
function openGuide(auto=false){ctx=getCtx();const p=$('#guidePanel');if(!p)return;const title=$('#guideTitle'),desc=$('#guideDescription');if(title)title.textContent=ctx.title;if(desc)desc.textContent=ctx.desc;p.classList.add('open');p.setAttribute('aria-hidden','false');gesture(ctx.gesture);if(auto){setTimeout(()=>{try{sayGreeting()}catch(e){}},450)}}
function closeGuide(){const p=$('#guidePanel');if(p){p.classList.remove('open');p.setAttribute('aria-hidden','true')}}
function wireInterface(){
 const activeLink=$(`[data-navguide="${pageKey}"]`);if(activeLink)activeLink.classList.add('active');
 const loader=$('#loader');const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const release=()=>{if(!loader||loader.classList.contains('done'))return;loader.classList.add('done');document.body.classList.add('ready');sessionStorage.setItem('xnva-loader-seen','1');setTimeout(()=>openGuide(false),420);gesture(getCtx().gesture)};
 if(loader){if(sessionStorage.getItem('xnva-loader-seen')==='1'||reduced){loader.classList.add('done');document.body.classList.add('ready');setTimeout(()=>openGuide(false),360)}else{setTimeout(release,2450);requestAnimationFrame(()=>setTimeout(release,2700))}}
 document.addEventListener('xnva-language-change',()=>{ctx=getCtx();const title=$('#guideTitle'),desc=$('#guideDescription');if(title)title.textContent=ctx.title;if(desc)desc.textContent=ctx.desc;});
 const mb=$('#menuBtn'),links=$('#navlinks');if(mb&&links)mb.addEventListener('click',()=>{const open=links.classList.toggle('open');mb.setAttribute('aria-expanded',String(open))});
 const gt=$('#guideToggle');if(gt)gt.addEventListener('click',()=>{const p=$('#guidePanel');if(p?.classList.contains('open'))closeGuide();else openGuide(true)});
 const close=$('#guideClose');if(close)close.addEventListener('click',closeGuide);
 $$('[data-speak]').forEach(b=>b.addEventListener('click',()=>sayGreeting(true)));
 $$('[data-gesture]').forEach(b=>b.addEventListener('click',()=>gesture(b.dataset.gesture)));
 $$('[data-navguide]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('xnva-next-context',a.dataset.navguide)}catch(e){} }));
 window.addEventListener('pagehide',()=>{if('speechSynthesis'in window)speechSynthesis.cancel()});
}
// Load and draw a rigged procedural robot in WebGL; CSS/emoji is kept as fallback if CDN is unavailable.
async function createRobot(canvas,scale='hero'){
 try{
  const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.168.0/build/three.module.js');
  if(!canvas||!canvas.isConnected)return null;
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x06111d,.055);
  const camera=new THREE.PerspectiveCamera(33,1,.1,60);camera.position.set(0,1.25,6.8);
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  scene.add(new THREE.HemisphereLight(0xb9e2ff,0x07101b,2.0));
  const key=new THREE.DirectionalLight(0xd5ecff,3.2);key.position.set(3,5,6);scene.add(key);
  const rim=new THREE.PointLight(0x168bff,35,9);rim.position.set(-2,2,1);scene.add(rim);const cyan=new THREE.PointLight(0x53e7ff,18,6);cyan.position.set(2,1,3);scene.add(cyan);
  const metal=new THREE.MeshStandardMaterial({color:0xb9c8d6,metalness:.78,roughness:.27});const lightMetal=new THREE.MeshStandardMaterial({color:0xf0f5fa,metalness:.68,roughness:.24});const dark=new THREE.MeshStandardMaterial({color:0x111f2b,metalness:.62,roughness:.34});const black=new THREE.MeshStandardMaterial({color:0x020812,metalness:.35,roughness:.15,emissive:0x04152a});const blue=new THREE.MeshStandardMaterial({color:0x238bff,metalness:.5,roughness:.2,emissive:0x066dff,emissiveIntensity:1.3});const eyeMat=new THREE.MeshStandardMaterial({color:0x8ff3ff,emissive:0x12baff,emissiveIntensity:3.5,metalness:.1,roughness:.2});
  const root=new THREE.Group();root.position.y=-.95;scene.add(root);
  function mesh(geo,mat,parent,x,y,z,rx=0,ry=0,rz=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);m.castShadow=false;m.receiveShadow=false;return m}
  function ball(parent,mat,x,y,z,sx,sy,sz){return mesh(new THREE.SphereGeometry(1,24,18),mat,parent,x,y,z,0,0,0).scale.set(sx,sy,sz)}
  function box(parent,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){return mesh(new THREE.BoxGeometry(sx,sy,sz),mat,parent,x,y,z,rx,ry,rz)}
  function cylinder(parent,mat,x,y,z,r1,r2,h,rotZ=0){return mesh(new THREE.CylinderGeometry(r1,r2,h,18),mat,parent,x,y,z,0,0,rotZ)}
  // Torso and chest plates
  const torso=new THREE.Group();torso.position.y=1.58;root.add(torso);
  ball(torso,dark,0,0,0,.58,.67,.34);ball(torso,lightMetal,0,.08,.025,.56,.61,.32);
  box(torso,dark,0,-.34,.02,.48,.24,.28,.05,0,0);box(torso,metal,0,-.55,.015,.28,.15,.24);
  box(torso,blue,0,.02,.335,.25,.29,.035,0,0,0); // chest emblem plate
  // stylized X logo as crossing blue diagonal bars
  box(torso,lightMetal,0,.03,.36,.04,.26,.025,0,0,-.68);box(torso,lightMetal,0,.03,.365,.04,.26,.025,0,0,.68);
  // Neck
  cylinder(root,dark,0,2.27,0,.15,.17,.18);cylinder(root,metal,0,2.31,0,.12,.14,.12);
  // head group, tilt and nod for gesture
  const head=new THREE.Group();head.position.set(0,2.76,0);root.add(head);
  ball(head,metal,0,0,0,.65,.59,.50);ball(head,lightMetal,0,.05,.01,.61,.56,.48);
  // dark glass face panel in front
  const face=mesh(new THREE.SphereGeometry(1,28,20,0,Math.PI*2,0,Math.PI*.72),black,head,0,-.01,.16,0,0,0);face.scale.set(.51,.43,.38);face.rotation.x=.08;
  // face frame / forehead trim
  box(head,dark,0,.38,.31,.78,.09,.14,.05,0,0);
  // glowing curved eyes as arc-shaped line tubes
  function eyeArc(cx,cy,cz){const pts=[];for(let i=0;i<=20;i++){const a=Math.PI*.15+(i/20)*Math.PI*.70;pts.push(new THREE.Vector3(cx+Math.cos(a)*.13,cy+Math.sin(a)*.11,cz))}const curve=new THREE.CatmullRomCurve3(pts);return new THREE.Mesh(new THREE.TubeGeometry(curve,.3,.025,8,false),eyeMat)}
  head.add(eyeArc(-.19,.01,.50));head.add(eyeArc(.19,.01,.50));
  // Side ear / headset discs
  for(const side of [-1,1]){cylinder(head,blue,side*.62,-.02,.02,.18,.18,.12,Math.PI/2);cylinder(head,dark,side*.68,-.02,.02,.13,.13,.14,Math.PI/2);box(head,blue,side*.63,.25,.02,.07,.22,.12,0,0,side*.14)}
  // Jointed arms, hands and fingers
  const arms=[];
  for(const side of [-1,1]){
    const shoulder=new THREE.Group();shoulder.position.set(side*.57,1.96,0);root.add(shoulder);ball(shoulder,blue,0,0,0,.22,.22,.22);ball(shoulder,metal,0,0,0,.18,.18,.18);
    cylinder(shoulder,lightMetal,0,-.36,0,.115,.14,.55,side*.08);ball(shoulder,dark,0,-.67,.02,.15,.15,.15);
    const elbow=new THREE.Group();elbow.position.set(0,-.69,.02);shoulder.add(elbow);cylinder(elbow,metal,0,-.29,0,.09,.11,.44);ball(elbow,blue,0,-.51,.015,.12,.12,.12);cylinder(elbow,lightMetal,0,-.66,.035,.10,.085,.19);
    // Palm and articulated-looking fingers
    ball(elbow,lightMetal,0,-.79,.09,.14,.12,.10);for(let f=0;f<3;f++){const fx=(f-1)*.075;cylinder(elbow,metal,fx,-.91,.12,.025,.025,.13,fx*.6);ball(elbow,blue,fx,-.98,.12,.028,.03,.028)}
    arms.push({side,shoulder,elbow});
  }
  // Waist and legs with hip groups
  ball(root,dark,0,1.0,0,.38,.24,.28);
  const legs=[];
  for(const side of [-1,1]){
    const hip=new THREE.Group();hip.position.set(side*.23,.97,0);root.add(hip);ball(hip,blue,0,0,0,.16,.16,.16);cylinder(hip,lightMetal,0,-.33,0,.125,.15,.48);
    ball(hip,dark,0,-.60,.01,.16,.15,.16);cylinder(hip,metal,0,-.84,.01,.12,.12,.38);
    const foot=mesh(new THREE.SphereGeometry(1,20,14),dark,hip,0,-1.04,.10);foot.scale.set(.18,.10,.29);box(hip,blue,0,-1.07,.28,.17,.03,.04);
    legs.push({side,hip});
  }
  // Holographic ring and floor reflection
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.0,.012,8,100),new THREE.MeshBasicMaterial({color:0x208fff,transparent:true,opacity:.7}));ring.rotation.x=Math.PI/2;ring.position.y=-.01;ring.scale.set(1.35,1,1);root.add(ring);
  // floating data sparkles
  const dots=[];const dotMat=new THREE.MeshBasicMaterial({color:0x58dfff});for(let i=0;i<18;i++){const d=mesh(new THREE.SphereGeometry(.014,6,6),dotMat,scene,(Math.random()-.5)*3,Math.random()*3-.2,(Math.random()-.5)*.8);dots.push({d,phase:Math.random()*6})}
  const instance={root,head,torso,arms,legs,ring,canvas,scale,THREE,renderer,scene,camera,userData:{gesture:activeGesture||'idle'},destroyed:false};robotInstances.push(instance);
  let width=0,height=0;function resize(){const w=Math.max(1,canvas.clientWidth||300),h=Math.max(1,canvas.clientHeight||300);if(w===width&&h===height)return;width=w;height=h;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();camera.position.set(0,scale==='hero'?1.48:1.2,scale==='hero'?7.0:7.3);camera.lookAt(0,scale==='hero'?1.15:1.0,0)}
  const ro=new ResizeObserver(resize);ro.observe(canvas);resize();let start=performance.now();
  function render(now){if(instance.destroyed||!canvas.isConnected){ro.disconnect();renderer.dispose();return}resize();const t=(now-start)/1000;root.position.y=-.94+Math.sin(t*1.25)*.05;root.rotation.y=Math.sin(t*.42)*.13;head.rotation.y=Math.sin(t*.7)*.10;head.rotation.x=Math.sin(t*.8)*.035;torso.rotation.z=Math.sin(t*.75)*.018;ring.rotation.z=t*.25;
    const g=instance.userData.gesture||'idle';let wave=0,bow=0,walk=0,point=0,nod=0;if(g==='wave'){wave=Math.sin(t*5.2)*.35+.25}if(g==='bow'){bow=Math.max(0,Math.sin(t*1.4))*0.25}if(g==='walk'){walk=Math.sin(t*7)*.35}if(g==='point'){point=.62+Math.sin(t*1.4)*.035}if(g==='nod'){nod=Math.max(0,Math.sin(t*2.7))*.13}if(g==='fly'){root.position.y+=Math.sin(t*2)*.16;root.rotation.z=Math.sin(t*1.5)*.08}if(g==='ojigi'){bow=(Math.sin(t*2.4)>0?Math.sin(t*2.4):0)*.5}
    torso.rotation.x=-bow;head.rotation.x+=bow*.55+nod;if(g==='point')head.rotation.y-=.32;
    for(const a of arms){a.shoulder.rotation.z=a.side===1?(-.1-wave*.95-point):(.12+walk*.25);a.elbow.rotation.z=a.side===1?(-.1-wave*.48-point*.38):(.08-walk*.2);}
    for(const l of legs){l.hip.rotation.x=walk*l.side}
    for(const d of dots){d.d.position.y+=Math.sin(t+d.phase)*.0007;d.d.material.opacity=.4+(.4*Math.sin(t*2+d.phase))}
    renderer.render(scene,camera);requestAnimationFrame(render)}requestAnimationFrame(render);return instance;
 }catch(err){canvas.classList.add('robot-fallback');canvas.setAttribute('aria-label','Animasi robot 3D tidak dapat dimuat. Periksa koneksi internet.');return null}
}
function loadRobots(){const canvases=$$('canvas[data-xnai]');for(const c of canvases)createRobot(c,c.dataset.xnai||'mini');}
async function renderProjects(){const grid=$('#projectGrid');if(!grid)return;const input=$('#projectSearch');let data=[];try{const r=await fetch('content/projects.json',{cache:'no-store'});if(!r.ok)throw new Error('fetch failed');data=(await r.json()).projects||[]}catch(e){grid.innerHTML='<article class="card"><h3>Arsip proyek belum termuat</h3><p>Pastikan folder content/projects.json ikut di-deploy.</p></article>';return}
 const show=()=>{const q=(input?.value||'').trim().toLowerCase();const found=data.filter(p=>[p.name,p.category,p.status,p.description,p.stage].join(' ').toLowerCase().includes(q));grid.innerHTML='';for(const p of found){const card=document.createElement('article');card.className='card project-card';const badge=document.createElement('span');badge.className='badge';badge.textContent=p.status||'Project';const cat=document.createElement('div');cat.className='kicker';cat.textContent=p.category||'XNVA project';const h=document.createElement('h3');h.className='pname';h.textContent=p.name;const d=document.createElement('p');d.textContent=p.description;const s=document.createElement('div');s.className='project-stage';s.textContent=p.stage||'';card.append(badge,cat,h,d,s);grid.append(card)}const count=$('#projectCount');if(count)count.textContent=`${found.length} of ${data.length} projects`;};show();input?.addEventListener('input',show)}
wireInterface();loadRobots();renderProjects();
