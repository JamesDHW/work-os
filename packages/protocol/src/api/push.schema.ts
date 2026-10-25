import { z } from "zod";

export const PushSubscriptionSchema = z
  .object({
    endpoint: z.url(),
    keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
  })
  .meta({ id: "PushSubscription" });

export const PushPublicKeyResponseSchema = z.object({ publicKey: z.string() }).meta({ id: "PushPublicKeyResponse" });

export const DeletePushSubscriptionRequestSchema = z
  .object({ endpoint: z.url() })
  .meta({ id: "DeletePushSubscriptionRequest" });

export const PushKeysSchema = z.object({ publicKey: z.string().min(1), privateKey: z.string().min(1) });

export const PushDeviceSchema = z.object({ endpoint: z.string(), host: z.string(), createdAt: z.string() }).meta({ id: "PushDevice" });

export const TestPushRequestSchema = z.object({ url: z.string().startsWith("/") }).meta({ id: "TestPushRequest" });

export const TestPushResultSchema = z
  .object({ sentCount: z.number().int(), expiredCount: z.number().int(), failures: z.array(z.string()) })
  .meta({ id: "TestPushResult" });
