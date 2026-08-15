import { z } from "zod";
export const managerSchemaZod = z.object(
    {
        organisationName: z.string()
            .min(1, "Organisation name is required")
            .max(100, "Organisation name too long")
            .regex(/^[a-zA-Z0-9\s'-]+$/, "Organisation name can only contain letters, numbers, spaces, apostrophes and hyphens")
            .trim(),
        experience: z.number()
            .min(0, "Experience cannot be negative")
            .max(100, "Experience too high")
            .nullable(),
        email: z.email()
            .min(5, "Email too short")
            .max(255, "Email too long")
            .toLowerCase()
            .regex(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "Invalid email format")
            .trim(),
        orgEmail: z.email()
            .min(5, "Email too short")
            .max(255, "Email too long")
            .toLowerCase()
            .regex(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/, "Enter your valid organisation email")
            .trim(),
    }
)



export type ManagerInput = z.infer<typeof managerSchemaZod>