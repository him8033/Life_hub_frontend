# Frontend Storage Hub Module

**Routes:**
- `/dashboard/storage/instances` (`src/app/(root)/dashboard/storage/instances/page.jsx`)
- `/dashboard/storage/assets` (`src/app/(root)/dashboard/storage/assets/page.jsx`)
- `/dashboard/storage/security` (`src/app/(root)/dashboard/storage/security/page.jsx`)

---

## Architecture & Shared Component Usage

1. **RTK Query Service (`src/services/api/dashboard/storage/storageApi.js`)**:
   - Registered in `src/redux/store.js` (`storageApi`).
   - Uses `baseQueryWithReauth` for automatic JWT silent re-auth and session revocation checks.
   - Includes `downloadStorageInstanceBackup()` and `downloadStorageAssetFile()` using authenticated `fetch` + `tokenService.get()` for binary ZIP and file downloads.
2. **Validation (`src/lib/validations/dashboard/storage/storageValidation.js`)**:
   - Zod schemas (`createStorageInstanceSchema`, `editStorageInstanceSchema`, `migrateStorageInstanceSchema`, `globalStorageConfigSchema`, `createStorageModeSchema`).
3. **Reusable UI & CSS**:
   - Predefined forms: `FormInput`, `FormSelect`, `FormMultiSelect`, `FormTextarea`, `FormCheckbox` inside `GlobalModal` (`useModal()`) and `FormProvider`.
   - Common listing layout & tables: `TableLayout`, `TableStyles.module.css`, `CommonListing.module.css`, `Dashboard.module.css`, and `StorageHub.module.css` (referencing `globals.css` CSS tokens exclusively).
   - Shared feedback & formatting: `Button`, `Loader`, `ErrorState`, `useConfirm()`, `useSnackbar()`, `extractErrorMessage()`, `formatDateTime()`, and `formatBytes()` / `parseCommaSeparatedList()` (`src/utils/storage.utils.js`).
4. **Dynamic Provider Credentials Form & Built-In Setup Guides**:
   - Selecting any `StorageProvider` inside the Create/Edit Instance modal dynamically renders the exact `credential_fields` configured on that database provider (`endpoint_url`, `bucket_name`, `access_key`, `secret_key`, `cloud_name`, `api_secret`, `service_role_key`, `access_token`, `service_account_json`, etc.).
   - `ProviderSetupGuidePanel.jsx` renders the provider's start-to-end `setup_guide` steps (from `storage_provider.setup_guide` in PostgreSQL) both inline inside the Connect/Edit Instance modal and via the **Setup Guide** button on `/dashboard/storage/security`.
5. **Delete Impact Guard**:
   - Before deleting an instance, fetches `/storage/instances/<id>/impact/` and warns the admin with exact affected file count and entity breakdown (`travel_spot`, `user_profile`, etc.), encouraging migration or switching to `Read Only` mode prior to forced deletion.
