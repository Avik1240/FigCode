import { Injectable } from "@nestjs/common";
import { JwtService }  from "@nestjs/jwt";
import { UsersService } from "../users/users.service";
import type { User }   from "@prisma/client";

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt:   JwtService,
  ) {}

  login(user: User) {
    const payload = { sub: user.id, email: user.email };
    return {
      accessToken: this.jwt.sign(payload),
      user: {
        id:    user.id,
        name:  user.name,
        email: user.email,
        role:  user.role,
        plan:  user.plan,
      },
    };
  }

  async register(name: string, email: string, password: string) {
    const user = await this.users.create({ name, email, password });
    return this.login(user);
  }

  async me(userId: string) {
    return this.users.findById(userId);
  }
}
