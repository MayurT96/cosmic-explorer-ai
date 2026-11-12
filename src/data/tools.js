import { fmtN } from '../lib/format.js';

function fmtDur(h){
  const s=h*3600;
  if(s<90)return Math.round(s)+' seconds';
  if(s<5400)return (s/60).toFixed(1)+' minutes';
  if(h<48)return h.toFixed(1)+' hours';
  const d=h/24;
  if(d<730)return fmtN(Math.round(d))+' days';
  const y=d/365.25;
  return (y<100?y.toFixed(1):fmtN(Math.round(y)))+' years';
}
const SPEEDS={car:100,jet:900,voyager:17*3600,light:299792*3600};

export { fmtDur, SPEEDS };
