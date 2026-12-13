'use client';

import { useState } from 'react';
import { Arrow, Emblem } from './ui';
import { Ticket } from './cinema';
import { families } from './families';
import './workspace.css';

const threads = ['The Rain Room', 'Interview notes', 'Seat booking rules'];

const openWeightsCode = `export function createScreening(seats = 40, price = 12) {
  const bookings = new Map<string, { refunded: boolean }>();
  return {
    reserve(id: string) {
      if (bookings.has(id)) return 'duplicate';
      if (bookings.size >= seats) return 'full';
      bookings.set(id, { refunded: false });
      return 'reserved';
    },
    cancel(id: string) { return bookings.delete(id); },
    refundIfDry(raining: boolean) {
      if (raining) return 0;
      let total = 0;
      for (const booking of bookings.values()) {
        if (booking.refunded) continue;
        booking.refunded = true;
        total += price;
      }
      return total;
    },
  };
}`;

const fastCode = `const canBook = (booked: number) => booked < 40;
const refundIfDry = (raining: boolean, guests: number) => (raining ? 0 : guests * 12);`;

const frontierText = 'Three rules cover it. A guest holds one seat at most, bookings stop at 40, and a dry night refunds each guest $12 once. I\u2019d write tests for those three before any code.';

function User({ children }: { children: string }) {
  return <p className="user"><span className="visually-hidden">You: </span>{children}</p>;
}

function Label({ index, beam }: { index: number, beam?: 'to' }) {
  return <div className="label">
    <span className="node" data-beam={beam} aria-hidden="true"/>
    <Emblem index={index}/>
    <span>{families[index].heading}</span>
  </div>;
}

function Handoff({ from, children, beam }: { from: string, children: string, beam?: 'from' }) {
  return <div className="handoff">
    <span className="node" data-beam={beam} aria-hidden="true"/>
    <span>{from}</span>
    <span>{children}</span>
  </div>;
}

// Places the light at the second handoff node and sets how far it travels to the last reply node.
function aim(beam: HTMLElement | null) {
  const stream = beam?.parentElement;
  const from = stream?.querySelector('[data-beam="from"]');
  const to = stream?.querySelector('[data-beam="to"]');
  if (!beam || !stream || !from || !to) return;
  const top = stream.getBoundingClientRect().top;
  const start = from.getBoundingClientRect().top - top + 0.5;
  beam.style.top = start + 'px';
  beam.style.setProperty('--travel', (to.getBoundingClientRect().top - top + 0.5 - start) + 'px');
}

export function Workspace() {
  const [choice, setChoice] = useState(2);
  const [changes, setChanges] = useState(0);
  const name = families[choice].heading;
  const handoff = choice === 1 ? 'Still on Fast' : 'Switched to ' + name;

  return <section id="preview" className="workspace" aria-labelledby="workspace-title">
    <div className="wrap">
      <header className="workspace-head">
        <h2 id="workspace-title">One conversation, three models</h2>
        <p>Frontier plans the idea, Fast writes the invitation and Open weights writes the code. Nobody repeats the brief.</p>
      </header>
      <div className="window">
        <aside className="threads">
          <p className="threads-label">Threads</p>
          <ul>
            {threads.map((t, i) => <li key={t} aria-current={i === 0 ? 'true' : undefined}>{t}</li>)}
          </ul>
        </aside>
        <div className="pane">
          <div className="pane-head">
            <h3>The Rain Room</h3>
            <span>Example conversation with prepared replies</span>
          </div>
          <div className="chat">
            <User>What if I opened a cinema that only runs when it rains?</User>
            <div className="stream">
              <div className="turn">
                <Label index={0}/>
                <p>Start with a 40-seat indoor room. Watch the forecast, release tickets the morning rain is due, and offer a refund or first pick on the next rainy night if it stays dry.</p>
              </div>
              <Handoff from="Switched to Fast">Carried: 40 seats, morning ticket release, refund rule</Handoff>
              <User>Give it a name and write the invitation.</User>
              <div className="turn">
                <Label index={1}/>
                <p>The Rain Room. Forty seats. One screening. Doors open with the first drop.</p>
                <div className="ticket-wrap"><Ticket seats={40}/></div>
              </div>
              <Handoff from={handoff} beam="from">Carried: 40 seats, $12 ticket, refund rule</Handoff>
              <User>Turn the booking rules into code.</User>
              <div className="turn" aria-live="polite" aria-atomic="true">
                <Label index={choice} beam="to"/>
                {choice === 1 ? <pre tabIndex={0}><code>{fastCode}</code></pre>
                  : choice === 0 ? <p>{frontierText}</p>
                  : <pre tabIndex={0}><code>{openWeightsCode}</code></pre>}
              </div>
              {changes > 0 && <span key={changes} className="beam" ref={aim} aria-hidden="true"><i/></span>}
            </div>
          </div>
          <div className="composer">
            <span className="composer-text">Answer the last message with</span>
            <fieldset className="segmented">
              <legend className="visually-hidden">Answer the last message with</legend>
              {families.map((f, i) => <label key={f.heading}>
                <input type="radio" name="answer" checked={choice === i}
                  onChange={() => { setChoice(i); setChanges(c => c + 1); }}/>
                <Emblem index={i}/>{f.heading}
              </label>)}
            </fieldset>
            <a className="link" href="/studio">Try it with your own numbers <Arrow/></a>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
