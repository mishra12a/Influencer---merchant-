import React, { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../config";
 
const ShopifyProductsList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [adding, setAdding] = useState(null);
    const [pagination, setPagination] = useState({ next: null, prev: null });
    const [searchTerm, setSearchTerm] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const fetchProducts = async (cursor = null, direction = "next") => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${config.BASE_URL}/api/merchant/getShopifyProducts`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                params: {
                    cursor,
                    direction,
                    search: searchTerm,
                    minPrice,
                    maxPrice,
                },
            });

            if (!response.data?.data || !response.data?.pageInfo) {
                throw new Error("Invalid response structure");
            }

            setProducts(response.data.data);

            // Update pagination state
            setPagination({
                next: response.data.pageInfo.hasNextPage ? response.data.pageInfo.endCursor : null,
                prev: response.data.pageInfo.hasPreviousPage ? response.data.pageInfo.startCursor : null,
            })

        } catch (error) {
            console.error("Error fetching products:", error);
            setError(error.response?.data?.message || "Failed to fetch products");
        } finally {
            setLoading(false);
        }
    };
 
    useEffect(() => {
        fetchProducts();
    }, [searchTerm, minPrice, maxPrice]);

    const addProduct = async (product) => {
        setAdding(product.unique_code);
        try {
            const response = await axios.post(`${config.BASE_URL}/api/merchant/products`, product, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                    "Content-Type": "application/json",
                },
            });
            alert(response.data.message);
        } catch (error) {
            console.error("Error adding product:", error);
            alert(error.response?.data?.message || "Failed to add product");
        } finally {
            setAdding(null);
        }
    };
    const filteredProducts = products.filter(product => {
        const productPrice = parseFloat(product.product_price);
        return (
            product.product_name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            (!minPrice || minPrice) &&
            (!maxPrice || maxPrice)
        );
    });


    const handlePagination = async (cursor, direction) => {
        await fetchProducts(cursor, direction);
    };

    return (
        <div className="container mx-auto p-6">
            <h2 className="text-2xl font-bold text-center mb-4">Shopify Products</h2>

            {/* Search and Filter Controls */}
            <div className="flex flex-wrap gap-4 mb-6">
                <input
                    type="text"
                    placeholder="Search by name..."
                    className="border p-2 rounded flex-1 min-w-[200px]"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <div className="flex gap-4">
                    <input
                        type="number"
                        placeholder="Min Price (₹)"
                        className="border p-2 rounded w-32"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        min="0"
                    />
                    <input
                        type="number"
                        placeholder="Max Price (₹)"
                        className="border p-2 rounded w-32"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        min={minPrice || "0"}
                    />
                </div>
            </div>
            {/* Products Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-200 rounded-lg">
                    <thead className="bg-blue-600 text-white">
                        <tr>
                            <th className="py-3 px-4 text-left">Product Name</th>
                            <th className="py-3 px-4 text-left">Description</th>
                            <th className="py-3 px-4 text-right">Price (₹)</th>
                            <th className="py-3 px-4 text-right">Quantity</th>
                            <th className="py-3 px-4 text-left">Code</th>
                            <th className="py-3 px-4 text-right">Commission</th>
                            <th className="py-3 px-4 text-center">Image</th>
                            <th className="py-3 px-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            !loading && filteredProducts.length > 0 ? (
                                filteredProducts.map((product, index) => (
                                    <tr key={index} className="border-b hover:bg-gray-50">
                                        <td className="py-3 px-4">{product.product_name}</td>
                                        <td className="py-3 px-4">{product.product_description}</td>
                                        <td className="py-3 px-4 text-right">₹{product.product_price}</td>
                                        <td className="py-3 px-4 text-right">{product.product_quantity}</td>
                                        <td className="py-3 px-4">{product.unique_code}</td>
                                        <td className="py-3 px-4 text-right">0%</td>
                                        <td className="py-3 px-4 text-center">
                                            {product.product_image ? (
                                                <img
                                                    src={product.product_image}
                                                    alt={product.product_name}
                                                    className="h-16 w-16 object-contain mx-auto rounded"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = "https://via.placeholder.com/64";
                                                    }}
                                                />
                                            ) : (
                                                <span className="text-gray-400">No Image</span>
                                            )}
                                        </td>
                                        <td className="py-3 px-4 text-center">
                                            <button
                                                className={`px-3 py-1 rounded-md ${adding === product.unique_code
                                                    ? "bg-blue-400 cursor-not-allowed"
                                                    : "bg-blue-600 hover:bg-blue-700"
                                                    } text-white transition-colors`}
                                                onClick={() => addProduct(product)}
                                                disabled={adding === product.unique_code}
                                            >
                                                {adding === product.unique_code ? "Adding..." : "Add"}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )
                                : (
                                    <tr>
                                        {
                                            loading ? (
                                                <div className="text-center py-8">Loading products...</div>
                                            ) : (
                                                <td colSpan="8" className="py-4 text-center text-gray-500">
                                                    No products found matching your criteria
                                                </td>
                                            )
                                        }

                                    </tr>
                                )
                        }

                    </tbody>
                </table>
            </div >

            {/* Pagination Controls */}
            <div className="flex justify-between items-center mt-6" >
                <button
                    className={`px-4 py-2 rounded-md bg-gray-300 cursor-not-allowed text-white transition-colors`}
                    onClick={() => handlePagination(pagination.prev, "prev")}
                    disabled={!pagination.prev}
                >
                    Previous
                </button>

                <button
                    className={`px-4 py-2 rounded-md bg-gray-300 cursor-not-allowed text-white transition-colors`}
                    onClick={() => handlePagination(pagination.next, "next")}
                    disabled={!pagination.next}
                >
                    Next
                </button>
            </div >
        </div >
    );
};

export default ShopifyProductsList;
