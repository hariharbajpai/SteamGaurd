import React from 'react';
import { Play, Clock, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

const StatusBadge = ({ status }) => {
    const styles = {
        processing: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        completed: 'bg-green-500/20 text-green-400 border-green-500/30',
        failed: 'bg-red-500/20 text-red-400 border-red-500/30',
    };

    const icons = {
        processing: Clock,
        completed: CheckCircle,
        failed: AlertCircle,
    };

    const Icon = icons[status] || Clock;

    return (
        <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status] || styles.processing}`}>
            <Icon className="h-3 w-3" />
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
};

const VideoCard = ({ video, onClick, onDelete }) => {
    return (
        <motion.div
            whileHover={{ y: -5 }}
            className="group relative bg-[var(--color-dark-surface)] border border-[var(--color-glass-border)] rounded-xl overflow-hidden cursor-pointer hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all duration-300"
            onClick={onClick}
        >
            {/* Thumbnail */}
            <div className="aspect-video bg-gray-900 relative overflow-hidden">
                {video.thumbnail ? (
                    <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                        <Play className="h-10 w-10 text-gray-700" />
                    </div>
                )}

                {/* Delete Button */}
                {onDelete && (
                    <button
                        onClick={onDelete}
                        className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-red-500/80 rounded-full text-white/70 hover:text-white transition-all z-10"
                        title="Delete Video"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                )}

                {/* Overlay Play Button */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/40">
                    <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center shadow-lg transform scale-0 group-hover:scale-100 transition-transform duration-300">
                        <Play className="h-6 w-6 text-black fill-black ml-1" />
                    </div>
                </div>

                <div className="absolute bottom-2 right-2">
                    <span className="bg-black/70 text-white text-xs px-2 py-1 rounded-md font-medium">
                        {(() => {
                            if (!video.duration) return '00:00';
                            const mins = Math.floor(video.duration / 60);
                            const secs = Math.floor(video.duration % 60);
                            return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
                        })()}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-white line-clamp-1 group-hover:text-gray-300 transition-colors">{video.title}</h3>
                </div>

                <div className="flex items-center justify-between mt-3">
                    <p className="text-xs text-gray-500">{new Date(video.createdAt || Date.now()).toLocaleDateString()}</p>
                    <StatusBadge status={video.status || 'processing'} />
                </div>
            </div>
        </motion.div>
    );
};

export default VideoCard;
