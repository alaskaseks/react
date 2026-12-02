import axios from "axios";

const api = axios.create({
    baseURL: "https://dummyjson.com/",
    timeout: 10000,
    headers: {
        "Content-Type": "application/json"
    }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));

export interface LoginData{
    username: string;
    password: string;
}

export interface LoginResponse{
    id: number;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    accessToken: string;
    refreshToken: string;
}

export interface ProductData{
    title: string;
    price: number;
    category: string;
    description: string;
}

export interface Product extends ProductData{
    id: number;
}

export interface UserProfile{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
}

export interface User extends UserProfile{
    id: number;
    username: string;
}

export const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        return error.response?.data?.message ?? error.message;
    }
    return "Something went wrong";
}

export class DummyApi{
    static login = async (data: LoginData): Promise<LoginResponse> => {
        const response = await api.post<LoginResponse>("auth/login", data);
        return response.data;
    }

    static addProduct = async (data: ProductData): Promise<Product> => {
        const response = await api.post<Product>("products/add", data);
        return response.data;
    }

    static getUser = async (id: number): Promise<User> => {
        const response = await api.get<User>(`users/${id}`);
        return response.data;
    }

    static updateUser = async (id: number, changes: Partial<UserProfile>): Promise<User> => {
        const response = await api.put<User>(`users/${id}`, changes);
        return response.data;
    }
}
