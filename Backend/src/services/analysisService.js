const Video = require('../models/Video');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { GoogleAIFileManager } = require("@google/generative-ai/server");
const fs = require('fs');
const path = require('path');
const axios = require('axios');
require('dotenv').config();

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const fileManager = new GoogleAIFileManager(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

class AnalysisService {
    async startAnalysis(videoId) {
        console.log(`[AnalysisService] Starting AI analysis for video: ${videoId}`);
        const video = await Video.findById(videoId);
        if (!video) return;

        try {
            // 1. Set Status to Processing
            await Video.findByIdAndUpdate(videoId, { sensitivityStatus: 'PROCESSING' });

            // 2. Download Video to Temp
            console.log(`[AnalysisService] ⬇️  Downloading video from Cloudinary...`);
            // Fix: Flatten cloud folder path (e.g. "videos/abc" -> "videos_abc")
            const safeFilename = video.filename.replace(/\//g, '_');
            const tempFilePath = path.join(__dirname, '../../temp', `${videoId}_${safeFilename}`);

            const downloadStartTime = Date.now();
            await this.downloadVideo(video.url, tempFilePath);
            console.log(`[AnalysisService] ✅ Download complete in ${(Date.now() - downloadStartTime) / 1000}s`);

            // 3. Upload to Gemini
            const uploadResult = await fileManager.uploadFile(tempFilePath, {
                mimeType: "video/mp4",
                displayName: video.title,
            });
            console.log(`[AnalysisService] Uploaded to Gemini: ${uploadResult.file.uri}`);

            // 4. Wait for processing
            await this.waitForProcessing(uploadResult.file.name);

            // 5. Generate Content
            const result = await model.generateContent([
                {
                    fileData: {
                        mimeType: uploadResult.file.mimeType,
                        fileUri: uploadResult.file.uri
                    }
                },
                { text: "Analyze this video for violence, nudity, or copyright violations. Return JSON with format: { \"status\": \"SAFE\" | \"FLAGGED\", \"reason\": \"string\" }" }
            ]);

            const response = result.response.text();
            console.log(`[AnalysisService] AI Response: ${response}`);

            // Clean/Parse JSON (handling potential markdown blocks)
            const cleanJson = response.replace(/```json|```/g, '').trim();
            const analysis = JSON.parse(cleanJson);

            // 6. Update DB
            await Video.findByIdAndUpdate(videoId, {
                sensitivityStatus: analysis.status,
                // You could store 'reason' if you added a field for it
            });

            // 7. Cleanup
            fs.unlinkSync(tempFilePath);
            console.log(`[AnalysisService] Analysis Complete: ${analysis.status}`);

        } catch (error) {
            console.error(`[AnalysisService] Analysis Failed: ${error.message}`);
            await Video.findByIdAndUpdate(videoId, { sensitivityStatus: 'FLAGGED' }); // Default to flagged on error for safety
        }
    }

    async downloadVideo(url, dest) {
        const writer = fs.createWriteStream(dest);
        const response = await axios({
            url,
            method: 'GET',
            responseType: 'stream'
        });
        response.data.pipe(writer);
        return new Promise((resolve, reject) => {
            writer.on('finish', resolve);
            writer.on('error', reject);
        });
    }

    async waitForProcessing(name) {
        let file = await fileManager.getFile(name);
        while (file.state === "PROCESSING") {
            process.stdout.write(".");
            await new Promise((resolve) => setTimeout(resolve, 2000)); // Sleep 2s
            file = await fileManager.getFile(name);
        }
        if (file.state === "FAILED") {
            throw new Error("Video processing failed.");
        }
    }
}

module.exports = new AnalysisService();
