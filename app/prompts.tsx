'use client';

import { useRef, useState } from 'react';
import { ArrowUpIcon, PlusIcon } from '@keyline-icons/react';
import { CopyButton } from '@/components/examples/c-button-42';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChatComposer, ChatComposerAddon, ChatComposerSend, ChatComposerTextarea } from '@/components/ui/cilo/chat-composer/chat-composer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const templates = [
  {
    task: 'Plan', model: 'Astra 6', question: 'What are you planning?',
    ideas: ['A product launch', 'A weekend trip', 'A study schedule'],
    build: (topic: string) => `Help me plan the following project.\n\n${topic}\n\nAsk me about the deadline, budget and people involved. Then break it into milestones, flag the riskiest assumption and give me one action I can take today.`,
  },
  {
    task: 'Write', model: 'Fable 5.1', question: 'What do you want to write?',
    ideas: ['A launch email', 'A cover letter', 'A product brief'],
    build: (topic: string) => `Help me write this piece.\n\n${topic}\n\nAsk who will read it and what I want them to do next. Draft two different openings and a concise version in plain language. Mark any facts I still need to provide.`,
  },
  {
    task: 'Code', model: 'GPT Soul 6.1', question: 'What do you want to build?',
    ideas: ['A habit tracker', 'A CSV parser', 'A portfolio site'],
    build: (topic: string) => `Build a small working version of this idea.\n\n${topic}\n\nFirst ask which language and environment to use. Show the smallest implementation, how to run it and a test for an edge case. Explain the main tradeoff.`,
  },
  {
    task: 'Learn', model: 'Argan', question: 'What would you like to understand?',
    ideas: ['Neural networks', 'Black holes', 'Compound interest'],
    build: (topic: string) => `Teach me about the following topic.\n\n${topic}\n\nStart with an everyday example, then explain the underlying idea. Ask one question to test my understanding and wait for my answer before going further.`,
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

  return <form className="flex flex-col gap-4" onSubmit={event => {
    event.preventDefault();
    if (text) setBuilt(true);
  }}>
    <ChatComposer inset="lg" variant="border">
      <ChatComposerTextarea ref={field} size="tall" aria-label={template.question}
        placeholder={template.question} value={topic} maxLength={1000}
        onChange={event => { setTopic(event.target.value); setBuilt(false); }}
        onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}/>
      <ChatComposerAddon align="block-end">
        <span className="mr-auto text-xs">Suggested model · {template.model}</span>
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
      {built && <div className="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
        <div className="flex items-center gap-2">
          <h3 className="mr-auto font-semibold">Your prompt</h3>
          <Button type="button" variant="ghost" onClick={() => edit('')}>
            <PlusIcon aria-hidden data-icon="inline-start"/>New prompt
          </Button>
          <CopyButton value={prompt} label="Copy prompt"/>
        </div>
        <p className="whitespace-pre-wrap wrap-anywhere text-muted-foreground">{prompt}</p>
      </div>}
    </div>
  </form>;
}

export function PromptBuilder() {
  return <section id="prompts" className="split" aria-labelledby="prompts-title">
    <div className="section-copy">
      <h2 id="prompts-title">Prompt library</h2>
      <p>Choose a task and add a topic. Press the arrow or Enter to build a prompt you can copy into any chat. Shift + Enter adds a new line.</p>
      <p className="text-sm text-muted-foreground">The templates run in your browser. Your text stays here.</p>
    </div>
    <Card>
      <CardContent>
        <Tabs defaultValue={templates[0].task} className="gap-4">
          <TabsList className="w-full" aria-label="Prompt task">
            {templates.map(({task}) => <TabsTrigger key={task} value={task}>{task}</TabsTrigger>)}
          </TabsList>
          {templates.map(template => <TabsContent key={template.task} value={template.task} keepMounted>
            <PromptForm template={template}/>
          </TabsContent>)}
        </Tabs>
      </CardContent>
    </Card>
  </section>;
}
