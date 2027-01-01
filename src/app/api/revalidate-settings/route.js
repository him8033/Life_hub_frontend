import crypto from "crypto";
import { revalidatePath, revalidateTag } from "next/cache";

import { SITE_BOOTSTRAP_TAG } from "@/lib/defaultSiteBootstrap";
import { warmSiteBootstrapCache } from "@/lib/siteBootstrap.server";

function isValidSecret(provided, expected) {
    if (!provided || !expected) return false;
    const a = Buffer.from(provided, "utf8");
    const b = Buffer.from(expected, "utf8");
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
}

export async function POST(req) {
    const expectedSecret = (process.env.REVALIDATE_SECRET || "").trim();
    if (!expectedSecret) {
        return Response.json(
            { ok: false, error: "REVALIDATE_SECRET is not configured on frontend." },
            { status: 503 }
        );
    }

    const providedSecret = (req.headers.get("x-revalidate-secret") || "").trim();
    if (!isValidSecret(providedSecret, expectedSecret)) {
        return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    let body = {};
    try {
        body = await req.json();
    } catch {
        body = {};
    }

    const mode = body?.mode === "swr" ? "swr" : "immediate";
    const allowedTags = Array.isArray(body?.tags) && body.tags.length > 0
        ? body.tags.filter((t) => typeof t === "string" && t === SITE_BOOTSTRAP_TAG)
        : [SITE_BOOTSTRAP_TAG];

    const tagsToRevalidate = allowedTags.length > 0 ? allowedTags : [SITE_BOOTSTRAP_TAG];
    const profile = mode === "swr" ? "max" : { expire: 0 };

    for (const tag of tagsToRevalidate) {
        revalidateTag(tag, profile);
    }
    revalidatePath("/", "layout");

    let warmResult = null;
    if (body?.warm !== false) {
        warmResult = await warmSiteBootstrapCache();
    }

    return Response.json({
        ok: true,
        revalidated: true,
        mode,
        tags: tagsToRevalidate,
        warm: warmResult,
    });
}
