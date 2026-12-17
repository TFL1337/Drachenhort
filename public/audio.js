// All audio is opt-in and local to this tab.
const sound = (() => {
 let context,fx,bgm,source,buffer
 const player=new Audio()
 player.preload='none'
 let songs=[],index=0,failed=0,loading=false,status=''
 const levels={fx:0,music:0}
 function init(){
  if(!context){
   context=new (window.AudioContext||window.webkitAudioContext)()
   fx=context.createGain()
   bgm=context.createGain()
   fx.gain.value=bgm.gain.value=0
   fx.connect(context.destination)
   bgm.connect(context.destination)
   source=context.createMediaElementSource(player)
   source.connect(bgm)
   buffer=context.createBuffer(1,context.sampleRate,context.sampleRate)
   const data=buffer.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  if(context.state!=='running')context.resume().catch(()=>{})
 }
 function tone(time,freq,end,len,volume,noise=false){
  const node=noise?context.createBufferSource():context.createOscillator()
  const envelope=context.createGain()
  const filter=context.createBiquadFilter()
  filter.type='bandpass'
  filter.Q.value=1.1
  if(noise)node.buffer=buffer
  else node.type='triangle'
  const pitch=noise?filter.frequency:node.frequency
  pitch.setValueAtTime(freq,time)
  pitch.exponentialRampToValueAtTime(end,time+len)
  envelope.gain.setValueAtTime(0,time)
  envelope.gain.linearRampToValueAtTime(volume,time+.003)
  envelope.gain.exponentialRampToValueAtTime(.0001,time+len)
  if(noise)node.connect(filter).connect(envelope)
  else node.connect(envelope)
  envelope.connect(fx)
  node.start(time);node.stop(time+len+.01)
 }
 function roll(){
  if(!levels.fx||!context)return
  let time=context.currentTime
  for(let i=0;i<8;i++){
   const note=390+Math.random()*420
   tone(time,note,note*.72,.066,.32-i*.022)
   tone(time,3700,1300,.047,.45-i*.035,true)
   time+=.032+.01*i+Math.random()*.018
  }
 }
 function hit(){
  if(!levels.fx||!context)return
  const time=context.currentTime
  tone(time,450,4600,.2,.29,true)
  tone(time+.085,185,42,.35,.56)
  tone(time+.089,2600,260,.21,.56,true)
  tone(time+.092,940,710,.28,.14)
 }
 function events(old,next){
  if(!old||!levels.fx||document.hidden)return
  if(next.lastRoll>old.rev)roll()
  if(next.effects?.some(([rev,items])=>rev>old.rev&&items.some(([,delta])=>delta<0)))hit()
 }
 function refresh(){
  if($('song'))$('song').textContent=status||(songs.length?(index+1)+' / '+songs.length+' · '+songs[index]:t('Keine Musik in public/mp3s','No music in public/mp3s'))
  for(const name of ['fx','music']){
   if($(name+'Level'))$(name+'Level').textContent=levels[name]+' %'
  }
 }
 async function loadList(){
  if(loading)return
  loading=true
  status=t('Lade Titelliste …','Loading tracks …');refresh()
  try{
   const res=await fetch('music.php',{cache:'no-store',signal:AbortSignal.timeout(8000)})
   const list=await res.json()
   if(!Array.isArray(list))throw Error()
   const current=songs[index]
   songs=list
   index=Math.max(0,songs.indexOf(current))
   status='';failed=0
   if(songs[index]!==current){
    player.pause()
    player.removeAttribute('src')
    player.load()
    if(levels.music)play(true)
   }
  }catch{status=t('Titelliste nicht verfügbar','Playlist unavailable')}
  finally{loading=false;refresh()}
 }
 function play(change=false){
  if(!levels.music){player.pause();return}
  if(!songs.length){player.pause();return}
  if(change||!player.src)player.src='mp3s/'+encodeURIComponent(songs[index])
  const active=player.src
  player.play().catch(e=>{
   if(active===player.src&&levels.music&&e.name==='NotAllowedError'){
    status=t('Zum Starten Musikregler erneut bewegen.','Move the music slider again to start.');refresh()
   }
  })
 }
 function advance(){
  if(!songs.length)return
  index=(index+1)%songs.length
  refresh();play(true)
 }
 player.onended=advance
 player.onplaying=()=>{failed=0;status='';refresh()}
 player.onerror=()=>{
  if(!levels.music)return
  if(++failed<songs.length)advance()
  else{status=t('Keine abspielbare MP3 gefunden','No playable MP3 found');refresh()}
 }
 function adjust(name,value){
  try{init()}catch{status=t('Audio wird nicht unterstützt','Audio unsupported');refresh();return}
  levels[name]=Number(value)
  const gain=name==='fx'?fx:bgm
  gain.gain.setTargetAtTime((levels[name]/100)**1.6,context.currentTime,.015)
  if(name==='music')play(failed>=songs.length&&songs.length>0)
  refresh()
 }
 function open(){
  const dialog=$('soundPanel')
  const slider=(id,label)=>`<label>${label} <output id="${id}Level"></output><input type="range" min="0" max="100" step="1" value="${levels[id]}" id="${id}Range"></label>`
  dialog.innerHTML='<h2>'+t('Ton','Audio')+'</h2>'+slider('fx',t('Soundeffekte','Sound effects'))+slider('music',t('Musik','Music'))+'<p id="song"></p><form method="dialog"><button>'+t('Schließen','Close')+'</button></form>'
  for(const name of ['fx','music'])$(name+'Range').oninput=e=>adjust(name,e.target.value)
  $('fxRange').onchange=roll
  dialog.showModal();loadList()
 }
 return {open,events}
})()
