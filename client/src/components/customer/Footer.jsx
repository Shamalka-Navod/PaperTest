import { motion } from "framer-motion";
import {
  FiFacebook,
  FiInstagram,
  FiMessageCircle,
  FiMapPin,
  FiPhone,
  FiMail,
  FiArrowUpRight,
} from "react-icons/fi";

function Footer() {
  return (
    <footer className="bg-[#0a0a0a] text-white">

      {/* Top Gold Line */}

      <div className="h-[1px] bg-gradient-to-r from-transparent via-[#D4A63A] to-transparent" />

      <div className="max-w-[1500px] mx-auto px-6 lg:px-8">

        {/* Main Footer */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-14 py-20">

          {/* =========================
              BRAND SECTION
          ========================== */}

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >

            {/* Logo */}

            <div className="mb-7">
              <h2 className="text-3xl font-black tracking-[8px] text-white">
                PEPER
              </h2>

              <div className="inline-block bg-[#D4A63A] px-4 py-1 mt-1">
                <span className="text-black font-black tracking-[6px] text-sm">
                  TASTE
                </span>
              </div>
            </div>

            {/* Description */}

            <p className="text-gray-400 leading-8 max-w-sm">
              Authentic Sri Lankan spices, homemade foods and
              premium quality products prepared with care and
              delivered fresh to your doorstep.
            </p>

            {/* Tagline */}

            <p className="text-[#D4A63A] mt-6 font-semibold tracking-[3px] uppercase text-sm">
              Seal It • Love It • Relish It
            </p>

            {/* Social Icons */}

            <div className="flex items-center gap-3 mt-8">

              <a
                href="#"
                className="
                  w-11
                  h-11
                  rounded-xl
                  border
                  border-[#2b2b2b]
                  bg-[#151515]
                  flex
                  items-center
                  justify-center
                  text-gray-400
                  hover:text-[#D4A63A]
                  hover:border-[#D4A63A]
                  hover:bg-[#D4A63A]/10
                  transition-all
                  duration-300
                "
              >
                <FiFacebook size={19} />
              </a>

              <a
                href="#"
                className="
                  w-11
                  h-11
                  rounded-xl
                  border
                  border-[#2b2b2b]
                  bg-[#151515]
                  flex
                  items-center
                  justify-center
                  text-gray-400
                  hover:text-[#D4A63A]
                  hover:border-[#D4A63A]
                  hover:bg-[#D4A63A]/10
                  transition-all
                  duration-300
                "
              >
                <FiInstagram size={19} />
              </a>

              <a
                href="#"
                className="
                  w-11
                  h-11
                  rounded-xl
                  border
                  border-[#2b2b2b]
                  bg-[#151515]
                  flex
                  items-center
                  justify-center
                  text-gray-400
                  hover:text-[#D4A63A]
                  hover:border-[#D4A63A]
                  hover:bg-[#D4A63A]/10
                  transition-all
                  duration-300
                "
              >
                <FiMessageCircle size={19} />
              </a>

            </div>

          </motion.div>


          {/* =========================
              QUICK LINKS
          ========================== */}

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.7 }}
          >

            <p className="text-[#D4A63A] uppercase tracking-[4px] font-semibold text-sm mb-7">
              Quick Links
            </p>

            <ul className="space-y-4">

              <li>
                <a
                  href="/"
                  className="
                    group
                    flex
                    items-center
                    gap-2
                    text-gray-400
                    hover:text-white
                    transition
                    duration-300
                  "
                >
                  Home
                  <FiArrowUpRight
                    size={14}
                    className="
                      opacity-0
                      -translate-x-2
                      group-hover:opacity-100
                      group-hover:translate-x-0
                      text-[#D4A63A]
                      transition-all
                    "
                  />
                </a>
              </li>

              <li>
                <a
                  href="/shop"
                  className="
                    group
                    flex
                    items-center
                    gap-2
                    text-gray-400
                    hover:text-white
                    transition
                    duration-300
                  "
                >
                  Shop
                  <FiArrowUpRight
                    size={14}
                    className="
                      opacity-0
                      -translate-x-2
                      group-hover:opacity-100
                      group-hover:translate-x-0
                      text-[#D4A63A]
                      transition-all
                    "
                  />
                </a>
              </li>

              <li>
                <a
                  href="/categories"
                  className="
                    group
                    flex
                    items-center
                    gap-2
                    text-gray-400
                    hover:text-white
                    transition
                    duration-300
                  "
                >
                  Categories
                  <FiArrowUpRight
                    size={14}
                    className="
                      opacity-0
                      -translate-x-2
                      group-hover:opacity-100
                      group-hover:translate-x-0
                      text-[#D4A63A]
                      transition-all
                    "
                  />
                </a>
              </li>

              <li>
                <a
                  href="/about"
                  className="
                    group
                    flex
                    items-center
                    gap-2
                    text-gray-400
                    hover:text-white
                    transition
                    duration-300
                  "
                >
                  About Us
                  <FiArrowUpRight
                    size={14}
                    className="
                      opacity-0
                      -translate-x-2
                      group-hover:opacity-100
                      group-hover:translate-x-0
                      text-[#D4A63A]
                      transition-all
                    "
                  />
                </a>
              </li>

              <li>
                <a
                  href="/contact"
                  className="
                    group
                    flex
                    items-center
                    gap-2
                    text-gray-400
                    hover:text-white
                    transition
                    duration-300
                  "
                >
                  Contact Us
                  <FiArrowUpRight
                    size={14}
                    className="
                      opacity-0
                      -translate-x-2
                      group-hover:opacity-100
                      group-hover:translate-x-0
                      text-[#D4A63A]
                      transition-all
                    "
                  />
                </a>
              </li>

            </ul>

          </motion.div>
                    {/* =========================
              CUSTOMER LINKS
          ========================== */}

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.7 }}
          >

            <p className="text-[#D4A63A] uppercase tracking-[4px] font-semibold text-sm mb-7">
              Customer Care
            </p>

            <ul className="space-y-4">

              <li>
                <a
                  href="/cart"
                  className="text-gray-400 hover:text-white transition duration-300"
                >
                  Shopping Cart
                </a>
              </li>

              <li>
                <a
                  href="/wishlist"
                  className="text-gray-400 hover:text-white transition duration-300"
                >
                  Wishlist
                </a>
              </li>

              <li>
                <a
                  href="/orders"
                  className="text-gray-400 hover:text-white transition duration-300"
                >
                  Track My Order
                </a>
              </li>

              <li>
                <a
                  href="/profile"
                  className="text-gray-400 hover:text-white transition duration-300"
                >
                  My Account
                </a>
              </li>

              <li>
                <a
                  href="/contact"
                  className="text-gray-400 hover:text-white transition duration-300"
                >
                  Help & Support
                </a>
              </li>

            </ul>

          </motion.div>


          {/* =========================
              CONTACT INFORMATION
          ========================== */}

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.7 }}
          >

            <p className="text-[#D4A63A] uppercase tracking-[4px] font-semibold text-sm mb-7">
              Get In Touch
            </p>

            <div className="space-y-6">

              {/* Location */}

              <div className="flex items-start gap-4">

                <div
                  className="
                    shrink-0
                    w-11
                    h-11
                    rounded-xl
                    bg-[#D4A63A]/10
                    border
                    border-[#D4A63A]/20
                    text-[#D4A63A]
                    flex
                    items-center
                    justify-center
                  "
                >
                  <FiMapPin size={19} />
                </div>

                <div>
                  <p className="text-white font-semibold">
                    Our Location
                  </p>

                  <p className="text-gray-500 text-sm mt-1 leading-6">
                    Agalawatta, Sri Lanka
                  </p>
                </div>

              </div>


              {/* Phone */}

              <div className="flex items-start gap-4">

                <div
                  className="
                    shrink-0
                    w-11
                    h-11
                    rounded-xl
                    bg-[#D4A63A]/10
                    border
                    border-[#D4A63A]/20
                    text-[#D4A63A]
                    flex
                    items-center
                    justify-center
                  "
                >
                  <FiPhone size={19} />
                </div>

                <div>
                  <p className="text-white font-semibold">
                    Phone
                  </p>

                  <a
                    href="tel:+94770677432"
                    className="text-gray-500 text-sm mt-1 block hover:text-[#D4A63A] transition"
                  >
                    +94 77 067 7432
                  </a>
                </div>

              </div>


              {/* Email */}

              <div className="flex items-start gap-4">

                <div
                  className="
                    shrink-0
                    w-11
                    h-11
                    rounded-xl
                    bg-[#D4A63A]/10
                    border
                    border-[#D4A63A]/20
                    text-[#D4A63A]
                    flex
                    items-center
                    justify-center
                  "
                >
                  <FiMail size={19} />
                </div>

                <div>
                  <p className="text-white font-semibold">
                    Email
                  </p>

                  <a
                    href="mailto:info@pepertaste.com"
                    className="text-gray-500 text-sm mt-1 block hover:text-[#D4A63A] transition"
                  >
                    info@pepertaste.com
                  </a>
                </div>

              </div>

            </div>

          </motion.div>

        </div>


        {/* =========================
            FOOTER BOTTOM
        ========================== */}

        <div
          className="
            border-t
            border-[#242424]
            py-7
            flex
            flex-col
            lg:flex-row
            items-center
            justify-between
            gap-5
          "
        >

          {/* Copyright */}

          <p className="text-gray-600 text-sm text-center lg:text-left">
            © {new Date().getFullYear()} Peper Taste.
            All rights reserved.
          </p>


          {/* Bottom Links */}

          <div className="flex items-center gap-6 text-sm">

            <a
              href="/privacy"
              className="
                text-gray-600
                hover:text-[#D4A63A]
                transition
                duration-300
              "
            >
              Privacy Policy
            </a>

            <span className="text-[#333]">
              •
            </span>

            <a
              href="/terms"
              className="
                text-gray-600
                hover:text-[#D4A63A]
                transition
                duration-300
              "
            >
              Terms & Conditions
            </a>

          </div>


          {/* Brand Text */}

          <p className="text-gray-600 text-sm">
            Made with
            <span className="text-[#D4A63A] mx-1">
              ♥
            </span>
            in Sri Lanka
          </p>

        </div>

      </div>


      {/* =========================
          BACK TO TOP BUTTON
      ========================== */}

      <motion.button
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.95 }}
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          })
        }
        className="
          fixed
          bottom-7
          right-7
          z-50
          w-12
          h-12
          rounded-full
          bg-[#D4A63A]
          text-black
          flex
          items-center
          justify-center
          shadow-lg
          shadow-[#D4A63A]/20
          hover:bg-[#e3b94d]
          transition
          duration-300
        "
        aria-label="Back to top"
      >
        ↑
      </motion.button>

    </footer>
  );
}

export default Footer;