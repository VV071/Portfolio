import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import './VideoModal.css';

export default function VideoModal({ isOpen, onClose, videoUrl, title }) {
    if (!videoUrl) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="video-modal-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                >
                    <motion.div
                        className="video-modal-content"
                        initial={{ scale: 0.9, y: 20, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.9, y: 20, opacity: 0 }}
                        onClick={e => e.stopPropagation()}
                    >
                        <button className="video-modal-close" onClick={onClose}>
                            <X size={24} />
                        </button>

                        <div className="video-modal-header">
                            <h3>{title || 'Showreel'}</h3>
                        </div>

                        <div className="video-modal-body">
                            <video
                                src={videoUrl}
                                controls
                                autoPlay
                                className="modal-video-player"
                            />
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
