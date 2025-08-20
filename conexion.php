<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "Difasa";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
 
    $conn = null;
}
?>
