'use strict'
// Only a file explicitly selected on the current band can enter the sampler.
function makeLocalPlates({ask,space,stage,who,active,updateInfo}){
 const picker=$('#choosePlate'),mine=new Map(),pending=new Map()
 let owner=''
 const bandButton=id=>'<button data-a="personalPlate" data-j="'+id+'" class="credits">'+(mine.has(id)?'换合照':'导入合照')+'</button>'+(mine.has(id)?'<button data-a="forgetPlate" data-j="'+id+'" class="credits">还原</button>':'')
 async function sample(pixels){
  const options={count:134400}
  if(!window.Worker)return sampleSilverPlate(pixels,options)
  let worker
  try{
   worker=new Worker('plate-worker.js')
   return await new Promise((resolve,reject)=>{
    worker.onmessage=e=>resolve(e.data)
    worker.onerror=e=>{e.preventDefault();reject(e)}
    worker.onmessageerror=reject
    worker.postMessage({pixels,options})
   })
  }catch{
   return sampleSilverPlate(pixels,options)
  }finally{worker?.terminate()}
 }
 async function decode(file){
  const url=URL.createObjectURL(file)
  try{
   const img=new Image()
   img.src=url
   await img.decode()
   const w=img.naturalWidth,h=img.naturalHeight
   if(w<8||h<8||w/h>8||h/w>8)throw new Error('invalid size')
   const scale=Math.min(1,720/Math.max(w,h)),c=document.createElement('canvas')
   c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale))
   const g=c.getContext('2d',{willReadFrequently:true})
   g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height)
   return g.getImageData(0,0,c.width,c.height)
  }finally{URL.revokeObjectURL(url)}
 }
 function choose(id){
  if(!active()||!id||id!==who())return
  if(modal.open)closeBox()
  owner=id;picker.value='';picker.click()
 }
 async function load(file,id){
  if(!file||!id)return
  if(!/^image\/(jpeg|png|webp|avif)$/i.test(file.type)||file.size>24*1024*1024){
   toast('请选用不超过 24 MB 的 JPG、PNG、WebP 或 AVIF 照片');return
  }
  // A late result never replaces a newer choice or changes the flight path.
  const token=Symbol()
  pending.set(id,token)
  try{
   const pixels=await decode(file)
   if(pending.get(id)!==token)return
   const plate=await sample(pixels)
   if(pending.get(id)!==token)return
   mine.set(id,plate)
   if(who()===id)updateInfo()
   ask();toast('合照已转成星尘，仅在当前页面保留。')
  }catch{
   if(pending.get(id)===token)toast('无法读取这张合照，请尝试其他照片。')
  }finally{if(pending.get(id)===token)pending.delete(id)}
 }
 function forget(id){
  if(modal.open)closeBox()
  pending.delete(id);mine.delete(id)
  if(id===who())updateInfo()
  ask()
 }
 picker.onchange=()=>{
  const file=picker.files[0],id=owner
  picker.value='';owner=''
  return load(file,id)
 }
 Object.assign(actions,{personalPlate:choose,forgetPlate:forget})
 const handle=e=>{
  if(!active()||!mine.has(who())||e.target.closest('button:not(.photograph),.window,dialog,input'))return
  space.stir(e.clientX,e.clientY)
 }
 stage.addEventListener('pointermove',handle,{passive:true})
 stage.addEventListener('pointerdown',handle,{passive:true})
 stage.addEventListener('pointerleave',space.relax,{passive:true})
 stage.addEventListener('pointercancel',space.relax,{passive:true})
 stage.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')space.relax()})
 const smooth=(a,b,x)=>{const d=Math.min(1,Math.max(0,(x-a)/(b-a)));return d*d*(3-2*d)}
 function show(r,index,clock,slot,items){
  const plate=mine.get(who()),d=index+1-r
  if(!plate||Math.abs(d)>=.5)return
  const target=items[index].spots[0],scale=target.scale
  if(scale<=0)return
  const rect=slot[index][0],distance=d>0?d:-d*1.53
  const form=smooth(.45,.057,distance)
  return {plate,opacity:smooth(.5,.30,distance),form,span:rect.w,
   width:scale*Math.min(rect.w*1.17,rect.h*plate.aspect*1.24),
   x:target.x,y:target.y,depth:1/scale,turn:clock*.024+1-form,clock}
 }
 return {show,bandButton,has:id=>mine.has(id)}
}
