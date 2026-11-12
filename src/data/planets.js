import { fmtN } from '../lib/format.js';

const SOLAR=[
 {id:'sun',name:'Sun',type:'Star (G-type yellow dwarf)',color:'#ffb43a',r:5,a:0,w:0,spin:.05,tilt:0,phase:0,
  blurb:'The star at the centre of the Solar System. It holds about 99.9% of the system’s mass.',
  stats:[['Diameter','1,391,400 km'],['Surface temperature','about 5,500 °C'],['Core temperature','about 15 million °C'],['Age','about 4.6 billion years'],['Spectral type','G2V']]},
 {id:'mercury',name:'Mercury',type:'Terrestrial planet',color:'#9a948c',r:.55,a:9,w:.22,spin:.05,tilt:0,phase:.5,
  blurb:'The smallest planet and the closest to the Sun. It has almost no atmosphere, so temperatures swing from scorching days to freezing nights.',
  d:4879,distM:'57.9',au:.39,temp:'167 °C',moons:'0',year:'88 Earth days',rot:'58.6 Earth days',g:3.7,periodD:88,hz:'hot'},
 {id:'venus',name:'Venus',type:'Terrestrial planet',color:'#e0b86a',r:1.0,a:13,w:.16,spin:-.04,tilt:177,phase:2.1,
  blurb:'Close to Earth in size, but wrapped in thick clouds and a dense carbon dioxide atmosphere that makes it the hottest planet.',
  d:12104,distM:'108.2',au:.72,temp:'464 °C',moons:'0',year:'224.7 Earth days',rot:'243 Earth days (backwards)',g:8.9,periodD:224.7,hz:'hot'},
 {id:'earth',name:'Earth',type:'Terrestrial planet',color:'#3b82d6',r:1.05,a:18,w:.125,spin:.6,tilt:23.4,phase:4.0,
  blurb:'The third planet from the Sun and the only place known to host life. About 71% of its surface is covered by water.',
  d:12742,distM:'149.6',au:1,temp:'15 °C',moons:'1',year:'365.25 days',rot:'23.9 hours',g:9.8,periodD:365.25,hz:'in'},
 {id:'mars',name:'Mars',type:'Terrestrial planet',color:'#c8623c',r:.75,a:23,w:.1,spin:.58,tilt:25.2,phase:5.3,
  blurb:'A cold desert planet with a thin atmosphere, huge volcanoes and deep canyons. Robots have explored its surface for decades.',
  d:6779,distM:'227.9',au:1.52,temp:'−65 °C',moons:'2',year:'687 Earth days',rot:'24.6 hours',g:3.7,periodD:687,hz:'cold'},
 {id:'jupiter',name:'Jupiter',type:'Gas giant',color:'#d5a878',r:2.6,a:34,w:.055,spin:1.4,tilt:3.1,phase:1.2,
  blurb:'The largest planet, made mostly of hydrogen and helium. Its Great Red Spot is a storm that has raged for centuries.',
  d:139820,distM:'778.5',au:5.2,temp:'−110 °C (cloud tops)',moons:'95+',year:'11.9 Earth years',rot:'9.9 hours',g:24.8,periodD:4333,hz:'cold'},
 {id:'saturn',name:'Saturn',type:'Gas giant',color:'#e0c690',r:2.2,a:45,w:.04,spin:1.3,tilt:26.7,phase:3.3,
  blurb:'A gas giant famous for its wide, bright rings made mostly of water ice. It is the least dense planet in the Solar System.',
  d:116460,distM:'1,434',au:9.58,temp:'−140 °C (cloud tops)',moons:'270+',year:'29.4 Earth years',rot:'10.7 hours',g:10.4,periodD:10759,hz:'cold'},
 {id:'uranus',name:'Uranus',type:'Ice giant',color:'#8fd3dc',r:1.5,a:55,w:.028,spin:-.9,tilt:97.8,phase:.2,
  blurb:'An ice giant that spins on its side, tilted about 98 degrees. Methane in its atmosphere gives it a pale blue-green colour.',
  d:50724,distM:'2,871',au:19.2,temp:'−195 °C (cloud tops)',moons:'28',year:'84 Earth years',rot:'17.2 hours (backwards)',g:8.9,periodD:30687,hz:'cold'},
 {id:'neptune',name:'Neptune',type:'Ice giant',color:'#3f66d6',r:1.45,a:64,w:.021,spin:.95,tilt:28.3,phase:2.6,
  blurb:'The farthest planet from the Sun: dark, cold and windy, with some of the fastest winds in the Solar System.',
  d:49244,distM:'4,495',au:30.05,temp:'−200 °C (cloud tops)',moons:'16',year:'164.8 Earth years',rot:'16.1 hours',g:11.1,periodD:60190,hz:'cold'},
 {id:'pluto',name:'Pluto',type:'Dwarf planet',color:'#c9b8a6',r:.34,a:72,w:.016,spin:-.1,tilt:122.5,phase:1.0,
  blurb:'A small, icy dwarf planet in the Kuiper Belt. It was called the ninth planet until 2006. A heart-shaped plain of nitrogen ice covers part of its surface.',
  d:2377,distM:'5,906',au:39.5,temp:'−225 °C',moons:'5',year:'248 Earth years',rot:'6.4 Earth days (backwards)',g:.62,periodD:90560,hz:'cold'}
];
const statsOf=p=>p.stats||[['Diameter',fmtN(p.d)+' km'],['Distance from Sun',p.distM+' million km ('+p.au+' AU)'],['Average temperature',p.temp],['Moons',p.moons],['Year',p.year],['Rotation',p.rot],['Gravity',p.g+' m/s²']];

