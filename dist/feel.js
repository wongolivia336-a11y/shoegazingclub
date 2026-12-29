// A short, damped mechanical detent. Never samples or analyzes a song.
const tactile=(()=>{
 const supported=typeof navigator.vibrate==='function'
 let sound=true,buzz=true,ctx,noise,previous=0
 try{sound=localStorage.getItem('ld.click')!=='off';buzz=localStorage.getItem('ld.buzz')!=='off'}catch{}
 function set(k,v){
  if(k==='click')sound=v;else buzz=v
  try{localStorage.setItem('ld.'+k,v?'on':'off')}catch{}
 }
 function strike(type='tap'){
  const t=performance.now(),wheel=type==='tick',demo=type==='test'
  if(!demo&&t-previous<(wheel?46:26))return
  previous=t
  let request=false
  if(buzz&&supported)try{request=navigator.vibrate(demo?[18,40,28]:wheel?9:17)}catch{}
  if(sound)try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
    const count=Math.floor(ctx.sampleRate*.028)
    noise=ctx.createBuffer(1,count,ctx.sampleRate)
    let a=noise.getChannelData(0)
    for(let n=0;n<count;n++)a[n]=(Math.random()*2-1)*Math.exp(-n/(count*.156))
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   const strikeAt=(time,vol,hz)=>{
    const hit=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
    hit.buffer=noise;f.type='bandpass';f.frequency.value=hz;f.Q.value=1.1;g.gain.value=vol
    hit.connect(f).connect(g).connect(ctx.destination);hit.start(time)
   }
   strikeAt(ctx.currentTime,wheel?.13:.22,wheel?3200:1900)
   if(!wheel)strikeAt(ctx.currentTime+(demo?.063:.019),.13,1200)
  }catch{}
  return request
 }
 return {set,supported,get sound(){return sound},get buzz(){return buzz},strike}
})()
window.ldTick=tactile.strike
