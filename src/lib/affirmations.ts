
/**
 * @fileOverview Institutional Prophetic Affirmations
 * Authoritative biblical declarations for daily identity synchronization.
 * Expanded to cover the entire biblical canon.
 */

export interface Affirmation {
  text: string;
  reference: string;
  category: "Pentateuch" | "History" | "Wisdom" | "Prophets" | "Gospels" | "Epistles" | "Revelation";
}

export const AFFIRMATIONS: Affirmation[] = [
  // PENTATEUCH
  { text: "I am made in the image of God", reference: "Genesis 1:27", category: "Pentateuch" },
  { text: "I am blessed to be a blessing to all families of the earth", reference: "Genesis 12:2", category: "Pentateuch" },
  { text: "The Lord is my strength and my song; He has become my salvation", reference: "Exodus 15:2", category: "Pentateuch" },
  { text: "I am a kingdom of priests and a holy nation", reference: "Exodus 19:6", category: "Pentateuch" },
  { text: "I am set apart and holy unto the Lord", reference: "Leviticus 20:26", category: "Pentateuch" },
  { text: "The Lord blesses me and keeps me", reference: "Numbers 6:24", category: "Pentateuch" },
  { text: "I am the head and not the tail; I am above and not beneath", reference: "Deuteronomy 28:13", category: "Pentateuch" },
  { text: "The Lord goes before me and will never leave me nor forsake me", reference: "Deuteronomy 31:8", category: "Pentateuch" },

  // HISTORY
  { text: "I am strong and courageous, for the Lord my God is with me", reference: "Joshua 1:9", category: "History" },
  { text: "The Spirit of the Lord clothes me with power", reference: "Judges 6:34", category: "History" },
  { text: "Under His wings I have found refuge and my reward is full", reference: "Ruth 2:12", category: "History" },
  { text: "The Lord looks at my heart and sees my true value", reference: "1 Samuel 16:7", category: "History" },
  { text: "The Lord is my rock, my fortress, and my deliverer", reference: "2 Samuel 22:2", category: "History" },
  { text: "I walk in wisdom and my heart is understanding", reference: "1 Kings 3:12", category: "History" },
  { text: "The eyes of the Lord run to and fro to give me strong support", reference: "2 Chronicles 16:9", category: "History" },
  { text: "The hand of my God is upon me for good", reference: "Ezra 8:18", category: "History" },
  { text: "The joy of the Lord is my strength", reference: "Nehemiah 8:10", category: "History" },
  { text: "I have been called to the Kingdom for such a time as this", reference: "Esther 4:14", category: "History" },

  // WISDOM
  { text: "I know that my Redeemer lives", reference: "Job 19:25", category: "Wisdom" },
  { text: "The Lord is my Shepherd; I shall not want", reference: "Psalm 23:1", category: "Wisdom" },
  { text: "I am fearfully and wonderfully made", reference: "Psalm 139:14", category: "Wisdom" },
  { text: "I trust in the Lord with all my heart and He directs my paths", reference: "Proverbs 3:5-6", category: "Wisdom" },
  { text: "My path is like the light of dawn, shining brighter and brighter", reference: "Proverbs 4:18", category: "Wisdom" },
  { text: "There is a time and a season for every purpose under heaven for me", reference: "Ecclesiastes 3:1", category: "Wisdom" },
  { text: "I am my Beloved's and His desire is toward me", reference: "Song of Solomon 7:10", category: "Wisdom" },

  // PROPHETS
  { text: "Though my sins were as scarlet, I am white as snow", reference: "Isaiah 1:18", category: "Prophets" },
  { text: "No weapon formed against me shall prosper", reference: "Isaiah 54:17", category: "Prophets" },
  { text: "I am chosen and called by name", reference: "Isaiah 43:1", category: "Prophets" },
  { text: "God has plans for my welfare and not for evil, to give me a future and a hope", reference: "Jeremiah 29:11", category: "Prophets" },
  { text: "The Lord's mercies are new every morning for me", reference: "Lamentations 3:22-23", category: "Prophets" },
  { text: "I have a new heart and a new spirit within me", reference: "Ezekiel 36:26", category: "Prophets" },
  { text: "I shine like the brightness of the heavens", reference: "Daniel 12:3", category: "Prophets" },
  { text: "I am redeemed from the power of the grave", reference: "Hosea 13:14", category: "Prophets" },
  { text: "The Lord restores to me the years that the locust has eaten", reference: "Joel 2:25", category: "Prophets" },
  { text: "The Lord is my stronghold in the day of trouble", reference: "Nahum 1:7", category: "Prophets" },
  { text: "The Lord my God is in my midst, a Mighty One who will save", reference: "Zephaniah 3:17", category: "Prophets" },

  // GOSPELS
  { text: "I am the salt of the earth and the light of the world", reference: "Matthew 5:13-14", category: "Gospels" },
  { text: "With God all things are possible for me", reference: "Matthew 19:26", category: "Gospels" },
  { text: "All things are possible for me because I believe", reference: "Mark 9:23", category: "Gospels" },
  { text: "I am blessed because I have believed the Word of the Lord", reference: "Luke 1:45", category: "Gospels" },
  { text: "I have power to tread on serpents and scorpions", reference: "Luke 10:19", category: "Gospels" },
  { text: "I am a child of God, born of the Spirit", reference: "John 1:12-13", category: "Gospels" },
  { text: "I have eternal life and shall never perish", reference: "John 10:28", category: "Gospels" },
  { text: "The Truth has set me free indeed", reference: "John 8:36", category: "Gospels" },
  { text: "I am a branch in the True Vine, and I bear much fruit", reference: "John 15:5", category: "Gospels" },

  // EPISTLES
  { text: "I am not ashamed of the Gospel, for it is the power of God to me", reference: "Romans 1:16", category: "Epistles" },
  { text: "I am more than a conqueror through Him who loved me", reference: "Romans 8:37", category: "Epistles" },
  { text: "I am a new creation in Christ Jesus; old things have passed away", reference: "2 Corinthians 5:17", category: "Epistles" },
  { text: "I am the righteousness of God in Christ", reference: "2 Corinthians 5:21", category: "Epistles" },
  { text: "I am crucified with Christ; it is no longer I who live, but Christ lives in me", reference: "Galatians 2:20", category: "Epistles" },
  { text: "I am blessed with every spiritual blessing in the heavenly places", reference: "Ephesians 1:3", category: "Epistles" },
  { text: "I am God's masterpiece, created for good works", reference: "Ephesians 2:10", category: "Epistles" },
  { text: "I can do all things through Christ who strengthens me", reference: "Philippians 4:13", category: "Epistles" },
  { text: "My God supplies all my needs according to His riches in glory", reference: "Philippians 4:19", category: "Epistles" },
  { text: "I am complete in Him, who is the head of all principality and power", reference: "Colossians 2:10", category: "Epistles" },
  { text: "God has not given me a spirit of fear, but of power, love, and a sound mind", reference: "2 Timothy 1:7", category: "Epistles" },
  { text: "I am healed by His stripes", reference: "1 Peter 2:24", category: "Epistles" },
  { text: "I am a partaker of the divine nature", reference: "2 Peter 1:4", category: "Epistles" },
  { text: "Greater is He who is in me than he who is in the world", reference: "1 John 4:4", category: "Epistles" },

  // REVELATION
  { text: "I am a priest and a king unto God", reference: "Revelation 1:6", category: "Revelation" },
  { text: "I am an overcomer by the blood of the Lamb and the word of my testimony", reference: "Revelation 12:11", category: "Revelation" },
  { text: "I am called to the marriage supper of the Lamb", reference: "Revelation 19:9", category: "Revelation" },
  { text: "God dwells with me and wipes away every tear from my eyes", reference: "Revelation 21:3-4", category: "Revelation" },
  { text: "I have the right to the tree of life and may enter the city", reference: "Revelation 22:14", category: "Revelation" }
];
