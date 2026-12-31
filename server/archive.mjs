import { get, put, del, head } from '@vercel/blob'
import { getCache } from '@vercel/functions'
import { randomUUID } from 'node:crypto'
import { setTimeout as sleep } from 'node:timers/promises'

export const partSize = 3 * 1024 * 1024
export const day = 86400000
export function fail(status,message){ throw Object.assign(new Error(message),{status}) }
export function empty(){return {rev:'0',posts:[],tickets:[],reports:{},rates:[]}}
const access='private'

export function archive(prefix, cache=getCache({namespace:'shoegazingclub-v8'})){
 const path=prefix+'/book.json'
 const key=name=>prefix+':'+name
 const read=async name=>{try{return await cache.get(key(name))}catch{return null}}
 const write=async(name,value,ttl)=>{try{await cache.set(key(name),value,{ttl});return true}catch{return false}}
 async function load(){
  const data=await get(path,{access,useCache:false})
  if(!data)return {state:empty(),etag:null}
  if(!data.blob.etag)throw Error('missing archive etag')
  const state=await new Response(data.stream).json()
  if(prefix.startsWith('verify/'))console.log('response',data.blob.etag.slice(0,3),data.blob.etag.length,(await head(path)).etag.slice(-6))
  if(!state.rev||!Array.isArray(state.posts))throw Error('invalid archive')
  return {state,etag:data.blob.etag.replace(/^W\//,'')}
 }
 // Only the caller's successful conditional write becomes visible. No in-memory
 // locks: two Vercel instances can commit at the same time.
 async function transaction(mutate){
  for(let attempt=0;attempt<7;attempt++){
   const {state,etag}=await load()
   if(prefix.startsWith('verify/'))console.log('read',state.posts.length,etag?.slice(-6))
   const result=mutate(state)
   if(result?.duplicate)return {state,result}
   state.rev=randomUUID()
   try{
    await put(path,JSON.stringify(state),{access,contentType:'application/octet-stream',
     allowOverwrite:!!etag,...(etag?{ifMatch:etag}:{})})
   }catch(e){
    if(!/precondition|already exists|alreadyexists|condition.*fail|etag|overwrite|412/i.test(e.name+' '+e.message))throw e
    if(prefix.startsWith('verify/'))console.log('CAS: ',attempt,state.posts.length,e.name,String(e.message).replace(/[A-Za-z0-9_=-]{12,}/g,'…').slice(0,165))
    await sleep(60*(attempt+1)+Math.random()*85)
    continue
   }
   await write('rev',state.rev,22)
   return {state,result}
  }
  fail(409,'同一时间有好几封来信，请再试一次。')
 }
 const chunk=(id,i)=>prefix+'/reels/'+id+'/'+i
 const parts=m=>Array.from({length:Math.ceil(m.size/partSize)},(_,i)=>chunk(m.id,i))
 async function upload(m,i,b){
  await put(chunk(m.id,i),b,{access,allowOverwrite:false,contentType:'application/octet-stream',ttlDays:31})
 }
 async function complete(m){
  await Promise.all(parts(m).map(async (p,i)=>{
   const item=await head(p).catch(()=>null)
   if(!item||item.size!==Math.min(partSize,m.size-i*partSize))fail(409,'短片或图片尚未传完，请重新选择。')
  }))
 }
 async function erase(m){if(m)await del(parts(m))}
 async function bytes(m,i){
  const r=await get(chunk(m.id,i),{access})
  if(!r)fail(404,'文件不存在')
  return new Uint8Array(await new Response(r.stream).arrayBuffer())
 }
 return {load,read,write,transaction,upload,complete,erase,bytes,clearTest:async()=>{
  if(prefix.startsWith('verify/'))await del(path)
 }}
}
