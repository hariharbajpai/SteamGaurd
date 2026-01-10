import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { Button } from '../components/ui';
import VideoCard from '../components/VideoCard';
import UploadModal from '../components/UploadModal';
import CONFIG from '../config';

const Dashboard = () => {
    const [videos, setVideos] = useState([]);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [isUploadOpen, setIsUploadOpen] = useState(false);

    const fetchVideos = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${CONFIG.API_URL}/api/videos/my-videos`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setVideos(response.data.data);
            console.log("Fetched Videos:", response.data.data); // DEBUG Logs
        } catch (error) {
            console.error("Failed to fetch videos", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (e, videoId) => {
        e.stopPropagation(); // Prevent navigation
        if (!window.confirm("Are you sure you want to delete this video?")) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${CONFIG.API_URL}/api/videos/${videoId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Update UI list
            setVideos(prev => prev.filter(v => v._id !== videoId));
        } catch (error) {
            console.error("Failed to delete video", error);
            alert("Failed to delete video");
        }
    };

    useEffect(() => {
        fetchVideos();

        // Socket Setup
        const token = localStorage.getItem('token');
        const newSocket = io(CONFIG.SOCKET_URL, {
            auth: { token },
            transports: ['websocket'], // Force WebSocket to avoid polling CORS issues
            withCredentials: true
        });

        newSocket.on('videoStatusUpdate', (data) => {
            // data: { videoId, status, progress }
            setVideos(prev => prev.map(v =>
                v._id === data.videoId ? { ...v, status: data.status } : v
            ));
        });

        return () => newSocket.disconnect();
    }, []);

    return (
        <div className="w-full">
            <div className="flex flex-col md:flex-row idems-start md:items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">My Videos</h1>
                    <p className="text-gray-400">Manage and track your video content</p>
                </div>
                <Button onClick={() => setIsUploadOpen(true)}>
                    <Plus className="h-5 w-5" />
                    New Upload
                </Button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--color-neon-blue)] border-t-transparent" />
                </div>
            ) : videos.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-96 bg-[var(--color-dark-surface)]/50 rounded-2xl border border-dashed border-gray-700">
                    <div className="h-16 w-16 mb-4 rounded-full bg-gray-800 flex items-center justify-center text-gray-400">
                        <Plus className="h-8 w-8" />
                    </div>
                    <p className="text-lg font-medium text-white mb-2">No videos yet</p>
                    <p className="text-gray-400 mb-6">Upload your first video to get started</p>
                    <Button onClick={() => setIsUploadOpen(true)}>Upload Video</Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {videos.map(video => (
                        <VideoCard
                            key={video._id}
                            video={video}
                            onClick={() => navigate(`/video/${video._id}`)}
                            onDelete={(e) => handleDelete(e, video._id)}
                        />
                    ))}
                </div>
            )}

            <UploadModal
                isOpen={isUploadOpen}
                onClose={() => setIsUploadOpen(false)}
                onUploadComplete={fetchVideos}
            />
        </div>
    );
};

export default Dashboard;
