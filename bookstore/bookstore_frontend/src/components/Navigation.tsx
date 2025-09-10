import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { UserDTO } from "../dtos/UserDTO";

const Navigation: React.FC = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [user, setUser] = useState<UserDTO | null>(null);
  const [loadingUser, setLoadingUser] = useState(false);
  const [userError, setUserError] = useState("");

  useEffect(() => {
    if (token) {
      setLoadingUser(true);
      setUserError("");
      axios
  .get(`${import.meta.env.VITE_API_BASE_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setUser(res.data);
          setLoadingUser(false);
          console.log(res.data);
        })
        .catch((err) => {
          setUser(null);
          setLoadingUser(false);
          setUserError("Could not fetch user info");
        });
    } else {
      setUser(null);
    }
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="bg-purple-700 text-white px-6 py-3 flex items-center justify-between shadow-lg">
      <div className="flex items-center gap-6">
        <Link
          to="/"
          className="font-bold text-xl hover:text-fuchsia-200 transition"
        >
          Bookstore
        </Link>
        <Link to="/" className="hover:text-fuchsia-200 transition">
          Books
        </Link>
        {user &&
          Array.isArray(user.authorities) &&
          user.authorities.includes("ROLE_ADMIN") && (
            <>
              <Link to="/admin" className="hover:text-fuchsia-200 transition">
                Admin
              </Link>
              <Link to="/authors" className="hover:text-fuchsia-200 transition">
                Author
              </Link>
            </>
          )}
      </div>
      <div className="flex items-center gap-4">
        {loadingUser && (
          <div className="flex flex-col items-end mr-4">
            <span className="text-xs text-fuchsia-200">Loading user...</span>
          </div>
        )}
        {userError && (
          <div className="flex flex-col items-end mr-4">
            <span className="text-xs text-red-200">{userError}</span>
          </div>
        )}
        {user && (
          <div className="flex flex-col items-end mr-4">
            <span className="text-sm font-semibold">
              {user.username ? user.username : user.email}
            </span>
            {Array.isArray(user.authorities) && user.authorities.length > 0 && (
              <span className="text-xs text-fuchsia-200">
                {user.authorities.join(", ")}
              </span>
            )}
          </div>
        )}
        {!token ? (
          <>
            <Link to="/login" className="hover:text-fuchsia-200 transition">
              Login
            </Link>
            <Link to="/register" className="hover:text-fuchsia-200 transition">
              Register
            </Link>
          </>
        ) : (
          <button
            onClick={handleLogout}
            className="bg-fuchsia-600 hover:bg-fuchsia-700 px-4 py-1 rounded text-white"
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
