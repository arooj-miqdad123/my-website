// IntelliHostel – register.js (No jQuery dependency)

document.addEventListener('DOMContentLoaded', function () {

  var selectedPref = '';

  // Step navigation
  document.getElementById('toStep2').addEventListener('click', function () { if (validateStep1()) goToStep(2); });
  document.getElementById('toStep1').addEventListener('click', function () { goToStep(1); });
  document.getElementById('toStep3').addEventListener('click', function () { goToStep(3); doRegister(); });

  function goToStep(n) {
    document.querySelectorAll('.form-step').forEach(function(s){ s.classList.remove('active'); });
    document.getElementById('step' + n).classList.add('active');
    document.querySelectorAll('.step').forEach(function(s){ s.classList.remove('active','done'); });
    for (var i = 1; i < n; i++) {
      var el = document.querySelector('.step[data-step="' + i + '"]');
      if (el) el.classList.add('done');
    }
    var cur = document.querySelector('.step[data-step="' + n + '"]');
    if (cur) cur.classList.add('active');
  }

  function validateStep1() {
    var valid = true;
    document.querySelectorAll('.field-error').forEach(function(e){ e.textContent=''; });

    if (!document.getElementById('regName').value.trim())    { document.getElementById('regNameErr').textContent  = 'Name likhein';             valid=false; }
    if (!document.getElementById('regStdId').value.trim())   { document.getElementById('regStdIdErr').textContent = 'Student ID likhein';        valid=false; }
    if (!document.getElementById('regEmail').value.trim())   { document.getElementById('regEmailErr').textContent = 'Email likhein';             valid=false; }
    if (!document.getElementById('regPhone').value.trim())   { document.getElementById('regPhoneErr').textContent = 'Phone likhein';             valid=false; }
    if (!document.getElementById('regDept').value)           { document.getElementById('regDeptErr').textContent  = 'Department select karein';  valid=false; }
    if (!document.getElementById('regSemester').value)       { document.getElementById('regSemErr').textContent   = 'Semester select karein';    valid=false; }
    if (!document.getElementById('regPass').value)           { document.getElementById('regPassErr').textContent  = 'Password likhein';          valid=false; }
    if (document.getElementById('regPass').value !== document.getElementById('regPassConf').value) {
      document.getElementById('regPassErr').textContent = 'Passwords match nahi'; valid=false;
    }
    return valid;
  }

  // Preference cards
  document.querySelectorAll('.pref-card').forEach(function(card) {
    card.addEventListener('click', function () {
      document.querySelectorAll('.pref-card').forEach(function(c){ c.classList.remove('selected'); });
      this.classList.add('selected');
      selectedPref = this.getAttribute('data-pref');
    });
  });

  // Password strength
  document.getElementById('regPass').addEventListener('input', function () {
    var p = this.value, s = 0;
    if (p.length >= 4)           s++;
    if (/[A-Z]/.test(p))         s++;
    if (/[0-9]/.test(p))         s++;
    if (/[^A-Za-z0-9]/.test(p))  s++;
    var colors = ['#ff5e5e','#fca5a5','#fcd34d','#00e5a0'];
    var labels = ['Weak','Fair','Good','Strong'];
    document.getElementById('strengthFill').style.width      = (s/4*100) + '%';
    document.getElementById('strengthFill').style.background = colors[s-1] || '#444';
    document.getElementById('strengthText').textContent      = p.length ? (labels[s-1]||'Weak') : 'Strength';
  });

  function doRegister() {
    document.getElementById('allocLoading').style.display = 'block';
    document.getElementById('allocSuccess').style.display = 'none';

    var obj = {
      name:        document.getElementById('regName').value.trim(),
      student_id:  document.getElementById('regStdId').value.trim(),
      email:       document.getElementById('regEmail').value.trim(),
      phone:       document.getElementById('regPhone').value.trim(),
      department:  document.getElementById('regDept').value,
      semester:    document.getElementById('regSemester').value,
      password:    document.getElementById('regPass').value,
      emerg_name:  document.getElementById('regEmergName').value.trim(),
      emerg_phone: document.getElementById('regEmergPhone').value.trim(),
      special_req: document.getElementById('regSpecial').value.trim(),
      pref_type:   selectedPref || null,
      pref_floor:  document.getElementById('regFloor').value || null
    };

    var xhr = new XMLHttpRequest();
    xhr.open('POST', 'backend/register.php', true);
    xhr.setRequestHeader('Content-Type', 'application/json');

    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      var res = {};
      try { res = JSON.parse(xhr.responseText); } catch(e) {}

      if (xhr.status === 200 && res.success) {
        document.getElementById('allocLoading').style.display = 'none';
        document.getElementById('resRoomNo').textContent = res.room.room_no;
        document.getElementById('resBlock').textContent  = 'Block ' + res.room.block;
        document.getElementById('resFloor').textContent  = res.room.floor === 'G' ? 'Ground Floor' : res.room.floor + 'th Floor';
        document.getElementById('resType').textContent   = res.room.type.charAt(0).toUpperCase() + res.room.type.slice(1) + ' Room';
        document.getElementById('resName').textContent   = res.student.name;

        localStorage.setItem('intelliHostelCurrentUser', JSON.stringify({
          name:        res.student.name,
          studentId:   res.student.student_id,
          email:       res.student.email,
          phone:       res.student.phone,
          department:  res.student.department,
          semester:    res.student.semester,
          allocatedOn: new Date().toLocaleDateString(),
          roomData: {
            room_no: res.room.room_no,
            block:   res.room.block,
            floor:   res.room.floor,
            type:    res.room.type,
            rent:    res.room.rent
          }
        }));
        document.getElementById('allocSuccess').style.display = 'block';
      } else {
        document.getElementById('allocLoading').innerHTML = '<p style="color:#ff5e5e;text-align:center;padding:20px;font-size:1rem">' + (res.error || 'Registration failed. Try again.') + '</p>';
      }
    };

    xhr.send(JSON.stringify(obj));
  }

});
