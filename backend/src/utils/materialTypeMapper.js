const path = require("path");

exports.detectMaterialType = (filename) => {
  const ext = path.extname(filename).toLowerCase();

  if ([".mp4", ".mov", ".avi", ".mkv"].includes(ext)) return "video";
  if ([".ppt", ".pptx"].includes(ext)) return "ppt";
  if ([".pdf"].includes(ext)) return "pdf";
  if ([".doc", ".docx"].includes(ext)) return "doc";
  if ([".png", ".jpg", ".jpeg", ".svg"].includes(ext)) return "image";

  return "other";
};