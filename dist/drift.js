'use strict'
// A thin layer of loose, nonfigurative silver dust in front of the glass.
// It never reads the photographs. The five small buffers follow the same
// projections as the knots in space.js and are reused across all six groups.
function makeDrift(stage,reduced){
 const fields=[]
 const cursor={x:0,y:0,when:-100}
 let time=0
 function brush(e){
  if(reduced.matches||!e.target.closest('.photograph'))return
  cursor.x=e.clientX;cursor.y=e.clientY;cursor.when=time
 }
 stage.addEventListener('pointermove',brush,{passive:true})
 stage.addEventListener('pointerdown',brush,{passive:true})
 function create(j){
  const canvas=document.createElement('canvas')
  canvas.className='looseDust';canvas.setAttribute('aria-hidden','true')
  let seed=887+173*j
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const points=Array.from({length:j?335:1830},(_,i)=>{
   const angle=rnd()*Math.PI*2, depth=rnd(),rim=i%4!==0
   const radius=rim?.49+.074*(rnd()+rnd()+rnd()-1.5)+Math.sin(angle*5)*.018:.46*Math.sqrt(rnd())
   return {angle,radius,depth,rim,v:rnd(),size:.49+depth*depth*1.08,ox:0,oy:0}
  })
  return {canvas,ctx:canvas.getContext('2d'),points,last:-1}
 }
 return function render(j,gate,r,x,y,scale,amount,t,local){
  time=t
  const state=fields[j]??=create(j)
  const {canvas,ctx,points}=state
  if(canvas.parentElement!==gate)gate.append(canvas)
  const dt=Math.min(.08,Math.max(.001,t-state.last))
  state.last=t
  const hidden=local||amount<.004||reduced.matches
  if(canvas.hidden!==hidden)canvas.hidden=hidden
  if(hidden||!ctx)return
  const w=r.w,h=r.h,ratio=Math.min(1.55,devicePixelRatio||1)
  const bw=Math.ceil(w*1.64*ratio),bh=Math.ceil(h*1.64*ratio)
  if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh}
  ctx.setTransform(ratio,0,0,ratio,bw*.5,bh*.5)
  ctx.clearRect(-w,-h,2*w,2*h)
  const cx=(cursor.x-x)/scale,cy=(cursor.y-y)/scale
  const energy=Math.max(0,1-(t-cursor.when)/.48)
  const reach=Math.min(90,w*.28),ease=1-Math.exp(-dt*16),back=Math.exp(-dt*5.8)
  const loose=1-amount,breath=.008*Math.sin(t*.89+j*.7)
  ctx.fillStyle='#e1ebff'
  for(const p of points){
   const a=p.angle+t*(p.depth-.5)*.038+loose*(1.34+p.depth*.88)
   const pulse=.5+.5*Math.sin(t*(1.2+p.v)+p.angle*23)
   const rad=p.radius+breath+pulse*.008+loose*(p.v-.41)*.29
   const u=w*rad*Math.cos(a),v=h*rad*Math.sin(a)
   const dx=u-cx,dy=v-cy,dist2=dx*dx+dy*dy
   if(energy&&dist2<reach*reach){
    const push=energy*(1-dist2/(reach*reach))**2*(.28+.9*p.depth)
    p.ox+=((dx-.51*dy)*push-p.ox)*ease
    p.oy+=((dy+.51*dx)*push-p.oy)*ease
   }else{p.ox*=back;p.oy*=back}
   const stir=Math.min(1,(Math.abs(p.ox)+Math.abs(p.oy))*.056)
   const intensity=(p.rim?.39:.064)+loose*.79+stir*.67
   const size=p.size*(.84+.43*loose+.42*stir)
   ctx.globalAlpha=Math.min(1,intensity*(.28+.72*pulse)*(.4+p.depth*.63))
   ctx.fillRect(u+p.ox,v+p.oy,size,size)
  }
 }
}
