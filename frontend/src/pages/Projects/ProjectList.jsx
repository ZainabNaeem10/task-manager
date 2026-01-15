import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Card from "../../components/UI/Card";
import Avatar from "../../components/UI/Avatar";

const ProjectList = () => {
  const token = localStorage.getItem("token");
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/projects", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProjects(res.data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchProjects();
  }, [token]);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Projects</h2>
        <Link
          to="/projects/create"
          className="button-accent px-4 py-2 rounded"
        >
          Create Project
        </Link>
      </div>

      {projects.length === 0 ? (
        <p className="text-muted">No projects yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((p) => (
            <div key={p._id}>
              <Card
                title={p.title}
                subtitle={p.teamMembers?.length ? `${p.teamMembers.length} members` : 'No members'}
                footer={<div className="flex items-center justify-between w-full"> <div className="flex -space-x-2">
                  {p.teamMembers?.slice(0,4).map(m => <Avatar key={m._id || m} name={m.name || m.email || 'Unknown'} />)}
                  {p.teamMembers?.length > 4 && <div className="px-2 text-sm text-muted">+{p.teamMembers.length - 4}</div>}
                  </div>
                  <Link to={`/projects/${p._id}`} className="text-blue-500">View Details</Link>
                  </div>}
              >
                <p className="text-sm text-muted">{p.description}</p>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectList;
