// Sample content for the chat preview. Models aren't connected yet, so every reply here is written in advance.
// Model names were checked against OpenRouter's catalogue on 13 December 2026.
// ponytail: the lineup is a placeholder until the owner confirms which models VRINDEL offers.

export type Family = 'frontier' | 'open' | 'uncensored';

export const families: { id: Family, name: string, models: string[] }[] = [
  { id: 'frontier', name: 'Frontier', models: ['GPT-6.3 Astra', 'GPT-6 Luna', 'Claude Fable 5.2', 'Claude Opus 5.5', 'Claude Haiku 5.5', 'Gemini 4 Neon'] },
  { id: 'open', name: 'Open weights', models: ['Kimi K3.1 Pro', 'DeepSeek V4.1 Flash', 'GLM 5.3', 'Nemotron 3 Ultra', 'MiMo-V2.6-Flash'] },
  { id: 'uncensored', name: 'Uncensored', models: ['Venice Uncensored', 'Hermes 4 405B'] },
];

export type Bot = { id: string, name: string, look: 'blue' | 'red' | 'silver' };

export const bots: Bot[] = [
  { id: 'code-partner', name: 'Code Partner', look: 'blue' },
  { id: 'writer', name: 'Writer', look: 'red' },
  { id: 'planner', name: 'Planner', look: 'silver' },
];

export type Part = string | { list: string[] } | { code: string, lang: string } | { draft: string };
export type Reply = { model: string, time: string, parts: Part[] };
export type Turn = { you: string } | Reply | { switched: string, carried: string } | { unsent: string };
export type Chat = { id: string, title: string, group?: string, bot?: string, turns: Turn[] };

export const groups = ['Today', 'The Rain Room', 'Work', 'Personal'];

// Also shown on the homepage (workspace.tsx), so both stay the same.
export const screeningCode = `export function createScreening(seats = 40, price = 12) {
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

export const chats: Chat[] = [
  { id: 'effect-twice', title: 'Why does useEffect run twice?', bot: 'code-partner', turns: [
    { you: 'My useEffect fetches the user twice when the page loads. Why?' },
    { model: 'Claude Opus 5.5', time: '9:12 AM', parts: [
      'That’s React’s Strict Mode in development. React mounts your component, unmounts it and mounts it again to check that the effect cleans up after itself. Production builds run it once.',
      'Keep Strict Mode on and give the effect a cleanup, so the first request is cancelled:',
      { lang: 'tsx', code: `useEffect(() => {
  const controller = new AbortController();
  fetch('/api/user', { signal: controller.signal })
    .then(response => response.json())
    .then(setUser)
    .catch(error => {
      if (error.name !== 'AbortError') setError(error);
    });
  return () => controller.abort();
}, []);` },
      'You’ll still see two requests in the Network tab, but the first is cancelled and only one result reaches your state.',
    ] },
  ] },
  { id: 'deposit', title: 'Ask the landlord for my deposit back', bot: 'writer', turns: [
    { you: 'My landlord is keeping ₹25,000 of my deposit for repainting. I lived there three years and the lease says normal wear is fine. Write a firm but polite reply.' },
    { model: 'GPT-6.3 Astra', time: '6:40 PM', parts: [
      'Here’s a draft. It stays polite, points to the lease and asks for a date.',
      { draft: `Dear Mr Mehta,

Thank you for returning ₹55,000 of my ₹80,000 deposit. I’m writing about the ₹25,000 kept for repainting.

Clause 9 of our lease says normal wear and tear isn’t deducted from the deposit. After three years, faded paint is normal wear, and there was no other damage when I handed back the keys.

Please return the remaining ₹25,000 by 20 December. If you think there was damage, could you send photos and the painter’s quote so we can settle it?

