import { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../config";
import Toast from "../../components/Toast";

function InfluencerProfile() {
    const [influencer, setInfluencer] = useState(null);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await axios.get(`${config.BASE_URL}/api/merchant/influencer-detail`, {
                    headers: { ...config.HEADERS, Authorization: `Bearer ${token}` }
                });
                setInfluencer(response.data.data);
            } catch (err) {
                setToast({
                    message: err.response?.data?.message || "Failed to load profile data.",
                    type: "error",
                });
            }
        };

        fetchProfile();
    }, []);

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
                <h1 className="text-2xl font-bold mb-4 text-gray-700 text-center">Influencer Profile</h1>

                {influencer ? (
                    <div className="space-y-4">
                        <div>
                            <strong className="text-gray-600">Name:</strong>
                            <p className="text-gray-800">{influencer.name}</p>
                        </div>
                        <div>
                            <strong className="text-gray-600">Email:</strong>
                            <p className="text-gray-800">{influencer.email}</p>
                        </div>
                        <div>
                            <strong className="text-gray-600">Total Links:</strong>
                            <p className="text-gray-800">{influencer.totalLinks}</p>
                        </div>
                        <div>
                            <strong className="text-gray-600">Total Orders:</strong>
                            <p className="text-gray-800">{influencer.totalOrders}</p>
                        </div>
                        <div>
                            <strong className="text-gray-600">Total Revenue:</strong>
                            <p className="text-gray-800">${influencer.totalRevenue}</p>
                        </div>
                    </div>
                ) : (
                    <p className="text-center text-gray-500">Loading profile data...</p>
                )}
            </div>

            {/* Toast Notification */}
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

export default InfluencerProfile;