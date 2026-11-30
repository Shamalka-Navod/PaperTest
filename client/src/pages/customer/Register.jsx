import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiCheck,
} from "react-icons/fi";

import useAuth from "../../hooks/useAuth";
import logo from "../../assets/images/logo/logo.png";

function Register() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  // =====================================================
  // HANDLE INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // =====================================================
  // HANDLE REGISTER
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    // =================================================
    // FIRST NAME
    // =================================================

    if (formData.firstName.trim().length < 2) {
      setError(
        "Please enter a valid first name."
      );
      return;
    }

    // =================================================
    // LAST NAME
    // =================================================

    if (formData.lastName.trim().length < 2) {
      setError(
        "Please enter a valid last name."
      );
      return;
    }

    // =================================================
    // USERNAME
    // =================================================

    if (
      !/^[a-zA-Z0-9_]{3,30}$/.test(
        formData.username.trim()
      )
    ) {
      setError(
        "Username must be 3-30 characters and contain only letters, numbers or underscore."
      );
      return;
    }

    // =================================================
    // EMAIL
    // =================================================

    if (!formData.email.trim()) {
      setError(
        "Please enter your email address."
      );
      return;
    }

    // =================================================
    // PHONE
    // =================================================

    if (!/^0\d{9}$/.test(formData.phone)) {
      setError(
        "Phone number must contain exactly 10 digits and start with 0."
      );
      return;
    }

    // =================================================
    // PASSWORD
    // =================================================

    if (formData.password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (!/[A-Za-z]/.test(formData.password)) {
      setError(
        "Password must contain at least one letter."
      );
      return;
    }

    if (!/\d/.test(formData.password)) {
      setError(
        "Password must contain at least one number."
      );
      return;
    }

    // =================================================
    // CONFIRM PASSWORD
    // =================================================

    if (
      formData.password !==
      formData.confirmPassword
    ) {
      setError(
        "Passwords do not match."
      );
      return;
    }

    // =================================================
    // REGISTER WITH BACKEND
    // =================================================

    const result = await register({
      firstName:
        formData.firstName.trim(),

      lastName:
        formData.lastName.trim(),

      username:
        formData.username.trim(),

      email:
        formData.email.trim(),

      phone:
        formData.phone.trim(),

      password:
        formData.password,
    });

    // =================================================
    // REGISTER ERROR
    // =================================================

    if (!result.success) {
      setError(result.message);
      return;
    }

    // =================================================
    // SUCCESS
    // =================================================

    navigate("/home");
  };

  // =====================================================
  // PASSWORD RULES
  // =====================================================

  const passwordLength =
    formData.password.length >= 8;

  const passwordLetter =
    /[A-Za-z]/.test(
      formData.password
    );

  const passwordNumber =
    /\d/.test(
      formData.password
    );

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center px-4 py-10">

      <motion.div
        initial={{
          opacity: 0,
          y: 35,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.6,
        }}
        className="w-full max-w-xl"
      >

        {/* =================================================
            LOGO
        ================================================= */}

        <div className="flex justify-center mb-5">

          <Link to="/">

            <img
              src={logo}
              alt="Peper Taste"
              className="w-40 sm:w-48 md:w-52 h-auto object-contain"
            />

          </Link>

        </div>


        {/* =================================================
            HEADER
        ================================================= */}

        <div className="text-center mb-8">

          <h1 className="text-3xl sm:text-4xl font-black leading-tight">

            Create Your{" "}

            <span className="text-[#D4A63A]">
              Account
            </span>

          </h1>

          <p className="text-gray-500 text-sm sm:text-base mt-3">

            Create an account to shop
            authentic Sri Lankan flavours.

          </p>

        </div>


        {/* =================================================
            CARD
        ================================================= */}

        <div className="bg-[#151515] border border-[#292929] rounded-3xl p-5 sm:p-7 md:p-9 shadow-2xl">

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* =================================================
                FIRST + LAST NAME
            ================================================= */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              {/* FIRST NAME */}

              <div>

                <label className="block text-sm text-gray-300 font-medium mb-2">
                  First Name
                </label>

                <div className="relative">

                  <FiUser
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="First name"
                    autoComplete="given-name"
                    required
                    className="w-full h-14 bg-[#101010] border border-[#303030] rounded-xl text-white placeholder-gray-600 outline-none pl-11 pr-4 focus:border-[#D4A63A] focus:ring-1 focus:ring-[#D4A63A]/30"
                  />

                </div>

              </div>


              {/* LAST NAME */}

              <div>

                <label className="block text-sm text-gray-300 font-medium mb-2">
                  Last Name
                </label>

                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Last name"
                  autoComplete="family-name"
                  required
                  className="w-full h-14 bg-[#101010] border border-[#303030] rounded-xl text-white placeholder-gray-600 outline-none px-4 focus:border-[#D4A63A] focus:ring-1 focus:ring-[#D4A63A]/30"
                />

              </div>

            </div>


            {/* =================================================
                USERNAME
            ================================================= */}

            <div>

              <label className="block text-sm text-gray-300 font-medium mb-2">
                Username
              </label>

              <div className="relative">

                <FiUser
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Choose a username"
                  autoComplete="username"
                  required
                  maxLength={30}
                  className="w-full h-14 bg-[#101010] border border-[#303030] rounded-xl text-white placeholder-gray-600 outline-none pl-11 pr-4 focus:border-[#D4A63A] focus:ring-1 focus:ring-[#D4A63A]/30"
                />

              </div>

              <p className="text-gray-600 text-xs mt-2">
                3–30 characters. Letters, numbers and underscore only.
              </p>

            </div>


            {/* =================================================
                EMAIL
            ================================================= */}

            <div>

              <label className="block text-sm text-gray-300 font-medium mb-2">
                Email Address
              </label>

              <div className="relative">

                <FiMail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full h-14 bg-[#101010] border border-[#303030] rounded-xl text-white placeholder-gray-600 outline-none pl-11 pr-4 focus:border-[#D4A63A] focus:ring-1 focus:ring-[#D4A63A]/30"
                />

              </div>

            </div>


            {/* =================================================
                PHONE
            ================================================= */}

            <div>

              <label className="block text-sm text-gray-300 font-medium mb-2">
                Phone Number
              </label>

              <div className="relative">

                <FiPhone
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="0771234567"
                  maxLength={10}
                  inputMode="numeric"
                  autoComplete="tel"
                  required
                  className="w-full h-14 bg-[#101010] border border-[#303030] rounded-xl text-white placeholder-gray-600 outline-none pl-11 pr-4 focus:border-[#D4A63A] focus:ring-1 focus:ring-[#D4A63A]/30"
                />

              </div>

              <p className="text-gray-600 text-xs mt-2">
                Enter a 10-digit Sri Lankan mobile number.
              </p>

            </div>


            {/* =================================================
                PASSWORD
            ================================================= */}

            <div>

              <label className="block text-sm text-gray-300 font-medium mb-2">
                Password
              </label>

              <div className="relative">

                <FiLock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                  className="w-full h-14 bg-[#101010] border border-[#303030] rounded-xl text-white placeholder-gray-600 outline-none pl-11 pr-12 focus:border-[#D4A63A] focus:ring-1 focus:ring-[#D4A63A]/30"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (prev) => !prev
                    )
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#D4A63A]"
                >

                  {showPassword ? (
                    <FiEyeOff size={19} />
                  ) : (
                    <FiEye size={19} />
                  )}

                </button>

              </div>


              {/* PASSWORD RULES */}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3">

                <div
                  className={
                    passwordLength
                      ? "flex items-center gap-1 text-xs text-green-400"
                      : "flex items-center gap-1 text-xs text-gray-600"
                  }
                >

                  <FiCheck size={13} />

                  8+ characters

                </div>


                <div
                  className={
                    passwordLetter
                      ? "flex items-center gap-1 text-xs text-green-400"
                      : "flex items-center gap-1 text-xs text-gray-600"
                  }
                >

                  <FiCheck size={13} />

                  One letter

                </div>


                <div
                  className={
                    passwordNumber
                      ? "flex items-center gap-1 text-xs text-green-400"
                      : "flex items-center gap-1 text-xs text-gray-600"
                  }
                >

                  <FiCheck size={13} />

                  One number

                </div>

              </div>

            </div>


            {/* =================================================
                CONFIRM PASSWORD
            ================================================= */}

            <div>

              <label className="block text-sm text-gray-300 font-medium mb-2">
                Confirm Password
              </label>

              <div className="relative">

                <FiLock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                  className="w-full h-14 bg-[#101010] border border-[#303030] rounded-xl text-white placeholder-gray-600 outline-none pl-11 pr-12 focus:border-[#D4A63A] focus:ring-1 focus:ring-[#D4A63A]/30"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (prev) => !prev
                    )
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#D4A63A]"
                >

                  {showConfirmPassword ? (
                    <FiEyeOff size={19} />
                  ) : (
                    <FiEye size={19} />
                  )}

                </button>

              </div>


              {formData.confirmPassword && (
                <p
                  className={
                    formData.password ===
                    formData.confirmPassword
                      ? "text-xs text-green-400 mt-2"
                      : "text-xs text-red-400 mt-2"
                  }
                >

                  {formData.password ===
                  formData.confirmPassword
                    ? "✓ Passwords match"
                    : "Passwords do not match"}

                </p>
              )}

            </div>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

              <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm">

                {error}

              </div>

            )}


            {/* =================================================
                CREATE ACCOUNT
            ================================================= */}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-14 bg-[#D4A63A] hover:bg-[#c49326] disabled:opacity-60 disabled:cursor-not-allowed text-black font-bold rounded-xl flex items-center justify-center gap-3 transition-all"
            >

              {loading ? (
                <>
                  <span className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />

                  Creating Account...
                </>
              ) : (
                <>
                  Create Account

                  <FiArrowRight size={20} />

                </>
              )}

            </button>

          </form>


          {/* =================================================
              LOGIN DIVIDER
          ================================================= */}

          <div className="flex items-center gap-4 my-7">

            <div className="flex-1 h-px bg-[#292929]" />

            <span className="text-gray-600 text-xs uppercase tracking-wider whitespace-nowrap">

              Already a member?

            </span>

            <div className="flex-1 h-px bg-[#292929]" />

          </div>


          {/* =================================================
              LOGIN BUTTON
          ================================================= */}

          <Link
            to="/login"
            className="w-full h-14 border border-[#333] hover:border-[#D4A63A] hover:text-[#D4A63A] text-gray-300 rounded-xl flex items-center justify-center font-semibold transition-all"
          >
            Sign In to Your Account
          </Link>

        </div>


        {/* =================================================
            FOOTER
        ================================================= */}

        <p className="text-center text-gray-600 text-xs mt-6">

          © {new Date().getFullYear()} Peper Taste.
          All rights reserved.

        </p>

      </motion.div>

    </div>
  );
}

export default Register;