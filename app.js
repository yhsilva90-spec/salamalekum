const MENU_CATEGORIES = [
  {
    id: "classicas",
    title: "Bib'sfihas Clássicas",
    items: [
      { id: "carne", name: "Carne", julioDesc: "Neh" },
      { id: "calabresa-mussarela", name: "Calabresa com Mussarela", julioDesc: "Neh" },
      { id: "frango", name: "Frango", julioDesc: "Favorito do Pipi" },
    ],
  },
  {
    id: "especiais",
    title: "Bib'sfihas Especiais",
    items: [
      { id: "carne-mussarela", name: "Carne com Mussarela", julioDesc: "Neh" },
      { id: "queijo", name: "Queijo" },
      { id: "italianinha", name: "Italianinha", julioDesc: "Favorita do Tiozinho" },
      { id: "espinafre-cremely", name: "Espinafre com Cremely", julioDesc: "Aipim?" },
      { id: "frango-cremely", name: "Frango com Cremely", julioDesc: "Segunda favorita do Pipi" },
    ],
  },
  {
    id: "folhadas-salgadas",
    title: "Bib'sfihas Folhadas Salgadas",
    items: [
      {
        id: "quatro-queijos-cremely",
        name: "Quatro Queijos com Cremely",
        julioName: "Queijos",
        julioDesc: "Alguém disse QUEIJOS?",
      },
      { id: "carne-vinagrete-alho", name: "Carne com Vinagrete e Molho de Alho", julioDesc: "A prima gostosa" },
      { id: "carne-cheddar-bacon", name: "Carne com Cheddar e Bacon", julioDesc: "A prima feia" },
    ],
  },
  {
    id: "folhadas-doces",
    title: "Esfihas Folhadas Doces",
    items: [
      { id: "folhada-chocolate", name: "Chocolate" },
      { id: "folhada-doce-de-leite", name: "Doce de Leite", julioDesc: "A prima gostosa. G.O.A.T 💎" },
      { id: "folhada-chocolate-branco", name: "Chocolate Branco" },
    ],
  },
  {
    id: "donuts",
    title: "Donuts",
    items: [{ id: "donuts-tradicional", name: "Donuts Tradicional" }],
  },
];

const STORAGE_CURRENT_KEY = "habibs_rodizio_current_v1";
const STORAGE_HISTORY_KEY = "habibs_rodizio_history_v1";
const STORAGE_CUSTOM_KEY = "habibs_rodizio_custom_items_v1";

let counts = loadCurrentCounts();
let historyList = loadHistory();
let customItems = loadCustomItems();
let showOnlyEaten = false;

const menuContainer = document.getElementById("menu-container");
const historyContainer = document.getElementById("history-container");
const headerTotalEl = document.getElementById("header-total");
const historyCountEl = document.getElementById("history-count");
const summaryTextEl = document.getElementById("summary-text");
const btnReset = document.getElementById("btn-reset");
const btnSave = document.getElementById("btn-save");
const filterEatenCheckbox = document.getElementById("filter-eaten");
const bottomBar = document.getElementById("bottom-bar");
const toastEl = document.getElementById("toast");

const tabButtons = document.querySelectorAll(".tab");
const viewMenu = document.getElementById("view-menu");
const viewHistory = document.getElementById("view-history");

