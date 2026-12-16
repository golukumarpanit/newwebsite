// 1. Mobile Menu Open/Close
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

hamburger.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => navMenu.classList.remove('active'));
});

// 2. Teachers & Students Auto Slider
const sliderPositions = { facultyTrack: 0, studentTrack: 0 };

function moveSlider(trackId, direction) {
  const track = document.getElementById(trackId);
  const cards = track.querySelectorAll('.slide-card');
  let visibleCards = window.innerWidth <= 768 ? 1 : (window.innerWidth <= 992 ? 2 : 3);
  const maxIndex = cards.length - visibleCards;

  sliderPositions[trackId] += direction;
  if (sliderPositions[trackId] > maxIndex) sliderPositions[trackId] = 0;
  if (sliderPositions[trackId] < 0) sliderPositions[trackId] = maxIndex;

  const cardWidth = cards[0].offsetWidth + 24;
  track.style.transform = `translateX(-${sliderPositions[trackId] * cardWidth}px)`;
}

setInterval(() => {
  moveSlider('facultyTrack', 1);
  moveSlider('studentTrack', 1);
}, 3500);

// 3. Student Login Modal
const loginModal = document.getElementById('loginModal');
document.getElementById('openLoginBtn').addEventListener('click', () => loginModal.style.display = 'flex');
document.getElementById('closeLoginBtn').addEventListener('click', () => loginModal.style.display = 'none');

document.getElementById('loginForm').addEventListener('submit', function(e) {
  e.preventDefault();
  alert('Welcome Student (' + document.getElementById('loginId').value + ')! Login Successful.');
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
