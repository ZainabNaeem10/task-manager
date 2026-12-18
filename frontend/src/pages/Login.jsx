import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/axios";
import { useNavigate, Link } from "react-router-dom";

// Import Header and Footer
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";

const Login = () => {
  const { setUser } = useContext(AuthContext);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;

    try {
      const res = await api.post("/auth/login", { email, password });
      const { token, user } = res.data;

      localStorage.setItem("token", token);
      setUser({ ...user, token });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Imported Pink Header */}
      <Header />

      {/* Centered Login Form */}
      <main className="page-center">
        <div className="w-full max-w-md bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-10 border border-pink-200">
          <h2 className="text-4xl font-bold text-center text-pink-700 mb-6">
            Welcome Back
          </h2>

          <div className="bg-pink-50 border border-pink-200 rounded-xl p-4 mb-6 text-sm">
            <p className="font-semibold text-pink-700 mb-1">Demo Credentials</p>
            <p className="text-gray-600">Email: <span className="font-mono text-pink-600">zainab@demo.com</span></p>
            <p className="text-gray-600">Password: <span className="font-mono text-pink-600">demo123</span></p>
          </div>

          {error && (
            <p className="text-red-600 text-center mb-6 font-medium bg-red-50 py-3 rounded-xl">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-7">
            <input
              name="email"
              placeholder="Email"
              type="email"
              required
              className="w-full px-6 py-4 rounded-2xl border border-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-400 transition text-gray-700 placeholder-gray-400"
            />
            <input
              name="password"
              placeholder="Password"
              type="password"
              required
              className="w-full px-6 py-4 rounded-2xl border border-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-400 transition text-gray-700 placeholder-gray-400"
            />
            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-pink-400 to-fuchsia-500 text-white rounded-2xl font-semibold hover:brightness-105 transition shadow-lg"
            >
              Login
            </button>
          </form>

          <p className="mt-10 text-center text-gray-600 text-sm">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-pink-600 font-semibold hover:text-pink-800 underline underline-offset-4"
            >
              Register now ♡
            </Link>
          </p>
        </div>
      </main>

      {/* Imported Pink Footer */}
      <Footer />
    </div>
  );
};

export default Login;