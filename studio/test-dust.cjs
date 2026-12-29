// Offline smoke test. No browser, private files or archive images are required.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const code = name => fs.readFileSync(path.join(__dirname,'../dist',name+'.js'),'utf8')
const T = Function('window',code('three.min')+'\nreturn window.LD_THREE')({})
const sample = Function(code('sample')+'\nreturn sampleSilverPlate')()
let now = 100
const field = Function('performance',code('silver')+'\nreturn createSilverDust')({now:()=>now})
const reduced = {matches:false}
const scene = new T.Scene(),dust = field(T,scene,reduced,()=>{})
const data = new Uint8ClampedArray(96*64*4).fill(166)
const plate = sample({width:96,height:64,data},{count:40000,trio:true})
function frame(form,source=plate){
 const param={plate:source,form,clock:0,x:180,y:120,width:320,span:320,depth:1,turn:.35,opacity:1}
 dust.pose(param,new T.PerspectiveCamera(),1.2,360,240,1,.017,true)
 const buf=new Float32Array(360*240)
 dust.raster(buf,360,240,1)
 assert(buf.every(Number.isFinite))
 assert(buf.some(n=>n>1))
 assert.equal(scene.children.length,1)
 return buf
}
const sky=frame(0),object=scene.children[0],face=frame(1)
assert.notDeepEqual(sky,face)
assert.equal(object.geometry.attributes.aRest.array,plate.positions)
dust.stir(180,120);now+=80
const changed=frame(1)
let near=0,far=0
for(let i=0;i<changed.length;i++)if(changed[i]!==face[i]){
 const r=Math.hypot(i%360-180,(i/360|0)-120)
 if(r<40)near++
 if(r>100)far++
}
assert(near>500&&far===0)
now+=1500
assert.deepEqual(frame(1),face)
assert.deepEqual(frame(0),sky)
assert.equal(object,scene.children[0])
reduced.matches=true
const still=frame(1)
dust.stir(197,139);now+=90
assert.deepEqual(frame(1),still)
frame(1,sample({width:96,height:64,data},{count:16000}))
assert.equal(scene.children[0].geometry.attributes.position.count,16000)
const track=Function(code('track')+'\nreturn makeFlightTrack')()(reduced,7)
for(const [px,pos] of [[500,1],[500,2],[2500,7],[500,7],[-3000,1],[-500,0]]){
 track.wheel(px)
 assert.equal(track.step(.016),pos)
}
console.log('One buffer across the flight, localized wake, return, replacement, reduced motion, seven stops OK')
