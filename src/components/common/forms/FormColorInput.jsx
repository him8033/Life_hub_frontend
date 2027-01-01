"use client";

import { useFormContext } from "react-hook-form";
import {
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { normalizeHexColor } from "@/lib/siteTheme";
import formStyles from "@/styles/common/forms/FormInput.module.css";
import styles from "@/styles/common/forms/FormColorInput.module.css";

/**
 * Shared React Hook Form color input combining a native color swatch
 * and an editable hex text field, styled strictly with globals.css tokens.
 */
export default function FormColorInput({
    name,
    label,
    placeholder = "#667eea",
    fallbackColor = "#667eea",
    required = false,
    description,
    disabled = false,
    className = "",
}) {
    const {
        control,
        formState: { errors },
    } = useFormContext();
    const error = errors[name];

    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => {
                const pickerValue = normalizeHexColor(
                    field.value || "",
                    normalizeHexColor(fallbackColor, "#667eea")
                );

                return (
                    <FormItem className={`${formStyles.formItem} ${className}`}>
                        {label && (
                            <FormLabel className={`${formStyles.formLabel} ${formStyles.labelSm}`}>
                                {label}
                                {required && <span className={formStyles.required}>*</span>}
                            </FormLabel>
                        )}
                        <div className={styles.controlRow}>
                            <label className={styles.swatchWrap} title={`Pick ${label || name}`}>
                                <input
                                    type="color"
                                    value={pickerValue}
                                    disabled={disabled}
                                    onChange={(e) => field.onChange(e.target.value.toLowerCase())}
                                    className={styles.swatchInput}
                                    aria-label={`${label || name} color picker`}
                                />
                            </label>
                            <FormControl>
                                <Input
                                    type="text"
                                    placeholder={placeholder}
                                    disabled={disabled}
                                    maxLength={7}
                                    className={`${formStyles.input} ${formStyles.inputSm} ${styles.hexInput} ${
                                        error ? formStyles.inputError : ""
                                    }`}
                                    {...field}
                                    value={field.value || ""}
                                    onChange={(e) => field.onChange(e.target.value)}
                                />
                            </FormControl>
                        </div>
                        {description && (
                            <FormDescription className={`${formStyles.description} ${formStyles.descriptionSm}`}>
                                {description}
                            </FormDescription>
                        )}
                        <FormMessage className={`${formStyles.errorMessage} ${formStyles.errorSm}`} />
                    </FormItem>
                );
            }}
        />
    );
}
