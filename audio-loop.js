// Blend the tail into the head inside one buffer. Its wrap then joins adjacent samples.
export function createSeamlessLoop(context,input,seconds=2.5){
 const fade=Math.min(Math.round(seconds*input.sampleRate),Math.floor(input.length/4));
 if(fade<2)throw new Error('Music is too short to blend');
 const length=input.length-fade,buffer=context.createBuffer(input.numberOfChannels,length,input.sampleRate);
 for(let channel=0;channel<input.numberOfChannels;channel++){
  const original=input.getChannelData(channel),output=buffer.getChannelData(channel);
  output.set(original.subarray(0,length));
  for(let i=0;i<fade;i++){
   const angle=i/(fade-1)*Math.PI/2;
   output[i]=original[length+i]*Math.cos(angle)+original[i]*Math.sin(angle);
  }
 }
 return {buffer,entryOffset:fade/input.sampleRate};
}
