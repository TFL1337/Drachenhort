const recovery=/^#resume=([A-Z0-9]{6})\.([0-5])\.([a-f0-9]{64})$/.exec(location.hash)
const pinField=()=>'<label>'+t('Vierstellige PIN','Four-digit PIN')+'<input autocomplete="off" type="password" maxlength="4" inputmode="numeric" id="pin"></label>'
const abortButton=()=>button('abort',t('Partie abbrechen','End game early'),'danger')
function recoveryPage(){
 app.innerHTML='<section><h2>'+t('Zurück zur Reise','Return to campaign')+'</h2>'+recovery[1]+' · '+t('Platz ','Seat ')+(+recovery[2]+1)+pinField()+button('recover',t('Platz übernehmen','Recover seat'),'gold')+button('cancelRecovery',t('Zurück','Back'),'link')+'</section>'
}
function pausePage(){
 const value=app.querySelector('#pin')?.value||'',seat=$('seat')?.value
 app.innerHTML='<section>'+banner(s.team)+'<h2>'+t('Reise gespeichert','Campaign saved')+'</h2>'+travel(s)+'<p>'+t('Persönlichen Link sichern. Teile jeden Link nur mit der genannten Person und die PIN getrennt. Der nächste Speicherstand ersetzt diese Links.','Save your personal link. Share each link only with the named player and send the PIN separately. Saving again replaces these links.')+'</p>'+
 '<label>'+t('Wiedereinstieg für','Return link for')+'<select id="seat">'+Object.keys(s.passes).map(i=>'<option value="'+i+'">'+s.players[i].name+(+i?'':' ♛')+'</option>').join('')+'</select></label><input id="passLink" readonly>'+row(button('passCopy',t('Kopieren','Copy')),button('passShare',t('Teilen','Share')))+'<hr>'+
 (s.me?t('Die Spielleitung setzt die Reise fort.','Waiting for host to resume.'):pinField()+button('resume',t('Weiterspielen','Resume'),'gold')+abortButton())+button('leave',t('Zum Hauptmenü','Main menu'),'link')+'</section>'
 if(app.querySelector('#pin'))app.querySelector('#pin').value=value
 if(seat&&s.passes[seat])$('seat').value=seat
 $('seat').onchange=()=>{$('passLink').value=cleanURL()+'#resume='+s.code+'.'+$('seat').value+'.'+s.passes[$('seat').value]}
 $('seat').onchange()
}
async function control(a){
 if(a==='cancelRecovery'){location.replace(cleanURL());return}
 if(a==='abort'){
  if(confirm(t('Partie für alle beenden und den aktuellen Stand öffentlich werten?','End for everyone and publish the current scores?')))request(a)
  return
 }
 if(a==='save'){
  $('info').innerHTML='<h2>'+t('Speichern & pausieren','Save & pause')+'</h2><p>'+t('PIN festlegen und aufbewahren. Alle Züge pausieren nach dem Speichern.','Set and remember the PIN. All turns pause once saved.')+'</p>'+pinField()+'<form method="dialog"><button class="gold" value="save">'+t('Speichern','Save')+'</button><button>'+t('Zurück','Back')+'</button></form>'
  $('info').querySelector('.gold').onclick=e=>{
   const pin=$('info').querySelector('#pin').value
   if(!/^[0-9]{4}$/.test(pin)){e.preventDefault();$('pin').focus();return}
   request('pause',{pin})
  }
  $('info').showModal()
  return
 }
 if(a==='resume'||a==='recover'){
  const pin=app.querySelector('#pin').value
  if(!/^[0-9]{4}$/.test(pin))return notice(t('Vier Ziffern eingeben.','Enter four digits.'))
  return request(a,a==='resume'?{pin}:{pin,code:recovery[1],seat:+recovery[2],pass:recovery[3]})
 }
 const url=$('passLink').value
 try{
  if(a==='passShare'&&navigator.share)return await navigator.share({title:'Drachenhort',url})
  await navigator.clipboard.writeText(url);notice(t('Link kopiert','Link copied'))
 }catch(e){if(e.name!=='AbortError')window.prompt(t('Link kopieren','Copy link'),url)}
}
function installation(){
 const display=matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)')
 const update=()=>{$('install').hidden=display.matches||!!navigator.standalone||localStorage.hortInstalled===cleanURL()}
 display.addEventListener?.('change',update)
 const installed=()=>{localStorage.hortInstalled=cleanURL();update()}
 if(display.matches||navigator.standalone)installed()
 update()
 window.addEventListener('appinstalled',installed)
 window.addEventListener('beforeinstallprompt',()=>{delete localStorage.hortInstalled;update()})
 window.addEventListener('storage',update)
 navigator.getInstalledRelatedApps?.().then(list=>{
  if(list.some(x=>x.platform==='webapp'&&x.url===new URL('app.webmanifest',location.href).href))installed()
 }).catch(()=>{})
}
const travel=m=>zones()[m.zone]+' · Zone '+((m.round-1)%4+1)+'/4 · '+t('Welt','World')+' '+m.round+'/20'
const traits=p=>t('Kraft ','STR ')+p.str+' · '+t('Magie ','MAG ')+p.magic
function attributeHelp(p){
 return '<p>'+t('Kraft bestimmt den Schaden am Zugende. Geschlossene Klappen ÷ alle Klappen × Kraft, abgerundet. Alle Klappen zu? Der Treffer entspricht den maximalen LP des Gegners. Magie erhöht z. B. Heilung auf 15 + ','Strength sets end-of-turn damage. Closed tiles ÷ all tiles × strength, rounded down. Shut all tiles to deal the target’s maximum HP as damage. Magic raises healing to 15 + ')+p.magic+' = '+(15+p.magic)+' ♥. '+t('Karten zeigen bereits deinen Bonus. Beide Werte ändern keine Würfelaugen.','Card values include your bonus. Neither stat changes the dice.')+'</p>'
}
function attackBar(){
 const ally=s.turn<s.players.length,a=s.attack
 if(!a)return ''
 const list=ally?s.foes:s.players
 const label=(v,i)=> (ally?(i+1)+'. '+enemies()[v.kind]:v.name)+' · '+v.hp+' ♥'
 const select=ally&&s.turn===s.me&&!s.locked&&list.filter(v=>v.hp).length>1
 const who=select?'<select id="aim" aria-label="'+t('Angriffsziel','Target')+'">'+list.map((v,i)=>v.hp?'<option value="'+i+'" '+(i===s.aim?'selected':'')+'>'+label(v,i)+'</option>':'').join('')+'</select>':label(list[s.aim],s.aim)
 return '<div class="attack '+(ally?'':'incoming')+'">⚔ '+who+'<br>'+ (s.size-s.tiles.length)+'/'+s.size+t(' zu · Zugende −',' closed · End turn −')+a.now+' ♥ · '+t('max.','max')+' −'+a.max+' ♥ '+button('damageHelp','ⓘ','slim')+'</div>'
}
function damageHelp(){
 const a=s.attack,h=s.turn<s.players.length
 popup(t('Würfelschaden','Dice damage'),'<p>'+t('Am Zugende treffen geschlossene Klappen das markierte Ziel.','At turn end, closed tiles hit the marked target.')+'</p>'+ (s.size-s.tiles.length)+' ÷ '+s.size+' × '+a.strength+(h?' + '+(s.players[s.turn].bonus||0):'')+' → '+a.raw+' → −'+a.now+' ♥<p>'+t('Teilschaden wird abgerundet. Bei allen geschlossenen Klappen zählt für Helden die maximale Lebensenergie des Ziels. Schutz kann den Treffer abwehren. Die Anzeige zeigt den Schaden, die LP sinken höchstens auf null. Gegner wählen zufällig und treffen nach Kraft. Der niedrigere Restwert im Gruppenschnitt gewinnt, bei Gleichstand ihr. Bei einer Niederlage wird der direkte Würfelschaden vom Gruppenschaden pro Person abgezogen.','Partial damage rounds down. A perfect hero board deals the target’s maximum HP as damage. Protection can block the hit. Damage is shown in full, but HP cannot drop below zero. Enemies target randomly and use strength. Lowest average remainder wins, ties favour heroes. On a loss each hero’s dice damage is deducted from the group penalty.')+'</p>'+attributeHelp(s.players[s.me]))
}
function popup(title,body){
 $('info').innerHTML='<h2>'+title+'</h2>'+body+'<form method="dialog"><button>'+t('Schließen','Close')+'</button></form>'
 $('info').showModal()
}
function mini(c,magic,idx='',foe=false){
 const desc=names()[c]+' · '+(foe?enemyText(c):explain(c,magic))
 return '<button class="mini" data-act="mini" data-card="'+c+'" data-index="'+idx+'" title="'+desc+'" aria-label="'+desc+'">'+art(c)+'</button>'
}
function quickHand(){
 const p=s.players[s.me]
 if(!p.hp)return ''
 const blocked=p.curse?p.hand.findIndex(([c,u])=>!u&&powers[c]===1):-1
 const cards=p.hand.map(([c,u],i)=>u||blocked===i?'':mini(c,p.magic,i)).join('')
 return cards?'<div class="quick" id="quick"><strong>✦ '+t('Bereit','Ready')+'</strong>'+cards+'</div>':''
}
function openMini(el){
 const c=+el.dataset.card,i=el.dataset.index
 if(!i)return popup(names()[c],'<div class="stats">'+art(c)+el.title.slice(names()[c].length+3)+'</div>')
 const foe=[1,4,7,11,12,14,16,18,22,25,27,29,33].includes(c)
 const ally=[2,5,8,17,20,26].includes(c)
 const list=foe?s.foes:ally?s.players:[]
 const options=list.map((v,k)=>(c===5?!v.hp:v.hp)?'<option value="'+k+'">'+(foe?(k+1)+'. '+enemies()[v.kind]:v.name)+' · '+v.hp+'/'+v.max+' ♥</option>':'').join('')
 const enabled=(!list.length||options)&&(![0,21,28,34].includes(c)||s.turn<s.players.length&&(![0,21].includes(c)||s.dice.length))&&(c!==12||s.players[s.me].hand.length<10)
 popup(names()[c],'<div class="stats">'+art(c)+explain(c,s.players[s.me].magic)+'</div>'+(options?'<select id="victim">'+options+'</select>':'')+(enabled?'<button id="castNow" class="gold">'+t('Ausspielen','Play card')+'</button>':'<p>'+t('Momentan fehlt ein passendes Ziel, ein Wurf oder ein freier Platz.','Requires a valid target, roll or free slot.')+'</p>'))
 const chosen=foe&&s.turn<s.players.length?s.aim:ally?s.me:-1
 if($('victim')?.querySelector('[value="'+chosen+'"]'))$('victim').value=chosen
 if($('castNow'))$('castNow').onclick=()=>{
  const k=+($('victim')?.value||0)
  $('info').close()
  if(s.players[s.me].hand[i]?.[0]!==c)return notice(t('Kartenhand geändert','Hand changed'))
  request('use',{idx:+i,enemy:foe?k:0,target:ally?k:s.me})
 }
}
function historyGroups(){
 let html=''
 for(let i=0;i<s.log.length;i+=6)html+='<details id="events'+i+'" '+(!i?'open':'')+'><summary>'+ (i? t('Ältere Ereignisse','Older events'):t('Zuletzt','Latest'))+' · '+(i+1)+'–'+Math.min(i+6,s.log.length)+'</summary>'+s.log.slice(i,i+6).map(logLine).join('<br>')+'</details>'
 return html
}
