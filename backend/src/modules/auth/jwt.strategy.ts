import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy }                   from "@nestjs/passport";
import { ExtractJwt, Strategy }               from "passport-jwt";
import { ConfigService }                      from "@nestjs/config";
import { UsersService }                       from "../users/users.service";

interface JwtPayload {
  sub:   string;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    cfg:                        ConfigService,
    private readonly users:     UsersService,
  ) {
    super({
      jwtFromRequest:   ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:      cfg.get<string>("JWT_SECRET") ?? "change-me",
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.users.findById(payload.sub);
    if (!user) throw new UnauthorizedException();
    return user;
  }
}
