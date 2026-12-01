
import { useEffect, useMemo, useState } from "react";
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
  FiPackage,
  FiCheckCircle,
  FiAlertCircle,
  FiX,
  FiUpload,
  FiImage,
} from "react-icons/fi";
import api from "../../services/api";

// Available product weights
const WEIGHT_OPTIONS = ["25g", "50g", "100g", "250g", "500g", "1kg"];

// Initial form
const initialForm = {
  category_id: "",
  name: "",
  description: "",
  variants: [],
  status: "active",
  image: null,
};

// Image URL
const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `http://localhost:5000${image.startsWith("/") ? "" : "/"}${image}`;
};

// Currency formatter
const formatPrice = (value) =>
  Number(value || 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [preview, setPreview] = useState("");

  // =====================================
  // LOAD PRODUCTS AND CATEGORIES
  // =====================================

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productResponse, categoryResponse] = await Promise.all([
        api.get("/products"),
        api.get("/categories"),
      ]);

      if (productResponse.data.success) {
        setProducts(productResponse.data.products || []);
      }

      if (categoryResponse.data.success) {
        setCategories(categoryResponse.data.categories || []);
      }
    } catch (err) {
      console.error("Fetch Products Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load products. Please check your admin login."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // =====================================
  // NOTIFICATIONS
  // =====================================

  const showSuccess = (message) => {
    setSuccess(message);
    setError("");

    setTimeout(() => setSuccess(""), 4000);
  };

  const showError = (message) => {
    setError(message);
    setSuccess("");
  };

  // =====================================
  // MODAL HANDLING
  // =====================================

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...initialForm, variants: [] });
    setPreview("");
    setModalOpen(true);
    setError("");
  };

  const openEditModal = (product) => {
    setEditingId(product.id);

    setForm({
      category_id: product.category_id || "",
      name: product.name || "",
      description: product.description || "",

      variants: (product.variants || []).map((variant) => ({
        weight: variant.weight,
        product_code: variant.product_code || variant.product_number || "",
        price: String(variant.price),
        discount_price: variant.discount_price ?? "",
        stock_quantity: String(variant.stock_quantity ?? 0),
        status: variant.status || "active",
      })),

      status: product.status || "active",
      image: null,
    });

    setPreview(getImageUrl(product.image));
    setModalOpen(true);
    setError("");
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm({ ...initialForm, variants: [] });
    setPreview("");
    setError("");
  };

  // =====================================
  // FORM INPUT HANDLING
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================
  // WEIGHT VARIANT HANDLING
  // =====================================

  const toggleVariant = (weight) => {
    setForm((prev) => {
      const exists = prev.variants.some(
        (variant) => variant.weight === weight
      );

      if (exists) {
        return {
          ...prev,
          variants: prev.variants.filter(
            (variant) => variant.weight !== weight
          ),
        };
      }

      return {
        ...prev,
        variants: [
          ...prev.variants,
          {
            weight,
            product_code: "",
            price: "",
            discount_price: "",
            stock_quantity: "0",
            status: "active",
          },
        ],
      };
    });

    setError("");
  };

  const updateVariant = (weight, field, value) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((variant) =>
        variant.weight === weight
          ? { ...variant, [field]: value }
          : variant
      ),
    }));
  };

  const isWeightSelected = (weight) =>
    form.variants.some((variant) => variant.weight === weight);

  // =====================================
  // IMAGE HANDLING
  // =====================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      showError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setForm((prev) => ({
      ...prev,
      image: file,
    }));

    setPreview(URL.createObjectURL(file));
    setError("");
  };

  // =====================================
  // VALIDATE VARIANTS
  // =====================================

  const validateVariants = () => {
    if (form.variants.length === 0) {
      showError("Please select at least one product weight.");
      return false;
    }

    for (const variant of form.variants) {
      const productCode = String(variant.product_code || "").trim();
      if (!productCode) {
        showError(`Enter the existing Product Number for ${variant.weight}.`);
        return false;
      }

      const duplicateCode = products.some((product) =>
        (product.variants || []).some((existingVariant) =>
          String(existingVariant.product_code || existingVariant.product_number || "").trim().toLowerCase() === productCode.toLowerCase() &&
          !(editingId === product.id && existingVariant.weight === variant.weight)
        )
      );

      if (duplicateCode) {
        showError(`Product Number ${productCode} is already used. Enter the correct unique existing number.`);
        return false;
      }

      const price = Number(variant.price);

      const discount =
        variant.discount_price === ""
          ? null
          : Number(variant.discount_price);

      const stock = Number(variant.stock_quantity);

      if (!Number.isFinite(price) || price <= 0) {
        showError(
          `Enter a valid normal price for ${variant.weight}.`
        );
        return false;
      }

      if (
        discount !== null &&
        (!Number.isFinite(discount) ||
          discount <= 0 ||
          discount >= price)
      ) {
        showError(
          `Discount price for ${variant.weight} must be less than normal price.`
        );
        return false;
      }

      if (!Number.isInteger(stock) || stock < 0) {
        showError(
          `Enter a valid stock quantity for ${variant.weight}.`
        );
        return false;
      }

      if (!["active", "inactive"].includes(variant.status)) {
        showError(`Invalid status for ${variant.weight}.`);
        return false;
      }
    }

    return true;
  };

  // =====================================
  // SAVE PRODUCT
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      showError("Product name is required.");
      return;
    }

    if (!form.category_id) {
      showError("Please select a product category.");
      return;
    }

    if (!validateVariants()) {
      return;
    }

    if (!editingId && !form.image) {
      showError("Please select a product image.");
      return;
    }

    const data = new FormData();

    data.append("category_id", form.category_id);
    data.append("name", form.name.trim());
    data.append("description", form.description.trim());
    data.append("status", form.status);

    // Send all selected weight variants
    data.append("variants", JSON.stringify(form.variants));

    if (form.image) {
      data.append("image", form.image);
    }

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/products/${editingId}`, data);
        showSuccess("Product updated successfully.");
      } else {
        await api.post("/products", data);
        showSuccess("Product added successfully.");
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...initialForm, variants: [] });
      setPreview("");

      await fetchData();
    } catch (err) {
      console.error("Save Product Error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to save product. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // DELETE PRODUCT
  // =====================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/products/${id}`);

      showSuccess("Product deleted successfully.");
      await fetchData();
    } catch (err) {
      console.error("Delete Product Error:", err);

      showError(
        err.response?.data?.message ||
          "Unable to delete product."
      );
    }
  };

  // =====================================
  // FILTER PRODUCTS
  // =====================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchMatch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        product.category_name?.toLowerCase().includes(search.toLowerCase());

      const categoryMatch =
        categoryFilter === "all" ||
        String(product.category_id) === categoryFilter;

      const statusMatch =
        statusFilter === "all" ||
        product.status === statusFilter;

      return searchMatch && categoryMatch && statusMatch;
    });
  }, [products, search, categoryFilter, statusFilter]);

  // =====================================
  // STATISTICS
  // =====================================

  const activeCount = products.filter(
    (product) => product.status === "active"
  ).length;

  const lowStockCount = products.filter((product) => {
    if (product.variants?.length) {
      const activeVariants = product.variants.filter(
        (variant) => variant.status === "active"
      );

      return activeVariants.some(
        (variant) => Number(variant.stock_quantity) <= 5
      );
    }

    return Number(product.stock_quantity) <= 5;
  }).length;

  // =====================================
  // UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-white p-5 md:p-7">

      {/* PAGE HEADER */}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
        <div>
          <p className="text-[#D4A63A] text-xs font-bold tracking-[2px] uppercase">
            Inventory Management
          </p>

          <h1 className="text-3xl font-black mt-2">
            Products
          </h1>

          <p className="text-gray-500 text-sm mt-2">
            Manage products, weights, prices, images and stock.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-[#D4A63A] text-black font-bold px-6 py-3 rounded-xl hover:bg-[#e5b84e] transition"
        >
          <FiPlus size={19} />
          Add Product
        </button>
      </div>

      {/* ALERTS */}

      {success && (
        <div className="flex items-center justify-between gap-3 bg-green-500/10 border border-green-500/30 text-green-400 px-5 py-4 rounded-xl mb-6">
          <span>{success}</span>

          <button onClick={() => setSuccess("")}>
            <FiX />
          </button>
        </div>
      )}

      {error && !modalOpen && (
        <div className="flex items-center justify-between gap-3 bg-red-500/10 border border-red-500/30 text-red-400 px-5 py-4 rounded-xl mb-6">
          <span>{error}</span>

          <button onClick={() => setError("")}>
            <FiX />
          </button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
        <StatCard
          title="Total Products"
          value={products.length}
          icon={<FiPackage />}
          color="text-[#D4A63A]"
        />

        <StatCard
          title="Active Products"
          value={activeCount}
          icon={<FiCheckCircle />}
          color="text-green-400"
        />

        <StatCard
          title="Low Stock (5 or less)"
          value={lowStockCount}
          icon={<FiAlertCircle />}
          color="text-red-400"
        />
      </div>

      {/* SEARCH AND FILTER */}

      <div className="bg-[#151515] border border-[#292929] rounded-2xl p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">

          <div className="relative md:col-span-2">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#101010] border border-[#303030] rounded-xl py-3 pl-11 pr-4 outline-none focus:border-[#D4A63A]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-[#101010] border border-[#303030] rounded-xl px-4 py-3 outline-none focus:border-[#D4A63A]"
          >
            <option value="all">All Categories</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="flex-1 min-w-0 bg-[#101010] border border-[#303030] rounded-xl px-3 py-3 outline-none focus:border-[#D4A63A]"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <button
              onClick={fetchData}
              title="Refresh"
              className="bg-[#252525] hover:bg-[#333] px-4 rounded-xl transition"
            >
              <FiRefreshCw />
            </button>
          </div>
        </div>
      </div>

      {/* PRODUCTS TABLE */}

      <div className="bg-[#151515] border border-[#292929] rounded-2xl overflow-hidden">

        <div className="p-5 border-b border-[#292929]">
          <h2 className="font-bold text-lg">All Products</h2>

          <p className="text-gray-500 text-xs mt-1">
            {filteredProducts.length} products found
          </p>
        </div>

        {loading ? (
          <div className="py-24 text-center text-gray-400">
            <FiRefreshCw className="animate-spin mx-auto mb-4" size={25} />
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center">
            <FiPackage className="mx-auto text-gray-600 mb-4" size={40} />

            <h3 className="font-bold text-lg">No Products Found</h3>

            <p className="text-gray-500 text-sm mt-2">
              Add a product or change your filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-sm">

              <thead className="bg-[#101010] text-gray-500 text-xs uppercase">
                <tr>
                  <th className="text-left p-4">Image</th>
                  <th className="text-left p-4">Product</th>
                  <th className="text-left p-4">Category</th>
                  <th className="text-left p-4">Weight / Prices</th>
                  <th className="text-left p-4">Stock</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-right p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const variants = product.variants || [];

                  const activeVariants = variants.filter(
                    (variant) => variant.status === "active"
                  );

                  const totalStock = variants.length
                    ? variants.reduce(
                        (total, variant) =>
                          total + Number(variant.stock_quantity || 0),
                        0
                      )
                    : Number(product.stock_quantity || 0);

                  return (
                    <tr
                      key={product.id}
                      className="border-t border-[#292929] hover:bg-[#1c1c1c] transition"
                    >

                      {/* IMAGE */}

                      <td className="p-4">
                        {product.image ? (
                          <img
                            src={getImageUrl(product.image)}
                            alt={product.name}
                            className="w-14 h-14 rounded-xl object-cover border border-[#333]"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-[#222] flex items-center justify-center text-gray-500">
                            <FiImage size={22} />
                          </div>
                        )}
                      </td>

                      {/* PRODUCT */}

                      <td className="p-4">
                        <p className="font-bold">{product.name}</p>

                        <p className="text-xs text-gray-500 mt-1">
                          {variants.length
                            ? `${variants.length} weight variant${variants.length > 1 ? "s" : ""}`
                            : "Standard product"}
                        </p>
                      </td>

                      {/* CATEGORY */}

                      <td className="p-4 text-gray-400">
                        {product.category_name || "Uncategorized"}
                      </td>

                      {/* VARIANT PRICES */}

                      <td className="p-4">
                        {variants.length > 0 ? (
                          <div className="space-y-2">
                            {variants.map((variant) => {
                              const normal = Number(variant.price);
                              const selling =
                                variant.discount_price === null ||
                                variant.discount_price === ""
                                  ? normal
                                  : Number(variant.discount_price);

                              const discounted = selling < normal;

                              return (
                                <div
                                  key={variant.id || variant.weight}
                                  className="flex flex-col gap-1"
                                >
                                  <span className="text-white text-xs font-semibold">
                                    Product No: {variant.product_code || variant.product_number || "Not assigned"}
                                  </span>

                                  <span className="text-[#D4A63A] font-bold">
                                    {variant.weight}
                                  </span>

                                  <span className="text-gray-300">
                                    Rs. {formatPrice(selling)}
                                  </span>

                                  {discounted && (
                                    <span className="text-gray-500 text-xs line-through">
                                      Rs. {formatPrice(normal)}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div>
                            <span className="text-gray-300">
                              Rs. {formatPrice(product.price)}
                            </span>

                            <p className="text-xs text-gray-500 mt-1">
                              No variants
                            </p>
                          </div>
                        )}
                      </td>

                      {/* STOCK */}

                      <td className="p-4">
                        <span
                          className={
                            variants.length
                              ? activeVariants.some(
                                  (variant) =>
                                    Number(variant.stock_quantity) <= 5
                                )
                                ? "text-red-400"
                                : "text-gray-300"
                              : Number(product.stock_quantity) <= 5
                                ? "text-red-400"
                                : "text-gray-300"
                          }
                        >
                          {totalStock}
                        </span>

                        <p className="text-gray-500 text-xs mt-1">
                          Total stock
                        </p>
                      </td>

                      {/* STATUS */}

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            product.status === "active"
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>

                      {/* ACTIONS */}

                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">

                          <button
                            onClick={() => openEditModal(product)}
                            title="Edit Product"
                            className="p-3 rounded-lg bg-[#D4A63A]/10 text-[#D4A63A] hover:bg-[#D4A63A]/20 transition"
                          >
                            <FiEdit2 />
                          </button>

                          <button
                            onClick={() => handleDelete(product.id)}
                            title="Delete Product"
                            className="p-3 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition"
                          >
                            <FiTrash2 />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}

      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">

          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#171717] border border-[#333] rounded-2xl shadow-2xl">

            {/* MODAL HEADER */}

            <div className="sticky top-0 bg-[#171717] z-10 flex items-center justify-between p-5 border-b border-[#333]">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId ? "Edit Product" : "Add New Product"}
                </h2>

                <p className="text-gray-500 text-xs mt-1">
                  Enter product details and weight prices below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="p-2 bg-[#252525] rounded-lg text-gray-400 hover:text-white disabled:opacity-50"
              >
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">

              {/* IMAGE UPLOAD */}

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Product Image {!editingId && (
                    <span className="text-red-400">*</span>
                  )}
                </label>

                <label className="flex flex-col items-center justify-center min-h-[190px] border-2 border-dashed border-[#444] hover:border-[#D4A63A] rounded-xl cursor-pointer overflow-hidden transition">

                  {preview ? (
                    <img
                      src={preview}
                      alt="Product preview"
                      className="w-full h-48 object-contain bg-[#101010]"
                    />
                  ) : (
                    <>
                      <FiUpload
                        size={30}
                        className="text-[#D4A63A] mb-3"
                      />

                      <p className="text-gray-300 text-sm">
                        Click to upload product image
                      </p>

                      <p className="text-gray-500 text-xs mt-2">
                        JPG, PNG, WEBP (Maximum 5MB)
                      </p>
                    </>
                  )}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                {preview && (
                  <p className="text-xs text-gray-500 mt-2">
                    Select another image to replace the current one.
                  </p>
                )}
              </div>

              {/* NAME AND CATEGORY */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <FormField label="Product Name" required>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    className="form-input"
                    required
                  />
                </FormField>

                <FormField label="Category" required>
                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    className="form-input"
                    required
                  >
                    <option value="">Select Category</option>

                    {categories
                      .filter((category) => category.status === "active")
                      .map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                  </select>
                </FormField>

              </div>

              {/* DESCRIPTION */}

              <FormField label="Description">
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Enter product description"
                  className="form-input resize-none"
                />
              </FormField>

              {/* WEIGHT VARIANTS */}

              <div className="space-y-4">

                <div>
                  <h3 className="text-white font-bold text-lg">
                    Product Weight Variants
                  </h3>

                  <p className="text-gray-500 text-xs mt-1">
                    Select weights. Enter the existing Product Number separately for every weight, with its own price and stock.
                  </p>
                </div>

                {/* WEIGHT SELECTORS */}

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {WEIGHT_OPTIONS.map((weight) => {
                    const selected = isWeightSelected(weight);

                    return (
                      <button
                        key={weight}
                        type="button"
                        onClick={() => toggleVariant(weight)}
                        className={`py-3 rounded-xl border font-bold transition ${
                          selected
                            ? "bg-[#D4A63A]/15 border-[#D4A63A] text-[#D4A63A]"
                            : "bg-[#101010] border-[#353535] text-gray-400 hover:border-[#D4A63A]"
                        }`}
                      >
                        {selected ? "✓ " : "+ "}
                        {weight}
                      </button>
                    );
                  })}
                </div>

                {/* SELECTED VARIANT FORMS */}

                <div className="space-y-4">
                  {form.variants.map((variant) => (
                    <div
                      key={variant.weight}
                      className="bg-[#101010] border border-[#353535] rounded-xl p-4"
                    >

                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-[#D4A63A] font-bold text-lg">
                          {variant.weight}
                        </h4>

                        <button
                          type="button"
                          onClick={() => toggleVariant(variant.weight)}
                          className="text-red-400 text-sm hover:text-red-300"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <FormField label="Existing Product Number (e.g. P0040)" required>
                          <input
                            type="text"
                            value={variant.product_code || ""}
                            onChange={(e) =>
                              updateVariant(
                                variant.weight,
                                "product_code",
                                e.target.value.toUpperCase().trim()
                              )
                            }
                            placeholder="Enter old number, e.g. P0040"
                            className="form-input"
                            required
                          />
                          <p className="text-gray-500 text-xs mt-2">
                            Use your existing stock/product-list number. This field does not generate a new number.
                          </p>
                        </FormField>

                        <FormField label="Normal Price (Rs.)" required>
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={variant.price}
                            onChange={(e) =>
                              updateVariant(
                                variant.weight,
                                "price",
                                e.target.value
                              )
                            }
                            placeholder="1000.00"
                            className="form-input"
                            required
                          />
                        </FormField>

                        <FormField label="Discount Price (Rs.)">
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={variant.discount_price}
                            onChange={(e) =>
                              updateVariant(
                                variant.weight,
                                "discount_price",
                                e.target.value
                              )
                            }
                            placeholder="800.00"
                            className="form-input"
                          />

                          <p className="text-gray-500 text-xs mt-2">
                            Leave empty if there is no discount.
                          </p>
                        </FormField>

                        <FormField label="Stock Quantity" required>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={variant.stock_quantity}
                            onChange={(e) =>
                              updateVariant(
                                variant.weight,
                                "stock_quantity",
                                e.target.value
                              )
                            }
                            className="form-input"
                            required
                          />
                        </FormField>

                        <FormField label="Variant Status">
                          <select
                            value={variant.status}
                            onChange={(e) =>
                              updateVariant(
                                variant.weight,
                                "status",
                                e.target.value
                              )
                            }
                            className="form-input"
                          >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </FormField>

                      </div>
                    </div>
                  ))}
                </div>

                {/* EMPTY VARIANTS */}

                {form.variants.length === 0 && (
                  <div className="border border-dashed border-[#444] rounded-xl p-6 text-center">
                    <FiPackage className="mx-auto text-gray-500 mb-3" size={28} />

                    <p className="text-gray-400 text-sm">
                      No weights selected yet.
                    </p>

                    <p className="text-gray-600 text-xs mt-1">
                      Select at least one weight option above.
                    </p>
                  </div>
                )}
              </div>

              {/* PRODUCT STATUS */}

              <FormField label="Product Status">
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </FormField>

              {/* FORM ERROR */}

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 text-sm">
                  {error}
                </div>
              )}

              {/* ACTION BUTTONS */}

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-[#333]">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-6 py-3 rounded-xl bg-[#292929] text-gray-300 hover:bg-[#353535] transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-3 rounded-xl bg-[#D4A63A] text-black font-bold hover:bg-[#e5b84e] transition disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Product"
                      : "Add Product"}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* LOCAL STYLES */}

      <style>{`
        .form-input {
          width: 100%;
          background: #101010;
          border: 1px solid #353535;
          border-radius: 10px;
          padding: 12px 14px;
          color: white;
          outline: none;
          transition: border-color 0.2s;
        }

        .form-input:focus {
          border-color: #D4A63A;
        }

        .form-input::placeholder {
          color: #666;
        }

        .form-input option {
          background: #171717;
          color: white;
        }
      `}</style>

    </div>
  );
}

// =====================================
// STAT CARD
// =====================================

function StatCard({ title, value, icon, color }) {
  return (
    <div className="bg-[#151515] border border-[#292929] rounded-2xl p-5 flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-xs">{title}</p>

        <h2 className="text-3xl font-black mt-2">
          {value}
        </h2>
      </div>

      <div
        className={`w-11 h-11 rounded-xl bg-[#252525] flex items-center justify-center text-xl ${color}`}
      >
        {icon}
      </div>
    </div>
  );
}

// =====================================
// FORM FIELD
// =====================================

function FormField({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm text-gray-300 mb-2">
        {label} {required && (
          <span className="text-red-400">*</span>
        )}
      </label>

      {children}
    </div>
  );
}

export default Products;
