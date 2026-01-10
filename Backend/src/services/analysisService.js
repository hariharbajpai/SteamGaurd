const Video = require('../models/Video');

class AnalysisService {
    async startAnalysis(videoId) {
        console.log(`[AnalysisService] Starting analysis for video: ${videoId}`);

        try {
            await Video.findByIdAndUpdate(videoId, { sensitivityStatus: 'PROCESSING' });

            setTimeout(async () => {
                await this.completeAnalysis(videoId);
            }, 10000);

        } catch (error) {
            console.error(`[AnalysisService] Error starting analysis: ${error.message}`);
        }
    }

    async completeAnalysis(videoId) {
        try {
            const isSafe = Math.random() > 0.2;
            const status = isSafe ? 'SAFE' : 'FLAGGED';

            console.log(`[AnalysisService] Analysis complete for ${videoId}. Result: ${status}`);

            await Video.findByIdAndUpdate(videoId, {
                sensitivityStatus: status
            });

        } catch (error) {
            console.error(`[AnalysisService] Error completing analysis: ${error.message}`);
        }
    }
}

module.exports = new AnalysisService();
