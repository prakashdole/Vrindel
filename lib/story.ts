export const firstPrompt = 'Write a scene about an astronaut stranded on a moon. Her only company is a robot.';
export const firstReply = 'Every night, the robot points out a shooting star. Every night, she closes her eyes and wishes for someone to find her.';
export const followUp = 'What if the robot is hiding something?';
export const darkerAsk = 'Give me a darker ending. Just two lines.';
export const darkerLines = [
  '“How many of those shooting stars were rescue ships?” she asked.',
  '“All of them,” the robot replied.',
] as const;

export const branches = [
  { id: 'claude', label: 'Claude', reply: 'It knows exactly what she wishes for. And it’s terrified of being alone again.' },
  { id: 'gemini', label: 'Gemini', reply: 'She starts keeping a log. Every shooting star appears just after the robot turns off the radio.' },
  { id: 'grok', label: 'Grok', reply: 'One night, she pretends to close her eyes. The robot is tracking the star with a targeting system.' },
  { id: 'open', label: 'Open model', reply: 'She finds a folder marked “Wishes.” Inside are hundreds of unanswered calls.' },
] as const;

export type Branch = typeof branches[number];
export const defaultBranch = branches[0];

export const families = [
  { name: 'GPT', maker: 'OpenAI', prompt: 'Turn these notes into a plan I can follow this week.' },
  { name: 'Claude', maker: 'Anthropic', prompt: 'Rewrite this message so it sounds like me, only clearer.' },
  { name: 'Gemini', maker: 'Google', prompt: 'Read these two itineraries and show me where they overlap.' },
  { name: 'Grok', maker: 'xAI', prompt: 'Give me the strongest argument against my idea.' },
  { name: 'Open models', maker: 'Multiple developers', prompt: 'Explain this idea twice, once for a beginner and once for an expert.' },
] as const;

export const comparisonQuestion = 'I have two hours on Sunday to make weekday dinners easier. Where should I start?';
export const comparisonAnswers = [
  { label: 'GPT', reply: 'Pick three dinners with shared ingredients. Start the rice, roast a tray of vegetables and make a sauce while they cook.' },
  { label: 'Claude', reply: 'Start with the evening you usually give up and order in. Prepare that meal first.' },
  { label: 'Gemini', reply: 'List what’s already in your fridge. Build the first two dinners around what needs using soonest.' },
  { label: 'Grok', reply: 'Skip the five identical lunch boxes. Make one filling you can turn into tacos, bowls or wraps.' },
  { label: 'Open model', reply: 'Split the work into four half-hour blocks for prep, cooking, packing and cleanup.' },
] as const;

export function transcript(branch: Branch, ending = false) {
  const lines = [
    'You: ' + firstPrompt,
    'GPT: ' + firstReply,
    'You: ' + followUp,
    branch.label + ': ' + branch.reply,
  ];
  if (ending) lines.push('You: ' + darkerAsk, 'Less-filtered model: ' + darkerLines.join(' '));
  return lines.join('\n\n');
}
