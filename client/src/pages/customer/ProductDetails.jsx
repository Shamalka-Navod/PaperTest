
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import useCart from "../../hooks/useCart";
import api from "../../services/api";

import {
  FiArrowLeft,
  FiHeart,
  FiShoppingCart,
  FiMinus,
  FiPlus,
  FiCheck,
  FiTruck,
  FiShield,
} from "react-icons/fi";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [wishlist, setWishlist] = useState(false);
  const [selectedWeight, setSelectedWeight] = useState("");

  // =====================================
  // IMAGE URL
  // =====================================

  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) return image;

    const serverUrl = api.defaults.baseURL.replace(/\/api\/?$/, "");

    return `${serverUrl}${image.startsWith("/") ? image : `/${image}`}`;
  };

  // =====================================
  // FETCH PRODUCT
  // =====================================

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setQuantity(1);
        setSelectedWeight("");

        const response = await api.get(`/products/store/${id}`);

        if (!response.data.success || !response.data.product) {
          setError("Product not found.");
          return;
        }

        const selectedProduct = response.data.product;

        setProduct(selectedProduct);

        // Select first active variant by default
        const activeVariants = (selectedProduct.variants || []).filter(
          (variant) =>
            variant.status === "active" &&
            Number(variant.stock_quantity) > 0
        );

        if (activeVariants.length > 0) {
          setSelectedWeight(activeVariants[0].weight);
        }
      } catch (err) {
        console.error("Product Details Error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load product details. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // =====================================
  // ACTIVE VARIANTS
  // =====================================

  const activeVariants = useMemo(() => {
    if (!product?.variants) return [];

    return product.variants.filter(
      (variant) => variant.status === "active"
    );
  }, [product]);

  // =====================================
  // SELECTED VARIANT
  // =====================================

  const selectedVariant = useMemo(() => {
    if (!activeVariants.length) return null;

    return (
      activeVariants.find(
        (variant) => variant.weight === selectedWeight
      ) || null
    );
  }, [activeVariants, selectedWeight]);

  // =====================================
  // PRICE AND STOCK
  // =====================================

  const normalPrice = selectedVariant
    ? Number(selectedVariant.price)
    : product
      ? Number(product.price)
      : 0;

  const discountPrice = selectedVariant
    ? selectedVariant.discount_price
    : product?.discount_price;

  const currentPrice =
    discountPrice !== null &&
    discountPrice !== undefined &&
    discountPrice !== "" &&
    Number(discountPrice) > 0 &&
    Number(discountPrice) < normalPrice
      ? Number(discountPrice)
      : normalPrice;

  const stock = selectedVariant
    ? Number(selectedVariant.stock_quantity || 0)
    : product
      ? Number(product.stock_quantity || 0)
      : 0;

  const hasVariants = activeVariants.length > 0;

  const discountPercentage =
    normalPrice > currentPrice && normalPrice > 0
      ? Math.round(
          ((normalPrice - currentPrice) / normalPrice) * 100
        )
      : 0;

  // =====================================
  // CHANGE WEIGHT
  // =====================================

  const handleWeightChange = (variant) => {
    setSelectedWeight(variant.weight);
    setQuantity(1);
  };

  // =====================================
  // CART PRODUCT
  // =====================================

  const createCartProduct = () => {
    if (!product || stock <= 0) return null;

    return {
      ...product,

      // Keep original product ID
      id: product.id,
      product_id: product.id,

      // Selected variant details
      variant_id: selectedVariant?.id || null,
      weight: selectedVariant?.weight || null,

      name: product.name,

      // Selected variant price
      price: currentPrice,
      normal_price: normalPrice,
      discount_price:
        selectedVariant?.discount_price ??
        product.discount_price,

      image: getImageUrl(product.image),
      category: product.category_name,

      // Selected variant stock
      stock_quantity: stock,
    };
  };

  // =====================================
  // ADD TO CART
  // =====================================

  const handleAddToCart = () => {
    if (!product || stock <= 0) return;

    if (hasVariants && !selectedVariant) {
      setError("Please select an available product weight.");
      return;
    }

    const cartProduct = createCartProduct();

    if (!cartProduct) return;

    addToCart(cartProduct, quantity);
    navigate("/cart");
  };

  // =====================================
  // BUY NOW
  // =====================================

  const handleBuyNow = () => {
    if (!product || stock <= 0) return;

    if (hasVariants && !selectedVariant) {
      setError("Please select an available product weight.");
      return;
    }

    const cartProduct = createCartProduct();

    if (!cartProduct) return;

    addToCart(cartProduct, quantity);
    navigate("/checkout");
  };

  // =====================================
  // QUANTITY
  // =====================================

  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const increaseQuantity = () => {
    setQuantity((current) => Math.min(stock, current + 1));
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <section className="min-h-screen bg-[#0f0f0f] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#D4A63A] border-t-transparent rounded-full animate-spin mx-auto" />

          <p className="text-gray-400 mt-5">
            Loading product details...
          </p>
        </div>
      </section>
    );
  }

  // =====================================
  // ERROR / PRODUCT NOT FOUND
  // =====================================

  if (error && !product || !product) {
    return (
      <section className="min-h-screen bg-[#0f0f0f] text-white flex items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-4xl font-black">
            Product Not Found
          </h1>

          <p className="text-gray-500 mt-4">
            {error || "Sorry, this product doesn't exist."}
          </p>

          <button
            onClick={() => navigate("/shop")}
            className="mt-8 bg-[#D4A63A] text-black px-8 py-3 rounded-xl font-bold hover:bg-[#c49326] transition"
          >
            Back to Shop
          </button>
        </div>
      </section>
    );
  }

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <section className="min-h-screen bg-[#0f0f0f] text-white py-10 md:py-16">
      <div className="max-w-[1400px] mx-auto px-5 md:px-8">

        {/* BACK TO SHOP */}

        <button
          onClick={() => navigate("/shop")}
          className="flex items-center gap-2 text-gray-400 hover:text-[#D4A63A] transition mb-8"
        >
          <FiArrowLeft size={20} />
          Back to Shop
        </button>

        {/* MAIN PRODUCT AREA */}

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">

          {/* PRODUCT IMAGE */}

          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-[#D4A63A]/10 rounded-full blur-3xl" />

            <div className="relative bg-[#181818] border border-[#292929] rounded-[30px] overflow-hidden">

              <img
                src={getImageUrl(product.image)}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="w-full h-[380px] sm:h-[450px] md:h-[550px] object-contain bg-[#111]"
              />

              {discountPercentage > 0 && (
                <span className="absolute top-5 left-5 bg-red-600 text-white px-4 py-2 rounded-full text-sm font-bold">
                  {discountPercentage}% OFF
                </span>
              )}

              {/* WISHLIST */}

              <button
                onClick={() => setWishlist((value) => !value)}
                className={`absolute top-5 right-5 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                  wishlist
                    ? "bg-[#D4A63A] text-black"
                    : "bg-black/70 text-white hover:bg-[#D4A63A] hover:text-black"
                }`}
              >
                <FiHeart
                  size={22}
                  fill={wishlist ? "currentColor" : "none"}
                />
              </button>
            </div>
          </motion.div>

          {/* PRODUCT INFORMATION */}

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >

            {/* CATEGORY */}

            <p className="uppercase tracking-[5px] text-[#D4A63A] text-sm font-semibold">
              {product.category_name || "Peper Taste"}
            </p>

            {/* NAME */}

            <h1 className="text-4xl md:text-5xl font-black mt-5 leading-tight">
              {product.name}
            </h1>

            {/* QUALITY */}

            <div className="flex items-center gap-3 mt-5">
              <span className="text-[#D4A63A] tracking-[2px]">
                ★★★★★
              </span>

              <span className="text-gray-500">
                Premium Quality
              </span>
            </div>

            {/* WEIGHT SELECTOR */}

            {activeVariants.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg">
                    Select Weight
                  </h3>

                  {selectedVariant && (
                    <span className="text-[#D4A63A] text-sm">
                      Selected: {selectedVariant.weight}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {activeVariants.map((variant) => {
                    const isSelected =
                      selectedWeight === variant.weight;

                    const outOfStock =
                      Number(variant.stock_quantity) <= 0;

                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={outOfStock}
                        onClick={() => handleWeightChange(variant)}
                        className={`relative py-4 px-2 rounded-xl border font-bold transition-all ${
                          isSelected
                            ? "border-[#D4A63A] bg-[#D4A63A]/15 text-[#D4A63A]"
                            : "border-[#333] bg-[#181818] text-gray-300 hover:border-[#D4A63A]"
                        } disabled:opacity-40 disabled:cursor-not-allowed`}
                      >
                        {variant.weight}

                        {isSelected && (
                          <span className="block text-xs mt-1">
                            Selected
                          </span>
                        )}

                        {outOfStock && (
                          <span className="block text-[10px] text-red-400 mt-1">
                            Out of stock
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PRICE */}

            <div className="mt-7 flex flex-wrap items-center gap-3">

              <span className="text-[#D4A63A] text-4xl font-black">
                Rs. {currentPrice.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>

              {discountPercentage > 0 && (
                <>
                  <span className="text-gray-500 text-lg line-through">
                    Rs. {normalPrice.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>

                  <span className="bg-red-500/10 text-red-400 px-3 py-1 rounded-lg text-sm font-bold">
                    Save {discountPercentage}%
                  </span>
                </>
              )}
            </div>

            {selectedVariant && (
              <p className="text-gray-500 text-sm mt-2">
                Price for {selectedVariant.weight}
              </p>
            )}

            {/* DESCRIPTION */}

            <p className="text-gray-400 text-lg leading-8 mt-7 max-w-2xl">
              {product.description ||
                "Discover authentic Sri Lankan flavours with Peper Taste premium quality products."}
            </p>

            {/* STOCK */}

            <div className="mt-7">
              {stock > 0 ? (
                <p className="text-green-400 font-semibold flex items-center gap-2">
                  <FiCheck />
                  {stock} items available
                </p>
              ) : (
                <p className="text-red-400 font-semibold">
                  Out of Stock
                </p>
              )}
            </div>

            {/* SELECTED VARIANT MESSAGE */}

            {activeVariants.length > 0 && !selectedVariant && (
              <p className="text-yellow-400 text-sm mt-3">
                Please select an available weight.
              </p>
            )}

            <div className="border-t border-[#292929] my-8" />

            {/* QUANTITY */}

            <p className="font-semibold mb-4">
              Quantity
            </p>

            <div className="flex items-center">

              <button
                onClick={decreaseQuantity}
                disabled={quantity <= 1 || stock <= 0}
                className="w-12 h-12 bg-[#1c1c1c] border border-[#333] rounded-l-xl flex items-center justify-center hover:border-[#D4A63A] hover:text-[#D4A63A] disabled:opacity-40"
              >
                <FiMinus />
              </button>

              <div className="w-16 h-12 bg-[#1c1c1c] border-y border-[#333] flex items-center justify-center font-bold">
                {quantity}
              </div>

              <button
                onClick={increaseQuantity}
                disabled={quantity >= stock || stock <= 0}
                className="w-12 h-12 bg-[#1c1c1c] border border-[#333] rounded-r-xl flex items-center justify-center hover:border-[#D4A63A] hover:text-[#D4A63A] disabled:opacity-40"
              >
                <FiPlus />
              </button>
            </div>

            {/* TOTAL */}

            <p className="text-gray-400 mt-5">
              Total:

              <span className="text-[#D4A63A] font-bold ml-2">
                Rs. {(currentPrice * quantity).toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </p>

            {/* BUTTONS */}

            <div className="flex flex-col sm:flex-row gap-4 mt-8">

              <button
                onClick={handleAddToCart}
                disabled={
                  stock <= 0 ||
                  (activeVariants.length > 0 && !selectedVariant)
                }
                className="flex-1 h-14 border border-[#D4A63A] text-[#D4A63A] rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-[#D4A63A] hover:text-black transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FiShoppingCart size={21} />
                Add to Cart
              </button>

              <button
                onClick={handleBuyNow}
                disabled={
                  stock <= 0 ||
                  (activeVariants.length > 0 && !selectedVariant)
                }
                className="flex-1 h-14 bg-[#D4A63A] text-black rounded-xl font-bold hover:bg-[#c49326] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>

            {/* FEATURES */}

            <div className="grid grid-cols-3 gap-3 mt-10">

              <div className="bg-[#181818] border border-[#292929] rounded-2xl p-4">
                <FiTruck className="text-[#D4A63A]" size={23} />

                <p className="font-semibold mt-3 text-sm">
                  Islandwide
                </p>

                <p className="text-gray-500 text-xs mt-1">
                  Delivery
                </p>
              </div>

              <div className="bg-[#181818] border border-[#292929] rounded-2xl p-4">
                <FiShield className="text-[#D4A63A]" size={23} />

                <p className="font-semibold mt-3 text-sm">
                  Premium
                </p>

                <p className="text-gray-500 text-xs mt-1">
                  Quality
                </p>
              </div>

              <div className="bg-[#181818] border border-[#292929] rounded-2xl p-4">
                <FiCheck className="text-[#D4A63A]" size={23} />

                <p className="font-semibold mt-3 text-sm">
                  Fresh
                </p>

                <p className="text-gray-500 text-xs mt-1">
                  Products
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ABOUT PRODUCT */}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mt-16 md:mt-20 bg-[#181818] border border-[#292929] rounded-[30px] p-7 md:p-10"
        >
          <h2 className="text-2xl md:text-3xl font-bold">
            About This Product
          </h2>

          <p className="text-gray-400 leading-8 mt-5 max-w-4xl">
            At Peper Taste, we focus on delivering authentic Sri Lankan
            flavours using carefully selected ingredients. Every product
            is hygienically prepared and packed to maintain freshness,
            quality and taste.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mt-8">

            <div className="flex items-center gap-3 text-gray-300">
              <FiCheck className="text-[#D4A63A]" />
              Premium quality ingredients
            </div>

            <div className="flex items-center gap-3 text-gray-300">
              <FiCheck className="text-[#D4A63A]" />
              Hygienically prepared
            </div>

            <div className="flex items-center gap-3 text-gray-300">
              <FiCheck className="text-[#D4A63A]" />
              Secure packaging
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default ProductDetails;
