import React from 'react';
import { cn } from '@/lib/utils';

interface PixelAvatarRPGProps {
  bodyColor: string;
  shirtColor: string;
  pantsColor: string;
  shorts: boolean;
  shoesColor: string;
  backgroundColor: string;
  hairColor?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

// Helper to darken/lighten colors
const adjustColor = (hex: string, percent: number): string => {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
  return `#${(0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)}`;
};

const PixelAvatarRPG: React.FC<PixelAvatarRPGProps> = ({
  bodyColor,
  shirtColor,
  pantsColor,
  shorts,
  shoesColor,
  backgroundColor,
  hairColor = '#4a3728',
  size = 'lg',
  className,
}) => {
  const sizeConfig = {
    sm: { scale: 2, container: 'w-24 h-32' },
    md: { scale: 3, container: 'w-36 h-48' },
    lg: { scale: 4, container: 'w-52 h-68' },
    xl: { scale: 5, container: 'w-64 h-80' },
  };

  const config = sizeConfig[size];
  const s = config.scale; // pixel scale

  // Create shading variants
  const bodyLight = adjustColor(bodyColor, 15);
  const bodyDark = adjustColor(bodyColor, -20);
  const shirtLight = adjustColor(shirtColor, 15);
  const shirtDark = adjustColor(shirtColor, -25);
  const pantsLight = adjustColor(pantsColor, 10);
  const pantsDark = adjustColor(pantsColor, -20);
  const hairLight = adjustColor(hairColor, 15);
  const hairDark = adjustColor(hairColor, -25);
  const shoesLight = adjustColor(shoesColor, 10);
  const shoesDark = adjustColor(shoesColor, -25);

  // Pixel component for cleaner code
  const Px = ({ color, x, y, w = 1, h = 1 }: { color: string; x: number; y: number; w?: number; h?: number }) => (
    <div
      style={{
        position: 'absolute',
        left: x * s,
        top: y * s,
        width: w * s,
        height: h * s,
        backgroundColor: color,
      }}
    />
  );

  return (
    <div
      className={cn(
        'relative flex items-center justify-center rounded-xl overflow-hidden',
        config.container,
        className
      )}
      style={{ backgroundColor }}
    >
      {/* Subtle pixel grid overlay */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,0,0,0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.3) 1px, transparent 1px)
          `,
          backgroundSize: `${s}px ${s}px`,
        }}
      />

      {/* Character sprite - 16x24 pixel grid (classic RPG proportions) */}
      <div
        className="relative"
        style={{
          width: 16 * s,
          height: 26 * s,
          imageRendering: 'pixelated',
        }}
      >
        {/* ===== HAIR (Top) ===== */}
        <Px color={hairColor} x={5} y={0} w={6} h={1} />
        <Px color={hairDark} x={4} y={1} w={1} h={1} />
        <Px color={hairColor} x={5} y={1} w={6} h={1} />
        <Px color={hairDark} x={11} y={1} w={1} h={1} />
        <Px color={hairDark} x={3} y={2} w={1} h={2} />
        <Px color={hairColor} x={4} y={2} w={2} h={1} />
        <Px color={hairLight} x={6} y={2} w={4} h={1} />
        <Px color={hairColor} x={10} y={2} w={2} h={1} />
        <Px color={hairDark} x={12} y={2} w={1} h={2} />

        {/* ===== HEAD/FACE ===== */}
        {/* Forehead */}
        <Px color={bodyLight} x={4} y={3} w={8} h={1} />
        
        {/* Face main */}
        <Px color={bodyColor} x={4} y={4} w={1} h={4} />
        <Px color={bodyLight} x={5} y={4} w={6} h={1} />
        <Px color={bodyColor} x={11} y={4} w={1} h={4} />
        
        {/* Eye row */}
        <Px color={bodyLight} x={5} y={5} w={1} h={1} />
        <Px color="#ffffff" x={6} y={5} w={1} h={1} />
        <Px color="#1a1a2e" x={7} y={5} w={1} h={1} />
        <Px color={bodyColor} x={8} y={5} w={1} h={1} />
        <Px color="#1a1a2e" x={9} y={5} w={1} h={1} />
        <Px color="#ffffff" x={10} y={5} w={1} h={1} />
        
        {/* Cheeks/nose */}
        <Px color={bodyLight} x={5} y={6} w={2} h={1} />
        <Px color={bodyColor} x={7} y={6} w={3} h={1} />
        <Px color={bodyLight} x={10} y={6} w={1} h={1} />
        
        {/* Mouth row */}
        <Px color={bodyColor} x={5} y={7} w={2} h={1} />
        <Px color="#e8a0a0" x={7} y={7} w={2} h={1} />
        <Px color={bodyColor} x={9} y={7} w={2} h={1} />
        
        {/* Chin */}
        <Px color={bodyDark} x={5} y={8} w={1} h={1} />
        <Px color={bodyColor} x={6} y={8} w={4} h={1} />
        <Px color={bodyDark} x={10} y={8} w={1} h={1} />

        {/* ===== NECK ===== */}
        <Px color={bodyDark} x={6} y={9} w={4} h={1} />

        {/* ===== TORSO/SHIRT ===== */}
        {/* Shoulders */}
        <Px color={shirtDark} x={3} y={10} w={1} h={1} />
        <Px color={shirtColor} x={4} y={10} w={8} h={1} />
        <Px color={shirtDark} x={12} y={10} w={1} h={1} />
        
        {/* Upper torso with arms */}
        <Px color={shirtDark} x={2} y={11} w={1} h={1} />
        <Px color={shirtColor} x={3} y={11} w={2} h={1} />
        <Px color={shirtLight} x={5} y={11} w={1} h={1} />
        <Px color={shirtColor} x={6} y={11} w={4} h={1} />
        <Px color={shirtLight} x={10} y={11} w={1} h={1} />
        <Px color={shirtColor} x={11} y={11} w={2} h={1} />
        <Px color={shirtDark} x={13} y={11} w={1} h={1} />
        
        {/* Mid torso */}
        <Px color={shirtDark} x={2} y={12} w={1} h={1} />
        <Px color={shirtColor} x={3} y={12} w={1} h={1} />
        <Px color={bodyColor} x={4} y={12} w={1} h={1} />
        <Px color={shirtLight} x={5} y={12} w={1} h={1} />
        <Px color={shirtColor} x={6} y={12} w={4} h={1} />
        <Px color={shirtLight} x={10} y={12} w={1} h={1} />
        <Px color={bodyColor} x={11} y={12} w={1} h={1} />
        <Px color={shirtColor} x={12} y={12} w={1} h={1} />
        <Px color={shirtDark} x={13} y={12} w={1} h={1} />
        
        {/* Hands */}
        <Px color={bodyColor} x={2} y={13} w={2} h={1} />
        <Px color={shirtDark} x={4} y={13} w={1} h={1} />
        <Px color={shirtColor} x={5} y={13} w={6} h={1} />
        <Px color={shirtDark} x={11} y={13} w={1} h={1} />
        <Px color={bodyColor} x={12} y={13} w={2} h={1} />
        
        {/* Lower torso / belt area */}
        <Px color={shirtDark} x={5} y={14} w={1} h={1} />
        <Px color={shirtColor} x={6} y={14} w={4} h={1} />
        <Px color={shirtDark} x={10} y={14} w={1} h={1} />

        {/* ===== BELT ===== */}
        <Px color="#5c4d3d" x={5} y={15} w={1} h={1} />
        <Px color="#8b7355" x={6} y={15} w={4} h={1} />
        <Px color="#5c4d3d" x={10} y={15} w={1} h={1} />

        {/* ===== LEGS/PANTS ===== */}
        {shorts ? (
          <>
            {/* Shorts */}
            <Px color={pantsDark} x={5} y={16} w={1} h={1} />
            <Px color={pantsColor} x={6} y={16} w={2} h={1} />
            <Px color={pantsColor} x={8} y={16} w={2} h={1} />
            <Px color={pantsDark} x={10} y={16} w={1} h={1} />
            
            <Px color={pantsDark} x={5} y={17} w={1} h={1} />
            <Px color={pantsLight} x={6} y={17} w={1} h={1} />
            <Px color={pantsColor} x={7} y={17} w={1} h={1} />
            <Px color={pantsColor} x={8} y={17} w={1} h={1} />
            <Px color={pantsLight} x={9} y={17} w={1} h={1} />
            <Px color={pantsDark} x={10} y={17} w={1} h={1} />
            
            {/* Exposed legs */}
            <Px color={bodyDark} x={5} y={18} w={1} h={1} />
            <Px color={bodyColor} x={6} y={18} w={1} h={1} />
            <Px color={bodyLight} x={7} y={18} w={1} h={1} />
            <Px color={bodyLight} x={8} y={18} w={1} h={1} />
            <Px color={bodyColor} x={9} y={18} w={1} h={1} />
            <Px color={bodyDark} x={10} y={18} w={1} h={1} />
            
            <Px color={bodyDark} x={5} y={19} w={1} h={1} />
            <Px color={bodyColor} x={6} y={19} w={1} h={1} />
            <Px color={bodyLight} x={7} y={19} w={1} h={1} />
            <Px color={bodyLight} x={8} y={19} w={1} h={1} />
            <Px color={bodyColor} x={9} y={19} w={1} h={1} />
            <Px color={bodyDark} x={10} y={19} w={1} h={1} />
            
            <Px color={bodyDark} x={5} y={20} w={1} h={1} />
            <Px color={bodyColor} x={6} y={20} w={1} h={1} />
            <Px color={bodyLight} x={7} y={20} w={1} h={1} />
            <Px color={bodyLight} x={8} y={20} w={1} h={1} />
            <Px color={bodyColor} x={9} y={20} w={1} h={1} />
            <Px color={bodyDark} x={10} y={20} w={1} h={1} />
            
            <Px color={bodyDark} x={5} y={21} w={1} h={1} />
            <Px color={bodyColor} x={6} y={21} w={1} h={1} />
            <Px color={bodyLight} x={7} y={21} w={1} h={1} />
            <Px color={bodyLight} x={8} y={21} w={1} h={1} />
            <Px color={bodyColor} x={9} y={21} w={1} h={1} />
            <Px color={bodyDark} x={10} y={21} w={1} h={1} />
          </>
        ) : (
          <>
            {/* Full pants - upper */}
            <Px color={pantsDark} x={5} y={16} w={1} h={1} />
            <Px color={pantsColor} x={6} y={16} w={2} h={1} />
            <Px color={pantsColor} x={8} y={16} w={2} h={1} />
            <Px color={pantsDark} x={10} y={16} w={1} h={1} />
            
            {/* Pants split */}
            <Px color={pantsDark} x={5} y={17} w={1} h={1} />
            <Px color={pantsLight} x={6} y={17} w={1} h={1} />
            <Px color={pantsColor} x={7} y={17} w={1} h={1} />
            <Px color={pantsColor} x={8} y={17} w={1} h={1} />
            <Px color={pantsLight} x={9} y={17} w={1} h={1} />
            <Px color={pantsDark} x={10} y={17} w={1} h={1} />
            
            {/* Left leg */}
            <Px color={pantsDark} x={5} y={18} w={1} h={1} />
            <Px color={pantsColor} x={6} y={18} w={1} h={1} />
            <Px color={pantsLight} x={7} y={18} w={1} h={1} />
            {/* Right leg */}
            <Px color={pantsLight} x={8} y={18} w={1} h={1} />
            <Px color={pantsColor} x={9} y={18} w={1} h={1} />
            <Px color={pantsDark} x={10} y={18} w={1} h={1} />
            
            <Px color={pantsDark} x={5} y={19} w={1} h={1} />
            <Px color={pantsColor} x={6} y={19} w={1} h={1} />
            <Px color={pantsLight} x={7} y={19} w={1} h={1} />
            <Px color={pantsLight} x={8} y={19} w={1} h={1} />
            <Px color={pantsColor} x={9} y={19} w={1} h={1} />
            <Px color={pantsDark} x={10} y={19} w={1} h={1} />
            
            <Px color={pantsDark} x={5} y={20} w={1} h={1} />
            <Px color={pantsColor} x={6} y={20} w={1} h={1} />
            <Px color={pantsLight} x={7} y={20} w={1} h={1} />
            <Px color={pantsLight} x={8} y={20} w={1} h={1} />
            <Px color={pantsColor} x={9} y={20} w={1} h={1} />
            <Px color={pantsDark} x={10} y={20} w={1} h={1} />
            
            <Px color={pantsDark} x={5} y={21} w={1} h={1} />
            <Px color={pantsColor} x={6} y={21} w={1} h={1} />
            <Px color={pantsLight} x={7} y={21} w={1} h={1} />
            <Px color={pantsLight} x={8} y={21} w={1} h={1} />
            <Px color={pantsColor} x={9} y={21} w={1} h={1} />
            <Px color={pantsDark} x={10} y={21} w={1} h={1} />
          </>
        )}

        {/* ===== SHOES ===== */}
        <Px color={shoesDark} x={4} y={22} w={1} h={1} />
        <Px color={shoesColor} x={5} y={22} w={2} h={1} />
        <Px color={shoesLight} x={7} y={22} w={1} h={1} />
        <Px color={shoesLight} x={8} y={22} w={1} h={1} />
        <Px color={shoesColor} x={9} y={22} w={2} h={1} />
        <Px color={shoesDark} x={11} y={22} w={1} h={1} />
        
        <Px color={shoesDark} x={4} y={23} w={1} h={1} />
        <Px color={shoesColor} x={5} y={23} w={2} h={1} />
        <Px color={shoesDark} x={7} y={23} w={1} h={1} />
        <Px color={shoesDark} x={8} y={23} w={1} h={1} />
        <Px color={shoesColor} x={9} y={23} w={2} h={1} />
        <Px color={shoesDark} x={11} y={23} w={1} h={1} />
      </div>
    </div>
  );
};

export default PixelAvatarRPG;
