import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function clean() {
  const class10 = await prisma.class.findFirst({ where: { name: "Class 10" } });
  const class11 = await prisma.class.findFirst({ where: { name: "Class 11" } });

  if (class10) {
    // Move subjects linked to "10" to "Class 10"
    await prisma.subject.updateMany({
      where: { class: { name: "10" } },
      data: { classId: class10.id }
    });
  }

  if (class11) {
    // Move subjects linked to "11" to "Class 11"
    await prisma.subject.updateMany({
      where: { class: { name: "11" } },
      data: { classId: class11.id }
    });
  }

  // Now we can safely delete the duplicates
  await prisma.class.deleteMany({
    where: {
      name: { in: ["10", "11", "class 10", "class 11"] },
      NOT: { id: { in: [class10?.id, class11?.id].filter(Boolean) } }
    }
  });

  console.log("Database successfully cleaned and merged.");
}

clean().catch(console.error).finally(() => prisma.$disconnect());
