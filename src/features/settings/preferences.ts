export const notificationLabels = {
 message:'Xabarlar',offer:'Takliflar',barter:'Barter',rental:'Ijara',agreement:'Kelishuvlar',
 moderation:'Moderatsiya',dispute:'Nizolar',
} as const;
export type NotificationEvent=keyof typeof notificationLabels;
