import Studio from './studio';
import '../resources.css';

export const metadata = { title: 'Interactive demo', description: 'Design a screening for The Rain Room. Switch AI model families and see how context carries forward in a guided local example.' };

export default function Demo() {
  return <main id="main" className="wrap resource studio">
    <header>
      <h1>The Rain Room</h1>
      <p>Change the brief, switch models and see what carries over. This demo uses prepared replies and local calculations.</p>
    </header>
    <Studio/>
  </main>;
}
