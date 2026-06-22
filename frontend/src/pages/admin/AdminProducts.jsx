import React, { useEffect, useState, useCallback } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSearch } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "../../api/axios";
import Loader from "../../components/Loader";
import Pagination from "../../components/Pagination";

const categories = [
  "Whey Protein",
  "Mass Gainer",
  "Pre-Workout",
  "BCAA & Amino Acids",
  "Creatine",
  "Vitamins & Minerals",
  "Fat Burner",
  "Accessories",
];

const emptyForm = {
  name: "",
  description: "",
  category: categories[0],
  price: "",
  stock: "",
  flavor: "",
  weight: "",
  imageFiles: [],
  coverIndex: 0,
};

const ProductModal = ({ initial, onClose, onSaved }) => {
  const [form, setForm] = useState(initial || emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState("");
  const [previewUrls, setPreviewUrls] = useState(
    initial?.images?.map((img) => img.url) || []
  );
  const isEdit = Boolean(initial?._id);

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 5) {
      setImageError("You can upload a maximum of 5 images");
      return;
    }
    const tooBig = files.find((f) => f.size > 5 * 1024 * 1024);
    if (tooBig) {
      setImageError(`"${tooBig.name}" is larger than 5MB`);
      return;
    }
    setImageError("");
    setForm({ ...form, imageFiles: files, coverIndex: 0 });
    setPreviewUrls(files.map((f) => URL.createObjectURL(f)));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = "Name must be at least 2 characters";
    if (!form.description.trim() || form.description.trim().length < 10) errs.description = "Description must be at least 10 characters";
    if (!form.price || Number(form.price) < 0) errs.price = "Enter a valid price";
    if (form.stock === "" || Number(form.stock) < 0 || !Number.isInteger(Number(form.stock))) errs.stock = "Enter a valid whole-number stock quantity";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || imageError) return;

    setSaving(true);
    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("description", form.description);
    formData.append("category", form.category);
    formData.append("price", form.price);
    formData.append("stock", form.stock);
    formData.append("flavor", form.flavor);
    formData.append("weight", form.weight);
    form.imageFiles.forEach((file) => formData.append("images", file));
    formData.append("coverIndex", form.coverIndex);

    try {
      if (isEdit) {
        await api.put(`/products/${initial._id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Product updated successfully");
      } else {
        await api.post("/products", formData, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("Product created successfully");
      }
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-maroon-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl tracking-wide text-maroon-900">{isEdit ? "EDIT PRODUCT" : "NEW PRODUCT"}</h2>
          <button onClick={onClose} className="text-maroon-500"><FiX size={22} /></button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Product Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`input-field ${errors.name ? "input-error" : ""}`} />
            {errors.name && <p className="field-error-text">{errors.name}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Description</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`input-field ${errors.description ? "input-error" : ""}`} />
            {errors.description && <p className="field-error-text">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-maroon-900">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-maroon-900">Flavor</label>
              <input value={form.flavor} onChange={(e) => setForm({ ...form, flavor: e.target.value })} className="input-field" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-maroon-900">Price (Rs.)</label>
              <input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={`input-field ${errors.price ? "input-error" : ""}`} />
              {errors.price && <p className="field-error-text">{errors.price}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-maroon-900">Stock Quantity</label>
              <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className={`input-field ${errors.stock ? "input-error" : ""}`} />
              {errors.stock && <p className="field-error-text">{errors.stock}</p>}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">Weight / Size</label>
            <input value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} placeholder="e.g. 2kg, 30 servings" className="input-field" />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-maroon-900">
              Product Images{" "}
              {isEdit && "(uploading new images replaces all current ones)"}
            </label>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFilesChange}
              className="file-input-field"
            />
            {imageError && <p className="field-error-text">{imageError}</p>}

            {/* Thumbnail picker — shown when images exist */}
            {previewUrls.length > 0 && (
              <div className="mt-3">
                <p className="mb-2 text-xs font-semibold text-maroon-900">
                  Tap an image to set it as the cover thumbnail shown in product cards:
                </p>
                <div className="flex flex-wrap gap-2">
                  {previewUrls.map((url, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setForm({ ...form, coverIndex: i })}
                      className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                        form.coverIndex === i
                          ? "border-maroon-500 ring-2 ring-maroon-500"
                          : "border-peach-200 hover:border-maroon-300"
                      }`}
                      aria-label={`Set image ${i + 1} as cover`}
                    >
                      <img
                        src={url}
                        alt={`Preview ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                      {/* Crown badge on the selected cover */}
                      {form.coverIndex === i && (
                        <span className="absolute bottom-0 left-0 right-0 bg-maroon-500/80 py-0.5 text-center text-[9px] font-bold uppercase tracking-wide text-peach-50">
                          Cover
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-[10px] text-maroon-900/50">
                  Image {form.coverIndex + 1} of {previewUrls.length} selected as cover
                </p>
              </div>
            )}
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (keyword) params.set("keyword", keyword);
      const { data } = await api.get(`/products/admin/all?${params.toString()}`);
      setProducts(data.products);
      setTotalPages(data.totalPages);
    } catch {
      toast.error("Could not load products");
    } finally {
      setLoading(false);
    }
  }, [page, keyword]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      toast.success("Product deleted");
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete product");
    }
  };

  const openCreate = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditingProduct({
      ...product,
      imageFiles: [],
      coverIndex: product.coverIndex || 0,
    });
    setModalOpen(true);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl tracking-wide text-maroon-900">PRODUCTS</h1>
        <button onClick={openCreate} className="btn-primary">
          <FiPlus /> Add Product
        </button>
      </div>

      <div className="mt-5 flex max-w-sm gap-2">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (setPage(1), fetchProducts())}
          placeholder="Search products..."
          className="input-field"
        />
        <button onClick={() => { setPage(1); fetchProducts(); }} className="btn-secondary !px-4"><FiSearch /></button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-peach-100 text-xs uppercase tracking-wide text-maroon-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-peach-100">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-medium text-maroon-900">{p.name}</td>
                  <td className="px-4 py-3 text-maroon-900/70">{p.category}</td>
                  <td className="px-4 py-3 text-maroon-900/70">Rs. {p.price.toLocaleString()}</td>
                  <td className="px-4 py-3 text-maroon-900/70">{p.stock}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {p.stock > 0 ? "In Stock" : "Out of Stock"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(p)} className="mr-3 text-maroon-500"><FiEdit2 size={16} /></button>
                    <button onClick={() => handleDelete(p)} className="text-red-500"><FiTrash2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && <p className="px-4 py-10 text-center text-maroon-900/60">No products found.</p>}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {modalOpen && (
        <ProductModal
          initial={editingProduct}
          onClose={() => setModalOpen(false)}
          onSaved={() => { setModalOpen(false); fetchProducts(); }}
        />
      )}
    </div>
  );
};

export default AdminProducts;