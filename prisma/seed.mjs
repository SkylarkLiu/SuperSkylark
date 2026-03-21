import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

const SUPER_ADMIN = {
  username: "superskylark",
  name: "SuperSkylark",
  email: "864764135@qq.com",
  password: "qwe!2345",
  role: "super_admin",
};

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await scrypt(password, salt, KEY_LENGTH);
  return `${salt}:${Buffer.from(derivedKey).toString("hex")}`;
}

async function main() {
  const passwordHash = await hashPassword(SUPER_ADMIN.password);

  await prisma.user.upsert({
    where: { email: SUPER_ADMIN.email },
    update: {
      username: SUPER_ADMIN.username,
      name: SUPER_ADMIN.name,
      passwordHash,
      role: SUPER_ADMIN.role,
    },
    create: {
      username: SUPER_ADMIN.username,
      name: SUPER_ADMIN.name,
      email: SUPER_ADMIN.email,
      passwordHash,
      role: SUPER_ADMIN.role,
      registeredToolSlugs: [],
    },
  });

  console.log(`Seeded super admin: ${SUPER_ADMIN.username}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
