<?php
require_once __DIR__.'/spectators.php';
require_once __DIR__.'/campaign.php';
require_once __DIR__.'/checkpoint.php';
header('Content-Type: application/json');
header('Cache-Control: no-store');
ini_set('display_errors','0');
function advance(&$s) {
    $i=$s['turn'];
    $score=array_sum($s['tiles']);
    $s['players'][$i]['score']+=$score;
    $s['last']=$s['players'][$i]['name']." · $score";
    if (++$s['turn']===count($s['players'])) {
        $s['turn']=0;
        if ($s['round']===$s['rounds']) {
            $s['phase']='end';
            return;
        }
        $s['round']++;
    }
    resetBoard($s);
}
check(($_SERVER['CONTENT_TYPE']??'')==='application/json');
$q=json_decode(file_get_contents('php://input',false,null,0,1048576),true);
$a=$q['action']??'';
$key=$q['key']??'';

$avatar=$q['avatar']??'20000000';
check(is_string($avatar)&&preg_match('/^[0-4][01][0-3][0-4][0-5][0-5][0-5][0-4]([0-5][0-4])?$/D',$avatar));
$dir=dirname(__DIR__).'/partien';
check(is_dir($dir)||@mkdir($dir,0700)||is_dir($dir),'Speicherordner fehlt oder ist gesperrt.');
if($a==='watch'||$a==='ranking'){
    $codes=$q['codes']??[];
    check(is_array($codes));
    exit(json_encode(watchFeed($dir,$codes,$a==='ranking')));
}
check(is_string($key)&&preg_match('/^[a-f0-9]{32}$/D',$key));
$id=hash('sha256',$key);
if ($a==='create') {
    foreach(glob("$dir/*.json") as $old){
        if(@filemtime($old)<time()-86400){
            $expired=json_decode(@file_get_contents($old),true);
            if(!$expired||!empty($expired['paused']))continue;
            if(@unlink($old)&&isset($expired['watch']))@unlink("$dir/".$expired['watch'].'.watch');
        }
    }
    do {
        $code='';
        for($i=0;$i<6;$i++) $code.='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[random_int(0,31)];
        $path="$dir/$code.json";
    } while(file_exists($path));
    $f=@fopen($path,'x+');
} else {
    $code=$q['code']??'';
    check(is_string($code)&&preg_match('/^[A-Z0-9]{6}$/D',$code),'Bitte sechs Zeichen eingeben.');
    $path="$dir/$code.json";
    $f=@fopen($path,'r+');
}
check($f&&flock($f,LOCK_EX),$a==='create'?'Speichern fehlgeschlagen':'Partie nicht gefunden');
if ($a==='create') {
    $size=$q['size']??0;
    $rule=$q['rule']??'';
    $rounds=$q['rounds']??0;
    check(in_array($size,[9,10,12],true)&&in_array($rule,['classic','double','free'],true)&&in_array($rounds,[1,3,5,10],true));
    $s=compact('code','size','rule','rounds')+['phase'=>'lobby','players'=>[],'rev'=>0];
    $s['visible']=($q['visible']??false)===true;
    if(isset($q['team']))initTeam($s,$q);
} else {
    $s=json_decode(stream_get_contents($f),true);
    check($s&&(!empty($s['paused'])||filemtime($path)>=time()-86400),'Partie abgelaufen');
}
$upgrade=($s['stage']??'')==='fight'&&!isset($s['aim']);
if($upgrade){
    selectTarget($s);
    $s['locked']=!!$s['dice']||count($s['tiles'])!==$s['size'];
}
$before=$s;
$p=&$s['players'];
$me=array_search($id,array_column($p,'id'),true);
if($a==='recover'){
    $seat=$q['seat']??null;
    check(isset($s['secret'])&&!finished($s)&&is_int($seat)&&isset($p[$seat])&&is_string($q['pass']??null)&&hash_equals(seatPass($s,$seat),$q['pass']),'Link ungültig.');
    check($me===false||$me===$seat,'Anderer Platz belegt.');
    verifyPin($s,$q,$f);
    $me=$seat;
    $p[$seat]['id']=$id;
} elseif ($a==='join'||$a==='create') {
    if ($me===false) {
        check($s['phase']==='lobby'&&count($p)<6,'Partie läuft bereits oder ist voll.');
        $name=trim($q['name']??'');
        check(preg_match("/^[\pL\pN ._'-]{1,18}$/uD",$name),'Bitte 1–18 Buchstaben oder Ziffern verwenden.');
        check(!in_array($name,array_column($p,'name'),true),'Name bereits vergeben');
        $me=count($p);
        $p[]=compact('name','id','avatar')+['score'=>0];
    }
} else {
    check($me!==false,'Bitte erneut beitreten.');
    check(($s['stage']??'')!=='aborted'||$a==='state'||(!isset($s['team'])&&in_array($a,['start','lobby'],true)));
    check(empty($s['paused'])||in_array($a,['state','resume','abort'],true));
    if ($a==='state'&&empty($s['paused'])&&$s['phase']==='quest'&&enemyTick($s))$a='tick';
    elseif ($a==='avatar') {
        // Other seats may change while this player edits their own character.
        check($s['phase']==='lobby'&&isset($q['avatar']),'Die Partie läuft bereits.');
        $p[$me]['avatar']=$avatar;
    }
    elseif ($a!=='state') {
        check(($q['rev']??null)===$s['rev'],'Spielstand geändert. Bitte erneut versuchen.');
        if($a==='abort'){
            check($me===0&&in_array($s['phase'],['quest','play'],true)&&!finished($s));
            $s['paused']=false;
            $s['stage']='aborted';
            if(!isset($s['team']))$s['phase']='end';
        }elseif($a==='pause'||$a==='resume'){
            check($me===0);
            checkpoint($s,$q,$f);
        }elseif(isset($s['team'])&&$a!=='remove')campaign($s,$a,$q,$me);
        elseif ($a==='start'||$a==='lobby') {
            check($me===0&&$s['phase']!=='play');
            unset($s['stage']);
            foreach($p as &$player) $player['score']=0;
            unset($player);
            $s['run']=bin2hex(random_bytes(12));
            $s['round']=1;
            $s['last']='';
            $s['turn']=0;
            $s['phase']=$a==='start'?'play':'lobby';
            resetBoard($s);
        } elseif ($a==='remove') {
            $i=$q['index']??0;
            check($me===0&&$s['phase']==='lobby'&&is_int($i)&&$i>0&&isset($p[$i]));
            array_splice($p,$i,1);
        } else {
            check($s['phase']==='play'&&($me===$s['turn']||($me===0&&$a==='skip')));
            if ($a==='skip'||($a==='next'&&$s['blocked'])) advance($s);
            elseif ($a==='roll'&&!$s['dice']) {
                rollBoard($s,$q['n']??2);
            } elseif ($a==='close'&&$s['dice']) {
                closeTiles($s,$q['pick']??[]);
                if (!$s['tiles']) advance($s);
            } else check(false);
        }
    }
}
if($upgrade||!isset($s['watch'])||!isset($s['run'])){
    $s['watch']??=newWatchCode($dir);
    $s['run']??=bin2hex(random_bytes(12));
    $s['visible']??=false;
    if($a==='state')$a='upgrade';
}
if(($s['stage']??'')==='fight'){
    $side=$s['turn']<count($p)?'foes':'players';
    if(empty($s[$side][$s['aim']]['hp'])){
        $locked=$s['locked']??true;
        selectTarget($s);
        $s['locked']=$locked;
    }
}
if ($a!=='state') {
    if($s['dice']??[]){
        $reroll=$a==='use'&&($before['players'][$me]['hand'][$q['idx']??0][0]??null)===0;
        if($a==='roll'||$a==='tick'||$reroll)$s['lastRoll']=$s['rev']+1;
    }
    combatEffects($s,$before,$q);
    if(finished($s))archiveResult($dir,$s);
    $s['rev']++;
    writeGame($f,$s);
}
fclose($f);
foreach($p as &$player) unset($player['id']);
if(($s['stage']??'')==='fight')$s['attack']=attackPreview($s);
if(isset($s['attack'])&&empty($s['paused'])&&$s['turn']>=count($p)){
    $s['waitMs']=max(0,(int)ceil(1000*($s['due']-microtime(true))));
}
if(isset($s['secret'])&&!finished($s)){
    foreach(array_keys($p) as $seat)if(!$me||$seat===$me)$s['passes'][$seat]=seatPass($s,$seat);
}
unset($s['secret'],$s['pin'],$s['retry'],$s['failures']);
echo json_encode($s+['me'=>$me]);
