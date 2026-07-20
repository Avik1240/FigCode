import { Injectable, Logger } from "@nestjs/common";
import { ConfigService }       from "@nestjs/config";
import {
  S3Client, PutObjectCommand, GetObjectCommand,
} from "@aws-sdk/client-s3";
import { Readable } from "stream";
import * as fs      from "fs/promises";
import * as fsSync  from "fs";
import * as path    from "path";
import * as os      from "os";

@Injectable()
export class StorageService {
  private readonly logger    = new Logger(StorageService.name);
  private readonly s3:        S3Client | null;
  private readonly bucket:    string;
  private readonly localDir:  string;
  private readonly useLocal:  boolean;

  constructor(private readonly cfg: ConfigService) {
    this.bucket   = this.cfg.get<string>("AWS_S3_BUCKET") ?? "figma2code-zips";
    this.localDir = path.join(os.tmpdir(), "figma2code-zips");

    const keyId  = this.cfg.get<string>("AWS_ACCESS_KEY_ID") ?? "";
    const secret = this.cfg.get<string>("AWS_SECRET_ACCESS_KEY") ?? "";

    // Fall back to local disk storage when no S3 credentials provided (dev mode)
    this.useLocal = !keyId || !secret;

    if (this.useLocal) {
      this.s3 = null;
      this.logger.warn("AWS credentials not set — using local disk storage for ZIPs");
    } else {
      this.s3 = new S3Client({
        region: this.cfg.get<string>("AWS_REGION") ?? "us-east-1",
        credentials: { accessKeyId: keyId, secretAccessKey: secret },
      });
    }
  }

  /* ─── Upload a ZIP buffer ─── */
  async uploadZip(generationId: string, buffer: Buffer): Promise<string> {
    const key = `generations/${generationId}/project.zip`;

    if (this.useLocal) {
      const filePath = path.join(this.localDir, generationId);
      await fs.mkdir(filePath, { recursive: true });
      await fs.writeFile(path.join(filePath, "project.zip"), buffer);
      this.logger.log(`Saved ZIP locally → ${filePath}/project.zip`);
      return key;
    }

    await this.s3!.send(new PutObjectCommand({
      Bucket: this.bucket, Key: key, Body: buffer, ContentType: "application/zip",
    }));
    this.logger.log(`Uploaded ZIP → s3://${this.bucket}/${key}`);
    return key;
  }

  /* ─── Get download stream ─── */
  async getDownloadStream(key: string): Promise<Readable> {
    const generationId = key.split("/")[1];

    if (this.useLocal) {
      const filePath = path.join(this.localDir, generationId, "project.zip");
      return fsSync.createReadStream(filePath);
    }

    const res = await this.s3!.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    if (!res.Body) throw new Error("Empty response from S3");
    return res.Body as Readable;
  }
}
