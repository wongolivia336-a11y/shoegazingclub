'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],audio=$('#music'),modal=$('#modal'),box=$('#box');
const esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const icons={
 globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.8" ry="9.5"/><path d="M3 12h18M5 6.5Q12 9 19 6.5M5 17.5Q12 15 19 17.5"/>',
 horizon:'<path d="M1 17h22M2.5 17a9.5 9.5 0 0 1 19 0M7 17q5-19 10 0M4 12q8 3 16 0"/>',
 panels:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16"/>',
 touch:'<rect x="8" y="4" width="8" height="16" rx="4"/><path d="M5 6Q1 12 5 18M19 6q4 6 0 12M12 15v1"/>',
 full:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
 shrink:'<path d="M9 3v6H3M21 9h-6V3M15 21v-6h6M3 15h6v6"/>',
 video:'<rect x="1.5" y="5" width="21" height="14" rx="4"/><path d="M10 9v6l5-3z" fill="currentColor"/>',

 moon:'<path d="M20.9 14.3A9.2 9.2 0 0 1 9.7 3.1a9.2 9.2 0 1 0 11.2 11.2Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12l2 2M4 20l2-2M18 6l2-2"/>',
 move:'<ellipse cx="12" cy="12" rx="10.5" ry="5.5"/><path d="m5 5 2 2-2 3m14 4-2 3 2 2"/>',
 folder:'<path d="M3 20V4h7l2.5 3H21v13z"/><path d="M12 10v7m-3.5-3.5h7"/>',
 write:'<path d="M20 13v7H4V4h8"/><path d="m10 11 9-9 3 3-9 9-4 1Z"/>',
 back:'<path fill="currentColor" stroke="none" d="M4 5h2v14H4zm15 0v14L7 12Z"/>',next:'<path fill="currentColor" stroke="none" d="M18 5h2v14h-2zM5 5v14l12-7Z"/>',
 play:'<path fill="currentColor" stroke="none" d="M6 3.5 21 12 6 20.5Z"/>',pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zm9 0h5v16h-5z"/>',
 queue:'<path d="M3 5h18M3 11h10M3 17h8M19 17V9l3 1"/><ellipse cx="16.5" cy="18" rx="2.6" ry="2"/>',
 ipod:'<rect x="5" y="1.5" width="14" height="21" rx="2"/><path d="M8.5 6h7"/><circle cx="12" cy="15" r="3.7"/>',
 phones:'<path d="M3 16v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="12" width="4.7" height="8.5" rx="2"/><rect x="16.3" y="12" width="4.7" height="8.5" rx="2"/>'}
