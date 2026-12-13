import { Arrow, Emblem } from '../ui';
import { Copy } from './copy';
import '../resources.css';

export const metadata = { title: 'Guides', description: 'Three practical multi-model workflows and reusable prompts.' };

const workflows = [
  {
    name:'From idea to opening night',
    note:'Let a planning model find the constraints. Switch to a faster writer once the details are settled.',
    steps: [
      ['Frontier', 'I want to open a cinema that only runs when it rains. Design one screening for 40 guests in a rented space. Include what happens if the forecast changes. List any decisions I still have to make.'],
      ['Fast', 'Use the plan above to write the invitation in 40 words. Keep the capacity, weather rule and cancellation terms. Leave any unconfirmed details in square brackets.'],
    ],
  },
  {
    name:'From notes to a decision',
    note:'Separate what people actually said from what the team thinks they meant.',
    steps: [
      ['Fast', 'Group these anonymized interview notes by the problems people describe. Give each problem a short name and quote one supporting sentence. Flag anything ambiguous. Here are the notes: [paste notes]'],
      ['Frontier', 'Which problem has the strongest evidence? Show what contradicts that conclusion and suggest one cheap experiment to resolve the uncertainty. Refer back to the notes.'],
    ],
  },
  {
    name:'From a rule to working code',
    note:'Ask for examples first. Hand the edge cases to another model for implementation.',
    steps: [
      ['Frontier', 'List test cases for a reservation system with 40 seats. Reservations must never exceed capacity and cancellation must free exactly one seat. Include duplicate submissions.'],
      ['Open weights', 'Write a small TypeScript implementation for one event in memory and runnable tests using node:test for the cases above. Explain what must change if several servers handle bookings.'],
    ],
  },
];

export default function Guides() {
  return <main id="main" className="wrap resource guides">
    <header><h1>Guides</h1><p>Three ways to hand work from one AI model to another. Copy the prompts and try them with your own project.</p></header>
    {workflows.map(({name,note,steps}, index) =>
      <section className="workflow" key={name}>
        <div><Emblem index={index}/><h2>{name}</h2><p>{note}</p></div>
        <div>
          {steps.map(([family, text]) => <div key={family} className="script">
            <h3>{family}</h3><blockquote>{text}</blockquote><Copy text={text}/>
          </div>)}
        </div>
      </section>)}
    <a className="silver" href="/studio">Try the cinema demo <Arrow/></a>
  </main>;
}
