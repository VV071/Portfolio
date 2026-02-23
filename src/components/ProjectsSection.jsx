import { useState, Suspense } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Github } from 'lucide-react';
import ProjectScene from './ProjectScene';
import './ProjectsSection.css';

export default function ProjectsSection({ projects }) {
    const [hoveredIdx, setHoveredIdx] = useState(null);

    return (
        <section className="projects-section">
            <motion.h2
                className="section-title"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                Featured Projects
            </motion.h2>

            <div className="projects-grid">
                {projects.map((project, index) => (
                    <motion.div
                        key={project.id}
                        className="project-card glass-card"
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        whileHover={{ y: -10 }}
                        onMouseEnter={() => setHoveredIdx(index)}
                        onMouseLeave={() => setHoveredIdx(null)}
                    >
                        {/* Three.js scene replacing static thumbnail */}
                        <div className="project-image project-three-canvas">
                            {project.videoUrl && hoveredIdx === index ? (
                                <video
                                    src={project.videoUrl}
                                    className="project-video-overlay"
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                />
                            ) : (
                                <Suspense fallback={
                                    <div className="project-canvas-fallback" />
                                }>
                                    <ProjectScene
                                        index={index}
                                        hover={hoveredIdx === index}
                                    />
                                </Suspense>
                            )}
                        </div>

                        <div className="project-content">
                            <h3>{project.name}</h3>
                            <p>{project.description}</p>
                            <div className="tech-stack">
                                {project.techStack.map((tech, i) => (
                                    <span key={i} className="tech-tag">{tech}</span>
                                ))}
                            </div>
                            <div className="project-links">
                                {project.liveUrl && (
                                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="project-link">
                                        <ExternalLink size={18} />
                                        Live
                                    </a>
                                )}
                                {project.githubUrl && (
                                    <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="project-link">
                                        <Github size={18} />
                                        Code
                                    </a>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}
