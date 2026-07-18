const balanceEl = document.getElementById('balance');
const feedbackEl = document.getElementById('feedback');
const formArea = document.getElementById('form-area');
const statementList = document.getElementById('statement-list');
const optionBtns = document.querySelectorAll('.option');

const NOTES = [100, 50, 20, 10, 5, 2];

let balance = 1000;
let statement = [];

function formatMoney(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function renderBalance() {
  balanceEl.textContent = formatMoney(balance);
}

function renderStatement() {
  statementList.innerHTML = statement
    .map(item => `<li class="${item.type}"><span>${item.label}</span><span>${item.type === 'withdraw' ? '-' : '+'} ${formatMoney(item.amount)}</span></li>`)
    .reverse()
    .join('');
}

function calculateNotes(amount) {
  let remaining = amount;
  const breakdown = [];
  for (const note of NOTES) {
    const qty = Math.floor(remaining / note);
    if (qty > 0) {
      breakdown.push({ note, qty });
      remaining -= qty * note;
    }
  }
  return breakdown;
}

function setActiveOption(action) {
  optionBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.action === action));
}

function showDepositForm() {
  setActiveOption('deposit');
  formArea.innerHTML = `
    <div class="field">
      <input type="number" id="deposit-amount" placeholder="Valor a depositar" min="1">
      <button id="confirm-deposit">Depositar</button>
    </div>
  `;
  document.getElementById('confirm-deposit').addEventListener('click', () => {
    const amount = Number(document.getElementById('deposit-amount').value);
    if (!amount || amount <= 0) {
      feedbackEl.textContent = 'Informe um valor válido para depósito.';
      return;
    }
    balance += amount;
    statement.push({ type: 'deposit', label: 'Depósito', amount });
    feedbackEl.textContent = `Depósito de ${formatMoney(amount)} realizado com sucesso.`;
    renderBalance();
    renderStatement();
    formArea.innerHTML = '';
    setActiveOption(null);
  });
}

function showWithdrawForm() {
  setActiveOption('withdraw');
  formArea.innerHTML = `
    <div class="field">
      <input type="number" id="withdraw-amount" placeholder="Valor a sacar" min="1">
      <button id="confirm-withdraw">Sacar</button>
    </div>
  `;
  document.getElementById('confirm-withdraw').addEventListener('click', () => {
    const amount = Number(document.getElementById('withdraw-amount').value);
    if (!amount || amount <= 0) {
      feedbackEl.textContent = 'Informe um valor válido para saque.';
      return;
    }
    if (amount > balance) {
      feedbackEl.textContent = 'Saldo insuficiente para este saque.';
      return;
    }
    balance -= amount;
    statement.push({ type: 'withdraw', label: 'Saque', amount });

    const breakdown = calculateNotes(amount);
    const notesText = breakdown.map(b => `${b.qty}x R$${b.note}`).join(', ');
    feedbackEl.textContent = `Saque de ${formatMoney(amount)}: ${notesText}`;

    renderBalance();
    renderStatement();
    formArea.innerHTML = '';
    setActiveOption(null);
  });
}

optionBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    if (action === 'balance') {
      setActiveOption('balance');
      feedbackEl.textContent = 'Consulta de saldo realizada.';
      formArea.innerHTML = '';
    } else if (action === 'deposit') {
      showDepositForm();
    } else if (action === 'withdraw') {
      showWithdrawForm();
    }
  });
});

renderBalance();
renderStatement();
