import { apiFetch } from "./client";

/* ================= CSRF ================= */
const getCsrfToken = async () => {
  const res = await apiFetch<{ csrfToken: string }>("/csrf-token");
  return res.csrfToken;
};

/* ================= GET ALL QUIZZES ================= */
export const getAllQuizzesApi = async () => {
  return apiFetch("/quiz");
};

/* ================= GET QUIZ BY ID ================= */
export const getQuizByIdApi = async (quizId: number) => {
  return apiFetch(`/quiz/${quizId}`);
};

/* ================= GET QUESTIONS BY QUIZ ================= */
export const getQuestionsByQuizApi = async (quizId: number) => {
  return apiFetch(`/quiz/${quizId}/questions`);
};

/* ================= GET OPTIONS BY QUESTION (optional) ================= */
export const getOptionsByQuestionApi = async (questionId: number) => {
  return apiFetch(`/question/${questionId}/options`);
};

/* ================= CREATE QUIZ ================= */
export const createQuizApi = async (data: any) => {
  console.log("📤 Sending Quiz API:", data);

  const csrfToken = await getCsrfToken();

  return apiFetch("/quiz", {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      "csrf-token": csrfToken,
    },
  });
};

/* ================= UPDATE QUIZ ================= */
export const updateQuizApi = async (
  quizId: number,
  data: any
) => {
  const csrfToken = await getCsrfToken();

  return apiFetch(`/quiz/${quizId}`, {
    method: "PUT",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      "csrf-token": csrfToken,
    },
  });
};

/* ================= DELETE QUIZ ================= */
export const deleteQuizApi = async (quizId: number) => {
  const csrfToken = await getCsrfToken();

  return apiFetch(`/quiz/${quizId}`, {
    method: "DELETE",
    headers: {
      "csrf-token": csrfToken,
    },
  });
};

