// Off-axis exposure of a distant dust lane. This is the far plane only.
// Run from the repo root with: sh studio/plates.sh
#include <cstdio>
#include <cstdint>
#include <algorithm>
#include <cmath>
#include <vector>
#include <random>
using namespace std;
using Field=vector<float>;
mt19937 rng(97771);
double u(){return (rng()+.5)/4294967296.;}
double g(){static normal_distribution<double> gaussian(0,1);return gaussian(rng);}
double sq(double a){return a*a;}
double haze(double a){return exp(-a*a);}
int W,H;
Field energy;
void plot(double x,double y,double strength,double size){
  x+=W/2;y+=H/2;
  if(x<-20||x>W+20||y<-20||y>H+20)return;
  int r=int(size*2+1);
  for(int j=max(0,int(y)-r);j<=min(H-1,int(y)+r);j++){
    double d=sq((j-y)/size);
    for(int i=max(0,int(x)-r);i<=min(W-1,int(x)+r);i++){
      double b=sq((i-x)/size)+d;
      if (b<5)energy[i+j*W]+=strength*exp(-b);
    }
  }
}
void blur(Field& f,int radius){
  Field b(f.size());
  for(int k=0;k<3;k++){
    for(int j=0;j<H;j++){
      int n=j*W;double sum=0;for(int k=1;k<=radius;k++)sum+=f[n+k];
      for(int i=-radius;i<W;i++){
        sum+=f[n+W-1-abs(W-1-i-radius)];
        if(i>=0){b[n+i]=sum/(2*radius+1); sum-=f[n+abs(i-radius)];}
      }
    }
    for(int i=0;i<W;i++){
      double sum=0;for(int k=1;k<=radius;k++)sum+=f[i+k*W];
      for(int j=-radius;j<H;j++){
        sum+=b[i+(H-1-abs(H-1-j-radius))*W];
        if(j>=0){f[i+j*W]=sum/(2*radius+1);sum-=b[i+abs(j-radius)*W];}
      }
    }
  }
}
void write(const char* name, bool isolated=false){
  Field A(energy),B(energy),C(energy),D(energy);
  blur(A,3);blur(B,16);blur(C,57);blur(D,150);
  FILE* file=fopen(name,"wb");fprintf(file,"P6\n%d %d\n255\n",W,H);
  for(int n=0;n<W*H;n++){
    double x=double(n%W)/W-.5,y=double(n/W)/H-.5;
    double e=energy[n],h=A[n]*.28+B[n]*.38+C[n]*.47+D[n]*.48;
    double base=isolated?0:(.009+.014*haze((x+.1)*1.6)*haze((y-.1)*2.7));
    double v=(isolated?1:1-.40*(1.-haze(y*3.6)))*(1.14*e+h);
    double grain=g()*(.0024+.013*min(1.,v*1.65));
    auto component=[&](double film,double fog,double lift){
      double f=v*film+h*fog;
      return int(clamp(255*(base*lift + grain + (1-exp(-f*1.4))),0.,255.)+.5);
    };
    putc(component(.83,-.15,.77),file);
    putc(component(.89,-.13,.94),file);
    putc(component(1.08,.18,1.6),file);
  }
  fclose(file);
}
void sky(){
  W=2560;H=1440;energy.assign(W*H,0);
  // Clustered caustics at differently focused distances from the sensor.
  for(int i=0;i<22000;i++){
    double a=u()*2.4-1.2,b=g(),c=g(),d=g(),hot=exp(g()*1.23-.93);
    double s=.002+pow(u(),2)*.056;
    double stretch=.3+u()*2.3;
    int m=20+int(280*pow(u(),2));
    for(int j=0;j<m;j++){
      double t=a+g()*s*stretch, scatter=pow(u(),2);
      double y=b*.078+g()*(.002+s*.82)+g()*.095*scatter;
      double depth=c*.078+g()*.045;
      double amp=.084*hot*(.41+1.07*haze((t+.402)*6.5)+.99*haze((t-.49)*8)+.47*haze((t-.71)*9.1));
      double py= y*(.75+.23*cos(t*6+.9)) + .051*sin(t*5.5+2.4) + .04*sin(t*9.4+depth*6+.1) + .06*depth;
      py+=.056*sin(y*18+6.2*t+depth*4+.33)+.025*sin(y*32+t*16-3.8*depth+1.3);
      py+=.01*sin(39*t+13*y+depth*7)+.004*sin(28*t+py*115+depth*22);
      double px=t+.029*sin(13*py+11*t+depth*3)+.009*cos(19*py+depth*5);
      py+=.028*sin(t*2.3+3.4)+.012*sin(t*12+depth*17)+.009*sin(15*py+13*depth+32*t);
      double l=exp(g()*1.52-1.15)*amp*(.75+.25*cos(t*33+d));
      double size=.42+.59*sq(u())+.15*abs(depth);
      if(u()<.008){size*=2.4;l*=1.3;}
      plot(px*H,(-px*.35+py)*H,l,size);
    }
  }
  // Fine dispersing strata, with no single circular orbit.
  for(int i=0;i<180;i++){
    double b=g()*.085,c=g(),z=g()*.034,p=pow(u(),3),f=u()*7;
    for(int j=0;j<3100;j++){
      double x=(u()-.5)*2;
      double amp=.019*(.27+haze((x-.39)*7)+haze((x+.41)*10));
      double y=.056*sin(x*6.8+1.11+c*.57)+.057*sin(x*3.7-1.6+z*4)+b*(.72+.4*cos(7*x)) +.02*cos(31*x+f)*p;
      y+=g()*(.002+p*.07+.008*abs(c));
      plot(x*H,(-.35*x+y)*H,exp(1.15*g()-.72)*amp,.6+u()*.27);
    }
  }
  for(int i=0;i<105000;i++){
    double x=u()-.5,y=u()-.5,m=pow(u(),9),r=.37+.64*u()+m*.6;
    double e=(.006+.08*m)*exp(g()*1.25-.54);
    plot(x*W,y*H,e,r);
    if(e>.18)plot(x*W,y*H,e*.046,r*4);
  }
  for(int i=0;i<410;i++){
    double x=(u()-.5)*W,y=(u()-.5)*H,r=.6+u()*1.6;
    double e=.18+sq(u())*1.25;
    plot(x,y,e,r);plot(x,y,e*.11,2*r);plot(x,y,e*.04,6*r);
  }
  write("lane.ppm");
}
void globe(){
  W=H=1400;energy.assign(W*H,0);
  FILE* f=fopen("dist/shell.bin","rb");int16_t a[4];
  while(fread(a,2,4,f)==4){
    double x=a[0]/16384.,y=a[1]/16384.,z=a[2]/16384.,l=a[3]/16384.;
    double r=sqrt(x*x+y*y+z*z);
    double facing=abs(z/r);
    double intensity=(.048+.95*pow(1.-pow(facing,.9),2.))*(.87+z*.4);
    intensity*=.85+.35*cos(atan2(y,x)*2-.8);
    double size=.52+.91*pow(u(),3.);
    plot(510*x,-510*y,intensity*l*.96,size);
  }
  fclose(f);
  write("veil.ppm",true);
}
int main(){sky();globe();}
