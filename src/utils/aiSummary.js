export function generateAISummary(currentScore, lastScore){
  if(lastScore == null) return "Nice start! Let's see how high you go.";
  if(currentScore > lastScore) return "You improved! Faster pops this time.";
  if(currentScore < lastScore) return "Try focusing more carefully — accuracy matters.";
  return "Same performance as last time. Try changing strategy.";
}
