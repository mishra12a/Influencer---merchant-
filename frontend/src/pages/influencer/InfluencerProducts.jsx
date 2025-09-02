import { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../config";
import Pagination from "../../components/Pagination";
import Navbar from "../../components/Navbar";


function ProductList() {
    const [products, setProducts] = useState([]);
    const [page, setPage] = useState(1);
    const [limit] = useState(3);
    const [searchTerm, setSearchTerm] = useState("");
    const [search, setSearch] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [pagination, setPagination] = useState({ totalRecords: 0, totalPages: 1 });
    const [generatedLinks, setGeneratedLinks] = useState({});
    const [loading, setLoading] = useState({});
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        fetchProducts();
    }, [page, search, minPrice, maxPrice]);


    const fetchProducts = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                console.error("No token found. Please login.");
                return;
            }

            const response = await axios.get(`${config.BASE_URL}/api/influencer/product`, {
                headers: {
                    ...config.HEADERS,
                    Authorization: `Bearer ${token}`
                },
                params: { page, limit, search, minPrice: minPrice || undefined, maxPrice: maxPrice || undefined }
            });

           const transformedProducts = response.data.data.data.map(product => ({
                           ...product,
                           product_image: product.product_image.replace(/\\/g, "/").replace(`${config.UPLOAD_URL_LOCAL}`, `${config.UPLOAD_URL_PUBLIC}`)
                       }));
           
                       setProducts(transformedProducts);
            setPagination(response.data.data.pagination);
        } catch (error) {
            console.error("Error fetching products:", error);
        }
    };

    const generateLink = async (product_code) => {
        setLoading((prev) => ({ ...prev, [product_code]: true }));
        setSuccessMessage("");

        try {
            const response = await axios.get(`${config.BASE_URL}/api/influencer/product/${product_code}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
            });

            if (response.data.data.product_link) {
              
                const link = response.data.data.product_link;
                setGeneratedLinks((prev) => ({ ...prev, [product_code]: link }));

                await navigator.clipboard.writeText(link);
                setSuccessMessage("Referral link copied to clipboard!");
            }
        } catch (error) {
            console.error("Error generating link:", error);
        } finally {
            setLoading((prev) => ({ ...prev, [product_code]: false }));
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 py-10 pt-20">
            <Navbar role="influencer" />
            <div className="container mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">Product List</h1>
                <div className="flex gap-4 mb-4">
                    <input
                        type="text"
                        placeholder="Search..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="border p-2 rounded w-full"
                    />
                    <input
                        type="number"
                        placeholder="Min Price"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="border p-2 rounded"
                    />
                    <input
                        type="number"
                        placeholder="Max Price"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="border p-2 rounded"
                    />
                </div>

                {products.length === 0 ? (
                    <p className="text-center text-lg text-gray-600 mt-6">No products found.</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
                        {products.map((product) => (
                            <div
                                key={product.id}
                                className="bg-white p-5 rounded-lg shadow-lg transform hover:scale-105 transition duration-300"
                            >
                                <img
                                    src={product.product_image}
                                    alt={product.product_name}
                                    className="w-full h-44 object-cover rounded-lg mb-4"
                                />
                                <h2 className="text-gray-600 mt-2 overflow-hidden text-ellipsis whitespace-wrap max-w-full">{product.product_name}</h2>
                                <p className="text-gray-600 mt-2 overflow-hidden text-ellipsis whitespace-wrap max-w-full">{product.product_description}</p>
                                <p className="text-lg font-semibold text-gray-900 mt-3">{product.product_price}</p>

                                <p className="text-md text-gray-700 mt-2">Stock: {product.product_quantity}</p>


                                {product.commission !== undefined && (
                                    <p className="text-md text-green-600 mt-2">Commission: {product.commission}%</p>
                                )}

                                <button
                                    onClick={() => generateLink(product.product_code)}
                                    className="bg-blue-500 text-white px-4 py-2 rounded mt-3 w-full"
                                    disabled={loading[product.product_code]}
                                >
                                    {loading[product.product_code] ? "Generating..." : "Generate Link"}
                                </button>
                                {generatedLinks[product.product_code] && (
                                    <p className="text-green-500 text-sm mt-2">
                                        Copied! <a href={generatedLinks[product.product_code]} target="_blank" rel="noopener noreferrer" className="underline">Open Link</a>
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-8 flex justify-center">
                    <Pagination page={page} totalPages={pagination.totalPages} setPage={setPage} />
                </div>
            </div>
        </div>
    );
}

export default ProductList;

