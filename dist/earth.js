// Land is sampled on equal-distance latitude rings and projected into the acrylic shell.
function makeEarth(root,cities,onPick){
 const g=root.querySelector('canvas'),ctx=g.getContext('2d'),pins=root.querySelector('#pins');
 const leader=document.querySelector('#leader'), path=leader.firstElementChild, dot=leader.lastElementChild;
 const pi=Math.PI,rad=pi/180, sin=Math.sin,cos=Math.cos;
 let lon=151,lat=18,sel=0,drag,anim=0,land=new Float32Array(),foil=0,raf=0,active=0
 const points=cities.map((c,i)=>{
  let b=document.createElement('button');b.className='pin';b.dataset.name=c.city;b.tabIndex=0;b.setAttribute('aria-label',c.city+' · '+c.name);pins.append(b)
  b.onclick=e=>{e.stopPropagation();if(!slide)focus(i)};
  let y=c.lat*rad;return {b,cos:cos(y),sin:sin(y),x:c.lon*rad}
 })
 const map=new Image();map.onload=()=>{
   let z=document.createElement('canvas');z.width=map.width;z.height=map.height;let v=z.getContext('2d');v.drawImage(map,0,0)
   const alpha=v.getImageData(0,0,z.width,z.height).data,xyz=[]
   const step=.00945;for(let i=0;i<pi/step;i++){
    let a=i*step-pi/2,co=cos(a),si=sin(a),num=Math.round(pi*2*co/step);
    for(let j=0;j<num;j++){
      let k=(j+.5*(i%2))/num;let t=k*2*pi-pi
      if(alpha[4*(Math.floor((1-i*step/pi)*z.height)*z.width+Math.floor(k*z.width))+3]>98) xyz.push(sin(t)*co,si,cos(t)*co)
    }
   }
   land=new Float32Array(xyz);paint()
 };map.src='land.png'
 function drawGrid(cx,r,ax,ay){
   const a=sin(ay),b=cos(ay)
   ctx.lineWidth=Math.max(.85,r/360);ctx.strokeStyle='rgba(255,253,255,.66)';ctx.beginPath()
   function seg(meridian,angle){
    let u=false
    for(let k=meridian?-90:-180;k<=(meridian?90:180);k+=2){
     const l=meridian?angle:k*rad,f=meridian?k*rad:angle
     let d=cos(f)*cos(l),z=d*b+sin(f)*a
     if(z<.008){u=false;continue}
     let x=cx+r*cos(f)*sin(l),y=cx-r*(sin(f)*b-d*a)
     if(u)ctx.lineTo(x,y);else ctx.moveTo(x,y);u=true
    }
   }
   for(let i=-180;i<180;i+=20)seg(true,i*rad-ax)
   for(let i=-80;i<90;i+=20)seg(false,i*rad)
   ctx.stroke()
 }
 function paint(){
   let w=root.offsetWidth,sz=Math.max(400,Math.round(w*Math.min(2.3,devicePixelRatio+0.6)))
   if(g.width!==sz)g.width=g.height=sz
   let c=sz/2,r=c*.98,X=lon*rad,Y=lat*rad,a=sin(X),b=cos(X),u=sin(Y),v=cos(Y)
   ctx.clearRect(0,0,sz,sz)
   ctx.fillStyle=document.body.classList.contains('midnight')?'rgba(192,193,254,.76)':'rgba(52,61,136,.76)'
   const s=r*.008
   for(let k=0;k<land.length;k+=3){
    let h=land[k]*a+land[k+2]*b,z=h*v+land[k+1]*u;if(z<=.015)continue
    let x=(land[k]*b-land[k+2]*a)*r,y=(h*u-land[k+1]*v)*r
    const size=s*(.56+.53*z)
    ctx.fillRect(c+x-size/2,c+y-size/2,size,size)
   }
   drawGrid(c,r,X,Y)
   let found=false,best=-1,nearest=0
   points.forEach(({b,cos:co,sin:si,x},i)=>{
     const l=x-X,h=co*cos(l),z=h*v+si*u
     if(z>best){best=z;nearest=i}
     b.hidden=z<.09;b.classList.toggle('active',sel===i)
     if(b.hidden)return
     const nx=.5+.49*co*sin(l),ny=.5+.49*(h*u-si*v)
     b.style.left=nx*100+'%';b.style.top=ny*100+'%';b.style.zIndex=i===sel?4:2
     if(i===sel){found=true;line(nx,ny)}
   })
   leader.style.display=found&&!drag&&!document.querySelector('.radio').hidden?'':'none'
   return nearest
 }
 function line(nx,ny){
   let f=document.querySelector('.radio').getBoundingClientRect(),q=leader.getBoundingClientRect(),s=root.getBoundingClientRect()
   const l=f.right-q.left-2, t=f.top+f.height*.34-q.top,x=s.x-q.x+nx*s.width,y=s.y-q.y+ny*s.height
   let mid=l+Math.max(8,(x-l)*.68)
   path.setAttribute('d','M'+l+' '+t+'L'+mid+' '+t+'L'+(x-8)+' '+y)
   dot.setAttribute('cx',l);dot.setAttribute('cy',t)
 }
 const norm=t=>((t%360)+540)%360-180
 function focus(i,spin=false){
   cancelAnimationFrame(raf);sel=i;onPick(sel)
   const c=cities[i],dx=norm(c.lon+12-lon)+(spin?360:0),dy=c.lat*.74-8-lat,L=lon,P=lat,begin=performance.now(),ms=matchMedia('(prefers-reduced-motion: reduce)').matches?1:spin?1190:680
   const go=now=>{
    const t=Math.min(1,(now-begin)/ms),k=t*t*(3-2*t)
    lon=L+k*dx;lat=P+k*dy;paint()
    if(t<1)raf=requestAnimationFrame(go);else{lon=norm(lon);paint()}
   };raf=requestAnimationFrame(go)
 }
 let slide=false;
 for(const item of [root,document.querySelector('#roller')]){
  item.addEventListener('pointerdown',e=>{
    if(e.button!==0)return
    cancelAnimationFrame(raf);slide=false;drag={x:e.clientX,y:e.clientY,lon,lat,el:item,id:e.pointerId}
  })
  item.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return
   let x=e.clientX-drag.x,y=e.clientY-drag.y
   if(!slide&&Math.hypot(x,y)<4)return
   if(!slide){item.setPointerCapture(e.pointerId);slide=true}
   let k=190/root.offsetWidth
   lon=drag.lon-x*k*(item===root?1:2)
   lat=Math.max(-62,Math.min(69,drag.lat+(item===root?y*k:0)));cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)
  })
  function end(e){
   if(!drag)return;drag=null
   if(slide){sel=paint();onPick(sel);paint();setTimeout(()=>slide=false,50)}
  }
  item.addEventListener('pointerup',end);item.addEventListener('pointercancel',end)
  item.addEventListener('click',e=>{if(slide){e.stopPropagation();e.preventDefault()}},true)
 }
 root.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();focus((sel+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+points.length)%points.length)}}
 new ResizeObserver(paint).observe(root);new ResizeObserver(paint).observe(document.querySelector('.left'))
 return {focus,paint}
}
