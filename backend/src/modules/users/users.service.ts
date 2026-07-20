import { Injectable, ConflictException } from "@nestjs/common";
import { PrismaService }                  from "../../common/database/prisma.service";
import * as bcrypt                        from "bcryptjs";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async create(data: { name: string; email: string; password: string }) {
    const exists = await this.findByEmail(data.email);
    if (exists) throw new ConflictException("Email already registered");

    const passwordHash = await bcrypt.hash(data.password, 12);

    return this.prisma.user.create({
      data: { name: data.name, email: data.email, passwordHash },
    });
  }

  async validatePassword(email: string, password: string) {
    const user = await this.findByEmail(email);
    if (!user) return null;

    const ok = await bcrypt.compare(password, user.passwordHash);
    return ok ? user : null;
  }
}
