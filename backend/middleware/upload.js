const multer = require("multer");
const multerS3 = require("multer-s3");
const path = require("path");
const s3Client = require("../config/s3");

// Only allow real image files to reach S3 (frontend also validates this,
// but the backend must never trust the client).
const imageFileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|avif/;
  const extOk = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = allowedTypes.test(file.mimetype);

  if (extOk && mimeOk) {
    return cb(null, true);
  }
  cb(new Error("Only .jpg, .jpeg, .avif, .png or .webp image files are allowed"));
};

// multer-s3 streams the file straight to the bucket - the file never
// touches the server's disk.
const profileUpload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: process.env.AWS_S3_BUCKET_NAME,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    key: (req, file, cb) => {
      const uniqueName = `profile-pictures/${req.user._id}-${Date.now()}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB max
  fileFilter: imageFileFilter,
});

// Up to 5 product images per product, stored under product-images/ in the same bucket
const productUpload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: process.env.AWS_S3_BUCKET_NAME,
    contentType: multerS3.AUTO_CONTENT_TYPE,
    key: (req, file, cb) => {
      const uniqueName = `product-images/${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 5 }, // 5MB per image, max 5 images
  fileFilter: imageFileFilter,
});

module.exports = { profileUpload, productUpload };