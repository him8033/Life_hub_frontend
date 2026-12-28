"use client";

import { useState } from "react";
import { FiBookOpen, FiChevronDown, FiChevronUp, FiExternalLink } from "react-icons/fi";
import Button from "@/components/common/buttons/Button";
import storageStyles from "@/styles/dashboard/StorageHub.module.css";

/**
 * Displays start-to-end provider connectivity steps sourced directly from
 * the `storage_provider.setup_guide` JSON column in PostgreSQL.
 */
export default function ProviderSetupGuidePanel({
    provider,
    collapsible = false,
    defaultOpen = true,
}) {
    const [open, setOpen] = useState(defaultOpen);

    if (!provider) return null;
    const guide = provider.setup_guide || {};
    const steps = Array.isArray(guide.steps) ? guide.steps : [];
    const notes = Array.isArray(guide.notes) ? guide.notes : [];

    if (steps.length === 0 && !guide.free_tier) {
        return null;
    }

    return (
        <div className={storageStyles.guideBox}>
            <div className={storageStyles.guideHeader}>
                <h4 className={storageStyles.sectionTitle}>
                    <FiBookOpen /> How to Connect {provider.name}
                </h4>
                <div className={storageStyles.actionRow}>
                    {guide.console_url && (
                        <a
                            href={guide.console_url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                icon={<FiExternalLink />}
                            >
                                Open Console
                            </Button>
                        </a>
                    )}
                    {collapsible && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            icon={open ? <FiChevronUp /> : <FiChevronDown />}
                            onClick={() => setOpen((prev) => !prev)}
                        >
                            {open ? "Hide Steps" : "Show Steps"}
                        </Button>
                    )}
                </div>
            </div>

            <div className={storageStyles.guideMeta}>
                {guide.free_tier && (
                    <span className={storageStyles.pill}>
                        Free Tier: {guide.free_tier}
                    </span>
                )}
                {guide.recommended_mode && (
                    <span className={`${storageStyles.pill} ${storageStyles.pillMuted}`}>
                        Recommended Mode: {guide.recommended_mode}
                    </span>
                )}
            </div>

            {(!collapsible || open) && (
                <>
                    <ol className={storageStyles.guideSteps}>
                        {steps.map((s, idx) => (
                            <li key={s.step ?? idx} className={storageStyles.guideStepItem}>
                                <span className={storageStyles.guideStepBadge}>
                                    {s.step ?? idx + 1}
                                </span>
                                <div>
                                    <div className={storageStyles.guideStepTitle}>{s.title}</div>
                                    <div className={storageStyles.guideStepDesc}>{s.description}</div>
                                </div>
                            </li>
                        ))}
                    </ol>

                    {notes.map((note, idx) => (
                        <div key={idx} className={storageStyles.guideNoteBox}>
                            {note}
                        </div>
                    ))}
                </>
            )}
        </div>
    );
}
