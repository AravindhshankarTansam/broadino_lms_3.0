import { apiFetch } from "./client";

export const createChapterApi = async (data: {
  module_id: number;
  chapter_name: string;
}) => {
  return apiFetch<{ chapter_id: number }>("/chapters", {
    method: "POST",
    body: JSON.stringify(data),
  });
};
export const updateChapterOrderApi = (id: number, order_index: number) => {
  return apiFetch(`/chapters/${id}`, {
    method: "PUT",
    body: JSON.stringify({ order_index }),
  });
};
export const getChaptersByModuleApi = (moduleId: number) => {
  return apiFetch(`/chapters/module/${moduleId}`);
};
export const deleteChapterApi = async (id: number) => {
  return apiFetch(`/chapters/${id}`, {
    method: "DELETE",
  });
};