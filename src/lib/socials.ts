import type { IconType } from "react-icons";
import { BsGithub, BsGlobe, BsInstagram } from "react-icons/bs";
import { FaFacebookF, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

import type { Social, SocialPlatform } from "@/types/api";

export const SOCIAL_ICONS: Record<SocialPlatform, { icon: IconType; label: string }> = {
  github: { icon: BsGithub, label: "GitHub" },
  linkedin: { icon: FaLinkedinIn, label: "LinkedIn" },
  twitter: { icon: FaXTwitter, label: "X" },
  facebook: { icon: FaFacebookF, label: "Facebook" },
  instagram: { icon: BsInstagram, label: "Instagram" },
  youtube: { icon: FaYoutube, label: "YouTube" },
  website: { icon: BsGlobe, label: "Website" },
};

export function socialIcon(platform: SocialPlatform) {
  return SOCIAL_ICONS[platform] ?? SOCIAL_ICONS.website;
}

/** The GitHub social link and its username, e.g. "leonaiyem". */
export function githubProfile(socials: Social[]) {
  const social = socials.find((item) => item.platform === "github");
  if (!social) return null;

  try {
    const username = new URL(social.url).pathname.split("/").filter(Boolean)[0];
    return username ? { url: social.url, username } : null;
  } catch {
    return null;
  }
}
