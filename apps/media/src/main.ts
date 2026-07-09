import { NestFactory } from '@nestjs/core';
import { MediaModule } from './media.module';
import { Logger } from '@nestjs/common';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { applyToMicroserviceLayer } from 'app/rpc';

async function bootstrap() {
  process.title = "Media";
  const logger = new Logger("MediaBootstrap");

  const rabbitmqUrl = process.env.RABBITMQ_HOST || "amqp://localhost:5672";
  const queue = process.env.MEDIA_QUEUE || "media_queue";

  const port = process.env.MEDIA_PORT || 4013;
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(MediaModule, {
    transport: Transport.RMQ,
    options: {
      urls: [rabbitmqUrl],
      queue,
      queueOptions: {
        durable: true
      }
    }
  });

  applyToMicroserviceLayer(app)

  app.enableShutdownHooks();

  await app.listen();

  logger.log(`Media RMQ listening on queue ${queue} via ${rabbitmqUrl}`);
}
bootstrap();
