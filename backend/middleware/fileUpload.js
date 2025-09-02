const multer = require('multer');
const CustomError = require('../helpers/errors/CustomErrors');
const { RESPONSE_CODES } = require('../helpers/errors/ResponseCodes');
const path = require('path');
const fs = require('fs');
const { create } = require('domain');

// to create directory if not exists
createDirectory = (directory) => {
    if (!fs.existsSync(directory)) {
        fs.mkdirSync(directory, { recursive: true });
    }
};

// storage for multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '../uploads');
        
        // create directory if not exists
        createDirectory(uploadPath);

        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const fileName = Date.now() + path.extname(file.originalname);
        cb(null, fileName);
    }
})

// file filter for multer
const fileFilter = (req, file, cb) => {
    const allowedFileTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];

    if(file.mimetype && allowedFileTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new CustomError(RESPONSE_CODES.BAD_REQUEST, "Only jpeg, jpg, png and gif files are allowed!"));
    }
};

// Multer upload
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        files: 1, // allow only 1 file per request
        fileSize: 1024 * 1024 * 5 // 5 MB (max file size)
    }
});

module.exports = upload;