export const HEAD_OF_RISK_CHARGEBACK_LINES = [
  "Another chargeback? At this point the fraudsters should be paying YOU commission.",
  "I just explained to Finance why we shipped a watch to a 'totally real' address. Fun times.",
  "The bank just called. They're keeping the card number as a souvenir of your decision.",
  "Chargeback #{n} today. I'm renaming the spreadsheet 'Ways We Said Yes To Crime'.",
  "Please tell me you at least enjoyed stamping that one, because we didn't enjoy the invoice.",
  "That order had more red flags than a shipping lane. And you waved it through anyway.",
]

export const VP_GROWTH_FALSE_POSITIVE_LINES = [
  "You just PREVENTED a real customer. Our conversion rate is crying in the corner.",
  "Congratulations, you turned a paying customer into a very angry tweet.",
  "I had a whole slide about 'frictionless checkout' for the board meeting. Thanks for nothing.",
  "That was our 4th-biggest customer this month. Was. Past tense. Because of you.",
  "Marketing spent $40 acquiring that click and you PREVENTED it in four seconds flat.",
  "We don't PREVENT grandmas buying gift cards, we just don't. Please reconsider your life choices.",
]

export const RULE_UPDATE_LINES = [
  "New memo from Compliance just landed on your desk. Try to keep up.",
  "Rulebook update! Because clearly the old rules weren't making enough of a mess.",
  "Compliance added a rule. No, they didn't ask you. No, you can't say no.",
]

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}
