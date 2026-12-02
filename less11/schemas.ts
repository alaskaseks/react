import { z } from "zod";

export const productCategories = ["smartphones", "laptops", "fragrances", "groceries"] as const;

export const productSchema = z.object({
    title: z.string().trim().min(3, "Title must have at least 3 characters"),
    price: z.number("Enter the price").positive("Price must be greater than 0"),
    category: z.string().min(1, "Choose a category"),
    description: z.string().trim().min(10, "Description must have at least 10 characters")
});

export const userProfileSchema = z.object({
    firstName: z.string().trim().min(2, "First name must have at least 2 characters"),
    lastName: z.string().trim().min(2, "Last name must have at least 2 characters"),
    email: z.email("Invalid email format"),
    phone: z.string().trim().min(5, "Phone must have at least 5 characters")
});

export type ProductForm = z.infer<typeof productSchema>;
export type UserProfileForm = z.infer<typeof userProfileSchema>;
