import { useEffect, useState } from "react";
import axios from "axios";
import config from "../../../config";
import Navbar from "../../components/Navbar";
import Pagination from "../../components/Pagination";

function ReferralLinks() {
    const [referralLinks, setReferralLinks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [copiedLink, setCopiedLink] = useState("");
  let query = `page=${page}`;
    useEffect(() => {
        fetchReferralLinks();
    }, [page]);

    const fetchReferralLinks = async () => {
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                console.error("No token found. Please login.");
                return;
            }

            const response = await axios.get(`${config.BASE_URL}/api/influencer/referral-links?${query}`, {
                headers: {
                    ...config.HEADERS,
                    Authorization: `Bearer ${token}`
                },
                params: { page },
            });
          
            setReferralLinks(response.data.data.referralLinks || []);
            setTotalPages(response.data.data.totalPages);
           
        } catch (error) {
            console.error("Error fetching referral links:", error);
            setError("Failed to load referral links. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (link) => {
        navigator.clipboard.writeText(link);
        setCopiedLink(link);
        setTimeout(() => setCopiedLink(""), 2000);
    };

    return (
        <div className="min-h-screen bg-gray-100 py-10 pt-20">
            <Navbar role="influencer" />
            <div className="container mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-800 text-center mb-6">Your Referral Links</h1>

                {loading ? (
                    <p className="text-center text-lg">Loading...</p>
                ) : error ? (
                    <p className="text-center text-red-
                    00">{error}</p>
                ) : referralLinks.length === 0 ? (
                    <p className="text-center text-gray-600">No referral links found.</p>
                ) : (
                    <div className="overflow-x-auto bg-white p-6 rounded-lg shadow-md">
                        <table className="w-full border-collapse border border-gray-300">
                            <thead>
                                <tr className="bg-gray-200">
                                    <th className="border border-gray-300 px-4 py-2">Referral Link</th>
                                    <th className="border border-gray-300 px-4 py-2">Revenue</th>
                                    <th className="border border-gray-300 px-4 py-2">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {referralLinks.map((linkData) => (

                                    <tr key={linkData.id} className="text-center">
                                        <td className="border border-gray-300 px-4 py-2">
                                            <a href={linkData.referral_link} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">
                                                {linkData.referral_link}
                                            </a>
                                        </td>

                                        <td className="border border-gray-300 px-4 py-2 text-green-600">
                                            {Number(linkData.revenue).toFixed(2)}
                                        </td>


                                        <td className="border border-gray-300 px-4 py-2">
                                            <button
                                                onClick={() => copyToClipboard(linkData.referral_link)}
                                                className="bg-blue-500 text-white px-3 py-1 rounded"
                                            >
                                                {copiedLink === linkData.referral_link ? "Copied!" : "Copy"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                
                 {totalPages > 1 && (
                    <div className="mt-6 flex justify-center">
                        <Pagination page={page} totalPages={totalPages} setPage={setPage} disabled={loading} />
                    </div>
                )}
                 
            </div>
        </div>
    );
}

export default ReferralLinks;

