const pool = require('../config/db');

class ContentModel {
  static async create({ title, description, subject, fileUrl, filePath, fileType, fileSize, uploadedBy, startTime, endTime, rotationDuration }) {
    const result = await pool.query(
      `INSERT INTO content (title, description, subject, file_url, file_path, file_type, file_size, uploaded_by, start_time, end_time, rotation_duration)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [title, description, subject, fileUrl, filePath, fileType, fileSize, uploadedBy, startTime || null, endTime || null, rotationDuration || 5]
    );
    return result.rows[0];
  }

  static async findById(id) {
    const result = await pool.query(
      `SELECT c.*, u.name as uploader_name, u.email as uploader_email,
              p.name as approver_name
       FROM content c
       JOIN users u ON c.uploaded_by = u.id
       LEFT JOIN users p ON c.approved_by = p.id
       WHERE c.id = $1`,
      [id]
    );
    return result.rows[0] || null;
  }

  static async findAll({ status, subject, uploadedBy, page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const conditions = [];
    const values = [];
    let idx = 1;

    if (status) { conditions.push(`c.status = $${idx++}`); values.push(status); }
    if (subject) { conditions.push(`LOWER(c.subject) = LOWER($${idx++})`); values.push(subject); }
    if (uploadedBy) { conditions.push(`c.uploaded_by = $${idx++}`); values.push(uploadedBy); }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM content c ${where}`,
      values
    );
    const total = parseInt(countResult.rows[0].count);

    values.push(limit, offset);
    const result = await pool.query(
      `SELECT c.*, u.name as uploader_name
       FROM content c
       JOIN users u ON c.uploaded_by = u.id
       ${where}
       ORDER BY c.created_at DESC
       LIMIT $${idx++} OFFSET $${idx++}`,
      values
    );

    return { data: result.rows, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  static async updateStatus(id, { status, rejectionReason, approvedBy }) {
    const result = await pool.query(
      `UPDATE content
       SET status = $1,
           rejection_reason = $2,
           approved_by = $3,
           approved_at = CASE WHEN $1 = 'approved' THEN NOW() ELSE NULL END
       WHERE id = $4
       RETURNING *`,
      [status, rejectionReason || null, approvedBy || null, id]
    );
    return result.rows[0] || null;
  }

  // Get approved & currently active content for a teacher, optionally by subject
  static async findLiveContent(teacherId, subject = null) {
    const now = new Date().toISOString();
    const conditions = [
      `c.uploaded_by = $1`,
      `c.status = 'approved'`,
      `c.start_time IS NOT NULL`,
      `c.end_time IS NOT NULL`,
      `c.start_time <= $2`,
      `c.end_time >= $2`
    ];
    const values = [teacherId, now];

    if (subject) {
      conditions.push(`LOWER(c.subject) = LOWER($3)`);
      values.push(subject);
    }

    const result = await pool.query(
      `SELECT c.*, u.name as uploader_name
       FROM content c
       JOIN users u ON c.uploaded_by = u.id
       WHERE ${conditions.join(' AND ')}
       ORDER BY c.subject, c.created_at ASC`,
      values
    );
    return result.rows;
  }

  // Get all approved (for schedule check - includes outside time window)
  static async findApprovedByTeacher(teacherId) {
    const result = await pool.query(
      `SELECT * FROM content WHERE uploaded_by = $1 AND status = 'approved' ORDER BY subject, created_at ASC`,
      [teacherId]
    );
    return result.rows;
  }
}

module.exports = ContentModel;
