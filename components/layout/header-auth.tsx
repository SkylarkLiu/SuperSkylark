import Image from "next/image";
import Link from "next/link";

import { auth } from "@/auth";
import { logoutAction } from "@/app/auth-actions";

type HeaderAuthProps = {
  compact?: boolean;
};

function roleLabel(role?: string) {
  switch (role) {
    case "super_admin":
      return "超级管理员";
    case "admin":
      return "管理员";
    default:
      return "已登录";
  }
}

function AuthGuestActions({ compact = false }: HeaderAuthProps) {
  const containerClass = compact ? "grid w-full gap-3" : "flex items-center gap-3";

  return (
    <div className={containerClass}>
      <Link
        href="/login"
        className={`rounded-full border border-sky-400/18 bg-sky-400/8 px-4 py-2 text-sm text-sky-100 transition-colors hover:bg-sky-400/14 ${
          compact ? "w-full text-center" : ""
        }`}
      >
        登录
      </Link>
      <Link
        href="/register"
        className={`rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-100 transition-colors hover:bg-white/9 ${
          compact ? "w-full text-center" : ""
        }`}
      >
        注册
      </Link>
    </div>
  );
}

export async function HeaderAuth({ compact = false }: HeaderAuthProps) {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    return <AuthGuestActions compact={compact} />;
  }

  return (
    <div className={`flex ${compact ? "w-full justify-between" : "items-center gap-3"}`}>
      <div className="flex items-center gap-3 rounded-full border border-emerald-400/16 bg-emerald-400/8 px-3 py-2 text-sm text-emerald-100">
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name ?? "用户头像"}
            width={28}
            height={28}
            className="size-7 rounded-full border border-white/10"
          />
        ) : (
          <span className="flex size-7 items-center justify-center rounded-full border border-white/10 bg-white/8 text-xs font-semibold text-white">
            {(user.name ?? user.username ?? user.email ?? "U").slice(0, 1).toUpperCase()}
          </span>
        )}

        <div className={compact ? "min-w-0 flex-1" : "min-w-0"}>
          <p className="text-sm text-white">{user.name ?? user.username ?? user.email ?? "已登录用户"}</p>
          <p className="text-xs text-emerald-100/70">{roleLabel(user.role)}</p>
        </div>
      </div>

      <form action={logoutAction}>
        <button
          type="submit"
          className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-100 transition-colors hover:bg-white/9"
        >
          退出
        </button>
      </form>
    </div>
  );
}
