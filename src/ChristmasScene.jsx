import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createSanta3D } from './Santa3D'

const TAU = 2 * Math.PI
const FLOOR = -2.85
const TREE_HEIGHT = 5.65
const STAR_Y = FLOOR + TREE_HEIGHT + 0.28

function randomBetween(min, max) {
  return min + Math.random() * (max - min)
}

function particleCloud(particles, pixelRatio, opacity = 1) {
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(particles.length * 3)
  const colors = new Float32Array(particles.length * 3)
  const sizes = new Float32Array(particles.length)
  const phases = new Float32Array(particles.length)
  particles.forEach(({ x, y, z, color, size }, index) => {
    positions.set([x, y, z], index * 3)
    color.toArray(colors, index * 3)
    sizes[index] = size
    phases[index] = Math.random() * TAU
  })
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('tint', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
  geometry.setAttribute('phase', new THREE.BufferAttribute(phases, 1))
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      clock: { value: 0 },
      pixelRatio: { value: pixelRatio },
      fade: { value: opacity },
    },
    vertexShader: `
      uniform float clock;
      uniform float pixelRatio;
      attribute vec3 tint;
      attribute float size;
      attribute float phase;
      varying vec3 lightColor;
      varying float shimmer;
      void main() {
        lightColor = tint;
        shimmer = 0.68 + 0.32 * sin(phase + clock * (0.9 + phase * 0.12));
        gl_PointSize = size * pixelRatio * (0.87 + 0.19 * shimmer);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float fade;
      varying vec3 lightColor;
      varying float shimmer;
      void main() {
        vec2 offset = gl_PointCoord - vec2(0.5);
        float radius = length(offset) * 2.0;
        float glow = pow(max(1.0 - radius, 0.0), 2.3) * 0.6;
        float core = 1.0 - smoothstep(0.08, 0.35, radius);
        gl_FragColor = vec4(mix(lightColor, vec3(1.0, 0.95, 0.81), core * 0.45),
          fade * shimmer * (glow + core * 0.65));
      }
    `,
  })
  return new THREE.Points(geometry, material)
}

function colors(values) {
  return values.map((value) => new THREE.Color(value).convertLinearToSRGB())
}

function choose(palette) {
  return palette[Math.floor(Math.random() * palette.length)]
}

function createTree(count, ratio) {
  const gold = colors([0xffd17c, 0xffe8a9, 0xf9a84e, 0xfff2ce, 0xffcf7e])
  const jade = colors([0x2b806b, 0x34c593, 0x77d09b, 0x8ed2ba, 0xd7dd8d])
  const bulbs = colors([0xff794b, 0xffb967, 0xffde98, 0xc0f5ce])
  const particles = []

  for (let i = 0; i < count; i++) {
    const tier = Math.floor(randomBetween(0, 11))
    const fraction = Math.random()
    const height = (tier + fraction) / 11
    const angle = Math.random() * TAU
    const tip = 1 + 0.12 * Math.cos(angle * 9 + tier * 1.9) + 0.04 * Math.sin(angle * 17)
    const radius = Math.max(0.025, 2.13 * (1 - tier / 11) ** 1.12)
      * (1 - 0.49 * fraction) * tip * randomBetween(0.52, 1)
    const ornament = Math.random() < 0.04
    particles.push({
      x: Math.cos(angle) * radius,
      y: FLOOR + 0.26 + height * (TREE_HEIGHT - 0.22) + randomBetween(-0.065, 0.065),
      z: Math.sin(angle) * radius,
      color: choose(ornament ? bulbs : Math.random() < 0.65 ? gold : jade),
      size: ornament ? randomBetween(7, 14) : randomBetween(1.8, 4.9),
    })
  }

  const garlandCount = Math.round(count * 0.23)
  for (let i = 0; i < garlandCount; i++) {
    const t = i / garlandCount
    const y = 0.35 + TREE_HEIGHT * 0.94 * t
    const angle = t * TAU * 8.3
    const radius = 2.08 * (1 - t) ** 1.14 + 0.06
    particles.push({
      x: Math.cos(angle) * radius + randomBetween(-0.085, 0.085),
      y: FLOOR + y + randomBetween(-0.1, 0.1),
      z: Math.sin(angle) * radius + randomBetween(-0.085, 0.085),
      size: randomBetween(2.0, 6.7),
      color: choose(gold),
    })
  }

  return particleCloud(particles, ratio)
}

