import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Product, ProductEventsPublisher, ProductSchema } from "app/rpc";
import { ProductsController } from "./products.controller";
import { ProductsService } from "./products.service";
import { CatalogModule } from "../catalog.module";


@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Product.name, schema: ProductSchema }
        ]),
        forwardRef(() => CatalogModule)
    ],
    controllers: [ProductsController],
    providers: [ProductsService]
})
export class ProductsModule { }