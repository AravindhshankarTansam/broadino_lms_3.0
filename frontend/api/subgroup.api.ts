import { apiFetch } from "./client";

//  Create SubGroup
export const createSubGroupApi = async (data: {
  name: string;
  type: "grade" | "department" | "batch" | "team";
  institution_id: number;
}) => {
  return apiFetch<{ id: number }>("/subgroups", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// Get SubGroups by Institution
export const getSubGroupsByInstitutionApi = (institutionId: number) => {
  return apiFetch(`/subgroups/institution/${institutionId}`);
};

//  Assign SubGroup to User
export const assignSubGroupApi = (data: {
  user_id: number;
  sub_group_id: number;
}) => {
  return apiFetch("/subgroups/assign", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

//  Get Users by SubGroup
export const getUsersBySubGroupApi = (subGroupId: number) => {
  return apiFetch(`/subgroups/${subGroupId}/users`);
};