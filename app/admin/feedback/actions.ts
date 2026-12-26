"use server";

import { db, feedbacks } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function deleteFeedback(id: number) {
  try {
    await db.delete(feedbacks).where(eq(feedbacks.id, id));
    revalidatePath("/admin/feedback");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete feedback:", error);
    return { error: "Failed to delete feedback" };
  }
}
