import { Controller, Get, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { Public } from './auth/public.decorator';

@Controller()
export class GatewayController {
  constructor(
    @Inject("CATALOG_CLIENT") private catalogClient: ClientProxy,
    @Inject("MEDIA_CLIENT") private mediaClient: ClientProxy,
    @Inject("SEARCH_CLIENT") private searchClient: ClientProxy,
  ) { }

  @Get("/health")
  @Public()
  async health() {
    const ping = async (serviceName: string, client: ClientProxy) => {
      try {
        const result = await firstValueFrom(
          client.send("service.ping", { from: "gateway" })
        );

        return {
          ok: true,
          service: serviceName,
          result
        }
      } catch (error) {
        return {
          ok: false,
          service: serviceName,
          error: error.message ?? "Unknown error"
        }
      }
    }

    const [catalog, media, search] = await Promise.all([
      ping("catalog", this.catalogClient),
      ping("media", this.mediaClient),
      ping("search", this.searchClient),
    ]);

    const ok = [catalog, media, search].every(service => service.ok);

    return {
      ok,
      gateway: {
        service: 'gateway',
        now: new Date().toLocaleDateString()
      },
      services: [catalog, media, search]
    }
  };


}
