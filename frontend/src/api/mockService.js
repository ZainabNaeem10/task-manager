const genId = () => Math.random().toString(36).substring(2, 10) + Date.now().toString(36);

const SEED_USERS = [
  { _id: "u1", name: "Zainab Naeem", email: "zainab@demo.com", password: "demo123", role: "admin" },
  { _id: "u2", name: "Ahmed Khan", email: "ahmed@demo.com", password: "demo123", role: "user" },
  { _id: "u3", name: "Sara Ali", email: "sara@demo.com", password: "demo123", role: "user" },
  { _id: "u4", name: "Usman Raza", email: "usman@demo.com", password: "demo123", role: "user" },
];

const SEED_PROJECTS = [
  {
    _id: "p1",
    title: "E-Commerce Platform",
    description: "Building a full-stack e-commerce platform with React, Node.js, and MongoDB. Features include product catalog, cart, checkout, and admin dashboard.",
    teamMembers: ["u1", "u2", "u3"],
    createdBy: "u1",
  },
  {
    _id: "p2",
    title: "Mobile App Backend",
    description: "RESTful API backend for a cross-platform mobile application with authentication, push notifications, and real-time messaging.",
    teamMembers: ["u1", "u4"],
    createdBy: "u1",
  },
  {
    _id: "p3",
    title: "Analytics Dashboard",
    description: "Data visualization dashboard for tracking key business metrics with interactive charts and exportable reports.",
    teamMembers: ["u2", "u3", "u4"],
    createdBy: "u2",
  },
];

const SEED_TASKS = [
  { _id: "t1", title: "Design database schema", description: "Create MongoDB collections for users, products, orders, and reviews with proper indexing.", project: "p1", assignedTo: "u2", createdBy: "u1", status: "Done", dueDate: "2026-12-10" },
  { _id: "t2", title: "Implement JWT authentication", description: "Set up login, register, and token refresh endpoints with bcrypt password hashing.", project: "p1", assignedTo: "u1", createdBy: "u1", status: "Done", dueDate: "2026-12-12" },
  { _id: "t3", title: "Build product listing API", description: "Create CRUD endpoints for products with pagination, filtering by category, and search.", project: "p1", assignedTo: "u3", createdBy: "u1", status: "In Progress", dueDate: "2026-12-20" },
  { _id: "t4", title: "Shopping cart frontend", description: "Implement cart UI with add/remove items, quantity updates, and subtotal calculation.", project: "p1", assignedTo: "u2", createdBy: "u1", status: "Todo", dueDate: "2026-12-25" },
  { _id: "t5", title: "Payment gateway integration", description: "Integrate Stripe for secure payment processing with webhook handling for order status updates.", project: "p1", assignedTo: "u1", createdBy: "u1", status: "Todo", dueDate: "2026-12-30" },
  { _id: "t6", title: "Set up push notifications", description: "Configure Firebase Cloud Messaging for real-time push notifications on Android and iOS.", project: "p2", assignedTo: "u4", createdBy: "u1", status: "In Progress", dueDate: "2026-12-18" },
  { _id: "t7", title: "Build user profile API", description: "Endpoints for viewing and updating user profiles, including avatar upload to cloud storage.", project: "p2", assignedTo: "u1", createdBy: "u1", status: "Done", dueDate: "2026-12-15" },
  { _id: "t8", title: "Create chart components", description: "Build reusable React chart components using Recharts for bar, line, pie, and area charts.", project: "p3", assignedTo: "u3", createdBy: "u2", status: "In Progress", dueDate: "2026-12-22" },
  { _id: "t9", title: "Data export feature", description: "Allow users to export dashboard data as CSV and PDF with customizable date ranges.", project: "p3", assignedTo: "u4", createdBy: "u2", status: "Todo", dueDate: "2026-12-28" },
  { _id: "t10", title: "Admin order management", description: "Build admin panel for viewing, filtering, and updating order statuses with bulk actions.", project: "p1", assignedTo: "u1", createdBy: "u1", status: "Todo", dueDate: "2027-01-05" },
];

function getStore(key, seed) {
  const raw = localStorage.getItem(`mock_${key}`);
  if (raw) return JSON.parse(raw);
  localStorage.setItem(`mock_${key}`, JSON.stringify(seed));
  return seed;
}

function setStore(key, data) {
  localStorage.setItem(`mock_${key}`, JSON.stringify(data));
}

function populateRefs(item, users, projects) {
  const result = { ...item };
  if (item.assignedTo) {
    result.assignedTo = users.find((u) => u._id === item.assignedTo) || { _id: item.assignedTo, name: "Unknown" };
  }
  if (item.createdBy) {
    result.createdBy = users.find((u) => u._id === item.createdBy) || { _id: item.createdBy, name: "Unknown" };
  }
  if (item.project) {
    result.project = projects.find((p) => p._id === item.project) || { _id: item.project, title: "Unknown" };
  }
  return result;
}

function populateProject(project, users) {
  return {
    ...project,
    teamMembers: (project.teamMembers || []).map(
      (id) => users.find((u) => u._id === id) || { _id: id, name: "Unknown", email: "unknown@demo.com" }
    ),
  };
}

