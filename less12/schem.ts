import { z } from "zod";

export const userSchema = z.object({
    firstName: z.string().min(2, "First name must have 2 characters at least"),
    lastName: z.string().min(2, "Last name must have 2 characters at least"),
    age: z.number("Enter the age")
        .int("Age must be a whole number")
        .positive("Age must be greater than 0")
        .max(120, "Age must be 120 at most"),
    username: z.string().min(3, "Username must have 3 characters at least")
});

export type UserForm = z.infer<typeof userSchema>;
