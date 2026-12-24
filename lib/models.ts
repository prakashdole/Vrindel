import 'server-only';

export type ModelKind = 'proprietary' | 'open-weight' | 'less-filtered';
export type AccessClass = 'unlimited' | 'limited' | 'paid';

export type CatalogModel = {
  id: string;
  name: string;
  provider: string;
  host: string;
  kind: ModelKind;
  family: 'Frontier' | 'Open models' | 'Uncensored';
  summary: string;
  contextTokens: number;
  files: boolean;
  images: boolean;
  search: boolean;
  access: AccessClass;
  ownerGroup?: 'opus-class' | 'frontier' | 'uncensored';
};

const geminiReady = !!process.env.GEMINI_API_KEY;
const fixture = process.env.VRINDEL_FIXTURE_PROVIDER === '1' && process.env.AUTH_DATABASE_PATH === ':memory:';

function live(ready: boolean, model: CatalogModel): CatalogModel | null {
  return ready ? model : null;
}

// Owner-supplied plan groups stay labels until a verified provider mapping exists.
export const plannedGroups = {
  unlimited: ['Opus', 'Sonnet', 'Sol by GPT', 'Terra'],
  limited: ['Fable', 'Astra', 'Uncensored models'],
} as const;

export function catalog(): CatalogModel[] {
  const models = [
    live(geminiReady, {
      id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'Google', host: 'Google',
      kind: 'proprietary', family: 'Frontier', summary: 'Fast everyday answers',
      contextTokens: 1_000_000, files: true, images: false, search: false, access: 'paid',
    }),
    live(geminiReady, {
      id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'Google', host: 'Google',
      kind: 'proprietary', family: 'Frontier', summary: 'Longer reasoning on the same thread',
      contextTokens: 1_000_000, files: true, images: false, search: false, access: 'paid',
    }),
    live(fixture, {
      id: 'fixture-a', name: 'Fixture A', provider: 'Test fixture', host: 'Local test',
      kind: 'proprietary', family: 'Frontier', summary: 'Deterministic test replies. Not a live model.',
      contextTokens: 32_000, files: true, images: false, search: false, access: 'paid',
    }),
    live(fixture, {
      id: 'fixture-b', name: 'Fixture B', provider: 'Test fixture', host: 'Local test',
      kind: 'proprietary', family: 'Frontier', summary: 'Second test voice for handoff checks.',
      contextTokens: 32_000, files: true, images: false, search: false, access: 'paid',
    }),
  ];
  return models.filter((model): model is CatalogModel => !!model);
}

export function findModel(id: string) {
  return catalog().find(model => model.id === id);
}

export function defaultModel() {
  return catalog()[0];
}
