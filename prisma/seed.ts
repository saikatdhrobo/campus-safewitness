import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const existingAdmin = await prisma.user.findUnique({ where: { email: "admin@safewitness.edu" } });
  if (existingAdmin) {
    console.log("Admin account already exists, skipping seed.");
    return;
  }

  const passwordHash = await bcrypt.hash("Admin@123456", 12);

  await prisma.user.create({
    data: {
      email: "admin@safewitness.edu",
      passwordHash,
      role: Role.PROCTOR,
      department: "Administration",
    },
  });

  console.log("Seed completed: PROCTOR account created (admin@safewitness.edu / Admin@123456)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
