import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";

const TaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [task, setTask] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "",
    project: "",
    assignedTo: "",
    dueDate: "",
  });
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [permissionLevel, setPermissionLevel] = useState(null); // 'full' | 'status-only' | 'delete-only' | 'none'

  const token = user?.token || localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      setError("You must be logged in to view this task");
      setLoading(false);
      return;
    }

    const fetchAll = async () => {
      try {
        setLoading(true);
        setError(null);

        const [taskRes, projectsRes, usersRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/tasks/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:5000/api/projects", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:5000/api/users", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const fetchedTask = taskRes.data;

        setTask(fetchedTask);
        setProjects(projectsRes.data.projects || projectsRes.data || []);
        setUsers(usersRes.data || []);

        setFormData({
          title: fetchedTask.title,
          description: fetchedTask.description || "",
          status: fetchedTask.status,
          project: fetchedTask.project?._id || "",
          assignedTo: fetchedTask.assignedTo?._id || "",
          dueDate: fetchedTask.dueDate
            ? new Date(fetchedTask.dueDate).toISOString().split("T")[0]
            : "",
        });

        // NEW PERMISSION LOGIC
        const isCreator = fetchedTask.createdBy?._id.toString() === user.id;
        const isAssignee = fetchedTask.assignedTo?._id.toString() === user.id;
        const isProjectOwner = fetchedTask.project?.createdBy.toString() === user.id;
        const isAdmin = user.role === "admin";

        if (isCreator) {
          setPermissionLevel("full");
        } else if (isAssignee) {
          setPermissionLevel("status-only");
        } else if (isAdmin || isProjectOwner) {
          setPermissionLevel("delete-only");
        } else {
          setPermissionLevel("none");
        }

      } catch (err) {
        console.error("Error fetching task:", err);
        setError(
          err.response?.data?.message ||
            "Failed to load task. It may not exist or you don't have permission."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [id, token, user.id, user.role]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async () => {
    if (!token) {
      alert("Please login again");
      return;
    }

    if (!["full", "status-only"].includes(permissionLevel)) {
      alert("You do not have permission to update this task");
      return;
    }

    try {
      const updates = {};
      if (permissionLevel === "full") {
        updates.title = formData.title;
        updates.description = formData.description;
        updates.project = formData.project;
        updates.assignedTo = formData.assignedTo;
        updates.dueDate = formData.dueDate;
      }
      // Status can be updated by both full and status-only
      updates.status = formData.status;

      await axios.put(
        `http://localhost:5000/api/tasks/${id}`,
        updates,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh task data after update
      const res = await axios.get(`http://localhost:5000/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updatedTask = res.data;
      setTask(updatedTask);
      setFormData({
        title: updatedTask.title,
        description: updatedTask.description || "",
        status: updatedTask.status,
        project: updatedTask.project?._id || "",
        assignedTo: updatedTask.assignedTo?._id || "",
        dueDate: updatedTask.dueDate
          ? new Date(updatedTask.dueDate).toISOString().split("T")[0]
          : "",
      });
      alert("Task updated successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update task");
    }
  };

  const handleDelete = async () => {
    if (!["full", "delete-only"].includes(permissionLevel)) {
      alert("You do not have permission to delete this task");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("Task deleted successfully");
      navigate("/tasks");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete task");
    }
  };

  if (loading) return <div className="p-6 text-center">Loading task...</div>;

  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        <h2 className="text-xl font-bold mb-4">Error</h2>
        <p>{error}</p>
        <button
          onClick={() => navigate("/tasks")}
          className="mt-4 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
        >
          Back to Tasks
        </button>
      </div>
    );
  }

  if (!task) return <div className="p-6 text-center">Task not found</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">{task.title}</h2>
        <button
          onClick={() => navigate("/tasks")}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition"
        >
          Back to List
        </button>
      </div>

      <div className="space-y-4 mb-8">
        {task.description && (
          <p className="text-gray-700">{task.description}</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <strong className="block text-gray-600">Status:</strong>
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
              task.status === "Todo" ? "bg-yellow-100 text-yellow-800" :
              task.status === "In Progress" ? "bg-blue-100 text-blue-800" :
              "bg-green-100 text-green-800"
            }`}>
              {task.status}
            </span>
          </div>

          <div>
            <strong className="block text-gray-600">Project:</strong>
            <span>{task.project?.title || "—"}</span>
          </div>

          <div>
            <strong className="block text-gray-600">Assigned To:</strong>
            <span>{task.assignedTo?.name || "Unassigned"}</span>
          </div>
        </div>

        {task.dueDate && (
          <p>
            <strong>Due Date:</strong>{" "}
            {new Date(task.dueDate).toLocaleDateString()}
          </p>
        )}
      </div>

      {/* Update Form */}
      <div className="mb-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Edit Task</h3>

        {permissionLevel === "none" ? (
          <p className="text-red-600">You do not have permission to update this task.</p>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); handleUpdate(); }} className="space-y-4">
            {permissionLevel === "full" && (
              <>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="border p-2 w-full"
                  placeholder="Title"
                />
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="border p-2 w-full"
                  placeholder="Description"
                />

                <select
                  name="project"
                  value={formData.project}
                  onChange={handleChange}
                  className="border p-2 w-full"
                >
                  <option value="">Select Project</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>{p.title}</option>
                  ))}
                </select>

                <select
                  name="assignedTo"
                  value={formData.assignedTo}
                  onChange={handleChange}
                  className="border p-2 w-full"
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>{u.name || u.email}</option>
                  ))}
                </select>

                <input
                  type="date"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleChange}
                  className="border p-2 w-full"
                />
              </>
            )}

            {(permissionLevel === "full" || permissionLevel === "status-only") && (
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="border p-2 w-full"
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            )}

            {["full", "status-only"].includes(permissionLevel) && (
              <button
                type="submit"
                className="ml-2 bg-blue-500 text-white px-3 py-2 rounded"
              >
                Update
              </button>
            )}
          </form>
        )}
      </div>

      {/* Delete Button */}
      {["full", "delete-only"].includes(permissionLevel) && (
        <button
          onClick={handleDelete}
          className="mt-4 bg-red-500 text-white px-3 py-2 rounded"
        >
          Delete Task
        </button>
      )}
    </div>
  );
};

export default TaskDetails;
