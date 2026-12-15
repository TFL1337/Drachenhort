<?php
if(PHP_SAPI!=='cli')exit;
require_once __DIR__.'/../public/campaign.php';
function verify($ok,$msg){
 if(!$ok)throw new RuntimeException($msg);
}
foreach(['fixed','zone'] as $mode){
 for($n=1;$n<=6;$n++){
  $s=['players'=>[],'phase'=>'lobby','size'=>12,'rule'=>'free','log'=>[],'gold'=>0,'points'=>0,'orderMode'=>$mode];
  for($i=0;$i<$n;$i++)$s['players'][]=['name'=>"Hero$i",'avatar'=>($i%5).'0000000'];
  campaign($s,'start',[],0);
  $expected=null;
  for($round=1;$round<=20;$round++){
   if($round>1){$s['round']=$round;journey($s);}
   $order=$s['order'];
   verify(count(array_unique($order))===$n,'duplicate seats');
   if($mode==='fixed')verify($order===array_keys($s['players']),'fixed order changed');
   if($round%4===1){
    if($n>1&&$mode==='zone')verify($order!==$expected,'missed draw');
    $expected=$order;
   }
   verify($order===$expected,'changed inside zone');
   encounter($s);
   foreach($order as $id){
    verify($id===$s['turn'],'incorrect turn');
    verify(in_array($s['players'][$id]['starter'],STARTERS[$id%5],true),'wrong race');
    finishBoard($s);
   }
   verify($s['turn']===$n,'enemy turn');
  }
 }
}
echo "Turn order and starter pools OK\n";
for($id=0;$id<35;$id++){
 $x=$s;
 $x['turn']=0;
 $x['dice']=[2,4];
 $x['players'][0]['hand']=[[$id,false]];
 $x['players'][0]['hp']=60;
 $x['players'][1]['hp']=40;
 if($id===5)hurt($x,'players',1,999);
 campaign($x,'use',['idx'=>0,'target'=>1,'enemy'=>0],0);
 $self=$x['players'][0];$ally=$x['players'][1];$foe=$x['foes'][0];
 verify($self['hand'][0][1],"consumption $id");
 $damage=$foe['max']-$foe['hp'];
 verify(match($id){
  15=>$self['bonus']===8,
  16=>$damage===6&&$self['hp']===66,
  17=>$ally['hp']===52,
  18=>$damage===10,
  19=>$ally['bonus']===2&&$self['bonus']===2,
  20=>$ally['armor']===12,
  21=>$x['dice']===[2,3],
  22=>$damage===6,
  23=>$self['bonus']===2&&$self['hp']===72,
  24=>$self['armor']===16,
  25=>$damage===20,
  26=>$ally['hp']===60,
  27=>$damage===12,
  28=>$self['discount']===8,
  29=>$foe['ice']&&$damage===8,
  30=>$damage===15,
  31=>$ally['armor']===12,
  32=>$ally['hp']===52&&$self['armor']===5,
  33=>$damage===22,
  34=>$self['discount']===12&&$self['armor']===6,
  default=>true
 },"effect $id");
}
echo "35 cards played, 20 new effects verified\n";
