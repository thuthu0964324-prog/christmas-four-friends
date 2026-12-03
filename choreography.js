export const STORY = Object.freeze({ lights:3, night:6, retreat:9, flight:10.5, loopsEnd:22.5, land:24.5, present:29 });
const clamp=v=>Math.max(0,Math.min(1,v));
export const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
export function sampleStory(t){
 const s={night:ease(3,6,t),snow:ease(0,8,t),treeZ:-1.8-3.7*ease(6,9,t),treeScale:.8+.47*ease(0,5,t)-.27*ease(6,9,t),lights:ease(3,5,t),santaVisible:t>=9,x:0,y:0,z:-8.3,scale:.75,run:0,board:ease(24.5,26,t),title:ease(27.8,29.5,t),yaw:0};
 if(t<9)return s;
 if(t<10.5){s.y=4.25*ease(9,10.5,t);return s}
 if(t<22.5){const u=(t-10.5)/12,a=u*Math.PI*4;s.x=4*Math.sin(a);s.z=-5.5-2.8*Math.cos(a);s.y=4.25+.75*Math.sin(a)+.35*Math.sin(2*a);s.yaw=.25*Math.cos(a);return s}
 if(t<24.5){const u=ease(22.5,24.5,t);s.y=4.25*(1-u);s.z=-8.3+5.5*u;s.x=.5*Math.sin(u*Math.PI);return s}
 const u=ease(24.5,29,t);s.z=-2.8+8*u;s.scale=.75+.33*u;s.run=t<29?1:0;s.x=t<29?.12*Math.sin((t-24.5)*12)*(1-ease(28,29,t)):0;s.y=t<29?.075*Math.abs(Math.sin((t-24.5)*12))*(1-ease(28,29,t)):0;return s;
}


// Each memory occupies a five-second slot, with a gentle transition at its end.
export function sampleCarousel(t,count=7){
 const elapsed=Math.max(0,t-37),slot=Math.floor(elapsed/5),turns=slot+ease(3.6,5,elapsed%5);
 return {turns,frontIndex:Math.round(turns)%count};
}
