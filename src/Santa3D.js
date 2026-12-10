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
 // Eight distinct passes, joined beyond the visible edges.
 const routes=[
 {duration:11,y:u=>.1+2.05*4*u*(1-u),z:u=>-3.8,scale:u=>.46},
 {duration:13,y:u=>-.55-.65*Math.sin(Math.PI*u)+.45*u,z:u=>-4.2,scale:u=>.43},
 {duration:12,y:u=>.6+.85*Math.sin(2*Math.PI*u),z:u=>-4.5+.4*Math.sin(Math.PI*u),scale:u=>.42},
 {duration:10,y:u=>-1.1+3.0*u*u,z:u=>-3.8,scale:u=>.46},
 {duration:12,y:u=>2.1-3.1*u*u,z:u=>-4.1,scale:u=>.44},
 {duration:14,y:u=>1.25+.85*Math.sin(Math.PI*u)-.35*Math.sin(2*Math.PI*u),z:u=>-4.8,scale:u=>.40},
 {duration:17,y:u=>-2.05+.42*Math.sin(Math.PI*u),z:u=>-10,scale:u=>.19},
 {duration:16,y:u=>-2.05+3.3*u*u,z:u=>-10+6*u,scale:u=>.19+.27*u}
 ]
 // Orthographic projection needs explicit distance scaling and atmospheric haze.
 const haze=new T.Color(0x426e70), originals=new Map([...mats.values()].map(m=>[m,m.color.clone()]))
 const cycle=routes.reduce((sum,r)=>sum+r.duration,0)
 function point(t,axis){
 let time=((t%cycle)+cycle)%cycle, index=0
 while(index<routes.length-1 && time>=routes[index].duration){time-=routes[index].duration;index++}
 const route=routes[index],u=time/route.duration,dir=index%2===0?1:-1
 const edge=axis+3.5
 return {p:[dir*(2*u-1)*edge,route.y(u),route.z(u)],scale:route.scale(u)*(.68+.13*Math.sin(Math.PI*u)),index,u,dir}
 }
 function pose(t,axis){
 const q=point(t,axis),n=point(t+.012,axis)
 const same=q.index===n.index
 const dx=same?n.p[0]-q.p[0]:q.dir*.01,dy=same?n.p[1]-q.p[1]:0,dz=same?n.p[2]-q.p[2]:0
 return {...q,yaw:Math.atan2(-dz,dx),pitch:Math.atan2(dy,Math.hypot(dx,dz))*.65}
 }
 const offset=new T.Vector3(), up=new T.Vector3(0,1,0)
 function update(t,axis){
 const q=pose(t,axis)
 rig.position.set(...q.p);rig.rotation.set(0,q.yaw,0,'YXZ');rig.rotateZ(q.pitch);rig.scale.setScalar(q.scale)
 const distance=T.MathUtils.clamp((-q.p[2]-3)/10,0,1)
 originals.forEach((base,m)=>m.color.copy(base).lerp(haze,.12+distance*.52))
 legs.forEach(({leg,phase})=>leg.rotation.z=Math.sin(t*12+phase)*.55)
 trail.material.opacity=.65*Math.min(1,q.scale/.42)*(1-distance*.55)
 trail.material.size=.045*Math.min(1,q.scale/.42)
 for(let i=0;i<count;i++){
 const old=pose(t-i*.025,axis)
 if(old.index!==q.index){pos.set([10000,10000,10000],i*3);continue}
 offset.set(-2.8*old.scale,0,0).applyAxisAngle(up,old.yaw)
 pos.set([old.p[0]+offset.x,old.p[1]+Math.sin(i*4+t)*.11-i*.003,old.p[2]+offset.z+Math.cos(i*3)*.12],i*3)
 }
 geo.attributes.position.needsUpdate=true
 }
 return {root,update}
}
