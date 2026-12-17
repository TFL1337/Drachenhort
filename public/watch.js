let watching=new URL(location.href).searchParams.has('watch')
let watchList=[],rankList=[],focusRef='',watchPage=0,showRanks=false,watchTimer,watchGeneration=0
let pageCount=1,autoCycle=true
let codes=[]
try{codes=JSON.parse(localStorage.hortWatch||'[]').filter(x=>/^[A-Z0-9]{6}$/.test(x))}catch{}
const cleanURL=()=>location.href.split(/[?#]/)[0]
function watchInvite(){
 const url=cleanURL()+'?watch='+s.watch
 const box=$('info')
 box.innerHTML='<h2>'+t('Zuschauen','Spectate')+'</h2><p>'+t('Nur zum Zuschauen. Dieser Code gilt für die gesamte Sitzung.','View only. This code covers the whole session.')+'</p><h2>'+s.watch+'</h2><input readonly id="watchURL"><button id="ws">'+t('Link teilen','Share link')+'</button><button id="wc">'+t('Code kopieren','Copy code')+'</button><form method="dialog"><button>'+t('Schließen','Close')+'</button></form>'
 $('watchURL').value=url
 $('ws').onclick=async()=>{
  try{
   if(navigator.share)return await navigator.share({title:'Drachenhort',url})
   await navigator.clipboard.writeText(url)
   $('ws').textContent=t('Link kopiert','Link copied')
  }catch(e){if(e.name!=='AbortError')window.prompt(t('Link kopieren','Copy link'),url)}
 }
 const token=s.watch
 $('wc').onclick=async()=>{try{await navigator.clipboard.writeText(token);$('wc').textContent=t('Kopiert','Copied')}catch{window.prompt('Code',token)}}
 box.showModal()
}
async function spectatorRequest(action,extra=[]){
 const res=await fetch('api.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,codes:[...codes,...extra]}),signal:AbortSignal.timeout(9000)})
 if(!res.ok)throw Error()
 const data=await res.json()
 if(data.error)throw Error()
 return data
}
let broadcastList=[],hiddenRefs=new Set(),rankTab=''
try{hiddenRefs=new Set(JSON.parse(localStorage.hiddenHort||'[]'))}catch{}
function rankMarkup(list){
 const modes={easy:t('Kampagne · Einfach','Campaign · Easy'),adaptive:t('Kampagne · Adaptiv','Campaign · Adaptive'),classic:t('Würfelpartie','Dice game')}
 const mode=r=>r.classic?'classic':r.difficulty||'easy'
 if(!rankTab)rankTab=list.length?mode(list[0]):'easy'
 const tabs=Object.entries(modes).map(([id,name])=>'<button data-tab="'+id+'" aria-pressed="'+(rankTab===id)+'">'+name+'</button>').join('')
 const rows=list.filter(r=>mode(r)===rankTab)
 return '<div class="ranks"><div class="modes">'+tabs+'</div><p>Top 10 · '+(rankTab==='classic'?t('Weniger Punkte gewinnen','Lowest score wins'):t('Höchste Punktzahl zuerst','Highest score first'))+'</p>'+ (rows.map((r,i)=>{
  const status=r.live?'<em>● Live</em>':({aborted:t('Abbruch','Aborted'),lost:t('Verloren','Lost'),won:t('Sieg','Win')})[r.result]||t('Beendet','Final')
  const party=(r.players||[]).map(p=>'<div class="member">'+portrait(p.avatar)+'<div>'+p.name+' · '+fields()[0][1].split(' ')[+p.avatar[0]]+'<br>'+(r.classic?p.score+' P.':p.hp+'/'+p.max+' ♥ · '+traits(p)+' · '+p.xp+' XP')+'<div class="deck">'+(p.hand||[]).map(([c,u])=>'<span title="'+explain(c,p.magic)+'">'+art(c)+names()[c]+(u?' ✓':'')+'</span>').join('')+'</div></div></div>').join('')
  return '<details data-rank="'+(r.ref||i)+'"><summary class="rank"><strong>▸ '+(r.live?'':i+1+'.')+'</strong>'+banner(r.team)+'<span>'+status+' · '+r.points+' P. · '+r.round+'/'+r.rounds+'</span></summary>'+(party||t('Älterer Eintrag ohne Gruppenangaben','Older entry without party details'))+'</details>'
 }).join('')||t('Noch keine Einträge','No scores yet'))+'</div>'
}
document.addEventListener('click',e=>{
 const tab=e.target.closest('[data-tab]')
 if(!tab)return
 rankTab=tab.dataset.tab
 if(watching)drawWall()
 else tab.closest('.ranks').outerHTML=rankMarkup(rankList)
})
function pickSessions(){
 popup(t('Partien auswählen','Select games'),broadcastList.map(m=>'<label class="publication"><input type="checkbox" data-show="'+m.ref+'" '+(hiddenRefs.has(m.ref)?'':'checked')+'>'+ (m.team?.name||t('Tisch','Table'))+' · '+m.players.map(p=>p.name).join(', ')+' · '+m.round+'/'+m.rounds+'</label>').join('')||t('Keine Partien','No games'))
 for(const el of $('info').querySelectorAll('[data-show]'))el.onchange=()=>{
  hiddenRefs[el.checked?'delete':'add'](el.dataset.show)
  localStorage.hiddenHort=JSON.stringify([...hiddenRefs])
  watchList=broadcastList.filter(m=>!hiddenRefs.has(m.ref))
  showRanks=false;focusRef='';watchPage=0;drawWall()
 }
}
function enterWatch(){
 watching=true
 document.body.classList.add('watching')
 const token=new URL(location.href).searchParams.get('watch')
 history.replaceState(null,'',cleanURL()+'?watch')
 app.innerHTML=`<div id="television"><div class="tvbar">
 <strong>♜ Drachenhort</strong><span id="tvStatus" aria-live="polite"></span>
 <button data-act="overview">Live</button><button data-act="scores">${t('Bestenliste','Leaderboard')}</button>
 <button data-act="filter">${t("Auswahl","Select")}</button><button data-act="private">＋ ${t('Code','Code')}</button>
 <button data-act="audio">♫ ${t('Ton','Audio')}</button><button data-act="expand" title="${t('Vollbild','Full screen')}">⛶</button>
 <button data-act="watchLang">${t('EN','DE')}</button><button data-act="return">${t('Zurück','Back')}</button></div>
 <div id="wall"></div><div id="pager"></div></div>`
 updateFeed(token?.toUpperCase())
}
function personalCodes(){
 const box=$('info')
 box.innerHTML='<h2>'+t('Private Übertragung','Private broadcast')+'</h2><p>'+t('Gib den sechsstelligen Zuschauercode ein.','Enter the six-character spectator code.')+'</p><form id="addWatch"><input autocomplete="off" id="token" maxlength="6" required pattern="[A-Za-z0-9]{6}"><button class="gold">'+t('Hinzufügen','Add')+'</button></form><p id="tokenNote"></p><div id="tokens"></div><form method="dialog"><button>'+t('Schließen','Close')+'</button></form>'
 const refresh=()=>{$('tokens').innerHTML=codes.map(x=>'<button data-token="'+x+'">'+x+' ×</button>').join('')}
 refresh()
 $('tokens').onclick=e=>{
  if(!e.target.dataset.token)return
  codes=codes.filter(x=>x!==e.target.dataset.token)
  localStorage.hortWatch=JSON.stringify(codes)
  refresh();updateFeed()
 }
 $('addWatch').onsubmit=e=>{e.preventDefault();updateFeed($('token').value.trim().toUpperCase())}
 box.showModal()
}
async function updateFeed(add){
 const gen=++watchGeneration
 clearTimeout(watchTimer)
 try{
  const result=await spectatorRequest('watch',add?[add]:[])
  if(!watching||gen!==watchGeneration)return
  if(add){
   if(result.matched.includes(add)){
    codes=[...new Set([...codes,add])]
    localStorage.hortWatch=JSON.stringify(codes)
    if($('token'))$('info').close()
    showRanks=false;focusRef='';watchPage=0
    notice(t('Übertragung gespeichert','Broadcast saved'))
   }else{
    const msg=t('Code ungültig oder abgelaufen','Invalid or expired code')
    if($('tokenNote')&&$('info').open)$('tokenNote').textContent=msg
    else notice(msg)
   }
  }
  if(showRanks){
   const next=await spectatorRequest('ranking')
   if(!watching||gen!==watchGeneration)return
   rankList=next
  }
  const old=watchList
  broadcastList=result.sessions.sort((a,b)=>a.ref.localeCompare(b.ref))
  watchList=broadcastList.filter(m=>!hiddenRefs.has(m.ref))
  drawWall()
  if(!showRanks)for(const match of watchList){
   const prev=old.find(x=>x.ref===match.ref)
   const tile=document.querySelector('[data-ref="'+match.ref+'"]')
   if(prev&&tile){animateActions(prev,match,tile);if(focusRef||watchList.length===1)sound.events(prev,match)}
  }
 }catch{
  if(watching&&gen===watchGeneration)$('tvStatus').textContent=t('Verbindung wird erneuert …','Reconnecting …')
 }finally{
  if(watching&&gen===watchGeneration)watchTimer=setTimeout(()=>updateFeed(),showRanks?4500:1800/Math.max(1,...watchList.map(m=>m.stage==='fight'&&m.turn>=m.players.length?m.enemySpeed||1:1)))
 }
}
function broadcastTile(m){
 const quest=m.phase==='quest'
 const stage={fight:t('Kampf','Battle'),map:t('Reise','Travel'),loot:t('Beute','Loot'),shop:t('Händler','Shop')}
 const title=quest?banner(m.team):'<strong>'+t('Tisch · ','Table · ')+m.players[0].name+'</strong>'
 const rolling=!quest||m.stage==='fight'
 const actor=m.players[m.turn]?.name||enemies()[m.foes[m.turn-m.players.length]?.kind]
 const rows=(entries,foes)=>entries.map((p,i)=>{
  const active=rolling&&m.turn===(foes?m.players.length+i:i)
  const name=foes?i+1+'. '+enemies()[p.kind]:p.name
  return `<div class="tvfighter ${active?'now':''} ${p.hp===0?'fallen':''}" data-fx="${foes?'f':'p'}${i}">
  <div class="tvface">${foes?monster(p):portrait(p.avatar)}</div><div class="tvlabel"><strong>${name}</strong>
  ${quest?'<meter max="'+p.max+'" value="'+p.hp+'"></meter>':''}
  <span>${quest?p.hp+'/'+p.max+' ♥ · '+(foes?t('Gegner','Enemy'):fields()[0][1].split(' ')[+p.avatar[0]]):p.score+' P.'}</span>${quest?'<div class="tvhand">'+(foes?p.powers:p.ready).map(c=>mini(c,p.magic,'',foes)).join('')+'</div>':''}</div></div>`
 }).join('')
 return `<article tabindex="0" role="button" class="broadcast" data-act="focus:${m.ref}" data-ref="${m.ref}">
 <div class="tvhead">${title}<span>${m.visible?'● LIVE':t('Privat','Private')} · ${m.round}/${m.rounds}${quest?' · '+m.points+' P.':''}</span></div>
 ${quest?`<div class="panorama" style="background-position:center ${m.zone*25}%">${travel(m)} · ${m.boss?'Boss · ':''}${stage[m.stage]}${m.difficulty==='adaptive'?t(' · Adaptiv',' · Adaptive'):''}</div>`:''}
 <div class="duel"><div>${rows(m.players,false)}</div>${quest?'<div>'+rows(m.foes,true)+'</div>':''}</div>
 ${rolling?`<div class="tvturn">${actor} ${quest&&m.turn>=m.players.length?(m.enemySpeed||1)+'×':''} · ${m.dice.length?m.dice.map(die).join(''):t('am Zug','playing')}</div><div class="strip">${Array.from({length:m.size},(_,i)=>'<span class="'+(m.tiles.includes(i+1)?'open':'')+'">'+(i+1)+'</span>').join('')}</div>`:''}
 </article>`
}
function drawWall(){
 if(!watching)return
 const wall=$('wall')
 const active=document.activeElement?.dataset.ref
 if(!watchList.some(x=>x.ref===focusRef))focusRef=''
 const cols=innerWidth<740?1:innerWidth>=1200&&watchList.length===3?3:innerWidth<1700?2:innerWidth<3100?3:4
 const rows=innerHeight<680?1:innerHeight<1600?2:3
 const count=cols*rows
 const pages=Math.max(1,Math.ceil(watchList.length/count))
 pageCount=pages
 watchPage=Math.min(watchPage,pages-1)
 const subset=focusRef?watchList.filter(x=>x.ref===focusRef):watchList.slice(watchPage*count,(watchPage+1)*count)
 const across=Math.min(cols,subset.length||1)
 const down=Math.ceil(subset.length/across)||1
 wall.className=showRanks?'tvRanks':''
 wall.style.setProperty('--across',across)
 wall.style.setProperty('--down',down)
 const markup=showRanks?rankMarkup(rankList):subset.map(broadcastTile).join('')||'<div class="waiting"><h2>'+(broadcastList.length?t('Keine Partie ausgewählt','No games selected'):t('Keine laufenden Partien','No active games'))+'</h2>'+t('Öffentliche Spiele erscheinen hier automatisch. Private Spiele kannst du über + Code hinzufügen.','Public games appear here automatically. Add a private one with + Code.')+'</div>'
 if(wall._last!==markup){
  const scroll=wall.scrollTop
  const expanded=[...wall.querySelectorAll('details[open]')].map(d=>d.dataset.rank)
  wall.innerHTML=markup;wall._last=markup
  for(const d of wall.querySelectorAll('details'))d.open=expanded.includes(d.dataset.rank)
  if(active)wall.querySelector('[data-ref="'+active+'"]')?.focus({preventScroll:true})
  wall.scrollTop=scroll
 }
 $('tvStatus').textContent=watchList.length+' '+t('Partien','games')
 const pager=showRanks?'':focusRef?button('overview',t('Alle Partien','All games'),'slim'):pages>1?button('prev','←','slim')+' '+(watchPage+1)+' / '+pages+' '+button('nextPage','→','slim')+' '+button('cycle',autoCycle?t('Pause','Pause'):t('Automatisch','Auto'),'slim'):''
 if($('pager')._last!==pager){$('pager').innerHTML=pager;$('pager')._last=pager}
}
function watchAction(a){
 if(a==='return'){
  watching=false;watchGeneration++;clearTimeout(watchTimer)
  if(document.fullscreenElement)document.exitFullscreen()
  history.replaceState(null,'',cleanURL())
  document.body.classList.remove('watching')
  headerControls();home();return
 }
 if(a==='filter')return pickSessions()
 if(a==='audio')return sound.open()
 if(a==='expand'){
  if(document.fullscreenElement)return document.exitFullscreen()
  if(document.documentElement.requestFullscreen)return document.documentElement.requestFullscreen().catch(()=>notice(t('Vollbild nicht verfügbar','Full screen unavailable')))
  return notice(t('Vollbild nicht verfügbar','Full screen unavailable'))
 }
 if(a==='watchLang'){english=!english;savePrefs();return enterWatch()}
 if(a==='private')return personalCodes()
 if(a==='scores'){showRanks=true;return updateFeed()}
 if(a==='overview'){showRanks=false;focusRef=''}
 if(a.startsWith('focus:'))focusRef=focusRef?'':a.slice(6)
 if(a==='cycle')autoCycle=!autoCycle
 if(a==='prev')watchPage=Math.max(0,watchPage-1)
 if(a==='nextPage')watchPage=(watchPage+1)%pageCount
 drawWall()
}
window.addEventListener('resize',drawWall)
window.addEventListener('keydown',e=>{
 if(!watching||$('info').open)return
 if(e.key==='Escape')watchAction('overview')
 if(e.key==='ArrowRight')watchAction('nextPage')
 if(e.key==='ArrowLeft')watchAction('prev')
 if(e.key==='Enter'&&e.target.dataset.ref)watchAction(e.target.dataset.act)
})
setInterval(()=>{
 if(watching&&!showRanks&&!focusRef&&autoCycle&&pageCount>1&&!document.hidden&&!$('info').open)watchAction('nextPage')
},15000)
