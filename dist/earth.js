// Land is sampled on equal-distance latitude rings and projected into the acrylic shell.
function makeEarth(root,cities,onPick){
 const g=root.querySelector('canvas'),ctx=g.getContext('2d'),pins=root.querySelector('#pins');
 const leader=document.querySelector('#leader'), path=leader.firstElementChild, dot=leader.lastElementChild;
 const pi=Math.PI,rad=pi/180, sin=Math.sin,cos=Math.cos;
 const radio=document.querySelector('.radio'),left=document.querySelector('.left'),roller=document.querySelector('#roller')
 const through=()=>document.body.classList.contains('through')
 const horizon=()=>!through()&&document.body.classList.contains('horizon'),lift=Math.asin(.18/.49)/rad
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let sparks=new Float32Array(),lon=151,lat=18,sel=0,drag=null,land=new Float32Array(),raf=0
 let turn=null,rolling=false,ticks=0,width=0,limit=1,half=false,night=false,drawDots=null
 const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
 const norm=t=>((t%360)+540)%360-180
 const points=cities.map((c,i)=>{
  let b=document.createElement('button');b.className='pin';b.dataset.name=c.city;b.tabIndex=0;b.setAttribute('aria-label',c.city+' · '+c.name);pins.append(b)
  // Pointer taps are resolved on the surface. Keyboard activation names a pin directly.
  b.onclick=e=>{e.stopPropagation();if(e.detail===0){window.ldTick?.('tap');focus(i)}}
  let y=c.lat*rad;return {b,cos:cos(y),sin:sin(y),x:c.lon*rad}
 })
 const map=new Image();map.onload=()=>{
   let z=document.createElement('canvas');z.width=map.width;z.height=map.height;let v=z.getContext('2d');v.drawImage(map,0,0)
   const alpha=v.getImageData(0,0,z.width,z.height).data,xyz=[]
   const step=.00945;for(let i=0;i<pi/step;i++){
    let a=i*step-pi/2,co=cos(a),si=sin(a),num=Math.round(pi*2*co/step);
    for(let j=0;j<num;j++){
      let k=(j+.5*(i%2))/num;let t=k*2*pi-pi
      if(alpha[4*(Math.floor((1-i*step/pi)*z.height)*z.width+Math.floor(k*z.width))+3]>98) xyz.push(sin(t)*co,si,cos(t)*co)
    }
   }
   land=new Float32Array(xyz)
   sparks=Float32Array.from({length:land.length/3},(_,i)=>.26+.85*(((Math.imul(i+4033,1913544691)>>>0)%7907)/7907)**2)
   drawDots=makeDots();paint()
 };map.src='land.png'
 // Keep the unit sphere resident on the GPU. The detached canvas is copied
 // immediately, so compositing, the grid and the CPU fallback use the same layer.
 function makeDots(){
   const layer=document.createElement('canvas')
   try{
    const gl=layer.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,
      premultipliedAlpha:true,failIfMajorPerformanceCaveat:true})
    if(!gl||gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1]<12)return null
    const program=gl.createProgram()
    function attach(type,src){
     const shader=gl.createShader(type)
     gl.shaderSource(shader,src);gl.compileShader(shader);gl.attachShader(program,shader);gl.deleteShader(shader)
    }
    attach(gl.VERTEX_SHADER,`attribute vec3 position;
      uniform vec4 rot;
      uniform float nocturne;
      varying mediump float energy;
      uniform float radius;
      varying mediump vec2 point;
      void main(){
        float h=position.x*rot.x+position.z*rot.y;
        float z=h*rot.w+position.y*rot.z;
        vec2 xy=vec2(position.x*rot.y-position.z*rot.x,position.y*rot.w-h*rot.z);
        gl_Position=vec4(z>0.015 ? xy*0.98 : vec2(2.0),0.0,1.0);
        float seed=fract(dot(position,vec3(234.27,71.56,127.87)));
      energy=mix(1.0,.53+.65*seed,nocturne);
      float side=radius*0.008*(0.56+0.53*z)*mix(1.0,.29+.86*seed*seed,nocturne);
        gl_PointSize=ceil(side+2.0);
        point=vec2(side,gl_PointSize);
      }`)
    attach(gl.FRAGMENT_SHADER,`precision mediump float;
      uniform vec3 ink;
      varying mediump float energy;
      varying mediump vec2 point;
      void main(){
        vec2 coverage=clamp(0.5+0.5*point.x-abs(gl_PointCoord-0.5)*point.y,0.0,1.0);
        gl_FragColor=vec4(ink,0.76*coverage.x*coverage.y*energy);
      }`)
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
    gl.useProgram(program)
    const attr=gl.getAttribLocation(program,'position'),rot=gl.getUniformLocation(program,'rot')
    const nocturne=gl.getUniformLocation(program,'nocturne'),radius=gl.getUniformLocation(program,'radius'),ink=gl.getUniformLocation(program,'ink')
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,land,gl.STATIC_DRAW)
    gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0)
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    layer.addEventListener('webglcontextlost',()=>{drawDots=null;paint()})
    return (sz,r,a,b,u,v)=>{
     if(layer.width!==sz){layer.width=layer.height=sz;gl.viewport(0,0,sz,sz);gl.uniform1f(radius,r)}
     gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform4f(rot,a,b,u,v)
     gl.uniform1f(nocturne,night?1:0)
     if(night)gl.uniform3f(ink,.82,.87,1)
     else gl.uniform3f(ink,52/255,61/255,136/255)
     gl.drawArrays(gl.POINTS,0,land.length/3);ctx.drawImage(layer,0,0)
    }
   }catch{return null}
 }
 // Longitude and latitude lines share the exact rotation applied to the ink dots.
 const grid=[]
 function gridLine(meridian,angle){
   const xyz=[],extent=meridian?90:180
   for(let k=-extent;k<=extent;k+=2){
    const l=meridian?angle:k*rad,f=meridian?k*rad:angle
    xyz.push(cos(f)*sin(l),sin(f),cos(f)*cos(l))
   }
   grid.push(new Float32Array(xyz))
 }
 for(let i=-180;i<180;i+=20)gridLine(true,i*rad)
 for(let i=-80;i<90;i+=20)gridLine(false,i*rad)
 function drawGrid(c,r,a,b,u,v){
   ctx.lineWidth=Math.max(.85,r/360);ctx.strokeStyle=night?'rgba(191,212,255,.22)':'rgba(255,253,255,.66)';ctx.beginPath()
   for(const line of grid){
    let connected=false
    for(let k=0;k<line.length;k+=3){
     const h=line[k]*a+line[k+2]*b
     if(h*v+line[k+1]*u<.008){connected=false;continue}
     const x=c+r*(line[k]*b-line[k+2]*a),y=c+r*(h*u-line[k+1]*v)
     if(connected)ctx.lineTo(x,y);else ctx.moveTo(x,y)
     connected=true
    }
   }
   ctx.stroke()
 }
 function dots2D(c,r,a,b,u,v){
   ctx.fillStyle=night?'rgba(207,220,255,.79)':'rgba(52,61,136,.76)'
   const s=r*.008
   for(let k=0;k<land.length;k+=3){
    const h=land[k]*a+land[k+2]*b,z=h*v+land[k+1]*u;if(z<=.015)continue
    const x=(land[k]*b-land[k+2]*a)*r,y=(h*u-land[k+1]*v)*r
    const size=s*(.56+.53*z)*(night?sparks[k/3]:1)
    ctx.fillRect(c+x-size/2,c+y-size/2,size,size)
   }
 }
 function paint(){
   width=Math.max(1,root.offsetWidth)
   const sz=clamp(Math.round(width*Math.min(2.5,devicePixelRatio+.6)),400,2048)
   if(g.width!==sz)g.width=g.height=sz
   half=horizon();night=through()||document.body.classList.contains('midnight')
   const fraction=half?getComputedStyle(root).getPropertyValue('--globe-visible').trim():''
   limit=half?(parseFloat(fraction)/(fraction.endsWith('%')?100:1)||.55)-.012:1
   return draw()
 }
 function draw(){
   const sz=g.width,c=sz/2,r=c*.98,X=lon*rad,Y=lat*rad,a=sin(X),b=cos(X),u=sin(Y),v=cos(Y)
   ctx.clearRect(0,0,sz,sz)
   if(drawDots){
    try{drawDots(sz,r,a,b,u,v)}catch{drawDots=null;dots2D(c,r,a,b,u,v)}
   }else dots2D(c,r,a,b,u,v)
   drawGrid(c,r,a,b,u,v)
   const aim=half ? .32 : .5
   let best=Infinity,nearest=-1,fallback=sel,depth=-Infinity
   points.forEach((p,i)=>{
     const {b,cos:co,sin:si,x}=p
     const l=x-X,h=co*cos(l),z=h*v+si*u
     const nx=.5+.49*co*sin(l),ny=.5+.49*(h*u-si*v)
     p.nx=nx;p.ny=ny
     if(z>depth){depth=z;fallback=i}
     const hidden=z<.09||ny>limit
     if(b.hidden!==hidden)b.hidden=hidden
     if(p.active!==(sel===i)){
      p.active=sel===i;b.classList.toggle('active',p.active);b.style.zIndex=p.active?4:2
     }
     if(b.hidden)return
     const d=(nx-.5)**2+(ny-aim)**2
     if(d<best){best=d;nearest=i}
     if('translate' in b.style){
      if(!b.style.left)b.style.left=b.style.top='0px'
      b.style.translate=(nx*width).toFixed(2)+'px '+(ny*width).toFixed(2)+'px'
     }else{b.style.left=nx*100+'%';b.style.top=ny*100+'%'}
   })
   line()
   return nearest<0?fallback:nearest
 }
 function line(){
   const p=points[sel]
   // Keep the SVG measurable while hidden, including the first frame after a drag.
   leader.style.visibility='hidden'
   if(through()||!p||p.b.hidden||drag?.moved||rolling||radio.hidden)return
   const q=leader.getBoundingClientRect()
   if(!q.width||!q.height)return
   const f=radio.getBoundingClientRect(),s=root.getBoundingClientRect()
   const x=s.left-q.left+p.nx*s.width,y=s.top-q.top+p.ny*s.height
   const l=f.right-q.left-2,t=f.top+f.height*.34-q.top
   const cx=s.left+s.width/2,cy=s.top+s.height/2
   const dx=Math.max(f.left-cx,cx-f.right,0),dy=Math.max(f.top-cy,cy-f.bottom,0)
   if(!f.width||!s.width||f.right>=cx||x-l<24||Math.hypot(dx,dy)<s.width*.49)return
   const mid=l+(x-l)*.68
   path.setAttribute('d','M'+l+' '+t+'L'+mid+' '+t+'L'+(x-8)+' '+y)
   dot.setAttribute('cx',l);dot.setAttribute('cy',t)
   leader.style.visibility='visible'
 }
 function halt(){cancelAnimationFrame(raf);raf=0;turn=null;rolling=false}
 function release(){
   const d=drag;drag=null
   if(d?.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id)
 }
 function stop(){
   halt();release();ticks=0
   // Do not select a new city when the user switches to another view.
   line()
 }
 function step(dx,dy){
   const old=lat
   lon+=dx;lat=clamp(lat+dy,-75,75)
   ticks+=Math.hypot(dx,lat-old)
   if(ticks>=12){ticks%=12;window.ldTick?.('tick')}
 }
 function reframe(){
   halt();release()
   const c=cities[sel]
   lon=c.lon;lat=c.lat-(horizon()?lift:0)
   paint()
 }
 function focus(i,spin=false){
   if(!cities[i])return
   halt();release();sel=i;onPick(sel)
   const c=cities[i],cropped=horizon()
   rotateTo(c.lon+(cropped?0:12),cropped?c.lat-lift:c.lat*.74-8,spin?1190:680,spin)
 }
 function rotateTo(x,y,ms,spin=false){
   const dx=norm(x-lon)+(spin?360:0),dy=y-lat,L=lon,P=lat,begin=performance.now()
   ticks=0
   if(reduced.matches){lon=norm(x);lat=y;paint();return}
   const go=now=>{
    const t=clamp((now-begin)/ms,0,1),k=t*t*(3-2*t)
    if(spin)step(L+k*dx-lon,P+k*dy-lat)
    else{lon=L+k*dx;lat=P+k*dy}
    if(t<1)raf=requestAnimationFrame(go);else{raf=0;lon=norm(lon)}
    draw()
   };raf=requestAnimationFrame(go)
 }
 // Commit only once, after the user's last movement. Keep their chosen view
 // unless the nearest pin would end up clipped at the rim or horizon.
 function settle(){
   halt();lon=norm(lon)
   const next=draw()
   if(next!==sel){
    for(const i of [sel,next]){
     const p=points[i];p.active=i===next
     p.b.classList.toggle('active',p.active);p.b.style.zIndex=p.active?4:2
    }
    sel=next;onPick(sel)
   }
   const p=points[sel]
   if(p.b.hidden||p.nx<.04||p.nx>.96||p.ny<.04||p.ny>(half?Math.min(.52,limit-.025):.96)){
    const c=cities[sel]
    rotateTo(c.lon,c.lat-(half?lift:0),340)
   }else line()
 }
 function coast(d,at){
   halt()
   // Holding still at the end of a flick should brake it immediately.
   const stale=Math.max(0,at-d.last-18)
   let vx=d.vx,vy=d.vy
   const speed=Math.hypot(vx,vy),gain=Math.min(1,.64/(speed||1))*Math.exp(-stale/30)
   vx*=gain;vy*=gain
   if(reduced.matches||Math.hypot(vx,vy)<.024){settle();return}
   rolling=true;draw()
   let last=performance.now()
   const glide=now=>{
    // Integrate exponential drag in degrees per millisecond. The total
    // travel is independent of a 60 / 90 / 120 Hz screen's refresh rate.
    const dt=clamp(now-last,0,80),tau=210,decay=Math.exp(-dt/tau)
    last=now
    if(reduced.matches||document.hidden){settle();return}
    step(vx*tau*(1-decay),vy*tau*(1-decay))
    vx*=decay;vy*=decay
    if(Math.abs(lat)>=75&&vy*lat>0)vy=0
    if(Math.hypot(vx,vy)<.009){settle();return}
    draw();raf=requestAnimationFrame(glide)
   }
   raf=requestAnimationFrame(glide)
 }
 function wheel(e){
   if(drag||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return
   const ax=Math.abs(e.deltaX),ay=Math.abs(e.deltaY)
   if(!e.shiftKey&&ax<=ay)return
   const delta=e.shiftKey&&ay>ax?e.deltaY:e.deltaX
   if(!delta||!Number.isFinite(delta))return
   e.preventDefault();e.stopPropagation()
   const now=performance.now()
   if(!turn){
    halt();rolling=true;ticks=0;turn={debt:0,last:now,at:now}
   }
   const unit=e.deltaMode===1?16:e.deltaMode===2?width:1
   const dx=clamp(delta*unit*128/width,-42,42)
   if(dx*turn.debt<0)turn.debt=0
   turn.debt=clamp(turn.debt+dx,-76,76);turn.at=now
   if(reduced.matches){step(turn.debt,0);turn.debt=0;draw()}
   if(!raf)raf=requestAnimationFrame(scrollFrame)
 }
 function scrollFrame(now){
   if(!turn)return
   // A trackpad already supplies momentum. Absorb each delta only once.
   const dt=clamp(now-turn.last,0,80)
   turn.last=now
   if(turn.debt){
    const dx=reduced.matches||Math.abs(turn.debt)<.08 ? turn.debt : turn.debt*(1-Math.exp(-dt/49))
    turn.debt-=dx;step(dx,0);draw()
   }
   if(!turn.debt&&now-turn.at>=105){settle();return}
   raf=requestAnimationFrame(scrollFrame)
 }
 function closestPin(e){
   const s=root.getBoundingClientRect()
   let best=e.pointerType==='touch'?18:13,hit=-1
   points.forEach((p,i)=>{
     if(p.b.hidden)return
     const d=Math.hypot(e.clientX-s.left-p.nx*s.width,e.clientY-s.top-p.ny*s.height)
     if(d<=best){best=d;hit=i}
   })
   return hit
 }
 for(const item of [root,roller]){
  let blockClick=false
  item.addEventListener('wheel',wheel,{passive:false})
  item.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||drag)return
    blockClick=false
    const interrupted=!!raf
    halt();ticks=0
    item.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,el:item,id:e.pointerId,moved:false,interrupted,lon,lat,
      vx:0,vy:0,last:e.timeStamp??performance.now(),sampled:false,
      k:(item===root?126:245)/width,threshold:e.pointerType==='mouse'?4:8,hit:item===root?closestPin(e):-1}
  })
  const owns=e=>drag?.el===item&&drag.id===e.pointerId
  function move(e){
   if(!owns(e))return
   const d=drag,x=e.clientX-d.x,y=e.clientY-d.y
   if(!d.moved){
    if(Math.hypot(x,y)<d.threshold)return
    blockClick=true
    if(item===roller&&Math.abs(x)<d.threshold)return
    d.moved=true
   }
   const dx=-x*d.k,dy=item===root?y*d.k:0
   if(!dx&&!dy)return
   const now=e.timeStamp??performance.now(),dt=clamp(now-d.last,4,180)
   const alpha=d.sampled?1-Math.exp(-dt/33):1
   const before=lat
   step(dx,dy)
   d.vx+=alpha*(dx/dt-d.vx);d.vy+=alpha*((lat-before)/dt-d.vy)
   d.x=e.clientX;d.y=e.clientY;d.last=now;d.sampled=true
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})
  }
  function cancel(e){
   if(!owns(e))return
   const d=drag;blockClick=true;release()
   if(!d.moved&&!d.interrupted)return
   halt();lon=d.lon;lat=d.lat
   if(d.interrupted)reframe();else draw()
  }
  item.addEventListener('pointermove',move)
  item.addEventListener('pointerup',e=>{
   if(!owns(e))return
   move(e)
   const d=drag;release()
   if(!d.moved){
    if(item===root&&d.hit>=0){window.ldTick?.('tap');focus(d.hit)}
    else if(d.interrupted&&(item===root||blockClick))settle()
    return
   }
   coast(d,e.timeStamp??performance.now())
  })
  item.addEventListener('pointercancel',cancel)
  item.addEventListener('lostpointercapture',e=>{if(e.target===item)cancel(e)})
  item.addEventListener('click',e=>{
   if(e.detail!==0&&(blockClick||item===root)){e.stopPropagation();e.preventDefault()}
  },true)
 }
 root.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();root.focus({preventScroll:true});window.ldTick?.('tap')
   focus((sel+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+points.length)%points.length)
 }}
 new ResizeObserver(paint).observe(root)
 const sizes=new ResizeObserver(line),moves=new MutationObserver(line)
 for(const el of [left,radio]){
   sizes.observe(el);moves.observe(el,{attributes:true,attributeFilter:['style','class','hidden']})
   el.addEventListener('transitionend',line)
 }
 window.addEventListener('resize',line)
 if(horizon())reframe();else paint()
 return {focus,paint,reframe,stop}
}
