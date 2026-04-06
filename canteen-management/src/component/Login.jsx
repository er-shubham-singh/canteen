import React, { useState, useContext } from "react";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { api } from "../config/api";
import UserContext from "../context/userContext";

const inputBase =
  "w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 text-sm outline-none transition-all duration-200 focus:bg-white focus:border-red-400 focus:ring-2 focus:ring-red-100";

const labelBase =
  "block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1.5";

function Login() {
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "",
  });

  const [loading, setLoading] = useState(false);

  const handleData = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const res = await api.post("/login", formData);

      const { user, accessToken } = res.data.data;

      toast.success(res.data.message);

      localStorage.setItem("token", accessToken);
      localStorage.setItem("user", JSON.stringify(user));

      setUser(user);

      setTimeout(() => {
        if (user.role === "CANTEEN") navigate("/canteen");
        else if (user.role === "ADMIN") navigate("/admin");
        else if (user.role === "USER") navigate("/user");
      }, 1500);

    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">

        {/* Brand */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-200">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>

          <span className="text-xl font-black text-gray-800 tracking-tight">
            User<span className="text-red-600">Pro</span>
          </span>
        </div>

        {/* Header */}
        <h2 className="text-center text-2xl font-bold text-gray-800 mb-6">
          Login to your account
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Email */}
          <div>
            <label className={labelBase}>Email</label>
            <input
              className={inputBase}
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleData}
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className={labelBase}>Password</label>
            <input
              type="password"
              className={inputBase}
              name="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleData}
              required
            />
          </div>

          {/* Role */}
          <div>
            <label className={labelBase}>Role</label>
            <select
              className={inputBase}
              name="role"
              value={formData.role}
              onChange={handleData}
              required
            >
              <option value="">Select Role</option>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
              <option value="CANTEEN">Canteen</option>
            </select>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 bg-red-600 hover:bg-red-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-red-200 flex items-center justify-center gap-2 text-sm tracking-wide"
          >
            {loading ? "Logging in..." : "Sign In →"}
          </button>

        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400">new here?</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Register */}
        <button
          onClick={() => navigate("/")}
          className="w-full py-3 rounded-xl border-2 border-gray-200 hover:border-red-300 hover:text-red-600 text-gray-600 font-bold text-sm transition-all duration-200"
        >
          Create Account
        </button>

      </div>

      <ToastContainer position="top-right" />
    </div>
  );
}

export default Login;