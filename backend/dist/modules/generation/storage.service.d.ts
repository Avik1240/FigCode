import { ConfigService } from "@nestjs/config";
import { Readable } from "stream";
export declare class StorageService {
    private readonly cfg;
    private readonly logger;
    private readonly s3;
    private readonly bucket;
    private readonly localDir;
    private readonly useLocal;
    constructor(cfg: ConfigService);
    uploadZip(generationId: string, buffer: Buffer): Promise<string>;
    getDownloadStream(key: string): Promise<Readable>;
}
