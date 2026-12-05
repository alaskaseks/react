import type React from "react"
import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { UserService, getErrorMessage } from "./userService.js";
import type { User } from "./userService.js";
import { userSchema } from "./schem.js";
import type { UserForm } from "./schem.js";

const buttonClass = "bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed";
const inputClass = "border-2 border-black px-2 py-1 w-full";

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

interface UserFormProps{
    id: number | null;
}

const UserFormBlock: React.FC<UserFormProps> = ({ id }) => {
    const isEdit = id !== null;

    const [loading, setLoading] = useState<boolean>(isEdit);
    const [loadError, setLoadError] = useState<string>("");
    const [submitError, setSubmitError] = useState<string>("");
    const [result, setResult] = useState<User | null>(null);

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UserForm>({
        resolver: zodResolver(userSchema),
        defaultValues: { firstName: "", lastName: "", username: "" }
    });

    useEffect(() => {
        if (id === null) return;

        const controller = new AbortController();

        const loadUser = async () => {
            try {
                const user = await UserService.getUserById(id, controller.signal);
                reset({ firstName: user.firstName, lastName: user.lastName, age: user.age, username: user.username });
            } catch (e) {
                if (axios.isCancel(e)) return;
                setLoadError(getErrorMessage(e));
            }
            setLoading(false);
        }

        loadUser();

        return () => {
            controller.abort();
        }
    }, [id, reset])

    const onSubmit: SubmitHandler<UserForm> = async (data) => {
        setSubmitError("");
        setResult(null);

        try {
            if (id === null) {
                setResult(await UserService.addUser(data));
                reset();
            } else {
                setResult(await UserService.updateUser(id, data));
            }
        } catch (e) {
            setSubmitError(getErrorMessage(e));
        }
    }

    if (loading) return <p>Loading user...</p>;

    if (loadError) {
        return(
            <div className="flex flex-col items-start gap-4">
                <p className="text-red-900">{loadError}</p>
                <Link to="/users" className={buttonClass}>Back to list</Link>
            </div>
        )
    }

    return(
        <div className="max-w-md">
            <h1 className="text-3xl font-bold mb-4">{isEdit ? `Edit user #${id}` : "Create user"}</h1>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3">
                <Field label="First name" htmlFor="firstName" error={errors.firstName?.message}>
                    <input id="firstName" className={inputClass} {...register("firstName")} />
                </Field>

                <Field label="Last name" htmlFor="lastName" error={errors.lastName?.message}>
                    <input id="lastName" className={inputClass} {...register("lastName")} />
                </Field>

                <Field label="Age" htmlFor="age" error={errors.age?.message}>
                    <input id="age" type="number" className={inputClass} {...register("age", { valueAsNumber: true })} />
                </Field>

                <Field label="Username" htmlFor="username" error={errors.username?.message}>
                    <input id="username" className={inputClass} {...register("username")} />
                </Field>

                <div className="flex gap-2">
                    <button type="submit" disabled={isSubmitting} className={buttonClass}>
                        {isSubmitting ? "Saving..." : isEdit ? "Update" : "Create"}
                    </button>
                    <Link to="/users" className={buttonClass}>Back to list</Link>
                </div>
            </form>

            {submitError && <p className="text-red-900 mt-4">{submitError}</p>}

            {result && (
                <div className="mt-4">
                    <p className="text-green-700 mb-2">{isEdit ? "User updated" : "User created"}. Server response:</p>
                    <pre className="bg-gray-100 text-black p-3 rounded text-sm overflow-auto">
                        {JSON.stringify(result, null, 2)}
                    </pre>
                </div>
            )}
        </div>
    )
}

const UserFormPage: React.FC = () => {
    const { id } = useParams();

    return <UserFormBlock key={id ?? "new"} id={id === undefined ? null : Number(id)} />
}

export default UserFormPage
