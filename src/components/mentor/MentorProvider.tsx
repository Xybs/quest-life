import React from 'react';
import { useMentor } from '@/hooks/useMentor';
import { MentorModal } from './MentorModal';

interface MentorProviderProps {
  children: React.ReactNode;
}

export const MentorProvider: React.FC<MentorProviderProps> = ({ children }) => {
  const { pendingMessage, acknowledgeMessage } = useMentor();
  const [showModal, setShowModal] = React.useState(false);

  // Show modal when there's a pending message
  React.useEffect(() => {
    if (pendingMessage) {
      // Small delay to let the page load first
      const timer = setTimeout(() => setShowModal(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [pendingMessage]);

  const handleAcknowledge = async () => {
    if (pendingMessage) {
      await acknowledgeMessage(pendingMessage);
    }
    setShowModal(false);
  };

  return (
    <>
      {children}
      <MentorModal
        open={showModal}
        onOpenChange={setShowModal}
        message={pendingMessage}
        onAcknowledge={handleAcknowledge}
      />
    </>
  );
};
