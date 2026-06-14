import { ROAST_TEMPLATES_EN } from '../../constants/roastTemplates';
import { GenerateRoastInput } from '../../types';

function fillTemplate(template: string, input: GenerateRoastInput): string {
  return template
    .replaceAll('{offenderName}', input.offenderName)
    .replaceAll('{partnerName}', input.partnerName)
    .replaceAll('{appName}', input.appName);
}

export function generateRoast(input: GenerateRoastInput): string {
  const styleTemplates = ROAST_TEMPLATES_EN[input.humorStyle] ?? ROAST_TEMPLATES_EN.funny;
  const templates = [
    ...(styleTemplates[input.groupType] ?? []),
    ...(styleTemplates.default ?? []),
  ];
  const fallbackTemplates = ROAST_TEMPLATES_EN.funny.default ?? [];
  const pool = templates.length > 0 ? templates : fallbackTemplates;
  const selectedTemplate = pool[Math.floor(Math.random() * pool.length)];

  return fillTemplate(selectedTemplate, input);
}
