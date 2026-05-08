"use client";

import React, { useState, useEffect } from "react";
import "./mycourse.css";
import { getMyCoursesApi } from "@/api/enrollment.api";
import { getCourseProgressApi } from "@/api/progress.api";
import { useAuth } from "@/context/AuthContext";
import { Loader2, BookOpen } from "lucide-react";
import { toast } from "react-hot-toast";

export default function MyCoursePage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [courseProgress, setCourseProgress] = useState<Record<number, any>>({});

  useEffect(() => {
    const fetchCoursesAndProgress = async () => {
      try {
        const res = await getMyCoursesApi();
        const courseList = res.data || [];
        setCourses(courseList);

        if (user?.id && courseList.length > 0) {
          const progressMap: Record<number, any> = {};
          for (const c of courseList) {
            try {
              const progRes = await getCourseProgressApi(c.course_id, user.id);
              if (progRes.data) {
                progressMap[c.course_id] = progRes.data;
              }
            } catch (err) {
              console.error("Failed to fetch progress for course:", c.course_id, err);
            }
          }
          setCourseProgress(progressMap);
        }
      } catch (error) {
        console.error("Failed to fetch courses:", error);
        toast.error("Failed to load your courses");
      } finally {
        setLoading(false);
      }
    };
    fetchCoursesAndProgress();
  }, [user]);

  return (
    <div className="mc-container">
      {/* HEADER */}
      <div className="mc-header">
        <h1>
          Welcome back, <span>{(user as any)?.name || (user as any)?.username || (user as any)?.registerNo || (user as any)?.email || ""}</span>
        </h1>
        <p>
          Continue your experiential learning journey in STEM and beyond.
        </p>
      </div>

      {/* TITLE */}
      <h2 className="mc-title">My Courses</h2>

      {/* COURSE LIST */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : courses.length > 0 ? (
        <div className="mc-grid">
          {courses.map((course, index) => (
            <div key={index} className="mc-card">
              <img 
                src={
                  course.course_image_url 
                    ? `http://localhost:3001${course.course_image_url}` 
                    : course.course_image 
                      ? `http://localhost:3001/public-images/${course.course_image}` 
                      : "/images/internimg.webp"
                } 
                className="mc-image" 
                alt={course.course_name} 
              />

              <div className="mc-content">
                <h3>{course.course_name}</h3>
                <p>{course.course_description}</p>
                <div className="flex items-center justify-between mb-2">
                  <div className="mc-status-badge">
                    {course.enrollment_status}
                  </div>
                  {courseProgress[course.course_id] && (
                    <span className="text-xs font-bold text-indigo-600">
                      {courseProgress[course.course_id].completion_percent}% Complete
                    </span>
                  )}
                </div>

                {courseProgress[course.course_id] && (
                  <div className="mb-4">
                    <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden mb-2">
                      <div 
                        className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                        style={{ width: `${courseProgress[course.course_id].completion_percent}%` }}
                      ></div>
                    </div>
                    {courseProgress[course.course_id].modules?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {courseProgress[course.course_id].modules.map((m: any, idx: number) => (
                          <span 
                            key={idx} 
                            className={`tag-xs border ${m.is_completed ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-zinc-50 border-zinc-200 text-zinc-600'}`}
                            title={`${m.completed}/${m.total_required} items completed`}
                          >
                            {m.module_name} ({m.completion_percent}%)
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <button className="mc-btn">
                  Continue Learning
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[300px] text-zinc-500 bg-white/50 rounded-2xl border-2 border-dashed border-zinc-200">
          <BookOpen size={48} className="mb-4 text-zinc-300" />
          <p className="text-lg font-medium">No courses found</p>
          <p className="text-sm">You haven't been enrolled in any courses yet.</p>
        </div>
      )}
    </div>
  );
}