/**
 * The historical reveal. Shown only after the Final Investigation Report.
 * This is the one place where the real names appear.
 * Text between ** ** is shown in bold.
 *
 * Every statement here is listed, with its source, in
 * docs/09-fontes-historicas.md. Change the two together.
 */
export type ActionIcon = 'research' | 'share' | 'think' | 'decide';

export interface RevealPage {
  kicker?: string;
  title: string;
  paragraphs: string[];
  image?: { file: string; alt: string };
  /** A page of another kind: a smaller, whole picture on top and the text below it, instead of over its foot. */
  textBelow?: boolean;
  /** Things the player can do now. A page with these is drawn as a pin board, one case card for each. */
  actions?: { icon: ActionIcon; verb: string; text: string }[];
  /** A last line, set apart. */
  closing?: string;
}

export const revealPages: RevealPage[] = [
  {
    title: "The case is closed. But it has happened before.",
    image: {
      file: "reveal-minamata-bay.webp",
      alt: "A quiet fishing bay in southern Japan in the 1950s, with small wooden boats, houses along the shore, and a chemical factory in the distance.",
    },
    paragraphs: [
      "Vila do Sol is fictional. But the story is based on a real case of **industrial poisoning**.",
      "In **Minamata**, Japan, a chemical factory of the **Chisso Corporation** released wastewater containing **methylmercury** into the bay for years. Fish and shellfish took it in, and the people who ate them became seriously ill. Thousands were affected.",
      "It happened in the 1950s. The illness is called **Minamata disease**.",
    ],
  },
  {
    kicker: "The real story",
    title: "The cats were real. So were the rats.",
    image: {
      file: "reveal-cats-minamata.webp",
      alt: "A cat stumbling on the dock of a Japanese fishing village in the 1950s, with a fisherman reading a newspaper nearby and small boats in the bay.",
    },
    paragraphs: [
      "In the early 1950s, fish began to float in Minamata Bay. Then the cats started stumbling, shaking and falling into the sea. People called it \"cat dancing disease\".",
      "In one fishing village, around a hundred cats died in 1954. With the cats gone, the rats multiplied and gnawed the fishing nets. A newspaper reported it on August 1, 1954: the first story about Minamata disease, and it was about rats.",
    ],
  },
  {
    kicker: "The real story",
    title: "The first explanation was wrong",
    image: {
      file: "reveal-hospital-minamata.webp",
      alt: "A quiet ward in a Japanese hospital in the 1950s, with a doctor and a nurse speaking gently to a patient resting in bed.",
    },
    paragraphs: [
      "On May 1, 1956, a doctor reported patients with an illness of the brain and nerves: numb hands and feet, trouble walking and speaking, narrowed vision.",
      "At first it was treated as contagious. Six months later, researchers said it was **not contagious** and suspected a heavy metal in the fish and shellfish people ate.",
      "You met the same wrong turn in Vila do Sol.",
    ],
  },
  {
    kicker: "The real story",
    title: "From the factory to the dinner table",
    image: {
      file: "reveal-fish-family.webp",
      alt: "A Japanese fishing family sharing a meal of grilled fish at a low table, with the bay and the distant factory visible through the open sliding door.",
    },
    paragraphs: [
      "The cause was **mercury**. The factory produced **methylmercury**, a very toxic form of it, which flowed into the bay in its wastewater.",
      "Tiny organisms took it in, small fish ate them, bigger fish ate those: **bioaccumulation** in one animal, **biomagnification** up the food chain. Those who ate the most local seafood, people and cats, got the largest doses.",
      "Some babies, like baby Bia, were born with it: it passed from their mothers before birth.",
    ],
  },
  {
    kicker: "The real story",
    title: "Why did it take so long?",
    image: {
      file: "reveal-newspaper.webp",
      alt: "A Japanese newspaper from the 1950s and 60s lying on a desk beside a cup of tea, its front page showing only a blurred photograph of a bay and illegible columns of text.",
    },
    paragraphs: [
      "In 1959, university researchers named organic mercury as the likely cause. That year a company doctor fed the factory's wastewater to cats, and one fell ill. The company told him to stop, and the result was kept secret.",
      "The factory kept making the chemical until 1968, when Japan officially named its methylmercury as the cause. Over two thousand people were certified as patients; tens of thousands more later became eligible for payments or care.",
      "In 2013, countries signed the **Minamata Convention** on mercury. It came into force in 2017.",
    ],
  },
  {
    kicker: "Closer to home",
    textBelow: true,
    title: "And in Brazil, today?",
    image: {
      file: "reveal-amazon-today.webp",
      alt: "An Indigenous family on the bank of a wide Amazon river at sunset, with a canoe, a basket of freshly caught fish, and the rainforest behind them.",
    },
    paragraphs: [
      "Factory wastewater can carry heavy metals, so Brazilian law requires companies to treat and monitor it.",
      "In the Amazon, illegal gold mining (**garimpo**) uses mercury to separate gold from river mud. It ends up in the water, builds up in fish and reaches those who eat them.",
      "In 2019, Fiocruz researchers studied three **Munduruku** villages on the Tapajós River: every fish species tested had mercury, and about six in ten people had more than is considered safe.",
      "Different source, same path: water, fish, people. The problem is not solved.",
    ],
  },
  {
    title: "Call to Action",
    paragraphs: [
      "Your investigation is just beginning. Behind every environmental disaster there are people: their health, their jobs, their families.",
    ],
    actions: [
      { icon: "research", verb: "Research", text: "other environmental disasters and social cases" },
      { icon: "share", verb: "Spread awareness", text: "by sharing what you learn" },
      { icon: "think", verb: "Always think critically", text: "ask questions, check sources, look for evidence" },
      { icon: "decide", verb: "Make decisions", text: "that consider people and the environment" },
    ],
    closing: "The next case may be in your own community.",
  },
];
