// ==================== PART 1 START ====================
const API_KEY = "AIzaSyA2UyAU-6qR-nwwfauzdFG-CxhpVSSh8yw";
const SPREADSHEET_ID = "1SdqNmP_dzx3FWWICBsWipdNNxU6iFADySaKtWRE1yrM";
const SHEET_NAME = "Sheet2";

function columnToLetter(column) {
  let temp, letter = "";
  while (column > 0) {
    temp = (column - 1) % 26;
    letter = String.fromCharCode(temp + 65) + letter;
    column = (column - temp - 1) / 26;
  }
  return letter;
}

async function searchADCA() {
  const session = document.getElementById("adca-session").value;
  const rollInput = document.getElementById("adca-rollNo").value.trim().toUpperCase();

  if (!rollInput) {
    alert("Kripya ADCA Roll Number dalein!");
    return;
  }

  let resultContainer = document.getElementById("adcaResultViewer");
  if (!resultContainer) {
    resultContainer = document.createElement("div");
    resultContainer.id = "adcaResultViewer";
    resultContainer.style.cssText =
      "margin-top:25px; background:#ffffff; border-radius:12px; padding:15px; box-shadow:0 10px 30px rgba(15,23,42,0.14); border:2px solid #f59e0b; width:100%;";
    const panelsWrapper = document.querySelector(".adca-box-merge");
    panelsWrapper.parentNode.insertBefore(resultContainer, panelsWrapper.nextSibling);
  }

  if (session !== "2025") {
    resultContainer.innerHTML =
      '<div style="padding:18px; text-align:center; color:#b45309; font-weight:600;">Batch ' +
      session +
      " ka online record abhi update ho raha hai. Kripya Batch 2025 chunein.</div>";
    return;
  }

  resultContainer.innerHTML =
    '<div style="padding:30px; text-align:center; color:#0f172a; font-weight:600;">⏳ Certificate Data Load Ho Raha Hai (' +
    rollInput +
    ")...</div>";
  resultContainer.scrollIntoView({ behavior: "smooth", block: "start" });

  try {
    let fields = null;
    const cached = sessionStorage.getItem("roll_" + rollInput);

    if (cached) {
      fields = JSON.parse(cached);
    } else {
      const apiBase = "https://" + ["sheets", "googleapis", "com"].join(".") + "/v4/spreadsheets/";

      const sheetPropsUrl =
        apiBase +
        SPREADSHEET_ID +
        "?fields=sheets(properties(title,gridProperties))&key=" +
        API_KEY;
      const propsRes = await fetch(sheetPropsUrl);
      const propsData = await propsRes.json();
      const sheet = propsData.sheets.find((s) => s.properties.title === SHEET_NAME);
      const rowCount = sheet.properties.gridProperties.rowCount;
      const colCount = sheet.properties.gridProperties.columnCount;
      const lastColumnLetter = columnToLetter(colCount);
      const fullRange = SHEET_NAME + "!A1:" + lastColumnLetter + rowCount;

      const url =
        apiBase +
        SPREADSHEET_ID +
        "/values/" +
        fullRange +
        "?key=" +
        API_KEY;
      const res = await fetch(url);
      const data = await res.json();
      const rows = data.values;
      const headers = rows[0];
      const rollIndex = headers.indexOf("ROLL_NUB");

      const record = rows.find(
        (row, i) =>
          i > 0 &&
          ((row[rollIndex] && row[rollIndex].toUpperCase() === rollInput) ||
            (row[0] && row[0].toUpperCase() === rollInput))
      );

      if (!record) {
        resultContainer.innerHTML =
          '<div style="padding:20px; text-align:center; color:#dc2626; font-weight:600;">❌ Roll Number <strong>' +
          rollInput +
          "</strong> ka record nahi mila. Kripya sahi Roll Number dalein.</div>";
        return;
      }

      fields = {};
      headers.forEach((h, i) => (fields[h] = record[i] || "N/A"));
      sessionStorage.setItem("roll_" + rollInput, JSON.stringify(fields));
    }

    const course = fields["SELECT_COURSE"] || "N/A";
    let durationText = "TWELVE";
    if (course === "Advance Diploma in Computer Application") durationText = "TWELVE";
    else if (course === "Diploma in Computer Application" || course === "English And Hindi Typing") durationText = "SIX";

    let qrCourse = course;
    if (course === "Advance Diploma in Computer Application") qrCourse = "ADCA";
    else if (course === "Diploma in Computer Application") qrCourse = "DCA";

    let photoSrc = "https://" + ["via", "placeholder", "com"].join(".") + "/130x150?text=Photo";
const rawLink = fields["photourl"];
if (rawLink && rawLink !== "N/A") {
  const fileIdMatch = rawLink.match(/\/d\/([a-zA-Z0-9_-]+)/) || rawLink.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (fileIdMatch && fileIdMatch[1]) {
    photoSrc = "https://" + ["lh3", "googleusercontent", "com"].join(".") + "/d/" + fileIdMatch[1] + "=s800";
  }
}

// ==================== PART 1 END ====================
// ==================== PART 2 START ====================
    const mediaBase = "https://" + ["gscm", "netlify", "app"].join(".") + "/static/media/";

    const titleImg = mediaBase + "title.5360c73f2abcaf948863.png";
    const ecrtImg = mediaBase + "ecrt.5aa241d3c34cb0ac5728.png";
    const logoImg = mediaBase + "logo.d2fd2657cb14f149308d.png";
    const signImg = mediaBase + "sign.259ccd7d87de45e5ba0a.png";
    const stampImg = mediaBase + "stamp.1a4a8314bb1acb64b1f8.png";

    resultContainer.innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px; flex-wrap:wrap; gap:10px; border-bottom:1px solid #e2e8f0; padding-bottom:10px;">' +
      '<h4 style="margin:0; color:#0f172a; font-size:15px;">✔ Verified Certificate — <span style="color:#b45309;">' +
      (fields["NAME"] || "") +
      "</span> (" +
      (fields["ROLL_NUB"] || "") +
      ")</h4>" +
      '<div style="display:flex; gap:8px;">' +
      '<button onclick="printA4Certificate()" style="background:#16a34a; color:#fff; border:none; padding:7px 14px; border-radius:6px; cursor:pointer; font-size:13px; font-weight:600;">🖨 Print / Save PDF</button>' +
      '<button onclick="document.getElementById(\'adcaResultViewer\').remove()" style="background:#ef4444; color:#fff; border:none; padding:7px 14px; border-radius:6px; cursor:pointer; font-size:13px; font-weight:600;">Close ✖</button>' +
      "</div>" +
      "</div>" +
      '<div style="width:100%; overflow-x:auto; background:#e2e8f0; padding:12px; border-radius:8px;">' +
      '<div id="printableA4Cert" style="width:210mm; min-width:210mm; height:297mm; margin:0 auto; background:#ffffff; border:6px solid #050d7a; padding:18px 24px; box-sizing:border-box; display:flex; flex-direction:column; justify-content:space-between; font-family:\'Times New Roman\', Times, serif; color:#111; box-shadow:0 8px 25px rgba(0,0,0,0.2);">' +
      "<div>" +
      '<div style="display:flex; justify-content:space-between; font-size:13px; font-weight:bold; color:#050d7a; border-bottom:2px solid #f59e0b; padding-bottom:6px;">' +
      "<span>An ISO 9001 : 2015 Certified Organization</span>" +
      "<span>Registration No : 24MEQPE75</span>" +
      "</div>" +
      '<div style="text-align:center; margin-top:10px;"><img src="' +
      titleImg +
      '" alt="GCSM Title" style="max-width:92%; height:auto;"></div>' +
      '<div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; font-size:14px; font-weight:bold; background:#f8fafc; padding:8px 12px; border:1px solid #cbd5e1; border-radius:6px;">' +
      '<span>Roll No : <span style="color:#b91c1c;">' +
      (fields["ROLL_NUB"] || "N/A") +
      "</span></span>" +
      "<span>DOB : <span>" +
      (fields["DOB"] || "N/A") +
      "</span></span>" +
      '<span>Certificate No : <span style="color:#050d7a;">' +
      (fields["Ms_Nub"] || "N/A") +
      "</span></span>" +
      "</div>" +
      '<div style="text-align:center; margin:14px 0 6px;">' +
      '<img src="' +
      ecrtImg +
      '" alt="Certificate" style="max-width:65%; height:auto;">' +
      '<div style="font-size:18px; font-style:italic; font-weight:bold; margin-top:2px;">of course completion</div>' +
      "</div>" +
      '<div style="display:flex; justify-content:space-between; align-items:center; margin:10px 0; padding:0 15px;">' +
      '<div id="certQrBox" style="width:125px; height:125px; border:1px solid #cbd5e1; padding:4px; background:#fff;"></div>' +
      '<div style="text-align:center;">' +
      '<img src="' +
      logoImg +
      '" alt="Logo" style="width:125px; height:auto;">' +
      '<div style="font-size:18px; font-weight:bold; color:#050d7a; margin-top:4px;">Global Foundation</div>' +
      '<div style="font-size:11px; color:#334155;">Regd. Under sec. 21 Societies Act. 1860, Govt. Regd. No. 120/2015-16</div>' +
      "</div>" +
      '<div style="width:120px; height:145px; border:2px solid #050d7a; padding:3px; background:#fff;">' +
      '<img src="' +
      photoSrc +
      '" alt="Student Photo" style="width:100%; height:100%; object-fit:cover;">' +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div style="font-size:19px; line-height:2.1; text-align:justify; padding:0 12px;">' +
      'This Certificate is awarded to Mr./Ms. <span style="display:inline-block; min-width:260px; text-align:center; font-weight:bold; text-transform:uppercase; border-bottom:2px dotted #000; color:#050d7a;">' +
      (fields["NAME"] || "N/A") +
      "</span> " +
      'S/o, D/o. <span style="display:inline-block; min-width:260px; text-align:center; font-weight:bold; text-transform:uppercase; border-bottom:2px dotted #000;">' +
      (fields["FATHERS_NAME"] || "N/A") +
      "</span> " +
      'On Successful Completion of the course <span style="display:block; text-align:center; font-weight:bold; color:#b91c1c; font-size:21px; border-bottom:2px dotted #000; margin:4px 0;">' +
      course +
      "</span> " +
      'Of <span style="font-weight:bold; color:#050d7a;">G.C.S.M. LOHAR LANE, MUSALLAHPUR HATT, PATNA-06</span> ' +
      'of Duration <span style="display:inline-block; min-width:110px; text-align:center; font-weight:bold; border-bottom:2px dotted #000;">' +
      durationText +
      "</span> " +
      'Month who has passed the examination held on <span style="display:inline-block; min-width:160px; text-align:center; font-weight:bold; border-bottom:2px dotted #000;">' +
      (fields["EXAM_HELD"] || "February 2025") +
      "</span> " +
      'and has procured the grade <span style="display:inline-block; min-width:130px; text-align:center; font-weight:bold; border-bottom:2px dotted #000; color:#15803d;">' +
      (fields["GRADE"] || "Excellent") +
      "</span>." +
      "</div>" +
      "<div>" +
      '<div style="display:flex; justify-content:space-between; align-items:flex-end; padding:10px 25px 8px;">' +
      '<div style="text-align:center;">' +
      '<img src="' +
      signImg +
      '" alt="Sign" style="height:55px; display:block; margin:0 auto;">' +
      '<div style="border-top:2px solid #000; padding-top:4px; font-weight:bold; font-size:15px;">Centre Head</div>' +
      "</div>" +
      '<div style="text-align:center;">' +
      '<img src="' +
      stampImg +
      '" alt="Stamp" style="height:85px; display:block; margin:0 auto;">' +
      "</div>" +
      '<div style="text-align:center;">' +
      '<div style="font-weight:bold; font-size:15px; margin-bottom:4px;">' +
      (fields["ISSUE_DATE"] || "18-02-2025") +
      "</div>" +
      '<div style="border-top:2px solid #000; padding-top:4px; font-weight:bold; font-size:15px;">Date of Issue</div>' +
      "</div>" +
      "</div>" +
      '<div style="background:#050d7a; color:#ffffff; text-align:center; padding:8px 10px; font-size:12px; line-height:1.5; border-radius:4px;">' +
      "<div><strong>Head Office:-</strong> Global Foundation, Lohar Lane, Musallahpur Hat, Patna-06</div>" +
      "<div><strong>Branch Office:-</strong> G.C.S.M. Near BOI Khanwan, Narhat, Nawada-805122</div>" +
      '<div style="color:#fde047;"><strong>Website:</strong> www.gcsm.net.in &nbsp;|&nbsp; <strong>E-mail:</strong> gcsmcomputereducation@gmail.com</div>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>";

    if (typeof QRCode !== "undefined") {
      new QRCode(document.getElementById("certQrBox"), {
        text:
          "Certificate No: " +
          (fields["Ms_Nub"] || "N/A") +
          "\nRoll No: " +
          fields["ROLL_NUB"] +
          "\nName: " +
          fields["NAME"] +
          "\nFather's Name: " +
          fields["FATHERS_NAME"] +
          "\nDOB: " +
          fields["DOB"] +
          "\nCourse: " +
          qrCourse,
        width: 115,
        height: 115
      });
    }
  } catch (err) {
    console.error("Error:", err);
    resultContainer.innerHTML =
      '<div style="padding:20px; text-align:center; color:#dc2626; font-weight:600;">⚠️ Data load karne mein samasya aayi. Kripya internet check karke dobara koshish karein.</div>';
  }
}

function printA4Certificate() {
  const certContent = document.getElementById("printableA4Cert").outerHTML;
  const printWindow = window.open("", "_blank");
  printWindow.document.write(
    "<html><head><title>Print Certificate</title><style>@page{size:A4 portrait;margin:0;}body{margin:0;padding:0;display:flex;justify-content:center;}</style></head><body>" +
      certContent +
      "</body></html>"
  );
  printWindow.document.close();
  printWindow.focus();
  setTimeout(function () {
    printWindow.print();
    printWindow.close();
  }, 500);
}
// ==================== PART 2 END ====================
