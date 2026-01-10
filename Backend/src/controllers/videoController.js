const { cloudinary } = require('../config/cloudinary');
const Video = require('../models/Video');
const analysisService = require('../services/analysisService');
const fs = require('fs');

/**
 * Deletes a video from the database and Cloudinary.
 * Only the owner or an admin can perform this action.
 */
exports.deleteVideo = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id);

        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }

        // Authorization check
        if (video.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ success: false, message: 'Not authorized to delete this video' });
        }

        // Clean up external storage (Cloudinary)
        if (video.filename) {
            await cloudinary.uploader.destroy(video.filename, { resource_type: 'video' });
        }

        await video.deleteOne();

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};

/**
 * Streams a video.
 * Redirects to Cloudinary for remote files or streams local files (fallback).
 */
exports.streamVideo = async (req, res, next) => {
    try {
        const video = await Video.findById(req.params.id).select('+path');

        if (!video) {
            return res.status(404).json({ success: false, message: 'Video not found' });
        }

        const videoPath = video.path;

        // Primary: Redirect to Cloudinary URL
        if (videoPath.startsWith('http')) {
            return res.redirect(videoPath);
        }

        // Fallback: Stream from local filesystem (legacy support)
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

/**
 * Uploads a new video.
 * Handles database record creation and initiates AI analysis.
 */
exports.uploadVideo = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No video file provided.' });
        }

        const { title, description } = req.body;
        let videoDuration = 0;

        // Attempt to retrieve video duration from Cloudinary metadata
        try {
            const cloudResource = await cloudinary.api.resource(req.file.filename, { resource_type: 'video', media_metadata: true });
            videoDuration = cloudResource.duration || 0;
        } catch (metadataError) {
            console.warn('Metadata fetch warning: Could not retrieve duration from Cloudinary.');
        }

        // Derive thumbnail URL from video path
        const thumbnail = req.file.path.replace(/\.[^/.]+$/, ".jpg");

        const newVideo = await Video.create({
            title: title || req.file.originalname,
            description,
            filename: req.file.filename, // Cloudinary Public ID
            url: req.file.path,          // Cloudinary Secure URL
            thumbnail: thumbnail,
            path: req.file.path,
            mimetype: req.file.mimetype,
            size: req.file.size,
            duration: videoDuration,
            user: req.user.id
        });

        // Trigger asynchronous AI analysis
        analysisService.startAnalysis(newVideo._id);

        res.status(201).json({
            success: true,
            data: newVideo
        });

    } catch (error) {
        console.error("Upload failed:", error.message);
        next(error);
    }
};

exports.getMyVideos = async (req, res, next) => {
    try {
        const videos = await Video.find({ user: req.user.id });
        res.status(200).json({ success: true, count: videos.length, data: videos });
    } catch (error) {
        next(error);
    }
};

exports.getVideos = async (req, res, next) => {
    try {
        const videos = await Video.find({}).populate('user', 'username');
        res.status(200).json({ success: true, count: videos.length, data: videos });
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

        res.status(200).json({ success: true, data: video });
    } catch (error) {
        next(error);
    }
};
