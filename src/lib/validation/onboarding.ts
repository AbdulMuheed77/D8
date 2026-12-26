import { z } from "zod";

export const onboardingSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(120, "Name must be 120 characters or fewer."),
  whatsapp: z.string().trim().regex(/^\+?[0-9][0-9 ()-]{7,19}$/, "Enter a valid WhatsApp number."),
  city: z.string().trim().min(2, "Enter your city.").max(100, "City must be 100 characters or fewer."),
  learningMode: z.enum(["online", "campus"], { error: "Choose online or campus learning." }),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
