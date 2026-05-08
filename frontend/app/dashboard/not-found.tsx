import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-24 h-24 bg-zinc-100 dark:bg-zinc-900 rounded-3xl flex items-center justify-center mb-6">
        <span className="text-4xl">🔍</span>
      </div>
      <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">Page Not Found</h2>
      <p className="text-zinc-500 dark:text-zinc-400 mb-8 max-w-md">
        The page you are looking for doesn't exist or has been moved to a new location.
      </p>
      <Link
        href="/dashboard"
        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-all shadow-lg shadow-indigo-600/20"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
