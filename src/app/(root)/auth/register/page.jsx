"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiUser, FiMail, FiLock, FiArrowRight } from "react-icons/fi";

// Auth Components
import AuthLayout from "@/components/auth/AuthLayout";
import AuthForm from "@/components/auth/AuthForm";
import AuthInput from "@/components/auth/AuthInput";
import AuthCheckbox from "@/components/auth/AuthCheckbox";
import AuthButton from "@/components/auth/AuthButton";
import AuthDivider from "@/components/auth/AuthDivider";
import AuthLinks from "@/components/auth/AuthLinks";
import { ROUTES } from "@/routes/routes.constants";
import { registerSchema } from "@/lib/validations/auth/zodSchema";
import { useRegisterUserMutation } from "@/services/api/authApi";
import { useSnackbar } from "@/context/SnackbarContext";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import styles from "@/styles/auth/Shared.module.css";

const RegisterPage = () => {
    const router = useRouter();
    const { showSnackbar } = useSnackbar();
    const { site } = useSiteSettings();
    const siteName = site?.name || "LifeHub";
    const allowRegistrations = site?.allow_new_registrations !== false;
    const supportEmail = site?.support_email || site?.contact_email || "";
    const [registerUser, { isLoading }] = useRegisterUserMutation();

    const methods = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            first_name: "",
            last_name: "",
            email: "",
            password: "",
            password2: "",
            tc: false,
        },
        mode: "onChange",
        reValidateMode: "onChange",
    }); //TODO: handle zod errors in form

    const handleRegisterSubmit = async (data) => {
        console.log(data)
        const res = await registerUser(data);

        if (res.error) {
            const backendErrors = res.error.data?.errors;

            if (backendErrors?.field_errors) {
                Object.entries(backendErrors.field_errors).forEach(
                    ([field, messages]) => {
                        methods.setError(field, {
                            type: "server",
                            message: messages[0],
                        });
                    }
                );
            }

            if (backendErrors?.non_field_errors?.length) {
                showSnackbar(backendErrors.non_field_errors[0], "error", 5000);
            }

            return;
        }

        if (res.data) {
            showSnackbar("Registration successful! Please verify your email with the OTP sent.", "success", 5000);
            methods.reset();
            // Redirect to OTP verification page with email
            router.push(`${ROUTES.AUTH.VERIFY_OTP}?email=${encodeURIComponent(data.email)}&purpose=email_verification`);
        }
    };

    const authLinks = [
        {
            prefix: "Already have an account?",
            text: "Sign in",
            href: ROUTES.AUTH.LOGIN,
            showIcon: true,
        },
    ];

    if (!allowRegistrations) {
        return (
            <AuthLayout
                title="Registrations Closed"
                subtitle={`New account signups for ${siteName} are currently paused`}
            >
                <div className={styles.infoBox} style={{ textAlign: "center" }}>
                    <p className={styles.infoText}>
                        New user registrations are temporarily disabled by the administrator.
                        {supportEmail ? (
                            <>
                                {" "}
                                Please contact{" "}
                                <a
                                    href={`mailto:${supportEmail}`}
                                    style={{ color: "var(--primary)", fontWeight: 600 }}
                                >
                                    {supportEmail}
                                </a>{" "}
                                if you need access.
                            </>
                        ) : null}
                    </p>
                </div>
                <AuthDivider />
                <AuthLinks links={authLinks} />
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            title="Create Account"
            subtitle={`Join ${siteName} to start your journey`}
        >
            <AuthForm methods={methods} onSubmit={handleRegisterSubmit}>
                <AuthInput
                    name="first_name"
                    label="First Name"
                    type="text"
                    placeholder="John"
                    icon={<FiUser />}
                    required
                    autoComplete="first_name"
                />
                <AuthInput
                    name="last_name"
                    label="Last Name"
                    type="text"
                    placeholder="Doe"
                    icon={<FiUser />}
                    required
                    autoComplete="last_name"
                />

                <AuthInput
                    name="email"
                    label="Email Address"
                    type="email"
                    placeholder="you@example.com"
                    icon={<FiMail />}
                    required
                    autoComplete="email"
                />

                <AuthInput
                    name="password"
                    label="Password"
                    type="password"
                    placeholder="Create a password"
                    icon={<FiLock />}
                    required
                    showPasswordToggle
                    autoComplete="new-password"
                />

                <AuthInput
                    name="password2"
                    label="Confirm Password"
                    type="password"
                    placeholder="Confirm your password"
                    icon={<FiLock />}
                    required
                    showPasswordToggle
                    autoComplete="new-password"
                />

                <div className={styles.formOptions}>
                    <AuthCheckbox
                        name="tc"
                        label="I agree to the Terms and Conditions"
                    />
                </div>

                <AuthButton
                    type="submit"
                    isLoading={isLoading}
                    loadingText="Creating Account..."
                    icon={<FiArrowRight />}
                    fullWidth
                >
                    Create Account
                </AuthButton>

                <AuthDivider />

                <AuthLinks links={authLinks} />
            </AuthForm>
        </AuthLayout>
    );
};

export default RegisterPage;