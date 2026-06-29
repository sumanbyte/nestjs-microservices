import type { ProductStatus } from "./products.schema";
import { IsString, IsNotEmpty, IsNumber, IsEnum } from "class-validator";
import { IsOptional } from "class-validator";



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

    @IsEnum(["DRAFT", "ACTIVE"])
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
    @IsEnum(["DRAFT", "ACTIVE"])
    @IsNotEmpty()
    @IsString()
    @IsNotEmpty()
    id: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsNumber()
    @IsNotEmpty()
    price: number;

    @IsEnum(["DRAFT", "ACTIVE"])
    @IsNotEmpty()
    status: ProductStatus;

    @IsString()
    @IsOptional()
    imageUrl?: string;
}