export type NotificationCategory =
  | "forno"
  | "lote"
  | "manutencao"
  | "alerta"
  | "cadastro"
  | "relatorio"
  | "sistema";

export type NotificationSeverity = "info" | "success" | "warning" | "error";

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  createdAt: string;
  read: boolean;
  href?: string;
}

const STORAGE_KEY = "carvotrack_notifications_v1";
const MAX_NOTIFICATIONS = 50;
export const NOTIFICATIONS_UPDATED_EVENT = "carvotrack:notifications-updated";

function emitNotificationsUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT));
  }
}

export function getNotifications(): SystemNotification[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveNotifications(list: SystemNotification[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_NOTIFICATIONS)));
    emitNotificationsUpdate();
  } catch {
    // Ignorar falha de quota do storage
  }
}

export function pushNotification(input: {
  title: string;
  message: string;
  category?: NotificationCategory;
  severity?: NotificationSeverity;
  href?: string;
}): SystemNotification | null {
  if (typeof window === "undefined") return null;

  const existing = getNotifications();
  const entry: SystemNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: input.title,
    message: input.message,
    category: input.category ?? "sistema",
    severity: input.severity ?? "info",
    createdAt: new Date().toISOString(),
    read: false,
    href: input.href,
  };

  saveNotifications([entry, ...existing]);
  return entry;
}

export function markNotificationAsRead(id: string) {
  const list = getNotifications();
  const updated = list.map((n) => (n.id === id ? { ...n, read: true } : n));
  saveNotifications(updated);
}

export function markAllNotificationsAsRead() {
  const list = getNotifications();
  const updated = list.map((n) => ({ ...n, read: true }));
  saveNotifications(updated);
}

export function clearNotifications() {
  saveNotifications([]);
}
