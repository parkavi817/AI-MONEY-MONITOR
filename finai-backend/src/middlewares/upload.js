const multer = require('multer');

// Configure multer to store files in memory for easier processing
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

module.exports = upload;
