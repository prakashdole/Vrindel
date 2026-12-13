import { notFound } from 'next/navigation';
import { Arrow } from '../ui';
import '../resources.css';

type Policy = {
  slug: string;
  title: string;
  summary: string;
  sections: [string, React.ReactNode][];
};

const policies: Policy[] = [
  {
    slug: 'terms',
    title: 'Terms & conditions',
    summary: 'These proposed terms cover the VRINDEL preview. Live chat, accounts and paid subscriptions are still in development.',
    sections: [
      ['Who provides VRINDEL', <>VRINDEL is the working name of a multi-model AI service. The legal operator, registered address, contact details, countries served and minimum age for access are pending confirmation.</>],
      ['Using the preview', <>Explore the prepared conversations, try the local demo and adapt our example prompts. Please respect the <a href="/acceptable-use">acceptable use policy</a>. No purchase or account is required for this preview.</>],
      ['Your work and AI replies', <>Only submit material you have permission to share. For any future chat, rights to inputs, generated results and commercial use will depend on the final service terms and applicable provider licenses. Review answers before relying on them. They may be inaccurate or similar to other users’ results.</>],
      ['Model changes', <>The proposed service groups models by capability. Models, availability, context limits and response times can vary. The labels in the demo are illustrative and do not promise access to any particular provider or version.</>],
      ['Payment and ending access', <>The published prices are proposals. See <a href="/billing">billing and refunds</a> for outstanding details. Rules for account termination, appeals, advance notice of changes and access to past chats are still being prepared.</>],
      ['Rights and disputes', <>These drafts do not limit rights that apply by law. Warranties, liability, dispute resolution, governing law, the effective date and the contact for notices are pending legal review.</>],
    ],
  },
  {
    slug: 'privacy',
    title: 'Privacy policy',
    summary: 'This notice separates what happens on the preview site today from what still needs to be decided for live AI chat.',
    sections: [
      ['Who handles your information', <>The operator’s legal identity, address and designated privacy contact will be listed here before launch. This preview has no account registration or payment form.</>],
      ['Visiting this site', <>Your browser requests pages, fonts, images, sound and video from the site. The server receives network details such as your IP address, browser information and the requested path to deliver those files. The production host, logging practices, processing locations and retention periods are unconfirmed.</>],
      ['What stays in your browser', <>The demo runs on this page. The site uses your selections to update the example and does not send them to an AI provider. A <a href="/cookies">session preference</a> remembers the introduction. The preview includes no third-party advertising or analytics scripts.</>],
      ['If you switch models in live chat', <>A future switch may send earlier prompts and replies to another provider to continue the conversation. The provider list, data categories, purposes, legal bases, regional transfers, safeguards, training permissions, human review, deletion and retention periods must be confirmed before that feature opens.</>],
      ['Your choices and rights', <>Depending on where you live, you may have rights to access, correct, export or delete data, object to some uses, withdraw consent or complain to a regulator. The verification process, contact for requests, escalation route and rules for children’s data are pending. You can clear the site preference in your browser now.</>],
      ['Changes to this notice', <>A dated notice will replace this draft when hosting and service arrangements are confirmed. Do not provide confidential or personal information in a demo.</>],
    ],
  },
  {
    slug: 'acceptable-use',
    title: 'Acceptable use',
    summary: 'The same rules apply across every model family. Fewer content filters do not remove the responsibility to use a model safely.',
    sections: [
      ['Protect people', <>Do not use VRINDEL to threaten, harass, exploit or abuse people. Sexual content involving minors, non-consensual intimate material and instructions intended to cause harm are prohibited.</>],
      ['Protect privacy and rights', <>Do not upload private information without permission. Respect copyrights and licenses. Do not impersonate a person, use a likeness without appropriate permission or present a fabricated event as authentic.</>],
      ['Respect the service', <>Do not attempt to break into accounts, extract confidential information, disrupt access, evade limits, distribute malicious software or use the service for fraud or spam.</>],
      ['Keep a person responsible', <>Verify significant claims. Never use an AI answer as the sole basis for a decision affecting someone’s health, safety, work, education or access to essential services. Explain when AI assistance matters to the people receiving your work.</>],
      ['Uncensored and reporting', <>The planned dedicated model can produce explicit, offensive or incorrect responses. Eligibility, provider restrictions, review procedures, enforcement, appeals and a monitored reporting channel are pending. See <a href="/help#reporting">reporting guidance</a>.</>],
    ],
  },
  {
    slug: 'billing',
    title: 'Billing & refunds',
    summary: 'This is a plan preview. There is no checkout, trial enrollment or recurring charge on this website.',
    sections: [
      ['Proposed plans', <>The <a href="/#plans">plan comparison</a> describes Core and Pro. Prices, currency, billing interval, taxes and precise allowances are subject to confirmation. There is no payment action in the demo.</>],
      ['Usage and API access', <>The proposed plans have limits on simultaneous requests, request rates and token throughput. “Unlimited” refers to the planned message allowance. API metering, separate fees, resets, fair use and exceptions remain undecided.</>],
      ['Renewals and cancellation', <>Before sales open, the checkout terms will need to explain the full amount, payment method, renewal schedule, how to cancel or change plans and when access ends. No subscription is created by visiting this site.</>],
      ['Refunds and complaints', <>Refund eligibility, request deadlines, processing times, payment provider and a monitored support or grievance contact are pending. Mandatory consumer rights are unaffected by this draft.</>],
    ],
  },
  {
    slug: 'cookies',
    title: 'Cookies & storage',
    summary: 'The VRINDEL preview uses one tab preference to avoid replaying the opening sequence during your visit.',
    sections: [
      ['Remembering the ribbon', <>The homepage stores <code>vrindel:unfolded</code> with the value <code>1</code> in your browser’s session storage once you reach the main screen. It contains no chat or account information. Session storage normally clears when you close the tab, though some browsers can restore it.</>],
      ['Your controls', <>To watch again, use <a href="/#intro">Replay intro</a>. To remove the preference, clear this site’s data from your browser. Blocking storage still lets you use the preview. The intro may replay. If your device requests reduced motion, the page opens directly on the headline.</>],
      ['Cookies and third parties', <>The application does not set advertising or analytics cookies in the current preview. Production hosting, account cookies, analytics providers and any required consent settings are pending review.</>],
    ],
  },
  {
    slug: 'transparency',
    title: 'AI transparency',
    summary: 'The examples are scripted. The Rain Room is a fictional cinema created to show how one conversation can take different directions.',
    sections: [
      ['What the demo does', <>The site selects prepared passages, fills in the details you choose and calculates ticket totals locally. No model receives a request. The exterior and interior of The Rain Room are AI-generated images. The on-screen ticket is a design example with no admission value.</>],
      ['How switching is intended to work', <>You would choose another model in an existing conversation. To answer a follow-up, the new model may need earlier messages. The amount of context available and how much data reaches each provider depend on the final integration.</>],
      ['What the names mean', <>Frontier represents flagship proprietary models. Fast represents lighter proprietary models. Open refers to models with published weights, whose licenses can differ. Uncensored is a separate proposed model with fewer filters. These are categories, not provider endorsements.</>],
      ['Limitations', <>Model answers can contain invented details, bias and outdated information. Check sources, test code and review important work with a qualified person. The demo does not measure model accuracy, speed or availability.</>],
      ['Before live access', <>Provider identities, supported locations and ages, model terms, content review and data handling are still being decided. See the <a href="/privacy">privacy notice</a> and <a href="/acceptable-use">usage rules</a>.</>],
    ],
  },
];

type Props = { params: Promise<{policy: string}> };
export const dynamicParams = false;
export function generateStaticParams() {
  return policies.map(({slug}) => ({policy: slug}));
}
async function current({params}: Props) {
  const { policy } = await params;
  return policies.find(p => p.slug === policy) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const doc = await current(props);
  return { title: doc.title, description: doc.summary, robots: { index: false } };
}

export default async function PolicyPage(props: Props) {
  const doc = await current(props);
  return <main id="main" className="resource reading wrap">
    <div className="policy-head">
      <p className="status">Draft for review · No effective date</p>
      <h1>{doc.title}</h1>
      <p>{doc.summary}</p>
    </div>
    <div className="policy-body">
      <nav aria-label="Policies">
        {policies.map(({slug,title}) => <a key={slug} href={'/'+slug} aria-current={doc.slug === slug ? 'page' : undefined}>{title}</a>)}
      </nav>
      <article>
        {doc.sections.map(([title, body]) => <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
        <a className="text-link" href="/help">Visit help center <Arrow/></a>
      </article>
    </div>
  </main>;
}
