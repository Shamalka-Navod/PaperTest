
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import {
  FiArrowLeft,
  FiMapPin,
  FiPhone,
  FiUser,
  FiMail,
  FiCreditCard,
  FiTruck,
  FiShield,
  FiCheckCircle,
  FiShoppingBag,
  FiPackage,
  FiLoader,
} from "react-icons/fi";

import useCart from "../../hooks/useCart";
import api from "../../services/api";

function Checkout() {
  const navigate = useNavigate();

  const {
    cart,
    cartTotal,
    clearCart,
  } = useCart();

  const [paymentMethods, setPaymentMethods] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [isLoadingPaymentMethods, setIsLoadingPaymentMethods] = useState(true);
  const [paymentMethodsError, setPaymentMethodsError] = useState("");

  const [orderPlaced, setOrderPlaced] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [placedOrder, setPlacedOrder] = useState(null);

  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  // =====================================================
  // LOAD ACTIVE PAYMENT METHODS
  // =====================================================

  useEffect(() => {
    let isMounted = true;

    const loadPaymentMethods = async () => {
      setIsLoadingPaymentMethods(true);
      setPaymentMethodsError("");

      try {
        const response = await api.get("/payment-methods");
        const methods = Array.isArray(response.data?.methods)
          ? response.data.methods.filter(
              (method) => Number(method.enabled) === 1
            )
          : [];

        if (!isMounted) return;

        setPaymentMethods(methods);
        setPaymentMethod((current) => {
          if (methods.some((method) => method.method_key === current)) {
            return current;
          }
          return methods[0]?.method_key || "";
        });
      } catch (error) {
        console.error("Load Payment Methods Error:", error);

        if (isMounted) {
          setPaymentMethods([]);
          setPaymentMethod("");
          setPaymentMethodsError(
            error.response?.data?.message ||
            "Unable to load payment methods. Please refresh and try again."
          );
        }
      } finally {
        if (isMounted) setIsLoadingPaymentMethods(false);
      }
    };

    loadPaymentMethods();

    return () => {
      isMounted = false;
    };
  }, []);

  // =====================================================
  // ORDER TOTALS
  // =====================================================

  const deliveryFee = cart.length > 0
    ? cartTotal >= 5000 ? 0 : 350
    : 0;

  const total = cartTotal + deliveryFee;

  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (errorMessage) {
      setErrorMessage("");
    }
  };

  // =====================================================
  // PLACE ORDER
  // =====================================================

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (cart.length === 0) {
      setErrorMessage("Your cart is empty.");
      return;
    }

    if (isLoadingPaymentMethods) {
      setErrorMessage("Please wait while payment methods are loading.");
      return;
    }

    if (!paymentMethod || !paymentMethods.some(
      (method) => method.method_key === paymentMethod
    )) {
      setErrorMessage("Please select an available payment method.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      // -----------------------------------------------
      // PREPARE ORDER DATA
      // -----------------------------------------------

      const orderData = {
        customer: {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          city: formData.city.trim(),
          postalCode: formData.postalCode.trim(),
        },

        paymentMethod,

        items: cart.map((item) => ({
          product_id: Number(
            item.product_id ?? item.id
          ),

          variant_id:
            item.variant_id === null ||
            item.variant_id === undefined
              ? null
              : Number(item.variant_id),

          weight: item.weight ?? null,

          quantity: Number(item.quantity),
        })),
      };

      // -----------------------------------------------
      // SEND ORDER TO BACKEND
      // -----------------------------------------------

      const response = await api.post(
        "/orders",
        orderData
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
          "Unable to place your order."
        );
      }

      // -----------------------------------------------
      // SAVE RETURNED ORDER DETAILS
      // -----------------------------------------------

      const savedOrder = response.data.order;

      setPlacedOrder(savedOrder);

      // -----------------------------------------------
      // CLEAR CART ONLY AFTER SUCCESS
      // -----------------------------------------------

      clearCart();

      // -----------------------------------------------
      // SHOW SUCCESS PAGE
      // -----------------------------------------------

      setOrderPlaced(true);

    } catch (error) {
      console.error("Place Order Error:", error);

      const message =
        error.response?.data?.message ||
        error.message ||
        "Something went wrong. Please try again.";

      setErrorMessage(message);

    } finally {
      setIsSubmitting(false);
    }
  };

  // =====================================================
  // EMPTY CART
  // =====================================================

  if (cart.length === 0 && !orderPlaced) {
    return (
      <section className="min-h-screen bg-[#0f0f0f] text-white py-20">

        <div className="max-w-[1200px] mx-auto px-6">

          <div className="text-center">

            <div
              className="
                w-20
                h-20
                mx-auto
                rounded-2xl
                bg-[#D4A63A]/10
                border
                border-[#D4A63A]/20
                flex
                items-center
                justify-center
              "
            >
              <FiShoppingBag
                size={35}
                className="text-[#D4A63A]"
              />
            </div>

            <h1 className="text-white text-4xl font-black mt-8">
              Your Cart is Empty
            </h1>

            <p className="text-gray-500 mt-4">
              Add some products before proceeding to checkout.
            </p>

            <button
              onClick={() => navigate("/shop")}
              className="
                mt-8
                bg-[#D4A63A]
                hover:bg-[#c49326]
                text-black
                font-bold
                px-8
                py-4
                rounded-xl
                transition
              "
            >
              Continue Shopping
            </button>

          </div>

        </div>

      </section>
    );
  }

  // =====================================================
  // ORDER SUCCESS
  // =====================================================

  if (orderPlaced) {
    return (
      <section className="min-h-screen bg-[#0f0f0f] text-white flex items-center justify-center px-6">

        <motion.div
          initial={{
            opacity: 0,
            scale: 0.9,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          className="
            max-w-[650px]
            w-full
            bg-[#181818]
            border
            border-[#292929]
            rounded-[30px]
            p-10
            md:p-14
            text-center
          "
        >

          <div
            className="
              w-24
              h-24
              mx-auto
              rounded-full
              bg-[#D4A63A]/10
              border
              border-[#D4A63A]/30
              flex
              items-center
              justify-center
            "
          >
            <FiCheckCircle
              size={50}
              className="text-[#D4A63A]"
            />
          </div>

          <p className="text-[#D4A63A] uppercase tracking-[5px] font-semibold mt-8">
            PEPER TASTE
          </p>

          <h1 className="text-white text-4xl md:text-5xl font-black mt-4">
            Order Placed!
          </h1>

          <p className="text-gray-400 text-lg leading-8 mt-5">
            Thank you for shopping with Peper Taste.
            Your order has been successfully placed.
          </p>

          {/* ORDER NUMBER */}

          {placedOrder?.order_number && (
            <div className="mt-8 bg-[#111111] rounded-2xl p-5">

              <p className="text-gray-500 text-sm">
                Your Order Number
              </p>

              <p className="text-[#D4A63A] text-xl font-bold mt-2">
                {placedOrder.order_number}
              </p>

              <p className="text-gray-500 text-sm mt-4">
                Order Total
              </p>

              <p className="text-white text-2xl font-black mt-1">
                Rs. {Number(
                  placedOrder.total || 0
                ).toLocaleString("en-US")}
              </p>

            </div>
          )}

          <div className="mt-8 bg-[#111111] rounded-2xl p-5">

            <p className="text-gray-500 text-sm">
              Your order is being prepared.
            </p>

            <p className="text-[#D4A63A] font-bold mt-2">
              We'll deliver your order soon.
            </p>

          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-8">

            <button
              onClick={() => navigate("/orders")}
              className="
                flex-1
                border
                border-[#D4A63A]
                text-[#D4A63A]
                py-4
                rounded-xl
                font-bold
                hover:bg-[#D4A63A]
                hover:text-black
                transition
              "
            >
              View Orders
            </button>

            <button
              onClick={() => navigate("/shop")}
              className="
                flex-1
                bg-[#D4A63A]
                text-black
                py-4
                rounded-xl
                font-bold
                hover:bg-[#c49326]
                transition
              "
            >
              Continue Shopping
            </button>

          </div>

        </motion.div>

      </section>
    );
  }

  // =====================================================
  // CHECKOUT PAGE
  // =====================================================

  return (
    <section className="min-h-screen bg-[#0f0f0f] text-white py-10 md:py-16">

      <div className="max-w-[1400px] mx-auto px-5 md:px-8">

        {/* BACK */}

        <button
          onClick={() => navigate("/cart")}
          className="
            flex
            items-center
            gap-2
            text-gray-400
            hover:text-[#D4A63A]
            transition
            mb-8
          "
        >
          <FiArrowLeft size={20} />
          Back to Cart
        </button>

        {/* HEADING */}

        <motion.div
          initial={{
            opacity: 0,
            y: 30,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
        >

          <p className="uppercase tracking-[5px] text-[#D4A63A] font-semibold">
            SECURE CHECKOUT
          </p>

          <h1 className="text-white text-4xl md:text-5xl font-black mt-4">
            Complete Your
            <span className="text-[#D4A63A]">
              {" "}Order
            </span>
          </h1>

          <p className="text-gray-500 mt-4">
            Enter your details and choose your preferred payment method.
          </p>

        </motion.div>

        {/* ERROR MESSAGE */}

        {errorMessage && (
          <div className="mt-8 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
            {errorMessage}
          </div>
        )}

        {/* MAIN FORM */}

        <form
          onSubmit={handlePlaceOrder}
          className="grid lg:grid-cols-[1.5fr_0.8fr] gap-8 mt-12"
        >

          {/* LEFT SIDE */}

          <div className="space-y-8">

            {/* CUSTOMER INFORMATION */}

            <div
              className="
                bg-[#181818]
                border
                border-[#292929]
                rounded-[25px]
                p-6
                md:p-8
              "
            >

              <div className="flex items-center gap-4">

                <div
                  className="
                    w-12
                    h-12
                    rounded-xl
                    bg-[#D4A63A]/10
                    text-[#D4A63A]
                    flex
                    items-center
                    justify-center
                  "
                >
                  <FiUser size={22} />
                </div>

                <div>

                  <h2 className="text-xl md:text-2xl font-bold">
                    Customer Information
                  </h2>

                  <p className="text-gray-500 text-sm mt-1">
                    Tell us how we can contact you.
                  </p>

                </div>

              </div>

              {/* INPUTS */}

              <div className="grid md:grid-cols-2 gap-5 mt-8">

                {/* FIRST NAME */}

                <div>

                  <label className="text-gray-400 text-sm">
                    First Name
                  </label>

                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="Enter first name"
                    required
                    className="
                      w-full
                      mt-2
                      h-13
                      bg-[#111111]
                      border
                      border-[#333333]
                      rounded-xl
                      px-4
                      text-white
                      outline-none
                      focus:border-[#D4A63A]
                      transition
                    "
                  />

                </div>

                {/* LAST NAME */}

                <div>

                  <label className="text-gray-400 text-sm">
                    Last Name
                  </label>

                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Enter last name"
                    required
                    className="
                      w-full
                      mt-2
                      h-13
                      bg-[#111111]
                      border
                      border-[#333333]
                      rounded-xl
                      px-4
                      text-white
                      outline-none
                      focus:border-[#D4A63A]
                      transition
                    "
                  />

                </div>

                {/* EMAIL */}

                <div>

                  <label className="text-gray-400 text-sm">
                    Email Address
                  </label>

                  <div className="relative">

                    <FiMail
                      className="
                        absolute
                        left-4
                        top-1/2
                        -translate-y-1/2
                        text-gray-500
                      "
                    />

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter email address"
                      required
                      className="
                        w-full
                        mt-2
                        h-13
                        bg-[#111111]
                        border
                        border-[#333333]
                        rounded-xl
                        pl-11
                        pr-4
                        text-white
                        outline-none
                        focus:border-[#D4A63A]
                        transition
                      "
                    />

                  </div>

                </div>

                {/* PHONE */}

                <div>

                  <label className="text-gray-400 text-sm">
                    Phone Number
                  </label>

                  <div className="relative">

                    <FiPhone
                      className="
                        absolute
                        left-4
                        top-1/2
                        -translate-y-1/2
                        text-gray-500
                      "
                    />

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="07XXXXXXXX"
                      pattern="[0-9]{10}"
                      required
                      className="
                        w-full
                        mt-2
                        h-13
                        bg-[#111111]
                        border
                        border-[#333333]
                        rounded-xl
                        pl-11
                        pr-4
                        text-white
                        outline-none
                        focus:border-[#D4A63A]
                        transition
                      "
                    />

                  </div>

                </div>

              </div>

            </div>

            {/* DELIVERY ADDRESS */}

            <div
              className="
                bg-[#181818]
                border
                border-[#292929]
                rounded-[25px]
                p-6
                md:p-8
              "
            >

              <div className="flex items-center gap-4">

                <div
                  className="
                    w-12
                    h-12
                    rounded-xl
                    bg-[#D4A63A]/10
                    text-[#D4A63A]
                    flex
                    items-center
                    justify-center
                  "
                >
                  <FiMapPin size={22} />
                </div>

                <div>

                  <h2 className="text-xl md:text-2xl font-bold">
                    Delivery Address
                  </h2>

                  <p className="text-gray-500 text-sm mt-1">
                    Where should we deliver your order?
                  </p>

                </div>

              </div>

              <div className="mt-8">

                <label className="text-gray-400 text-sm">
                  Address
                </label>

                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="House number, street, area"
                  required
                  rows="4"
                  className="
                    w-full
                    mt-2
                    bg-[#111111]
                    border
                    border-[#333333]
                    rounded-xl
                    px-4
                    py-4
                    text-white
                    outline-none
                    resize-none
                    focus:border-[#D4A63A]
                    transition
                  "
                />

              </div>

              <div className="grid md:grid-cols-2 gap-5 mt-5">

                {/* CITY */}

                <div>

                  <label className="text-gray-400 text-sm">
                    City
                  </label>

                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter city"
                    required
                    className="
                      w-full
                      mt-2
                      h-13
                      bg-[#111111]
                      border
                      border-[#333333]
                      rounded-xl
                      px-4
                      text-white
                      outline-none
                      focus:border-[#D4A63A]
                    "
                  />

                </div>

                {/* POSTAL CODE */}

                <div>

                  <label className="text-gray-400 text-sm">
                    Postal Code
                  </label>

                  <input
                    type="text"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleChange}
                    placeholder="Enter postal code"
                    required
                    className="
                      w-full
                      mt-2
                      h-13
                      bg-[#111111]
                      border
                      border-[#333333]
                      rounded-xl
                      px-4
                      text-white
                      outline-none
                      focus:border-[#D4A63A]
                    "
                  />

                </div>

              </div>

            </div>

            {/* PAYMENT METHOD */}

            <div
              className="
                bg-[#181818]
                border
                border-[#292929]
                rounded-[25px]
                p-6
                md:p-8
              "
            >

              <div className="flex items-center gap-4">

                <div
                  className="
                    w-12
                    h-12
                    rounded-xl
                    bg-[#D4A63A]/10
                    text-[#D4A63A]
                    flex
                    items-center
                    justify-center
                  "
                >
                  <FiCreditCard size={22} />
                </div>

                <div>

                  <h2 className="text-xl md:text-2xl font-bold">
                    Payment Method
                  </h2>

                  <p className="text-gray-500 text-sm mt-1">
                    Select how you want to pay.
                  </p>

                </div>

              </div>

              {isLoadingPaymentMethods ? (
                <div className="mt-8 p-5 rounded-xl bg-[#111111] border border-[#333333] text-gray-400 flex items-center gap-3">
                  <FiLoader className="animate-spin text-[#D4A63A]" size={18} />
                  Loading available payment methods...
                </div>
              ) : paymentMethodsError ? (
                <div className="mt-8 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  {paymentMethodsError}
                </div>
              ) : paymentMethods.length === 0 ? (
                <div className="mt-8 p-4 rounded-xl bg-[#D4A63A]/5 border border-[#D4A63A]/20 text-gray-400 text-sm">
                  No payment methods are currently available. Please contact the shop.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4 mt-8">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.method_key}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(method.method_key);
                        setErrorMessage("");
                      }}
                      className={`
                        text-left p-5 rounded-2xl border transition-all
                        ${paymentMethod === method.method_key
                          ? "border-[#D4A63A] bg-[#D4A63A]/10"
                          : "border-[#333333] bg-[#111111] hover:border-[#555]"
                        }
                      `}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-bold">
                            {method.display_name}
                          </p>
                          {method.instructions && (
                            <p className="text-gray-500 text-sm mt-2 whitespace-pre-line">
                              {method.instructions}
                            </p>
                          )}
                        </div>

                        <div className={`w-5 h-5 shrink-0 rounded-full border flex items-center justify-center ${
                          paymentMethod === method.method_key
                            ? "border-[#D4A63A]"
                            : "border-gray-600"
                        }`}>
                          {paymentMethod === method.method_key && (
                            <div className="w-2.5 h-2.5 rounded-full bg-[#D4A63A]" />
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {paymentMethod === "online_payment" && (
                <div className="mt-5 p-4 rounded-xl bg-[#D4A63A]/5 border border-[#D4A63A]/20 text-gray-400 text-sm">
                  Online payment gateway is not connected yet. The order will be saved as pending payment.
                </div>
              )}

            </div>

          </div>

          {/* RIGHT - ORDER SUMMARY */}

          <div>

            <div
              className="
                lg:sticky
                lg:top-24
                bg-[#181818]
                border
                border-[#292929]
                rounded-[25px]
                p-6
                md:p-8
              "
            >

              <h2 className="text-2xl font-bold">
                Order Summary
              </h2>

              <div className="border-t border-[#292929] my-6" />

              {/* PRODUCTS */}

              <div className="space-y-5">

                {cart.map((item) => (

                  <div
                    key={`${item.product_id ?? item.id}_${item.variant_id ?? "default"}`}
                    className="flex gap-4"
                  >

                    <img
                      src={item.image}
                      alt={item.name}
                      className="
                        w-20
                        h-20
                        rounded-xl
                        object-cover
                        border
                        border-[#292929]
                      "
                    />

                    <div className="flex-1">

                      <p className="font-semibold">
                        {item.name}
                      </p>

                      {/* WEIGHT */}

                      {item.weight && (
                        <p className="text-[#D4A63A] text-sm mt-1">
                          <FiPackage className="inline mr-1" />
                          Weight: {item.weight}
                        </p>
                      )}

                      <p className="text-gray-500 text-sm mt-1">
                        Qty: {item.quantity}
                      </p>

                      <p className="text-[#D4A63A] font-bold mt-2">
                        Rs.{" "}
                        {(
                          Number(item.price || 0) *
                          Number(item.quantity || 0)
                        ).toLocaleString("en-US")}
                      </p>

                    </div>

                  </div>

                ))}

              </div>

              <div className="border-t border-[#292929] my-6" />

              {/* SUBTOTAL */}

              <div className="flex justify-between text-gray-400">

                <span>
                  Subtotal
                </span>

                <span className="text-white font-semibold">
                  Rs. {cartTotal.toLocaleString("en-US")}
                </span>

              </div>

              {/* DELIVERY */}

              <div className="flex justify-between text-gray-400 mt-4">

                <span className="flex items-center gap-2">
                  <FiTruck className="text-[#D4A63A]" />
                  Delivery
                </span>

                <span className="text-white font-semibold">
                  {deliveryFee === 0
                    ? "FREE"
                    : `Rs. ${deliveryFee.toLocaleString("en-US")}`}
                </span>

              </div>

              <div className="border-t border-[#292929] my-6" />

              {/* TOTAL */}

              <div className="flex justify-between items-center">

                <span className="text-xl font-bold">
                  Total
                </span>

                <span className="text-[#D4A63A] text-3xl font-black">
                  Rs. {total.toLocaleString("en-US")}
                </span>

              </div>

              {/* PLACE ORDER */}

              <button
                type="submit"
                disabled={isSubmitting || cart.length === 0 || isLoadingPaymentMethods || paymentMethods.length === 0 || !paymentMethod}
                className="
                  w-full
                  h-14
                  mt-8
                  bg-[#D4A63A]
                  hover:bg-[#c49326]
                  text-black
                  rounded-xl
                  font-bold
                  transition-all
                  duration-300
                  hover:scale-[1.01]
                  disabled:opacity-60
                  disabled:cursor-not-allowed
                  disabled:hover:scale-100
                  flex
                  items-center
                  justify-center
                  gap-3
                "
              >

                {isSubmitting ? (
                  <>
                    <FiLoader className="animate-spin" size={19} />
                    Placing Order...
                  </>
                ) : (
                  <>
                    Place Order
                  </>
                )}

              </button>

              {/* SECURITY */}

              <div className="flex items-center gap-3 mt-6">

                <div
                  className="
                    w-10
                    h-10
                    rounded-xl
                    bg-[#D4A63A]/10
                    text-[#D4A63A]
                    flex
                    items-center
                    justify-center
                  "
                >
                  <FiShield size={19} />
                </div>

                <div>

                  <p className="text-white text-sm font-semibold">
                    Secure Checkout
                  </p>

                  <p className="text-gray-500 text-xs mt-1">
                    Your information is protected.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </form>

      </div>

    </section>
  );
}

export default Checkout;
