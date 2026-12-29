'use strict'
// Four Blender membranes, a moving field at three depths, and a distant dust lane.
// The WebGL pass draws directly into the page. No external runtime or CDN.
function makeNoctiluca(canvas, reduced, jump) {
 const lane=$('#stardust'), shadow=$('#occult'), print=$('#afterglow')
 const hero=$('#overture'), word=$('#wordmark'), bar=$('#freqBars')
 const cut=()=>reduced.matches
 const letters=[...word.textContent].map(c=>{
   const el=document.createElement('span')
   el.textContent=c===' '?'\u00a0':c
   return el
 })
 word.replaceChildren(...letters)
 let seed=35721
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const waveform=Array.from({length:43},(_,i)=>{
   const len=.9+random()*6.7*(.6+.4*Math.cos(i*.52))
   return 'M'+(i*3+1)+' '+(8-len)+'v'+(2*len)
 }).join('')
 bar.style.setProperty('--wave','url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" viewBox="0 0 129 16"><path stroke="white" stroke-width="1.5" d="'+waveform+'"/></svg>')+'")')
 const beacons=[3,6,8,9].map(index=>{
   const r=window.LD_RECORDS[index], el=document.createElement('button')
   el.dataset.a='starGo';el.dataset.j=index;el.className='signal'
   el.innerHTML='<i></i><b>'+esc(r.artist)+'</b><small>'+r.year+'</small>'
   el.title=r.record+' · '+r.city;$('#signals').append(el)
   return el
 })
 const vert=`
 precision highp float;
 attribute vec4 point;
 uniform vec2 dims, turn, drift;
 uniform float radius, phase, size, density, pulse, flight, epoch, field, gust;
 varying mediump vec3 tint;
 varying mediump float glare;
 mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 void main(){
   float a=fract(dot(point.xyz,vec3(136.21,327.32,361.6)));
   float b=fract(249.734*a);
   float c=fract(19.932*b);
   float wave=sin(phase*(1.2+b*1.5)+41.0*a);
   vec2 q;
   float gain;
   float px;
   glare=0.0;
   if(field<.5){
     vec3 p=point.xyz;
     float h=dot(p,vec3(-.64,.84,.53));
     float ribbon=sin(7.0*h+phase*.83+1.6*cos(p.y*5.0-phase*.33));
     float ripple=sin(p.z*5.5+phase*.76+sin(p.x*5.2-phase*.7)*1.77);
     p*=1.0+.023*ribbon+.014*ripple+pulse*(.017+.021*ripple)+gust*(.016*ribbon+.034*(a-.5));
     p.xz=spin(turn.x+.09*ripple+.04*sin(phase*.68+p.y*4.2))*p.xz;
     p.yz=spin(turn.y+.057*ribbon)*p.yz;
     p.xy=spin(turn.x*.16+gust*.11*h)*p.xy;
     float fresnel=1.0-min(1.0,abs(normalize(p).z-.07));
     float limb=.04+.96*fresnel*fresnel;
     float light=.76+.44*sin(1.95*atan(p.y,p.x)+.45+phase*.26);
     float bloom=pow(b,10.0);
     // Fly through the opening with each depth plane moving at its own speed.
     float z=1.0/max(.085,1.0-.88*flight-(.085+.32*flight)*p.z);
     q=p.xy*radius*z + drift*(.25+p.z*.32);
     px=mix(2.0,4.25,b*b)+1.1*bloom+flight*3.5;
     gain=point.w*limb*light*(.80+.21*wave+.35*bloom)*density;
     gain*=1.0+.55*pulse+.38*gust;
     gain*=1.0-smoothstep(.54,.99,flight);
     if(a>.988){glare=1.0;px*=2.5;gain*=.57;}
   }else{
     float dep=point.z;
     float advance=flight+epoch*.06;
     float angle=advance*(.18+.1*dep)+phase*.004;
     vec2 v=point.xy;
     v=spin(angle)*v;
     v*=1.0+.08*sin(phase*.1+c*1.7)*dep + advance*(.08+dep*.45);
     q=v*max(dims.x,dims.y)+drift*(.2+dep*2.35);
     float mask=smoothstep(.44,1.18,length(q)/radius);
     gain=point.w*(.58+.42*wave)*(.27+.73*mix(mask,1.,flight));
     px=1.45+dep*dep*3.45+5.*max(0.,sin(flight*3.14159))*dep;
     if(c>.93){glare=1.0;px*=2.75;gain*=.6;}
   }
   tint=mix(vec3(.61,.69,1.),vec3(1.,.97,.97),c)*gain;
   gl_Position=vec4(q*2.0/dims,0.,1.);
   gl_PointSize=max(1.0,px*size);
 }`
 const frag=`
 precision mediump float;
 varying mediump vec3 tint;
 varying mediump float glare;
 void main(){
   vec2 st=gl_PointCoord-.5;
   float d=dot(st,st);
   float falloff=mix(exp(-21.*d),exp(-107.*d)+.17*exp(-18.*d),glare);
   gl_FragColor=vec4(tint*falloff,1.);
 }`
 let exposure,pixels,brightness,gl,prog,loc,membrane,mist,cpu,ready=false,requesting=false,programLost=false
 const dust=new Float32Array(4*21500)
 for(let j=0;j<dust.length;j+=4){
   const z=random()**3
   dust[j]=(random()-.5)*1.65;dust[j+1]=(random()-.5)*1.65
   dust[j+2]=z;dust[j+3]=(.029+random()**5*.68)*(.83+z*.62)
 }
 function compile(type,src){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,src);gl.compileShader(shader)
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader))
   gl.attachShader(prog,shader);gl.deleteShader(shader)
 }
 function mesh(arr){
   const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo)
   gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW)
   return vbo
 }
 function fallback(){
   gl=null
   if(!cpu){
     const newCanvas=document.createElement('canvas')
     newCanvas.id=canvas.id;canvas.replaceWith(newCanvas);canvas=newCanvas
     cpu=canvas.getContext('2d',{alpha:false})
   }
   resize()
 }
 function init(){
   try{
     gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'})
     if(!gl){fallback();return}
     prog=gl.createProgram()
     compile(gl.VERTEX_SHADER,vert);compile(gl.FRAGMENT_SHADER,frag)
     gl.bindAttribLocation(prog,0,'point');gl.linkProgram(prog)
     if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog))
     gl.useProgram(prog);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
     gl.enableVertexAttribArray(0)
     loc={}
     for(const k of 'dims turn drift radius phase size density pulse flight epoch field gust'.split(' '))loc[k]=gl.getUniformLocation(prog,k)
     mist=mesh(dust);if(points)membrane=mesh(points)
     resize()
   }catch(err){console.warn('Starlight compatibility renderer',err);fallback()}
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();programLost=true;print.style.opacity='';canvas.style.visibility='hidden'})
 canvas.addEventListener('webglcontextrestored',()=>{programLost=false;init();canvas.style.visibility='';ask()})
 let points=null,count=0
 async function load(){
   if(requesting||points)return
   requesting=true
   try{
     const response=await fetch('shell.bin')
     if(!response.ok)throw new Error('No membrane')
     const raw=new Int16Array(await response.arrayBuffer())
     if(!raw.length||raw.length%4)throw new Error('Incomplete membrane')
     points=Float32Array.from(raw,v=>v/16384);count=points.length/4
     if(gl&&!programLost)membrane=mesh(points)
     ask()
   }catch{requesting=false} // The matching exposure remains interactive even offline.
 }
 let W=0,H=0,R=0,dpr=1,quality=1
 let active=false,home=false,index=0,mx=0,my=0,dx=0,dy=0,yaw=0,pitch=0,rx=0,ry=0,vx=0,vy=0
 let frame=0,last=0,flight=0,epoch=0,time=0,fade=0,busy=0,drag=null,impact=0,slow=0
 function resize(){
   W=canvas.clientWidth;H=canvas.clientHeight
   if(!W||!H)return
   R=print.offsetWidth/2.745||.28*H
   dpr=Math.min(cpu?1:1.75,devicePixelRatio||1,Math.sqrt(3.3e6/(W*H)))
   const w=Math.round(W*dpr),h=Math.round(H*dpr)
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   if(gl)gl.viewport(0,0,w,h)
   if(cpu&&(!exposure||exposure.width!==w||exposure.height!==h)){
     exposure=cpu.createImageData(w,h)
     pixels=new Uint32Array(exposure.data.buffer)
     brightness=new Float32Array(w*h)
   }
   ask()
 }
 function draw(){
   const sample=Math.min(count,Math.round(quality*Math.max(48000,R*R*3.9)))
   const size=Math.min(1.5,Math.max(.61,R/300))
   const lift=(R/265)**2/size**2
   gl.clear(gl.COLOR_BUFFER_BIT)
   gl.uniform2f(loc.dims,W,H)
   gl.uniform2f(loc.turn,rx+time*.047,ry-time*.012)
   gl.uniform2f(loc.drift,dx*R*.081,-dy*R*.081)
   gl.uniform1f(loc.radius,R)
   gl.uniform1f(loc.phase,time)
   gl.uniform1f(loc.pulse,pulse)
   gl.uniform1f(loc.flight,flight)
   gl.uniform1f(loc.gust,impact)
   gl.uniform1f(loc.epoch,epoch)
   gl.uniform1f(loc.size,dpr)
   gl.uniform1f(loc.field,1)
   gl.bindBuffer(gl.ARRAY_BUFFER,mist)
   gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)
   gl.drawArrays(gl.POINTS,0,Math.min(dust.length/4,Math.round(W*H*.017)))
   if(sample&&flight<1&&membrane){
     gl.uniform1f(loc.size,dpr*size)
     gl.uniform1f(loc.field,0)
     gl.uniform1f(loc.density,.65*lift*175000/sample)
     gl.bindBuffer(gl.ARRAY_BUFFER,membrane)
     gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)
     gl.drawArrays(gl.POINTS,0,sample)
   }
 }
 // Software fallback uses the same XYZ positions, not a screen-space rotation.
 function renderCPU(){
   if(!cpu||!exposure)return
   const w=canvas.width,h=canvas.height,rad=R*dpr
   cpu.globalAlpha=1
   const a=rx+time*.047,b=ry-time*.012,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
   let n=0
   if(flight<1&&points){
     n=Math.min(count,Math.round(Math.min(117000,rad*rad*1.74)*Math.max(.52,quality)))
     const lum=315*(1-flight)*Math.min(2.15,Math.pow(rad/262,2)*(115000/n))*(1+pulse*.55)
     pixels.fill(0xff000000);brightness.fill(0)
     for(let i=0;i<n*4;i+=4){
       const x=points[i],y=points[i+1],z=points[i+2],z0=x*sa+z*ca,z1=y*sb+z0*cb
       const sf=rad*(1+.025*Math.sin(6*y+time+x*3)+pulse*.03)/Math.max(.12,1-flight*.88-(.085+.32*flight)*z1)
       const fx=w*.5+(x*ca-z*sa)*sf+dx*R*(.02+.03*z1)
       const fy=h*.5-(y*cb-z0*sb)*sf+dy*R*(.02+.03*z1)
       const sx=fx|0,sy=fy|0
       if(fx<0||fy<0||sx>=w-1||sy>=h-1)continue
       const edge=1-Math.abs(z1-.085)
       const l=lum*(.038+edge*edge)*(.93+.41*Math.sin(y*5.+time*.26+x))*points[i+3]
       const idx=sx+sy*w,u=fx-sx,v=fy-sy
       brightness[idx]+=l*(1-u)*(1-v);brightness[idx+1]+=l*u*(1-v)
       brightness[idx+w]+=l*(1-u)*v;brightness[idx+w+1]+=l*u*v
     }
     const half=Math.min(Math.max(w,h),Math.ceil(rad*1.41/Math.max(.01,1-flight*1.21)))
     const yEnd=Math.min(h,(h>>1)+half),xEnd=Math.min(w,(w>>1)+half)
     for(let j=Math.max(0,(h>>1)-half);j<yEnd;j++){
       for(let k=Math.max(0,(w>>1)-half)+j*w,end=xEnd+j*w;k<end;k++){
         const lit=brightness[k]
         if(lit<.7)continue
         const c=Math.min(255,lit), blue=Math.min(255,lit*1.16)
         pixels[k]=0xff000000|(blue<<16)|((c*.9)<<8)|(c*.82)
       }
     }
     cpu.putImageData(exposure,0,0)
   }else{cpu.fillStyle='#000';cpu.fillRect(0,0,w,h)}
   cpu.fillStyle='#d5e1ff'
   for(let i=0;i<8200;i+=4){
     const z=dust[i+2],step=Math.max(w,h)*(1+z*.51*flight)
     cpu.globalAlpha=dust[i+3]*(.5+.45*Math.sin(i*13+time*1.4))
     const px=dust[i]*step+dx*28*z+Math.sin(time*.13+i)*z*12,py=dust[i+1]*step+dy*28*z
     cpu.fillRect(w*.5+px,h*.5+py,1+z,1+z)
   }
   cpu.globalAlpha=1
 }
 // Tap the local transport only after a user gesture. The media source is kept
 // connected to its destination even if the spectrum analyser becomes unavailable.
 let ac,source,analyser,spectrum,pulse=0
 function unlock(){
   if(cut()&&!ac)return
   try{
     if(!ac){
       const C=window.AudioContext||window.webkitAudioContext
       if(!C)return
       ac=new C();analyser=ac.createAnalyser();analyser.fftSize=256
       spectrum=new Uint8Array(analyser.frequencyBinCount)
     }
     const attach=()=>{
       if(source||ac.state!=='running')return
       source=ac.createMediaElementSource(audio)
       source.connect(ac.destination);source.connect(analyser)
     }
     if(ac.state==='suspended')ac.resume().then(attach).catch(()=>{})
     else attach()
   }catch{analyser=null}
 }
 document.addEventListener('click',e=>{
   if(e.target.closest('[data-a="play"],[data-a="selectTrack"],[data-a="add"],[data-a="start"],[data-a="pickListen"]')||!audio.paused)unlock()
 })
 document.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.target.matches('input,textarea'))unlock()})
 audio.addEventListener("playing",unlock)
 function listen(){
   let bass=0
   if(!cut()&&analyser&&spectrum&&!audio.paused){
     analyser.getByteFrequencyData(spectrum)
     bass=Math.max(0,Math.min(1,((spectrum[1]+spectrum[2]+spectrum[3])/765-.2)*1.43))
   }
   pulse+=(bass-pulse)*.21
 }
 function ask(){
   if(!frame&&active&&!document.hidden&&!programLost&&$('#quiet').hidden)frame=requestAnimationFrame(tick)
 }
 function tick(t){
   frame=0
   if(!active||document.hidden||programLost||!$('#quiet').hidden)return
   const dt=last?Math.min(100,t-last):17
   if(cpu&&last&&dt<32&&!cut()){ask();return}
   last=t
   if(dt>40)slow++;else slow=Math.max(0,slow-1)
   if(slow>10&&quality>.4){quality*=.72;slow=0}
   const ease=cut()?1:1-Math.exp(-dt/128)
   const f=cut()?1:1-Math.exp(-dt/90)
   if(!cut())time+=dt*.001
   if(!drag&&!cut()){
     yaw+=vx*dt;pitch+=vy*dt;vx*=Math.exp(-dt/385);vy*=Math.exp(-dt/385)
   }
   dx+=(mx-dx)*ease;dy+=(my-dy)*ease
   rx+=(yaw-dx*.19-rx)*f;ry+=(pitch+dy*.17-ry)*f
   epoch+=(index-epoch)*ease
   impact=Math.max(busy,impact*Math.exp(-dt/310))
   busy*=Math.exp(-dt/55)
   flight+=(Number(!home)-flight)*(cut()?1:1-Math.exp(-dt/290))
   if(flight>.998&&!home)flight=1
   if(flight<.002&&home)flight=0
   if(points)fade=Math.min(1,fade+(cut()?1:dt/430))
   listen()
   if(gl)draw();else renderCPU()
   const scale=1+flight*.45, scroll=epoch*.43
   lane.style.transform='translate3d('+(-dx*1.5-scroll)+'%,'+(-dy*1.1+scroll*.31)+'%,0) scale('+scale+')'
   const zoom=1/(1-flight*.83)
   shadow.style.transform='scale('+zoom+')'
   shadow.style.opacity=1-flight
   print.style.opacity=(1-flight)*(1-fade*(gl?.91:.78))
   print.style.transform='scale('+zoom+') rotate('+(yaw*.17)+'rad)'
   if(home){
     const split=impact*(W<600?.25:.5)+flight*1.14
     letters.forEach((el,i)=>{
       const u=i-6
       el.style.transform='translate3d('+(u*split*.47)+'em,'+(Math.sin(i*7.46)*split*.38)+'em,0)'
     })
     beacons.forEach((el,i)=>{
       const offX=Math.round(((i+1)*dx*-4+Math.sin(time*.25+i)*4)*dpr)/dpr
       const offY=Math.round((Math.cos(i+time*.29)*5-dy*(4+i*3))*dpr)/dpr
       el.style.transform='translate3d('+offX+'px,'+offY+'px,0)'
     })
   }
   if(!cut())ask()
 }
 function show(on,isHome,at){
   if(on&&!active){flight=Number(!isHome);last=0}
   active=on;home=isHome;index=at-3
   if(!active){
     cancelAnimationFrame(frame);frame=0;last=0;drag=null;vx=vy=0;return
   }
   if(!ready){ready=true;flight=Number(!home);init()}
   if(home)load()
   if(!home){drag=null;vx=vy=0}
   resize();ask()
 }
 function parallax(e){
   if(!active||cut()||e.pointerType!=='mouse'||drag)return
   mx=e.clientX/W*2-1;my=e.clientY/H*2-1;ask()
 }
 document.addEventListener('pointermove',parallax,{passive:true})
 hero.addEventListener('pointerdown',e=>{
   if(e.button!==0||drag||!e.isPrimary||e.target.closest('.signal,#journey'))return

   drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,t:e.timeStamp}
   vx=vy=0;e.target.setPointerCapture(e.pointerId)
 })
 hero.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const d=drag,deltaX=e.clientX-d.x,deltaY=e.clientY-d.y,elapsed=Math.max(8,e.timeStamp-d.t)
   const a=-deltaX/R*1.8,b=-deltaY/R*1.8
   yaw+=a;pitch+=b;vx=limit(a/elapsed,-.006,.006);vy=limit(b/elapsed,-.006,.006)
   if(!cut())busy=Math.min(1,Math.hypot(vx,vy)*175)
   if(Math.floor(d.travel||0)!==Math.floor((d.travel||0)+Math.hypot(a,b)*1.4))tactile.strike('tick')
   d.travel=(d.travel||0)+Math.hypot(a,b)*1.4
   d.x=e.clientX;d.y=e.clientY;d.t=e.timeStamp;ask()
 })
 let suppressUntil=0
 function up(e){
   if(!drag||drag.id!==e.pointerId)return
   const d=drag;drag=null
   if(e.timeStamp-d.t>95)vx=vy=0
   const x=d.ox-e.clientX,y=d.oy-e.clientY
   if(Math.hypot(x,y)>8)suppressUntil=performance.now()+260
   if(e.type==='pointerup'&&e.pointerType!=='mouse'&&y>62&&y>Math.abs(x)*1.4)jump()
 }
 hero.onpointerup=hero.onpointercancel=hero.onlostpointercapture=up
 hero.addEventListener('click',e=>{if(e.detail&&performance.now()<suppressUntil){e.preventDefault();e.stopPropagation()}},true)
 word.addEventListener('pointerenter',()=>{if(!cut())impact=Math.max(impact,.21)})
 new ResizeObserver(resize).observe($('#cosmos'))
 document.addEventListener('visibilitychange',()=>{last=0;ask()})
 new MutationObserver(ask).observe($('#quiet'),{attributes:true,attributeFilter:['hidden']})
 reduced.addEventListener('change',()=>{if(cut()){mx=my=vx=vy=busy=impact=0}ask()})
 return {show,seek:i=>{index=i-3;ask()},cancel:()=>{drag=null;vx=vy=0}}
}
