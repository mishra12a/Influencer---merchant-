import { useEffect, useState, lazy, Suspense } from "react";
import axios from "axios";
import config from "../../../config";
import Toast from "../../components/Toast";
import Navbar from "../../components/Navbar";

const Chart = lazy(() => import("react-apexcharts"));

function MerchantDashboard() {
    const [dashboardData, setDashboardData] = useState({
        totalProducts: 0,
        totalOrders: 0,
        grossSales: "0.00",
        orderWithCommissionCount: 0,
        commissionGiven: "0.00",
        allOrders: [],
        orderWithCommissionRows: [],
    });

    const [toast, setToast] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await axios.get(`${config.BASE_URL}/api/merchant/merchant-dashboard`, {
                    headers: { ...config.HEADERS, Authorization: `Bearer ${localStorage.getItem("token")}` },
                });

                if (response.status === 200 && response.data.message === "Success") {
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

    const processChartData = () => {
        // Sort orders by updatedAt to ensure chronological order
        const sortedOrders = [...dashboardData.allOrders].sort((a, b) => 
            new Date(a.updatedAt) - new Date(b.updatedAt));
        
        // Create a map of order_id to commission
        const commissionMap = {};
        dashboardData.orderWithCommissionRows.forEach(row => {
            commissionMap[row.order_id] = parseFloat(row.commissionGiven);
        });
        
        // Calculate cumulative values
        let cumulativeGrossSales = 0;
        let cumulativeCommission = 0;
        
        const chartData = sortedOrders.map(order => {
            const orderTime = new Date(order.updatedAt).getTime();
            const orderPrice = parseFloat(order.total_price);
            const commission = commissionMap[order.id] || 0; // Zero if no commission
            
            // Update cumulative values
            cumulativeGrossSales += orderPrice;
            cumulativeCommission += commission;
            
            // Return a data point with all three values and metadata
            return {
                x: orderTime,
                grossSales: cumulativeGrossSales,
                commission: cumulativeCommission,
                netSales: cumulativeGrossSales - cumulativeCommission,
                orderId: order.id,
                hasCommission: !!commissionMap[order.id]
            };
        });
        
        // Create series from the unified data
        return [
            {
                name: "Gross Sales",
                data: chartData.map(point => ({ x: point.x, y: point.grossSales, orderId: point.orderId }))
            },
            {
                name: "Commission",
                data: chartData.map(point => ({ x: point.x, y: point.commission, orderId: point.orderId, hasCommission: point.hasCommission }))
            },
            {
                name: "Net Sales",
                data: chartData.map(point => ({ x: point.x, y: point.netSales, orderId: point.orderId }))
            }
        ];
    };

    const chartSeries = processChartData();

    const chartOptions = {
        chart: {
            type: "area",
            stacked: false,
            height: 350,
            zoom: {
                type: "x",
                enabled: true,
                autoScaleYaxis: true,
            },
            toolbar: {
                autoSelected: "zoom",
            },
        },
        colors: ["#FFD700", "#FF0000", "#00FF00"],
        dataLabels: { enabled: false },
        markers: { 
            size: 6,
            strokeWidth: 3,
            strokeColors: ["#FFD700", "#FF0000", "#00FF00"],
            fillOpacity: 1,
            hover: {
                size: 10,
                sizeOffset: 3
            }
        },
        title: { text: "Gross Sales, Commission, and Net Sales Over Time", align: "left" },
        fill: {
            type: "gradient",
            gradient: {
                shadeIntensity: 1,
                inverseColors: false,
                opacityFrom: 0.5,
                opacityTo: 0,
                stops: [0, 90, 100],
            },
        },
        yaxis: { title: { text: "Amount (₹)" } },
        xaxis: { type: "datetime" },
        tooltip: {
            enabled: true,
            shared: true,
            intersect: false,
            followCursor: true,
            marker: {
                show: true,
            },
            x: {
                show: true,
                format: 'dd MMM yyyy HH:mm'
            },
            custom: ({ seriesIndex, dataPointIndex, w }) => {
                try {
                    // Comprehensive safety checks
                    if (!w.globals.series || w.globals.series.length === 0) {
                        return `<div class="p-2 bg-gray-800 text-white rounded shadow">No data available</div>`;
                    }
        
                    // Find the first non-empty series to use as a reference for x-axis and dataPointIndex
                    const validSeriesIndex = w.globals.series.findIndex(series => 
                        series && series.length > 0 && dataPointIndex < series.length
                    );
        
                    // If no valid series found, return error message
                    if (validSeriesIndex === -1) {
                        return `<div class="p-2 bg-gray-800 text-white rounded shadow">Invalid data series</div>`;
                    }
        
                    // Use the valid series index to get timestamp
                    const timestamp = w.globals.seriesX[validSeriesIndex][dataPointIndex];
                    const date = timestamp ? new Date(timestamp).toLocaleString() : "N/A";
                    
                    let tooltipContent = `
                        <div class="p-3 bg-gray-800 text-white rounded shadow-lg">
                            <div class="text-sm font-semibold mb-2">${date}</div>
                            <div class="space-y-1">`;
                    
                    // Dynamically handle available series
                    w.globals.series.forEach((series, index) => {
                        // Only process if series exists and has data at this point
                        if (series && series[dataPointIndex] !== undefined) {
                            const seriesName = w.globals.seriesNames[index] || `Series ${index}`;
                            const value = series[dataPointIndex];
                            
                            let color = "#fff";
                            if (seriesName === "Gross Sales") color = "#FFD700";
                            if (seriesName === "Commission") color = "#FF0000";
                            if (seriesName === "Net Sales") color = "#00FF00";
                            
                            tooltipContent += `
                                <div class="flex justify-between items-center">
                                    <span style="color: ${color}; font-weight: 600;">${seriesName}:</span>
                                    <span class="ml-4">₹${Number(value).toFixed(2)}</span>
                                </div>`;
                        }
                    });
                    
                    tooltipContent += `
                            </div>
                        </div>`;
                        
                    return tooltipContent;
                } catch (error) {
                    console.error("Tooltip error:", error);
                    return `<div class="p-2 bg-gray-800 text-white rounded shadow">
                        <div>Error displaying tooltip</div>
                    </div>`;
                }
            }
        },
        legend: {
            position: "top",
            horizontalAlign: "right",
            markers: {
                fillColors: ["#FFD700", "#FF0000", "#00FF00"], // Match the colors for Gross Sales, Commission, and Net Sales
            },
        },
        stroke: {
            curve: "smooth",
        },
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar role="merchant" />

            <div className="container mx-auto p-4 mt-20">
                <h1 className="text-3xl font-bold text-gray-800 mb-6">Merchant Dashboard</h1>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                        <h2 className="text-xl font-semibold text-gray-700">Total Products</h2>
                        <p className="text-3xl font-bold text-blue-500">{dashboardData.totalProducts}</p>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                        <h2 className="text-xl font-semibold text-gray-700">Total Orders</h2>
                        <p className="text-3xl font-bold" style={{ color: "#00FF00" }}>{dashboardData.totalOrders}</p>
                    </div>

                    <div className="relative group inline-block">
                        <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                            <h2 className="text-xl font-semibold text-gray-700">
                                Gross Sales
                            </h2>

                            <span className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-700 text-white text-xs px-3 py-1 rounded w-max opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-lg">
                                Total revenue before commission deduction
                            </span>
                            <p className="text-3xl font-bold" style={{color: "#FFD700"}}>₹{parseFloat(dashboardData.grossSales || 0).toFixed(2)}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                        <h2 className="text-xl font-semibold text-gray-700">Orders with Commission</h2>
                        <p className="text-3xl font-bold" style={{color: "#FF0000"}}>{dashboardData.orderWithCommissionCount}</p>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-lg text-center">
                        <h2 className="text-xl font-semibold text-gray-700">Commission Given</h2>

                        {/* Ensure there is at least one orderWithCommission */}
                        {dashboardData.orderWithCommissionRows?.length > 0 ? (
                            <>
                                <p className="text-3xl font-bold" style={{color: "#FF0000"}}>
                                    ₹{dashboardData.orderWithCommissionRows.map((order) => parseFloat(order.commissionGiven)).reduce((a, b) => a + b).toFixed(2)}
                                </p>
                                <p className="text-sm text-gray-500">
                                    Last Updated: {new Date(dashboardData.allOrders[0].updatedAt).toLocaleString()}
                                </p>
                            </>
                        ) : (
                            <p className="text-gray-500">No commission data available</p>
                        )}
                    </div>

                    <div className="relative group bg-white p-6 rounded-lg shadow-lg text-center flex flex-col justify-center">
                        <h2 className="text-xl font-semibold text-gray-700">
                            Net Sales
                        </h2>

                        <span className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-gray-700 text-white text-xs px-3 py-1 rounded w-max opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 shadow-lg">
                            Gross Sales after commission deduction
                        </span>

                        <p className="text-3xl font-bold" style={{ color: "#00FF00" }}>
                            ₹{dashboardData.grossSales && dashboardData.orderWithCommissionRows?.length > 0
                                ? (parseFloat(dashboardData.grossSales) -
                                    dashboardData.orderWithCommissionRows
                                        .map((order) => parseFloat(order.commissionGiven))
                                        .reduce((a, b) => a + b, 0)
                                ).toFixed(2)
                                : parseFloat(dashboardData.grossSales || "0").toFixed(2)}
                        </p>
                    </div>
                </div>

                {/* Graph */}
                <div className="bg-white p-6 rounded-lg shadow-lg mt-6">
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Sales and Commission Over Time</h2>
                    {dashboardData.allOrders?.length > 0 ? (
                        <Suspense fallback={<p>Loading chart...</p>}>
                            <Chart options={chartOptions} series={chartSeries} type="area" height={350} />
                        </Suspense>
                    ) : (
                        <p className="text-gray-500">No order data available.</p>
                    )}
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    );
}

export default MerchantDashboard;
