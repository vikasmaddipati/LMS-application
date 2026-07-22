// src/components/auth/PasswordField.tsx
import { UseFormRegister, FieldError } from "react-hook-form";
import { z } from "zod";

interface PasswordFieldProps {
  id: string;
  label: string;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  register: UseFormRegister<any>;
  error?: FieldError;
}

export function PasswordField({ id, label, showPassword, setShowPassword, register, error }: PasswordFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-200">
        {label}
      </label>
      <div className="relative mt-1">
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          {...register(id)}
          className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 pr-10"
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute inset-y-0 right-0 flex items-center pr-3"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? (
            // Eye slash icon
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
              <path d="M13.359 14.238a7 7 0 01-9.718-9.718l1.426 1.426a5 5 0 007.867 7.867l1.426 1.426z" />
              <path d="M4.222 4.222l11.556 11.556" stroke="currentColor" strokeWidth="2" />
            </svg>
          ) : (
            // Eye icon
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 3c-5 0-9 5-9 7s4 7 9 7 9-5 9-7-4-7-9-7z" />
              <circle cx="10" cy="10" r="3" />
            </svg>
          )}
        </button>
      </div>
      {error && (
        <p className="mt-1 text-sm text-red-600" id={`${id}-error`}> {error.message} </p>
      )}
    </div>
  );
}
