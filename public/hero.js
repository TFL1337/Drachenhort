const cookieValue=k=>document.cookie.split('; ').find(x=>x.startsWith(k+'='))?.split('=')[1]
function remember(k,v){
 document.cookie=k+'='+v+'; Path='+location.pathname.replace(/[^/]*$/,'')+'; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'')
}
let english=cookieValue('dhLang')==='en'
const t=(de,en)=>english?en:de
const validHero=x=>/^[0-4][01][0-3][0-4][0-5][0-5][0-5][0-4]([0-5][0-4])?$/.test(x)
let hero=validHero(cookieValue('dhHero'))?cookieValue('dhHero'):Array.from([5,2,4,5,6,6,6,5,6,5],n=>Math.floor(Math.random()*n)).join('')
let draft=hero
function savePrefs(){
 remember('dhLang',english?'en':'de')
 remember('dhHero',hero)
 document.documentElement.lang=t('de','en')
}
savePrefs()
// Source rectangles are measured on the transparent artwork sheets.
const sheets={
 crowns:[1024,1536,[26,10,998,420],[30,436,993,676],[30,655,994,1000],[30,1008,994,1138],[13,1152,1012,1522]],
 frames:[1536,1024,[7,0,511,490],[544,0,989,487],[1026,1,1522,484],[211,453,788,1006],[821,435,1244,984]],
 insignia:[1254,1254,[50,8,374,392],[455,6,794,394],[874,6,1203,394],[46,405,380,782],[457,405,792,784],[872,474,1214,721],[47,842,372,1216],[532,797,710,1245],[894,794,1160,1238]]
}
const finishes=[
 'saturate(1.08)','saturate(.14) brightness(1.25) hue-rotate(175deg)',
 'hue-rotate(108deg) saturate(.52)','hue-rotate(-23deg) saturate(.89)',
 'hue-rotate(240deg) saturate(.56) brightness(1.12)','hue-rotate(162deg) saturate(.57) brightness(1.22)'
]
const pigments=['#ffda88','#eeeef5','#63e4b7','#f18450','#d1a1ff','#89dcff']
function relic(sheet,index,x,y,w,h,finish){
 const [W,H,...cells]=sheets[sheet]
 const [u,v,r,b]=cells[index]
 const width=r-u,height=b-v
 return `<span class="relic" style="left:${x-w/2}%;top:${y}%;width:${w}%;height:${h}%;background-image:url(${sheet}.png);background-size:${100*W/width}% ${100*H/height}%;background-position:${100*u/(W-width)}% ${100*v/(H-height)}%;filter:${finish} drop-shadow(0 .005em .005em #160901bc)"></span>`
}
// Thin tapered brush strokes follow the cheekbone, below the eyes.
const motifs=['',
 'M0 0Q5 3 12 3Q6 5 1 2ZM1 3Q5 6 10 5Q6 7 2 5ZM3 6L8 7L4 8Z',
 'M1 0L3 1Q3 6 1 11L1 5ZM5 1L7 2L4 13L5 5ZM9 2L11 3L7 10Z',
 'M0 0Q6 4 12 3L6 6L8 4Q4 4 0 0M1 3Q4 6 7 6L4 10L4 7ZM7 8Q9 5 12 5Q10 6 7 8Z',
 'M0 0Q5 4 12 2Q7 5 6 10Q5 5 0 0M3 2.7Q5 5 6 7.8L8.7 3.6Q6 4.3 3 2.7M5 4.6L6 4.2L7 4.8L6 6.3ZM1 5L2 4L3 6L2 7ZM5.3 11L6 10L6.7 11L6 12.5Z',
 'M0 0L10 2L5 5L9 5L1 13L6 6L2 6L6 3Z']