function loadCurrentCounts() {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCurrentCounts() {
  localStorage.setItem(STORAGE_CURRENT_KEY, JSON.stringify(counts));
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory() {
  localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(historyList));
}

function loadCustomItems() {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCustomItems() {
  localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(customItems));
}

function addCustomItem(name) {
  const trimmed = name.trim();
  if (!trimmed) return;
  const newItem = {
    id: `custom-${Date.now()}`,
    name: trimmed,
  };
  customItems.push(newItem);
  saveCustomItems();
  renderMenu();
  showToast(`"${trimmed}" adicionado!`);
}

function deleteCustomItem(itemId) {
  customItems = customItems.filter((item) => item.id !== itemId);
  saveCustomItems();
  if (counts[itemId]) {
    delete counts[itemId];
    saveCurrentCounts();
  }
  renderMenu();
  updateSummary();
  showToast("Item personalizado excluído.");
}

function getCount(itemId) {
  return counts[itemId] || 0;
}

function getTotalCount() {
  return Object.values(counts).reduce((sum, val) => sum + val, 0);
}

function updateCount(itemId, delta) {
  const next = Math.max(0, getCount(itemId) + delta);
  if (next === 0) {
    delete counts[itemId];
  } else {
    counts[itemId] = next;
  }
  saveCurrentCounts();
  renderMenu();
  updateSummary();
}

function updateSummary() {
  const total = getTotalCount();
  headerTotalEl.textContent = String(total);
  summaryTextEl.textContent =
    total === 1 ? "1 item consumido" : `${total} itens consumidos`;
  btnReset.disabled = total === 0;
  btnSave.disabled = total === 0;
  historyCountEl.textContent = String(historyList.length);
}

function renderMenu() {
  menuContainer.innerHTML = "";

  let hasAnyVisible = false;

  const allCategories = [...MENU_CATEGORIES];
  if (customItems.length > 0) {
    allCategories.push({
      id: "personalizados",
      title: "Personalizados",
      isCustom: true,
      items: customItems,
    });
  }

  allCategories.forEach((category) => {
    const visibleItems = showOnlyEaten
      ? category.items.filter((item) => getCount(item.id) > 0)
      : category.items;

    if (visibleItems.length === 0) return;
    hasAnyVisible = true;

    const groupEl = document.createElement("section");
    groupEl.className = "category-group";

    const titleEl = document.createElement("h2");
    titleEl.className = "category-title";
    titleEl.textContent = category.title;
    groupEl.appendChild(titleEl);

    const listEl = document.createElement("div");
    listEl.className = "item-list";

    visibleItems.forEach((item) => {
      const qty = getCount(item.id);
      const card = document.createElement("div");
      card.className = `item-card${qty > 0 ? " has-count" : ""}`;

      const isJulio = document.body.classList.contains("julio-mode");
      const info = document.createElement("div");
      info.className = "item-info";
      const nameEl = document.createElement("div");
      nameEl.className = "item-name";
      nameEl.textContent = isJulio && item.julioName ? item.julioName : item.name;
      info.appendChild(nameEl);

      if (isJulio && item.julioDesc) {
        const descEl = document.createElement("div");
        descEl.className = "item-desc";
        descEl.textContent = item.julioDesc;
        info.appendChild(descEl);
      }

      if (category.isCustom) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-remove-custom";
        delBtn.textContent = "Excluir";
        delBtn.addEventListener("click", () => deleteCustomItem(item.id));
        info.appendChild(delBtn);
      }

      const controls = document.createElement("div");
      controls.className = "item-controls";

      const btnMinus = document.createElement("button");
      btnMinus.type = "button";
      btnMinus.className = "btn-counter";
      btnMinus.textContent = "−";
      btnMinus.ariaLabel = `Remover 1 ${item.name}`;
      btnMinus.disabled = qty === 0;
      btnMinus.addEventListener("click", () => updateCount(item.id, -1));

      const countEl = document.createElement("span");
      countEl.className = "item-count";
      countEl.textContent = String(qty);

      const btnPlus = document.createElement("button");
      btnPlus.type = "button";
      btnPlus.className = "btn-counter btn-plus";
      btnPlus.textContent = "+";
      btnPlus.ariaLabel = `Adicionar 1 ${item.name}`;
      btnPlus.addEventListener("click", () => updateCount(item.id, 1));

      controls.append(btnMinus, countEl, btnPlus);
      card.append(info, controls);
      listEl.appendChild(card);
    });

    groupEl.appendChild(listEl);
    menuContainer.appendChild(groupEl);
  });

  if (!hasAnyVisible) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Nenhum item consumido ainda.";
    menuContainer.appendChild(empty);
  }

  if (!showOnlyEaten) {
    const addSection = document.createElement("section");
    addSection.className = "custom-add-section";

    const form = document.createElement("form");
    form.className = "custom-add-form";
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value;
      if (val.trim()) {
        addCustomItem(val);
      }
    });

    const input = document.createElement("input");
    input.type = "text";
    input.className = "custom-add-input";
    input.placeholder = "Adicionar item (ex: Batata Frita, Kibe...)";
    input.maxLength = 60;
    input.setAttribute("aria-label", "Nome do item personalizado");

    const addBtn = document.createElement("button");
    addBtn.type = "submit";
    addBtn.className = "btn-custom-add";
    addBtn.textContent = "+";
    addBtn.setAttribute("aria-label", "Adicionar item personalizado");

    form.append(input, addBtn);
    addSection.appendChild(form);
    menuContainer.appendChild(addSection);
  }
}