const icon=t=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[t]+'</svg>'
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
const btn=(action,label,cls='silver',j='')=>'<button type="button" class="'+cls+'" data-a="'+action+'" data-j="'+j+'">'+label+'</button>'
const artstyle=i=>'--cx:'+(i%3)*50+'%;--cy:'+Math.floor(i/3)*50+'%'
const art=i=>'<i class="cover" style="'+artstyle(i)+'"></i>'
let tt;function toast(t){(modal.open?box:document.body).append($('#toast'));clearTimeout(tt);$('#toast').textContent=t;$('#toast').classList.add('up');tt=setTimeout(()=>$('#toast').classList.remove('up'),3400)}
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('ld.'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('ld.'+k,JSON.stringify(v));return true}catch{return false}}
const pad=n=>('0'+n).slice(-2),fmt=t=>Math.floor((t||0)/60)+':'+pad(Math.floor((t||0)%60)),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2)
// Stations are an editorial index. The public guestbook is loaded separately.
const fans=[
 ["Tokyo","东京","東京",35.68,139.7,"Asia/Tokyo","Alison","Slowdive",0],
 ["Shanghai","上海","上海",31.23,121.47,"Asia/Shanghai","Sometimes","My Bloody Valentine",1],
 ["Helsinki","赫尔辛基","Helsinki",60.17,24.94,"Europe/Helsinki","Dozen","Alison’s Halo",5],
 ["Seoul","首尔","서울",37.56,126.98,"Asia/Seoul","Vapour Trail","Ride",2],
 ["London","伦敦","London",51.5,-0.12,"Europe/London","Alison","Slowdive",8],
 ["Sapporo","札幌","さっぽろ",43.06,141.35,"Asia/Tokyo","Blue Thunder","Galaxie 500",6],
 ["Melbourne","墨尔本","Melbourne",-37.81,144.96,"Australia/Melbourne","Sweetness and Light","Lush",4],
 ["Harbin","哈尔滨","Harbin",45.8,126.53,"Asia/Shanghai","Avalyn I","Slowdive",3],
 ["São Paulo","圣保罗","Sao Paulo",-23.55,-46.63,"America/Sao_Paulo","Black Metallic","Catherine Wheel",7],
 ["New York","纽约","New York",40.7,-74,"America/New_York","Tugboat","Galaxie 500",2],
 ["Portland","波特兰","Portland",45.5,-122.7,"America/Los_Angeles","Sight of You","Pale Saints",4],
 ["Chengdu","成都","Chengdu",30.57,104.06,"Asia/Shanghai","Kaleidoscope","Ringo Deathstarr",1],
 ["Lisbon","里斯本","Lisboa",38.72,-9.14,"Europe/Lisbon","When the Sun Hits","Slowdive",7],
 ["Cape Town","开普敦","Kaapstad",-33.92,18.42,"Africa/Johannesburg","Pearl","Chapterhouse",8],
 ["Taipei","台北","臺北",25.03,121.56,"Asia/Taipei","For Love","Lush",6],
 ["Jakarta","雅加达","Jakarta",-6.2,106.8,"Asia/Jakarta","Catch the Breeze","Slowdive",0],
 ["Auckland","奥克兰","Auckland",-36.85,174.76,"Pacific/Auckland","Dreams Burn Down","Ride",5]
].map(([city,cn,alias,lat,lon,tz,song,band,art],id)=>({id,city,cn,alias,name:'城市选曲',lat,lon,tz,song,band,art}))

