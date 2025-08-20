<?php
if ($method == 'POST' && isset($segments[1], $segments[2]) && $segments[1] === 'routes' && $segments[3] === 'stops') {
    // POST /routes/{id}/stops
    $rutaId = intval($segments[2]);
    $data = json_decode(file_get_contents("php://input"), true);
    $direccion = $data['Direccion'] ?? null;
    $orden = $data['Orden'] ?? null;
    $entregado = isset($data['Entregado']) ? (int)$data['Entregado'] : 0;

    if (!$direccion || !$orden) {
        http_response_code(400);
        echo json_encode(["error" => "Faltan datos obligatorios Direccion u Orden"]);
        exit;
    }

    // Validar que la ruta exista
    $stmtCheck = $conn->prepare("SELECT COUNT(*) FROM Rutas WHERE Id = ?");
    $stmtCheck->bind_param("i", $rutaId);
    $stmtCheck->execute();
    $stmtCheck->bind_result($count);
    $stmtCheck->fetch();
    $stmtCheck->close();

    if ($count == 0) {
        http_response_code(400);
        echo json_encode(["error" => "La ruta con Id $rutaId no existe."]);
        exit;
    }

    // Insertar la parada
    $stmt = $conn->prepare("INSERT INTO Puntos (Direccion, Orden, Entregado, RutaId) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("siii", $direccion, $orden, $entregado, $rutaId);

    if ($stmt->execute()) {
        echo json_encode(["message" => "Punto agregado", "id" => $stmt->insert_id]);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Error al agregar punto."]);
    }
    $stmt->close();
    exit;

} elseif ($method == 'PUT' && isset($segments[1]) && $segments[1] === 'stops' && isset($segments[2])) {
    // PUT /stops/{id}
    $id = intval($segments[2]);
    $data = json_decode(file_get_contents("php://input"), true);
    $direccion = $data['Direccion'];
    $orden = $data['Orden'];
    $entregado = $data['Entregado'];

    $stmt = $conn->prepare("UPDATE Puntos SET Direccion=?, Orden=?, Entregado=? WHERE Id=?");
    $stmt->bind_param("siii", $direccion, $orden, $entregado, $id);
    $stmt->execute();

    echo json_encode(["message" => "Punto actualizado"]);

} elseif ($method == 'DELETE' && isset($segments[1]) && $segments[1] === 'stops' && isset($segments[2])) {
    // DELETE /stops/{id}
    $id = intval($segments[2]);
    $stmt = $conn->prepare("DELETE FROM Puntos WHERE Id=?");
    $stmt->bind_param("i", $id);
    $stmt->execute();

    echo json_encode(["message" => "Punto eliminado"]);
}

?>
