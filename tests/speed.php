<?php
if(PHP_SAPI!=='cli')exit;
require_once __DIR__.'/../public/campaign.php';
function verifySpeed($ok){if(!$ok)throw new RuntimeException('Unexpected enemy delay');}
$s=['phase'=>'lobby','players'=>[['name'=>'Hero','avatar'=>'20000000']],'log'=>[],'size'=>9,'rule'=>'classic','points'=>0,'gold'=>0];
campaign($s,'start',[],0);
campaign($s,'depart',[],0);
campaign($s,'skip',[],0);
verifySpeed($s['turn']===1);
foreach([2,3,4,1] as $n){
 $old=$s['enemySpeed']??1;
 $s['due']=microtime(true)+2/$old;
 campaign($s,'speed',['speed'=>$n],0);
 verifySpeed(abs($s['due']-microtime(true)-2/$n)<0.05);
 verifySpeed(!enemyTick($s));
 $s['due']=0;
 $s['dice']=[];
 verifySpeed(enemyTick($s)&&count($s['dice'])===2);
 verifySpeed(abs($s['due']-microtime(true)-1.2/$n)<0.05);
 verifySpeed(!enemyTick($s));
}
echo "Speed changes, first roll and following delays OK\n";
