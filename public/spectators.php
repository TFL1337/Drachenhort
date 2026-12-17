<?php
// Spectator tokens include 0 or 1. Neither appears in a player invitation.
function newWatchCode($dir){
    $alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
    for($tries=0;$tries<32;$tries++){
        $code='';
        for($i=0;$i<6;$i++)$code.=$alphabet[random_int(0,strlen($alphabet)-1)];
        if(!strpbrk($code,'01'))$code[random_int(0,5)]=(string)random_int(0,1);
        $lock=@fopen("$dir/$code.watch",'x');
        if($lock){fclose($lock);return $code;}
    }
    check(false,'Speicherfehler');
}
function finished($s){
    return $s['phase']==='end'||in_array($s['stage']??'',['lost','won','aborted'],true)
        ||(($s['round']??0)===20&&in_array($s['stage']??'',['loot','shop'],true));
}
function scoreRow($s){
    $classic=!isset($s['team']);
    if($classic){
        $scores=array_column($s['players'],'score');
        $best=min($scores);
        $names=[];
        foreach($s['players'] as $p)if($p['score']===$best)$names[]=$p['name'];
        $team=['name'=>implode(' & ',$names),'flag'=>1,'color'=>2];
    }
    return ['ref'=>hash('sha256',$s['run']),'result'=>!finished($s)?'live':(in_array($s['stage']??'',['lost','aborted'],true)?$s['stage']:'won'),
        'players'=>array_map(fn($p)=>pickFields($p,'name avatar score hp max str magic xp hand'),$s['players']),
        'difficulty'=>$s['difficulty']??'easy','team'=>$classic?$team:$s['team'],'classic'=>$classic,'points'=>$classic?$best:$s['points'],
        'round'=>$s['round'],'rounds'=>$s['rounds'],'live'=>!finished($s)];
}
function archiveResult($dir,$s){
    $file=fopen("$dir/chronicle.dat",'c+');
    check($file&&flock($file,LOCK_EX),'Speicherfehler');
    $rows=json_decode(stream_get_contents($file),true)?:[];
    $rows[$s['run']]=scoreRow($s);
    $data=json_encode($rows);
    rewind($file);
    check(fwrite($file,$data)===strlen($data)&&ftruncate($file,strlen($data))&&fflush($file),'Speicherfehler');
    fclose($file);
}
function pickFields($source,$fields){
    return array_intersect_key($source,array_flip(explode(' ',$fields)));
}
function broadcastSnapshot($s){
    $out=pickFields($s,'rev lastRoll enemySpeed difficulty team phase stage turn round rounds zone boss points attempt tiles size dice rule gold order effects');
    $out['ref']=hash('sha256',$s['run']);
    $out['visible']=!empty($s['visible']);
    $out['players']=array_map(fn($p)=>pickFields($p,'name avatar score hp max str magic xp ward armor ice curse'),$s['players']);
    foreach($s['players'] as $i=>$p){
        $cards=[];
        $blocked=!empty($p['curse'])?firstWeak($p):-1;
        if(!empty($p['hp']))foreach($p['hand'] as $k=>[$c,$spent])if(!$spent&&$blocked!==$k)$cards[]=$c;
        $out['players'][$i]['ready']=$cards;
    }
    $out['foes']=array_map(fn($f)=>pickFields($f,'kind hp max powers used ice ward'),$s['foes']??[]);
    foreach($out['foes'] as &$f){
        $f['powers']=$f['hp']?array_values(array_diff($f['powers'],$f['used'])):[];
        unset($f['used']);
    }
    return $out;
}
// These reads never advance enemy turns, renew sessions or expose hands and invitations.
function watchFeed($dir,$codes,$showRank){
    $sessions=$matched=$live=$hidden=[];
    foreach(glob("$dir/*.json") as $path){
        $file=@fopen($path,'r');
        if(!$file)continue;
        if(!flock($file,LOCK_SH)){fclose($file);continue;}
        $s=json_decode(stream_get_contents($file),true);
        $expired=fstat($file)['mtime']<time()-86400;
        fclose($file);
        if(!$s||!isset($s['run']))continue;
        if(!finished($s))$hidden[$s['run']]=true;
        if($expired&&empty($s['paused']))continue;
        $token=$s['watch']??'';
        $invited=$token!==''&&in_array($token,$codes,true);
        if($invited)$matched[]=$token;
        if(empty($s['visible'])&&!$invited)continue;
        if(!empty($s['paused'])||$s['phase']==='lobby')continue;
        if(!finished($s)){
            if($showRank&&!empty($s['visible']))$live[$s['run']]=scoreRow($s);
            if(!$showRank)$sessions[]=broadcastSnapshot($s);
        }
    }
    if(!$showRank)return compact('sessions','matched');
    $rows=[];
    $file=@fopen("$dir/chronicle.dat",'r');
    if($file){
        if(flock($file,LOCK_SH))$rows=json_decode(stream_get_contents($file),true)?:[];
        fclose($file);
    }
    $rows=array_filter(array_diff_key($rows,$hidden),fn($r)=>empty($r['live']));
    usort($rows,function($a,$b){
        $classic=$a['classic']??false;
        return ($classic<=>($b['classic']??false))?:($classic?($a['points']<=>$b['points']):($b['points']<=>$a['points']));
    });
    $counts=[];
    $top=[];
    foreach($rows as $row){
        $type=!empty($row['classic'])?'classic':($row['difficulty']??'easy');
        $counts[$type]=1+($counts[$type]??0);
        if($counts[$type]<=10)$top[]=$row;
    }
    return array_merge($top,array_values($live));
}
function combatEffects(&$s,$before,$q){
    if(($before['stage']??'')!=='fight'||$s['round']!==$before['round'])return;
    $spell=null;
    foreach($s['log'] as $entry){
        if($entry===($before['log'][0]??null))break;
        if($entry[0]==='spell'){$spell=$entry[2];break;}
    }
    $caster=$q['action']==='use'?array_search(hash('sha256',$q['key']),array_column($s['players'],'id'),true):null;
    if(is_int($caster))$spell=$before['players'][$caster]['hand'][$q['idx']??0][0]??null;
    $events=[];
    foreach(['players'=>'p','foes'=>'f'] as $side=>$prefix){
        foreach($s[$side] as $i=>$v){
            $old=$before[$side][$i];
            $diff=$v['hp']-$old['hp'];
            $status=false;
            foreach(['ice','curse','ward','armor','bonus','discount','used','hand'] as $k){
                if(($v[$k]??null)!==($old[$k]??null))$status=true;
            }
            $diceSpell=$side==='players'&&$i===$before['turn']&&in_array($spell,[0,21],true);
            if($diff||$diceSpell||($status&&$spell!==null)||($side==='players'&&$caster===$i)){
                $events[]=[$prefix.$i,$diff,$spell];
            }
        }
    }
    if($events){
        $s['effects'][]=[$s['rev']+1,$events];
        $s['effects']=array_slice($s['effects'],-12);
    }
}
