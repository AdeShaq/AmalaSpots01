import React, { useState, useLayoutEffect } from 'react';

interface OnboardingTourProps {
  onComplete: () => void;
}

const tourSteps = [
  {
    type: 'modal' as const,
    title: 'Welcome to the AmalaSpots Dashboard!',
    content: "This is your command center for discovering the best Amala spots. Let's quickly show you around.",
    cta: 'Learn More',
  },
  {
    type: 'modal' as const,
    title: 'How It Works',
    content: 'You can search for spots in specific areas, find locations near you on a map, and contribute your own discoveries to the community.',
    cta: 'Start the Tour',
  },
  {
    type: 'tooltip' as const,
    target: '#tour-search-bar',
    title: 'Search for Amala',
    content: "Use this search bar to find Amala spots in any city or neighborhood you're interested in.",
  },
  {
    type: 'tooltip' as const,
    target: '#tour-near-me-btn',
    title: 'Spots Near You',
    content: 'Click here to open a live map showing all the verified Amala spots near your current location.',
  },
  {
    type: 'tooltip' as const,
    target: '#tour-submit-spot-btn',
    title: 'Submit a New Spot',
    content: 'Found a hidden gem? Add it to our map and share it with the world! Your contributions help our community grow.',
  },
  {
    type: 'tooltip' as const,
    target: '#tour-become-scout-btn',
    title: 'Become a Scout',
    content: 'Sign up to become a verified scout. You’ll be able to leave reviews, verify spots, and help maintain the quality of our listings.',
  },
  {
    type: 'modal' as const,
    title: 'Ready to Get Started?',
    content: 'Your perfect bowl of Amala is just a search away. Explore the app and find your spot today!',
    cta: 'Explore Dashboard',
  },
];

const OnboardingTour: React.FC<OnboardingTourProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  const currentStep = tourSteps[step];

  useLayoutEffect(() => {
    // Clean up any previous highlights first
    tourSteps.forEach(s => {
        if (s.type === 'tooltip') {
            const prevElement = document.querySelector(s.target);
            prevElement?.classList.remove('tour-highlight');
        }
    });

    if (currentStep.type === 'tooltip') {
      const element = document.querySelector(currentStep.target);
      if (element) {
        setTargetRect(element.getBoundingClientRect());
        element.classList.add('tour-highlight');
        // Scroll element into view if needed
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    
  }, [step, currentStep]);

  const handleNext = () => {
    if (step < tourSteps.length - 1) {
      setStep(step + 1);
    } else {
      handleSkip(); // On the final step, complete the tour
    }
  };
  
  const handleSkip = () => {
    // Clean up highlight on skip
    const currentStepInfo = tourSteps[step];
    if (currentStepInfo?.type === 'tooltip') {
        const element = document.querySelector(currentStepInfo.target);
        element?.classList.remove('tour-highlight');
    }
    onComplete();
  };

  const renderModal = (stepInfo: (typeof tourSteps)[0] | (typeof tourSteps)[1] | (typeof tourSteps)[6]) => (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-fade-in" role="dialog" aria-modal="true">
      <div className="bg-brand-dark-gray border border-white/10 rounded-2xl shadow-xl w-full max-w-md text-center p-8 transform transition-all animate-slide-up">
        <h2 className="text-3xl font-bold text-white mb-4">{stepInfo.title}</h2>
        <p className="text-gray-300 mb-8 text-lg">{stepInfo.content}</p>
        <div className="flex flex-col gap-4">
          <button onClick={handleNext} className="w-full bg-brand-orange text-white font-semibold px-6 py-3 rounded-xl hover:bg-orange-600 transition-colors shadow-lg text-lg">
            {stepInfo.cta}
          </button>
          <button onClick={handleSkip} className="w-full bg-transparent text-gray-400 font-medium py-2 rounded-xl hover:bg-white/10 transition-colors">
            Skip
          </button>
        </div>
      </div>
    </div>
  );

  const renderTooltip = (stepInfo: (typeof tourSteps)[2] | (typeof tourSteps)[3] | (typeof tourSteps)[4] | (typeof tourSteps)[5]) => {
    if (!targetRect) return null;
    
    const isTargetHigh = targetRect.top < window.innerHeight / 2;
    const top = isTargetHigh ? targetRect.bottom + 15 : targetRect.top - 15;
    const transform = isTargetHigh ? 'translateY(0)' : 'translateY(-100%)';
    const left = targetRect.left + targetRect.width / 2;
    
    const tooltipSteps = tourSteps.filter(s => s.type === 'tooltip');
    const currentTooltipIndex = tooltipSteps.findIndex(s => s.target === stepInfo.target);

    return (
        <div 
            style={{
                position: 'fixed',
                top: `${top}px`,
                left: `${left}px`,
                transform: `${transform} translateX(-50%)`,
            }}
            className="bg-brand-dark-gray border border-white/10 rounded-xl shadow-2xl w-full max-w-sm p-5 z-[100] animate-fade-in"
            role="tooltip"
        >
            <h3 className="font-bold text-lg text-white mb-2">{stepInfo.title}</h3>
            <p className="text-sm text-gray-300 mb-4">{stepInfo.content}</p>
            <div className="flex justify-between items-center">
                <button onClick={handleSkip} className="text-gray-400 font-medium text-sm hover:text-white">Skip Tour</button>
                 <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">{currentTooltipIndex + 1}/{tooltipSteps.length}</span>
                    <button onClick={handleNext} className="bg-brand-orange text-white font-semibold px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors">
                       {step === tourSteps.length - 2 ? 'Finish' : 'Next'}
                    </button>
                </div>
            </div>
            <div className={`absolute left-1/2 -translate-x-1/2 w-4 h-4 bg-brand-dark-gray border-white/10 transform rotate-45 ${isTargetHigh ? '-top-2 border-l border-t' : '-bottom-2 border-r border-b'}`}></div>
        </div>
    );
  };
  
  if (currentStep.type === 'modal') {
      return renderModal(currentStep);
  } else if (currentStep.type === 'tooltip') {
      return renderTooltip(currentStep);
  }
  
  return null;
};

export default OnboardingTour;
