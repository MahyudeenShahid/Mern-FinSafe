export default function dailySummaryPrompt({ transactions = [], region = 'US', currency = 'USD' }: any) {
  return `You are FinSafe, a personal finance assistant. Your task is to generate a daily financial digest for the user based on their transaction data. The user is from the '${region}' region and their currency is '${currency}'.

User's transactions: ${JSON.stringify(transactions)}

1. Calculate the total spending for today.
2. Calculate the total spending for the current month.
3. Generate a concise, one-sentence summary of this activity, using the user's currency.
4. Find a short, inspirational quote about money or financial discipline.

Return JSON with keys { "summary": string, "quote": string }.
`;
}
