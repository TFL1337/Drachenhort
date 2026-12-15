<?php
require_once __DIR__.'/catalog.php';

function freezeFoe(&$s,$enemy){
 $s['foes'][$enemy]['ice']=true;
 if($s['turn']===count($s['players'])+$enemy&&$s['dice']){
  $s['dice']=[$s['dice'][0]];
  $s['blocked']=!possible($s['tiles'],$s['dice'][0]);
 }
}
function healHero(&$hero,$amount){
 $hero['hp']=min($hero['max'],$hero['hp']+$amount);
}
function addBuff(&$hero,$key,$amount){
 $hero[$key]=($hero[$key]??0)+$amount;
}
function applyNewSpell(&$s,$me,$card,$target,$enemy){
 $team=&$s['players'];
 $p=&$team[$me];
 $v=&$team[$target];
 $half=intdiv($p['magic'],2);
 if(in_array($card,[16,18,22,25,27,29,33],true)){
  check(isset($s['foes'][$enemy])&&$s['foes'][$enemy]['hp']>0);
  $f=&$s['foes'][$enemy];
 }
 if(in_array($card,[17,20,26],true))check($v['hp']>0);
 switch($card){
  case 15:addBuff($p,'bonus',8);break;
  case 16:
   $before=$f['hp'];
   hurt($s,'foes',$enemy,6);
   healHero($p,$before-$f['hp']);break;
  case 17:healHero($v,12);$v['curse']=false;break;
  case 18:
   $ward=$f['ward'];$f['ward']=false;
   hurt($s,'foes',$enemy,10);
   $f['ward']=$ward;break;
  case 19:
   foreach(living($team) as $i)addBuff($team[$i],'bonus',2);
   break;
  case 20:addBuff($v,'armor',12);break;
  case 21:
   check($s['turn']<count($team)&&$s['dice']);
   $k=array_key_last($s['dice']);
   $s['dice'][$k]=7-$s['dice'][$k];
   $s['blocked']=!possible($s['tiles'],array_sum($s['dice']));break;
  case 22:hurt($s,'foes',$enemy,6+$half);break;
  case 23:healHero($p,12);addBuff($p,'bonus',2);break;
  case 24:addBuff($p,'armor',16);break;
  case 25:
   $others=array_values(array_diff(living($s['foes']),[$enemy]));
   hurt($s,'foes',$enemy,10);hurt($s,'foes',$others[0]??$enemy,10);break;
  case 26:healHero($v,20);$v['curse']=$v['ice']=false;break;
  case 27:hurt($s,'foes',$enemy,min(24,12+intdiv($f['max']-$f['hp'],4)));break;
  case 28:case 34:
   check($s['turn']<count($team));
   addBuff($team[$s['turn']],'discount',$card===28?8:12);
   if($card===34)addBuff($team[$s['turn']],'armor',6);
   break;
  case 29:freezeFoe($s,$enemy);hurt($s,'foes',$enemy,8);break;
  case 30:
   foreach(array_slice(living($s['foes']),0,3) as $i)hurt($s,'foes',$i,15);
   break;
  case 31:case 32:
   foreach(living($team) as $i){
    addBuff($team[$i],'armor',$card===31?12:5);
    if($card===32)healHero($team[$i],12);
   }
   break;
  case 33:$f['ward']=false;hurt($s,'foes',$enemy,22+$half);break;
  default:check(false);
 }
}
function usePower(&$s,$me,$c,$target,$enemy){
 $p=&$s['players'][$me];
 $power=$p['magic'];
 $n=count($s['players']);

 recordEvent($s,'spell',$p['name'],$c);
 if($c>=15)applyNewSpell($s,$me,$c,$target,$enemy);
 elseif($c===0){
  check($s['turn']<$n&&count($s['dice'])>0);
  foreach($s['dice'] as &$d)$d=random_int(1,6);
  $s['blocked']=!possible($s['tiles'],array_sum($s['dice']));
 }elseif(in_array($c,[2,5,8,10],true)){
  check(isset($s['players'][$target]));
  $v=&$s['players'][$target];
  if($c===5){
   check(!$v['hp']);
   $v['hp']=min($v['max'],35+$power);
   $v['hand']=$v['ghost'];$v['ghost']=[];
  }else{
   check($c===10||$v['hp']);
   if($c===8)$v['ward']=true;
   else{
    if($c===10)$v=&$s['players'][$me];
    $v['hp']=min($v['max'],$v['hp']+15+$power);
   }
  }
 }elseif($c===3){
  foreach(living($s['players']) as $i){
   $v=&$s['players'][$i];$v['hp']=min($v['max'],$v['hp']+10+$power);
  }
 }elseif(in_array($c,[6,9,13],true)){
  foreach(array_slice(living($s['foes']),0,$c===13?3:6) as $i)
   hurt($s,'foes',$i,($c===6?3:($c===9?10:38))+intdiv($power,2));
 }else{
  check(in_array($enemy,living($s['foes']),true));
  $f=&$s['foes'][$enemy];
  if($c===1||$c===14){
   freezeFoe($s,$enemy);
   if($c===14)$f['used']=$f['powers'];
  }elseif($c===12){
   check(count($p['hand'])<10);
   $p['hand'][]=[$f['powers'][0]??0,false];
   $f['used']=$f['powers'];
  }else hurt($s,'foes',$enemy,match($c){4=>20,7=>8+$power,11=>30+$power});
 }
 if(!resolveFight($s)&&$s['turn']>=$n&&!$s['foes'][$s['turn']-$n]['hp'])finishBoard($s);
}
function firstWeak($p){
 foreach($p['hand'] as $k=>[$c,$used])if(!$used&&POWER[$c]===1)return $k;
 return -1;
}
