// src/components/auth/PasswordMeter.tsx
import React from "react";

interface PasswordMeterProps {
  password: string;
}

// Simple strength evaluation (0-5)
function evaluateStrength(pw: string): number {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const strengthLabels = ["Very Weak", "Weak", "Fair", "Good", "Strong", "Very Strong"];
const strengthColors = ["bg-red-500", "bg-red-400", "bg-yellow-400", "bg-yellow-600", "bg-green-500", "bg-green-700"];

export default function PasswordMeter({ password }: PasswordMeterProps) {
  const score = evaluateStrength(password);
  const percent = (score / 5) * 100;
  const label = strengthLabels[score];
  const colorClass = strengthColors[score];

  return (
    <div className="mt-2">
      <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded" aria-hidden="true">
        <div
          className={`${colorClass} h-2 rounded transition-all duration-300`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300" id="password-strength">
        Strength: {label}
      </p>
    </div>
  );
}
