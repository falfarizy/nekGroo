
import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { admins, roles } from "./schema";

async function main() {
  const nama = "Administrator NekGroo";
  const email = "admin@nekgroo.com";
  const password = "Admin123!";

  const [existingAdmin] = await db
    .select()
    .from(admins)
    .where(eq(admins.email, email))
    .limit(1);

  if (existingAdmin) {
    console.log("Admin dengan email tersebut sudah tersedia.");
    return;
  }

  let [role] = await db
    .select()
    .from(roles)
    .where(eq(roles.roles, "admin"))
    .limit(1);

  if (!role) {
    [role] = await db
      .insert(roles)
      .values({
        roles: "admin",
        permission: "All",
      })
      .returning();
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await db.insert(admins).values({
    nama,
    email,
    password: hashedPassword,
    idRoles: role.idRoles,
  });

  console.log("ADMIN BERHASIL DIBUAT!");
  console.log("Nama:", nama);
  console.log("Email:", email);
  console.log("Password:", password);
}

main()
  .catch((error) => {
    console.error("Gagal membuat admin:", error);
    process.exitCode = 1;
  });
