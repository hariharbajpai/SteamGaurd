const Video = require('../models/Video');
const analysisService = require('../services/analysisService');
const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');


exports.streamVideo = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id).select('+path');

        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }

        const videoPath = video.path;

        if (!fs.existsSync(videoPath)) {
            return res.status(404).json({ success: false, message: 'Video file missing on server' });
        }

        const stat = fs.statSync(videoPath);
        const fileSize = stat.size;
        const range = req.headers.range;

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
            const chunksize = (end - start) + 1;
            const file = fs.createReadStream(videoPath, { start, end });

            const head = {
                'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': video.mimetype,
            };

            res.writeHead(206, head);
            file.pipe(res);
        } else {
            const head = {
                'Content-Length': fileSize,
                'Content-Type': video.mimetype,
            };
            res.writeHead(200, head);
            fs.createReadStream(videoPath).pipe(res);
        }

    } catch (error) {
        next(error);
    }
};


exports.uploadVideo = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No video file provided.' });
        }

        const { title, description } = req.body;
        let videoDuration = 0;

        // Extract metadata using FFmpeg (optional, fails gracefully)
        try {
            videoDuration = await new Promise((resolve, reject) => {
                ffmpeg.ffprobe(req.file.path, (err, metadata) => {
                    if (err) return reject(err);
                    resolve(metadata.format.duration);
                });
            });
        } catch (metadataError) {
            console.warn('Could not extract video duration:', metadataError.message);
        }

        // Create Video Record
        const newVideo = await Video.create({
            title: title || req.file.originalname,
            description,
            filename: req.file.filename,
            url: `/uploads/${req.file.filename}`,
            path: req.file.path,
            mimetype: req.file.mimetype,
            size: req.file.size,
            duration: videoDuration,
            user: req.user.id
        });

        // Delegate to Analysis Service (Process in background)
        analysisService.startAnalysis(newVideo._id);

        res.status(201).json({
            success: true,
            data: newVideo
        });

    } catch (error) {
        // Rollback: Delete file if database insert fails
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        next(error);
    }
};

exports.getVideos = async (req, res, next) => {
    try {
        const videos = await Video.find({}).populate('user', 'username');

        res.status(200).json({
            success: true,
            count: videos.length,
            data: videos
        });
    } catch (error) {
        next(error);
    }
};

exports.getVideo = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id).populate('user', 'username');

        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }

        res.status(200).json({
            success: true,
            data: video
        });
    } catch (error) {
        next(error);
    }
};
