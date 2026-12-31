import { archive,empty } from '../server/archive.mjs'
import { makeClub } from '../server/club.mjs'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'

async function exercise(store){
 const handle=makeClub(store)
 const guest=()=>{
  let cookie=''
  return async function(op,data,status=200,origin='https://club.example'){
   const headers={host:'club.example',cookie,origin,'x-long-distance':'8','content-type':'application/json'}
   const body=data instanceof Uint8Array?data:JSON.stringify(data)
   const r=await handle(new Request('https://club.example/api/club?op='+op,{method:data?'POST':'GET',headers,body}))
   if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
   assert.equal(r.status,status,op+' status '+r.status+' vs '+status)
   if(op.startsWith('file')&&r.ok)return Buffer.from(await r.arrayBuffer())
   return await r.json()
  }
 }
 const a=guest(),b=guest()
 const [alice,bob]=await Promise.all([a('feed'),b('feed')])
 assert.notEqual(alice.actor,bob.actor)
 await a('post',{name:'control'},403,'https://bad.example')
 await b('post',{name:'control',nonce:randomUUID(),text:'',track:{id:'<iframe>'}},400)
 await b('reserve',{type:'image/svg+xml',size:100},400)
 const m=await a('reserve',{type:'image/png',size:32})
 const png=Buffer.from('89504e470d0a1a0a'+'00'.repeat(24),'hex')
 await b('upload&id='+m.id+'&n=0',png,403)
 await a('upload&id='+m.id+'&n=0',Buffer.alloc(32),400)
 await a('upload&id='+m.id+'&n=0',png)
 const track={id:'ld:snow',playing:true,seconds:6}
 const A={name:'client A',city:1,text:'test A',nonce:randomUUID(),media:m.id,start:true,track}
 const B={name:'client B',text:'test B',band:'galaxie',nonce:randomUUID()}
 const [one,two]=await Promise.all([a('post',A),b('post',B)])
 assert(one.started)
 assert.equal((await b('post',B)).post.id,two.post.id)
 const inbox=await b('feed')
 assert.equal(inbox.posts.length,2)
 assert(inbox.posts.every(p=>p.actor===alice.actor||p.actor===bob.actor))
 assert(!('rates' in inbox)&&!('tickets' in inbox))
 assert.deepEqual(await b('file&id='+one.post.id),png)
 assert.equal(inbox.live.track.seconds,6)
 const update={post:one.post.id,track:{...track,playing:false,seconds:9}}
 await b('pulse',update,409)
 await a('pulse',update)
 assert.equal((await b('feed')).live.track.seconds,9)
 await b('delete',{id:one.post.id},403)
 await b('report',{id:one.post.id})
 await a('delete',{id:one.post.id})
 await b('file&id='+one.post.id,undefined,404)
 await b('delete',{id:two.post.id})
 assert.equal((await a('feed')).posts.length,0)
}
const cache=new Map(), files=new Map()
let state=empty()
const memory={
 read:async k=>cache.get(k),write:async(k,v)=>{cache.set(k,v);return true},
 async load(){return {state:structuredClone(state)}},
 async transaction(fn){const s=structuredClone(state),result=fn(s);s.rev=randomUUID();state=s;return {state,result}},
 async upload(m,n,data){files.set(m.id,data)},async complete(m){assert(files.has(m.id))},
 async bytes(m){return files.get(m.id)},async erase(m){files.delete(m.id)}
}
await exercise(memory)
console.log('Guest sessions, origin, media, sync, ownership, reporting and deletion OK')
if(process.env.VERCEL && (process.env.BLOB_READ_WRITE_TOKEN||process.env.BLOB_STORE_ID)){
 const stub={async get(k){return cache.get(k)},async set(k,v){cache.set(k,v)}}
 const test=archive('verify/'+randomUUID(),stub)
 try{
  await exercise(test)
  console.log('Isolated Vercel Blob check passed: concurrent writes, read, attachment, delete')
 } finally {await test.clearTest()}
}else if(process.env.VERCEL)throw Error('Attach the private club store before release')
