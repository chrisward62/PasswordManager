import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Tutorial slides data
const tutorialSlides = [
  {
    icon: "🔒",
    title: "Password Management",
    description:
      "Store and manage all your passwords in one secure location with military-grade encryption.",
    imageSrc: "/lovable-uploads/vault.png", // ✅ matched to Password Vault UI
  },
  {
    icon: "🛡️",
    title: "Phishing Protection",
    description:
      "Our AI detects and warns you about potential phishing attempts when you're about to use your passwords.",
    imageSrc: "/lovable-uploads/phishing.png", // ✅ matched to Phishing Alert Browser
  },
  {
    icon: "🔑",
    title: "Auto-Fill Credentials",
    description:
      "CloudLock automatically fills in your login details on trusted websites, making your online experience seamless.",
    imageSrc: "/lovable-uploads/autofill.png", // ✅ matched to Autofill Prompt
  },
  {
    icon: "🔄",
    title: "Password Generator",
    description:
      "Create strong, unique passwords with our advanced generator to keep your accounts secure.",
    imageSrc: "/lovable-uploads/success.png", // ✅ matched to Password Generated dialog
  },
  {
    icon: "📱",
    title: "Cross-Device Sync",
    description:
      "Access your passwords from all your devices with real-time synchronization.",
    imageSrc: "/lovable-uploads/sync.png", // ✅ matched to Device Sync screen
  },
  {
    icon: "🚨",
    title: "Breach Alerts",
    description:
      "Get instant notifications if your credentials appear in known data breaches.",
    imageSrc: "/lovable-uploads/alerts.png", // ✅ matched to Alert Dashboard
  },
  {
    icon: "✨",
    title: "You're All Set!",
    description:
      "Now you're ready to enjoy secure password management with CloudLock.",
    imageSrc: "/lovable-uploads/success.png", // ✅ reused Password Generated dialog
  },
];

export function TutorialButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        variant="outline"
        className="flex items-center gap-2"
      >
        <span className="text-lg">🎓</span>
        Show Tutorial
      </Button>
      <TutorialModal open={open} onOpenChange={setOpen} />
    </>
  );
}

interface TutorialModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TutorialModal({ open, onOpenChange }: TutorialModalProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const totalSlides = tutorialSlides.length;

  const handlePrevious = () => {
    setCurrentSlide((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      // On the last slide, close the modal when Next is clicked
      onOpenChange(false);
      // Reset to first slide for next time
      setTimeout(() => setCurrentSlide(0), 300);
    }
  };

  const handleSkip = () => {
    onOpenChange(false);
    // Reset to first slide for next time
    setTimeout(() => setCurrentSlide(0), 300);
  };

  const isLastSlide = currentSlide === totalSlides - 1;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-white dark:bg-gray-900 rounded-lg border-0">
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-gray-400 hover:text-gray-600 dark:text-gray-300 dark:hover:text-white bg-white/10 backdrop-blur-sm"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-3 h-full">
          {/* Image section - hidden on mobile */}
          <div className="hidden md:block md:col-span-1 relative">
            <div className="absolute inset-0 z-0 bg-black/30 backdrop-blur-md">
              <img
                src={tutorialSlides[currentSlide].imageSrc}
                alt={tutorialSlides[currentSlide].title}
                className="h-full w-full object-contain opacity-90 mix-blend-luminosity"
              />
            </div>
          </div>

          {/* Content section */}
          <div className="p-6 md:col-span-2 flex flex-col justify-between min-h-[400px]">
            <div>
              <div className="h-16 w-16 flex items-center justify-center text-4xl bg-blue-100 dark:bg-blue-900/30 rounded-xl mb-4">
                {tutorialSlides[currentSlide].icon}
              </div>
              <h2 className="text-2xl font-bold mb-2">
                {tutorialSlides[currentSlide].title}
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                {tutorialSlides[currentSlide].description}
              </p>
            </div>

            {/* Navigation dots */}
            <div className="mt-auto">
              <div className="flex justify-center items-center gap-1.5 my-6">
                {tutorialSlides.map((_, index) => (
                  <div
                    key={index}
                    className={cn(
                      "h-2 rounded-full transition-all duration-300",
                      index === currentSlide
                        ? "w-8 bg-primary"
                        : "w-2 bg-gray-300 dark:bg-gray-600"
                    )}
                  />
                ))}
              </div>

              <div className="flex justify-between items-center">
                {currentSlide === 0 ? (
                  <Button
                    variant="ghost"
                    onClick={handleSkip}
                    className="text-gray-500"
                  >
                    Skip tutorial
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={handlePrevious}
                    className="gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous
                  </Button>
                )}

                <Button onClick={handleNext}>
                  {isLastSlide ? "Get Started" : "Next"}{" "}
                  {!isLastSlide && <ChevronRight className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
