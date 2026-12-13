'use client';

import { useState } from 'react';
import { Ticket } from '../cinema';
import { Selector, families } from '../families';
import { Arrow, Emblem } from '../ui';

const followUps = ['Write the invitation', 'Estimate sales', 'Plan for clear skies'];

function response(task: number, model: number, seats: number, price: number) {
  const total = seats * price;
  switch (task) {
    case 1:
      return [
        `At $${price} per ticket, a full house brings in $${total}. If a quarter of the ${seats} seats stay empty, sales fall to $${total * .75}. Both figures are before costs.`,
        `${seats} seats × $${price} = $${total} in gross ticket sales if you sell out.`,
        `const grossSales = (sold) => Math.min(${seats}, Math.max(0, sold)) * ${price};\n// Full house: $${total}`,
      ][model];
    case 2:
      return [
        `Give all ${seats} guests a choice between a $${price} refund and a seat on the next rainy night. Reserve $${total} in case everyone chooses the refund.`,
        `No rain, no show. Roll your $${price} ticket over or take the refund. We’ll text you before doors open.`,
        `Release the ${seats} reservations when the forecast clears. Track every $${price} refund against its booking so a second request doesn’t pay twice.`,
      ][model];
    default:
      return [
        `The Rain Room opens for one screening at the first drop. Join ${seats} guests under one roof. Reserve your seat for $${price}. If the sky stays clear, we’ll offer you a refund.`,
        `The Rain Room. ${seats} seats. $${price} each. One screening. Doors open with the first drop.`,
        `Tonight the weather picks the hour. Listen for rain, then meet us at The Rain Room. ${seats} seats under cover, $${price} to step inside.`,
      ][model];
  }
}

export default function Studio() {
  const [seats, setSeats] = useState(40);
  const [price, setPrice] = useState(12);
  const [model, setModel] = useState(1);
  const [task, setTask] = useState(0);
  return <div className="desk">
    <section className="brief">
      <h2>Set the scene</h2>
      <label>Seats <output>{seats}</output>
        <input type="range" aria-label="Seats" min={20} max={100} step={4} value={seats} onChange={e => setSeats(e.target.valueAsNumber)}/>
      </label>
      <label>Ticket price <output>${price}</output>
        <input type="range" aria-label="Ticket price" min={4} max={32} step={2} value={price} onChange={e => setPrice(e.target.valueAsNumber)}/>
      </label>
      <Ticket seats={seats} href="/#cinema"/>
    </section>
    <section className="demo glass">
      <h2><Emblem index={0}/>Frontier</h2>
      <p>Rent an indoor cinema with {seats} seats. Sell tickets at ${price} each on the morning rain is forecast. Start the film when it rains.</p>
      <h3>Continue with</h3>
      <Selector label="Continue the plan with" name="studio" value={model} onChange={setModel}/>
      <div className="tasks">
        {followUps.map((label,i) => <button key={label} aria-pressed={task === i} onClick={() => setTask(i)}>{label}</button>)}
      </div>
      <div className="response" aria-live="polite" aria-atomic="true">
        <h2><Emblem index={model}/>{families[model].heading}</h2>
        <p>{response(task,model,seats,price)}</p>
      </div>
      <a className="text-link" href="/#cinema">Visit the cinema <Arrow/></a>
    </section>
  </div>;
}
