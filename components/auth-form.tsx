"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  mode: "sign-in" | "sign-up";
};

type FormValues = {
  name?: string;
  email: string;
  password: string;
};

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<FormValues>({
    defaultValues: { name: "", email: "", password: "" },
  });
  const isSubmitting = formState.isSubmitting;

  async function onSubmit(values: FormValues) {
    setServerError(null);
    const { error } =
      mode === "sign-up"
        ? await authClient.signUp.email({
            email: values.email,
            password: values.password,
            name: values.name ?? "",
          })
        : await authClient.signIn.email({
            email: values.email,
            password: values.password,
          });

    if (error) {
      setServerError(error.message ?? "Something went wrong");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
    >
      <h1 className="text-xl font-semibold">
        {mode === "sign-up" ? "Create an account" : "Sign in"}
      </h1>

      {mode === "sign-up" && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register("name")} required />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Invalid email address",
            },
          })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          {...register("password", {
            required: "Password is required",
            minLength: {
              value: 8,
              message: "Password must be at least 8 characters",
            },
          })}
        />
      </div>

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Please wait…" : mode === "sign-up" ? "Sign up" : "Sign in"}
      </Button>

      <p className="text-center text-sm text-zinc-500">
        {mode === "sign-up" ? (
          <>
            Already have an account?{" "}
            <Link className="underline" href="/sign-in">
              Sign in
            </Link>
          </>
        ) : (
          <>
            No account yet?{" "}
            <Link className="underline" href="/sign-up">
              Sign up
            </Link>
          </>
        )}
      </p>
    </form>
  );
}