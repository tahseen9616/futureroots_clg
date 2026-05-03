import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function fix() {
  console.log("--- Starting Database Cleanup ---");

  // 1. Find the target "Class 10" and "Class 11"
  let class10 = await prisma.class.findFirst({ where: { name: { equals: "Class 10", mode: "insensitive" } } });
  let class11 = await prisma.class.findFirst({ where: { name: { equals: "Class 11", mode: "insensitive" } } });

  // 2. Fix tests linked to "10" or other variations
  if (class10) {
    const updatedTests = await prisma.test.updateMany({
      where: {
        OR: [
          { class: { name: "10" } },
          { class: { name: "class 10" } }
        ]
      },
      data: { classId: class10.id }
    });
    console.log(`Updated ${updatedTests.count} tests to point to "Class 10"`);
  }

  if (class11) {
    const updatedTests11 = await prisma.test.updateMany({
      where: {
        OR: [
          { class: { name: "11" } },
          { class: { name: "class 11" } }
        ]
      },
      data: { classId: class11.id }
    });
    console.log(`Updated ${updatedTests11.count} tests to point to "Class 11"`);
  }

  // 3. Clean up the duplicate classes themselves
  await prisma.class.deleteMany({
    where: {
      name: { in: ["10", "11", "class 10", "class 11"] },
      NOT: { id: { in: [class10?.id, class11?.id].filter(Boolean) } }
    }
  });

  console.log("--- Cleanup Complete ---");
}

fix().catch(console.error).finally(() => prisma.$disconnect());
