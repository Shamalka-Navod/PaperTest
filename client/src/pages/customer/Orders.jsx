
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiPackage,
  FiClock,
  FiCheckCircle,
  FiTruck,
  FiXCircle,
  FiShoppingBag,
  FiArrowRight,
  FiCalendar,
  FiMapPin,
  FiCreditCard,
  FiChevronDown,
  FiChevronUp,
  FiRefreshCw,
  FiTrash2,
} from "react-icons/fi";

import Navbar from "../../components/customer/Navbar";
import Footer from "../../components/customer/Footer";
import api from "../../services/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [actionOrderId, setActionOrderId] = useState(null);
  const [actionMessage, setActionMessage] = useState("");

  // ==========================================
  // LOAD ORDERS FROM DATABASE
  // ==========================================

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/orders");

      const orderData = response.data?.orders || [];

      setOrders(orderData);
    } catch (err) {
      console.error("Load Orders Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load your orders. Please try again."
      );

      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ==========================================
  // TOGGLE ORDER
  // ==========================================

  const toggleOrder = (orderId) => {
    setExpandedOrder((current) =>
      current === orderId ? null : orderId
    );
  };

  // ==========================================
  // CUSTOMER ORDER ACTIONS
  // ==========================================

  const handleOrderAction = async (order, action) => {
    const orderId = order.id;
    const isCancel = action === "cancel";

    const confirmed = window.confirm(
      isCancel
        ? "Cancel this order? The ordered stock will be returned to inventory."
        : "Remove this order from your My Orders list? The shop will keep the order and payment records."
    );

    if (!confirmed) return;

    try {
      setActionOrderId(orderId);
      setActionMessage("");

      if (isCancel) {
        await api.patch(`/orders/${orderId}/cancel`);
      } else {
        await api.delete(`/orders/${orderId}`);
      }

      setActionMessage(
        isCancel
          ? "Order cancelled and stock restored."
          : "Order removed from your order history."
      );

      await fetchOrders();
    } catch (err) {
      setActionMessage(
        err.response?.data?.message ||
        "Unable to complete this order action."
      );
    } finally {
      setActionOrderId(null);
    }
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    try {
      return new Date(date).toLocaleDateString(
        "en-LK",
        {
          year: "numeric",
          month: "short",
          day: "numeric",
        }
      );
    } catch {
      return "N/A";
    }
  };

  // ==========================================
  // FORMAT PRICE
  // ==========================================

  const formatPrice = (value) => {
    return Number(value || 0).toLocaleString("en-LK");
  };

  // ==========================================
  // ORDER STATUS
  // ==========================================

  const getStatus = (status) => {
    const normalized = String(
      status || "pending"
    ).toLowerCase();

    if (normalized.includes("deliver")) {
      return {
        label: "Delivered",
        icon: FiCheckCircle,
        className:
          "bg-green-500/10 text-green-400 border-green-500/20",
      };
    }

    if (normalized.includes("ship")) {
      return {
        label: "Shipped",
        icon: FiTruck,
        className:
          "bg-blue-500/10 text-blue-400 border-blue-500/20",
      };
    }

    if (normalized.includes("cancel")) {
      return {
        label: "Cancelled",
        icon: FiXCircle,
        className:
          "bg-red-500/10 text-red-400 border-red-500/20",
      };
    }

    if (normalized.includes("process")) {
      return {
        label: "Processing",
        icon: FiPackage,
        className:
          "bg-purple-500/10 text-purple-400 border-purple-500/20",
      };
    }

    return {
      label: "Pending",
      icon: FiClock,
      className:
        "bg-[#D4A63A]/10 text-[#D4A63A] border-[#D4A63A]/20",
    };
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <>
        <Navbar />

        <main className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center">
          <div className="text-center">
            <FiRefreshCw
              size={35}
              className="text-[#D4A63A] animate-spin mx-auto mb-4"
            />

            <p className="text-gray-400 text-sm">
              Loading your orders...
            </p>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error) {
    return (
      <>
        <Navbar />

        <main className="min-h-screen bg-[#0b0b0b] text-white flex items-center justify-center px-5">
          <div className="max-w-md text-center bg-[#171717] border border-[#292929] rounded-2xl p-8">
            <FiXCircle
              size={42}
              className="text-red-400 mx-auto mb-5"
            />

            <h2 className="text-xl font-bold mb-3">
              Unable to Load Orders
            </h2>

            <p className="text-gray-500 text-sm mb-6">
              {error}
            </p>

            <button
              onClick={fetchOrders}
              className="px-6 py-3 rounded-full bg-[#D4A63A] text-black font-bold"
            >
              Try Again
            </button>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  // ==========================================
  // EMPTY ORDERS
  // ==========================================

  if (orders.length === 0) {
    return (
      <>
        <Navbar />

        <main className="min-h-[calc(100vh-74px)] bg-[#0b0b0b] text-white flex items-center justify-center px-5 py-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-[600px] text-center"
          >
            <div className="w-24 h-24 mx-auto rounded-[28px] bg-[#D4A63A]/10 border border-[#D4A63A]/20 flex items-center justify-center mb-7">
              <FiPackage
                size={42}
                className="text-[#D4A63A]"
              />
            </div>

            <p className="text-[#D4A63A] uppercase tracking-[4px] text-xs font-semibold mb-4">
              My Orders
            </p>

            <h1 className="text-3xl sm:text-4xl font-black">
              No Orders{" "}
              <span className="text-[#D4A63A]">
                Yet
              </span>
            </h1>

            <p className="text-gray-500 mt-4 max-w-md mx-auto">
              You haven't placed any orders yet.
              Explore our collection and place your
              first order today.
            </p>

            <Link
              to="/shop"
              className="inline-flex items-center gap-3 mt-8 px-7 py-3.5 bg-[#D4A63A] hover:bg-[#c49326] text-black rounded-full font-bold transition-all"
            >
              Start Shopping
              <FiArrowRight size={19} />
            </Link>
          </motion.div>
        </main>

        <Footer />
      </>
    );
  }

  // ==========================================
  // MAIN ORDERS PAGE
  // ==========================================

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#0b0b0b] text-white relative overflow-hidden">

        {/* BACKGROUND */}

        <div className="fixed top-0 left-0 w-96 h-96 bg-[#D4A63A]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="fixed bottom-0 right-0 w-96 h-96 bg-[#D4A63A]/5 rounded-full blur-3xl pointer-events-none" />

        {/* HEADER */}

        <section className="relative z-10 border-b border-[#292929]">
          <div className="max-w-[1100px] mx-auto px-5 lg:px-0 py-12 sm:py-16">

            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-[#D4A63A] uppercase tracking-[4px] text-xs font-semibold mb-4">
                Account
              </p>

              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">

                <div>
                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-black">
                    My{" "}
                    <span className="text-[#D4A63A]">
                      Orders
                    </span>
                  </h1>

                  <p className="text-gray-500 mt-3 text-sm sm:text-base">
                    View and track all your Peper Taste orders.
                  </p>
                </div>

                <div className="flex items-center gap-3 bg-[#171717] border border-[#292929] rounded-2xl px-5 py-3 w-fit">
                  <FiShoppingBag
                    size={20}
                    className="text-[#D4A63A]"
                  />

                  <div>
                    <p className="text-white font-bold text-sm">
                      {orders.length}
                    </p>

                    <p className="text-gray-500 text-xs">
                      {orders.length === 1 ? "Order" : "Orders"}
                    </p>
                  </div>
                </div>

              </div>
            </motion.div>

          </div>
        </section>

        {/* ORDERS */}

        <section className="relative z-10 py-10 sm:py-14">
          <div className="max-w-[1100px] mx-auto px-5 lg:px-0">

            {actionMessage && (
              <div className="mb-5 rounded-xl border border-[#D4A63A]/30 bg-[#D4A63A]/10 px-4 py-3 text-sm text-[#D4A63A]">
                {actionMessage}
              </div>
            )}

            <div className="space-y-5">

              {orders.map((order, index) => {
                const orderId = order.id;

                const status = getStatus(
                  order.order_status
                );

                const StatusIcon = status.icon;

                const isExpanded =
                  expandedOrder === orderId;

                const items = order.items || [];

                const subtotal = Number(
                  order.subtotal || 0
                );

                const deliveryFee = Number(
                  order.delivery_fee || 0
                );

                const total = Number(
                  order.total || 0
                );

                return (
                  <motion.div
                    key={orderId}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.05,
                    }}
                    className="bg-[#171717] border border-[#292929] rounded-[24px] overflow-hidden"
                  >

                    {/* ORDER HEADER */}

                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">

                        <div className="flex items-start gap-4">

                          <div className="w-12 h-12 rounded-xl bg-[#D4A63A]/10 border border-[#D4A63A]/20 flex items-center justify-center flex-shrink-0">
                            <FiPackage
                              size={21}
                              className="text-[#D4A63A]"
                            />
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-3">

                              <h2 className="text-white font-bold text-base sm:text-lg">
                                Order #
                                {order.order_number || orderId}
                              </h2>

                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${status.className}`}
                              >
                                <StatusIcon size={13} />
                                {status.label}
                              </span>

                            </div>

                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-2 text-gray-500 text-xs">

                              <span className="flex items-center gap-1.5">
                                <FiCalendar size={13} />
                                {formatDate(order.created_at)}
                              </span>

                              <span>
                                {items.length}{" "}
                                {items.length === 1 ? "Item" : "Items"}
                              </span>

                            </div>
                          </div>

                        </div>

                        {/* TOTAL */}

                        <div className="flex items-center justify-between lg:justify-end gap-5">

                          <div className="text-left lg:text-right">
                            <p className="text-gray-500 text-xs mb-1">
                              Order Total
                            </p>

                            <p className="text-[#D4A63A] font-black text-xl">
                              Rs. {formatPrice(total)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            {String(order.order_status || "pending").toLowerCase() === "pending" && (
                              <button
                                type="button"
                                disabled={actionOrderId === orderId}
                                onClick={() => handleOrderAction(order, "cancel")}
                                className="px-3 py-2 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 text-xs sm:text-sm font-semibold hover:bg-red-500/20 disabled:opacity-50"
                              >
                                {actionOrderId === orderId ? "Please wait..." : "Cancel Order"}
                              </button>
                            )}

                            {["cancelled", "delivered"].includes(String(order.order_status || "").toLowerCase()) && (
                              <button
                                type="button"
                                disabled={actionOrderId === orderId}
                                onClick={() => handleOrderAction(order, "hide")}
                                className="px-3 py-2 rounded-lg border border-[#333333] text-gray-300 text-xs sm:text-sm font-semibold hover:border-[#D4A63A] hover:text-[#D4A63A] disabled:opacity-50"
                              >
                                <FiTrash2 className="inline mr-1" size={14} />
                                Remove
                              </button>
                            )}

                            <button
                            type="button"
                            onClick={() => toggleOrder(orderId)}
                            className="w-10 h-10 rounded-xl border border-[#333333] flex items-center justify-center text-gray-400 hover:text-[#D4A63A] hover:border-[#D4A63A] transition-all"
                            aria-label="View order details"
                          >
                            {isExpanded ? (
                              <FiChevronUp size={19} />
                            ) : (
                              <FiChevronDown size={19} />
                            )}
                          </button>
                          </div>

                        </div>

                      </div>
                    </div>

                    {/* EXPANDED DETAILS */}

                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ duration: 0.3 }}
                        className="border-t border-[#292929]"
                      >

                        <div className="p-5 sm:p-6">

                          {/* SHIPPING STATUS TIMELINE */}
                          <div className="mb-7 rounded-xl border border-[#292929] bg-[#101010] p-4 sm:p-5">
                            <div className="flex items-center gap-2 mb-4">
                              <FiTruck size={18} className="text-[#D4A63A]" />
                              <h3 className="text-sm font-bold text-white">Shipping Status</h3>
                            </div>

                            {String(order.order_status || "pending").toLowerCase() === "cancelled" ? (
                              <p className="text-sm text-red-300">This order has been cancelled.</p>
                            ) : (
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {[
                                  { key: "pending", label: "Order Placed" },
                                  { key: "processing", label: "Processing" },
                                  { key: "shipped", label: "Shipped" },
                                  { key: "delivered", label: "Delivered" },
                                ].map((step, stepIndex) => {
                                  const stages = ["pending", "processing", "shipped", "delivered"];
                                  const currentIndex = stages.indexOf(String(order.order_status || "pending").toLowerCase());
                                  const complete = currentIndex >= stepIndex;

                                  return (
                                    <div key={step.key} className="flex items-center gap-2">
                                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${complete ? "bg-[#D4A63A] text-black" : "bg-[#252525] text-gray-500"}`}>
                                        {complete ? "✓" : stepIndex + 1}
                                      </span>
                                      <span className={`text-xs ${complete ? "text-[#D4A63A]" : "text-gray-500"}`}>
                                        {step.label}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>

                          {/* ORDER ITEMS */}

                          <div>
                            <h3 className="text-sm font-bold text-white mb-4">
                              Order Items
                            </h3>

                            {items.length > 0 ? (
                              <div className="space-y-3">

                                {items.map((item, itemIndex) => {
                                  const quantity = Number(
                                    item.quantity || 1
                                  );

                                  const price = Number(
                                    item.unit_price || 0
                                  );

                                  const itemTotal = Number(
                                    item.subtotal ?? price * quantity
                                  );

                                  const image = item.product_image
                                    ? item.product_image.startsWith("http")
                                      ? item.product_image
                                      : `http://localhost:5000${item.product_image.startsWith("/") ? "" : "/"}${item.product_image}`
                                    : null;

                                  return (
                                    <div
                                      key={item.id || itemIndex}
                                      className="flex items-center gap-4 bg-[#101010] border border-[#292929] rounded-xl p-3"
                                    >

                                      {/* IMAGE */}

                                      <div className="w-16 h-16 rounded-lg bg-[#171717] overflow-hidden flex-shrink-0">
                                        {image ? (
                                          <img
                                            src={image}
                                            alt={item.product_name || "Product"}
                                            className="w-full h-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-full h-full flex items-center justify-center">
                                            <FiShoppingBag
                                              size={20}
                                              className="text-gray-600"
                                            />
                                          </div>
                                        )}
                                      </div>

                                      {/* PRODUCT DETAILS */}

                                      <div className="flex-1 min-w-0">

                                        <p className="text-white text-sm font-semibold truncate">
                                          {item.product_name || "Product"}
                                        </p>

                                        {item.weight && (
                                          <p className="inline-flex mt-2 px-2.5 py-1 rounded-md bg-[#D4A63A]/10 border border-[#D4A63A]/20 text-[#D4A63A] text-xs font-semibold">
                                            Weight: {item.weight}
                                          </p>
                                        )}

                                        <p className="text-gray-500 text-xs mt-2">
                                          Rs. {formatPrice(price)}
                                          {" "}×{" "}
                                          {quantity}
                                        </p>

                                      </div>

                                      {/* ITEM TOTAL */}

                                      <p className="text-[#D4A63A] font-bold text-sm whitespace-nowrap">
                                        Rs. {formatPrice(itemTotal)}
                                      </p>

                                    </div>
                                  );
                                })}

                              </div>
                            ) : (
                              <p className="text-gray-500 text-sm">
                                Order item details are not available.
                              </p>
                            )}
                          </div>

                          {/* DELIVERY AND PAYMENT */}

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-7">

                            {/* DELIVERY */}

                            <div className="bg-[#101010] border border-[#292929] rounded-xl p-5">

                              <div className="flex items-center gap-2 mb-4">
                                <FiMapPin
                                  size={17}
                                  className="text-[#D4A63A]"
                                />

                                <h3 className="text-sm font-bold">
                                  Delivery Address
                                </h3>
                              </div>

                              <p className="text-gray-300 text-sm">
                                {order.shipping_address || "Address not available"}
                              </p>

                              {order.shipping_city && (
                                <p className="text-gray-500 text-xs mt-1">
                                  {order.shipping_city}
                                  {order.shipping_postal_code
                                    ? ` - ${order.shipping_postal_code}`
                                    : ""}
                                </p>
                              )}

                            </div>

                            {/* PAYMENT */}

                            <div className="bg-[#101010] border border-[#292929] rounded-xl p-5">

                              <div className="flex items-center gap-2 mb-4">
                                <FiCreditCard
                                  size={17}
                                  className="text-[#D4A63A]"
                                />

                                <h3 className="text-sm font-bold">
                                  Payment Method
                                </h3>
                              </div>

                              <p className="text-gray-300 text-sm capitalize">
                                {String(
                                  order.payment_method || "cash_on_delivery"
                                ).replaceAll("_", " ")}
                              </p>

                              <p className="text-gray-500 text-xs mt-2">
                                Payment Status:{" "}
                                <span className="text-[#D4A63A] capitalize">
                                  {order.payment_status || "Pending"}
                                </span>
                              </p>

                            </div>

                          </div>

                          {/* PRICE SUMMARY */}

                          <div className="mt-6 pt-5 border-t border-[#292929] flex justify-end">

                            <div className="w-full sm:w-[300px] space-y-3">

                              <div className="flex justify-between text-sm">
                                <span className="text-gray-500">
                                  Subtotal
                                </span>

                                <span className="text-gray-300">
                                  Rs. {formatPrice(subtotal)}
                                </span>
                              </div>

                              <div className="flex justify-between text-sm">
                                <span className="text-gray-500">
                                  Delivery
                                </span>

                                <span className="text-gray-300">
                                  Rs. {formatPrice(deliveryFee)}
                                </span>
                              </div>

                              <div className="pt-3 border-t border-[#292929] flex justify-between">
                                <span className="text-white font-bold">
                                  Total
                                </span>

                                <span className="text-[#D4A63A] font-black text-lg">
                                  Rs. {formatPrice(total)}
                                </span>
                              </div>

                            </div>

                          </div>

                        </div>
                      </motion.div>
                    )}

                  </motion.div>
                );
              })}

            </div>

            {/* SHOP MORE */}

            <div className="text-center mt-10">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 text-[#D4A63A] hover:text-[#e5bd58] text-sm font-semibold transition"
              >
                Continue Shopping
                <FiArrowRight size={17} />
              </Link>
            </div>

          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}

export default Orders;
