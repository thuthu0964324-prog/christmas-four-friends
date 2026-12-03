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


// Images keep three-second slots; videos get fifteen seconds before the next memory.
export function sampleCarousel(t,durations){
 const count=durations.length,elapsed=Math.max(0,t-37);let slot=0,slotStart=0;
 while(slot<count-1&&elapsed>=slotStart+durations[slot]){slotStart+=durations[slot];slot++}
 const duration=durations[slot],turns=slot+(slot<count-1?ease(duration-1,duration,elapsed-slotStart):0);
 const end=37+durations.reduce((sum,duration)=>sum+duration,0),flashStart=end+4.4,flashDuration=.28;
 const flash=t>=flashStart&&t<flashStart+flashDuration?Math.sin((t-flashStart)/flashDuration*Math.PI)*.92:0;
 return {turns,activeIndex:slot,frontIndex:Math.min(count-1,Math.round(turns)),end,
  gather:ease(end,end+3.5,t),close:ease(end+3.5,end+4.3,t),box:ease(end-.8,end+.6,t),
  flash,flashStarted:t>=flashStart,finished:t>=flashStart+flashDuration};
}

export function centeredZoom(relative){
 const focus=Math.max(0,1-Math.abs(relative));
 return 1+.18*focus*focus*(3-2*focus);
}
