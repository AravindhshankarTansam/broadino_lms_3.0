"use client";
import React from "react";
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  Clock,
  ArrowUpRight,
  MoreVertical
} from "lucide-react";

const stats = [
  { label: "Total Students", value: "1,284", icon: Users, change: "+12.5%", color: "indigo" },
  { label: "Active Courses", value: "42", icon: BookOpen, change: "+3.2%", color: "emerald" },
  { label: "Monthly Revenue", value: "$12,450", icon: TrendingUp, change: "+18.7%", color: "amber" },
  { label: "Hours Learned", value: "856h", icon: Clock, change: "+5.4%", color: "purple" },
];

const OverviewPage = () => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Welcome Section */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">Dashboard Overview</h1>
        <p className="text-zinc-500">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-start justify-between">
              <div className={`p-3 rounded-xl bg-${stat.color}-50 dark:bg-${stat.color}-900/10 text-${stat.color}-600 dark:text-${stat.color}-400 group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/10 px-2 py-1 rounded-full flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" />
                {stat.change}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm text-zinc-500 font-medium">{stat.label}</p>
              <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col">
          <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Recent Student Progress</h2>
            <button className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6">
            {/* Placeholder for a chart or list */}
            <div className="h-64 flex items-center justify-center border-2 border-dashed border-zinc-100 dark:border-zinc-800 rounded-xl">
              <p className="text-zinc-400 text-sm">Progress data visualization will appear here.</p>
            </div>
          </div>
        </div>

        {/* Popular Courses */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col">
          <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Popular Courses</h2>
          </div>
          <div className="p-6 space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 group cursor-pointer">
                <div className="w-16 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-lg flex-shrink-0"></div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-zinc-900 dark:text-white truncate group-hover:text-indigo-600 transition-colors">
                    Advanced UI/UX Design Masterclass
                  </h4>
                  <p className="text-xs text-zinc-500 mt-1">1,240 students enrolled</p>
                </div>
              </div>
            ))}
            <button className="w-full py-2.5 text-sm font-medium text-indigo-600 bg-indigo-50 dark:bg-indigo-900/10 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/20 transition-all">
              View All Courses
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewPage;
