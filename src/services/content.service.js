const path = require('path');
const ContentModel = require('../models/content.model');
const ScheduleModel = require('../models/schedule.model');

class ContentService {
  static async uploadContent(teacherId, body, file) {
    if (!file) throw { status: 400, message: 'File is required.' };

    const { title, description, subject, start_time, end_time, rotation_duration } = body;

    const fileUrl = `/uploads/${subject.toLowerCase()}/${path.basename(file.path)}`;

    const content = await ContentModel.create({
      title: title.trim(),
      description: description?.trim() || null,
      subject: subject.trim().toLowerCase(),
      fileUrl,
      filePath: file.path,
      fileType: file.mimetype,
      fileSize: file.size,
      uploadedBy: teacherId,
      startTime: start_time || null,
      endTime: end_time || null,
      rotationDuration: parseInt(rotation_duration) || 5,
    });

    // Auto-create slot and schedule entry
    if (start_time && end_time) {
      const slot = await ScheduleModel.getOrCreateSlot(teacherId, subject.toLowerCase());
      // Get next rotation order for this slot
      const existing = await ScheduleModel.getScheduleForSlot(slot.id);
      const nextOrder = existing.length + 1;
      await ScheduleModel.upsertSchedule(content.id, slot.id, nextOrder, content.rotation_duration);
    }

    return content;
  }

  static async getMyContent(teacherId, filters) {
    return ContentModel.findAll({ ...filters, uploadedBy: teacherId });
  }

  static async getAllContent(filters) {
    return ContentModel.findAll(filters);
  }

  static async getPendingContent() {
    return ContentModel.findAll({ status: 'pending' });
  }

  static async approveOrReject(contentId, principalId, { status, rejection_reason }) {
    const content = await ContentModel.findById(contentId);
    if (!content) throw { status: 404, message: 'Content not found.' };

    if (content.status !== 'pending') {
      throw { status: 400, message: `Content is already ${content.status}.` };
    }

    const updated = await ContentModel.updateStatus(contentId, {
      status,
      rejectionReason: rejection_reason || null,
      approvedBy: status === 'approved' ? principalId : null,
    });

    return updated;
  }

  static async getContentById(contentId) {
    const content = await ContentModel.findById(contentId);
    if (!content) throw { status: 404, message: 'Content not found.' };
    return content;
  }
}

module.exports = ContentService;