const here=()=>fans[sel],clock=c=>new Date().toLocaleTimeString('en-GB',{timeZone:c.tz,hour:'2-digit',minute:'2-digit'})
let sel=0,name=read('name',''),mode='',mini=false,earth,chatOpen=false,notes=read('notes',[]),draftNote,activeFilter='',countTimer,pickFrom='add',current=0,spinning=false,volume=.78,selected=0
let queue=[{key:'line.1',title:'Snow on the Line',artist:'Long Distance',src:'snow.mp3',art:8,duration:105}]
const song=()=>queue[current],now=()=>audio.currentTime||0
function fanUI(i){
 sel=i;const c=here()
 $('#radioInfo').innerHTML=btn('info',art(c.art),'sleeve')+'<h2>'+esc(c.song)+'</h2><em>'+esc(c.band)+'</em><button class="person" data-a="info">'+c.cn+' · 编辑选曲</button>'+btn('listen',icon('phones')+'城市留言','silver')
 $('#radioInfo .sleeve').id='sleeve';$('#sleeve').setAttribute('aria-label','查看 '+c.city+' 的分享')
 $('#onair').innerHTML=(i===0?[1,2,3]:[1,4,7].map(d=>(i+d)%fans.length)).map(n=>{let a=fans[n];return btn('city',art(a.art)+'<span><b>'+a.city+'</b><em>'+a.band+'</em></span>','friend',n)}).join('')

 $('#stationTime').textContent=c.city+'　·　'+clock(c)
 $('#stationName').textContent=c.name+'  /  '+c.song
 if(mini)$('#showRadio').textContent=c.city+' · '+c.name
}
function chooseCity(i,spin=false){closeBox();earth.focus(i,spin)}
function intro(c){return '<div class="record">'+art(c.art)+'<div><h2>'+c.city+' · '+clock(c)+'</h2><p>'+c.song+' <br>'+c.band+'</p></div></div>'}
function page(m,title,inner,cls=''){
 if(!$('#video').hidden)hideVideo()
 if(box.contains($('#toast')))document.body.append($('#toast'));mode=m;box.className=cls;box.innerHTML='<div class="bar"><i class="jewel"></i><span>'+title+'</span><button class="x" data-a="close" aria-label="关闭">×</button></div><div class="sheet">'+inner+'</div>'
 if(!modal.open)modal.showModal()
 box.querySelector('.sheet').scrollTop=0
}
function closeBox(){mode='';clearInterval(countTimer);if(modal.open)modal.close()}
modal.addEventListener('cancel',()=>{mode='';clearInterval(countTimer)})
modal.onclick=e=>{if(e.target===modal)closeBox()}
function world(){
 page('world','World · 城市电台','<input type="search" id="search" placeholder="搜索城市、歌曲或乐队" aria-label="搜索"><div class="options">'+btn('scope','全球','tab active',0)+btn('scope','中国','tab',1)+'</div><div id="results"></div><p class="small">城市电台的曲目由编辑挑选。打开城市留言，读一读从这里寄出的信。</p>')
 $('#search').oninput=results;results()
}
function results(){
 const q=$('#search').value.trim().toLowerCase(),local=$('[data-j="1"].tab').classList.contains('active')
 $('#results').innerHTML=fans.filter(c=>(!local||[1,7,11,14].includes(c.id))&&[c.name,c.city,c.cn,c.alias,c.band,c.song].join(' ').toLowerCase().includes(q)).map(c=>btn('city',art(c.art)+'<span><b>'+c.cn+' · '+c.city+'</b><small>'+c.song+' / '+c.band+'</small></span><time>'+clock(c)+'</time>','row',c.id)).join('')||'<p class="empty">没有找到对应的城市。换个词试试。</p>'
}
function listen(){window.LDClub?.open({city:sel})}

