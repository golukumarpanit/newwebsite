// 1. Mobile Menu Open/Close
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

hamburger.addEventListener('click', (e) => {
  e.stopPropagation();
  navMenu.classList.toggle('active');
});

// Kisi bhi link par click karne par menu band ho
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => navMenu.classList.remove('active'));
});

// Screen par kahin bhi bahar click karne par menu band ho
document.addEventListener('click', (e) => {
  if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !hamburger.contains(e.target)) {
    navMenu.classList.remove('active');
  }
});

// 3. Student Login Modal (Click karte hi menu bhi band hoga)
const loginModal = document.getElementById('loginModal');
document.getElementById('openLoginBtn').addEventListener('click', () => {
  navMenu.classList.remove('active');
  loginModal.style.display = 'flex';
});
document.getElementById('closeLoginBtn').addEventListener('click', () => {
  loginModal.style.display = 'none';
});


// 4. Certificate Verification Demo
document.getElementById('verifyForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const regNo = document.getElementById('certInput').value.trim().toUpperCase();
  const output = document.getElementById('verifyResult');
  if (regNo.startsWith('GCSM')) {
    output.innerHTML = `<span style="color: green;">✔ Verified: ${regNo} is VALID (Course: ADCA | Grade: A+).</span>`;
  } else {
    output.innerHTML = `<span style="color: #b91c1c;">✖ Record Not Found. Demo ID: GCSM202601</span>`;
  }
});

// 5. Admission Form Alert
document.getElementById('admissionForm').addEventListener('submit', function(e) {
  e.preventDefault();
  alert('Dhanyawad ' + document.getElementById('stuName').value + '! Aapka form submit ho gaya hai.');
  this.reset();
});


const LOGIN_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwULgVC4JmRiuDdoe1Mc_NSwP2NGFpcdg6867ZbCNy5FsRrUB62wdNtiAtkvDq6sf91/exec";

document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const mobile = document.getElementById("loginMobile").value.trim();
  const password = document.getElementById("loginPass").value.trim();
  const btn = document.getElementById("loginSubmitBtn");
  const alertBox = document.getElementById("loginAlertBox");

  alertBox.style.display = "none";

  if (mobile.length !== 10 || isNaN(mobile)) {
    alertBox.innerText = "Kripya sahi 10-digit mobile number dalein.";
    alertBox.style.display = "block";
    return;
  }

  btn.innerText = "Verifying...";
  btn.disabled = true;

  fetch(`${LOGIN_SCRIPT_URL}?mobile=${encodeURIComponent(mobile)}&password=${encodeURIComponent(password)}`)
    .then(res => res.json())
    .then(data => {
      btn.innerText = "Login to Dashboard";
      btn.disabled = false;

      if (data.status === "success") {
        localStorage.setItem("gcsmStudentData", JSON.stringify(data));
        window.location.href = "dashboard.html";
      } else {
        // Dues pending (Hindi message) ya galat password/number dikhayega
        alertBox.innerText = data.message;
        alertBox.style.display = "block";
      }
    })
    .catch(err => {
      btn.innerText = "Login to Dashboard";
      btn.disabled = false;
      alertBox.innerText = "Network error! Kripya thodi der baad koshish karein.";
      alertBox.style.display = "block";
      console.error(err);
    });
});
