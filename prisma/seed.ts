import "dotenv/config";
import { db } from "../lib/db";
import { locations, demonstrationProjects } from "../lib/catalog";
import { starterArticles } from "../lib/editorial";
import { hashPassword } from "../lib/password";

async function seed() {
  for (const location of locations)
    await db.location.upsert({
      where: { slug: location.slug },
      create: location,
      update: {},
    });
  if (process.env.SEED_DEMO !== "false") {
    for (const project of demonstrationProjects)
      await db.project.upsert({
        where: { slug: project.slug },
        create: project,
        update: {},
      });
    for (const article of starterArticles)
      await db.content.upsert({
        where: { id: article.id },
        create: article,
        update: {},
      });
    for (const developer of new Set(
      demonstrationProjects.map((project) => project.developer),
    )) {
      const id = "developer-" + developer.toLowerCase().replaceAll(" ", "-");
      await db.content.upsert({
        where: { id },
        create: {
          id,
          title: developer,
          kind: "Developers",
          data: { confirmed: false },
        },
        update: {},
      });
    }
  }
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email || password) {
    if (!email || !password || password.length < 14)
      throw new Error(
        "Provide ADMIN_EMAIL and a password of at least 14 characters.",
      );
    await db.user.upsert({
      where: { email },
      create: {
        email,
        role: "SUPER_ADMIN",
        passwordHash: await hashPassword(password),
      },
      update: {},
    });
  }
}
seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
