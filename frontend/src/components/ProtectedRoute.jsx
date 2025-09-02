import React from "react";
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute({ allowedRoles }) {
    const role = localStorage.getItem("role");
    const token = localStorage.getItem("token");

    if (!token) return <Navigate to={`/${role === "merchant" ? "merchant" : "influencer"}-login`} />;

    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to={`/${role === "merchant" ? "merchant-dashboard" : "influencer-dashboard"}`} />;
    }

    return <Outlet />;
}

export default ProtectedRoute;