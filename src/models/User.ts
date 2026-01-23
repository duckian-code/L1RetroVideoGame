export interface User {
    id?: number; // ID optional, as the database will generate it instead of being provided
    name: string;
    email: string;
    password?: string; // Password is optional so that User objects can be returned without a password
    address: string;
    links?: { rel: string; href: string; }[];
}