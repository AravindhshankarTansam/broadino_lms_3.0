import { apiFetch } from "./client";

const getCsrfToken = async () => {
  const res = await apiFetch<{ csrfToken: string }>("/csrf-token");
  return res.csrfToken;
};

export const getCourseVideoTokenApi = async (courseId: number) => {
  const csrfToken = await getCsrfToken();

  return apiFetch<{ token: string }>(`/courses/${courseId}/token`, {
    method: "POST",
    headers: {
      "csrf-token": csrfToken, // ✅ FIXED
    },
  });
};

/* 🔹 GET */
export const getCoursesApi = () => {
  return apiFetch<{ success: boolean; data: any[] }>("/courses");
};

/* 🔹 CREATE */
export const createCourseApi = (formData: FormData) => {
  return apiFetch("/courses", {
    method: "POST",
    body: formData, // 🔥 FormData supported
  });
};

/* 🔹 UPDATE */
export const updateCourseApi = (id: number, formData: FormData) => {
  return apiFetch(`/courses/${id}`, {
    method: "PUT",
    body: formData,
  });
};

/* 🔹 DELETE */
export const deleteCourseApi = (id: number) => {
  return apiFetch(`/courses/${id}`, {
    method: "DELETE",
  });
};

