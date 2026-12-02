import type React from "react"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { DummyApi, getErrorMessage } from "./api.js";
import type { LoginData, Product } from "./api.js";
import { productCategories, productSchema, userProfileSchema } from "./schemas.js";
import type { ProductForm, UserProfileForm } from "./schemas.js";

const USER_ID = 1;

const buttonClass = "bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed";
const inputClass = "border-2 border-black px-2 py-1 w-full";

interface SectionProps{
    title: string;
    children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ title, children }) => {
    return(
        <section className="mb-10">
            <h2 className="text-xl font-bold mb-2">{title}</h2>
            {children}
        </section>
    )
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

const LoginForm: React.FC = () => {
    const [token, setToken] = useState<string>("");
    const [error, setError] = useState<string>("");

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginData>();

    const onSubmit: SubmitHandler<LoginData> = async (data) => {
        setToken("");
        setError("");

        try {
            const user = await DummyApi.login(data);
            localStorage.setItem("token", user.accessToken);
            setToken(user.accessToken);
        } catch (e) {
            setError(getErrorMessage(e));
        }
    }

    return(
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3 max-w-sm">
            <Field label="Username" htmlFor="login-username" error={errors.username?.message}>
                <input id="login-username" className={inputClass} {...register("username", { required: "Username is required" })} />
            </Field>

            <Field label="Password" htmlFor="login-password" error={errors.password?.message}>
                <input id="login-password" type="password" className={inputClass} {...register("password", { required: "Password is required" })} />
            </Field>

            <button type="submit" disabled={isSubmitting} className={buttonClass}>
                {isSubmitting ? "Logging in..." : "Login"}
            </button>

            {token && <p className="text-green-700 break-all">Token: {token.slice(0, 40)}...</p>}
            {error && <p className="text-red-900">{error}</p>}
            <p className="text-gray-600 text-sm">Test account: emilys / emilyspass</p>
        </form>
    )
}

const AddProductForm: React.FC = () => {
    const [created, setCreated] = useState<Product | null>(null);
    const [error, setError] = useState<string>("");

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProductForm>({
        resolver: zodResolver(productSchema),
        defaultValues: { title: "", category: "", description: "" }
    });

    const onSubmit: SubmitHandler<ProductForm> = async (data) => {
        setCreated(null);
        setError("");

        try {
            const product = await DummyApi.addProduct(data);
            setCreated(product);
            reset();
        } catch (e) {
            setError(getErrorMessage(e));
        }
    }

    return(
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3 max-w-sm">
            <Field label="Title" htmlFor="product-title" error={errors.title?.message}>
                <input id="product-title" className={inputClass} {...register("title")} />
            </Field>

            <Field label="Price" htmlFor="product-price" error={errors.price?.message}>
                <input id="product-price" type="number" step="0.01" className={inputClass} {...register("price", { valueAsNumber: true })} />
            </Field>

            <Field label="Category" htmlFor="product-category" error={errors.category?.message}>
                <select id="product-category" className={inputClass} {...register("category")}>
                    <option value="">Select category</option>
                    {productCategories.map(category => <option key={category} value={category}>{category}</option>)}
                </select>
            </Field>

            <Field label="Description" htmlFor="product-description" error={errors.description?.message}>
                <textarea id="product-description" rows={3} className={inputClass} {...register("description")} />
            </Field>

            <button type="submit" disabled={isSubmitting} className={buttonClass}>
                {isSubmitting ? "Adding..." : "Add product"}
            </button>

            {created && <p className="text-green-700">Product added: {created.title} (id: {created.id})</p>}
            {error && <p className="text-red-900">{error}</p>}
        </form>
    )
}

const ProfileForm: React.FC = () => {
    const [loading, setLoading] = useState<boolean>(true);
    const [loadError, setLoadError] = useState<string>("");
    const [saveError, setSaveError] = useState<string>("");
    const [saved, setSaved] = useState<boolean>(false);

    const { register, handleSubmit, reset, formState: { errors, isDirty, isValid, dirtyFields, isSubmitting } } = useForm<UserProfileForm>({
        resolver: zodResolver(userProfileSchema),
        mode: "onChange",
        defaultValues: { firstName: "", lastName: "", email: "", phone: "" }
    });

    useEffect(() => {
        let ignore = false;

        DummyApi.getUser(USER_ID)
            .then((user) => {
                if (ignore) return;
                reset({ firstName: user.firstName, lastName: user.lastName, email: user.email, phone: user.phone });
                setLoading(false);
            })
            .catch((e) => {
                if (ignore) return;
                setLoadError(getErrorMessage(e));
                setLoading(false);
            });

        return () => {
            ignore = true;
        }
    }, [reset])

    const onSubmit: SubmitHandler<UserProfileForm> = async (data) => {
        setSaved(false);
        setSaveError("");

        const changes: Partial<UserProfileForm> = {};
        (Object.keys(dirtyFields) as (keyof UserProfileForm)[]).forEach((key) => {
            changes[key] = data[key];
        });

        try {
            await DummyApi.updateUser(USER_ID, changes);
            reset(data);
            setSaved(true);
        } catch (e) {
            setSaveError(getErrorMessage(e));
        }
    }

    if (loading) return <p>Loading profile...</p>;
    if (loadError) return <p className="text-red-900">{loadError}</p>;

    return(
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3 max-w-sm">
            <Field label="First name" htmlFor="profile-firstName" error={errors.firstName?.message}>
                <input id="profile-firstName" className={inputClass} {...register("firstName")} />
            </Field>

            <Field label="Last name" htmlFor="profile-lastName" error={errors.lastName?.message}>
                <input id="profile-lastName" className={inputClass} {...register("lastName")} />
            </Field>

            <Field label="Email" htmlFor="profile-email" error={errors.email?.message}>
                <input id="profile-email" type="email" className={inputClass} {...register("email")} />
            </Field>

            <Field label="Phone" htmlFor="profile-phone" error={errors.phone?.message}>
                <input id="profile-phone" className={inputClass} {...register("phone")} />
            </Field>

            <button type="submit" disabled={!isDirty || !isValid || isSubmitting} className={buttonClass}>
                {isSubmitting ? "Saving..." : "Save"}
            </button>

            {saved && !isDirty && <p className="text-green-700">Profile updated</p>}
            {saveError && <p className="text-red-900">{saveError}</p>}
        </form>
    )
}

const DummyFormsPage: React.FC = () => {
    return(
        <div className="max-w-xl mx-auto p-4">
            <Section title="1. Login (DummyJSON)"><LoginForm /></Section>
            <Section title="2. Add product"><AddProductForm /></Section>
            <Section title="3. Edit profile"><ProfileForm /></Section>
        </div>
    )
}

export default DummyFormsPage
