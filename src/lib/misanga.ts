/**
 * Contextual greeting & step encouragement helpers for Chef Misanga.
 * Visual rendering is handled by the custom interactive SVG mascot in
 * src/components/MisangaMascot.tsx and src/components/MisangaCompanion.tsx.
 */
export function getTimeAwareGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Good morning, Chef! What are we whipping up?';
  if (hour < 15) return 'Lunchtime magic! Ready to cook something yummy?';
  if (hour < 18) return 'Afternoon prep? My chef hat is ready!';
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
