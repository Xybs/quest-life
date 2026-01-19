import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles } from 'lucide-react';
import { AttributeBar } from './AttributeBar';
import { Attributes, ATTRIBUTE_INFO } from '@/hooks/useBase';
import { InfoIcon } from './mentor/InfoIcon';

interface AttributesSectionProps {
  attributes: Attributes | null;
  isLoading?: boolean;
}

export const AttributesSection: React.FC<AttributesSectionProps> = ({
  attributes,
  isLoading = false
}) => {
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="w-4 h-4" />
            Atributos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-8 bg-muted rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!attributes) {
    return null;
  }

  const attributeKeys = ['strength', 'resilience', 'intellect', 'focus', 'vitality'] as const;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="w-4 h-4" />
          Atributos
          <InfoIcon topic="attributes" />
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Atributos aumentam conforme você alcança marcos reais
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {attributeKeys.map((key) => (
            <AttributeBar
              key={key}
              attributeKey={key}
              value={attributes[key]}
              showInfoIcon
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
