"use client";

import { Icon } from "@/components/ui/Icon";
import { Image } from "@heroui/react";

interface StepCardProps {
  number: string;
  title: string;
  description: string;
  image?: string;
}

function StepCard({ number, title, description, image }: StepCardProps) {
  return (
    <div className="w-full h-[200px] bg-[rgba(63,71,84,0.12)] rounded-lg relative overflow-hidden ">
      <span className="absolute w-5 h-5 left-3 top-3 text-lg leading-5 tracking-[-0.02em] font-medium text-text-muted">
        {number}
      </span>

      {image && (
        <div className="absolute flex items-center justify-center -right-8 -top-6">
          <Image src={image} alt={title}  className="w-full h-full object-cover" />
        </div>
      )}

      <div className="absolute left-3 bottom-3 flex flex-col items-start gap-1 z-10 w-1/2 sm:w-3/4">
        <h3 className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
          {title}
        </h3>
        <p className="text-xs leading-[140%] tracking-[-0.02em] font-medium text-text-muted">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      title: "Open packs",
      description: "Explore curated packs and unlock the ultimate online thrill",
      image: "/assets/images/flow1.png",
    },
    {
      number: "02",
      title: "Win Items",
      description: "Each pack reveals one item from leading brands you know and love",
      image: "/assets/images/flow2.png",
    },
    {
      number: "03",
      title: "Cash or Claim",
      description: "Sell unwanted items, cash them, or ship them straight to you",
      image: "/assets/images/flow3.png",
    },
  ];

  return (
    <div className="flex flex-col items-start gap-6 w-full">
      <div className="flex flex-row items-center gap-1 rounded-full">
        <span className="text-lg leading-[17px] tracking-[-0.02em] font-medium text-white whitespace-nowrap">
          How it works
        </span>
        <Icon name="help-circle" className="w-5 h-5" isActive/>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
        {steps.map((step, index) => (
          <StepCard key={index} {...step} />
        ))}
      </div>
    </div>
  );
}
