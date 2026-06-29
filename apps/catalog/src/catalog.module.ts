import { Module } from '@nestjs/common';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGO_URI_CATALOG ?? 'mongodb://localhost:27017/nestjs-microservices_catalog'),
    ProductsModule
  ],
  controllers: [CatalogController],
  providers: [CatalogService],
})
export class CatalogModule { }
