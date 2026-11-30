import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  hue: number;
  type: 'orb' | 'sparkle' | 'dust';
  pulseSpeed: number;
}

interface TrailParticle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  opacity: number;
  hue: number;
  life: number;
  maxLife: number;
}

interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
}

interface Jellyfish {
  x: number;
  y: number;
  size: number;
  speedY: number;
  floatOffset: number;
  hue: number;
  tentacleCount: number;
}

interface Bubble {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  wobbleSpeed: number;
  opacity: number;
}


export const OceanCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouseX = width / 2;
    let mouseY = height / 2;
    let targetMouseX = width / 2;
    let targetMouseY = height / 2;
    let prevMouseX = width / 2;
    let prevMouseY = height / 2;
    let isHoveringInteractive = false;

    const trailParticles: TrailParticle[] = [];
    const waterRipples: WaterRipple[] = [];

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = e.clientX;
      targetMouseY = e.clientY;

      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'BUTTON' || target.tagName === 'A' || target.tagName === 'INPUT' || target.closest('button') || target.closest('a'))) {
        isHoveringInteractive = true;
      } else {
        isHoveringInteractive = false;
      }

      const dx = targetMouseX - prevMouseX;
      const dy = targetMouseY - prevMouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 2) {
        const count = Math.min(4, Math.floor(dist / 5) + 1);
        for (let i = 0; i < count; i++) {
          trailParticles.push({
            x: targetMouseX + (Math.random() - 0.5) * 8,
            y: targetMouseY + (Math.random() - 0.5) * 8,
            radius: Math.random() * 2.8 + 1.2,
            vx: (Math.random() - 0.5) * 1.5 - dx * 0.1,
            vy: (Math.random() - 0.5) * 1.5 - dy * 0.1 - 0.5,
            opacity: Math.random() * 0.6 + 0.4,
            hue: Math.random() > 0.4 ? 190 : 170,
            life: 0,
            maxLife: Math.floor(Math.random() * 25 + 20),
          });
        }
      }

      if (dist > 18 && Math.random() > 0.4) {
        waterRipples.push({
          x: targetMouseX,
          y: targetMouseY,
          radius: 4,
          maxRadius: Math.random() * 45 + 30,
          opacity: 0.6,
        });
      }

      prevMouseX = targetMouseX;
      prevMouseY = targetMouseY;
    };

    const handleClick = (e: MouseEvent) => {
      const isMobile = width < 768;
      waterRipples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 3,
        maxRadius: isMobile ? 20 : 32,
        opacity: 0.6,
      });

      const burstCount = isMobile ? 5 : 8;
      for (let i = 0; i < burstCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 2 + 1;
        trailParticles.push({
          x: e.clientX,
          y: e.clientY,
          radius: Math.random() * 1.5 + 0.8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          opacity: 0.7,
          hue: Math.random() > 0.5 ? 190 : 210,
          life: 0,
          maxLife: 20,
        });
      }
    };

    const handleTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        targetMouseX = touch.clientX;
        targetMouseY = touch.clientY;

        const target = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement | null;
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A' || target.tagName === 'INPUT' || target.closest('button') || target.closest('a'))) {
          isHoveringInteractive = true;
        } else {
          isHoveringInteractive = false;
        }
      }
    };

    const handleTouchEnd = () => {
      isHoveringInteractive = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);
    window.addEventListener('touchstart', handleTouch, { passive: true });
    window.addEventListener('touchmove', handleTouch, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    // Multi-Layered Floating Bioluminescent Background Particles (130 particles)
    const particleCount = Math.min(130, Math.floor(width / 11));
    const particles: Particle[] = Array.from({ length: particleCount }, () => {
      const rand = Math.random();
      let type: 'orb' | 'sparkle' | 'dust' = 'sparkle';
      let radius = Math.random() * 2.2 + 0.8;
      
      if (rand < 0.15) {
        type = 'orb';
        radius = Math.random() * 5 + 3.5;
      } else if (rand > 0.7) {
        type = 'dust';
        radius = Math.random() * 1.2 + 0.4;
      }

      const x = Math.random() * width;
      const y = Math.random() * height;

      return {
        x,
        y,
        baseX: x,
        baseY: y,
        radius,
        speedY: -(Math.random() * 0.4 + 0.15),
        speedX: (Math.random() - 0.5) * 0.35,
        opacity: type === 'orb' ? Math.random() * 0.4 + 0.2 : Math.random() * 0.7 + 0.3,
        hue: Math.random() > 0.45 ? 188 : (Math.random() > 0.5 ? 170 : 215),
        type,
        pulseSpeed: Math.random() * 2 + 1,
      };
    });

    // Procedural Bioluminescent Jellyfish (1 single jellyfish at upper-right matching reference image)
    const jellyfishList: Jellyfish[] = [
      {
        x: width * 0.88,
        y: height * 0.22,
        size: 22,
        speedY: -0.12,
        floatOffset: 15,
        hue: 190,
        tentacleCount: 6,
      },
    ];

    // Rising Ocean Bubbles (35 bubbles)
    const bubbles: Bubble[] = Array.from({ length: 35 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 3.5 + 1.2,
      speedY: -(Math.random() * 0.8 + 0.3),
      wobbleSpeed: Math.random() * 3 + 1,
      opacity: Math.random() * 0.5 + 0.25,
    }));


    let time = 0;
    const render = () => {
      time += 0.015;

      mouseX += (targetMouseX - mouseX) * 0.1;
      mouseY += (targetMouseY - mouseY) * 0.1;

      ctx.clearRect(0, 0, width, height);

      // Render Subsea Light Ray Refractions
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 3; i++) {
        const waveY = Math.sin(time + i * 2) * 20 + 40;
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, `rgba(0, 240, 255, ${0.05 - i * 0.01})`);
        gradient.addColorStop(0.5, `rgba(0, 180, 216, ${0.02 - i * 0.005})`);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, waveY);
        ctx.quadraticCurveTo(width / 2, waveY + 50 * Math.cos(time + i), width, waveY);
        ctx.lineTo(width, 0);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();


      // Render Procedural Bioluminescent Jellyfish
      jellyfishList.forEach((jelly) => {
        jelly.y += jelly.speedY;
        const jellyX = jelly.x + Math.sin(time + jelly.floatOffset) * 15;
        const pulse = 1 + Math.sin(time * 2.5 + jelly.floatOffset) * 0.12;

        if (jelly.y < -60) {
          jelly.y = height + 40;
          jelly.x = width * (0.82 + Math.random() * 0.1);
        }

        ctx.save();
        // Jellyfish Umbrella Bell Cap
        ctx.beginPath();
        ctx.arc(jellyX, jelly.y, jelly.size * pulse, Math.PI, 0, false);
        ctx.quadraticCurveTo(jellyX, jelly.y + jelly.size * 0.3 * pulse, jellyX - jelly.size * pulse, jelly.y);
        ctx.fillStyle = `hsla(${jelly.hue}, 100%, 75%, 0.3)`;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 15;
        ctx.fill();
        ctx.strokeStyle = `hsla(${jelly.hue}, 100%, 85%, 0.6)`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Jellyfish Tentacles
        for (let t = 0; t < jelly.tentacleCount; t++) {
          const tx = jellyX - jelly.size * 0.7 + (t / (jelly.tentacleCount - 1)) * (jelly.size * 1.4);
          ctx.beginPath();
          ctx.moveTo(tx, jelly.y);
          ctx.quadraticCurveTo(
            tx + Math.sin(time * 3 + t + jelly.floatOffset) * 8,
            jelly.y + jelly.size * 1.2,
            tx + Math.sin(time * 2 + t) * 12,
            jelly.y + jelly.size * 2.2
          );
          ctx.strokeStyle = `hsla(${jelly.hue}, 100%, 80%, 0.35)`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();
      });

      // Render Rising Ocean Bubbles
      bubbles.forEach((b) => {
        b.y += b.speedY;
        const bubbleX = b.x + Math.sin(time * b.wobbleSpeed + b.y * 0.05) * 6;

        if (b.y < -10) {
          b.y = height + 10;
          b.x = Math.random() * width;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(bubbleX, b.y, b.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 240, 255, ${b.opacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        // Inner highlight
        ctx.beginPath();
        ctx.arc(bubbleX - b.radius * 0.3, b.y - b.radius * 0.3, b.radius * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${b.opacity * 0.8})`;
        ctx.fill();
        ctx.restore();
      });

      // Render Expanding Water Ripples
      for (let i = waterRipples.length - 1; i >= 0; i--) {
        const r = waterRipples[i];
        r.radius += 1.6;
        r.opacity *= 0.94;

        if (r.opacity < 0.02 || r.radius >= r.maxRadius) {
          waterRipples.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 240, 255, ${r.opacity * 0.7})`;
        ctx.lineWidth = 1.8;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.restore();
      }

      // Render Bioluminescent Plankton Particles
      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += Math.sin(time + p.y * 0.01) * p.speedX;

        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 200;

        if (dist < maxDist) {
          const force = (1 - dist / maxDist) * 2.2;
          p.x -= (dx / dist) * force;
          p.y -= (dy / dist) * force;
        }

        if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

        const currentOpacity = p.opacity * (0.7 + 0.3 * Math.sin(time * p.pulseSpeed + p.x));

        if (p.type === 'orb') {
          const radialGlow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2.5);
          radialGlow.addColorStop(0, `hsla(${p.hue}, 100%, 75%, ${currentOpacity})`);
          radialGlow.addColorStop(0.6, `hsla(${p.hue}, 100%, 60%, ${currentOpacity * 0.4})`);
          radialGlow.addColorStop(1, 'transparent');
          ctx.fillStyle = radialGlow;
        } else {
          ctx.fillStyle = `hsla(${p.hue}, 100%, 78%, ${currentOpacity})`;
          ctx.shadowColor = '#00f0ff';
          ctx.shadowBlur = p.type === 'sparkle' ? 12 : 5;
        }

        ctx.fill();
        ctx.restore();
      });

      // Render Hydro-Sonar Pulse Waves (Expanding Radar Beams)
      for (let s = 0; s < 2; s++) {
        const sonarRadius = ((time * 45 + s * 180) % (width * 0.45));
        const sonarOpacity = Math.max(0, (1 - sonarRadius / (width * 0.45)) * 0.25);
        ctx.save();
        ctx.beginPath();
        ctx.arc(width / 2, height * 0.9, sonarRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 240, 255, ${sonarOpacity})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      // Render Distant Bioluminescent Manta Ray Silhouette
      const rayTime = time * 0.35;
      const rayX = ((rayTime * 60) % (width + 400)) - 200;
      const rayY = height * 0.65 + Math.sin(rayTime * 0.8) * 35;
      const wingFlap = Math.sin(time * 1.8) * 14;

      ctx.save();
      ctx.beginPath();
      // Manta Ray Body & Diamond Wings
      ctx.moveTo(rayX, rayY);
      ctx.quadraticCurveTo(rayX + 35, rayY - 25 - wingFlap, rayX + 75, rayY - 35 - wingFlap); // Left Wing
      ctx.quadraticCurveTo(rayX + 45, rayY + 15, rayX, rayY + 50); // Body Bottom
      ctx.quadraticCurveTo(rayX - 45, rayY + 15, rayX - 75, rayY - 35 - wingFlap); // Right Wing
      ctx.quadraticCurveTo(rayX - 35, rayY - 25 - wingFlap, rayX, rayY);
      ctx.closePath();

      ctx.fillStyle = 'rgba(0, 240, 255, 0.08)';
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.stroke();

      // Manta Ray Tail
      ctx.beginPath();
      ctx.moveTo(rayX, rayY + 50);
      ctx.quadraticCurveTo(rayX + Math.sin(time * 2) * 12, rayY + 95, rayX, rayY + 130);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Render Plankton Constellation Light Threads (Connecting Nearby Stars)
      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          const pdx = p1.x - p2.x;
          const pdy = p1.y - p2.y;
          const pdist = Math.sqrt(pdx * pdx + pdy * pdy);

          if (pdist < 85) {
            const lineOpacity = (1 - pdist / 85) * 0.15;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(0, 240, 255, ${lineOpacity})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // Render Bioluminescent Cursor Trail Motes
      for (let i = trailParticles.length - 1; i >= 0; i--) {
        const tp = trailParticles[i];
        tp.x += tp.vx;
        tp.y += tp.vy;
        tp.life++;
        const lifeRatio = 1 - tp.life / tp.maxLife;

        if (tp.life >= tp.maxLife || lifeRatio <= 0) {
          trailParticles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, tp.radius * lifeRatio, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${tp.hue}, 100%, 75%, ${tp.opacity * lifeRatio})`;
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.restore();
      }

      // Render Interactive Cursor Follower Aura Ring
      ctx.save();
      const isMobile = width < 768;
      const baseRadius = isMobile ? 3 : 4.5;
      const hoverRadius = isMobile ? 4.5 : 6.5;
      const auraRadius = isHoveringInteractive ? hoverRadius : baseRadius;
      const glowScale = isMobile ? 1.25 : 1.35;

      const auraGradient = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, auraRadius * glowScale);
      auraGradient.addColorStop(0, `rgba(0, 240, 255, ${isHoveringInteractive ? 0.3 : 0.15})`);
      auraGradient.addColorStop(0.5, `rgba(0, 180, 216, ${isHoveringInteractive ? 0.1 : 0.03})`);
      auraGradient.addColorStop(1, 'transparent');

      ctx.beginPath();
      ctx.arc(mouseX, mouseY, auraRadius * glowScale, 0, Math.PI * 2);
      ctx.fillStyle = auraGradient;
      ctx.fill();

      // Sharp Core Ring Pointer
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, auraRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 240, 255, ${isHoveringInteractive ? 0.85 : 0.5})`;
      ctx.lineWidth = 1;
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = isHoveringInteractive ? (isMobile ? 4 : 6) : (isMobile ? 2 : 3);
      ctx.stroke();

      // Subtle Center Point Dot
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, isMobile ? 1 : 1.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 240, 255, ${isHoveringInteractive ? 0.9 : 0.6})`;
      ctx.fill();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('touchstart', handleTouch);
      window.removeEventListener('touchmove', handleTouch);
      window.removeEventListener('touchend', handleTouchEnd);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <>
      {/* Rich Photorealistic Ocean Background Image Layer with Vibrant Bioluminescence */}
      <div 
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-75 mix-blend-screen scale-105 transition-opacity duration-1000 animate-pulse-glow"
        style={{ backgroundImage: `url('https://res.cloudinary.com/dkh8sjjw4/image/upload/v1789220025/ocean_bg.jpg')` }}
      />
      {/* Vignette Overlay for Deep Ocean Atmosphere */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[radial-gradient(ellipse_at_center,_transparent_0%,_#010612_80%)] opacity-75" />
      {/* Canvas Layer */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-0"
      />
    </>
  );
};



