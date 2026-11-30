import { z } from "zod";

export const accountTypes = ["personal", "business"] as const;
export const roles = ["developer", "designer", "manager", "other"] as const;
export const frequencies = ["daily", "weekly"] as const;

const MIN_AGE = 18;

const isAdult = (value: string): boolean => {
    const [year = 0, month = 0, day = 0] = value.split("-").map(Number);
    const today = new Date();

    let age = today.getFullYear() - year;
    const monthNow = today.getMonth() + 1;

    if (monthNow < month || (monthNow === month && today.getDate() < day)) {
        age--;
    }

    return age >= MIN_AGE;
}

export const editProfileSchema = z.object({
    fullName: z.string().trim().min(3, "Full name must have at least 3 characters"),

    email: z.string().min(1, "Email is required").pipe(z.email("Invalid email format")),

    birthDate: z.string().min(1, "Enter your birth date")
        .refine(isAdult, "You must be at least 18 years old"),

    accountType: z.enum(accountTypes),

    companyName: z.string().trim(),

    role: z.enum(roles),

    otherRole: z.string().trim(),

    newsletter: z.boolean(),

    frequency: z.enum(frequencies)
})
.superRefine((data, ctx) => {
    if (data.accountType === "business" && data.companyName === "") {
        ctx.addIssue({
            code: "custom",
            message: "Enter the company name",
            path: ["companyName"]
        })
    }

    if (data.role === "other" && data.otherRole === "") {
        ctx.addIssue({
            code: "custom",
            message: "Specify your role",
            path: ["otherRole"]
        })
    }
});

export type EditProfileForm = z.infer<typeof editProfileSchema>;
