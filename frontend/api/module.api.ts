import { apiFetch } from "./client";

/* ================= NORMALIZER ================= */
const normalizeArray = (res: any) => {
  if (Array.isArray(res)) return res;

  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.modules)) return res.data.modules;
  if (Array.isArray(res?.modules)) return res.modules;

  return [];
};

/* 🔹 GET modules by course */
export const getModulesByCourseApi = async (courseId: number) => {
  const res = await apiFetch(`/modules/course/${courseId}`);
  return normalizeArray(res); // ✅ ALWAYS ARRAY
};

/* 🔹 CREATE */
export const createModuleApi = (data: {
  course_id: number;
  module_name: string;
  order_index?: number;
}) => {
  return apiFetch("/modules", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

/* 🔹 UPDATE */
export const updateModuleApi = (id: number, data: any) => {
  return apiFetch(`/modules/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

/* 🔹 DELETE */
export const deleteModuleApi = (id: number) => {
  return apiFetch(`/modules/${id}`, {
    method: "DELETE",
  });
};