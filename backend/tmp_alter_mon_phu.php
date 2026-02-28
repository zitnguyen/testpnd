<?php
try {
    $pdo = new PDO('mysql:host=127.0.0.1;port=3308;dbname=quan_ly_nha_hang','root','');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec("ALTER TABLE mon_phu MODIFY id_mon_an bigint(20) unsigned NULL;");
    echo "OK";
} catch (Throwable $e) {
    echo "ERROR: " . $e->getMessage();
}
