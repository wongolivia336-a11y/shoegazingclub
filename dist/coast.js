'use strict'
// The shared globe occupies distance −1. Zero is the galaxy, 1…6 are clusters.
// A carried record is a bookmark for the return journey, never a playback request.
function makeShore({track,ask,locate,visit,library,active}){
 const routes=makeListeningRoutes(fans,library)
 const orbit=$('#orbit'), panel=$('#earthSide')
 const cityView=$('#listeningCity'),player=$('#listenerSong'),stamp=$('#localTime')
 const smooth=(a,b,t)=>{const s=Math.min(1,Math.max(0,(t-a)/(b-a)));return s*s*(3-2*s)}
 let parcel=null,rendered=null,visible=false,ready=false
 function describe(id,disc){
  const album=library[id]?.records[disc]
  return library[id].artist+(album?'《'+album.title+'》':'')
 }
 function paintCity(){
  const fan=here(),c=fan.id,link=routes.fromCity(c)
  const carry=parcel?.city===c?parcel:null
  const updated=[c,carry?.id,carry?.disc,!!peer,session].join('.')
  if(updated===rendered)return
  rendered=updated
  stamp.textContent=fan.cn+'　/　'+clock(fan)
  cityView.innerHTML='<h1>'+esc(fan.city)+'</h1><p>'+esc(fan.lines[0])+'</p><div class="voice"><i></i>'+esc(fan.name)+'　·　模拟乐迷</div>'
  const linkName=link.exact?'看 '+describe(link.id,link.disc):'相近推荐 · '+library[link.id].artist
  const tag=carry?describe(carry.id,carry.disc):''
  const same=carry&&link.id===carry.id
  player.innerHTML='<div class="signalLabel">FROM '+esc(fan.name.toUpperCase())+'</div>'+
   '<div class="selection"><strong>'+esc(fan.song)+'</strong><span>'+esc(fan.band)+'</span></div>'+
   '<div class="responses">'+btn('shoreChat',carry?(peer?'带去共听室':'聊聊这张'):'聊聊','lit')+
   btn('listen',icon('phones')+'一起听','shareListen')+'</div>'+
   '<div class="follow">'+(same?'':btn('cityArtist',esc(linkName),'seeArtist'))+
    (carry?btn('unpack','回到 '+esc(tag),'unpack'):'')+'</div>'
  if(carry){
   const b=player.querySelector('[data-a=shoreChat]')
   b.textContent=(peer?'带去共听室':carry.disc<0?'聊乐队':'聊这张')
   b.title='把 '+tag+' 放进聊天草稿'
  }
 }
 // Cities also change while the flight is paused for reduced motion.
 new MutationObserver(()=>{if(active()&&visible)paintCity()}).observe($('#stationName'),{childList:true})
 setInterval(()=>{if(visible)stamp.textContent=here().cn+'　/　'+clock(here())},15000)
 function take(id,disc){
  if(!id)return
  const route=routes.fromBand(id,disc,sel)
  if(!route)return
  parcel={id,disc,city:route.city}
  if(route.city!==sel)earth.focus(route.city)
  rendered=null
 }
 function forget(id){
  if(parcel?.id===id){parcel=null;rendered=null}
 }
 function approach(id,disc=-1,instant=false){
  closeBox()
  if(id)take(id,disc)
  track.jump(-1,instant);ask()
 }
 function bandRoute(id,disc){
  const route=routes.fromBand(id,disc,sel)
  if(!route)return ''
  const listener=fans[route.city]
  return '<button class="cityConnection" data-a="shoreRecord" title="'+esc(route.why)+'">'+icon('globe')+'去'+esc(listener.cn)+'</button>'
 }
 function browse({id,disc}){
  if(chatOpen)showChat(false)
  visit(locate(id),id,disc)
 }
 function talk(tag){
  if(!peer&&session!==null&&session!==sel){
   if(chatOpen)showChat(false)
   startRoom(sel,false)
  }else if(!chatOpen)actions.lounge()
  front(chat)
  const input=$('#chatInput')
  if(tag&&!input.value.includes(tag)){
   const draft=(input.value?input.value+'\n':'')+tag+'　'
   if(draft.length<=input.maxLength)input.value=draft
   else toast('已经有一段长草稿，先把它写完吧。')
   input.dispatchEvent(new Event('input'))
  }
  if(!smallDisplay())input.focus({preventScroll:true})
 }
 Object.assign(actions,{
  cityArtist:()=>browse(routes.fromCity(sel)),
  unpack:()=>{if(parcel)browse(parcel)},
  shoreChat:()=>talk(parcel?.city===sel?describe(parcel.id,parcel.disc):''),
  chooseGlobe:()=>{if(contains('unframed'))actions.curtain();actions.openInstrument()}
 })
 function draw(distance){
  const t=Math.max(0,-distance)
  const seen=t>.002,walk=t>.64
  if(visible!==seen){
   visible=seen
   flag('earthward',seen)
   if(seen){earth.reframe();paintCity()}
   else earth.stop()
  }
  if(ready!==walk){
   ready=walk
   flag('ashore',walk)
   if(!walk)earth.stop()
  }
  const show=walk&&!contains('unframed')
  if(orbit.inert===walk)orbit.inert=!walk
  if(panel.inert===show)panel.inert=!show
  if(!seen)return
  if(walk)paintCity()
  const arrival=smooth(.035,.87,t),finish=smooth(.48,.99,t)
  orbit.style.setProperty('--rise',(.58+.42*arrival).toFixed(4))
  orbit.style.opacity=String(smooth(.04,.77,t))
  panel.style.opacity=String(finish)
  panel.style.transform='translate3d(0,'+((1-finish)*24)+'px,0)'
  $('#pins').style.opacity=String(finish)
  $('#land').style.opacity=String(arrival)
  orbit.style.setProperty('--tilt',String((1-arrival)*-19)+'deg')
 }
 function reset(){
  ready=visible=false;rendered=null
  flag('earthward',false);flag('ashore',false)
  for(const el of [orbit,panel,$('#land'),$('#pins')])el.removeAttribute('style')
  orbit.inert=panel.inert=true
  earth.stop()
 }
 return {draw,reset,approach,take,forget,bandRoute,returnTrip:()=>browse(parcel?.city===sel?parcel:routes.fromCity(sel)),onLand:()=>ready}
}
