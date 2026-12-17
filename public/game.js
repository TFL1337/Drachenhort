const errors={
 'PIN falsch.':'Incorrect PIN.', 'Bitte später erneut versuchen.':'Please try again later.', 'Link ungültig.':'Invalid link.', 'Anderer Platz belegt.':'Already occupying another seat.',
 'Die Partie läuft bereits.':'The game has already started.',
 'Ungültige Eingabe':'Invalid input',
 'Speicherordner fehlt oder ist gesperrt.':'Storage directory unavailable.',
 'Bitte sechs Zeichen eingeben.':'Enter a six-character code.',
 'Speichern fehlgeschlagen':'Could not save game',
 'Partie nicht gefunden':'Game not found',
 'Partie abgelaufen':'Game expired',
 'Partie läuft bereits oder ist voll.':'Game already started or full.',
 'Bitte 1–18 Buchstaben oder Ziffern verwenden.':'Use 1–18 letters or numbers.',
 'Name bereits vergeben':'Name already taken',
 'Bitte erneut beitreten.':'Please rejoin.',
 'Spielstand geändert. Bitte erneut versuchen.':'Game updated. Please try again.',
 'Speicherfehler':'Storage error'
}
const $=id=>document.getElementById(id), app=$('app')
const rules={get classic(){return t('Ein Würfel wählbar, sobald alle Zahlen über 6 zu sind','One die allowed once all tiles above 6 are closed')},get double(){return t('Immer zwei Würfel','Always two dice')},get free(){return t('Freie Wahl zwischen einem und zwei Würfeln','Choose one or two dice')}}
const key=localStorage.keyBox ||= Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
let s, busy=false, pick=[], promptInstall, timer
const invite=new URL(location.href).searchParams.get('code')?.toUpperCase()
const link=()=>location.href.split(/[?#]/)[0]+'?code='+s.code
function notice(msg){
 clearTimeout(timer)
 $('toast').textContent=msg
 timer=setTimeout(()=>$('toast').textContent='',3500)
}
function modal(title,body){
 if(title===t('Spielregeln','How to play'))body+=campaignRules()
 $('info').innerHTML='<h2>'+title+'</h2>'+body+t('<form method="dialog"><button>Schließen</button></form>','<form method="dialog"><button>Close</button></form>')
 const change=document.createElement('button')
 change.textContent=t('English','Deutsch')
 change.onclick=()=>{
 const help=title===t('Spielregeln','How to play')
 $('info').close()
 switchLanguage()
 $(help?'help':'install').click()
 }
 $('info').append(change)
 $('info').showModal()
}
$('help').onclick=()=>modal(t('Spielregeln','How to play'),t('<p>Schließe möglichst alle Klappen. Würfle und wähle offene Zahlen, die zusammen genau den Wurf ergeben. Bei 8 etwa 8, 3 + 5 oder 1 + 2 + 5. Bestätige und würfle erneut.</p><p>Gibt es keine Kombination, zählen alle offenen Zahlen als Minuspunkte. Alle Klappen zu ergibt null Punkte. Jeder spielt pro Runde einmal mit frischem Brett. Die niedrigste Gesamtsumme gewinnt. Bei Gleichstand teilen sich die Besten den Sieg.</p><p>Die Würfelregel legt die Spielleitung vor Beginn fest. Im klassischen Spiel darfst du einen Würfel nehmen, wenn alle Zahlen über 6 geschlossen sind.</p>','<p>Roll and select open tiles adding up to the roll. For 8, try 8, 3 + 5 or 1 + 2 + 5. Confirm and roll again.</p><p>If no combination works, the open tiles count against you. Close them all for zero points. Everyone gets a fresh board each round. The lowest total wins. Tied players share the victory.</p><p>The host sets the dice rule. In classic mode you may use one die when all tiles above 6 are closed.</p>'))
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e})
$('install').onclick=async()=>{
 if(promptInstall){await promptInstall.prompt();promptInstall=null}
 else modal(t('App installieren','Install app'),t('<p>Öffne diese Seite über HTTPS oder localhost. Wähle im Browsermenü „App installieren“ oder in Safari „Teilen“ und „Zum Home-Bildschirm“. Zum Spielen brauchst du eine Verbindung zum Server.</p>','<p>Open this page via HTTPS or localhost. Choose Install app from the browser menu, or Share and Add to Home Screen in Safari. Playing requires a server connection.</p>'))
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{})
const button=(act,label,cls='',disabled=false)=>`<button data-act="${act}" class="${cls}" ${disabled?'disabled':''}>${label}</button>`
const row=(...items)=>'<div class="row">'+items.join('')+'</div>'
const sum=arr=>arr.reduce((a,b)=>a+b,0)
function home(config=false){
 const name=$('nick')?.value??localStorage.boxName??''
 app.innerHTML=`<small>✦ &nbsp; ${t('Die Drachenschenke','The Dragon Tavern')} &nbsp; ✦</small><h1>Shut the Box</h1><section>
 <h2>${config?t('Spiel einrichten','Game settings'):t('Willkommen am Tisch','Welcome to the table')}</h2>
 <label>${t('Dein Name','Your name')}<input id="nick" placeholder="${t('Heldenname','Hero name')}" maxlength="18" autocomplete="nickname"></label>
 ${config?modeForm()+row(t('<label>Klappen<select id="size"><option>9</option><option>10</option><option>12</option></select></label>','<label>Tiles<select id="size"><option>9</option><option>10</option><option>12</option></select></label>'),t('<label>Runden<select id="rounds"><option>1</option><option>3</option><option>5</option><option>10</option></select></label>','<label>Rounds<select id="rounds"><option>1</option><option>3</option><option>5</option><option>10</option></select></label>'))+
 t('<label>Würfelregel<select id="rule"><option value="classic">Klassisch</option><option value="double">Zwei Würfel</option><option value="free">Freie Wahl</option></select></label><p id="description">','<label>Dice rule<select id="rule"><option value="classic">Classic</option><option value="double">Two dice</option><option value="free">Free choice</option></select></label><p id="description">')+rules.classic+'</p><label class="publication"><input id="publish" type="checkbox">'+t('Ich stimme zu, dass alle diese Partie mit Spielernamen und Ergebnissen live verfolgen können.','I agree to let everyone watch this game live, including player names and scores.')+'</label><p>'+t('Endstände mit Namen, Figuren und Karten sind immer öffentlich.','Final scores including names, characters and hands are always public.')+'</p>'+button('create',t('Partie erstellen','Create game'),'gold')+button('back',t('Zurück','Back'),'link'):
 button('config',t('Neue Partie','New game'),'gold')+t('<hr><label>Session-Code<input id="code" maxlength="6" placeholder="ABC123" style="text-transform:uppercase;letter-spacing:4px"></label>','<hr><label>Session code<input id="code" maxlength="6" placeholder="ABC123" style="text-transform:uppercase;letter-spacing:4px"></label>')+button('join',t('Partie beitreten','Join game'))+t('<p>1–6 Spieler · Solo oder gemeinsam</p>','<p>1–6 players · Solo or together</p>')}
 ${config?'':button('watch',t('Betrachter-Modus','Spectator mode'))+button('ranking',t('Ewige Bestenliste','All-time leaderboard'),'link')}
 </section>`
 $('nick').value=name
 if(config){$('mode').onchange=modeChange;modeChange()}
 if(config) $('rule').onchange=()=> $('description').textContent=rules[$('rule').value]
 else if(invite&&/^[A-Z0-9]{6}$/.test(invite)) $('code').value=invite
}
// The cookie remembers only the table. The private player key stays in browser storage.
function resumeCookie(code){
 document.cookie='dhResume='+code+'; Max-Age='+(code?86400:0)+'; Path='+location.pathname.replace(/[^/]*$/,'')+'; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'')
}
let reconnecting=false
async function restoreTable(){
 if(recovery||watching||s||busy||reconnecting)return
 const code=cookieValue('dhResume')||sessionStorage.boxCode
 if(!/^[A-Z0-9]{6}$/.test(code)||invite&&invite!==code)return
 reconnecting=true
 try{await request('state',{code})}finally{reconnecting=false}
}
async function request(action,data={}){
 if(busy&&action==='state')return
 if(busy)return notice(t('Bitte kurz warten …','Please wait …'))
 if(action!=='state')busy=true
 const before=s
 try{
 const res=await fetch('api.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,key,avatar:hero,code:s?.code,rev:s?.rev,...data}),signal:AbortSignal.timeout(8000)})
 const next=await res.json()
 if(watching||action==='state'&&before!==s)return
 if($('editor').open&&((!next.error&&next.phase!=='lobby')||next.error)){
   $('editor').close()
   if(!next.error&&before?.phase==='lobby')notice(t('Spiel gestartet. Es gilt die zuletzt gespeicherte Figur.','Game started with your last saved character.'))
 }
 if(next.error){
   if(s?.phase==='quest'&&next.error==='Ungültige Eingabe')return notice(t('Prüfe Ziel, Kartenplatz, Kosten und Zugphase.','Check target, card space, costs and turn phase.'))
   if(action==='state'&&/abgelaufen|gefunden|beitreten/.test(next.error))leave()
   return notice(english?(errors[next.error]||"Invalid action. Please try again."):next.error)
 }
 if(!s||next.rev>=s.rev)scheduleRefresh(next.waitMs)
 if(!s||next.rev>s.rev){
   const same=s&&s.phase===next.phase&&['play','quest'].includes(s.phase)&&s.turn===next.turn&&s.round===next.round&&String(s.dice)===String(next.dice)
   if((next.paused||next.stage!=='fight'||next.round!==before?.round)&&$('castNow'))$('info').close()
   s=next
   localStorage.boxName=s.players[s.me].name
   if(s.phase==='end'||['lost','won','aborted'].includes(s.stage)){resumeCookie('');delete sessionStorage.boxCode}
   else{sessionStorage.boxCode=s.code;resumeCookie(s.code)}
   history.replaceState(null,'',link())
   if(!same)pick=[]
   if(validHero(s.players[s.me].avatar)){hero=s.players[s.me].avatar;savePrefs()}
   draw()
   animateActions(before,s,app)
   sound.events(before,s)
 }
 }catch(e){if(action==='avatar')$('editor').close();notice(t('Verbindung zum Spielserver fehlgeschlagen.','Could not connect to the game server.'))}
 finally{if(action!=='state')busy=false}
}
function leave(){
 resumeCookie('')
 s=null
 headerControls()
 delete sessionStorage.boxCode
 history.replaceState(null,'',location.pathname)
 home()
 $('code').value=''
}
function die(n){
 return '<div class="die" aria-label="'+n+'">'+['','5','19','159','1379','13579','134679'][n].split('').map(k=>`<i style="grid-area:${Math.ceil(k/3)}/${(k-1)%3+1}"></i>`).join('')+'</div>'
}
function draw(){
 headerControls()
 if(s.paused)return pausePage()
 if(s.phase==='quest')return questView()
 const {phase,players,me,turn,dice,tiles,size,rule,rounds}=s
 const host=me===0, mine=turn===me, play=phase==='play', lobby=phase==='lobby'
 const best=Math.min(...players.map(p=>p.score))
 const roster=players.map((p,i)=>`<div class="player ${play&&i===turn?'active':''}">${portrait(p.avatar)}${i?'':'♛'} <span>${p.name}${i===me?t(' (du)',' (you)'):''}${lobby?lobbyStats(p.avatar):''}</span>${lobby?(i===me?button('editHero',t('Bearbeiten','Edit'),'slim'):host&&i?button('remove'+i,t('Entfernen','Remove'),'slim'):'') :p.score+t(' P.',' pts')}</div>`).join('')
 let content=''
 if(lobby)content=(s.team?banner(s.team)+briefing():'')+`${t('<small>Session-Code','<small>Session code')}</small><h2 style="letter-spacing:6px;font-size:34px">${s.code}</h2>
 ${row(button('share',t('Einladen','Invite')),button('copy',t('Code kopieren','Copy code')))}<p>${size}${t(' Klappen · ',' tiles · ')}${rounds} ${t(rounds>1?'Runden':'Runde',rounds>1?'rounds':'round')}<br>${rules[rule]}</p>
 <hr>${t('<small>Spieler','<small>Players')} · ${players.length} / 6</small>${roster}<br>${host?button('start',players.length===1?t('Solo starten','Play solo'):t('Spiel starten','Start game'),'gold'):t('<p>Die Spielleitung startet die Partie.</p>','<p>Waiting for the host to start.</p>')}`
 else if(!play){
 const winners=players.filter(p=>p.score===best).map(p=>p.name)
 content=`<small>${t('✦ Endstand','✦ Final scores')} ✦</small><h2>${s.stage==='aborted'?t('Partie abgebrochen','Game aborted'):players.length===1?t('Partie beendet','Game over'):winners.join(' & ')+(winners.length>1?t(' gewinnen!',' win!'):t(' gewinnt!',' wins!'))}</h2><p>${s.last}</p>${roster}<br>${host?button('start',t('Revanche','Rematch'),'gold')+button('lobby',t('Zurück zum Warteraum','Back to lobby'),'link'):t('<p>Warte auf die Spielleitung für eine Revanche.</p>','<p>Waiting for the host to start a rematch.</p>')}`
 }else{
 const one=rule==='free'||(rule==='classic'&&Math.max(...tiles)<=6)
 content=`${t('<small>Runde','<small>Round')} ${s.round} / ${rounds} · ${s.code}</small><h2>${mine?t('Du bist am Zug','Your turn'):players[turn].name+t(' ist am Zug',' is playing')}</h2>
 <div class="board" style="--n:${size};--m:${size===9?3:size/2}">${Array.from({length:size},(_,i)=>button('tile'+(i+1),i+1,'tile'+(tiles.includes(i+1)?(pick.includes(i+1)?' on':''):' down'),!mine||!dice.length||s.blocked||!tiles.includes(i+1))).join('')}</div>
 ${dice.length?'<div class="dice">'+dice.map(die).join('')+'</div>':''}
 <p>${s.blocked?t('Kein Zug möglich · ','No moves left · ')+sum(tiles)+t(' Punkte',' points'):dice.length?t('Wurf ','Roll ')+sum(dice)+t(' · Offen ',' · Open ')+sum(tiles):rules[rule]}</p>
 ${mine?(s.blocked?button('next',t('Zug beenden','End turn'),'gold'):dice.length?button('close',t('Klappen schließen','Close tiles'),'gold',true):row(one?button('one',t('1 Würfel','1 die'),'gold'):'',button('two',t('2 Würfel','2 dice'),'gold'))):t('<p>Du schaust zu.</p>','<p>You are watching.</p>')}
 <p>${s.last?t('Letzter Zug · ','Last turn · ')+s.last:''}</p>${roster}${host&&!mine?button('skip',t('Zug überspringen','Skip turn'),'link'):''}`
 }
 if(play&&host)content+='<details><summary>'+t('Menü','Menu')+'</summary>'+abortButton()+'</details>'
 app.innerHTML='<section class="'+(play?'wide':'')+'">'+content+button('watchInvite',t('Für Zuschauer teilen','Share with spectators'),'link')+button('leave',t('Zum Hauptmenü','Main menu'),'link')+'</section>'
 if(play&&mine&&dice.length&&!s.blocked)selection()
}
function selection(){
 const b=app.querySelector('[data-act=close]')
 b.textContent=t('Schließen · ','Close · ')+sum(pick)+' / '+sum(s.dice)
 b.disabled=sum(pick)!==sum(s.dice)
}
app.onclick=async e=>{
 const a=e.target.closest('[data-act]')?.dataset.act
 if(a==='mini')return openMini(e.target.closest('.mini'))
 if(watching)return a&&watchAction(a)
 if(a==='editHero')return $('profile').click()
 if(a==='watch')return enterWatch()
 if(a==='watchInvite')return watchInvite()
 if(!a||busy||reconnecting)return
 if(['recover','resume','save','passCopy','passShare','abort','cancelRecovery'].includes(a))return control(a)
 if(a==='damageHelp')return damageHelp()
 if(a.startsWith('mode')){$('mode').value=a.slice(-1);modeChange();return}
 if(a==='config'||a==='back')return home(a==='config')
 if(a==='leave'){if(confirm(t('Zum Hauptmenü? Mit dem Code kannst du im selben Browser wieder einsteigen.','Return to the menu? Use the code in this browser to rejoin.')))leave();return}
 if(a==='ranking')return leaderboard()
 if(a.startsWith('q:'))return questAction(a)
 if(a==='create'||a==='join'){
 if(a==='create'&&$('mode').value==='1'&&!/^[\p{L}\p{N} ._'-]{1,28}$/u.test($('team').value.trim()))return notice(t('Bitte einen Gruppennamen mit 1–28 Zeichen eingeben.','Enter a team name of 1–28 characters.'))
 const name=$('nick').value.trim()
 if(!name)return notice(t('Gib deinen Namen ein.','Enter your name.'))
 return request(a,a==='create'?{name,visible:$('publish').checked,...teamData(),size:+$('size').value,rule:$('rule').value,rounds:+$('rounds').value}:{name,code:$('code').value.trim().toUpperCase()})
 }
 if(a==='share'||a==='copy'){
 const value=a==='share'?link():s.code
 try{
 if(a==='share'&&navigator.share)return await navigator.share({title:'Shut the Box',text:t('Komm an meinen Tisch! Code ','Join my table! Code ')+s.code,url:value})
 await navigator.clipboard.writeText(value)
 notice(a==='share'?t('Link kopiert','Link copied'):t('Code kopiert','Code copied'))
 }catch(err){if(err.name!=='AbortError')window.prompt(t('Zum Kopieren','Copy this'),value)}
 return
 }
 if(/^tile\d+$/.test(a)){
 const n=+a.slice(4)
 pick=pick.includes(n)?pick.filter(x=>x!==n):[...pick,n]
 e.target.classList.toggle('on')
 selection()
 return
 }
 if(a.startsWith('remove'))return request('remove',{index:+a.slice(6)})
 if(a==='skip'&&!confirm(t('Zug mit den offenen Punkten werten?','End this turn and score the open tiles?')))return
 if(/^speed[1-4]$/.test(a)){
  const speed=Number(a.slice(-1))
  if(speed!==(s.enemySpeed??1))return request('speed',{speed})
  return
 }
 if(a==='one'||a==='two')return request('roll',{n:a==='one'?1:2})
 request(a,{pick})
}
$('soundButton').onclick=sound.open
mountProfile()
installation()
if(watching)enterWatch();else if(recovery)recoveryPage();else{home();restoreTable()}
preload()
// Follow server deadlines without relying on the device clock.
var pollTimer
function scheduleRefresh(wait=1100){
 clearTimeout(pollTimer)
 pollTimer=setTimeout(refreshGame,Math.max(20,Math.min(1100,wait)))
}
function refreshGame(){
 scheduleRefresh()
 if(watching||document.hidden)return
 if(s)request('state')
 else restoreTable()
}
window.addEventListener('online',refreshGame)
window.addEventListener('pageshow',refreshGame)
document.addEventListener('visibilitychange',refreshGame)
scheduleRefresh()
setInterval(()=>{if(s&&sessionStorage.boxCode===s.code&&!document.hidden)resumeCookie(s.code)},60000)
