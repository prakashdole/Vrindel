import { Arrow } from '../ui';
import '../resources.css';

export const metadata = { title: 'Help center', description: 'Get help with the VRINDEL demo, model switching, pricing and accessibility.' };

const questions = [
  ['Can I chat with a live model?', <>The <a href="/studio">interactive demo</a> uses prepared responses. Try changing the size of the cinema, choosing a model family or continuing the same plan with a different task. Accounts and live inference are still in development.</>],
  ['What carries over when I switch?', <>In the demo, the second model gets the first model’s plan, including the seat count. Live models have different context limits. See <a href="/transparency">AI transparency</a> for how the proposed handoff works.</>],
  ['Which models are included?', <>The <a href="/#models">family explorer</a> covers flagship proprietary, lighter proprietary and open-weight models. A separate model with fewer filters is planned for both tiers. Specific providers are still being selected.</>],
  ['Can I sign up or buy a plan?', <>No payments or registrations are open. You can <a href="/#plans">compare the proposed plans</a> and read the <a href="/billing">billing draft</a> without giving us any payment details.</>],
  ['Does the demo save my conversation?', <>The demo selections live in the current page. Refreshing resets them. We remember that you saw the intro for the current browser tab. See <a href="/cookies">cookies and storage</a>.</>],
  ['Can I skip the animation or turn off sound?', <>Open <a href="/#home">the main screen</a> directly or enable reduced motion on your device. The waveform in the top bar switches the ambient soundtrack on or off. Sound starts off.</>],
  ['Can I book a screening at The Rain Room?', <>It’s a fictional venue. Your ticket leads to a short digital screening. Select <a href="/#cinema">Take your seat</a> to see the ribbon film, then use the close button or Escape to return.</>],
] as const;

export default function Help() {
  return <main id="main" className="wrap resource help">
    <header><h1>Help center</h1><p>Answers about the preview and what’s coming next.</p></header>
    <div className="questions">
      {questions.map(([title,answer]) => <details key={title}>
        <summary>{title}<span aria-hidden="true"/></summary><p>{answer}</p>
      </details>)}
    </div>
    <section id="reporting"><h2>Contact & reporting</h2>
      <p>Support, privacy and abuse reporting addresses are pending. When a channel opens, include the page, issue and time it happened. Keep passwords, payment details and private conversations out of reports.</p>
      <a className="text-link" href="/privacy">Privacy policy <Arrow/></a>
    </section>
  </main>;
}
