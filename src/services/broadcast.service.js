const UserModel = require('../models/user.model');
const ScheduleModel = require('../models/schedule.model');
const { getActiveContentFromSchedule, getNextRotationTime } = require('../utils/scheduler.util');

class BroadcastService {
  /**
   * Get the currently live content for a teacher.
   * If subject is provided, filter to that subject only.
   *
   * Logic:
   * 1. Verify teacher exists.
   * 2. Get all content slots for this teacher (or just the specified subject).
   * 3. For each slot, fetch its schedule and determine the active item via rotation logic.
   * 4. Return active items per subject, or a single item if subject is specified.
   */
  static async getLiveContent(teacherIdentifier, subject = null) {
    // Support lookup by id or by sequential number (teacher-1, teacher-2, etc.)
    let teacher = await UserModel.findById(teacherIdentifier).catch(() => null);

    if (!teacher) {
      // Try numeric lookup: "teacher-1" → nth teacher by creation date
      const match = String(teacherIdentifier).match(/^(\d+)$/);
      if (match) {
        const allTeachers = await UserModel.findAllTeachers();
        const idx = parseInt(match[1]) - 1;
        teacher = allTeachers[idx] || null;
      }
    }

    if (!teacher || teacher.role !== 'teacher') {
      return { available: false, message: 'No content available', teacher: null };
    }

    // Get slots for this teacher
    let slots;
    if (subject) {
      const slot = await ScheduleModel.getSlotByTeacherAndSubject(teacher.id, subject);
      slots = slot ? [slot] : [];
    } else {
      slots = await ScheduleModel.getAllSlotsForTeacher(teacher.id);
    }

    if (slots.length === 0) {
      return { available: false, message: 'No content available', teacher: { id: teacher.id, name: teacher.name } };
    }

    const liveBySubject = [];

    for (const slot of slots) {
      const schedule = await ScheduleModel.getScheduleForSlot(slot.id);

      if (schedule.length === 0) continue;

      const activeItem = getActiveContentFromSchedule(schedule);
      if (!activeItem) continue;

      const nextRotation = getNextRotationTime(schedule);

      liveBySubject.push({
        subject: slot.subject,
        content: {
          id: activeItem.content_id,
          title: activeItem.title,
          description: activeItem.description,
          subject: activeItem.subject,
          file_url: activeItem.file_url,
          file_type: activeItem.file_type,
          rotation_order: activeItem.rotation_order,
          duration_minutes: activeItem.duration,
          active_until: nextRotation,
          window: {
            start_time: activeItem.start_time,
            end_time: activeItem.end_time,
          },
        },
      });
    }

    if (liveBySubject.length === 0) {
      return {
        available: false,
        message: 'No content available',
        teacher: { id: teacher.id, name: teacher.name },
      };
    }

    // If specific subject requested, return single item
    if (subject) {
      return {
        available: true,
        teacher: { id: teacher.id, name: teacher.name },
        subject,
        ...liveBySubject[0],
      };
    }

    return {
      available: true,
      teacher: { id: teacher.id, name: teacher.name },
      live_content: liveBySubject,
    };
  }
}

module.exports = BroadcastService;
