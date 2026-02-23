import { motion } from 'framer-motion';
import { Mail, Phone } from 'lucide-react';
import { SiLinkedin, SiGithub, SiVercel } from 'react-icons/si';
import LogoLoop from './ui/LogoLoop';
import './ContactSection.css';

export default function ContactSection({ personal }) {
    const { email, phone, social } = personal;

    const socialLogos = [
        { node: <SiLinkedin />, title: "LinkedIn", href: social.linkedin || "https://linkedin.com" },
        { node: <SiGithub />, title: "GitHub", href: social.github || "https://github.com" },
        { node: <SiVercel />, title: "Vercel", href: "https://vercel.com" },
    ];

    return (
        <section className="contact-section">
            <motion.div
                className="contact-content glass-card"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
            >
                <h2>Let's Connect</h2>
                <p>Feel free to reach out for collaborations or just a friendly chat!</p>

                <div className="contact-methods">
                    {email && (
                        <a href={`mailto:${email}`} className="contact-method">
                            <Mail size={24} />
                            <span>{email}</span>
                        </a>
                    )}
                    {phone && (
                        <a href={`tel:${phone}`} className="contact-method">
                            <Phone size={24} />
                            <span>{phone}</span>
                        </a>
                    )}
                </div>

                <div className="social-logos-container">
                    <h3>Find me on</h3>
                    <div style={{ height: '80px', position: 'relative', overflow: 'hidden' }}>
                        <LogoLoop
                            logos={socialLogos}
                            speed={50}
                            direction="left"
                            logoHeight={48}
                            gap={80}
                            hoverSpeed={0}
                            scaleOnHover
                            fadeOut
                            fadeOutColor="rgba(10, 10, 15, 0.9)"
                            ariaLabel="Social media profiles"
                        />
                    </div>
                </div>
            </motion.div>
        </section>
    );
}