function createStar(ratio) {
  const shape = new THREE.Shape()
  for (let index = 0; index < 16; index++) {
    const angle = Math.PI / 2 + index * TAU / 16
    const radius = [0.38, 0.073, 0.17, 0.073][index % 4]
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (index === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  const star = new THREE.Group()
  const face = new THREE.Mesh(new THREE.ShapeGeometry(shape),
    new THREE.MeshBasicMaterial({ color: 0xffe3a4, side: THREE.DoubleSide }))
  const halo = particleCloud([{ x: 0, y: 0, z: 0, size: 146, color: colors([0xffa636])[0] }], ratio, 0.8)
  const center = particleCloud([{ x: 0, y: 0, z: 0.015, size: 39, color: colors([0xffecb3])[0] }], ratio)
  star.add(halo, face, center)
  star.position.set(0, STAR_Y, 0)
  return star
}

function box(width, height, depth, color, metalness = 0) {
  return new THREE.Mesh(new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({ color, roughness: 0.43, metalness }))
}

function createGift(x, z, size, color, rotation) {
  const gift = new THREE.Group()
  const height = size * 0.82
  const ribbon = 0xf1c875
  const body = box(size, height, size, color)
  body.position.y = height / 2
  const lid = box(size * 1.055, size * 0.16, size * 1.055, color)
  lid.position.y = height
  const vertical = box(size * 0.17, height * 1.13, size * 1.061, ribbon, 0.4)
  const horizontal = box(size * 1.061, height * 1.13, size * 0.17, ribbon, 0.4)
  vertical.position.y = horizontal.position.y = height * 0.52
  gift.add(body, lid, vertical, horizontal)

  for (const direction of [-1, 1]) {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(size * 0.119, size * 0.028, 6, 18),
      new THREE.MeshStandardMaterial({ color: ribbon, metalness: 0.5, roughness: 0.37 }))
    bow.scale.y = 0.65
    bow.rotation.z = direction * 0.53
    bow.rotation.y = 0.32
    bow.position.set(direction * size * 0.105, height + size * 0.14, 0)
    gift.add(bow)
  }
  gift.position.set(x, FLOOR - 0.1, z)
  gift.rotation.y = rotation
  return gift
}

function createSnowman() {
  const g = new THREE.Group()
  const snow = new THREE.MeshStandardMaterial({color:0xf1f8ff,roughness:.8})
  const coal = new THREE.MeshStandardMaterial({color:0x20242a})
  const red = new THREE.MeshStandardMaterial({color:0xa92032})
  const wood = new THREE.MeshStandardMaterial({color:0x795137})
  const orange = new THREE.MeshStandardMaterial({color:0xf18b32})
  function add(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m}
  for(const [r,y] of [[.43,.43],[.33,1.02],[.25,1.48]])add(new THREE.SphereGeometry(r,24,16),snow,0,y,0)
  add(new THREE.CylinderGeometry(.34,.34,.055,32),coal,0,1.68,0)
  add(new THREE.CylinderGeometry(.21,.24,.32,32),coal,0,1.85,0)
  add(new THREE.CylinderGeometry(.245,.245,.075,32),red,0,1.74,0)
  add(new THREE.TorusGeometry(.255,.065,10,32),red,0,1.26,0).rotation.x=Math.PI/2
  add(new THREE.BoxGeometry(.14,.42,.055),red,.13,1.04,.29).rotation.z=.17
  for(const x of [-.085,.085])add(new THREE.SphereGeometry(.032,12,8),coal,x,1.53,.232)
  add(new THREE.ConeGeometry(.055,.23,16),orange,0,1.45,.34).rotation.x=Math.PI/2
  for(let i=0;i<5;i++){const x=(i-2)*.038;add(new THREE.SphereGeometry(.014,8,6),coal,x,1.37+Math.abs(i-2)*.013,.225)}
  for(const y of [.84,1.01,1.15])add(new THREE.SphereGeometry(.035,12,8),coal,0,y,.32)
  function stick(a,b,r){const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),d=w.clone().sub(v);const m=add(new THREE.CylinderGeometry(r*.65,r,d.length(),8),wood,...v.add(w).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())}
  for(const s of [-1,1]){stick([s*.26,1.02,0],[s*.64,1.32,0],.035);stick([s*.56,1.25,0],[s*.63,1.49,0],.022);stick([s*.56,1.25,0],[s*.77,1.35,0],.02)}
  g.position.set(2.18,FLOOR-.08,.65);g.scale.setScalar(.82);g.rotation.y=-.18
  return g
}

