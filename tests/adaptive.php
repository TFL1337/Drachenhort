<?php
if(PHP_SAPI!=='cli')exit;
require_once __DIR__.'/../public/campaign.php';
function expectPlan($condition,$name){
    if(!$condition)throw new RuntimeException($name);
}
foreach(['easy','adaptive'] as $mode){
 foreach(range(1,6) as $count){
  $s=['players'=>[],'phase'=>'lobby','rule'=>'classic','size'=>9];
  initTeam($s,['team'=>['name'=>'Guild','flag'=>0,'color'=>0],'difficulty'=>$mode]);
  for($i=0;$i<$count;$i++)$s['players'][]=['name'=>"Hero$i",'avatar'=>'00000000'];
  campaign($s,'start',[],0);
  foreach(range(1,20) as $round){
   $s['round']=$round;
   journey($s);
   foreach($s['players'] as &$hero){
    $hero['str']=25;
    $hero['hand']=array_fill(0,6,[4,false]);
   }
   unset($hero);
   encounter($s);
   $plan=$s['plan'];
   $active=$mode==='adaptive'&&$round>4;
   if(!$active){
    expectPlan($plan['factor']===100&&!$plan['guards']&&!$plan['hpBoost']&&!$plan['edge'],'unchanged');
   }else{
    expectPlan($plan['factor']>100&&$plan['factor']<=195,'factor');
    $weak=$s;
    foreach($weak['players'] as &$h)$h['hp']=12;
    unset($h);
    $lower=encounterPlan($weak);
    expectPlan($lower['tier']<$plan['tier'],'scales down');
    if($s['boss']){
     expectPlan(count($s['foes'])>=2&&count($s['foes'])<=6,'guard count');
     foreach(array_slice($s['foes'],1) as $f)expectPlan($f['kind']===$s['zone'],'guard kind');
     expectPlan(count($plan['extra'])>=1&&!$lower['armed'],'spell scaling');
     if($round>=16)expectPlan($plan['edge']>0,'final bosses');
    }
   }
   $gold=$s['gold'];$points=$s['points'];$xp=$s['players'][0]['xp'];
   resolveFight($s,true);
   $base=$s['gold']-$gold;
   expectPlan($s['points']-$points==round($base*$plan['factor']/100),'points');
   expectPlan($s['players'][0]['xp']-$xp==round((10+5*$s['zone'])*$plan['factor']/100),'xp');
  }
 }
}
echo "Adaptive tests OK\n";
