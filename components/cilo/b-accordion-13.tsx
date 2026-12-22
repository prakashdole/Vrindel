"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ = [
  {
    value: "models",
    question: "What happens when I switch models?",
    answer:
      "The conversation stays together. In the chat preview, ask Argan about signup rates or have Fable write a subject line. Each picks up the same 50-spot launch plan from Astra.",
  },
  {
    value: "preview",
    question: "Can I try it without an account?",
    answer:
      "Yes. The example chat uses prewritten answers, and the prompt library builds templates in your browser. Neither sends your text to a live model.",
  },
  {
    value: "choice",
    question: "Which model should I start with?",
    answer:
      "Try Astra for a plan, Fable for a first draft, Argan for analysis, GPT Soul for code or Opus for a second opinion. Each model in the catalog has a prompt you can copy.",
  },
  {
    value: "plans",
    question: "What’s the difference between Core and Pro?",
    answer:
      "Core has set allowances for Astra, Fable, Argan and uncensored chat. Pro removes those allowances and adds API access. Both plans have limits on request frequency, simultaneous requests and generation speed.",
  },
  {
    value: "billing",
    question: "How does monthly billing work?",
    answer:
      "Core is $10 USD per month and Pro is $30 USD per month. Both renew monthly until canceled, with no free trial. This preview supports Stripe test payments only. When connected, Manage billing opens Stripe’s customer portal.",
  },
  {
    value: "safety",
    question: "What does uncensored chat mean?",
    answer:
      "It’s a separate model with fewer content filters. Answers may be explicit or wrong. Check important details before relying on them and keep sensitive information out of prompts.",
  },
  {
    value: "privacy",
    question: "Where do my prompts go?",
    answer:
      "The prompt builder runs in this tab. Reloading clears your drafts. Copying a prompt puts it on your device’s clipboard.",
  },
];

// Closed panels stay in the DOM as hidden-until-found, so the browser's own
// find-in-page reveals the matching section instead of skipping it.
function SearchableFaqAccordion() {
  return (
    <div className="flex flex-col gap-3">
      <Accordion hiddenUntilFound>
        {FAQ.map((item) => (
          <AccordionItem key={item.value} value={item.value}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>
              <div className="text-muted-foreground">{item.answer}</div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

export { SearchableFaqAccordion };
