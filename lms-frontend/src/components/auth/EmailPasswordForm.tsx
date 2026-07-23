// src/components/auth/EmailPasswordForm.tsx
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { PasswordField } from "./PasswordField";
import PasswordMeter from "./PasswordMeter";

// Inline stub – replace with real service when backend auth is integrated
const signInWithEmail = async (email: string, password: string) => {
  console.log("Sign in:", email);
};

const emailPasswordSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(8, { message: "Password must be at least 8 characters" }),
});

type FormData = z.infer<typeof emailPasswordSchema>;

export default function EmailPasswordForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<FormData>({ resolver: zodResolver(emailPasswordSchema) });

  const [showPassword, setShowPassword] = useState(false);
  const passwordValue = watch("password", "");

  const onSubmit = async (data: FormData) => {
    try {
      await signInWithEmail(data.email, data.password);
      // handle successful login (e.g., redirect)
    } catch (err) {
      // show toast or error handling (omitted for brevity)
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
          Email address
        </label>
        <input
          id="email"
          type="email"
          {...register("email")}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100"
          aria-invalid={errors.email ? "true" : undefined}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email && (
          <p className="mt-1 text-sm text-red-600" id="email-error">
            {errors.email.message}
          </p>
        )}
      </div>

      <PasswordField
        id="password"
        label="Password"
        showPassword={showPassword}
        setShowPassword={setShowPassword}
        register={register}
        error={errors.password}
      />

      <PasswordMeter password={passwordValue} />

      <div className="flex items-center justify-between">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex justify-center rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </div>
    </form>
  );
}
