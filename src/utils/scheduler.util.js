/**
 * Scheduling/Rotation Logic
 *
 * Each subject has independent rotation.
 * Content items are assigned a rotation_order and duration (in minutes).
 * The system uses current time to determine which item is currently "active"
 * by computing the total cycle length and finding position within it.
 *
 * Example: 3 items with 5 min each → 15 min cycle
 *   - Minutes 0–4:59 → Item 1
 *   - Minutes 5–9:59 → Item 2
 *   - Minutes 10–14:59 → Item 3
 *   - Loops back to Item 1 at minute 15
 */

/**
 * Determine the currently active content from a sorted list of schedule entries.
 * @param {Array} scheduleItems - sorted by rotation_order, each has { duration, content_id, ... }
 * @returns {Object|null} - the currently active schedule item, or null
 */
const getActiveContentFromSchedule = (scheduleItems) => {
  if (!scheduleItems || scheduleItems.length === 0) return null;

  // Filter: only items that are approved and within their time window
  const now = new Date();
  const activeItems = scheduleItems.filter((item) => {
    if (item.status !== 'approved') return false;
    if (!item.start_time || !item.end_time) return false;

    const start = new Date(item.start_time);
    const end = new Date(item.end_time);
    return now >= start && now <= end;
  });

  if (activeItems.length === 0) return null;

  // Calculate total cycle duration in milliseconds
  const totalCycleMs = activeItems.reduce((sum, item) => sum + item.duration * 60 * 1000, 0);

  if (totalCycleMs === 0) return null;

  // Use a reference epoch (Unix epoch) to calculate position in cycle
  const nowMs = now.getTime();
  const positionInCycle = nowMs % totalCycleMs;

  // Find which item is active at this position
  let elapsed = 0;
  for (const item of activeItems) {
    const itemDurationMs = item.duration * 60 * 1000;
    if (positionInCycle >= elapsed && positionInCycle < elapsed + itemDurationMs) {
      return item;
    }
    elapsed += itemDurationMs;
  }

  // Fallback: return first item
  return activeItems[0];
};

/**
 * Get the next rotation time (when the current item expires)
 * @param {Array} scheduleItems
 * @returns {Date|null}
 */
const getNextRotationTime = (scheduleItems) => {
  if (!scheduleItems || scheduleItems.length === 0) return null;

  const now = new Date();
  const activeItems = scheduleItems.filter((item) => {
    if (item.status !== 'approved') return false;
    if (!item.start_time || !item.end_time) return false;
    const start = new Date(item.start_time);
    const end = new Date(item.end_time);
    return now >= start && now <= end;
  });

  if (activeItems.length === 0) return null;

  const totalCycleMs = activeItems.reduce((sum, item) => sum + item.duration * 60 * 1000, 0);
  if (totalCycleMs === 0) return null;

  const nowMs = now.getTime();
  const positionInCycle = nowMs % totalCycleMs;

  let elapsed = 0;
  for (const item of activeItems) {
    const itemDurationMs = item.duration * 60 * 1000;
    elapsed += itemDurationMs;
    if (positionInCycle < elapsed) {
      // This is the current item; it expires at: now + remaining
      const remaining = elapsed - positionInCycle;
      return new Date(nowMs + remaining);
    }
  }

  return null;
};

module.exports = { getActiveContentFromSchedule, getNextRotationTime };
