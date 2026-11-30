import type React from "react"
import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { accountTypes, editProfileSchema, frequencies, roles } from "./editProfileSchema.js";
import type { EditProfileForm } from "./editProfileSchema.js";

const accountTypeLabels: Record<(typeof accountTypes)[number], string> = {
    personal: "Personal",
    business: "Business"
};

const roleLabels: Record<(typeof roles)[number], string> = {
    developer: "Developer",
    designer: "Designer",
    manager: "Manager",
    other: "Other"
};

const frequencyLabels: Record<(typeof frequencies)[number], string> = {
    daily: "Daily",
    weekly: "Weekly"
};

const defaultValues: EditProfileForm = {
    fullName: "",
    email: "",
    birthDate: "",
    accountType: "personal",
    companyName: "",
    role: "developer",
    otherRole: "",
    newsletter: false,
    frequency: "daily"
};

const inputClass = (hasError: boolean) => {
    return `border-2 px-2 py-1 w-full ${hasError ? "border-red-900" : "border-black"}`;
}

const getPreview = (values: EditProfileForm) => {
    return {
        fullName: values.fullName,
        email: values.email,
        birthDate: values.birthDate,
        accountType: values.accountType,
        ...(values.accountType === "business" ? { companyName: values.companyName } : {}),
        role: values.role,
        ...(values.role === "other" ? { otherRole: values.otherRole } : {}),
        newsletter: values.newsletter,
        ...(values.newsletter ? { frequency: values.frequency } : {})
    };
}

interface FieldProps{
    label: string;
    htmlFor: string;
    error?: string | undefined;
    children: React.ReactNode;
}

const Field: React.FC<FieldProps> = ({ label, htmlFor, error, children }) => {
    return(
        <div className="flex flex-col gap-1">
            <label htmlFor={htmlFor} className="font-semibold">{label}</label>
            {children}
            {error && <p className="text-red-900 text-sm">{error}</p>}
        </div>
    )
}

const ProfileForm: React.FC = () => {
    const {
        register, handleSubmit, watch, reset,
        formState: { errors, isValid, isSubmitSuccessful }
    } = useForm<EditProfileForm>({
        resolver: zodResolver(editProfileSchema),
        mode: "onChange",
        defaultValues
    });

    const values = watch();
    const today = new Date().toISOString().slice(0, 10);

    const onSubmit: SubmitHandler<EditProfileForm> = (data) => console.log("Saved profile: ", getPreview(data));

    return(
        <div className="max-w-4xl mx-auto p-4 flex flex-col md:flex-row gap-6">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4 md:w-1/2">
                <h2 className="text-xl font-bold">Edit profile</h2>

                <Field label="Full name" htmlFor="fullName" error={errors.fullName?.message}>
                    <input id="fullName" className={inputClass(!!errors.fullName)} {...register("fullName")} />
                </Field>

                <Field label="Email" htmlFor="email" error={errors.email?.message}>
                    <input id="email" type="email" className={inputClass(!!errors.email)} {...register("email")} />
                </Field>

                <Field label="Birth date" htmlFor="birthDate" error={errors.birthDate?.message}>
                    <input id="birthDate" type="date" max={today} className={inputClass(!!errors.birthDate)} {...register("birthDate")} />
                </Field>

                <fieldset className="flex flex-col gap-1">
                    <legend className="font-semibold">Account type</legend>
                    <div className="flex gap-4">
                        {accountTypes.map(type => (
                            <label key={type} className="flex items-center gap-1">
                                <input type="radio" value={type} {...register("accountType", { deps: ["companyName"] })} />
                                {accountTypeLabels[type]}
                            </label>
                        ))}
                    </div>
                </fieldset>

                {values.accountType === "business" && (
                    <Field label="Company name" htmlFor="companyName" error={errors.companyName?.message}>
                        <input id="companyName" className={inputClass(!!errors.companyName)} {...register("companyName")} />
                    </Field>
                )}

                <Field label="Role" htmlFor="role">
                    <select id="role" className={inputClass(false)} {...register("role", { deps: ["otherRole"] })}>
                        {roles.map(role => <option key={role} value={role}>{roleLabels[role]}</option>)}
                    </select>
                </Field>

                {values.role === "other" && (
                    <Field label="Specify role" htmlFor="otherRole" error={errors.otherRole?.message}>
                        <input id="otherRole" className={inputClass(!!errors.otherRole)} {...register("otherRole")} />
                    </Field>
                )}

                <label className="flex items-center gap-2">
                    <input type="checkbox" {...register("newsletter")} />
                    Subscribe to newsletter
                </label>

                {values.newsletter && (
                    <fieldset className="flex flex-col gap-1">
                        <legend className="font-semibold">Newsletter frequency</legend>
                        <div className="flex gap-4">
                            {frequencies.map(frequency => (
                                <label key={frequency} className="flex items-center gap-1">
                                    <input type="radio" value={frequency} {...register("frequency")} />
                                    {frequencyLabels[frequency]}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                )}

                <div className="flex gap-2">
                    <button
                        type="submit"
                        disabled={!isValid}
                        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Save
                    </button>
                    <button
                        type="button"
                        onClick={() => reset()}
                        className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
                    >
                        Reset
                    </button>
                </div>

                {isSubmitSuccessful && <p className="text-green-700">Profile saved</p>}
            </form>

            <div className="md:w-1/2">
                <h2 className="text-xl font-bold mb-2">Live Preview</h2>
                <pre className="bg-gray-100 text-black p-4 rounded text-sm overflow-auto">
                    {JSON.stringify(getPreview(values), null, 2)}
                </pre>
            </div>
        </div>
    )
}

export default ProfileForm