const FACTS={
 sun:['About 1.3 million Earths could fit inside the Sun.','Sunlight takes about 8 minutes and 20 seconds to reach Earth.'],
 mercury:['One Mercury day (sunrise to sunrise) lasts about 176 Earth days, longer than its year.','Mercury is the closest planet to the Sun but not the hottest. Venus is hotter.'],
 venus:['Venus spins backwards, so the Sun rises in the west.','Air pressure at the surface of Venus is about 90 times that on Earth.'],
 earth:['Earth is the only known world with liquid water on its surface.','The Moon drifts away from Earth by about 3.8 cm every year.'],
 mars:['Olympus Mons is the tallest known volcano in the Solar System, about 22 km high.','Sunsets on Mars look blue.'],
 jupiter:['More than 1,300 Earths could fit inside Jupiter.','The Great Red Spot has been observed since at least the 1800s and is slowly shrinking.'],
 saturn:['Saturn’s rings are huge but thin, often just tens of metres thick.','Saturn’s moon Titan has lakes of liquid methane and ethane.'],
 uranus:['Uranus was the first planet found with a telescope, by William Herschel in 1781.','Each season on Uranus lasts about 21 Earth years.'],
 neptune:['Neptune was predicted by mathematics before anyone saw it, and found in 1846.','Neptune completed its first full orbit since discovery in 2011.'],
 pluto:['Pluto became a dwarf planet in 2006 after a decision by the International Astronomical Union.','NASA’s New Horizons spacecraft flew past Pluto in 2015.']
};
const randFact=id=>{const f=FACTS[id]||[''];return f[Math.floor(Math.random()*f.length)]};
const EXO=[
 {id:'proxima-b',name:'Proxima Centauri b',host:'Proxima Centauri',star:'#ff6a4a',type:'Terrestrial (minimum mass 1.07 Earths)',radiusE:null,periodD:11.19,au:.0485,distLy:4.24,hz:'in',year:2016},
 {id:'trappist-1e',name:'TRAPPIST-1 e',host:'TRAPPIST-1',star:'#ff7a45',type:'Terrestrial',radiusE:.92,periodD:6.10,au:.0292,distLy:40.7,hz:'in',year:2017},
 {id:'kepler-452b',name:'Kepler-452 b',host:'Kepler-452',star:'#ffd25a',type:'Super-Earth',radiusE:1.6,periodD:384.8,au:1.05,distLy:1400,hz:'in',year:2015},
 {id:'toi-700d',name:'TOI-700 d',host:'TOI-700',star:'#ffa04a',type:'Terrestrial',radiusE:1.07,periodD:37.4,au:.163,distLy:101,hz:'in',year:2020},
 {id:'kepler-22b',name:'Kepler-22 b',host:'Kepler-22',star:'#ffd870',type:'Super-Earth or mini-Neptune',radiusE:2.4,periodD:289.9,au:.85,distLy:640,hz:'in',year:2011},
 {id:'51-peg-b',name:'51 Pegasi b',host:'51 Pegasi',star:'#ffe08a',type:'Hot Jupiter',radiusE:null,periodD:4.23,au:.052,distLy:51,hz:'hot',year:1995},
 {id:'hd-209458b',name:'HD 209458 b',host:'HD 209458',star:'#ffe08a',type:'Hot Jupiter',radiusE:15.5,periodD:3.52,au:.047,distLy:159,hz:'hot',year:1999},
 {id:'55-cnc-e',name:'55 Cancri e',host:'55 Cancri A',star:'#ffb35a',type:'Super-Earth (lava world)',radiusE:1.88,periodD:.74,au:.0154,distLy:41,hz:'hot',year:2004},
 {id:'gj-1214b',name:'GJ 1214 b',host:'GJ 1214',star:'#ff6a4a',type:'Mini-Neptune',radiusE:2.7,periodD:1.58,au:.0143,distLy:48,hz:'hot',year:2009},
 {id:'kepler-186f',name:'Kepler-186 f',host:'Kepler-186',star:'#ffa04a',type:'Terrestrial',radiusE:1.17,periodD:129.9,au:.43,distLy:580,hz:'in',year:2014},
 {id:'lhs-1140b',name:'LHS 1140 b',host:'LHS 1140',star:'#ff6a4a',type:'Super-Earth',radiusE:1.73,periodD:24.7,au:.0875,distLy:49,hz:'in',year:2017},
 {id:'k2-18b',name:'K2-18 b',host:'K2-18',star:'#ff6a4a',type:'Sub-Neptune (water world candidate)',radiusE:2.6,periodD:32.9,au:.143,distLy:124,hz:'in',year:2015},
 {id:'hd-189733b',name:'HD 189733 b',host:'HD 189733',star:'#ffb35a',type:'Hot Jupiter',radiusE:12.8,periodD:2.22,au:.031,distLy:64,hz:'hot',year:2005},
 {id:'wasp-12b',name:'WASP-12 b',host:'WASP-12',star:'#ffe08a',type:'Ultra-hot Jupiter',radiusE:21.3,periodD:1.09,au:.0234,distLy:1400,hz:'hot',year:2008}
];
const HZ={in:'Inside (estimated)',hot:'Closer to its star than the zone',cold:'Beyond the zone'};
const CATALOG=[
 ...SOLAR.filter(p=>p.id!=='sun').map(p=>({id:p.id,name:p.name,group:'Solar System',type:p.type,host:'Sun',radiusE:p.d/12742,periodD:p.periodD,au:p.au,distLy:null,hz:p.hz,color:p.color})),
 ...EXO.map(e=>({id:e.id,name:e.name,group:'Exoplanet',type:e.type,host:e.host,radiusE:e.radiusE,periodD:e.periodD,au:e.au,distLy:e.distLy,hz:e.hz,color:'#a78bfa'}))
];
const fmtR=v=>v==null?'Not measured':(v<10?v.toFixed(2):v.toFixed(1))+' × Earth';
const fmtP=v=>v>=1000?fmtN(Math.round(v))+' days ('+(v/365.25).toFixed(1)+' years)':v+' days';


export { SOLAR, statsOf, FACTS, randFact, EXO, HZ, CATALOG, fmtR, fmtP };
