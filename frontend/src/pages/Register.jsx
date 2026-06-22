import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";

const initialForm = { name: "", email: "", password: "", confirmPassword: "", phone: "" };

const Register = () => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  // --- Frontend validation ---
  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    else if (form.name.trim().length < 2) errs.name = "Name must be at least 2 characters";

    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email address";

    if (!form.password) errs.password = "Password is required";
    else if (form.password.length < 6) errs.password = "Password must be at least 6 characters";

    if (!form.confirmPassword) errs.confirmPassword = "Please confirm your password";
    else if (form.password !== form.confirmPassword) errs.confirmPassword = "Passwords do not match";

    if (!form.phone.trim()) errs.phone = "Phone number is required";
    else if (!/^[0-9]{10}$/.test(form.phone)) errs.phone = "Phone number must be exactly 10 digits";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
      });
      login(data.token, data.user);
      toast.success("Account created! Welcome to IronFuel.");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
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
        <h1 className="font-display text-2xl tracking-wide text-maroon-900">CREATE ACCOUNT</h1>
        <p className="mt-1 text-sm text-maroon-900/60">Join IronFuel and start fueling your training.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Full Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`input-field ${errors.name ? "input-error" : ""}`}
              placeholder="Ronnie Coleman"
            />
            {errors.name && <p className="field-error-text">{errors.name}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Email Address</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className={`input-field ${errors.email ? "input-error" : ""}`}
              placeholder="ironfuel@gmail.com"
            />
            {errors.email && <p className="field-error-text">{errors.email}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Phone Number</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className={`input-field ${errors.phone ? "input-error" : ""}`}
              placeholder="0771234567"
              maxLength={10}
            />
            {errors.phone && <p className="field-error-text">{errors.phone}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className={`input-field ${errors.password ? "input-error" : ""}`}
              placeholder="At least 6 characters"
            />
            {errors.password && <p className="field-error-text">{errors.password}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Confirm Password</label>
            <input
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              className={`input-field ${errors.confirmPassword ? "input-error" : ""}`}
              placeholder="Re-enter password"
            />
            {errors.confirmPassword && <p className="field-error-text">{errors.confirmPassword}</p>}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-maroon-900/70">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-maroon-500 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
