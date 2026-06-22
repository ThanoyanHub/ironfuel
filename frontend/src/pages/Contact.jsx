import React, { useState } from "react";
import { FiMapPin, FiMail, FiPhone } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../api/axios";

const initialForm = { name: "", email: "", message: "" };

const Contact = () => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Enter a valid email address";
    if (!form.message.trim()) errs.message = "Message is required";
    else if (form.message.trim().length < 10) errs.message = "Message must be at least 10 characters";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const { data } = await api.post("/contact", form);
      toast.success(data.message);
      setForm(initialForm);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send message");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-14 lg:px-8">
      <h1 className="font-display text-3xl tracking-wide text-maroon-900">GET IN TOUCH</h1>
      <p className="mt-2 max-w-xl text-maroon-900/70">
        Questions about a product, an order, or partnership opportunities? Send us a message and the team will reply soon.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-5">
        <div className="card space-y-5 p-6 lg:col-span-2">
          <div className="flex items-start gap-3">
            <FiMapPin className="mt-1 text-maroon-500" />
            <div>
              <p className="font-semibold text-maroon-900">Store Location</p>
              <p className="text-sm text-maroon-900/60">Kilinochchi, Sri Lanka</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FiMail className="mt-1 text-maroon-500" />
            <div>
              <p className="font-semibold text-maroon-900">Email</p>
              <p className="text-sm text-maroon-900/60">connectwithironfuel@gmail.com</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FiPhone className="mt-1 text-maroon-500" />
            <div>
              <p className="font-semibold text-maroon-900">Phone</p>
              <p className="text-sm text-maroon-900/60">+94 77 123 4567</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="card space-y-4 p-6 lg:col-span-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Full Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={`input-field ${errors.name ? "input-error" : ""}`}
            />
            {errors.name && <p className="field-error-text">{errors.name}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={`input-field ${errors.email ? "input-error" : ""}`}
            />
            {errors.email && <p className="field-error-text">{errors.email}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Message</label>
            <textarea
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className={`input-field ${errors.message ? "input-error" : ""}`}
            />
            {errors.message && <p className="field-error-text">{errors.message}</p>}
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Contact;
