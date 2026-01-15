const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth");
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");

router.post("/", authMiddleware(), createTask);
router.get("/:id", authMiddleware(), getTaskById);
router.get("/", authMiddleware(), getTasks);
router.put("/:id", authMiddleware(), updateTask);
router.delete("/:id", authMiddleware(), deleteTask);

module.exports = router;
