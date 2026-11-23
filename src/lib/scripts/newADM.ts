import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

async function main() {
  await prisma.aDM.create({
    data: {
      name: "Admin",
      email: "admin@teste.com",
      password: await bcrypt.hash("123456", 10),
    },
  });
  console.log("ADM criado!");
}

main();