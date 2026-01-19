import React from 'react';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ATTRIBUTE_INFO } from '@/hooks/useBase';
import { InfoIcon } from './mentor/InfoIcon';

interface AttributeBarProps {
  attributeKey: keyof typeof ATTRIBUTE_INFO;
  value: number;
  maxValue?: number;
  showInfoIcon?: boolean;
}

// Map attribute keys to mentor topic keys
const ATTRIBUTE_TOPIC_MAP: Record<string, string> = {
  strength: 'strength',
  resilience: 'resilience',
  intellect: 'intellect',
  focus: 'focus',
  vitality: 'vitality'
};

export const AttributeBar: React.FC<AttributeBarProps> = ({
  attributeKey,
  value,
  maxValue = 20,
  showInfoIcon = false
}) => {
  const info = ATTRIBUTE_INFO[attributeKey];
  const percentage = (value / maxValue) * 100;
  const topicKey = ATTRIBUTE_TOPIC_MAP[attributeKey];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="space-y-1 cursor-help">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5">
                <span>{info.icon}</span>
                <span className="font-medium">{info.name}</span>
                {showInfoIcon && <InfoIcon topic={topicKey} size="sm" />}
              </span>
              <span className="text-muted-foreground tabular-nums">{value}/{maxValue}</span>
            </div>
            <Progress 
              value={percentage} 
              className="h-2 bg-secondary [&>div]:bg-gradient-to-r [&>div]:from-primary [&>div]:to-accent"
            />
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[200px]">
          <p className="text-xs">{info.description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
