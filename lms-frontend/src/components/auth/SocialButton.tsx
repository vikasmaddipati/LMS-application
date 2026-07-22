// src/components/auth/SocialButton.tsx
import Link from "next/link";
import { ReactNode } from "react";

interface SocialButtonProps {
  provider: "google" | "microsoft" | "apple" | "github" | "linkedin";
  onClick?: () => void;
}

const providerLabels: Record<string, string> = {
  google: "Google",
  microsoft: "Microsoft",
  apple: "Apple",
  github: "GitHub",
  linkedin: "LinkedIn",
};

export default function SocialButton({ provider, onClick }: SocialButtonProps) {
  const label = providerLabels[provider] ?? provider;
  // Simple placeholder icon – replace with proper SVGs or react-icons later
  const Icon = () => (
    <span className="inline-block w-5 h-5 mr-2 bg-gray-300 rounded-full" aria-hidden="true" />
  );

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Sign in with ${label}`}
      className="w-full flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
    >
      <Icon />
      <span>Sign in with {label}</span>
    </button>
  );
}
