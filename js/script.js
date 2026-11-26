// =============================================
// script.js — Expense & Budget Visualizer
// Vanilla JS, no frameworks, no build tools
// =============================================


// ── 1. STATE ─────────────────────────────────
// transactions: array of objects saved in Local Storage
// Each item: { id, name, amount, category }

var transactions = [];   // loaded from Local Storage on start
var spendingChart = null; // holds the Chart.js instance


// ── 2. LOCAL STORAGE HELPERS ─────────────────

// Save the transactions array to Local Storage
function saveTransactions() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Load the transactions array from Local Storage
function loadTransactions() {
  var stored = localStorage.getItem('transactions');
  transactions = stored ? JSON.parse(stored) : [];
}

// Save the spending limit to Local Storage
function saveLimit(value) {
  localStorage.setItem('spendingLimit', value);
}

// Load the spending limit from Local Storage (returns '' if not set)
function loadLimit() {
  return localStorage.getItem('spendingLimit') || '';
}

// Save the theme preference ('dark' or 'light') to Local Storage
function saveTheme(theme) {
  localStorage.setItem('theme', theme);
}

// Load the saved theme (returns 'light' by default)
function loadTheme() {
  return localStorage.getItem('theme') || 'light';
}


// ── 3. THEME TOGGLE ──────────────────────────

var themeToggleBtn = document.getElementById('theme-toggle');

function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.classList.add('dark');
    themeToggleBtn.textContent = '☀️';
  } else {
    document.body.classList.remove('dark');
    themeToggleBtn.textContent = '🌙';
  }
}

themeToggleBtn.addEventListener('click', function () {
  var isDark = document.body.classList.contains('dark');
  var newTheme = isDark ? 'light' : 'dark';
  applyTheme(newTheme);
  saveTheme(newTheme);
});


// ── 4. TOTAL BALANCE ─────────────────────────

var totalBalanceEl = document.getElementById('total-balance');
var limitWarningEl = document.getElementById('limit-warning');
var limitInput     = document.getElementById('spending-limit');

// Add up all transaction amounts and show it
function updateBalance() {
  var total = transactions.reduce(function (sum, t) {
    return sum + t.amount;
  }, 0);

  totalBalanceEl.textContent = '$' + total.toFixed(2);

  // Check spending limit
  var limit = parseFloat(limitInput.value);
  if (!isNaN(limit) && limit > 0 && total > limit) {
    limitWarningEl.classList.remove('hidden');
    totalBalanceEl.classList.add('over-limit');
  } else {
    limitWarningEl.classList.add('hidden');
    totalBalanceEl.classList.remove('over-limit');
  }
}

// Save limit whenever the user types a new value
limitInput.addEventListener('input', function () {
  saveLimit(limitInput.value);
  updateBalance(); // re-check immediately
});


// ── 5. PIE CHART ─────────────────────────────

var chartCanvas = document.getElementById('spending-chart');

// Build totals per category from the transactions array
function getCategoryTotals() {
  var totals = { Food: 0, Transport: 0, Fun: 0 };
  transactions.forEach(function (t) {
    if (totals[t.category] !== undefined) {
      totals[t.category] += t.amount;
    }
  });
  return totals;
}

// Create or update the Chart.js pie chart
function updateChart() {
  var totals = getCategoryTotals();
  var labels = Object.keys(totals);
  var data   = Object.values(totals);

  // Colours matching the CSS category badges
  var colors = ['#10b981', '#3b82f6', '#8b5cf6'];

  if (spendingChart) {
    // Chart already exists — just update the data
    spendingChart.data.datasets[0].data = data;
    spendingChart.update();
  } else {
    // Create a fresh chart
    spendingChart = new Chart(chartCanvas, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 16,
              font: { size: 13 }
            }
          },
          tooltip: {
            callbacks: {
              // Show dollar amount in tooltip
              label: function (ctx) {
                return ' $' + ctx.parsed.toFixed(2);
              }
            }
          }
        }
      }
    });
  }
}


