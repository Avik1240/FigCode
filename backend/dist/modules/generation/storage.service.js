"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var StorageService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_s3_1 = require("@aws-sdk/client-s3");
const fs = require("fs/promises");
const fsSync = require("fs");
const path = require("path");
const os = require("os");
let StorageService = StorageService_1 = class StorageService {
    constructor(cfg) {
        this.cfg = cfg;
        this.logger = new common_1.Logger(StorageService_1.name);
        this.bucket = this.cfg.get("AWS_S3_BUCKET") ?? "figma2code-zips";
        this.localDir = path.join(os.tmpdir(), "figma2code-zips");
        const keyId = this.cfg.get("AWS_ACCESS_KEY_ID") ?? "";
        const secret = this.cfg.get("AWS_SECRET_ACCESS_KEY") ?? "";
        this.useLocal = !keyId || !secret;
        if (this.useLocal) {
            this.s3 = null;
            this.logger.warn("AWS credentials not set — using local disk storage for ZIPs");
        }
        else {
            this.s3 = new client_s3_1.S3Client({
                region: this.cfg.get("AWS_REGION") ?? "us-east-1",
                credentials: { accessKeyId: keyId, secretAccessKey: secret },
            });
        }
    }
    async uploadZip(generationId, buffer) {
        const key = `generations/${generationId}/project.zip`;
        if (this.useLocal) {
            const filePath = path.join(this.localDir, generationId);
            await fs.mkdir(filePath, { recursive: true });
            await fs.writeFile(path.join(filePath, "project.zip"), buffer);
            this.logger.log(`Saved ZIP locally → ${filePath}/project.zip`);
            return key;
        }
        await this.s3.send(new client_s3_1.PutObjectCommand({
            Bucket: this.bucket, Key: key, Body: buffer, ContentType: "application/zip",
        }));
        this.logger.log(`Uploaded ZIP → s3://${this.bucket}/${key}`);
        return key;
    }
    async getDownloadStream(key) {
        const generationId = key.split("/")[1];
        if (this.useLocal) {
            const filePath = path.join(this.localDir, generationId, "project.zip");
            return fsSync.createReadStream(filePath);
        }
        const res = await this.s3.send(new client_s3_1.GetObjectCommand({ Bucket: this.bucket, Key: key }));
        if (!res.Body)
            throw new Error("Empty response from S3");
        return res.Body;
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = StorageService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], StorageService);
//# sourceMappingURL=storage.service.js.map