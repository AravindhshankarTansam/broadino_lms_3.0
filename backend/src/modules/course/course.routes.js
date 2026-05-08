const express = require("express");
const router = express.Router();

const {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  generateCourseToken,
  assignToOrganization,
  assignToInstitution,
  getCoursesByInstitution,
} = require("./course.controller");
const { PRIVATE_DIR } = require("../../config/path");
const authenticateUser = require("../../middleware/auth.middleware");
const { getFileFromToken } = require("../../utils/fileTokenStore");
const path = require("path");
// const { authorizeRoles } = require("../../middleware/roleMiddleware");

const upload = require("../../middleware/courseUploadMiddleware");


router.post("/", authenticateUser, upload, createCourse);

router.get("/", authenticateUser, getAllCourses);

router.get("/file/:token", async (req, res) => {
  try {
    const { token } = req.params;

    
    const record = await getFileFromToken(token, req);

    if (!record) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }

    const fullPath = path.join(PRIVATE_DIR, record.file_path);

    return res.sendFile(fullPath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "File error" });
  }
});

router.get("/:id", authenticateUser, getCourseById);

router.post("/:id/token", authenticateUser, generateCourseToken);


router.put("/:id", authenticateUser, upload, updateCourse);


router.delete("/:id", authenticateUser, deleteCourse);

// Access Management
router.post("/:courseId/assign-org", authenticateUser, assignToOrganization);
router.post("/:courseId/assign-inst", authenticateUser, assignToInstitution);
router.get("/institution/:instId", authenticateUser, getCoursesByInstitution);



module.exports = router;