function queueUI(choose=false){
 page(choose?'choose':'queue',choose?'挑一首一起听':'Music Library · 播放列表','<div class="choices">'+queue.map((s,i)=>btn(choose?'ready':'selectTrack',art(s.art)+'<span><b>'+esc(s.title)+'</b><small>'+esc(i?s.artist:'原创试听曲')+'</small></span>'+(i===current?icon('phones'):'')+(s.duration?'<time>'+fmt(s.duration)+'</time>':''),'row'+(current===i?' active':''),i)).join('')+'</div><div class="actions">'+btn(choose?'pickListen':'add',icon('folder')+'导入音乐')+(!choose?btn('pearl','转轮随身听','glass'):'')+'</div><p class="small">可多选或拖入音频。只在本页保留文件，刷新后可重新导入以找回旁注。</p>')
}
function pick(which){pickFrom=which;$('#files').value='';$('#files').click()}
$('#files').onchange=e=>importFiles([...e.target.files],pickFrom)
async function importFiles(files,why){
 const hits=[];for(const f of files){
 if(!f.type.startsWith('audio/')&&!/\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(f.name))continue
 const oldKey='local:'+f.name+'@'+f.size
 let key='fallback:'+f.name+'@'+f.size+'-'+f.lastModified
 try{
  if(crypto.subtle&&f.size<=128*1024*1024){
   const digest=await crypto.subtle.digest('SHA-256',await f.arrayBuffer())
   key='local:'+Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
  }
 }catch{}
 if(why==='restore'&&draftNote?.key===oldKey){
  notes.forEach(x=>{if(x.key===oldKey)x.key=key});save('notes',notes)
 }
 let i=queue.findIndex(t=>t.key===key)
 if(i<0){const bits=f.name.replace(/\.[^.]+$/,'').split(/\s[-–—]\s/),artist=bits.length>1?bits.shift():'本机音乐'
 i=queue.push({key,title:bits.join(' - '),artist,src:URL.createObjectURL(f),art:queue.length%9})-1}
 if(!hits.includes(i))hits.push(i)
 }
 if(mode==='note'){toast('先保存正在编辑的旁注。');return}
 if(!hits.length){toast('请选择 MP3、M4A、WAV 等本机音频');return}
 const i=hits[0]

 if(why==='restore'){if(draftNote&&hits.some(j=>queue[j].key===draftNote.key)){jump(draftNote);return}closeBox();toast('这份文件与原旁注不匹配，请重新选择原文件。');return}
 if(!audio.paused&&i!==current){selected=i;page('swap','切换音乐','<h2>'+esc(queue[i].title)+'</h2><p class="desc">已添加到本机队列，要中断当前歌曲吗？</p><div class="actions">'+btn('later','排到下一首')+btn('swap','现在播放','glass')+'</div>');return}
 closeBox();switchTo(i,true);toast(hits.length>1?'已导入 '+hits.length+' 首本机音乐':'已导入 · 仅在本机播放')
}
let dragDepth=0
document.addEventListener('dragenter',e=>{if(e.dataTransfer.types.includes('Files')){dragDepth++;$('#drop').hidden=false}})
document.addEventListener('dragover',e=>e.preventDefault());document.addEventListener('dragleave',()=>{if(--dragDepth<=0){dragDepth=0;$('#drop').hidden=true}})
document.addEventListener('drop',e=>{e.preventDefault();dragDepth=0;$('#drop').hidden=true;if(mode==='note'){toast('请先保存这条旁注');return}if(e.dataTransfer.files.length)importFiles([...e.dataTransfer.files],['listen','choose','ready'].includes(mode)?'listen':['restore','pair'].includes(mode)?mode:'add')})

