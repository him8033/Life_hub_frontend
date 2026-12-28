/**
 * Email Template Validation Schemas
 * Format validation using Zod
 */

import { z } from "zod";

// Create Email Template Schema
export const createEmailTemplateSchema = z.object({
    name: z.string().min(1, "Name is required"),
    slug: z.string().min(1, "Slug is required").regex(
        /^[a-z0-9_-]+$/,
        "Slug must contain only lowercase letters, numbers, underscores, and hyphens"
    ),
    subject: z.string().min(1, "Subject is required"),
    body: z.string().min(1, "Body is required"),
    from_email: z.string().optional().or(z.literal("")),
    cc: z.string().optional().or(z.literal("")),
    bcc: z.string().optional().or(z.literal("")),
    reply_to: z.string().optional().or(z.literal("")),
    description: z.string().optional().or(z.literal("")),
    is_active: z.boolean().optional(),
});

// Edit Email Template Schema
export const editEmailTemplateSchema = z.object({
    name: z.string().min(1, "Name is required").optional(),
    slug: z.string().min(1, "Slug is required").regex(
        /^[a-z0-9_-]+$/,
        "Slug must contain only lowercase letters, numbers, underscores, and hyphens"
    ).optional(),
    subject: z.string().min(1, "Subject is required").optional(),
    body: z.string().min(1, "Body is required").optional(),
    from_email: z.string().optional().or(z.literal("")),
    cc: z.string().optional().or(z.literal("")),
    bcc: z.string().optional().or(z.literal("")),
    reply_to: z.string().optional().or(z.literal("")),
    description: z.string().optional().or(z.literal("")),
    is_active: z.boolean().optional(),
});

// Test Send Email Schema
export const testSendEmailSchema = z.object({
    to_email: z.string().email("Please provide a valid email address"),
});
