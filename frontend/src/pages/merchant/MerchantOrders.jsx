import { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../config";
import Navbar from "../../components/Navbar";
import Pagination from "../../components/Pagination";

function OrdersList() {
    const [orders, setOrders] = useState([]);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [months, setMonths] = useState("");
    const [loading, setLoading] = useState(true);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        fetchOrders();
    }, [page, search, months]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");
            if (!token) {
                console.error("No token found. Please login.");
                return;
            }

            const queryParams = new URLSearchParams({
                page,
                search: search.trim(), 
                months
            }).toString();
    
            const response = await axios.get(`${config.BASE_URL}/api/merchant/order?${queryParams}`, {
                headers: {
                    ...config.HEADERS,
                    Authorization: `Bearer ${token}`,
                },
            });
            setOrders(response.data.data.orders);
            setTotalPages(response.data.data.totalPages);
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setPage(1); 
    };

    const handleMonthChange = (e) => {
        setMonths(e.target.value);
        setPage(1); 
    };

    return (
        <div className="min-h-screen bg-gray-100 py-10 pt-20">
            <Navbar role="merchant" />
            <div className="container mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">Order List</h1>

                {/* Search and Filter */}
                <div className="flex flex-col md:flex-row items-center justify-between mb-6">
                    <input
                        type="text"
                        placeholder="Search by Order No or Store Name..."
                        value={search}
                        onChange={handleSearchChange}
                        className="border p-2 rounded-lg w-full md:w-1/3"
                    />

                    <select
                        value={months}
                        onChange={handleMonthChange}
                        className="border p-2 rounded-lg w-full md:w-1/3 mt-3 md:mt-0"
                    >
                        <option value="">All Time</option>
                        <option value="1">Last 1 Month</option>
                        <option value="3">Last 3 Months</option>
                        <option value="6">Last 6 Months</option>
                    </select>
                </div>

                {/* Orders List */}
                {orders.length === 0 ? (
                    <p className="text-center text-lg text-gray-600 mt-6">No orders found.</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
                        {orders.map((order) => (
                            <div
                                key={order.id}
                                className="bg-white p-5 rounded-lg shadow-lg transform hover:scale-105 transition duration-300"
                            >
                               
                                <h2 className="text-gray-600 mt-2">Order No: {order.order_number}</h2>
                                <p className="text-gray-600 mt-2">Status: {order.status}</p>
                                <p className="text-gray-600 mt-2">Total: ₹{order.total_price}</p>
                                <p className="text-md text-gray-700 mt-2">Ordered on: {new Date(order.createdAt).toLocaleDateString()}</p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-6 flex justify-center">
                        <Pagination page={page} totalPages={totalPages} setPage={setPage} disabled={loading} />
                    </div>
                )}
            </div>
        </div>
    );
}

export default OrdersList;
