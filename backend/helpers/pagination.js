exports.paginationObject = {
    limit: 10,
    page: 1,
    offset: 0
  }
  
  
  exports.getPagination = ({ total, limit, page = 1 }) => {
    if (!limit) limit = total
    return {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalRecords: total
    }
  }




  