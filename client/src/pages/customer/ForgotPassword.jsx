import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import {
  FiMail,
  FiArrowLeft,
  FiArrowRight,
  FiCheckCircle,
  FiLock,
} from "react-icons/fi";

import logo from "../../assets/images/logo/logo.png";

function ForgotPassword() {

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    // Check registered users from localStorage
    const savedUsers =
      JSON.parse(
        localStorage.getItem("peperTasteUsers")
      ) || [];

    const userExists = savedUsers.some(
      (user) =>
        user.email.toLowerCase() ===
        email.toLowerCase()
    );

    if (!userExists) {
      setError(
        "No account found with this email address."
      );
      return;
    }

    // Demo frontend flow
    setMessage(
      "Password reset instructions have been sent to your email."
    );
  };

  return (
    <section className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center px-5 py-10 sm:py-12">

      {/* =================================================
          BACKGROUND GLOW
      ================================================= */}

      <div className="fixed top-0 left-0 w-72 h-72 sm:w-96 sm:h-96 bg-[#D4A63A]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="fixed bottom-0 right-0 w-72 h-72 sm:w-96 sm:h-96 bg-[#D4A63A]/5 rounded-full blur-3xl pointer-events-none" />

      {/* =================================================
          MAIN CONTAINER
      ================================================= */}

      <motion.div
        initial={{
          opacity: 0,
          y: 30,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.7,
        }}
        className="relative z-10 w-full max-w-[480px]"
      >

        {/* =================================================
            LOGO
        ================================================= */}

        <div className="text-center mb-6">

          <div className="flex justify-center mb-3">

            <Link
              to="/"
              className="flex items-center justify-center"
            >
              <img
                src={logo}
                alt="Peper Taste"
                className="
                  w-52
                  sm:w-56
                  h-auto
                  object-contain
                  drop-shadow-[0_8px_25px_rgba(212,166,58,0.12)]
                "
              />
            </Link>

          </div>

          <h1 className="text-3xl sm:text-4xl font-black mt-1">
            Forgot{" "}
            <span className="text-[#D4A63A]">
              Password?
            </span>
          </h1>

          <p className="text-gray-500 mt-3 text-sm sm:text-base">
            Don't worry, we'll help you reset it.
          </p>

        </div>

        {/* =================================================
            CARD
        ================================================= */}

        <div
          className="
            bg-[#171717]
            border
            border-[#292929]
            rounded-[28px]
            p-6
            sm:p-7
            md:p-9
            shadow-2xl
          "
        >

          {/* =================================================
              ICON
          ================================================= */}

          <div className="flex justify-center mb-6">

            <div
              className="
                w-16
                h-16
                rounded-2xl
                bg-[#D4A63A]/10
                border
                border-[#D4A63A]/20
                flex
                items-center
                justify-center
              "
            >
              <FiLock
                size={27}
                className="text-[#D4A63A]"
              />
            </div>

          </div>

          {/* =================================================
              DESCRIPTION
          ================================================= */}

          <div className="text-center mb-7">

            <h2 className="text-xl font-bold text-white">
              Reset Your Password
            </h2>

            <p className="text-gray-500 text-sm mt-2 leading-6">
              Enter the email address associated with
              your account and we'll send you
              instructions to reset your password.
            </p>

          </div>

          {/* =================================================
              SUCCESS MESSAGE
          ================================================= */}

          {message && (
            <motion.div
              initial={{
                opacity: 0,
                y: -5,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="
                mb-5
                bg-green-500/10
                border
                border-green-500/20
                text-green-400
                rounded-xl
                px-4
                py-4
                text-sm
                flex
                items-start
                gap-3
              "
            >
              <FiCheckCircle
                size={19}
                className="mt-0.5 flex-shrink-0"
              />

              <span>
                {message}
              </span>

            </motion.div>
          )}

          {/* =================================================
              ERROR MESSAGE
          ================================================= */}

          {error && (
            <motion.div
              initial={{
                opacity: 0,
                y: -5,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="
                mb-5
                bg-red-500/10
                border
                border-red-500/20
                text-red-400
                rounded-xl
                px-4
                py-3
                text-sm
              "
            >
              {error}
            </motion.div>
          )}

          {/* =================================================
              FORM
          ================================================= */}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* EMAIL */}

            <div>

              <label
                htmlFor="email"
                className="
                  block
                  text-gray-300
                  text-sm
                  font-medium
                  mb-2
                "
              >
                Email Address
              </label>

              <div className="relative">

                <FiMail
                  size={19}
                  className="
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    text-gray-500
                    pointer-events-none
                  "
                />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                    setMessage("");
                  }}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                  className="
                    w-full
                    h-14
                    bg-[#101010]
                    border
                    border-[#333333]
                    rounded-xl
                    pl-12
                    pr-4
                    text-white
                    placeholder:text-gray-600
                    outline-none
                    focus:border-[#D4A63A]
                    focus:ring-1
                    focus:ring-[#D4A63A]/30
                    transition-all
                  "
                />

              </div>

            </div>

            {/* SUBMIT BUTTON */}

            <button
              type="submit"
              className="
                w-full
                h-14
                bg-[#D4A63A]
                hover:bg-[#c49326]
                active:scale-[0.99]
                text-black
                rounded-xl
                font-bold
                flex
                items-center
                justify-center
                gap-3
                transition-all
                duration-300
                shadow-lg
                shadow-[#D4A63A]/10
              "
            >
              Send Reset Instructions

              <FiArrowRight
                size={20}
              />

            </button>

          </form>

          {/* =================================================
              BACK TO LOGIN
          ================================================= */}

          <div className="text-center mt-7">

            <Link
              to="/login"
              className="
                inline-flex
                items-center
                justify-center
                gap-2
                text-[#D4A63A]
                hover:text-[#e5bd58]
                text-sm
                font-semibold
                transition
              "
            >

              <FiArrowLeft
                size={17}
              />

              Back to Login

            </Link>

          </div>

        </div>

        {/* =================================================
            SECURITY TEXT
        ================================================= */}

        <div className="flex items-center justify-center gap-2 mt-5">

          <FiLock
            size={14}
            className="text-gray-600"
          />

          <p className="text-gray-600 text-xs">
            Your account information is secure
          </p>

        </div>

      </motion.div>

    </section>
  );
}

export default ForgotPassword;