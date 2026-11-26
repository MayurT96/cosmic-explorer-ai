import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SOLAR } from '../data/planets.js';
import { TEXFN, makeTexture, ringTexture, vnoise } from './textures.js';

/* mean longitude at J2000 (degrees) and orbital period (days), for the Real date mode */
const J2000=Date.UTC(2000,0,1,12);
const ORBIT={mercury:[252.25,87.969],venus:[181.98,224.701],earth:[100.46,365.256],mars:[355.45,686.98],jupiter:[34.4,4332.59],saturn:[49.94,10759.22],uranus:[313.23,30688.5],neptune:[304.88,60182],pluto:[238.93,90560]};
/* atmosphere glow: radius factor, colour, edge sharpness */
const ATMO={
 venus:{s:1.1,c:0xf0c070,p:3},earth:{s:1.14,c:0x4aa8ff,p:2.4},mars:{s:1.07,c:0xe08a5a,p:4},
 jupiter:{s:1.04,c:0xe0b080,p:4},saturn:{s:1.04,c:0xe8d0a0,p:4},uranus:{s:1.09,c:0x8fe0ec,p:3},neptune:{s:1.09,c:0x4a78ff,p:3}
};
function atmo(r,color,power){
  return new THREE.Mesh(new THREE.SphereGeometry(r,48,32),new THREE.ShaderMaterial({
    uniforms:{c:{value:new THREE.Color(color)},p:{value:power}},
    vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.0);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 c;uniform float p;varying vec3 vN;varying vec3 vV;void main(){float i=pow(1.0-abs(dot(vN,vV)),p);gl_FragColor=vec4(c*i,i);}',
    blending:THREE.AdditiveBlending,transparent:true,depthWrite:false
  }));
}

/* moons: radius, orbit radius around the planet, angular speed (simplified, not to scale) */
const MOONS={
 earth:[{r:.28,a:2.3,w:1.5,c:0xc4c4c4}],
 mars:[{r:.11,a:1.45,w:3.2,c:0x9a8a7a},{r:.09,a:1.95,w:2.2,c:0x8a7c70}],
 jupiter:[{r:.2,a:3.5,w:2.4,c:0xe0c060},{r:.18,a:4.3,w:1.7,c:0xd8cfc0},{r:.3,a:5.2,w:1.1,c:0xa89c8c},{r:.27,a:6.2,w:.7,c:0x7c726a}],
 saturn:[{r:.3,a:6.8,w:.6,c:0xd9a860}],
 neptune:[{r:.2,a:2.7,w:-1,c:0xb8c4d0}]
};

