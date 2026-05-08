"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { getMyCoursesApi } from "@/api/enrollment.api";
import { Loader2, ShieldAlert, Clock, Lock } from "lucide-react";
import { toast } from "react-hot-toast";
import "./dashboard.css";

/* ================= DATA ================= */

const courses = [
  {
    title: "Milestone 2 – Home Security",
    progress: 55,
    image: "/images/internimg.webp",

    syllabus: [
      { label: "Completed", value: 84, color: "#22c55e" },
      { label: "In Progress", value: 46, color: "#3b82f6" },
      { label: "Not Started", value: 13, color: "#ef4444" },
    ],

    quizzes: [
      { label: "Dancing Lights", score: 95 },
      { label: "Soil Moisture Alarm", score: 87 },
    ],
  },

  {
    title: "Milestone 3 – Smart Lighting",
    progress: 70,
    image: "/images/internimg.webp",

    syllabus: [
      { label: "Completed", value: 60, color: "#22c55e" },
      { label: "In Progress", value: 25, color: "#3b82f6" },
      { label: "Not Started", value: 15, color: "#ef4444" },
    ],

    quizzes: [
      { label: "LED Circuit", score: 80 },
      { label: "Smart Switch", score: 75 },
    ],
  },

  {
    title: "Milestone 4 – IoT Basics",
    progress: 30,
    image: "/images/internimg.webp",

    syllabus: [
      { label: "Completed", value: 40, color: "#22c55e" },
      { label: "In Progress", value: 35, color: "#3b82f6" },
      { label: "Not Started", value: 25, color: "#ef4444" },
    ],

    quizzes: [
      { label: "Sensors", score: 60 },
      { label: "Automation", score: 65 },
    ],
  },
];

/* ================= SVG ================= */

function CircularProgress({
  value,
  color,
  size = 72,
}: {
  value: number;
  color: string;
  size?: number;
}) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;

  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e5e7eb" strokeWidth={7}/>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ================= MAIN ================= */

