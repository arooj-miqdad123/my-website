// IntelliHostel – my-room.js (No jQuery)

document.addEventListener('DOMContentLoaded', function () {

  var user = JSON.parse(localStorage.getItem('intelliHostelCurrentUser') || 'null');
  if (!user) { window.location.href = 'index.html'; return; }

  document.getElementById('topbarName').textContent = user.name || 'Student';
  document.getElementById('userAvatar').textContent = user.name ? user.name.charAt(0).toUpperCase() : 'S';

  document.getElementById('logoutBtn').addEventListener('click', function () {
    localStorage.removeItem('intelliHostelCurrentUser');
    window.location.href = 'index.html';
  });

  document.getElementById('menuToggle').addEventListener('click', function () {
    document.getElementById('sidebar').classList.toggle('open');
  });

  var room = user.roomData || null;

  if (room) {
    var roomNo     = room.room_no || '—';
    var block      = room.block   || '—';
    var floor      = room.floor   || '—';
    var type       = room.type    || '—';
    var rent       = room.rent    || '—';
    var floorLabel = floor === 'G' ? 'Ground Floor' : floor + 'th Floor';
    var typeLabel  = type.charAt(0).toUpperCase() + type.slice(1) + ' Room';
    var capMap     = { single:'1 Person', double:'2 Persons', triple:'3 Persons' };

    document.getElementById('rfcRoomNum').textContent  = roomNo;
    document.getElementById('rfcBlock').textContent    = 'Block ' + block;
    document.getElementById('rfcFloor').textContent    = floorLabel;
    document.getElementById('rfcType').textContent     = typeLabel;
    document.getElementById('rfcCapacity').textContent = capMap[type] || '—';
    document.getElementById('rfcDate').textContent     = user.allocatedOn || 'Recently';
    document.getElementById('rfcRent').textContent     = 'Rs. ' + rent + '/month';

    if (type === 'single') {
      document.getElementById('roommateCard').style.display = 'none';
    } else {
      document.getElementById('roommateList').innerHTML = '<p style="color:var(--text-muted);font-size:0.88rem">Aap is room ke pehle occupant hain.</p>';
    }
  } else {
    document.getElementById('rfcRoomNum').textContent = 'Room Allocated Nahi';
    document.getElementById('roommateCard').style.display = 'none';
  }

});
