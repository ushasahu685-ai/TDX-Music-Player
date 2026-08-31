import React, { useEffect, useRef } from 'react';
import { WebAudioEngine } from '../audio/AudioEngine';

interface SpectrumVisualizerProps {
  isPlaying: boolean;
  colorScheme?: 'amber' | 'cyan' | 'rainbow';
}

export const SpectrumVisualizer: React.FC<SpectrumVisualizerProps> = ({
  isPlaying,
  colorScheme = 'amber',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const engine = WebAudioEngine.getInstance();
    const bufferLength = 128;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);

      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      if (isPlaying) {
        engine.getFftData(dataArray);
      } else {
        // Flat line when stopped
        dataArray.fill(0);
      }

      // Draw subtle grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let y = height * 0.25; y < height; y += height * 0.25) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw frequency spectrum bars
      const barCount = 64;
      const barWidth = (width / barCount) - 1.5;

      for (let i = 0; i < barCount; i++) {
        // Logarithmic frequency bin mapping
        const binIndex = Math.floor(Math.pow(i / barCount, 1.4) * (bufferLength - 1));
        const value = dataArray[binIndex] || 0;
        const percent = value / 255;
        const barHeight = Math.max(2, percent * (height - 12));

        const x = i * (barWidth + 1.5);
        const y = height - barHeight;

        // Gradient color for hardware amber & cyan
        const gradient = ctx.createLinearGradient(0, height, 0, 0);
        if (colorScheme === 'cyan') {
          gradient.addColorStop(0, '#003344');
          gradient.addColorStop(0.6, '#00E5FF');
          gradient.addColorStop(1, '#80F0FF');
        } else {
          // Hardware Specialist Amber Gold
          gradient.addColorStop(0, '#331D00');
          gradient.addColorStop(0.6, '#F2A20C');
          gradient.addColorStop(1, '#FFE08A');
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, [2, 2, 0, 0]);
        ctx.fill();

        // Peak cap highlight
        if (percent > 0.08) {
          ctx.fillStyle = colorScheme === 'cyan' ? '#FFFFFF' : '#FFFFFF';
          ctx.fillRect(x, Math.max(0, y - 2), barWidth, 1.5);
        }
      }
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, colorScheme]);

  return (
    <div className="w-full bg-[#111111] rounded-lg p-3 border border-white/5 shadow-inner">
      <div className="flex items-center justify-between text-[10px] font-mono text-white/40 mb-2">
        <span className="flex items-center gap-1.5 text-[#F2A20C] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#F2A20C] animate-pulse" />
          128-BAND DISCRETE FFT SPECTRUM ANALYZER
        </span>
        <div className="flex gap-3 text-white/30">
          <span>31Hz</span>
          <span>250Hz</span>
          <span>1kHz</span>
          <span>4kHz</span>
          <span>16kHz</span>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        width={720}
        height={100}
        className="w-full h-24 rounded bg-black/90 border border-white/5"
      />
    </div>
  );
};
