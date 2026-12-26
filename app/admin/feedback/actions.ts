"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { db, feedbacks } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

function isAdminKey(given: unknown): boolean {
  const expected = process.env.ADMIN_API_KEY;
  if (!expected || typeof given !== "string") return false;
  const digest = (key: string) => createHash("sha256").update(key).digest();
  return timingSafeEqual(digest(given), digest(expected));
}

export async function deleteFeedback(id: number, adminKey: string) {
  if (!isAdminKey(adminKey)) return { error: "Invalid API key." };
  if (!Number.isInteger(id)) return { error: "Unknown feedback." };
  try {
    await db.delete(feedbacks).where(eq(feedbacks.id, id));
    revalidatePath("/admin/feedback");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete feedback:", error);
    return { error: "Failed to delete feedback" };
  }
}
