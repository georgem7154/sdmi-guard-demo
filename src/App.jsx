import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Activity, AlertTriangle, BatteryCharging, CarFront, Check, CircleAlert, HeartPulse, Play, RotateCcw, Shield, ShieldCheck, Siren, Wifi, Zap } from 'lucide-react'

const COLORS = { bg: 0x050b13, road: 0x101827, barrier: 0x40566a, teal: 0x55e0c2 }

function makePerson({ skin = 0xc88e6b, shirt = 0x254b69, hair = 0x151923, scale = 1 } = {}) {
  const root = new THREE.Group()
  const body = new THREE.Group()
  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: .92 })
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirt, roughness: .95 })
  const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 1 })
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x172434, roughness: 1 })
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x111b26, roughness: .7 })
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.29, .48, 3, 7), shirtMat)
  torso.position.y = 1.12
  torso.rotation.x = -.12
  body.add(torso)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, .18, 7), skinMat)
  neck.position.set(0, 1.47, -.015); body.add(neck)
  const headPivot = new THREE.Group()
  headPivot.position.set(0, 1.68, -.02)
  const head = new THREE.Mesh(new THREE.SphereGeometry(.29, 12, 9), skinMat)
  head.scale.set(.88, 1.08, .86); headPivot.add(head)
  const cap = new THREE.Mesh(new THREE.SphereGeometry(.295, 12, 7, 0, Math.PI * 2, 0, Math.PI * .49), hairMat)
  cap.scale.set(.9, 1.08, .9); cap.position.y = .055; headPivot.add(cap)
  const earGeo = new THREE.SphereGeometry(.055, 7, 6)
  for (const x of [-.25, .25]) { const ear = new THREE.Mesh(earGeo, skinMat); ear.position.set(x, -.01, 0); headPivot.add(ear) }
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x101923 })
  for (const x of [-.105, .105]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(.027, 6, 5), eyeMat); eye.position.set(x, .035, -.245); headPivot.add(eye) }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.045, 7, 6), skinMat); nose.scale.set(.7, .8, .8); nose.position.set(0, -.035, -.265); headPivot.add(nose)
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(.07, .012, .012), darkMat); mouth.position.set(0, -.13, -.24); headPivot.add(mouth)
  body.add(headPivot)
  const arms = []
  for (const side of [-1, 1]) {
    const armPivot = new THREE.Group(); armPivot.position.set(side * .28, 1.28, -.02)
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.085, .39, 3, 6), shirtMat)
    arm.rotation.z = side * -.18; arm.rotation.x = -.58; arm.position.set(side * .07, -.17, -.17); armPivot.add(arm)
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.075, 7, 6), skinMat); hand.position.set(side * .12, -.34, -.38); armPivot.add(hand)
    body.add(armPivot); arms.push(armPivot)
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(.12, .42, 3, 6), pantsMat)
    leg.position.set(side * .16, .54, .13); leg.rotation.x = 1.28; body.add(leg)
  }
  const shoulder = new THREE.Mesh(new THREE.BoxGeometry(.58, .16, .2), shirtMat); shoulder.position.set(0, 1.32, .06); body.add(shoulder)
  body.scale.setScalar(scale); root.add(body)
  root.userData = { headPivot, torso, arms, body }
  return root
}

