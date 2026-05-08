import { apiFetch } from "./client";

/* ================= CSRF ================= */
const getCsrfToken = async () => {
  const res = await apiFetch<{ csrfToken: string }>("/csrf-token");
  return res.csrfToken;
};

/* ================= GET MATERIALS ================= */
export const getMaterialsByChapterApi = async (chapterId: number) => {
  return apiFetch(`/material/chapter/${chapterId}`);
};

/* ================= CREATE ================= */
export const createMaterialApi = async (formData: FormData) => {
  const csrfToken = await getCsrfToken();

  return apiFetch("/material", {
    method: "POST",
    body: formData,
    headers: {
      "csrf-token": csrfToken,
    },
  });
};

/* ================= UPDATE ================= */
export const updateMaterialApi = async (
  id: number,
  formData: FormData
) => {
  const csrfToken = await getCsrfToken();

  return apiFetch(`/material/${id}`, {
    method: "PUT",
    body: formData,
    headers: {
      "csrf-token": csrfToken,
    },
  });
};

/* ================= DELETE ================= */
export const deleteMaterialApi = async (id: number) => {
  const csrfToken = await getCsrfToken();

  return apiFetch(`/material/${id}`, {
    method: "DELETE",
    headers: {
      "csrf-token": csrfToken,
    },
  });
};

/* ================= FILE TOKEN ================= */
export const getMaterialFileUrl = (token: string) => {
  return `http://localhost:3001/material/file/${token}`;
};

// export const getMaterialFileUrl = (token: string) => {
//   return `/material/file/${token}`;
// };