Regards,
Asha` },
      'If there’s no reply by then, send one short reminder that quotes the same clause.',
    ] },
  ] },
  { id: 'goa', title: 'Three days in Goa in July', bot: 'planner', turns: [
    { you: 'Plan three days in Goa in July. We don’t drink, and we like food and old buildings.' },
    { model: 'Kimi K3.1 Pro', time: '11:05 AM', parts: [
      'July is monsoon season, so plan around the rain. The sea is rough and many beach shacks close, but the old towns are quiet and the countryside is green.',
      { list: [
        'Day 1: Panjim. Walk the Latin Quarter in Fontainhas, then have fish curry rice for lunch.',
        'Day 2: The churches of Old Goa in the morning, and a spice farm in Ponda after lunch.',
        'Day 3: Chandor’s old mansions, then a walk on a south Goa beach. Walk, don’t swim.',
      ] },
      'Book a car with a driver. Roads can flood quickly in heavy rain.',
    ] },
    { switched: 'GPT-6 Luna', carried: 'three days, food and old buildings, no bars' },
    { you: 'Make it a checklist I can print.' },
    { model: 'GPT-6 Luna', time: '11:07 AM', parts: [
      'Here’s the plan as a checklist.',
      { list: [
        'Umbrella and shoes that can get wet',
        'Car with a driver for all three days',
        'Day 1: Fontainhas walk, fish curry rice',
        'Day 2: Old Goa churches, Ponda spice farm',
        'Day 3: Chandor mansions, south Goa beach walk',
      ] },
    ] },
  ] },
  { id: 'rain-room', title: 'A cinema that only opens when it rains', group: 'The Rain Room', turns: [
    { you: 'What if I opened a cinema that only runs when it rains?' },
    { model: 'Claude Opus 5.5', time: '8:02 PM', parts: [
      'Start with a 40-seat indoor room. Watch the forecast, release tickets the morning rain is due, and offer a refund or first pick on the next rainy night if it stays dry.',
    ] },
    { switched: 'GPT-6 Luna', carried: '40 seats, morning ticket release, refund rule' },
    { you: 'Give it a name and write the invitation.' },
    { model: 'GPT-6 Luna', time: '8:04 PM', parts: ['The Rain Room. Forty seats. One screening. Doors open with the first drop.'] },
    { switched: 'Kimi K3.1 Pro', carried: '40 seats, $12 ticket, refund rule' },
    { you: 'Turn the booking rules into code.' },
    { model: 'Kimi K3.1 Pro', time: '8:05 PM', parts: [{ lang: 'ts', code: screeningCode }] },
  ] },
  { id: 'reminder', title: 'Reminder text for unconfirmed guests', group: 'The Rain Room', turns: [
    { you: 'Write a text for guests who haven’t confirmed. Rain is forecast for Friday.' },
    { model: 'Gemini 4 Neon', time: '7:30 PM', parts: [
      'Here’s one that fits in a single SMS:',
      { draft: 'Rain is forecast for Friday, so The Rain Room opens at 8 pm. Reply YES by noon to keep your seat. After that, it goes to the waitlist.' },
    ] },
  ] },
  { id: 'refund', title: 'Friendly wording for the refund rule', group: 'The Rain Room', turns: [
    { you: 'Make the dry-night refund rule friendly but clear, for the ticket page.' },
    { model: 'Claude Haiku 5.5', time: '7:41 PM', parts: [
      { draft: 'No rain, no show. If it stays dry, we’ll refund your $12 within three days, or you can keep your seat for the next rainy night instead.' },
      'It leads with the rule, then gives both choices in one sentence.',
    ] },
  ] },
  { id: 'flaky-test', title: 'Checkout test fails only in the full suite', group: 'Work', turns: [
    { you: 'My checkout test passes on its own but fails when I run the whole suite.' },
    { model: 'Claude Fable 5.2', time: '10:18 AM', parts: [
      'When a test fails only in the full suite, another test is usually leaving state behind. In checkout code, the usual cause is a cart created once at the top of the file and shared by every test.',
      { lang: 'ts', code: `// Before: one cart for the whole file