function renderHistory() {
  historyContainer.innerHTML = "";

  if (historyList.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent =
      "Nenhum dia salvo ainda. Adicione itens no cardápio e toque em \"Salvar Dia\".";
    historyContainer.appendChild(empty);
    return;
  }

  historyList.forEach((entry) => {
    const card = document.createElement("article");
    card.className = "history-card";

    const header = document.createElement("div");
    header.className = "history-header";

    const meta = document.createElement("div");
    const dateEl = document.createElement("div");
    dateEl.className = "history-date";
    dateEl.textContent = formatDateTime(entry.savedAt);

    const totalEl = document.createElement("div");
    totalEl.className = "history-total-badge";
    totalEl.textContent = `Total do dia: ${entry.total} ${entry.total === 1 ? "item" : "itens"}`;

    meta.append(dateEl, totalEl);

    const actions = document.createElement("div");
    actions.className = "history-actions";

    const btnEdit = document.createElement("button");
    btnEdit.type = "button";
    btnEdit.className = "btn-edit";
    btnEdit.textContent = "Editar";
    btnEdit.addEventListener("click", () => openEditModal(entry.id));

    const btnDel = document.createElement("button");
    btnDel.type = "button";
    btnDel.className = "btn-delete";
    btnDel.textContent = "Excluir";
    btnDel.addEventListener("click", () => deleteHistoryEntry(entry.id));

    actions.append(btnEdit, btnDel);
    header.append(meta, actions);

    const list = document.createElement("ul");
    list.className = "history-items";

    entry.items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "history-item-row";

      const nameSpan = document.createElement("span");
      nameSpan.textContent = item.name;

      const qtySpan = document.createElement("span");
      qtySpan.className = "history-item-qty";
      qtySpan.textContent = `${item.qty}x`;

      li.append(nameSpan, qtySpan);
      list.appendChild(li);
    });

    card.append(header, list);
    historyContainer.appendChild(card);
  });
}

function formatDateTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function saveCurrentDay() {
  const total = getTotalCount();
  if (total === 0) return;

  const items = [];
  const allCategories = [
    ...MENU_CATEGORIES,
    { id: "personalizados", items: customItems },
  ];
  allCategories.forEach((cat) => {
    cat.items.forEach((item) => {
      const qty = getCount(item.id);
      if (qty > 0) {
        items.push({ id: item.id, name: item.name, qty });
      }
    });
  });

  const entry = {
    id: Date.now().toString(),
    savedAt: new Date().toISOString(),
    total,
    items,
  };

  historyList.unshift(entry);
  saveHistory();

  counts = {};
  saveCurrentCounts();
  renderMenu();
  updateSummary();
  renderHistory();
  switchTab("history");
  showToast("Consumo do dia salvo no histórico!");
}

function deleteHistoryEntry(id) {
  historyList = historyList.filter((entry) => entry.id !== id);
  saveHistory();
  updateSummary();
  renderHistory();
  showToast("Registro excluído.");
}

