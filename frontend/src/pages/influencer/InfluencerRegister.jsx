import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import config from "../../../config";
import axios from "axios";
import Toast from "../../components/Toast";

function InfluencerRegister() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [toast, setToast] = useState(null);
    const navigate = useNavigate();


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        const { name, email, password, confirmPassword } = formData;

        // Basic validation checks
        if (!name || !email || !password || !confirmPassword) {
            setToast({ message: "All fields are required!", type: "error" });
            return;
        }

        if (password.length < 8) {
            setToast({ message: "Password must be at least 8 characters!", type: "error" });
            return;
        }

        if (password !== confirmPassword) {
            setToast({ message: "Passwords do not match!", type: "error" });
            return;
        }


        try {

            const response = await axios.post(`${config.BASE_URL}/auth/influencer/register`,
                { name, email, password },
                { headers: config.HEADERS }
            );

            if (response.status === 201) {
                setToast({ message: response.data.message, type: "success" });
                setTimeout(() => navigate("/influencer-login"), 2000);
            } else {
                setToast({
                    message: response.data.message || "Registration failed.",
                    type: "error",
                });
            }
        } catch (err) {
            setToast({
                message: err.response?.data?.message || "Something went wrong.",
                type: "error",
            });
        }
    }


    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-2xl shadow-lg max-w-sm w-full">
                <h1 className="text-2xl font-bold mb-4 text-center text-gray-700">Influencer Register</h1>
                <form onSubmit={handleRegister}>
                    <input
                        type="text"
                        name="name"
                        placeholder="Name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full p-2 mb-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full p-2 mb-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full p-2 mb-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm Password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="w-full p-2 mb-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <button
                        type="submit"
                        className="w-full bg-blue-500 text-white p-2 rounded-xl hover:bg-blue-600 transition duration-200"
                    >
                        Register
                    </button>
                </form>
                <p className="text-center mt-4 text-gray-600">
                    Already have an account?{" "}
                    <Link to="/influencer-login" className="text-blue-500 hover:underline">
                        Login here
                    </Link>
                </p>
            </div>

            {/* Show Toast Notification */}
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

export default InfluencerRegister;