import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function check() {
  console.log("\n--- [DEBUG] Checking Database Consistency ---");
  
  const classes = await prisma.class.findMany();
  console.log("Found Classes:", classes.map(c => `[${c.name} (ID: ${c.id})]`).join(", "));

  const tests = await prisma.test.findMany({
    include: { class: true }
  });
  console.log("\nFound Tests:");
  tests.forEach(t => console.log(`- Title: "${t.title}" | Linked to Class: "${t.class?.name}" (ID: ${t.classId})`));

  const students = await prisma.user.findMany({ where: { role: "student" } });
  console.log("\nFound Students:");
  students.forEach(s => console.log(`- Name: ${s.name} | Class in Profile: "${s.classname}"`));

  console.log("\n--- [DEBUG END] ---\n");
}

check().catch(console.error).finally(() => prisma.$disconnect());
