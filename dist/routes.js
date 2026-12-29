'use strict'
// Concert cities and artists' home towns are independent of listener locations.
// Resolve direct connections against the actual shares, even if the roster is reordered.
function makeListeningRoutes(cities,bands){
 const norm=value=>String(value).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").trim()
 const artistIds=new Map(Object.keys(bands).map(id=>[norm(bands[id].artist),id]))
 const cityIds=new Map(cities.map((fan,i)=>[fan.city,i]))
 // Match record titles, never an artwork index. A song outside the curated
 // discography (e.g. Avalyn I) lands at the artist with no album selected.
 const albums={
  galaxie:{'Tugboat':'Today','Blue Thunder':'On Fire'},
  slow:{'Alison':'Souvlaki','When the Sun Hits':'Souvlaki','Catch the Breeze':'Just for a Day'},
  ride:{'Vapour Trail':'Nowhere','Dreams Burn Down':'Nowhere'},
  mbv:{'Sometimes':'Loveless'},
  lush:{'Sweetness and Light':'Gala','For Love':'Spooky'},
  chapter:{'Pearl':'Whirlpool'},
  halo:{'Dozen':'Eyedazzler'}
 }
 // These are listening suggestions, not extra songs attributed to the fans.
 const suggestions={
  nothing:['São Paulo','把两首歌接起来，听吉他怎样托住轻轻的人声。'],
  cocteau:['Portland','隔着一层毛玻璃，听那条忽远忽近的旋律。'],
  medicine:['Chengdu','把失真开大一点，还能听清里面的轻声细语吗？'],
  mary:['Chengdu','听听藏在噪音里的甜味。'],
  ar:['London','从伦敦东区的低音回响，听到窗外的旧电视。'],
  spacemen:['Harbin','想起散场很久以后，耳朵里还留着的声音。'],
  drop:['New York','翻到一张旧唱片，想起第一次听见它的地方。'],
  swirl:['Melbourne','换一副耳机，找找躲在吉他后面的采样。'],
  lovesliescrushing:['Melbourne','如果录一盒磁带，哪首放在第一面？'],
  orange:['Seoul','从横滨到首尔，循着 Ride 的旋律。'],
  astro:['Sapporo','一座城里的吉他，另一座城里的雪。'],
  mbb:['Tokyo','把耳机分给彼此，试着听清两条人声。'],
  tokyo:['Tokyo','去东京的夜色里接着听。'],
  kino:['Tokyo','从一首写给东京的歌，走进东京的街。'],
  diiv:['New York','顺着贝斯线，回到布鲁克林的街头。'],
  bury:['New York','从布鲁克林的效果器工坊，走进纽约的夜晚。'],
  whirr:['Auckland','听两边的和弦像潮水一样合拢。'],
  deaf:['São Paulo','当人声从吉他里浮出来，你会先听见哪个字？'],
  parannoul:['Seoul','从首尔的卧室，沿着汉江走一段。'],
  tulips:['Auckland','从厦门的海风，听到海的另一边。'],
  default:['Harbin','从一首写给冬天的歌出发。'],
  julie:['Taipei','想起上学时一起听歌的朋友。'],
  wisp:['Shanghai','顺着 Wisp 喜欢的吉他声，接到 My Bloody Valentine。']
 }
 const linked=Object.create(null),byCity=Array(cities.length).fill(null)
 cities.forEach((fan,city)=>{
  const id=artistIds.get(norm(fan.band))
  if(!id)return
  const album=albums[id]?.[fan.song]
  const disc=album?bands[id].records.findIndex(r=>r.title===album):-1
  const route={city,id,disc,exact:true,why:fan.cn+'的分享里有《'+fan.song+'》。'}
  byCity[city]=route
  ;(linked[id]??=[]).push(route)
 })
 for(const [id,[name,why]] of Object.entries(suggestions)){
  const city=cityIds.get(name)
  if(city===undefined||!bands[id]||linked[id])continue
  const route={city,id,disc:-1,exact:false,why}
  linked[id]=[route]
  byCity[city]??=route
 }
 function fromCity(i){return byCity[i]??null}
 function fromBand(id,disc=-1,preferredCity=-1){
  const candidates=linked[id]
  if(!candidates)return null
  const sameDisc=disc>=0?candidates.filter(r=>r.disc===disc):[]
  const pool=sameDisc.length?sameDisc:candidates
  return pool.find(r=>r.city===preferredCity)??pool[0]
 }
 return {fromCity,fromBand}
}
