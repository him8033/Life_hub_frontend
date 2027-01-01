/**
 * System Settings, Project Variables & Database Backup Zod Validation Schemas
 */

import { z } from "zod";

const hexColorSchema = z
    .string()
    .trim()
    .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Use hex format (#RGB or #RRGGBB)");

const optionalHexColorSchema = z
    .string()
    .trim()
    .refine(
        (val) => !val || /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(val),
        "Use hex format (#RGB or #RRGGBB)"
    )
    .optional()
    .or(z.literal(""));

const optionalHttpUrlSchema = z
    .string()
    .trim()
    .max(500, "URL must be 500 characters or less")
    .refine(
        (val) => !val || (!/\s/.test(val) && /^https?:\/\/\S+$/i.test(val)),
        "Enter a valid http:// or https:// URL"
    )
    .optional()
    .or(z.literal(""));

const assetReferenceSchema = z
    .string()
    .trim()
    .max(500, "URL must be 500 characters or less")
    .refine((val) => {
        if (!val) return true;
        if (/\s/.test(val)) return false;
        if (val.startsWith("$bucket_path/") || val.startsWith("${bucket_path}/")) {
            const rel = val.replace(/^\$\{?bucket_path\}?\//, "");
            return Boolean(rel) && !rel.split("/").includes("..");
        }
        if (val.startsWith("/") && !val.startsWith("//")) {
            return !val.split("/").includes("..");
        }
        return /^https?:\/\/\S+$/i.test(val);
    }, "Enter an http(s):// URL, /local/path, or $bucket_path/<relative-path>")
    .optional()
    .or(z.literal(""));

const optionalLinkUrlSchema = z
    .string()
    .trim()
    .max(500, "URL must be 500 characters or less")
    .refine((val) => {
        if (!val) return true;
        if (/\s/.test(val)) return false;
        if (val.startsWith("/") && !val.startsWith("//")) {
            return !val.split("/").includes("..");
        }
        return /^https?:\/\/\S+$/i.test(val);
    }, "Enter an http(s):// URL or /relative/path")
    .optional()
    .or(z.literal(""));

export const globalSystemSettingSchema = z.object({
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
});

export const projectVariablesSchema = z.object({
    // Branding & Core Identity
    site_name: z.string().trim().min(2, "Site name must be at least 2 characters").max(120),
    site_tagline: z.string().max(255, "Tagline must be 255 characters or less").optional().or(z.literal("")),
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
    logo_url: assetReferenceSchema,
    dark_logo_url: assetReferenceSchema,
    favicon_url: assetReferenceSchema,
    theme_color: optionalHexColorSchema,
    font_key: z.enum(["assistant", "inter", "plus_jakarta_sans", "poppins", "dm_sans"]),
    editorial_font_key: z.enum(["instrument_serif", "playfair_display", "lora", "assistant"]),
    theme_radius: z
        .string()
        .trim()
        .regex(/^\d+(?:\.\d{1,3})?(?:rem|px)$/, "Use rem or px (e.g. 0.65rem or 10px)"),
    light_primary: hexColorSchema,
    light_primary_foreground: hexColorSchema,
    light_secondary: hexColorSchema,
    light_secondary_surface: hexColorSchema,
    light_secondary_foreground: hexColorSchema,
    light_background: hexColorSchema,
    light_foreground: hexColorSchema,
    light_card: hexColorSchema,
    light_card_foreground: hexColorSchema,
    light_border: hexColorSchema,
    light_muted: hexColorSchema,
    light_muted_foreground: hexColorSchema,
    light_accent: hexColorSchema,
    light_accent_foreground: hexColorSchema,
    light_success: hexColorSchema,
    light_warning: hexColorSchema,
    light_error: hexColorSchema,
    light_info: hexColorSchema,
    dark_primary: hexColorSchema,
    dark_primary_foreground: hexColorSchema,
    dark_secondary: hexColorSchema,
    dark_secondary_surface: hexColorSchema,
    dark_secondary_foreground: hexColorSchema,
    dark_background: hexColorSchema,
    dark_foreground: hexColorSchema,
    dark_card: hexColorSchema,
    dark_card_foreground: hexColorSchema,
    dark_border: hexColorSchema,
    dark_muted: hexColorSchema,
    dark_muted_foreground: hexColorSchema,
    dark_accent: hexColorSchema,
    dark_accent_foreground: hexColorSchema,
    dark_success: hexColorSchema,
    dark_warning: hexColorSchema,
    dark_error: hexColorSchema,
    dark_info: hexColorSchema,

    // SEO, Meta & Open Graph
    meta_title: z.string().max(160, "Keep SEO title under 160 characters").optional().or(z.literal("")),
    meta_title_template: z.string().max(120).optional().or(z.literal("")),
    meta_description: z.string().max(320, "Keep meta description under 320 characters").optional().or(z.literal("")),
    meta_keywords: z.string().max(500).optional().or(z.literal("")),
    meta_author: z.string().max(120).optional().or(z.literal("")),
    canonical_base_url: optionalHttpUrlSchema,
    robots_index: z.boolean(),
    robots_follow: z.boolean(),
    og_title: z.string().max(160).optional().or(z.literal("")),
    og_description: z.string().max(320).optional().or(z.literal("")),
    og_image_url: assetReferenceSchema,
    og_type: z.enum(["website", "article", "profile"]),
    og_locale: z.string().max(20).optional().or(z.literal("")),
    og_site_name: z.string().max(120).optional().or(z.literal("")),
    twitter_card: z.enum(["summary_large_image", "summary"]),
    twitter_site: z.string().max(60).optional().or(z.literal("")),
    twitter_creator: z.string().max(60).optional().or(z.literal("")),
    google_site_verification: z.string().max(200).optional().or(z.literal("")),
    google_analytics_id: z
        .string()
        .trim()
        .refine(
            (val) => !val || /^(?:G|UA|GTM|AW)-[A-Za-z0-9-]{4,24}$/.test(val),
            "Use format like G-XXXXXXXXXX or GTM-XXXXXXX"
        )
        .optional()
        .or(z.literal("")),

    // Footer & Social Share URLs
    social_facebook_url: optionalHttpUrlSchema,
    social_twitter_url: optionalHttpUrlSchema,
    social_instagram_url: optionalHttpUrlSchema,
    social_linkedin_url: optionalHttpUrlSchema,
    social_youtube_url: optionalHttpUrlSchema,
    social_github_url: optionalHttpUrlSchema,
    social_whatsapp_url: optionalHttpUrlSchema,
    footer_description: z.string().max(500).optional().or(z.literal("")),
    copyright_text: z.string().max(200).optional().or(z.literal("")),

    // Footer Contact Us Details
    support_email: z.string().trim().email("Enter a valid support email").optional().or(z.literal("")),
    contact_email: z.string().trim().email("Enter a valid contact email").optional().or(z.literal("")),
    contact_phone: z.string().max(60).optional().or(z.literal("")),
    contact_address: z.string().max(250).optional().or(z.literal("")),
    contact_city: z.string().max(160).optional().or(z.literal("")),
    business_hours: z.string().max(160).optional().or(z.literal("")),
    support_response_sla: z.string().max(60).optional().or(z.literal("")),

    // Notification Snackbar Settings
    snackbar_position: z.enum([
        "top-center",
        "top-left",
        "top-right",
        "bottom-center",
        "bottom-left",
        "bottom-right",
    ]),
    snackbar_duration_ms: z.coerce
        .number()
        .int("Timer must be a whole number")
        .min(1000, "Minimum 1000 ms (1s)")
        .max(30000, "Maximum 30000 ms (30s)"),
    snackbar_force_global_duration: z.boolean(),
    snackbar_min_width: z.coerce
        .number()
        .int("Min width must be a whole number")
        .min(220, "Minimum 220 px")
        .max(640, "Maximum 640 px"),
    snackbar_max_width: z.coerce
        .number()
        .int("Max width must be a whole number")
        .min(260, "Minimum 260 px")
        .max(900, "Maximum 900 px"),
    snackbar_min_height: z.coerce
        .number()
        .int("Min height must be a whole number")
        .min(40, "Minimum 40 px")
        .max(240, "Maximum 240 px"),
    snackbar_border_radius: z.coerce
        .number()
        .int("Radius must be a whole number")
        .min(0, "Minimum 0 px")
        .max(32, "Maximum 32 px"),
    snackbar_offset_px: z.coerce
        .number()
        .int("Offset must be a whole number")
        .min(8, "Minimum 8 px")
        .max(96, "Maximum 96 px"),
    snackbar_show_close_button: z.boolean(),
    snackbar_show_countdown: z.boolean(),
    snackbar_show_progress_bar: z.boolean(),
    snackbar_show_left_strip: z.boolean(),
    snackbar_show_icon: z.boolean(),
    snackbar_pause_on_hover: z.boolean(),
    snackbar_bg_color: optionalHexColorSchema,
    snackbar_text_color: optionalHexColorSchema,
    snackbar_muted_text_color: optionalHexColorSchema,
    snackbar_success_color: optionalHexColorSchema,
    snackbar_error_color: optionalHexColorSchema,
    snackbar_warning_color: optionalHexColorSchema,
    snackbar_info_color: optionalHexColorSchema,
});

export const notificationSnackbarSettingsSchema = z
    .object({
        snackbar_position: projectVariablesSchema.shape.snackbar_position,
        snackbar_duration_ms: projectVariablesSchema.shape.snackbar_duration_ms,
        snackbar_force_global_duration: projectVariablesSchema.shape.snackbar_force_global_duration,
        snackbar_min_width: projectVariablesSchema.shape.snackbar_min_width,
        snackbar_max_width: projectVariablesSchema.shape.snackbar_max_width,
        snackbar_min_height: projectVariablesSchema.shape.snackbar_min_height,
        snackbar_border_radius: projectVariablesSchema.shape.snackbar_border_radius,
        snackbar_offset_px: projectVariablesSchema.shape.snackbar_offset_px,
        snackbar_show_close_button: projectVariablesSchema.shape.snackbar_show_close_button,
        snackbar_show_countdown: projectVariablesSchema.shape.snackbar_show_countdown,
        snackbar_show_progress_bar: projectVariablesSchema.shape.snackbar_show_progress_bar,
        snackbar_show_left_strip: projectVariablesSchema.shape.snackbar_show_left_strip,
        snackbar_show_icon: projectVariablesSchema.shape.snackbar_show_icon,
        snackbar_pause_on_hover: projectVariablesSchema.shape.snackbar_pause_on_hover,
        snackbar_bg_color: projectVariablesSchema.shape.snackbar_bg_color,
        snackbar_text_color: projectVariablesSchema.shape.snackbar_text_color,
        snackbar_muted_text_color: projectVariablesSchema.shape.snackbar_muted_text_color,
        snackbar_success_color: projectVariablesSchema.shape.snackbar_success_color,
        snackbar_error_color: projectVariablesSchema.shape.snackbar_error_color,
        snackbar_warning_color: projectVariablesSchema.shape.snackbar_warning_color,
        snackbar_info_color: projectVariablesSchema.shape.snackbar_info_color,
    })
    .superRefine((data, ctx) => {
        if (data.snackbar_min_width > data.snackbar_max_width) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["snackbar_max_width"],
                message: "Max width must be greater than or equal to min width",
            });
        }
    });

