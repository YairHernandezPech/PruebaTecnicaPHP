<?php
if ($method == 'GET') {
    // Si se pide una ruta específica por ID
    if (isset($segments[0]) && is_numeric($segments[0])) {
        $id = intval($segments[0]);
        $query = "SELECT r.Id, r.Nombre, r.Fecha, r.ChoferId, c.Nombre AS Chofer FROM Rutas r JOIN Choferes c ON r.ChoferId = c.Id WHERE r.Id = ?";
        $stmt = $conn->prepare($query);
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        $ruta = $result->fetch_assoc();

        if ($ruta) {
            echo json_encode($ruta);
        } else {
            http_response_code(404);
            echo json_encode(["message" => "Ruta no encontrada."]);
        }
    // Si se piden los puntos de una ruta específica
    } elseif (isset($segments[0]) && $segments[0] === 'points' && isset($segments[1]) && is_numeric($segments[1])) {
        $rutaId = intval($segments[1]);
        $query = "SELECT Id, Direccion, Orden FROM Puntos WHERE RutaId = ? ORDER BY Orden ASC";
        $stmt = $conn->prepare($query);
        $stmt->bind_param("i", $rutaId);
        $stmt->execute();
        $result = $stmt->get_result();
        $puntos = $result->fetch_all(MYSQLI_ASSOC);
        echo json_encode($puntos);
    // Si se piden TODAS las rutas (Esta es la parte importante)
    } else {
        $query = "SELECT r.Id, r.Nombre, r.Fecha, r.ChoferId, c.Nombre AS Chofer FROM Rutas r JOIN Choferes c ON r.ChoferId = c.Id";
        $result = mysqli_query($conn, $query);
        $rutas = mysqli_fetch_all($result, MYSQLI_ASSOC);
        echo json_encode($rutas);
    }
    } elseif ($method == 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $nombre = $data['Nombre'];
    $fecha = $data['Fecha'];
    $choferId = $data['ChoferId'];

    $stmt = $conn->prepare("INSERT INTO Rutas (Nombre, Fecha, ChoferId) VALUES (?, ?, ?)");
    $stmt->bind_param("ssi", $nombre, $fecha, $choferId);
    $stmt->execute();

    echo json_encode(["message" => "Ruta creada", "id" => $stmt->insert_id]);

} elseif ($method == 'PUT' && isset($segments[1])) {
    $id = intval($segments[3]);
    $data = json_decode(file_get_contents("php://input"), true);

    $nombre = $data['Nombre'];
    $fecha = $data['Fecha'];
    $choferId = $data['ChoferId'];

    $stmt = $conn->prepare("UPDATE Rutas SET Nombre=?, Fecha=?, ChoferId=? WHERE Id=?");
    $stmt->bind_param("ssii", $nombre, $fecha, $choferId, $id);
    $stmt->execute();

    echo json_encode(["message" => "Ruta actualizada"]);

} elseif ($method == 'DELETE' && isset($segments[1])) {
    $id = intval($segments[3]);
    $stmt = $conn->prepare("DELETE FROM Rutas WHERE Id=?");
    $stmt->bind_param("i", $id);
    $stmt->execute();

    echo json_encode(["message" => "Ruta eliminada"]);
}
?>
