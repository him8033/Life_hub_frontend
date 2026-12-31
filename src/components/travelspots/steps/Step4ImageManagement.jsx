'use client';

import { useState, useEffect } from 'react';
import { FiUpload, FiImage, FiLink } from 'react-icons/fi';

// Custom Components
import Button from '@/components/common/buttons/Button';
import SimpleInput from '@/components/common/forms/SimpleInput';
import SquareImageUpload from '@/components/common/SquareImageUpload';
import SquareImageItem from '@/components/common/SquareImageItem';

// RTK Query hooks
import {
    useGetTravelSpotImagesQuery,
    useUploadSpotImageMutation,
    useSetPrimarySpotImageMutation,
    useReorderSpotImagesMutation,
    useDeleteSpotImageMutation,
    useReplaceSpotImageMutation
} from '@/services/api/spotImageApi';
import { useGetGlobalSystemSettingsQuery } from '@/services/api/dashboard/settings/settingsApi';
import { extractErrorMessage } from '@/utils/errorHandler';
import {
    isBucketPathVariableRef,
    resolveSpotImagePreviewUrl,
    validateSpotImageReference,
} from '@/utils/spotImageUrl';

// Styles
import styles from '@/styles/travelspots/steps/CommonStepStyles.module.css';
import { useSnackbar } from '@/context/SnackbarContext';
import { useConfirm } from '@/context/ConfirmContext';
import StepHeader from './StepHeader';
import StepActions from './StepActions';
import FormSection from './FormSection';
import EditImageModal from './EditImageModal';

