// IntelliHostel – auth.js (No jQuery dependency)

document.addEventListener('DOMContentLoaded', function () {

  // Password toggle
  document.getElementById('togglePass').addEventListener('click', function () {
    var inp = document.getElementById('loginPass');
    if (inp.type === 'password') { inp.type = 'text'; this.textContent = '🙈'; }
    else                         { inp.type = 'password'; this.textContent = '👁'; }
  });

  // Login button click
  document.getElementById('loginBtn').addEventListener('click', function () {
    // Clear errors
    document.getElementById('loginIdErr').textContent   = '';
    document.getElementById('loginPassErr').textContent = '';
    document.getElementById('loginMsg').style.display   = 'none';

    var id   = document.getElementById('loginId').val   ? document.getElementById('loginId').val   : document.getElementById('loginId').value;
    var pass = document.getElementById('loginPass').val ? document.getElementById('loginPass').val : document.getElementById('loginPass').value;

    id   = id.trim();
    pass = pass.trim();

    if (!id)   { document.getElementById('loginIdErr').textContent   = 'Student ID ya email likhein'; return; }
    if (!pass) { document.getElementById('loginPassErr').textContent = 'Password likhein';            return; }

    // Loading
    document.getElementById('loginBtn').disabled = true;
    document.querySelector('#loginBtn .btn-text').style.display   = 'none';
    document.querySelector('#loginBtn .btn-loader').style.display = 'inline';

    var xhr = new XMLHttpRequest();
    xhr.open('POST', 'backend/login.php', true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;

      var res = {};
      try { res = JSON.parse(xhr.responseText); } catch(e) {}

      if (xhr.status === 200 && res.success) {
        localStorage.setItem('intelliHostelCurrentUser', JSON.stringify({
          name:        res.student.name,
          studentId:   res.student.student_id,
          email:       res.student.email,
          phone:       res.student.phone,
          department:  res.student.department,
          semester:    res.student.semester,
          allocatedOn: 'Recently',
          roomData:    res.room || null
        }));
        showMsg('success', '✓ Login successful! Redirecting...');
        setTimeout(function () { window.location.href = 'dashboard.html'; }, 1000);

      } else {
        document.getElementById('loginBtn').disabled = false;
        document.querySelector('#loginBtn .btn-text').style.display   = 'inline';
        document.querySelector('#loginBtn .btn-loader').style.display = 'none';
        showMsg('error', '✗ ' + (res.error || 'Login failed. Try again.'));
      }
    };

    xhr.send(JSON.stringify({ identifier: id, password: pass }));
  });

  function showMsg(type, msg) {
    var el = document.getElementById('loginMsg');
    el.className = 'form-message ' + type;
    el.textContent = msg;
    el.style.display = 'block';
  }

});
