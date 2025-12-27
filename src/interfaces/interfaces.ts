export interface UserRegister{
    id?: string;
    name: string;
    email: string;
    password: string;
}

export interface UserLogin{
    email: string;
    password: string;
}

export interface Res {
    success: boolean;
    message: string;
    data?: any;
}
