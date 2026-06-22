import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email address";
    if (!form.password) errs.password = "Password is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/login", form);
      login(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      if (data.user.role === "admin") navigate("/admin/dashboard");
      else navigate(location.state?.from || "/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-5 py-12">
      <div className="mb-8 flex justify-center">
        <Logo size={48} />
      </div>
      <div className="card p-8">
        <h1 className="font-display text-2xl tracking-wide text-maroon-900">WELCOME BACK</h1>
        <p className="mt-1 text-sm text-maroon-900/60">Log in to continue your training journey.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Email Address</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className={`input-field ${errors.email ? "input-error" : ""}`}
              placeholder="you@example.com"
            />
            {errors.email && <p className="field-error-text">{errors.email}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className={`input-field ${errors.password ? "input-error" : ""}`}
              placeholder="Your password"
            />
            {errors.password && <p className="field-error-text">{errors.password}</p>}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Logging in..." : "Log In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-maroon-900/70">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-maroon-500 hover:underline">
            Create one
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-maroon-900/50">
          Admin?{" "}
          <Link to="/admin/login" className="font-semibold text-maroon-500 hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
