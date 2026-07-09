import { Inject, Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { ClientProxy } from "@nestjs/microservices";
import { ProductCreatedEvent } from "./product.events";
import { firstValueFrom } from "rxjs";


@Injectable()
export class ProductEventsPublisher implements OnModuleInit {

    private readonly logger = new Logger(ProductEventsPublisher.name)
        ;

    constructor(@Inject("SEARCH_EVENT_CLIENT") private readonly searchEventClient: ClientProxy) { }

    async onModuleInit() {
        await this.searchEventClient.connect();

        this.logger.log("Connected to search queue client");
    }

    async publishProductCreatedEvent(productCreatedEvent: ProductCreatedEvent) {
        console.log(productCreatedEvent, "Event to be published");
        try {
            await firstValueFrom(
                this.searchEventClient.emit("product.created", productCreatedEvent)
            )
        } catch (error) {
            this.logger.warn(`Failed to publish product created event`);
        }
    }
}