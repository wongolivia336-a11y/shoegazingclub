'use strict'
// One star, two sets of XYZ coordinates. No image plane or texture sampling at draw time.
function createSilverDust(T,scene,reduced,wakeFrame){
 const vert=`
  attribute vec3 aRest,aTone,aSeed;
  uniform float uForm,uClock,uExtent,uFocus,uGain,uPx,uMotion,uBend;
  uniform vec2 uPan;
  uniform vec4 uWake[6];
  varying vec3 vRadiance;
  varying float vSoft;
  void main(){
    float a=aSeed.x,b=aSeed.y,h=aSeed.z;
    float k=smoothstep(0.,1.,uForm*1.87-a*.87);
    float loose=1.-k;
    float spiral=loose*(uBend+1.78*k+(.8+b)*.5);
    float c=cos(spiral),s=sin(spiral);
    vec3 sky=position;
    sky.xy=mat2(c,s,-s,c)*sky.xy;
    vec2 origin=aRest.xy;
    float phase=6.2831853*h+uClock*(.42+.58*b);
    float breath=sin(phase+15.*origin.y);
    float tide=sin(uClock*.64+origin.x*11.+origin.y*8.);
    float wake=0.;
    vec2 impulse=vec2(0.);
    for(int i=0;i<6;i++){
      vec4 trail=uWake[i];
      vec2 dp=origin-trail.xy;
      float f=max(0.,1.-dot(dp,dp)/max(.000001,trail.w*trail.w));
      float power=trail.z*f*f;
      wake+=power;
      impulse+=dp*power;
    }
    float kick=min(1.,wake);
    float angle=6.2831853*a+breath*.48;
    float flutter=.00038+.00084*b*b+.004*pow(a,16.);
    float flight=kick*(.011+.065*b*b)+flutter*uMotion;
    vec2 grain=vec2(cos(angle),sin(angle))*flight;
    grain+=vec2(tide,breath)*.00094*uMotion;
    grain+=(1.16+b)*impulse+vec2(impulse.y,-impulse.x)*.57;
    float z=aRest.z+.0025*breath*uMotion+.097*kick*(2.*h-1.);
    vec2 rest=origin*(1.-z*uExtent/uFocus)+z*uPan+grain;
    vec3 local=mix(sky,vec3(rest,z),k);
    vec4 mv=modelViewMatrix*vec4(local*uExtent,1.);
    gl_Position=projectionMatrix*mv;
    float blur=abs(z-.018)*7.1+.6*kick;
    float nearLight=smoothstep(.08,.50,-mv.z);
    float d=clamp(sqrt(uFocus/max(.1,-mv.z)),.60,2.0);
    float pulse=1.+(.062+.13*loose)*breath*uMotion;
    float intensity=mix(.047+.41*pow(h,9.),aTone.x*aTone.y,k);
    float size=(.87+.26*b+.36*blur*k)*mix(d,1.,k);
    float glint=step(.994,h)*(.24+.76*loose);
    float diameter=clamp(uPx*size,1.,9.);
    gl_PointSize=diameter*(1.+2.2*glint);
    float energy=(uPx*uPx)/(diameter*diameter);
    vec3 tint=mix(vec3(.65,.76,1.),vec3(1.,.99,1.),clamp(.23+.44*h+aTone.z*.50,0.,1.));
    vRadiance=tint*intensity*pulse*nearLight*uGain*energy*(.73+.54*a);
    vSoft=glint;
  }`
 const frag=`
  varying vec3 vRadiance;
  varying float vSoft;
  void main(){
    vec2 uv=gl_PointCoord-.5;
    float q=dot(uv,uv);
    float p=exp(-q*mix(15.,84.,vSoft));
    gl_FragColor=vec4(vRadiance*(p+.15*vSoft*exp(-14.*q)),1.);
  }`
 const tau=Math.PI*2
 const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
 const trail=new Float32Array(24)
 const U={uForm:0,uClock:0,uExtent:1,uFocus:1,uGain:1,uPx:1,uMotion:1,uBend:0,uPan:new T.Vector2(),uWake:trail}
 const uniforms=Object.fromEntries(Object.entries(U).map(([k,value])=>[k,{value}]))
 const material=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,transparent:true,
  depthWrite:false,depthTest:false,blending:T.AdditiveBlending})
 let n=0,rest,tone,seed,sky,body,source=null,layout=null
 const taps=[]
 let panX=0,panY=0,goalX=0,goalY=0
 function bind(plate){
  if(source===plate)return
  source=plate
  n=plate.count;rest=plate.positions;tone=plate.tones
  if(!body||sky.length!==n*3){
   if(body){scene.remove(body);body.geometry.dispose()}
   const geometry=new T.BufferGeometry()
   sky=new Float32Array(3*n);seed=new Float32Array(3*n)
   let state=14367
   const next=()=>((state=Math.imul(48271,state)>>>0)/4294967296)
   for(let i=0;i<n;i++){
    const j=3*i
    seed[j]=next();seed[j+1]=next();seed[j+2]=next()
    const r=.056+.89*Math.pow(next(),1.26)
    const theta=2.0943951*(i%3)+r*6.21+(next()+next()-1)*.84
    const x=Math.cos(theta)*r+(next()-.5)*.063
    sky[j]=x;sky[j+1]=.34*r*Math.sin(theta)+.254*x+.075*(next()+next()-1)
    sky[j+2]=r*.64*Math.sin(theta)+(next()-.5)*.26
    if(i%9===0){sky[j]=next()*1.9-.95;sky[j+1]=next()*1.3-.65;sky[j+2]=next()*1.1-.55}
   }
   geometry.setAttribute('position',new T.BufferAttribute(sky,3))
   geometry.setAttribute('aSeed',new T.BufferAttribute(seed,3))
   geometry.setAttribute('aRest',new T.BufferAttribute(rest,3))
   geometry.setAttribute('aTone',new T.BufferAttribute(tone,3))
   body=new T.Points(geometry,material);body.frustumCulled=false;body.renderOrder=3
   scene.add(body)
  }else{
   const attrs=body.geometry.attributes
   attrs.aRest.array=rest;attrs.aTone.array=tone;attrs.aRest.needsUpdate=attrs.aTone.needsUpdate=true
  }
  taps.length=0;trail.fill(0)
 }
 function stir(x,y){
  if(!layout||reduced.matches)return
  const u=(x-layout.x)/layout.width,v=(layout.y-y)/layout.width
  goalX=Math.max(-.14,Math.min(.14,u*.36));goalY=Math.max(-.11,Math.min(.11,v*.39))
  if(Math.abs(u)>.58||Math.abs(v)>.5/source.aspect+.1)return
  const time=performance.now(),last=taps[0],du=last?u-last.u:0,dv=last?v-last.v:0
  if(last&&time-last.time<16&&du*du+dv*dv<.0006)return
  taps.unshift({u,v,time});taps.length=Math.min(6,taps.length)
  wakeFrame()
 }
 function relax(){goalX=goalY=0}
 function pose(spec,camera,focal,w,h,pixel,dt,software){
  if(!spec||!spec.plate||spec.opacity<.0001){
   if(body)body.visible=false
   layout=null;taps.length=0;panX=panY=goalX=goalY=0
   return 0
  }
  bind(spec.plate)
  const off=reduced.matches,now=performance.now()
  const ease=off?1:1-Math.exp(-dt*5.6)
  panX+=((off?0:goalX)-panX)*ease;panY+=((off?0:goalY)-panY)*ease
  const form=spec.form,px=spec.width*pixel
  body.visible=true
  const depth=focal*spec.depth
  body.position.set(camera.position.x+(spec.x-w*.5)/h*spec.depth,camera.position.y+(h*.5-spec.y)/h*spec.depth,camera.position.z-depth)
  const extent=spec.width/h*spec.depth
  // Hold the sample range steady as the lens moves.
  const frameWidth=(spec.span||spec.width)*pixel
  const count=Math.min(n,Math.floor(Math.max(39000,frameWidth*frameWidth*(software?.24:.245))))
  body.geometry.setDrawRange(0,count)
  const spacing=px/Math.sqrt(count*source.aspect)
  const point=Math.max(1.3,Math.min(6.5,spacing*2.13))
  U.uPan.set(panX,panY)
  trail.fill(0)
  let active=0
  if(!off)for(let i=0;i<taps.length;i++){
   const tap=taps[i],age=(now-tap.time)*.001
   if(age>1.2)break
   const strength=(1-Math.exp(-age*36))*Math.exp(-age*3.95)*(1-smooth(.75,1.15,age))
   if(strength<.002)continue
   const j=4*active++
   trail[j]=tap.u;trail[j+1]=tap.v;trail[j+2]=strength*(.77/(1+i*.57));trail[j+3]=.088+.057*age
  }
  U.uMotion=off?0:1;U.uFocus=depth;U.uExtent=extent;U.uBend=spec.turn;U.uClock=spec.clock
  U.uPx=point;U.uGain=spec.opacity*1.02*spacing*spacing*4.8/(point*point);U.uForm=form
  for(const k in U)uniforms[k].value=U[k]
  layout={...spec,active,count,spacing}
  return spec.opacity*smooth(.2,.92,form)
 }
 // Software renderer runs the same correspondence, including local forces and perspective.
 function raster(buf,w,h,ratio){
  if(!layout)return
  const {x,y,width,active,form,opacity,count,spacing}=layout
  const ox=x*ratio,oy=y*ratio,scale=width*ratio,zf=U.uExtent/U.uFocus
  const time=U.uClock,motion=U.uMotion,bend=U.uBend
  const gain=opacity*spacing*spacing*261
  for(let i=0;i<3*count;i+=3){
   const a=seed[i],b=seed[i+1],r=seed[i+2]
   const u=rest[i],v=rest[i+1],k=smooth(0,1,form*1.87-a*.87),loose=1-k
   const intensity=loose*(.047+.41*r**9)+k*tone[i]*tone[i+1]
   if(intensity<.012)continue
   const breath=Math.sin(tau*r+time*(.42+.58*b)+15*v)
   let wx=0,wy=0,kick=0
   for(let j=0;j<active*4;j+=4){
    const du=u-trail[j],dv=v-trail[j+1],range=trail[j+3]
    const d2=du*du+dv*dv
    if(d2>=range*range)continue
    const f=1-d2/(range*range),force=trail[j+2]*f*f
    wx+=du*force;wy+=dv*force;kick+=force
   }
   kick=Math.min(1,kick)
   const z=rest[i+2]+.0025*breath*motion+.097*kick*(2*r-1)
   const perspective=1-z*zf
   const angle=tau*a+breath*.48,kickSize=kick*(.011+.065*b*b)
   const flight=kickSize+(.00038+.00084*b*b+.004*a**16)*motion
   const ax=u*perspective+z*panX+Math.cos(angle)*flight+.00094*motion*Math.sin(time*.64+u*11+v*8)+(1.16+b)*wx+.57*wy
   const ay=v*perspective+z*panY+Math.sin(angle)*flight+.00094*motion*breath+(1.16+b)*wy-.57*wx
   let px=ax,py=ay,pz=z
   if(loose>0){
    const turn=loose*(bend+1.78*k+(.8+b)*.5),c=Math.cos(turn),s=Math.sin(turn)
    px=k*ax+loose*(sky[i]*c-sky[i+1]*s)
    py=k*ay+loose*(sky[i]*s+sky[i+1]*c)
    pz=k*z+loose*sky[i+2]
   }
   const depth=1-pz*zf
   if(depth<.1)continue
   const cx=ox+px*scale/depth,cy=oy-py*scale/depth
   if(cx<2||cx>w-3||cy<2||cy>h-3)continue
   const a0=cx|0,b0=cy|0,du=cx-a0,dv=cy-b0,at=a0+b0*w
   const energy=gain*intensity*(.73+.54*a)*(1+(.062+.13*loose)*breath*motion)
   const haze=Math.min(.18,(.074+Math.abs(z-.018)*.54+.10*kick)*Math.min(1,spacing*.63))
   const light=energy*(1-4*haze)
   buf[at]+=light*(1-du)*(1-dv);buf[at+1]+=light*du*(1-dv)
   buf[at+w]+=light*(1-du)*dv;buf[at+w+1]+=light*du*dv
   // Distribute the halo using the same subpixel coordinates as the core.
   const rim=energy*haze
   const l0=rim*(1-du)*(1-dv),l1=rim*du*(1-dv),l2=rim*(1-du)*dv,l3=rim*du*dv
   buf[at-1]+=l0;buf[at-w]+=l0;buf[at+2]+=l1;buf[at-w+1]+=l1
   buf[at+w-1]+=l2;buf[at+w*2]+=l2;buf[at+w+2]+=l3;buf[at+w*2+1]+=l3
   buf[at]+=l1+l2;buf[at+1]+=l0+l3;buf[at+w]+=l0+l3;buf[at+w+1]+=l1+l2
  }
 }
 return {pose,stir,relax,raster}
}
