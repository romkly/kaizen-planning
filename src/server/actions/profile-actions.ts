"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { registerSchema } from "@/validators/auth";

type Result = { success: true } | { success: false; error: string };

export async function updateDisplayName(value: unknown): Promise<Result> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  const expired = "Sign in again to update your profile.";
  if (!userId) return { success: false, error: expired };

  const name = registerSchema.shape.name.safeParse(value);
  if (!name.success) {
    return {
      success: false,
      error: "Enter a name between 2 and 50 characters.",
    };
  }

  try {
    await connectToDatabase();
    const result = await User.updateOne(
      { _id: userId },
      { $set: { name: name.data } },
      { runValidators: true },
    );
    if (!result.matchedCount) return { success: false, error: expired };
  } catch {
    return { success: false, error: "Couldn’t save your name. Try again." };
  }

  revalidatePath("/profile");
  return { success: true };
}
