import React, { useState } from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MentorModal } from './MentorModal';
import { useMentor, MentorMessage } from '@/hooks/useMentor';

interface InfoIconProps {
  topic: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const InfoIcon: React.FC<InfoIconProps> = ({
  topic,
  className,
  size = 'sm'
}) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<MentorMessage | null>(null);
  const { requestHelp } = useMentor();

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5'
  };

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const helpMessage = await requestHelp(topic);
    if (helpMessage) {
      setMessage(helpMessage);
      setOpen(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={cn(
          'inline-flex items-center justify-center rounded-full p-0.5 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50',
          className
        )}
        aria-label={`Informação sobre ${topic}`}
      >
        <Info className={sizeClasses[size]} />
      </button>

      <MentorModal
        open={open}
        onOpenChange={setOpen}
        message={message}
        onAcknowledge={() => setOpen(false)}
      />
    </>
  );
};
