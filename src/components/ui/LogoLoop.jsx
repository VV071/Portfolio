import { useEffect, useRef, useState } from 'react';
import './LogoLoop.css';

export default function LogoLoop({
    logos = [],
    speed = 100,
    direction = 'left',
    logoHeight = 60,
    gap = 60,
    hoverSpeed = null,
    scaleOnHover = false,
    fadeOut = false,
    fadeOutColor = '#ffffff',
    ariaLabel = 'Logo carousel',
    useCustomRender = false,
}) {
    const trackRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;

        const currentSpeed = isHovered && hoverSpeed !== null ? hoverSpeed : speed;

        // If currentSpeed is 0, we pause the animation instead of setting it to 'none'
        // which would break the restart logic.
        if (currentSpeed === 0) {
            track.style.animationPlayState = 'paused';
        } else {
            track.style.animationPlayState = 'running';
            const trackWidth = track.scrollWidth / 2;
            const duration = trackWidth / currentSpeed;

            track.style.setProperty('--animation-duration', `${duration}s`);
            track.style.setProperty('--animation-direction', direction === 'right' ? 'reverse' : 'normal');
        }
    }, [speed, direction, hoverSpeed, isHovered]);

    const containerStyle = {
        '--logoloop-gap': `${gap}px`,
        '--logoloop-logoHeight': `${logoHeight}px`,
        '--logoloop-fadeColor': fadeOutColor,
    };

    const containerClasses = [
        'logoloop',
        scaleOnHover && 'logoloop--scale-hover',
        fadeOut && 'logoloop--fade',
    ].filter(Boolean).join(' ');

    return (
        <div
            className={containerClasses}
            style={containerStyle}
            aria-label={ariaLabel}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div ref={trackRef} className="logoloop__track">
                {[...Array(2)].map((_, setIndex) => (
                    <ul key={setIndex} className="logoloop__list" aria-hidden={setIndex === 1}>
                        {logos.map((logo, index) => (
                            <li key={`${setIndex}-${index}`} className="logoloop__item">
                                {logo.href ? (
                                    <a
                                        href={logo.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="logoloop__link"
                                        aria-label={logo.title || logo.alt}
                                    >
                                        {logo.node ? (
                                            <span className="logoloop__node">{logo.node}</span>
                                        ) : (
                                            <img src={logo.src} alt={logo.alt} loading="lazy" />
                                        )}
                                    </a>
                                ) : (
                                    <>
                                        {logo.node ? (
                                            <span className="logoloop__node">{logo.node}</span>
                                        ) : (
                                            <img src={logo.src} alt={logo.alt} loading="lazy" />
                                        )}
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                ))}
            </div>
        </div>
    );
}
