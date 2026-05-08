const progressService = require('./progress.service');

class ProgressController {
  async markComplete(req, res) {
    try {
      const { userId, courseId, materialId } = req.body;
      if (!userId || !courseId || !materialId) {
        return res.status(400).json({ message: 'userId, courseId, and materialId are required' });
      }
      const result = await progressService.markComplete(userId, courseId, materialId);
      return res.status(200).json(result);
    } catch (error) {
      console.error('Error marking progress complete:', error);
      return res.status(500).json({ message: error.message || 'Internal server error' });
    }
  }

  async getCourseProgress(req, res) {
    try {
      const { courseId, userId } = req.params;
      if (!courseId || !userId) {
        return res.status(400).json({ message: 'courseId and userId are required' });
      }
      const result = await progressService.getCourseProgress(courseId, userId);
      return res.status(200).json(result);
    } catch (error) {
      console.error('Error getting course progress:', error);
      return res.status(500).json({ message: error.message || 'Internal server error' });
    }
  }
}

module.exports = new ProgressController();
