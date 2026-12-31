'use strict'
// Six groups live in the same right-handed world. A unit is the height of
// the film gate at focus. The UI uses the very same camera as the dust.
function makeSilverSpace(canvas, reduced, wakeFrame) {
 const T=window.LD_THREE, scene=new T.Scene(), camera=new T.PerspectiveCamera(46,1,.028,70)
 const silver=createSilverDust(T,scene,reduced,wakeFrame)
 let shade=0
 const focal=.5/Math.tan(23*Math.PI/180), interval=3.65, TAU=Math.PI*2
 const saturate=x=>Math.min(1,Math.max(0,x))
 const smooth=(a,b,x)=>{const u=saturate((x-a)/(b-a));return u*u*(3-2*u)}
 const lerp=(a,b,f)=>a+(b-a)*f
 let seed=15721
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const normal=()=>random()+random()+random()+random()-2
 const stops=[[0,0],[-1.30,.78],[.045,.29],[-1.09,-.55],[.24,.24],[-1.03,1.04],[.25,.42]]
 const mapWide=[[.188,.276],[.097,.56],[.253,.776],[.737,.197],[.89,.43],[.793,.735]]
 const mapTall=[[.187,.188],[.815,.204],[.157,.744],[.803,.746],[.50,.127],[.463,.792]]
 let W=1,H=1,aspect=1,pixel=1,curve,renderer,ctx,bitmap,buf,ink
 const eye=new T.Vector3(),tmp=new T.Vector3()
 const velocity=new T.Vector3(),lastEye=new T.Vector3()
 let rolling=false
 const vert=`
  attribute vec3 aPlate;
  attribute vec3 aStar;
  uniform vec3 uVelocity;
  uniform float uGather, uTime, uGain, uSize, uTurn, uNear;
  varying vec3 vTone;
  varying float vFlare;
  varying vec3 vTrail;
  void main(){
    float f=clamp(uGather*1.32-aStar.z*.32,0.,1.);
    f=f*f*(3.0-2.0*f);
    vec3 p=mix(position,aPlate,f);
    float a=uTurn*(1.0-f)+f*(1.-f)*2.1;
    p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;
    vec4 q=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*q;
    float d=-q.z;
    float size=aStar.y;
    vFlare=step(2.7,size);
    float nearGain=smoothstep(.06,.48,d);
    float flux=uGain*nearGain*aStar.x*(.84+.16*sin(uTime*(1.+aStar.z)+aStar.z*161.));
    vTone=mix(vec3(.53,.63,1.),vec3(1.,.99,1.),aStar.z)*flux;
    float width=clamp(size*uSize*mix(1.,clamp(sqrt(1.42/max(.1,d)),.65,3.),uNear),1.,32.);
    vTrail=vec3(1.,0.,1.);
    if(uNear>.5 && d>.06){
      // Project camera velocity into the image plane. Only the nearest stars
      // receive a short exposure along their actual optical flow.
      vec2 flow=(uVelocity.xy+q.xy*uVelocity.z/d)*vec2(-1.,1.);
      float speed=length(flow);
      float stretch=1.+min(2.65, .16*speed/d)*(1.-smoothstep(.55,2.1,d));
      if(speed>.001) vTrail=vec3(flow/speed,stretch);
    }
    gl_PointSize=min(40.,width*vTrail.z);
    vTone*=inversesqrt(vTrail.z);
  }`
 const frag=`
  varying vec3 vTone;
  varying float vFlare;
  varying vec3 vTrail;
  void main(){
    vec2 uv=gl_PointCoord-.5;
    if(vTrail.z>1.) uv=vec2(dot(uv,vTrail.xy),dot(uv,vec2(-vTrail.y,vTrail.x))*vTrail.z);
    float rr=dot(uv,uv);
    float light=mix(exp(-16.*rr),exp(-73.*rr)+.14*exp(-15.*rr),vFlare);
    if(vFlare>.5){
      vec2 ray=exp(-abs(uv)*52.);
      light+=.16*(ray.x+ray.y)*(1.-smoothstep(.035,.24,rr));
    }
    gl_FragColor=vec4(vTone*light,1.);
  }`
 function geometry(kind,n,type=0){
  const xyz=new Float32Array(n*3),plate=new Float32Array(n*3),stars=new Float32Array(n*3)
  for(let i=0;i<n;i++){
   const j=3*i
   let x,y,z
   if(kind===0){
    // Broken arms share a luminous nucleus, each bank with its own
    // pitch and viewing angle. Dark lanes keep the six knots distinct.
    const arm=i%6, diffuse=arm>2, wide=diffuse?.26:.052+.116*random()
    const r=Math.pow(random(),1.53),offset=arm===2?.55:0
    const a=TAU*(i%4===2&&type===1?2/3:i%2*.5)+(2.92+.5*type)*Math.log(1+5*r)+offset+.08*Math.sin(r*13)+wide*normal()
    const fog=normal()*(diffuse?.12:.026)
    const u=r*Math.cos(a)+fog,v=r*Math.sin(a)+normal()*(diffuse?.21:.051)
    x=u*1.10;y=v*(type===0?.52:type===1?.31:-.57)+.21*u+.038*Math.sin(u*6);z=.76*v+normal()*.098
    if(i%8===0){x=normal()*.79;y=normal()*.52+.27*x;z=normal()*.82}
    if(i%5===0){
     const angle=TAU*random(),r=.5+.105*normal()+.054*Math.sin(6*angle)
     plate[j]=Math.sin(angle)*r*1.10;plate[j+1]=Math.cos(angle)*r*.79
    }else{
     plate[j]=(random()-.5)*1.08;plate[j+1]=(random()-.5)*.72
    }
    plate[j+2]=normal()*.024
   }else if(kind===1){
    // Foreground flecks fill the volume between each pair of stops.
    x=normal()*1.50;y=normal()*1.22;z=(random()-.5)*interval
    plate[j]=x;plate[j+1]=y;plate[j+2]=z
   }else{
    // Project two long threads of interstellar dust around the optical opening.
    // Each filament starts on a different depth plane. Its initial projection
    // follows the rim, but the parallax is physical as the lens flies through.
    const strand=i%15,side=(i%2)*Math.PI
    const s=Math.pow(random(),1.24),u=Math.exp(-s*6.2)
    const broad=strand>6,off=broad?.23:.029+.005*(strand%4)
    const wisps=.067*Math.sin(1.91*strand+s*11)+.026*Math.sin(2.4*strand+s*24)
    const a=side+.30+1.05*u+wisps+off*normal()
    const r=1.004+2.28*s+.072*Math.sin(strand*2+s*7)+off*normal()
    z=.22*Math.sin(2*a+strand*.9)+.36*Math.sin(s*TAU*1.17+side)+normal()*(broad?.31:.071)
    const lens=(focal-z)/focal
    x=lens*r*Math.cos(a);y=lens*r*Math.sin(a)
    plate[j]=x;plate[j+1]=y;plate[j+2]=z
   }
   xyz[j]=x;xyz[j+1]=y;xyz[j+2]=z
   const q=random()**5,glint=random()>.986
   stars[j]=(.14+.85*q)*(glint?1.7:1)
   stars[j+1]=glint?4+random()*6:1.14+q*1.3
   stars[j+2]=random()
   if(kind===2){
    stars[j]*=(i%15>6?.46:1.02)
    stars[j+1]*=glint?1.33:1.12
   }
  }
  const g=new T.BufferGeometry()
  for(const [name,data] of [['position',xyz],['aPlate',plate],['aStar',stars]])g.setAttribute(name,new T.BufferAttribute(data,3))
  return g
 }
 const silhouettes=[0,1,2,1,2,0],inclination=[.26,-.59,.36,-.38,.09,-.57]
 const banks=[0,1,2].map(k=>geometry(0,41000,k)),haze=geometry(0,5300),field=geometry(1,4900),ring=geometry(2,52100)
 // A continuous strip of silver dust curls along the rail. Its fragments are
 // anchored in world space so that foreground flecks overtake the same distant
 // cluster on the outward and the return trip.
 function filament(total){
  const geom=new T.BufferGeometry()
  const position=new Float32Array(total*3),flux=new Float32Array(total*3)
  const domain=new Float32Array(total*3)
  for(let k=0;k<total*3;k+=3){
   const s=random(),filament=random(),wide=filament<.76?.052:filament<.92?.17:.39
   domain[k]=s
   domain[k+1]=wide*normal()
   domain[k+2]=wide*normal()+.03*Math.sin(s*20+Math.floor(random()*5)*.25)
   const l=random()**6,bright=random()>.981
   flux[k]=(.075+l*.74)*(bright?1.9:1)
   flux[k+1]=bright?4+10*random():1.05+l*1.41
   flux[k+2]=random()
  }
  geom.setAttribute('aStar',new T.BufferAttribute(flux,3))
  const positions=new T.BufferAttribute(position,3)
  geom.setAttribute('position',positions)
  geom.setAttribute('aPlate',positions)
  geom.userData.domain=domain
  return geom
 }
 const layers=[]
 let quality=1,slow=0
 function points(parent,geometry,offset,near=0){
  const uni={uVelocity:{value:velocity},uGain:{value:0},uGather:{value:0},uTime:{value:0},uSize:{value:1},uTurn:{value:0},uNear:{value:near}}
  const material=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:uni,
   transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending})
  const body=new T.Points(geometry,material)
  body.frustumCulled=false
  body.rotation.z=offset
  parent.add(body);layers.push(body)
  return body
 }
 const belt=points(scene,ring,0,1)
 const occult=document.getElementById('occult')
 let rim=.297,lastHalo=-1
 const dust=Array.from({length:8},(_,i)=>points(scene,field,i*2.4,1))
 const streams=Array.from({length:6},()=>points(scene,filament(37200),0,1))
 function weave(object,i){
  const g=object.geometry,points=g.attributes.position,buffer=points.array,span=g.userData.domain
  const sections=Array.from({length:129},(_,k)=>{
   const v=k/128,t=v+i
   const at=curve.getPoint(t/6)
   const depth=4*v*(1-v)
   at.x+=Math.sin(t*3.9+.5)*.27*aspect*depth
   at.y+=.13+depth*(.17*Math.sin(t*6.28+.51)-.087)
   return at
  })
  for(let k=0;k<buffer.length;k+=3){
   const phase=span[k]*128,j=phase|0,a=sections[j],b=sections[j+1],m=phase-j
   buffer[k]=lerp(a.x,b.x,m)+span[k+1]*aspect
   buffer[k+1]=lerp(a.y,b.y,m)+span[k+2]
   buffer[k+2]=lerp(a.z,b.z,m)
  }
  points.needsUpdate=true
 }
 const nodes=stops.slice(1).map((_,i)=>{
  const root=new T.Group()
  scene.add(root)
  const members=Array.from({length:5},(_,j)=>points(root,j?haze:banks[silhouettes[i]],0))
  return {root,members,spots:members.map(()=>({x:0,y:0,scale:1})),map:new T.Vector3(),anchor:new T.Vector3()}
 })
 function cpu(){
  renderer=null
  const copy=document.createElement('canvas')
  copy.id=canvas.id;canvas.replaceWith(copy);canvas=copy
  ctx=canvas.getContext('2d',{alpha:false})
  canvas.dataset.render='three-cpu'
 }
 try{
  const gl=canvas.getContext('webgl2',{alpha:true,depth:false,stencil:false,antialias:false,powerPreference:'high-performance'})
  if(!gl)cpu()
  else{
   renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:false,depth:false})
   renderer.setClearColor(0x000000,0)
   renderer.debug.onShaderError=()=>{badShader=true}
   canvas.dataset.render='three-webgl2'
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();badShader=true})
  }
 }catch{cpu()}
 let badShader=false
 function resize(w,h,rects){
  W=w;H=h;aspect=w/h;rolling=false
  const radius=document.getElementById('afterglow')?.offsetWidth/2.745
  rim=(radius||Math.min(.297*h,.29*w))/H
  camera.aspect=aspect;camera.updateProjectionMatrix()
  const coords=stops.map(([x,y],i)=>new T.Vector3(x*aspect,y,-i*interval))
  curve=new T.CatmullRomCurve3(coords,false,'catmullrom',.44)
  if(!streams[0].userData.aspect||streams[0].userData.aspect!==aspect){
   streams.forEach(weave)
   streams[0].userData.aspect=aspect
  }
  const map=w<=760&&h>w?mapTall:mapWide
  nodes.forEach((node,i)=>{
   const dist=focal+(i+1)*interval
   const [x,y]=map[i],m=rects[i][0]
   node.map.set((x-.5)*aspect*dist/focal,(.5-y)*dist/focal,-(i+1)*interval)
   node.anchor.copy(coords[i+1]).add(tmp.set((m.x-W*.5)/H,.5-m.y/H,0))
   node.layout=rects[i]
  })
  dust.forEach((d,i)=>{
   const loc=coords[Math.min(6,i)]
   d.position.set(loc.x,loc.y,-i*interval+.35)
   d.scale.set(aspect,1,1)
  })
  pixel=Math.min(devicePixelRatio||1,renderer?1.65:1.12,Math.sqrt((renderer?3250000:1370000)/(W*H)))
  if(renderer){renderer.setPixelRatio(pixel);renderer.setSize(W,H,false)}
  else{
   canvas.width=Math.round(W*pixel);canvas.height=Math.round(H*pixel)
   bitmap=ctx.createImageData(canvas.width,canvas.height)
   ink=new Uint32Array(bitmap.data.buffer)
   buf=new Float32Array(ink.length)
  }
  budget()
 }
 function budget(){
  const fraction=(renderer?1:.58)*quality
  streams.forEach(o=>o.geometry.setDrawRange(0,Math.floor((W<650?22400:37200)*fraction)))
  for(const bank of banks)bank.setDrawRange(0,Math.round((W<650?25800:41000)*fraction))
  haze.setDrawRange(0,Math.round((W<650?2950:5300)*fraction))
  field.setDrawRange(0,Math.round((W<650?2700:4900)*fraction))
  ring.setDrawRange(0,Math.round((W<650?15200:52100)*fraction))
 }
 function set(body,gain,form,size,turn,t){
  body.visible=gain>.0005
  if(!body.visible)return
  const u=body.material.uniforms
  u.uGain.value=gain/Math.pow(quality,.66);u.uGather.value=form;u.uTime.value=t;u.uSize.value=pixel*size;u.uTurn.value=turn
 }
 function draw(p,t,mx,my,rects,dt,plateForFrame,toward=0){
  if(!curve)return nodes
  if(renderer&&badShader){cpu();resize(W,H,rects)}
  // Under sustained load, trim the same seeded buffers progressively. Never
  // rebuild the world or move the camera to reduce rendering cost.
  if(!reduced.matches){
   slow=Math.max(0,Math.min(18,slow+(dt>(renderer?.041:.054)?1:-1)))
   if(slow>=10&&quality>.50){
    quality=Math.max(.50,quality-.015)
    budget()
   }
  }
  // Flatten the mid-flight speed peak without changing any stop.
  const u=p-.084*Math.sin(TAU*p)-.013*Math.sin(2*TAU*p)
  curve.getPoint(u/6,eye)
  const zoom=smooth(.05,.72,p)
  const retreat=smooth(.02,.98,toward)
  const halo=Math.round(100*(1-smooth(.02,.65,toward)))
  if(halo!==lastHalo){
   occult?.style.setProperty('--rim-light',String(halo/100))
   lastHalo=halo
  }
  camera.position.set(eye.x+mx*.023,eye.y-my*.022,eye.z+focal+retreat*1.48)
  const timeStep=Math.min(.12,Math.max(.004,dt||1/60))
  const here=camera.position
  if(rolling&&!reduced.matches){
   tmp.subVectors(here,lastEye).multiplyScalar(1/timeStep).clampLength(0,17)
   velocity.lerp(tmp,1-Math.exp(-timeStep*14))
  }else velocity.set(0,0,0)
  lastEye.copy(here);rolling=true
  camera.updateMatrixWorld()
  const orbit=smooth(0,.50,p)
  belt.rotation.z=(aspect<.70?.65:0)+.018*Math.sin(t*.13)+orbit*.20-retreat*.27
  belt.scale.set(rim,rim,1)
  const brightness=Math.min(1.45,rim*H/230)
  set(belt,brightness*(.83+retreat*.27)*(1-smooth(.015,.49,p)),0,1.08,.014*Math.sin(t*.095),t)
  dust.forEach((d,i)=>{
   const dist=i-u
   set(d,smooth(-.75,.02,dist)*(1-smooth(1.12,3.8,dist))*(.27+.53*zoom),0,1.1,.008*t,t)
  })
  for(let i=0;i<streams.length;i++){
   const f=u-i
   const value=smooth(-.22,.22,f)*smooth(1.002,.72,f)
   set(streams[i],value*1.38,0,1.22,0,t)
  }
  for(let i=0;i<nodes.length;i++){
   const n=nodes[i],step=i+1,d=step-p,ad=Math.abs(d)
   const plate=smooth(.58,.03,d>=0?d:-d*1.67)
   const inFrame=smooth(.64,.095,d>=0?d:-d*1.62)

   const forward=d>=0?1:1-smooth(.16,.37,ad)
   n.root.position.copy(n.map).lerp(n.anchor,i?zoom:smooth(0,.84,p))
   // The full atlas occupies a wide cone at the entrance. While travelling the
   // same groups narrow back into the winding lane. No Z-order recycling.
   const nearGap=1-smooth(.32,1.8,ad)
   const sceneSize=Math.min(.63,Math.max(.25,n.layout[0].w/H))
   const wideSize=Math.min(W,H)*[.16,.124,.13,.106,.12,.142][i]/H
   const initial=wideSize*(1+(i+1)*interval/focal)
   const ramp=smooth(.01,i?.8:.96,p)
   const clusterSize=lerp(initial,sceneSize,ramp)
   n.root.updateMatrixWorld()
   n.reveal=inFrame
   n.form=plate
   n.d=d
   const far=smooth(3.4,.86,ad)
   const show=forward*lerp(1,far,zoom)
   const drift=(1-plate)*(.06*Math.sin(t*.17+i))
   for(let j=0;j<5;j++){
    const obj=n.members[j],r=n.layout[j],a=n.layout[0]
    const amount=j?(1.4+Math.sin(j*4.5+i)*.43):1
    const orbit=j?TAU*j/4+.9*i+t*.032:0
    const rad=j?clusterSize*(.38+.25*(j%2)):0
    const spread=j?smooth(.94,.142,d>=0?d:-d*1.64):1
    const deltaDepth=j?([0,.115,-.13,-.075,.073][j])*spread:0
    const depthFix=1-deltaDepth/focal
    const sx=(r.x-W*.5)/H*depthFix-(a.x-W*.5)/H
    const sy=(H*.5-r.y)/H*depthFix-(H*.5-a.y)/H
    obj.position.set(lerp(rad*Math.cos(orbit),sx,spread),lerp(rad*Math.sin(orbit)*.65,sy,spread),lerp(rad*Math.sin(orbit)*.5,deltaDepth,spread))
    const scale=j?lerp(clusterSize*.21*amount,r.w/H,spread):lerp(clusterSize,r.w/H,plate)
    obj.scale.set(scale,scale,Math.min(.55,scale))
    obj.rotation.z=(1-plate)*(Math.sin(i*8+j*3)*.42+drift+(1-zoom)*inclination[i])
    obj.updateMatrixWorld()
    tmp.setFromMatrixPosition(obj.matrixWorld)
    const sp=n.spots[j],depth=camera.position.z-tmp.z
    if(depth<.04){sp.scale=0;sp.x=W*.5;sp.y=H*.5;obj.visible=false;continue}
    sp.scale=focal*depthFix/depth
    tmp.project(camera);sp.x=(tmp.x+1)*W*.5;sp.y=(1-tmp.y)*H*.5
    const high=scale*H/Math.max(.09,depth)*focal
    const light=Math.min(1.17,Math.pow(high/(j?195:487),1.37))
    const flux=show*(j?.82:1.30+.85*(1-zoom))*Math.pow(light,.73)*(1-.84*plate)
    set(obj,flux,plate,.92+.17*nearGap+(1-forward)*1.5,.21*Math.sin(t*.126+i)+.15*j,t)
   }
  }
  const plate=plateForFrame(nodes)
  shade=silver.pose(plate,camera,focal,W,H,pixel,dt,!renderer)
  if(plate){
   const depth=plate.opacity*(.55+.45*shade)
   for(const obj of layers)if(obj.visible)obj.material.uniforms.uGain.value*=1-.838*depth
  }
  if(renderer)renderer.render(scene,camera)
  else{scene.updateMatrixWorld();paintSoftware(t)}
  return nodes
 }


 // Software rasterizer for machines without WebGL 2. Reuse the camera, transforms,
 // seed, depth, and two position buffers. No screenshot or switching views.
 function paintSoftware(time){
  const w=bitmap.width,h=bitmap.height,focus=h*focal
  const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z
  buf.fill(0)
  for(const obj of layers){
   if(!obj.visible)continue
   const g=obj.geometry,u=obj.material.uniforms,m=obj.matrixWorld.elements
   const xyz=g.attributes.position.array,plate=g.attributes.aPlate.array,star=g.attributes.aStar.array
   const spin=u.uTurn.value,blend=u.uGather.value,scale=u.uSize.value
   const gain=u.uGain.value*1.93,near=u.uNear.value
   const baseX=m[12]-cx,baseY=m[13]-cy,baseZ=cz-m[14]
   const co=Math.cos(spin),si=Math.sin(spin)
   // Cull tenuous, distant knots earlier in software, reserving detail
   // for the advancing stars and the part of the stream in front of us.
   const motion=near&&velocity.lengthSq()>.04
   const limit=near?1:lerp(1,quality,smooth(1.7,6,baseZ))
   for(let k=0,n=Math.floor(g.drawRange.count*limit)*3;k<n;k+=3){
    let x=xyz[k],y=xyz[k+1],z=xyz[k+2],c=co,s=si
    const tint=star[k+2]
    if(blend===1){x=plate[k];y=plate[k+1];z=plate[k+2];c=1;s=0}
    else if(blend>0){
     const f=smooth(0,1,blend*1.32-tint*.32)
     x+=(plate[k]-x)*f;y+=(plate[k+1]-y)*f;z+=(plate[k+2]-z)*f
     const angle=spin*(1-f)+f*(1-f)*2.1
     c=Math.cos(angle);s=Math.sin(angle)
    }
    const a=x*c-y*s,b=x*s+y*c,depth=baseZ-z*m[10]
    if(depth<=.06)continue
    const zoom=focus/depth
    const x1=w*.5+(baseX+m[0]*a+m[4]*b)*zoom
    const y1=h*.5-(baseY+m[1]*a+m[5]*b)*zoom
    if(x1<2||x1>=w-3||y1<2||y1>=h-3)continue
    const size=star[k+1]*scale*(near?Math.min(3,Math.max(.65,Math.sqrt(1.42/depth))):1)
    const glow=star[k]*gain*(.84+.16*Math.sin(time*(1+tint)+tint*161))*smooth(.06,.48,depth)
    const power=glow*Math.min(690,38*size*size)
    const x0=x1|0,y0=y1|0,off=x0+w*y0,dx=x1-x0,dy=y1-y0
    buf[off]+=power*(1-dx)*(1-dy);buf[off+1]+=power*dx*(1-dy)
    buf[off+w]+=power*(1-dx)*dy;buf[off+w+1]+=power*dx*dy
    if(motion&&depth<1.9&&power>19){
     const vx=-velocity.x-(x1-w*.5)*velocity.z/focus
     const vy= velocity.y-(y1-h*.5)*velocity.z/focus
     const len=Math.sqrt(vx*vx+vy*vy)
     const count=Math.min(6,Math.floor(len*(1-depth/1.9)*.29/depth),x0,w-x0-1,y0,h-y0-1)
     for(let j=1;j<=count;j++){
      const shift=Math.round(j*vx/len)+w*Math.round(j*vy/len)
      const light=.25*power*(1-j/(count+1))
      buf[off+shift]+=light;buf[off-shift]+=light
     }
    }
    if(size>3.2){
     const light=power*.12
     buf[off-w]+=light;buf[off-1]+=light;buf[off+1]+=light;buf[off+w]+=light
     if(size>5){
      const length=Math.min(14,Math.floor(size*.7),x0,w-1-x0,y0,h-1-y0)
      for(let j=2;j<length;j++){
       const ray=light*(1-j/length)*.51
       buf[off-j]+=ray;buf[off+j]+=ray;buf[off-j*w]+=ray;buf[off+j*w]+=ray
      }
     }
    }
   }
  }
  silver.raster(buf,w,h,pixel)
  ink.fill(0xff000000)
  for(let i=0;i<buf.length;i++){
   const a=buf[i]
   if(a<.52)continue
   ink[i]=0xff000000|Math.min(255,a*.80)|(Math.min(255,a*.88)<<8)|(Math.min(255,a*1.05)<<16)
  }
  ctx.putImageData(bitmap,0,0)
 }
 return {resize,draw,stir:silver.stir,relax:silver.relax,get shade(){return shade},get software(){return !renderer}}
}
