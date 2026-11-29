/**
 * Client service for recovering and logging past user actions by IP address and User ID.
 */

export async function fetchIpActivity(params = {}) {
  try {
    let queryParams = new URLSearchParams();
    if (typeof params === "string") {
      queryParams.set("userId", params);
    } else if (params && typeof params === "object") {
      if (params.userId) queryParams.set("userId", params.userId);
      if (params.actionType) queryParams.set("actionType", params.actionType);
      if (params.search) queryParams.set("search", params.search);
      if (params.limit) queryParams.set("limit", params.limit);
    }

    const qs = queryParams.toString();
    const url = qs ? `/api/v1/user/ip-activity?${qs}` : "/api/v1/user/ip-activity";

    const res = await fetch(url);
    if (!res.ok) return { clientIp: null, activities: [] };
    const data = await res.json();
    return {
      clientIp: data.clientIp,
      activities: data.activities || [],
    };
  } catch (err) {
    console.warn("[IP-ACTIVITY] Failed to fetch IP activities:", err);
    return { clientIp: null, activities: [] };
  }
}

export async function recordUserAction(
  actionType,
  payload = {},
  isAnonymous = false,
  userId = null,
) {
  try {
    const res = await fetch("/api/v1/user/record-action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        actionType,
        payload: {
          ...payload,
          timestamp: payload.timestamp || new Date().toISOString(),
        },
        isAnonymous,
        userId,
      }),
    });
    return res.ok;
  } catch (err) {
    console.warn("[IP-ACTIVITY] Action recording failed:", err);
    return false;
  }
}

/**
 * Delete a single activity item by ID
 */
export async function deleteUserActivity(id, userId = null) {
  try {
    const qs = userId ? `?userId=${encodeURIComponent(userId)}` : "";
    const res = await fetch(`/api/v1/user/ip-activity/${id}${qs}`, {
      method: "DELETE",
    });
    return res.ok;
  } catch (err) {
    console.warn("[IP-ACTIVITY] Failed to delete user activity:", err);
    return false;
  }
}

/**
 * Bulk delete activity items by array of IDs
 */
export async function bulkDeleteUserActivity(ids = [], userId = null) {
  try {
    const res = await fetch("/api/v1/user/ip-activity/bulk-delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, userId }),
    });
    return res.ok;
  } catch (err) {
    console.warn("[IP-ACTIVITY] Failed to bulk delete user activities:", err);
    return false;
  }
}

/**
 * Convenience logger for all studios
 */
export function logStudioActivity(actionType, { title, summary, details = {}, route = "" }) {
  return recordUserAction(actionType, {
    title,
    summary,
    details,
    route,
    timestamp: new Date().toISOString(),
  });
}
