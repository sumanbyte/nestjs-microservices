import { Schema, Prop, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, } from "mongoose";



@Schema({ timestamps: true })
export class Media {
    @Prop({ required: true })
    url: string;

    @Prop({ required: true, index: true })
    publicId: string;

    @Prop({ required: true, index: true })
    uploadedByClerkUserId: string;

    @Prop({ index: true })
    productId: string;
}

export type MediaDocument = HydratedDocument<Media>;
export const MediaSchema = SchemaFactory.createForClass(Media);