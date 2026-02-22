<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);

if (empty($data['identifier']) || empty($data['password'])) {
    http_response_code(400);
    echo json_encode(['error' => 'ID/Email aur password required hain']);
    exit;
}

$db  = getDB();
$id  = trim($data['identifier']);
$pwd = trim($data['password']);

$stmt = $db->prepare("
    SELECT s.student_id, s.name, s.email, s.phone, s.department, s.semester, s.password,
           a.room_no, r.block, r.floor, r.room_type, r.rent
    FROM students s
    LEFT JOIN allocations a ON a.student_id = s.student_id AND a.status = 'active'
    LEFT JOIN rooms r ON r.room_no = a.room_no
    WHERE s.email = ? OR s.student_id = ?
    LIMIT 1
");
$stmt->bind_param('ss', $id, $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(401);
    echo json_encode(['error' => 'Student ID ya email galat hai']);
    exit;
}

$user = $result->fetch_assoc();
$stmt->close();
$db->close();

// Plain text password compare
if ($pwd !== $user['password']) {
    http_response_code(401);
    echo json_encode(['error' => 'Password galat hai']);
    exit;
}

echo json_encode([
    'success' => true,
    'student' => [
        'student_id' => $user['student_id'],
        'name'       => $user['name'],
        'email'      => $user['email'],
        'phone'      => $user['phone'],
        'department' => $user['department'],
        'semester'   => $user['semester'],
    ],
    'room' => $user['room_no'] ? [
        'room_no' => $user['room_no'],
        'block'   => $user['block'],
        'floor'   => $user['floor'],
        'type'    => $user['room_type'],
        'rent'    => $user['rent'],
    ] : null
]);
?>
