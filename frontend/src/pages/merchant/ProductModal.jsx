import { useState, useEffect } from "react";
import axios from "axios";
import config from "../../../config";
import Toast from "../../components/Toast";

function ProductModal({ isOpen, onClose, product, onSave, setToast }) {
    const [formData, setFormData] = useState({
        product_name: "",
        product_description: "",
        product_price: "",
        product_quantity: "",
        unique_code: "",
        commission: "",
        product_image: null,
    });
    const [imagePreview, setImagePreview] = useState(null); // State for image preview
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            const modalContent = document.querySelector(".modal-content");
            if (modalContent && !modalContent.contains(event.target)) {
                onClose(); // Close the modal if clicked outside
            }
        };

        // Add event listener when the modal is open
        if (isOpen) {
            document.addEventListener("mousedown", handleOutsideClick);
        }

        // Cleanup the event listener when the modal is closed or unmounted
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [isOpen, onClose]);

    useEffect(() => {
        if (product && isOpen) {
            // Pre-fill the form if updating an existing product
            console.log(product);
            setFormData({
                product_name: product.product_name,
                product_description: product.product_description,
                product_price: product.product_price,
                product_quantity: product.product_quantity,
                unique_code: product.unique_code,
                commission: product.commission,
                product_image: product.product_image,
            });
            // Set the image preview if the product has an image
            if (product.product_image) {
                setImagePreview(product.product_image);
            }
        } else if (isOpen) {
            // Reset the form if adding a new product
            setFormData({
                product_name: "",
                product_description: "",
                product_price: "",
                product_quantity: "",
                unique_code: "",
                commission: "",
                product_image: null,
            });
            setImagePreview(null); // Reset the image preview
        }
    }, [isOpen, product]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData((prev) => ({ ...prev, product_image: file }));

            // Create a preview URL for the image
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        } else {
            setImagePreview(null); // Clear the preview if no file is selected
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append("product_name", formData.product_name);
            formDataToSend.append("product_description", formData.product_description);
            formDataToSend.append("product_price", formData.product_price);
            formDataToSend.append("product_quantity", formData.product_quantity);
            formDataToSend.append("unique_code", formData.unique_code);
            formDataToSend.append("commission", formData.commission);

            // Only append product_image if it is a new file
            if (formData.product_image instanceof File) {
                formDataToSend.append("product_image", formData.product_image);
            }

            let response;
            if (product) {
                // Update existing product
                response = await axios.put(`${config.BASE_URL}/api/merchant/product/${product.id}`, formDataToSend, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "multipart/form-data",
                    },
                });
            } else {
                // Create new product
                response = await axios.post(`${config.BASE_URL}/api/merchant/product`, formDataToSend, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "multipart/form-data",
                    },
                });
            }

            setToast({ message: "Product saved successfully!", type: "success" });
            onSave(); // Refresh the product list
            onClose(); // Close the modal
        } catch (err) {
            console.error("Error saving product:", err);
            setToast({ message: err.response?.data?.error || err.response?.data?.message || "Failed to save product.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFormData({
            product_name: "",
            product_description: "",
            product_price: "",
            product_quantity: "",
            unique_code: "",
            commission: "",
            product_image: null,
        });
        setImagePreview(null); // Clear the image preview
        onClose(); // Close the modal
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="modal-content bg-white p-6 rounded-lg w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">
                    {product ? "Update Product" : "Add Product"}
                </h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-gray-800">Product Name</label>
                            <input
                                type="text"
                                name="product_name"
                                placeholder="Enter product name"
                                value={formData.product_name}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded bg-gray-50 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-gray-800">Product Description</label>
                            <textarea
                                name="product_description"
                                placeholder="Enter product description"
                                value={formData.product_description}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded bg-gray-50 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-gray-800">Product Price(₹)</label>
                            <input
                                type="number"
                                name="product_price"
                                placeholder="Enter product price"
                                value={formData.product_price}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded bg-gray-50 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-gray-800">Product Quantity</label>
                            <input
                                type="number"
                                name="product_quantity"
                                placeholder="Enter product quantity"
                                value={formData.product_quantity}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded bg-gray-50 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-gray-800">Unique Code</label>
                            <input
                                type="text"
                                name="unique_code"
                                placeholder="Enter unique code"
                                value={formData.unique_code}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded bg-gray-50 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-gray-800">Commission (%)</label>
                            <input
                                type="number"
                                name="commission"
                                placeholder="Enter commission percentage"
                                value={formData.commission}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded bg-gray-50 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-gray-800">Product Image</label>
                            {/* Image Preview */}
                            {imagePreview && (
                                <div className="mt-2">
                                    <img
                                        src={imagePreview}
                                        alt="Product Preview"
                                        className="w-24 h-24 object-cover rounded-lg"
                                    />
                                </div>
                            )}
                            <input
                                type="file"
                                name="product_image"
                                onChange={handleFileChange}
                                className="w-full p-2 border border-gray-300 rounded bg-gray-50 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>

                        <div className="mt-6 flex justify-end space-x-4">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="bg-gray-500 text-white px-4 py-2 rounded shadow hover:bg-gray-600 transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-blue-500 text-white px-4 py-2 rounded shadow hover:bg-blue-600 transition disabled:opacity-50"
                            >
                                {loading ? "Saving..." : "Save"}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ProductModal;