import { Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import { UsersService } from "../users/users.service";
interface JwtPayload {
    sub: string;
    email: string;
}
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly users;
    constructor(cfg: ConfigService, users: UsersService);
    validate(payload: JwtPayload): Promise<{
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
