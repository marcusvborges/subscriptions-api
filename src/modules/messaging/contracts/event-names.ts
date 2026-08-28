export const EventNames = {
  SubscriptionCreated: 'subscription.created',
  SubscriptionActivated: 'subscription.activated',
  SubscriptionExpired: 'subscription.expired',
  SubscriptionPaymentExpired: 'subscription.payment_expired',
  SubscriptionCancelled: 'subscription.cancelled',
  SubscriptionRenewed: 'subscription.renewed',
  SubscriptionPaymentFailed: 'subscription.payment_failed',

  UserCreated: 'user.created',
  UserEmailVerified: 'user.email_verified',
  UserPasswordResetRequested: 'user.password_reset_requested',

  PlanCreated: 'plan.created',
  PlanUpdated: 'plan.updated',
  PlanDeleted: 'plan.deleted',
} as const;
