import { apiFetch } from "./client";

export const getOrganizationsApi = async () => {
  return apiFetch("/organizations");
};

export const createOrganizationApi = async (data: any) => {
  return apiFetch("/organizations", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateOrganizationApi = async (id: number, data: any) => {
  return apiFetch(`/organizations/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteOrganizationApi = async (id: number) => {
  return apiFetch(`/organizations/${id}`, {
    method: "DELETE",
  });
};

export const createInstitutionApi = async (orgId: number, data: any) => {
  return apiFetch(`/organizations/${orgId}/institutions`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const updateInstitutionApi = async (id: number, data: any) => {
  return apiFetch(`/organizations/institutions/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

export const deleteInstitutionApi = async (id: number) => {
  return apiFetch(`/organizations/institutions/${id}`, {
    method: "DELETE",
  });
};

// Org Users (Staff/Students)
export const createOrgUserApi = async (data: any) => {
  return apiFetch("/organizations/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

export const getOrgUsersByInstitutionApi = async (instId: number) => {
  return apiFetch(`/organizations/institutions/${instId}/users`);
};

export const getOrgUserCountsByOrgApi = async (orgId: number) => {
  return apiFetch(`/organizations/${orgId}/users/counts`);
};

export const deleteOrgUserApi = async (id: number) => {
  return apiFetch(`/organizations/users/${id}`, {
    method: "DELETE",
  });
};

export const updateOrgUserApi = async (id: number, data: any) => {
  return apiFetch(`/organizations/users/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
};

// Course Assignments (Bulk)
export const bulkCourseAssignmentApi = async (data: { organization_id: number; course_id: number; grades: string[]; institution_id?: number; expiresAt?: string | null }) => {
  return apiFetch('/organizations/users/bulk-course-assignment', {
    method: 'POST',
    body: JSON.stringify(data),
  });
};

// Course Licenses
export const updateInstitutionCourseLicenseApi = async (instId: number, courseId: number, data: { status: 'active' | 'inactive', expiresAt: string | null }) => {
  return apiFetch(`/organizations/institutions/${instId}/courses/${courseId}/license`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
};
