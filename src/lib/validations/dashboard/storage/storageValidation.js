/**
 * Storage Hub Zod Validation Schemas
 */

import { z } from "zod";

export const createStorageInstanceSchema = z.object({
    name: z.string().min(2, "Instance name must be at least 2 characters"),
    prefix: z
        .string()
        .min(2, "Prefix is required")
        .max(30, "Prefix must be 30 characters or less")
        .regex(/^[a-z0-9-]+$/, "Prefix must contain only lowercase letters, numbers, and hyphens"),
    provider_id: z.string().min(1, "Storage provider is required"),
    mode_id: z.string().min(1, "Storage mode is required"),
    priority: z.coerce.number().int("Priority must be an integer").min(1, "Minimum priority is 1"),
    max_file_size_mb: z.coerce.number().positive("Max file size must be positive"),
    max_storage_gb: z.coerce.number().positive("Max capacity must be positive"),
    allowed_extensions_text: z.string().optional().or(z.literal("")),
    allowed_mime_types_text: z.string().optional().or(z.literal("")),
    category_scope: z.array(z.string()).optional(),
    is_active: z.boolean().optional(),
    is_public: z.boolean().optional(),
    public_base_url: z.string().optional().or(z.literal("")),
    description: z.string().optional().or(z.literal("")),
    credentials: z.record(z.string(), z.any()).optional(),
});

export const editStorageInstanceSchema = createStorageInstanceSchema;

export const migrateStorageInstanceSchema = z.object({
    target_instance_id: z.string().min(1, "Select a target storage instance"),
    delete_source: z.boolean().optional(),
});

export const reassignStorageInstanceSchema = z.object({
    target_instance_id: z.string().min(1, "Select a target storage instance"),
});

export const globalStorageConfigSchema = z.object({
    allowed_extensions_text: z.string().min(1, "At least one allowed extension is required"),
    blocked_extensions_text: z.string().optional().or(z.literal("")),
    allowed_mime_prefixes_text: z.string().optional().or(z.literal("")),
    enforce_magic_bytes: z.boolean(),
    reject_double_extensions: z.boolean(),
    max_global_file_size_mb: z.coerce.number().int().min(1, "Minimum 1 MB"),
    backup_retention_days: z.coerce.number().int().min(1, "Minimum 1 day"),
});

export const createStorageModeSchema = z.object({
    name: z.string().min(2, "Mode name is required"),
    slug: z
        .string()
        .min(2, "Slug is required")
        .regex(/^[a-z0-9_]+$/, "Slug must contain lowercase letters, numbers, and underscores"),
    allow_uploads: z.boolean(),
    allow_reads: z.boolean(),
    badge_variant: z.string().min(1, "Badge variant is required"),
    description: z.string().optional().or(z.literal("")),
});
