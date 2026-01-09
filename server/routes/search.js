import express from 'express';
import Course from '../models/Course.js';
import Module from '../models/Module.js';
import nlpService from '../services/nlpService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { query, category, level, type = 'all' } = req.query;

    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const keywords = nlpService.extractKeywords(query, 10);
    const detectedLanguage = nlpService.detectLanguage(query);

    let results = { courses: [], modules: [] };

    if (type === 'all' || type === 'courses') {
      const courseQuery = {
        isPublished: true,
        $or: [
          { $text: { $search: query } },
          { tags: { $in: keywords } },
          { title: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } }
        ]
      };

      if (category) courseQuery.category = category;
      if (level) courseQuery.level = level;

      const courses = await Course.find(courseQuery)
        .populate('instructor', 'firstName lastName')
        .limit(20);

      const coursesWithScores = courses.map(course => {
        const courseText = `${course.title} ${course.description} ${course.tags.join(' ')}`;
        const relevanceScore = nlpService.semanticSearch(query, [{ content: courseText }])[0]?.score || 0;
        
        return {
          ...course.toObject(),
          relevanceScore,
          type: 'course'
        };
      });

      results.courses = coursesWithScores.sort((a, b) => b.relevanceScore - a.relevanceScore);
    }

    if (type === 'all' || type === 'modules') {
      const moduleQuery = {
        isPublished: true,
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } }
        ]
      };

      const modules = await Module.find(moduleQuery)
        .populate('courseId', 'title category level')
        .limit(20);

      results.modules = modules.map(module => ({
        ...module.toObject(),
        type: 'module'
      }));
    }

    res.json({
      query,
      detectedLanguage,
      keywords,
      results,
      count: results.courses.length + results.modules.length
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

export default router;
