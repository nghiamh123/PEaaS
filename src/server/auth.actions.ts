"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, createSupabaseAdminClient } from "@/lib/supabase/server";

// ─── Sign Up ──────────────────────────────────────────────────────────────────
export async function signUpAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email và mật khẩu không được để trống." };
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  // Create user profile in the DB via admin client (bypasses RLS)
  if (data.user) {
    const adminClient = createSupabaseAdminClient();
    const isAdmin = email === process.env.ADMIN_EMAIL;

    await adminClient.from("profiles").upsert({
      id: data.user.id,
      email,
      role: isAdmin ? "admin" : "user",
      generation_count: 0,
      subscription_status: "free",
    });
  }

  return {
    success: true,
    message: "Đăng ký thành công! Vui lòng kiểm tra Email của bạn để xác thực tài khoản.",
  };
}

// ─── Sign In ──────────────────────────────────────────────────────────────────
export async function signInAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email và mật khẩu không được để trống." };
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.message.includes("Email not confirmed")) {
      return {
        error:
          "Email chưa được xác thực. Vui lòng kiểm tra hộp thư của bạn.",
      };
    }
    return { error: "Email hoặc mật khẩu không đúng." };
  }

  // Force admin role for admin email
  if (data.user) {
    const adminClient = createSupabaseAdminClient();
    const isAdmin = email === process.env.ADMIN_EMAIL;
    if (isAdmin) {
      await adminClient
        .from("profiles")
        .update({ role: "admin" })
        .eq("id", data.user.id);
    }
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

// ─── Sign Out ─────────────────────────────────────────────────────────────────
export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
