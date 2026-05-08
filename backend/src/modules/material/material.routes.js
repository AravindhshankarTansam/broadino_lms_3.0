const express = require("express");
const router = express.Router();

const {
  createMaterial,
  updateMaterial,
  getMaterialsByChapter,
  deleteMaterial,
} = require("./material.controller");

const authenticateUser = require("../../middleware/auth.middleware");
const upload = require("../../middleware/materialUploadMiddleware");

const mime = require("mime-types");
const path = require("path");
const fs = require("fs");

const { SCORM_DIR, PRIVATE_DIR } = require("../../config/path");
const { getFileFromToken } = require("../../utils/fileTokenStore");
const { AppDataSource } = require("../../config/db");

const MaterialRepo = AppDataSource.getRepository("Material");
const MaterialAccessLogRepo = AppDataSource.getRepository("MaterialAccessLog");

/* CREATE */
router.post("/", authenticateUser, upload, createMaterial);

/* UPDATE */
router.put("/:id", authenticateUser, upload, updateMaterial);

/* GET */
router.get("/chapter/:chapter_id", authenticateUser, getMaterialsByChapter);

/* DELETE */
router.delete("/:id", authenticateUser, deleteMaterial);

/* FILE ACCESS */


router.get(/^\/file\/([^\/]+)(\/.*)?$/, async (req, res) => {
  try {
    const token = req.params[0];
    const rawPath = (req.params[1] || "").replace(/^\/+/, "");

    let relativePath = decodeURIComponent(rawPath.split("?")[0]);

    console.log(" TOKEN:", token);
    console.log(" ORIGINAL PATH:", relativePath);

    const record = await getFileFromToken(token,req);

    if (!record) {
      console.log(" TOKEN NOT FOUND:", token);
      return res.status(403).send("Invalid token");
    }

    const baseDir = path.join(SCORM_DIR, record.file_path);

    let filePath;

    // =========================
    //  ROOT REQUEST (FIXED)
    // =========================
    if (!relativePath) {
      const contentDir = path.join(baseDir, "content");

      //  NEW: detect single file inside content folder
      if (fs.existsSync(contentDir)) {
        const files = fs.readdirSync(contentDir).filter((f) =>
          fs.statSync(path.join(contentDir, f)).isFile()
        );

        if (files.length === 1) {
          const directFile = path.join(contentDir, files[0]);

          console.log(" DIRECT FILE SERVE:", directFile);

          const contentType =
            mime.lookup(directFile) || "application/octet-stream";

          res.setHeader("Content-Type", contentType);
          res.setHeader("Access-Control-Allow-Origin", "http://localhost:3000"); // your frontend
          res.setHeader("Content-Disposition", "inline");
          res.setHeader(
            "Content-Security-Policy",
            "frame-ancestors 'self' http://localhost:3000"
          );

          //  video streaming support here too
          if (contentType.startsWith("video/")) {
            const stat = fs.statSync(directFile);
            const fileSize = stat.size;
            const range = req.headers.range;

            res.setHeader("Accept-Ranges", "bytes");

            if (!range) {
              res.writeHead(200, {
                "Content-Length": fileSize,
                "Content-Type": contentType,
              });
              return fs.createReadStream(directFile).pipe(res);
            }

            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1]
              ? parseInt(parts[1], 10)
              : fileSize - 1;

            res.writeHead(206, {
              "Content-Range": `bytes ${start}-${end}/${fileSize}`,
              "Content-Type": contentType,
              "Content-Length": end - start + 1,
            });

            return fs.createReadStream(directFile, { start, end }).pipe(res);
          }

          return fs.createReadStream(directFile).pipe(res);
        }
      }

      // =========================
      // fallback → SCORM index.html
      // =========================
      const indexPath = path.join(baseDir, "index.html");

      if (!fs.existsSync(indexPath)) {
        return res.status(404).send("Index file not found");
      }

      let html = fs.readFileSync(indexPath, "utf8");

      if (!html.includes("<base")) {
        html = html.replace(
          /<head([^>]*)>/i,
          `<head$1>\n  <base href="/material/file/${token}/" />`
        );
      }

      html = html.replace(
        /href="\/(?!material\/file\/|https?:|ftp:|mailto:|\/\/)([^"]*)"/g,
        `href="./$1"`
      );
      html = html.replace(
        /src="\/(?!material\/file\/|https?:|ftp:|mailto:|\/\/)([^"]*)"/g,
        `src="./$1"`
      );

      res.setHeader("Content-Type", "text/html");
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.setHeader("Access-Control-Allow-Origin", "http://localhost:3000"); // your frontend

      return res.send(html);
    }

    // =========================
    // FILE REQUEST
    // =========================

    let safeRelativePath = relativePath;

    if (!safeRelativePath.startsWith("res/")) {
      const tryResPath = path.join(baseDir, "res", safeRelativePath);

      if (fs.existsSync(tryResPath)) {
        safeRelativePath = path.join("res", safeRelativePath);
      }
    }

    filePath = path.join(baseDir, safeRelativePath);

    console.log(" FINAL PATH:", filePath);

    if (!filePath.startsWith(baseDir)) {
      return res.status(403).send("Forbidden");
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).send("File not found");
    }

    if (!record || Date.now() > record.expiry_time) {
      return res.status(403).send("Token expired or invalid");
    }

    const contentType = mime.lookup(filePath) || "application/octet-stream";
    
    if (filePath.endsWith(".pdf")) {
      res.setHeader("Content-Type", "application/pdf");
    } else {
      res.setHeader("Content-Type", contentType);
    }
    res.setHeader("Content-Disposition", "inline");

    res.setHeader(
      "Content-Security-Policy",
      "frame-ancestors 'self' http://localhost:3000"
    );

    res.setHeader("Access-Control-Allow-Origin", "http://localhost:3000"); 
    res.setHeader("Access-Control-Allow-Headers", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

    if (!contentType.includes("html")) {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    }

    console.log("🎭 MIME:", contentType);

    // =========================
    //  VIDEO STREAM SUPPORT
    // =========================
    if (contentType.startsWith("video/")) {
      const stat = fs.statSync(filePath);
      const fileSize = stat.size;
      const range = req.headers.range;

      res.setHeader("Accept-Ranges", "bytes");

      if (!range) {
        res.writeHead(200, {
          "Content-Length": fileSize,
          "Content-Type": contentType,
        });
        return fs.createReadStream(filePath).pipe(res);
      }

      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      res.writeHead(206, {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Content-Type": contentType,
        "Content-Length": end - start + 1,
      });

      return fs.createReadStream(filePath, { start, end }).pipe(res);
    }

    return fs.createReadStream(filePath).pipe(res);         

  } catch (err) {
    console.error(" FILE ROUTE ERROR:", err);
    res.status(500).send("File error");
  }
});

module.exports = router;