const courseService = require("./course.service");
const { generateFileToken } = require("../../utils/fileTokenStore");
const { AppDataSource } = require("../../config/db");
const CourseRepo = AppDataSource.getRepository("Course");

/* =========================
   CREATE
========================= */
exports.createCourse = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const course = await courseService.createCourse(
      req.body,
      req.files,
      req.user
    );

    res.status(201).json({
      success: true,
      message: "Course created",
      course_id: course.course_id,
      slug: course.slug, 
    });

  } catch (err) {
    console.error("Create Course Error:", err);

    const knownErrors = [
      "Course name required",
      "Invalid category",
      "Price required for paid course",
    ];

    if (knownErrors.includes(err.message)) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Create failed",
    });
  }
};

/* =========================
   GET ALL
========================= */
exports.getAllCourses = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const data = await courseService.getAllCourses(req.user);

    res.json({
      success: true,
      data,
    });

  } catch (err) {
    console.error("Get All Courses Error:", err);

    res.status(500).json({
      success: false,
      message: "Fetch failed",
    });
  }
};

/* =========================
   GET BY ID OR SLUG
========================= */
exports.getCourseById = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const idOrSlug = req.params.id; 

    const data = await courseService.getCourseById(
      idOrSlug,
      req.user
    );

    if (!data) {
      return res.status(404).json({
        success: false,
        message: "Not found",
      });
    }

    res.json({
      success: true,
      data,
    });

  } catch (err) {
    console.error("Get Course Error:", err);

    if (err.code === 'LICENSE_INACTIVE' || err.code === 'LICENSE_EXPIRED') {
      return res.status(403).json({
        success: false,
        message: err.message,
        code: err.code
      });
    }

    res.status(500).json({
      success: false,
      message: "Fetch failed",
    });
  }
};

/* =========================
   UPDATE (ID ONLY)
========================= */
exports.updateCourse = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ID",
      });
    }

    const updated = await courseService.updateCourse(
      id,
      req.body,
      req.files
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Not found",
      });
    }

    res.json({
      success: true,
      message: "Updated",
    });

  } catch (err) {
    console.error("Update Course Error:", err);

    res.status(500).json({
      success: false,
      message: "Update failed",
    });
  }
};

/* =========================
   DELETE (ID ONLY)
========================= */
exports.deleteCourse = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ID",
      });
    }

    const deleted = await courseService.deleteCourse(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Not found",
      });
    }

    res.json({
      success: true,
      message: "Deleted",
    });

  } catch (err) {
    console.error("Delete Course Error:", err);

    res.status(500).json({
      success: false,
      message: "Delete failed",
    });
  }
};

exports.generateCourseToken = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ID",
      });
    }

    const course = await CourseRepo.findOne({
      where: { course_id: id },
    });

    if (!course || !course.course_video) {
      return res.status(404).json({
        success: false,
        message: "Video not found",
      });
    }

    const token = await generateFileToken({
      file_path: course.course_video|| "", 
      material_id: null,
      userId: req.user.id, 
      type: "course_video",
    });

    res.json({
      success: true,
      token,
    });

  } catch (err) {
    console.error("Generate Token Error:", err);

    res.status(500).json({
      success: false,
      message: "Token generation failed",
    });
  }
};

/* =========================
   ACCESS MANAGEMENT
========================= */

exports.assignToOrganization = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { orgIds } = req.body;

    if (!Array.isArray(orgIds)) {
      return res.status(400).json({ success: false, message: "orgIds must be an array" });
    }

    await courseService.assignToOrganization(courseId, orgIds);

    res.json({ success: true, message: "Course assigned to organizations" });
  } catch (err) {
    console.error("Assign to Org Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.assignToInstitution = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { instIds } = req.body;

    if (!Array.isArray(instIds)) {
      return res.status(400).json({ success: false, message: "instIds must be an array" });
    }

    await courseService.assignToInstitution(courseId, instIds);

    res.json({ success: true, message: "Course assigned to institutions" });
  } catch (err) {
    console.error("Assign to Inst Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCoursesByInstitution = async (req, res) => {
  try {
    const { instId } = req.params;
    const data = await courseService.getCoursesByInstitution(instId);
    res.json({ success: true, data });
  } catch (err) {
    console.error("Get Inst Courses Error:", err);
    res.status(500).json({ success: false, message: "Fetch failed" });
  }
};