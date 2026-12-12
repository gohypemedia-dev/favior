"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/server/dal/auth";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";

export async function listDeliveryAddresses() {
  const user = await getCurrentUser();
  if (!user) return null;

  return db.address.findMany({
    where: { userId: user.id, country: "India" },
    orderBy: [{ isDefault: "desc" }, { id: "asc" }],
    select: {
      id: true, firstName: true, lastName: true, address1: true, address2: true,
      city: true, state: true, zip: true, isDefault: true,
    },
  });
}

export async function createAddress(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  const read = (field: string) => {
    const value = formData.get(field);
    return typeof value === "string" ? value.trim() : "";
  };
  const firstName = read("firstName");
  const lastName = read("lastName");
  const address1 = read("address1");
  const address2 = read("address2") || null;
  const city = read("city");
  const state = read("state");
  const zip = read("zip");
  const country = read("country") || "India";
  const isDefault = formData.get("isDefault") === "on";

  if (!firstName || !lastName || !address1 || !city || !state || !zip) {
    return { error: "Please fill in all required fields." };
  }

  const address = { userId: user.id, firstName, lastName, address1, address2, city, state, zip, country };
  for (let attempt = 0; ; attempt++) {
    try {
      await db.$transaction(async (tx) => {
        const saved = await tx.address.findFirst({ where: address, orderBy: { isDefault: "desc" } });

        if (isDefault && !saved?.isDefault) {
          await tx.address.updateMany({
            where: { userId: user.id, isDefault: true },
            data: { isDefault: false },
          });
          if (saved) {
            await tx.address.update({ where: { id: saved.id }, data: { isDefault: true } });
          }
        }

        if (!saved) await tx.address.create({ data: { ...address, isDefault } });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
      break;
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2034" || attempt >= 2) {
        throw error;
      }
    }
  }

  revalidatePath("/profile/addresses");
  return { success: true };
}

export async function deleteAddress(addressId: string) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  await db.address.delete({
    where: { id: addressId, userId: user.id }
  });

  revalidatePath("/profile/addresses");
  return { success: true };
}
