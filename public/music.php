<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$dir=__DIR__.'/mp3s';
$tracks=[];
foreach(is_dir($dir)?scandir($dir):[] as $name){
    $path=$dir.'/'.$name;
    if($name[0]!=='.'&&strtolower(pathinfo($name,PATHINFO_EXTENSION))==='mp3'&&is_file($path)&&!is_link($path)){
        $tracks[]=$name;
    }
}
natcasesort($tracks);
echo json_encode(array_values($tracks),JSON_INVALID_UTF8_SUBSTITUTE);
