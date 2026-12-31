// Anonymous checks against the public deployment. No account, bypass URL, visitor
// heartbeat, media requests, or test letters. Never log responses, keys, or cookies.
import assert from 'node:assert/strict'
const origin='https://shoegazingclub.vercel.app'
const request=(path,settings={})=>fetch(origin+path,{...settings,redirect:'manual',signal:AbortSignal.timeout(20000)})
const read=async(path,pattern)=>{
 const r=await request(path)
 assert.equal(r.status,200,path+' should be public ('+r.status+')')
 assert(pattern.test(await r.text()),'Expected content missing on '+path)
}
await Promise.all([read('/',/src="salon.js"/),read('/?club=1',/src="cinema.js"/),read('/salon.js',/天涯共此时/),read('/salon.css',/#salon/)])
console.log('Public galaxy, guestbook, player entry and styles reachable without sign-in')
const api='/api/club?op='
const guest=async()=>{
 const r=await request(api+'feed')
 assert.equal(r.status,200)
 const cookie=r.headers.get('set-cookie')?.split(';')[0]
 assert(cookie?.startsWith('__Host-ldclub='))
 const data=await r.json()
 assert(data.actor&&Array.isArray(data.posts))
 return {cookie,actor:data.actor,rev:data.rev}
}
const [first,second]=await Promise.all([guest(),guest()])
assert(first.actor!==second.actor)
// Match normal foreground polling instead of racing the first response.
await new Promise(resolve=>setTimeout(resolve,2900))
const res=await request(api+'feed&v='+encodeURIComponent(first.rev),{headers:{cookie:first.cookie}})
assert.equal(res.status,200)
const same=await res.json()
assert(first.actor===same.actor)
console.log('Public feed: two separate guest identities, repeat cookie OK. Short feed cache:',same.rev!==first.rev?'feed changed':!same.posts)
const blank=await request(api+'post',{method:'POST',headers:{origin,cookie:first.cookie,'Content-Type':'application/json','X-Long-Distance':'8'},body:JSON.stringify({nonce:crypto.randomUUID(),name:'',text:''})})
assert.equal(blank.status,400,'Expected server validation, received '+blank.status)
assert((await blank.json()).error.includes('网名'))
console.log('Public same-origin POST reached form validation. Zero messages written.')
