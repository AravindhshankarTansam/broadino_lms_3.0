import { apiFetch } from "./client";

export const getCategoriesApi = () => {
  return apiFetch("/categories");
};

export const createCategoryApi = (name: string) => {
  return apiFetch("/categories", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
};

export const updateCategoryApi = (id: number, name: string) => {
  return apiFetch(`/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify({ name }),
  });
};

export const deleteCategoryApi = (id: number) => {
  return apiFetch(`/categories/${id}`, {
    method: "DELETE",
  });
};