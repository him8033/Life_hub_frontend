/**
 * User Validation Schemas
 * Basic format validation only - business logic handled by backend
 */

import { z } from 'zod';

const nameValidation = (fieldName) =>
    z
        .string()
        .trim()
        .min(1, `${fieldName} is required`)
        .min(2, `${fieldName} must be at least 2 characters`)
        .max(50, `${fieldName} must be 50 characters or less`)
        .regex(/^[a-zA-Z\s]+$/, `${fieldName} can only contain letters and spaces`);

const phoneValidation = z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine(
        (val) => !val || /^[6-9]\d{9}$/.test(val),
        {
            message: 'Enter a valid 10-digit Indian mobile number (e.g. 9876543210)',
        }
    );

// Create User Schema (live format validation)
export const createUserSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, 'Email is required')
        .email('Invalid email address'),
    first_name: nameValidation('First name'),
    last_name: nameValidation('Last name'),
    phone_number: phoneValidation,
    password: z
        .string()
        .min(1, 'Password is required')
        .min(8, 'Password must be at least 8 characters'),
    confirm_password: z
        .string()
        .min(1, 'Confirm password is required'),
    roles: z.array(z.string()).optional(),
    send_email: z.boolean().optional(),
}).refine(
    (data) => data.password === data.confirm_password,
    {
        message: "Passwords do not match",
        path: ["confirm_password"],
    }
);

// Edit User Schema (live format validation)
export const editUserSchema = z.object({
    email: z
        .string()
        .trim()
        .email('Invalid email address')
        .optional()
        .or(z.literal('')),
    first_name: nameValidation('First name'),
    last_name: nameValidation('Last name'),
    phone_number: phoneValidation,
    roles: z.array(z.string()).optional(),
    new_password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .optional()
        .or(z.literal('')),
    confirm_password: z
        .string()
        .optional()
        .or(z.literal('')),
    send_email: z.boolean().optional(),
}).refine(
    (data) => {
        if (data.new_password || data.confirm_password) {
            return data.new_password === data.confirm_password;
        }
        return true;
    },
    {
        message: "Passwords do not match",
        path: ["confirm_password"],
    }
);

// Update Status Schema (basic format validation)
export const updateUserStatusSchema = z.object({
    status_slug: z.string().optional().or(z.literal('')),
    reason: z.string().max(500, 'Reason must be 500 characters or less').optional().or(z.literal('')),
    send_email: z.boolean().optional(),
});

// Delete User Schema (basic format validation)
export const deleteUserSchema = z.object({
    permanent: z.boolean().optional(),
    reason: z.string().max(500, 'Reason must be 500 characters or less').optional(),
    send_email: z.boolean().optional(),
});
