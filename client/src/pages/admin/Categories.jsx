
import { useState, useEffect } from "react";

import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiX,
  FiImage,
  FiRefreshCw,
  FiCheckCircle,
  FiAlertCircle,
  FiFolder,
} from "react-icons/fi";

import api from "../../services/api";

// =====================================================
// IMAGE URL HELPER
// =====================================================


const getImageUrl = (image) => {
  if (!image) return "";

  if (
    image.startsWith("blob:") ||
    image.startsWith("data:") ||
    /^https?:\/\//i.test(image)
  ) {
    return image;
  }

  const baseURL = api.defaults.baseURL;
  const backendURL = baseURL.replace(/\/api\/?$/, "");

  return `${backendURL}${image.startsWith("/") ? image : `/${image}`}`;
};


// =====================================================
// CATEGORY IMAGE COMPONENT
// =====================================================

function CategoryImage({ image, name, preview = false }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [image]);

  return (
    <div
      className={`${
        preview
          ? "w-full h-40"
          : "w-14 h-14"
      } rounded-xl overflow-hidden bg-[#252525] border border-[#333] flex items-center justify-center`}
    >
      {image && !imageError ? (
        <img
          src={getImageUrl(image)}
          alt={name || "Category"}
          className="w-full h-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <FiImage
          size={preview ? 35 : 23}
          className="text-gray-500"
        />
      )}
    </div>
  );
}

// =====================================================
// MAIN COMPONENT
// =====================================================

