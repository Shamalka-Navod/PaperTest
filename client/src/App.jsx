
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// =====================================================
// CUSTOMER PAGES
// =====================================================

import LandingPage from "./pages/customer/LandingPage";
import Home from "./pages/customer/Home";
import Shop from "./pages/customer/Shop";
import Products from "./pages/customer/Products";
import ProductDetails from "./pages/customer/ProductDetails";
import CategoriesPage from "./pages/customer/CategoriesPage";
import About from "./pages/customer/About";
import Contact from "./pages/customer/Contact";
import Cart from "./pages/customer/Cart";
import Checkout from "./pages/customer/Checkout";
import Login from "./pages/customer/Login";
import Register from "./pages/customer/Register";
import ForgotPassword from "./pages/customer/ForgotPassword";

// =====================================================
// CUSTOMER ACCOUNT PAGES
// =====================================================

import Profile from "./pages/customer/Profile";
import Orders from "./pages/customer/Orders";

// =====================================================
// ADMIN PAGES
// =====================================================

import Dashboard from "./pages/admin/Dashboard";
import Categories from "./pages/admin/Categories";
import AdminProducts from "./pages/admin/Products";
import AdminDataPage from "./pages/admin/AdminDataPage";
// =====================================================
// ADMIN LAYOUT
// =====================================================

import AdminLayout from "./layouts/AdminLayout";

// =====================================================
// APP
// =====================================================

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =================================================
            CUSTOMER ROUTES
        ================================================= */}

        <Route path="/" element={<LandingPage />} />

        <Route path="/home" element={<Home />} />

        <Route path="/shop" element={<Shop />} />

        <Route path="/products" element={<Products />} />

        <Route
          path="/products/:id"
          element={<ProductDetails />}
        />

        <Route
          path="/categories"
          element={<CategoriesPage />}
        />

        <Route path="/about" element={<About />} />

        <Route path="/contact" element={<Contact />} />

        <Route path="/cart" element={<Cart />} />

        <Route path="/checkout" element={<Checkout />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route path="/profile" element={<Profile />} />

        <Route path="/orders" element={<Orders />} />


        
{/* ADMIN PANEL */}
<Route path="/admin" element={<AdminLayout />}>
  {/* Default Admin Route */}
  <Route
    index
    element={<Navigate to="/admin/dashboard" replace />}
  />

  {/* Dashboard */}
  <Route
    path="dashboard"
    element={<Dashboard />}
  />

  {/* Categories */}
  <Route
    path="categories"
    element={<Categories />}
  />

  {/* Products */}
  <Route
    path="products"
    element={<AdminProducts />}
  />

  {/* Database-connected admin modules */}
  <Route path="stock" element={<AdminDataPage />} />
  <Route path="suppliers" element={<AdminDataPage />} />
  <Route path="orders" element={<AdminDataPage />} />
  <Route path="customers" element={<AdminDataPage />} />
  <Route path="payments" element={<AdminDataPage />} />
  <Route path="reports" element={<AdminDataPage />} />
  <Route path="settings" element={<AdminDataPage />} />
</Route>

        {/* =================================================
            FALLBACK ROUTE
        ================================================= */}

        <Route
          path="*"
          element={
            <Navigate
              to="/"
              replace
            />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