/* ---------- 3D scene ---------- */
export function createScene({ canvas, stage, labelsEl, cfg, onSelect, onDate, onError, onReady }){
  
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:true})}catch(e){onError('This browser could not start WebGL, so the 3D view is unavailable.');return null}
  const smallScreen=window.innerWidth<=760;
  const maxRatio=()=>window.innerWidth<=760?1.5:2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,maxRatio()));
  renderer.setClearColor(0x03050c,1);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(48,1,.1,2500);
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=true;controls.dampingFactor=.07;controls.enablePan=false;
  controls.minDistance=2.5;controls.maxDistance=700;controls.rotateSpeed=.7;controls.zoomSpeed=.8;
  const ZERO=new THREE.Vector3();
  const homePos=()=>new THREE.Vector3(0,.509,.86).multiplyScalar(114*Math.max(1,((camera.aspect||1)<1?1.7:1.15)/(camera.aspect||1))*(cfg.trueScale?1.7:1));

  scene.add(new THREE.AmbientLight(0x4a5478,.6));
  scene.add(new THREE.PointLight(0xfff2dd,1.5,0));

  function starField(n,size,color){
    const arr=new Float32Array(n*3);
    for(let i=0;i<n;i++){const u=Math.random()*2-1,t=Math.random()*Math.PI*2,s=Math.sqrt(1-u*u),R=700+Math.random()*300;arr[i*3]=R*s*Math.cos(t);arr[i*3+1]=R*u;arr[i*3+2]=R*s*Math.sin(t)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(arr,3));
    return new THREE.Points(g,new THREE.PointsMaterial({color,size,sizeAttenuation:false,transparent:true,opacity:.9}));
  }
  scene.add(starField(smallScreen?1600:3200,1.3,0xcfd8ff));scene.add(starField(smallScreen?140:260,2.4,0xffffff));

  const objs={},pickables=[];
  SOLAR.forEach(p=>{
    const group=new THREE.Group(),tilt=new THREE.Group();
    tilt.rotation.z=THREE.MathUtils.degToRad(p.tilt);group.add(tilt);
    const map=makeTexture(TEXFN[p.id]);
    const isSun=p.id==='sun';
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(p.r,isSun?64:48,isSun?48:32),isSun?new THREE.MeshBasicMaterial({map}):new THREE.MeshStandardMaterial({map,roughness:1,metalness:0}));
    mesh.userData.id=p.id;tilt.add(mesh);pickables.push(mesh);
    const o={data:p,group,mesh,tilt,theta:p.phase};
    if(isSun){
      const gc=document.createElement('canvas');gc.width=gc.height=256;
      const gg=gc.getContext('2d'),gr=gg.createRadialGradient(128,128,10,128,128,128);
      gr.addColorStop(0,'rgba(255,200,90,.9)');gr.addColorStop(.35,'rgba(255,150,40,.35)');gr.addColorStop(1,'rgba(255,120,20,0)');
      gg.fillStyle=gr;gg.fillRect(0,0,256,256);
      const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
      glow.scale.set(34,34,1);group.add(glow);o.glow=glow;
    }else{
      const pk=new THREE.Mesh(new THREE.SphereGeometry(Math.max(p.r*1.5,1.3),12,8),new THREE.MeshBasicMaterial({visible:false}));
      pk.userData.id=p.id;group.add(pk);pickables.push(pk);o.pk=pk;
      const pts=[];for(let k=0;k<=160;k++){const t=k/160*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(t)*p.a,0,Math.sin(t)*p.a))}
      o.orbit=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x2a3d6b,transparent:true,opacity:.75}));
      scene.add(o.orbit);
    }
    if(p.id==='earth'){
      o.clouds=new THREE.Mesh(new THREE.SphereGeometry(p.r*1.02,48,32),new THREE.MeshStandardMaterial({map:makeTexture(TEXFN.clouds),transparent:true,depthWrite:false,roughness:1}));
      tilt.add(o.clouds);
    }
    if(p.id==='saturn'){
      const inner=p.r*1.25,outer=p.r*2.3,rg=new THREE.RingGeometry(inner,outer,128),pos=rg.attributes.position,uv=rg.attributes.uv,v3=new THREE.Vector3();
      for(let i=0;i<pos.count;i++){v3.fromBufferAttribute(pos,i);uv.setXY(i,(v3.length()-inner)/(outer-inner),.5)}
      const ring=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({map:ringTexture(),transparent:true,side:THREE.DoubleSide,depthWrite:false,color:0xdddddd}));
      ring.rotation.x=-Math.PI/2;ring.userData.id=p.id;tilt.add(ring);pickables.push(ring);o.ring=ring;
    }
    if(ATMO[p.id])tilt.add(atmo(p.r*ATMO[p.id].s,ATMO[p.id].c,ATMO[p.id].p));
    o.moons=[];
    (MOONS[p.id]||[]).forEach((m,mi)=>{
      const mm=new THREE.Mesh(new THREE.SphereGeometry(m.r,16,12),new THREE.MeshStandardMaterial({color:m.c,roughness:1}));
      group.add(mm);
      o.moons.push({mesh:mm,a:m.a,w:m.w,theta:mi*1.7+.4});
    });
    group.position.set(Math.cos(o.theta)*p.a,0,Math.sin(o.theta)*p.a);
    scene.add(group);
    const l=document.createElement('div');l.className='lbl';l.textContent=p.name;labelsEl.appendChild(l);o.label=l;
    objs[p.id]=o;
  });

  /* asteroid belt between Mars and Jupiter */
  const belt=(()=>{
    const n=smallScreen?900:1800,arr=new Float32Array(n*3);
    for(let i=0;i<n;i++){const t=Math.random()*Math.PI*2,r=26.4+Math.random()*4.6;arr[i*3]=Math.cos(t)*r;arr[i*3+1]=(Math.random()-.5)*.9;arr[i*3+2]=Math.sin(t)*r}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(arr,3));
    const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0x9aa3b8,size:1.4,sizeAttenuation:false,transparent:true,opacity:.75}));
    scene.add(pts);return pts;
  })();

  /* optional real textures: public/textures/manifest.json maps a body id to an image file */
  let disposed=false;
  (async()=>{
    try{
      const base=import.meta.env.BASE_URL||'/';
      const res=await fetch(base+'textures/manifest.json',{cache:'no-cache'});
      if(!res.ok)return;
      const man=await res.json();
      const loader=new THREE.TextureLoader();
      Object.keys(man||{}).forEach(key=>{
        const file=man[key];if(!file||typeof file!=='string')return;
        loader.load(base+'textures/'+file,tex=>{
          if(disposed)return;
          const target=key==='earth_clouds'?(objs.earth&&objs.earth.clouds):key==='saturn_ring'?(objs.saturn&&objs.saturn.ring):(objs[key]&&objs[key].mesh);
          if(!target||!target.material)return;
          tex.anisotropy=4;target.material.map=tex;target.material.needsUpdate=true;
        },undefined,()=>{/* missing file: keep the generated texture */});
      });
    }catch(e){/* no manifest: keep generated textures */}
  })();

  /* camera state */
  let focusId=null,selId=null,fly=null,placed=false,showLabels=true,W=0,H=0;
  controls.addEventListener('start',()=>{fly=null});
  function highlight(id){
    selId=id;
    Object.keys(objs).forEach(k=>{
      const o=objs[k];o.label.classList.toggle('sel',k===id);
      if(o.orbit){o.orbit.material.color.set(k===id?0x22d3ee:0x2a3d6b);o.orbit.material.opacity=k===id?1:.75}
    });
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    W=w;H=h;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,maxRatio()));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    if(!placed){placed=true;camera.position.copy(homePos());controls.target.copy(ZERO);controls.update()}
  }
  const ro=window.ResizeObserver?new ResizeObserver(resize):null;if(ro)ro.observe(stage);
  window.addEventListener('resize',resize);
  resize();

  /* picking: a click, not a drag */
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null;
  canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
  canvas.addEventListener('pointerup',e=>{
    if(!down)return;
    const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;
    if(moved>6)return;
    const r=canvas.getBoundingClientRect();
    ndc.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
    ray.setFromCamera(ndc,camera);
    const hit=ray.intersectObjects(pickables,false)[0];
    if(hit)onSelect(hit.object.userData.id);
  });

  /* hover highlight */
  let hovId=null,lastMove=0;
  canvas.addEventListener('pointermove',e=>{
    if(e.buttons)return;
    const t=performance.now();if(t-lastMove<50)return;lastMove=t;
    const r=canvas.getBoundingClientRect();
    ndc.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
    ray.setFromCamera(ndc,camera);
    const hit=ray.intersectObjects(pickables,false)[0],id=hit?hit.object.userData.id:null;
    if(id!==hovId){
      if(hovId)objs[hovId].label.classList.remove('hov');
      if(id)objs[id].label.classList.add('hov');
      hovId=id;canvas.style.cursor=id?'pointer':'';
    }
  });
  canvas.addEventListener('pointerleave',()=>{if(hovId){objs[hovId].label.classList.remove('hov');hovId=null;canvas.style.cursor=''}});

  /* render loop */
  const tmp=new THREE.Vector3();let last=performance.now();let sc=0;let raf=0;let readyFired=false;
  function frame(now){
    if(disposed||document.hidden){raf=0;return}
    raf=requestAnimationFrame(frame);
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(!cfg.active||!W)return;
    const sp=cfg.paused?0:cfg.speed;
    const tgt=cfg.trueScale?1:0;
    sc+=(tgt-sc)*(1-Math.pow(.02,dt));if(Math.abs(tgt-sc)<.001)sc=tgt;
    const rsP=1+(.25-1)*sc,rsS=1+(.2-1)*sc;
    if(cfg.dateMode&&!cfg.paused){
      cfg.simMs+=dt*cfg.speed*20*86400000;
      cfg.dateTick=(cfg.dateTick||0)+dt;
      if(cfg.dateTick>.3){cfg.dateTick=0;onDate()}
    }
    Object.keys(objs).forEach(k=>{
      const o=objs[k],p=o.data;
      if(p.a){
        if(cfg.dateMode&&ORBIT[k])o.theta=-THREE.MathUtils.degToRad(ORBIT[k][0]+360*((cfg.simMs-J2000)/86400000)/ORBIT[k][1]);
        else if(!cfg.dateMode)o.theta+=p.w*dt*sp;
        const ae=p.a+(p.au*3-p.a)*sc;
        o.group.position.set(Math.cos(o.theta)*ae,0,Math.sin(o.theta)*ae);
        o.orbit.scale.setScalar(ae/p.a);
      }
      o.tilt.scale.setScalar(k==='sun'?rsS:rsP);
      if(o.glow)o.glow.scale.set(34*rsS,34*rsS,1);
      if(o.pk)o.pk.scale.setScalar(rsP);
      o.mesh.rotation.y+=p.spin*dt*sp;
      if(o.clouds)o.clouds.rotation.y+=p.spin*1.15*dt*sp;
      o.moons.forEach(m=>{m.theta+=m.w*dt*sp;m.mesh.position.set(Math.cos(m.theta)*m.a*rsP,0,Math.sin(m.theta)*m.a*rsP);m.mesh.scale.setScalar(rsP)});
    });
    belt.rotation.y+=.012*dt*sp;
    belt.scale.setScalar(1+(.282-1)*sc);
    if(fly){
      const k=1-Math.pow(.0015,dt),el=(now-fly.t0)/1000;
      if(fly.home){
        const hp=fly.pos||homePos();controls.target.lerp(ZERO,k);camera.position.lerp(hp,k);
        if(el>1.8||camera.position.distanceTo(hp)<.5)fly=null;
      }else{
        const o=objs[fly.id];controls.target.lerp(o.group.position,k);
        const dir=tmp.copy(camera.position).sub(controls.target),cur=dir.length();
        dir.setLength(cur+(fly.dist-cur)*k);camera.position.copy(controls.target).add(dir);
        if(el>1.8)fly=null;
      }
    }else if(focusId){
      const pos=objs[focusId].group.position;
      tmp.copy(pos).sub(controls.target);controls.target.copy(pos);camera.position.add(tmp);
    }
    controls.update();
    renderer.render(scene,camera);
    if(!readyFired){readyFired=true;if(onReady)onReady()}
    if(showLabels){
      Object.keys(objs).forEach(k=>{
        const o=objs[k];tmp.copy(o.group.position);tmp.y+=o.data.r*(k==='sun'?rsS:rsP);tmp.project(camera);
        if(tmp.z>1||tmp.z<-1||tmp.x<-0.96||tmp.x>0.96||tmp.y<-0.96||tmp.y>0.96){o.label.style.display='none';return}
        o.label.style.display='';
        o.label.style.transform=`translate(${((tmp.x*.5+.5)*W).toFixed(1)}px,${((-tmp.y*.5+.5)*H).toFixed(1)}px) translate(-50%,-135%)`;
      });
    }
  }
  function onVis(){
    if(document.hidden){if(raf){cancelAnimationFrame(raf);raf=0}}
    else if(!disposed&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}
  }
  document.addEventListener('visibilitychange',onVis);
  if(!document.hidden)raf=requestAnimationFrame(frame);

  return {
    snapshot(){renderer.render(scene,camera);return canvas.toDataURL('image/png')},
    dispose(){disposed=true;cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',onVis);window.removeEventListener('resize',resize);if(ro)ro.disconnect();controls.dispose();renderer.dispose()},
    resize,
    focus(id,doFly){
      highlight(id);
      if(id&&doFly){focusId=id;fly={id,dist:(id==='sun'?32:objs[id].data.r*3.4+5)*(cfg.trueScale?.4:1),t0:performance.now(),home:false}}
      else{focusId=null;if(!id)fly=null}
    },
    reset(){highlight(null);focusId=null;fly={home:true,t0:performance.now()}},
    view(kind){
      highlight(null);focusId=null;
      const f=Math.max(1,((camera.aspect||1)<1?1.7:1.15)/(camera.aspect||1))*(cfg.trueScale?1.7:1);
      const pos=kind==='top'?new THREE.Vector3(0,1,.0001).multiplyScalar(170*f):new THREE.Vector3(0,.04,1).multiplyScalar(135*f);
      fly={home:true,pos,t0:performance.now()};
    },
    setLabels(v){showLabels=v;Object.keys(objs).forEach(k=>{objs[k].label.style.display=v?'':'none'})}
  };
}

