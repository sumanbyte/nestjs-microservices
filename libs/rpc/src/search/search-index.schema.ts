import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type SearchProductDocument = HydratedDocument<SearchProduct>;

@Schema({ timestamps: true })
export class SearchProduct {

    @Prop({ required: true })
    productId: string;

    @Prop({ required: true })
    name: string;

    @Prop({ required: true })
    normalizedText: string;

    @Prop({ required: true })
    status: "DRAFT" | "ACTIVE";

    @Prop({ required: true })
    price: number;
}

export const SearchProductSchema = SchemaFactory.createForClass(SearchProduct);