function createGround(ratio, compact) {
  const color = colors([0x416e62, 0x6c9985, 0xb1ad7b, 0xffcb74])
  const particles = Array.from({ length: compact ? 780 : 1550 }, () => {
    const angle = randomBetween(0, TAU)
    const radius = 0.45 + Math.sqrt(Math.random()) * 2.83
    return {
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius * 0.92,
      y: FLOOR - randomBetween(0.08, 0.2),
      color: choose(color),
      size: randomBetween(1.1, 4.1),
    }
  })
  const ground = new THREE.Group()
  ground.add(particleCloud(particles, ratio, 0.64))
  for (const [radius, opacity] of [[2.28, 0.27], [2.66, 0.23], [3.13, 0.15]]) {
    const points = Array.from({ length: 100 }, (_, index) => {
      const phi = TAU * index / 100
      return new THREE.Vector3(radius * Math.cos(phi), FLOOR - 0.24, radius * Math.sin(phi))
    })
    ground.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: 0xe0b16b, transparent: true, opacity })))
  }
  return ground
}

function createFirework(x, y, ratio, compact) {
  const palette = colors(choose([
    [0xf1b161, 0xffecc0, 0xe48345],
    [0x80efc4, 0xeeffe8, 0x3dc6a4],
    [0xf59993, 0xffcede, 0xffd788],
  ]))
  const particles = []
  const velocities = []
  const trails = 4
  for (let index = 0; index < (compact ? 45 : 72); index++) {
    const angle = randomBetween(0, TAU)
    const speed = randomBetween(0.42, 1.85)
    for (let trail = 0; trail < trails; trail++) {
      particles.push({ x, y, z: -0.8, color: choose(palette), size: randomBetween(4, 7) - trail * 0.92 })
      velocities.push([Math.cos(angle) * speed, Math.sin(angle) * speed, trail * 0.059])
    }
  }
  const points = particleCloud(particles, ratio)
  points.frustumCulled = false
  return { points, velocities, x, y, age: 0 }
}

function dispose(object) {
  object.traverse((node) => {
    node.geometry?.dispose()
    node.material?.dispose()
  })
}

