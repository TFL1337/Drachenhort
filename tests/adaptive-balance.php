<?php
if(PHP_SAPI!=='cli')exit;
require_once __DIR__.'/../public/campaign.php';
function simulateRun($count,$size,$rule,$mode){
 $first=[];
 $s=['players'=>[],'difficulty'=>$mode,'phase'=>'lobby','size'=>$size,'rule'=>$rule,'log'=>[],'gold'=>0,'points'=>0,'orderMode'=>'zone'];
 for($i=0;$i<$count;$i++)$s['players'][]=['name'=>"Hero$i",'avatar'=>random_int(0,4).'0000000'];
 campaign($s,'start',[],0);
 for($steps=0;$steps<10000;$steps++){
  switch($s['stage']){
   case 'map':
    campaign($s,'depart',[],0);
    if($s['boss']){
     foreach(living($s['players']) as $player){
      foreach($s['players'][$player]['hand'] as $k=>[$c,$used]){
       if($s['stage']!=='fight'||$used||!in_array($c,[4,6,7,9,11,13,15,16,18,19,22,25,30,33],true))continue;
       campaign($s,'use',['idx'=>$k,'enemy'=>living($s['foes'])[0]],$player);
      }
     }
    }
    break;
   case 'fight':
    $turn=$s['turn'];
    if($turn>=$count){$s['due']=0;enemyTick($s);break;}
    if(!$s['dice'])campaign($s,'roll',['n'=>($rule!=='double'&&array_sum($s['tiles'])<=6)?1:2],$turn);
    elseif($s['blocked'])campaign($s,'next',[],$turn);
    else campaign($s,'close',['pick'=>combination($s['tiles'],array_sum($s['dice']))],$turn);
    break;
   case 'loot':
    if($s['attempt']===1)$first[]=$s['round'];
    campaign($s,'continue',[],0);break;
   case 'shop':
    foreach(living($s['players']) as $i){
     while($s['players'][$i]['xp']>=30)campaign($s,'buy',['item'=>'str','xp'=>true,'target'=>$i],0);
    }
    while($s['gold']>=15){
     $ids=living($s['players']);
     usort($ids,fn($a,$b)=>$s['players'][$a]['hp']<=>$s['players'][$b]['hp']);
     $i=$ids[0];if($s['players'][$i]['hp']===$s['players'][$i]['max'])break;
     campaign($s,'buy',['item'=>'potion','target'=>$i],0);
    }
    if($s['round']<20){
     foreach(living($s['players']) as $i){
      if($s['gold']>=45&&count($s['players'][$i]['hand'])<10)
       campaign($s,'buy',['item'=>'card','idx'=>4,'target'=>$i],0);
     }
    }
    campaign($s,'continue',[],0);break;
   default:return [$s['stage']==='won',$s['round'],$s['points'],$first];
  }
 }
 throw new Exception('timeout');
}
foreach(['easy','adaptive'] as $mode)foreach([1,2,4,6] as $n){
 $one=$two=$win=$points=$a=$b=$d=0;
 $runs=(int)($argv[1]??100);
 for($i=0;$i<$runs;$i++){
  [$ok,$r,$score,$first]=simulateRun($n,9,'classic',$mode);
  $one+=in_array(16,$first);$two+=in_array(20,$first);$win+=$ok;$points+=$score;$a+=($r>=16);$b+=($r>16);$d+=($r>=20);
 }
 echo "$mode $n: $win/$runs, bosses $b/$a and $win/$d, first wins $one and $two, avg ".round($points/$runs)."\n";
}