function makeCar({ color = 0x080e17, occupants = true, scale = 1 } = {}) {
  const car = new THREE.Group()
  const paint = new THREE.MeshStandardMaterial({ color, metalness: .42, roughness: .38 })
  const trim = new THREE.MeshStandardMaterial({ color: 0x070d14, roughness: .6 })
  const glass = new THREE.MeshStandardMaterial({ color: 0x172c3e, metalness: .15, roughness: .2, transparent: true, opacity: .48, side: THREE.DoubleSide })
  const chrome = new THREE.MeshStandardMaterial({ color: 0x8295a6, metalness: .65, roughness: .3 })
  const addBox = (w,h,d,x,y,z,material, bevel=false) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material)
    m.position.set(x,y,z); m.castShadow = true; m.receiveShadow = true; car.add(m); return m
  }
  addBox(2.05,.48,4.05,0,.62,0,paint)
  addBox(1.94,.2,1.05,0,.91,-1.42,paint)
  addBox(1.94,.2,.78,0,.9,1.57,paint)
  addBox(1.84,.12,1.02,0,.91,-.15,trim)
  // Open roof / cutaway cabin so the four stylised occupants remain visible from the chase camera.
  addBox(.12,.78,2.12,-.88,1.23,.02,trim); addBox(.12,.78,2.12,.88,1.23,.02,trim)
  addBox(1.72,.09,.12,0,1.6,-1.02,trim); addBox(1.72,.09,.12,0,1.6,1.05,trim)
  const wind = new THREE.Mesh(new THREE.PlaneGeometry(1.65,.68), glass)
  wind.position.set(0,1.31,-1.03); wind.rotation.x = -.16; car.add(wind)
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(1.58,.64), glass)
  rear.position.set(0,1.3,1.04); rear.rotation.x = Math.PI + .15; car.add(rear)
  for (const side of [-1,1]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.37,.37,.22,12), trim)
    wheel.rotation.z = Math.PI/2; wheel.position.set(side*1.02,.4,-1.22); car.add(wheel)
    const wheel2 = wheel.clone(); wheel2.position.z = 1.22; car.add(wheel2)
    for (const z of [-1.22,1.22]) {
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.235,10), chrome)
      hub.rotation.z = Math.PI/2; hub.position.set(side*1.02,.4,z); car.add(hub)
    }
  }
  for (const x of [-.68,.68]) {
    addBox(.48,.16,.05,x,.7,-2.04,new THREE.MeshBasicMaterial({ color: 0xe6f1ff }))
    addBox(.46,.15,.05,x,.7,2.04,new THREE.MeshBasicMaterial({ color: 0xf3263f }))
    addBox(.22,.08,.05,x,.99,-2.05,chrome)
  }
  if (occupants) {
    const seats = []
    for (const [x,z,shirt,skin] of [[-.48,-.48,0x244e70,0xc88f70],[.48,-.48,0x3c4657,0xd7a27e],[-.48,.65,0x294c57,0xb98060],[.48,.65,0x55505c,0xc98d6d]]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(.62,.26,.55), trim); seat.position.set(x,.82,z); car.add(seat)
      const person = makePerson({ shirt, skin, scale: .76 })
      person.position.set(x,.2,z+.04); car.add(person); seats.push(person)
    }
    car.userData.people = seats
  }
  car.scale.setScalar(scale)
  car.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
  return car
}