function resetCurrent() {
  if (getTotalCount() === 0) return;
  if (!confirm("Zerar a contagem atual?")) return;
  counts = {};
  saveCurrentCounts();
  renderMenu();
  updateSummary();
  showToast("Contagem zerada.");
}

let toastTimer;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

function switchTab(target) {
  tabButtons.forEach((b) => {
    const isActive = b.dataset.tab === target;
    b.classList.toggle("active", isActive);
    b.setAttribute("aria-selected", String(isActive));
  });

  const isMenu = target === "menu";
  viewMenu.hidden = !isMenu;
  viewHistory.hidden = isMenu;
  bottomBar.style.display = isMenu ? "flex" : "none";
}

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

filterEatenCheckbox.addEventListener("change", (e) => {
  showOnlyEaten = e.target.checked;
  renderMenu();
});

btnSave.addEventListener("click", saveCurrentDay);
btnReset.addEventListener("click", resetCurrent);

// Inicialização
renderMenu();
renderHistory();
updateSummary();

const btnJulio = document.getElementById("btn-julio");
if (btnJulio) {
  btnJulio.addEventListener("click", () => {
    const isActive = document.body.classList.toggle("julio-mode");
    renderMenu();
    showToast(isActive ? "MODO JULIO! ATIVADO 🔥🌈" : "Modo normal ativado");
  });
}

// Modal de Edição de Histórico
const editModal = document.getElementById("edit-modal");
const editModalDate = document.getElementById("edit-modal-date");
const editModalBody = document.getElementById("edit-modal-body");
const editModalTotal = document.getElementById("edit-modal-total");
const btnCloseModal = document.getElementById("btn-close-modal");
const btnCancelEdit = document.getElementById("btn-cancel-edit");
const btnSaveEdit = document.getElementById("btn-save-edit");

let editingEntryId = null;
let editingCounts = {};
let editingCatalog = [];

function openEditModal(entryId) {
  const entry = historyList.find((e) => e.id === entryId);
  if (!entry) return;

  editingEntryId = entryId;
  editingCounts = {};
  entry.items.forEach((item) => {
    editingCounts[item.id] = item.qty;
  });

  const catalogMap = new Map();
  MENU_CATEGORIES.forEach((cat) => {
    cat.items.forEach((item) => catalogMap.set(item.id, item));
  });
  customItems.forEach((item) => catalogMap.set(item.id, item));
  entry.items.forEach((item) => {
    if (!catalogMap.has(item.id)) {
      catalogMap.set(item.id, { id: item.id, name: item.name });
    }
  });
  editingCatalog = Array.from(catalogMap.values());

  editModalDate.textContent = formatDateTime(entry.savedAt);
  renderEditModalBody();
  editModal.hidden = false;
}

function renderEditModalBody() {
  editModalBody.innerHTML = "";
  let total = 0;

  editingCatalog.forEach((item) => {
    const qty = editingCounts[item.id] || 0;
    total += qty;

    const card = document.createElement("div");
    card.className = `item-card${qty > 0 ? " has-count" : ""}`;

    const info = document.createElement("div");
    info.className = "item-info";
    const nameEl = document.createElement("div");
    nameEl.className = "item-name";
    nameEl.textContent = item.name;
    info.appendChild(nameEl);

    const controls = document.createElement("div");
    controls.className = "item-controls";

    const btnMinus = document.createElement("button");
    btnMinus.type = "button";
    btnMinus.className = "btn-counter";
    btnMinus.textContent = "−";
    btnMinus.disabled = qty === 0;
    btnMinus.addEventListener("click", () => {
      editingCounts[item.id] = Math.max(0, (editingCounts[item.id] || 0) - 1);
      renderEditModalBody();
    });

    const countEl = document.createElement("span");
    countEl.className = "item-count";
    countEl.textContent = String(qty);

    const btnPlus = document.createElement("button");
    btnPlus.type = "button";
    btnPlus.className = "btn-counter btn-plus";
    btnPlus.textContent = "+";
    btnPlus.addEventListener("click", () => {
      editingCounts[item.id] = (editingCounts[item.id] || 0) + 1;
      renderEditModalBody();
    });

    controls.append(btnMinus, countEl, btnPlus);
    card.append(info, controls);
    editModalBody.appendChild(card);
  });

  editModalTotal.textContent = `Total: ${total} ${total === 1 ? "item" : "itens"}`;
}

