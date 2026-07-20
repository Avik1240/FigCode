import {
  Controller, Post, Get, Body, UseGuards, HttpCode, HttpStatus,
} from "@nestjs/common";
import { ApiTags, ApiBearerAuth, ApiOperation } from "@nestjs/swagger";
import { IsEmail, IsString, MinLength }         from "class-validator";
import { AuthService }   from "./auth.service";
import { LocalAuthGuard } from "./guards/local-auth.guard";
import { JwtAuthGuard }   from "./guards/jwt-auth.guard";
import { CurrentUser }    from "../../common/decorators/current-user.decorator";
import type { User }      from "@prisma/client";

class RegisterDto {
  @IsString()  name:     string;
  @IsEmail()   email:    string;
  @IsString() @MinLength(8) password: string;
}

class LoginDto {
  @IsEmail()   email:    string;
  @IsString()  password: string;
}

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Register a new account" })
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto.name, dto.email, dto.password);
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @UseGuards(LocalAuthGuard)
  @ApiOperation({ summary: "Log in and receive a JWT" })
  login(@CurrentUser() user: User) {
    return this.auth.login(user);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get the authenticated user profile" })
  me(@CurrentUser() user: User) {
    return {
      id:    user.id,
      name:  user.name,
      email: user.email,
      role:  user.role,
      plan:  user.plan,
    };
  }
}
