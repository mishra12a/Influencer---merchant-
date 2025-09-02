import { Link, useLocation, useNavigate } from "react-router-dom";

function Navbar({ role }) {
    const navigate = useNavigate();
    const location = useLocation();

    const links =
        role === "merchant"
            ? [
                { path: "/merchant-dashboard", label: "Dashboard" },
                { path: "/merchant-products", label: "Products" },
                { path: "/merchant-orders", label: "Orders" },

            ]
            : [
                { path: "/influencer-dashboard", label: "Dashboard" },
                { path: "/influencer-products", label: "Products" },
                { path: "/influencer-referrals", label: "Referral Links" },
                { path: "/influencer-orders", label: "Orders" },
            ];

    const handleLogout = () => {
        localStorage.clear();
        if (role === "merchant") {
            navigate("/merchant-login")
        } else {
            navigate("/influencer-login")
        }
    };

    return (
        <nav className="fixed top-0 w-full bg-gradient-to-r from-gray-700/80 to-gray-900/80 backdrop-blur-lg shadow-md p-4 flex justify-between items-center z-50">
            <ul className="flex space-x-6 text-white font-semibold">
                {links.map((link) => (
                    <li key={link.path}>
                        <Link
                            to={link.path}
                            className={`transition duration-300 hover:text-yellow-300 ${location.pathname === link.path
                                ? "border-b-2 border-yellow-300 pb-1"
                                : "pb-1"
                                }`}
                        >
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>

            <button
                onClick={handleLogout}
                className="bg-red-500 px-4 py-2 rounded-md hover:bg-red-600 transition duration-200 text-white font-medium"
            >
                Logout
            </button>
        </nav>
    );
}

export default Navbar;