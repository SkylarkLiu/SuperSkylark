"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/auth/password";
import { signIn, signOut } from "@/auth";

function withError(pathname: string, message: string) {
  const params = new URLSearchParams({ error: message });
  redirect(`${pathname}?${params.toString()}`);
}

export async function registerAction(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!username || !name || !email || !password || !confirmPassword) {
    withError("/register", "请完整填写注册信息。");
  }

  if (!/^[a-z0-9][a-z0-9_-]{2,31}$/.test(username)) {
    withError("/register", "用户名需为 3-32 位，只能包含小写字母、数字、下划线和连字符。");
  }

  if (password.length < 8) {
    withError("/register", "密码至少需要 8 位。");
  }

  if (password !== confirmPassword) {
    withError("/register", "两次输入的密码不一致。");
  }

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { email },
        { username },
      ],
    },
    select: { id: true, email: true, username: true },
  });

  if (existingUser?.username === username) {
    withError("/register", "该用户名已被使用，请更换后再试。");
  }

  if (existingUser?.email === email) {
    withError("/register", "该邮箱已注册，请直接登录。");
  }

  const passwordHash = await hashPassword(password);

  await prisma.user.create({
    data: {
      username,
      name,
      email,
      passwordHash,
      role: "user",
      registeredToolSlugs: [],
    },
  });

  await signIn("credentials", {
    identifier: username,
    password,
    redirectTo: "/",
  });
}

export async function loginAction(formData: FormData) {
  const identifier = String(formData.get("identifier") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!identifier || !password) {
    withError("/login", "请输入用户名或邮箱，以及密码。");
  }

  try {
    await signIn("credentials", {
      identifier,
      password,
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      withError("/login", "用户名、邮箱或密码错误。");
    }

    throw error;
  }
}

export async function logoutAction() {
  await signOut({
    redirectTo: "/",
  });
}
