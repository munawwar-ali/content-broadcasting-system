const pool = require('../config/db');

class ScheduleModel {
  // Get or create a slot for teacher+subject
  static async getOrCreateSlot(teacherId, subject) {
    const existing = await pool.query(
      `SELECT * FROM content_slots WHERE teacher_id = $1 AND LOWER(subject) = LOWER($2)`,
      [teacherId, subject]
    );
    if (existing.rows[0]) return existing.rows[0];

    const created = await pool.query(
      `INSERT INTO content_slots (teacher_id, subject) VALUES ($1, $2) RETURNING *`,
      [teacherId, subject.toLowerCase()]
    );
    return created.rows[0];
  }

  static async upsertSchedule(contentId, slotId, rotationOrder, duration) {
    const result = await pool.query(
      `INSERT INTO content_schedule (content_id, slot_id, rotation_order, duration)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (slot_id, rotation_order) DO UPDATE
         SET content_id = EXCLUDED.content_id, duration = EXCLUDED.duration
       RETURNING *`,
      [contentId, slotId, rotationOrder, duration]
    );
    return result.rows[0];
  }

  static async getScheduleForSlot(slotId) {
    const result = await pool.query(
      `SELECT cs.*, c.title, c.subject, c.file_url, c.file_type, c.description,
              c.start_time, c.end_time, c.status
       FROM content_schedule cs
       JOIN content c ON cs.content_id = c.id
       WHERE cs.slot_id = $1
       ORDER BY cs.rotation_order ASC`,
      [slotId]
    );
    return result.rows;
  }

  static async getSlotByTeacherAndSubject(teacherId, subject) {
    const result = await pool.query(
      `SELECT * FROM content_slots WHERE teacher_id = $1 AND LOWER(subject) = LOWER($2)`,
      [teacherId, subject]
    );
    return result.rows[0] || null;
  }

  static async getAllSlotsForTeacher(teacherId) {
    const result = await pool.query(
      `SELECT * FROM content_slots WHERE teacher_id = $1`,
      [teacherId]
    );
    return result.rows;
  }
}

module.exports = ScheduleModel;
