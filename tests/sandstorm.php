<?php
if(PHP_SAPI!=='cli')exit;
require_once __DIR__.'/../public/campaign.php';
function verifyHit($ok){if(!$ok)throw new RuntimeException('Unexpected damage after Sandstorm');}
$s=['phase'=>'lobby','players'=>[['name'=>'Richard','avatar'=>'20000000']],'log'=>[],'size'=>9,'rule'=>'classic','points'=>0,'gold'=>0];
campaign($s,'start',[],0);
$s['round']=9;
journey($s);
campaign($s,'depart',[],0);
$hero=&$s['players'][0];
$hero['str']=20;
$hero['magic']=11;
$hero['hand']=array_fill(0,4,[6,false]);
$foe=$s['foes'][0];
$foe['hp']=$foe['max']=40;
$s['foes']=array_fill(0,3,$foe);
verifyHit(attackPreview($s)['max']===40);
for($i=0;$i<4;$i++){
 campaign($s,'use',['idx'=>$i],0);
 foreach($s['foes'] as $f)verifyHit($f['hp']===40-8*($i+1));
 verifyHit(attackPreview($s)['max']===40);
}
$s['tiles']=[6,7,8,9];
verifyHit(attackPreview($s)['now']===11);
$s['tiles']=[9];
$s['dice']=[5,4];
$shielded=$s;
$shielded['foes'][0]['ward']=true;
verifyHit(attackPreview($shielded)['max']===0);
campaign($shielded,'close',['pick'=>[9]],0);
verifyHit($shielded['foes'][0]['hp']===8);
campaign($s,'close',['pick'=>[9]],0);
verifyHit(array_column($s['foes'],'hp')===[0,8,8]);
verifyHit(in_array(['hit',0,40],$s['log'],true));
echo "Sandstorm 40 -> 8, max damage 40, partial hit and ward OK\n";
