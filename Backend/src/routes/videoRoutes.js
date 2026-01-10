const express = require('express');
const { uploadVideo, getVideos, getVideo, streamVideo, getMyVideos, deleteVideo } = require('../controllers/videoController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();


router.get('/stream/:id', streamVideo);

router.use(protect);

router.get('/my-videos', getMyVideos);

router.route('/')
    .get(getVideos);

router.route('/:id')
    .get(getVideo)
    .delete(deleteVideo);

router.route('/upload')
    .post(upload.single('video'), uploadVideo);

module.exports = router;
