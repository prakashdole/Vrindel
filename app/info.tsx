import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const topics = [
  ['About ABCDE', 'ABCDE brings several AI models into one conversation. Try switching models in the Friday launch example and see how the next answer uses details from the first.'],
  ['Privacy & data', 'The chat example is scripted. The prompt builder works in this tab and sends no text to a model. This browser remembers when you finish the intro. Account details are stored on this server, and a cookie keeps you signed in.'],
  ['Terms of use', 'This is a product preview. The examples illustrate how models can work together. Check important information independently. You’re responsible for your prompts and how you use any output.'],
  ['Accessibility', 'Press Enter on the opening cue to reach the homepage. Use Tab to move between controls, arrow keys to change the selected model, and Escape to close dialogs. Your device’s reduced motion setting turns off the scroll animation.'],
];

// Opens one topic from a link-styled trigger with its own label, as in the footer.
export function InfoLink({ topic, children }: { topic: string; children: React.ReactNode }) {
  const [title, description] = topics.find(([name]) => name === topic)!;
  return <Dialog>
    <DialogTrigger>{children}</DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
    </DialogContent>
  </Dialog>;
}

export function InfoLinks({ policiesOnly = false }: { policiesOnly?: boolean }) {
  return topics.filter(([title]) => !policiesOnly || title === 'Privacy & data' || title === 'Terms of use').map(([title, description]) =>
    <Dialog key={title}>
      <DialogTrigger render={<Button variant="link" type="button"/>}>{title}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>);
}
