'use client';

/**
 * Shared Pincode Results Table
 * Renders location/pincode search results cleanly with shared Loader, ErrorState,
 * click-to-copy PIN codes, optional summary strip, and responsive scrolling.
 */

import { useState } from 'react';
import { FiCheck, FiCopy, FiMapPin, FiSearch } from 'react-icons/fi';

import Loader from '@/components/common/Loader';
import ErrorState from '@/components/common/ErrorState';
import { useSnackbar } from '@/context/SnackbarContext';
import { extractErrorMessage } from '@/utils/errorHandler';
import resultsStyles from '@/styles/pages/pincode/Results.module.css';

export default function PincodeResultsTable({
    items = [],
    isLoading = false,
    error = null,
    title = 'Pincode Results',
    countSuffix = 'Location',
    loadingText = 'Loading pincodes...',
    emptyTitle = 'No Locations Found',
    emptyMessage = 'No matching pincode records found.',
    summaryItems = [],
}) {
    const { showSuccess } = useSnackbar();
    const [copiedCode, setCopiedCode] = useState(null);

    const handleCopy = async (code) => {
        if (!code || !navigator?.clipboard) return;
        try {
            await navigator.clipboard.writeText(String(code));
            setCopiedCode(code);
            showSuccess(`Copied PIN code ${code} to clipboard.`);
            setTimeout(() => setCopiedCode(null), 1600);
        } catch {
            // Fallback silent
        }
    };

    if (isLoading) {
        return (
            <div className={resultsStyles.resultsSection}>
                <div className={resultsStyles.loadingContainer}>
                    <Loader size="medium" fullPage={false} text={loadingText} />
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={resultsStyles.resultsSection}>
                <ErrorState
                    message={extractErrorMessage(error, 'Failed to load pincode details.')}
                    errorType="error"
                />
            </div>
        );
    }

    if (!items || items.length === 0) {
        return (
            <div className={resultsStyles.resultsSection}>
                <div className={resultsStyles.resultsHeader}>
                    <h3 className={resultsStyles.resultsTitle}>
                        <FiMapPin className={resultsStyles.resultsIcon} />
                        {title}
                    </h3>
                </div>
                <div className={resultsStyles.noResults}>
                    <span className={resultsStyles.noResultsIconWrap}>
                        <FiSearch size={20} />
                    </span>
                    <p className={resultsStyles.noResultsTitle}>{emptyTitle}</p>
                    <p className={resultsStyles.noResultsText}>{emptyMessage}</p>
                </div>
            </div>
        );
    }

    const label = items.length === 1 ? countSuffix : `${countSuffix}s`;

    return (
        <div className={resultsStyles.resultsSection}>
            <div className={resultsStyles.resultsHeader}>
                <h3 className={resultsStyles.resultsTitle}>
                    <FiMapPin className={resultsStyles.resultsIcon} />
                    {title}
                </h3>
                <span className={resultsStyles.resultsCount}>
                    {items.length} {label}
                </span>
            </div>

            <div className={resultsStyles.tableWrapper}>
                <table className={resultsStyles.resultsTable}>
                    <thead className={resultsStyles.tableHeader}>
                        <tr>
                            <th>Area / Village</th>
                            <th>Pin Code</th>
                            <th>Sub District</th>
                            <th>District</th>
                            <th>State</th>
                            <th>Country</th>
                            <th>Category</th>
                        </tr>
                    </thead>
                    <tbody className={resultsStyles.tableBody}>
                        {items.map((item, idx) => (
                            <tr key={`${item.pincode}-${item.village_name || idx}`}>
                                <td className={resultsStyles.areaCell}>
                                    {item?.village_name || 'N/A'}
                                </td>
                                <td>
                                    <div className={resultsStyles.pincodeWrap}>
                                        <span className={resultsStyles.pincodeCell}>
                                            {item.pincode}
                                        </span>
                                        <button
                                            type="button"
                                            className={`${resultsStyles.copyBtn} ${
                                                copiedCode === item.pincode
                                                    ? resultsStyles.copyBtnSuccess
                                                    : ''
                                            }`}
                                            onClick={() => handleCopy(item.pincode)}
                                            aria-label={`Copy pincode ${item.pincode}`}
                                            title="Copy PIN code"
                                        >
                                            {copiedCode === item.pincode ? (
                                                <FiCheck size={13} />
                                            ) : (
                                                <FiCopy size={13} />
                                            )}
                                        </button>
                                    </div>
                                </td>
                                <td>{item?.sub_district_name || 'N/A'}</td>
                                <td>{item?.district_name || 'N/A'}</td>
                                <td>{item?.state_name || 'N/A'}</td>
                                <td>{item?.country_name || 'N/A'}</td>
                                <td>
                                    <span
                                        className={`${resultsStyles.categoryBadge} ${
                                            item.village_category === 'Urban'
                                                ? resultsStyles.urban
                                                : resultsStyles.rural
                                        }`}
                                    >
                                        {item.village_category || 'N/A'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {summaryItems.length > 0 && (
                <div className={resultsStyles.villageCard}>
                    <h4 className={resultsStyles.summaryTitle}>Lookup Summary</h4>
                    <div className={resultsStyles.villageGrid}>
                        {summaryItems.map((entry) => (
                            <div key={entry.label} className={resultsStyles.villageDetail}>
                                <span className={resultsStyles.detailLabel}>{entry.label}</span>
                                <span className={resultsStyles.detailValue}>{entry.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
