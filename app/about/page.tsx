import { Arrow } from '../ui';
import '../resources.css';

export const metadata = { title: 'About', description: 'Why VRINDEL is building a shared conversation across AI models.' };

export default function About() {
  return <main id="main" className="wrap resource about">
    <header>
      <h1>Why we’re<br/>building VRINDEL.</h1>
      <p>Changing AI models should be as easy as bringing another person into the room.</p>
    </header>
    <img className="assembly" src="/motion/ribbons60/assembly-1920/217.webp" width="1920" height="1080" alt="Thin metal ribbons twist together into one continuous thread."/>
    <article>
      <h2>The cost of starting over</h2>
      <p>Imagine spending an hour working through the details of opening a cinema. You know how many seats you have, what a ticket costs and how you’ll handle a change in the weather. Now you want a different model to write the invitation.</p>
      <p>Starting a new chat means deciding which parts to copy, what to leave out and how to explain it all again. It’s easy to lose the one detail that makes the idea work.</p>
      <h2>Keep the decisions in the room</h2>
      <p>Our goal is one conversation where you choose the model for each turn. A careful planner, a quick editor and an open-weight model can all work from the same brief. You decide when to switch.</p>
      <h2>Where we are today</h2>
      <p>The Rain Room is an interactive sketch of that experience. The replies are prepared examples. Live models, accounts and subscriptions are still in development.</p>
      <a className="text-link" href="/studio">Try the demo <Arrow/></a>
    </article>
  </main>;
}
