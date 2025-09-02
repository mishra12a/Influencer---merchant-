const config = {
    BASE_URL: 'http://localhost:5001',
    UPLOAD_URL_LOCAL: 'C:/Users/aayus/OneDrive/Desktop/earnify/backend/uploads/',
    UPLOAD_URL_PUBLIC: 'http://localhost:5001/uploads/',
    HEADERS: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token")}` || null
    },
}
export default config