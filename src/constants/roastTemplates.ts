import { GroupType, HumorStyle } from '../types';

export type RoastTemplateContext =
  | 'default'
  | GroupType;

export type RoastTemplateMap = Record<HumorStyle, Partial<Record<RoastTemplateContext, string[]>>>;

export const ROAST_TEMPLATES_EN: RoastTemplateMap = {
  gentle: {
    default: [
      '{offenderName} peeked at {appName}. Tiny detour, big comeback moment.',
      'Soft reminder: {offenderName} opened {appName}. {partnerName} is still right here.',
      '{offenderName}, {appName} can wait. Your people are currently in limited-edition mode.',
    ],
    couple: [
      '{offenderName} opened {appName}. Romance requests a quick return to the room.',
      '{partnerName} noticed {offenderName} visited {appName}. Love survives, but it is taking notes.',
    ],
    family: [
      'Family update: {offenderName} opened {appName}. The table gently requests eye contact.',
    ],
  },
  funny: {
    default: [
      'Emergency alert: {offenderName} opened {appName}. The quality-time committee is disappointed.',
      '{offenderName} tried to sneak into {appName}. The room saw everything.',
      '{offenderName} opened {appName}. Apparently silence was too peaceful.',
    ],
    couple: [
      '{offenderName}! {appName} is not your soulmate. {partnerName} filed a tiny complaint.',
      '{offenderName} opened {appName}. Apparently reels are stronger than romance.',
    ],
    family: [
      'Family update: {offenderName} opened {appName} during quality time. Even the salad is judging.',
    ],
    friends: [
      '{offenderName} opened {appName}. Friendship court is now in session.',
    ],
  },
  savage: {
    default: [
      '{offenderName} opened {appName}. A historic defeat for attention span technology.',
      '{offenderName} chose {appName}. Bold move from someone who said they were present.',
      '{offenderName} has been defeated by {appName}. Please observe a moment of awkward silence.',
    ],
    couple: [
      '{offenderName} opened {appName}. {partnerName}, blink twice if the algorithm stole your date.',
    ],
    friends: [
      '{offenderName} opened {appName}. The group chat will hear about this betrayal.',
    ],
  },
  army: {
    default: [
      'Soldier down. {offenderName} opened {appName} and abandoned the quality-time mission.',
      'Mission breach: {offenderName} opened {appName}. Return to base immediately.',
      'Attention. {offenderName} was spotted in {appName}. Discipline has left the building.',
    ],
    family: [
      'Family unit alert: {offenderName} opened {appName}. Dinner formation has been compromised.',
    ],
  },
  'mom-mode': {
    default: [
      '{offenderName}, put {appName} away. We did not raise you to scroll through quality time.',
      '{offenderName} opened {appName}. Do you want connection, or do you want strangers dancing?',
      '{offenderName}, {partnerName} is talking. {appName} can survive without you.',
    ],
    family: [
      '{offenderName} opened {appName}. Family time is not a loading screen.',
      '{offenderName}, enough {appName}. Sit nicely and be a person for ten minutes.',
    ],
  },
};
