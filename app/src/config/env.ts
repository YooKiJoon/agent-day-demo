import { z } from 'zod';

export const config = {
  databaseUrl: () => z.url().parse(process.env.DATABASE_URL),
  standardsUrl: () => z.url({ protocol: /^https?$/ }).parse(process.env.API_BASE_URL),
  readonlyUrl: () => z.url().parse(process.env.READONLY_DATABASE_URL),
  model: () => z.string().min(1).parse(process.env.GENERATIVE_UI_MODEL),
  copilotToken: () => z.string().min(1).parse(
    process.env.COPILOT_GITHUB_TOKEN || process.env.GITHUB_TOKEN,
  ),
};
