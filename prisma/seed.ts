import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter });

async function main() {
  // Level configs
  const levels = [
    { level: 1, ppRequired: 0, rewardPP: 200, tasks: [{ key: "add_photo", label: "Add profile photo", required: true }, { key: "write_bio", label: "Write a bio", required: true }, { key: "add_skills", label: "Add skills", required: false }, { key: "upload_post", label: "Upload a post", required: false }, { key: "login", label: "Log in to Palify", required: true }] },
    { level: 2, ppRequired: 500, rewardPP: 100, tasks: [{ key: "earn_100_pp", label: "Earn 100 PP", required: true }, { key: "complete_challenge", label: "Complete a challenge", required: true }, { key: "7_day_streak", label: "Maintain 7-day streak", required: true }] },
    { level: 3, ppRequired: 1000, rewardPP: 150, tasks: [{ key: "earn_500_pp", label: "Earn 500 PP", required: true }, { key: "complete_3_challenges", label: "Complete 3 challenges", required: true }, { key: "get_10_followers", label: "Get 10 followers", required: true }] },
    { level: 4, ppRequired: 2000, rewardPP: 200, tasks: [{ key: "earn_1000_pp", label: "Earn 1000 PP", required: true }, { key: "complete_5_challenges", label: "Complete 5 challenges", required: true }, { key: "30_day_streak", label: "Maintain 30-day streak", required: true }] },
    { level: 5, ppRequired: 3500, rewardPP: 300, tasks: [{ key: "earn_2000_pp", label: "Earn 2000 PP", required: true }, { key: "complete_8_challenges", label: "Complete 8 challenges", required: true }, { key: "referral", label: "Refer a friend", required: true }] },
    { level: 6, ppRequired: 5500, rewardPP: 400, tasks: [{ key: "earn_3500_pp", label: "Earn 3500 PP", required: true }, { key: "complete_12_challenges", label: "Complete 12 challenges", required: true }, { key: "60_day_streak", label: "Maintain 60-day streak", required: true }] },
    { level: 7, ppRequired: 8000, rewardPP: 500, tasks: [{ key: "earn_5000_pp", label: "Earn 5000 PP", required: true }, { key: "complete_16_challenges", label: "Complete 16 challenges", required: true }, { key: "100_day_streak", label: "Maintain 100-day streak", required: true }] },
    { level: 8, ppRequired: 12000, rewardPP: 700, tasks: [{ key: "earn_8000_pp", label: "Earn 8000 PP", required: true }, { key: "complete_20_challenges", label: "Complete 20 challenges", required: true }, { key: "monetization_eligible", label: "Become monetization eligible", required: true }] },
    { level: 9, ppRequired: 18000, rewardPP: 1000, tasks: [{ key: "earn_12000_pp", label: "Earn 12000 PP", required: true }, { key: "complete_24_challenges", label: "Complete 24 challenges", required: true }, { key: "top_500_leaderboard", label: "Reach top 500 leaderboard", required: true }] },
    { level: 10, ppRequired: 25000, rewardPP: 2000, tasks: [{ key: "earn_18000_pp", label: "Earn 18000 PP", required: true }, { key: "complete_all_challenges", label: "Complete all challenges", required: true }, { key: "top_100_leaderboard", label: "Reach top 100 leaderboard", required: true }] },
  ];

  for (const l of levels) {
    await db.levelConfig.upsert({
      where: { level: l.level },
      update: l,
      create: l,
    });
  }

  // Challenges
  const challenges = [
    // CREATOR
    { title: "Upload your first post", description: "Create and share your first piece of content", profileType: "CREATOR" as const, targetValue: 1, metric: "posts", rewardPP: 20, level: 1 },
    { title: "Get 100 views", description: "Get 100 views on your content", profileType: "CREATOR" as const, targetValue: 100, metric: "views", rewardPP: 25, level: 1 },
    { title: "Upload 5 posts in a week", description: "Stay consistent with 5 posts this week", profileType: "CREATOR" as const, targetValue: 5, metric: "posts_week", rewardPP: 30, level: 1 },
    { title: "Get 10 shares", description: "Have your content shared 10 times", profileType: "CREATOR" as const, targetValue: 10, metric: "shares", rewardPP: 30, level: 2 },
    { title: "Reach 1,000 total views", description: "Accumulate 1,000 views across all posts", profileType: "CREATOR" as const, targetValue: 1000, metric: "views", rewardPP: 50, level: 3 },
    { title: "Upload first reel", description: "Create your first short-form video reel", profileType: "CREATOR" as const, targetValue: 1, metric: "reels", rewardPP: 60, level: 3 },
    { title: "Create a channel", description: "Start your own creator channel", profileType: "CREATOR" as const, targetValue: 1, metric: "channels", rewardPP: 80, level: 4 },
    { title: "Hit 10,000 total views", description: "Reach 10,000 views milestone", profileType: "CREATOR" as const, targetValue: 10000, metric: "views", rewardPP: 150, level: 6 },
    { title: "Get 200 followers", description: "Build an audience of 200 followers", profileType: "CREATOR" as const, targetValue: 200, metric: "followers", rewardPP: 100, level: 7 },
    { title: "Unlock monetization", description: "Meet all monetization requirements", profileType: "CREATOR" as const, targetValue: 1, metric: "monetized", rewardPP: 200, level: 8 },
    // CAREER
    { title: "Add 3+ skills", description: "Showcase at least 3 professional skills", profileType: "CAREER" as const, targetValue: 3, metric: "skills", rewardPP: 20, level: 1 },
    { title: "Upload work experience", description: "Add at least one work experience", profileType: "CAREER" as const, targetValue: 1, metric: "experience", rewardPP: 25, level: 1 },
    { title: "Apply to first job", description: "Submit your first job application", profileType: "CAREER" as const, targetValue: 1, metric: "applications", rewardPP: 30, level: 1 },
    { title: "Write first article", description: "Publish your first professional article", profileType: "CAREER" as const, targetValue: 1, metric: "articles", rewardPP: 30, level: 2 },
    { title: "Add an Innovation/project", description: "Showcase a project or innovation", profileType: "CAREER" as const, targetValue: 1, metric: "innovations", rewardPP: 40, level: 3 },
    { title: "List a freelance service", description: "Offer your first freelance service", profileType: "CAREER" as const, targetValue: 1, metric: "services", rewardPP: 60, level: 3 },
    { title: "Get 10 skill endorsements", description: "Receive 10 endorsements on your skills", profileType: "CAREER" as const, targetValue: 10, metric: "endorsements", rewardPP: 70, level: 4 },
    { title: "Get shortlisted for a job", description: "Get shortlisted by a recruiter", profileType: "CAREER" as const, targetValue: 1, metric: "shortlisted", rewardPP: 120, level: 6 },
    { title: "Complete freelance order", description: "Deliver and complete a freelance order", profileType: "CAREER" as const, targetValue: 1, metric: "orders", rewardPP: 150, level: 7 },
    { title: "Article reaches 500 views", description: "Have an article reach 500 views", profileType: "CAREER" as const, targetValue: 500, metric: "article_views", rewardPP: 100, level: 7 },
    // BUSINESS
    { title: "Verify company identity", description: "Complete business identity verification", profileType: "BUSINESS" as const, targetValue: 1, metric: "verified", rewardPP: 50, level: 1 },
    { title: "Post first job listing", description: "List your first job opening", profileType: "BUSINESS" as const, targetValue: 1, metric: "jobs_posted", rewardPP: 30, level: 1 },
    { title: "Complete branded page", description: "Fill out all sections of your business page", profileType: "BUSINESS" as const, targetValue: 1, metric: "page_complete", rewardPP: 40, level: 1 },
    { title: "Get 10 applications on a job", description: "Receive 10 applications on a listing", profileType: "BUSINESS" as const, targetValue: 10, metric: "applications_received", rewardPP: 30, level: 2 },
    { title: "Shortlist 5 candidates", description: "Shortlist 5 candidates for your jobs", profileType: "BUSINESS" as const, targetValue: 5, metric: "shortlisted", rewardPP: 60, level: 3 },
    { title: "List a digital product", description: "Add your first digital product to the store", profileType: "BUSINESS" as const, targetValue: 1, metric: "products", rewardPP: 50, level: 3 },
    { title: "Get first product sale", description: "Make your first digital product sale", profileType: "BUSINESS" as const, targetValue: 1, metric: "sales", rewardPP: 100, level: 4 },
    { title: "Post 3 jobs in a month", description: "Actively recruit with 3 job posts", profileType: "BUSINESS" as const, targetValue: 3, metric: "jobs_month", rewardPP: 80, level: 5 },
    { title: "Make a hire via Palify", description: "Successfully hire someone through Palify", profileType: "BUSINESS" as const, targetValue: 1, metric: "hires", rewardPP: 300, level: 7 },
    { title: "Sell 10 digital products", description: "Reach 10 total digital product sales", profileType: "BUSINESS" as const, targetValue: 10, metric: "sales", rewardPP: 200, level: 8 },
  ];

  for (const c of challenges) {
    await db.challenge.upsert({
      where: { id: (await db.challenge.findFirst({ where: { title: c.title } }))?.id ?? "none" },
      update: c,
      create: c,
    });
  }

  // Test users
  const hash = await bcrypt.hash("password123", 10);

  const creator = await db.user.upsert({
    where: { email: "creator@test.com" },
    update: {},
    create: {
      name: "Priya Sharma",
      email: "creator@test.com",
      password: hash,
      profileType: "CREATOR",
      ppBalance: 850,
      ppTotal: 850,
      monthlyPP: 450,
      streakDays: 12,
      level: 2,
      onboardingDone: true,
    },
  });

  const career = await db.user.upsert({
    where: { email: "career@test.com" },
    update: {},
    create: {
      name: "Rahul Verma",
      email: "career@test.com",
      password: hash,
      profileType: "CAREER",
      ppBalance: 1250,
      ppTotal: 1250,
      monthlyPP: 620,
      streakDays: 23,
      level: 3,
      onboardingDone: true,
    },
  });

  const business = await db.user.upsert({
    where: { email: "business@test.com" },
    update: {},
    create: {
      name: "Anita Patel",
      email: "business@test.com",
      password: hash,
      profileType: "BUSINESS",
      ppBalance: 2100,
      ppTotal: 2100,
      monthlyPP: 980,
      streakDays: 35,
      level: 4,
      onboardingDone: true,
    },
  });

  console.log("Seed complete:", { creator: creator.id, career: career.id, business: business.id });
}

main()
  .then(() => db.$disconnect())
  .catch((e) => { console.error(e); db.$disconnect(); process.exit(1); });
