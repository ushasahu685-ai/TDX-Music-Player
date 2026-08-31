import React, { useEffect, useRef } from 'react';
import { WebAudioEngine } from '../audio/AudioEngine';

interface OscilloscopeVisualizerProps {
  isPlaying: boolean;
}

export const OscilloscopeVisualizer: React.FC<OscilloscopeVisualizerProps> = ({ isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const engine = WebAudioEngine.getInstance();
    const bufferLength = 256;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // CRT Grid overlay
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < width; x += 40) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += 20) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      if (isPlaying) {
        engine.getTimeDomainData(dataArray);
      } else {
        dataArray.fill(128); // center zero line
      }

      // Waveform line
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#00E5FF';
      ctx.shadowColor = '#00E5FF';
      ctx.shadowBlur = 8;
      ctx.beginPath();

      const sliceWidth = width / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * height) / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        x += sliceWidth;
      }

      ctx.lineTo(width, height / 2);
      ctx.stroke();
      ctx.shadowBlur = 0; // reset shadow
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying]);

  return (
    <div className="w-full bg-[#111111] rounded-lg p-3 border border-white/5 shadow-inner">
      <div className="flex items-center justify-between text-[10px] font-mono text-white/40 mb-2">
        <span className="flex items-center gap-1.5 text-[#00E5FF] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-pulse" />
          REAL-TIME CRT OSCILLOSCOPE WAVEFORM
        </span>
        <span className="text-white/30">AAUDIO 96kHz PCM STREAM</span>
      </div>
      <canvas
        ref={canvasRef}
        width={720}
        height={90}
        className="w-full h-20 rounded bg-black/90 border border-white/5"
      />
    </div>
  );
};