function Categories() {
  // STATES

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "active",
    image: null,
  });

  const [imagePreview, setImagePreview] = useState("");

  // =====================================================
  // FETCH CATEGORIES
  // =====================================================

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/categories");

      const data = response.data;

      const categoryList = Array.isArray(data.categories)
        ? data.categories
        : Array.isArray(data.data)
        ? data.data
        : [];

      setCategories(categoryList);
    } catch (err) {
      console.error("Fetch Categories Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // =====================================================
  // CLEAN UP IMAGE PREVIEW
  // =====================================================

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // =====================================================
  // OPEN ADD MODAL
  // =====================================================

  const openAddModal = () => {
    setEditingCategory(null);

    setFormData({
      name: "",
      description: "",
      status: "active",
      image: null,
    });

    setImagePreview("");
    setError("");
    setShowModal(true);
  };

  // =====================================================
  // OPEN EDIT MODAL
  // =====================================================

  const openEditModal = (category) => {
    setEditingCategory(category);

    setFormData({
      name: category.name || "",
      description: category.description || "",
      status: category.status || "active",
      image: null,
    });

    setImagePreview(
      category.image
        ? getImageUrl(category.image)
        : ""
    );

    setError("");
    setShowModal(true);
  };

  // =====================================================
  // CLOSE MODAL
  // =====================================================

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingCategory(null);
    setImagePreview("");
    setError("");

    setFormData({
      name: "",
      description: "",
      status: "active",
      image: null,
    });
  };

  // =====================================================
  // HANDLE INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // =====================================================
  // HANDLE IMAGE CHANGE
  // =====================================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        "Only JPG, PNG and WEBP images are allowed."
      );

      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        "Image size must be less than 5MB."
      );

      e.target.value = "";
      return;
    }

    setFormData((prev) => ({
      ...prev,
      image: file,
    }));

    setImagePreview(URL.createObjectURL(file));

    setError("");
  };

  // =====================================================
  // SAVE CATEGORY
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError("Please enter a category name.");
      return;
    }

    if (!editingCategory && !formData.image) {
      setError("Please select a category image.");
      return;
    }

    const data = new FormData();

    data.append("name", formData.name.trim());

    data.append(
      "description",
      formData.description.trim()
    );

    data.append("status", formData.status);

    if (formData.image) {
      data.append("image", formData.image);
    }

    try {
      setSaving(true);

      if (editingCategory) {
        await api.put(
          `/categories/${editingCategory.id}`,
          data
        );

        setSuccess(
          "Category updated successfully."
        );
      } else {
        await api.post(
          "/categories",
          data
        );

        setSuccess(
          "Category added successfully."
        );
      }

      setShowModal(false);
      setEditingCategory(null);
      setImagePreview("");

      setFormData({
        name: "",
        description: "",
        status: "active",
        image: null,
      });

      await fetchCategories();
    } catch (err) {
      console.error("Save Category Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // DELETE CATEGORY
  // =====================================================

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(
        `/categories/${category.id}`
      );

      setSuccess(
        "Category deleted successfully."
      );

      await fetchCategories();
    } catch (err) {
      console.error("Delete Category Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete category."
      );
    }
  };

  // =====================================================
  // SEARCH AND FILTER
  // =====================================================

  const filteredCategories = categories.filter(
    (category) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        category.name
          ?.toLowerCase()
          .includes(searchValue) ||
        category.description
          ?.toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        statusFilter === "all" ||
        category.status === statusFilter;

      return matchesSearch && matchesStatus;
    }
  );

  // =====================================================
  // STATISTICS
  // =====================================================

  const activeCount = categories.filter(
    (category) => category.status === "active"
  ).length;

  const inactiveCount =
    categories.length - activeCount;

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="min-h-screen text-white">

      {/* PAGE HEADER */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8">

        <div>
          <p className="text-[#D4A63A] text-sm font-semibold uppercase tracking-widest mb-2">
            Inventory Management
          </p>

          <h1 className="text-3xl sm:text-4xl font-black">
            Categories
          </h1>

          <p className="text-gray-500 mt-2 text-sm">
            Manage your product categories and images.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-[#D4A63A] hover:bg-[#c49326] text-black font-bold px-6 py-3 rounded-xl transition"
        >
          <FiPlus size={20} />
          Add Category
        </button>

      </div>

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-xl mb-6">

          <FiCheckCircle size={19} />

          {success}

          <button
            onClick={() => setSuccess("")}
            className="ml-auto"
          >
            <FiX />
          </button>

        </div>
      )}

      {/* ERROR MESSAGE */}

      {error && !showModal && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-6">

          <FiAlertCircle size={19} />

          {error}

          <button
            onClick={() => setError("")}
            className="ml-auto"
          >
            <FiX />
          </button>

        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

        {/* TOTAL */}

        <div className="bg-[#151515] border border-[#292929] rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-gray-500 text-sm">
                Total Categories
              </p>

              <h2 className="text-3xl font-bold mt-2">
                {categories.length}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-[#D4A63A]/10 text-[#D4A63A] flex items-center justify-center">
              <FiFolder size={23} />
            </div>

          </div>

        </div>

        {/* ACTIVE */}

        <div className="bg-[#151515] border border-[#292929] rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-gray-500 text-sm">
                Active Categories
              </p>

              <h2 className="text-3xl font-bold mt-2 text-green-400">
                {activeCount}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-400 flex items-center justify-center">
              <FiCheckCircle size={23} />
            </div>

          </div>

        </div>

        {/* INACTIVE */}

        <div className="bg-[#151515] border border-[#292929] rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-gray-500 text-sm">
                Inactive Categories
              </p>

              <h2 className="text-3xl font-bold mt-2 text-red-400">
                {inactiveCount}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
              <FiFolder size={23} />
            </div>

          </div>

        </div>

      </div>

      {/* SEARCH AND FILTER */}

      <div className="bg-[#151515] border border-[#292929] rounded-2xl p-4 mb-6">

        <div className="flex flex-col sm:flex-row gap-4">

          <div className="relative flex-1">

            <FiSearch
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              size={19}
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="w-full h-12 bg-[#101010] border border-[#303030] rounded-xl pl-11 pr-4 text-white outline-none focus:border-[#D4A63A]"
            />

          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="h-12 px-4 bg-[#101010] border border-[#303030] rounded-xl text-gray-300 outline-none focus:border-[#D4A63A]"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            onClick={fetchCategories}
            disabled={loading}
            className="h-12 px-5 bg-[#222] hover:bg-[#303030] rounded-xl flex items-center justify-center gap-2 text-gray-300 transition disabled:opacity-50"
          >
            <FiRefreshCw
              className={loading ? "animate-spin" : ""}
            />

            Refresh
          </button>

        </div>

      </div>

      {/* CATEGORY TABLE */}

      <div className="bg-[#151515] border border-[#292929] rounded-2xl overflow-hidden">

        <div className="p-5 border-b border-[#292929]">

          <h2 className="font-bold text-lg">
            All Categories
          </h2>

          <p className="text-gray-500 text-sm mt-1">
            {filteredCategories.length} categories found
          </p>

        </div>

        {loading ? (

          <div className="py-20 flex flex-col items-center text-gray-500">

            <FiRefreshCw
              size={28}
              className="animate-spin mb-3 text-[#D4A63A]"
            />

            Loading categories...

          </div>

        ) : filteredCategories.length === 0 ? (

          <div className="py-20 text-center">

            <FiFolder
              size={42}
              className="mx-auto text-gray-600 mb-4"
            />

            <h3 className="text-lg font-bold">
              No Categories Found
            </h3>

            <p className="text-gray-500 text-sm mt-2">
              Add a category or change your search.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left min-w-[700px]">

              <thead className="bg-[#101010] text-gray-500 text-xs uppercase tracking-wider">

                <tr>
                  <th className="px-6 py-4">Image</th>
                  <th className="px-6 py-4">Category Name</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>

              </thead>

              <tbody className="divide-y divide-[#292929]">

                {filteredCategories.map((category) => (

                  <tr
                    key={category.id}
                    className="hover:bg-[#1c1c1c] transition"
                  >

                    {/* IMAGE */}

                    <td className="px-6 py-4">

                      <CategoryImage
                        image={category.image}
                        name={category.name}
                      />

                    </td>

                    {/* NAME */}

                    <td className="px-6 py-4">

                      <p className="font-semibold text-white">
                        {category.name}
                      </p>

                      <p className="text-xs text-gray-600 mt-1">
                        ID: #{category.id}
                      </p>

                    </td>

                    {/* DESCRIPTION */}

                    <td className="px-6 py-4">

                      <p className="text-gray-400 text-sm max-w-xs line-clamp-2">
                        {category.description || "No description"}
                      </p>

                    </td>

                    {/* STATUS */}

                    <td className="px-6 py-4">

                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
                          category.status === "active"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >

                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            category.status === "active"
                              ? "bg-green-400"
                              : "bg-red-400"
                          }`}
                        />

                        {category.status}

                      </span>

                    </td>

                    {/* ACTIONS */}

                    <td className="px-6 py-4">

                      <div className="flex items-center justify-end gap-2">

                        <button
                          onClick={() =>
                            openEditModal(category)
                          }
                          title="Edit Category"
                          className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#D4A63A]/10 text-[#D4A63A] hover:bg-[#D4A63A] hover:text-black transition"
                        >
                          <FiEdit2 size={17} />
                        </button>

                        <button
                          onClick={() =>
                            handleDelete(category)
                          }
                          title="Delete Category"
                          className="w-10 h-10 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition"
                        >
                          <FiTrash2 size={17} />
                        </button>

                      </div>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* ADD / EDIT MODAL */}

      {showModal && (

        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeModal}
        >

          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#151515] border border-[#333] rounded-3xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between p-6 border-b border-[#292929]">

              <div>

                <h2 className="text-xl font-bold">
                  {editingCategory
                    ? "Edit Category"
                    : "Add New Category"}
                </h2>

                <p className="text-gray-500 text-sm mt-1">
                  Enter your category information below.
                </p>

              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#252525] text-gray-400 hover:text-white"
              >
                <FiX size={20} />
              </button>

            </div>

            {/* MODAL FORM */}

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-5"
            >

              {/* CATEGORY NAME */}

              <div>

                <label className="block text-sm text-gray-300 font-medium mb-2">
                  Category Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter category name"
                  maxLength={100}
                  required
                  className="w-full h-12 px-4 bg-[#101010] border border-[#303030] rounded-xl text-white outline-none focus:border-[#D4A63A]"
                />

              </div>

              {/* DESCRIPTION */}

              <div>

                <label className="block text-sm text-gray-300 font-medium mb-2">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Write category description..."
                  rows={4}
                  className="w-full p-4 bg-[#101010] border border-[#303030] rounded-xl text-white outline-none resize-none focus:border-[#D4A63A]"
                />

              </div>

              {/* IMAGE UPLOAD */}

              <div>

                <label className="block text-sm text-gray-300 font-medium mb-2">
                  Category Image *
                </label>

                <label className="block cursor-pointer">

                  <div className="border-2 border-dashed border-[#444] hover:border-[#D4A63A] rounded-2xl p-5 text-center transition">

                    {imagePreview ? (

                      <CategoryImage
                        image={imagePreview}
                        name="Category preview"
                        preview={true}
                      />

                    ) : (

                      <div className="py-6">

                        <FiImage
                          size={35}
                          className="mx-auto text-[#D4A63A] mb-3"
                        />

                        <p className="text-gray-300 font-medium">
                          Click to upload image
                        </p>

                        <p className="text-gray-600 text-xs mt-2">
                          JPG, PNG or WEBP (Maximum 5MB)
                        </p>

                      </div>

                    )}

                  </div>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />

                </label>

                {imagePreview && (
                  <p className="text-gray-500 text-xs mt-2">
                    Select another image to replace the current one.
                  </p>
                )}

              </div>

              {/* STATUS */}

              <div>

                <label className="block text-sm text-gray-300 font-medium mb-2">
                  Status
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full h-12 px-4 bg-[#101010] border border-[#303030] rounded-xl text-white outline-none focus:border-[#D4A63A]"
                >

                  <option value="active">
                    Active
                  </option>

                  <option value="inactive">
                    Inactive
                  </option>

                </select>

              </div>

              {/* ERROR */}

              {error && (

                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-4 py-3 text-sm">

                  <FiAlertCircle />

                  {error}

                </div>

              )}

              {/* ACTION BUTTONS */}

              <div className="flex flex-col sm:flex-row gap-3 pt-3">

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex-1 h-12 border border-[#444] text-gray-300 hover:bg-[#252525] rounded-xl font-semibold transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 h-12 bg-[#D4A63A] hover:bg-[#c49326] disabled:opacity-60 text-black rounded-xl font-bold flex items-center justify-center gap-2 transition"
                >

                  {saving ? (

                    <>
                      <FiRefreshCw className="animate-spin" />
                      Saving...
                    </>

                  ) : (

                    <>
                      <FiCheckCircle />

                      {editingCategory
                        ? "Update Category"
                        : "Create Category"}
                    </>

                  )}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Categories;
