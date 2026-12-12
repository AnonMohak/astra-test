let context,noise
export function play(mode,wide=false){
 if(mode==='Muted')return
 const ctx=context??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 if(!noise){
  noise=ctx.createBuffer(1,ctx.sampleRate*.08,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const pitch=({Thock:180,Clack:390,Click:670}[mode])*(wide?.74:1)*(.95+Math.random()*.1)
 for(let i=0;i<2;i++){
  const t=ctx.currentTime+i*.068
  const gain=ctx.createGain()
  gain.connect(ctx.destination)
  gain.gain.setValueAtTime(i?.08:.22,t)
  gain.gain.exponentialRampToValueAtTime(.0001,t+.075)
  const osc=ctx.createOscillator()
  osc.frequency.setValueAtTime(pitch*(1.6+i),t)
  osc.frequency.exponentialRampToValueAtTime(pitch,t+.02)
  osc.connect(gain);osc.start(t);osc.stop(t+.08)
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  src.buffer=noise
  filter.frequency.value=pitch*8
  src.connect(filter).connect(gain)
  src.start(t);src.stop(t+.025)
 }
}