const cart = createCart();

// After: a fresh cart for each test
let cart: Cart;
beforeEach(() => {
  cart = createCart();
});` },
      'If that isn’t it, run the failing test with one other test file at a time. The file that makes it fail is the one leaking state.',
    ] },
  ] },
  { id: 'duplicate-key', title: 'Postgres duplicate key error', group: 'Work', turns: [
    { you: 'ERROR: duplicate key value violates unique constraint "users_email_key". What does this mean?' },
    { model: 'DeepSeek V4.1 Flash', time: '2:14 PM', parts: [
      'You’re inserting a user whose email is already in the table, and the users table allows each email only once.',
      'If a repeat signup should be ignored, let the database handle it:',
      { lang: 'sql', code: `INSERT INTO users (email, name)
VALUES ('asha@example.com', 'Asha')
ON CONFLICT (email) DO NOTHING;` },
      'Use `DO UPDATE SET name = EXCLUDED.name` instead if a second signup should update the name.',
    ] },
  ] },
  { id: 'phone-regex', title: 'Regex for Indian mobile numbers', group: 'Work', turns: [
    { you: 'Regex for Indian mobile numbers, with or without +91.' },
    { model: 'GLM 5.3', time: '4:51 PM', parts: [
      { lang: 'regex', code: String.raw`^(?:\+91[\s-]?)?[6-9]\d{9}$` },
      { list: [
        '`(?:\\+91[\\s-]?)?` allows an optional +91, then an optional space or hyphen.',
        '`[6-9]` checks the first digit. Indian mobile numbers start with 6, 7, 8 or 9.',
        '`\\d{9}` matches the other nine digits.',
      ] },
      'Remove spaces inside the number before you test it, so 98765 43210 passes too.',
    ] },
  ] },
  { id: 'phone-plans', title: 'Which phone plan is cheaper?', group: 'Personal', turns: [
    { you: 'Plan A is ₹349 for 28 days. Plan B is ₹2,999 for a year. Both give 2 GB a day. Which is cheaper?' },
    { model: 'Nemotron 3 Ultra', time: '1:20 PM', parts: [
      'Plan B, by about ₹1,550 a year.',
      { list: [
        'Plan A renews about 13 times a year (365 ÷ 28), so it costs about ₹4,550.',
        'Plan B costs ₹2,999 once.',
      ] },
      'Plan A only makes sense if you might switch networks in the next few months.',
    ] },
  ] },
  { id: 'photos', title: 'Rename holiday photos by date', group: 'Personal', turns: [
    { you: 'I have 2,000 holiday photos named IMG_0001.jpg and so on. Can I rename them by the date they were taken?' },
    { model: 'MiMo-V2.6-Flash', time: '9:47 PM', parts: [
      'Yes. ExifTool does it in one command. Run it inside the folder:',
      { lang: 'sh', code: `exiftool '-FileName<DateTimeOriginal' -d '%Y-%m-%d_%H-%M-%S%%-c.%%e' .` },
      'If two photos were taken in the same second, the second one gets -1 added to its name, so nothing is overwritten. Try it on a copy of the folder first.',
    ] },
  ] },
  { id: 'flooded-cinema', title: 'Horror story in a flooded cinema', group: 'Personal', turns: [
    { you: 'Write the opening of a horror story set in a flooded cinema. Don’t soften it.' },
    { model: 'Venice Uncensored', time: '11:48 PM', parts: [
      'The water reached row F before anyone noticed the projector was still running.',
      'It came in under the exit doors without a sound, black and warm as bathwater, carrying the smell of the river. Mara felt it at her ankles and thought someone had spilled a drink. Then the man beside her stopped laughing. He was staring at the seat in front of him, where the water had already closed over someone’s hair.',
      'On screen, the film kept playing. Nobody in it had noticed the rain either.',
    ] },
  ] },
];
