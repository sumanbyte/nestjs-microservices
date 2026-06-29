import { Controller, Get, Post } from "@nestjs/common";

import { AuthService } from "./auth.service";
import { Body } from "@nestjs/common";
import { CurrentUser } from "./current-user.decorator";
import type { UserContext } from "./auth.types";

@Controller("auth")
export class AuthController {
    constructor(
        private readonly authService: AuthService
    ) { }

    @Get("me")
    me(
        @CurrentUser() user: UserContext
    ) {
        return { user }
    }


}