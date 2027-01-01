import { tokenService } from "@/services/auth/token.service";
import { handleAutoLogout } from "@/utils/sessionHandler";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";

/**
 * Authenticated binary download helper for backup ZIP archives and exported assets.
 *
 * @param {string} relativePath - API path relative to `/api/v1/`
 * @param {string} fallbackFilename - Fallback download filename if header is omitted
 * @returns {Promise<string>} Resolved download filename
 */
export async function downloadAuthenticatedFile(relativePath, fallbackFilename) {
    const { access, session_id } = tokenService.get();
    const headers = {};
    if (access) headers["authorization"] = `Bearer ${access}`;
    if (session_id && session_id !== "undefined" && session_id !== "null") {
        headers["x-session-id"] = session_id;
    }

    const response = await fetch(`${BASE_URL}/api/v1/${relativePath}`, {
        method: "GET",
        headers,
    });

    if (!response.ok) {
        let message = "Download failed";
        try {
            const errJson = await response.json();
            message =
                errJson?.errors?.non_field_errors?.[0] ||
                errJson?.message ||
                message;
        } catch {
            // ignore non-JSON body
        }
        throw new Error(message);
    }

    const disposition = response.headers.get("content-disposition") || "";
    const match = disposition.match(/filename="?([^";]+)"?/i);
    const filename =
        match?.[1] ||
        response.headers.get("x-backup-filename") ||
        fallbackFilename;

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(url);
    return filename;
}

async function refreshAccessTokenForTransfer() {
    const { refresh } = tokenService.get();
    if (!refresh) return false;

    const res = await fetch(`${BASE_URL}/api/v1/auth/token/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return false;

    const json = await res.json();
    const payload = json?.data || json;
    if (!payload?.access) return false;
    tokenService.store(payload.access, payload.refresh || refresh);
    return true;
}

function sendXhrFormData(relativePath, formData, onUploadProgress) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${BASE_URL}/api/v1/${relativePath}`, true);

        const { access, session_id } = tokenService.get();
        if (access) xhr.setRequestHeader("authorization", `Bearer ${access}`);
        if (session_id && session_id !== "undefined" && session_id !== "null") {
            xhr.setRequestHeader("x-session-id", session_id);
        }

        if (xhr.upload && typeof onUploadProgress === "function") {
            xhr.upload.onprogress = (evt) => {
                if (!evt.lengthComputable) return;
                const percent = evt.total > 0 ? Math.min(100, Math.round((evt.loaded / evt.total) * 100)) : 0;
                onUploadProgress({
                    loaded: evt.loaded,
                    total: evt.total,
                    percent,
                });
            };
        }

        xhr.onload = () => {
            let parsed = null;
            try {
                parsed = xhr.responseText ? JSON.parse(xhr.responseText) : null;
            } catch {
                parsed = null;
            }
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve(parsed);
            } else {
                reject({
                    status: xhr.status,
                    data: parsed || { message: xhr.statusText || "Upload failed" },
                });
            }
        };

        xhr.onerror = () => {
            reject({
                status: 0,
                data: { message: "Network error while uploading backup archive." },
            });
        };

        xhr.onabort = () => {
            reject({
                status: 0,
                data: { message: "Upload aborted." },
            });
        };

        xhr.send(formData);
    });
}

/**
 * Authenticated multipart FormData upload with live XHR byte progress and 1-shot JWT refresh.
 */
export async function uploadAuthenticatedFormData(relativePath, formData, onUploadProgress) {
    try {
        return await sendXhrFormData(relativePath, formData, onUploadProgress);
    } catch (err) {
        if (err?.status === 401) {
            const errorCode = err?.data?.code || err?.data?.errors?.field_errors?.code?.[0] || "";
            const errorMsg = (err?.data?.message || "").toLowerCase();
            if (errorCode === "session_revoked" || errorMsg.includes("revoked")) {
                tokenService.remove();
                handleAutoLogout(err?.data?.message || "Session has been revoked by an administrator");
                throw err;
            }
            const refreshed = await refreshAccessTokenForTransfer();
            if (refreshed) {
                return await sendXhrFormData(relativePath, formData, onUploadProgress);
            }
        }
        throw err;
    }
}
