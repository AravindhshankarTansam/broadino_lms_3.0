const multer = require("multer");
const path = require("path");
const fs = require("fs");

const { PRIVATE_DIR, SCORM_DIR } = require("../config/path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const storageType = req.body.storage_type || "file";

    let uploadPath =
      storageType === "scorm"
        ? SCORM_DIR
        : path.join(PRIVATE_DIR, "materials");

    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const clean = file.originalname.replace(/\s+/g, "_");
    cb(null, Date.now() + "_" + clean);
  },
});

const upload = multer({ storage });

/*  THIS IS THE FIX */
// module.exports = upload.single("file");
module.exports = upload.array("files", 20);