export default function ChristmasScene({ fireworks, onGift, poster }) {
  const host = useRef(null)
  const launch = useRef(null)
  const giftAction = useRef(onGift)
  giftAction.current = onGift
  const [fallback, setFallback] = useState(false)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    const element = host.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch {
      setFallback(true)
      return
    }

    const ratio = Math.min(window.devicePixelRatio || 1, 1.55)
    const compact = window.matchMedia('(max-width: 720px), (pointer: coarse)').matches
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera()
    camera.position.set(0, 2.4, 13)
    camera.lookAt(0, 0.12, 0)
    renderer.setPixelRatio(ratio)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    element.append(renderer.domElement)

    const tree = createTree(compact ? 5350 : 10500, ratio)
    const star = createStar(ratio)
    const ground = createGround(ratio, compact)
    const gifts = new THREE.Group()
    gifts.add(
      createGift(-1.68, 0.82, 0.61, 0x19654e, 0.28),
      createGift(-2.13, 0.27, 0.42, 0x8d382a, -0.34),
      createGift(-1.11, 1.16, 0.38, 0xb66e2a, -0.4),
      createGift(1.57, 0.73, 0.76, 0x8e3b2c, -0.25),
      createGift(2.03, 0.28, 0.47, 0x245c4a, 0.24),
      createGift(0.91, 1.42, 0.43, 0x986531, 0.39),
    )
    const giftColors=[0x8d382a,0x19654e,0xb66e2a,0x385e83,0x74384e,0xc69b48]
    const layout=[[-1.68,.82],[-2.13,.27],[-1.11,1.16],[1.57,.73],[2.03,.28],[.91,1.42],[-2.35,1.85],[-1.65,2.65],[-.65,3.15],[.55,2.85],[1.65,2.35],[2.38,1.65]]
    gifts.children.forEach((gift,i)=>{gift.position.x=layout[i][0];gift.position.z=layout[i][1]})
    for(let i=6;i<layout.length;i++){
      const [x,z]=layout[i]
      gifts.add(createGift(x,z,.28+(i%3)*.075,giftColors[i%6],i*.43))
    }
    const snowman=createSnowman()
    scene.add(snowman)
    const light = new THREE.DirectionalLight(0xffdfab, 2.35)
    light.position.set(-3, 6, 5)
    scene.add(tree, star, ground, gifts, light, new THREE.AmbientLight(0x9ec6b9, 2.05))
    const santa = createSanta3D(compact)
    scene.add(santa.root)
    // Invisible depth-only canopy: hides distant objects without changing tree colors.
    const canopyMask = new THREE.Group()
    const maskMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: true, depthTest: true })
    for (let i = 0; i < 11; i++) {
      const h = (TREE_HEIGHT - .25) / 11
      const radius = 2.02 * Math.pow(1 - i / 11, 1.12)
      const tier = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.52, radius, h + 0.035, 48), maskMaterial)
      tier.position.y = FLOOR + 0.26 + i * h + h / 2
      tier.renderOrder = -10
      canopyMask.add(tier)
    }
    // Render the luminous tree without depth testing against its own invisible mask.
    tree.material.depthTest = false
    tree.renderOrder = 0
    tree.material.depthTest = true
    scene.add(canopyMask)
    const distantLayer = 1
    santa.root.traverse(node => node.layers.set(distantLayer))
    canopyMask.traverse(node => node.layers.set(distantLayer))
    light.layers.enable(distantLayer)
    scene.children.filter(node => node.isLight).forEach(node => node.layers.enable(distantLayer))
    renderer.autoClear = false
    function renderScene(){
      renderer.clear(true,true,true)
      camera.layers.set(distantLayer)
      renderer.render(scene,camera)
      renderer.clearDepth()
      camera.layers.set(0)
      renderer.render(scene,camera)
    }
    // Bend the particle canopy and its depth-only counterpart with the same displacement.
    const bend = new THREE.Vector2(), velocity = new THREE.Vector2(), target = new THREE.Vector2()
    const originalTree = tree.geometry.attributes.position.array.slice()
    const masks = canopyMask.children.map(mesh => ({mesh, original:mesh.geometry.attributes.position.array.slice()}))
    tree.frustumCulled = false
    masks.forEach(({mesh})=>mesh.frustumCulled=false)
    // Arc-length preserving 3D bending: rotate each cross section along a curved spine.
    const spineLength=STAR_Y-FLOOR
    const bendAxis=new THREE.Vector3(), tangent=new THREE.Vector3(), center=new THREE.Vector3(), point=new THREE.Vector3(), q=new THREE.Quaternion()
    const up=new THREE.Vector3(0,1,0)
    function deform(){
      const angle=Math.min(1.65,Math.hypot(bend.x,bend.y)*.53)
      const dx=bend.x, dz=-bend.y*.95
      const length=Math.hypot(dx,dz)
      bendAxis.set(length?dz/length:0,0,length?-dx/length:1)
      const yaw=tree.rotation.y, cos=Math.cos(yaw), sin=Math.sin(yaw)
      function transform(x,y,z){
        const h=THREE.MathUtils.clamp((y-FLOOR)/spineLength,0,1)
        const a=angle*h
        q.setFromAxisAngle(bendAxis,a)
        tangent.copy(up).applyQuaternion(q)
        const lateral=angle>1e-5?spineLength*(1-Math.cos(a))/angle:0
        center.set(length?dx/length*lateral:0,FLOOR+(angle>1e-5?spineLength*Math.sin(a)/angle:spineLength*h),length?dz/length*lateral:0)
        return point.set(x,y-FLOOR-h*spineLength,z).applyQuaternion(q).add(center)
      }
      const attr=tree.geometry.attributes.position,a=attr.array
      for(let i=0;i<a.length;i+=3){
        const x=originalTree[i],z=originalTree[i+2]
        const p=transform(x*cos+z*sin,originalTree[i+1],-x*sin+z*cos)
        a[i]=p.x*cos-p.z*sin;a[i+1]=p.y;a[i+2]=p.x*sin+p.z*cos
      }
      attr.needsUpdate=true
      star.position.copy(transform(0,STAR_Y,0))
      star.quaternion.copy(q)
      for(const {mesh,original} of masks){
        const p=mesh.geometry.attributes.position
        for(let i=0;i<original.length;i+=3){
          const v=transform(original[i],original[i+1]+mesh.position.y,original[i+2])
          p.array[i]=v.x;p.array[i+1]=v.y-mesh.position.y;p.array[i+2]=v.z
        }
        p.needsUpdate=true
      }
    }
    function spring(dt){
      if(motion.matches){bend.copy(target);velocity.set(0,0)}
      else for(let remaining=dt;remaining>0;){
        const step=Math.min(remaining,1/120);remaining-=step
        velocity.x+=((target.x-bend.x)*55-velocity.x*5.8)*step
        velocity.y+=((target.y-bend.y)*55-velocity.y*5.8)*step
        bend.addScaledVector(velocity,step)
      }
      deform()
    }
    const bursts = []
    let frame
    let previous = 0
    let elapsed = 0
    let visible = true
    let dragging = null
    let turning = tree.rotation.y
    let axis = 3.5

    function removeBurst(burst) {
      scene.remove(burst.points)
      dispose(burst.points)
    }

    function requestFrame() {
      if (frame === undefined && visible) frame = requestAnimationFrame(draw)
    }

    launch.current = () => {
      const locations = [[-0.63, 2.52], [0.61, 1.83], [0.85, 3.1]]
      while (bursts.length > 3) removeBurst(bursts.shift())
      locations.forEach(([x, y], index) => {
        const burst = createFirework(x * axis, y, ratio, compact)
        burst.age = index * -0.19
        bursts.push(burst)
        scene.add(burst.points)
      })
      requestFrame()
    }

    function resize() {
      const width = element.clientWidth
      const height = element.clientHeight
      if (!width || !height) return
      const aspect = width / height
      const halfHeight = Math.max(3.85, 2.85 / aspect)
      axis = halfHeight * aspect
      snowman.position.x = Math.min(2.65, axis - .55)
      snowman.position.z = .95
      gifts.children.forEach((gift,i)=>{gift.position.x=layout[i][0]*Math.min(1,(axis-.5)/2.6)})
      snowman.scale.setScalar(aspect < .85 ? .67 : .82)
      camera.left = -axis
      camera.right = axis
      camera.top = halfHeight
      camera.bottom = -halfHeight
      camera.near = 0.1
      camera.far = 50
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      renderScene()
    }

    function draw(timestamp) {
      frame = undefined
      if (!visible) return
      const delta = Math.min((timestamp - (previous || timestamp)) / 1000, 0.05)
      previous = timestamp
      if (!motion.matches) {
        elapsed += delta
        santa.root.visible = true
        santa.update(elapsed, axis)
        if (!dragging || dragging.onTree && dragging.mode !== 'rotate') turning += delta * 0.115
        tree.rotation.y += (turning - tree.rotation.y) * 0.12
        tree.material.uniforms.clock.value = elapsed
        gifts.children.forEach((gift,i)=>{
          gift.position.y=FLOOR+.06+(i<6?.18:.07)+Math.sin(elapsed*(.85+i%3*.17)+i*1.7)*(i<6?.13:.065)
          gift.rotation.y+=delta*(i%2?-.09:.09)
        })
      } else {
        tree.rotation.y = turning
        santa.root.visible = false
      }
      spring(delta)
      for (let index = bursts.length - 1; index >= 0; index--) {
        const burst = bursts[index]
        burst.age += delta
        burst.points.visible = burst.age >= 0
        if (burst.age < 0) continue
        const duration = motion.matches ? 1.2 : 1.8
        const opacity = Math.max(0, 1 - burst.age / duration)
        burst.points.material.uniforms.fade.value = opacity
        if (opacity === 0) {
          bursts.splice(index, 1)
          removeBurst(burst)
          continue
        }
        const position = burst.points.geometry.attributes.position
        burst.velocities.forEach(([vx, vy, delay], particle) => {
          const age = motion.matches ? 0.55 : Math.max(0, burst.age - delay)
          position.setXY(particle, burst.x + vx * age, burst.y + vy * age - 0.43 * age ** 2)
        })
        position.needsUpdate = true
      }
      renderScene()
      if (!motion.matches || bursts.length) requestFrame()
      else previous = 0
    }

    const ray = new THREE.Raycaster()
    function checkGift(event) {
      const rect = element.getBoundingClientRect()
      ray.setFromCamera(new THREE.Vector2(
        (event.clientX - rect.left) / rect.width * 2 - 1,
        -(event.clientY - rect.top) / rect.height * 2 + 1,
      ), camera)
      const hit=ray.intersectObject(gifts,true)[0]
      if(!hit)return -1
      let object=hit.object
      while(object.parent && object.parent!==gifts)object=object.parent
      return gifts.children.indexOf(object)
    }

    function treeHit(event){
      const rect=element.getBoundingClientRect()
      const x=(event.clientX-rect.left)/rect.width*2-1, y=1-(event.clientY-rect.top)/rect.height*2
      const projected=new THREE.Vector3()
      for(let i=0;i<=16;i++){
        const h=i/16,w=h*h
        projected.set(star.position.x*w,FLOOR+(STAR_Y-FLOOR)*h+(star.position.y-STAR_Y)*w,star.position.z*w).project(camera)
        const radius=(2.1*Math.pow(1-h,1.12)+.24)/axis
        if(Math.abs(x-projected.x)<radius && Math.abs(y-projected.y)<.14)return true
      }
      return false
    }
    element.style.touchAction='none'
    function pointerDown(event) {
      if (event.button !== 0 || !event.isPrimary) return
      const gift=checkGift(event), onTree=gift<0 && treeHit(event)
      const rect=element.getBoundingClientRect(), tip=star.position.clone().project(camera)
      const nearTip=Math.abs((event.clientX-rect.left)/rect.width*2-1-tip.x)<.28 && Math.abs(1-(event.clientY-rect.top)/rect.height*2-tip.y)<.25
      dragging = { start: event.clientX, last: event.clientX, y: event.clientY, onTree, gift, mode:nearTip?'bend':null }
      if(onTree && !motion.matches){velocity.x+=(event.clientX<element.getBoundingClientRect().left+element.clientWidth/2?1:-1)*2.2;requestFrame()}
      element.setPointerCapture(event.pointerId)
    }

    function pointerMove(event) {
      if (!event.isPrimary) return
      if (!dragging) {
        element.style.cursor = checkGift(event) >= 0 ? 'pointer' : treeHit(event)?'grab':''
        return
      }
      if(dragging.onTree && !dragging.mode && Math.hypot(event.clientX-dragging.start,event.clientY-dragging.y)>8) dragging.mode=Math.abs(event.clientX-dragging.start)>Math.abs(event.clientY-dragging.y)*1.25?'rotate':'bend'
      if(dragging.onTree && dragging.mode==='rotate') turning+=(event.clientX-dragging.last)*.012
      else if(dragging.onTree && dragging.mode==='bend'){
        const units=2*axis/Math.max(1,element.clientWidth)
        target.set(THREE.MathUtils.clamp((event.clientX-dragging.start)*units,-2.2,2.2),THREE.MathUtils.clamp(-(event.clientY-dragging.y)*units,-2.8,.8))
        element.style.cursor='grabbing'
      }else if(dragging.gift<0) turning += (event.clientX - dragging.last) * 0.009
      dragging.last = event.clientX
      requestFrame()
    }

    function pointerEnd(event) {
      if (!event.isPrimary) return
      if (event.type === 'pointerup' && dragging
        && Math.hypot(event.clientX - dragging.start, event.clientY - dragging.y) < 7
        && checkGift(event) >= 0) giftAction.current(checkGift(event))
      dragging = null
      target.set(0,0)
      element.style.cursor=''
      requestFrame()
    }

    function contextLost(event) {
      event.preventDefault()
      visible = false
      cancelAnimationFrame(frame)
      frame = undefined
      launch.current = null
      setFallback(true)
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(element)
    const intersection = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible || !launch.current) return
      visible = entry.isIntersecting
      cancelAnimationFrame(frame)
      frame = undefined
      previous = 0
      requestFrame()
    })
    intersection.observe(element)
    element.addEventListener('pointerdown', pointerDown)
    element.addEventListener('pointermove', pointerMove)
    element.addEventListener('pointerup', pointerEnd)
    element.addEventListener('pointercancel', pointerEnd)
    element.addEventListener('lostpointercapture', pointerEnd)
    renderer.domElement.addEventListener('webglcontextlost', contextLost)
    motion.addEventListener('change', requestFrame)
    resize()
    requestFrame()

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      intersection.disconnect()
      element.removeEventListener('pointerdown', pointerDown)
      element.removeEventListener('pointermove', pointerMove)
      element.removeEventListener('pointerup', pointerEnd)
      element.removeEventListener('pointercancel', pointerEnd)
      element.removeEventListener('lostpointercapture', pointerEnd)
      renderer.domElement.removeEventListener('webglcontextlost', contextLost)
      motion.removeEventListener('change', requestFrame)
      launch.current = null
      dispose(scene)
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }, [])

  useEffect(() => {
    if (!fireworks) return
    if (launch.current) {
      launch.current()
      return
    }
    setFlash(true)
    const timeout = window.setTimeout(() => setFlash(false), 1250)
    return () => window.clearTimeout(timeout)
  }, [fireworks])

  return <div className="scene-host" ref={host} data-fallback={fallback}>
    {fallback && poster}
    {fallback && flash && <div className="poster-fireworks" key={fireworks} aria-hidden="true"><i /><i /><i /></div>}
  </div>
}
