import { Body, Controller, Delete, Get, Inject, Param, Post, Put, UploadedFile, UseInterceptors } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { CurrentUser } from "../auth/current-user.decorator";
import type { UserContext } from "../auth/auth.types";
import { CreateProductDto, mapRpcErrorToHttp, UpdateProductDto } from "app/rpc";
import { first, firstValueFrom } from "rxjs";
import { AdminOnly } from "../auth/admin.decorator";
import { Public } from "../auth/public.decorator";
import { FileInterceptor } from "@nestjs/platform-express";

@Controller()
export class ProductsHttpController {
    constructor(
        // gateway talks to catalog via RMQ client
        @Inject("CATALOG_CLIENT")
        private readonly catalogClient: ClientProxy,
        @Inject("MEDIA_CLIENT")
        private readonly mediaClient: ClientProxy
    ) { }

    @Post("products")
    @AdminOnly()
    @UseInterceptors(FileInterceptor('image', {
        limits: {
            fileSize: 1024 * 1024 * 5 // 5MB
        }
    }))
    async createProduct(
        @CurrentUser() user: UserContext,
        @Body() createProductDto: CreateProductDto,
        @UploadedFile() file: Express.Multer.File | null
    ) {
        let imageUrl = null;
        let mediaId = null;
        let productId = null;

        try {
            // Upload Product Image to media
            if (file) {
                const base64 = file.buffer.toString("base64");
                console.log("Uploading image to media", file.originalname);
                const uploadResult = await firstValueFrom(
                    this.mediaClient.send("media.uploadProductImage", {
                        fileName: file.originalname,
                        mimeType: file.mimetype,
                        base64,
                        uploadedByClerkUserId: user.clerkUserId
                    })
                );
                imageUrl = uploadResult.url;
                mediaId = uploadResult._id;

            }

            // Create Product in catalog
            const product = await firstValueFrom(
                this.catalogClient.send("catalog.create-product", {
                    ...createProductDto,
                    // This is the user who is creating the product
                    price: +createProductDto.price,
                    createdByClerkUserId: user.clerkUserId,
                    imageUrl
                })
            );

            productId = product._id;

            // Attach Media to product
            if (mediaId) {
                console.log("Attaching media to product", mediaId, product._id);
                await firstValueFrom(
                    this.mediaClient.send("media.attachProductImage", {
                        mediaId,
                        productId
                    })
                );
            }

            return product;

        } catch (error) {
            console.log("Product ID", productId);
            console.log("Media ID", mediaId);
            console.log("Image URL", imageUrl);

            if (mediaId) {
                await firstValueFrom(
                    this.mediaClient.send("media.deleteProductImage", mediaId)
                );
            }

            if (productId) {
                await firstValueFrom(
                    this.catalogClient.send("catalog.delete-product", productId)
                );
            }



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