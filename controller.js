/* ----- mappings ----- */
const chaldeanMap = {
  A:1,I:1,J:1,Q:1,Y:1,
  B:2,K:2,R:2,
  C:3,G:3,L:3,S:3,
  D:4,M:4,T:4,
  E:5,H:5,N:5,X:5,
  U:6,V:6,W:6,
  O:7,Z:7,
  F:8,P:8
};

const pythagoreanMap = {
  A:1,B:2,C:3,D:4,E:5,F:6,G:7,H:8,I:9,
  J:1,K:2,L:3,M:4,N:5,O:6,P:7,Q:8,R:9,
  S:1,T:2,U:3,V:4,W:5,X:6,Y:7,Z:8
};

/* ----- helpers ----- */
function reduceToSingle(n) {
  n = Number(n);
  while (n > 9) {
    n = n.toString().split('').reduce((a,b) => +a + +b, 0);
  }
  return n;
}

function getNameNumber(name, system) {
  name = (name || '').toUpperCase().replace(/[^A-Z]/g, '');
  let sum = 0;
  const map = system === 'chaldean' ? chaldeanMap : pythagoreanMap;
  for (let i = 0; i < name.length; i++) sum += map[name[i]] || 0;
  return reduceToSingle(sum || 0);
}

function getBirthNumber(day) {
  return reduceToSingle(day);
}

function getDestinyNumber(dd, mm, yyyy) {
  const total = Number(dd) + Number(mm) + Number(yyyy);
  return reduceToSingle(total);
}

function getZodiacNumber(day, month) {
  const zodiacSigns = [
    { sign: "Aries", number: 9, start: [3, 21], end: [4, 19] },
    { sign: "Taurus", number: 6, start: [4, 20], end: [5, 20] },
    { sign: "Gemini", number: 5, start: [5, 21], end: [6, 20] },
    { sign: "Cancer", number: 2, start: [6, 21], end: [7, 22] },
    { sign: "Leo", number: 1, start: [7, 23], end: [8, 22] },
    { sign: "Virgo", number: 5, start: [8, 23], end: [9, 22] },
    { sign: "Libra", number: 6, start: [9, 23], end: [10, 22] },
    { sign: "Scorpio", number: 8, start: [10, 23], end: [11, 21] },
    { sign: "Sagittarius", number: 3, start: [11, 22], end: [12, 21] },
    { sign: "Capricorn", number: 8, start: [12, 22], end: [1, 19] },
    { sign: "Aquarius", number: 8, start: [1, 20], end: [2, 18] },
    { sign: "Pisces", number: 3, start: [2, 19], end: [3, 20] }
  ];

  for (let z of zodiacSigns) {
    const [sm, sd] = z.start;
    const [em, ed] = z.end;

    if (
      (month === sm && day >= sd) ||
      (month === em && day <= ed) ||
      (month > sm && month < em) ||
      (sm > em && (month >= sm || month <= em))
    ) {
      return { sign: z.sign, number: z.number };
    }
  }
  return null;
}

function isFriendly(nameNum, birthNum, destinyNum) {
  const friendlyMatrix = {
    1: [1, 2, 4, 7],
    2: [1, 2, 7, 9],
    3: [3, 6, 9],
    4: [1, 4, 8],
    5: [5, 6, 8],
    6: [3, 5, 6, 9],
    7: [1, 2, 4, 7],
    8: [4, 5, 8],
    9: [2, 3, 6, 9]
  };

  // ensure numeric
  nameNum = Number(nameNum);
  birthNum = Number(birthNum);
  destinyNum = Number(destinyNum);

  return (friendlyMatrix[nameNum] && (friendlyMatrix[nameNum].includes(birthNum) || friendlyMatrix[nameNum].includes(destinyNum))) || false;
}

/* ----- main calculation ----- */
function calculateNumerology() {
  const name = document.getElementById("fullname").value.trim();
  const dobInput = document.getElementById("dob").value;
  const system = document.getElementById("system").value;

  if (!name || !dobInput) {
    alert("Please enter both name and date of birth.");
    return;
  }

  const dob = new Date(dobInput);
  if (Number.isNaN(dob.getTime())) {
    alert("Invalid date of birth.");
    return;
  }

  const dd = dob.getDate();
  const mm = dob.getMonth() + 1;
  const yyyy = dob.getFullYear();

  const birthNum = getBirthNumber(dd);
  const destinyNum = getDestinyNumber(dd, mm, yyyy);
  const nameNum = getNameNumber(name, system);
  const zodiacObj = getZodiacNumber(dd, mm);
  const zodiacNum = zodiacObj ? zodiacObj.number : "Unknown";
  const friendly = isFriendly(nameNum, birthNum, destinyNum);

  // update UI
  document.getElementById("birthNum").textContent = birthNum;
  document.getElementById("zodiacNum").textContent = zodiacObj ? `${zodiacObj.sign} (${zodiacNum})` : "Unknown";
  document.getElementById("destinyNum").textContent = destinyNum;
  document.getElementById("nameNum").textContent = nameNum;
  document.getElementById("friendly").textContent = friendly ? "Yes ✅ (Good Match)" : "No ❌ (Not Aligned)";
  document.getElementById("results").style.display = "block";
}

/* wire up button */
document.getElementById("calcBtn").addEventListener("click", calculateNumerology);

/* ----- tooltip / touch behavior ----- */
document.addEventListener("click", function (e) {
  const clickedBtn = e.target.closest && e.target.closest(".info-btn");

  if (clickedBtn) {
    // toggle clicked button and close others
    const all = document.querySelectorAll(".info-btn");
    all.forEach(b => { if (b !== clickedBtn) b.classList.remove("active"); });
    clickedBtn.classList.toggle("active");
    // prevent the document handler from immediately closing it
    return;
  }

  // click outside - close any open tooltip
  document.querySelectorAll(".info-btn.active").forEach(b => b.classList.remove("active"));
});

// close tooltips with ESC for accessibility
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    document.querySelectorAll(".info-btn.active").forEach(b => b.classList.remove("active"));
  }
});
