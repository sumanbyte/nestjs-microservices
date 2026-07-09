import { NestFactory } from '@nestjs/core';
import { SearchModule } from './search.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from '@nestjs/common';
import { applyToMicroserviceLayer } from 'app/rpc';

async function bootstrap() {
  process.title = "Search"
  const logger = new Logger("SearchBootstrap");
  const rabbitmqUrl = process.env.RABBITMQ_HOST || "amqp://localhost:5672";
  const queue = process.env.SEARCH_QUEUE || "search_queue";
  const port = process.env.SEARCH_PORT || 4015;
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    SearchModule,
    {
      transport: Transport.RMQ,
      options: {
        urls: [rabbitmqUrl],
        queue,
        queueOptions: {
          durable: true
        }
      }
    }
  )

  applyToMicroserviceLayer(app);
  app.enableShutdownHooks();

  await app.listen();

  logger.log(`Search RMQ listening on queue ${queue} via ${rabbitmqUrl}`);
}
bootstrap();
