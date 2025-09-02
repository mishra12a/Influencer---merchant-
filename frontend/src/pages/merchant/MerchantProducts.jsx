import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import config from "../../../config";
import Toast from "../../components/Toast";
import Pagination from "../../components/Pagination";
import ProductModal from "./ProductModal"; 
import Navbar from "../../components/Navbar";
import { jwtDecode } from "jwt-decode";

function MerchantProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);
    const [search, setSearch] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isTokenValid, setIsTokenValid] = useState(false);
    const navigate = useNavigate();

    const validateToken = () => {
        const token = localStorage.getItem("token");
        if (!token || token === "") {
            setTimeout(() => navigate("/invalid-influencer"), 500);
            setToast({ message: "You need to be logged in to access this page.", type: "error" });
            setIsTokenValid(false);
            return false;
        }

        try {
            const decoded = jwtDecode(token);
            const currentTime = Date.now() / 1000; // Convert to seconds
            console.log(decoded);

            if (localStorage.getItem('role') !== "merchant") {
                localStorage.removeItem("token");
                localStorage.removeItem("role");
                setTimeout(() => navigate("/invalid-influencer"), 500);
                setToast({ message: "You are not authorized to access this page.", type: "error" });
                setIsTokenValid(false);
                return false;
            }

            if (decoded.exp < currentTime) {
                localStorage.removeItem("token");
                localStorage.removeItem("role");
                setTimeout(() => navigate("/invalid-merchant"), 500);
                setToast({ message: "Your session has expired. Please login again.", type: "error" });
                setIsTokenValid(false);
                return false;
            }

            setIsTokenValid(true);
            return true;
        } catch (err) {
            console.error("Token validation error:", err);
            localStorage.removeItem("token");
            localStorage.removeItem("role");
            setTimeout(() => navigate("/invalid-influencer"), 500);
            setToast({ message: "You need to be logged in to access this page.", type: "error" });
            setIsTokenValid(false);
            return false;
        }
    };

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${config.BASE_URL}/api/merchant/product`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                params: {
                    page: page,
                    limit: 3,
                    search: searchQuery,
                },
            });

            if (!Array.isArray(response.data.data.data)) {
                throw new Error("Invalid data format");
            }

            const transformedProducts = response.data.data.data.map(product => ({
                ...product,
                product_image: product.product_image.replace(/\\/g, "/").replace(`${config.UPLOAD_URL_LOCAL}`, `${config.UPLOAD_URL_PUBLIC}`)
            }));

            setProducts(transformedProducts);
            setTotalPages(Math.ceil(response.data.data.total_count / 3));
        } catch (err) {
            console.error("API Error:", err);
            setToast({ message: err.response?.data?.message || "Failed to fetch products.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    const [deleteConfirmation, setDeleteConfirmation] = useState(null);

    const handleDelete = async (productId, event) => {
        event.stopPropagation(); // Prevent opening the product modal

        // Step 1: If first click, show confirmation toast
        if (deleteConfirmation !== productId) {
            setDeleteConfirmation(productId); // Store the product ID to confirm

            setToast({
                message: "Click again to confirm delete!",
                type: "error",
            });

            setTimeout(() => {
                setDeleteConfirmation(null); // Reset confirmation after 3s
            }, 3000);

            return; // Stop execution on first click
        }

        // Step 2: If second click (within 3s), delete the product
        try {
            await axios.delete(`${config.BASE_URL}/api/merchant/product/${productId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });

            setToast({ message: "Product deleted successfully!", type: "success" });
            fetchProducts(); // Refresh product list
        } catch (err) {
            console.error("Delete Error:", err);
            setToast({ message: "Failed to delete product.", type: "error" });
        } finally {
            setDeleteConfirmation(null); // Reset confirmation
        }
    };

    useEffect(() => {
        if (!validateToken()) {
            localStorage.removeItem("token");
            localStorage.removeItem("role");
            return;
        } // Redirect if token is invalid

        fetchProducts();
    }, [page, searchQuery]);

    const handleSearch = () => {
        setSearchQuery(search);
        setPage(1);
    };

    const handleSave = () => {
        fetchProducts(); // Refresh the product list
    };

    if (!isTokenValid) return null;

    return (
        <div className="min-h-screen bg-gray-100 py-10 pt-20">
            <Navbar role="merchant" />
            <div className="container mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">
                    Products Of Your Store
                </h1>

                {/* if product.length>3 then and only then show search bar */}
                {products.length > 3 && (
                    <div className="flex gap-4 mb-4">
                        <input
                            type="text"
                            placeholder="Search Products By Name..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                if (e.target.value === "") {
                                    setSearchQuery("");
                                    fetchProducts();
                                }
                            }
                            }
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleSearch();
                                }
                            }}
                            className="border p-2 rounded w-full"
                        />

                        <button
                            onClick={handleSearch} // ✅ Triggers API only on click
                            className="bg-blue-500 text-white px-6 py-2 rounded-lg shadow-md hover:bg-blue-600 transition duration-200"
                        >
                            Search
                        </button>
                    </div>
                )}

                <div className="flex justify-center">
                    <button
                        onClick={() => {
                            setSelectedProduct(null);
                            setIsModalOpen(true);
                        }}
                        className="bg-blue-500 text-white px-6 py-2 rounded-lg shadow-md hover:bg-blue-600 transition duration-200"
                    >
                        Add Product
                    </button>
                </div>

                {loading ? (
                    <p className="text-center text-lg text-gray-600 mt-6">Loading Products...</p>
                ) : (
                    <>
                        {products.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
                                {products.map((product) => (
                                    <div
                                        key={product.id}
                                        className="bg-white p-5 rounded-lg shadow-lg transform hover:scale-105 transition duration-300"
                                        onClick={() => {
                                            setSelectedProduct(product);
                                            setIsModalOpen(true);
                                        }}
                                    >
                                        {/* Delete Button */}
                                        <div className="absolute top-3 right-3 group">
                                            <button
                                                onClick={(e) => handleDelete(product.id, e)}
                                                className="bg-red-500 text-white w-7 h-7 rounded-full flex items-center justify-center shadow-md hover:bg-red-700 transition duration-200 relative"
                                            >
                                                ✕

                                                <span className="absolute bottom-full mb-1 left-1/2 transform -translate-x-1/2 bg-gray-700 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
                                                    Delete Product
                                                </span>
                                            </button>
                                        </div>


                                        <img
                                            src={product.product_image}
                                            alt={product.product_name}
                                            className="w-full h-44 object-cover rounded-lg mb-4"
                                        />
                                        <h2 className="text-xl font-semibold text-gray-800 overflow-hidden text-ellipsis whitespace-wrap max-w-full">
                                            {product.product_name}
                                        </h2>
                                        <p className="text-gray-600 mt-2 overflow-hidden text-ellipsis whitespace-wrap max-w-full">
                                            {product.product_description}
                                        </p>
                                        <p className="text-gray-600 mt-2">
                                            <span className="font-medium">Stock:</span> {product.product_quantity}
                                        </p>
                                        <p className="text-gray-600 mt-2">
                                            <span className="font-medium">Product Code:</span> {product.product_code}
                                        </p>
                                        <p className="text-gray-600 mt-2">
                                            <span className="font-medium">Unique Code:</span> {product.unique_code}
                                        </p>
                                        <p className="text-gray-600 mt-2">
                                            <span className="font-medium">Commission:</span> {product.commission}% (₹{(product.product_price * product.commission) / 100})
                                        </p>
                                        <p className="text-lg font-semibold text-gray-900 mt-3">
                                            ₹{product.product_price}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-lg text-gray-600 mt-6">
                                No products found.
                            </p>
                        )}

                        {/* Pagination */}
                        {products.length > 0 && (
                            <div className="mt-8 flex justify-center">
                                <Pagination page={page} totalPages={totalPages} setPage={setPage} />
                            </div>
                        )}
                    </>
                )}

                {/* Product Modal */}
                <ProductModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    product={selectedProduct}
                    onSave={handleSave}
                    setToast={setToast}
                />

                {/* Toast Notification */}
                {toast && (
                    <Toast
                        message={toast.message}
                        type={toast.type}
                        onClose={() => setToast(null)}
                    />
                )}
            </div>
        </div>
    );
}

export default MerchantProducts;