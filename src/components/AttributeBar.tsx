import React from 'react';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ATTRIBUTE_INFO } from '@/hooks/useBase';

interface AttributeBarProps {
  attributeKey: keyof typeof ATTRIBUTE_INFO;
  value: number;
  maxValue?: number;
}

export const AttributeBar: React.FC<AttributeBarProps> = ({
  attributeKey,
  value,
  maxValue = 20
}) => {
  const info = ATTRIBUTE_INFO[attributeKey];
  const percentage = (value / maxValue) * 100;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="space-y-1 cursor-help">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5">
                <span>{info.icon}</span>
                <span className="font-medium">{info.name}</span>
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
