
import { motion } from "framer-motion";

import {
  FiArrowLeft,
  FiArrowRight,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
  FiTruck,
  FiShield,
  FiPackage,
} from "react-icons/fi";

import { Link, useNavigate } from "react-router-dom";
import useCart from "../../hooks/useCart";

function Cart() {
  const navigate = useNavigate();

  const {
    cartItems,
    cartCount,
    cartSubtotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const deliveryFee = cartSubtotal > 0 ? 350 : 0;
  const freeDeliveryLimit = 5000;

  const remainingForFreeDelivery =
    Math.max(0, freeDeliveryLimit - cartSubtotal);

  const grandTotal = cartSubtotal + deliveryFee;

  // Unique key for each product weight
  const getItemKey = (item) =>
    `${item.product_id ?? item.id}_${item.variant_id ?? "default"}`;

  return (
    <section className="min-h-screen bg-[#0f0f0f] text-white py-12 md:py-16">
      <div className="max-w-[1450px] mx-auto px-5 sm:px-8 lg:px-10">

        {/* BACK TO SHOP */}

        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-[#D4A63A] transition duration-300 mb-10"
        >
          <FiArrowLeft size={18} />
          Back to Shop
        </Link>

        {/* PAGE HEADER */}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <p className="uppercase tracking-[6px] text-[#D4A63A] text-sm font-semibold">
            YOUR SHOPPING BAG
          </p>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mt-4">
            <div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black">
                Shopping{" "}
                <span className="text-[#D4A63A]">
                  Cart
                </span>
              </h1>

              <p className="text-gray-500 mt-4 text-base sm:text-lg">
                Review your selected products before checkout.
              </p>
            </div>

            {cartItems.length > 0 && (
              <div className="text-gray-400">
                <span className="text-[#D4A63A] font-bold">
                  {cartCount}
                </span>{" "}
                {cartCount === 1 ? "item" : "items"}
              </div>
            )}
          </div>
        </motion.div>

        {/* EMPTY CART */}

        {cartItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="min-h-[500px] flex items-center justify-center"
          >
            <div className="text-center max-w-lg">

              <div className="w-24 h-24 mx-auto rounded-[30px] bg-[#D4A63A]/10 border border-[#D4A63A]/20 flex items-center justify-center text-[#D4A63A]">
                <FiShoppingBag size={42} />
              </div>

              <h2 className="text-3xl sm:text-4xl font-black mt-8">
                Your Cart is Empty
              </h2>

              <p className="text-gray-500 mt-4 leading-7">
                Looks like you haven't added any products yet.
                Discover our authentic Sri Lankan spices and
                homemade foods.
              </p>

              <Link
                to="/shop"
                className="inline-flex items-center gap-3 mt-8 bg-[#D4A63A] hover:bg-[#c49326] text-black font-bold px-8 py-4 rounded-full transition-all duration-300 hover:scale-105"
              >
                Start Shopping
                <FiArrowRight size={19} />
              </Link>

            </div>
          </motion.div>
        ) : (

          /* CART CONTENT */

          <div className="grid lg:grid-cols-[1fr_390px] gap-8 xl:gap-12">

            {/* LEFT - CART ITEMS */}

            <div>

              {/* CART TOP BAR */}

              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold">
                    Your Products
                  </h2>

                  <p className="text-gray-500 text-sm mt-1">
                    {cartCount}{" "}
                    {cartCount === 1 ? "product" : "products"}{" "}
                    in your cart
                  </p>
                </div>

                <button
                  onClick={clearCart}
                  className="text-sm text-gray-500 hover:text-red-400 transition duration-300"
                >
                  Clear Cart
                </button>
              </div>

              {/* PRODUCT LIST */}

              <div className="space-y-4">

                {cartItems.map((item, index) => {
                  const itemKey = getItemKey(item);

                  const stock = Number(item.stock_quantity ?? 0);
                  const quantity = Number(item.quantity || 0);

                  const isOutOfStock = stock <= 0;
                  const isMaxQuantity =
                    stock > 0 && quantity >= stock;

                  return (
                    <motion.div
                      key={itemKey}
                      initial={{ opacity: 0, y: 25 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.08 }}
                      className="
                        bg-[#181818]
                        border border-[#292929]
                        rounded-[25px]
                        p-4
                        sm:p-5
                        flex
                        flex-col
                        sm:flex-row
                        gap-5
                        hover:border-[#D4A63A]/40
                        transition-all
                        duration-300
                      "
                    >

                      {/* PRODUCT IMAGE */}

                      <div className="relative w-full sm:w-[150px] h-[180px] sm:h-[150px] shrink-0 overflow-hidden rounded-2xl bg-[#111]">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* PRODUCT DETAILS */}

                      <div className="flex-1 flex flex-col justify-between">

                        <div>
                          <div className="flex items-start justify-between gap-4">

                            <div>
                              {item.category && (
                                <p className="text-[#D4A63A] text-xs uppercase tracking-[2px] font-semibold mb-2">
                                  {item.category}
                                </p>
                              )}

                              <h3 className="text-xl sm:text-2xl font-bold">
                                {item.name}
                              </h3>

                              {/* SELECTED WEIGHT */}

                              {item.weight && (
                                <div className="mt-3">
                                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#D4A63A]/10 border border-[#D4A63A]/30 text-[#D4A63A] text-sm font-semibold">
                                    <FiPackage size={15} />
                                    Weight: {item.weight}
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* REMOVE */}

                            <button
                              onClick={() =>
                                removeFromCart(
                                  item.product_id ?? item.id,
                                  item.variant_id ?? null
                                )
                              }
                              className="
                                w-10
                                h-10
                                rounded-xl
                                bg-[#222]
                                text-gray-500
                                hover:bg-red-500/10
                                hover:text-red-400
                                flex
                                items-center
                                justify-center
                                transition
                                duration-300
                                shrink-0
                              "
                              aria-label="Remove product"
                            >
                              <FiTrash2 size={18} />
                            </button>

                          </div>

                          <p className="text-gray-500 text-sm mt-3">
                            Premium quality • Authentic Sri Lankan taste
                          </p>

                          {stock > 0 && (
                            <p className="text-gray-500 text-xs mt-2">
                              Available stock: {stock}
                            </p>
                          )}

                          {isOutOfStock && (
                            <p className="text-red-400 text-xs mt-2">
                              Currently out of stock
                            </p>
                          )}
                        </div>

                        {/* BOTTOM */}

                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mt-6">

                          {/* QUANTITY */}

                          <div>
                            <p className="text-gray-500 text-xs uppercase tracking-[2px] mb-2">
                              Quantity
                            </p>

                            <div className="inline-flex items-center bg-[#111] border border-[#303030] rounded-xl overflow-hidden">

                              <button
                                onClick={() =>
                                  decreaseQuantity(
                                    item.product_id ?? item.id,
                                    item.variant_id ?? null
                                  )
                                }
                                disabled={quantity <= 1}
                                className="
                                  w-11
                                  h-11
                                  flex
                                  items-center
                                  justify-center
                                  text-gray-400
                                  hover:text-[#D4A63A]
                                  hover:bg-[#D4A63A]/10
                                  transition
                                  disabled:opacity-30
                                  disabled:cursor-not-allowed
                                "
                              >
                                <FiMinus size={16} />
                              </button>

                              <span className="w-12 text-center font-bold">
                                {quantity}
                              </span>

                              <button
                                onClick={() =>
                                  increaseQuantity(
                                    item.product_id ?? item.id,
                                    item.variant_id ?? null
                                  )
                                }
                                disabled={isMaxQuantity || isOutOfStock}
                                className="
                                  w-11
                                  h-11
                                  flex
                                  items-center
                                  justify-center
                                  text-gray-400
                                  hover:text-[#D4A63A]
                                  hover:bg-[#D4A63A]/10
                                  transition
                                  disabled:opacity-30
                                  disabled:cursor-not-allowed
                                "
                              >
                                <FiPlus size={16} />
                              </button>

                            </div>

                            {isMaxQuantity && (
                              <p className="text-xs text-orange-400 mt-2">
                                Maximum available quantity reached
                              </p>
                            )}
                          </div>

                          {/* PRICE */}

                          <div className="sm:text-right">

                            <p className="text-gray-500 text-sm">
                              Rs.{" "}
                              {Number(item.price || 0).toLocaleString(
                                "en-US"
                              )}{" "}
                              each
                            </p>

                            {Number(item.normal_price || 0) >
                              Number(item.price || 0) && (
                              <p className="text-gray-600 text-xs line-through mt-1">
                                Rs.{" "}
                                {Number(item.normal_price).toLocaleString(
                                  "en-US"
                                )}
                              </p>
                            )}

                            <p className="text-[#D4A63A] text-2xl font-black mt-1">
                              Rs.{" "}
                              {(
                                Number(item.price || 0) *
                                quantity
                              ).toLocaleString("en-US")}
                            </p>

                          </div>

                        </div>
                      </div>
                    </motion.div>
                  );
                })}

              </div>

              {/* FREE DELIVERY MESSAGE */}

              {cartSubtotal < freeDeliveryLimit && (
                <div className="mt-6 bg-[#D4A63A]/5 border border-[#D4A63A]/10 rounded-2xl p-5">
                  <div className="flex items-start gap-4">

                    <div className="w-10 h-10 rounded-xl bg-[#D4A63A]/10 text-[#D4A63A] flex items-center justify-center shrink-0">
                      <FiTruck size={20} />
                    </div>

                    <div>
                      <p className="text-white font-semibold">
                        Almost there! 🚚
                      </p>

                      <p className="text-gray-500 text-sm mt-1 leading-6">
                        Add{" "}
                        <span className="text-[#D4A63A] font-semibold">
                          Rs.{" "}
                          {remainingForFreeDelivery.toLocaleString(
                            "en-US"
                          )}
                        </span>{" "}
                        more to qualify for free delivery.
                      </p>
                    </div>

                  </div>
                </div>
              )}

              {cartSubtotal >= freeDeliveryLimit && (
                <div className="mt-6 bg-[#D4A63A]/5 border border-[#D4A63A]/20 rounded-2xl p-5">
                  <div className="flex items-center gap-4">

                    <div className="w-10 h-10 rounded-xl bg-[#D4A63A]/10 text-[#D4A63A] flex items-center justify-center">
                      <FiTruck size={20} />
                    </div>

                    <p className="text-gray-300">
                      🎉 You qualify for{" "}
                      <span className="text-[#D4A63A] font-bold">
                        FREE DELIVERY
                      </span>
                    </p>

                  </div>
                </div>
              )}

            </div>

            {/* RIGHT - ORDER SUMMARY */}

            <div>
              <div
                className="
                  lg:sticky
                  lg:top-24
                  bg-[#181818]
                  border border-[#292929]
                  rounded-[30px]
                  p-6
                  sm:p-8
                "
              >

                <h2 className="text-2xl font-bold">
                  Order Summary
                </h2>

                <div className="h-px bg-[#292929] my-6" />

                {/* SUBTOTAL */}

                <div className="flex items-center justify-between text-gray-400">
                  <span>Subtotal</span>

                  <span className="text-white font-semibold">
                    Rs.{" "}
                    {cartSubtotal.toLocaleString("en-US")}
                  </span>
                </div>

                {/* DELIVERY */}

                <div className="flex items-center justify-between text-gray-400 mt-4">
                  <span>Delivery</span>

                  <span
                    className={
                      deliveryFee === 0
                        ? "text-[#D4A63A] font-semibold"
                        : "text-white font-semibold"
                    }
                  >
                    {deliveryFee === 0
                      ? "FREE"
                      : `Rs. ${deliveryFee.toLocaleString("en-US")}`}
                  </span>
                </div>

                <div className="h-px bg-[#292929] my-6" />

                {/* TOTAL */}

                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold">
                    Total
                  </span>

                  <span className="text-[#D4A63A] text-3xl font-black">
                    Rs.{" "}
                    {grandTotal.toLocaleString("en-US")}
                  </span>
                </div>

                {/* CHECKOUT */}

                <button
                  onClick={() => navigate("/checkout")}
                  className="
                    w-full
                    mt-7
                    h-14
                    bg-[#D4A63A]
                    hover:bg-[#c49326]
                    text-black
                    font-bold
                    rounded-2xl
                    flex
                    items-center
                    justify-center
                    gap-3
                    transition-all
                    duration-300
                    hover:scale-[1.02]
                  "
                >
                  Proceed to Checkout
                  <FiArrowRight size={19} />
                </button>

                {/* CONTINUE SHOPPING */}

                <Link
                  to="/shop"
                  className="
                    w-full
                    mt-3
                    h-14
                    border
                    border-[#333]
                    hover:border-[#D4A63A]
                    text-gray-300
                    hover:text-[#D4A63A]
                    rounded-2xl
                    flex
                    items-center
                    justify-center
                    gap-2
                    transition
                    duration-300
                  "
                >
                  <FiArrowLeft size={17} />
                  Continue Shopping
                </Link>

                {/* TRUST FEATURES */}

                <div className="grid grid-cols-3 gap-2 mt-8">

                  <div className="text-center">
                    <div className="w-10 h-10 mx-auto rounded-xl bg-[#D4A63A]/10 text-[#D4A63A] flex items-center justify-center">
                      <FiShield size={18} />
                    </div>

                    <p className="text-[10px] sm:text-xs text-gray-500 mt-2">
                      Secure
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="w-10 h-10 mx-auto rounded-xl bg-[#D4A63A]/10 text-[#D4A63A] flex items-center justify-center">
                      <FiTruck size={18} />
                    </div>

                    <p className="text-[10px] sm:text-xs text-gray-500 mt-2">
                      Delivery
                    </p>
                  </div>

                  <div className="text-center">
                    <div className="w-10 h-10 mx-auto rounded-xl bg-[#D4A63A]/10 text-[#D4A63A] flex items-center justify-center">
                      <FiPackage size={18} />
                    </div>

                    <p className="text-[10px] sm:text-xs text-gray-500 mt-2">
                      Quality
                    </p>
                  </div>

                </div>

              </div>
            </div>

          </div>
        )}

      </div>
    </section>
  );
}

export default Cart;
