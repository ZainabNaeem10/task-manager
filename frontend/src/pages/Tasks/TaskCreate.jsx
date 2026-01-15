import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const TaskCreate = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const token = user?.token || localStorage.getItem("token");

  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    project: "",
    assignedTo: "",
    status: "Todo",
    dueDate: ""
  });

  useEffect(() => {
    if (!token) return;

    const fetchAll = async () => {
      try {
        const [projectsRes, usersRes] = await Promise.all([
          axios.get("http://localhost:5000/api/projects", {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get("http://localhost:5000/api/users", {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        setProjects(projectsRes.data.projects || projectsRes.data || []);
        setUsers(usersRes.data || usersRes.data || []);
      } catch (error) {
        console.error(error);
      }
    };

    fetchAll();
  }, [token]);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:5000/api/tasks",
        form,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      alert("Task created successfully");
      navigate("/tasks");
    } catch (err) {
      alert(err.response?.data?.message || "Error creating task");
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Create Task</h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Title */}
        <input
          name="title"
          placeholder="Title"
          className="border p-2 w-full"
          value={form.title}
          onChange={handleChange}
          required
        />

        {/* Description */}
        <textarea
          name="description"
          placeholder="Description"
          className="border p-2 w-full"
          value={form.description}
          onChange={handleChange}
        />

        {/* Project */}
        <select
          name="project"
          className="border p-2 w-full"
          value={form.project}
          onChange={handleChange}
          required
        >
          <option value="">Select Project</option>
          {projects.map(p => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>

        {/* Assigned To */}
        <select
          name="assignedTo"
          className="border p-2 w-full"
          value={form.assignedTo}
          onChange={handleChange}
        >
          <option value="">Unassigned</option>
          {users.map(u => (
            <option key={u._id} value={u._id}>
              {u.name || u.email}
            </option>
          ))}
        </select>

        {/* Status */}
        <select
          name="status"
          className="border p-2 w-full"
          value={form.status}
          onChange={handleChange}
        >
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="Done">Done</option>
        </select>

        {/* Due Date */}
        <input
          type="date"
          name="dueDate"
          className="border p-2 w-full"
          value={form.dueDate}
          onChange={handleChange}
        />

        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Create Task
        </button>
      </form>
    </div>
  );
};

export default TaskCreate;
