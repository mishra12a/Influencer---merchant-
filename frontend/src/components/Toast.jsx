import { useEffect } from "react";

function Toast({ message, type, onClose }) {
    useEffect(() => {
        const timer = setTimeout(onClose, 5000); // Auto-close after 5s
        return () => clearTimeout(timer);
    }, [onClose]);

    return (
        <div
            className={`fixed top-20 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded-lg shadow-md text-white flex items-center justify-between ${type === "success" ? "bg-green-500" : "bg-red-500"
                }`}
            style={{ zIndex: 50 }}
        >
            <span>{message}</span>
            <button onClick={onClose} className="ml-4 text-white font-bold px-2">
                ×
            </button>
        </div>
    );
}

export default Toast;
