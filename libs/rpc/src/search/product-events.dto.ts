import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, IsUrl, Max, Min } from "class-validator";


export class ProductCreatedDto {
    @IsString()
    @IsNotEmpty()
    productId: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsEnum(["DRAFT", "ACTIVE"])
    @IsNotEmpty()
    status: "DRAFT" | "ACTIVE";

    @IsNumber()
    @IsNotEmpty()
    price: number;

    @IsString()
    @IsOptional()
    imageUrl?: string;

    @IsString()
    @IsNotEmpty()
    createdByClerkUserId: string;
}

export class SearchQueryDto {

    @IsString()
    @IsNotEmpty()
    q: string;

    @IsNumber()
    @IsOptional()
    @Min(1)
    @Max(20)
    limit?: number;
}