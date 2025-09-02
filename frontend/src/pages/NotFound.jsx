const NotFoundPage = () => {
    return (
        <div className="h-screen flex items-center justify-center bg-gray-100">
            <div className="text-center">
                <h1 className="text-7xl font-bold text-blue-500">404</h1>
                <h2 className="text-2xl font-semibold mt-4 text-gray-700">Page Not Found</h2>
                <p className="text-gray-500 mt-2">Oops! The page you're looking for doesn't exist.</p>
                <a href="/" className="mt-6 inline-block bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition">
                    Go Home
                </a>
            </div>
        </div>
    );
};

export default NotFoundPage;
