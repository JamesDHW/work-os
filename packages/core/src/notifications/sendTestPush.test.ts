import { describe, expect, it } from "vitest";

import { toUserId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { ExpiredPushSubscriptionError } from "./PushSender.ts";
import type { PushSubscription } from "./PushSubscription.ts";
import { createSendTestPush } from "./sendTestPush.ts";

const subscription = (endpoint: string): PushSubscription => ({ userId: toUserId("user-1"), endpoint, keys: { p256dh: "p", auth: "a" }, createdAt: "2026-10-25T10:00:00.000Z" });

describe("sendTestPush", () => {
  it("sends to each of the person's devices, removes expired ones and reports failures", async () => {
    const deleted: string[] = [];
    const sendTestPush = createSendTestPush({
      pushSubscriptionStore: {
        listPushSubscriptions: async () => [subscription("https://push.test/ok"), subscription("https://push.test/gone"), subscription("https://push.test/down")],
        deletePushSubscription: async (endpoint) => (deleted.push(endpoint), undefined),
      },
      pushSender: {
        sendPush: async (target) => {
          if (target.endpoint.endsWith("gone")) return new ExpiredPushSubscriptionError("gone");
          if (target.endpoint.endsWith("down")) return new WorkOsError("push service unavailable");
          return undefined;
        },
      },
    });

    const result = await sendTestPush(toUserId("user-1"), "/w/w1/inbox");

    expect(result).toEqual({ sentCount: 1, expiredCount: 1, failures: ["push service unavailable"] });
    expect(deleted).toEqual(["https://push.test/gone"]);
  });
});