function loadSong(){
 audio.src=song().src;audio.volume=volume;audio.load();refreshPearl()
 $('#artwork').style.cssText=artstyle(song().art);$('#title').textContent=song().title;$('#artist').textContent=song().artist
 $('#tune').textContent=song().title;$('#quietName').textContent=song().title;$('#seek').max=song().duration||0;$('#seek').value=0;syncTime();updatePlay();refreshMarks()
}
function play(){
 if(!$('#video').hidden)hideVideo()
 if(audio.error){audio.load()}
 const ref=song()
 return audio.play().then(()=>!audio.paused&&song()===ref).catch(e=>{if(song()===ref&&e.name!=='AbortError')toast(e.name==='NotAllowedError'?'请手动按播放键':'音频无法播放，请检查文件格式并换一首。');return false})
}
function switchTo(n,shouldPlay){
 if(n!==current){audio.pause();current=n;loadSong()}
 if(shouldPlay)return play()
}
function updatePlay(){all('.play').forEach(b=>{b.innerHTML=icon(audio.paused?'play':'pause');b.setAttribute('aria-label',audio.paused?'播放':'暂停')});document.body.classList.toggle('playing',!audio.paused)}
let lastTrack='',lastTick=0;function syncTime(){
 let t=now(),duration=audio.duration||song().duration||0
 if(!Number.isFinite(duration))duration=0
 if(lastTrack===song().key&&t>lastTick&&t-lastTick<1.75&&!audio.paused&&!modal.open&&$('#quiet').hidden){
 let memo=notes.find(n=>n.key===lastTrack&&n.time!==null&&n.time>=lastTick&&n.time<t)
 if(memo)toast(fmt(memo.time)+'　'+memo.text)
 }
 lastTrack=song().key;lastTick=t
 $('#total').textContent=fmt(duration);$('#elapsed').textContent=fmt(t)
 $('#seek').max=duration;$('#seek').value=t;$('#seek').style.setProperty('--prog',(duration?t*100/duration:0)+'%')
 $('#freqSeek').max=duration;$('#freqSeek').value=t;$('#counter').textContent=fmt(t)
 $('#freqBars').style.setProperty('--played',(duration?t*100/duration:0)+'%')
 if($('#pearlTime'))$('#pearlTime').textContent=fmt(t)+' / '+fmt(duration)

}
$('#freqSeek').oninput=$('#seek').oninput=e=>{audio.currentTime=+e.target.value;syncTime()}
audio.ontimeupdate=syncTime;audio.onloadedmetadata=()=>{song().duration=audio.duration;syncTime();refreshMarks()}
audio.onpause=audio.onplaying=audio.onplay=updatePlay
audio.onended=()=>{if(current+1<queue.length)switchTo(current+1,true);else updatePlay()}
audio.onerror=()=>{updatePlay();toast('音频加载失败，可重新导入本地文件。')}
function refreshPearl(){if($('#lcdRecord'))$('#lcdRecord').innerHTML=art(song().art)+'<div><b>'+esc(song().title)+'</b><small>'+esc(song().artist)+'</small></div>'}
function pearl(){
 closeBox();hideVideo();openPearl()
}
function refreshMarks(){
 $('#marks').innerHTML=notes.filter(x=>x.key===song().key&&x.time!==null).map(n=>'<button aria-label="旁注 '+fmt(n.time)+'" title="'+esc(n.text)+'" data-a="jump" data-j="'+n.id+'" class="bookmark" style="left:'+Math.min(100,n.time*100/(song().duration||105))+'%"></button>').join('')
}
function titleBar(n){return '<div class="record">'+art(n.art)+'<div><h2>'+esc(n.title)+'</h2><p>'+esc(n.artist)+'</p></div></div>'}
function editNote(n){
 if(!n&&!$('#video').hidden)n=videoNote('')
 draftNote=n||{id:uid(),key:song().key,title:song().title,artist:song().artist,art:song().art,time:now(),text:'',author:name}
 n=draftNote
 page('note','A note in the song','<h2>把一句话留在歌里</h2>'+titleBar(n)+'<textarea id="line" rows="4" maxlength="360" placeholder="这一秒，你听见了什么？" aria-label="歌曲旁注">'+esc(n.text)+'</textarea><div class="meta"><label><input id="withTime" type="checkbox" '+(n.time!==null?'checked':'disabled')+'> '+(n.time!==null?'附上 '+fmt(n.time):n.video?'视频链接':'整首歌')+'</label><span>'+esc(n.author)+' · 仅本机可见</span></div><p class="small">'+(n.video?'保存到这支视频的链接。回看时重新打开官方播放器。':'只保存这句话和曲目信息。重新导入原文件后，仍可跳回这一秒。')+'</p><div class="actions">'+btn('close','取消')+btn('saveNote','保存到歌曲','glass')+'</div>')
 $('#line').focus()
}
function storeNote(){
 const t=$('#line').value.trim();if(!t){$('#line').placeholder='写点什么再保存吧。';$('#line').focus();return}
 const n={...draftNote,text:t,time:$('#withTime').checked?draftNote.time:null,date:new Date().toLocaleDateString('zh-CN')}
 notes=[n,...notes.filter(x=>x.id!==n.id)];const saved=save('notes',notes)
 refreshMarks();archive();toast(saved?'已留在 '+(n.time===null?n.title:fmt(n.time)):'浏览器存储不可用，仅本页保留')
}
function archive(){
 page('archive','Archive · 歌里的话','<h2>留在歌里的话</h2><p class="desc">你的私人旁注　/　'+notes.length+' 条</p><div class="noteList">'+notes.map(n=>'<article class="memo"><div class="row">'+art(n.art)+'<span><b>'+esc(n.title)+'</b><small>'+esc(n.author)+' · '+esc(n.date)+'</small></span>'+btn('jump',icon('play')+(n.time===null?(n.video?'预览':'整首'):fmt(n.time)),'stamp',n.id)+'</div><p>'+esc(n.text)+'</p><div class="manage">'+btn('editNote','编辑','textbtn',n.id)+btn('remove','删除','textbtn',n.id)+'</div></article>').join('')+'</div>'+(!notes.length?'<p class="quote">“我听见雪花的声音。”</p><p class="small">听到想记住的地方，按「留在歌里」。</p>':'')+'<div class="actions">'+btn('note',icon('write')+'在 '+fmt(now())+' 留一句','glass')+'</div>')
}
function jump(n){
 if(n.video){const info=parseVideoLink(n.video);if(info){mountVideo({...info,name:n.title,artist:n.artist});return}}
 let idx=queue.findIndex(s=>s.key===n.key)
 if(idx<0){draftNote=n;page('restore','重新找到这首歌',titleBar(n)+'<p class="desc">这首歌存在你的设备上。请重新选择当时的原文件。</p><div class="actions">'+btn('archive','返回')+btn('restore','选择本机文件','glass')+'</div>');return}
 closeBox();switchTo(idx,false);if(n.time!==null)audio.currentTime=n.time
 play();toast((n.time===null?'':fmt(n.time)+'　')+n.text)
}
const pairParams=new URLSearchParams(location.search)
function showChat(yes){if(yes)window.LDClub?.open();else window.LDClub?.close()}
function pairReset(){window.LDClub?.sourceChanged?.()}

