import { JwtService } from "@nestjs/jwt";
import { UsersService } from "../users/users.service";
import type { User } from "@prisma/client";
export declare class AuthService {
    private readonly users;
    private readonly jwt;
    constructor(users: UsersService, jwt: JwtService);
    login(user: User): {
        accessToken: string;
        user: {
            id: string;
            name: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            plan: import(".prisma/client").$Enums.Plan;
        };
    };
    register(name: string, email: string, password: string): Promise<{
        accessToken: string;
        user: {
            id: string;
            name: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            plan: import(".prisma/client").$Enums.Plan;
        };
    }>;
    me(userId: string): Promise<{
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
    } | null>;
}
