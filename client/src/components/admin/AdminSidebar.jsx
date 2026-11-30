import { NavLink } from "react-router-dom";
import {
  FiGrid,
  FiPackage,
  FiLayers,
  FiArchive,
  FiTruck,
  FiShoppingCart,
  FiUsers,
  FiCreditCard,
  FiBarChart2,
  FiSettings,
  FiLogOut,
} from "react-icons/fi";

const AdminSidebar = ({ mobileOpen, setMobileOpen }) => {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin/dashboard",
      icon: FiGrid,
    },
    {
      name: "Products",
      path: "/admin/products",
      icon: FiPackage,
    },
    {
      name: "Categories",
      path: "/admin/categories",
      icon: FiLayers,
    },
    {
      name: "Stock",
      path: "/admin/stock",
      icon: FiArchive,
    },
    {
      name: "Suppliers",
      path: "/admin/suppliers",
      icon: FiTruck,
    },
    {
      name: "Orders",
      path: "/admin/orders",
      icon: FiShoppingCart,
    },
    {
      name: "Customers",
      path: "/admin/customers",
      icon: FiUsers,
    },
    {
      name: "Payments",
      path: "/admin/payments",
      icon: FiCreditCard,
    },
    {
      name: "Reports",
      path: "/admin/reports",
      icon: FiBarChart2,
    },
    {
      name: "Settings",
      path: "/admin/settings",
      icon: FiSettings,
    },
  ];

  const handleLogout = () => {
  localStorage.removeItem("peperTasteToken");
  localStorage.removeItem("peperTasteUser");

  localStorage.removeItem("paperTasteAdminToken");
  localStorage.removeItem("paperTasteAdmin");

  window.location.href = "/login";
};

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 z-50
          h-screen w-64
          bg-[#111111]
          border-r border-[#292929]
          flex flex-col
          transition-transform duration-300
          lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >

        {/* Logo */}
        <div className="h-20 px-6 flex items-center border-b border-[#292929]">

          <div className="w-10 h-10 rounded-xl bg-[#D4A63A] flex items-center justify-center">
            <span className="font-bold text-black">
              PT
            </span>
          </div>

          <div className="ml-3">
            <h1 className="text-white font-bold text-lg">
              Peper Taste
            </h1>

            <p className="text-xs text-gray-500">
              Admin Panel
            </p>
          </div>

        </div>

        {/* Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">

          <p className="text-[11px] uppercase tracking-wider text-gray-600 px-3 mb-3">
            Management
          </p>

          <div className="space-y-1">

            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-all ${
                      isActive
                        ? "bg-[#D4A63A]/10 text-[#D4A63A] border border-[#D4A63A]/20"
                        : "text-gray-400 hover:text-white hover:bg-[#1c1c1c]"
                    }`
                  }
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}

          </div>

        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-[#292929]">

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition"
          >
            <FiLogOut size={18} />
            Logout
          </button>

        </div>

      </aside>
    </>
  );
};

export default AdminSidebar;