export default function UserDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [startIndex, setStartIndex] = useState(0);
  const [selectedCourseIndex, setSelectedCourseIndex] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        const res = await getMyCoursesApi();
        setCourses(res.data || []);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
        toast.error("Failed to load your courses");
      } finally {
        setLoading(false);
      }
    };
    fetchMyCourses();
  }, []);

  const visibleCourses = courses.slice(startIndex, startIndex + 3);
  const selectedCourse = courses[selectedCourseIndex];

  return (
    <div className="ud-main">
      <main className="ud-main">

        {/* HEADER */}
        <header className="ud-header">
          <div className="ud-header__text">
            <h1 className="ud-header__title">Welcome back, {(user as any)?.name || (user as any)?.username || (user as any)?.registerNo || (user as any)?.email || ""}</h1>
            <p className="ud-header__subtitle">
              Experiential Learning of STEM covering basic Electronics, Block & Code, etc.
            </p>
          </div>

          <div className="ud-avatar">
            {/* <img src="/images/broadino-img.png" /> */}
          </div>
        </header>

        {/* GRID */}
        <div className="ud-grid">

          {/* COURSE CAROUSEL */}
          <div className="ud-row-full">
            <div className="ud-course-wrapper">

              <button
                className="ud-arrow left"
                onClick={() =>
                  setStartIndex((prev) =>
                    prev === 0 ? courses.length - 3 : prev - 1
                  )
                }
              >
                ‹
              </button>

              <div className="ud-course-list">
                {loading ? (
                  <div className="flex flex-col items-center justify-center w-full py-12 gap-3">
                    <Loader2 className="animate-spin text-[#94117a]" size={40} />
                    <p className="text-zinc-500 font-medium">Loading your journey...</p>
                  </div>
                ) : courses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center w-full py-12 gap-3 text-center">
                    <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-400">
                      <Clock size={32} />
                    </div>
                    <div>
                      <p className="text-zinc-800 font-bold">No courses yet</p>
                      <p className="text-zinc-500 text-sm">Your assigned courses will appear here.</p>
                    </div>
                  </div>
                ) : (
                  visibleCourses.map((course, i) => {
                    const isInactive = course.license?.status === 'inactive';
                    const isExpired = course.license?.expires_at && new Date(course.license.expires_at) < new Date();
                    const isBlocked = isInactive || isExpired;

                    return (
                      <div key={i} className={`ud-course-card ${isBlocked ? 'is-blocked' : ''}`}>
                        <div className="ud-course-thumb">
                          <img src={course.image || "/images/internimg.webp"} alt={course.course_name} />

                          <div className="ud-course-thumb__overlay">
                            {isBlocked ? (
                              <div className="ud-course-badge ud-course-badge--expired">
                                <ShieldAlert size={12} />
                                {isInactive ? 'License Inactive' : 'License Expired'}
                              </div>
                            ) : (
                              <div className="ud-course-badge">Your Current Course</div>
                            )}

                            <div className="ud-course-info">
                              <h2 className="ud-course-title">{course.course_name || course.title}</h2>
                              <button 
                                className={`ud-play-btn ${isBlocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                                onClick={() => {
                                  if (isBlocked) {
                                    toast.error(isInactive ? "Your institution license for this course is currently inactive." : "Your access to this course has expired.");
                                    return;
                                  }
                                  // Logic to open player
                                  toast.success("Opening course...");
                                }}
                              >
                                {isBlocked ? '🔒' : '▶'}
                              </button>
                            </div>

                            <div className="ud-progress-bar">
                              <div
                                className="ud-progress-bar__fill"
                                style={{ width: `${course.progress || 0}%` }}
                              />
                            </div>

                            <div className="flex justify-between items-center mt-1">
                              <span className="ud-progress-pct">
                                {course.progress || 0}%
                              </span>
                              {course.license?.expires_at && !isBlocked && (
                                <span className="text-[10px] text-white/80 font-bold flex items-center gap-1">
                                  <Clock size={10} />
                                  Exp: {new Date(course.license.expires_at).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <button
                className="ud-arrow right"
                onClick={() =>
                  setStartIndex((prev) =>
                    prev + 3 >= courses.length ? 0 : prev + 1
                  )
                }
              >
                ›
              </button>
            </div>
          </div>

          {/* ROW 2 */}
          <div className="ud-row-split">
            {!selectedCourse ? (
              <div className="ud-card w-full flex items-center justify-center p-12 text-zinc-400 italic">
                {loading ? "Loading details..." : "No course selected"}
              </div>
            ) : (() => {
              const isInactive = selectedCourse.license?.status === 'inactive';
              const isExpired = selectedCourse.license?.expires_at && new Date(selectedCourse.license.expires_at) < new Date();
              const isBlocked = isInactive || isExpired;

              return (
                <>
                  {/* SYLLABUS */}
                  <div className={`ud-card ud-syllabus ${isBlocked ? 'opacity-75 grayscale-[0.5]' : ''}`}>
                    <div className="ud-course-select">
                      <button onClick={() => setShowDropdown(!showDropdown)}>
                        {selectedCourse.course_name || selectedCourse.title} ▼
                      </button>

                      {showDropdown && (
                        <div className="ud-course-dropdown">
                          {courses.map((c, i) => (
                            <div
                              key={i}
                              onClick={() => {
                                setSelectedCourseIndex(i);
                                setShowDropdown(false);
                              }}
                            >
                              {c.course_name || c.title}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <h3 className="ud-card__title">Overall Syllabus Completion</h3>

                    {isBlocked ? (
                      <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
                        <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center">
                          <ShieldAlert size={24} />
                        </div>
                        <div>
                          <p className="font-bold text-rose-600">Access Restricted</p>
                          <p className="text-xs text-zinc-500 max-w-[200px]">Your institution license for this course is no longer active.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="ud-syllabus__circles">
                        {(selectedCourse.syllabus || [
                          { label: "Completed", value: 0, color: "#22c55e" },
                          { label: "In Progress", value: 0, color: "#3b82f6" },
                          { label: "Not Started", value: 100, color: "#ef4444" },
                        ]).map((s: any) => (
                          <div key={s.label} className="ud-syllabus__item">
                            <div className="ud-syllabus__ring">
                              <CircularProgress value={s.value} color={s.color} />
                              <span
                                className="ud-syllabus__pct"
                                style={{ color: s.color }}
                              >
                                {s.value}%
                              </span>
                            </div>
                            <span className="ud-syllabus__label">{s.label}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* QUIZ */}
                  <div className={`ud-card ud-quizzes ${isBlocked ? 'opacity-75 grayscale-[0.5]' : ''}`}>
                    <h3 className="ud-card__title">Progress Check Quizzes</h3>

                    {isBlocked ? (
                      <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
                        <Lock size={32} className="text-zinc-300" />
                        <p className="text-sm text-zinc-500 italic">Quizzes are locked until license is renewed.</p>
                      </div>
                    ) : (
                      <>
                        <ul className="ud-quiz-list">
                          {(selectedCourse.quizzes || []).length === 0 ? (
                            <li className="text-center py-8 text-zinc-400 text-sm italic">No quizzes available for this milestone yet.</li>
                          ) : (
                            selectedCourse.quizzes.map((q: any) => (
                              <li key={q.label} className="ud-quiz-item">
                                <span className="ud-quiz-arrow">›</span>
                                <span className="ud-quiz-label">{q.label}</span>
                                <span className="ud-quiz-dots" />
                                <span className="ud-quiz-score">{q.score}%</span>
                              </li>
                            ))
                          )}
                        </ul>
                        <button className="ud-continue-btn" disabled={isBlocked}>Continue</button>
                      </>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </main>
    </div>
  );
}