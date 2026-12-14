const API_URL = "http://localhost:5000/api/tasks";
let tasks = [];
let activeFilter = "all";

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const formMessage = document.getElementById("formMessage");
const taskGrid = document.getElementById("taskGrid");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");
const hamburgerBtn = document.getElementById("hamburgerBtn");
const navLinks = document.getElementById("navLinks");
const themeToggle = document.getElementById("themeToggle");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const detailModal = document.getElementById("detailModal");
const closeModal = document.getElementById("closeModal");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalPriority = document.getElementById("modalPriority");
const modalStatus = document.getElementById("modalStatus");

async function loadTasks() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Failed to load tasks");
    tasks = await response.json();
    renderBoard();
  } catch (err) {
    console.error("Error loading tasks:", err);
    showMessage("Could not connect to backend server.", "error");
  }
}

async function createTask(title, category, priority) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, category, priority })
  });
  if (!response.ok) {
    throw new Error("Failed to create task");
  }
  const created = await response.json();
  tasks.unshift(created);
  renderBoard();
}

async function updateTask(id, updates) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates)
  });
  if (!response.ok) {
    throw new Error("Failed to update task");
  }
  const updated = await response.json();
  tasks = tasks.map((t) => (t.id === id ? updated : t));
  renderBoard();
}

async function removeTask(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });
  if (!response.ok) {
    throw new Error("Failed to delete task");
  }
  tasks = tasks.filter((t) => t.id !== id);
  renderBoard();
}

// Mobile menu toggle
hamburgerBtn.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

// Close mobile menu when a nav link is clicked
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
  });
});

// Light / Dark theme toggle
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☀️ Light" : "🌙 Dark";
});

// Form validation & task creation (POST)
taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = taskTitle.value.trim();

  if (!title) {
    showMessage("Please enter a task title before submitting.", "error");
    taskTitle.focus();
    return;
  }

  if (title.length < 3) {
    showMessage("Task title should be at least 3 characters long.", "error");
    taskTitle.focus();
    return;
  }

  try {
    await createTask(title, taskCategory.value, taskPriority.value);
    taskTitle.value = "";
    showMessage("Task added to your board!", "success");
  } catch (err) {
    console.error("Error creating task:", err);
    showMessage("Failed to add task to server.", "error");
  }
});

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = `form-message ${type === "error" ? "msg-error" : "msg-success"}`;
}

// Search & filter listeners
searchInput.addEventListener("input", renderBoard);

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    renderBoard();
  });
});

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  totalCount.textContent = total;
  pendingCount.textContent = pending;
  completedCount.textContent = completed;
}

function renderBoard() {
  updateStats();

  const query = searchInput.value.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(query) ||
      task.category.toLowerCase().includes(query) ||
      task.priority.toLowerCase().includes(query);

    if (activeFilter === "pending") return matchesSearch && !task.completed;
    if (activeFilter === "completed") return matchesSearch && task.completed;
    return matchesSearch;
  });

  taskGrid.innerHTML = "";

  if (filteredTasks.length === 0) {
    taskGrid.innerHTML =
      '<div class="feature-card"><p>No tasks match your current search or filter.</p></div>';
    return;
  }

  filteredTasks.forEach((task) => {
    const card = document.createElement("article");
    card.className = `task-card ${task.completed ? "completed" : ""}`;

    card.innerHTML = `
      <div class="task-top">
        <span class="badge">${task.category}</span>
        <span class="priority">${task.priority}</span>
      </div>
      <h3 class="task-title">${escapeHtml(task.title)}</h3>
      <div class="card-actions">
        <button class="action-btn toggle-btn">${task.completed ? "↩ Reopen" : "✓ Complete"}</button>
        <button class="action-btn details-btn">Details</button>
        <button class="action-btn delete-btn">Delete</button>
      </div>
    `;

    card.querySelector(".toggle-btn").addEventListener("click", async () => {
      try {
        await updateTask(task.id, { completed: !task.completed });
      } catch (err) {
        console.error("Error updating task:", err);
      }
    });

    card.querySelector(".details-btn").addEventListener("click", () => {
      modalCategory.textContent = task.category;
      modalTitle.textContent = task.title;
      modalPriority.textContent = `Priority Level: ${task.priority}`;
      modalStatus.textContent = `Current Status: ${task.completed ? "Completed" : "Pending"}`;
      detailModal.classList.remove("hidden");
    });

    card.querySelector(".delete-btn").addEventListener("click", async () => {
      try {
        await removeTask(task.id);
      } catch (err) {
        console.error("Error deleting task:", err);
      }
    });

    taskGrid.appendChild(card);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Modal close actions
closeModal.addEventListener("click", () => {
  detailModal.classList.add("hidden");
});

detailModal.addEventListener("click", (event) => {
  if (event.target === detailModal) {
    detailModal.classList.add("hidden");
  }
});

// Initial load from backend API (GET)
loadTasks();
