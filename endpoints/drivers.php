<?php
if ($method == 'GET') {
    $query = "SELECT * FROM Choferes";
    $result = mysqli_query($conn, $query);
    $choferes = mysqli_fetch_all($result, MYSQLI_ASSOC);
    echo json_encode($choferes);

} elseif ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    
    if (isset($data['Nombre']) && isset($data['Telefono'])) {
        $nombre = $data['Nombre'];
        $telefono = $data['Telefono'];
    
        $stmt = $conn->prepare("INSERT INTO Choferes (Nombre, Telefono) VALUES (?, ?)");
        $stmt->bind_param("ss", $nombre, $telefono);
        $stmt->execute();
    
        echo json_encode(["message" => "Chofer creado", "id" => $stmt->insert_id]);
    } else {
        http_response_code(400); // Bad Request
        echo json_encode(["message" => "Error: Faltan datos necesarios (Nombre, Telefono)."]);
    }

} elseif ($method == 'PUT' && isset($segments[3])) {
    // 💡 CAMBIO AQUÍ: Ahora se usa $segments[3] para el ID
    $id = intval($segments[3]); 
    $data = json_decode(file_get_contents("php://input"), true);

    if (isset($data['Nombre']) && isset($data['Telefono'])) {
        $nombre = $data['Nombre'];
        $telefono = $data['Telefono'];
    
        $stmt = $conn->prepare("UPDATE Choferes SET Nombre=?, Telefono=? WHERE Id=?");
        $stmt->bind_param("ssi", $nombre, $telefono, $id);
        $stmt->execute();
    
        echo json_encode(["message" => "Chofer actualizado"]);
    } else {
        http_response_code(400);
        echo json_encode(["message" => "Error: Faltan datos necesarios (Nombre, Telefono)."]);
    }

} elseif ($method == 'DELETE' && isset($segments[3])) {
    // 💡 CAMBIO AQUÍ: Ahora se usa $segments[3] para el ID
    $id = intval($segments[3]);
    
    // Agregamos una verificación para manejar el caso de un ID que no existe
    $stmt = $conn->prepare("DELETE FROM Choferes WHERE Id=?");
    $stmt->bind_param("i", $id);
    $stmt->execute();

    echo json_encode(["message" => "Chofer eliminado con éxito"]);
}
?>