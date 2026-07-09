import { Module } from '@nestjs/common';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { ProductsModule } from './products/products.module';
import { SearchModule } from 'apps/search/src/search.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Product, ProductEventsPublisher } from 'app/rpc';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGO_URI_CATALOG ?? 'mongodb://localhost:27017/nestjs-microservices_catalog'),


    //Catalog talks directly to search via RMQ client (NOt via gateway)
    ClientsModule.register([
      {
        name: "SEARCH_EVENT_CLIENT",
        transport: Transport.RMQ,
        options: {
          urls: [
            process.env.RABBITMQ_URL ?? 'amqp://localhost:5672'
          ],
          queue: process.env.SEARCH_QUEUE ?? "search_queue",
          durable: true
        }
      }
    ]),

    ProductsModule,
  ],
  controllers: [CatalogController],
  providers: [CatalogService, ProductEventsPublisher],
  exports: [ProductEventsPublisher],
})
export class CatalogModule { }
