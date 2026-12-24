import { db } from "../lib/db";
import { notifyCompany } from "../lib/enquiry-email";

async function main() {
  const id = process.argv[2];
  if (!id) throw new Error("Provide one saved enquiry ID.");
  const lead = await db.lead.findUniqueOrThrow({
    where: { id },
    include: { location: { select: { name: true } } },
  });
  if (!(await notifyCompany(lead, lead.location.name))) process.exitCode = 1;
  else console.log("Mail provider accepted the enquiry email.", id);
}

main().finally(() => db.$disconnect());

