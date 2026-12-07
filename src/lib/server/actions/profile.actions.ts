"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/server/dal/auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { getSessionToken, hashToken } from "@/lib/server/auth/session-utils";
import { getUserByIdWithPassword } from "@/lib/server/dal/users.dal";

type PasswordChangeState = { error?: string; success?: boolean };

export async function changeProfilePassword(
  _previousState: PasswordChangeState,
  formData: FormData
): Promise<PasswordChangeState> {
  const user = await getCurrentUser();
  const token = await getSessionToken();
  if (!user || !token) return { error: "Please sign in again." };

  const currentPassword = formData.get("currentPassword");
  const newPassword = formData.get("newPassword");
  const confirmation = formData.get("confirmPassword");

  if (typeof currentPassword !== "string" || !currentPassword) {
    return { error: "Enter your current password." };
  }
  if (typeof newPassword !== "string" || newPassword.length < 6) {
    return { error: "Use at least 6 characters for your new password." };
  }
  if (Buffer.byteLength(newPassword, "utf8") > 72) {
    return { error: "Your new password is too long. Use 72 bytes or fewer." };
  }
  if (newPassword !== confirmation) {
    return { error: "The new passwords do not match." };
  }

  try {
    const account = await getUserByIdWithPassword(user.id);
    if (!account || !(await bcrypt.compare(currentPassword, account.passwordHash))) {
      return { error: "Current password is incorrect." };
    }
    if (await bcrypt.compare(newPassword, account.passwordHash)) {
      return { error: "Choose a password different from your current one." };
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    const changed = await db.$transaction(async (tx) => {
      const result = await tx.user.updateMany({
        where: { id: user.id, passwordHash: account.passwordHash },
        data: { passwordHash },
      });
      if (result.count === 0) return false;

      await tx.session.deleteMany({
        where: { userId: user.id, tokenHash: { not: hashToken(token) } },
      });
      return true;
    });

    return changed
      ? { success: true }
      : { error: "Your password changed in another request. Try again with your current password." };
  } catch {
    return { error: "Could not change your password. Please try again." };
  }
}

export async function updateUserProfile(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized");
  }

  const name = formData.get("name");
  const phone = formData.get("phone");

  if (typeof name !== "string" || !name.trim()) {
    return { error: "Name is required" };
  }

  if (phone !== null && typeof phone !== "string") {
    return { error: "Enter a valid phone number" };
  }

  await db.user.update({
    where: { id: user.id },
    data: { name: name.trim(), phone: phone === null ? undefined : phone.trim() || null },
  });

  revalidatePath("/profile", "layout");
  return { success: true };
}
