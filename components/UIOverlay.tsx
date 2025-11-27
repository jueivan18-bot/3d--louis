import React from 'react';
import { EngineConfig, ParticleMode } from '../types';

interface UIOverlayProps {
  config: EngineConfig;
  setConfig: React.Dispatch<React.SetStateAction<EngineConfig>>;
  fps: number;
}

const UIOverlay: React.FC<UIOverlayProps> = ({ config, setConfig, fps }) => {
  
  const handleChange = (key: keyof EngineConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none p-6 flex flex-col justify-between z-10">
      
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-cyan-400 text-2xl font-bold tracking-widest uppercase drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]">
            Gemini_3 // Engine
          </h1>
          <p className="text-xs text-cyan-800 mt-1 uppercase">Real-time Particle Skeletonization</p>
        </div>
        <div className="text-right">
          <div className="text-cyan-500 text-sm font-mono">{fps} FPS</div>
          <div className="flex gap-2 mt-2">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
            <span className="text-xs text-red-500 uppercase">Live Input</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="pointer-events-auto max-w-sm bg-black/40 backdrop-blur-md border border-cyan-900/50 p-4 rounded-lg self-end lg:self-start mt-auto lg:mt-0">
        <h3 className="text-cyan-500 text-xs font-bold uppercase mb-4 border-b border-cyan-900/50 pb-2">Parameter Injection</h3>
        
        {/* Mode Selector */}
        <div className="mb-4">
          <label className="text-cyan-700 text-xs uppercase block mb-2">Render Mode</label>
          <div className="flex gap-2">
            {Object.values(ParticleMode).map((m) => (
              <button
                key={m}
                onClick={() => handleChange('mode', m)}
                className={`flex-1 py-1 px-2 text-[10px] uppercase border transition-all ${
                  config.mode === m 
                  ? 'border-cyan-400 bg-cyan-900/30 text-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.3)]' 
                  : 'border-cyan-900/30 text-cyan-800 hover:border-cyan-700'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-xs text-cyan-600 mb-1">
              <span>Particle Density</span>
              <span>{config.particleCount}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="15000"
              step="1000"
              value={config.particleCount}
              onChange={(e) => handleChange('particleCount', parseInt(e.target.value))}
              className="w-full h-1 bg-cyan-900/30 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-cyan-600 mb-1">
              <span>Spread / Volume</span>
              <span>{config.spread.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="5.0"
              step="0.1"
              value={config.spread}
              onChange={(e) => handleChange('spread', parseFloat(e.target.value))}
              className="w-full h-1 bg-cyan-900/30 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          <div>
             <div className="flex justify-between text-xs text-cyan-600 mb-1">
              <span>Particle Size</span>
              <span>{config.particleSize.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="2"
              max="20"
              step="0.5"
              value={config.particleSize}
              onChange={(e) => handleChange('particleSize', parseFloat(e.target.value))}
              className="w-full h-1 bg-cyan-900/30 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>
        </div>

        {/* Color Picker */}
        <div className="mt-4">
          <label className="text-cyan-700 text-xs uppercase block mb-2">Core Emission</label>
          <div className="flex gap-2">
            {['#22d3ee', '#f472b6', '#a3e635', '#fbbf24', '#ffffff'].map(color => (
              <button
                key={color}
                onClick={() => handleChange('color', color)}
                className={`w-6 h-6 rounded-full border border-white/10 transition-transform hover:scale-110 ${
                   config.color === color ? 'ring-2 ring-white ring-offset-1 ring-offset-black' : ''
                }`}
                style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UIOverlay;
