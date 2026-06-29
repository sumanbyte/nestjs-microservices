


import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Product, ProductDocument, ProductSchema, ProductType } from 'app/rpc';
import { isValidObjectId, Model } from 'mongoose';
import { CreateProductDto, UpdateProductDto } from 'app/rpc';
import { rpcBadRequest, rpcNotFound } from 'app/rpc';

@Injectable()
export class ProductsService {

    constructor(
        @InjectModel(Product.name)
        private productModel: Model<ProductDocument>
    ) { }


    ping() {
        return {
            ok: true,
            service: "catalog",
            now: new Date().toLocaleDateString()
        }
    }

    async createProduct(product: CreateProductDto) {
        const { name, description, sku, price, status, createdByClerkUserId } = product;

        if (!name || !description || !sku || !price || !status || !createdByClerkUserId) {
            rpcBadRequest("Invalid product data");
        }

        const newlyCreatedProduct = await this.productModel.create({
            name,
            description,
            sku,
            price,
            status,
            createdByClerkUserId
        });

        return newlyCreatedProduct;
    }

    getAllProducts() {
        return this.productModel.find().exec();
    }

    async getProductById(id: string) {

        if (!isValidObjectId(id)) {
            rpcBadRequest("Invalid product id");
        }

        const product = await this.productModel.findById(id).exec();

        if (!product) {
            rpcNotFound("Product not found");
        }

        return product;
    }

    updateProduct(payload: UpdateProductDto) {
        const { id, ...product } = payload;
        return this.productModel.findByIdAndUpdate(id, product, { new: true });
    }

    async deleteProduct(id: string) {
        if (!isValidObjectId(id)) {
            rpcBadRequest("Invalid product id");
        }

        const product = await this.productModel.findById(id).exec();

        if (!product) {
            rpcNotFound("Product not found");
        }

        return this.productModel.findByIdAndDelete(id);
    }
}
