import { IsString, IsNotEmpty, IsNumber, IsEnum } from "class-validator";
import { IsOptional } from "class-validator";


enum ProductStatus {
    DRAFT = "DRAFT",
    ACTIVE = "ACTIVE",
}

export class CreateProductDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsString()
    @IsNotEmpty()
    sku: string;

    @IsNumber()
    @IsNotEmpty()
    price: number;

    @IsEnum(ProductStatus)
    @IsNotEmpty()
    status: ProductStatus;

    @IsString()
    @IsOptional()
    imageUrl?: string;

    @IsString()
    @IsNotEmpty()
    createdByClerkUserId: string;
}


export class GetProductByIdDto {
    @IsString()
    @IsNotEmpty()
    id: string;
}

export class UpdateProductDto {
    @IsString()
    @IsNotEmpty()
    id: string;

    @IsString()
    @IsOptional()
    name: string;

    @IsString()
    @IsOptional()
    description: string;

    @IsNumber()
    @IsOptional()
    price: number;

    @IsEnum(ProductStatus)
    @IsOptional()
    status: ProductStatus;

    @IsString()
    @IsOptional()
    imageUrl?: string;
}