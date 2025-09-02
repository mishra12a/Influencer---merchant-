import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import InfluencerLogin from "./pages/influencer/InfluencerLogin";
import MerchantLogin from "./pages/merchant/MerchantLogin";
import InfluencerDashboard from "./pages/influencer/InfluencerDashboard";
import MerchantDashboard from "./pages/merchant/MerchantDashboard";
import NotFound from "./pages/NotFound";
import InfluencerRegister from "./pages/influencer/InfluencerRegister";
import MerchantRegister from "./pages/merchant/MerchantRegister";
import ProtectedRoute from "./components/ProtectedRoute";
import ProductList from "./pages/influencer/influencerProducts";
import ReferralLinks from "./pages/influencer/influencerReferralLink";
import MerchantProducts from "./pages/merchant/MerchantProducts";
import Orders from "./pages/merchant/MerchantOrders";
import ProductPage from "./pages/influencer/SingleProductPage";
import InfluencerOrders from "./pages/influencer/InfluencerOrders";
import ShopifyProductsList from "./pages/shopify/ShopifyProducts";

function App() {

  if (window.location.href.startsWith("http://localhost:5173/merchant-dashboard?token")) {

    const Authtoken = window.location.href.split("=")[1];
    localStorage.setItem("token", Authtoken);
    localStorage.setItem("role", "merchant")
    window.location.replace("http://localhost:5173/merchant-dashboard")
  }

  const role = localStorage.getItem("role");
  const isLoggedIn = localStorage.getItem("token");

  return (
    <Router>
      <Routes>
        {/* Default route redirects to the appropriate login page */}
        <Route path="/" element={<Navigate to={isLoggedIn ? (role === "merchant" ? "/merchant-dashboard" : "/influencer-dashboard") : "/influencer-login"} />} />

        {/* Public login & register routes */}
        <Route path="/influencer-login" element={isLoggedIn ? <Navigate to="/influencer-dashboard" /> : <InfluencerLogin />} />
        <Route path="/influencer-register" element={isLoggedIn ? <Navigate to="/influencer-dashboard" /> : <InfluencerRegister />} />
        <Route path="/merchant-login" element={isLoggedIn ? <Navigate to="/merchant-dashboard" /> : <MerchantLogin />} />
        <Route path="/merchant-register" element={isLoggedIn ? <Navigate to="/merchant-dashboard" /> : <MerchantRegister />} />
        <Route path="/product/:productCode" element={<ProductPage />} />

        {/* Influencer Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={["influencer"]} />}>
          <Route path="/influencer-dashboard" element={<InfluencerDashboard />} />
          <Route path="/influencer-referrals" element={<ReferralLinks />} />
          {/* <Route path="/Influencer-products" element={<ProductList />}  */}
          <Route path="/influencer-products" element={<ProductList />} />
          <Route path="/influencer-referrals" element={<ReferralLinks />} />
          <Route path="/influencer-orders" element={<InfluencerOrders />} />
        </Route>

        {/* Merchant Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={["merchant"]} />}>
          <Route path="/merchant-dashboard" element={<MerchantDashboard />} />
          <Route path="/merchant-orders" element={<Orders />} />

        </Route>


        <Route path="/merchant-shopify-products" element={<ShopifyProductsList />} />
        <Route path="/merchant-products" element={<MerchantProducts />} />
        <Route path="/invalid-merchant" element={<MerchantLogin />} />
        <Route path="/invalid-influencer" element={<InfluencerLogin />} />

        {/* Catch-all for unknown routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;