export function handleMockRequest(method, rawUrl, data) {
  const users = getStore("users", SEED_USERS);
  const projects = getStore("projects", SEED_PROJECTS);
  const tasks = getStore("tasks", SEED_TASKS);

  const [url, qs] = rawUrl.split("?");
  const queryParams = Object.fromEntries(new URLSearchParams(qs || ""));

  // AUTH
  if (url.includes("/auth/login") && method === "post") {
    const user = users.find((u) => u.email === data.email);
    if (!user || (data.password !== "demo123" && data.password !== user.password)) {
      return { status: 401, data: { message: "Invalid email or password. Try: zainab@demo.com / demo123" } };
    }
    const { password: _, ...safeUser } = user;
    return { status: 200, data: { token: "demo-jwt-token-" + user._id, user: { ...safeUser, id: user._id } } };
  }

  if (url.includes("/auth/register") && method === "post") {
    if (users.find((u) => u.email === data.email)) {
      return { status: 400, data: { message: "User already exists" } };
    }
    const newUser = { _id: genId(), name: data.name, email: data.email, password: data.password, role: "user" };
    users.push(newUser);
    setStore("users", users);
    const { password: _, ...safeUser } = newUser;
    return { status: 201, data: { token: "demo-jwt-token-" + newUser._id, user: { ...safeUser, id: newUser._id } } };
  }

  // USERS
  if (url.match(/\/api\/users\/?$/) && method === "get") {
    return { status: 200, data: users.map(({ password: _, ...u }) => u) };
  }

  // PROJECTS
  if (url.match(/\/api\/projects\/?$/) && method === "get") {
    return { status: 200, data: projects.map((p) => populateProject(p, users)) };
  }

  if (url.match(/\/api\/projects\/([^/]+)$/) && method === "get") {
    const id = url.match(/\/api\/projects\/([^/]+)$/)[1];
    const project = projects.find((p) => p._id === id);
    if (!project) return { status: 404, data: { message: "Project not found" } };
    return { status: 200, data: populateProject(project, users) };
  }

  if (url.match(/\/api\/projects\/?$/) && method === "post") {
    const newProject = { _id: genId(), title: data.title, description: data.description || "", teamMembers: data.teamMembers || [], createdBy: "u1" };
    projects.push(newProject);
    setStore("projects", projects);
    return { status: 201, data: populateProject(newProject, users) };
  }

  if (url.match(/\/api\/projects\/([^/]+)$/) && method === "put") {
    const id = url.match(/\/api\/projects\/([^/]+)$/)[1];
    const idx = projects.findIndex((p) => p._id === id);
    if (idx === -1) return { status: 404, data: { message: "Project not found" } };
    projects[idx] = { ...projects[idx], ...data };
    setStore("projects", projects);
    return { status: 200, data: populateProject(projects[idx], users) };
  }

  if (url.match(/\/api\/projects\/([^/]+)$/) && method === "delete") {
    const id = url.match(/\/api\/projects\/([^/]+)$/)[1];
    const idx = projects.findIndex((p) => p._id === id);
    if (idx === -1) return { status: 404, data: { message: "Project not found" } };
    projects.splice(idx, 1);
    setStore("projects", projects);
    return { status: 200, data: { message: "Project deleted" } };
  }

  // TASKS
  if (url.match(/\/api\/tasks\/?$/) && method === "get") {
    let filtered = [...tasks];

    if (queryParams.status) filtered = filtered.filter((t) => t.status === queryParams.status);
    if (queryParams.project) filtered = filtered.filter((t) => t.project === queryParams.project);
    if (queryParams.assignedTo) filtered = filtered.filter((t) => t.assignedTo === queryParams.assignedTo);
    if (queryParams.search) {
      const s = queryParams.search.toLowerCase();
      filtered = filtered.filter((t) => t.title.toLowerCase().includes(s) || (t.description || "").toLowerCase().includes(s));
    }

    const page = parseInt(queryParams.page || "1");
    const limit = parseInt(queryParams.limit || "6");
    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);

    return {
      status: 200,
      data: {
        tasks: paginated.map((t) => populateRefs(t, users, projects)),
        totalPages: Math.ceil(total / limit) || 1,
        totalTasks: total,
      },
    };
  }

  if (url.match(/\/api\/tasks\/([^/]+)$/) && method === "get") {
    const id = url.match(/\/api\/tasks\/([^/]+)$/)[1];
    const task = tasks.find((t) => t._id === id);
    if (!task) return { status: 404, data: { message: "Task not found" } };
    return { status: 200, data: populateRefs(task, users, projects) };
  }

  if (url.match(/\/api\/tasks\/?$/) && method === "post") {
    const newTask = { _id: genId(), title: data.title, description: data.description || "", project: data.project, assignedTo: data.assignedTo || null, createdBy: "u1", status: data.status || "Todo", dueDate: data.dueDate || null };
    tasks.push(newTask);
    setStore("tasks", tasks);
    return { status: 201, data: populateRefs(newTask, users, projects) };
  }

  if (url.match(/\/api\/tasks\/([^/]+)$/) && method === "put") {
    const id = url.match(/\/api\/tasks\/([^/]+)$/)[1];
    const idx = tasks.findIndex((t) => t._id === id);
    if (idx === -1) return { status: 404, data: { message: "Task not found" } };
    tasks[idx] = { ...tasks[idx], ...data };
    setStore("tasks", tasks);
    return { status: 200, data: populateRefs(tasks[idx], users, projects) };
  }

  if (url.match(/\/api\/tasks\/([^/]+)$/) && method === "delete") {
    const id = url.match(/\/api\/tasks\/([^/]+)$/)[1];
    const idx = tasks.findIndex((t) => t._id === id);
    if (idx === -1) return { status: 404, data: { message: "Task not found" } };
    tasks.splice(idx, 1);
    setStore("tasks", tasks);
    return { status: 200, data: { message: "Task deleted" } };
  }

  return { status: 404, data: { message: "Endpoint not found" } };
}
