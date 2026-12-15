function monster(f){
 return `<span class="monster" style="background-position:${f.kind%5*25}% ${f.kind>4?100:0}%"></span>`
}
function powerInfo(i){
 const p=s.foes[i]
 return '<h3>'+enemies()[p.kind]+' · '+p.hp+'/'+p.max+' ♥</h3>'+(p.powers.map(c=>'<div class="stats">'+art(c)+'<div><strong>'+names()[c]+'</strong><br>'+enemyText(c)+'<br><small>'+(p.used.includes(c)?t('Gespielt','Spent'):t('Bereit','Ready'))+'</small></div></div>').join('')||t('Keine Sonderkarte','No special card'))
}
function peekEnemy(i){
 const box=$('info')
 box.innerHTML=powerInfo(i)+'<form method="dialog"><button>'+t('Schließen','Close')+'</button></form>'
 box.dataset.foe=i
 box.onclose=()=>{delete box.dataset.foe;box.onclose=null}
 box.showModal()
}
function mountHints(){
 const tip=document.createElement('div')
 tip.id='powerTip';tip.hidden=true;tip.setAttribute('role','tooltip')
 document.body.append(tip)
 const hide=()=>{tip.hidden=true}
 const show=el=>{
  const id=el.dataset.foe
  if(id==null)return
  const r=el.getBoundingClientRect()
  tip.innerHTML=powerInfo(+id);tip.hidden=false
  tip.style.left=Math.max(6,r.left-tip.offsetWidth-8)+'px'
  tip.style.top=Math.max(6,Math.min(innerHeight-tip.offsetHeight-8,r.top))+'px'
 }
 document.querySelectorAll('.unit[data-foe]').forEach(el=>{
  el.onpointerenter=e=>{if(e.pointerType==='mouse')show(el)}
  el.onpointerleave=el.onblur=hide
  el.onfocus=()=>show(el)
  el.onclick=()=>{hide();peekEnemy(+el.dataset.foe)}
  el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}if(e.key==='Escape')hide()}
 })
 $('bodyPanel').addEventListener('scroll',hide)
 const box=$('info')
 if(box.open&&box.dataset.foe!=null){
  if(!s.foes[box.dataset.foe])box.close()
  else box.innerHTML=powerInfo(+box.dataset.foe)+'<form method="dialog"><button>'+t('Schließen','Close')+'</button></form>'
 }
 const hover=document.querySelector('.unit[data-foe]:hover')
 if(hover&&matchMedia('(hover:hover)').matches)show(hover)
}
function targetHeads(){
 const holder=$('targets')
 if(!holder)return
 const p=s.players[+$('target').value],i=+$('enemy')?.value,f=s.foes[i]
 holder.innerHTML='<div data-fx="p'+$('target').value+'">'+portrait(p.avatar)+p.hp+'/'+p.max+' ♥</div>'+(f?'<div data-fx="f'+i+'">'+monster(f)+f.hp+'/'+f.max+' ♥</div>':'')
}
function animateActions(old,next,root){
 if(!old||old.round!==next.round||old.rev>=next.rev||!next.effects)return
 const seen=new Map()
 for(const [rev,events] of next.effects){
  if(rev<=old.rev)continue
  for(const [key,delta,card] of events){
   const f=key[0]==='f'
   const p=(f?next.foes:next.players)[+key.slice(1)]
   if(!p)continue
   const target=[...root.querySelectorAll('[data-fx="'+key+'"]')].find(el=>el.offsetWidth)
   const head=target?.querySelector('.monster,.portrait')
   const rect=head?.getBoundingClientRect()
   const inView=rect&&rect.top>=0&&rect.bottom<=innerHeight&&target.closest('.units')?.getBoundingClientRect()
   const visible=rect&&rect.top>=0&&rect.bottom<=innerHeight&&(!inView||rect.top>=inView.top&&rect.bottom<=inView.bottom)
   const fx=document.createElement('div')
   const heal=delta>0,damage=delta<0
   const kind=heal?'restore':damage?'strike':[1,29].includes(card)?'ice':[8,20,24,31].includes(card)?'guard':'magic'
   fx.className='effect '+kind
   const who=f?enemies()[p.kind]:p.name
   const label=card==null?'':names()[card]
   fx.innerHTML=(visible?'':(f?monster(p):portrait(p.avatar)))+(card!=null?art(card):'')+
     '<strong>'+(heal?'+':'')+(delta?delta+' ♥':label)+'</strong><span>'+(visible?(delta?label:''):who)+'</span>'
   const count=seen.get(key)||0
   seen.set(key,count+1)
   if(visible){
    fx.style.left=Math.max(58,Math.min(innerWidth-58,rect.left+rect.width/2))+'px'
    fx.style.top=rect.top+rect.height/2+'px'
   }else{
    if(watching)continue
    fx.classList.add('floating')
    fx.style.top=12+([...seen.keys()].indexOf(key)%6)*12+'vh'
   }
   fx.style.animationDelay=(count*.38)+'s'
   document.body.append(fx)
   setTimeout(()=>fx.remove(),1900+count*380)
  }
 }
}
