<?php
// Snapshot at encounter start. Never rebalance a fight while it is in progress.
function encounterPlan($s){
    $z=$s['zone'];
    $base=['tier'=>0,'factor'=>100,'guards'=>0,'armed'=>0,'extra'=>[],'hpBoost'=>0,'edge'=>0];
    if(!$z||($s['difficulty']??'easy')!=='adaptive')return $base;

    $ids=living($s['players']);
    $n=count($ids);
    $health=$gear=$deck=0;
    foreach($ids as $i){
        $p=$s['players'][$i];
        $health+=$p['hp']/$p['max'];
        $gear+=min(1,max(0,($p['str']+$p['magic']-10+($p['max']-100)/20)/16));
        $ready=0;
        foreach($p['hand'] as [$id,$spent])if(!$spent)$ready+=POWER[$id];
        $deck+=min(1,$ready/14);
    }
    $health/=$n;
    $recent=$s['pace']??[];
    $pace=$recent?array_sum($recent)/count($recent):0.5;
    $rating=0.35*$health+0.25*$gear/$n+0.20*$deck/$n+0.20*$pace;
    $rating*=0.65+0.35*$n/count($s['players']);
    $tier=$health<0.35?0:($rating<0.42?0:($rating<0.62?1:($rating<0.80?2:3)));
    $plan=$base;
    $plan['tier']=$tier;
    $plan['factor']=100+20*$z+5*$tier;
    $plan['hpBoost']=round(($s['boss']?6:2)*$tier+$z*$tier);
    if(!$s['boss'])return $plan;

    // Large decks can otherwise eliminate the late bosses before anyone rolls.
    if($z>=3&&$tier>0){
        $plan['hpBoost']+=(int)round($deck*($z===4?82:48));
        if($z===4&&$tier>=2)$plan['hpBoost']+=12*($n-1);
        if($n>=3&&$tier>=2)$plan['extra'][]=$z===3?9:11;
    }
    $plan['guards']=min(5,1+intdiv($n-1,2)+intdiv($tier*$z,5));
    $plan['armed']=min($plan['guards'],$tier,$n,$z===4?2:3);
    if($tier>=1)$plan['extra'][]=[0,8,10,8,8][$z];
    if($tier>=2&&$z>=3)$plan['extra'][]=$z===3?10:7;
    // A strong party can absorb more than one close loss. Cap the advantage in time.
    if($z>=3&&$tier>0){
        $plan['edge']=min($z-1,$tier)+min($tier,$n-1);
        $plan['edgeCycles']=$tier>=2&&$n>=3?2:1;
    }
    return $plan;
}
