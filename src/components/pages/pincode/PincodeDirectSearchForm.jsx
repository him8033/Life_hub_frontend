'use client';

import { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { FiSearch, FiX } from 'react-icons/fi';

import SimpleInput from '@/components/common/forms/SimpleInput';
import Button from '@/components/common/buttons/Button';
import ButtonGroup from '@/components/common/buttons/ButtonGroup';
import styles from '@/styles/pages/pincode/PincodeSearchForm.module.css';

const PincodeDirectSearchForm = ({ onSubmit, onClear, isLoading, externalPincode = '' }) => {
    const [pincode, setPincode] = useState(externalPincode || '');
    const [isMounted, setIsMounted] = useState(false);

    const methods = useForm({
        defaultValues: {
            pincode: externalPincode || '',
        },
    });

    useEffect(() => {
        setIsMounted(true);
    }, []);

    useEffect(() => {
        if (externalPincode) {
            const sanitized = String(externalPincode).replace(/\D/g, '').slice(0, 6);
            setPincode(sanitized);
            methods.setValue('pincode', sanitized);
        }
    }, [externalPincode, methods]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (pincode.trim().length === 6) {
            onSubmit(pincode.trim());
        }
    };

    const handleClear = () => {
        setPincode('');
        methods.reset({ pincode: '' });
        if (onClear) {
            onClear();
        }
    };

    const handlePincodeChange = (value) => {
        const sanitizedValue = value.replace(/\D/g, '').slice(0, 6);
        setPincode(sanitizedValue);
        methods.setValue('pincode', sanitizedValue);
    };

    const isPincodeValid = pincode.trim().length === 6;

    if (!isMounted) {
        return null;
    }

    return (
        <FormProvider {...methods}>
            <form onSubmit={handleSubmit} className={styles.directForm}>
                <div className={styles.directFormGrid}>
                    <SimpleInput
                        name="pincode"
                        label="Enter 6-Digit Pincode"
                        type="text"
                        value={pincode}
                        onChange={(e) => handlePincodeChange(e.target.value)}
                        placeholder="Enter 6-digit pincode (e.g., 110001)"
                        disabled={isLoading}
                        description="Enter exact 6-digit postal code or click a quick sample on the right"
                        maxLength={6}
                        required
                        size="md"
                    />
                </div>

                <ButtonGroup align="end" className={styles.formActions}>
                    <Button
                        type="button"
                        variant="outline"
                        size="md"
                        onClick={handleClear}
                        icon={<FiX />}
                        iconPosition="left"
                    >
                        Clear
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        disabled={!isPincodeValid || isLoading}
                        isLoading={isLoading}
                        loadingText="Searching..."
                        icon={<FiSearch />}
                        iconPosition="left"
                    >
                        Find Location
                    </Button>
                </ButtonGroup>
            </form>
        </FormProvider>
    );
};

export default PincodeDirectSearchForm;
