import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { User, UserSchema } from "./user.schema";
import { UsersService } from "./users.service";


@Module({
    imports: [
        // Registers the User Model for dependency injection
        MongooseModule.forFeature([
            { name: User.name, schema: UserSchema }
        ])
    ],
    providers: [UsersService],
    exports: [UsersService]
})
export class UserModule { }