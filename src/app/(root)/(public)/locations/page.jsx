'use client';

/**
 * India Pincode & Location Finder (`/locations`)
 * Features the shared scenic PageLayout banner, responsive two-column workspace
 * with hierarchy-to-pincode & reverse lookup tabs, quick PIN presets, and
 * PIN structure guide.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiCompass, FiHash, FiLayers, FiMapPin } from 'react-icons/fi';
import { MapPinIcon, HomeIcon } from '@heroicons/react/24/outline';

import PageLayout from '@/components/layout/PageLayout';
import Button from '@/components/common/buttons/Button';
import PincodeSearchForm from '@/components/pages/pincode/PincodeSearchForm';
import PincodeDirectSearchForm from '@/components/pages/pincode/PincodeDirectSearchForm';
import PincodeResults from '@/components/pages/pincode/PincodeResults';
import ReverseSearchResults from '@/components/pages/pincode/ReverseSearchResults';
import { useGetPublicHomeSummaryQuery } from '@/services/api/publicApi';
import { DEFAULT_PUBLIC_SUMMARY } from '@/components/landing/LandingData';
import { ROUTES } from '@/routes/routes.constants';
import styles from '@/styles/pages/PincodeFinder.module.css';

const SAMPLE_PINCODES = [
    { code: '110001', label: 'New Delhi GPO' },
    { code: '400001', label: 'Mumbai Fort' },
    { code: '560001', label: 'Bengaluru GPO' },
    { code: '302001', label: 'Jaipur City' },
    { code: '700001', label: 'Kolkata GPO' },
    { code: '600001', label: 'Chennai GPO' },
];

const PIN_ANATOMY = [
    { digits: '1st', title: 'Postal Zone', desc: 'Identifies one of 9 Indian postal zones' },
    { digits: '2nd', title: 'Sub-Zone', desc: 'Specifies postal circle / state region' },
    { digits: '3rd', title: 'Sorting District', desc: 'Indicates revenue & sorting hub' },
    { digits: '4th–6th', title: 'Delivery Office', desc: 'Pinpoints the exact local post office' },
];

export default function PincodeFinder() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('pincode');
    const [villageId, setVillageId] = useState(null);
    const [directPincode, setDirectPincode] = useState(null);

    const { data: summaryResponse } = useGetPublicHomeSummaryQuery();
    const stats = summaryResponse?.data?.stats || DEFAULT_PUBLIC_SUMMARY.stats;

    const handlePincodeSearch = (formData) => {
        setVillageId(formData.village);
    };

    const handleDirectSearch = (pincode) => {
        setDirectPincode(pincode);
    };

    const handlePresetClick = (code) => {
        setActiveTab('village');
        setDirectPincode(code);
    };

    const handleClear = () => {
        setVillageId(null);
        setDirectPincode(null);
    };

    return (
        <PageLayout
            heroEyebrow="India Postal & Location Atlas"
            heroEyebrowIcon={<FiMapPin size={12} />}
            heroTitle="India Pincode & Village Finder"
            heroDescription="Look up verified postal PIN codes across states, districts, sub-districts, and villages — or enter any 6-digit pincode to discover its post offices and region details."
            heroImage="/images/banners/pincode-banner.jpg"
            heroImageAlt="Aerial golden-hour view of Indian valley town and countryside roads framed by stone arches"
            heroStats={[
                {
                    value: Number(stats.total_pincodes || 673526).toLocaleString('en-IN'),
                    label: 'Locations',
                },
                {
                    value: Number(stats.total_districts || 782).toLocaleString('en-IN'),
                    label: 'Districts',
                },
                {
                    value: Number(stats.total_states || 36),
                    label: 'States & UTs',
                },
            ]}
        >
            <div className={styles.workspaceGrid}>
                {/* ── Main Search Workspace ── */}
                <div className={styles.tabContainer}>
                    <div className={styles.tabHeader} role="tablist" aria-label="Pincode lookup modes">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'pincode'}
                            className={`${styles.tabButton} ${activeTab === 'pincode' ? styles.active : ''}`}
                            onClick={() => setActiveTab('pincode')}
                        >
                            <MapPinIcon className={styles.tabIcon} />
                            <span>Find Pincode by Location</span>
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === 'village'}
                            className={`${styles.tabButton} ${activeTab === 'village' ? styles.active : ''}`}
                            onClick={() => setActiveTab('village')}
                        >
                            <HomeIcon className={styles.tabIcon} />
                            <span>Find Village by Pincode</span>
                        </button>
                    </div>

                    <div className={styles.tabContent}>
                        {activeTab === 'pincode' ? (
                            <>
                                <div className={styles.modeIntro}>
                                    <h2 className={styles.modeTitle}>Administrative Hierarchy Lookup</h2>
                                    <p className={styles.modeDesc}>
                                        Narrow down from country and state through district and
                                        sub-district to view the exact postal PIN codes for any
                                        village or urban locality.
                                    </p>
                                </div>
                                <PincodeSearchForm
                                    onSubmit={handlePincodeSearch}
                                    onClear={handleClear}
                                />
                                <PincodeResults villageId={villageId} />
                            </>
                        ) : (
                            <>
                                <div className={styles.modeIntro}>
                                    <h2 className={styles.modeTitle}>Reverse 6-Digit Pincode Search</h2>
                                    <p className={styles.modeDesc}>
                                        Enter an Indian postal code to list every mapped village,
                                        urban ward, sub-district, and district served by it.
                                    </p>
                                </div>
                                <PincodeDirectSearchForm
                                    onSubmit={handleDirectSearch}
                                    onClear={handleClear}
                                    isLoading={false}
                                    externalPincode={directPincode || ''}
                                />
                                <ReverseSearchResults pincode={directPincode} />
                            </>
                        )}
                    </div>
                </div>

                {/* ── Quick Presets & PIN Guide Sidebar ── */}
                <aside className={styles.guideSidebar}>
                    <div className={styles.sideCard}>
                        <div className={styles.sideCardHeader}>
                            <span className={styles.sideCardIcon}>
                                <FiHash size={16} />
                            </span>
                            <h3 className={styles.sideCardTitle}>Quick Reverse Presets</h3>
                        </div>
                        <p className={styles.sideCardDesc}>
                            Jump straight to major Indian city PIN codes to inspect mapped
                            localities and test reverse lookup.
                        </p>
                        <div className={styles.presetGrid}>
                            {SAMPLE_PINCODES.map((item) => (
                                <button
                                    key={item.code}
                                    type="button"
                                    onClick={() => handlePresetClick(item.code)}
                                    className={`${styles.presetChip} ${
                                        activeTab === 'village' && directPincode === item.code
                                            ? styles.presetChipActive
                                            : ''
                                    }`}
                                >
                                    <span className={styles.presetCode}>{item.code}</span>
                                    <span className={styles.presetPlace}>{item.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className={styles.sideCard}>
                        <div className={styles.sideCardHeader}>
                            <span className={styles.sideCardIcon}>
                                <FiLayers size={16} />
                            </span>
                            <h3 className={styles.sideCardTitle}>Anatomy of a 6-Digit PIN</h3>
                        </div>
                        <div className={styles.anatomyList}>
                            {PIN_ANATOMY.map((step) => (
                                <div key={step.digits} className={styles.anatomyRow}>
                                    <span className={styles.anatomyDigit}>{step.digits}</span>
                                    <span className={styles.anatomyText}>
                                        <strong>{step.title}:</strong> {step.desc}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={styles.sideCard}>
                        <div className={styles.sideCardHeader}>
                            <span className={styles.sideCardIcon}>
                                <FiCompass size={16} />
                            </span>
                            <h3 className={styles.sideCardTitle}>Planning a Trip Nearby?</h3>
                        </div>
                        <p className={styles.sideCardDesc}>
                            Explore verified heritage sites, temples, and viewpoints filtered by
                            Indian state and district.
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            fullWidth
                            icon={<FiCompass size={14} />}
                            onClick={() => router.push(ROUTES.PUBLIC.TRAVELSPOTS)}
                        >
                            Browse Travel Spots
                        </Button>
                    </div>
                </aside>
            </div>
        </PageLayout>
    );
}
