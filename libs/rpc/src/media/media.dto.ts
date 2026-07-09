import { IsString, IsNotEmpty, IsOptional } from "class-validator";


export class UploadProductImageDto {
    @IsString()
    @IsNotEmpty()
    fileName: string;

    @IsString()
    @IsNotEmpty()
    mimeType: string;

    @IsString()
    @IsNotEmpty()
    base64: string;

    @IsString()
    @IsNotEmpty()
    uploadedByClerkUserId: string;


}


export class AttachProductImageDto {
    @IsString()
    @IsNotEmpty()
    productId: string;

    @IsString()
    @IsNotEmpty()
    mediaId: string;


    @IsString()
    @IsNotEmpty()
    @IsOptional()
    uploadedByClerkUserId: string;
}