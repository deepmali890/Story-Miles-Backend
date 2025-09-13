const express = require('express');
const protect = require('../middleware/auth.middleware');
const fileHandle = require('../middleware/multer');
const storyController = require('../controller/travelStory.controller');

const router = express.Router();

router.post('/add-story', protect, fileHandle, storyController.addStory)
router.get('/get-all-story', protect, storyController.getAllStory)
router.get('/search-story', protect, storyController.serachStory)
router.put('/edit-story/:storyId', protect, fileHandle, storyController.editStory)
router.delete('/delete-story/:storyId', protect, storyController.deleteStory)
router.get('/filter-story', protect, storyController.filterStoryByDateRAnge)

module.exports = router;