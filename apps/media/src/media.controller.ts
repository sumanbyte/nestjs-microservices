import { Controller } from '@nestjs/common';
import { MediaService } from './media.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AttachProductImageDto, UploadProductImageDto } from 'app/rpc';

@Controller()
export class MediaController {
  constructor(private readonly mediaService: MediaService) { }

  @MessagePattern("service.ping")
  ping() {
    return this.mediaService.ping()
  }


  @MessagePattern("media.uploadProductImage")
  uploadProductImage(@Payload() uploadProductImageDto: UploadProductImageDto) {
    return this.mediaService.uploadProductImage(uploadProductImageDto)
  }

  @MessagePattern("media.attachProductImage")
  attachProductImage(@Payload() attachProductImageDto: AttachProductImageDto) {
    return this.mediaService.attachToProduct(attachProductImageDto)
  }

  @MessagePattern("media.deleteProductImage")
  deleteProductImage(@Payload() mediaId: string) {
    return this.mediaService.deleteMedia(mediaId)
  }
}
