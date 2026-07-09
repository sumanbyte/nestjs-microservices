import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ProductCreatedDto, ProductStatus, SearchProduct, SearchProductDocument } from "app/rpc";



@Injectable()
export class SearchService {
    constructor(
        @InjectModel(SearchProduct.name)
        private searchIndexModel: Model<SearchProductDocument>
    ) { }

    normalizedText(input: { text: string, description: string }): string {
        return `${input.text} ${input.description}`.toLowerCase().trim();
    }

    async upsertFromCatalogEvent(input: ProductCreatedDto) {
        const normalizedText = this.normalizedText({ text: input.name, description: input.description });

        await this.searchIndexModel.findOneAndUpdate({ productId: input.productId }, {
            $set: {
                name: input.name,
                normalizedText: normalizedText,
                status: input.status,
                price: input.price,
                imageUrl: input.imageUrl ?? "",
            }
        }, { upsert: true });
    }


    async query(input: { q: string; limit?: number }) {
        const q = (input.q).trim().toLowerCase();

        if (!q) {
            return {}
        }

        const limit = Math.min(Math.max(input.limit ?? 10, 1), 20);
        const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');


        const products = await this.searchIndexModel.find({
            normalizedText: { $regex: regex, },
            status: "ACTIVE",
        }).limit(limit).sort({ createdAt: -1 }).limit(limit).exec();
        return products;
    }
}