function closeEditModal() {
  editModal.hidden = true;
  editingEntryId = null;
}

function saveEditModal() {
  const entry = historyList.find((e) => e.id === editingEntryId);
  if (!entry) return;

  const updatedItems = [];
  let total = 0;
  editingCatalog.forEach((item) => {
    const qty = editingCounts[item.id] || 0;
    if (qty > 0) {
      updatedItems.push({ id: item.id, name: item.name, qty });
      total += qty;
    }
  });

  entry.items = updatedItems;
  entry.total = total;
  saveHistory();
  renderHistory();
  updateSummary();
  closeEditModal();
  showToast("Dia atualizado com sucesso!");
}

btnCloseModal.addEventListener("click", closeEditModal);
btnCancelEdit.addEventListener("click", closeEditModal);
btnSaveEdit.addEventListener("click", saveEditModal);
editModal.querySelector(".modal-backdrop").addEventListener("click", closeEditModal);

// === EFEITOS PSICODÉLICOS & TRANCE NO MODO JULIO! ===
const JULIO_EMOJIS = ["🥙", "🌈", "🔥", "💎", "👽", "🍄", "⚡", "🌀"];
let tranceAudioCtx = null;
let tranceInterval = null;

function spawnJulioParticles(x, y, count = 6) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "julio-particle";
    el.textContent = JULIO_EMOJIS[Math.floor(Math.random() * JULIO_EMOJIS.length)];
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    const angle = Math.random() * Math.PI * 2;
    const dist = 50 + Math.random() * 90;
    el.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
    el.style.setProperty("--ty", `${Math.sin(angle) * dist - 30}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }
}

function startTranceBeat() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!tranceAudioCtx) {
      tranceAudioCtx = new AudioCtx();
    }
    if (tranceAudioCtx.state === "suspended") {
      tranceAudioCtx.resume();
    }

    // 138 BPM (~108ms por semicolcheia) estilo Darude Sandstorm / Psytrance
    const leadPattern = [
      329.63, 329.63, 329.63, 329.63, 329.63, 0,
      329.63, 329.63, 329.63, 329.63, 329.63, 392.00, 392.00, 392.00, 392.00, 392.00,
      293.66, 293.66, 293.66, 293.66, 293.66, 0,
      246.94, 246.94, 329.63, 329.63, 329.63, 329.63, 329.63, 0, 0, 0
    ];
    let step = 0;

    tranceInterval = setInterval(() => {
      if (!tranceAudioCtx || !document.body.classList.contains("julio-mode")) return;
      const now = tranceAudioCtx.currentTime;

      // Kick a cada 4 steps (4/4)
      if (step % 4 === 0) {
        const kickOsc = tranceAudioCtx.createOscillator();
        const kickGain = tranceAudioCtx.createGain();
        kickOsc.type = "sine";
        kickOsc.frequency.setValueAtTime(140, now);
        kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
        kickGain.gain.setValueAtTime(0.22, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        kickOsc.connect(kickGain);
        kickGain.connect(tranceAudioCtx.destination);
        kickOsc.start(now);
        kickOsc.stop(now + 0.11);
      }

      // Baixo offbeat (contratempo)
      if (step % 4 === 2) {
        const bassOsc = tranceAudioCtx.createOscillator();
        const bassGain = tranceAudioCtx.createGain();
        bassOsc.type = "sawtooth";
        bassOsc.frequency.setValueAtTime(82.41, now);
        bassGain.gain.setValueAtTime(0.08, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        bassOsc.connect(bassGain);
        bassGain.connect(tranceAudioCtx.destination);
        bassOsc.start(now);
        bassOsc.stop(now + 0.1);
      }

      // Lead agitado estilo Sandstorm
      const freq = leadPattern[step % leadPattern.length];
      if (freq > 0) {
        const leadOsc = tranceAudioCtx.createOscillator();
        const leadGain = tranceAudioCtx.createGain();
        leadOsc.type = "sawtooth";
        leadOsc.frequency.setValueAtTime(freq, now);
        leadGain.gain.setValueAtTime(0.055, now);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
        leadOsc.connect(leadGain);
        leadGain.connect(tranceAudioCtx.destination);
        leadOsc.start(now);
        leadOsc.stop(now + 0.09);
      }

      step++;
    }, 108);
  } catch {
    // Ignora se o navegador bloquear áudio
  }
}

function stopTranceBeat() {
  if (tranceInterval) {
    clearInterval(tranceInterval);
    tranceInterval = null;
  }
}

document.addEventListener("click", (e) => {
  if (!document.body.classList.contains("julio-mode")) return;
  if (e.target.closest(".btn-plus")) {
    spawnJulioParticles(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 7);
  }
});

if (btnJulio) {
  btnJulio.addEventListener("click", (e) => {
    const isActive = document.body.classList.contains("julio-mode");
    if (isActive) {
      spawnJulioParticles(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2, 14);
      startTranceBeat();
    } else {
      stopTranceBeat();
    }
  });
}

const JULIO_THEMES = [
  { cls: "julio-theme-vortex", label: "Vórtice Psytrance 🌀" },
  { cls: "julio-theme-rave", label: "Rave Laser ⚡" },
  { cls: "julio-theme-vaporwave", label: "Vaporwave 80s 🌴" },
  { cls: "julio-theme-acid", label: "Acid Trip 🍄" },
];
let lastJulioTheme = null;

if (btnJulio) {
  btnJulio.addEventListener("click", () => {
    JULIO_THEMES.forEach((t) => document.body.classList.remove(t.cls));
    if (document.body.classList.contains("julio-mode")) {
      const candidates = JULIO_THEMES.filter((t) => t.cls !== lastJulioTheme);
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      lastJulioTheme = picked.cls;
      document.body.classList.add(picked.cls);
      showToast(`MODO JULIO: ${picked.label}`);
    }
  });
}

// === INSANIDADE MÁXIMA: PATENTE, COMBO, TERREMOTO, CHUVA & VIBRAÇÃO ===
const rankBanner = document.createElement("div");
rankBanner.className = "julio-rank-banner";
const toolbarEl = document.querySelector(".toolbar");
if (toolbarEl && toolbarEl.parentNode) {
  toolbarEl.parentNode.insertBefore(rankBanner, toolbarEl.nextSibling);
}

function getJulioRank(total) {
  if (total === 0) return "Aquecendo os Motores 🔥";
  if (total < 10) return "Iniciante da Esfiha 🥙";
  if (total < 20) return "Amassador Oficial 💪";
  if (total < 30) return "Lenda do Salão 👑";
  if (total < 40) return "Terror do Garçom 😱";
  return "DEUS SUPREMO DO RODÍZIO 💎⚡";
}

function updateJulioRank() {
  const total = getTotalCount();
  rankBanner.textContent = `PATENTE: ${getJulioRank(total)}`;
}

let comboCount = 0;
let comboTimer = null;

function triggerCombo() {
  comboCount++;
  clearTimeout(comboTimer);
  comboTimer = setTimeout(() => {
    comboCount = 0;
  }, 1800);

  if (comboCount >= 2) {
    const pop = document.createElement("div");
    pop.className = "julio-combo-pop";
    pop.textContent =
      comboCount >= 5
        ? `ULTRA COMBO x${comboCount}! ⚡🔥`
        : `COMBO x${comboCount}! 🔥`;
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 880);
  }
}

function triggerMilestoneInsanity(total) {
  document.body.classList.remove("julio-shake");
  void document.body.offsetWidth;
  document.body.classList.add("julio-shake");
  setTimeout(() => document.body.classList.remove("julio-shake"), 500);

  if (navigator.vibrate) {
    navigator.vibrate([60, 40, 100]);
  }

  for (let i = 0; i < 28; i++) {
    const drop = document.createElement("span");
    drop.className = "julio-rain-item";
    drop.textContent = JULIO_EMOJIS[Math.floor(Math.random() * JULIO_EMOJIS.length)];
    drop.style.left = `${Math.random() * 96}vw`;
    drop.style.setProperty("--dur", `${1.4 + Math.random() * 1.4}s`);
    drop.style.animationDelay = `${Math.random() * 0.35}s`;
    document.body.appendChild(drop);
    setTimeout(() => drop.remove(), 3200);
  }

  showToast(`🔥 ${total} ITENS! O GARÇOM TÁ CHORANDO! 😱`);
}

function playPlusBlip() {
  try {
    if (!tranceAudioCtx) return;
    const now = tranceAudioCtx.currentTime;
    const osc = tranceAudioCtx.createOscillator();
    const gain = tranceAudioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520 + Math.min(comboCount, 10) * 60, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(tranceAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {
    // Ignora
  }
}

document.addEventListener("click", (e) => {
  if (!document.body.classList.contains("julio-mode")) return;
  if (e.target.closest(".btn-plus")) {
    if (navigator.vibrate) navigator.vibrate(25);
    playPlusBlip();
    triggerCombo();
    updateJulioRank();
    const total = getTotalCount();
    if (total > 0 && total % 10 === 0) {
      triggerMilestoneInsanity(total);
    }
  } else if (e.target.closest(".btn-counter")) {
    updateJulioRank();
  }
});

if (btnJulio) {
  btnJulio.addEventListener("click", () => {
    updateJulioRank();
  });
}

updateJulioRank();

// === ÁUDIOS REAIS: MODO ZÉQUINHA & MODO RELATO DO JACARÉ ===
JULIO_THEMES.push(
  { cls: "julio-theme-zequinha", label: "Modo Zéquinha 🐱" },
  { cls: "julio-theme-jacare", label: "Relato do Jacaré 🐊" }
);

let activeCustomAudio = null;
let customAudioTimer = null;

function stopCustomAudios() {
  clearTimeout(customAudioTimer);
  customAudioTimer = null;
  if (activeCustomAudio) {
    activeCustomAudio.pause();
    activeCustomAudio.currentTime = 0;
    activeCustomAudio = null;
  }
}

function playAudioSequence(files, gapMs = 2000) {
  stopCustomAudios();
  let idx = 0;

  function playNext() {
    if (!document.body.classList.contains("julio-mode")) return;
    const audio = new Audio(files[idx % files.length]);
    activeCustomAudio = audio;
    audio.addEventListener("ended", () => {
      if (!document.body.classList.contains("julio-mode")) return;
      idx++;
      customAudioTimer = setTimeout(playNext, gapMs);
    });
    audio.play().catch(() => {});
  }

  playNext();
}

if (btnJulio) {
  btnJulio.addEventListener("click", () => {
    stopCustomAudios();
    if (!document.body.classList.contains("julio-mode")) return;

    if (document.body.classList.contains("julio-theme-zequinha")) {
      stopTranceBeat();
      playAudioSequence(["assets/zequinha2.mp3", "assets/zequinha1.mp3"], 2200);
    } else if (document.body.classList.contains("julio-theme-jacare")) {
      stopTranceBeat();
      playAudioSequence(["assets/jacare.mp3"], 1500);
    }
  });
}