function buildRoadScene(host, isMonitor = false) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(isMonitor ? 0x081321 : 0x050b14)
  scene.fog = new THREE.Fog(0x07101c, 28, 118)
  const camera = new THREE.PerspectiveCamera(isMonitor ? 43 : 46, host.clientWidth / host.clientHeight, .1, 180)
  if (isMonitor) { camera.position.set(-.38, 1.78, 1.35); camera.lookAt(-.48, 1.45, 3.65) }
  else { camera.position.set(0, 8.2, 17.5); camera.lookAt(0, .5, -25) }
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
  renderer.setSize(host.clientWidth, host.clientHeight)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  host.appendChild(renderer.domElement)
  scene.add(new THREE.HemisphereLight(0x9bb6d3, 0x111923, 1.65))
  const moon = new THREE.DirectionalLight(0x9bbce0, 1.35); moon.position.set(-8,15,9); moon.castShadow = true; scene.add(moon)
  const road = new THREE.Mesh(new THREE.PlaneGeometry(15,180), new THREE.MeshStandardMaterial({ color: 0x141b29, roughness: 1 }))
  road.rotation.x = -Math.PI/2; road.position.set(0,-.08,-55); road.receiveShadow = true; scene.add(road)
  const shoulder = new THREE.MeshStandardMaterial({ color: 0x1a2530, roughness: 1 })
  for (const side of [-1,1]) {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(34,180), shoulder)
    ground.rotation.x = -Math.PI/2; ground.position.set(side*24,-.12,-55); scene.add(ground)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(.22,.48,180), new THREE.MeshStandardMaterial({ color: 0x34485b, metalness: .25, roughness: .8 }))
    rail.position.set(side*7.2,.12,-55); scene.add(rail)
    const top = new THREE.Mesh(new THREE.BoxGeometry(.24,.07,180), new THREE.MeshBasicMaterial({ color: 0x617e94 }))
    top.position.set(side*7.2,.39,-55); scene.add(top)
    for (let z=-130;z<22;z+=11) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(.09,.09,.12), new THREE.MeshBasicMaterial({ color: 0xf3c56e }))
      post.position.set(side*7.08,.45,z); scene.add(post)
    }
  }
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xc5d2dc })
  const dashes = []
  for (let z=-145;z<20;z+=7.2) for (const x of [-2.42,2.42]) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(.085,.018,2.65), dashMat)
    dash.position.set(x,.012,z); scene.add(dash); dashes.push(dash)
  }
  const lamps = []
  for (let z=-130;z<20;z+=15) for (const side of [-1,1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,3.6,7), new THREE.MeshStandardMaterial({ color: 0x202c38 }))
    pole.position.set(side*8.9,1.8,z); scene.add(pole)
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.75,.045,.045), pole.material); arm.position.set(side*8.55,3.48,z); scene.add(arm)
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.105,8,6), new THREE.MeshBasicMaterial({ color: 0xffe7b3 }))
    bulb.position.set(side*8.18,3.42,z); scene.add(bulb)
    const light = new THREE.PointLight(0xffd99a, .65, 10); light.position.copy(bulb.position); scene.add(light)
    lamps.push({ pole, arm, bulb, light, z })
  }
  const blocks = []
  for (let i=0;i<24;i++) {
    const side = i%2 ? 1 : -1, z = -8 - Math.floor(i/2)*12.4
    const h = 7 + (i%4)*2.2, width = 4.2 + (i%3)*1.4
    const b = new THREE.Mesh(new THREE.BoxGeometry(width,h,5.4), new THREE.MeshStandardMaterial({ color: i%3===0?0x111b2a:0x0b1421, roughness: 1 }))
    b.position.set(side*(11.8+(i%3)*2),h/2-.12,z); scene.add(b); blocks.push(b)
  }
  const car = makeCar({ color: 0x080d14, occupants: true })
  car.position.set(0,0,4.1); scene.add(car)
  const traffic = []
  if (!isMonitor) {
    for (const cfg of [{x:-4.75,z:-46,c:0x243b50},{x:4.7,z:-63,c:0x374b61},{x:-4.7,z:-83,c:0x202f42},{x:4.6,z:-103,c:0x273a50}]) {
      const v = makeCar({ color: cfg.c, occupants: false, scale: .78 })
      v.position.set(cfg.x,0,cfg.z); scene.add(v); traffic.push(v)
    }
  } else {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.7,.34,.6), new THREE.MeshStandardMaterial({ color: 0x101a27, roughness: .7 }))
    dash.position.set(0,.75,-1.65); scene.add(dash)
  }
  const dustPositions = new Float32Array(90 * 3)
  for (let i=0;i<90;i++) { dustPositions[i*3]=5.2+(Math.random()-.5)*2.4; dustPositions[i*3+1]=.12+Math.random()*1.7; dustPositions[i*3+2]=3.8+(Math.random()-.5)*5 }
  const dustGeometry = new THREE.BufferGeometry(); dustGeometry.setAttribute('position',new THREE.BufferAttribute(dustPositions,3))
  const dust = new THREE.Points(dustGeometry,new THREE.PointsMaterial({color:0xb7a58e,size:.075,transparent:true,opacity:.75,sizeAttenuation:true}))
  dust.visible = false; scene.add(dust)
  let raf, start = performance.now(), last = start
  const resize = () => { camera.aspect = host.clientWidth / host.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(host.clientWidth, host.clientHeight) }
  window.addEventListener('resize', resize)
  const animate = now => {
    raf = requestAnimationFrame(animate)
    const t = (now-start)/1000, dt = Math.min((now-last)/1000,.05); last = now
    const run = window.__sdmiRun || { mode:'idle', elapsed:0 }
    const e = run.elapsed || 0
    if (!isMonitor) {
      const moving = run.mode === 'idle' || (run.mode === 'unprotected' && e < 5.5) || (run.mode === 'protected' && e < 11.2)
      if (moving) {
        const speed = run.mode === 'protected' ? Math.max(0,1-Math.max(0,e-6.8)/4.2) : 1
        dashes.forEach(d => { d.position.z += dt * (moving ? 10*speed : 0); if (d.position.z > 18) d.position.z = -145 })
        lamps.forEach(p => { p.z += dt*10*speed; if(p.z>20)p.z=-130; p.pole.position.z=p.z; p.arm.position.z=p.z; p.bulb.position.z=p.z; p.light.position.z=p.z })
        blocks.forEach(b => { b.position.z += dt*10*speed; if(b.position.z>18)b.position.z=-145 })
        traffic.forEach((v,i) => { v.position.z += dt*(6.2+i*.25)*speed; if(v.position.z>14)v.position.z=-118-i*7 })
      }
      if (run.mode === 'unprotected') {
        const drift = THREE.MathUtils.smoothstep(e,3.4,6.4)
        car.position.x = drift*5.55
        car.rotation.y = drift*.12
        car.position.z = 4.1 + drift*.5
        dust.visible = e > 5.1
        dust.material.opacity = e > 5.1 ? Math.min(.8,(e-5.1)*.5) : 0
        if (car.userData.people?.[0]) {
          car.userData.people[0].userData.headPivot.rotation.x = e>2.4 ? Math.min((e-2.4)*.17,.62) : 0
          car.userData.people[0].userData.headPivot.rotation.z = e>2.4 ? Math.min((e-2.4)*.1,.34) : 0
          car.userData.people[0].userData.torso.rotation.x = e>2.4 ? -.12-Math.min((e-2.4)*.08,.28) : -.12
        }
      } else if (run.mode === 'protected') {
        car.position.x = 0; car.position.z = 4.1
        dust.visible = false
        car.rotation.y = 0
        if (car.userData.people?.[0]) {
          car.userData.people[0].userData.headPivot.rotation.x = e>1.5 ? .48 : 0
          car.userData.people[0].userData.headPivot.rotation.z = e>1.5 ? .22 : 0
        }
      } else {
        dust.visible = false
        car.position.set(0,0,4.1); car.rotation.set(0,0,0)
        if (car.userData.people?.[0]) {
          car.userData.people[0].userData.headPivot.rotation.set(0,0,0)
          car.userData.people[0].userData.torso.rotation.x = -.12
        }
      }
      car.userData.people?.forEach((p,i)=>{ if(i!==0) p.userData.headPivot.rotation.y = Math.sin(t*1.2+i)*.025 })
    } else {
      const driver = car.userData.people?.[0]
      if (driver) {
        const lean = run.mode === 'idle' ? .025 : run.mode === 'unprotected' ? Math.min(e*.13,.72) : Math.min(e*.12,.62)
        driver.userData.headPivot.rotation.x = lean
        driver.userData.headPivot.rotation.z = run.mode === 'idle' ? 0 : Math.min(e*.055,.28)
      }
    }
    renderer.render(scene,camera)
  }
  raf = requestAnimationFrame(animate)
  return () => { cancelAnimationFrame(raf); window.removeEventListener('resize',resize); dustGeometry.dispose(); dust.material.dispose(); renderer.dispose(); host.removeChild(renderer.domElement) }
}

