import { Link } from "react-router-dom";

const Sidebar = () => {
  return (
    <div className="w-64 min-h-screen bg-gray-900 text-white p-4">
      <h2 className="text-xl font-bold mb-6">Task Manager</h2>

      <nav className="space-y-3">
        <Link to="/" className="block hover:text-gray-300">Dashboard</Link>
        <Link to="/projects" className="block hover:text-gray-300">Projects</Link>
        <Link to="/tasks" className="block hover:text-gray-300">Tasks</Link>
        <Link to="/profile" className="block hover:text-gray-300">Profile</Link>
      </nav>
    </div>
  );
};

export default Sidebar;
