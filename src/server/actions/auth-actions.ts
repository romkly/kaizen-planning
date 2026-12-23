"use server";

import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { registerSchema } from "@/validators/auth";

export async function registerUser(input: unknown) {
  const validated = registerSchema.safeParse(input);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const { name, email, password } = validated.data;
  const [passwordHash] = await Promise.all([
    bcrypt.hash(password, 12),
    connectToDatabase().then(() => User.init()),
  ]);

  try {
    // The unique email index also handles simultaneous registrations.
    await User.create({
      name,
      email,
      passwordHash,
      onboardingStep: "brainstorm",
      onboardingCompleted: false,
    });
    return { success: true };
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return { success: false, error: "User with this email already exists" };
    }
    throw error;
  }
}
