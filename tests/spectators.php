<?php
if(PHP_SAPI!=='cli')exit;
require_once __DIR__.'/../public/campaign.php';
require_once __DIR__.'/../public/spectators.php';
function expectView($v,$msg){if(!$v)throw new RuntimeException($msg);}
$dir=sys_get_temp_dir().'/hort-'.bin2hex(random_bytes(10));
mkdir($dir,0700);
try{
    $codes=[];
    foreach([true,false,false] as $i=>$visible){
        $codes[]=$token=newWatchCode($dir);
        $s=['phase'=>'quest','stage'=>'fight','turn'=>0,'log'=>[],'round'=>2,'rounds'=>20,'points'=>90,'rev'=>4,'team'=>['name'=>'Group'.$i],
            'watch'=>$token,'run'=>'game'.$i,'visible'=>$visible,'players'=>[['id'=>'private','hand'=>[[3,false],[4,true]],'name'=>'Elf','hp'=>55]],'foes'=>[]];
        file_put_contents("$dir/$i.json",json_encode($s));
    }
    $public=watchFeed($dir,[],false);
    expectView(count($public['sessions'])===1,'visibility');
    expectView(!preg_match('/"(id|hand|run|watch|code)":/',json_encode($public)),'private fields');
    expectView(count(watchFeed($dir,array_slice($codes,1),false)['sessions'])===3,'multiple shared tables');
    expectView(count(watchFeed($dir,[],true))===1,'public scores');
    expectView(count(watchFeed($dir,$codes,true))===1,'invites never publish scores');
    expectView($public['sessions'][0]['players'][0]['ready']===[3],'spent cards hidden');
    $old=$s;
    $s['players'][0]['hp']=45;
    combatEffects($s,$old,['action'=>'tick']);
    expectView($s['effects'][0][1][0]===['p0',-10,null],'damage effect');
    $s['stage']='lost';
    file_put_contents("$dir/2.json",json_encode($s));
    archiveResult($dir,$s);
    expectView(count(watchFeed($dir,[],true))===2,'private final');
    for($i=0;$i<13;$i++){
        $s['run']='final'.$i;
        $s['points']=100+$i;
        $s['stage']='aborted';
        archiveResult($dir,$s);
    }
    $top=watchFeed($dir,$codes,true);
    expectView(count($top)===11&&$top[0]['points']===112&&$top[10]['live'],'top ten plus public games');
    expectView(!$top[0]['live']&&count($top[0]['players'][0]['hand'])===2&&!isset($top[0]['players'][0]['id']),'full final hands');
    echo "Spectator tests OK\n";
}finally{
    foreach(glob("$dir/*") as $path)unlink($path);
    rmdir($dir);
}
