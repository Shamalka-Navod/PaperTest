
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiEdit3,
  FiSave,
  FiX,
  FiPackage,
  FiShoppingCart,
  FiLogOut,
  FiCheckCircle,
  FiLoader,
  FiAlertCircle,
  FiShield,
  FiRefreshCw,
} from "react-icons/fi";

import Navbar from "../../components/customer/Navbar";
import Footer from "../../components/customer/Footer";

import useAuth from "../../hooks/useAuth";
import useCart from "../../hooks/useCart";

import api from "../../services/api";

function Profile() {
  const navigate = useNavigate();

  const { user, updateUser, logout } = useAuth();
  const { cartCount } = useCart();

  // =====================================================
  // STATES
  // =====================================================

  const [profile, setProfile] = useState(user || null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  const [editing, setEditing] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // =====================================================
  // LOAD PROFILE FROM DATABASE
  // =====================================================

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      const token = localStorage.getItem("peperTasteToken");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const response = await api.get("/users/profile");
        if (!active) return;

        if (!response.data.success) {
          throw new Error("Unable to load profile.");
        }

        const data = response.data.user;

        const profileData = {
          id: data.id,
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          username: data.username || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          city: data.city || "",
          postalCode: data.postalCode || "",
          profileImage: data.profileImage || null,
          role: data.role || user?.role || "customer",
        };

        setProfile(profileData);

        setFormData({
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          username: profileData.username,
          email: profileData.email,
          phone: profileData.phone,
          address: profileData.address,
          city: profileData.city,
          postalCode: profileData.postalCode,
        });

      } catch (err) {
        console.error("Profile Fetch Error:", err);

        if (!active) return;

        if (err.response?.status === 401) {
          logout();
          navigate("/login", { replace: true });
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load your profile. Please try again."
        );

      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [user?.id, user?.role, navigate, logout]);

  // =====================================================
  // HANDLE INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
    setError("");
  };

  // =====================================================
  // EDIT PROFILE
  // =====================================================

  const handleEdit = () => {
    if (!profile) return;

    setFormData({
      firstName: profile.firstName || "",
      lastName: profile.lastName || "",
      username: profile.username || "",
      email: profile.email || "",
      phone: profile.phone || "",
      address: profile.address || "",
      city: profile.city || "",
      postalCode: profile.postalCode || "",
    });

    setEditing(true);
    setSaved(false);
    setError("");
  };

  // =====================================================
  // CANCEL EDIT
  // =====================================================

  const handleCancel = () => {
    setFormData({
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      username: profile?.username || "",
      email: profile?.email || "",
      phone: profile?.phone || "",
      address: profile?.address || "",
      city: profile?.city || "",
      postalCode: profile?.postalCode || "",
    });

    setEditing(false);
    setSaved(false);
    setError("");
  };

  // =====================================================
  // SAVE PROFILE TO DATABASE
  // =====================================================

  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSaved(false);

    if (formData.firstName.trim().length < 2) {
      setError("Please enter a valid first name.");
      return;
    }

    if (formData.lastName.trim().length < 2) {
      setError("Please enter a valid last name.");
      return;
    }

    if (!/^0\d{9}$/.test(formData.phone.trim())) {
      setError("Phone number must contain 10 digits and start with 0.");
      return;
    }

    if (!formData.address.trim()) {
      setError("Please enter your delivery address.");
      return;
    }

    if (!formData.city.trim()) {
      setError("Please enter your city.");
      return;
    }

    if (!formData.postalCode.trim()) {
      setError("Please enter your postal code.");
      return;
    }

    const token = localStorage.getItem("peperTasteToken");

    if (!token) {
      setError("Your session has expired. Please sign in again.");
      logout();
      navigate("/login");
      return;
    }

    const updatedData = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      city: formData.city.trim(),
      postalCode: formData.postalCode.trim(),
    };

    try {
      setSaving(true);

      const response = await api.put(
  "/users/profile",
  updatedData
);

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Profile update failed."
        );
      }

      const updatedProfile = {
        ...profile,
        ...updatedData,
        ...(response.data.user || {}),
      };

      // Update local profile state
      setProfile(updatedProfile);

      // Update Auth Context
      updateUser(updatedProfile);

      // Update form
      setFormData({
        firstName: updatedProfile.firstName,
        lastName: updatedProfile.lastName,
        username: updatedProfile.username,
        email: updatedProfile.email,
        phone: updatedProfile.phone,
        address: updatedProfile.address,
        city: updatedProfile.city,
        postalCode: updatedProfile.postalCode,
      });

      setEditing(false);
      setSaved(true);

    } catch (err) {
      console.error("Profile Update Error:", err);

      if (err.response?.status === 401) {
        logout();
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        err.message ||
        "Profile update failed. Please try again."
      );

    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // =====================================================
  // REFRESH PROFILE
  // =====================================================

  const handleRefresh = async () => {
    const token = localStorage.getItem("peperTasteToken");

    if (!token) {
      logout();
      navigate("/login");
      return;
    }

    try {
      setProfileLoading(true);
      setError("");
      setSaved(false);

      const response = await api.get("/users/profile");

      const data = response.data.user;

      const updatedProfile = {
        id: data.id,
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        username: data.username || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        city: data.city || "",
        postalCode: data.postalCode || "",
        profileImage: data.profileImage || null,
        role: data.role || profile?.role || "customer",
      };

      setProfile(updatedProfile);

      setFormData({
        firstName: updatedProfile.firstName,
        lastName: updatedProfile.lastName,
        username: updatedProfile.username,
        email: updatedProfile.email,
        phone: updatedProfile.phone,
        address: updatedProfile.address,
        city: updatedProfile.city,
        postalCode: updatedProfile.postalCode,
      });

      updateUser(updatedProfile);

    } catch (err) {
      console.error("Profile Refresh Error:", err);

      if (err.response?.status === 401) {
        logout();
        navigate("/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to refresh profile."
      );

    } finally {
      setProfileLoading(false);
    }
  };

  // =====================================================
  // INPUT STYLE
  // =====================================================

  const inputClass = (enabled = editing) =>
    `w-full h-13 rounded-xl px-4 text-sm outline-none transition ${
      enabled
        ? "bg-[#101010] border border-[#444] text-white focus:border-[#D4A63A]"
        : "bg-[#101010]/60 border border-[#292929] text-gray-400 cursor-not-allowed"
    }`;

  // =====================================================
  // USER INITIAL
  // =====================================================

  const userInitial =
    profile?.firstName?.charAt(0)?.toUpperCase() || "U";

  // =====================================================
  // LOADING SCREEN
  // =====================================================

  if (profileLoading && !profile) {
    return (
      <>
        <Navbar />

        <main className="min-h-[70vh] bg-[#0b0b0b] text-white flex items-center justify-center">
          <div className="text-center">
            <FiLoader
              size={38}
              className="text-[#D4A63A] animate-spin mx-auto"
            />

            <p className="text-gray-400 mt-5 text-sm">
              Loading your profile...
            </p>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  // =====================================================
  // MAIN PROFILE UI
  // =====================================================

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#0b0b0b] text-white relative overflow-hidden">

        {/* BACKGROUND GLOW */}

        <div className="fixed top-0 left-0 w-96 h-96 bg-[#D4A63A]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="fixed bottom-0 right-0 w-96 h-96 bg-[#D4A63A]/5 rounded-full blur-3xl pointer-events-none" />

        {/* PAGE HEADER */}

        <section className="relative z-10 border-b border-[#292929]">
          <div className="max-w-[1100px] mx-auto px-5 py-12 sm:py-16">

            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-[#D4A63A] uppercase tracking-[4px] text-xs font-semibold mb-4">
                My Account
              </p>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black">
                My <span className="text-[#D4A63A]">Profile</span>
              </h1>

              <p className="text-gray-500 mt-3 text-sm sm:text-base">
                Manage your personal information and delivery details.
              </p>
            </motion.div>

          </div>
        </section>

        {/* PROFILE CONTENT */}

        <section className="relative z-10 py-10 sm:py-14">
          <div className="max-w-[1100px] mx-auto px-5">

            <div className="grid lg:grid-cols-[320px_1fr] gap-7 lg:gap-10">

              {/* LEFT PROFILE CARD */}

              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="bg-[#171717] border border-[#292929] rounded-[28px] p-6 h-fit"
              >

                {/* AVATAR */}

                <div className="flex justify-center mb-5">
                  <div className="w-28 h-28 rounded-full bg-[#D4A63A] border-4 border-[#D4A63A]/20 flex items-center justify-center text-black text-4xl font-black shadow-lg shadow-[#D4A63A]/10">
                    {userInitial}
                  </div>
                </div>

                {/* USER DETAILS */}

                <div className="text-center">
                  <h2 className="text-xl font-bold">
                    {profile?.firstName} {profile?.lastName}
                  </h2>

                  <p className="text-gray-500 text-sm mt-1 break-all">
                    {profile?.email}
                  </p>

                  <p className="text-[#D4A63A] text-xs mt-2">
                    @{profile?.username}
                  </p>
                </div>

                <div className="h-px bg-[#292929] my-6" />

                {/* ACCOUNT STATUS */}

                <div className="bg-[#101010] rounded-xl p-4 mb-5">
                  <div className="flex items-center gap-3">

                    <div className="w-9 h-9 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <FiShield className="text-green-400" size={18} />
                    </div>

                    <div>
                      <p className="text-white text-sm font-semibold">
                        Customer Account
                      </p>

                      <p className="text-gray-500 text-xs mt-1">
                        Account information
                      </p>
                    </div>

                  </div>
                </div>

                {/* NAVIGATION */}

                <div className="space-y-2">

                  <Link
                    to="/profile"
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#D4A63A]/10 text-[#D4A63A] text-sm font-medium"
                  >
                    <FiUser size={18} />
                    Profile
                  </Link>

                  <Link
                    to="/orders"
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:bg-[#D4A63A]/10 hover:text-[#D4A63A] text-sm transition"
                  >
                    <FiPackage size={18} />
                    My Orders
                  </Link>

                  <Link
                    to="/cart"
                    className="flex items-center justify-between px-4 py-3 rounded-xl text-gray-400 hover:bg-[#D4A63A]/10 hover:text-[#D4A63A] text-sm transition"
                  >
                    <span className="flex items-center gap-3">
                      <FiShoppingCart size={18} />
                      Shopping Cart
                    </span>

                    {cartCount > 0 && (
                      <span className="min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Link>

                </div>

                {/* LOGOUT */}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full mt-5 pt-5 border-t border-[#292929] flex items-center justify-center gap-2 text-red-400 hover:text-red-300 text-sm font-medium transition"
                >
                  <FiLogOut size={17} />
                  Logout
                </button>

              </motion.div>

              {/* RIGHT PROFILE DETAILS */}

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >

                <div className="bg-[#171717] border border-[#292929] rounded-[28px] p-6 sm:p-8">

                  {/* HEADER */}

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">

                    <div>
                      <p className="text-[#D4A63A] uppercase tracking-[3px] text-[10px] font-semibold mb-2">
                        Personal Details
                      </p>

                      <h2 className="text-2xl sm:text-3xl font-black">
                        Account <span className="text-[#D4A63A]">Information</span>
                      </h2>
                    </div>

                    {!editing && (
                      <button
                        type="button"
                        onClick={handleEdit}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#D4A63A]/50 text-[#D4A63A] hover:bg-[#D4A63A] hover:text-black transition text-sm font-semibold"
                      >
                        <FiEdit3 size={16} />
                        Edit Profile
                      </button>
                    )}

                  </div>

                  {/* SUCCESS MESSAGE */}

                  {saved && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-6 bg-green-500/10 border border-green-500/20 text-green-400 rounded-xl px-4 py-3 text-sm flex items-center gap-3"
                    >
                      <FiCheckCircle size={18} />
                      Profile updated successfully.
                    </motion.div>
                  )}

                  {/* ERROR MESSAGE */}

                  {error && (
                    <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 text-sm flex items-center gap-3">
                      <FiAlertCircle size={18} />
                      {error}
                    </div>
                  )}

                  {/* PROFILE FORM */}

                  <form onSubmit={handleSave} className="space-y-6">

                    {/* FIRST NAME AND LAST NAME */}

                    <div className="grid sm:grid-cols-2 gap-5">

                      <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">
                          First Name
                        </label>

                        <div className="relative">
                          <FiUser
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600"
                          />

                          <input
                            type="text"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleChange}
                            disabled={!editing || saving}
                            required
                            className={`${inputClass()} pl-11 pr-4`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">
                          Last Name
                        </label>

                        <div className="relative">
                          <FiUser
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600"
                          />

                          <input
                            type="text"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleChange}
                            disabled={!editing || saving}
                            required
                            className={`${inputClass()} pl-11 pr-4`}
                          />
                        </div>
                      </div>

                    </div>

                    {/* USERNAME AND EMAIL */}

                    <div className="grid sm:grid-cols-2 gap-5">

                      <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">
                          Username
                        </label>

                        <div className="relative">
                          <FiUser
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600"
                          />

                          <input
                            type="text"
                            value={formData.username}
                            disabled
                            className={`${inputClass(false)} pl-11 pr-4`}
                          />
                        </div>

                        <p className="text-gray-600 text-[11px] mt-2">
                          Username cannot be changed here.
                        </p>
                      </div>

                      <div>
                        <label className="block text-gray-400 text-sm font-medium mb-2">
                          Email Address
                        </label>

                        <div className="relative">
                          <FiMail
                            size={18}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600"
                          />

                          <input
                            type="email"
                            value={formData.email}
                            disabled
                            className={`${inputClass(false)} pl-11 pr-4`}
                          />
                        </div>

                        <p className="text-gray-600 text-[11px] mt-2">
                          Email cannot be changed here.
                        </p>
                      </div>

                    </div>

                    {/* PHONE */}

                    <div>
                      <label className="block text-gray-400 text-sm font-medium mb-2">
                        Phone Number
                      </label>

                      <div className="relative">
                        <FiPhone
                          size={18}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600"
                        />

                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          disabled={!editing || saving}
                          placeholder="0771234567"
                          maxLength={10}
                          inputMode="numeric"
                          required
                          className={`${inputClass()} pl-11 pr-4`}
                        />
                      </div>

                      <p className="text-gray-600 text-[11px] mt-2">
                        Enter a 10-digit Sri Lankan mobile number.
                      </p>
                    </div>

                    {/* DELIVERY ADDRESS */}

                    <div className="pt-5 border-t border-[#292929]">

                      <div className="mb-5">
                        <p className="text-[#D4A63A] uppercase tracking-[3px] text-[10px] font-semibold mb-2">
                          Delivery
                        </p>

                        <h3 className="text-xl font-bold">
                          Delivery Address
                        </h3>
                      </div>

                      {/* ADDRESS */}

                      <div className="mb-5">
                        <label className="block text-gray-400 text-sm font-medium mb-2">
                          Address
                        </label>

                        <div className="relative">
                          <FiMapPin
                            size={18}
                            className="absolute left-4 top-4 text-gray-600"
                          />

                          <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            disabled={!editing || saving}
                            rows={3}
                            placeholder="Enter your delivery address"
                            required
                            className={`w-full rounded-xl pl-11 pr-4 py-3 text-sm outline-none resize-none transition ${
                              editing
                                ? "bg-[#101010] border border-[#444] text-white focus:border-[#D4A63A]"
                                : "bg-[#101010]/60 border border-[#292929] text-gray-400 cursor-not-allowed"
                            }`}
                          />
                        </div>
                      </div>

                      {/* CITY AND POSTAL CODE */}

                      <div className="grid sm:grid-cols-2 gap-5">

                        <div>
                          <label className="block text-gray-400 text-sm font-medium mb-2">
                            City
                          </label>

                          <input
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            disabled={!editing || saving}
                            placeholder="Enter city"
                            required
                            className={inputClass()}
                          />
                        </div>

                        <div>
                          <label className="block text-gray-400 text-sm font-medium mb-2">
                            Postal Code
                          </label>

                          <input
                            type="text"
                            name="postalCode"
                            value={formData.postalCode}
                            onChange={handleChange}
                            disabled={!editing || saving}
                            placeholder="Enter postal code"
                            required
                            className={inputClass()}
                          />
                        </div>

                      </div>

                    </div>

                    {/* SAVE AND CANCEL */}

                    {editing && (
                      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-5 border-t border-[#292929]">

                        <button
                          type="button"
                          onClick={handleCancel}
                          disabled={saving}
                          className="h-12 px-6 rounded-xl border border-[#333] text-gray-400 hover:text-white hover:border-[#555] disabled:opacity-50 flex items-center justify-center gap-2 text-sm font-semibold transition"
                        >
                          <FiX size={17} />
                          Cancel
                        </button>

                        <button
                          type="submit"
                          disabled={saving}
                          className="h-12 px-7 rounded-xl bg-[#D4A63A] hover:bg-[#c49326] disabled:opacity-60 disabled:cursor-not-allowed text-black flex items-center justify-center gap-2 text-sm font-bold transition"
                        >
                          {saving ? (
                            <>
                              <FiLoader className="animate-spin" size={17} />
                              Saving...
                            </>
                          ) : (
                            <>
                              <FiSave size={17} />
                              Save Changes
                            </>
                          )}
                        </button>

                      </div>
                    )}

                  </form>

                  {/* REFRESH */}

                  {!editing && (
                    <div className="pt-5 mt-5 border-t border-[#292929] flex justify-between items-center">

                      <p className="text-gray-600 text-xs">
                        Your information is securely stored.
                      </p>

                      <button
                        type="button"
                        onClick={handleRefresh}
                        disabled={profileLoading}
                        className="flex items-center gap-2 text-gray-500 hover:text-[#D4A63A] text-xs transition disabled:opacity-50"
                      >
                        <FiRefreshCw
                          size={14}
                          className={profileLoading ? "animate-spin" : ""}
                        />
                        Refresh
                      </button>

                    </div>
                  )}

                </div>

              </motion.div>

            </div>

          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}

export default Profile;
