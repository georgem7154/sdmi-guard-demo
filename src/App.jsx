import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, BatteryFull, Bell, CarFront, Check, ChevronDown, CircleHelp, Clock3, Crosshair, Gauge, HeartPulse, Menu, Moon, Play, Radio, Shield, ShieldCheck, Siren, SlidersHorizontal, Sparkles, TriangleAlert, Wifi, Zap } from 'lucide-react'

function RoadScene({ incident, stopped }) {
  const host = useRef(null)
  useEffect(() => {
    const el = host.current
    if (!el) return
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#070d17')
    scene.fog = new THREE.FogExp2('#070d17', .012)
    const camera = new THREE.PerspectiveCamera(48, el.clientWidth / el.clientHeight, .1, 180)
    camera.position.set(8.5, 7.2, 17)
    camera.lookAt(0, 1.0, -11)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    el.appendChild(renderer.domElement)
    scene.add(new THREE.HemisphereLight(0xa9c9e8, 0x17202b, 2))
    const key = new THREE.DirectionalLight(0xffe2c1, 3.2)
    key.position.set(-7, 13, 8); key.castShadow = true; scene.add(key)
    const fill = new THREE.PointLight(0x4e9fff, 55, 36)
    fill.position.set(5, 6, -13); scene.add(fill)
    const road = new THREE.Mesh(new THREE.PlaneGeometry(19, 150), new THREE.MeshStandardMaterial({color:0x202a36,roughness:.94}))
    road.rotation.x=-Math.PI/2; road.position.set(0,-.08,-48); road.receiveShadow=true; scene.add(road)
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.MeshStandardMaterial({color:0x080f19,roughness:1}))
    ground.rotation.x=-Math.PI/2;ground.position.set(0,-.16,-45);scene.add(ground)
    const laneMat = new THREE.MeshBasicMaterial({color:0x9eb0c0})
    const dashes=[]
    for(let z=-115;z<20;z+=7) for(const x of [-3.05,3.05]){
      const d=new THREE.Mesh(new THREE.BoxGeometry(.11,.025,2.8),laneMat);d.position.set(x,.015,z);scene.add(d);dashes.push(d)
    }
    for(const x of [-8.8,8.8]){
      const edge=new THREE.Mesh(new THREE.BoxGeometry(.08,.035,150),new THREE.MeshBasicMaterial({color:0x347ca1}));edge.position.set(x,.02,-48);scene.add(edge)
    }
    const lampPosts=[]
    for(let z=-100;z<15;z+=13) for(const x of [-10,10]){
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.065,3.2,8),new THREE.MeshStandardMaterial({color:0x4b5b6b}))
      pole.position.set(x,1.6,z);scene.add(pole)
      const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),new THREE.MeshBasicMaterial({color:0x8bdcff}))
      bulb.position.set(x,3.2,z);scene.add(bulb)
      const glow=new THREE.PointLight(0x4d9dff,1.7,10);glow.position.set(x,3,z);scene.add(glow)
      lampPosts.push({pole,bulb,glow,z})
    }
    // City silhouettes and atmospheric lights
    for(let i=0;i<40;i++){
      const h=3+Math.random()*9,w=1.2+Math.random()*3
      const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,2+Math.random()*3),new THREE.MeshStandardMaterial({color:i%3?0x142536:0x1b3042,roughness:1}))
      b.position.set((i%2?1:-1)*(13+Math.random()*16),h/2,-20-Math.random()*85);scene.add(b)
      if(i%3===0){const win=new THREE.PointLight(0x2f80bb,.5,7);win.position.set(b.position.x,h*.65,b.position.z);scene.add(win)}
    }
    const mat=(color,metalness=.25,roughness=.42,extra={})=>new THREE.MeshStandardMaterial({color,metalness,roughness,...extra})
    const wheelMat=mat(0x090c11,.05,.9), rubber=mat(0x15191e,.05,.9)
    function makeCar(color, withDriver=true){
      const g=new THREE.Group()
      const paint=mat(color,.72,.25), glass=mat(0x4d839f,.55,.16,{transparent:true,opacity:.42}), dark=mat(0x101c29,.45,.3)
      const lower=new THREE.Mesh(new THREE.BoxGeometry(2.15,.48,4.45),paint);lower.position.y=.67;lower.castShadow=true;g.add(lower)
      const hood=new THREE.Mesh(new THREE.BoxGeometry(2.05,.22,1.15),paint);hood.position.set(0,.98,-1.48);g.add(hood)
      const trunk=new THREE.Mesh(new THREE.BoxGeometry(2.05,.2,.75),paint);trunk.position.set(0,.96,1.72);g.add(trunk)
      const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.72,.88,2.15),dark);cabin.position.set(0,1.35,-.05);cabin.castShadow=true;g.add(cabin)
      const wind=new THREE.Mesh(new THREE.BoxGeometry(1.58,.67,.035),glass);wind.position.set(0,1.42,-1.14);wind.rotation.x=-.12;g.add(wind)
      const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(1.55,.63,.035),glass);rearGlass.position.set(0,1.42,1.02);rearGlass.rotation.x=.12;g.add(rearGlass)
      for(const x of [-.88,.88]) for(const z of [-.12]){
        const side=new THREE.Mesh(new THREE.BoxGeometry(.035,.62,1.65),glass);side.position.set(x,1.42,z);g.add(side)
      }
      for(const x of [-1.08,1.08]) for(const z of [-1.42,1.42]){
        const w=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.24,24),wheelMat);w.rotation.z=Math.PI/2;w.position.set(x,.42,z);w.castShadow=true;g.add(w)
        const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.25,16),mat(0x8996a3,.8,.22));hub.rotation.z=Math.PI/2;hub.position.copy(w.position);g.add(hub)
      }
      for(const x of [-.72,.72]){
        const head=new THREE.Mesh(new THREE.BoxGeometry(.42,.16,.05),new THREE.MeshBasicMaterial({color:0xd9f5ff}));head.position.set(x,.84,-2.24);g.add(head)
        const tail=new THREE.Mesh(new THREE.BoxGeometry(.4,.16,.05),new THREE.MeshBasicMaterial({color:0xff263f}));tail.position.set(x,.84,2.24);g.add(tail)
      }
      // A seated, articulated 3D driver is visible through the glass.
      if(withDriver){
        const person=new THREE.Group()
        const skin=mat(0xc88f6b,.05,.8),shirt=mat(0x253f58,.12,.72),pants=mat(0x18212d,.05,.85)
        const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.48,5,10),shirt);torso.position.set(0,1.28,.18);torso.rotation.x=-.16;person.add(torso)
        const head=new THREE.Mesh(new THREE.SphereGeometry(.22,20,16),skin);head.position.set(0,1.79,-.02);person.add(head)
        const hair=new THREE.Mesh(new THREE.SphereGeometry(.225,16,10,0,Math.PI*2,0,Math.PI*.48),mat(0x20232b));hair.position.set(0,1.84,-.035);person.add(hair)
        const neck=new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,.16,10),skin);neck.position.set(0,1.56,-.01);person.add(neck)
        for(const s of [-1,1]){
          const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.48,4,8),shirt);arm.position.set(s*.34,1.37,-.34);arm.rotation.x=-1.0;arm.rotation.z=s*.22;person.add(arm)
          const hand=new THREE.Mesh(new THREE.SphereGeometry(.095,12,10),skin);hand.position.set(s*.31,1.16,-.62);person.add(hand)
          const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.48,4,8),pants);leg.position.set(s*.17,.83,.48);leg.rotation.x=1.12;person.add(leg)
        }
        person.position.z=-.05;g.add(person)
        const wheel=new THREE.Mesh(new THREE.TorusGeometry(.28,.045,8,24),mat(0x111820));wheel.position.set(0,1.12,-.66);wheel.rotation.x=.28;g.add(wheel)
      }
      g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
      return g
    }
    const hero=makeCar(0x087c91,true);hero.position.set(-1.25,0,-12);scene.add(hero)
    const other=makeCar(0xb54b3c,false);other.position.set(1.35,0,-16);scene.add(other)
    const traffic=[]
    for(const cfg of [{x:-4.9,z:-37,c:0xc4cbd2},{x:4.9,z:-48,c:0x4b6e9a},{x:-4.9,z:-63,c:0x7d8994}]){
      const c=makeCar(cfg.c,false);c.scale.setScalar(.82);c.position.set(cfg.x,0,cfg.z);scene.add(c);traffic.push(c)
    }
    // Smoke, sparks and fragments are real animated 3D particles, activated by the crash event.
    const smokeCount=150, smokePositions=new Float32Array(smokeCount*3), smokeSizes=new Float32Array(smokeCount)
    const smokeGeo=new THREE.BufferGeometry();smokeGeo.setAttribute('position',new THREE.BufferAttribute(smokePositions,3))
    const smoke=new THREE.Points(smokeGeo,new THREE.PointsMaterial({color:0x9aa6b1,size:.68,transparent:true,opacity:.0,depthWrite:false,sizeAttenuation:true}));scene.add(smoke)
    const sparkCount=100,sparkPositions=new Float32Array(sparkCount*3)
    const sparkGeo=new THREE.BufferGeometry();sparkGeo.setAttribute('position',new THREE.BufferAttribute(sparkPositions,3))
    const sparks=new THREE.Points(sparkGeo,new THREE.PointsMaterial({color:0xffb35b,size:.16,transparent:true,opacity:0,depthWrite:false}));scene.add(sparks)
    const fragments=[]
    for(let i=0;i<22;i++){
      const shard=new THREE.Mesh(new THREE.BoxGeometry(.12+Math.random()*.18,.08+Math.random()*.13,.1+Math.random()*.2),mat(i%2?0x9daab5:0x26323d,.45,.45))
      shard.visible=false;scene.add(shard);fragments.push(shard)
    }
    const flash=new THREE.PointLight(0xffa65c,0,22);flash.position.set(0,1.5,-14);scene.add(flash)
    const stars=[]
    for(let i=0;i<260;i++)stars.push((Math.random()-.5)*120,Math.random()*28+4,-Math.random()*120)
    const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(stars,3))
    scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0x9bc9e8,size:.1})))
    let raf, frame=0, crashStarted=0
    const clock=new THREE.Clock()
    const resize=()=>{camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight)}
    window.addEventListener('resize',resize)
    const animate=()=>{
      raf=requestAnimationFrame(animate);frame++;const t=clock.getElapsedTime()
      const crashT=incident?Math.max(0,t):0
      // Traffic advances toward the viewer until the event is triggered.
      if(!stopped&&!incident){dashes.forEach(d=>{d.position.z+=.13;if(d.position.z>18)d.position.z=-115})}
      lampPosts.forEach(p=>{if(!stopped&&!incident){p.z+=.13;if(p.z>18)p.z=-100;p.pole.position.z=p.z;p.bulb.position.z=p.z;p.glow.position.z=p.z}})
      traffic.forEach((c,i)=>{if(!stopped&&!incident)c.position.z+=.08+i*.018})
      // Two detailed vehicles converge, impact, recoil and settle into a wrecked position.
      if(incident){
        const approach=Math.min(crashT/1.6,1)
        hero.position.x=-1.25+approach*.72
        other.position.x=1.35-approach*.72
        hero.position.z=-12-approach*2
        other.position.z=-16+approach*2
        if(crashT>1.6){
          const hit=crashT-1.6
          const recoil=Math.min(hit*1.8,1)
          hero.rotation.y=Math.sin(hit*10)*.045
          other.rotation.y=-Math.sin(hit*9)*.06
          hero.position.x=-.53-recoil*.18
          other.position.x=.63+recoil*.2
          hero.position.z=-14+Math.min(hit*.22,.5)
          other.position.z=-14+Math.min(hit*.4,1.2)
          flash.intensity=hit<.25?85*(1-hit/.25):Math.max(0,4-hit)*2
          const impact=hit<.25?1:Math.max(0,1-(hit-.25)/4)
          smoke.material.opacity=.68*impact
          sparks.material.opacity=hit<.8?1-hit/0.8:0
          for(let i=0;i<smokeCount;i++){
            const a=i*2.399, r=.12+((i*37)%100)/100*2.4, rise=((t*1.1+i*.17)%5)
            smokePositions[i*3]=.05+Math.cos(a)*r
            smokePositions[i*3+1]=1.1+rise
            smokePositions[i*3+2]=-17+Math.sin(a)*r*.65
          }
          smokeGeo.attributes.position.needsUpdate=true
          for(let i=0;i<sparkCount;i++){
            const a=i*2.4, speed=.5+(i%11)*.16, age=(hit*2.4+i*.037)%1.5
            sparkPositions[i*3]=Math.cos(a)*age*speed
            sparkPositions[i*3+1]=1+Math.abs(Math.sin(a))*age*speed*1.4-age*age*1.3
            sparkPositions[i*3+2]=-14+Math.sin(a)*age*speed
          }
          sparkGeo.attributes.position.needsUpdate=true
          fragments.forEach((p,i)=>{p.visible=hit>.03;p.position.set(Math.sin(i*8)*Math.min(hit,1)*1.7, .55+Math.abs(Math.cos(i*4))*Math.min(hit,1)*1.3, -14+Math.cos(i*7)*Math.min(hit,1)*1.8);p.rotation.set(hit*i*.7,hit*i,hit*i*.4)})
        }
      }
      if(stopped){hero.position.x=-1.25;other.position.x=1.35}
      renderer.render(scene,camera)
    }
    animate()
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);renderer.dispose();el.removeChild(renderer.domElement)}
  },[incident,stopped])
  return <div className="road-scene" ref={host}><div className="scene-vignette"/><div className="scene-label"><span className="live-dot"/>{stopped?'VEHICLE SECURED':incident?'COLLISION SEQUENCE · 3D':'LIVE 3D TRAFFIC SIMULATION'}</div><div className="scene-bottom"><span>3D DRIVER + MULTI-VEHICLE SCENE</span><span>SIMULATED CRASH · SMOKE · SPARKS</span></div></div>
}
function Waveform({ alert }) {
  const [phase,setPhase]=useState(0)
  useEffect(()=>{const t=setInterval(()=>setPhase(p=>p+1),70);return()=>clearInterval(t)},[])
  const points=Array.from({length:100},(_,i)=>{const x=i*3.2;const pulse=(i+phase)%38;let y=25+Math.sin((i+phase)*.22)*2;if(pulse===10)y=8;if(pulse===11)y=43;if(pulse===12)y=4;if(pulse===13)y=25;return x+','+y}).join(' ')
  return <svg className="wave" viewBox="0 0 320 52" preserveAspectRatio="none"><polyline points={points} fill="none" stroke={alert?'#ff6675':'#57dfc0'} strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"/></svg>
}