const Step4ImageManagement = ({
    travelSpot,
    onBack,
    onNext,
}) => {
    const { showSnackbar } = useSnackbar();
    const confirm = useConfirm();

    const [images, setImages] = useState([]);
    const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'url'
    const [newImage, setNewImage] = useState(null);
    const [externalImageUrl, setExternalImageUrl] = useState('');
    const [urlPreviewError, setUrlPreviewError] = useState(false);
    const [imageCaption, setImageCaption] = useState('');
    const [previewUrl, setPreviewUrl] = useState('');
    const [editingImage, setEditingImage] = useState(null);
    const [openMenuId, setOpenMenuId] = useState(null);

    // Fetch images & optional System Settings common_bucket_path for $bucket_path live preview
    const { data: imagesData, isLoading: imagesLoading, refetch } = useGetTravelSpotImagesQuery(travelSpot.travelspot_id);
    const { data: settingsConfigRes } = useGetGlobalSystemSettingsQuery();
    const commonBucketPath = settingsConfigRes?.data?.common_bucket_path || '';

    // Mutations
    const [uploadSpotImage, { isLoading: isUploadSpotImage }] = useUploadSpotImageMutation();
    const [setPrimarySpotImage, { isLoading: isSetPrimarySpotImage }] = useSetPrimarySpotImageMutation();
    const [reorderSpotImages, { isLoading: isReorderSpotImages }] = useReorderSpotImagesMutation();
    const [deleteSpotImage, { isLoading: isDeleteSpotImage }] = useDeleteSpotImageMutation();
    const [replaceSpotImage, { isLoading: isReplaceSpotImage }] = useReplaceSpotImageMutation();

    // Initialize images
    useEffect(() => {
        if (imagesData?.data) {
            setImages(imagesData.data);
        }
    }, [imagesData]);

    // Cleanup preview URL
    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const closeMenu = () => {
        setOpenMenuId(null);
    };

    // Image Upload Handlers
    const handleImageSelect = (file, url) => {
        setNewImage(file);
        setPreviewUrl(url);
    };

    const handleRemoveImage = () => {
        setNewImage(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setPreviewUrl('');
        setImageCaption('');
    };

    const getSafeImageFilename = (file) => {
        if (file?.name && /\.[a-z0-9]{2,5}$/i.test(file.name)) {
            return file.name;
        }
        const mime = (file?.type || 'image/jpeg').toLowerCase();
        const rawExt = (mime.split('/')[1] || 'jpg').split('+')[0];
        const safeExt = rawExt === 'jpeg' ? 'jpg' : rawExt;
        return `spot-image-${Date.now()}.${safeExt}`;
    };

    const urlValidation = validateSpotImageReference(externalImageUrl);
    const resolvedPreviewUrl = resolveSpotImagePreviewUrl(externalImageUrl, commonBucketPath);

    const handleUploadImage = async () => {
        if (uploadMode === 'url') {
            if (!urlValidation.valid) {
                showSnackbar(urlValidation.error, 'error', 4000);
                return;
            }

            try {
                const payload = { image_url: urlValidation.normalized };
                if (imageCaption.trim()) {
                    payload.caption = imageCaption.trim();
                }

                const res = await uploadSpotImage({
                    travelspot_id: travelSpot.travelspot_id,
                    data: payload,
                }).unwrap();

                showSnackbar(res.message, 'success', 5000);
                setExternalImageUrl('');
                setUrlPreviewError(false);
                setImageCaption('');
                refetch();
            } catch (error) {
                showSnackbar(extractErrorMessage(error, 'Failed to add image URL'), 'error', 5000);
            }
            return;
        }

        if (!newImage) return;

        try {
            const formData = new FormData();
            formData.append('image', newImage, getSafeImageFilename(newImage));
            if (imageCaption.trim()) {
                formData.append('caption', imageCaption.trim());
            }

            const res = await uploadSpotImage({
                travelspot_id: travelSpot.travelspot_id,
                data: formData
            }).unwrap();

            showSnackbar(res.message, 'success', 5000);

            setNewImage(null);
            setImageCaption('');
            setPreviewUrl('');
            refetch();
        } catch (error) {
            showSnackbar(extractErrorMessage(error, 'Failed to upload spot image'), 'error', 5000);
        }
    };

    // Image Management Handlers
    const handleSetPrimary = async (imageId) => {
        closeMenu();
        try {
            const res = await setPrimarySpotImage(imageId).unwrap();
            showSnackbar(res.message, 'success', 5000);
            refetch();
        } catch (error) {
            const backendErrors = error?.data?.errors;
            if (backendErrors?.non_field_errors?.length) {
                showSnackbar(backendErrors.non_field_errors[0], 'error', 5000);
            } else {
                showSnackbar('Failed to set primary spot image', 'error', 3000);
            }
        }
    };

    const handleDeleteImage = async (imageId) => {
        closeMenu();
        const ok = await confirm({
            title: 'Delete Spot Image',
            message: `Are you sure you want to delete this image? This action cannot be undone.`,
            confirmText: 'Delete',
            cancelText: 'Cancel',
            type: 'danger',
            isLoading: false,
        });

        if (!ok) return;

        try {
            const res = await deleteSpotImage(imageId).unwrap();
            showSnackbar(res.message, 'success', 5000);
            refetch();
        } catch (error) {
            showSnackbar(extractErrorMessage(error, 'Failed to delete spot image'), 'error', 5000);
        }
    };

    const handleStartEdit = (image) => {
        closeMenu();
        setEditingImage(image);
    };

    const handleSaveEdit = async (updatedData) => {
        if (!editingImage) return;

        try {
            const captionValue = updatedData.caption?.trim() || '';
            let payload;

            if (updatedData.imageFile) {
                const formData = new FormData();
                formData.append('caption', captionValue);
                formData.append('image', updatedData.imageFile, getSafeImageFilename(updatedData.imageFile));
                payload = formData;
            } else if (updatedData.imageUrl) {
                const validation = validateSpotImageReference(updatedData.imageUrl);
                if (!validation.valid) {
                    showSnackbar(validation.error, 'error', 4000);
                    return;
                }
                payload = {
                    caption: captionValue,
                    image_url: validation.normalized,
                };
            } else {
                const formData = new FormData();
                formData.append('caption', captionValue);
                payload = formData;
            }

            const res = await replaceSpotImage({
                spotimage_id: editingImage.spotimage_id,
                data: payload
            }).unwrap();

            showSnackbar(res.message, 'success', 5000);
            setEditingImage(null);
            refetch();
        } catch (error) {
            showSnackbar(extractErrorMessage(error, 'Failed to update spot image'), 'error', 5000);
        }
    };

    const handleCancelEdit = () => {
        setEditingImage(null);
    };

    const handleMoveUp = async (index) => {
        closeMenu();
        if (index === 0) return;

        const items = [...images];
        [items[index], items[index - 1]] = [items[index - 1], items[index]];

        const updatedItems = items.map((item, i) => ({
            ...item,
            position: i + 1
        }));

        setImages(updatedItems);

        try {
            const reorderData = {
                order: updatedItems.map((item, idx) => ({
                    spotimage_id: item.spotimage_id,
                    position: idx + 1
                }))
            };

            const res = await reorderSpotImages({
                travelspot_id: travelSpot.travelspot_id,
                data: reorderData
            }).unwrap();
            showSnackbar(res.message, 'success', 5000);
            refetch();
        } catch (error) {
            const backendErrors = error?.data?.errors;
            if (backendErrors?.non_field_errors?.length) {
                showSnackbar(backendErrors.non_field_errors[0], 'error', 5000);
            } else {
                showSnackbar('Failed to move up spot image', 'error', 3000);
            }
        }
    };

    const handleMoveDown = async (index) => {
        closeMenu();
        if (index === images.length - 1) return;

        const items = [...images];
        [items[index], items[index + 1]] = [items[index + 1], items[index]];

        const updatedItems = items.map((item, i) => ({
            ...item,
            position: i + 1
        }));

        setImages(updatedItems);

        try {
            const reorderData = {
                order: updatedItems.map((item, idx) => ({
                    spotimage_id: item.spotimage_id,
                    position: idx + 1
                }))
            };

            const res = await reorderSpotImages({
                travelspot_id: travelSpot.travelspot_id,
                data: reorderData
            }).unwrap();
            showSnackbar(res.message, 'success', 5000);
            refetch();
        } catch (error) {
            const backendErrors = error?.data?.errors;
            if (backendErrors?.non_field_errors?.length) {
                showSnackbar(backendErrors.non_field_errors[0], 'error', 5000);
            } else {
                showSnackbar('Failed to move down spot image', 'error', 3000);
            }
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();

        if (images.length === 0) {
            showSnackbar("Please upload at least one image", "error");
            return;
        }

        onNext();
    };

    return (
        <div className={styles.stepContainer}>
            <div className={styles.form}>
                {/* Step Header */}
                <StepHeader
                    title="Image Management"
                    description="Upload and manage images for this travel spot. Use the menu options to reorder, set primary, edit, or delete images."
                />

                {/* Upload Section */}
                <FormSection
                    icon={FiUpload}
                    title="Upload New Image"
                    subtitle="Upload an image file or save a manual image URL (JPG, PNG, WebP)"
                >
                    <div className={styles.uploadModeToggle}>
                        <Button
                            type="button"
                            variant={uploadMode === 'file' ? 'primary' : 'outline'}
                            size="sm"
                            icon={<FiUpload />}
                            disabled={isUploadSpotImage}
                            onClick={() => setUploadMode('file')}
                        >
                            Upload File
                        </Button>
                        <Button
                            type="button"
                            variant={uploadMode === 'url' ? 'primary' : 'outline'}
                            size="sm"
                            icon={<FiLink />}
                            disabled={isUploadSpotImage}
                            onClick={() => setUploadMode('url')}
                        >
                            Image URL
                        </Button>
                    </div>

                    <div className={styles.uploadContainer}>
                        <div className={styles.uploadLeft}>
                            {uploadMode === 'file' ? (
                                <SquareImageUpload
                                    onImageSelect={handleImageSelect}
                                    onRemove={handleRemoveImage}
                                    previewUrl={previewUrl}
                                    disabled={isUploadSpotImage}
                                    loading={isUploadSpotImage}
                                    maxSizeMB={50}
                                    label="Upload Image"
                                    size="medium"
                                    enableCrop={true}
                                    aspectRatio={16 / 9}
                                    showCropControls={true}
                                />
                            ) : (
                                <div className={styles.urlPreviewBox}>
                                    {resolvedPreviewUrl && !urlPreviewError ? (
                                        <img
                                            src={resolvedPreviewUrl}
                                            alt="Image URL preview"
                                            className={styles.urlPreviewImage}
                                            onError={() => setUrlPreviewError(true)}
                                        />
                                    ) : (
                                        <div className={styles.urlPreviewPlaceholder}>
                                            <FiLink />
                                            <span>
                                                {urlPreviewError
                                                    ? 'Preview unavailable — verify the URL opens an image directly'
                                                    : isBucketPathVariableRef(externalImageUrl) && !commonBucketPath
                                                    ? 'Common Bucket Path is not set in General Settings yet; preview will appear once configured'
                                                    : 'Paste http(s)://... or $bucket_path/travelhub/... to preview'}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className={styles.uploadRight}>
                            {uploadMode === 'url' && (
                                <SimpleInput
                                    name="image_url"
                                    label="Image URL or $bucket_path Reference"
                                    placeholder="https://... or $bucket_path/travelhub/spots/1.jpg"
                                    value={externalImageUrl}
                                    onChange={(e) => {
                                        setExternalImageUrl(e.target.value);
                                        setUrlPreviewError(false);
                                    }}
                                    size="md"
                                    disabled={isUploadSpotImage}
                                    description={
                                        commonBucketPath
                                            ? `Active $bucket_path: ${commonBucketPath} (max 255 chars)`
                                            : 'Supports http(s):// URL or $bucket_path/... configured in General Settings (max 255 chars)'
                                    }
                                />
                            )}

                            <SimpleInput
                                name="image_caption"
                                label="Image Caption (Optional)"
                                placeholder="Describe this image..."
                                value={imageCaption}
                                onChange={(e) => setImageCaption(e.target.value)}
                                size="md"
                                disabled={isUploadSpotImage}
                                description="Keep it short and descriptive"
                            />

                            <div className={styles.uploadActions}>
                                <Button
                                    variant="primary"
                                    size="md"
                                    onClick={handleUploadImage}
                                    isLoading={isUploadSpotImage}
                                    loadingText={uploadMode === 'url' ? 'Saving URL...' : 'Uploading...'}
                                    disabled={
                                        isUploadSpotImage ||
                                        (uploadMode === 'file' ? !newImage : !urlValidation.valid)
                                    }
                                    icon={uploadMode === 'url' ? <FiLink /> : <FiUpload />}
                                >
                                    {uploadMode === 'url' ? 'Add Image URL' : 'Upload Image'}
                                </Button>
                                {uploadMode === 'file' && newImage && (
                                    <div className={styles.fileInfo}>
                                        Selected: {newImage.name}, Size: {(newImage.size / 1024 / 1024).toFixed(2)} MB
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </FormSection>

                {/* Gallery Section */}
                <FormSection
                    icon={FiImage}
                    title={`Image Gallery (${images.length})`}
                    subtitle="Use menu options to reorder images"
                >
                    {imagesLoading ? (
                        <div className={styles.loadingState}>
                            <div className={styles.loadingSpinner}></div>
                            <span>Loading images...</span>
                        </div>
                    ) : images.length === 0 ? (
                        <div className={styles.emptyState}>
                            <div className={styles.emptyIllustration}>
                                📸
                            </div>
                            <div className={styles.emptyContent}>
                                <h3 className={styles.emptyTitle}>No Images Added</h3>
                                <p className={styles.emptyDescription}>
                                    Upload images to showcase this travel spot.
                                    The first image uploaded becomes the primary display image.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className={styles.imagesGrid}>
                            {images.map((image, index) => (
                                <SquareImageItem
                                    key={image.spotimage_id}
                                    image={image}
                                    index={index}
                                    totalItems={images.length}
                                    isPrimary={image.is_primary}
                                    isMenuOpen={openMenuId === image.spotimage_id}
                                    onMenuToggle={() => setOpenMenuId(openMenuId === image.spotimage_id ? null : image.spotimage_id)}
                                    onSetPrimary={() => handleSetPrimary(image.spotimage_id)}
                                    onEdit={() => handleStartEdit(image)}
                                    onDelete={() => handleDeleteImage(image.spotimage_id)}
                                    onMoveUp={() => handleMoveUp(index)}
                                    onMoveDown={() => handleMoveDown(index)}
                                />
                            ))}
                        </div>
                    )}
                </FormSection>

                {/* Edit Modal */}
                <EditImageModal
                    image={editingImage}
                    commonBucketPath={commonBucketPath}
                    isSaving={isReplaceSpotImage}
                    onSave={handleSaveEdit}
                    onCancel={handleCancelEdit}
                />

                {/* Form Actions */}
                <StepActions
                    onBack={onBack}
                    onNext={handleFormSubmit}
                    isSubmitting={false}
                    isValid={true}
                    backText="Back to Details"
                    nextText="Save & Continue"
                    showBack={true}
                    showCancel={false}
                    showNext={true}
                    align="between"
                />
            </div>
        </div>
    );
};

export default Step4ImageManagement;