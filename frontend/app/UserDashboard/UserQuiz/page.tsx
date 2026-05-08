"use client";

import UserQuiz from "./UserQuiz";

export default function Page() {

  // ✅ STATIC DUMMY DATA (UI ONLY)
  const quiz = {
    quiz_id: 1,
    title: "Sample Quiz",
    total_marks: 10,
    passing_percent: 40,
    max_attempts: 3,
    time_limit_seconds: 300,
    shuffle_questions: false,
    shuffle_options: false,
    allow_back_navigation: true,
    questions: [
      {
        question_id: 1,
        question_text: "What is 2 + 2?",
        question_type: "mcq",
        marks: 1,
        options: [
          { option_id: 1, option_text: "3" },
          { option_id: 2, option_text: "4" },
          { option_id: 3, option_text: "5" },
        ],
      },
      {
        question_id: 2,
        question_text: "Capital of India?",
        question_type: "mcq",
        marks: 1,
        options: [
          { option_id: 1, option_text: "Delhi" },
          { option_id: 2, option_text: "Mumbai" },
          { option_id: 3, option_text: "Chennai" },
        ],
      },
    ],
  };

  return <UserQuiz quiz={quiz} />;
}