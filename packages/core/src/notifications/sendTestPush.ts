import type { UserId } from "@work-os/domain/identifiers/Identifiers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { ExpiredPushSubscriptionError, type PushSender } from "./PushSender.ts";
import type { PushSubscription } from "./PushSubscription.ts";
import type { PushSubscriptionStore } from "./PushSubscriptionStore.ts";

type SendTestPushDependencies = {
  readonly pushSubscriptionStore: Pick<PushSubscriptionStore, "listPushSubscriptions" | "deletePushSubscription">;
  readonly pushSender: Pick<PushSender, "sendPush">;
};

export type TestPushResult = {
  readonly sentCount: number;
  /** Subscriptions the push service no longer knows; they are removed. */
  readonly expiredCount: number;
  readonly failures: readonly string[];
};

export type SendTestPush = (userId: UserId, url: string) => Promise<TestPushResult | WorkOsError>;

type Delivery = { readonly kind: "sent" } | { readonly kind: "expired" } | { readonly kind: "failed"; readonly message: string };

// Settings → Notifications sends one to every device the person subscribed, to check a phone receives them (D25).
export const createSendTestPush = (dependencies: SendTestPushDependencies): SendTestPush => {
  const deliver = async (subscription: PushSubscription, url: string): Promise<Delivery> => {
    const sent = await dependencies.pushSender.sendPush(subscription, { title: "work-os", body: "Notifications reach this device.", url });
    if (sent instanceof ExpiredPushSubscriptionError) {
      await dependencies.pushSubscriptionStore.deletePushSubscription(subscription.endpoint);
      return { kind: "expired" };
    }
    if (sent instanceof WorkOsError) return { kind: "failed", message: sent.message };
    return { kind: "sent" };
  };

  return async (userId, url) => {
    const subscriptions = await dependencies.pushSubscriptionStore.listPushSubscriptions([userId]);
    if (subscriptions instanceof WorkOsError) return subscriptions;

    const deliveries = await Promise.all(subscriptions.map(async (subscription) => deliver(subscription, url)));
    return {
      sentCount: deliveries.filter((delivery) => delivery.kind === "sent").length,
      expiredCount: deliveries.filter((delivery) => delivery.kind === "expired").length,
      failures: deliveries.flatMap((delivery) => (delivery.kind === "failed" ? [delivery.message] : [])),
    };
  };
};
