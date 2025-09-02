import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import config from "../../../config";
import axios from "axios";
import Toast from "../../components/Toast";

function MerchantLogin() {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [toast, setToast] = useState(null);
const [shopName, setShopName] = useState("");
const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        const { email, password } = formData;

        if (!email || !password) {
            setToast({ message: "Email and password are required!", type: "error" });
            return;
        }

        try {
            const response = await axios.post(
                `${config.BASE_URL}/auth/store/login`,
                { merchant_email: email, password },
                { headers: config.HEADERS }
            );
            const { token } = response.data.data;

            if (response.status === 200) {
                localStorage.clear()

                localStorage.setItem("token", token);
                localStorage.setItem("role", "merchant");

                setToast({ message: response.message || "Login successful!", type: "success" });
                setTimeout(() => navigate("/merchant-dashboard", { state: { role: "merchant" } }), 500);

            } else {
                setToast({
                    message: response.data.message || "Login failed.",
                    type: "error",
                });
            }
        } catch (err) {
            setToast({
                message: err.response?.data?.message || "Invalid email or password.",
                type: "error",
            });
        }
    };
    
const handleOpenModal = () => {
    setIsModalOpen(true);
};

const handleShopifyLogin = () => {
    if (!shopName.trim()) {
        alert("Please enter your Shopify store name.");
        return;
    }
    const dotCount = (shopName.match(/\./g) || []).length;
    if (dotCount !== 2 || !shopName.endsWith(".com")) {
        alert("Invalid shop name! It should be in the format: mystore.myshopify.com");
        return;
    }

    window.location.href = `http://localhost:5001/auth/install?shop=${shopName}`;
};
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-2xl shadow-lg max-w-sm w-full">
                <h1 className="text-2xl font-bold mb-4 text-center text-gray-700">Merchant Login</h1>
                <form onSubmit={handleLogin}>
                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full p-2 mb-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        autoComplete="email"
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full p-2 mb-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        autoComplete="current-password"
                    />

                    <button
                        type="submit"
                        className="w-full bg-blue-500 text-white p-2 rounded-xl hover:bg-blue-600 transition duration-200"
                    >
                        Login
                    </button>
                </form>
                <p className="text-center mt-4 text-gray-600">
                    Don’t have an account?{" "}
                    <Link to="/merchant-register" className="text-blue-500 hover:underline">
                        Sign Up here
                    </Link>
                </p>


 {/* Shopify Login Button */}
<div className="text-center mt-4">
    <button onClick={handleOpenModal} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition">
        Login with Shopify
    </button>
</div>
</div>

{/* Shopify Store Name Modal */}
{isModalOpen && (
<div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center">
    <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-lg font-bold mb-4">Enter Your Shopify Store Name</h2>
        <input
            type="text"
            placeholder="e.g., mystore"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            className="border p-2 rounded w-full mb-4"
        />
        <button onClick={handleShopifyLogin} className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition w-full">
            Login
        </button>
    </div>
</div>
)}

{/* Show Toast Notification */}
{toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
</div>
);
}

export default MerchantLogin;

