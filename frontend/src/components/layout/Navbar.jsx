import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="border-b bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between">
          <div className="text-xl font-bold ">
            <a href="/">COOK</a>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <a href="/">Home</a>

            {!isAuthenticated && (
              <>
                <a href="/login">Login</a>
                <a href="/register">Register</a>
              </>
            )}

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                Logout
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-xl"
          >
            ☰
          </button>
        </div>

        {isOpen && (
          <div className="md:hidden pb-4 flex flex-col gap-3">
            <a href="/">Home</a>

            {!isAuthenticated && (
              <>
                <a href="/login">Login</a>
                <a href="/register">Register</a>
              </>
            )}

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setIsOpen(false);
                  navigate("/login");
                }}
                className="text-left "
              >
                Logout
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
