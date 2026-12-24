'use client';

import { useRef, useState } from 'react';
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { ArrowUpIcon, PlusIcon } from '@keyline-icons/react';
import { CopyButton } from '@/components/examples/c-button-42';
import { Button } from '@/components/ui/button';
import { ChatComposer, ChatComposerAddon, ChatComposerSend, ChatComposerTextarea } from '@/components/ui/cilo/chat-composer/chat-composer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Headline, Rise } from '@/components/vrindel/headline';

const templates = [
  {
    task: 'Explore', question: 'What are you deciding between?',
    ideas: ['A laptop for university', 'Two places to live', 'A new hobby'],
    build: (topic: string) => `Help me think through ${topic}. Ask what matters most to me, compare three realistic options and explain the trade-offs.`,
  },
  {
    task: 'Write', question: 'What would you like to write?',
    ideas: ['A cover letter', 'A difficult reply', 'A thank-you note'],
    build: (topic: string) => `Help me write the following in my own voice. ${topic} Ask who will read it and what I want them to do. Give me a concise draft and flag any missing facts.`,
  },
  {
    task: 'Research', question: 'What would you like to investigate?',
    ideas: ['Headphones under ₹5,000', 'Electric vehicles', 'AI in education'],
    build: (topic: string) => `Investigate ${topic}. If you can browse, cite dated primary sources for the main claims. Separate evidence from opinion and flag anything you cannot verify.`,
  },
  {
    task: 'Learn', question: 'What would you like to understand?',
    ideas: ['Black holes', 'Compound interest', 'Conversational Spanish'],
    build: (topic: string) => `Teach me about ${topic}. Start with an everyday example, then ask one question to check my understanding. Wait for my answer.`,
  },
  {
    task: 'Plan', question: 'What are you planning?',
    ideas: ['A weekend trip', 'A study schedule', 'A birthday dinner'],
    build: (topic: string) => `Help me plan ${topic}. Ask about my budget, deadline and constraints. Then give me a practical sequence and one thing I can do today.`,
  },
];

function PromptForm({ template }: { template: typeof templates[number] }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [topic, setTopic] = useState('');
  const [built, setBuilt] = useState(false);
  const text = topic.trim();
  const prompt = template.build(text);

  function edit(value: string) {
    setTopic(value);
    setBuilt(false);
    field.current?.focus();
  }

  function openInChat() {
    try { sessionStorage.setItem('vrindel:chat-draft', prompt); } catch { /* Draft stays in this tab if storage is blocked. */ }
    location.assign('/chat');
  }

  return <form className="flex flex-col gap-4" onSubmit={event => {
    event.preventDefault();
    if (text) setBuilt(true);
  }}>
    <ChatComposer inset="lg" variant="border">
      <ChatComposerTextarea ref={field} size="tall" aria-label={template.question}
        placeholder="What’s on your mind?" value={topic} maxLength={1000}
        onChange={event => { setTopic(event.target.value); setBuilt(false); }}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}/>
      <ChatComposerAddon align="block-end">
        <span className="mr-auto text-xs">Build a prompt here, then open it in chat.</span>
        <ChatComposerSend type="submit" disabled={!text} shape="circle" aria-label="Build prompt" title="Build prompt">
          <ArrowUpIcon aria-hidden/>
        </ChatComposerSend>
      </ChatComposerAddon>
    </ChatComposer>
    {!built && <div className="flex flex-wrap gap-2">
      {template.ideas.map(idea => <Button variant="outline" size="sm" key={idea} type="button"
        onClick={() => edit(idea)}>{idea}</Button>)}
    </div>}
    <div aria-live="polite" aria-atomic="true">
      {built && <div className="built">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="mr-auto font-semibold">Your prompt</h3>
          <Button type="button" variant="ghost" onClick={() => edit('')}>
            <PlusIcon aria-hidden data-icon="inline-start"/>New prompt
          </Button>
          <CopyButton value={prompt} label="Copy prompt"/>
          <Button type="button" variant="outline" onClick={openInChat}>Open in chat</Button>
        </div>
        <p className="built-prompt" key={prompt}>{prompt}</p>
      </div>}
    </div>
  </form>;
}

export function PromptBuilder() {
  return <section id="prompts" className="split" aria-labelledby="prompts-title">
    <div className="section-copy">
      <Headline id="prompts-title" lines={['Start with anything.']}/>
      <p>A question, a half-finished thought, or something you’ve been meaning to figure out.</p>
      <p className="text-sm text-muted-foreground">Build a prompt here, then open it in chat. The builder does not browse or generate an answer.</p>
    </div>
    <Rise className="builder" delay={0.1}>
        <Tabs defaultValue={templates[0].task} className="gap-4">
          <TabsList className="builder-tabs" aria-label="Prompt task">
            <TabsPrimitive.Indicator className="builder-pill" renderBeforeHydration/>
            {templates.map(({task}) => <TabsTrigger key={task} value={task}>{task}</TabsTrigger>)}
          </TabsList>
          {templates.map(template => <TabsContent key={template.task} value={template.task} keepMounted>
            <PromptForm template={template}/>
          </TabsContent>)}
        </Tabs>
    </Rise>
  </section>;
}
