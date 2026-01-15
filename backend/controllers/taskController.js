const Task = require("../models/Task");
const Project = require("../models/Project");

// CREATE TASK 
exports.createTask = async (req, res) => {
  try {
    const { title, description, status, assignedTo, project, dueDate } = req.body;

    // Required fields check
    if (!title || !project) {
      return res.status(400).json({ message: "Title and project are required" });
    }

    // Verify project exists
    const projectExists = await Project.findById(project);
    if (!projectExists) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Create task
    const task = await Task.create({
      title,
      description,
      status: status || "Todo",
      assignedTo,
      project,
      dueDate,
      createdBy: req.user.id,
    });

    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// GET SINGLE TASK
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role")
      .populate("project", "title createdBy");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// GET ALL TASKS (with filters & pagination)
exports.getTasks = async (req, res) => {
  try {
    const { status, project, assignedTo, search, page = 1, limit = 2 } = req.query;

    let query = {};

    // ACCESS CONTROL 
    if (req.user.role !== "admin") {
      // Non-admins can only see tasks they created OR are assigned to
      query.$or = [
        { createdBy: req.user.id },
        { assignedTo: req.user.id }
      ];
    }
    // Admin sees ALL tasks

    // FILTERING
    if (status) query.status = status;
    if (project) query.project = project;
    if (assignedTo) query.assignedTo = assignedTo;

    // SEARCH
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    // PAGINATION
    const skip = (page - 1) * limit;

    const tasks = await Task.find(query)
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role")
      .populate("project", "title")
      .skip(skip)
      .limit(Number(limit));

    const total = await Task.countDocuments(query);

    res.json({
      tasks,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      totalTasks: total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// UPDATE TASK
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate("project");

    if (!task) return res.status(404).json({ message: "Task not found" });

    // Role checks
    const isCreator = task.createdBy.toString() === req.user.id;
    const isAssignee = task.assignedTo?.toString() === req.user.id;
    const isProjectOwner = task.project?.createdBy?.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    // No permission at all
    if (!isCreator && !isAssignee && !isProjectOwner && !isAdmin) {
      return res.status(403).json({ message: "Not allowed to update this task" });
    }

    // Build allowed updates
    let allowedUpdates = [];

    if (isAdmin || isCreator || isProjectOwner) {
      allowedUpdates = ["title", "description", "status", "assignedTo", "dueDate"];
    } else if (isAssignee) {
      allowedUpdates = ["status"];
    }

    // Apply updates
    const updates = {};
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate("assignedTo", "name email role")
      .populate("project", "title createdBy");

    res.json(updatedTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// DELETE TASK
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate({
      path: "project",
      select: "title createdBy",
    });

    if (!task) return res.status(404).json({ message: "Task not found" });

    const isCreator = task.createdBy?.toString() === req.user.id;
    const isProjectOwner = task.project?.createdBy?.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isCreator && !isProjectOwner && !isAdmin) {
      return res.status(403).json({ message: "Not allowed to delete this task" });
    }

    await task.deleteOne();

    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};