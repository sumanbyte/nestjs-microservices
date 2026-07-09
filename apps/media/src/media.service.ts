import { Injectable } from '@nestjs/common';
import { initCloudinary } from './cloudinary/cloudinary.client';
import { InjectModel } from '@nestjs/mongoose';
import { AttachProductImageDto, Media, MediaDocument, rpcBadRequest, rpcInternalServerError, rpcNotFound, UploadProductImageDto } from 'app/rpc';
import { isValidObjectId, Model } from 'mongoose';
import { UploadApiResponse } from 'cloudinary';

@Injectable()
export class MediaService {

  private readonly cloudinary = initCloudinary();

  constructor(
    @InjectModel(Media.name) private mediaModel: Model<MediaDocument>
  ) {

  }

  ping() {
    return {
      ok: true,
      service: "media",
      now: new Date().toLocaleDateString()
    }
  }

  async uploadProductImage(uploadProductImageDto: UploadProductImageDto) {
    const { fileName, mimeType, base64, uploadedByClerkUserId } = uploadProductImageDto;

    if (!base64) {
      rpcBadRequest("Base64 is required");
    }
    if (!mimeType.startsWith("image/")) {
      rpcBadRequest("Invalid mime type, must be an image");
    }

    const buffer = Buffer.from(base64, "base64");
    if (!buffer.length) {
      rpcBadRequest("Invalid Image Data");
    }

    const uploadResult = await new Promise<UploadApiResponse | undefined>((resolve, reject) => {
      const stream = this.cloudinary.uploader.upload_stream({
        folder: "nestjs-microservices/media",
        resource_type: "image"
      }, (err, result) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(result);
      });

      stream.end(buffer);



    });

    const url = uploadResult?.secure_url || uploadResult?.url;
    const publicId = uploadResult?.public_id;

    if (!url || !publicId) {
      rpcBadRequest("Failed to upload image, please try again");
    }

    const media = await this.mediaModel.create({
      url,
      publicId,
      uploadedByClerkUserId,
    })

    return media;
  }

  async attachToProduct(attachToProductDto: AttachProductImageDto) {
    const { mediaId, productId } = attachToProductDto;

    const upload = await this.mediaModel.findByIdAndUpdate(
      mediaId,
      {
        $set: {
          productId,
        }
      },
      { new: true }
    ).exec();

    if (!upload) {
      rpcNotFound("Media not found");
    }

    return {
      mediaId: upload?._id,
      productId: upload?.productId,
      url: upload?.url,
      publicId: upload?.publicId
    };
  }

  async deleteMedia(mediaId: string) {

    if (!isValidObjectId(mediaId)) {
      rpcBadRequest("Invalid media ID");
    }

    try {
      const media = await this.mediaModel.findByIdAndDelete(mediaId).exec();
      return media;
    } catch (error) {
      rpcInternalServerError("Failed to delete media");
    }
  }
}
