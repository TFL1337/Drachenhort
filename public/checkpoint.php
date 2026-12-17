<?php
function seatPass($s,$seat){
    return hash_hmac('sha256',(string)$seat,$s['secret']);
}
function verifyPin(&$s,$q,$file){
    check(isset($s['pin'])&&time()>=($s['retry']??0),'Bitte später erneut versuchen.');
    $pin=$q['pin']??'';
    if(is_string($pin)&&preg_match('/^[0-9]{4}$/D',$pin)&&password_verify($pin,$s['pin'])){
        unset($s['retry'],$s['failures']);
        return;
    }
    $s['failures']=1+($s['failures']??0);
    $s['retry']=time()+min(600,2**min(10,$s['failures']-1));
    writeGame($file,$s);
    check(false,'PIN falsch.');
}
function writeGame($file,$s){
    $data=json_encode($s,JSON_THROW_ON_ERROR);
    rewind($file);
    check(fwrite($file,$data)===strlen($data)&&ftruncate($file,strlen($data))&&fflush($file),'Speicherfehler');
}
function checkpoint(&$s,$q,$file){
    check($s['phase']==='quest'&&!finished($s));
    if($q['action']==='pause'){
        $pin=$q['pin']??null;
        check(is_string($pin)&&preg_match('/^[0-9]{4}$/D',$pin),'Vier Ziffern eingeben.');
        $s['pin']=password_hash($pin,PASSWORD_DEFAULT);
        $s['secret']=bin2hex(random_bytes(32));
        $s['paused']=true;
        unset($s['failures'],$s['retry']);
    }else{
        check(!empty($s['paused']));
        verifyPin($s,$q,$file);
        $s['paused']=false;
        $s['due']=microtime(true)+3/($s['enemySpeed']??1);
    }
}
