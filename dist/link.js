// Normalize single-video links only. Never load an arbitrary pasted URL.
function parseVideoLink(input){
 let u
 const text=input.trim()
 try{u=new URL(/^https?:\/\//i.test(text)?text:'https://'+text)}catch{return null}
 if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.port)return null
 const h=u.hostname.replace(/^www\./,''),path=u.pathname.split('/').filter(Boolean),p=u.searchParams
 let id=''
 if(h==='youtu.be'&&path.length===1)id=path[0]
 if(['youtube.com','music.youtube.com','m.youtube.com','youtube-nocookie.com'].includes(h)){
  if(path.length===1&&path[0]==='watch')id=p.get('v')
  if(path.length===2&&['embed','live','shorts','v'].includes(path[0]))id=path[1]
 }
 if(!/^[A-Za-z0-9_-]{11}$/.test(id||''))return null
 const raw=p.get('t')||p.get('start')||new URLSearchParams(u.hash.slice(1)).get('t')||''
 const m=raw.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/i)
 const start=m?Math.min(604800,(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0)):0
 return {id,start,url:'https://www.youtube.com/watch?v='+id+(start?'&t='+start+'s':''),embed:'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1&rel=0'+(start?'&start='+start:'')}
}