function profile(){
 page('profile','Long Distance · 我们的地球村','<label for="nick">你在这里的名字</label><div class="nick"><input id="nick" maxlength="20" value="'+esc(name)+'">'+btn('saveName','保存','glass')+'</div><div class="choices">'+btn('lounge',icon('phones')+'<span>天涯共此时<small>公共留言、照片和共听</small></span>','row')+btn('archive',icon('write')+'我的歌曲旁注','row')+btn('quiet',icon('moon')+'纯听模式','row')+btn('touch',icon('touch')+'手感与声音','row')+btn('layout',icon('panels')+'还原窗口布局','row')+'<a class="studioLink" href="studio.html" target="_blank" rel="noopener">Studio　视觉与交互样板</a>'+'</div><p class="small">个人旁注、网名与导入的音频保存在本机。只有在共听室点击「发表」才会公开文字或所选附件。</p>')
}
function night(set){
 document.body.classList.toggle('midnight',set)
 $('#night').innerHTML=icon(set?'sun':'moon');$('#night').title=set?'Daydream · 日间模式':'Midnight · 深夜模式'
 earth.paint();if(!pairParams.has('sample'))save('night',set)
}
function quiet(){
 showChat(false); closeBox();hideVideo();$('#quiet').hidden=!$('#quiet').hidden;$('#club').inert=!$('#quiet').hidden;$('#pearl').inert=!$('#quiet').hidden;wake();if(!$('#quiet').hidden)$('#quiet [data-a=quiet]').focus()
}
let sleep
function wake(){if(!$('#quiet').hidden){$('#quiet').classList.remove('asleep');clearTimeout(sleep);sleep=setTimeout(()=>$('#quiet').classList.add('asleep'),3500)}}
$('#quiet').onpointermove=$('#quiet').onpointerdown=wake
function stepTrack(d){
 if(queue.length<2){if(d<0&&now()>2)audio.currentTime=0;else queueUI();return}
 switchTo((current+queue.length+d)%queue.length,true)
}
function toggleChat(){showChat(!chatOpen)}
const actions={
 close:closeBox,world,archive,night:()=>{const dark=!document.body.classList.contains('midnight');night(dark);if(!pairParams.has('sample'))save('orbitLights',dark)},profile,quiet,pearl,lounge:toggleChat,chatOnly:listen,
 home:()=>{resetLayout();earth.focus(0)},
 mini:()=>{mini=!mini;$('.radio').hidden=mini;$('#showRadio').hidden=!mini;$('#showRadio').textContent=here().city+' · '+here().name;earth.paint()},
 info:()=>page('info','城市电台 · 编辑选曲',intro(here())+'<p class="small">每座城市有一页留言簿。去看看大家都在听什么。</p><div class="actions">'+btn('listen','去城市留言','glass')+'</div>'),
 scope:(j,b)=>{all('.tab').forEach(x=>x.classList.toggle('active',x===b));results()},
 city:j=>chooseCity(+j),spin:()=>chooseCity((sel+1+Math.floor(Math.random()*(fans.length-1)))%fans.length,true),
 prevCity:()=>chooseCity((sel+fans.length-1)%fans.length),nextCity:()=>chooseCity((sel+1)%fans.length),
 listen,
 saveName:()=>{name=$('#nick').value.trim();$('#user').textContent=name||'网名';save('name',name);closeBox()},

 queue:()=>queueUI(),listPick:()=>queueUI(true),selectTrack:j=>{closeBox();switchTo(+j,true)},
 add:()=>pick('add'),pickListen:()=>pick('listen'),restore:()=>pick('restore'),swap:()=>{closeBox();switchTo(selected,true)},later:()=>{let track=queue.splice(selected,1)[0];if(selected<current)current--;queue.splice(current+1,0,track);closeBox();toast('已排到下一首')},
 play:()=>audio.paused?play():audio.pause(),prev:()=>stepTrack(-1),next:()=>stepTrack(1),note:()=>editNote(),saveNote:storeNote,

 editNote:j=>editNote(notes.find(n=>n.id===j)),jump:j=>jump(notes.find(n=>n.id===j)),
 remove:j=>page('confirm','移除旁注','<p>从本机删除这条旁注？</p><p class="quote">'+esc(notes.find(n=>n.id===j).text)+'</p><div class="actions">'+btn('archive','取消')+btn('confirmRemove','确认删除','glass',j)+'</div>'),
 confirmRemove:j=>{notes=notes.filter(n=>n.id!==j);save('notes',notes);refreshMarks();archive()}
}
if(window.visualViewport){
 const sizeChat=()=>{let v=window.visualViewport,offset=Math.max(0,innerHeight-v.height-v.offsetTop);document.body.style.setProperty('--visible',v.height+'px');document.body.style.setProperty('--keyboard',offset+'px');document.body.classList.toggle('keyboard',offset>90&&chatOpen)}
 visualViewport.addEventListener('resize',sizeChat);visualViewport.addEventListener('scroll',sizeChat)
}

