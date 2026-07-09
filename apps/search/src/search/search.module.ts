import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { SearchProduct, SearchProductSchema } from "app/rpc";
import { SearchController } from "./search.controller";
import { SearchService } from "./search.service";
import { ConfigModule } from "@nestjs/config";

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        MongooseModule.forFeature([{ name: SearchProduct.name, schema: SearchProductSchema }]),
        MongooseModule.forRoot(process.env.MONGO_URI_SEARCH ?? "mongodb://localhost:27017/nestjs-microservices_search"),
    ],
    controllers: [SearchController],
    providers: [SearchService],
})
export class SearchModule { }