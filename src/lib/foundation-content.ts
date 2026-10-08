/**
 * @fileOverview Foundation Class Curriculum
 * The authoritative 6-week onboarding protocol for GIFGC visitors.
 */

export interface FoundationLesson {
  week: number;
  id: string;
  title: string;
  description: string;
  objective: string;
  scripture: string;
  reference: string;
  content: string;
}

export const FOUNDATION_CURRICULUM: FoundationLesson[] = [
  {
    week: 1,
    id: "identity",
    title: "Identity in Christ",
    description: "Understanding who you are according to God's original design.",
    objective: "To establish a secure sense of self-worth based on spiritual truth rather than world performance.",
    scripture: "But you are a chosen people, a royal priesthood, a holy nation, God's special possession.",
    reference: "1 Peter 2:9",
    content: "Your identity is the foundation of your authority. In this unit, we explore how God moved you from darkness into His marvelous light. You are not a product of your past or your mistakes; you are an authorized representative of the King. We dismantle the lies of the enemy regarding your value and establish the truth of your sonship/daughtership."
  },
  {
    week: 2,
    id: "salvation",
    title: "The Signal of Salvation",
    description: "The mechanics of redemption and the new creation reality.",
    objective: "To understand the legal and spiritual transformation that occurs at the moment of salvation.",
    scripture: "Therefore, if anyone is in Christ, the new creation has come: The old has gone, the new is here!",
    reference: "2 Corinthians 5:17",
    content: "Salvation is more than a prayer; it is a total relocation of your spirit. We study the substitutionary work of Christ on the cross—how He took your sin and gave you His righteousness. You will learn that you are a completely new species that never existed before, with a clean slate and a direct line to the Father."
  },
  {
    week: 3,
    id: "holy-spirit",
    title: "The Power Source",
    description: "Partnering with the Holy Spirit for effective Kingdom living.",
    objective: "To introduce the person, presence, and power of the Holy Spirit as the primary helper in the grid.",
    scripture: "But you will receive power when the Holy Spirit comes on you; and you will be my witnesses.",
    reference: "Acts 1:8",
    content: "You cannot live the Kingdom life with human effort alone. This week focuses on the baptism of the Holy Spirit and the activation of spiritual gifts. We learn how to listen to the Spirit's signal, how He guides us into all truth, and how His power enables us to neutralize the works of darkness in our assigned territories."
  },
  {
    week: 4,
    id: "kingdom-life",
    title: "Kingdom Culture",
    description: "Learning the protocols and principles of God's government.",
    objective: "To shift from a worldly mindset to a Kingdom-first operational strategy.",
    scripture: "But seek first his kingdom and his righteousness, and all these things will be given to you as well.",
    reference: "Matthew 6:33",
    content: "The Kingdom of God has a specific culture and government. We explore the principles of stewardship, honor, and seed-time and harvest. This unit teaches you how to live as a citizen of heaven while walking on the earth, ensuring your activities are always in alignment with the King's priorities."
  },
  {
    week: 5,
    id: "fellowship",
    title: "Church & The Hub Network",
    description: "The importance of community and local hub synchronization.",
    objective: "To understand why we gather and how the Family Hub system sustains your spiritual frequency.",
    scripture: "And let us consider how we may spur one another on toward love and good deeds, not giving up meeting together.",
    reference: "Hebrews 10:24-25",
    content: "Spiritual isolation leads to signal loss. We discuss the biblical model of the 'Church in the House' and how our Family Hubs provide the protection, care, and accountability needed for sustained growth. You will learn the importance of submitting to leadership and being a contributing member of the body."
  },
  {
    week: 6,
    id: "deployment",
    title: "Assignment & Deployment",
    description: "Identifying your mission path and going into the world.",
    objective: "To move from being a student to being a deployed representative of the mandate.",
    scripture: "Go then and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.",
    reference: "Matthew 28:19",
    content: "Your equipment phase is complete. Now comes your deployment. We help you identify your specific sphere of influence—whether in business, family, arts, or government—and teach you how to 'Transform non-extinct into existence' in your day-to-day life. You are now a carrier of the GIFGC signal."
  }
];
