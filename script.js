const calendar = document.getElementById("calendar");
const monthSelect = document.getElementById("monthSelect");
const yearSelect = document.getElementById("yearSelect");
const monthlyTotal = document.getElementById("monthlyTotal");
const startingAmountInput = document.getElementById("startingAmount");
const monthView = document.getElementById("monthView");
const yearView = document.getElementById("yearView");
const monthViewBtn = document.getElementById("monthViewBtn");
const yearViewBtn = document.getElementById("yearViewBtn");

const months = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth();

function init() {
  // Populate month/year dropdowns
  months.forEach((m, i) => {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = m;
    if (i === currentMonth) opt.selected = true;
    monthSelect.appendChild(opt);
  });

  for (let y = currentYear - 2; y <= currentYear + 2; y++) {
    const opt = document.createElement("option");
    opt.value = y;
    opt.textContent = y;
    if (y === currentYear) opt.selected = true;
    yearSelect.appendChild(opt);
  }

  // Load saved starting amount
  const savedStart = localStorage.getItem("startingAmount");
  if (savedStart) startingAmountInput.value = savedStart;

  generateCalendar();
  updateMonthlyTotal();

  monthSelect.addEventListener("change", generateCalendar);
  yearSelect.addEventListener("change", generateCalendar);
  startingAmountInput.addEventListener("input", saveStartingAmount);

  monthViewBtn.addEventListener("click", () => toggleView("month"));
  yearViewBtn.addEventListener("click", () => toggleView("year"));
}

function saveStartingAmount() {
  localStorage.setItem("startingAmount", startingAmountInput.value);
  updateMonthlyTotal();
}

function generateCalendar() {
  calendar.innerHTML = "";
  const year = parseInt(yearSelect.value);
  const month = parseInt(monthSelect.value);

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.createElement("div");
    cell.classList.add("day");
    const label = document.createElement("div");
    label.textContent = d;

    const input = document.createElement("input");
    input.type = "number";
    input.placeholder = "$0.00";
    input.value = getSavedPL(year, month, d) || "";

    updateCellColor(cell, input.value);

    input.addEventListener("input", () => {
      savePL(year, month, d, input.value);
      updateCellColor(cell, input.value);
      updateMonthlyTotal();
    });

    cell.appendChild(label);
    cell.appendChild(input);
    calendar.appendChild(cell);
  }
  updateMonthlyTotal();
}

function updateCellColor(cell, value) {
  cell.classList.remove("profit", "loss");
  if (!value) return;
  const num = parseFloat(value);
  if (num > 0) cell.classList.add("profit");
  if (num < 0) cell.classList.add("loss");
}

function getKey(year, month, day) {
  return `pl_${year}_${month}_${day}`;
}

function savePL(year, month, day, value) {
  localStorage.setItem(getKey(year, month, day), value);
}

function getSavedPL(year, month, day) {
  return localStorage.getItem(getKey(year, month, day));
}

function updateMonthlyTotal() {
  const year = parseInt(yearSelect.value);
  const month = parseInt(monthSelect.value);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let total = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const val = parseFloat(getSavedPL(year, month, d) || 0);
    total += val;
  }

  const startAmt = parseFloat(startingAmountInput.value || 0);
  const final = startAmt + total;
  monthlyTotal.textContent = `$${total.toFixed(2)}`;
  monthlyTotal.classList.remove("green", "red");
  monthlyTotal.classList.add(total >= 0 ? "green" : "red");

  saveMonthlyResult(year, month, total);
}

function saveMonthlyResult(year, month, total) {
  const key = `monthTotal_${year}_${month}`;
  localStorage.setItem(key, total);
}

function getYearData(year) {
  return months.map((_, i) => {
    return parseFloat(localStorage.getItem(`monthTotal_${year}_${i}`) || 0);
  });
}

// --- Toggle Views ---
function toggleView(view) {
  if (view === "month") {
    monthView.style.display = "block";
    yearView.style.display = "none";
    monthViewBtn.classList.add("active");
    yearViewBtn.classList.remove("active");
  } else {
    monthView.style.display = "none";
    yearView.style.display = "block";
    monthViewBtn.classList.remove("active");
    yearViewBtn.classList.add("active");
    renderYearChart();
  }
}

// --- Year Chart ---
let chart;
function renderYearChart() {
  const ctx = document.getElementById("yearChart").getContext("2d");
  const year = parseInt(yearSelect.value);
  const data = getYearData(year);

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: months,
      datasets: [
        {
          label: `Yearly P&L (${year})`,
          data: data,
          borderColor: "#00ffff",
          backgroundColor: "rgba(0,255,255,0.1)",
          fill: true,
          tension: 0.3,
          borderWidth: 2,
          pointRadius: 4,
          pointBackgroundColor: "#00e0ff"
        }
      ]
    },
    options: {
      plugins: {
        legend: { labels: { color: "#fff" } }
      },
      scales: {
        x: { ticks: { color: "#fff" } },
        y: { ticks: { color: "#fff" } }
      }
    }
  });
}

init();
