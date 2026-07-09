import { Controller, Post } from "@nestjs/common";
import { SearchService } from "./search.service";
import { ProductCreatedDto, SearchQueryDto } from "app/rpc";
import { EventPattern, MessagePattern, Payload } from "@nestjs/microservices";


@Controller()
export class SearchController {
    constructor(private readonly searchService: SearchService) { }

    @EventPattern("product.created")
    async upsertFromCatalogEvent(@Payload() product: ProductCreatedDto) {
        console.log("product", product);
        return this.searchService.upsertFromCatalogEvent(product);
    }

    @MessagePattern("search.query")
    async query(@Payload() query: SearchQueryDto) {
        console.log("search.query");
        console.log("query", query);
        return this.searchService.query(query);
    }
} 