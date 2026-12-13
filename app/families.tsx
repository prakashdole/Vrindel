import { Emblem } from './ui';

export const question = 'What if I opened a cinema that only runs when it rains?';
export const families = [
  {
    name: 'Frontier', heading: 'Frontier',
    description: 'Flagship proprietary models for the questions that take a few turns to untangle.',
    plan: 'Start with a 40-seat indoor cinema. Watch the forecast, then release tickets on the morning of each show.',
    invitation: 'One night, forty seats and a film chosen by the weather. Doors open with the first drop.',
    example: 'If it stays dry, offer every guest a refund or first pick on the next rainy night.',
    task: 'Plan for a dry night',
  },
  {
    name: 'Fast', heading: 'Fast',
    description: 'Lighter proprietary models for quick edits, short drafts and everyday questions.',
    plan: 'Find a room with 40 seats. Put up a waitlist. Text everyone when rain is forecast.',
    invitation: 'Forty seats. One screening. Doors open with the first drop.',
    example: 'Tonight looks like rain. Your seat is waiting.',
    task: 'Make the invitation fit a text',
  },
  {
    name: 'Open', heading: 'Open weights',
    description: 'Leading open-weight models for a fresh approach to writing, reasoning and code.',
    plan: 'Book a 40-seat room by the night. Set up a rain alert and invite guests in order of signup.',
    invitation: 'Listen for the rain. When it starts, forty of us will watch the city turn into a film.',
    example: 'const admit = (raining, seatsLeft) =>\n  raining && seatsLeft > 0',
    task: 'Turn the door policy into code',
  },
];

export function Selector({ name, label, value, onChange }: {
  name: string, label: string, value: number, onChange: (i: number) => void
}) {
  return <div className="selector" role="radiogroup" aria-label={label}>
    {families.map((family, index) => <label key={family.name}>
      <input type="radio" name={name} value={family.name} checked={value === index} onChange={() => onChange(index)}/>
      <Emblem index={index}/>{family.name}
    </label>)}
  </div>;
}
