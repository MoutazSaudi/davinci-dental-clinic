import { PrismaClient } from "@prisma/client";
import { importMockServices } from "./lib/import-services";

const prisma = new PrismaClient();

importMockServices(prisma)
  .then(() => {
    console.log("Initial service import complete.");
  })
  .catch((error: unknown) => {
    console.error("Initial service import failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