// ── 6. TRANSACTION LIST ───────────────────────

var listEl  = document.getElementById('transaction-list');
var emptyEl = document.getElementById('empty-msg');
var sortEl  = document.getElementById('sort-by');

// Return a sorted copy of transactions based on the dropdown value
function getSortedTransactions() {
  var sorted = transactions.slice(); // copy so we don't mutate the original
  var mode = sortEl.value;

  if (mode === 'amount-asc') {
    sorted.sort(function (a, b) { return a.amount - b.amount; });
  } else if (mode === 'amount-desc') {
    sorted.sort(function (a, b) { return b.amount - a.amount; });
  } else if (mode === 'category') {
    sorted.sort(function (a, b) { return a.category.localeCompare(b.category); });
  }
  // 'none' → keep original insertion order

  return sorted;
}

// Re-draw the whole list from the transactions array
function renderList() {
  // Remove all existing <li> items (except the empty message)
  var items = listEl.querySelectorAll('.transaction-item');
  items.forEach(function (el) { el.remove(); });

  if (transactions.length === 0) {
    emptyEl.classList.remove('hidden');
    return;
  }

  emptyEl.classList.add('hidden');

  var sorted = getSortedTransactions();

  sorted.forEach(function (t) {
    var li = document.createElement('li');
    li.className = 'transaction-item';
    li.dataset.id = t.id; // store id so we can delete

    li.innerHTML =
      '<div class="item-info">' +
        '<span class="item-name">' + escapeHtml(t.name) + '</span>' +
        '<div class="item-meta">' +
          '<span class="category-badge badge-' + t.category + '">' + t.category + '</span>' +
        '</div>' +
      '</div>' +
      '<span class="item-amount">$' + t.amount.toFixed(2) + '</span>' +
      '<button class="btn-delete" aria-label="Delete transaction">Delete</button>';

    listEl.appendChild(li);
  });
}

// Delete a transaction by its id
function deleteTransaction(id) {
  transactions = transactions.filter(function (t) { return t.id !== id; });
  saveTransactions();
  renderList();
  updateBalance();
  updateChart();
}

// Listen for clicks on delete buttons (event delegation)
listEl.addEventListener('click', function (e) {
  if (e.target.classList.contains('btn-delete')) {
    var li = e.target.closest('.transaction-item');
    if (li) {
      deleteTransaction(li.dataset.id);
    }
  }
});

// Re-render when sort changes
sortEl.addEventListener('change', function () {
  renderList();
});


// ── 7. FORM + VALIDATION ─────────────────────

var formEl      = document.getElementById('transaction-form');
var nameInput   = document.getElementById('item-name');
var amountInput = document.getElementById('item-amount');
var categoryEl  = document.getElementById('item-category');
var formError   = document.getElementById('form-error');

formEl.addEventListener('submit', function (e) {
  e.preventDefault(); // stop page refresh

  var name     = nameInput.value.trim();
  var amount   = parseFloat(amountInput.value);
  var category = categoryEl.value;

  // Validate: all fields must be filled with valid values
  if (!name || isNaN(amount) || amount <= 0 || !category) {
    formError.classList.remove('hidden');
    return;
  }

  // Hide any previous error
  formError.classList.add('hidden');

  // Build a new transaction object
  var newTransaction = {
    id: Date.now().toString(), // simple unique id using timestamp
    name: name,
    amount: amount,
    category: category
  };

  transactions.push(newTransaction);
  saveTransactions();

  // Update the UI
  renderList();
  updateBalance();
  updateChart();

  // Clear the form
  formEl.reset();
});


// ── 8. HELPER: prevent XSS when inserting text ──

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


// ── 9. INITIALISE ON PAGE LOAD ───────────────

function init() {
  // Restore saved data
  loadTransactions();

  // Restore spending limit
  var savedLimit = loadLimit();
  if (savedLimit) {
    limitInput.value = savedLimit;
  }

  // Restore theme
  applyTheme(loadTheme());

  // Draw initial UI
  renderList();
  updateBalance();
  updateChart();
}

init();
