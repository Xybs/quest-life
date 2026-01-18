import { cn } from '@/lib/utils';

interface PixelAvatarFFProps {
  gender: 'Masculino' | 'Feminino';
  baseId: string;
  hairId: string;
  topId: string;
  bottomId: string;
  bootsId: string;
  weaponId?: string | null;
  paletteSkin: string;
  paletteTop: string;
  paletteBottom: string;
  paletteBoots: string;
  backgroundColor: string;
  shorts: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 48,
  md: 64,
  lg: 96,
  xl: 128,
};

export function PixelAvatarFF({
  baseId,
  hairId,
  topId,
  bottomId,
  bootsId,
  weaponId,
  backgroundColor,
  shorts,
  size = 'lg',
  className,
}: PixelAvatarFFProps) {
  const pixelSize = SIZE_MAP[size];

  // Build sprite paths - assets should be in /public/avatars/
  const basePath = `/avatars/base/${baseId}.png`;
  const hairPath = `/avatars/hair/${hairId}.png`;
  const topPath = `/avatars/top/${topId}.png`;
  const bottomPath = `/avatars/bottom/${shorts ? 'shorts_01' : bottomId}.png`;
  const bootsPath = `/avatars/boots/${bootsId}.png`;
  const weaponPath = weaponId ? `/avatars/weapon/${weaponId}.png` : null;

  const layerStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    imageRendering: 'pixelated',
    objectFit: 'contain',
  };

  return (
    <div
      className={cn('relative overflow-hidden rounded-lg', className)}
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
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />

      {/* Layer 2: Bottom (pants/shorts) */}
      <img
        src={bottomPath}
        alt="Bottom"
        style={layerStyle}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />

      {/* Layer 3: Boots */}
      <img
        src={bootsPath}
        alt="Boots"
        style={layerStyle}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />

      {/* Layer 4: Top (shirt/armor) */}
      <img
        src={topPath}
        alt="Top"
        style={layerStyle}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />

      {/* Layer 5: Hair */}
      <img
        src={hairPath}
        alt="Hair"
        style={layerStyle}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />

      {/* Layer 6: Weapon (optional, future) */}
      {weaponPath && (
        <img
          src={weaponPath}
          alt="Weapon"
          style={layerStyle}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      )}
    </div>
  );
}
