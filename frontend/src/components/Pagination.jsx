function Pagination({ page, totalPages, setPage }) {
    return (
        <div className="flex justify-center mt-4">
            <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="px-4 py-2 mx-1 bg-gray-300 rounded disabled:opacity-50"
            >
                Prev
            </button>
            <span className="px-4 py-2">{page} / {totalPages}</span>
            <button
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
                className="px-4 py-2 mx-1 bg-gray-300 rounded disabled:opacity-50"
            >
                Next
            </button>
        </div>
    );
}

export default Pagination;
