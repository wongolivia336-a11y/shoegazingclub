'use strict'
// Only the fictional study and files explicitly chosen by the visitor enter this module.
// The archive's portraits, URLs, names and music stay out of the sampler.
function makeSilverLab({ask,space,stage,track,who,active,updateInfo}){
 const hud=$('#silverLab'),picker=$('#choosePlate'),label=$('#plateLabel')
 const mine=new Map()
 let sample=null,owner='',intent=0
 const bandButton=id=>'<button data-a="personalPlate" data-j="'+id+'" class="credits">'+(mine.has(id)?'换合照':'导入合照')+'</button>'+(mine.has(id)?'<button data-a="forgetPlate" data-j="'+id+'" class="credits">还原</button>':'')
 function job(pixels,options){
  if(!window.Worker)return Promise.resolve(sampleSilverPlate(pixels,options))
  return new Promise(resolve=>{
   let worker
   function fallback(){worker?.terminate();resolve(sampleSilverPlate(pixels,options))}
   try{
    worker=new Worker('plate-worker.js')
    worker.onmessage=e=>{worker.terminate();resolve(e.data)}
    worker.onerror=e=>{e.preventDefault();fallback()}
    worker.postMessage({pixels,options})
   }catch{fallback()}
  })
 }
 async function decode(src,trio=false){
  const img=new Image()
  img.src=src
  await img.decode()
  const w=img.naturalWidth,h=img.naturalHeight
  if(w<8||h<8||w/h>8||h/w>8)throw new Error('invalid size')
  const scale=Math.min(1,720/Math.max(w,h)),c=document.createElement('canvas')
  c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale))
  const g=c.getContext('2d',{willReadFrequently:true})
  g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height)
  const pixels=g.getImageData(0,0,c.width,c.height)
  return job(pixels,{count:trio?172800:134400,trio})
 }
 function status(){
  const local=mine.has('study')
  label.textContent=local?'本地合照':sample?'虚构乐队':'正在采样'
  $('#resetStudy').hidden=!local
  $('#labName').textContent=local?'Your photograph':'Afterimage'
  ask()
 }
 decode('afterimage.png',true).then(plate=>{sample=plate;status()}).catch(()=>{
  label.textContent='示例未载入，可导入本地照片';ask()
 })
 function choose(id){
  owner=id;picker.value='';picker.click()
 }
 async function load(file,id){
  if(!file)return
  if(!/^image\/(jpeg|png|webp|avif)$/i.test(file.type)||file.size>24*1024*1024){
   toast('请选用不超过 24 MB 的 JPG、PNG、WebP 或 AVIF 照片');return
  }
  const token=++intent,url=URL.createObjectURL(file)
  picker.value=''
  try{
   const plate=await decode(url)
   if(token!==intent)return
   mine.set(id,plate)
   if(id==='study')status()
   else if(who()===id)updateInfo()
   if(active()&&(id==='study'?track.position<1.48:who()===id&&track.position>=1.48))track.jump(id==='study'?1:Math.round(track.position))
   ask();toast('点云已生成，仅在当前页面保留。')
  }catch{toast('无法读取这张合照，请尝试其他照片。')}
  finally{URL.revokeObjectURL(url)}
 }
 function forget(id){
  ++intent;mine.delete(id)
  if(id==='study')status()
  else if(id===who())updateInfo()
  ask()
 }
 picker.onchange=()=>load(picker.files[0],owner)
 Object.assign(actions,{
  personalPlate:choose,forgetPlate:forget,study:()=>{track.jump(1);ask()}
 })
 const handle=e=>{
  if(!active()||e.target.closest('button:not(.photograph),.window,dialog,input'))return
  space.stir(e.clientX,e.clientY)
 }
 stage.addEventListener('pointermove',handle,{passive:true})
 stage.addEventListener('pointerdown',handle,{passive:true})
 stage.addEventListener('pointerleave',space.relax,{passive:true})
 stage.addEventListener('pointercancel',space.relax,{passive:true})
 stage.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')space.relax()})
 const smooth=(a,b,x)=>{const d=Math.min(1,Math.max(0,(x-a)/(b-a)));return d*d*(3-2*d)}
 let inLab
 function show(r,index,clock,slot,items){
  const study=r<1.48
  if(study!==inLab){
   inLab=study
   $('#roomName').hidden=!study
   $('#bearings').hidden=study
   $('#outLabel').setAttribute('aria-label',study?'返回银河':index===0?'返回暗房':'上一星团')
  }
  const form=smooth(.09,.91,r)*smooth(1.49,1.115,r)
  const opacity=(.113+.887*smooth(.045,.41,r))*smooth(1.485,1.25,r)
  const letters=smooth(.38,.82,r)*smooth(1.37,1.15,r)
  hud.style.opacity=letters
  hud.inert=letters<.4
  if(study){
   const plate=mine.get('study')||sample
   if(!plate)return
   const a=plate.aspect,w=innerWidth,h=innerHeight
   const width=Math.min(w*(w<=760?1.083:.91),h*.615*a,1460)
   return {plate,opacity,form,span:width,width:width*(.79+.21*smooth(.1,.98,r)+.57*smooth(1.08,1.51,r)+.42*smooth(.49,0,r)),
    x:w*(.5+.105*smooth(1.04,1.46,r)),y:h*((w<=760?.439:.437)+.038*(1-form)),
    depth:1+.78*(1-form)-.69*smooth(1.05,1.52,r),turn:-.47+1.49*smooth(.02,.56,r)+clock*.024,clock}
  }
  const plate=mine.get(who()),target=items[index].spots[0],d=items[index].d
  if(!plate||target.scale<=0||Math.abs(d)>.51)return
  const rect=slot[index][0],scale=target.scale
  const amount=smooth(.53,.057,d>0?d:-d*1.53)
  return {plate,opacity:smooth(.51,.30,d>0?d:-d*1.53),form:amount,
   width:scale*Math.min(rect.w*1.17,rect.h*plate.aspect*1.24),
   x:target.x,y:target.y,depth:1/scale,turn:clock*.024+1-amount,clock}
 }
 return {show,bandButton,has:id=>mine.has(id)}
}
