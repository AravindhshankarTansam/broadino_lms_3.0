const path = require("path");
const { AppDataSource } = require("../../config/db");
const { PRIVATE_DIR, PUBLIC_DIR } = require("../../config/path");
const { In } = require("typeorm");

const CourseRepo = AppDataSource.getRepository("Course");
const CategoryRepo = AppDataSource.getRepository("Category");

/* =========================
   SLUG HELPERS
========================= */
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");
};

const generateUniqueSlug = async (name) => {
  let baseSlug = generateSlug(name);
  let slug = baseSlug;
  let count = 1;

  while (await CourseRepo.findOne({ where: { slug: slug } })) {
    slug = `${baseSlug}-${count++}`;
  }

  return slug;
};

/* =========================
   CREATE
========================= */
exports.createCourse = async (data, files, user) => {
  const {
    course_name,
    category_id,
    description,
    requirements,
    pricing_type,
    price_amount,
  } = data;

  if (!course_name?.trim()) {
    throw new Error("Course name required");
  }

  if (pricing_type === "paid" && !price_amount) {
    throw new Error("Price required for paid course");
  }

  // validate category
  if (category_id) {
    const category = await CategoryRepo.findOne({
      where: { category_id: parseInt(category_id) },
    });

    if (!category) throw new Error("Invalid category");
  }

  let imagePath = null;
  let videoPath = null;


  if (files?.course_image?.[0]) {
    imagePath = path
      .relative(PUBLIC_DIR, files.course_image[0].path)
      .replace(/\\/g, "/");
  }

 
  if (files?.course_video?.[0]) {
    videoPath = path
      .relative(PRIVATE_DIR, files.course_video[0].path)
      .replace(/\\/g, "/");
  }

  const slug = await generateUniqueSlug(course_name);

  const course = CourseRepo.create({
    course_name: course_name.trim(),
    slug,

    description,
    requirements,
    category_id: category_id || null,

    pricing_type: pricing_type || "free",
    price_amount:
      pricing_type === "paid" ? Number(price_amount || 0) : 0,

    course_image: imagePath,
    course_video: videoPath,

    status: "draft",
    is_active: true,
    created_by: user.id,
  });

  return await CourseRepo.save(course);
};

/* =========================
   GET ALL
========================= */
exports.getAllCourses = async (user) => {
  const courses = await CourseRepo.find({
    relations: ["category"],
    order: { course_id: "DESC" },
  });

  const result = [];

  for (const course of courses) {
    result.push({
      course_id: course.course_id,
      slug: course.slug,
      course_name: course.course_name,
      description: course.description,
      pricing_type: course.pricing_type,
      price_amount: course.price_amount,
      status: course.status,
      category: course.category,

      course_image_url: course.course_image
        ? `/public-images/${course.course_image}`
        : null,

      course_video_available: !!course.course_video, //  FIXED
    });
  }

  return result;
};

/* =========================
   GET BY ID OR SLUG
========================= */
exports.getCourseById = async (idOrSlug, user) => {
  let whereCondition;

  if (!isNaN(parseInt(idOrSlug))) {
    whereCondition = { course_id: parseInt(idOrSlug) };
  } else {
    whereCondition = { slug: idOrSlug };
  }

  const course = await CourseRepo.findOne({
    where: whereCondition,
    relations: ["category"],
  });

  if (!course) return null;

  // Check institution license if user belongs to an institution
  if (user && user.institution_id) {
    const licenseCheck = await AppDataSource.query(
      'SELECT status, expires_at FROM institution_courses WHERE institution_id = ? AND course_id = ?',
      [user.institution_id, course.course_id]
    );
    
    if (licenseCheck.length > 0) {
      const license = licenseCheck[0];
      if (license.status === 'inactive') {
        const err = new Error('Course license is inactive for your institution.');
        err.code = 'LICENSE_INACTIVE';
        throw err;
      }
      if (license.expires_at && new Date(license.expires_at) < new Date()) {
        const err = new Error('Course license has expired for your institution.');
        err.code = 'LICENSE_EXPIRED';
        throw err;
      }
    }
  }

  return {
    course_id: course.course_id,
    slug: course.slug,
    course_name: course.course_name,
    description: course.description,
    pricing_type: course.pricing_type,
    price_amount: course.price_amount,
    status: course.status,
    category: course.category,

    course_image_url: course.course_image
      ? `/public-images/${course.course_image}`
      : null,

    course_video_available: !!course.course_video, //  FIXED
  };
};

