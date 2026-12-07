import { useState } from "react";
import type React from "react";

type FormErrors = Record<string, string>;

function useForm<T extends Record<string, string>>(initialValues: T, validate: (values: T) => FormErrors){
    const [values, setValues] = useState<T>(initialValues);
    const [errors, setErrors] = useState<FormErrors>({});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const nextValues = { ...values, [name]: value };

        setValues(nextValues);

        const fieldError = validate(nextValues)[name];
        setErrors(prev => {
            const next = { ...prev };
            if (fieldError) {
                next[name] = fieldError;
            } else {
                delete next[name];
            }
            return next;
        });
    }

    const handleSubmit = (onSubmit: (values: T) => void) => {
        return (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();

            const newErrors = validate(values);
            setErrors(newErrors);

            if (Object.keys(newErrors).length === 0) {
                onSubmit(values);
            }
        }
    }

    const reset = () => {
        setValues(initialValues);
        setErrors({});
    }

    return { values, errors, handleChange, handleSubmit, reset };
}

export default useForm;
