const path = require("path");

module.exports = {
  UPLOADS_ROOT: path.join(__dirname, "../../../uploads"),

  PUBLIC_DIR: path.join(__dirname, "../../../uploads/public"),
  PRIVATE_DIR: path.join(__dirname, "../../../uploads/private"),

  COURSE_PRIVATE_DIR: path.join(
    __dirname,
    "../../../uploads/private/courses"
  ),

  SCORM_DIR: path.join(__dirname, "../../../storage/scorm"),
};