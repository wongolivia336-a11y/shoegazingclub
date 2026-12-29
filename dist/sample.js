'use strict'

// A plate spans one world unit horizontally. Light is the original sRGB
// luma, without a display curve. Keep it independent of the feather and
// transparency so dark points can still fly back into the galaxy.
function sampleSilverPlate({data,width,height},options={}){
 const count=options.count??158000,aspect=width/height,trio=options.trio===true
 if(!Number.isSafeInteger(count)||count<0||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||
    width<1||height<1||!data||data.length<4*width*height)throw new RangeError('Expected an RGBA plate and integer sample count')
 const positions=new Float32Array(count*3),tones=new Float32Array(count*3)
 const sat=x=>Math.min(1,Math.max(0,x))
 function smooth(lo,hi,x){const f=sat((x-lo)/(hi-lo));return f*f*(3-2*f)}

 // Integrate a small, linear-light-independent height guide. Smooth at two
 // radii so the grain of the film is never mistaken for surface geometry.
 const w=Math.max(12,Math.round(160*Math.min(1,aspect)))
 const h=Math.max(12,Math.round(160*Math.min(1,1/aspect)))
 const stride=w+1,sum=new Float64Array(stride*(h+1))
 const relief=new Float32Array(w*h),feather=new Float32Array(w*h)
 for(let y=0;y<h;y++){
  const top=Math.floor(y*height/h),bottom=Math.max(top+1,Math.floor((y+1)*height/h))
  let row=0
  for(let x=0;x<w;x++){
   const left=Math.floor(x*width/w),right=Math.max(left+1,Math.floor((x+1)*width/w))
   let l=0
   for(let v=top;v<bottom;v++){
    for(let k=(v*width+left)*4,end=(v*width+right)*4;k<end;k+=4)
     l+=(.2126*data[k]+.7152*data[k+1]+.0722*data[k+2])*data[k+3]
   }
   row+=l/(65025*(right-left)*(bottom-top))
   const at=(y+1)*stride+x+1
   sum[at]=sum[at-stride]+row
  }
 }
 function mean(x,y,r){
  const a=Math.max(0,x-r),b=Math.min(w,x+r+1),c=Math.max(0,y-r),d=Math.min(h,y+r+1)
  return (sum[d*stride+b]-sum[c*stride+b]-sum[d*stride+a]+sum[c*stride+a])/((b-a)*(d-c))
 }
 function dome(x,y,cx,cy,rx,ry){
  const dx=(x-cx)/rx,dy=(y-cy)/ry
  return smooth(1,0,dx*dx+dy*dy)
 }
 function join(a,b){
  const k=Math.max(0,.034-Math.abs(a-b))
  return Math.max(a,b)+k*k/.136
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w,v=(y+.5)/h,X=u*2-1,Y=v*2-1
  const r=X*X+Y*Y,close=mean(x,y,1),broad=mean(x,y,6)
  let z
  if(trio){
   // Hand-shaped depth cues for the fictional trio only. The singer sits
   // in front of two players, with the window on the rear plane.
   const left=join(.098*dome(u,v,.257,.342,.19,.35),.079*dome(u,v,.17,.86,.31,.48))
   const right=join(.084*dome(u,v,.752,.321,.213,.38),.056*dome(u,v,.85,.83,.32,.46))
   const front=join(.153*dome(u,v,.513,.489,.191,.373),.122*dome(u,v,.511,.96,.315,.473))
   z=-.082+join(front,join(left,right))+.012*dome(u,v,.518,.54,.047,.107)
   z+=.021*(broad-.33)+.017*(close-broad)
  }else{
   // A soft convex relief for an arbitrary single exposure. This is an
   // artistic depth estimate, not a metric reconstruction of the scene.
   z=.041-.111*smooth(0,1.05,r)+.057*(broad-.42)+.037*(close-broad)
  }
  const wave=.054*Math.sin(X*8+Y*3)*Math.sin(Y*9-X*4)+.027*Math.sin(19*X+12*Y)+.013*Math.cos(27*X-31*Y)
  const edge=r-(trio?.22:.57)*X*X*Y*Y+wave+.035*(.42-broad)
  const i=x+y*w
  feather[i]=(1-smooth(trio?.44:.55,trio?1.02:1.15,edge))*(1-smooth(.81,.996,Math.max(Math.abs(X),Math.abs(Y))))
  relief[i]=z
 }
 function mix4(arr,k,f,g){
  return (arr[k]*(1-f)+arr[k+1]*f)*(1-g)+(arr[k+w]*(1-f)+arr[k+w+1]*f)*g
 }
 let seed=0x35907a2d
 function random(){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5
  return (seed>>>0)/4294967296
 }
 // A jittered R2 sequence. Every drawRange prefix covers the full plate,
 // including the lower counts used by the software renderer.
 const jitter=.55/Math.sqrt(Math.max(1,count)*aspect)
 let sx=.5,sy=.5
 for(let i=0;i<3*count;i+=3){
  sx+=.7548776662466927;sy+=.5698402909980532
  if(sx>=1)sx--
  if(sy>=1)sy--
  let u=sx+(random()-.5)*jitter,v=sy+(random()-.5)*jitter*aspect
  u-=Math.floor(u);v-=Math.floor(v)
  const gx=Math.min(w-1,Math.max(0,u*w-.5)),gy=Math.min(h-1,Math.max(0,v*h-.5))
  const ix=Math.min(w-2,gx|0),iy=Math.min(h-2,gy|0),at=ix+w*iy
  const a=mix4(feather,at,gx-ix,gy-iy),z=mix4(relief,at,gx-ix,gy-iy)
  positions[i]=u-.5;positions[i+1]=(.5-v)/aspect
  positions[i+2]=Math.min(.1,Math.max(-.1,z+(random()+random()-1)*(.003+.012*(1-a))))

  // Interpolate premultiplied RGBA, then separate coverage from brightness.
  const x=Math.min(width-1,Math.max(0,u*width-.5)),y=Math.min(height-1,Math.max(0,v*height-.5))
  const x0=x|0,y0=y|0,fx=x-x0,fy=y-y0
  const p=(x0+y0*width)*4,q=p+(x0+1<width?4:0)
  const m=p+(y0+1<height?4*width:0),n=m+q-p
  const wa=(1-fx)*(1-fy)*data[p+3],wb=fx*(1-fy)*data[q+3]
  const wc=(1-fx)*fy*data[m+3],wd=fx*fy*data[n+3]
  const alpha=wa+wb+wc+wd,scale=alpha>0?1/(255*alpha):0
  const red=(data[p]*wa+data[q]*wb+data[m]*wc+data[n]*wd)*scale
  const green=(data[p+1]*wa+data[q+1]*wb+data[m+1]*wc+data[n+1]*wd)*scale
  const blue=(data[p+2]*wa+data[q+2]*wb+data[m+2]*wc+data[n+2]*wd)*scale
  tones[i]=.2126*red+.7152*green+.0722*blue
  tones[i+1]=a*alpha/255
  tones[i+2]=.5+.5*(red-blue)
 }
 return {positions,tones,count,aspect}
}
