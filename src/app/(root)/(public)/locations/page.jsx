'use client';

/**
 * India Pincode & Location Finder (`/locations`)
 * Uses the shared scenic PageLayout banner template backed by live public
 * directory counts and interactive location-to-pincode & reverse lookup tabs.
 */

import { useState } from 'react';
import { FiMapPin } from 'react-icons/fi';
import { MapPinIcon, HomeIcon } from '@heroicons/react/24/outline';

import PageLayout from '@/components/layout/PageLayout';
import PincodeSearchForm from '@/components/pages/pincode/PincodeSearchForm';
import PincodeDirectSearchForm from '@/components/pages/pincode/PincodeDirectSearchForm';
import PincodeResults from '@/components/pages/pincode/PincodeResults';
import ReverseSearchResults from '@/components/pages/pincode/ReverseSearchResults';
import { useGetPublicHomeSummaryQuery } from '@/services/api/publicApi';
import { DEFAULT_PUBLIC_SUMMARY } from '@/components/landing/LandingData';
import styles from '@/styles/pages/PincodeFinder.module.css';

export default function PincodeFinder() {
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
                            <PincodeSearchForm
                                onSubmit={handlePincodeSearch}
                                onClear={handleClear}
                            />
                            <PincodeResults villageId={villageId} />
                        </>
                    ) : (
                        <>
                            <PincodeDirectSearchForm
                                onSubmit={handleDirectSearch}
                                onClear={handleClear}
                                isLoading={false}
                            />
                            <ReverseSearchResults pincode={directPincode} />
                        </>
                    )}
                </div>
            </div>
        </PageLayout>
    );
}
