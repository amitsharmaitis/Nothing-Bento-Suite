import React, { useEffect, useRef } from 'react';

interface AnalogClockCanvasProps {
  size?: number;
  timeZone?: string;
  className?: string;
}

export const AnalogClockCanvas: React.FC<AnalogClockCanvasProps> = ({
  size = 112,
  timeZone,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;
      const radius = size / 2 - 2;

      // Matte dark dial
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(27, 28, 30, 0.86)';
      ctx.fill();

      // 60 white ticks
      for (let i = 0; i < 60; i++) {
        const angle = ((i * 6 - 90) * Math.PI) / 180;
        const isMajor = i % 5 === 0;
        const rOuter = radius * 0.9;
        const rInner = radius * (isMajor ? 0.77 : 0.84);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
        ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
        ctx.strokeStyle = isMajor ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.38)';
        ctx.lineWidth = isMajor ? 1.8 : 1;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      const now = new Date();
      let hours = now.getHours() % 12;
      let minutes = now.getMinutes();
      let seconds = now.getSeconds() + now.getMilliseconds() / 1000;

      if (timeZone) {
        const parts = new Intl.DateTimeFormat('en-US', {
          hour: 'numeric',
          minute: 'numeric',
          second: 'numeric',
          hour12: false,
          timeZone,
        }).formatToParts(now);
        hours = Number(parts.find((p) => p.type === 'hour')?.value ?? hours) % 12;
        minutes = Number(parts.find((p) => p.type === 'minute')?.value ?? minutes);
        seconds = Number(parts.find((p) => p.type === 'second')?.value ?? seconds);
      }

      const minFloat = minutes + seconds / 60;
      const hrFloat = hours + minFloat / 60;

      // White hour hand
      const hrAngle = ((hrFloat * 30 - 90) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(hrAngle) * radius * 0.47, cy + Math.sin(hrAngle) * radius * 0.47);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = radius * 0.085;
      ctx.lineCap = 'round';
      ctx.stroke();

      // White minute hand
      const minAngle = ((minFloat * 6 - 90) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(minAngle) * radius * 0.69, cy + Math.sin(minAngle) * radius * 0.69);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = radius * 0.055;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Red second hand with dot near tip
      const secAngle = ((seconds * 6 - 90) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(secAngle) * radius * 0.75, cy + Math.sin(secAngle) * radius * 0.75);
      ctx.strokeStyle = '#D71921';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(
        cx + Math.cos(secAngle) * radius * 0.64,
        cy + Math.sin(secAngle) * radius * 0.64,
        Math.max(2.5, radius * 0.06),
        0,
        Math.PI * 2
      );
      ctx.fillStyle = '#D71921';
      ctx.fill();

      // Center cap
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(2, radius * 0.045), 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, [size, timeZone]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size }}
      className={className}
      aria-label="Analog clock"
    />
  );
};
