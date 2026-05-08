const path = require("path");
const fs = require("fs");

const { AppDataSource } = require("../../config/db");
const { SCORM_DIR } = require("../../config/path");
const { processScorm } = require("../scorm/scorm.service");
const { generateFileToken } = require("../../utils/fileTokenStore");

const MaterialRepo = AppDataSource.getRepository("Material");

/* ================= CREATE ================= */
exports.createMaterial = async (data, files) => {
  if (!files || files.length === 0) {
    throw new Error("No files uploaded");
  }

  const results = [];

  for (const file of files) {
    const folderName = await processScorm(file);

    const material = MaterialRepo.create({
      chapter_id: Number(data.chapter_id),
      material_name: file.originalname,
      material_type: file.mimetype,
      storage_type: "scorm",
      file_path: folderName,
      file_size_kb: Math.round(file.size / 1024),
    });

    const saved = await MaterialRepo.save(material);
    results.push(saved);
  }

  return results;
};
/* ================= UPDATE ================= */
exports.updateMaterial = async (id, data, files) => {
  const material = await MaterialRepo.findOne({
    where: { material_id: Number(id) },
  });

  if (!material) throw new Error("Material not found");

  const {
    material_name,
    is_downloadable,
    is_mandatory,
  } = data;

  if (files && files.length > 0) {
    if (files.length > 1) {
      throw new Error("Only one file allowed in update");
    }

    const file = files[0];

    if (material.storage_type === "scorm" && material.file_path) {
      const oldPath = path.join(SCORM_DIR, material.file_path);

      if (fs.existsSync(oldPath)) {
        fs.rmSync(oldPath, { recursive: true, force: true });
      }
    }

    const folderName = await processScorm(file);

    material.file_path = folderName;
    material.storage_type = "scorm";
    material.material_type = file.mimetype;
    material.file_size_kb = Math.round(file.size / 1024);
  }

  if (material_name) {
    material.material_name = material_name;
  }

  if (is_downloadable !== undefined) {
    material.is_downloadable =
      is_downloadable === "true" || is_downloadable === true;
  }

  if (is_mandatory !== undefined) {
    material.is_mandatory =
      is_mandatory === "true" || is_mandatory === true;
  }

  return await MaterialRepo.save(material);
};

/* ================= DELETE ================= */
exports.deleteMaterial = async (id) => {
  const material = await MaterialRepo.findOne({
    where: { material_id: Number(id) },
  });

  if (!material) return null;

  if (material.storage_type === "scorm" && material.file_path) {
    const folderPath = path.join(SCORM_DIR, material.file_path);

    if (fs.existsSync(folderPath)) {
      fs.rmSync(folderPath, { recursive: true, force: true });
    }
  }

  await MaterialRepo.remove(material);
  return true;
};

exports.getMaterialsByChapter = async (
  chapterId,
  user,
  session_id,
  user_agent
) => {
  if (!user) throw new Error("User not authenticated");

  console.log(" GET MATERIALS:", {
    userId: user.id,
    session_id,
  });

  const materials = await MaterialRepo.find({
    where: { chapter_id: Number(chapterId) },
    order: { material_id: "ASC" },
  });

  return await Promise.all(
    materials.map(async (m) => {
      const token = m.file_path
        ? await generateFileToken({
            material_id: m.material_id,
            userId: user.id,              // correct user
            session_id,                  //  FIXED
            file_path: m.file_path,
            type: "scorm",
            user_agent,                  //  FIXED
          })
        : null;

      console.log(" TOKEN GENERATED:", {
        material_id: m.material_id,
        token,
      });

      return {
        material_id: m.material_id,
        material_name: m.material_name,
        material_type: m.material_type,
        file_size_kb: m.file_size_kb,
        is_downloadable: m.is_downloadable,
        is_mandatory: m.is_mandatory,
        file_token: token,
      };
    })
  );
};