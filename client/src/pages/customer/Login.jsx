import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { motion } from "framer-motion";

import {
  FiUser,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiCheck,
} from "react-icons/fi";

import useAuth from "../../hooks/useAuth";

import logo from "../../assets/images/logo/logo.png";

function Login() {

  const navigate = useNavigate();

  const {
    login,
    loading,
  } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [rememberMe, setRememberMe] =
    useState(false);

  // =====================================================
  // HANDLE INPUT
  // =====================================================

  const handleChange = (e) => {

    const {
      name,
      value,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // =====================================================
  // LOGIN
  // =====================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    if (!formData.username.trim()) {

      setError(
        "Please enter your username."
      );

      return;
    }

    if (!formData.password) {

      setError(
        "Please enter your password."
      );

      return;
    }

    const result = await login(
      formData.username.trim(),
      formData.password
    );

    if (!result.success) {

      setError(result.message);

      return;
    }

    // =================================================
    // REMEMBER USERNAME
    // =================================================

    if (rememberMe) {

      localStorage.setItem(
        "peperTasteRememberUsername",
        formData.username.trim()
      );

    } else {

      localStorage.removeItem(
        "peperTasteRememberUsername"
      );
    }

    // =================================================
    // ROLE BASED REDIRECT
    // =================================================

    if (result.role === "admin") {

      navigate("/admin/dashboard");

    } else {

      navigate("/home");

    }
  };

  // =====================================================
  // GOOGLE LOGIN
  // =====================================================

  const handleGoogleLogin = () => {

    alert(
      "Google Sign-In will be connected with Firebase later."
    );
  };

  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center px-4 sm:px-6 py-10">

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
        className="w-full max-w-md"
      >

        {/* LOGO */}

        <div className="flex justify-center mb-5">

          <Link to="/">

            <img
              src={logo}
              alt="Peper Taste"
              className="w-40 sm:w-48 md:w-52 h-auto object-contain"
            />

          </Link>

        </div>


        {/* HEADER */}

        <div className="text-center mb-8">

          <h1 className="text-3xl sm:text-4xl font-black leading-tight">

            Welcome{" "}

            <span className="text-[#D4A63A]">
              Back
            </span>

          </h1>

          <p className="text-gray-500 text-sm mt-3 leading-6">

            Sign in to continue shopping
            with Peper Taste.

          </p>

        </div>


        {/* LOGIN CARD */}

        <div className="bg-[#151515] border border-[#292929] rounded-3xl p-5 sm:p-7 md:p-9 shadow-2xl">

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* USERNAME */}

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
                  placeholder="Enter your username"
                  autoComplete="username"
                  required
                  className="w-full h-14 bg-[#101010] border border-[#303030] rounded-xl text-white placeholder-gray-600 outline-none pl-11 pr-4 focus:border-[#D4A63A] focus:ring-1 focus:ring-[#D4A63A]/30"
                />

              </div>

            </div>


            {/* PASSWORD */}

            <div>

              <div className="flex items-center justify-between mb-2">

                <label className="text-sm text-gray-300 font-medium">

                  Password

                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs text-[#D4A63A] hover:text-[#e3b64d] hover:underline"
                >
                  Forgot Password?
                </Link>

              </div>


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
                  placeholder="Enter your password"
                  autoComplete="current-password"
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

            </div>


            {/* REMEMBER ME */}

            <label className="flex items-center gap-2 cursor-pointer w-fit">

              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) =>
                  setRememberMe(
                    e.target.checked
                  )
                }
                className="hidden"
              />

              <span
                className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                  rememberMe
                    ? "bg-[#D4A63A] border-[#D4A63A] text-black"
                    : "bg-[#101010] border-[#444]"
                }`}
              >

                {rememberMe && (
                  <FiCheck size={14} />
                )}

              </span>

              <span className="text-sm text-gray-500">
                Remember me
              </span>

            </label>


            {/* ERROR */}

            {error && (

              <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm">

                {error}

              </div>

            )}


            {/* SIGN IN */}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-14 bg-[#D4A63A] hover:bg-[#c49326] disabled:opacity-60 disabled:cursor-not-allowed text-black font-bold rounded-xl flex items-center justify-center gap-3 transition-all"
            >

              {loading ? (

                <>
                  <span className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />

                  Signing In...
                </>

              ) : (

                <>
                  Sign In

                  <FiArrowRight size={20} />
                </>

              )}

            </button>

          </form>


          {/* OR */}

          <div className="flex items-center gap-4 my-7">

            <div className="flex-1 h-px bg-[#292929]" />

            <span className="text-gray-600 text-xs uppercase tracking-wider whitespace-nowrap">
              Or continue with
            </span>

            <div className="flex-1 h-px bg-[#292929]" />

          </div>


          {/* GOOGLE */}

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full h-14 bg-[#101010] border border-[#333] hover:border-[#D4A63A] rounded-xl flex items-center justify-center gap-3 text-gray-300 font-semibold transition-all"
          >

            <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-sm font-bold text-gray-700">
              G
            </span>

            Continue with Google

          </button>


          {/* REGISTER */}

          <div className="flex items-center gap-4 my-7">

            <div className="flex-1 h-px bg-[#292929]" />

            <span className="text-gray-600 text-xs uppercase tracking-wider whitespace-nowrap">
              New to Peper Taste?
            </span>

            <div className="flex-1 h-px bg-[#292929]" />

          </div>


          <Link
            to="/register"
            className="w-full h-14 border border-[#333] hover:border-[#D4A63A] hover:text-[#D4A63A] text-gray-300 rounded-xl flex items-center justify-center font-semibold transition-all"
          >
            Create New Account
          </Link>

        </div>


        {/* FOOTER */}

        <p className="text-center text-gray-600 text-xs mt-6">

          © {new Date().getFullYear()} Peper Taste.
          All rights reserved.

        </p>

      </motion.div>

    </div>
  );
}

export default Login;