import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Activity, AlertTriangle, ArrowDownRight, ArrowUpRight, BatteryFull, Bell, CarFront, Check, ChevronDown, CircleHelp, Clock3, Crosshair, Gauge, HeartPulse, Menu, Moon, Play, Radio, Shield, ShieldCheck, Siren, SlidersHorizontal, Sparkles, TriangleAlert, Wifi, Zap } from 'lucide-react'

function RoadScene({ incident, stopped }) {
  const host = useRef(null)
  useEffect(() => {
    const el = host.current
    if (!el) return
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#080e19')
    scene.fog = new THREE.Fog('#080e19', 24, 110)
    const camera = new THREE.PerspectiveCamera(55, el.clientWidth / el.clientHeight, .1, 180)
    camera.position.set(0, 5.3, 12.8)
    camera.lookAt(0, 1.0, -8)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)
    scene.add(new THREE.HemisphereLight(0x9ab8df, 0x111722, 1.4))
    const moon = new THREE.DirectionalLight(0x8bb8ff, 2.2)
    moon.position.set(-8, 14, 5); moon.castShadow = true; scene.add(moon)
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x171d28, roughness: .92 })
    const road = new THREE.Mesh(new THREE.PlaneGeometry(15, 150), roadMat)
    road.rotation.x = -Math.PI / 2; road.position.z = -48; road.receiveShadow = true; scene.add(road)
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshStandardMaterial({color:0x0b1420, roughness:1}))
    ground.rotation.x=-Math.PI/2; ground.position.y=-.08; ground.position.z=-40; scene.add(ground)
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x8192a9 })
    const dashes = []
    for (let z=-112; z<18; z+=8) for (const x of [-2.45,2.45]) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(.09,.025,3.4), lineMat)
      dash.position.set(x,.025,z); scene.add(dash); dashes.push(dash)
    }
    const edgeMat = new THREE.MeshBasicMaterial({color:0x3c668a})
    for (const x of [-6.8,6.8]) { const edge=new THREE.Mesh(new THREE.BoxGeometry(.07,.035,150),edgeMat); edge.position.set(x,.03,-48); scene.add(edge) }
    const posts=[]
    for(let z=-105;z<15;z+=12) for(const x of [-8,8]) {
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,2.8,8),new THREE.MeshStandardMaterial({color:0x39495d}))
      pole.position.set(x,1.4,z); scene.add(pole)
      const lamp=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),new THREE.MeshBasicMaterial({color:0x8bd6ff}))
      lamp.position.set(x,2.85,z); scene.add(lamp)
      const glow=new THREE.PointLight(0x397eb2,.7,9); glow.position.set(x,2.7,z); scene.add(glow)
      posts.push({pole,lamp,glow,z})
    }
    // Distant skyline silhouettes
    for(let i=0;i<34;i++){
      const h=2+Math.random()*8, w=1.2+Math.random()*2.8
      const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,2+Math.random()*3),new THREE.MeshStandardMaterial({color: i%3===0?0x14283a:0x101b2a,roughness:1}))
      b.position.set((i%2?1:-1)*(13+Math.random()*18),h/2-0.1,-22-Math.random()*75); scene.add(b)
    }
    // Hero vehicle, positioned ahead of the camera
    const car = new THREE.Group()
    const bodyMat = new THREE.MeshStandardMaterial({color:0x182c40,metalness:.72,roughness:.28})
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.05,.62,4.25),bodyMat); body.position.y=.75; body.castShadow=true; car.add(body)
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55,.72,1.85),new THREE.MeshStandardMaterial({color:0x172a3b,metalness:.45,roughness:.2}))
    cabin.position.set(0,1.35,-.25); cabin.castShadow=true; car.add(cabin)
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.43,.52,.045),new THREE.MeshBasicMaterial({color:0x5b91b2,transparent:true,opacity:.55}))
    windshield.position.set(0,1.42,.7); car.add(windshield)
    const wheelMat=new THREE.MeshStandardMaterial({color:0x080b10,roughness:.8})
    for(const x of [-1.02,1.02]) for(const z of [-1.35,1.35]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.22,20),wheelMat)
      wheel.rotation.z=Math.PI/2; wheel.position.set(x,.42,z); car.add(wheel)
    }
    const tailMat=new THREE.MeshBasicMaterial({color:0xff334b})
    for(const x of [-.72,.72]) {const tail=new THREE.Mesh(new THREE.BoxGeometry(.36,.13,.05),tailMat);tail.position.set(x,.82,2.14);car.add(tail)}
    car.position.set(0,0,3); scene.add(car)
    // distant vehicle / hazard cue
    const other = new THREE.Group()
    const ob=new THREE.Mesh(new THREE.BoxGeometry(1.8,.6,3.2),new THREE.MeshStandardMaterial({color:0x5b6673,metalness:.45,roughness:.4}));ob.position.y=.65;other.add(ob)
    const oc=new THREE.Mesh(new THREE.BoxGeometry(1.3,.55,1.3),new THREE.MeshStandardMaterial({color:0x263849}));oc.position.y=1.18;other.add(oc)
    other.position.set(incident?1.15:0,0,-24);scene.add(other)
    const stars=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0x8fb6d9,size:.12}))
    const pts=[];for(let i=0;i<240;i++)pts.push((Math.random()-.5)*100,Math.random()*28+3,-Math.random()*110)
    stars.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));scene.add(stars)
    let frame=0, raf
    const resize=()=>{camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight)}
    window.addEventListener('resize',resize)
    const animate=()=>{
      raf=requestAnimationFrame(animate); frame+=1
      if(!stopped){dashes.forEach(d=>{d.position.z+=.16;if(d.position.z>12)d.position.z=-112})}
      posts.forEach(p=>{if(!stopped){p.z+=.16;if(p.z>15)p.z=-105;p.pole.position.z=p.z;p.lamp.position.z=p.z;p.glow.position.z=p.z}})
      car.position.x += ((incident?-.12:0)-car.position.x)*.018
      other.position.x += ((incident?1.15:0)-other.position.x)*.025
      if(incident){other.position.z=-18+Math.sin(frame*.035)*.3}
      renderer.render(scene,camera)
    }
    animate()
    return ()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);renderer.dispose();el.removeChild(renderer.domElement)}
  },[incident,stopped])
  return <div className="road-scene" ref={host}><div className="scene-vignette"/><div className="scene-label"><span className="live-dot"/>{stopped?'VEHICLE SECURED':incident?'HAZARD DETECTED':'LIVE ROAD VIEW'}</div><div className="scene-bottom"><span>CAM 01 · FORWARD ROAD</span><span>SIMULATION ENVIRONMENT</span></div></div>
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