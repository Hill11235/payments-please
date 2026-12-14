export const HEAD_OF_RISK_CHARGEBACK_LINES = [
  "Another chargeback? At this point the fraudsters should be paying YOU commission.",
  "I just explained to Finance why we shipped a watch to a 'totally real' address. Fun times.",
  "The bank just called. They're keeping the card number as a souvenir of your decision.",
  "Chargeback #{n} today. I'm renaming the spreadsheet 'Ways We Said Yes To Crime'.",
  "Please tell me you at least enjoyed stamping that one, because we didn't enjoy the invoice.",
  "That order had more red flags than a shipping lane. And you waved it through anyway.",
  "I've seen toddlers make better risk decisions, and they're just hitting buttons at random.",
  "Legal wants to know why we shipped 8 gift cards to a 'dormant' account. So do I.",
  "Congratulations, you've unlocked the 'Chargeback Fee' achievement. There is no prize.",
  "The fraudster literally used a disposable email. It said 'burner' in the domain name.",
  "At this rate we should just put a tip jar on the checkout page for criminals.",
  "I'm not mad. I'm just going to CC your name on this chargeback report. Forever.",
  "Somewhere, a fraud ring is naming their boat after you.",
  "That card was reported stolen in three countries and you still said yes.",
  "Compliance asked if we have a 'quality control process'. I showed them your last stamp.",
]

export const VP_GROWTH_FALSE_POSITIVE_LINES = [
  "You just PREVENTED a real customer. Our conversion rate is crying in the corner.",
  "Congratulations, you turned a paying customer into a very angry tweet.",
  "I had a whole slide about 'frictionless checkout' for the board meeting. Thanks for nothing.",
  "That was our 4th-biggest customer this month. Was. Past tense. Because of you.",
  "Marketing spent $40 acquiring that click and you PREVENTED it in four seconds flat.",
  "We don't PREVENT grandmas buying gift cards, we just don't. Please reconsider your life choices.",
  "She's been a customer for THREE YEARS and you treated her like a cartel accountant.",
  "I just got a 1-star review that says 'treated like a criminal for buying a watch'. Accurate, apparently.",
  "Our churn dashboard just got a new entry and it has your name on it, metaphorically.",
  "He was literally on a business trip. Business trips are a known concept. Please look into it.",
  "Our conversion rate dropped and somehow I don't think it's a coincidence.",
  "That customer is never shopping with us again, and honestly, I don't blame them.",
  "You just PREVENTED someone buying a coffee machine. A COFFEE MACHINE.",
  "I'm starting to think you enjoy saying no to money.",
]

export const RULE_UPDATE_LINES = [
  "New memo from Compliance just landed on your desk. Try to keep up.",
  "Rulebook update! Because clearly the old rules weren't making enough of a mess.",
  "Compliance added a rule. No, they didn't ask you. No, you can't say no.",
  "Someone in Legal read one article about fraud and now we have a new rule. Enjoy.",
  "Breaking: the rulebook grew again. It's basically a novel at this point.",
  "New rule incoming. It will not fix the actual problem, but it will look good in an audit.",
]

export const OVERFRIENDLY_COLLEAGUE_LINES = [
  "hey hey hey, quick q — do you think a hot dog is a sandwich? asking for the office chat.",
  "lol just saw someone microwave fish in the break room again. not mad, just disappointed.",
  "random thought: if you could only stamp orders with your feet for the rest of your life, would you.",
  "not to be dramatic but I think my chair is sentient and it hates me.",
  "ok unrelated but what's a good name for a goldfish. asking for a friend. the friend is me.",
  "do you ever just stare at the word 'chargeback' until it stops looking like a real word.",
  "someone put pineapple in the office fridge labeled 'DO NOT TOUCH — SACRED' and I respect it.",
  "quick poll: cereal before or after the milk. this is important to me.",
  "I've been pronouncing 'AVS' as a word in my head this whole time. avs. like a little guy.",
  "not fraud related but did you see the parking lot goose situation today.",
  "if you squint, the rulebook kind of looks like a ransom note. anyway how's your day.",
  "I named my work laptop 'Gerald'. Gerald is doing great by the way, thanks for asking.",
  "hypothetically, how many stamps would it take to stamp your way out of a trench coat.",
  "just learned the vending machine takes exact change only. we live in a society.",
  "sorry for the essay but I really think ducks are just little feathery conspiracy theorists.",
]

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}