document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(!b)return
 if(b.dataset.a!=='testTouch'&&b.dataset.a!=='quiet'&&!b.closest('#quiet'))tactile.strike()
 actions[b.dataset.a]?.(b.dataset.j,b)
})
document.addEventListener('keydown',e=>{
 if(!$('#quiet').hidden){wake();if(e.key==='Escape')quiet();return}
 if(e.target.matches('input,textarea')||modal.open||e.isComposing)return
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();actions.play()}
 if(e.key==='Escape'){
  if(!$('#video').hidden)hideVideo()
  else if(!$('#pearl').hidden)actions.hidePearl()
  else if(document.body.classList.contains('theater'))actions.full()
  else if(chatOpen)showChat(false)
  else if(document.body.classList.contains('focused'))actions.focus()
 }
 if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.repeat){if(e.code==='KeyF')actions.full();if(e.code==='KeyH')actions.focus()}
})
window.addEventListener('storage',e=>{if(e.key==='ld.notes'){notes=read('notes',[]);refreshMarks();if(mode==='archive')archive()}})
$('#user').textContent=name||'网名';fanUI(0);earth=makeEarth($('#surface'),fans,fanUI);const fromGalaxy=!pairParams.has('view')||['sky','galaxy','stars','clusters'].includes(pairParams.get('view'))
night(fromGalaxy?read('orbitLights',true):read('night',false));loadSong()