function portrait(code){
 const [race,sex,style,tone,hat,metal,crest,frame,mark=0,jewel=0]=Array.from(validHero(code)?code:'20000000',Number)
 const filter=['none','brightness(.82) saturate(1.25)','sepia(.38) brightness(1.12)','saturate(.55) contrast(1.18)','grayscale(1)'][tone]
 const finish=finishes[metal]
 const offset=[[[1,4,2,1,2],[2,4,3,1,3]],[[0,2,0,1,3],[0,2,2,1,3]],[[0,2,0,0,2],[1,3,1,1,3]],[[0,1,0,0,3],[0,1,0,1,3]]][style][sex][race]
 const wide=[1.04,.94,.96,1.01,1.05][race]-(sex ? .035:0)
 const brow=[0,24,25,22,22,23][hat]+(race===3?3:0)+(style===3?-2:0)
 const h=[0,22,16,23,9,21][hat]
 const head=hat?relic('crowns',hat-1,50+offset,brow-h,[0,55,56,85,54,73][hat]*wide,h,finish):''
 const earX=[28,25,24,29,30][race]-(sex?1:0)
 const earY=[46,45,46,49,46][race]+(style===3?-3:0)
 const ears=jewel?[-1,1].map(side=>relic('insignia',4+jewel,50+offset+side*earX,earY,[0,4,6,5,6][jewel],[0,4,8,13,10][jewel],finish)).join(''):''
 const cheek=race===3?49:style===3?37:41
 const paint=mark?`<svg viewBox="0 0 100 100" fill="${pigments[metal]}" fill-rule="evenodd">${[-1,1].map(side=>`<path transform="translate(${50+offset+side*19*wide} ${cheek}) scale(${-side*wide*.82} .69)" d="${motifs[mark]}"/>`).join('')}</svg>`:''
 return `<span aria-hidden="true" class="portrait f${frame}"><span class="bust"><span class="sitter"><span class="face" style="background-image:url(hero${style}.png);background-position:${race*25}% ${sex*100}%;filter:${filter}"></span>${paint}${ears}</span></span>${relic('frames',frame,50,0,100,100,finish)}<span class="headdress h${hat}">${head}</span>${crest?relic('insignia',crest-1,50,76,21,25,finish):''}</span>`
}
function fields(){
 return [
 [t('Gattung','Ancestry'),t('Ork Elf Mensch Gnom Zwerg','Orc Elf Human Gnome Dwarf')],
 [t('Geschlecht','Gender'),t('Männlich Weiblich','Male Female')],
 [t('Porträt & Haar','Portrait & hair'),t('Kupfer Schwarz Silber Gold','Copper Black Silver Gold')],
 [t('Licht','Lighting'),t('Natürlich Schatten Morgenlicht Nebel Mondschein','Natural Shadow Dawn Mist Moonlight')],
 [t('Kopfschmuck','Headpiece'),t('Ohne Krone Diadem Hörner Stirnreif Flügel','None Crown Tiara Horns Circlet Wings')],
 [t('Schmuckfarbe','Accent'),t('Gold Silber Jade Kupfer Amethyst Eis','Gold Silver Jade Copper Amethyst Ice')],
 [t('Wappen','Emblem'),t('Ohne Burg Ross Mond Stern Krone','None Castle Horse Moon Star Crown')],
 [t('Rahmen','Frame'),t('Rund Schild Siegel Raute Tor','Round Shield Seal Diamond Arch')],
 [t('Bemalung','Face paint'),t('Ohne Streifen Krallen Pfeile Rauten Blitz','None Stripes Claws Arrows Diamonds Bolt')],
 [t('Ohrringe','Earrings'),t('Ohne Stecker Ringe Kristalle Sterne','None Studs Hoops Crystals Stars')]
 ]
}
const raceName=code=>fields()[0][1].split(' ')[Number(code[0])]
function lobbyStats(code){
 const [hp,str,magic]=heroStats[code[0]]
 return '<span class="raceLine">'+raceName(code)+(s.team?'<br>'+hp+' ♥ · '+t('Kraft ','STR ')+str+' · '+t('Magie ','MAG ')+magic:'')+'</span>'
}
function previewHero(){
 const race=+draft[0]
 const saved=+(s?.players[s.me].avatar||hero)[0]
 const values=heroStats[race]
 const labels=t(['Lebenspunkte','Kraft','Magie'],['Health','Strength','Magic'])
 const stats=values.map((v,i)=>{
  const change=v-heroStats[saved][i]
  const delta=change?'<em class="'+(change>0?'plus':'minus')+'">'+(change>0?'+':'')+change+'</em>':''
  const percent=100*v/Math.max(...heroStats.map(row=>row[i]))
  return '<div>'+labels[i]+'<strong>'+v+delta+'</strong><div class="statBar"><div style="width:'+percent+'%"></div></div></div>'
 }).join('')
 return portrait(draft)+'<div class="baseStats" aria-live="polite"><div class="statTitle">'+raceName(draft)+' · '+t('Kampagnenwerte','Campaign stats')+'</div><div class="statGrid">'+stats+'</div><div class="statHint">'+(saved===race?t('Nur die Gattung verändert die Startwerte.','Only ancestry changes starting stats.'):t('Vergleich mit deiner gespeicherten Figur','Compared with your saved character'))+'</div></div>'
}
function renderEditor(){
 const ed=document.getElementById('editor')
 ed.innerHTML=`<div class="row"><h2>Avatar</h2><button class="slim" id="edLang">${t('EN','DE')}</button></div><div id="preview">${previewHero()}</div>
 <div class="choices">${fields().map(([title,list],i)=>'<label>'+title+'<select data-i="'+i+'">'+list.split(' ').map((v,n)=>'<option '+(+draft[i]===n?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')}</div>
 <div class="row"><button id="randomize">${t('Zufall','Random')}</button><button id="saveHero" class="gold">${t('Speichern','Save')}</button></div>
 <button id="cancelHero" class="link">${t('Abbrechen','Cancel')}</button>`
 ed.onchange=e=>{
 const a=[...draft.padEnd(10,'0')]
 a[e.target.dataset.i]=e.target.selectedIndex
 draft=a.join('')
 $('preview').innerHTML=previewHero()
 }
 $('edLang').onclick=switchLanguage
 $('randomize').onclick=()=>{draft=fields().map(([,list])=>Math.floor(Math.random()*list.split(' ').length)).join('');renderEditor()}
 $('cancelHero').onclick=()=>ed.close()
 $('saveHero').onclick=async()=>{
 if(s){
 if(busy)return
 $('saveHero').disabled=true
 const saved=draft
 await request('avatar',{avatar:saved})
 if(!s||s.phase!=='lobby'||s.players[s.me].avatar!==saved){$('saveHero').disabled=false;return}
 draft=saved
 }
 hero=draft
 savePrefs()
 headerControls()
 ed.close()
 }
}
function headerControls(){
 $('soundButton').textContent='♫ '+t('Ton','Audio')
 $('install').textContent=t('Installieren','Install')
 $('help').textContent=t('Regeln','Rules')
 $('lang').textContent=t('EN','DE')
 $('profile').disabled=!!s&&s.phase!=='lobby'
 $('profile').innerHTML=portrait(s?.players[s.me].avatar||hero)+' Avatar'
}
function switchLanguage(){
 english=!english
 savePrefs()
 headerControls()
 $('toast').textContent=''
 if(s)draw()
 else if($('pin')&&recovery)recoveryPage()
 else{
 const consent=$('publish')?.checked
 const values=Array.from(app.querySelectorAll('input,select'),el=>[el.id,el.value])
 home(!!$('rule'))
 for(const [id,value] of values)$(id).value=value
 if($('publish'))$('publish').checked=consent
 if($('rule')){$('rule').onchange();modeChange()}
 }
 if($('editor').open)renderEditor()
}
function mountProfile(){
 document.querySelector('header div').insertAdjacentHTML('afterbegin','<button id="profile" class="slim"></button> <button class="slim" id="lang"></button> ')
 $('profile').onclick=()=>{if(s&&s.phase!=='lobby')return;draft=s?.players[s.me].avatar||hero;renderEditor();$('editor').showModal()}
 $('lang').onclick=switchLanguage
 headerControls()
}
