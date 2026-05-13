
/**
 * @fileOverview Kids Ministry Curriculum Intelligence
 * Authoritative Bible lessons for the next generation of Kingdom leaders.
 * Covers the full canonical arc with professional educational depth.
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
  // Advanced Curriculum Fields
  lessonObjective: string;
  studyNotes: string[];
  reflectionQuestions: string[];
  lifeApplication: string;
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
    lessonObjective: "To understand that God is the Sovereign Creator and Author of all existence.",
    studyNotes: [
      "God created the world 'Ex Nihilo' (out of nothing).",
      "Mankind was made in God's image to have authority over the earth.",
      "The Sabbath rest shows us that God values rest and synchronization."
    ],
    reflectionQuestions: [
      "Why do you think God chose to make us in His image?",
      "Which part of creation is your favorite and why?",
      "How does it feel to know that the God who made stars also made you?"
    ],
    lifeApplication: "This week, take care of God's creation by helping in your garden or keeping your room clean, honoring the order God established.",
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
    lessonObjective: "To learn the importance of obedience and the faithfulness of God's promises.",
    studyNotes: [
      "Noah obeyed God even when people laughed at him.",
      "The Ark represents God's protection for those who listen to Him.",
      "The Rainbow is a global sign of a permanent covenant."
    ],
    reflectionQuestions: [
      "Was it easy for Noah to build the ark? Why?",
      "What is a promise you have made to someone?",
      "How can we listen for God's instructions today?"
    ],
    lifeApplication: "Practice 'Instant Obedience' this week. When your parents ask you to do something, do it right away with a joyful heart.",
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
    id: "moses",
    title: "The Great Escape",
    subtitle: "Moses and the Red Sea",
    summary: "Watch as God uses Moses to lead His people to freedom through the middle of a sea!",
    color: "bg-teal-500",
    icon: "🌊",
    memoryVerse: "The Lord will fight for you; you need only to be still.",
    reference: "Exodus 14:14",
    lessonObjective: "To discover that God provides a way of escape and deliverance for His people.",
    studyNotes: [
      "Pharaoh represented the world system that wanted to keep God's people bound.",
      "The staff of Moses was a physical tool for a spiritual demonstration.",
      "Crossing the sea shows us moving from the old life into the new Kingdom life."
    ],
    reflectionQuestions: [
      "What did the people think when they saw the sea in front of them?",
      "What do you do when you are afraid?",
      "How did God show His power at the Red Sea?"
    ],
    lifeApplication: "If you face a 'big problem' this week, remember to be still and ask God for His help before you worry.",
    parts: [
      { text: "God's people were in a place where they weren't happy. God chose Moses to lead them to a new home.", imageHint: "moses leading people" },
      { text: "They came to a giant sea and were stuck. But God told Moses, 'Raise your staff!'", imageHint: "moses red sea" },
      { text: "Suddenly, a strong wind blew and the water split right down the middle! There were two giant walls of water.", imageHint: "parting red sea" },
      { text: "The people walked across on dry land. They were safe on the other side!", imageHint: "people crossing sea" },
      { text: "God showed everyone that He is the most powerful and He always takes care of His children.", imageHint: "celebrating freedom" }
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
    lessonObjective: "To understand that spiritual authority is more powerful than physical size.",
    studyNotes: [
      "David prepared in secret (the lion and bear) for a public victory (Goliath).",
      "Goliath relied on his own armor, but David relied on the Name of the Lord.",
      "Being a 'Kingdom Hero' starts with small acts of faithfulness."
    ],
    reflectionQuestions: [
      "Why wasn't David afraid of the giant?",
      "What are some 'giants' (scary things) kids face today?",
      "How can we prepare ourselves to be brave?"
    ],
    lifeApplication: "Identify one thing that scares you and speak the Name of Jesus over it today, just like David did.",
    parts: [
      { text: "David was a young shepherd boy who loved God. He watched over his sheep every day.", imageHint: "david shepherd sheep" },
      { text: "A giant soldier named Goliath was scaring everyone. He was very, very big!", imageHint: "goliath giant" },
      { text: "David wasn't afraid. He knew God would help him. He picked up five smooth stones.", imageHint: "david stone" },
      { text: "With just one stone and his sling, David defeated the giant in the name of the Lord!", imageHint: "david defeating giant" },
      { text: "The whole army saw that God is powerful. David became a hero and later a King.", imageHint: "david hero" }
    ]
  },
  {
    id: "esther",
    title: "The Brave Queen",
    subtitle: "Esther saves her people",
    summary: "A young girl becomes Queen and uses her courage to save all of God's people.",
    color: "bg-rose-500",
    icon: "👑",
    memoryVerse: "For such a time as this.",
    reference: "Esther 4:14",
    lessonObjective: "To recognize that God places us in specific positions for strategic Kingdom purposes.",
    studyNotes: [
      "Esther used fasting and prayer to prepare for her mission.",
      "She had to choose courage over comfort to save her family.",
      "God can use anyone, regardless of their background, to lead."
    ],
    reflectionQuestions: [
      "How did Esther show courage?",
      "What does it mean to be a 'Queen' or 'King' in God's Kingdom?",
      "Is there someone you can stand up for this week?"
    ],
    lifeApplication: "Find an opportunity to be a 'Kingdom Representative' at school by being kind to someone who is being left out.",
    parts: [
      { text: "Esther was a beautiful girl who became the Queen of a big kingdom.", imageHint: "queen esther crown" },
      { text: "A mean man had a bad plan to hurt God's people. Esther's cousin told her, 'You must help!'", imageHint: "esther cousin talking" },
      { text: "Esther was scared, but she knew God put her there for a reason. She prayed and went to see the King.", imageHint: "esther praying" },
      { text: "The King listened to Esther because he loved her. The bad plan was stopped!", imageHint: "esther king throne" },
      { text: "Esther showed that even one brave person can make a huge difference with God's help.", imageHint: "esther celebrating" }
    ]
  },
  {
    id: "jonah",
    title: "Jonah and the Big Fish",
    subtitle: "Running from God",
    summary: "Jonah learns that you can't hide from God, and that God is full of second chances.",
    color: "bg-indigo-600",
    icon: "🐳",
    memoryVerse: "Salvation comes from the Lord.",
    reference: "Jonah 2:9",
    lessonObjective: "To learn that God's mission cannot be ignored and His mercy is for everyone.",
    studyNotes: [
      "Running from God's assignment leads to a storm.",
      "Even in the 'belly of the fish,' God hears our prayers.",
      "God's mercy extends to cities and people we might not like."
    ],
    reflectionQuestions: [
      "Why did Jonah try to hide from God?",
      "Can we ever really hide from God?",
      "How did God show mercy to Jonah?"
    ],
    lifeApplication: "If you have been avoiding a chore or an assignment, decide today to finish it with a heart for God.",
    parts: [
      { text: "God told Jonah to go to a city called Nineveh, but Jonah didn't want to go. He ran away on a boat!", imageHint: "jonah boat storm" },
      { text: "A big storm came. Jonah knew it was because he didn't obey. He was thrown into the sea.", imageHint: "jonah sea" },
      { text: "God sent a HUGE fish to swallow Jonah! Jonah was inside the fish for three days.", imageHint: "jonah inside fish" },
      { text: "Jonah prayed and said he was sorry. The fish spit him out onto the dry land.", imageHint: "fish spitting jonah" },
      { text: "Jonah went to Nineveh and told them about God. Everyone listened! God is a God of second chances.", imageHint: "jonah preaching" }
    ]
  },
  {
    id: "daniel-den",
    title: "Daniel's Courage",
    subtitle: "Faith in the Den",
    summary: "See how Daniel's habit of prayer and trust in God kept him safe in a den of lions.",
    color: "bg-orange-500",
    icon: "🦁",
    memoryVerse: "My God sent his angel, and he shut the mouths of the lions.",
    reference: "Daniel 6:22",
    lessonObjective: "To establish a consistent discipline of prayer and uncompromising faith.",
    studyNotes: [
      "Daniel's power came from his daily discipline of prayer.",
      "Integrity means doing the right thing even when it's dangerous.",
      "God is the Defender of those who honor Him in foreign territories."
    ],
    reflectionQuestions: [
      "What was Daniel's secret weapon?",
      "How can we build a habit of praying every day?",
      "Have you ever seen an angel's work in your life?"
    ],
    lifeApplication: "Set a 'Prayer Signal' timer today—maybe after school or before bed—to spend just 5 minutes talking to God.",
    parts: [
      { text: "Daniel loved God and prayed three times every day. He was a great leader in the palace.", imageHint: "daniel praying" },
      { text: "Some people were jealous. They made a law that no one could pray to anyone but the King.", imageHint: "bad law palace" },
      { text: "Daniel kept praying to God anyway. He knew God was more important than any human law.", imageHint: "daniel brave prayer" },
      { text: "The King was sad, but he had to put Daniel into a den filled with hungry lions!", imageHint: "lions den cave" },
      { text: "The next morning, the King ran to the den. 'Daniel, did your God save you?'", imageHint: "king lions den" },
      { text: "Daniel was safe! God sent an angel to shut the lions' mouths. Daniel was a hero of faith!", imageHint: "daniel lions angel" }
    ]
  },
  {
    id: "promised-king",
    title: "The Promised King",
    subtitle: "Jesus is Born!",
    summary: "The story of how God's greatest gift arrived in a small stable in Bethlehem.",
    color: "bg-purple-500",
    icon: "✨",
    memoryVerse: "Today in the town of David a Savior has been born to you.",
    reference: "Luke 2:11",
    lessonObjective: "To recognize that Jesus is the Ultimate King and the fulfillment of all God's promises.",
    studyNotes: [
      "Bethlehem means 'House of Bread'—Jesus is the Bread of Life.",
      "The lowly stable shows that Jesus came for everyone, from shepherds to kings.",
      "Incarnation means God became a human child to walk with us."
    ],
    reflectionQuestions: [
      "Why did Jesus choose to be born in a stable?",
      "What is the best gift you have ever received?",
      "How can we welcome Jesus into our homes today?"
    ],
    lifeApplication: "Practice humility this week by putting others first, just as Jesus became humble for us.",
    parts: [
      { text: "An angel named Gabriel told Mary she would have a very special baby. He would be the Son of God!", imageHint: "angel gabriel mary" },
      { text: "Mary and Joseph traveled to Bethlehem. It was a long journey, and they were very tired.", imageHint: "journey to bethlehem" },
      { text: "There was no room at the inn, so they stayed in a stable with the animals.", imageHint: "bethlehem stable" },
      { text: "Baby Jesus was born! Mary wrapped Him up and laid Him in a manger filled with hay.", imageHint: "baby jesus manger" },
      { text: "Shepherds and Wise Men came from far away to worship the new King.", imageHint: "shepherds kings worship" },
      { text: "Jesus is the light of the world, God's promise come true for everyone!", imageHint: "jesus king light" }
    ]
  },
  {
    id: "big-picnic",
    title: "A Big Picnic",
    subtitle: "The Great Miracle",
    summary: "Watch Jesus turn a small boy's lunch into a giant feast for thousands of people.",
    color: "bg-pink-500",
    icon: "🍞",
    memoryVerse: "I am the bread of life.",
    reference: "John 6:35",
    lessonObjective: "To learn that God can multiply our small offerings into a great provision.",
    studyNotes: [
      "Jesus cares about our physical needs as much as our spiritual ones.",
      "One small gift in the hands of Jesus is enough to feed a city.",
      "Abundance is a Kingdom standard—there were 12 baskets left over."
    ],
    reflectionQuestions: [
      "How did the little boy feel giving away his only lunch?",
      "What 'small thing' do you have that God could use?",
      "Does God always give us more than we need?"
    ],
    lifeApplication: "Share something small this week—a snack, a toy, or a kind word—and watch how God uses it to bless someone else.",
    parts: [
      { text: "A huge crowd of people came to hear Jesus teach. Soon, everyone was very, very hungry.", imageHint: "jesus teaching crowd" },
      { text: "A little boy had a small lunch: just five small loaves of bread and two little fish.", imageHint: "boy lunch bread fish" },
      { text: "The disciples wondered, 'How can this little bit of food feed so many people?'", imageHint: "disciples confused" },
      { text: "Jesus took the lunch, looked up to heaven, and gave thanks to God.", imageHint: "jesus praying food" },
      { text: "A miracle happened! The food kept growing and growing until everyone was full!", imageHint: "miracle feeding crowd" },
      { text: "They even gathered twelve baskets of leftovers. God always gives us more than enough!", imageHint: "baskets leftovers picnic" }
    ]
  },
  {
    id: "alive",
    title: "Jesus is Alive!",
    subtitle: "The Best News Ever",
    summary: "The most important story in the Bible: Jesus rose from the dead and lives forever!",
    color: "bg-yellow-500",
    icon: "☀️",
    memoryVerse: "He is not here; he has risen!",
    reference: "Luke 24:6",
    lessonObjective: "To celebrate the victory of life over death and the promise of eternal life.",
    studyNotes: [
      "The Resurrection is the foundation of our entire faith system.",
      "The empty tomb is the greatest 'Victory Signal' in history.",
      "Because Jesus lives, we have authority over all darkness."
    ],
    reflectionQuestions: [
      "How did the friends feel when they saw Jesus alive?",
      "Why is the empty tomb good news for us today?",
      "What does 'He is Risen' mean to you?"
    ],
    lifeApplication: "Celebrate 'Victory Life' today by sharing a big smile and telling someone, 'Jesus is alive and He loves you!'" ,
    parts: [
      { text: "Jesus died on a cross because He loves us so much. His friends were very sad.", imageHint: "jesus friends sad" },
      { text: "They put Jesus in a tomb and covered the door with a giant, heavy stone.", imageHint: "tomb giant stone" },
      { text: "On the third day, some women went to the tomb. The stone was rolled away!", imageHint: "empty tomb open" },
      { text: "An angel was there! He said, 'Don't be afraid! Jesus is not here. HE IS ALIVE!'", imageHint: "angel empty tomb" },
      { text: "Jesus' friends were so happy! They saw Him and talked to Him. Jesus had defeated death.", imageHint: "jesus meeting friends" },
      { text: "Because Jesus is alive, we can be God's friends forever. This is the best news in the whole world!", imageHint: "happy children celebrating" }
    ]
  },
  {
    id: "paul",
    title: "The Bright Light",
    subtitle: "Paul's Big Change",
    summary: "A man who didn't like Christians meets Jesus in a bright light and becomes a world-changer.",
    color: "bg-cyan-600",
    icon: "💡",
    memoryVerse: "I can do all things through Christ who strengthens me.",
    reference: "Philippians 4:13",
    lessonObjective: "To understand that God can transform anyone and give them a global mission.",
    studyNotes: [
      "Conversion is a total shift in direction—Saul became Paul.",
      "A bright light (truth) is often needed to correct a wrong path.",
      "One transformed person can start churches across continents."
    ],
    reflectionQuestions: [
      "What happened to Saul on the road to Damascus?",
      "Can God change a person's heart if they are mean?",
      "What is a 'big change' you've experienced?"
    ],
    lifeApplication: "Write a short 'Letter of Grace' (like Paul did) to a friend or sibling telling them one thing you appreciate about them.",
    parts: [
      { text: "There was a man named Saul who was mean to people who followed Jesus.", imageHint: "saul looking angry" },
      { text: "One day, while walking on a road, a LIGHT from heaven flashed around him. It was brighter than the sun!", imageHint: "saul bright light" },
      { text: "Saul heard a voice saying, 'Saul, why are you doing this?' It was Jesus!", imageHint: "saul on road" },
      { text: "Saul's heart changed completely. He started using his new name, Paul, and told everyone about Jesus.", imageHint: "paul preaching" },
      { text: "Paul traveled all over the world to start churches. He wrote letters that we still read in the Bible today!", imageHint: "paul writing letters" }
    ]
  },
  {
    id: "heaven",
    title: "The Beautiful City",
    subtitle: "Everything is New!",
    summary: "A glimpse into the future where God makes everything new and there are no more tears.",
    color: "bg-sky-400",
    icon: "🏰",
    memoryVerse: "He will wipe every tear from their eyes.",
    reference: "Revelation 21:4",
    lessonObjective: "To provide hope and a vision for the eternal Kingdom of God.",
    studyNotes: [
      "Heaven is a real place with real structure and beauty.",
      "God's glory is the primary power source (no need for the sun).",
      "The 'End' of the Bible is actually the beginning of our forever story."
    ],
    reflectionQuestions: [
      "What will the new city look like?",
      "How does it feel to know God will wipe away every tear?",
      "Who are you excited to see in the beautiful city?"
    ],
    lifeApplication: "Draw a picture of what you think the Beautiful City looks like and hang it on your wall to remind you of your eternal home.",
    parts: [
      { text: "John had a vision of a beautiful new city coming down from heaven. It was made of gold and jewels!", imageHint: "golden city heaven" },
      { text: "In this city, God lives right there with His people. We can see Him face to face!", imageHint: "god with people" },
      { text: "There is no more crying, no more pain, and no more being sad. God wipes away every tear.", imageHint: "no more tears" },
      { text: "The city doesn't need a sun because God's glory makes it bright all the time!", imageHint: "bright light city" },
      { text: "Everything is made brand new. It's the most wonderful home we could ever imagine!", imageHint: "new creation nature" },
      { text: "And the best part? We get to be with Jesus forever and ever. The end of the story is just the beginning!", imageHint: "jesus with children" }
    ]
  }
];
