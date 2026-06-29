import { MessagePattern, Payload } from "@nestjs/microservices"
import { ProductsService } from "./products.service"
import { CreateProductDto, UpdateProductDto } from "app/rpc"
import { Controller } from "@nestjs/common"

@Controller()
export class ProductsController {
    constructor(private readonly productsService: ProductsService) { }

    @MessagePattern("catalog.get-all-products")
    getAllProducts() {
        return this.productsService.getAllProducts()
    }


    @MessagePattern("catalog.get-product-by-id")
    getProductById(@Payload() id: string) {
        return this.productsService.getProductById(id)
    }

    @MessagePattern("catalog.create-product")
    createProduct(@Payload() product: CreateProductDto) {
        return this.productsService.createProduct(product)
    }

    @MessagePattern("catalog.update-product")
    updateProduct(@Payload() payload: UpdateProductDto) {
        return this.productsService.updateProduct(payload)
    }

    @MessagePattern("catalog.delete-product")
    deleteProduct(@Payload() id: string) {
        return this.productsService.deleteProduct(id)
    }
}