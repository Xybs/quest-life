import React from 'react';

interface LayeredAvatarProps {
  gender: 'Masculino' | 'Feminino';
  baseId: string;
  hairId: string;
  topId: string;
  bottomId: string;
  bootsId: string;
  accessoryId?: string | null;
  weaponId?: string | null;
  backgroundColor: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_MAP = {
  sm: 64,
  md: 128,
  lg: 192,
  xl: 256,
};

export function LayeredAvatar({
  baseId,
  hairId,
  topId,
  bottomId,
  bootsId,
  accessoryId,
  weaponId,
  backgroundColor,
  size = 'lg',
}: LayeredAvatarProps) {
  const pixelSize = SIZE_MAP[size];

  // Construct image paths
  const basePath = `/avatars/base/${baseId}.png`;
  const hairPath = `/avatars/hair/${hairId}.png`;
  const topPath = `/avatars/top/${topId}.png`;
  const bottomPath = `/avatars/bottom/${bottomId}.png`;
  const bootsPath = `/avatars/boots/${bootsId}.png`;
  const accessoryPath = accessoryId ? `/avatars/accessory/${accessoryId}.png` : null;
  const weaponPath = weaponId ? `/avatars/weapon/${weaponId}.png` : null;

  const layerStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    imageRendering: 'pixelated',
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.style.display = 'none';
  };

  return (
    <div
      className="relative rounded-lg overflow-hidden"
      style={{
        width: pixelSize,
        height: pixelSize,
        backgroundColor,
      }}
    >
      {/* Layer 1: Base body */}
      <img
        src={basePath}
        alt="Base"
        style={layerStyle}
        onError={handleImageError}
      />
      
      {/* Layer 2: Bottom clothing */}
      <img
        src={bottomPath}
        alt="Bottom"
        style={layerStyle}
        onError={handleImageError}
      />
      
      {/* Layer 3: Boots */}
      <img
        src={bootsPath}
        alt="Boots"
        style={layerStyle}
        onError={handleImageError}
      />
      
      {/* Layer 4: Top clothing */}
      <img
        src={topPath}
        alt="Top"
        style={layerStyle}
        onError={handleImageError}
      />
      
      {/* Layer 5: Hair */}
      <img
        src={hairPath}
        alt="Hair"
        style={layerStyle}
        onError={handleImageError}
      />
      
      {/* Layer 6: Accessory (optional) */}
      {accessoryPath && (
        <img
          src={accessoryPath}
          alt="Accessory"
          style={layerStyle}
          onError={handleImageError}
        />
      )}
      
      {/* Layer 7: Weapon (optional, future) */}
      {weaponPath && (
        <img
          src={weaponPath}
          alt="Weapon"
          style={layerStyle}
          onError={handleImageError}
        />
      )}
    </div>
  );
}
