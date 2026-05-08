const { v4: uuidv4 } = require("uuid");
const { AppDataSource } = require("../config/db");

const TokenRepo = AppDataSource.getRepository("FileAccessToken");

/* =========================
   GENERATE TOKEN
========================= */
exports.generateFileToken = async ({
  material_id = null,
  userId,
  session_id,
  type = "material",
  file_path,
  user_agent,
}) => {
  console.log(" GENERATE TOKEN INPUT:", {
    material_id,
    userId,
    session_id,
    file_path,
  });

  //  1. CHECK EXISTING TOKEN (WITH SESSION BINDING)
  const existing = await TokenRepo.findOne({
    where: {
      material_id,
      user_id: userId,
      file_path,
      type,
      session_id,
    },
    order: { created_at: "DESC" },
  });

  if (existing) {
    console.log("🔎 EXISTING TOKEN FOUND:", existing.token);
    console.log("⏰ EXPIRES AT:", existing.expires_at);
  }

  //  2. REUSE IF NOT EXPIRED
    if (
      existing &&
      !existing.used && // IMPORTANT
      new Date() < new Date(existing.expires_at)
    ) {
      console.log("♻️ REUSING TOKEN:", existing.token);
      return existing.token;
    }

  //  3. CREATE NEW TOKEN
  const token = uuidv4();

  console.log(" CREATING NEW TOKEN:", token);

  await TokenRepo.save({
    token,
    material_id,
    file_path,
    user_id: userId,
    type,
    session_id,
    user_agent,
    expires_at: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
    used: false,
  });

  console.log(" TOKEN SAVED");

  return token;
};

/* =========================
   VALIDATE TOKEN
========================= */
exports.getFileFromToken = async (token, req) => {
  console.log(" VALIDATING TOKEN:", token);

  const record = await TokenRepo.findOne({
    where: { token },
  });

  if (!record) {
    console.log(" TOKEN NOT FOUND:", token);
    return null;
  }

  console.log(" TOKEN RECORD:", {
    user_id: record.user_id,
    session_id: record.session_id,
    expires_at: record.expires_at,
  });

      if (record.used && record.session_id !== req.sessionID) {
      console.log(" TOKEN ALREADY USED IN DIFFERENT SESSION");
      return null;
    }

  //  Expiry check
  if (new Date() > record.expires_at) {
    console.log("TOKEN EXPIRED");
    return null;
  }

  // Check session exists
if (!req || !req.session || !req.session.user) {
  console.log(" NO SESSION IN REQUEST");
  return null;
}
  console.log(" REQUEST USER:", req.session.user.id);
  console.log(" REQUEST SESSION:", req.sessionID);

  //  Validate user (STRICT)
  if (record.user_id !== req.session.user.id) {
    console.log(" USER MISMATCH");
    return null;
  }

  //  Validate session (SMART FALLBACK)
  if (record.session_id !== req.sessionID) {
    console.log(" SESSION MISMATCH");

    // If no session → block
    if (!req.session?.user) {
      console.log(" NO SESSION → BLOCK");
      return null;
    }

    //  If user also mismatches → block (extra safety)
    if (record.user_id !== req.session.user.id) {
      console.log("USER ALSO MISMATCH → BLOCK");
      return null;
    }

    //  Allow fallback (SCORM safe)
    console.log(" FALLBACK: allowing same user despite session mismatch");
  }

  //  Validate device (optional but strong)
  if (
    record.user_agent &&
    record.user_agent !== req.headers["user-agent"]
  ) {
    console.log(" USER AGENT MISMATCH");
    return null;
  }

  console.log("TOKEN VALID");

  //  MARK TOKEN AS USED
    await TokenRepo.update(
      { token: record.token },
      { used: true }
    );

    console.log("TOKEN MARKED AS USED");

    return record;
};