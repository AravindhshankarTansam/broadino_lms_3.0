const fs = require("fs");
const path = require("path");
const unzipper = require("unzipper");
const xml2js = require("xml2js"); 

const { SCORM_DIR } = require("../../config/path");
const { detectMaterialType } = require("../../utils/materialTypeMapper");

exports.processScorm = async (file) => {
  const type = detectMaterialType(file.originalname);

  /*  BLOCK INVALID TYPES */
  if (["ppt", "doc"].includes(type)) {
    fs.unlinkSync(file.path);
    throw new Error("PPT/DOC must be uploaded as SCORM ZIP packages");
  }

  const folderName = `course_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const coursePath = path.join(SCORM_DIR, folderName);

  fs.mkdirSync(coursePath, { recursive: true });

  const isZip =
    file.mimetype === "application/zip" ||
    file.originalname.toLowerCase().endsWith(".zip");

  /* ================= ZIP (REAL SCORM) ================= */
  if (isZip) {
    await fs
      .createReadStream(file.path)
      .pipe(unzipper.Extract({ path: coursePath }))
      .promise();

    /*  NEW: Try manifest first */
    let launchFile = await getLaunchFileFromManifest(coursePath);

    /*  fallback */
    if (!launchFile) {
      launchFile = findIndexHtml(coursePath, coursePath);
    }

    if (!launchFile) {
      fs.writeFileSync(
        path.join(coursePath, "index.html"),
        `<html><body><h3>Invalid SCORM package</h3></body></html>`
      );
    } else if (launchFile !== "index.html") {
      console.log(" SCORM ENTRY:", launchFile);
      createRedirect(coursePath, launchFile);
    }
  }

  /* ================= AUTO SCORM WRAP ================= */
  else {
    const contentPath = path.join(coursePath, "content");
    fs.mkdirSync(contentPath, { recursive: true });

    const dest = path.join(contentPath, file.filename);
    fs.copyFileSync(file.path, dest);

    const ext = path.extname(file.filename).toLowerCase();

    let contentHTML = "";

    /*  VIDEO */
    if ([".mp4", ".webm"].includes(ext)) {
      contentHTML = `
        <video controls>
          <source src="./content/${file.filename}" type="video/mp4" />
          Your browser does not support video
        </video>
      `;
    }

    /*  PDF */
    else if (ext === ".pdf") {
      contentHTML = `
        <iframe src="./content/${file.filename}" frameborder="0"></iframe>
      `;
    }

    /* IMAGE */
    else {
      contentHTML = `
        <img src="./content/${file.filename}" />
      `;
    }

    /*  CLEAN HTML (UNCHANGED) */
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${file.originalname}</title>

  <style>
    body {
      margin: 0;
      padding: 0;
      background: #000;
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
    }

    video, iframe, img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  </style>
</head>
<body>

  ${contentHTML}

  <script>
    //  CRITICAL FIX: attach token path
    const base = window.location.pathname;

    document.querySelectorAll("img, iframe, video source").forEach(el => {
      let src = el.getAttribute("src");

      if (src && src.startsWith("./content")) {
        src = src.replace("./", "");
        el.setAttribute("src", base + "/" + src);
      }
    });
  </script>

</body>
</html>
`;

    fs.writeFileSync(path.join(coursePath, "index.html"), html);
  }

  /* 🧹 CLEANUP */
  fs.unlinkSync(file.path);

  return folderName;
};

/* ================= NEW HELPER ================= */

async function getLaunchFileFromManifest(coursePath) {
  const manifestPath = path.join(coursePath, "imsmanifest.xml");

  if (!fs.existsSync(manifestPath)) return null;

  try {
    const xmlData = fs.readFileSync(manifestPath, "utf8");
    const parsed = await xml2js.parseStringPromise(xmlData);

    const resources = parsed.manifest?.resources?.[0]?.resource;

    if (!resources) return null;

    for (const res of resources) {
      if (res.$?.href) {
        return res.$.href;
      }
    }

    return null;
  } catch (err) {
    console.error(" ERROR MANIFEST PARSE:", err);
    return null;
  }
}

/* ================= HELPERS ================= */

function findIndexHtml(dir, baseDir) {
  const files = fs.readdirSync(dir);

  for (const f of files) {
    const full = path.join(dir, f);

    if (fs.statSync(full).isDirectory()) {
      const found = findIndexHtml(full, baseDir);
      if (found) return found;
    } else if (f.toLowerCase() === "index.html") {
      return path.relative(baseDir, full).replace(/\\/g, "/");
    }
  }

  return null;
}

function createRedirect(basePath, target) {
  fs.writeFileSync(
    path.join(basePath, "index.html"),
    `
<html>
  <head>
    <meta http-equiv="refresh" content="0; url=./${target}" />
  </head>
</html>
`
  );
}