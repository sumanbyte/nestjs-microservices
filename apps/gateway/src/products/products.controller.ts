import { Body, Controller, Delete, Get, Inject, Param, Post, Put } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { CurrentUser } from "../auth/current-user.decorator";
import type { UserContext } from "../auth/auth.types";
import { CreateProductDto, mapRpcErrorToHttp, UpdateProductDto } from "app/rpc";
import { first, firstValueFrom } from "rxjs";
import { AdminOnly } from "../auth/admin.decorator";
import { Public } from "../auth/public.decorator";

@Controller()
export class ProductsHttpController {
    constructor(
        // gateway talks to catalog via RMQ client
        @Inject("CATALOG_CLIENT")
        private readonly catalogClient: ClientProxy
    ) { }

    @Post("products")
    @AdminOnly()
    async createProduct(
        @CurrentUser() user: UserContext,
        @Body() createProductDto: CreateProductDto
    ) {

        console.log("createProductDto", createProductDto);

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

    @Get("products")
    @Public()
    async getProducts() {
        try {
            const products = await firstValueFrom(
                this.catalogClient.send("catalog.get-all-products", {})
            )

            return products;
        } catch (error) {
            mapRpcErrorToHttp(error)
        }
    }

    @Get("products/:id")
    @Public()
    async getProductById(@Param("id") id: string) {
        try {
            const product = await firstValueFrom(
                this.catalogClient.send("catalog.get-product-by-id", id)
            )
            return product;
        }
        catch (error) {
            mapRpcErrorToHttp(error)
        }
    }


    @Put("products")
    @AdminOnly()
    async updateProduct(
        @Body() updateProductDto: UpdateProductDto
    ) {
        try {
            const product = await firstValueFrom(
                this.catalogClient.send("catalog.update-product", updateProductDto)
            )
            return product;
        }
        catch (error) {
            mapRpcErrorToHttp(error)
        }
    }

    @Delete("products/:id")
    @AdminOnly()
    async deleteProduct(@Param("id") id: string) {
        try {
            await firstValueFrom(
                this.catalogClient.send("catalog.delete-product", id)
            )
            return { message: "Product deleted successfully" };
        }
        catch (error) {
            mapRpcErrorToHttp(error)
        }
    }
}