function Metric({icon:Icon,label,value,unit,change,warning}){return <div className="metric"><div className="metric-icon"><Icon size={15}/></div><div className="metric-copy"><span>{label}</span><strong className={warning?'warning':''}>{value}<small>{unit}</small></strong></div>{change&&<span className="metric-change">{change}</span>}</div>}

export default function App(){
  const [scenario,setScenario]=useState('normal')
  const [running,setRunning]=useState(true)
  const [showEnd,setShowEnd]=useState(false)
  const incident=scenario!=='normal'
  const stopped=scenario==='safe'
  const [seconds,setSeconds]=useState(0)
  useEffect(()=>{if(!running)return;const t=setInterval(()=>setSeconds(s=>s+1),1000);return()=>clearInterval(t)},[running])
  const trigger=()=>{setScenario('incident');setRunning(true);setShowEnd(false)}
  const safeStop=()=>{setScenario('safe');setRunning(false);setShowEnd(true)}
  const reset=()=>{setScenario('normal');setRunning(true);setShowEnd(false);setSeconds(0)}
  const time=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Shield size={20}/><span/></span><span className="brand-name">SDMI<span>GUARD</span><small>INTELLIGENT DRIVER SAFETY</small></span></a>
      <nav><a className="active" href="#dashboard">Overview</a><a href="#monitoring">Monitoring</a><a href="#outcomes">Outcomes</a></nav>
      <div className="top-right"><span className="system-status"><span className="live-dot"/> SYSTEM ONLINE</span><button className="icon-button" aria-label="Notifications"><Bell size={17}/></button><div className="avatar">SG</div></div>
    </header>
    <div className="page">
      <section className="intro" id="dashboard">
        <div><div className="eyebrow"><span/> DRIVER SAFETY INTELLIGENCE <span className="eyebrow-line"/></div><h1>One emergency.<br/><em>Two outcomes.</em></h1><p>Real-time driver awareness. Intelligent intervention. A safer journey.</p></div>
        <div className="intro-actions"><div className="session"><span>SESSION ID</span><strong>SG-0248-A91</strong></div><button className="btn btn-outline" onClick={reset}><span className="reset-symbol">↻</span> Reset demo</button></div>
      </section>
      <section className="dashboard-grid">
        <div className="main-column">
          <div className="section-head"><div><span className="section-kicker">01 / ENVIRONMENT</span><h2>Road awareness</h2></div><span className="tag"><span className="live-dot"/> {stopped?'SAFE STOP':incident?'INCIDENT MODE':'LIVE SIMULATION'}</span></div>
          <RoadScene incident={incident} stopped={stopped}/>
          <div className="scene-controls"><div className="control-info"><span className="control-icon"><CarFront size={16}/></span><span><b>{stopped?'Vehicle safely stopped':incident?'Potential collision detected':'Vehicle in motion'}</b><small>{stopped?'Intervention complete · hazards controlled':incident?'Monitoring risk and driver response':'Forward road and driver state are being monitored'}</small></span></div><div className="control-buttons"><button className={'btn btn-sm '+(scenario==='normal'?'btn-selected':'btn-outline')} onClick={reset}>Normal drive</button><button className={'btn btn-sm '+(incident?'btn-danger':'btn-outline')} onClick={trigger}><Siren size={13}/> Trigger event</button><button className="btn btn-sm btn-primary" onClick={safeStop}><ShieldCheck size={13}/> Safe stop</button></div></div>
          <div className="outcome-strip" id="outcomes"><div className="outcome-icon"><ShieldCheck size={18}/></div><div><span>SDMI GUARD RESPONSE</span><strong>{stopped?'A controlled stop. A different ending.':incident?'Intervention sequence initiated':'Ready before the unexpected.'}</strong></div><div className="outcome-right">{stopped?<><Check size={15}/> SAFE OUTCOME</>:incident?<><AlertTriangle size={15}/> ACTION REQUIRED</>:<><Radio size={15}/> STANDING BY</>}</div></div>
        </div>
        <aside className="side-column" id="monitoring">
          <div className="section-head"><div><span className="section-kicker">02 / DRIVER STATE</span><h2>Live monitoring</h2></div><button className="more-button"><SlidersHorizontal size={15}/></button></div>
          <div className="driver-card">
            <div className="driver-card-head"><div><span className="micro-label">DRIVER CAMERA</span><strong>Cabin observation</strong></div><span className="camera-live"><span className="live-dot"/> LIVE</span></div>
            <div className="driver-visual"><div className="scan-line"/><div className="face-frame"><div className="head-shape"><div className="hair"/><div className="face"><i/><i/><b/></div></div><span className="face-corner tl"/><span className="face-corner tr"/><span className="face-corner bl"/><span className="face-corner br"/></div><div className="camera-meta"><span>FACE DETECTED</span><span>CONFIDENCE 98.4%</span></div><div className="camera-overlay">AI VISION · SIMULATED</div></div>
            <div className="driver-status"><span className="status-check"><Check size={12}/></span><span><b>{incident?'Attention required':'Driver detected'}</b><small>{incident?'Elevated alertness monitoring':'Eyes on road · posture normal'}</small></span><span className="confidence">{incident?'REVIEW':'98.4%'}</span></div>
          </div>
          <div className="vitals-card">
            <div className="card-heading"><div><span className="micro-label">BIOMETRIC SIGNAL</span><strong><HeartPulse size={15}/> Heart rate</strong></div><span className="signal-state"><span className="live-dot"/> LIVE</span></div>
            <div className="heart-reading"><strong>{incident?'108':'76'}</strong><span>BPM</span><span className="reading-note">{incident?'↑ 32 BPM':'Within normal range'}</span></div>
            <Waveform alert={incident}/>
            <div className="wave-legend"><span><i/> ECG SIGNAL</span><span>LEAD I · SIMULATED</span></div>
          </div>
          <div className="metrics-card">
            <div className="card-heading"><div><span className="micro-label">DRIVER VITALS</span><strong>Health indicators</strong></div><span className="tiny-muted">UPDATED NOW</span></div>
            <div className="metrics-grid">
              <Metric icon={Activity} label="Oxygen level" value="98" unit="%" change="Normal"/>
              <Metric icon={Gauge} label="Fatigue index" value={incident?'68':'12'} unit="/100" warning={incident} change={incident?'Elevated':'Low'}/>
              <Metric icon={Zap} label="Stress level" value={incident?'74':'22'} unit="/100" warning={incident} change={incident?'High':'Low'}/>
              <Metric icon={Crosshair} label="Eye attention" value={incident?'64':'96'} unit="%" warning={incident} change={incident?'Reduced':'Focused'}/>
            </div>
          </div>
        </aside>
      </section>
      <section className="bottom-grid">
        <div className="bottom-card"><div className="bottom-card-head"><div><span className="section-kicker">03 / EVENT LOG</span><h3>Journey timeline</h3></div><span className="tiny-muted">SESSION {time}</span></div><div className="timeline"><div className="timeline-item"><span className="timeline-dot green"/><div><b>Monitoring active</b><small>Driver and road sensing initialized</small></div><time>00:00</time></div>{incident&&<div className="timeline-item"><span className="timeline-dot red"/><div><b>Risk event detected</b><small>Hazard identified · response initiated</small></div><time>{time}</time></div>}{stopped&&<div className="timeline-item"><span className="timeline-dot green"/><div><b>Controlled stop completed</b><small>Vehicle brought to a safe standstill</small></div><time>{time}</time></div>}</div></div>
        <div className="bottom-card system-card"><div className="bottom-card-head"><div><span className="section-kicker">04 / SYSTEM HEALTH</span><h3>Connected systems</h3></div><span className="health-pill"><span className="live-dot"/> OPERATIONAL</span></div><div className="system-list"><div><Wifi size={15}/><span>Sensor network</span><b>Connected</b></div><div><Activity size={15}/><span>Signal processing</span><b>Active</b></div><div><BatteryFull size={15}/><span>System power</span><b>96%</b></div></div></div>
      </section>
      <footer><div className="footer-brand"><Shield size={15}/> SDMI GUARD</div><span>DEMONSTRATION INTERFACE · ALL BIOMETRIC VALUES ARE SIMULATED</span><span>BUILT FOR A SAFER TOMORROW <span className="footer-dot">◆</span></span></footer>
    </div>
    {showEnd&&<div className="toast"><span><ShieldCheck size={17}/></span><div><b>Safe stop achieved</b><small>The vehicle is now in a controlled state.</small></div><button onClick={()=>setShowEnd(false)}>×</button></div>}
  </main>
}