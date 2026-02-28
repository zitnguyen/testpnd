<?php
try {
    $pdo = new PDO('mysql:host=127.0.0.1;port=3308;dbname=quan_ly_nha_hang','root','');
    $res = $pdo->query('SHOW CREATE TABLE mon_phu')->fetch(PDO::FETCH_ASSOC);
    echo $res['Create Table'];
} catch (Throwable $e) {
    echo "ERROR: ".$e->getMessage();
}
