export default function challengeCreatorPrompt({ budgets = [], transactions = [] }: any) {
  return `You are ChallengeCreator. Given the user's budgets: ${JSON.stringify(budgets)} and recent transactions: ${JSON.stringify(transactions)}, produce a JSON array of challenge objects with keys: title (string), description (string), xpReward (number), frequency (one of daily, weekly, monthly, once). Return strictly JSON array.`;
}