function RoadScene() {
  const ref = useRef(null)
  useEffect(() => buildRoadScene(ref.current, false), [])
  return <div className="road-viewport" ref={ref}>
    <div className="viewport-top"><span><i className="red-dot"/> CHASE CAMERA <b>LIVE</b></span><span className="camera-chip">◇ &nbsp;SAFETY SYSTEM<br/><strong id="safetyMode">SELECT A RUN</strong></span></div>
    <div className="speed-read"><strong id="speed">0</strong><small>KM/H</small></div>
    <div className="road-status"><strong id="roadStatus">READY FOR SIMULATION</strong><span><i id="distanceBar"/> </span><small id="distance">Barrier distance 4.5 m</small></div>
    <div className="road-tools"><span>◇<small>HAZARDS</small></span><span>●<small>ECALL</small></span><span>SOS<small>CALL</small></span></div>
    <div className="intervention-alert" id="interventionAlert">! &nbsp; SDMI STAGE 3 &nbsp;·&nbsp; EMERGENCY INTERVENTION ACTIVE</div>
  </div>
}

function CabinMonitor() {
  const ref = useRef(null)
  useEffect(() => buildRoadScene(ref.current, true), [])
  return <div className="cabin-viewport" ref={ref}><span className="face-frame-corners"/></div>
}

