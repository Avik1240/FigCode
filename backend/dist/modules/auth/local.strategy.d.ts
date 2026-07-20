import { Strategy } from "passport-local";
import { UsersService } from "../users/users.service";
declare const LocalStrategy_base: new (...args: any[]) => Strategy;
export declare class LocalStrategy extends LocalStrategy_base {
    private readonly users;
    constructor(users: UsersService);
    validate(email: string, password: string): Promise<{
        id: string;
        email: string;
        name: string;
        passwordHash: string;
        avatarUrl: string | null;
        role: import(".prisma/client").$Enums.UserRole;
        plan: import(".prisma/client").$Enums.Plan;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
export {};
