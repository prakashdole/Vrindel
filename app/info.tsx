import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const topics = [
  ['About Vrindel', 'Vrindel brings different AI models into one conversation. Try the Shooting stars example to see how a second model picks up the story.'],
  ['Privacy & data', 'The homepage chat example is scripted. The prompt builder keeps drafts in this tab. This browser remembers when you finish the intro. Signed-in chat stores your conversations with your account. Each message, with the earlier messages and files you allow, goes to the company hosting the model you chose. Starting checkout shares your account and plan details with Dodo Payments. Card details are entered only on the provider’s checkout page.'],
  ['Terms of use', 'Homepage examples illustrate how models can work together. Check important information independently. You’re responsible for your prompts and how you use any output.'],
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
