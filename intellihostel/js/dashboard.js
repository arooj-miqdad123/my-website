// IntelliHostel – dashboard.js (No jQuery)

document.addEventListener('DOMContentLoaded', function () {

  var user = JSON.parse(localStorage.getItem('intelliHostelCurrentUser') || 'null');
  if (!user) { window.location.href = 'index.html'; return; }

  // Topbar
  document.getElementById('topbarName').textContent    = user.name || 'Student';
  document.getElementById('userAvatar').textContent    = user.name ? user.name.charAt(0).toUpperCase() : 'S';
  document.getElementById('dashStudentName').textContent = user.name || 'Student';

  // Greeting
  var hour = new Date().getHours();
  document.getElementById('greeting').textContent = hour < 12 ? 'Good Morning!' : hour < 17 ? 'Good Afternoon!' : 'Good Evening!';

  // Room data
  var room = user.roomData || null;

  if (room) {
    var roomNo     = room.room_no || '—';
    var block      = room.block   || '—';
    var floor      = room.floor   || '—';
    var type       = room.type    || '—';
    var rent       = room.rent    || '—';
    var floorLabel = floor === 'G' ? 'Ground Floor' : floor + 'th Floor';
    var typeLabel  = type.charAt(0).toUpperCase() + type.slice(1);

    document.getElementById('statRoomNo').textContent = roomNo;
    document.getElementById('statBlock').textContent  = 'Block ' + block;
    document.getElementById('statFloor').textContent  = floorLabel;
    document.getElementById('statType').textContent   = typeLabel;

    document.getElementById('rdRoomNo').textContent = roomNo;
    document.getElementById('rdBlock').textContent  = 'Block ' + block;
    document.getElementById('rdFloor').textContent  = floorLabel;
    document.getElementById('rdType').textContent   = typeLabel + ' Room';
    document.getElementById('rdRent').textContent   = 'Rs. ' + rent + '/month';
    document.getElementById('rdDate').textContent   = user.allocatedOn || 'Recently';
  } else {
    ['statRoomNo','statBlock','statFloor','statType'].forEach(function(id){ document.getElementById(id).textContent = 'N/A'; });
    ['rdRoomNo','rdBlock','rdFloor','rdType','rdRent'].forEach(function(id){ document.getElementById(id).textContent = '—'; });
  }

  // Profile
  document.getElementById('profName').textContent  = user.name       || '—';
  document.getElementById('profId').textContent    = user.studentId  || '—';
  document.getElementById('profEmail').textContent = user.email      || '—';
  document.getElementById('profDept').textContent  = user.department || '—';
  document.getElementById('profSem').textContent   = user.semester   || '—';
  document.getElementById('profPhone').textContent = user.phone      || '—';

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', function () {
    localStorage.removeItem('intelliHostelCurrentUser');
    window.location.href = 'index.html';
  });

  // Mobile sidebar
  document.getElementById('menuToggle').addEventListener('click', function () {
    document.getElementById('sidebar').classList.toggle('open');
  });
  document.addEventListener('click', function (e) {
    var sidebar = document.getElementById('sidebar');
    var toggle  = document.getElementById('menuToggle');
    if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });

});
