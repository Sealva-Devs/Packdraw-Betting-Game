"use client";

import { Icon } from "@/components/ui/Icon";
import { Accordion, AccordionItem } from "@heroui/react";

interface FAQItemProps {
  question: string;
  answer: string;
}

function FAQItem({ question, answer }: FAQItemProps) {
  return (
    <div className="flex flex-row justify-between items-center gap-2.5 px-3 py-2.5 w-full h-[52px] bg-[rgba(63,71,84,0.12)] rounded-md">
      <span className="text-base leading-[17px] tracking-[-0.02em] font-medium text-white">
        {question}
      </span>
      <div className="w-5 h-5 relative">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-0.5 h-3 bg-white" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-0.5 bg-white" />
      </div>
    </div>
  );
}

export default function FAQsSection() {
  const faqs = [
    {
      question: "What is HypePack?",
      answer: "HypePack revolutionizes online shopping with its Gamified-Shopping approach, offering digital Packs filled with a diverse selection of products from top brands you know and love. All packs display their price, product range, and odds before you open them, ensuring a secure, transparent, and exhilarating shopping experience."
    },
    {
      question: "How do i deposit?",
      answer: "HypePack revolutionizes online shopping with its Gamified-Shopping approach, offering digital Packs filled with a diverse selection of products from top brands you know and love. All packs display their price, product range, and odds before you open them, ensuring a secure, transparent, and exhilarating shopping experience."
    },
    {
      question: "Is HypePack safe and fair?",
      answer: "HypePack revolutionizes online shopping with its Gamified-Shopping approach, offering digital Packs filled with a diverse selection of products from top brands you know and love. All packs display their price, product range, and odds before you open them, ensuring a secure, transparent, and exhilarating shopping experience."
    },
    {
      question: "Missing crypto deposit?",
      answer: "HypePack revolutionizes online shopping with its Gamified-Shopping approach, offering digital Packs filled with a diverse selection of products from top brands you know and love. All packs display their price, product range, and odds before you open them, ensuring a secure, transparent, and exhilarating shopping experience."
    },
    {
      question: "Is HypePack trustworthy?",
      answer: "HypePack revolutionizes online shopping with its Gamified-Shopping approach, offering digital Packs filled with a diverse selection of products from top brands you know and love. All packs display their price, product range, and odds before you open them, ensuring a secure, transparent, and exhilarating shopping experience."
    },
    {
      question: "What are Bottles?",
      answer: "HypePack revolutionizes online shopping with its Gamified-Shopping approach, offering digital Packs filled with a diverse selection of products from top brands you know and love. All packs display their price, product range, and odds before you open them, ensuring a secure, transparent, and exhilarating shopping experience."
    },
    {
      question: "How do I open a Pack?",
      answer: "HypePack revolutionizes online shopping with its Gamified-Shopping approach, offering digital Packs filled with a diverse selection of products from top brands you know and love. All packs display their price, product range, and odds before you open them, ensuring a secure, transparent, and exhilarating shopping experience."
    },
    {
      question: "How do I reach Support?",
      answer: "HypePack revolutionizes online shopping with its Gamified-Shopping approach, offering digital Packs filled with a diverse selection of products from top brands you know and love. All packs display their price, product range, and odds before you open them, ensuring a secure, transparent, and exhilarating shopping experience."
    }
  ];

  return (
    <div className="flex flex-col items-start gap-6 w-full">
      <div className="flex flex-row items-center gap-1 w-[64px] rounded-full">
        <span className="text-lg leading-[17px] tracking-[-0.02em] font-medium text-white">
          FAQs
        </span>
        <Icon name="chat-question" className="w-5 h-5" isActive/>
      </div>

      <div className="flex flex-col sm:flex-row w-full gap-5">
        <Accordion variant="splitted" className="px-0! gap-5!" >
          {faqs.slice(0, faqs.length / 2).map((faq, index) => (
            <AccordionItem key={index} title={faq.question} className="w-full" classNames={
              {
                base:"bg-highlight",
                title:"cursor-pointer"
              }
            } indicator={({isOpen}) => (isOpen ? <Icon name="vertical" className="w-5 h-5" isActive /> : <Icon name="plus" className="w-5 h-5" isActive />)}>
              <span>{faq.answer}</span>
            </AccordionItem>
          ))}
        </Accordion>
        <Accordion variant="splitted" className="px-0! gap-5!">
          {faqs.slice(faqs.length / 2).map((faq, index) => (
            <AccordionItem key={index} title={faq.question} className="w-full" classNames={
              {
                base:"bg-highlight",
                title:"cursor-pointer"
              }
            } indicator={({isOpen}) => (isOpen ? <Icon name="vertical" className="w-5 h-5" isActive /> : <Icon name="plus" className="w-5 h-5" isActive />)}>
              <span>{faq.answer}</span>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

    </div>
  );
}
