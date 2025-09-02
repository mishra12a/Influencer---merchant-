import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import config from "../../../config";
function ProductPage() {
    const { productCode } = useParams();
    const [searchParams] = useSearchParams();
    const referralId = searchParams.get("ref");
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const fullURL = window.location.href;
    
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await fetch(`${config.BASE_URL}/product/${productCode}?ref=${referralId}`);
                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Failed to fetch product");
                }

                setProduct(result.data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [productCode, referralId]);

    const handleBuyNow = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error("User not authenticated");
            }
            const response = await fetch(`${config.BASE_URL}/order`, {
                method: "POST",
                headers: {
                    ...config.HEADERS,
                    Authorization: `Bearer ${token}`
                },

                body: JSON.stringify({
                    productId: product?.id,
                    storeId: product?.store_id,
                    referral_link: fullURL || null,
                    quantity: 1
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to place order");
            }

            alert("Order placed successfully!");
        } catch (err) {
            alert(err.message);
        }
    };

    if (loading) return <p>Loading...</p>;
    if (error) return <p className="text-red-500">{error}</p>;
    if (!product) return <p className="text-gray-500">No product found</p>;

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-6 rounded-lg shadow-md max-w-md">
                <img
                  src ={product.product_image.replace(/\\/g, "/").replace(`${config.UPLOAD_URL_LOCAL}`, `${config.UPLOAD_URL_PUBLIC}`)}
                    alt={product.product_name}
                    className="w-full h-48 object-cover rounded-md"
                />
                <h1 className="text-xl font-bold mt-4">{product.product_name}</h1>
                <p className="text-gray-600">{product.product_description}</p>
                <p className="text-green-500 font-bold mt-2">${product.product_price}</p>
                {referralId && (
                    <p className="text-sm text-gray-500">Referral Code: {referralId}</p>
                )}
                <div className="flex justify-end mt-4">
                    <button
                        onClick={handleBuyNow}
                        className="px-6 py-3 bg-blue-500 text-white rounded-lg shadow-md hover:bg-orange-600 transition duration-300"
                    >
                        Buy Now
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ProductPage;



