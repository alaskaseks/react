import axios from "axios";
import api from "./dummyjson.js";

export type User = {
    id: number;
    firstName: string;
    lastName: string;
    age: number;
    username: string;
}

export type UserFormData = Omit<User, "id">;

export type DeletedUser = User & {
    isDeleted: boolean;
    deletedOn: string;
}

export const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        return error.response?.data?.message ?? error.message;
    }
    return "Something went wrong";
}

export class UserService{
    static getUsers = async(signal:AbortSignal):Promise<User[]>=>{
        const response = await api.get('/users', {signal});
        return response.data?.users;
    }
    static getUserById = async(id:number, signal:AbortSignal):Promise<User>=>{
        const response = await api.get(`/users/${id}`, {signal});
        return response.data;
    }
    static addUser = async(data:UserFormData):Promise<User>=>{
        const response = await api.post('/users/add', data);
        return response.data;
    }
    static updateUser = async(id:number, data:Partial<UserFormData>):Promise<User>=>{
        const response = await api.put(`/users/${id}`, data);
        return response.data;
    }
    static deleteUser = async(id:number):Promise<DeletedUser>=>{
        const response = await api.delete(`/users/${id}`);
        return response.data;
    }
}
