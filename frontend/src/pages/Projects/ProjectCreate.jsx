import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ProjectCreate = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [teamMembers, setTeamMembers] = useState([]); // array of user IDs
  const [allUsers, setAllUsers] = useState([]); // users for autocomplete
  const [search, setSearch] = useState(""); // input search

  // Fetch all users for autocomplete
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("Fetched users:", res.data);
        setAllUsers(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchUsers();
  }, [token]);

  // Helper: process comma-separated tokens; returns { addedIds, unmatched }
  const processTokens = (input) => {
    const tokens = input
      .split(",")
      .map(t => t.trim())
      .filter(Boolean);

    const addedIds = [];
    const unmatched = [];

    for (const token of tokens) {
      // Exact match by email or name
      const matched = allUsers.find(
        (u) => u.email?.toLowerCase() === token.toLowerCase() || u.name?.toLowerCase() === token.toLowerCase()
      );

      if (matched) {
        if (!teamMembers.includes(matched._id) && !addedIds.includes(matched._id)) addedIds.push(matched._id);
        continue;
      }

      // If looks like email, try fuzzy substring match
      if (token.includes("@")) {
        const fuzzy = allUsers.find((u) => u.email?.toLowerCase().includes(token.toLowerCase()));
        if (fuzzy) {
          if (!teamMembers.includes(fuzzy._id) && !addedIds.includes(fuzzy._id)) addedIds.push(fuzzy._id);
          continue;
        }
      }

      unmatched.push(token);
    }

    return { addedIds, unmatched };
  };

  // Add single member (by ID)
  const handleAddMember = (userId) => {
    if (!teamMembers.includes(userId)) {
      setTeamMembers([...teamMembers, userId]);
    }
    setSearch("");
  };

  // Remove member
  const handleRemoveMember = (userId) => {
    setTeamMembers(teamMembers.filter((id) => id !== userId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // If user typed email(s) but didn't select from suggestions, attempt to resolve them
    let members = [...teamMembers];
    const trimmed = search.trim();
    if (trimmed !== "") {
      const { addedIds, unmatched } = processTokens(trimmed);
      if (unmatched.length) return alert(`No user found for: ${unmatched.join(', ')}`);
      members = [...members, ...addedIds.filter(id => !members.includes(id))];
    }

    console.log("Submitting project:", { title, description, members });

    if (!title.trim()) return alert("Project title is required");
    if (members.length === 0) return alert("Add at least one team member");

    try {
      const res = await axios.post(
        "http://localhost:5000/api/projects",
        { title, description, teamMembers: members },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("Project created:", res.data);
      alert("Project created!");
      navigate("/projects");
    } catch (err) {
      console.error("Error creating project:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Error creating project");
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Create Project</h2>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Project Title */}
        <input
          className="border p-2 w-full"
          placeholder="Project title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        {/* Project Description */}
        <textarea
          className="border p-2 w-full"
          placeholder="Project description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Team Members Input */}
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
                if (addedIds.length) setTeamMembers(prev => [...prev, ...addedIds.filter(id => !prev.includes(id))]);
                setSearch('');
              }
            }}
            onPaste={(e) => {
              // handle pasted comma-separated emails
              const paste = (e.clipboardData || window.clipboardData).getData('text');
              if (paste.includes(',')) {
                e.preventDefault();
                const { addedIds, unmatched } = processTokens(paste);
                if (unmatched.length) alert(`No user found for: ${unmatched.join(', ')}`);
                if (addedIds.length) setTeamMembers(prev => [...prev, ...addedIds.filter(id => !prev.includes(id))]);
                setSearch('');
              }
            }}
          />

          {/* Autocomplete Dropdown */}
          {search && (
            <div className="border mt-1 max-h-32 overflow-y-auto absolute bg-white w-full z-10">
              {allUsers
                .filter(
                  (user) =>
                    (user.email?.toLowerCase().includes(search.toLowerCase()) ||
                      user.name?.toLowerCase().includes(search.toLowerCase())) &&
                    !teamMembers.includes(user._id)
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

        {/* Selected Team Members */}
        <div className="flex flex-wrap gap-2 mt-1">
          {teamMembers.map((userId) => {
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

        {/* Submit */}
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded mt-2"
        >
          Create
        </button>
      </form>
    </div>
  );
};

export default ProjectCreate;
