'use client';

import { useSearchPincodesQuery } from '@/services/api/locationsApi';
import PincodeResultsTable from './PincodeResultsTable';

const PincodeResults = ({ villageId }) => {
    const { data: pincodesData, isLoading, error } = useSearchPincodesQuery(
        { village_id: villageId },
        { skip: !villageId }
    );

    if (!villageId && !isLoading) {
        return null;
    }

    const pincodes = pincodesData?.data || [];

    return (
        <PincodeResultsTable
            items={pincodes}
            isLoading={isLoading}
            error={error}
            title="Pincode Results"
            countSuffix="Pincode"
            loadingText="Loading pincodes..."
            emptyTitle="No Pincodes Found"
            emptyMessage="No pincodes found for the selected location."
        />
    );
};

export default PincodeResults;
