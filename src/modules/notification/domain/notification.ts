export interface AppNotification {
  id: string;
  userId: string;
  type: string;
  readAt: string | null;
  createdAt: string;
}