function validateScheduleWindow(ctx, startVal, endVal, endPath) {
    if (!startVal || !endVal) return;
    const s = Date.parse(startVal);
    const e = Date.parse(endVal);
    if (Number.isFinite(s) && Number.isFinite(e) && e <= s) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [endPath],
            message: "End date & time must be after start date & time",
        });
    }
}

export const siteNoticesSettingsSchema = z
    .object({
        // Important Updates
        update_enabled: z.boolean(),
        update_badge: z.string().max(40).optional().or(z.literal("")),
        update_title: z.string().max(120).optional().or(z.literal("")),
        update_message: z.string().max(400).optional().or(z.literal("")),
        update_cta_label: z.string().max(40).optional().or(z.literal("")),
        update_cta_url: optionalLinkUrlSchema,
        update_start_at: z.string().optional().or(z.literal("")),
        update_end_at: z.string().optional().or(z.literal("")),
        update_dismissible: z.boolean(),
        update_show_timer: z.boolean(),
        update_bg_color: optionalHexColorSchema,
        update_text_color: optionalHexColorSchema,

        // Offers & Promotions
        offer_enabled: z.boolean(),
        offer_badge: z.string().max(40).optional().or(z.literal("")),
        offer_title: z.string().max(120).optional().or(z.literal("")),
        offer_message: z.string().max(400).optional().or(z.literal("")),
        offer_code: z.string().max(40).optional().or(z.literal("")),
        offer_cta_label: z.string().max(40).optional().or(z.literal("")),
        offer_cta_url: optionalLinkUrlSchema,
        offer_start_at: z.string().optional().or(z.literal("")),
        offer_end_at: z.string().optional().or(z.literal("")),
        offer_dismissible: z.boolean(),
        offer_show_timer: z.boolean(),
        offer_bg_color: optionalHexColorSchema,
        offer_text_color: optionalHexColorSchema,

        // Announcements
        announcement_enabled: z.boolean(),
        announcement_badge: z.string().max(40).optional().or(z.literal("")),
        announcement_title: z.string().max(120).optional().or(z.literal("")),
        announcement_message: z.string().max(400).optional().or(z.literal("")),
        announcement_cta_label: z.string().max(40).optional().or(z.literal("")),
        announcement_cta_url: optionalLinkUrlSchema,
        announcement_start_at: z.string().optional().or(z.literal("")),
        announcement_end_at: z.string().optional().or(z.literal("")),
        announcement_dismissible: z.boolean(),
        announcement_show_timer: z.boolean(),
        announcement_bg_color: optionalHexColorSchema,
        announcement_text_color: optionalHexColorSchema,

        // Scheduled Maintenance
        maintenance_mode: z.boolean(),
        maintenance_title: z.string().max(120).optional().or(z.literal("")),
        maintenance_message: z.string().max(600).optional().or(z.literal("")),
        maintenance_display_mode: z.enum(["banner", "full_page"]),
        maintenance_start_at: z.string().optional().or(z.literal("")),
        maintenance_end_at: z.string().optional().or(z.literal("")),
        maintenance_show_before_start: z.boolean(),
        maintenance_show_timer: z.boolean(),
        maintenance_allow_dashboard_access: z.boolean(),
        maintenance_bg_color: optionalHexColorSchema,
        maintenance_text_color: optionalHexColorSchema,
    })
    .superRefine((data, ctx) => {
        validateScheduleWindow(ctx, data.update_start_at, data.update_end_at, "update_end_at");
        validateScheduleWindow(ctx, data.offer_start_at, data.offer_end_at, "offer_end_at");
        validateScheduleWindow(
            ctx,
            data.announcement_start_at,
            data.announcement_end_at,
            "announcement_end_at"
        );
        validateScheduleWindow(
            ctx,
            data.maintenance_start_at,
            data.maintenance_end_at,
            "maintenance_end_at"
        );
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
        group: z.enum([
            "general",
            "branding",
            "seo",
            "social",
            "contact",
            "public",
            "database",
            "security",
            "notifications",
            "features",
        ]),
        value_type: z.enum(["string", "integer", "boolean", "json"]),
        value: z.string().optional().or(z.literal("")),
        description: z.string().optional().or(z.literal("")),
        is_secret: z.boolean().optional(),
        is_public: z.boolean().optional(),
        is_active: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
        if (data.is_secret && data.is_public) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["is_public"],
                message: "Secret settings cannot be exposed publicly.",
            });
        }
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
