
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { PaintBucket, Check } from "lucide-react";
import { ColorOption } from "@/types";
import { colorOptions } from "@/utils/passwordUtils";

interface ColorPickerProps {
  selectedColor: ColorOption;
  onColorSelect: (color: ColorOption) => void;
}

// Helper to map color names to hex codes
export function getColorBackground(color: ColorOption): string {
  const colorMap: Record<ColorOption, string> = {
    red: "#ef4444", orange: "#f97316", amber: "#f59e0b", yellow: "#eab308",
    lime: "#84cc16", green: "#22c55e", emerald: "#10b981", teal: "#14b8a6",
    cyan: "#06b6d4", sky: "#0ea5e9", blue: "#3b82f6", indigo: "#6366f1",
    violet: "#8b5cf6", purple: "#a855f7", fuchsia: "#d946ef", pink: "#ec4899",
    rose: "#f43f5e", slate: "#64748b", gray: "#6b7280", zinc: "#71717a",
    neutral: "#737373", stone: "#78716c", black: "#000000", white: "#ffffff"
  };
  return colorMap[color];
}

export function ColorPicker({ selectedColor, onColorSelect }: ColorPickerProps) {
  const popoverContentRef = useRef<HTMLDivElement>(null);

  const handleColorClick = (color: ColorOption, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Call the callback immediately with the selected color
    onColorSelect(color);
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium leading-none">Card Color</label>
        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              style={{
                backgroundColor: getColorBackground(selectedColor),
                color: selectedColor === "white" ? "black" : "white"
              }}
            >
              <PaintBucket size={14} />
              <span className="capitalize">{selectedColor}</span>
            </Button>
          </PopoverTrigger>

          <PopoverContent
            ref={popoverContentRef}
            className="w-80 p-4 bg-cloudlock-dark border-gray-700"
            onInteractOutside={(e) => {
              // Get the target element and check if it's within our popover
              const target = e.target as Node;
              
              if (popoverContentRef.current?.contains(target)) {
                e.preventDefault();
                return;
              }
            }}
          >
            <div
              className="grid grid-cols-8 gap-2 pointer-events-auto"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              {colorOptions.map((color) => {
                const isSelected = selectedColor === color;
                const bgColor = getColorBackground(color);

                return (
                  <button
                    key={color}
                    type="button"
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer z-10 ${
                      isSelected
                        ? "border-2 border-white scale-110"
                        : "border border-transparent hover:scale-105 hover:border-white/70"
                    }`}
                    style={{ backgroundColor: bgColor }}
                    onClick={(e) => handleColorClick(color, e)}
                    title={color.charAt(0).toUpperCase() + color.slice(1)}
                  >
                    {isSelected && <Check size={16} className="text-white" />}
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
