import { apiFetch } from "./client";

export const markProgressCompleteApi = async (data: { userId: number; courseId: number; materialId: number }) => {
  return apiFetch("/progress/complete", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const getCourseProgressApi = async (courseId: number, userId: number) => {
  return apiFetch(`/progress/course/${courseId}/user/${userId}`);
};