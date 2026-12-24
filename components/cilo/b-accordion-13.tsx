"use client"

import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";

const FAQ = [
  {
    value: "about",
    question: "What is Vrindel?",
    answer:
      "Vrindel is a browser-based AI chat designed to let you switch models in the same conversation. Try the scripted example here, or sign in to open the chat.",
  },
  {
    value: "models",
    question: "What happens when I switch models?",
    answer:
      "Everything above stays in place and the next answer comes from the model you picked. It receives the earlier messages and files unless you leave some out under Review what’s shared. Nothing is sent until you press Send.",
  },
  {
    value: "free",
    question: "Is there a free plan?",
    answer:
      "No. Vrindel is paid only. You can explore the scripted example without a subscription.",
  },
  {
    value: "choice",
    question: "Which models can I use?",
    answer:
      "The examples on this page are scripted and don’t provide live access. The model menu in chat lists the models connected right now.",
  },
  {
    value: "compare",
    question: "Can I compare answers?",
    answer:
      "Yes. Compare models on this page shows five sample replies to one question. In chat, Compare sends your question to up to four models separately. Switching continues one conversation instead.",
  },
  {
    value: "safety",
    question: "What does Uncensored mean?",
    answer:
      "It refers to optional models with fewer built-in content restrictions. Responses can still be inaccurate or explicit, and usage rules apply.",
  },
  {
    value: "open",
    question: "What are open models?",
    answer:
      "Developers release these models under different licenses. Access to model weights alone does not tell you what uses are permitted.",
  },
  {
    value: "research",
    question: "Can it search the web or read files?",
    answer:
      "Chat reads text, Markdown, CSV and JSON files. It doesn’t search the web, and it can’t read PDFs or images yet. The Research tab here only helps you write a prompt.",
  },
  {
    value: "privacy",
    question: "Where do my prompts go?",
    answer:
      "The prompt builder keeps drafts in this tab. Open in chat carries one over without sending it. Conversations in chat are saved to your account, and each message goes to the model you chose.",
  },
  {
    value: "billing",
    question: "How does billing work here?",
    answer:
      "Both paid plans include every model. The $10 plan combines unlimited use of selected models with generous limits on top frontier and Uncensored models. The $30 plan includes unlimited use of every model.",
  },
  {
    value: "other",
    question: "Does a Vrindel plan include other AI subscriptions?",
    answer:
      "Vrindel gives you access inside Vrindel. Separate ChatGPT, Claude or Gemini subscriptions are not included.",
  },
  {
    value: "install",
    question: "Do I need to install anything?",
    answer:
      "No. Open Vrindel in your desktop or mobile browser.",
  },
];

// Closed panels stay in the DOM as hidden-until-found, so the browser's own
// find-in-page reveals the matching section instead of skipping it.
function SearchableFaqAccordion() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const items = needle ? FAQ.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(needle)) : FAQ;
  return (
    <div className="flex flex-col gap-3">
      <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a question" aria-label="Find a question"/>
      {!items.length && <p className="text-sm text-muted-foreground">No matching questions.</p>}
      <Accordion hiddenUntilFound>
        {items.map((item) => (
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
