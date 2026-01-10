const express = require('express');
const { uploadVideo, getVideos, getVideo, streamVideo } = require('../controllers/videoController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();


router.get('/stream/:id', streamVideo);

router.use(protect);

router.route('/')
    .get(getVideos);

router.route('/:id')
    .get(getVideo);

router.route('/upload')
    .post(authorize('editor', 'admin'), upload.single('video'), uploadVideo);

module.exports = router;
