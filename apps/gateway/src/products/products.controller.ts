import { Body, Controller, Inject, Post } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { CurrentUser } from "../auth/current-user.decorator";
import type { UserContext } from "../auth/auth.types";
import { CreateProductDto, mapRpcErrorToHttp } from "app/rpc";
import { firstValueFrom } from "rxjs";

@Controller()
export class ProductsHttpController {
    constructor(
        // gateway talks to catalog via RMQ client
        @Inject("CATALOG_CLIENT")
        private readonly catalogClient: ClientProxy
    ) { }

    @Post("products")
    async createProduct(
        @CurrentUser() user: UserContext,
        @Body() createProductDto: CreateProductDto
    ) {


        try {
            const product = await firstValueFrom(
                this.catalogClient.send("catalog.create-product", {
                    ...createProductDto,
                    // This is the user who is creating the product
                    createdByClerkUserId: user.clerkUserId
                })
            );
            return product;
        } catch (error) {
            mapRpcErrorToHttp(error)
        }


    }
}