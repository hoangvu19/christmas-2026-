import * as T from 'three'
export function createSanta3D(compact){
 const root=new T.Group(), rig=new T.Group();root.add(rig)
 const sphere=new T.SphereGeometry(1,12,10), cube=new T.BoxGeometry(1,1,1), mats=new Map()
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.65}));return mats.get(c)}
 function mesh(p,c,x,y,z,a,b,d,g=sphere){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(a,b,d);p.add(m);return m}
 function limb(p,c,a,b,w){const v=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(v);const m=mesh(p,c,...v.clone().add(q).multiplyScalar(.5).toArray(),w,d.length()/2+w*.3,w);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
 const red=0xb51b30,gold=0xe9b75c,white=0xfff4e4,brown=0x98603d,dark=0x38251f
 mesh(rig,red,-1.9,.05,0,.85,.24,.43,cube);mesh(rig,red,-2.65,.34,0,.15,.52,.44,cube)
 for(const z of [-.42,.42]){limb(rig,gold,[-2.8,-.34,z],[-1.05,-.34,z],.045);limb(rig,gold,[-1.05,-.34,z],[-.87,-.14,z],.045);limb(rig,gold,[-2.4,-.34,z],[-2.4,.02,z],.04)}
 mesh(rig,0x9c7040,-2.4,.55,0,.38,.43,.35)
 mesh(rig,red,-1.85,.55,0,.34,.45,.31);mesh(rig,dark,-1.85,.39,0,.35,.09,.32);mesh(rig,gold,-1.85,.39,.32,.1,.08,.035,cube)
 mesh(rig,0xf2bd98,-1.78,1,0,.23,.24,.22);mesh(rig,white,-1.62,.87,.02,.2,.23,.23)
 mesh(rig,red,-1.83,1.24,0,.22,.22,.22);mesh(rig,white,-1.8,1.13,0,.25,.065,.25);mesh(rig,white,-1.98,1.38,0,.085,.085,.085)
 limb(rig,red,[-1.7,.68,.2],[-1.3,.53,.23],.11);mesh(rig,white,-1.3,.53,.23,.09,.09,.09)
 const legs=[]
 for(let i=0;i<3;i++){const deer=new T.Group();deer.position.set(-.55+i*1.02,0,i%2*.12);rig.add(deer)
 mesh(deer,brown,0,.37,0,.39,.23,.19);mesh(deer,0xc89565,.12,.36,0,.22,.19,.17)
 limb(deer,brown,[.24,.4,0],[.39,.79,0],.13);mesh(deer,brown,.48,.82,0,.22,.15,.13);mesh(deer,0xd4a57d,.61,.77,0,.14,.1,.11);mesh(deer,i===2?0xff3030:dark,.72,.79,0,.06,.06,.07)
 for(const z of [-.1,.1]){mesh(deer,dark,.51,.86,z,.025,.025,.025);limb(deer,brown,[.35,.9,z],[.22,1.01,z*1.6],.065);limb(deer,0xc7a47a,[.39,.92,z],[.29,1.23,z*1.7],.027);limb(deer,0xc7a47a,[.31,1.12,z*1.5],[.47,1.23,z*1.7],.022);limb(deer,0xc7a47a,[.3,1.17,z*1.6],[.16,1.29,z*2],.022)}
 for(const x of [-.24,.24])for(const z of [-.13,.13]){const leg=new T.Group();leg.position.set(x,.27,z);deer.add(leg);limb(leg,brown,[0,0,0],[.07,-.22,0],.045);limb(leg,brown,[.07,-.22,0],[-.04,-.43,0],.035);mesh(leg,dark,-.04,-.43,0,.065,.045,.05);legs.push({leg,phase:i+x*8+z*9})}
 limb(deer,brown,[-.35,.45,0],[-.49,.55,0],.065);mesh(deer,red,.31,.58,0,.14,.08,.15);mesh(deer,gold,.34,.52,.15,.05,.05,.05)
 }
 const rope=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-1.3,.53,.23),new T.Vector3(-.5,.55,.2),new T.Vector3(1.9,.65,.2)]),new T.LineBasicMaterial({color:gold}));rig.add(rope)
 const count=compact?45:85, pos=new Float32Array(count*3), geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));const trail=new T.Points(geo,new T.PointsMaterial({color:0xffe5ad,size:.045,transparent:true,opacity:.7,depthWrite:false}));trail.frustumCulled=false;root.add(trail)
 function point(t,axis){
 const a=t*.20, x=Math.cos(a), s=Math.sin(a)
 return [x*(axis+3.2), .65+1.12*s+.42*Math.sin(2*a)+.18*Math.cos(3*a), -3.8+.65*s]
 }
 function pose(t,axis){
 const p=point(t,axis), n=point(t+.015,axis), dx=n[0]-p[0],dy=n[1]-p[1],dz=n[2]-p[2]
 const yaw=Math.atan2(-dz,dx), pitch=Math.atan2(dy,Math.hypot(dx,dz))*.65
 const scale=.46+.055*Math.sin(t*.20)
 return {p,yaw,pitch,scale}
 }
 function update(t,axis){
 const {p,yaw,pitch,scale}=pose(t,axis)
 rig.position.set(...p);rig.rotation.set(0,yaw,0,'YXZ');rig.rotateZ(pitch);rig.scale.setScalar(scale)
 legs.forEach(({leg,phase})=>leg.rotation.z=Math.sin(t*12+phase)*.55)
 for(let i=0;i<count;i++){
 const q=pose(t-i*.025,axis), offset=new T.Vector3(-2.8*q.scale,0,0).applyAxisAngle(new T.Vector3(0,1,0),q.yaw)
 pos.set([q.p[0]+offset.x,q.p[1]+Math.sin(i*4+t)*.11-i*.003,q.p[2]+offset.z+Math.cos(i*3)*.12],i*3)
 }
 geo.attributes.position.needsUpdate=true
 }
 return {root,update}
}
