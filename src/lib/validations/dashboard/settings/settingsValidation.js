/**
 * System Settings & Database Backup Zod Validation Schemas
 */

import { z } from "zod";

export const globalSystemSettingSchema = z.object({
    site_name: z.string().trim().min(2, "Site name must be at least 2 characters").max(120),
    site_tagline: z.string().max(255, "Tagline must be 255 characters or less").optional().or(z.literal("")),
    support_email: z.string().trim().email("Enter a valid support email").optional().or(z.literal("")),
    contact_email: z.string().trim().email("Enter a valid contact email").optional().or(z.literal("")),
    maintenance_mode: z.boolean(),
    maintenance_message: z.string().optional().or(z.literal("")),
    allow_new_registrations: z.boolean(),
    allow_social_login: z.boolean(),
    backup_filename_prefix: z
        .string()
        .trim()
        .min(2, "Backup prefix must be at least 2 characters")
        .max(50, "Backup prefix must be 50 characters or less")
        .regex(/^[a-zA-Z0-9_-]+$/, "Use letters, numbers, hyphens, or underscores only"),
    backup_retention_days: z.coerce
        .number()
        .int("Retention days must be a whole number")
        .min(1, "Minimum 1 day")
        .max(3650, "Maximum 3650 days"),
    exclude_sessions_by_default: z.boolean(),
    excluded_tables_text: z.string().optional().or(z.literal("")),
    backup_notify_email: z.string().trim().email("Enter a valid notification email").optional().or(z.literal("")),
    backup_status_poll_interval_seconds: z.coerce
        .number()
        .int("Polling interval must be a whole number of seconds")
        .min(3, "Minimum 3 seconds")
        .max(300, "Maximum 300 seconds"),
    common_bucket_path: z
        .string()
        .trim()
        .max(500, "Common bucket path must be 500 characters or less")
        .refine(
            (val) => !val || /^https?:\/\/\S+$/i.test(val),
            "Enter a valid http:// or https:// bucket URL"
        )
        .optional()
        .or(z.literal("")),
});

export const systemSettingItemSchema = z
    .object({
        key: z
            .string()
            .trim()
            .min(2, "Key must be at least 2 characters")
            .max(120, "Key must be 120 characters or less")
            .regex(/^[a-z0-9][a-z0-9_-]*$/, "Use lowercase letters, numbers, hyphens, or underscores"),
        label: z.string().trim().min(2, "Label must be at least 2 characters").max(150),
        group: z.enum(["general", "database", "security", "notifications", "features"]),
        value_type: z.enum(["string", "integer", "boolean", "json"]),
        value: z.string().optional().or(z.literal("")),
        description: z.string().optional().or(z.literal("")),
        is_secret: z.boolean().optional(),
        is_active: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
        const val = (data.value ?? "").trim();
        if (data.is_secret && val.startsWith("••••")) return;
        if (data.value_type === "boolean") {
            const lower = val.toLowerCase();
            if (!["true", "false", "1", "0", "yes", "no"].includes(lower)) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ["value"],
                    message: "Boolean value must be 'true' or 'false'",
                });
            }
        } else if (data.value_type === "integer") {
            if (!/^-?\d+$/.test(val)) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ["value"],
                    message: "Integer value must be a valid whole number",
                });
            }
        } else if (data.value_type === "json" && val) {
            try {
                JSON.parse(val);
            } catch {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ["value"],
                    message: "Enter valid JSON",
                });
            }
        }
    });

export const targetDatabaseActionSchema = z.object({
    target_db_url: z
        .string()
        .trim()
        .min(1, "Target PostgreSQL URL is required")
        .refine(
            (val) => val.startsWith("postgres://") || val.startsWith("postgresql://"),
            "URL must start with postgres:// or postgresql://"
        ),
    run_migrations: z.boolean().optional(),
    truncate_existing: z.boolean().optional(),
    exclude_sessions: z.boolean().optional(),
});
