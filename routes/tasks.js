const express = require("express");
const router = express.Router();

let tasks = [
  {
    id: 1,
    title: "Build Responsive UI Layout",
    category: "Development",
    priority: "High",
    completed: true
  },
  {
    id: 2,
    title: "Prepare Internship Progress Notes",
    category: "Academics",
    priority: "Medium",
    completed: false
  },
  {
    id: 3,
    title: "Refine Card Shadows & Spacing",
    category: "Design",
    priority: "Low",
    completed: false
  }
];

let nextId = 4;

router.get("/", (req, res) => {
  res.status(200).json(tasks);
});

router.post("/", (req, res) => {
  const { title, category, priority } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ error: "Task title is required." });
  }

  const newTask = {
    id: nextId++,
    title: title.trim(),
    category: category || "Development",
    priority: priority || "Medium",
    completed: false
  };

  tasks.push(newTask);
  res.status(201).json(newTask);
});

router.put("/:id", (req, res) => {
  const taskId = Number(req.params.id);
  const task = tasks.find((item) => item.id === taskId);

  if (!task) {
    return res.status(404).json({ error: "Task not found." });
  }

  const { title, category, priority, completed } = req.body;

  if (title !== undefined) {
    if (!String(title).trim()) {
      return res.status(400).json({ error: "Task title cannot be empty." });
    }
    task.title = String(title).trim();
  }
  if (category !== undefined) task.category = category;
  if (priority !== undefined) task.priority = priority;
  if (completed !== undefined) task.completed = Boolean(completed);

  res.status(200).json(task);
});

router.delete("/:id", (req, res) => {
  const taskId = Number(req.params.id);
  const index = tasks.findIndex((item) => item.id === taskId);

  if (index === -1) {
    return res.status(404).json({ error: "Task not found." });
  }

  const [deletedTask] = tasks.splice(index, 1);
  res.status(200).json({ message: "Task deleted.", task: deletedTask });
});

module.exports = router;
