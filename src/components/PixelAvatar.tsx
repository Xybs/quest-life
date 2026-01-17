import React from 'react';
import { cn } from '@/lib/utils';

interface PixelAvatarProps {
  bodyColor: string;
  shirtColor: string;
  pantsColor: string;
  shorts: boolean;
  shoesColor: string;
  backgroundColor: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const PixelAvatar: React.FC<PixelAvatarProps> = ({
  bodyColor,
  shirtColor,
  pantsColor,
  shorts,
  shoesColor,
  backgroundColor,
  size = 'lg',
  className,
}) => {
  // Size configurations
  const sizeConfig = {
    sm: { container: 'w-20 h-28', block: 4, gap: 1 },
    md: { container: 'w-32 h-44', block: 6, gap: 1 },
    lg: { container: 'w-48 h-64', block: 8, gap: 2 },
    xl: { container: 'w-64 h-80', block: 10, gap: 2 },
  };

  const config = sizeConfig[size];
  const blockSize = config.block;
  const gap = config.gap;

  // Pixel art style with blocky edges
  const blockStyle = (color: string, width: number, height: number): React.CSSProperties => ({
    backgroundColor: color,
    width: `${width * blockSize}px`,
    height: `${height * blockSize}px`,
    imageRendering: 'pixelated',
    boxShadow: `inset -${blockSize/4}px -${blockSize/4}px 0 rgba(0,0,0,0.2), inset ${blockSize/4}px ${blockSize/4}px 0 rgba(255,255,255,0.1)`,
  });

  return (
    <div 
      className={cn(
        'relative flex items-center justify-center rounded-xl overflow-hidden',
        config.container,
        className
      )}
      style={{ backgroundColor }}
    >
      {/* Grid background pattern for pixel effect */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: `${blockSize}px ${blockSize}px`,
        }}
      />

      {/* Avatar Container */}
      <div className="relative flex flex-col items-center" style={{ gap: `${gap}px` }}>
        {/* Head */}
        <div 
          className="rounded-sm"
          style={blockStyle(bodyColor, 4, 4)}
        >
          {/* Face details */}
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Eyes */}
            <div className="absolute flex gap-1" style={{ top: `${blockSize}px` }}>
              <div 
                className="bg-white rounded-sm"
                style={{ width: `${blockSize * 0.8}px`, height: `${blockSize * 0.8}px` }}
              >
                <div 
                  className="bg-gray-900 rounded-sm"
                  style={{ 
                    width: `${blockSize * 0.5}px`, 
                    height: `${blockSize * 0.5}px`,
                    marginLeft: `${blockSize * 0.15}px`,
                    marginTop: `${blockSize * 0.15}px`,
                  }}
                />
              </div>
              <div 
                className="bg-white rounded-sm"
                style={{ width: `${blockSize * 0.8}px`, height: `${blockSize * 0.8}px` }}
              >
                <div 
                  className="bg-gray-900 rounded-sm"
                  style={{ 
                    width: `${blockSize * 0.5}px`, 
                    height: `${blockSize * 0.5}px`,
                    marginLeft: `${blockSize * 0.15}px`,
                    marginTop: `${blockSize * 0.15}px`,
                  }}
                />
              </div>
            </div>
            {/* Mouth */}
            <div 
              className="absolute bg-gray-800 rounded-sm"
              style={{ 
                bottom: `${blockSize * 0.8}px`,
                width: `${blockSize * 1.5}px`, 
                height: `${blockSize * 0.4}px` 
              }}
            />
          </div>
        </div>

        {/* Body (Torso with arms) */}
        <div className="flex items-start" style={{ gap: `${gap}px` }}>
          {/* Left Arm */}
          <div className="flex flex-col" style={{ gap: `${gap}px` }}>
            <div 
              className="rounded-sm"
              style={blockStyle(shirtColor, 1, 2)}
            />
            <div 
              className="rounded-sm"
              style={blockStyle(bodyColor, 1, 1)}
            />
          </div>

          {/* Torso */}
          <div 
            className="rounded-sm"
            style={blockStyle(shirtColor, 3, 3)}
          />

          {/* Right Arm */}
          <div className="flex flex-col" style={{ gap: `${gap}px` }}>
            <div 
              className="rounded-sm"
              style={blockStyle(shirtColor, 1, 2)}
            />
            <div 
              className="rounded-sm"
              style={blockStyle(bodyColor, 1, 1)}
            />
          </div>
        </div>

        {/* Legs */}
        <div className="flex" style={{ gap: `${gap}px` }}>
          {shorts ? (
            // Shorts version - shorter pants, exposed legs
            <>
              <div className="flex flex-col" style={{ gap: `${gap}px` }}>
                <div 
                  className="rounded-sm"
                  style={blockStyle(pantsColor, 1.5, 1)}
                />
                <div 
                  className="rounded-sm"
                  style={blockStyle(bodyColor, 1.5, 2)}
                />
                <div 
                  className="rounded-sm"
                  style={blockStyle(shoesColor, 1.5, 0.8)}
                />
              </div>
              <div className="flex flex-col" style={{ gap: `${gap}px` }}>
                <div 
                  className="rounded-sm"
                  style={blockStyle(pantsColor, 1.5, 1)}
                />
                <div 
                  className="rounded-sm"
                  style={blockStyle(bodyColor, 1.5, 2)}
                />
                <div 
                  className="rounded-sm"
                  style={blockStyle(shoesColor, 1.5, 0.8)}
                />
              </div>
            </>
          ) : (
            // Full pants version
            <>
              <div className="flex flex-col" style={{ gap: `${gap}px` }}>
                <div 
                  className="rounded-sm"
                  style={blockStyle(pantsColor, 1.5, 3)}
                />
                <div 
                  className="rounded-sm"
                  style={blockStyle(shoesColor, 1.5, 0.8)}
                />
              </div>
              <div className="flex flex-col" style={{ gap: `${gap}px` }}>
                <div 
                  className="rounded-sm"
                  style={blockStyle(pantsColor, 1.5, 3)}
                />
                <div 
                  className="rounded-sm"
                  style={blockStyle(shoesColor, 1.5, 0.8)}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PixelAvatar;
