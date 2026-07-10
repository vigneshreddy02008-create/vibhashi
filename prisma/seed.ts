import process from "node:process";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { hash } from "bcryptjs";

async function main() {
  console.log("🌱 Seeding database...");

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  const hashedPassword = await hash("admin123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@vibhashi.com" },
    update: {},
    create: {
      email: "admin@vibhashi.com",
      name: "Admin",
      password: hashedPassword,
      role: "admin",
      isActive: true,
    },
  });

  console.log(`✅ Admin user created: ${admin.email} (${admin.role})`);
  console.log("   Email:    admin@vibhashi.com");
  console.log("   Password: admin123");

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Seed failed:", e);
  process.exit(1);
});
