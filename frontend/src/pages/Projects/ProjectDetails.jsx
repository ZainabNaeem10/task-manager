import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Avatar from "../../components/UI/Avatar";

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [project, setProject] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [editTeamMembers, setEditTeamMembers] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [projRes, usersRes] = await Promise.all([
          axios.get(`http://localhost:5000/api/projects/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
          axios.get(`http://localhost:5000/api/users`, { headers: { Authorization: `Bearer ${token}` } })
        ]);
        setProject(projRes.data);
        setAllUsers(usersRes.data || []);
      } catch (err) {
        console.error(err);
      }
    };

    load();
  }, [id, token]);

  const deleteProject = async () => {
    try {
      await axios.delete(`http://localhost:5000/api/projects/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert("Project deleted");
      navigate("/projects");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "You are not allowed to delete");
    }
  };

  // ---------- EDIT HELPERS ----------
  const startEdit = () => {
    setFormTitle(project.title || "");
    setFormDescription(project.description || "");
    setEditTeamMembers((project.teamMembers || []).map(m => (m._id || m)));
    setSearch("");
    setEditMode(true);
  };

  const cancelEdit = () => {
    setEditMode(false);
    setSearch("");
  };

  // process tokens like create page
  const processTokens = (input) => {
    const tokens = input
      .split(",")
      .map(t => t.trim())
      .filter(Boolean);

    const addedIds = [];
    const unmatched = [];

    for (const token of tokens) {
      const matched = allUsers.find(
        (u) => u.email?.toLowerCase() === token.toLowerCase() || u.name?.toLowerCase() === token.toLowerCase()
      );

      if (matched) {
        if (!editTeamMembers.includes(matched._id) && !addedIds.includes(matched._id)) addedIds.push(matched._id);
        continue;
      }

      if (token.includes("@")) {
        const fuzzy = allUsers.find((u) => u.email?.toLowerCase().includes(token.toLowerCase()));
        if (fuzzy) {
          if (!editTeamMembers.includes(fuzzy._id) && !addedIds.includes(fuzzy._id)) addedIds.push(fuzzy._id);
          continue;
        }
      }

      unmatched.push(token);
    }

    return { addedIds, unmatched };
  };

  const handleAddMember = (userId) => {
    if (!editTeamMembers.includes(userId)) setEditTeamMembers(prev => [...prev, userId]);
    setSearch("");
  };

  const handleRemoveMember = (userId) => {
    setEditTeamMembers(prev => prev.filter(id => id !== userId));
  };

  const handleEditSave = async () => {
    let members = [...editTeamMembers];
    const trimmed = search.trim();
    if (trimmed !== "") {
      const { addedIds, unmatched } = processTokens(trimmed);
      if (unmatched.length) return alert(`No user found for: ${unmatched.join(', ')}`);
      members = [...members, ...addedIds.filter(id => !members.includes(id))];
    }

    try {
      const res = await axios.put(
        `http://localhost:5000/api/projects/${id}`,
        { title: formTitle, description: formDescription, teamMembers: members },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setProject(res.data);
      setEditMode(false);
      alert("Project updated");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error updating project");
    }
  };

  if (!project) return <p>Loading...</p>;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {!editMode ? (
        <>
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-xl font-bold mb-2">{project.title}</h2>
              <p>{project.description}</p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={startEdit}
                className="bg-blue-600 text-white px-3 py-1 rounded"
              >
                Edit
              </button>

              <button
                onClick={deleteProject}
                className="bg-red-600 text-white px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>

          <h3 className="mt-4 font-semibold">Team Members</h3>
          <div className="flex flex-col gap-3 mt-2">
            {(project.teamMembers || []).map((m) => (
              <div key={m._id || m} className="flex items-center gap-3">
                <Avatar name={m.name || m.email || 'Unknown'} />
                <div>
                  <div className="font-medium">{m.name || m.email}</div>
                  <div className="text-sm text-muted">{m.email}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div>
          <h3 className="text-lg font-semibold mb-2">Edit Project</h3>

          <div className="space-y-2">
            <input
              className="border p-2 w-full"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
            />

            <textarea
              className="border p-2 w-full"
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
            />

            {/* Team member input */}
            <div className="border p-2 w-full relative">
              <input
                className="w-full outline-none"
                placeholder="Add team members by email... (comma separated or press Enter)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    if (!search) return;
                    const { addedIds, unmatched } = processTokens(search);
                    if (unmatched.length) {
                      alert(`No user found for: ${unmatched.join(', ')}`);
                    }
                    if (addedIds.length) setEditTeamMembers(prev => [...prev, ...addedIds.filter(id => !prev.includes(id))]);
                    setSearch('');
                  }
                }}
                onPaste={(e) => {
                  const paste = (e.clipboardData || window.clipboardData).getData('text');
                  if (paste.includes(',')) {
                    e.preventDefault();
                    const { addedIds, unmatched } = processTokens(paste);
                    if (unmatched.length) alert(`No user found for: ${unmatched.join(', ')}`);
                    if (addedIds.length) setEditTeamMembers(prev => [...prev, ...addedIds.filter(id => !prev.includes(id))]);
                    setSearch('');
                  }
                }}
              />

              {search && (
                <div className="border mt-1 max-h-32 overflow-y-auto absolute bg-white w-full z-10">
                  {allUsers
                    .filter(
                      (user) =>
                        (user.email?.toLowerCase().includes(search.toLowerCase()) ||
                          user.name?.toLowerCase().includes(search.toLowerCase())) &&
                        !editTeamMembers.includes(user._id)
                    )
                    .map((user) => (
                      <div
                        key={user._id}
                        className="p-1 hover:bg-gray-200 cursor-pointer"
                        onClick={() => handleAddMember(user._id)}
                      >
                        {user.email} ({user.name})
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mt-1">
              {editTeamMembers.map((userId) => {
                const user = allUsers.find((u) => u._id === userId);
                return (
                  <div
                    key={userId}
                    className="bg-blue-200 text-blue-800 px-2 py-1 rounded flex items-center gap-1"
                  >
                    {user?.email || "Unknown"}
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(userId)}
                      className="text-red-500 font-bold hover:text-red-700"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex gap-2">
              <button onClick={handleEditSave} className="bg-green-600 text-white px-3 py-1 rounded">Save</button>
              <button onClick={cancelEdit} className="bg-gray-300 px-3 py-1 rounded">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetails;
