'use client';

import { useSearchPincodesQuery } from '@/services/api/locationsApi';
import PincodeResultsTable from './PincodeResultsTable';

const ReverseSearchResults = ({ pincode }) => {
    const { data: pincodesData, isLoading, error } = useSearchPincodesQuery(
        { search: pincode },
        { skip: !pincode }
    );

    if (!pincode && !isLoading) {
        return null;
    }

    const pincodes = pincodesData?.data || [];
    const statesCovered = [...new Set(pincodes.map((p) => p.state_name))].filter(Boolean).join(', ');
    const districtsCovered = [...new Set(pincodes.map((p) => p.district_name))]
        .filter(Boolean)
        .join(', ');

    return (
        <PincodeResultsTable
            items={pincodes}
            isLoading={isLoading}
            error={error}
            title={`Search Results for Pincode: ${pincode}`}
            countSuffix="Location"
            loadingText={`Searching for pincode ${pincode}...`}
            emptyTitle="No Locations Found"
            emptyMessage={`No locations found for pincode ${pincode}. Please check the 6-digit code and try again.`}
            summaryItems={
                pincodes.length > 0
                    ? [
                          { label: 'Pincode', value: pincode },
                          { label: 'Total Locations', value: pincodes.length },
                          { label: 'Districts', value: districtsCovered || 'N/A' },
                          { label: 'States Covered', value: statesCovered || 'N/A' },
                      ]
                    : []
            }
        />
    );
};

export default ReverseSearchResults;
