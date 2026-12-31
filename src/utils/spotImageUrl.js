/**
 * Shared validation and preview resolution for manual TravelSpot image references
 * (supports direct http(s):// URLs and $bucket_path/<relative-path> templates).
 */

export const BUCKET_PATH_TOKEN = "$bucket_path";
const BUCKET_PATH_ALT_TOKEN = "${bucket_path}";

export function extractBucketRelativePath(value) {
    const trimmed = (value || "").trim();
    if (trimmed === BUCKET_PATH_TOKEN || trimmed.startsWith(`${BUCKET_PATH_TOKEN}/`)) {
        return trimmed.slice(BUCKET_PATH_TOKEN.length).replace(/^\/+/, "");
    }
    if (trimmed === BUCKET_PATH_ALT_TOKEN || trimmed.startsWith(`${BUCKET_PATH_ALT_TOKEN}/`)) {
        return trimmed.slice(BUCKET_PATH_ALT_TOKEN.length).replace(/^\/+/, "");
    }
    return null;
}

export function isBucketPathVariableRef(value) {
    return extractBucketRelativePath(value) !== null;
}

export function validateSpotImageReference(value) {
    const trimmed = (value || "").trim();
    if (!trimmed) {
        return { valid: false, isVariable: false, error: "Please enter an image URL or $bucket_path reference." };
    }
    if (/\s/.test(trimmed)) {
        return { valid: false, isVariable: false, error: "Image URL cannot contain spaces." };
    }

    const relPath = extractBucketRelativePath(trimmed);
    if (relPath !== null) {
        if (!relPath) {
            return {
                valid: false,
                isVariable: true,
                error: "Use '$bucket_path/<relative-path>' (e.g. $bucket_path/travelhub/spots/1.jpg).",
            };
        }
        if (relPath.split("/").includes("..")) {
            return { valid: false, isVariable: true, error: "Path cannot contain '..' segments." };
        }
        const normalized = `${BUCKET_PATH_TOKEN}/${relPath}`;
        if (normalized.length > 255) {
            return { valid: false, isVariable: true, error: "Image URL must be 255 characters or fewer." };
        }
        return { valid: true, isVariable: true, normalized, error: "" };
    }

    if (!/^https?:\/\/\S+$/i.test(trimmed)) {
        return {
            valid: false,
            isVariable: false,
            error: "Please enter a valid http(s):// image URL or $bucket_path/... reference.",
        };
    }
    if (trimmed.length > 255) {
        return { valid: false, isVariable: false, error: "Image URL must be 255 characters or fewer." };
    }

    return { valid: true, isVariable: false, normalized: trimmed, error: "" };
}

export function resolveSpotImagePreviewUrl(value, commonBucketPath = "") {
    const trimmed = (value || "").trim();
    if (!trimmed) return "";

    const relPath = extractBucketRelativePath(trimmed);
    if (relPath !== null) {
        const base = (commonBucketPath || "").trim().replace(/\/+$/, "");
        if (!base || !relPath) return "";
        return `${base}/${relPath}`;
    }

    return /^https?:\/\/\S+$/i.test(trimmed) ? trimmed : "";
}
