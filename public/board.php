<?php
function check($ok,$msg='Ungültige Eingabe') {
    if (!$ok) exit(json_encode(['error'=>$msg]));
}
function possible($tiles,$sum) {
    $mask=1;
    foreach($tiles as $t) $mask |= $mask << $t;
    return ($mask & (1 << $sum)) !== 0;
}
function resetBoard(&$s) {
    $s['tiles']=range(1,$s['size']);
    $s['dice']=[];
    $s['blocked']=false;
}

function rollBoard(&$s,$count,$frozen=false){
    if($frozen)$count=1;
    $allowSingle=$frozen||$s['rule']==='free'||($s['rule']==='classic'&&max($s['tiles'])<=6);
    check(!$s['dice']&&($count===2||($allowSingle&&$count===1)));
    for($i=0;$i<$count;$i++)$s['dice'][]=random_int(1,6);
    $s['blocked']=!possible($s['tiles'],array_sum($s['dice']));
}

function closeTiles(&$s,$pick){
    check($s['dice']&&is_array($pick)&&count($pick)<=12);
    $remaining=$s['tiles'];
    foreach($pick as $tile){
        $index=array_search($tile,$remaining,true);
        check($index!==false);
        unset($remaining[$index]);
    }
    check(array_sum($pick)===array_sum($s['dice']));
    $s['tiles']=array_values($remaining);
    $s['dice']=[];
}
