const statusList = [
  'Diligência',
  'Coragem',
  'Proficiência',
  'Conhecimento',
  'Expressão',
];

const demons = Array(5).fill('');
const equipments = [
  { slot: 'Mão direita', item: 'Pistola', dano: '1d6', defesa: '' },
  { slot: 'Mão esquerda', item: 'Adaga', dano: '1d4', defesa: '' },
  { slot: 'Roupa', item: 'Sobretudo', dano: '', defesa: '2' },
  { slot: 'Cabeça', item: 'Máscara de Ferro', dano: '', defesa: '1' },
];

let statusValues = Object.fromEntries(statusList.map((n) => [n, 0]));
let hpMaxBase = 100;
let hpCurrent = 100;
let acMax = 2;
let acCurrent = 2;
let plenitude = 0;

const hpText = document.getElementById('hp-text');
const hpFill = document.getElementById('hp-fill');
const hpSlider = document.getElementById('hp-slider');
const hpBadge = document.getElementById('hp-bonus-badge');
const hpMinus = document.getElementById('hp-minus');
const hpPlus = document.getElementById('hp-plus');

const acText = document.getElementById('ac-text');
const acFill = document.getElementById('ac-fill');
const acCycle = document.getElementById('ac-cycle');

const statusGrid = document.getElementById('status-grid');
const demonGrid = document.getElementById('demon-grid');
const equipList = document.getElementById('equip-list');
const inventoryList = document.getElementById('inventory-list');
const addItem = document.getElementById('add-item');
const plenitudeMinus = document.getElementById('plenitude-minus');
const plenitudePlus = document.getElementById('plenitude-plus');
const plenitudeValue = document.getElementById('plenitude-value');

function calcHpMax() {
  const diligencia = statusValues['Diligência'];
  return hpMaxBase + Math.floor(diligencia / 2) * 5;
}

function updateHpDisplay() {
  const hpMax = calcHpMax();
  const bonus = Math.max(0, hpCurrent - hpMax);
  const base = Math.min(hpCurrent, hpMax);
  hpText.textContent = `${hpCurrent} / ${hpMax}`;
  hpBadge.style.display = bonus > 0 ? 'inline-block' : 'none';
  hpFill.style.background = bonus > 0 ? `linear-gradient(90deg, var(--yellow), #ffc400)` : `linear-gradient(90deg, var(--white), #ccc)`;
  hpFill.style.width = `${Math.max(0.05, (base / hpMax) * 100)}%`;
  hpSlider.max = hpMax + bonus;
  hpSlider.value = hpCurrent;
}

function updateAcDisplay() {
  acText.textContent = `${acCurrent} / ${acMax}`;
  acFill.style.width = `${(acCurrent / acMax) * 100}%`;
}

function renderStatus() {
  statusGrid.innerHTML = '';
  statusList.forEach((name) => {
    const box = document.createElement('div');
    box.className = 'status-box';

    const minus = document.createElement('button');
    minus.className = 'ghost';
    minus.textContent = '-';
    minus.addEventListener('click', () => changeStatus(name, -1));

    const value = document.createElement('div');
    value.className = 'status-value';
    value.textContent = statusValues[name];

    const plus = document.createElement('button');
    plus.className = 'ghost';
    plus.textContent = '+';
    plus.addEventListener('click', () => changeStatus(name, 1));

    const label = document.createElement('div');
    label.className = 'status-name';
    label.textContent = name;

    box.append(minus, label, value, plus);
    statusGrid.appendChild(box);
  });
}

function changeStatus(name, delta) {
  statusValues[name] = Math.max(0, statusValues[name] + delta);
  if (name === 'Diligência') {
    const hpMax = calcHpMax();
    if (hpCurrent < hpMax) hpCurrent = Math.min(hpMax, hpCurrent);
  }
  renderStatus();
  updateHpDisplay();
}

