import Link from "next/link";

export default function RootNotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 p-4">
      <div className="max-w-md w-full text-center">
        <div className="text-9xl font-black text-zinc-200 dark:text-zinc-800 absolute inset-0 flex items-center justify-center -z-10 select-none">
          404
        </div>
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl relative z-10">
          <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl text-indigo-600">🚀</span>
          </div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">Lost in Space?</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mb-8">
            The page you're looking for was either moved or never existed. Let's get you back on track.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              href="/dashboard"
              className="w-full px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-all shadow-lg shadow-indigo-600/20"
            >
              Back to Dashboard
            </Link>
            <Link
              href="/login"
              className="w-full px-6 py-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-medium rounded-xl transition-all"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
