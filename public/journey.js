async function preload(){
 const loader=$('loading')
 const assets=['hort','hero0','hero1','hero2','hero3','insignia','crowns','frames','world','foes','cards','spells0','spells1']
 const bar=loader.querySelector('progress')
 bar.max=assets.length
 let errors=0
 const update=()=>loader.querySelector('p').textContent=t('Lade Spielwelt','Loading world')+' · '+Math.round(bar.value*100/bar.max)+' %'
 update()
 if(watching||sessionStorage.hortLoaded==='7'){loader.remove();return}
 const deadline=setTimeout(()=>loader.remove(),12000)
 await Promise.all(assets.map(async name=>{
  const img=new Image()
  img.src=name+'.png'
  try{await img.decode()}catch{errors++}
  bar.value++;update()
 }))
 clearTimeout(deadline)
 if(!errors)sessionStorage.hortLoaded='7'
 else notice(t('Einige Bilder fehlen. Bitte neu laden.','Some images failed to load. Please reload.'))
 loader.remove()
}
const colors=['#992b30','#0b6955','#2457a6','#754794','#a96513','#343744']
const emblems=['♞','♜','♛','☾','✦','⚜']
const zones=()=>t('Gemäßigte Breiten|Sahara|Dschungel|Taigra-Gebirge|Eiswüste','Temperate Lands|Sahara|Jungle|Taigra Mountains|Frozen Wastes').split('|')
const enemies=()=>t('Skelettkrieger|Mumie|Amazone|Gebirgsriese|Eisbär & Oger|Weißer Reiter|Feuerroter Reiter|Schwarzer Reiter|Tod · Fahler Reiter|Varkor · Höllenfürst','Skeleton warrior|Mummy|Amazon|Mountain giant|Polar bear & ogre|White rider|Fiery red rider|Black rider|Death · Pale rider|Varkor · Infernal lord').split('|')
const names=()=>spellBook.map(card=>card[english?1:0])
const powers=spellBook.map(card=>card[2])
const groupOrder=()=>s.order||s.players.map((_,i)=>i)
const orderLabel=()=>s.orderMode==='zone'?t('Neu je Zone','Draw each zone'):t('Feste Reihenfolge','Fixed order')
const opts=(list,selected=0)=>list.map((x,i)=>`<option value="${i}" ${i===selected?'selected':''}>${x}</option>`).join('')
const choose=(id,title,list,selected=0)=>`<label>${title}<select id="${id}">${opts(list,selected)}</select></label>`
function teamData(){
 if($('mode')?.value!=='1')return {}
 const team={name:$('team').value.trim(),flag:+$('flag').value,color:+$('color').value}
 localStorage.hortTeam=JSON.stringify(team)
 return {team,difficulty:$('difficulty').value==='1'?'adaptive':'easy',orderMode:$('orderMode').value==='1'?'zone':'fixed'}
}
function modeForm(){
 let saved={}
 try{saved=JSON.parse(localStorage.hortTeam||'{}')}catch{}
 return '<div class="modes">'+button('mode0',t('⚄ Würfelpartie','⚄ Dice game'))+button('mode1',t('⚔ Kampagne','⚔ Campaign'))+'</div><div hidden>'+choose('mode',t('Spielmodus','Mode'),[t('Würfelpartie','Dice game'),t('Kampagne · 20 Kämpfe','Campaign · 20 battles')])+'</div>'+
 '<div id="company">'+choose('difficulty',t('Schwierigkeit','Difficulty'),[t('Einfach','Easy'),t('Adaptiv','Adaptive')])+'<p id="adaptiveInfo"></p>'+choose('orderMode',t('Würfelreihenfolge der Gruppe','Party turn order'),[t('Fest · nach Beitritt','Fixed · joining order'),t('Pro Zone neu auslosen','Shuffle each zone')])+'<label>'+t('Gruppenname','Team name')+'<input maxlength="28" id="team"></label>'+row(choose('flag',t('Banner','Banner'),emblems,saved.flag),choose('color',t('Farbe','Colour'),t('Rot Grün Blau Violett Ocker Schwarz','Red Green Blue Purple Ochre Black').split(' '),saved.color))+'<div id="sample"></div></div>'
}
function modeChange(){
 const on=$('mode').value==='1'
 document.querySelectorAll('.modes button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===+on)))
 $('company').hidden=!on
 $('difficulty').onchange=()=>{
  const el=$('adaptiveInfo')
  el.hidden=$('difficulty').value!=='1'
  el.textContent=t('Zone 1 bleibt gleich. Ab Zone 2 passen sich Gegner und Bossbegleiter an. Bis zu 1,95 × XP und Punkte.','Zone 1 stays the same. From zone 2, foes and boss allies adapt. Earn up to 1.95× XP and points.')
 }
 $('difficulty').onchange()
 $('rounds').parentElement.hidden=on
 if(!$('team').value){
  try{$('team').value=JSON.parse(localStorage.hortTeam||'{}').name||'Drachenbund'}catch{$('team').value='Drachenbund'}
 }
 const preview=()=>{$('sample').innerHTML=banner({name:'',color:+$('color').value,flag:+$('flag').value})}
 $('color').onchange=$('flag').onchange=preview;preview()
}
const banner=g=>`<div class="standard"><span style="background-color:${colors[g.color]}">${emblems[g.flag]}</span>${g.name}</div>`
const difficultyName=()=>s.difficulty==='adaptive'?t('Adaptiv','Adaptive'):t('Einfach','Easy')
function challengeInfo(){
 if(s.difficulty!=='adaptive')return ''
 const plan=s.plan
 const boost=plan?(' · '+(plan.factor/100).toLocaleString(t('de','en'))+'× XP + '+t('Punkte','points')):''
 const edge=plan?.edge&&s.attempt<=plan.edgeCycles&&s.stage==='fight'
 return '<div class="challenge">'+difficultyName()+boost+(edge?t(' · Gegner: −',' · Enemies: −')+plan.edge+t(' Restpunkte im Schnitt',' average remainder'):'')+'</div>'
}
const briefing=()=>'<p>'+difficultyName()+' · '+fields()[0][1].split(' ')[+hero[0]]+' · '+orderLabel()+'</p><p>'+t('Eine zufällige Startkarte aus ','One random starter from ')+starterPools[+hero[0]].map(c=>names()[c]).join(' · ')+'</p><p>'+t('Kooperative Kampagne · 5 Zonen, 20 Kämpfe. Bis zum Spielstart kannst du deine Figur ändern.','Co-op campaign · 5 zones, 20 battles. Edit your character until the game starts.')+'</p>'
async function leaderboard(){
 try{
 const list=await (await fetch('api.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'ranking'})})).json()
 rankList=list
 rankTab=s?(s.team?s.difficulty||'easy':'classic'):''
 $('info').innerHTML='<h2>'+t('Ewige Bestenliste','All-time leaderboard')+'</h2>'+rankMarkup(list)+'<form method="dialog"><button>'+t('Schließen','Close')+'</button></form>'
 $('info').showModal()
 const timer=setInterval(async()=>{
  if(!$('info').open||!$('info').querySelector('.ranks')){clearInterval(timer);return}
  try{
   const next=await spectatorRequest('ranking')
   const box=$('info').querySelector('.ranks')
   if(!box||!$('info').open||JSON.stringify(rankList)===JSON.stringify(next))return
   const expanded=[...box.querySelectorAll('details[open]')].map(d=>d.dataset.rank)
   rankList=next
   box.outerHTML=rankMarkup(next)
   for(const d of $('info').querySelectorAll('[data-rank]'))d.open=expanded.includes(d.dataset.rank)
  }catch{}
 },4500)
 $('info').addEventListener('close',()=>clearInterval(timer),{once:true})
 }catch{notice(t('Bestenliste nicht erreichbar','Leaderboard unavailable'))}
}
function campaignRules(){
 return '<h2>'+t('Adaptiv','Adaptive')+'</h2><p>'+t('Nach der ersten Zone zählen Gesundheit, Attribute, einsatzbereite Karten und die letzten drei Kämpfe. Bosse bekommen Begleiter. Bei den letzten beiden Bossen kann der gegnerische Schnitt in den ersten ein bis zwei Durchgängen sinken. Der Faktor erhöht XP und Rangpunkte. Gold bleibt beim Grundwert.','After zone one, health, stats, ready cards and the last three battles affect enemies. Bosses gain allies. The final two bosses may reduce their side’s average for one or two cycles. XP and rank points are multiplied. Gold stays at base value.')+'</p>'+'<h2>'+t('Kampagne','Campaign')+'</h2>'+t(
 '<p>Besiegt als Gruppe fünf Zonen mit je drei Begegnungen und einem Boss. Jeder Lebende und jeder Gegner spielt ein eigenes Brett. Der niedrigere Mittelwert der Restpunkte gewinnt. Gleichstand zählt für euch. Bei einer Niederlage erleiden alle Lebenden Schaden und der Kampf geht weiter. Geschlossene Klappen verursachen abhängig von der Kraft direkten Schaden. Ihr siegt auch, wenn alle Gegner fallen.</p><p>Karten sind auch im fremden Zug spielbar. Erst Mitglied oder Gegner wählen, dann Spielen. ✦ gibt die Stärke an. ✓ markiert verbrauchte Karten, ☠ einen Fluch und ❄ einen einzelnen Würfel. Jede Karte lädt sich erst beim Zonenwechsel wieder auf. Gefallene schauen zu. Die Leitung kann ihre Karten weitergeben. Wiederbelebung stellt die alte Hand wieder her.</p><p>Pro gefallenen Gegner gibt es zwei Karten, pro ausgewürfelten Gegner eine. Die Leitung teilt sie im Beutefenster über das ausgewählte Mitglied zu. Am Händler kauft die Leitung für die Gruppe mit Gold ◆ oder steigert Attribute für jeweils 30 persönliche XP. Goldtausch erhöht den Rang. Bei vollständiger Niederlage oder nach dem letzten Boss endet die Reise.</p>',
 '<p>Clear five regions with three encounters and a boss each. Each living hero and foe plays a separate board. The lower average remaining total wins, with ties going to your party. A loss damages all survivors and starts another cycle. Closing tiles also deals damage based on strength. Killing all foes wins the battle too.</p><p>Use cards even on other turns. Choose an ally or foe, then Play. ✦ marks power, ✓ spent cards, ☠ a curse and ❄ one die. Each card recharges in the next region. Fallen heroes spectate. The host can redistribute their cards. Revival restores the original hand.</p><p>Earn two cards per slain foe or one per foe beaten on dice. The host assigns loot to the selected ally. At merchants the host spends gold ◆ or upgrades stats with 30 personal XP. Convert gold to rank points. The journey ends when all fall or the last boss is beaten.</p>')
}
let lastStop=''
function landscape(){
 const moving=lastStop!==s.code+s.round
 lastStop=s.code+s.round
 const step=(s.round-1)%4
 const fogL=step===0?16.67:0,fogR=(1+step)*16.67
 return `<div class="land ${moving?'moving':''}" style="background-position:${step*100/3}% ${s.zone*25}%"><div class="mist" style="left:0;width:${fogL}%"></div><div class="mist" style="right:0;width:${fogR}%"></div>${[-1,0,1,2,3,4].map(d=>{
 const hidden=step+d<0||step+d>=4
 return `<div class="stop ${d===0?'here':''} ${hidden?'fog':''}" style="top:${[50,58,43,52][(step+d+4)%4]}%">${hidden?'?':d<0?'✓':step+d===3?'☠':s.round+d}${!d?banner({...s.team,name:''}):''}</div>`
 }).join('')}</div>`
}
const qb=(a,label,cls='',disabled=false)=>button('q:'+a,label,cls,disabled)
function enemyPace(){
 const speed=s.enemySpeed??1
 const label=t('Gegnertempo','Enemy speed')
 const canEdit=!s.me||s.players[s.me].hp>0
 return '<div class="pace" role="group" aria-label="'+label+'"><span>'+label+'</span>'+
 [1,2,3,4].map(n=>'<button data-act="speed'+n+'" aria-pressed="'+(speed===n)+'" '+(canEdit?'':'disabled')+'>'+n+'×</button>').join('')+'</div>'
}
function combat(){
 const mine=s.me===s.turn, ally=s.turn<s.players.length, who=ally?s.players[s.turn].name:enemies()[s.foes[s.turn-s.players.length].kind]
 const ice=ally?s.players[s.turn].ice:s.foes[s.turn-s.players.length].ice
 const one=ice||s.rule==='free'||(s.rule==='classic'&&Math.max(...s.tiles)<=6)
 const rolled=s.dice.length
 return `<div class="arena"><h2>${mine?t('Du bist am Zug','Your turn'):who+' · '+t('am Zug','playing')}</h2>
 ${attackBar()}<small>${t('Durchgang','Cycle')} ${s.attempt} · ${t('Offen','Open')} ${sum(s.tiles)} ${ally&&s.players[s.turn].discount?' −'+s.players[s.turn].discount:''} ${ice?'❄':''}</small>
 <div class="board" style="--n:${s.size};--m:${s.size===9?3:s.size/2}">${Array.from({length:s.size},(_,i)=>button('tile'+(i+1),i+1,'tile'+(!s.tiles.includes(i+1)?' down':pick.includes(i+1)?' on':''),!mine||!rolled||s.blocked||!s.tiles.includes(i+1))).join('')}</div>
 ${rolled?'<div class="dice">'+s.dice.map(die).join('')+'</div><p>'+t('Wurf ','Roll ')+sum(s.dice)+(s.blocked?t(' · Kein Zug möglich',' · No moves left'):'')+'</p>':''}
 ${mine?(rolled?(s.blocked?button('next',t('Zug beenden','End turn'),'gold'):button('close','…','gold')):row(one?button('one',t('1 Würfel','1 die'),'gold'):'',ice?'':button('two',t('2 Würfel','2 dice'),'gold'))):ally&&!s.me?button('skip',t('Überspringen','Skip'),'slim'):!ally?enemyPace():''}</div>`
}
function explain(c,magic){
 const m=magic,h=Math.floor(m/2)
 if(c>=15)return spellBook[c][english?4:3].replace(/\{(\d+)h\}/g,(_,base)=>Number(base)+h)
 return t([
 'Wiederhole den aktuellen Wurf eines Gruppenmitglieds, auch wenn keine Klappe passt.',
 'Der gewählte Gegner spielt dieses oder sein nächstes Brett mit nur einem Würfel.',
 'Heilt ein lebendes Mitglied um '+(15+m)+' LP.',
 'Heilt alle lebenden Mitglieder um je '+(10+m)+' LP.',
 'Fügt dem gewählten Gegner 20 Schaden zu.',
 'Bringt ein gefallenes Mitglied mit '+(35+m)+' LP und seiner ursprünglichen Kartenhand zurück.',
 'Fügt allen Gegnern je '+(3+h)+' Schaden zu.',
 'Fügt einem Gegner '+(8+m)+' Schaden zu.',
 'Schützt das gewählte Mitglied vor dem nächsten Treffer.',
 'Fügt jedem Gegner '+(10+h)+' Schaden zu.',
 'Heilt dich selbst um '+(15+m)+' LP.',
 'Fügt einem Gegner '+(30+m)+' Schaden zu.',
 'Kopiert die erste Gegnerkarte und sperrt seine Zauber. Benötigt einen freien Platz.',
 'Trifft die ersten drei lebenden Gegner für je '+(38+h)+' Schaden.',
 'Sperrt die Zauber eines Gegners und beschränkt ihn auf einen Würfel.'
 ],[
 'Reroll the current allied dice, even if no tiles fit.',
 'Limit the chosen enemy to one die for this board or its next board.',
 'Restore '+(15+m)+' HP to a living ally.',
 'Restore '+(10+m)+' HP to each living ally.',
 'Deal 20 damage to one enemy.',
 'Restore a fallen ally with '+(35+m)+' HP and their original hand.',
 'Deal '+(3+h)+' damage to every enemy.',
 'Deal '+(8+m)+' damage to one enemy.',
 'Block the next hit on the chosen ally.',
 'Deal '+(10+h)+' damage to each enemy.',
 'Restore '+(15+m)+' of your own HP.',
 'Deal '+(30+m)+' damage to one enemy.',
 'Copy the first enemy card and block their spells. Requires a free slot.',
 'Deal '+(38+h)+' damage to each of the first three living enemies.',
 'Block enemy spells and limit the chosen foe to one die.'
 ])[c]
}
function art(c){
 if(c>=15){
  const sheet=c<25?0:1,cell=(c-15)%10
  return `<span class="art" style="background-image:url(spells${sheet}.png);background-size:500% 200%;background-position:${cell%5*25}% ${cell>=5?100:0}%"></span>`
 }
 return `<span class="art" style="background-position:${c%5*25}% ${Math.floor(c/5)*50}%"></span>`
}
function icon(name){
 const d={give:'M3 12h17m-7-7 7 7-7 7',swap:'M3 7h17l-4-4M21 17H4l4 4',discard:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',use:'m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z'}[name]
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'"/></svg>'
}
const allyPicker=()=>choose('target',t('Mitglied','Ally'),s.players.map(p=>p.name+' · '+p.hp+'/'+p.max+' ♥ · '+traits(p)),s.me)
function equipment(){
 const host=s.me===0
 const hand=(p,i)=>p.hand.map(([c,used],k)=>{
 const locked=p.curse&&p.hand.findIndex(([id,u])=>!u&&powers[id]===1)===k
 const actions=(host&&!p.hp)||(i===s.me&&p.hp)
 const cmd=(key,label,disabled=false)=>qb(key+':'+i+':'+k,icon(key)+label,'slim',disabled)
 return `<article class="spell">${art(c)}<div><b>${names()[c]}</b><div>${'✦'.repeat(powers[c])} ${used?t('Verbraucht','Spent'):locked?t('Verflucht','Cursed'):''}</div><p>${explain(c,p.magic)}</p></div>
 ${actions?'<div class="commands">'+((s.stage==='fight'&&p.hp?cmd('use',t('Spielen','Play'),used||locked):'')+
 (s.players.length>1?cmd('give',t('Geben','Give'))+(p.hp?cmd('swap',t('Tausch','Trade')):''):'')+cmd('discard',t('Abwerfen','Discard')))+'</div>':''}</article>`
 }).join('')
 let offer=''
 if(s.offer){
 const [a,,b,,x,y]=s.offer
 offer='<p>'+s.players[a].name+' · '+names()[x[0]]+' ⇄ '+s.players[b].name+' · '+names()[y[0]]+'</p>'+(b===s.me?qb('accept',t('Annehmen','Accept'),'slim'):'')+([a,b].includes(s.me)?qb('decline',t('Abbrechen','Cancel'),'slim'):'')
 }
 return offer+'<details id="attributeInfo"><summary>'+t('Wie wirken Kraft und Magie?','How do stats work?')+'</summary>'+attributeHelp(s.players[s.me])+'</details><div id="targets"></div><div class="targetbar">'+allyPicker()+(s.stage==='fight'?choose('enemy',t('Gegner','Opponent'),s.foes.map((f,i)=>(i+1)+' · '+enemies()[f.kind]+' · '+f.hp+'/'+f.max+' ♥'),s.foes.findIndex(f=>f.hp)):'')+
 (s.players.length>1?choose('other',t('Tauschkarte','Trade for'),[]):'')+'</div>'+
 '<p>'+t('Ziel oben wählen. Für einen Tausch Mitglied und gewünschte Karte auswählen.','Choose a target above. To trade, select a partner and their card.')+'</p>'+
 s.players.map((p,i)=>`<details id="hand${i}" ${i===s.me||(!p.hp&&host)?'open':''}><summary>${p.name} · ${traits(p)} · ${p.hand.length}/10 ${p.hp?'':t('Gefallen','Fallen')}</summary><div class="cards">${hand(p,i)}</div></details>`).join('')
}
function tradeOptions(){
 targetHeads()
 if(!$('other'))return
 $('other').innerHTML=opts(s.players[+$('target').value].hand.map(([c,u])=>names()[c]+(u?' ✓':'')))
}
function merchant(){
 if(s.me)return '<p>'+t('Die Spielleitung kauft für das gewählte Mitglied ein.','The host buys for the selected ally.')+'</p>'
 return '<h3>'+t('Händler · Ziel oben wählen','Merchant · choose recipient above')+'</h3>'+
 '<label>'+t('Karte','Card')+'<select id="goods">'+names().map((_,i)=>i).filter(i=>powers[i]<=s.zone+2).sort((a,b)=>powers[a]-powers[b]).map(i=>'<option value="'+i+'">'+powers[i]+'✦ · '+names()[i]+' · '+15*powers[i]+' ◆</option>').join('')+'</select></label>'+
 '<div class="stats" id="product"></div>'+row(qb('buy:card',t('Karte kaufen','Buy card')),qb('buy:potion',t('Trank +35 ♥ · 15 ◆','Potion +35 ♥ · 15 ◆')))+
 ['str','magic','max'].map((x,i)=>row(qb('buy:'+x,[t('Kraft','Strength'),t('Magie','Magic'),'♥'][i]+' +'+[2,2,15][i]+' · 45 ◆'),qb('buy:'+x+':xp','30 XP '+t('einsetzen','instead')))).join('')+
 qb('buy:points',t('10 Gold in 5 Punkte tauschen','Trade 10 gold for 5 points'))
}
function logLine([event,a,c]){
 const actor=typeof a==='number'&&s.foes[a]?enemies()[s.foes[a].kind]+' '+(a+1):a
 return ({spell:actor+' ✦ '+names()[c],gift:actor+' ← '+names()[c],stolen:actor+' − '+names()[c],rest:actor+' · '+c+t(' offen',' open'),hit:actor+' −'+c+' ♥',compare:t('Team ','Team ')+a+' : '+c,kill:t('Gegner gefallen','Foes slain')+' +'+a,diceWin:t('Würfelsieg','Dice victory')+' +'+a,lost:t('Alle gefallen','All fallen')})[event]
}
let pane=0,scene=''
function rosterSide(right){
 const list=right?s.foes:s.players
 const entries=(right?list.map((_,i)=>i):groupOrder()).map((i,pos)=>{
 const p=list[i]
 const who=right?(i+1)+'. '+enemies()[p.kind]:(pos+1)+'. '+p.name+(s.me===i?t(' (du)',' (you)'):'')
 const title=right?p.powers.map(c=>names()[c]).join(', ')||'—':fields()[0][1].split(' ')[+p.avatar[0]]
 const active=s.stage==='fight'&&s.turn===(right?i+s.players.length:i)
 return `<div data-fx="${right?'f':'p'}${i}" ${right?'data-foe="'+i+'" role="button" tabindex="0" aria-haspopup="dialog"':''} class="unit ${s.stage==='fight'&&right===(s.turn<s.players.length)&&s.aim===i?'marked':''} ${active?'acting':''} ${!p.hp?'fallen':''}">
 ${right?monster(p):portrait(p.avatar)}
 <div><strong title="${who}">${who}</strong><span title="${title}">${title}</span></div>
 <div class="vital"><meter min="0" max="${p.max}" value="${p.hp}"></meter>${p.hp}/${p.max} ♥ ${p.ward?'⛨':''}${p.ice?'❄':''}${p.curse?'☠':''}${p.armor?' ⛨'+p.armor:''}${p.bonus?' +'+p.bonus:''}</div>
 ${right?'<div class="traits">'+t('Zauber ansehen','View spells')+' ⓘ</div>':'<div class="traits">'+t('Kraft ','STR ')+p.str+' · '+t('Magie ','MAG ')+p.magic+' · '+p.xp+' XP</div>'}</div>`
 }).join('')
 return `<aside class="${right?'red':'green'}"><h3>${right?t('Gegner','Enemies'):t('Gruppe','Party')} · ${list.length}</h3><div class="units" id="${right?'rivals':'allies'}">${entries}</div></aside>`
}
function threats(){
 const ids=[...new Set(s.foes.flatMap(f=>f.powers))]
 if(!ids.length)return ''
 return '<h3>'+t('Gegnerzauber','Enemy spells')+'</h3>'+ids.map(c=>'<div class="stats">'+art(c)+'<div>'+names()[c]+'<br>'+enemyText(c)+'</div></div>').join('')
}
function enemyText(c){
 const effects=t([
 'Alle lebenden Helden verlieren 2 LP.','Ein zufälliges Mitglied verliert 6 LP.','Wehrt den nächsten Treffer ab.','Alle lebenden Helden verlieren je 4–10 LP.','Heilt den Gegner um 18 LP.','Ein Mitglied verliert 26 LP.','Stiehlt jedem lebenden Mitglied eine zufällige Karte, sofern vorhanden.','Bis zu drei Mitglieder verlieren je 38 LP.','Blockiert eine einfache Karte pro Mitglied und nimmt einem Mitglied einen Würfel.'
 ],[
 'All living heroes lose 2 HP.','One random hero loses 6 HP.','Blocks the next hit.','Each living hero loses 4–10 HP.','Restores 18 enemy HP.','One hero loses 26 HP.','Steals one random card from each living hero with cards.','Up to three heroes lose 38 HP each.','Blocks one basic card per hero and takes one die from one hero.'
 ])
 return effects[c-6]
}
function stats(){
 return '<h3>'+orderLabel()+'</h3>'+groupOrder().map((i,pos)=>s.players[i]).map((p,pos)=>`<div class="stats">${pos+1}. ${portrait(p.avatar)}<div>${p.name} · ${fields()[0][1].split(' ')[+p.avatar[0]]}<br>${p.hp}/${p.max} ♥ · ${t('Kraft','Strength')} ${p.str} · ${t('Magie','Magic')} ${p.magic} · ${p.xp} XP${p.starter!=null?'<br>'+t('Startkarte','Starter')+' · '+names()[p.starter]:''}</div></div>`).join('')
}
function questView(){
 $('powerTip')?.remove()
 const stage=s.stage,host=!s.me,end=['lost','won','aborted'].includes(stage),fight=stage==='fight'
 const state=Object.fromEntries([...app.querySelectorAll('select,details')].map(el=>[el.id,el.tagName==='DETAILS'?el.open:el.value]))
 const fresh=scene!==s.code+stage+s.round
 scene=s.code+stage+s.round
 if(fresh)pane=0
 const oldScroll=[...app.querySelectorAll('[id]')].map(el=>[el.id,el.scrollTop,el.scrollLeft])
 const mainTitle=({aborted:t('Abbruch','Aborted'),map:t('Reise','Travel'),fight:t('Kampf','Battle'),loot:t('Beute','Loot'),shop:t('Händler','Shop'),won:t('Sieg','Victory'),lost:t('Ende','Result')})[stage]
 const titles=[mainTitle,t('Karten','Cards')+(s.offer?' •':''),t('Welt','World'),t('Menü','Menu')]
 const nav=titles.map((label,i)=>end&&i===1?'':qb('panel:'+i,label,i===pane?'selected':'')).join('')
 let main=''
 const target=choose('award',t('Mitglied','Ally'),s.players.map(p=>p.name+' · '+p.hp+' ♥ · '+p.xp+' XP'),s.players.findIndex(p=>p.hp))
 if(fight)main='<div class="battle">'+rosterSide(false)+combat()+rosterSide(true)+'</div>'+quickHand()
 if(stage==='map')main='<p>'+groupOrder().map(i=>s.players[i].name).join(' → ')+'</p>'+(host?qb('depart',t('Zum Kampf','Enter battle'),'gold'):t('Warte auf die Spielleitung','Waiting for host'))
 if(stage==='loot')main='<h2>'+t('Sieg · Beute','Victory · Loot')+' · +'+s.earned+' P. · +'+(s.earnedGold??s.earned)+' ◆'+(s.earnedXP?' · +'+s.earnedXP+' XP':'')+'</h2>'+(host?target:'')+'<div class="rewards">'+s.loot.map((c,i)=>`<div>${art(c)}<strong>${names()[c]}</strong><p>${explain(c,s.players[s.me].magic)}</p>${host?qb('assign:0:'+i,t('Zuteilen','Assign'),'slim'):''}</div>`).join('')+'</div>'
 if(stage==='shop')main=(s.round===20?'<h2>'+t('Kampagne gewonnen','Campaign won')+'</h2>':'')+(host?target:'')+merchant()
 if(end)main='<h2>'+ (stage==='aborted'?t('Reise abgebrochen','Campaign aborted'):stage==='won'?t('Kampagne gewonnen','Campaign won'):t('Gruppe gefallen','Party defeated'))+'</h2>'+button('ranking',t('Bestenliste','Leaderboard'))+button('leave',t('Hauptmenü','Main menu'))
 const world=pane===2||(!pane&&stage==='map')
 const footer=host&&['loot','shop'].includes(stage)?qb('continue',stage==='loot'&&s.boss?t('Zum Händler','Merchant'):s.round===20?t('Abschließen','Finish'):t('Weiterreisen','Travel onward'),'gold'):''
 const message=s.log.slice(0,2).map(logLine).join(' · ')
 app.innerHTML=`<section class="quest"><div class="heading">${banner(s.team)}<div>${travel(s)}${s.boss?' · Boss':''}</div><div>${s.points} P. · ${s.gold} ◆</div></div>
 ${challengeInfo()}<nav>${nav}</nav><div id="bodyPanel">
 ${world?'<div id="pan">'+landscape()+'</div><p class="hint">↔ '+t('Karte wischen','Swipe map')+'</p>':''}
 <div ${pane?'hidden':''}>${main}${footer}</div>
 <div ${pane!==1?'hidden':''}>${end?'':equipment()}</div>
 <div ${pane!==2&&!(stage==='map'&&!pane)?'hidden':''}>${stats()}${threats()}</div>
 <div ${pane!==3?'hidden':''}><small>Session · ${s.code}</small>${host&&!end&&s.round<=(stage==='loot'||stage==='shop'?19:20)?button('save',t('Speichern & pausieren','Save & pause'),'gold')+abortButton():''}${button("watchInvite",t("Für Zuschauer teilen","Share with spectators"))}${row(button('ranking',t('Bestenliste','Leaderboard')),button('leave',t('Hauptmenü','Main menu')))}<h3>${t('Chronik','History')}</h3>${historyGroups()}</div>
 </div>${message&&pane!==3?'<div class="summary">'+message+'</div>':''}</section>`
 for(const el of app.querySelectorAll('details'))if(el.id in state)el.open=state[el.id]
 for(const id of ['target','enemy','goods','award']){
  if($(id)&&state[id]!==undefined&&Array.from($(id).options).some(o=>o.value===state[id]))$(id).value=state[id]
 }
 if($('target')){
  $('target').onchange=tradeOptions;if($('enemy'))$('enemy').onchange=targetHeads;tradeOptions()
  if($('other')?.options[state.other])$('other').value=state.other
 }
 if($('goods')){
  $('goods').onchange=()=>{
   const c=+$('goods').value
   $('product').innerHTML=art(c)+explain(c,s.players[+$('award').value].magic)
  }
  $('award').onchange=$('goods').onchange
  $('goods').onchange()
 }
 if(fight&&s.turn===s.me&&s.dice.length&&!s.blocked)selection()
 if($('pan'))$('pan').scrollLeft=Math.max(0,$('pan').scrollWidth*.25-$('pan').clientWidth*.34)
 if(!fresh)for(const [id,y,x] of oldScroll)if($(id)){$(id).scrollTop=y;$(id).scrollLeft=x}
 const unit=app.querySelector('.acting')
 if(unit&&unit.parentElement.scrollHeight>unit.parentElement.clientHeight&&previousActor!==s.code+':'+s.turn){
  const area=unit.parentElement
  area.scrollTop=unit.offsetTop-area.offsetTop
 }
 if($('aim'))$('aim').onchange=()=>request('aim',{enemy:+$('aim').value})
 mountHints()
 previousActor=s.code+':'+s.turn
}
let previousActor=''
function questAction(a){
 const [,act,i,k]=a.split(':')
 if(act==='continue'&&s.stage==='loot'&&s.loot.length&&!confirm(t('Übrige Beute zurücklassen?','Leave remaining loot behind?')))return
 if(['give','swap'].includes(act)&&+$('target').value===+i)return notice(t('Wähle ein anderes Mitglied.','Select another ally.'))
 if(act==='discard'&&!confirm(t('Karte abwerfen?','Discard card?')))return
 if(act==='panel'){pane=+i;questView();$('bodyPanel').scrollTop=0;return}
 const target=+($(act==='assign'||act==='buy'?'award':'target')?.value||0),enemy=+($('enemy')?.value||0)
 if(act==='buy')return request(act,{target,item:i,xp:k==='xp',idx:+$('goods').value})
 request(act,{target,enemy,idx:+(k||0),from:+(i??s.me),other:+($('other')?.value||0)})
}
