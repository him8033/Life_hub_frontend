"use client";

import { useEffect, useMemo, useRef } from "react";
import { z } from "zod";
import { FiFile, FiFolderPlus, FiTrash2, FiUploadCloud } from "react-icons/fi";
import Button from "@/components/common/buttons/Button";
import FormInput from "@/components/common/forms/FormInput";
import FormSelect from "@/components/common/forms/FormSelect";
import FormCheckbox from "@/components/common/forms/FormCheckbox";
import { CATEGORY_SCOPE_OPTIONS, formatBytes } from "@/utils/storage.utils";
import storageStyles from "@/styles/dashboard/StorageHub.module.css";

const IGNORED_OS_FILES = new Set([".ds_store", "thumbs.db", "desktop.ini"]);

export const manualUploadSchema = z.object({
    files: z
        .array(z.any())
        .min(1, "Please select at least one file or folder to upload"),
    instance_id: z.string().optional(),
    target_folder: z.string().optional().or(z.literal("")),
    preserve_folders: z.boolean().default(true),
    entity_type: z.string().min(1, "Category is required"),
    entity_id: z.string().min(1, "Entity ID is required"),
});

export function buildManualUploadFormData(formData) {
    const fd = new FormData();
    const selectedFiles = Array.isArray(formData.files) ? formData.files : [];

    if (
        selectedFiles.length === 1 &&
        !selectedFiles[0]?.webkitRelativePath &&
        !formData.target_folder?.trim()
    ) {
        fd.append("file", selectedFiles[0]);
    } else {
        selectedFiles.forEach((f) => {
            fd.append("files", f);
            fd.append("relative_paths", f.webkitRelativePath || f.name || "");
        });
    }

    if (formData.instance_id) fd.append("instance_id", formData.instance_id);
    if (formData.target_folder?.trim()) {
        fd.append("target_folder", formData.target_folder.trim());
    }
    fd.append("preserve_folders", formData.preserve_folders ? "true" : "false");
    fd.append("entity_type", formData.entity_type || "general");
    fd.append("entity_id", formData.entity_id || "manual");
    return fd;
}

export default function ManualUploadModalFields({
    methods,
    instanceOptions,
    instances = [],
}) {
    const fileInputRef = useRef(null);
    const folderInputRef = useRef(null);

    const files = methods.watch("files") || [];
    const selectedInstanceId = methods.watch("instance_id");
    const currentEntityType = methods.watch("entity_type");
    const totalBytes = files.reduce((acc, f) => acc + Number(f?.size || 0), 0);

    const selectedInstance = useMemo(
        () => instances.find((i) => i.storageinstance_id === selectedInstanceId) || null,
        [instances, selectedInstanceId]
    );

    const allowedScopes = useMemo(
        () =>
            Array.isArray(selectedInstance?.category_scope)
                ? selectedInstance.category_scope.map((s) => String(s).trim()).filter(Boolean)
                : [],
        [selectedInstance]
    );

    const categoryOptions = useMemo(() => {
        if (allowedScopes.length === 0) return CATEGORY_SCOPE_OPTIONS;
        const normalizedAllowed = new Set(allowedScopes.map((s) => s.toLowerCase()));
        const filtered = CATEGORY_SCOPE_OPTIONS.filter((opt) =>
            normalizedAllowed.has(opt.value.toLowerCase())
        );
        return filtered.length > 0
            ? filtered
            : allowedScopes.map((s) => ({ value: s, label: s }));
    }, [allowedScopes]);

    // Auto-align Owner Category when choosing a category-scoped instance (e.g. travel_spot)
    useEffect(() => {
        if (allowedScopes.length === 0) return;
        const normalizedAllowed = new Set(allowedScopes.map((s) => s.toLowerCase()));
        if (!currentEntityType || !normalizedAllowed.has(String(currentEntityType).toLowerCase())) {
            methods.setValue("entity_type", allowedScopes[0], { shouldValidate: true });
        }
    }, [allowedScopes, currentEntityType, methods]);

    const handleSelected = (fileList) => {
        const cleaned = Array.from(fileList || []).filter(
            (f) => f instanceof File && !IGNORED_OS_FILES.has((f.name || "").toLowerCase())
        );
        if (cleaned.length > 0) {
            methods.setValue("files", cleaned, { shouldValidate: true });
        }
    };

    return (
        <>
            <div className={storageStyles.fileDropBox}>
                <FiUploadCloud size={28} style={{ color: "var(--primary)" }} />
                <span style={{ fontWeight: 600, color: "var(--foreground)" }}>
                    Choose individual files or an entire folder
                </span>
                <span className={storageStyles.sectionHint}>
                    Every file is checked against global security rules before uploading to Supabase / S3 / R2 / Local storage
                </span>

                <div className={storageStyles.uploadPickerRow}>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        icon={<FiFile />}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        Select Files
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        icon={<FiFolderPlus />}
                        onClick={() => folderInputRef.current?.click()}
                    >
                        Select Folder
                    </Button>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className={storageStyles.fileInputHidden}
                    onChange={(e) => {
                        handleSelected(e.target.files);
                        e.target.value = "";
                    }}
                />
                <input
                    ref={folderInputRef}
                    type="file"
                    multiple
                    webkitdirectory=""
                    directory=""
                    className={storageStyles.fileInputHidden}
                    onChange={(e) => {
                        handleSelected(e.target.files);
                        e.target.value = "";
                    }}
                />
            </div>

            {files.length > 0 && (
                <div className={storageStyles.uploadSummaryBox}>
                    <div className={storageStyles.uploadSummaryHeader}>
                        <span>
                            {files.length} file(s) selected ({formatBytes(totalBytes)})
                        </span>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            icon={<FiTrash2 />}
                            onClick={() => methods.setValue("files", [], { shouldValidate: true })}
                        >
                            Clear
                        </Button>
                    </div>
                    <ul className={storageStyles.uploadSummaryList}>
                        {files.slice(0, 8).map((f, idx) => (
                            <li key={`${f.name}-${idx}`} className={storageStyles.uploadSummaryItem}>
                                <span>{f.webkitRelativePath || f.name}</span>
                                <span>{formatBytes(f.size)}</span>
                            </li>
                        ))}
                        {files.length > 8 && (
                            <li className={storageStyles.uploadSummaryItem}>
                                <span>...and {files.length - 8} more file(s)</span>
                            </li>
                        )}
                    </ul>
                </div>
            )}

            <FormSelect
                name="instance_id"
                label="Target Storage Instance"
                options={instanceOptions}
                emptyOptionLabel="Auto-route by Priority, Mode & File Type"
                description="Choose Supabase (or another active Read & Write instance), or leave on Auto-route."
            />

            <FormInput
                name="target_folder"
                label="Destination Folder Path (Optional)"
                placeholder="e.g. travelhub/travelspots or banners"
                description="Leave blank to keep the selected folder structure directly (or auto-prefix for single files)."
            />

            <FormCheckbox
                name="preserve_folders"
                label="Preserve folder hierarchy when uploading a folder"
            />

            <div className={storageStyles.formGridTwo}>
                <FormSelect
                    name="entity_type"
                    label="Owner Category"
                    options={categoryOptions}
                    emptyOption={false}
                    required
                    description={
                        allowedScopes.length > 0
                            ? `Scoped by instance policy: ${allowedScopes.join(", ")}`
                            : "All categories allowed"
                    }
                />
                <FormInput
                    name="entity_id"
                    label="Owner Entity ID"
                    placeholder="manual"
                    required
                />
            </div>
        </>
    );
}
