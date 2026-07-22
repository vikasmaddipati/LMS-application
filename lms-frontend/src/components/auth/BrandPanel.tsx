// src/components/auth/BrandPanel.tsx
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";

export default function BrandPanel() {
  const { theme, setTheme } = useTheme();
  const logoSrc = theme === "dark" ? "/logo-dark.svg" : "/logo-light.svg";

  return (
    <div className="flex flex-col items-center space-y-4">
      <Link href="/" className="block">
        <Image
          src={logoSrc}
          alt="LMS Enterprise Logo"
          width={120}
          height={40}
          priority
          className="object-contain"
        />
      </Link>
      <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-xs">
        Empowering organizations with secure, scalable learning experiences.
      </p>
      <button
        aria-label="Toggle light/dark mode"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
      >
        {theme === "dark" ? (
          // Sun icon for light mode
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-yellow-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 3v1m0 16v1m8.66-9.66h-1M4.34 12.34h-1m15.02 5.66l-.71-.71M6.34 6.34l-.71-.71m12.02 0l-.71.71M6.34 17.66l-.71.71M12 5a7 7 0 100 14 7 7 0 000-14z"
            />
          </svg>
        ) : (
          // Moon icon for dark mode
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 text-gray-800"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 12.79A9 9 0 1111.21 3c.35 0 .7.02 1.04.07a7 7 0 109.75 9.75c.05-.34.07-.69.07-1.03z"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
