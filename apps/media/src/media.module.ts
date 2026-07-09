import { Module } from '@nestjs/common';
import { MediaController } from './media.controller';
import { MediaService } from './media.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Media, MediaSchema } from 'app/rpc';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGO_URI_MEDIA ?? 'mongodb://localhost:27017/nestjs-microservices_media'),
    MongooseModule.forFeature([
      { name: Media.name, schema: MediaSchema }
    ])
  ],
  controllers: [MediaController],
  providers: [MediaService],
})
export class MediaModule { }
