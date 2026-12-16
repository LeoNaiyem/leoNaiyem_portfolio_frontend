import { cacheLife, cacheTag } from "next/cache";

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

export interface Contributions {
  /** Contributions in the last year. */
  total: number;
  /** Most recent weeks, oldest first; each week runs Sunday to Saturday. */
  weeks: ContributionDay[][];
}

const LEVELS: Record<string, ContributionLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

interface CalendarResponse {
  data?: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[];
        };
      };
    } | null;
  };
}

/**
 * The contribution calendar for the home-page tile. GitHub's GraphQL API needs a token
 * (GITHUB_TOKEN, no scopes required). Returns null without one, or if GitHub fails, so
 * the tile falls back to a profile link. Cached for a day; failures retry within hours.
 */
export async function getContributions(username: string, weeks = 18): Promise<Contributions | null> {
  "use cache";
  cacheTag("github");

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    cacheLife("days");
    return null;
  }

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: QUERY, variables: { login: username } }),
    });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);

    const calendar = ((await res.json()) as CalendarResponse).data?.user?.contributionsCollection.contributionCalendar;
    if (!calendar) throw new Error("GitHub returned no calendar");

    cacheLife("days");
    return {
      total: calendar.totalContributions,
      weeks: calendar.weeks.slice(-weeks).map((week) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          level: LEVELS[day.contributionLevel] ?? 0,
        })),
      ),
    };
  } catch (error) {
    console.error("GitHub contributions:", error);
    cacheLife("hours");
    return null;
  }
}
