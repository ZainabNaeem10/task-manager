import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const Header = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <header
      className="text-white shadow-lg px-6 py-4 sticky top-0 z-30"
      style={{
        background: "linear-gradient(135deg, #ff9ff3 0%, #ff6bcb 100%)",
      }}
    >
      <div className="container mx-auto flex items-center justify-between relative">
        <Link
          to="/"
          className="text-3xl font-bold tracking-wide hover:scale-105 transition-transform z-10"
        >
          Taskie ♡
        </Link>

        
        <nav className="hidden md:flex items-center gap-12 absolute left-1/2 -translate-x-1/2">
          <Link
            to="/projects"
            className="text-lg font-medium hover:text-white/90 transition-colors hover:underline underline-offset-4"
          >
            Projects
          </Link>
          <Link
            to="/tasks"
            className="text-lg font-medium hover:text-white/90 transition-colors hover:underline underline-offset-4"
          >
            Tasks
          </Link>
        </nav>

        <div className="flex items-center gap-6 z-10">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col items-end">
                <span className="font-medium">{user.name}</span>
                <button
                  onClick={logout}
                  className="text-sm hover:text-white/90 transition-colors mt-0.5"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-white text-pink-600 hover:bg-pink-50 px-6 py-2.5 rounded-full font-medium transition-colors shadow-sm"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;