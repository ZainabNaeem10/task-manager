import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/axios";
import { useNavigate, Link } from "react-router-dom";

import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";

const Register = () => {
  const { setUser } = useContext(AuthContext);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = e.target.name.value;
    const email = e.target.email.value;
    const password = e.target.password.value;
    const role = e.target.role?.value || "user";

    try {
      const res = await api.post("/auth/register", { name, email, password, role });
      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-pink-200 via-pink-300 to-fuchsia-200">
      {/* Pink Header */}
      <Header />

      {/* Centered Registration Form */}
      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-10 border border-pink-200/60">
          <h2 className="text-4xl md:text-5xl font-extrabold text-center text-pink-700 mb-10">
            Join Taskie ♡
          </h2>

          {error && (
            <p className="text-red-600 bg-red-50 py-3 px-6 rounded-2xl text-center mb-8 font-medium">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-7">
            <input
              name="name"
              placeholder="Full Name"
              required
              className="w-full px-6 py-4 rounded-2xl border border-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-400 transition text-gray-700 placeholder-pink-400/60 bg-white/80"
            />

            <input
              name="email"
              placeholder="Email"
              type="email"
              required
              className="w-full px-6 py-4 rounded-2xl border border-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-400 transition text-gray-700 placeholder-pink-400/60 bg-white/80"
            />

            <input
              name="password"
              placeholder="Password"
              type="password"
              required
              className="w-full px-6 py-4 rounded-2xl border border-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-400 transition text-gray-700 placeholder-pink-400/60 bg-white/80"
            />

            <select
              name="role"
              className="w-full px-6 py-4 rounded-2xl border border-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-400 transition text-gray-700 bg-white/80"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>

            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-pink-400 to-fuchsia-500 text-white rounded-2xl font-bold text-lg hover:brightness-110 hover:scale-[1.02] transition-all duration-300 shadow-lg"
            >
              Create Account ♡
            </button>
          </form>

          <p className="mt-10 text-center text-gray-600 text-base">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-pink-600 font-bold hover:text-pink-800 underline underline-offset-4 transition-colors"
            >
              Login here
            </Link>
          </p>
        </div>
      </main>

      {/* Pink Footer */}
      <Footer />
    </div>
  );
};

export default Register;