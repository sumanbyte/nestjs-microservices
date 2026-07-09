import { Controller, Get, Inject, Query } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { mapRpcErrorToHttp, SearchQueryDto } from "app/rpc";
import { firstValueFrom } from "rxjs";
import { Public } from "../auth/public.decorator";


@Controller()
export class SearchHttpController {

    constructor(
        @Inject("SEARCH_CLIENT")
        private readonly searchClient: ClientProxy
    ) { }


    @Get("search")
    @Public()
    async query(@Query() query: SearchQueryDto) {

        console.log("query", query);

        try {
            const results = await firstValueFrom(this.searchClient.send("search.query", query));
            return {
                q: query.q,
                count: results.length ?? 0,
                results
            };
        } catch (error) {
            console.error(error);
            mapRpcErrorToHttp(error);
        }
    }
}