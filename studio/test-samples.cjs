// node studio/test-samples.cjs · no DOM, network or image assets needed.
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const file = process.argv[2] || [path.join(__dirname, 'sample.js'), path.join(__dirname, '../dist/sample.js')].find(fs.existsSync)
const sample = Function(fs.readFileSync(file, 'utf8') + '\nreturn sampleSilverPlate')()
const near = (a,b,e=1e-6) => assert.ok(Math.abs(a-b)<e, [a,b].join(' vs '))
function plate(width,height) {
 const data=new Uint8ClampedArray(width*height*4)
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(x+y*width)*4
  data[i]=x%256
  data[i+1]=y%256
  data[i+2]=55
  data[i+3]=255
 }
 return {width,height,data}
}
const img=plate(240,160)
const opts={count:10001,trio:true}
const a=sample(img,opts)
assert.deepEqual(a,sample(img,opts))
assert.equal(a.count,10001)
assert.equal(a.aspect,1.5)
for(const buffer of [a.positions,a.tones]){
 assert.ok(buffer instanceof Float32Array)
 assert.equal(buffer.length,3*a.count)
}
let center=0,side=0,corner=0
const bins=new Uint32Array(12*8)
for(let i=0;i<3*a.count;i+=3){
 const u=.5+a.positions[i],v=.5-a.positions[i+1]*a.aspect,z=a.positions[i+2]
 const r=Math.max(0,Math.min(239,u*img.width-.5)),g=Math.max(0,Math.min(159,v*img.height-.5))
 assert.ok(u>=0&&u<=1&&v>=0&&v<=1&&Math.abs(z)<=.100001)
 near(a.tones[i],(.2126*r+.7152*g+.0722*55)/255)
 near(a.tones[i+2],.5+.5*(r-55)/255)
 const opacity=a.tones[i+1]
 assert.ok(opacity>=0&&opacity<=1)
 if(Math.hypot(u-.51,v-.50)<.05){assert.ok(z>.062&&opacity>.998);center++}
 if(Math.hypot(u-.25,v-.35)<.05){assert.ok(z>-.01&&z<.046&&opacity>.95);side++}
 if(u<.12&&v<.12){assert.ok(z<-.05&&opacity<.01);corner++}
 if(i<3*.35*a.count) bins[Math.floor(u*12)+12*Math.floor(v*8)]++
}
assert.ok(center&&side&&corner)
assert.ok(Math.min(...bins)>27&&Math.max(...bins)<46)
for(const [w,h] of [[1,1],[1,53],[13,1],[46,153]]){
 const p=plate(w,h)
 p.data.fill(255)
 const b=sample(p,{count:503})
 for(let i=0;i<b.count*3;i+=3){
  near(b.tones[i],1)
  near(b.tones[i+2],.5)
  assert.ok(Number.isFinite(b.positions[i+2]))
 }
 p.data.fill(0)
 assert.ok(sample(p,{count:503}).tones.every((t,i)=>t===(i%3===2?.5:0)))
}
const transparent={width:2,height:1,data:Uint8ClampedArray.of(255,0,0,0,0,0,255,255)}
const blue=sample(transparent,{count:513})
for(let i=0;i<513*3;i+=3){
 if(blue.tones[i+1]===0)continue
 near(blue.tones[i],.0722)
 near(blue.tones[i+2],0)
}
assert.throws(()=>sample({width:20,height:20,data:[]}),RangeError)
assert.throws(()=>sample(img,{count:-1}),RangeError)
assert.equal(sample(img,{count:0}).positions.length,0)
console.log('Silver plate passed · luma, relief, aspect, progressive coverage, alpha, deterministic sampling')
