// DOM integration only. No browser, YouTube requests, audio, or remote guests.
import { JSDOM,VirtualConsole } from 'jsdom'
import { readFileSync } from 'node:fs'
import { runInContext } from 'node:vm'
import assert from 'node:assert/strict'
import { setTimeout as tick } from 'node:timers/promises'
import { makeClub } from '../server/club.mjs'
import { empty } from '../server/archive.mjs'

const read=p=>readFileSync('dist/'+p,'utf8')
const cache=new Map()
let book=empty()
const app=makeClub({
 read:async k=>cache.get(k),write:async(k,v)=>{cache.set(k,v);return true},
 load:async()=>({state:structuredClone(book)}),
 transaction:async fn=>{let next=structuredClone(book);const result=fn(next);next.rev=crypto.randomUUID();book=next;return {state:book,result}}
})
const errors=[]
const vc=new VirtualConsole()
vc.on('jsdomError',e=>errors.push(e.detail??e))
function client(path){
 const dom=new JSDOM(read('index.html'),{url:'https://club.example/'+path,runScripts:'outside-only',virtualConsole:vc})
 const window=dom.window
 let cookie=''
 Object.defineProperty(window.document,'hidden',{value:false})
 const defs={
  YT:{Player:class{destroy(){}}},
  ResizeObserver:class{observe(){}}, matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}}),
  scrollTo(){},requestAnimationFrame:()=>1,cancelAnimationFrame(){}, TextEncoder,TextDecoder,AbortSignal,
  fetch:async (url,settings={})=>{
   if(url==='shell.bin')return new Response(readFileSync('dist/shell.bin'))
   assert(String(url).startsWith('/api/club?'))
   const req=new Request(new URL(url,window.location),{...settings,headers:{...settings.headers,cookie,origin:window.location.origin,host:window.location.host}})
   const resp=await app(req)
   if(resp.headers.has('set-cookie'))cookie=resp.headers.get('set-cookie').split(';')[0]
   return resp
  }
 }
 window.HTMLCanvasElement.prototype.toDataURL=()=> 'data:,'
 window.HTMLCanvasElement.prototype.getContext=function(k){
  if(k!=='2d')return null
  const image=(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)})
  return new Proxy({canvas:this,createImageData:image,getImageData:(x,y,w,h)=>image(w,h)}, {get:(o,k)=>o[k]||(()=>({addColorStop(){}}))})
 }
 window.HTMLMediaElement.prototype.load=window.HTMLMediaElement.prototype.pause=()=>{}
 window.HTMLMediaElement.prototype.play=async()=>{}
 window.HTMLElement.prototype.scrollIntoView=()=>{}
 window.HTMLElement.prototype.animate=()=>({cancel(){}})
 window.HTMLDialogElement.prototype.showModal=function(){this.open=true}
 window.HTMLDialogElement.prototype.close=function(){this.open=false}
 Object.assign(window,defs)
 const ctx=dom.getInternalVMContext()
 for(const tag of window.document.querySelectorAll('script[src]')){
  const file=tag.getAttribute('src')
  runInContext(read(file),ctx,{filename:file})
 }
 const el=s=>window.document.querySelector(s)
 return {dom,window,el,run:src=>runInContext(src,ctx)}
}
const a=client('?club=1'),b=client('?view=earth')
try{
 await tick(60)
 assert(!a.el('#salon').hidden)
 assert(b.el('#salon').hidden)
 assert.equal(a.el('#signalState').className,'connected')
 a.el('#penName').value='Test A'
 a.el('#letter').value='<i>Hello</i>'
 a.el('#address').value='5'
 a.el('#mail').requestSubmit()
 await tick(60)
 assert.equal(book.posts.length,1,a.el('#mailHint').textContent)
 b.window.LDClub.open({city:5})
 await tick(60)
 assert.equal(b.el('.letterBody p').textContent,'<i>Hello</i>')
 assert(!b.el('.letterBody i'))
 assert.equal(b.window.LDClub.latest(5).text,'<i>Hello</i>')
 assert(!b.el('[data-do="remove"]'))
 b.el('#routeFilter').value=''
 b.el('#routeFilter').dispatchEvent(new b.window.Event('change'))
 b.el('[data-do="reply"]').click()
 assert.equal(b.el('#address').value,'5')
 b.el('#penName').value='Test B'
 b.el('#letter').value='Hello back'
 b.el('[data-do="song"]').click()
 b.el('#mail').requestSubmit()
 await tick(60)
 assert.equal(book.posts.length,2)
 assert.equal(book.posts[1].reply,book.posts[0].id)
 assert.equal(book.posts[1].city,5)
 assert(b.el('[data-do="end"]'))
 a.window.LDClub.close()
 a.el('.skyControl [data-a=lounge]').click()
 await tick(60)
 assert.equal(a.el('#onStage').hidden,false)
 a.el('[data-do="join"]').click()
 assert(a.el('[data-do="detach"]'))
 a.el('[data-do="detach"]').click()
 a.el('[data-do="close"]').click()
 a.el('.skyLinks [data-a=shows]').click()
 assert.equal(a.window.document.querySelectorAll('.showPick').length,20)
 assert(a.el('.showPick small').textContent.split('KEXP').length<=2)
 a.el('.liveTop [data-a=video]').click()
 assert(a.el('#linkForm'))
 a.run('closeBox();actions.livePick(0)')
 const frame=a.el('#screen iframe')
 assert(frame&&a.el('#video').classList.contains('big'))
 a.run('actions.zoomVideo()')
 assert.equal(frame,a.el('#screen iframe'))
 assert(!a.el('#video').classList.contains('big'))
 const live=a.window.LDCinema.snapshot()
 assert.equal(live.id.length,11)
 a.el('#videoChat').click()
 assert(a.el('#withStream').checked)
 a.window.LDCinema.stop()
 assert(!a.window.LDCinema.follow(live))
 assert(a.window.LDCinema.follow(live,true))
 assert(!a.window.LDCinema.follow({...live,id:'testframe00'}))
 a.window.LDCinema.stop()
 a.window.LDClub.close()
 console.log('YouTube window, invite, consent and follow integration OK (stub, no media requested)')
 a.el('#receiver [data-a=archive]').click()
 assert(a.el('#modal .noteList'))
 a.el('#modal [data-a=note]').click()
 assert(a.el('#modal #line'))
 assert(a.el('#modal .meta').textContent.includes('仅本机'))
 a.el('#modal .x').click()
 a.run("actions.credits('galaxie')")
 assert.equal(a.window.document.querySelectorAll('.albumShelf a').length,3)
 assert(a.el('.plateTools [data-a=personalPlate]'))
 assert(a.el('.bandHeading a'))
 a.el('#modal .x').click()
 assert.equal(a.window.document.querySelectorAll('#signals button').length,6)
 assert.equal(a.window.document.querySelectorAll('#journey [aria-label]').length,2)
 console.log('Player, personal notes, archive, photo import and sky controls OK')
 a.run('closeBox();actions.world()')
 assert.equal(a.window.document.querySelectorAll('#results button').length,17)
 await tick(60) // finish the asynchronous feed refresh before disposing both DOMs
 if(errors.length)throw errors[0]
 const studio=client('?sample=1&view=sky')
 try{
  // A direct lounge link and the Studio tab must both use the sky backdrop.
  const lounge=client('?view=lounge')
  try{
   await tick(50)
   assert(lounge.window.document.body.classList.contains('stargazing'))
   assert(!lounge.el('#salon').hidden)
  }finally{lounge.window.close()}
  assert(studio.window.document.body.classList.contains('stargazing'))
 }finally{studio.window.close()}
 if(errors.length)throw errors[0]
 console.log('Two independent DOM sessions posted, received, replied and joined a timed cue. 17 stations OK.')
}finally{a.window.close();b.window.close()}
