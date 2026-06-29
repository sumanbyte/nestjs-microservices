import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthService } from "./auth.service";
import { UsersService } from "../users/users.service";
import { Observable } from "rxjs";
import { IS_PUBLIC_KEY } from "./public.decorator";
import { REQUIRED_ROLE_KEY } from "./admin.decorator";


@Injectable()
export class JwtAuthGuard implements CanActivate {

    constructor(
        private readonly reflector: Reflector,
        private readonly authService: AuthService,
        private readonly userService: UsersService
    ) { }

    async canActivate(context: ExecutionContext) {

        // If the handler is marked is public means anyone can access this route
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);

        if (isPublic) return true;

        const request = context.switchToHttp().getRequest();

        const authorization = request.headers["authorization"];

        if (!authorization) {
            throw new UnauthorizedException("Missing: Audhorization Header")
        }

        //Extract the token from bearer
        const token = authorization.startsWith("Bearer ") ? authorization.slice('Bearer '.length).trim() : "";

        if (!token) {
            throw new UnauthorizedException("Missing: AuthToken")
        }

        //verify the token
        const identifyAuthUser = await this.authService.verifyAndBuildContext(token);


        const dbUser = await this.userService.upsertAuthUser({
            clerkUserId: identifyAuthUser.clerkUserId,
            email: identifyAuthUser.email,
            name: identifyAuthUser.name,
        });

        const user = {
            ...identifyAuthUser,
            role: dbUser.role,

        };

        //Attach the user to the request object
        request.user = user;

        const requiredRole = this.reflector.getAllAndOverride<string>(REQUIRED_ROLE_KEY, [context.getHandler(), context.getClass()]);

        if (requiredRole === "admin" && user.role !== "admin") {
            throw new ForbiddenException("Access denied: Admin role required");
        }

        return true;
    }
}