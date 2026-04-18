import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../users/user.entity";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    private configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get("JWT_SECRET") ||
        "super-secret-key-change-in-production",
    });
  }

  async validate(payload: any) {
    console.log("JwtStrategy.validate - payload:", payload);
    const user = await this.userRepo.findOne({ where: { id: payload.sub } });
    if (!user) {
      console.log(
        "JwtStrategy.validate - user NOT found for sub:",
        payload.sub,
      );
    } else {
      console.log(
        "JwtStrategy.validate - user found:",
        user.email,
        "role:",
        user.role,
      );
    }
    return user;
  }
}
