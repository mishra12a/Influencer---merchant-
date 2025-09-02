import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import config from "../../../config";
import Toast from "../../components/Toast";
import Navbar from "../../components/Navbar";

function InfluencerDashboard() {
    const location = useLocation();
    const token = location.state?.token || localStorage.getItem("token");
    const [dashboardData, setDashboardData] = useState({
        totalLinks: 0,
        totalOrders: 0,
        totalRevenue: "0.00",
    });

    const [toast, setToast] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await axios.get(`${config.BASE_URL}/api/influencer/influencer-dashboard`, {
                    headers: { ...config.HEADERS, Authorization: `Bearer ${token}` },
                });

                if (response.status === 200 && response.data.status === "Success") {
                    setDashboardData(response.data.data);
                } else {
                    setToast({ message: "Failed to fetch dashboard data.", type: "error" });
                }
            } catch (err) {
                setToast({
                    message: err.response?.data?.message || "Something went wrong.",
                    type: "error",
                });
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Navbar */}
            <Navbar role="influencer" />

            {/* Dashboard Content */}
            <div className="container mx-auto p-4 mt-20">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Influencer Dashboard</h1>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                        <h2 className="text-xl font-semibold text-gray-700">Total Links</h2>
                        <p className="text-3xl font-bold text-blue-500">{dashboardData.totalLinks}</p>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                        <h2 className="text-xl font-semibold text-gray-700">Total Orders</h2>
                        <p className="text-3xl font-bold text-green-500">{dashboardData.totalOrders}</p>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                        <h2 className="text-xl font-semibold text-gray-700">Total Revenue</h2>
                        <p className="text-3xl font-bold text-yellow-500">₹{dashboardData.totalRevenue}</p>
                    </div>
                </div>
            </div>

            {/* Toast Notification */}
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

export default InfluencerDashboard;
