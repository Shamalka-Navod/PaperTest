import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FiSearch,
  FiUser,
  FiShoppingCart,
  FiMenu,
  FiX,
  FiChevronDown,
  FiLogOut,
  FiPackage,
} from "react-icons/fi";

import logo from "../../assets/images/logo/logo.png";

import useAuth from "../../hooks/useAuth";
import useCart from "../../hooks/useCart";

function Navbar() {
  const navigate = useNavigate();

  const { user, logout, isLoggedIn } = useAuth();
  const { cartCount } = useCart();

  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  // =====================================================
  // SEARCH
  // =====================================================

  const handleSearch = (e) => {
    e.preventDefault();

    if (!search.trim()) return;

    navigate(
      `/shop?search=${encodeURIComponent(
        search.trim()
      )}`
    );

    setSearch("");
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    logout();
    navigate("/login");
    setMobileMenu(false);
  };

  // =====================================================
  // MOBILE MENU CLOSE
  // =====================================================

  const closeMobileMenu = () => {
    setMobileMenu(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#111111] border-b border-[#D4A63A]/30">

      {/* =================================================
          MAIN NAVBAR
      ================================================= */}

      <nav className="w-full">

        <div
          className="
            max-w-[1100px]
            mx-auto
            px-5
            lg:px-0
            h-[74px]
            flex
            items-center
            justify-between
            gap-6
          "
        >

          {/* =================================================
              LOGO
          ================================================= */}

          <Link
            to="/home"
            onClick={closeMobileMenu}
            className="
              flex
              items-center
              flex-shrink-0
            "
          >
            <img
              src={logo}
              alt="Peper Taste"
              className="
                w-[92px]
                sm:w-[100px]
                h-auto
                object-contain
              "
            />
          </Link>

          {/* =================================================
              DESKTOP NAV LINKS
          ================================================= */}

          <div
            className="
              hidden
              lg:flex
              items-center
              gap-7
              text-sm
              font-semibold
            "
          >

            <Link
              to="/home"
              className="
                text-gray-200
                hover:text-[#D4A63A]
                transition-colors
              "
            >
              Home
            </Link>

            <Link
              to="/shop"
              className="
                text-gray-200
                hover:text-[#D4A63A]
                transition-colors
              "
            >
              Shop
            </Link>

            <Link
              to="/categories"
              className="
                text-gray-200
                hover:text-[#D4A63A]
                transition-colors
              "
            >
              Categories
            </Link>

            <Link
              to="/about"
              className="
                text-gray-200
                hover:text-[#D4A63A]
                transition-colors
              "
            >
              About
            </Link>

            <Link
              to="/contact"
              className="
                text-gray-200
                hover:text-[#D4A63A]
                transition-colors
              "
            >
              Contact
            </Link>

          </div>

          {/* =================================================
              RIGHT SIDE
          ================================================= */}

          <div
            className="
              hidden
              md:flex
              items-center
              gap-3
              ml-auto
            "
          >

            {/* =================================================
                SEARCH
            ================================================= */}

            <form
              onSubmit={handleSearch}
              className="relative"
            >

              <FiSearch
                size={16}
                className="
                  absolute
                  left-3
                  top-1/2
                  -translate-y-1/2
                  text-gray-500
                "
              />

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search products..."
                className="
                  w-[190px]
                  h-10
                  bg-[#151515]
                  border
                  border-[#333333]
                  rounded-full
                  pl-9
                  pr-4
                  text-sm
                  text-white
                  placeholder:text-gray-600
                  outline-none
                  focus:border-[#D4A63A]
                  transition-all
                "
              />

            </form>

            {/* =================================================
                USER / LOGIN
            ================================================= */}

            {isLoggedIn ? (

              /* ================================
                 LOGGED IN USER
              ================================= */

              <div className="relative group">

                <button
                  type="button"
                  className="
                    h-10
                    px-4
                    rounded-full
                    border
                    border-[#D4A63A]
                    text-white
                    flex
                    items-center
                    gap-2
                    hover:bg-[#D4A63A]
                    hover:text-black
                    transition-all
                  "
                >

                  <div
                    className="
                      w-6
                      h-6
                      rounded-full
                      bg-[#D4A63A]
                      text-black
                      flex
                      items-center
                      justify-center
                      text-xs
                      font-bold
                    "
                  >
                    {user?.firstName
                      ?.charAt(0)
                      ?.toUpperCase() || "U"}
                  </div>

                  <span className="max-w-[80px] truncate text-sm">
                    {user?.firstName || "Account"}
                  </span>

                  <FiChevronDown
                    size={14}
                  />

                </button>

                {/* ================================
                    USER DROPDOWN
                ================================= */}

                <div
                  className="
                    absolute
                    right-0
                    top-full
                    mt-2
                    w-52
                    bg-[#171717]
                    border
                    border-[#2d2d2d]
                    rounded-2xl
                    shadow-2xl
                    p-2
                    opacity-0
                    invisible
                    translate-y-2
                    group-hover:opacity-100
                    group-hover:visible
                    group-hover:translate-y-0
                    transition-all
                    duration-200
                  "
                >

                  {/* USER INFO */}

                  <div
                    className="
                      px-3
                      py-3
                      border-b
                      border-[#2d2d2d]
                      mb-1
                    "
                  >

                    <p className="text-white text-sm font-semibold truncate">
                      {user?.firstName}{" "}
                      {user?.lastName}
                    </p>

                    <p className="text-gray-500 text-xs mt-1 truncate">
                      {user?.email}
                    </p>

                  </div>

                  {/* PROFILE */}

                  <Link
                    to="/profile"
                    className="
                      flex
                      items-center
                      gap-3
                      px-3
                      py-3
                      rounded-xl
                      text-gray-300
                      hover:bg-[#D4A63A]/10
                      hover:text-[#D4A63A]
                      transition
                      text-sm
                    "
                  >
                    <FiUser size={17} />

                    Profile
                  </Link>

                  {/* ORDERS */}

                  <Link
                    to="/orders"
                    className="
                      flex
                      items-center
                      gap-3
                      px-3
                      py-3
                      rounded-xl
                      text-gray-300
                      hover:bg-[#D4A63A]/10
                      hover:text-[#D4A63A]
                      transition
                      text-sm
                    "
                  >
                    <FiPackage size={17} />

                    My Orders
                  </Link>

                  {/* LOGOUT */}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="
                      w-full
                      flex
                      items-center
                      gap-3
                      px-3
                      py-3
                      rounded-xl
                      text-gray-300
                      hover:bg-red-500/10
                      hover:text-red-400
                      transition
                      text-sm
                    "
                  >
                    <FiLogOut size={17} />

                    Logout
                  </button>

                </div>

              </div>

            ) : (

              /* ================================
                 NOT LOGGED IN
              ================================= */

              <Link
                to="/login"
                className="
                  h-10
                  px-5
                  rounded-full
                  border
                  border-[#D4A63A]
                  text-white
                  flex
                  items-center
                  justify-center
                  gap-2
                  hover:bg-[#D4A63A]
                  hover:text-black
                  transition-all
                  text-sm
                  font-semibold
                "
              >
                <FiUser size={16} />

                Login
              </Link>

            )}

            {/* =================================================
                CART
            ================================================= */}

            <Link
              to="/cart"
              className="
                relative
                w-10
                h-10
                flex
                items-center
                justify-center
                text-gray-200
                hover:text-[#D4A63A]
                transition-colors
              "
              aria-label="Shopping cart"
            >

              <FiShoppingCart
                size={23}
              />

              {/* CART BADGE
                  ONLY SHOW WHEN CART > 0
              */}

              {cartCount > 0 && (
                <span
                  className="
                    absolute
                    -top-1
                    -right-1
                    min-w-[18px]
                    h-[18px]
                    px-1
                    rounded-full
                    bg-red-500
                    text-white
                    border-2
                    border-[#111111]
                    text-[10px]
                    font-bold
                    flex
                    items-center
                    justify-center
                    leading-none
                  "
                >
                  {cartCount > 99
                    ? "99+"
                    : cartCount}
                </span>
              )}

            </Link>

          </div>

          {/* =================================================
              MOBILE RIGHT SIDE
          ================================================= */}

          <div
            className="
              flex
              md:hidden
              items-center
              gap-3
              ml-auto
            "
          >

            {/* MOBILE CART */}

            <Link
              to="/cart"
              className="
                relative
                w-10
                h-10
                flex
                items-center
                justify-center
                text-gray-200
              "
            >

              <FiShoppingCart
                size={22}
              />

              {cartCount > 0 && (
                <span
                  className="
                    absolute
                    -top-1
                    -right-1
                    min-w-[18px]
                    h-[18px]
                    px-1
                    rounded-full
                    bg-red-500
                    text-white
                    border-2
                    border-[#111111]
                    text-[10px]
                    font-bold
                    flex
                    items-center
                    justify-center
                  "
                >
                  {cartCount > 99
                    ? "99+"
                    : cartCount}
                </span>
              )}

            </Link>

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              onClick={() =>
                setMobileMenu(
                  (current) => !current
                )
              }
              className="
                w-10
                h-10
                rounded-lg
                border
                border-[#333333]
                flex
                items-center
                justify-center
                text-gray-200
                hover:text-[#D4A63A]
                hover:border-[#D4A63A]
                transition
              "
              aria-label="Toggle menu"
            >

              {mobileMenu ? (
                <FiX size={22} />
              ) : (
                <FiMenu size={22} />
              )}

            </button>

          </div>

        </div>

        {/* =================================================
            MOBILE MENU
        ================================================= */}

        {mobileMenu && (
          <div
            className="
              md:hidden
              border-t
              border-[#292929]
              bg-[#111111]
              px-5
              py-5
            "
          >

            {/* MOBILE SEARCH */}

            <form
              onSubmit={handleSearch}
              className="relative mb-5"
            >

              <FiSearch
                size={17}
                className="
                  absolute
                  left-4
                  top-1/2
                  -translate-y-1/2
                  text-gray-500
                "
              />

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search products..."
                className="
                  w-full
                  h-12
                  bg-[#151515]
                  border
                  border-[#333333]
                  rounded-xl
                  pl-11
                  pr-4
                  text-sm
                  text-white
                  placeholder:text-gray-600
                  outline-none
                  focus:border-[#D4A63A]
                "
              />

            </form>

            {/* MOBILE LINKS */}

            <div className="flex flex-col gap-1">

              <Link
                to="/home"
                onClick={closeMobileMenu}
                className="
                  px-4
                  py-3
                  rounded-xl
                  text-gray-200
                  hover:bg-[#D4A63A]/10
                  hover:text-[#D4A63A]
                  transition
                "
              >
                Home
              </Link>

              <Link
                to="/shop"
                onClick={closeMobileMenu}
                className="
                  px-4
                  py-3
                  rounded-xl
                  text-gray-200
                  hover:bg-[#D4A63A]/10
                  hover:text-[#D4A63A]
                  transition
                "
              >
                Shop
              </Link>

              <Link
                to="/categories"
                onClick={closeMobileMenu}
                className="
                  px-4
                  py-3
                  rounded-xl
                  text-gray-200
                  hover:bg-[#D4A63A]/10
                  hover:text-[#D4A63A]
                  transition
                "
              >
                Categories
              </Link>

              <Link
                to="/about"
                onClick={closeMobileMenu}
                className="
                  px-4
                  py-3
                  rounded-xl
                  text-gray-200
                  hover:bg-[#D4A63A]/10
                  hover:text-[#D4A63A]
                  transition
                "
              >
                About
              </Link>

              <Link
                to="/contact"
                onClick={closeMobileMenu}
                className="
                  px-4
                  py-3
                  rounded-xl
                  text-gray-200
                  hover:bg-[#D4A63A]/10
                  hover:text-[#D4A63A]
                  transition
                "
              >
                Contact
              </Link>

            </div>

            {/* MOBILE ACCOUNT */}

            <div
              className="
                mt-4
                pt-4
                border-t
                border-[#292929]
              "
            >

              {isLoggedIn ? (

                <>

                  {/* USER */}

                  <div
                    className="
                      flex
                      items-center
                      gap-3
                      px-3
                      py-3
                      mb-2
                    "
                  >

                    <div
                      className="
                        w-10
                        h-10
                        rounded-full
                        bg-[#D4A63A]
                        text-black
                        flex
                        items-center
                        justify-center
                        font-bold
                      "
                    >
                      {user?.firstName
                        ?.charAt(0)
                        ?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0">

                      <p className="text-white font-semibold text-sm truncate">
                        {user?.firstName}{" "}
                        {user?.lastName}
                      </p>

                      <p className="text-gray-500 text-xs truncate">
                        {user?.email}
                      </p>

                    </div>

                  </div>

                  <Link
                    to="/profile"
                    onClick={closeMobileMenu}
                    className="
                      flex
                      items-center
                      gap-3
                      px-4
                      py-3
                      rounded-xl
                      text-gray-300
                      hover:bg-[#D4A63A]/10
                      hover:text-[#D4A63A]
                    "
                  >
                    <FiUser size={18} />

                    Profile
                  </Link>

                  <Link
                    to="/orders"
                    onClick={closeMobileMenu}
                    className="
                      flex
                      items-center
                      gap-3
                      px-4
                      py-3
                      rounded-xl
                      text-gray-300
                      hover:bg-[#D4A63A]/10
                      hover:text-[#D4A63A]
                    "
                  >
                    <FiPackage size={18} />

                    My Orders
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="
                      w-full
                      flex
                      items-center
                      gap-3
                      px-4
                      py-3
                      rounded-xl
                      text-gray-300
                      hover:bg-red-500/10
                      hover:text-red-400
                    "
                  >
                    <FiLogOut size={18} />

                    Logout
                  </button>

                </>

              ) : (

                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="
                    w-full
                    h-12
                    rounded-xl
                    bg-[#D4A63A]
                    text-black
                    font-bold
                    flex
                    items-center
                    justify-center
                    gap-2
                  "
                >
                  <FiUser size={18} />

                  Login
                </Link>

              )}

            </div>

          </div>
        )}

      </nav>

    </header>
  );
}

export default Navbar;