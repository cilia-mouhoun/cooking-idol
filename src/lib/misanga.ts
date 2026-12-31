import { MisangaState } from '@/types/recipe';

export interface MisangaConfig {
  image: string;
  alt: string;
  animationClass: string;
  ringClass: string;
  badgeText: string;
  defaultMessage: string;
}

/**
 * Central mapping of Misanga states to images inside /public/misanga/.
 * To add or swap expressions later:
 *   1. Drop new PNG/WebP files into /public/misanga/ (e.g. misanga-timer.png)
 *   2. Update the `image` field for the matching state below.
 */
export const MISANGA_STATES: Record<MisangaState, MisangaConfig> = {
  idle: {
    image: '/misanga/misanga-cheer.png',
    alt: 'Misanga ready to cook',
    animationClass: 'misanga-float',
    ringClass: 'ring-[var(--misanga-blue)]/35',
    badgeText: 'Chef Misanga',
    defaultMessage: 'Ready to cook something delicious?',
  },
  greeting: {
    image: '/misanga/misanga-cheer.png',
    alt: 'Misanga waving hello with rolling pin',
    animationClass: 'misanga-float',
    ringClass: 'ring-[var(--misanga-blue)]/45',
    badgeText: 'Kitchen Buddy',
    defaultMessage: 'Ready to cook something delicious?',
  },
  cooking: {
    image: '/misanga/misanga-focus.png',
    alt: 'Misanga focused and holding rolling pin',
    animationClass: 'misanga-bob',
    ringClass: 'ring-[var(--brand-pink)]/45',
    badgeText: 'In the Zone',
    defaultMessage: 'Nice pace! Take your time and taste as you go.',
  },
  cheering: {
    image: '/misanga/misanga-cheer.png',
    alt: 'Misanga cheering happily',
    animationClass: 'misanga-bounce',
    ringClass: 'ring-[var(--herb-green)]/50',
    badgeText: 'You Got This!',
    defaultMessage: 'Your kitchen smells amazing already!',
  },
  'timer-alert': {
    image: '/misanga/misanga-focus.png',
    alt: 'Misanga alerting that a timer is done',
    animationClass: 'misanga-wiggle',
    ringClass: 'ring-[var(--strawberry-alert)]',
    badgeText: 'Timer Done!',
    defaultMessage: 'Ding ding! Time to check your dish!',
  },
  completed: {
    image: '/misanga/misanga-cheer.png',
    alt: 'Misanga celebrating a finished dish',
    animationClass: 'misanga-celebrate',
    ringClass: 'ring-[var(--herb-green)]',
    badgeText: 'Dish Complete!',
    defaultMessage: 'Bravo, Chef! Plate it up and enjoy!',
  },
  empty: {
    image: '/misanga/misanga-focus.png',
    alt: 'Misanga looking for ingredients',
    animationClass: 'misanga-float',
    ringClass: 'ring-[var(--misanga-blue)]/30',
    badgeText: 'Looking Around',
    defaultMessage: 'Nothing here yet — let us add something tasty!',
  },
};

export function getTimeAwareGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Good morning, Chef! What are we whipping up?';
  if (hour < 15) return 'Lunchtime magic! Ready to cook something delicious?';
  if (hour < 18) return 'Afternoon prep? I have my rolling pin ready!';
  if (hour < 22) return 'Dinner service is open! Let us make tonight cozy.';
  return 'Late-night snack mission? I am right here with you!';
}

export function getStepEncouragement(stepIndex: number, totalSteps: number): string {
  if (totalSteps <= 0) return 'Ready when you are!';
  if (stepIndex === 0) return 'Mise en place ready? First step — let us go!';
  if (stepIndex >= totalSteps - 1) return 'Final stretch! Finishing touches time.';
  const progress = (stepIndex + 1) / totalSteps;
  if (progress >= 0.7) return 'Almost there! Smells like a five-star meal.';
  if (progress >= 0.4) return 'Cruising right along! Keep an eye on that heat.';
  return 'Great rhythm! One clean step at a time.';
}
