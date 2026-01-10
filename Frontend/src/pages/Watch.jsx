import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import VideoPlayer from '../components/VideoPlayer';
import { Button } from '../components/ui';
import { ArrowLeft } from 'lucide-react';

import CONFIG from '../config';

const WatchVideo = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [video, setVideo] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVideo = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await axios.get(`${CONFIG.API_URL}/api/videos/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setVideo(response.data.data);
            } catch (error) {
                console.error("Failed to load video", error);
            } finally {
                setLoading(false);
            }
        };

        fetchVideo();
    }, [id]);

    if (loading) return <div className="text-white p-8">Loading...</div>;
    if (!video) return <div className="text-red-400 p-8">Video not found</div>;

    // Use HLS URL or standard URL depending on backend
    // Assuming backend returns `url` or `hlsUrl`
    const videoUrl = video.processedUrl || video.url;

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <Button variant="ghost" onClick={() => navigate('/dashboard')} className="pl-0 gap-1 text-gray-400 hover:text-white">
                <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Button>

            <div className="w-full">
                <VideoPlayer src={videoUrl} poster={video.thumbnail} />
            </div>

            <div className="bg-[var(--color-dark-surface)] p-6 rounded-xl border border-[var(--color-glass-border)]">
                <h1 className="text-2xl font-bold text-white mb-2">{video.title}</h1>
                <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className="capitalize">{video.status}</span>
                </div>
            </div>
        </div>
    );
};

export default WatchVideo;
