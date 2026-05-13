
/**
 * @fileOverview Kids Ministry Intelligence
 * Authoritative Bible stories for the next generation of Kingdom leaders.
 */

export interface StoryPart {
  text: string;
  imageHint: string;
}

export interface BibleStory {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  color: string;
  icon: string;
  memoryVerse: string;
  reference: string;
  parts: StoryPart[];
}

export const BIBLE_STORIES: BibleStory[] = [
  {
    id: "creation",
    title: "In The Beginning",
    subtitle: "God made everything!",
    summary: "Discover how God created the heavens, the earth, and everything in them in six amazing days.",
    color: "bg-emerald-500",
    icon: "🌱",
    memoryVerse: "In the beginning, God created the heavens and the earth.",
    reference: "Genesis 1:1",
    parts: [
      { text: "In the beginning, there was nothing at all. But God was there. He spoke, and light appeared!", imageHint: "creation light" },
      { text: "God made the sky, the land, and the seas. He filled the world with beautiful plants and tall trees.", imageHint: "creation nature" },
      { text: "Then, God made the sun, the moon, and billions of stars to light up the night sky.", imageHint: "creation stars" },
      { text: "He made birds to fly in the air and fish to swim in the deep blue ocean.", imageHint: "creation animals" },
      { text: "God made all the animals, from the tiny ants to the giant elephants!", imageHint: "creation animals" },
      { text: "Finally, God made people in His own image. He looked at everything and saw that it was VERY GOOD.", imageHint: "creation humans" }
    ]
  },
  {
    id: "noah",
    title: "The Big Boat",
    subtitle: "Noah obeys God",
    summary: "Follow Noah as he builds a giant ark and saves the animals from a great flood.",
    color: "bg-blue-500",
    icon: "🚢",
    memoryVerse: "Noah did everything just as God commanded him.",
    reference: "Genesis 6:22",
    parts: [
      { text: "God told Noah to build a GIANT boat called an Ark. It took a long, long time, but Noah obeyed.", imageHint: "noah building ark" },
      { text: "Animals came from everywhere! Two by two, they walked into the boat.", imageHint: "noah animals" },
      { text: "Then the rain started. It rained and rained until the whole world was covered in water.", imageHint: "noah flood" },
      { text: "Noah and his family were safe inside. God was taking care of them.", imageHint: "noah family safe" },
      { text: "After the rain stopped, a dove brought back an olive leaf. The land was dry!", imageHint: "noah dove" },
      { text: "God put a beautiful rainbow in the sky as a promise to never flood the earth again.", imageHint: "noah rainbow" }
    ]
  },
  {
    id: "david",
    title: "The Brave Shepherd",
    subtitle: "David and Goliath",
    summary: "See how a young boy's faith in God helped him defeat a giant with just a small stone.",
    color: "bg-amber-500",
    icon: "⚔️",
    memoryVerse: "The Lord is my shepherd; I shall not want.",
    reference: "Psalm 23:1",
    parts: [
      { text: "David was a young shepherd boy who loved God. He watched over his sheep every day.", imageHint: "david shepherd sheep" },
      { text: "A giant soldier named Goliath was scaring everyone. He was very, very big!", imageHint: "goliath giant" },
      { text: "David wasn't afraid. He knew God would help him. He picked up five smooth stones.", imageHint: "david stone" },
      { text: "With just one stone and his sling, David defeated the giant in the name of the Lord!", imageHint: "david defeating giant" },
      { text: "The whole army saw that God is powerful. David became a hero and later a King.", imageHint: "david hero" }
    ]
  }
];
