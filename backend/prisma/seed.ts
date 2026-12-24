// backend/prisma/seed.ts 
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/database.js";

async function createPermanentAdmin() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const phone = process.env.ADMIN_PHONE;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !phone || !password) {
    throw new Error("Missing administrator configuration in root .env");
  }

  if (password.length < 12) {
    throw new Error("Administrator password must contain at least 12 characters");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    if (
      existingUser.role !== "ADMIN" ||
      !existingUser.isPermanentAdmin
    ) {
      throw new Error(
        "Administrator email already belongs to another account",
      );
    }

    await prisma.user.update({
      where: { email },
      data: {
        name,
        phone,
        passwordHash,
        role: "ADMIN",
        accountStatus: "APPROVED",
        isPermanentAdmin: true,
        isActive: true,
      },
    });

    console.log("Permanent administrator updated successfully.");
    return;
  }

  await prisma.user.create({
    data: {
      name,
      email,
      phone,
      passwordHash,
      role: "ADMIN",
      accountStatus: "APPROVED",
      isPermanentAdmin: true,
      isActive: true,
    },
  });

  console.log("Permanent administrator created successfully.");
}


createPermanentAdmin()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
