import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { UserModule } from "../users/user.module";
import { APP_GUARD } from "@nestjs/core";
import { JwtAuthGuard } from "./jwt-auth-guard";


@Module({
    imports: [
        UserModule
    ],
    controllers: [AuthController],
    providers: [AuthService, {
        provide: APP_GUARD,
        useClass: JwtAuthGuard
    }],
    exports: [AuthService]
})
export class AuthModule { }