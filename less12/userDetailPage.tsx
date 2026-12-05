import type React from "react"
import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { UserService, getErrorMessage } from "./userService.js";
import type { User } from "./userService.js";

const linkButtonClass = "bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded";

const UserDetailsPage: React.FC = () => {
    const { id } = useParams();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");

    useEffect(() => {
        const controller = new AbortController();

        const loadUser = async () => {
            setLoading(true);
            setError("");

            try {
                setUser(await UserService.getUserById(Number(id), controller.signal));
            } catch (e) {
                if (axios.isCancel(e)) return;
                setError(getErrorMessage(e));
            }
            setLoading(false);
        }

        loadUser();

        return () => {
            controller.abort();
        }
    }, [id])

    if (loading) return <p>Loading user...</p>;

    if (error || !user) {
        return(
            <div className="flex flex-col items-start gap-4">
                <p className="text-red-900">{error}</p>
                <Link to="/users" className={linkButtonClass}>Back to list</Link>
            </div>
        )
    }

    return(
        <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold mb-2">{user.firstName} {user.lastName}</h1>
            <p className="text-2xl">Id: {user.id}</p>
            <p className="text-2xl">Username: {user.username}</p>
            <p className="text-2xl">Age: {user.age}</p>
            <div className="flex gap-2 mt-4">
                <Link to="/users" className={linkButtonClass}>Back to list</Link>
                <Link to={`/users/${user.id}/edit`} className={linkButtonClass}>Edit</Link>
            </div>
        </div>
    )
}

export default UserDetailsPage
