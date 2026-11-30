
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FiSearch,
  FiHeart,
  FiShoppingBag,
  FiChevronDown,
  FiStar,
  FiArrowLeft,
  FiRefreshCw,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

// Convert backend image path into a browser URL
const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `http://localhost:5000${image.startsWith("/") ? "" : "/"}${image}`;
};

// Selling price = discount price when available
const getSellingPrice = (product) => {
  const discount = Number(product.discount_price);

  return product.discount_price !== null &&
    product.discount_price !== "" &&
    Number.isFinite(discount) &&
    discount > 0
    ? discount
    : Number(product.price || 0);
};

function Shop() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All Products");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("Featured");
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================================
  // LOAD PRODUCTS FROM DATABASE
  // =========================================

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products/store");

      if (response.data.success) {
        const formattedProducts = response.data.products.map((product) => ({
          ...product,
          category: product.category_name || "Other",
          image: getImageUrl(product.image),
          rating: 5,
          badge:
            product.discount_price !== null &&
            product.discount_price !== ""
              ? "Special Offer"
              : "Premium",
        }));

        setProducts(formattedProducts);
      } else {
        setProducts([]);
        setError("Unable to load products.");
      }
    } catch (err) {
      console.error("Fetch Products Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to connect to the product server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // =========================================
  // DYNAMIC CATEGORIES
  // =========================================

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        products
          .map((product) => product.category)
          .filter(Boolean)
      ),
    ];

    return ["All Products", ...uniqueCategories];
  }, [products]);

  // If selected category disappears, reset filter
  useEffect(() => {
    if (!categories.includes(activeCategory)) {
      setActiveCategory("All Products");
    }
  }, [categories, activeCategory]);

  // =========================================
  // WISHLIST
  // =========================================

  const toggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // =========================================
  // SEARCH + CATEGORY + SORT
  // =========================================

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const categoryMatch =
        activeCategory === "All Products" ||
        product.category === activeCategory;

      const searchMatch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      return categoryMatch && searchMatch;
    });

    if (sortBy === "Price: Low to High") {
      result.sort(
        (a, b) => getSellingPrice(a) - getSellingPrice(b)
      );
    }

    if (sortBy === "Price: High to Low") {
      result.sort(
        (a, b) => getSellingPrice(b) - getSellingPrice(a)
      );
    }

    if (sortBy === "Name: A-Z") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    if (sortBy === "Rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, activeCategory, search, sortBy]);

  // =========================================
  // ADD TO CART
  // =========================================

  const addToCart = (product) => {
    if (Number(product.stock_quantity) <= 0) {
      alert("This product is currently out of stock.");
      return;
    }

    const existingCart =
      JSON.parse(localStorage.getItem("cart")) || [];

    const existingProduct = existingCart.find(
      (item) => Number(item.id) === Number(product.id)
    );

    if (
      existingProduct &&
      Number(existingProduct.quantity || 1) >=
        Number(product.stock_quantity)
    ) {
      alert("Sorry, available stock limit reached.");
      return;
    }

    let updatedCart;

    // Use selling price for cart calculations
    const cartProduct = {
      ...product,
      normalPrice: Number(product.price),
      price: getSellingPrice(product),
      sellingPrice: getSellingPrice(product),
    };

    if (existingProduct) {
      updatedCart = existingCart.map((item) =>
        Number(item.id) === Number(product.id)
          ? {
              ...item,
              ...cartProduct,
              quantity: (item.quantity || 1) + 1,
            }
          : item
      );
    } else {
      updatedCart = [
        ...existingCart,
        {
          ...cartProduct,
          quantity: 1,
        },
      ];
    }

    localStorage.setItem("cart", JSON.stringify(updatedCart));

    alert(`${product.name} added to cart!`);
  };

  // =========================================
  // PRODUCT DETAILS
  // =========================================

  const openProduct = (product) => {
    navigate(`/products/${product.id}`, {
      state: {
        product: {
          ...product,
          sellingPrice: getSellingPrice(product),
        },
      },
    });
  };

  // =========================================
  // PRICE FORMAT
  // =========================================

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-LK", {
      maximumFractionDigits: 2,
    });

  // =========================================
  // UI
  // =========================================

  return (
    <section className="min-h-screen bg-[#0f0f0f] text-white py-24">
      <div className="max-w-[1500px] mx-auto px-6 lg:px-10">

        {/* BACK TO HOME */}
        <div className="mb-10">
          <button
            onClick={() => navigate("/home")}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#333] bg-[#191919] text-gray-300 hover:border-[#D4A63A] hover:text-[#D4A63A] transition-all duration-300 font-medium"
          >
            <FiArrowLeft size={18} />
            Back to Home
          </button>
        </div>

        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-4xl mx-auto"
        >
          <p className="uppercase tracking-[8px] text-[#D4A63A] font-semibold">
            PEPER TASTE
          </p>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black mt-5">
            Shop Our{" "}
            <span className="text-[#D4A63A]">Products</span>
          </h1>

          <p className="text-gray-400 text-lg mt-7 leading-8">
            Discover authentic Sri Lankan spices, homemade foods
            and premium products prepared with care.
          </p>
        </motion.div>

        {/* SEARCH + SORT */}
        <div className="mt-16 flex flex-col lg:flex-row gap-5 justify-between">

          <div className="relative w-full lg:max-w-[600px]">
            <FiSearch
              className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500"
              size={21}
            />

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-14 bg-[#191919] border border-[#303030] rounded-2xl pl-14 pr-5 text-white placeholder:text-gray-500 outline-none focus:border-[#D4A63A] transition"
            />
          </div>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none w-full lg:w-60 h-14 bg-[#191919] border border-[#303030] rounded-2xl px-5 pr-12 text-gray-300 outline-none focus:border-[#D4A63A] cursor-pointer"
            >
              <option>Featured</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Name: A-Z</option>
              <option>Rating</option>
            </select>

            <FiChevronDown
              className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500"
              size={19}
            />
          </div>
        </div>

        {/* CATEGORY BUTTONS */}
        <div className="flex gap-3 flex-wrap mt-7">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-6 py-3 rounded-full border text-sm font-medium transition-all duration-300 ${
                activeCategory === category
                  ? "bg-[#D4A63A] text-black border-[#D4A63A]"
                  : "bg-[#191919] text-gray-400 border-[#303030] hover:border-[#D4A63A] hover:text-[#D4A63A]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* PRODUCT COUNT */}
        <div className="mt-12">
          <p className="text-gray-500 text-sm">
            Showing{" "}
            <span className="text-[#D4A63A]">
              {filteredProducts.length}
            </span>{" "}
            products
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="min-h-[350px] flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-[#D4A63A]/30 border-t-[#D4A63A] rounded-full animate-spin" />
            <p className="text-gray-400 mt-5">Loading products...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="min-h-[350px] flex flex-col items-center justify-center text-center">
            <p className="text-red-400 text-lg font-semibold">
              {error}
            </p>

            <button
              onClick={fetchProducts}
              className="mt-6 flex items-center gap-2 bg-[#D4A63A] text-black font-bold px-7 py-3 rounded-full hover:bg-[#bf8d22] transition"
            >
              <FiRefreshCw />
              Try Again
            </button>
          </div>
        )}

        {/* PRODUCTS GRID */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-7">

            {filteredProducts.map((product, index) => {
              const normalPrice = Number(product.price || 0);
              const sellingPrice = getSellingPrice(product);
              const hasDiscount = sellingPrice < normalPrice;
              const outOfStock = Number(product.stock_quantity) <= 0;

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: index * 0.05,
                    duration: 0.5,
                  }}
                  whileHover={{ y: -7 }}
                  className="group bg-[#191919] border border-[#2d2d2d] rounded-[28px] overflow-hidden hover:border-[#D4A63A]/60 transition-all duration-500"
                >
                  {/* IMAGE */}
                  <div
                    onClick={() => openProduct(product)}
                    className="relative h-[330px] bg-[#111] overflow-hidden cursor-pointer"
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        No Image
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                    {/* CATEGORY */}
                    <div className="absolute left-4 bottom-4 bg-black/80 backdrop-blur-md border border-[#D4A63A]/30 text-[#D4A63A] text-xs font-semibold px-4 py-2 rounded-full">
                      {product.category}
                    </div>

                    {/* DISCOUNT BADGE */}
                    {hasDiscount && (
                      <div className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-3 py-2 rounded-full">
                        SALE
                      </div>
                    )}

                    {/* WISHLIST */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                      className={`absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition ${
                        wishlist.includes(product.id)
                          ? "bg-[#D4A63A] text-black border-[#D4A63A]"
                          : "bg-black/50 text-white border-white/20 hover:border-[#D4A63A] hover:text-[#D4A63A]"
                      }`}
                    >
                      <FiHeart
                        size={20}
                        fill={
                          wishlist.includes(product.id)
                            ? "currentColor"
                            : "none"
                        }
                      />
                    </button>
                  </div>

                  {/* PRODUCT INFO */}
                  <div className="p-5">

                    {/* RATING */}
                    <div className="flex items-center gap-1 text-[#D4A63A]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FiStar
                          key={star}
                          size={14}
                          fill="currentColor"
                        />
                      ))}
                    </div>

                    {/* NAME */}
                    <h3
                      onClick={() => openProduct(product)}
                      className="text-white text-lg font-bold mt-3 cursor-pointer hover:text-[#D4A63A] transition"
                    >
                      {product.name}
                    </h3>

                    {/* STOCK */}
                    <p className={`text-xs mt-2 ${
                      outOfStock ? "text-red-400" : "text-green-400"
                    }`}>
                      {outOfStock
                        ? "Out of Stock"
                        : `${product.stock_quantity} available`}
                    </p>

                    {/* PRICE + CART */}
                    <div className="flex items-center justify-between mt-5 gap-3">
                      <div>
                        <p className="text-[#D4A63A] text-xl font-black">
                          Rs. {formatPrice(sellingPrice)}
                        </p>

                        {hasDiscount && (
                          <p className="text-gray-500 text-sm line-through">
                            Rs. {formatPrice(normalPrice)}
                          </p>
                        )}
                      </div>

                      <button
                        onClick={() => addToCart(product)}
                        disabled={outOfStock}
                        title={outOfStock ? "Out of stock" : "Add to cart"}
                        className="w-11 h-11 rounded-xl bg-[#D4A63A] text-black flex items-center justify-center hover:bg-[#bf8d22] hover:scale-105 transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                      >
                        <FiShoppingBag size={19} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* NO PRODUCTS */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="min-h-[350px] flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-full bg-[#D4A63A]/10 text-[#D4A63A] flex items-center justify-center mb-6">
              <FiSearch size={30} />
            </div>

            <h2 className="text-white text-2xl font-bold">
              No products found
            </h2>

            <p className="text-gray-500 mt-3">
              Try another category or search term.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setActiveCategory("All Products");
              }}
              className="mt-6 bg-[#D4A63A] text-black font-bold px-7 py-3 rounded-full hover:bg-[#bf8d22] transition"
            >
              View All Products
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Shop;
