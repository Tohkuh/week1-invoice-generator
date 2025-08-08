// Update price and total input fields based on product name and quantity
function updatePriceAndTotal() {
  const itemInput = document.getElementById('itemName');
  const qtyInput = document.getElementById('itemQty');
  const priceInput = document.getElementById('itemPrice');
  const totalInput = document.getElementById('itemTotal');
  if (!itemInput || !qtyInput || !priceInput || !totalInput) return;

  const itemName = itemInput.value.trim();
  const qty = parseInt(qtyInput.value.trim(), 10) || 0;
  const service = servicesList.find(s => s.service.toLowerCase() === itemName.toLowerCase());
  const price = service ? service.price : '';
  const total = service && qty > 0 ? price * qty : '';
  priceInput.value = price ? price.toLocaleString() : '';
  totalInput.value = total ? total.toLocaleString() : '';
}

let servicesList = [];

// Fetch services.json on page load
document.addEventListener('DOMContentLoaded', function () {
  fetch('/services.json')
    .then(response => response.json())
    .then(data => {
      servicesList = data;
    })
    .catch(err => console.error('Failed to load services.json', err));

  // Auto-generate invoice number (random 5-digit) and date
  const invoiceNumber = document.getElementById('invoiceNumber');
  const invoiceDate = document.getElementById('invoiceDate');
  const dueDate = document.getElementById('dueDate');
  if (invoiceNumber) {
    // Generate a random 5-digit invoice number
    invoiceNumber.textContent = Math.floor(10000 + Math.random() * 90000);
  }
  if (invoiceDate) {
    const today = new Date();
    invoiceDate.textContent = today.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    if (dueDate) {
      // Set due date 14 days from today
      const due = new Date(today);
      due.setDate(today.getDate() + 14);
      dueDate.textContent = due.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    }
  }

  // Update Bill To name when user types
  const userNameInput = document.getElementById('userName');
  const displayUserName = document.getElementById('displayUserName');
  if (userNameInput && displayUserName) {
    userNameInput.addEventListener('input', function() {
      displayUserName.textContent = userNameInput.value || 'Customer Name';
    });
  }
});

function updateInvoiceSummary() {
  const tableBody = document.querySelector('#invoiceItems');
  const subtotalSpan = document.getElementById('subtotalValue');
  const taxSpan = document.getElementById('taxValue');
  const totalSpan = document.getElementById('totalValue');
  if (!tableBody || !subtotalSpan || !taxSpan || !totalSpan) return;

  let subtotal = 0;
  // Loop through all rows and sum the last cell (total)
  Array.from(tableBody.children).forEach(row => {
    const totalCell = row.children[3];
    if (totalCell) {
      // Remove commas and parse as number
      const val = parseFloat(totalCell.textContent.replace(/,/g, ''));
      if (!isNaN(val)) subtotal += val;
    }
  });
  const tax = Math.round(subtotal * 0.10);
  const total = subtotal - tax;
  subtotalSpan.textContent = subtotal ? subtotal.toLocaleString() : '0';
  taxSpan.textContent = tax ? tax.toLocaleString() : '0';
  totalSpan.textContent = total ? total.toLocaleString() : '0';
}

function addItem() {
  const itemInput = document.getElementById('itemName');
  const qtyInput = document.getElementById('itemQty');

  const priceInput = document.getElementById('itemPrice');
  const totalInput = document.getElementById('itemTotal');
  const tableBody = document.querySelector('#invoiceItems');
  if (!itemInput || !qtyInput || !priceInput || !totalInput || !tableBody) return;

  const itemName = itemInput.value.trim();
  const qty = parseInt(qtyInput.value.trim(), 10);
  if (!itemName) {
    alert('Please enter a service/product name.');
    return;
  }
  if (!qty || qty < 1) {
    alert('Please enter a valid quantity.');
    return;
  }

  // Find the price from servicesList
  const service = servicesList.find(s => s.service.toLowerCase() === itemName.toLowerCase());
  const price = service ? service.price : 0;
  const total = price * qty;
  priceInput.value = price ? price.toLocaleString() : '';
  totalInput.value = price && qty ? total.toLocaleString() : '';

  // Create table row and cells
  const tr = document.createElement('tr');
  tr.className = 'tableRow';
  const tdName = document.createElement('td');
  tdName.textContent = itemName;
  // Create table row and cells (use unique variable names)
  const row = document.createElement('tr');
  row.className = 'tableRow';
  const nameCell = document.createElement('td');
  nameCell.textContent = itemName;
  const qtyCell = document.createElement('td');
  qtyCell.textContent = qty;
  const priceCell = document.createElement('td');
  priceCell.textContent = price ? price.toLocaleString() : '-';
  const totalCell = document.createElement('td');
  totalCell.textContent = price ? total.toLocaleString() : '-';
  row.appendChild(nameCell);
  row.appendChild(qtyCell);
  row.appendChild(priceCell);
  row.appendChild(totalCell);
  tableBody.appendChild(row);
  itemInput.value = '';
  qtyInput.value = '';
  priceInput.value = '';
  totalInput.value = '';
  updateInvoiceSummary();
// Make updatePriceAndTotal available globally
window.updatePriceAndTotal = updatePriceAndTotal;
}

// Make addItem available globally for the HTML button
window.addItem = addItem;