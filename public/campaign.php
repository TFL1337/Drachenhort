<?php
require_once __DIR__.'/board.php';
require_once __DIR__.'/spells.php';
require_once __DIR__.'/adaptive.php';

// Keep seat numbers stable for host rights, transfers and reconnects.
function zoneOrder(&$s){
 $order=array_keys($s['players']);
 if(($s['orderMode']??'fixed')==='zone'&&count($order)>1){
  do{
   for($i=count($order)-1;$i>0;$i--){
    $j=random_int(0,$i);
    [$order[$i],$order[$j]]=[$order[$j],$order[$i]];
   }
  }while($order===($s['order']??null));
 }
 $s['order']=$order;
}
function initTeam(&$s,$q){
 $team=$q['team'];
 check(is_array($team)&&is_string($team['name']??null)&&preg_match("/^[\pL\pN ._'-]{1,28}$/uD",trim($team['name'])));
 foreach(['flag','color'] as $k)check(is_int($team[$k]??null)&&$team[$k]>=0&&$team[$k]<6);
 $s['team']=['name'=>trim($team['name']),'flag'=>$team['flag'],'color'=>$team['color']];
 $s['orderMode']=$q['orderMode']??'fixed';
 check(in_array($s['orderMode'],['fixed','zone'],true));
 $s['difficulty']=$q['difficulty']??'easy';
 check(in_array($s['difficulty'],['easy','adaptive'],true));
 $s['rounds']=20;
 $s['run']=bin2hex(random_bytes(12));
 $s['points']=$s['gold']=0;
 $s['log']=$s['loot']=[];
}
function recordEvent(&$s,...$entry){
 array_unshift($s['log'],$entry);
 $s['log']=array_slice($s['log'],0,60);
}
function equipHero(&$p){
 $race=(int)$p['avatar'][0];
 [$max,$str,$magic]=HERO_STATS[$race];
 $card=STARTERS[$race][random_int(0,2)];
 $p['starter']=$card;
 $p+=compact('max','str','magic')+['hp'=>$max,'xp'=>0,'hand'=>[[$card,false]],'ghost'=>[]];
}
function living($list){return array_keys(array_filter($list,fn($v)=>$v['hp']>0));}
function journey(&$s){
 $s['stage']='map';
 $s['phase']='quest';
 $s['foes']=$s['loot']=[];
 $s['zone']=intdiv($s['round']-1,4);
 $s['boss']=$s['round']%4===0;
 unset($s['plan']);
 if($s['round']%4===1){
  zoneOrder($s);
  foreach($s['players'] as &$p){
   foreach(['hand','ghost'] as $field)foreach($p[$field] as &$c)$c[1]=false;
  }
 }
}
function encounter(&$s){
 $z=$s['zone'];
 $plan=$s['plan']=encounterPlan($s);
 $n=$s['boss']?1+$plan['guards']:random_int(1,[2,2,4,3,5][$z]);
 $partySize=count(living($s['players']));
 $s['stage']='fight';
 $s['effects']=[];
 $s['attempt']=1;
 $s['result']=null;
 $s['earned']=0;
 for($i=0;$i<$n;$i++){
  $leader=$s['boss']&&$i===0;
  $kind=$leader?$z+5:$z;
  $max=($leader?42+12*$z:16+6*$z)+5*($partySize-1);
  if(!$s['boss']||$leader)$max+=(int)$plan['hpBoost'];
  $powers=[[],[6],[7],[8],[9],[10],[11],[12],[13],[14,10]][$kind];
  if($leader)$powers=array_merge($powers,$plan['extra']);
  elseif($s['boss']&&$i>$plan['armed'])$powers=[];
  $s['foes'][]=compact('kind','max','powers')+['hp'=>$max,'used'=>[],'ice'=>false,'ward'=>false];
 }
 foreach($s['players'] as &$p){$p['curse']=false;$p['ice']=false;$p['ward']=false;$p['bonus']=$p['armor']=$p['discount']=0;}
 cycleStart($s);
}
function cycleStart(&$s){
 $s['order']??=array_keys($s['players']);
 $s['turn']=array_values(array_intersect($s['order'],living($s['players'])))[0];
 $s['strikes']=[];
 $s['friendly']=$s['hostile']=[];
 resetBoard($s);
 selectTarget($s);
}
function hurt(&$s,$side,$i,$amount){
 $v=&$s[$side][$i];
 if(!$v['hp'])return;
 if($v['ward']){$v['ward']=false;return;}
 if(!empty($v['armor'])){
  $absorbed=min($amount,$v['armor']);
  $v['armor']-=$absorbed;
  $amount-=$absorbed;
 }
 $v['hp']=max(0,$v['hp']-$amount);
 recordEvent($s,'hit',$side==='players'?$v['name']:$i,$amount);
 if(!$v['hp']){
  if($side==='players')$v['ghost']=$v['hand'];
  else dropLoot($s,$i,2);
 }
}
function dropLoot(&$s,$i,$times){
 $cards=$s['foes'][$i]['powers']?:[0];
 for($k=0;$k<$times;$k++)$s['loot'][]=$cards[$k%count($cards)];
}
function resolveFight(&$s,$wonRoll=false){
 if(!living($s['players'])){
  $s['stage']='lost';
  recordEvent($s,'lost');
  return true;
 }
 if(!$wonRoll&&living($s['foes']))return false;
 foreach(living($s['foes']) as $i)dropLoot($s,$i,1);
 $s['earned']=max(10,30+10*$s['zone']+($s['boss']?40:0)+($wonRoll?25:0)+5*count(living($s['players']))-5*($s['attempt']-1));
 $s['pace'][]=1/min(5,$s['attempt']);
 $s['pace']=array_slice($s['pace'],-3);
 $mult=($s['plan']['factor']??100)/100;
 $s['earnedGold']=$s['earned'];
 $s['earned']=(int)round($s['earned']*$mult);
 $s['earnedXP']=(int)round((10+5*$s['zone'])*$mult);
 $s['gold']+=$s['earnedGold'];
 $s['points']+=$s['earned'];
 foreach($s['players'] as &$p)if($p['hp'])$p['xp']+=$s['earnedXP'];
 $s['stage']='loot';
 foreach($s['players'] as &$member)$member['bonus']=$member['armor']=$member['discount']=0;
 recordEvent($s,$wonRoll?'diceWin':'kill',$s['earned']);
 return true;
}
function selectTarget(&$s){
 $human=$s['turn']<count($s['players']);
 $ids=living($s[$human?'foes':'players']);
 $s['aim']=$human?$ids[0]:$ids[array_rand($ids)];
 $s['locked']=false;
}
function attackPreview($s){
 $human=$s['turn']<count($s['players']);
 $actor=$human?$s['players'][$s['turn']]:$s['foes'][$s['turn']-count($s['players'])];
 $strength=$human?$actor['str']:2+($actor['kind']>=5?1:0);
 $closed=$s['size']-count($s['tiles']);
 $bonus=$actor['bonus']??0;
 $target=$s[$human?'foes':'players'][$s['aim']];
 // A hero's perfect board uses the target's full health, even after spells.
 $max=$human?$target['max']:$strength+$bonus;
 $raw=$closed===$s['size']?$max:intdiv($closed*$strength,$s['size'])+$bonus;
 if($human)$raw=min($max,$raw);
 $net=fn($n)=>!empty($target['ward'])?0:min($human?$max:$target['hp'],max(0,$n-($target['armor']??0)));
 return ['raw'=>$raw,'now'=>$net($raw),'max'=>$net($max),'strength'=>$strength];
}
function finishBoard(&$s){
 $n=count($s['players']);$turn=$s['turn'];$score=array_sum($s['tiles']);
 if($turn<$n){
  $p=&$s['players'][$turn];
  if($p['hp']){
   $score=max(0,$score-($p['discount']??0));
   $p['discount']=0;
   $s['friendly'][]=$score;
   recordEvent($s,'rest',$p['name'],$score);
   $target=$s['aim']??living($s['foes'])[0];
   $s['aim']=$target;
   $damage=attackPreview($s)['raw'];
   $p['bonus']=0;
   if($damage)hurt($s,'foes',$target,$damage);
  }
  $p['ice']=false;
 }else{
  $i=$turn-$n;
  if($s['foes'][$i]['hp']){
   if(!isset($s['aim']))selectTarget($s);
   $damage=attackPreview($s)['raw'];
   if($damage){
    $j=$s['aim'];
    $s['strikes'][$j]=($s['strikes'][$j]??0)+$damage;
    hurt($s,'players',$j,$damage);
   }
   $s['hostile'][]=$score;
   recordEvent($s,'rest',$i,$score);
   $s['foes'][$i]['ice']=false;
  }
 }
 if(resolveFight($s))return;
 $order=array_merge($s['order']??array_keys($s['players']),range($n,$n+count($s['foes'])-1));
 foreach(array_slice($order,array_search($turn,$order,true)+1) as $k){
  if($k<$n?!$s['players'][$k]['hp']:!$s['foes'][$k-$n]['hp'])continue;
  $s['turn']=$k;
  resetBoard($s);
  selectTarget($s);
  $s['due']=microtime(true)+2/($s['enemySpeed']??1);
  return;
 }
 $avg=fn($l)=>round(array_sum($l)/max(1,count($l)),2);
 $edge=$s['attempt']<=($s['plan']['edgeCycles']??1)?($s['plan']['edge']??0):0;
 $s['result']=[$avg($s['friendly']),max(0,$avg($s['hostile'])-$edge)];
 recordEvent($s,'compare',...$s['result']);
 if($s['result'][0]<=$s['result'][1]){resolveFight($s,true);return;}
 $survivors=living($s['players']);
 $adjust=[1=>-2,2=>-1,3=>0,4=>0,5=>1,6=>1];
 $penalty=4+2*$s['zone']+($s['boss']?4:0)+$adjust[count($survivors)];
 foreach($survivors as $i){
  $remaining=$penalty-($s['strikes'][$i]??0);
  if($remaining>0)hurt($s,'players',$i,$remaining);
 }
 if(resolveFight($s))return;
 $s['attempt']++;
 cycleStart($s);
}
function enemyMagic(&$s,$i,$c){
 $f=&$s['foes'][$i];
 $f['used'][]=$c;
 recordEvent($s,'spell',$i,$c);
 $ids=living($s['players']);shuffle($ids);
 if($c===8)$f['ward']=true;
 elseif($c===10)$f['hp']=min($f['max'],$f['hp']+18);
 elseif($c===12){
  foreach($ids as $j)if($s['players'][$j]['hand']){
   $hand=&$s['players'][$j]['hand'];
   $card=array_splice($hand,array_rand($hand),1)[0];
   recordEvent($s,'stolen',$s['players'][$j]['name'],$card[0]);
  }
 }elseif($c===14){
  foreach($ids as $j)$s['players'][$j]['curse']=true;
  $s['players'][$ids[0]]['ice']=true;
 }else{
  foreach(array_slice($ids,0,match($c){7,11=>1,13=>3,default=>6}) as $j)
   hurt($s,'players',$j,match($c){6=>2,7=>6,9=>random_int(4,10),11=>26,13=>38});
 }
}
function castIfReady(&$s,$force=false){
 foreach(living($s['foes']) as $i){
  $f=$s['foes'][$i];
  foreach(array_diff($f['powers'],$f['used']) as $c){
   if($c===10&&$f['hp']===$f['max'])continue;
   if(!$force&&random_int(1,100)>12)continue;
   enemyMagic($s,$i,$c);
   if(!resolveFight($s)&&$s['turn']<count($s['players'])&&!$s['players'][$s['turn']]['hp'])finishBoard($s);
   return;
  }
 }
}
// Choose a legal subset, prioritising high tiles in the later regions.
function combination($tiles,$sum){
 if(!$sum)return [];
 if(!$tiles||$sum<0)return null;
 $v=array_pop($tiles);
 $rest=combination($tiles,$sum-$v);
 if($rest!==null)return [...$rest,$v];
 return combination($tiles,$sum);
}
function setEnemySpeed(&$s,$speed){
 check(in_array($speed,[1,2,3,4],true));
 $now=microtime(true);
 // Rescale only the unfinished part of the current delay.
 $left=max(0,$s['due']-$now);
 $s['due']=$now+$left*($s['enemySpeed']??1)/$speed;
 $s['enemySpeed']=$speed;
}
function enemyTick(&$s){
 $i=$s['turn']-count($s['players']);
 if($s['stage']!=='fight'||$i<0||microtime(true)<$s['due'])return false;
 $s['due']=microtime(true)+1.2/($s['enemySpeed']??1);
 if($s['dice']){
  if($s['blocked']){finishBoard($s);return true;}
  $tiles=$s['tiles'];
  if($s['zone']<2)shuffle($tiles);
  $pick=combination($tiles,array_sum($s['dice']));
  $s['tiles']=array_values(array_diff($s['tiles'],$pick));
  $s['dice']=[];
  if(!$s['tiles']){finishBoard($s);return true;}
 }
 castIfReady($s,true);
 if($s['stage']!=='fight')return true;
 if(!isset($s['aim'])||!$s['players'][$s['aim']]['hp']){selectTarget($s);return true;}
 $one=$s['foes'][$i]['ice']||($s['rule']!=='double'&&max($s['tiles'])<=6&&array_sum($s['tiles'])<=6);
 $s['dice']=$one?[random_int(1,6)]:[random_int(1,6),random_int(1,6)];
 $s['blocked']=!possible($s['tiles'],array_sum($s['dice']));
 return true;
}
function campaign(&$s,$a,$q,$me){
 $team=&$s['players'];
 $p=&$team[$me];
 $host=$me===0;
 $stage=$s['stage']??'';
 $target=$q['target']??$me;
 $enemy=$q['enemy']??0;
 $idx=$q['idx']??0;
 $from=$q['from']??$me;
 check(is_int($target)&&isset($team[$target])&&is_int($idx)&&is_int($enemy)&&is_int($from)&&isset($team[$from]));
 $v=&$team[$target];
 if($a==='start'){
  check($host&&$s['phase']==='lobby');
  foreach($team as &$h)equipHero($h);
  $s['turn']=0;$s['round']=1;journey($s);return;
 }
 check($s['phase']==='quest'&&!in_array($stage,['won','lost','aborted'],true));
 if($a==='speed'){
  check($stage==='fight'&&$s['turn']>=count($team)&&($host||$p['hp']>0));
  setEnemySpeed($s,$q['speed']??null);
 }elseif($a==='depart'){
  check($host&&$stage==='map');encounter($s);
 }elseif($a==='continue'){
  check($host&&in_array($stage,['loot','shop'],true));
  if($stage==='loot'&&$s['boss'])$s['stage']='shop';
  elseif($s['round']===20)$s['stage']='won';
  else{$s['round']++;journey($s);}
 }elseif($a==='assign'){
  check($host&&$stage==='loot'&&isset($s['loot'][$idx])&&$v['hp']&&count($v['hand'])<10);
  $c=array_splice($s['loot'],$idx,1)[0];
  $v['hand'][]=[$c,false];
  recordEvent($s,'gift',$v['name'],$c);
 }elseif(in_array($a,['give','discard','swap','use'],true)){
  $owner=&$team[$from];
  check(($from===$me&&$p['hp'])||($host&&!$owner['hp']&&in_array($a,['give','discard'],true)));
  check(isset($owner['hand'][$idx]));
  [$c,$used]=$owner['hand'][$idx];
  if($a==='use'){
   check($stage==='fight'&&!$used&&$p['hp']&&(!$p['curse']||firstWeak($p)!==$idx));
   usePower($s,$me,$c,$target,$enemy);
   $p['hand'][$idx][1]=true;
  }elseif($a==='swap'){
   $other=$q['other']??null;
   check($v['hp']&&$target!==$me&&is_int($other)&&isset($v['hand'][$other]));
   $s['offer']=[$me,$idx,$target,$other,$p['hand'][$idx],$v['hand'][$other]];
   return;
  }else{
   if($a==='give'){
    check($from!==$target&&$v['hp']&&count($v['hand'])<10);
    $v['hand'][]=[$c,$used];recordEvent($s,'gift',$v['name'],$c);
   }
   array_splice($owner['hand'],$idx,1);
  }
  unset($s['offer']);
 }elseif($a==='accept'||$a==='decline'){
  check(isset($s['offer']));
  [$i,$k,$j,$l,$left,$right]=$s['offer'];
  check($me===$j||($a==='decline'&&$me===$i));
  if($a==='accept'){
   check($team[$i]['hp']&&$p['hp']&&($team[$i]['hand'][$k]??null)===$left&&($p['hand'][$l]??null)===$right);
   $team[$i]['hand'][$k]=$right;$p['hand'][$l]=$left;
   recordEvent($s,'gift',$p['name'],$left[0]);recordEvent($s,'gift',$team[$i]['name'],$right[0]);
  }
  unset($s['offer']);
 }elseif($a==='buy'){
  check($host&&$stage==='shop');
  $item=$q['item']??'';
  if($item==='points'){
   check($s['gold']>=10);$s['gold']-=10;$s['points']+=5;return;
  }
  check($v['hp']);
  if($item==='card'){
   check(isset(POWER[$idx])&&POWER[$idx]<=$s['zone']+2&&count($v['hand'])<10);
   $price=15*POWER[$idx];$v['hand'][]=[$idx,false];
   recordEvent($s,'gift',$v['name'],$idx);
  }elseif($item==='potion'){
   check($v['hp']<$v['max']);$price=15;$v['hp']=min($v['max'],$v['hp']+35);
  }else{
   check(in_array($item,['max','magic','str'],true));
   if($q['xp']??false){check($v['xp']>=30);$v['xp']-=30;$price=0;}
   else $price=45;
   $v[$item]+=$item==='max'?15:2;
   if($item==='max')$v['hp']+=15;
  }
  check($s['gold']>=$price);$s['gold']-=$price;
 }else{
  check($stage==='fight'&&$s['turn']<count($team)&&($s['turn']===$me||($host&&$a==='skip')));
  if($a==='skip'||($a==='next'&&$s['blocked']))finishBoard($s);
  elseif($a==='aim'){
   check(empty($s['locked'])&&!$s['dice']&&count($s['tiles'])===$s['size']&&in_array($enemy,living($s['foes']),true));
   $s['aim']=$enemy;
  }elseif($a==='roll'&&!$s['dice']){
   $s['locked']=true;
   rollBoard($s,$q['n']??2,$p['ice']);
   castIfReady($s);
  }elseif($a==='close'&&$s['dice']){
   closeTiles($s,$q['pick']??[]);
   if(!$s['tiles'])finishBoard($s);
  }else check(false);
 }
}
