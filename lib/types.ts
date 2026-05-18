export const PROFILE_COLORS = {
  CREATOR: { text: "#0F6E56", bg: "#E1F5EE", label: "Creator" },
  CAREER: { text: "#3C3489", bg: "#EEEDFE", label: "Career" },
  BUSINESS: { text: "#633806", bg: "#FAEEDA", label: "Business" },
} as const;

export const ONBOARDING_TASKS: Record<string, { label: string; rewardPP: number }> = {
  add_photo: { label: "Add profile photo", rewardPP: 10 },
  write_bio: { label: "Write a bio", rewardPP: 10 },
  add_interests: { label: "Add interests", rewardPP: 10 },
  upload_first_post: { label: "Upload your first post", rewardPP: 20 },
  verify_mobile: { label: "Verify mobile number", rewardPP: 50 },
  add_skills: { label: "Add 3+ skills", rewardPP: 10 },
  add_experience: { label: "Add work experience", rewardPP: 15 },
  verify_company: { label: "Verify company identity", rewardPP: 50 },
  add_description: { label: "Add company description", rewardPP: 10 },
  post_first_job: { label: "Post first job listing", rewardPP: 30 },
};

export const PROFILE_TASKS: Record<string, string[]> = {
  CREATOR: ["add_photo", "write_bio", "add_interests", "upload_first_post", "verify_mobile"],
  CAREER: ["add_photo", "write_bio", "add_skills", "add_experience", "verify_mobile"],
  BUSINESS: ["add_photo", "verify_company", "add_description", "post_first_job", "verify_mobile"],
};
