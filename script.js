// 1. Mobile Menu Open/Close
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

hamburger.addEventListener('click', (e) => {
  e.stopPropagation();
  navMenu.classList.toggle('active');
});

// Kisi bhi link par click karne par menu band ho (sirf Certificate dropdown ko chhodkar)
document.querySelectorAll('.nav-link:not(.dropdown-toggle)').forEach(link => {
  link.addEventListener('click', () => navMenu.classList.remove('active'));
});


// Screen par kahin bhi bahar click karne par menu band ho
document.addEventListener('click', (e) => {
  if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !hamburger.contains(e.target)) {
    navMenu.classList.remove('active');
  }
});
// 2. Infinite Loop Slider (Faculty & Students)
function setupInfiniteSlider(trackId) {
  const track = document.getElementById(trackId);
  if (!track) return;

  const originalCards = Array.from(track.children);
  let isMoving = false;

  // Loop ke liye cards ki copy aage aur piche lagana (aap kitne bhi card add karein, ye auto-adjust karega)
  originalCards.forEach(card => {
    const cloneEnd = card.cloneNode(true);
    track.appendChild(cloneEnd);
  });

  // Shuruat me original cards par position set karna
  let currentIndex = 0;

  function getStepWidth() {
    const card = track.querySelector('.slide-card');
    const gap = parseFloat(getComputedStyle(track).gap) || 20;
    return card.offsetWidth + gap;
  }

  function slide(direction) {
    if (isMoving) return;
    isMoving = true;

    const stepWidth = getStepWidth();
    const totalOriginal = originalCards.length;

    if (direction === 1) {
      currentIndex++;
      track.style.transition = 'transform 0.5s ease-in-out';
      track.style.transform = `translateX(-${currentIndex * stepWidth}px)`;

      // Jab duplicate set ke pehle card par pahunche, bina jhatke asli pehle card par reset ho jaye
      if (currentIndex === totalOriginal) {
        setTimeout(() => {
          track.style.transition = 'none';
          currentIndex = 0;
          track.style.transform = `translateX(0px)`;
          isMoving = false;
        }, 500);
      } else {
        setTimeout(() => { isMoving = false; }, 500);
      }
    } else {
      // Peeche (Prev button) dabane par seamless loop
      if (currentIndex === 0) {
        track.style.transition = 'none';
        currentIndex = totalOriginal;
        track.style.transform = `translateX(-${currentIndex * stepWidth}px)`;
      }
      setTimeout(() => {
        currentIndex--;
        track.style.transition = 'transform 0.5s ease-in-out';
        track.style.transform = `translateX(-${currentIndex * stepWidth}px)`;
        setTimeout(() => { isMoving = false; }, 500);
      }, 20);
    }
  }

  return slide;
}

// Dono sliders ko initialize karna
const sliders = {
  facultyTrack: setupInfiniteSlider('facultyTrack'),
  studentTrack: setupInfiniteSlider('studentTrack')
};

// HTML ke onclick="moveSlider(...)" buttons ke liye function
function moveSlider(trackId, direction) {
  if (sliders[trackId]) {
    sliders[trackId](direction);
  }
}

// Har 3 second mein continuous loop mein chalane ke liye
setInterval(() => {
  moveSlider('facultyTrack', 1);
  moveSlider('studentTrack', 1);
}, 3000);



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

// Yaha se verfication page ke liye code shuru hota hai 

// Certificate Dropdown & View Switcher
const dropdownToggle = document.querySelector('.dropdown-toggle');
const navDropdown = document.querySelector('.nav-dropdown');

if (dropdownToggle && navDropdown) {
  dropdownToggle.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    navDropdown.classList.toggle('open');
  });

  document.addEventListener('click', (e) => {
    if (!navDropdown.contains(e.target)) {
      navDropdown.classList.remove('open');
    }
  });
}

// Header ke andar Verification Page kholne ka function
function openVerifyPage(type) {
  const workspace = document.getElementById('verificationWorkspace');
  const title = document.getElementById('workspaceTitle');
  const frame = document.getElementById('verifyFrame');
  const homeSections = document.querySelectorAll('section:not(#verificationWorkspace)');

  // Dropdown aur Mobile menu band karein
  if (navDropdown) navDropdown.classList.remove('open');
  if (navMenu) navMenu.classList.remove('active');

  if (type === 'certificate') {
    title.innerText = 'Online Certificate Verification';
    frame.src = 'Certification_Verification/certificate-verify.html';  // Aapki certificate verification file ka naam
    homeSections.forEach(sec => sec.style.display = 'none');
    workspace.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (type === 'marksheet') {
    // Abhi ke liye placeholder, baad me marksheet file jodeneg
    alert('Online Marksheet Verification jald hi joda jayega!');
  }
}

// Wapas Home Page par aane ka function
function closeVerifyPage() {
  const workspace = document.getElementById('verificationWorkspace');
  const frame = document.getElementById('verifyFrame');
  const homeSections = document.querySelectorAll('section:not(#verificationWorkspace)');

  workspace.style.display = 'none';
  frame.src = '';
  homeSections.forEach(sec => sec.style.display = '');
}

// Agar user Home, About, Courses par click kare toh verification page apne aap band ho
document.querySelectorAll('.nav-menu > a.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    closeVerifyPage();
  });
});
