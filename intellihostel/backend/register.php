<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON data received']);
    exit;
}

// Required fields
$required = ['name','student_id','email','phone','department','semester','password'];
foreach ($required as $field) {
    if (empty($data[$field])) {
        http_response_code(400);
        echo json_encode(['error' => $field . ' field required hai']);
        exit;
    }
}

$db = getDB();

// Duplicate check
$check = $db->prepare("SELECT id FROM students WHERE email = ? OR student_id = ?");
$check->bind_param('ss', $data['email'], $data['student_id']);
$check->execute();
if ($check->get_result()->num_rows > 0) {
    http_response_code(409);
    echo json_encode(['error' => 'Email ya Student ID pehle se registered hai']);
    exit;
}
$check->close();

// Available rooms
$sql = "
    SELECT r.room_no, r.block, r.floor, r.room_type, r.capacity, r.rent,
           COALESCE(occ.cnt,0) AS occupants
    FROM rooms r
    LEFT JOIN (
        SELECT room_no, COUNT(*) AS cnt FROM allocations
        WHERE status='active' GROUP BY room_no
    ) occ ON r.room_no = occ.room_no
    WHERE r.is_active=1 AND (r.capacity - COALESCE(occ.cnt,0)) > 0
";
$result = $db->query($sql);
if (!$result) {
    http_response_code(500);
    echo json_encode(['error' => 'Rooms query failed: ' . $db->error]);
    exit;
}

$rooms = [];
while ($row = $result->fetch_assoc()) {
    $score = 100;
    if (!empty($data['pref_type'])  && $row['room_type'] === $data['pref_type'])  $score += 50;
    if (!empty($data['pref_floor']) && $row['floor']     === $data['pref_floor']) $score += 30;
    $score -= (int)$row['occupants'] * 10;
    $row['score'] = $score;
    $rooms[] = $row;
}

if (empty($rooms)) {
    http_response_code(409);
    echo json_encode(['error' => 'Koi room available nahi hai']);
    exit;
}

usort($rooms, fn($a,$b) => $b['score'] - $a['score']);
$room = $rooms[0];

// Save student — plain text password
$pass = $data['password'];
$ins  = $db->prepare("INSERT INTO students (student_id,name,email,phone,department,semester,password,emerg_name,emerg_phone,special_req) VALUES (?,?,?,?,?,?,?,?,?,?)");
$emerg_name  = $data['emerg_name']  ?? '';
$emerg_phone = $data['emerg_phone'] ?? '';
$special_req = $data['special_req'] ?? '';
$ins->bind_param('ssssssssss',
    $data['student_id'],$data['name'],$data['email'],$data['phone'],
    $data['department'],$data['semester'],$pass,
    $emerg_name,$emerg_phone,$special_req
);
if (!$ins->execute()) {
    http_response_code(500);
    echo json_encode(['error' => 'Student save nahi hua: ' . $ins->error]);
    exit;
}
$ins->close();

// Save allocation
$alloc = $db->prepare("INSERT INTO allocations (student_id, room_no) VALUES (?,?)");
$alloc->bind_param('ss', $data['student_id'], $room['room_no']);
if (!$alloc->execute()) {
    http_response_code(500);
    echo json_encode(['error' => 'Allocation save nahi hua: ' . $alloc->error]);
    exit;
}
$alloc->close();
$db->close();

echo json_encode([
    'success' => true,
    'student' => [
        'name'       => $data['name'],
        'student_id' => $data['student_id'],
        'email'      => $data['email'],
        'phone'      => $data['phone'],
        'department' => $data['department'],
        'semester'   => $data['semester'],
    ],
    'room' => [
        'room_no' => $room['room_no'],
        'block'   => $room['block'],
        'floor'   => $room['floor'],
        'type'    => $room['room_type'],
        'rent'    => $room['rent'],
    ]
]);
?>
