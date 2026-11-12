import * as THREE from 'three';
import { mix, clamp } from '../lib/format.js';

function h3(x,y,z,s){let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177)^Math.imul(s,2246822519);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296}
function vnoise(x,y,z,s){
  const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi;
  const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf),l=(a,b,t)=>a+(b-a)*t;
  return l(
    l(l(h3(xi,yi,zi,s),h3(xi+1,yi,zi,s),u),l(h3(xi,yi+1,zi,s),h3(xi+1,yi+1,zi,s),u),v),
    l(l(h3(xi,yi,zi+1,s),h3(xi+1,yi,zi+1,s),u),l(h3(xi,yi+1,zi+1,s),h3(xi+1,yi+1,zi+1,s),u),v),w);
}
function fbm(x,y,z,s,o){let a=.5,f=1,t=0,n=0;for(let i=0;i<o;i++){t+=a*vnoise(x*f,y*f,z*f,s+i);n+=a;a*=.5;f*=2}return t/n}
const TEXFN={
 sun:(x,y,z)=>{const n=fbm(x*3,y*3,z*3,1,5),g=fbm(x*9,y*9,z*9,7,2);return mix([255,140,25],[255,238,160],clamp(n*1.3-.1+(g-.5)*.4))},
 mercury:(x,y,z)=>{const n=fbm(x*4,y*4,z*4,2,5),v=70+clamp(.3+n*.7)*110;return [v*1.04,v,v*.94]},
 venus:(x,y,z)=>{const w=fbm(x*1.6,y*3.2,z*1.6,3,3),n=fbm(x*2+w*2,y*5+w,z*2+w*2,4,4);return mix([196,150,86],[240,212,150],clamp(n*1.25-.1))},
 earth:(x,y,z,lat)=>{
   const e=fbm(x*2+3,y*2,z*2,11,5),thr=.52,al=Math.abs(lat);
   if(al>1.25+(fbm(x*5,y*5,z*5,3,2)-.5)*.3)return [238,244,250];
   if(e<thr)return mix([64,150,210],[8,36,104],clamp((thr-e)/.22));
   const t=clamp((e-thr)/.2),dry=fbm(x*3+9,y*3,z*3,21,3),base=mix([68,138,74],[148,122,74],clamp(t*.8+(dry-.5)*.9));
   return t>.8?mix(base,[214,214,206],clamp((t-.8)*3)):base;
 },
 clouds:(x,y,z)=>{const n=fbm(x*3,y*3,z*3,31,5);return [255,255,255,clamp((n-.48)*3.2)*215]},
 mars:(x,y,z,lat)=>{
   const n=fbm(x*3,y*3,z*3,17,5);let c=mix([156,74,42],[210,124,68],clamp(n*1.3-.1));
   const d=fbm(x*1.6+4,y*1.6,z*1.6,18,3);if(d<.44)c=mix(c,[96,52,38],clamp((.44-d)*5));
   if(Math.abs(lat)>1.4+(n-.5)*.15)c=mix(c,[240,240,245],.85);return c;
 },
 jupiter:(x,y,z,lat,lon)=>{
   const w=fbm(x*2.5,y*1.2,z*2.5,5,3),b=Math.sin(lat*13+w*3.2)*.5+.5,f=fbm(x*6,y*14,z*6,6,3),v=clamp(b*.8+f*.35-.1);
   let c=v<.5?mix([122,78,52],[196,146,100],v*2):mix([196,146,100],[243,229,205],(v-.5)*2);
   const dl=(lon-4)/.33,dtt=(lat+.38)/.13,d=Math.sqrt(dl*dl+dtt*dtt);
   if(d<1.35)c=mix(c,[184,72,48],clamp(1.35-d)*.9);return c;
 },
 saturn:(x,y,z,lat)=>{const w=fbm(x*2,y,z*2,12,3),b=Math.sin(lat*11+w*2.5)*.5+.5;return mix([190,160,110],[238,218,170],clamp(b*.8+(fbm(x*5,y*12,z*5,13,2)-.5)*.3))},
 uranus:(x,y,z,lat)=>mix([138,205,214],[168,226,232],clamp(Math.sin(lat*8)*.25+.5+(fbm(x*3,y*3,z*3,14,3)-.5)*.2)),
 neptune:(x,y,z,lat)=>{
   const w=fbm(x*2.2,y*1.5,z*2.2,15,4),b=Math.sin(lat*9+w*3)*.5+.5;let c=mix([34,66,176],[66,114,224],clamp(b*.7+w*.3));
   const s=fbm(x*7,y*18,z*7,16,3);if(s>.62)c=mix(c,[200,220,255],clamp((s-.62)*3));return c;
 },
 pluto:(x,y,z,lat,lon)=>{
   const n=fbm(x*4,y*4,z*4,19,5);let c=mix([120,92,74],[196,170,142],clamp(n*1.3-.05));
   const dl=(lon-3.2)/.7,dt=lat/.5,d=Math.sqrt(dl*dl+dt*dt);
   if(d<1)c=mix(c,[240,228,214],clamp((1-d)*1.6));return c;
 }
};
function makeTexture(fn){
  const w=512,h=256,c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d'),img=g.createImageData(w,h),d=img.data;
  for(let y=0;y<h;y++){
    const lat=(.5-(y+.5)/h)*Math.PI,cl=Math.cos(lat),sl=Math.sin(lat);
    for(let x=0;x<w;x++){
      const lon=((x+.5)/w)*Math.PI*2,col=fn(cl*Math.cos(lon),sl,cl*Math.sin(lon),lat,lon),i=(y*w+x)*4;
      d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=col.length>3?col[3]:255;
    }
  }
  g.putImageData(img,0,0);
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
}
function ringTexture(){
  const c=document.createElement('canvas');c.width=512;c.height=2;
  const g=c.getContext('2d'),img=g.createImageData(512,2);
  for(let x=0;x<512;x++){
    const t=x/511;let a=0;
    if(t>.04)a=.55+.35*Math.sin(t*90)*Math.sin(t*37+1)+.1*(vnoise(t*60,0,0,5)-.5);
    if(t>.5&&t<.57)a*=.08;
    if(t<.12)a*=.4;
    if(t>.9)a*=Math.max(0,(1-t)/.1);
    a=clamp(a);
    const col=mix([170,150,115],[226,208,168],clamp(vnoise(t*30,1,2,9)));
    for(let y=0;y<2;y++){const i=(y*512+x)*4;img.data[i]=col[0];img.data[i+1]=col[1];img.data[i+2]=col[2];img.data[i+3]=a*235}
  }
  g.putImageData(img,0,0);return new THREE.CanvasTexture(c);
}


export { TEXFN, makeTexture, ringTexture, vnoise };
