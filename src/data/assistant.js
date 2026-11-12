import { SOLAR, statsOf } from './planets.js';
import { fmtN } from '../lib/format.js';

const SUGGEST=['What is a black hole?','How are Earth and Mars different?','What is an exoplanet?','What is a galaxy?','How do stars form?'];
function cmpText(a,b){
  return `${a.name} and ${b.name}\n• Diameter: ${fmtN(a.d)} km and ${fmtN(b.d)} km\n• Distance from the Sun: ${a.au} AU and ${b.au} AU\n• Year: ${a.year} and ${b.year}\n• Average temperature: ${a.temp} and ${b.temp}\n• Moons: ${a.moons} and ${b.moons}`;
}
const PL=SOLAR.filter(p=>p.id!=='sun');
const KB=[
 [/(hottest|hotter)/,()=>'Venus is the hottest planet, about 464 °C on the surface. Its thick carbon dioxide atmosphere traps heat. Mercury is closer to the Sun but has almost no atmosphere, so it cannot hold heat.'],
 [/(coldest)/,()=>'Neptune and Uranus have the coldest cloud tops, around −195 to −200 °C. Uranus has the lowest recorded minimum temperature of any planet.'],
 [/(biggest|largest|bigger than)/,()=>'Jupiter is the largest planet, about 139,820 km across. More than 1,300 Earths could fit inside it. The Sun is far larger: about 109 Earth diameters wide.'],
 [/(smallest)/,()=>'Mercury is the smallest planet, about 4,879 km across. Pluto, a dwarf planet, is smaller still at about 2,377 km.'],
 [/(closest|nearest) planet|closest to the sun/,()=>'Mercury is the closest planet to the Sun, about 57.9 million km away on average.'],
 [/(farthest|furthest)/,()=>'Neptune is the farthest planet from the Sun, about 4.5 billion km away. Pluto, a dwarf planet, is usually even farther.'],
 [/how many planets/,()=>'There are 8 planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune. Pluto is a dwarf planet.'],
 [/(live on mars|life on mars|humans.*mars|colon)/,()=>'People cannot live on Mars today. The air is thin and mostly carbon dioxide, it is very cold, and the surface has strong radiation. Robots have found signs that Mars once had liquid water, which is why scientists keep looking for past life.'],
 [/light[\s-]*year/,()=>'A light-year is the distance light travels in one year, about 9.46 trillion km. It measures distance, not time. The nearest star after the Sun, Proxima Centauri, is about 4.24 light-years away.'],
 [/supernova/,()=>'A supernova is the explosion of a star. It happens when a massive star runs out of fuel and its core collapses, or when a white dwarf pulls in too much matter. It can briefly outshine a whole galaxy.'],
 [/neutron star/,()=>'A neutron star is the leftover core of a massive star after a supernova. It is about 20 km wide yet heavier than the Sun, so a teaspoon of it would weigh billions of tonnes.'],
 [/(milky\s*way)/,()=>'The Milky Way is our home galaxy, a spiral about 100,000 light-years across with hundreds of billions of stars. The Solar System sits in one of its outer arms, about 26,000 light-years from the centre.'],
 [/eclipse/,()=>'A solar eclipse happens when the Moon passes between the Sun and Earth and blocks the Sun. A lunar eclipse happens when Earth passes between the Sun and the Moon and its shadow falls on the Moon.'],
 [/big bang/,()=>'The Big Bang is the scientific model for how the universe began about 13.8 billion years ago from an extremely hot, dense state, and has been expanding ever since.'],
 [/(asteroid|comet)/,()=>'Asteroids are rocky leftovers from the early Solar System, mostly in the belt between Mars and Jupiter. Comets are icy bodies that grow glowing tails when they come close to the Sun. You can see the asteroid belt in the 3D view.'],
 [/\bmoon\b/,()=>'The Moon is Earth’s only natural satellite, about 3,474 km across and 384,400 km away. It causes ocean tides and is slowly moving away from Earth, by about 3.8 cm each year.'],
 [/\bsun\b.*(what|tell)|what is the sun|tell me about the sun/,()=>'The Sun is a G-type star holding about 99.9% of the Solar System’s mass. It shines by fusing hydrogen into helium in its core, at about 15 million °C.'],
 [/(gravity)/,()=>'Gravity is the force that pulls masses toward each other. It keeps planets in orbit and holds stars and galaxies together. Surface gravity changes by world: Mars has about 38% of Earth’s, Jupiter about 2.5 times.'],
 [/(season)/,()=>'Seasons come from Earth’s axis being tilted about 23.4°, so each hemisphere leans toward or away from the Sun during the year. Distance from the Sun is not the cause.'],
 [/(pluto|dwarf planet)/,()=>'Pluto is a dwarf planet. In 2006 the International Astronomical Union defined a planet as a body that orbits the Sun, is round, and has cleared its orbit of other objects. Pluto has not cleared its orbit, so it is a dwarf planet. It is now in the 3D view.'],
 [/(who (made|created|built|developed)|creator|developer|portfolio|author|mayur)/,()=>'Cosmic Explorer AI was developed by Mayur. You can explore more projects and developer work on Mayur’s portfolio:\nhttps://portfolio-rosy-zeta-14.vercel.app/?_vercel_share=XRz4cVkjzAQc6ni2Ke0dB4lQbY6LYetL'],
 [/nebula/,()=>'A nebula is a cloud of gas and dust in space. Some are stellar nurseries where new stars form, and others are the remains of dead stars.']
];
function answer(q){
  const t=q.toLowerCase();
  for(let i=0;i<KB.length;i++){if(KB[i][0].test(t))return KB[i][1]()}
  if(/black\s*hole/.test(t))return 'A black hole is a region where gravity is so strong that nothing, not even light, can escape once it crosses the boundary called the event horizon. Many form when a very massive star collapses at the end of its life.';
  if(/habitable/.test(t))return 'The habitable zone is the range of distances from a star where a planet could have liquid water on its surface. It does not mean the planet has life.';
  if(/exoplanet/.test(t))return 'An exoplanet is a planet that orbits a star outside our Solar System. Thousands have been confirmed, and NASA’s Exoplanet Archive keeps the official list.';
  if(/galax/.test(t))return 'A galaxy is a huge system of stars, gas, dust and dark matter held together by gravity. Our Solar System is inside the Milky Way, a spiral galaxy with hundreds of billions of stars.';
  if(/star/.test(t)&&/(form|born|birth)/.test(t))return 'Stars form inside giant clouds of gas and dust. A dense part of the cloud collapses under its own gravity and heats up. When the core is hot and dense enough, hydrogen fusion starts and a star is born.';
  const found=SOLAR.filter(p=>t.indexOf(p.name.toLowerCase())>-1).sort((x,y)=>t.indexOf(x.name.toLowerCase())-t.indexOf(y.name.toLowerCase()));
  const planets=found.filter(p=>p.id!=='sun');
  if(planets.length>=2)return cmpText(planets[0],planets[1]);
  if(found.length===1){
    const p=found[0],s=statsOf(p);
    return `${p.blurb}\n• ${s[0][0]}: ${s[0][1]}\n• ${s[1][0]}: ${s[1][1]}`;
  }
  return 'This demo only has a small set of answers. Try one of the suggested questions, or name a planet.';
}
const FOLLOW=['Why is Venus hotter than Mercury?','What is a supernova?','How big is the Milky Way?','Can humans live on Mars?','What is a light-year?','What is a neutron star?','Tell me about Jupiter','What is an eclipse?','Which planet is the biggest?'];
export { SUGGEST, FOLLOW, answer };
