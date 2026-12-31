import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { fail,partSize,day } from './archive.mjs'

const sum=s=>createHash('sha256').update(s).digest('hex').slice(0,24)
const uuid=s=>typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s)
const good=(x,m='格式有误')=>{if(!x)fail(400,m)}
const clean=(x,max)=>String(x??'').normalize('NFC').replace(/[\x00-\x09\x0b-\x1f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,max)
const cookie='__Host-ldclub'
const types=['image/webp','image/jpeg','image/png','video/mp4','video/webm']
function sniff(bytes,type){
 const h=bytes.toString('hex',0,16)
 return ({
  'image/webp':h.startsWith('52494646')&&h.slice(16,24)==='57454250',
  'image/jpeg':h.startsWith('ffd8ff'),
  'image/png':h.startsWith('89504e470d0a1a0a'),
  'video/mp4':h.slice(8,16)==='66747970'&&!/^(61766966|68656963|6d696631)/.test(h.slice(16)),
  'video/webm':h.startsWith('1a45dfa3')&&bytes.subarray(0,256).includes('webm')
 })[type]===true
}
function signal(input){
 good(input&&typeof input.id==='string'&&(/^[a-zA-Z0-9_-]{11}$/.test(input.id)||input.id==='ld:snow'),'请用 YouTube 单条视频链接或站内原创曲。')
 return {id:input.id,title:input.id==='ld:snow'?'Snow on the Line':clean(input.title,90)||'YouTube',
  playing:input.playing===true,seconds:Math.min(604800,Math.max(0,Number(input.seconds)||0))}
}
function limited(state,actor,ip,op,now){
 state.rates=state.rates.filter(r=>now-r.t<60000)
 const events=state.rates.filter(r=>r.op===op)
 const own=events.filter(r=>r.actor===actor)
 const cap=op==='reserve'?3:op==='report'?8:20
 if(own.length>=cap||events.filter(r=>r.ip===ip).length>=cap*4||
    (op==='post'&&own.length&&now-own.at(-1).t<900))fail(429,'慢一点，过会儿再发。')
 state.rates.push({actor,ip,t:now,op})
}
const stale=(p,t)=>p.media&&t-p.time>=30*day
const visible=(s,p)=>!s.reports[p.id]||s.reports[p.id].length<2
const publicPosts=(s,t)=>s.posts.filter(p=>visible(s,p)).map(p=>stale(p,t)?{...p,media:null,expired:true}:p)
function mediaResponse(req,m,store){
 const range=req.headers.get('range')
 let from=0,to=m.size-1
 if(range){
  const a=/^bytes=(\d*)-(\d*)$/.exec(range)
  if(!a||(!a[1]&&!a[2]))fail(416,'无效的播放范围')
  from=a[1]?+a[1]:Math.max(0,m.size-Number(a[2]))
  to=a[1]&&a[2]?Math.min(to,+a[2]):to
  if(from>to||!Number.isSafeInteger(from)||!Number.isSafeInteger(to))fail(416,'无效的播放范围')
 }
 const headers={'Content-Type':m.type,'Accept-Ranges':'bytes','Cache-Control':'private, no-store',
  'Content-Length':String(to-from+1),'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",
  'Cross-Origin-Resource-Policy':'same-origin'}
 if(range)headers['Content-Range']='bytes '+from+'-'+to+'/'+m.size
 let index=Math.floor(from/partSize)
 const stream=req.method==='HEAD'?null:new ReadableStream({
  async pull(controller){
   const offset=index*partSize,part=await store.bytes(m,index++)
   controller.enqueue(part.subarray(Math.max(0,from-offset),Math.min(part.length,to-offset+1)))
   if(index*partSize>to)controller.close()
  }
 })
 return new Response(stream,{headers,status:range?206:200})
}

export function makeClub(store){
 return async function handle(req){
  const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
  const respond=(v,status=200)=>Response.json(v,{headers,status})
  try{
   const url=new URL(req.url),q=url.searchParams,op=q.get('op')||'feed'
   const now=Date.now(),post=req.method==='POST'
   const token=req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-ldclub=([a-f0-9]{64})(?:;|$)/)?.[1]
   const key=token||randomBytes(32).toString('hex')
   const actor=sum('guest-'+key)
   const ip=sum('quota-'+(req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'local'))
   if(!post&&!['GET','HEAD'].includes(req.method))fail(405,'不支持该请求')
   if(!post&&op==='file'){
    const id=q.get('id')
    good(uuid(id))
    const {state}=await store.load()
    const p=state.posts.find(p=>p.id===id)
    if(!p?.media||!visible(state,p)||stale(p,now))fail(404,'附件已移除')
    return mediaResponse(req,p.media,store)
   }
   if(!post){
    good(op==='feed')
    if(!token)headers['Set-Cookie']=cookie+'='+key+'; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age=31536000'
    const [rev,air,online]=await Promise.all([store.read('rev'),store.read('air'),store.read('visitors')])
    const v=q.get('v')
    const response={now,actor,live:air?.active&&now-air.time<36000?air:null,
      recent:Array.isArray(online)?online.filter(i=>now-i.t<60000).length:null}
    if(v&&v===rev)return respond({...response,rev})
    const {state}=await store.load()
    if(!rev)await store.write('rev',state.rev,16)
    return respond({...response,rev:state.rev,posts:publicPosts(state,now)})
   }
   const origin=req.headers.get('origin')
   if(!origin||origin!=='https://'+(req.headers.get('host')||url.host)||req.headers.get('x-long-distance')!=='8')fail(403,'只接受同站请求')
   if(!token)fail(401,'请允许本站 Cookie，然后刷新房间。')
   const size=Number(req.headers.get('content-length')||0)
   if(op==='visit'){
    const list=await store.read('visitors')||[]
    await store.write('visitors',[...list.filter(x=>x.id!==actor&&now-x.t<60000).slice(-249),{t:now,id:actor}],65)
    return respond({ok:true})
   }
   if(op==='upload'){
    const id=q.get('id'),n=Number(q.get('n'))
    good(uuid(id)&&Number.isInteger(n)&&n>=0&&n<8&&size<=partSize)
    const {state}=await store.load()
    const m=state.tickets.find(t=>t.actor===actor&&t.id===id&&now-t.time<900000)
    if(!m)fail(403,'上传凭据过期，请重新选择')
    const b=Buffer.from(await req.arrayBuffer())
    good(b.length>0&&b.length===Math.min(partSize,m.size-n*partSize))
    if(!n)good(sniff(b,m.type),'文件内容和类型不符')
    await store.upload(m,n,b)
    return respond({ok:true})
   }
   good(size<9000&&req.headers.get('content-type')?.split(';')[0]==='application/json')
   const raw=await req.text()
   good(raw.length<9000)
   let data
   try{data=JSON.parse(raw)}catch{fail(400,'请检查输入')}
   good(data&&typeof data==='object')
   if(op==='pulse'){
    const air=await store.read('air')
    if(!air?.active||air.host!==actor||air.post!==data.post||now-air.time>36000)fail(409,'共听已结束')
    const state=data.stop?null:signal(data.track)
    good(!state||state.id===air.track.id)
    if(!(await store.write('air',{...air,time:now,active:!data.stop,track:state},38)))fail(503,'共听暂时中断')
    return respond({ok:true})
   }
   if(op==='reserve'){
    const {size,type}=data
    good(Number.isSafeInteger(size)&&size>=16&&size<=8*partSize&&types.includes(type),'请选择 24 MB 以内的图片、MP4 或 WebM')
    const id=randomUUID()
    await store.transaction(s=>{
     limited(s,actor,ip,op,now)
     s.tickets=s.tickets.filter(t=>now-t.time<day)
     const used=s.tickets.concat(s.posts.filter(p=>p.media&&!stale(p,now)).map(p=>p.media))
     if(used.reduce((n,m)=>n+m.size,0)+size>530*1024*1024)fail(507,'本月的附件空间暂时满了，可以先写字。')
     s.tickets.push({id,type,size,time:now,actor})
    })
    return respond({id,partSize})
   }
   if(op==='delete'||op==='report'){
    good(uuid(data.id))
    const {result}=await store.transaction(s=>{
     const p=s.posts.find(x=>x.id===data.id)
     if(!p)fail(404,'这封信已经取走了')
     if(op==='delete'){
      if(p.actor!==actor)fail(403,'只能取回自己发出的内容')
      s.posts=s.posts.filter(x=>x!==p)
      delete s.reports[p.id]
      return p
     }
     limited(s,actor,ip,op,now)
     const reports=s.reports[p.id]??=[]
     if(reports.length<2&&!reports.includes(ip))reports.push(ip)
     return reports.length>=2?p:null
    })
    if(result){
     const air=await store.read('air')
     if(air?.post===result.id)await store.write('air',{active:false},2)
     if(op==='delete'&&result.media)await store.erase(result.media).catch(()=>{})
    }
    return respond({ok:true})
   }
   good(op==='post'&&uuid(data.nonce))
   const name=clean(data.name,20).replace(/\s+/g,' '),text=clean(data.text,640)
   const city=data.city??null,band=data.band??''
   good(name&&name.length<=20,'给自己起一个网名')
   good(city===null||Number.isInteger(city)&&city>=0&&city<17)
   good(typeof band==='string'&&/^[a-z]{0,28}$/.test(band))
   const track=data.track?signal(data.track):null
   good(text||track||data.media,'写几个字，或选一个附件。')
   if(data.start)good(track)
   if(data.media){
    good(uuid(data.media))
    const {state}=await store.load()
    const m=state.tickets.find(t=>t.actor===actor&&t.id===data.media&&now-t.time<900000)
    if(!m){
     const p=state.posts.find(p=>p.actor===actor&&p.nonce===data.nonce)
     if(p)return respond({post:p})
     fail(400,'请重新选择附件')
    }
    await store.complete(m)
   }
   const {result}=await store.transaction(s=>{
    const duplicate=s.posts.find(p=>p.actor===actor&&p.nonce===data.nonce)
    if(duplicate)return {post:duplicate,duplicate:true}
    limited(s,actor,ip,op,now)
    let media=null,reply=null
    if(data.reply){
     const ref=s.posts.find(p=>p.id===data.reply&&visible(s,p))
     good(ref,'原留言已被取回，请取消回复后重新发送。')
     reply=ref.id
    }
    if(data.media){
     const m=s.tickets.find(t=>t.actor===actor&&t.id===data.media&&now-t.time<900000)
     good(m,'这份附件已经寄出')
     s.tickets=s.tickets.filter(t=>t!==m)
     media={id:m.id,type:m.type,size:m.size}
    }
    const post={id:randomUUID(),actor,name,city,band,reply,text,media,track,time:now,nonce:data.nonce}
    s.posts.push(post)
    const old=s.posts.length>400?s.posts.shift():null
    if(old)delete s.reports[old.id]
    return {post,old}
   })
   if(result.old?.media)await store.erase(result.old.media).catch(()=>{})
   let started=false
   if(data.start&&!result.duplicate){
    const air=await store.read('air')
    if(!air?.active||air.host===actor||now-air.time>=36000){
     started=await store.write('air',{active:true,post:result.post.id,name,host:actor,track,time:now},38)
    }
   }
   return respond({post:result.post,started})
  }catch(e){
   if(e.expose&&e.status>=400&&e.status<=599)return respond({error:e.message},e.status)
   console.error('Club unavailable:', e.name)
   return respond({error:'暂时没有连上信箱。草稿还在，请稍后重试。'},503)
  }
 }
}
