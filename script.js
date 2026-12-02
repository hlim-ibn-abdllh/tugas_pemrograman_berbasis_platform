// Proyek Daftar Tugas: CRUD terintegrasi API
// API: JSONPlaceholder (https://jsonplaceholder.typicode.com)
// Resource "todos" dipakai sebagai data tugas: title = nama tugas, completed = status.

const API_URL = "https://jsonplaceholder.typicode.com/todos";

// Data asli di server hanya punya id 1-200. Tugas baru tidak benar-benar
// disimpan oleh server, jadi id-nya dibuat sendiri mulai dari 201 dan
// PATCH/PUT/DELETE untuk id itu cukup diterapkan di tampilan.
const MAX_API_ID = 200;

const els = {
  form: document.getElementById("task-form"),
  title: document.getElementById("title"),
  submit: document.getElementById("submit-btn"),
  cancel: document.getElementById("cancel-btn"),
  list: document.getElementById("task-list"),
  status: document.getElementById("list-status"),
  summary: document.getElementById("summary"),
  reload: document.getElementById("reload-btn"),
  filters: document.querySelector(".filters"),
  toast: document.getElementById("toast"),
};

let tasks = [];
let editingId = null;
let filter = "all"; // "all" | "active" | "done"
let nextLocalId = MAX_API_ID + 1;
let loadState = "loading"; // "loading" | "error" | "ready"
let toastTimer;

/* ---------- Helper ---------- */

async function api(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json; charset=UTF-8" },
    ...options,
  });
  if (!res.ok) throw new Error(`server membalas status ${res.status}`);
  return res.json();
}

function showToast(message, isError = false) {
  clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.toggle("error", isError);
  els.toast.classList.add("show");
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2800);
}

function resetForm() {
  editingId = null;
  els.form.reset();
  els.submit.textContent = "Tambah tugas";
  els.cancel.hidden = true;
}

/* ---------- READ ---------- */

async function loadTasks() {
  loadState = "loading";
  els.reload.disabled = true;
  render();
  try {
    tasks = await api(`${API_URL}?_limit=15`);
    nextLocalId = MAX_API_ID + 1;
    resetForm();
    loadState = "ready";
  } catch (err) {
    tasks = [];
    loadState = "error";
  } finally {
    els.reload.disabled = false;
    render();
  }
}

/* ---------- CREATE ---------- */

async function createTask(title) {
  await api(API_URL, {
    method: "POST",
    body: JSON.stringify({ title, completed: false, userId: 1 }),
  });
  tasks.unshift({ userId: 1, id: nextLocalId++, title, completed: false });
  resetForm();
  render();
  showToast("Tugas ditambahkan");
}

/* ---------- UPDATE ---------- */

async function updateTitle(id, title) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  if (id <= MAX_API_ID) {
    await api(`${API_URL}/${id}`, {
      method: "PUT",
      body: JSON.stringify({ ...task, title }),
    });
  }
  task.title = title;
  resetForm();
  render();
  showToast("Tugas diperbarui");
}

async function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  const completed = !task.completed;
  try {
    if (id <= MAX_API_ID) {
      await api(`${API_URL}/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ completed }),
      });
    }
    task.completed = completed;
    render();
  } catch (err) {
    showToast(`Gagal mengubah status: ${err.message}`, true);
  }
}

function startEdit(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;
  editingId = id;
  els.title.value = task.title;
  els.submit.textContent = "Simpan perubahan";
  els.cancel.hidden = false;
  render();
  els.title.focus();
}

/* ---------- DELETE ---------- */

async function deleteTask(id) {
  if (!window.confirm("Hapus tugas ini?")) return;
  try {
    if (id <= MAX_API_ID) {
      await api(`${API_URL}/${id}`, { method: "DELETE" });
    }
    tasks = tasks.filter((t) => t.id !== id);
    if (editingId === id) resetForm();
    render();
    showToast("Tugas dihapus");
  } catch (err) {
    showToast(`Gagal menghapus: ${err.message}`, true);
  }
}

/* ---------- Tampilan ---------- */

function buildTask(task) {
  const li = document.createElement("li");
  li.className =
    "task" +
    (task.completed ? " is-done" : "") +
    (task.id === editingId ? " is-editing" : "");

  const check = document.createElement("button");
  check.type = "button";
  check.className = "check";
  check.dataset.action = "toggle";
  check.dataset.id = task.id;
  check.setAttribute("aria-pressed", String(task.completed));
  check.setAttribute("aria-label", `Tandai selesai: ${task.title}`);
  check.textContent = task.completed ? "\u2713" : "";

  const body = document.createElement("div");
  body.className = "task-body";
  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;
  body.append(title);
  if (task.id > MAX_API_ID) {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = "baru";
    body.append(badge);
  }

  const actions = document.createElement("div");
  actions.className = "task-actions";
  for (const [action, label, extra] of [
    ["edit", "Edit", ""],
    ["delete", "Hapus", " danger"],
  ]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn" + extra;
    btn.dataset.action = action;
    btn.dataset.id = task.id;
    btn.textContent = label;
    actions.append(btn);
  }

  li.append(check, body, actions);
  return li;
}

function render() {
  els.list.replaceChildren();
  els.status.classList.remove("error");

  for (const chip of els.filters.children) {
    const on = chip.dataset.filter === filter;
    chip.classList.toggle("is-active", on);
    chip.setAttribute("aria-pressed", String(on));
  }

  if (loadState === "loading") {
    els.status.textContent = "Memuat tugas...";
    els.summary.textContent = "";
    return;
  }
  if (loadState === "error") {
    els.status.textContent =
      "Tugas gagal dimuat. Periksa koneksi internet, lalu klik Muat ulang.";
    els.status.classList.add("error");
    els.summary.textContent = "";
    return;
  }

  const done = tasks.filter((t) => t.completed).length;
  els.summary.textContent = `${done} dari ${tasks.length} tugas selesai`;

  const visible = tasks.filter(
    (t) =>
      filter === "all" || (filter === "done" ? t.completed : !t.completed)
  );

  if (visible.length === 0) {
    els.status.textContent =
      tasks.length === 0
        ? "Belum ada tugas. Tulis tugas pertama di atas."
        : "Tidak ada tugas di filter ini.";
    return;
  }

  els.status.textContent = "";
  els.list.append(...visible.map(buildTask));
}

/* ---------- Event ---------- */

els.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = els.title.value.trim();
  if (!title) {
    showToast("Nama tugas wajib diisi.", true);
    return;
  }

  els.submit.disabled = true;
  try {
    if (editingId === null) await createTask(title);
    else await updateTitle(editingId, title);
  } catch (err) {
    showToast(`Gagal menyimpan: ${err.message}`, true);
  } finally {
    els.submit.disabled = false;
  }
});

els.cancel.addEventListener("click", () => {
  resetForm();
  render();
});

els.reload.addEventListener("click", loadTasks);

els.filters.addEventListener("click", (e) => {
  const chip = e.target.closest("button[data-filter]");
  if (!chip) return;
  filter = chip.dataset.filter;
  render();
});

els.list.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.action === "toggle") toggleTask(id);
  if (btn.dataset.action === "edit") startEdit(id);
  if (btn.dataset.action === "delete") deleteTask(id);
});

loadTasks();