/* =========================
   UPDATE
========================= */
exports.updateCourse = async (id, data, files) => {
  const course = await CourseRepo.findOne({
    where: { course_id: parseInt(id) },
  });

  if (!course) return null;

  const {
    course_name,
    description,
    requirements,
    pricing_type,
    price_amount,
    status,
    is_active,
    category_id, 
  } = data;

  if (course_name && course_name !== course.course_name) {
    course.course_name = course_name.trim();
    course.slug = await generateUniqueSlug(course_name);
  }
  if (data.category_id !== undefined) {
  course.category_id = parseInt(data.category_id);
}

  if (description !== undefined) course.description = description;
  if (requirements !== undefined) course.requirements = requirements;

  if (pricing_type) {
    course.pricing_type = pricing_type;
    course.price_amount =
      pricing_type === "paid" ? Number(price_amount || 0) : 0;
  }

  const allowedStatus = ["draft", "published", "archived"];
  if (status && allowedStatus.includes(status)) {
    course.status = status;
  }

if (is_active !== undefined) {
  course.is_active = is_active === "true" || is_active === true;
}

  if (files?.course_image?.[0]) {
    course.course_image = path
      .relative(PUBLIC_DIR, files.course_image[0].path)
      .replace(/\\/g, "/");
  }

  if (files?.course_video?.[0]) {
    course.course_video = path
      .relative(PRIVATE_DIR, files.course_video[0].path)
      .replace(/\\/g, "/");
  }

  await CourseRepo.save(course);
  return course;
};

/* =========================
   DELETE
========================= */
exports.deleteCourse = async (id) => {
  const course = await CourseRepo.findOne({
    where: { course_id: parseInt(id) },
  });

  if (!course) return null;

  await CourseRepo.remove(course);
  return true;
};

/* =========================
   ACCESS MANAGEMENT
========================= */

exports.assignToOrganization = async (courseId, orgIds) => {
  const course = await CourseRepo.findOne({
    where: { course_id: parseInt(courseId) },
    relations: ["organizations"],
  });
  if (!course) throw new Error("Course not found");

  const orgRepo = AppDataSource.getRepository("Organization");
  const organizations = await orgRepo.findBy({ id: In(orgIds.map(Number)) });
  
  course.organizations = organizations;
  return await CourseRepo.save(course);
};

exports.assignToInstitution = async (courseId, instIds) => {
  const course = await CourseRepo.findOne({
    where: { course_id: parseInt(courseId) },
    relations: ["institutions"],
  });
  if (!course) throw new Error("Course not found");

  const instRepo = AppDataSource.getRepository("Institution");
  const institutions = await instRepo.findBy({ id: In(instIds.map(Number)) });
  
  course.institutions = institutions;
  return await CourseRepo.save(course);
};

exports.getCoursesByInstitution = async (instId) => {
  const instRepo = AppDataSource.getRepository("Institution");
  const inst = await instRepo.findOne({
    where: { id: parseInt(instId) },
    relations: ["courses", "courses.category"],
  });
  return inst ? inst.courses : [];
};

exports.getCoursesByOrganization = async (orgId) => {
  const orgRepo = AppDataSource.getRepository("Organization");
  const org = await orgRepo.findOne({
    where: { id: parseInt(orgId) },
    relations: ["courses", "courses.category"],
  });
  return org ? org.courses : [];
};