function renderDemons() {
  demonGrid.innerHTML = '';
  demons.forEach((demon, idx) => {
    const slot = document.createElement('div');
    slot.className = 'demon-slot';
    slot.textContent = demon || '?';
    slot.addEventListener('click', () => {
      const name = prompt('Nome do Demon: (deixe vazio para remover)', demon);
      demons[idx] = name ? name : '';
      renderDemons();
    });
    demonGrid.appendChild(slot);
  });
}

function renderEquip() {
  equipList.innerHTML = '';
  equipments.forEach((equip) => {
    const row = document.createElement('div');
    row.className = 'equip-row';

    const nameInput = document.createElement('input');
    nameInput.value = equip.item;
    nameInput.addEventListener('input', (e) => (equip.item = e.target.value));

    const damageInput = document.createElement('input');
    damageInput.value = equip.dano;
    damageInput.placeholder = 'Dano';
    damageInput.addEventListener('input', (e) => (equip.dano = e.target.value));

    const defenseInput = document.createElement('input');
    defenseInput.value = equip.defesa;
    defenseInput.placeholder = 'Defesa';
    defenseInput.addEventListener('input', (e) => (equip.defesa = e.target.value));

    row.append(nameInput, damageInput, defenseInput);
    equipList.appendChild(row);
  });
}

function renderInventory() {
  inventoryList.innerHTML = '';
  if (!inventoryItems.length) {
    const empty = document.createElement('div');
    empty.textContent = 'Inventário vazio';
    inventoryList.appendChild(empty);
    return;
  }

  inventoryItems.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'inventory-row';

    const input = document.createElement('input');
    input.value = item;
    input.addEventListener('input', (e) => (inventoryItems[idx] = e.target.value));

    const remove = document.createElement('button');
    remove.className = 'ghost';
    remove.textContent = 'X';
    remove.addEventListener('click', () => {
      inventoryItems.splice(idx, 1);
      renderInventory();
    });

    row.append(input, remove);
    inventoryList.appendChild(row);
  });
}

function bindPanels() {
  document.querySelectorAll('.menu-btn').forEach((btn) => {
    const panel = btn.dataset.panel;
    btn.addEventListener('click', () => {
      if (panel === 'demons') {
        document.getElementById('panel-demons').scrollIntoView({ behavior: 'smooth' });
      } else {
        document.getElementById(`panel-${panel}`).classList.add('active');
      }
    });
  });

  document.querySelectorAll('.close').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = btn.dataset.close;
      document.getElementById(`panel-${panel}`).classList.remove('active');
    });
  });
}

function setupHpControls() {
  hpMinus.addEventListener('click', () => {
    hpCurrent = Math.max(0, hpCurrent - 1);
    updateHpDisplay();
  });

  hpPlus.addEventListener('click', () => {
    const hpMax = calcHpMax();
    if (hpCurrent >= hpMax) {
      hpCurrent += 1;
    } else {
      hpCurrent = Math.min(hpMax, hpCurrent + 1);
    }
    updateHpDisplay();
  });

  hpSlider.addEventListener('input', (e) => {
    hpCurrent = Number(e.target.value);
    updateHpDisplay();
  });
}

function setupAcControls() {
  const cycle = () => {
    acCurrent -= 1;
    if (acCurrent < 0) acCurrent = acMax;
    updateAcDisplay();
  };
  acCycle.addEventListener('click', cycle);
}

function setupArcaneControls() {
  const sync = () => (plenitudeValue.textContent = plenitude);
  plenitudeMinus.addEventListener('click', () => {
    plenitude = Math.max(0, plenitude - 1);
    sync();
  });
  plenitudePlus.addEventListener('click', () => {
    plenitude = Math.min(3, plenitude + 1);
    sync();
  });
  sync();
}

const inventoryItems = [];

function initInventory() {
  addItem.addEventListener('click', () => {
    inventoryItems.push('Novo item');
    renderInventory();
  });
  renderInventory();
}

renderStatus();
renderDemons();
renderEquip();
initInventory();
bindPanels();
setupHpControls();
setupAcControls();
setupArcaneControls();
updateHpDisplay();
updateAcDisplay();
