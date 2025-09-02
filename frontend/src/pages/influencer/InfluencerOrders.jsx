import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import config from "../../../config";
import Toast from "../../components/Toast";
import Pagination from "../../components/Pagination";
import Navbar from "../../components/Navbar";

const debounce = (func, delay) => {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => func(...args), delay);
    };
};

function InfluencerOrders() {
    const [orders, setOrders] = useState([]);
    const [search, setSearch] = useState("");
    const [monthFilter, setMonthFilter] = useState("all");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [toast, setToast] = useState(null);
    const [loading, setLoading] = useState(false);

    const buildQuery = (searchTerm, months, page) => {
        let query = `page=${page}&`;
        if (searchTerm) query += `search=${encodeURIComponent(searchTerm)}&`;
        if (months !== "all") query += `months=${months}&`;
        return query;
    };

    const fetchOrders = async (query = "") => {
        setLoading(true);
        try {
            const response = await axios.get(
                `${config.BASE_URL}/api/influencer/influencer-orders?${query}`,
                { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
            );
            setOrders(response.data.data.orders);
            setTotalPages(response.data.data.totalPages);
        } catch (error) {
            setToast({ message: error.response?.data?.message || "Failed to fetch orders.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    const debouncedSearch = useCallback(
        debounce((searchTerm) => {
            const query = buildQuery(searchTerm, monthFilter, 1);
            setPage(1);
            fetchOrders(query);
        }, 500),
        [monthFilter]
    );

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearch(value);
        debouncedSearch(value);
    };

    const handleMonthFilter = (e) => {
        const months = e.target.value;
        setMonthFilter(months);
        setPage(1);

        const query = buildQuery(search, months, 1);
        fetchOrders(query);
    };

    useEffect(() => {
        const query = buildQuery(search, monthFilter, page);
        fetchOrders(query);
    }, [page]);

    return (<>
        <Navbar role="influencer" />
        <div className="p-6 mt-3">
            <h1 className="text-2xl font-bold mb-4">My Orders</h1>

            {/* Search Bar */}
            <div className="mb-4 flex justify-between items-center gap-2">
                <input
                    type="text"
                    placeholder="Search Order #"
                    value={search}
                    onChange={handleSearchChange}
                    className="p-2 border rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                {/* Month Filter Dropdown */}
                <select
                    value={monthFilter}
                    onChange={handleMonthFilter}
                    className="p-2 border rounded-md bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="all">All Time</option>
                    <option value="1">Last 1 Month</option>
                    <option value="3">Last 3 Months</option>
                    <option value="6">Last 6 Months</option>
                </select>
            </div>

            {/* Orders Table */}
            {loading ? (
                <p className="text-center text-gray-500">Loading orders...</p>
            ) : orders.length > 0 ? (
                <table className="w-full border-collapse border border-gray-300 shadow-md text-center">
                    <thead className="bg-blue-500 text-white">
                        <tr>
                            <th className="p-2 border border-gray-200">Order #</th>
                            <th className="p-2 border border-gray-200">Store</th>
                            <th className="p-2 border border-gray-200">Date</th>
                            <th className="p-2 border border-gray-200">Total Reward (₹)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((order, index) => (
                            <tr key={index} className="odd:bg-gray-100 even:bg-white hover:bg-gray-200 transition">
                                <td className="p-2 border border-gray-200">{order.orderNumber}</td>
                                <td className="p-2 border border-gray-200">{order.storeName}</td>
                                <td className="p-2 border border-gray-200">{order.orderDate}</td>
                                <td className="p-2 border border-gray-200 font-semibold text-green-500">
                                    ₹{order.totalReward}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p className="text-center text-gray-600 mt-4">No orders found!</p>
            )}

            {/* Pagination Component */}
            {totalPages > 1 && <Pagination page={page} totalPages={totalPages} setPage={setPage} />}

            {/* Show Toast Notification */}
            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    </>
    );
}

export default InfluencerOrders;