const multer = require("multer");
const path = require("path");
const fs = require("fs");

const { PUBLIC_DIR, PRIVATE_DIR } = require("../config/path");

/* =====================================================
   STORAGE CONFIG
===================================================== */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      let folder = "";

      //  PUBLIC → images
      if (file.fieldname === "course_image") {
        folder = path.join(PUBLIC_DIR, "course-images");
      }

      //  PRIVATE → videos
      else if (file.fieldname === "course_video") {
        folder = path.join(PRIVATE_DIR, "course-videos");
      }

      else {
        return cb(new Error("Invalid file field"), null);
      }

      // ensure folder exists
      fs.mkdirSync(folder, { recursive: true });

      cb(null, folder);
    } catch (err) {
      cb(err, null);
    }
  },

  filename: (req, file, cb) => {
    const timestamp = Date.now();

    const cleanName = file.originalname
      .replace(/\s+/g, "_")
      .toLowerCase();

    cb(null, `${timestamp}_${cleanName}`);
  },
});

/* =====================================================
   FILE FILTER (SECURITY)
===================================================== */
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  // allowed types
  const imageExts = [".jpg", ".jpeg", ".png", ".webp"];
  const videoExts = [".mp4", ".mkv", ".mov"];

  if (
    (file.fieldname === "course_image" && imageExts.includes(ext)) ||
    (file.fieldname === "course_video" && videoExts.includes(ext))
  ) {
    return cb(null, true);
  }

  return cb(new Error("Unsupported file type"), false);
};

/* =====================================================
   MULTER INSTANCE
===================================================== */
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB (for videos)
  },
});

/* =====================================================
   EXPORT (MULTI-FIELD)
===================================================== */
module.exports = upload.fields([
  { name: "course_image", maxCount: 1 },
  { name: "course_video", maxCount: 1 },
]);