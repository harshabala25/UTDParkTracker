import { GarageDashboard } from "@/components/GarageDashboard";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">UTD Garage Pulse</h1>
      <p className="mt-1 mb-6 text-gray-600 dark:text-gray-400">
        Open Gold and Orange permit spots in PS1, PS3, and PS4
      </p>
      <GarageDashboard />
    </main>
  );
}
