<?php
if(PHP_SAPI!=='cli')exit;
require_once __DIR__.'/../public/campaign.php';
function simulate($count,$size,$rule){
 $s=['players'=>[],'phase'=>'lobby','size'=>$size,'rule'=>$rule,'log'=>[],'gold'=>0,'points'=>0,'orderMode'=>'zone'];
 for($i=0;$i<$count;$i++)$s['players'][]=['name'=>"Hero$i",'avatar'=>random_int(0,4).'0000000'];
 campaign($s,'start',[],0);
 for($steps=0;$steps<10000;$steps++){
  switch($s['stage']){
   case 'map':campaign($s,'depart',[],0);break;
   case 'fight':
    $turn=$s['turn'];
    if($turn>=$count){$s['due']=0;enemyTick($s);break;}
    if(!$s['dice'])campaign($s,'roll',['n'=>($rule!=='double'&&array_sum($s['tiles'])<=6)?1:2],$turn);
    elseif($s['blocked'])campaign($s,'next',[],$turn);
    else campaign($s,'close',['pick'=>combination($s['tiles'],array_sum($s['dice']))],$turn);
    break;
   case 'loot':campaign($s,'continue',[],0);break;
   case 'shop':
    foreach(living($s['players']) as $i){
     $p=$s['players'][$i];
     if($p['xp']>=30)campaign($s,'buy',['item'=>'str','xp'=>true,'target'=>$i],0);
    }
    while($s['gold']>=15){
     $ids=living($s['players']);
     usort($ids,fn($a,$b)=>$s['players'][$a]['hp']<=>$s['players'][$b]['hp']);
     $i=$ids[0];if($s['players'][$i]['hp']===$s['players'][$i]['max'])break;
     campaign($s,'buy',['item'=>'potion','target'=>$i],0);
    }
    campaign($s,'continue',[],0);break;
   default:return [$s['stage']==='won',$s['round']];
  }
 }
 throw new Exception('timeout');
}
foreach([1,2,3,4,5,6] as $n){
 $win=$progress=0;
 for($i=0;$i<180;$i++){
  [$ok,$r]=simulate($n,[9,10,12][$i%3],'classic');$win+=$ok;$progress+=$r;
 }
 echo "$n : $win/180 ".round($progress/180,1)."\n";
}
