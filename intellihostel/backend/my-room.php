<?php
require_once 'config.php';

$student_id = $_GET['student_id'] ?? '';
if (!$student_id) {
    http_response_code(400);
    echo json_encode(['error' => 'student_id required']);
    exit;
}

$db = getDB();

$stmt = $db->prepare("
    SELECT a.room_no, a.allocated_on, r.block, r.floor, r.room_type, r.capacity, r.rent
    FROM allocations a
    JOIN rooms r ON r.room_no = a.room_no
    WHERE a.student_id = ? AND a.status = 'active'
    LIMIT 1
");
$stmt->bind_param('s', $student_id);
$stmt->execute();
$room = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$room) {
    echo json_encode(['success' => true, 'room' => null, 'roommates' => []]);
    exit;
}

$stmt2 = $db->prepare("
    SELECT s.name, s.department, s.semester
    FROM allocations a
    JOIN students s ON s.student_id = a.student_id
    WHERE a.room_no = ? AND a.student_id != ? AND a.status = 'active'
");
$stmt2->bind_param('ss', $room['room_no'], $student_id);
$stmt2->execute();
$roommates = $stmt2->get_result()->fetch_all(MYSQLI_ASSOC);
$stmt2->close();
$db->close();

echo json_encode(['success' => true, 'room' => $room, 'roommates' => $roommates]);
?>
