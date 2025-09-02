import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Toast from "../../components/Toast";
import config from "../../../config";

function InfluencerLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [toast, setToast] = useState(null); // Toast state
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post(`${config.BASE_URL}/auth/influencer/login`, { email, password });
            const { token } = response.data.data;


            if (response.status === 200) {
                localStorage.clear()

                localStorage.setItem("token", token);
                localStorage.setItem("role", "influencer");
                setToast({ message: response.message || "Login successful!", type: "success" });
                setTimeout(() => navigate("/influencer-dashboard", { state: { role: "influencer", token: token } }), 500);
            }
        } catch (err) {
            setToast({ message: "Login failed. Check your email and password.", type: "error" });
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-2xl shadow-lg max-w-sm w-full">
                <h1 className="text-2xl font-bold mb-4 text-center">Influencer Login</h1>

                <form onSubmit={handleLogin}>
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full p-2 mb-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        autoComplete="email"
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full p-2 mb-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                        type="submit"
                        className="w-full bg-blue-500 text-white p-2 rounded-xl hover:bg-blue-600 transition duration-200"
                    >
                        Login
                    </button>
                </form>

                <p className="text-center mt-4 text-gray-600">
                    Not registered? <Link to="/influencer-register" className="text-blue-500 hover:underline">Sign Up</Link>
                </p>
                <p className="text-center mt-2 text-gray-600">
                    Are you a merchant? <Link to="/merchant-login" className="text-blue-500 hover:underline">Login here</Link>
                </p>
            </div>

            {/* Show Toast Notification */}
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

export default InfluencerLogin;