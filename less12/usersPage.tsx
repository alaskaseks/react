import type React from "react"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom";
import axios from "axios";
import { UserService, getErrorMessage } from "./userService.js";
import type { User } from "./userService.js";

const linkButtonClass = "bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded";

interface UserListCardProps{
    user: User;
    deleting: boolean;
    onDelete: (id: number) => void;
}

const UserListCard: React.FC<UserListCardProps> = ({ user, deleting, onDelete }) => {
    return(
        <div className="border-2 border-black rounded p-4 flex flex-col gap-2">
            <h2 className="font-bold text-xl">{user.firstName} {user.lastName}</h2>
            <p>@{user.username}</p>
            <p>Age: {user.age}</p>
            <div className="flex gap-2 mt-2">
                <Link to={`/users/${user.id}`} className={linkButtonClass}>View</Link>
                <Link to={`/users/${user.id}/edit`} className={linkButtonClass}>Edit</Link>
                <button
                    onClick={() => onDelete(user.id)}
                    disabled={deleting}
                    className="bg-red-800 hover:bg-red-900 text-white font-bold py-2 px-4 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {deleting ? "Deleting..." : "Delete"}
                </button>
            </div>
        </div>
    )
}

const UsersPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [deletingId, setDeletingId] = useState<number | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        const loadUsers = async () => {
            try {
                setUsers(await UserService.getUsers(controller.signal));
            } catch (e) {
                if (axios.isCancel(e)) return;
                setError(getErrorMessage(e));
            }
            setLoading(false);
        }

        loadUsers();

        return () => {
            controller.abort();
        }
    }, [])

    const handleDelete = async (id: number) => {
        setDeletingId(id);
        setError("");

        try {
            await UserService.deleteUser(id);
            setUsers(prev => prev.filter(user => user.id !== id));
        } catch (e) {
            setError(getErrorMessage(e));
        }

        setDeletingId(null);
    }

    if (loading) return <p>Loading users...</p>;

    return(
        <div>
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl font-bold">Users</h1>
                <Link to="/users/new" className={linkButtonClass}>Add user</Link>
            </div>

            {error && <p className="text-red-900 mb-4">{error}</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map(user => (
                    <UserListCard key={user.id} user={user} deleting={deletingId === user.id} onDelete={handleDelete} />
                ))}
            </div>
        </div>
    )
}

export default UsersPage
