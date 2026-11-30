import { useState } from "react";
import {
  FiMenu,
  FiBell,
  FiChevronDown,
  FiUser,
} from "react-icons/fi";

const AdminNavbar = ({ setMobileOpen }) => {
  const [showMenu, setShowMenu] = useState(false);

  const admin = JSON.parse(
    localStorage.getItem("peperTasteUser") || "{}"
  );

  const fullName =
    `${admin.firstName || ""} ${admin.lastName || ""}`.trim() ||
    "Administrator";

  return (
    <header className="h-20 bg-[#111111] border-b border-[#292929] flex items-center justify-between px-4 sm:px-6 lg:px-8">

      {/* Mobile menu */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden text-gray-400 hover:text-white"
      >
        <FiMenu size={24} />
      </button>

      {/* Page area */}
      <div className="hidden lg:block">
        <p className="text-gray-500 text-sm">
          Welcome back,
        </p>

        <h2 className="text-white font-semibold">
          {fullName}
        </h2>
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-4">

        {/* Notification */}
        <button className="relative w-10 h-10 rounded-xl bg-[#191919] border border-[#292929] flex items-center justify-center text-gray-400 hover:text-[#D4A63A] transition">
          <FiBell size={19} />

          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#D4A63A]" />
        </button>

        {/* Admin profile */}
        <div className="relative">

          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-3"
          >

            <div className="w-10 h-10 rounded-xl bg-[#D4A63A]/10 border border-[#D4A63A]/20 flex items-center justify-center">
              {admin.profileImage ? (
                <img
                  src={`http://localhost:5000/${admin.profileImage}`}
                  alt="Admin"
                  className="w-full h-full object-cover rounded-xl"
                />
              ) : (
                <FiUser
                  size={18}
                  className="text-[#D4A63A]"
                />
              )}
            </div>

            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-white">
                {fullName}
              </p>

              <p className="text-xs text-gray-500">
                Administrator
              </p>
            </div>

            <FiChevronDown
              size={16}
              className="text-gray-500 hidden sm:block"
            />

          </button>

          {/* Dropdown */}
          {showMenu && (
            <div className="absolute right-0 top-14 w-48 bg-[#191919] border border-[#303030] rounded-xl shadow-xl overflow-hidden z-50">

              <div className="px-4 py-3 border-b border-[#292929]">
                <p className="text-xs text-gray-500">
                  Signed in as
                </p>

                <p className="text-sm text-white truncate mt-1">
                  {admin.email}
                </p>
              </div>

              <button
                onClick={() => {
  localStorage.removeItem("paperTasteAdminToken");
  localStorage.removeItem("paperTasteAdmin");

  window.location.replace("/login");
}}
                className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-red-500/10"
              >
                Logout
              </button>

            </div>
          )}

        </div>

      </div>

    </header>
  );
};

export default AdminNavbar;