function Ecg({ active }) {
  const [phase,setPhase] = useState(0)
  useEffect(()=>{const id=setInterval(()=>setPhase(p=>p+1),65);return()=>clearInterval(id)},[])
  const points = Array.from({length:180},(_,i)=>{
    const x=i*2, q=(i+phase)%62
    let y=27+Math.sin((i+phase)*.16)*1.3
    if(q===15)y=20;if(q===16)y=8;if(q===17)y=44;if(q===18)y=6;if(q===19)y=25
    return x+','+y
  }).join(' ')
  return <svg className="ecg" viewBox="0 0 360 54" preserveAspectRatio="none"><polyline points={points} fill="none" stroke={active?'#56d8b5':'#51dfbf'} strokeWidth="1.6"/></svg>
}

function Stat({ label, value, unit, alert=false }) {
  return <div className="telemetry-stat"><span>{label}</span><strong className={alert?'alert-text':''}>{value}<small>{unit}</small></strong><i/></div>
}

export default function App() {
  const [mode,setMode] = useState('idle')
  const [elapsed,setElapsed] = useState(0)
  const [modal,setModal] = useState(false)
  const [full,setFull] = useState(false)
  const [phase,setPhase] = useState('idle')
  const [clock,setClock] = useState('19:43:21')
  const active = mode !== 'idle'
  const protectedRun = mode === 'protected'
  const unprotectedRun = mode === 'unprotected'
  const speed = mode === 'idle' ? 0 : unprotectedRun ? (elapsed<5.5?48:0) : elapsed<7?48:elapsed<8?35:elapsed<9?22:elapsed<10?10:0
  const heart = mode === 'idle' ? 72 : elapsed<2 ? 72 : unprotectedRun ? 121 : 117
  const inference = protectedRun && elapsed>=2.8
  useEffect(() => {
    window.__sdmiRun = { mode, elapsed }
    const safety = document.getElementById('safetyMode')
    const speedEl = document.getElementById('speed')
    const status = document.getElementById('roadStatus')
    const distance = document.getElementById('distance')
    const alert = document.getElementById('interventionAlert')
    const bar = document.getElementById('distanceBar')
    if (safety) { safety.innerHTML = mode==='idle'?'SELECT A RUN':mode==='unprotected'?'NOT INSTALLED':'SDMI GUARD ENABLED'; safety.className = protectedRun?'green-text':'red-text' }
    if (speedEl) speedEl.textContent = speed
    if (status) status.textContent = mode==='idle'?'READY FOR SIMULATION':unprotectedRun?(elapsed<5.5?'DRIVER INCAPACITATED':'SECONDARY COLLISION'):(elapsed<2.8?'DRIVER INCAPACITATED':elapsed<6?'AUTONOMOUS SAFE STOP':'VEHICLE SECURED')
    if (distance) distance.textContent = unprotectedRun&&elapsed>=5.5?'Barrier distance 0.0 m':'Barrier distance 4.5 m'
    if (bar) bar.style.width = unprotectedRun&&elapsed>=5.5?'100%':'0%'
    if (alert) alert.style.display = protectedRun&&elapsed>=7&&elapsed<7?'block':'none'
  }, [mode,elapsed,speed,protectedRun,unprotectedRun])
  useEffect(() => {
    if (mode==='idle') return
    const id=setInterval(()=>{
      setElapsed(t=>{
        const next=t+.1
        if (mode==='unprotected' && next>=7.5) { clearInterval(id); if(full){setMode('protected');setElapsed(0)} else {setElapsed(7.5)} }
        if (mode==='protected' && next>=11.2) { clearInterval(id); if(full){setModal(true);setFull(false)} else setElapsed(8.2) }
        return next
      })
    },100)
    return ()=>clearInterval(id)
  },[mode,full])
  useEffect(()=>{const id=setInterval(()=>setClock(new Date().toLocaleTimeString('en-GB')),1000);return()=>clearInterval(id)},[])
  const run = which => { setModal(false); setFull(false); setMode(which); setElapsed(0) }
  const playFull = () => { setModal(false); setFull(true); setMode('unprotected'); setElapsed(0) }
  const reset = () => { setMode('idle');setElapsed(0);setModal(false);setFull(false) }
  useEffect(()=>{if(mode==='protected'&&elapsed>=11.2&&!full)setModal(true)},[mode,elapsed,full])
  return <main className="app">
    <header className="topbar">
      <div className="brand"><div className="brand-icon"><Shield size={22}/><Activity size={10}/></div><div><b>SDMI <span>GUARD</span></b><small>MULTIMODAL DRIVER SAFETY INTELLIGENCE</small></div></div>
      <div className="backend">
        <div><i/> <span>INFERENCE BACKEND</span><b>Online · CPU</b></div>
        <div><i/> <span>SDMI CHECKPOINT</span><b>Verified · 41c3fcbd</b></div>
        <div><span>LOCAL SIMULATION</span><b>{clock}</b></div>
      </div>
    </header>
    <div className="page">
      <section className="intro">
        <div><div className="eyebrow">DETERMINISTIC A/B SAFETY TRIAL</div><h1>One emergency. Two outcomes.</h1><p>Identical road, occupants, physiology and vehicle state. Only SDMI Guard changes.</p></div>
        <div className="actions">
          <button className="btn play" onClick={playFull}><Play size={13} fill="currentColor"/> PLAY FULL COMPARISON</button>
          <button className={'btn unprotected '+(unprotectedRun?'selected':'')} onClick={()=>run('unprotected')}>RUN UNPROTECTED</button>
          <button className={'btn protected '+(protectedRun?'selected':'')} onClick={()=>run('protected')}>RUN PROTECTED</button>
          <button className="btn reset" onClick={reset}><RotateCcw size={13}/> RESET</button>
        </div>
      </section>
      <section className="dashboard">
        <div className="left-stack">
          <RoadScene/>
          <div className="telemetry-panel">
            <div className="panel-title"><div><span>STREAM C · VEHICLE</span><b>Live telemetry</b></div><small>10 Hz · 9-axis IMU</small></div>
            <div className="telemetry-grid">
              <Stat label="ACCEL X" value={unprotectedRun&&elapsed>=5.5?'-2.40':'-0.00'} unit="m/s²" alert={unprotectedRun&&elapsed>=5.5}/>
              <Stat label="YAW RATE" value={unprotectedRun&&elapsed>=5.5?'12.8':'-0.00'} unit="deg/s" alert={unprotectedRun&&elapsed>=5.5}/>
              <Stat label="JERK" value={unprotectedRun&&elapsed>=5.5?'8.42':'-0.00'} unit="m/s³" alert={unprotectedRun&&elapsed>=5.5}/>
              <Stat label="STEERING" value={unprotectedRun&&elapsed>=5.5?'34':'0'} unit="deg"/>
              <Stat label="BRAKE" value={protectedRun&&elapsed>=7?'100':'0'} unit="%"/>
            </div>
          </div>
        </div>
        <aside className="right-stack">
          <div className="panel driver-panel">
            <div className="panel-title"><div><span>STREAM A · VISION</span><b>Driver monitoring</b></div><small className="live"><i/> LIVE</small></div>
            <CabinMonitor/>
          </div>
          <div className="panel ecg-panel">
            <div className="panel-title"><div><span>STREAM B · ECG</span><b>Lead II replay</b></div><strong className={active?'alert-text':''}>{heart} <small>BPM</small></strong></div>
            <Ecg active={active}/>
            <small className="ecg-foot">SIMULATED LEAD II · 25 MM/S</small>
          </div>
          <div className={'panel inference-panel '+(inference?'inference-alert':'')}>
            <div className="panel-title"><div><span>HYBRID FUSION · DECISION ENGINE</span><b>SDMI inference</b></div><small>···</small></div>
            <div className="inference-body">
              <div className="inference-bars">
                {['NORM','HR','ECG','STC','HYP'].map((s,i)=><div key={s}><label>{s}</label><span><i style={{width:(inference?[8,78,99,42,14][i]:[100,0,0,0,0][i])+'%'}}/></span><small>{inference?[0.7,77.9,99.8,4.9,4.1][i].toFixed(1):i===0?'100.0':'0.0'}%</small></div>)}
              </div>
              <div className="score"><strong>{inference?'99':'0'}</strong><small>{inference?'STAGE 3':'IDLE'}</small></div>
            </div>
            <div className="decision"><span>DECISION</span><b>{inference?'Stage 3 · Emergency':'Awaiting inference'}</b><small>{inference?'2f5a9e7f · eCall initiated':'NO SIGNAL'}</small></div>
          </div>
          <div className="panel occupants">
            <div className="panel-title"><div><span>CABIN SAFETY · FOUR OCCUPANTS</span><b>Occupant status</b></div><small>RESTRAINTS SECURED</small></div>
            <div className="occupant-grid">
              {['Driver','Passenger','Child 1','Child 2'].map((n,i)=><div className="occupant" key={n}><i className={'person-dot p'+i}/><span><b>{n}</b><small>{i===0?'Adult · Front left':i===1?'Adult · Front right':i===2?'Rear left':'Rear right'}</small><em>{unprotectedRun&&elapsed>=5.5?'At risk':'Protected'}</em></span><Check size={12}/></div>)}
            </div>
          </div>
        </aside>
      </section>
      <section className="audit">
        <div className="panel-title"><div><span>IMMUTABLE AUDIT TRAIL</span><b>Event timeline</b></div><small>CLEAR</small></div>
        <div className="audit-row"><div><i className="green-dot"/> <span><b>Cinematic scene ready</b><small>Physics and driver context initialized</small></span><time>00:00</time></div><div><i className={active?'red-dot':'green-dot'}/> <span><b>{active?'Driver state event':'System ready'}</b><small>{active?'Biometric anomaly · monitoring response':'Select a simulation to begin'}</small></span><time>{active?'00:0'+Math.floor(elapsed):'--:--'}</time></div><div><i className={inference?'red-dot':'green-dot'}/> <span><b>{inference?'Emergency intervention':'Waiting for inference'}</b><small>{inference?'Autonomous response decision':'No active hazard'}</small></span><time>{inference?'00:03':'--:--'}</time></div></div>
      </section>
    </div>
    {modal&&<div className="modal-backdrop"><div className="result-modal"><button className="modal-close" onClick={()=>setModal(false)}>×</button><span className="eyebrow">DETERMINISTIC A/B RESULT</span><h2>Same emergency. A different ending.</h2><p>The biometric event and pre-intervention vehicle trace were identical. SDMI Guard was the only changed variable.</p><div className="comparison"><div className="comparison-card danger"><small>01 &nbsp; WITHOUT SDMI GUARD</small><b>Secondary collision</b><dl><dt>Outcome</dt><dd>Barrier impact</dd><dt>Impact speed</dt><dd>48 km/h</dd><dt>Occupants at risk</dt><dd>4 of 4</dd><dt>SOS</dt><dd>Not transmitted</dd></dl></div><div className="comparison-card safe"><small>02 &nbsp; WITH SDMI GUARD</small><b>Controlled safe stop</b><dl><dt>Outcome</dt><dd>Stopped 4.5 m before hazard</dd><dt>Intervention</dt><dd>Stage 3 · 99%</dd><dt>Occupants protected</dt><dd>4 of 4</dd><dt>eCall</dt><dd>Simulated SOS sent</dd></dl></div></div><div className="modal-tags"><span>1 · 12-lead ECG</span><span>2 · Driver frames</span><span>3 · Vehicle telemetry</span><span>SIMULATED INFERENCE</span><span>SAFE STOP</span></div><button className="btn play replay" onClick={playFull}>REPLAY COMPARISON</button></div></div>}
  </main>
}
