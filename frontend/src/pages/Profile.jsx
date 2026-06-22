import React, { useState, useRef } from "react";
import { FiCamera } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const placeholderAvatar =
  "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Crect width='120' height='120' fill='%23FFC6A8'/%3E%3Ctext x='50%25' y='55%25' font-size='40' fill='%23741A2F' text-anchor='middle' dominant-baseline='middle'%3E👤%3C/text%3E%3C/svg%3E";

const allowedImageTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const Profile = () => {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [profileForm, setProfileForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(user?.profileImage?.url || "");
  const [imageError, setImageError] = useState("");


  const districts = [
    "Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo", "Galle", "Gampaha",
    "Hambantota", "Jaffna", "Kalutara", "Kandy", "Kegalle", "Kilinochchi", "Kurunegala",
    "Mannar", "Matale", "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya", "Polonnaruwa",
    "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya",
  ];

  const [addressForm, setAddressForm] = useState({
    street: user?.address?.street || "",
    city: user?.address?.city || "",
    district: user?.address?.district || "",
    postalCode: user?.address?.postalCode || "",
  });
  const [addressErrors, setAddressErrors] = useState({});
  const [savingAddress, setSavingAddress] = useState(false);

  const validateAddress = () => {
    const errs = {};
    if (!addressForm.street.trim()) errs.street = "Street address is required";
    if (!addressForm.city.trim()) errs.city = "City is required";
    if (!addressForm.district) errs.district = "Please select a district";
    if (!/^[0-9]{5}$/.test(addressForm.postalCode)) errs.postalCode = "Postal code must be exactly 5 digits";
    setAddressErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    if (!validateAddress()) return;

    setSavingAddress(true);
    try {
      const { data } = await api.put("/auth/address", addressForm);
      updateUser(data.user);
      toast.success("Delivery address saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save address");
    } finally {
      setSavingAddress(false);
    }
  };



  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
  const [pwErrors, setPwErrors] = useState({});
  const [savingPw, setSavingPw] = useState(false);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!allowedImageTypes.includes(file.type)) {
      setImageError("Only JPG, PNG or WEBP images are allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image must be smaller than 5MB");
      return;
    }
    setImageError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const validateProfile = () => {
    const errs = {};
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) errs.name = "Name must be at least 2 characters";
    if (!/^[0-9]{10}$/.test(profileForm.phone)) errs.phone = "Phone number must be exactly 10 digits";
    setProfileErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!validateProfile()) return;
    if (imageError) return;

    setSavingProfile(true);
    try {
      const formData = new FormData();
      formData.append("name", profileForm.name);
      formData.append("phone", profileForm.phone);
      if (imageFile) formData.append("profileImage", imageFile);

      const { data } = await api.put("/auth/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      updateUser(data.user);
      setImageFile(null);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const validatePassword = () => {
    const errs = {};
    if (!pwForm.currentPassword) errs.currentPassword = "Current password is required";
    if (!pwForm.newPassword || pwForm.newPassword.length < 6) errs.newPassword = "New password must be at least 6 characters";
    if (pwForm.newPassword !== pwForm.confirmNewPassword) errs.confirmNewPassword = "Passwords do not match";
    setPwErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword()) return;

    setSavingPw(true);
    try {
      await api.put("/auth/change-password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success("Password changed successfully");
      setPwForm({ currentPassword: "", newPassword: "", confirmNewPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not change password");
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 lg:px-8">
      <h1 className="font-display text-3xl tracking-wide text-maroon-900">MY PROFILE</h1>

      <div className="card mt-8 p-8">
        <h2 className="font-display text-lg tracking-wide text-maroon-900">PROFILE DETAILS</h2>

        <form onSubmit={handleProfileSubmit} noValidate className="mt-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <img
                src={imagePreview || placeholderAvatar}
                alt="Profile"
                className="h-20 w-20 rounded-full border-2 border-peach-200 object-cover"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current.click()}
                className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-maroon-500 text-peach-50"
                aria-label="Change profile picture"
              >
                <FiCamera size={13} />
              </button>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleImageSelect} />
            </div>
            <div>
              <p className="text-sm font-semibold text-maroon-900">{user?.name}</p>
              <p className="text-xs text-maroon-900/60">{user?.email}</p>
              {imageError && <p className="field-error-text">{imageError}</p>}
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-maroon-900">Full Name</label>
              <input
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className={`input-field ${profileErrors.name ? "input-error" : ""}`}
              />
              {profileErrors.name && <p className="field-error-text">{profileErrors.name}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-maroon-900">Phone Number</label>
              <input
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                maxLength={10}
                className={`input-field ${profileErrors.phone ? "input-error" : ""}`}
              />
              {profileErrors.phone && <p className="field-error-text">{profileErrors.phone}</p>}
            </div>
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary mt-6">
            {savingProfile ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      <div className="card mt-6 p-8">
        <h2 className="font-display text-lg tracking-wide text-maroon-900">DELIVERY ADDRESS</h2>
        <p className="mt-1 text-xs text-maroon-900/60">Needed so the admin knows where to deliver your accepted requests.</p>

        <form onSubmit={handleAddressSubmit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Street Address</label>
            <input
              value={addressForm.street}
              onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
              placeholder="House No, Street, Area"
              className={`input-field ${addressErrors.street ? "input-error" : ""}`}
            />
            {addressErrors.street && <p className="field-error-text">{addressErrors.street}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">City</label>
            <input
              value={addressForm.city}
              onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
              className={`input-field ${addressErrors.city ? "input-error" : ""}`}
            />
            {addressErrors.city && <p className="field-error-text">{addressErrors.city}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">District</label>
            <select
              value={addressForm.district}
              onChange={(e) => setAddressForm({ ...addressForm, district: e.target.value })}
              className={`input-field ${addressErrors.district ? "input-error" : ""}`}
            >
              <option value="">Select district</option>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            {addressErrors.district && <p className="field-error-text">{addressErrors.district}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Postal Code</label>
            <input
              value={addressForm.postalCode}
              onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
              maxLength={5}
              placeholder="44000"
              className={`input-field ${addressErrors.postalCode ? "input-error" : ""}`}
            />
            {addressErrors.postalCode && <p className="field-error-text">{addressErrors.postalCode}</p>}
          </div>

          <button type="submit" disabled={savingAddress} className="btn-primary sm:col-span-2">
            {savingAddress ? "Saving..." : "Save Address"}
          </button>
        </form>
      </div>


      <div className="card mt-6 p-8">
        <h2 className="font-display text-lg tracking-wide text-maroon-900">CHANGE PASSWORD</h2>
        <form onSubmit={handlePasswordSubmit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Current Password</label>
            <input
              type="password"
              value={pwForm.currentPassword}
              onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              className={`input-field ${pwErrors.currentPassword ? "input-error" : ""}`}
            />
            {pwErrors.currentPassword && <p className="field-error-text">{pwErrors.currentPassword}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">New Password</label>
            <input
              type="password"
              value={pwForm.newPassword}
              onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              className={`input-field ${pwErrors.newPassword ? "input-error" : ""}`}
            />
            {pwErrors.newPassword && <p className="field-error-text">{pwErrors.newPassword}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Confirm New Password</label>
            <input
              type="password"
              value={pwForm.confirmNewPassword}
              onChange={(e) => setPwForm({ ...pwForm, confirmNewPassword: e.target.value })}
              className={`input-field ${pwErrors.confirmNewPassword ? "input-error" : ""}`}
            />
            {pwErrors.confirmNewPassword && <p className="field-error-text">{pwErrors.confirmNewPassword}</p>}
          </div>
          <button type="submit" disabled={savingPw} className="btn-secondary sm:col-span-2">
            {savingPw ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
