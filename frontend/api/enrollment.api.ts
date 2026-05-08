import { apiFetch } from "./client";

export const enrollUserApi = async (data: { userId: number; courseId: number; type?: 'assigned' | 'self_enrollment' }) => {
  return apiFetch("/enrollments/enroll", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const getMyCoursesApi = async () => {
  return apiFetch("/enrollments/my-courses");
};

export const getUserEnrollmentsApi = async (userId: number) => {
  return apiFetch(`/enrollments/user/${userId}`);
};

export const unenrollUserApi = async (userId: number, courseId: number) => {
  return apiFetch(`/enrollments/${userId}/${courseId}`, {
    method: "DELETE",
  });
};

export const getCourseEnrolledStudentsApi = async (courseId: number, institutionId?: number) => {
  const query = institutionId ? `?institutionId=${institutionId}` : "";
  return apiFetch(`/enrollments/course/${courseId}/students${query}`);
};
