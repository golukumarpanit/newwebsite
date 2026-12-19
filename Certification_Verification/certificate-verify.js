// ADCA Result Search (New Tab)
function searchADCA() {
  const session = document.getElementById("adca-session").value;
  const rollNo = document.getElementById("adca-rollNo").value.trim();

  if (!rollNo) {
    alert("Please enter your ADCA Roll Number.");
    return;
  }

  const targetUrl = `adca${session}.html?roll=${encodeURIComponent(rollNo)}`;
  window.open(targetUrl, "_blank");
}

// Typing Result Search (New Tab)
function searchTyping() {
  const session = document.getElementById("typing-session").value;
  const rollNo = document.getElementById("typing-rollNo").value.trim();

  if (!rollNo) {
    alert("Please enter your Typing Roll Number.");
    return;
  }

  const targetUrl = `Typing${session}.html?roll=${encodeURIComponent(rollNo)}`;
  window.open(targetUrl, "_blank");
}

// Log in  (New Tab)

