export const DASHBOARD_NOTIFICATIONS_REFRESH_EVENT =
  "dashboard:notifications-refresh";

export function refreshDashboardNotifications() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(DASHBOARD_NOTIFICATIONS_REFRESH_EVENT));
}
