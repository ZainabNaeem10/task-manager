import { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../../context/AuthContext";
import Card from "../../components/UI/Card";

const TaskList = () => {
  const { user } = useContext(AuthContext);

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);

  // Filters
  const [projectFilter, setProjectFilter] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  const isAdmin = user?.role === "admin";

  // ---------- FETCH TASKS ----------
  useEffect(() => {
    console.log("TaskList useEffect triggered");
  console.log("Current user:", user);
  console.log("User token exists?", !!user?.token);
    if (!user?.token) {
    console.log("No token → fetch skipped");
      return;
    }
    const fetchTasks = async () => {
      console.log("Starting fetchTasks...");
      try {
        const params = {
          page,
          limit: 2,//.............limit per page
          ...(statusFilter && { status: statusFilter }),
          ...(projectFilter && { project: projectFilter }),
          ...(userFilter && { assignedTo: userFilter }),
          ...(search && { search }),
        };

        
        const tasksRes = await axios.get("http://localhost:5000/api/tasks", {
          headers: { Authorization: `Bearer ${user.token}` },
          params,
        });
console.log("Fetch successful, data:", tasksRes.data);

        setTasks(tasksRes.data.tasks || []);
        setTotalPages(tasksRes.data.totalPages || 1);
        setTotalTasks(tasksRes.data.totalTasks || 0);

      } catch (error) {
        console.log("Fetch FAILED:", error.message);
      console.log("Error details:", error.response?.data || error);
      }
    };

    const fetchFiltersData = async () => {
      try {
        const [projectsRes, usersRes] = await Promise.all([
          axios.get("http://localhost:5000/api/projects", {
            headers: { Authorization: `Bearer ${user.token}` },
          }),
          axios.get("http://localhost:5000/api/users", {
            headers: { Authorization: `Bearer ${user.token}` },
          }),
        ]);

        setProjects(projectsRes.data?.projects || projectsRes.data || []);
        setUsers(usersRes.data?.users || usersRes.data || []);
      } catch (error) {
        console.error("Error fetching projects/users:", error);
      }
    };

    fetchTasks();
    fetchFiltersData();

  }, [user, page, statusFilter, projectFilter, userFilter, search]);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Tasks</h2>

        <div className="flex items-center gap-4">
          {isAdmin && (
            <div className="text-sm text-gray-600">
              {user.name} (Admin) — seeing all tasks
            </div>
          )}

          <Link
            to="/tasks/create"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition"
          >
            + New Task
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <input
          className="border rounded px-3 py-2"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1); // reset to page 1 on search
          }}
        />

        <select
          value={projectFilter}
          onChange={(e) => {
            setProjectFilter(e.target.value);
            setPage(1);
          }}
          className="border rounded px-3 py-2"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>

        <select
          value={userFilter}
          onChange={(e) => {
            setUserFilter(e.target.value);
            setPage(1);
          }}
          className="border rounded px-3 py-2"
        >
          <option value="">All Assignees</option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>
              {u.name || u.email}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="border rounded px-3 py-2"
        >
          <option value="">All Statuses</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="Done">Done</option>
        </select>
      </div>

      {/* Tasks Grid */}
      {tasks.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          No tasks found matching your filters.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => {
            const statusStyles = {
              Todo: "bg-yellow-100 text-yellow-800",
              "In Progress": "bg-blue-100 text-blue-800",
              Done: "bg-green-100 text-green-800",
            };

            return (
              <Card key={task._id} className="hover:shadow-md transition-shadow">
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-1">{task.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">
                    {task.project?.title || "No project"}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusStyles[task.status] || "bg-gray-100 text-gray-800"}`}
                    >
                      {task.status}
                    </span>
                    <span className="text-sm text-gray-600">
                      {task.assignedTo?.name || "Unassigned"}
                    </span>
                  </div>

                  <div className="text-sm text-gray-500 mb-4">
                    Due:{" "}
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : "No due date"}
                  </div>

                  <Link
                    to={`/tasks/${task._id}`}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View Details →
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-4 py-2 border rounded disabled:opacity-50"
          >
            Previous
          </button>

          <span className="text-sm">
            Page {page} of {totalPages} ({totalTasks} tasks)
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-4 py-2 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskList;